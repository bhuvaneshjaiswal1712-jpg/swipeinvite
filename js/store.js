/* =========================================================
   SwipeInvite: saving invites and drafts.
   With Supabase set up (js/data.js) the couple gets a short link,
   /i/<names>-<code>, and signed-in customers keep their drafts and
   invites in their account. Without it (demo mode) the link carries
   the details inside it and drafts stay on this device.
   Database setup: run supabase-setup.sql in the Supabase SQL editor.
   ========================================================= */
window.SIStore = (function () {
  const online = () => !!(typeof SUPABASE_URL !== "undefined" && SUPABASE_URL && SUPABASE_ANON_KEY);
  // The public key goes in "apikey"; a signed-in customer's own token (if any) goes in Authorization
  const head = (extra = {}) => {
    const h = { apikey: SUPABASE_ANON_KEY, "Content-Type": "application/json", ...extra };
    const tok = window.SIAuth && SIAuth.token;
    if (tok) h.Authorization = "Bearer " + tok;
    return h;
  };
  const slugify = s => String(s || "").toLowerCase().normalize("NFKD").replace(/[^\w\s-]/g, "").trim().replace(/[\s_]+/g, "-").replace(/-+/g, "-").slice(0, 40) || "invite";
  const code = () => Math.random().toString(36).slice(2, 6);
  const api = (path, opts = {}) => fetch(`${SUPABASE_URL}/rest/v1/${path}`, { ...opts, headers: head(opts.headers) });

  // A paid invite. With an account, the same link is updated on later edits.
  // the database refuses a 4th change: turn that into a clear message
  async function limitCheck(r) {
    const t = await r.text().catch(() => "");
    if (/EDIT_LIMIT/.test(t)) {
      const e = new Error(`You've used your ${typeof FREE_EDITS !== "undefined" ? FREE_EDITS : 3} free changes. To change more, message us on WhatsApp or email hello@swipeinvite.in and we'll help.`);
      e.code = "EDIT_LIMIT"; throw e;
    }
  }

  async function publish(template, data, names, payment, existingId) {
    const origin = location.origin;
    if (!online()) {
      return { link: `${origin}/invites/${template}/#d=${LZString.compressToEncodedURIComponent(JSON.stringify(data))}`, short: false };
    }
    if (existingId) {
      const r = await api(`invites?id=eq.${encodeURIComponent(existingId)}`, {
        method: "PATCH", headers: { Prefer: "return=representation" },
        body: JSON.stringify({ data, updated_at: new Date().toISOString() })
      });
      if (r.ok) {
        const rows = await r.json();
        if (rows.length) return { link: `${origin}/i/${existingId}`, short: true, id: existingId, updated: true, editsLeft: Math.max(0, (rows[0].edits_allowed ?? FREE_EDITS) - (rows[0].edit_count ?? 0)) };
      } else await limitCheck(r);
      // paid without signing in: the edit key saved on this phone at payment time
      const key = payment && payment.editKey;
      if (key) {
        const k = await api("rpc/update_invite_with_key", { method: "POST", body: JSON.stringify({ p_id: existingId, p_key: key, p_data: data }) });
        if (k.ok && (await k.json()) === true) return { link: `${origin}/i/${existingId}`, short: true, id: existingId, updated: true };
        if (!k.ok) await limitCheck(k);
      }
      if (typeof PAYMENTS_LIVE !== "undefined" && PAYMENTS_LIVE) throw new Error("We couldn't update this invite from here. Sign in with the Google account you paid with, or email hello@swipeinvite.in.");
    }
    if (typeof PAYMENTS_LIVE !== "undefined" && PAYMENTS_LIVE) throw new Error("Please pay to create your invite link.");
    for (let tries = 0; tries < 4; tries++) {
      const id = `${slugify(names)}-${code()}`;
      const r = await api("invites", { method: "POST", headers: { Prefer: "return=minimal" }, body: JSON.stringify({ id, template, data, payment }) });
      if (r.ok) return { link: `${origin}/i/${id}`, short: true, id };
      if (r.status !== 409) throw new Error("Could not save the invite (" + r.status + ")");
    }
    throw new Error("Could not create a link, please try again");
  }

  // Team only: a free invite (the database refuses anyone not on the admins list)
  async function teamCreate(template, data, names) {
    const r = await api("rpc/admin_create_invite", { method: "POST", body: JSON.stringify({ p_template: template, p_data: data, p_names: names || "" }) });
    if (!r.ok) throw new Error(r.status === 403 || r.status === 401 ? "Only the SwipeInvite team can do this." : "Couldn't create the invite (" + r.status + ")");
    const id = await r.json();
    return { link: `${location.origin}/i/${id}`, short: true, id };
  }

  // Razorpay (real payments): the order is made and checked on the server, never in the browser
  const fn = (name, body) => fetch(`${SUPABASE_URL}/functions/v1/${name}`, { method: "POST", headers: head(), body: JSON.stringify(body) })
    .then(async r => { const j = await r.json().catch(() => ({})); if (!r.ok) throw Object.assign(new Error(j.error || "Payment problem (" + r.status + ")"), { status: r.status }); return j; });
  const createOrder = (template, data, names, test) => fn("razorpay-order", { template, data, names, ...(test ? { test: true } : {}) });
  // "was this order paid?" (order id + the claim code this phone was given when checkout opened)
  const claimOrder = (order_id, claim) => fn("razorpay-verify", { order_id, claim });
  // Paid without logging in, logged in later: add this device's invites to the account
  async function claimDevice() {
    if (!signedIn()) return 0;
    let n = 0;
    const keys = []; try { for (let i = 0; i < localStorage.length; i++) keys.push(localStorage.key(i)); } catch (e) {}
    for (const k of keys.filter(k => k && k.startsWith("si-order-"))) {
      try {
        const o = JSON.parse(localStorage.getItem(k) || "null"), key = o && o.order && o.order.editKey;
        if (!key || !o.id || localStorage.getItem("si-claimed-" + o.id)) continue;
        const r = await api("rpc/claim_invite", { method: "POST", body: JSON.stringify({ p_id: o.id, p_key: key }) });
        if (!r.ok) continue;
        if (await r.json() === true) n++;
        localStorage.setItem("si-claimed-" + o.id, "1");
      } catch (e) {}
    }
    return n;
  }
  async function submitReview(p) {
    const r = await api("rpc/submit_review", { method: "POST", body: JSON.stringify(p) });
    if (!r.ok) throw new Error("Couldn't send your review. Please try again.");
    return r.json();
  }
  const verifyPayment = body => fn("razorpay-verify", body);

  // Guests: read one invite by its link id
  async function load(id) {
    const r = await api("rpc/get_invite", { method: "POST", body: JSON.stringify({ p_id: id }) });
    if (!r.ok) throw new Error("Could not load the invite (" + r.status + ")");
    const rows = await r.json();
    return rows[0] || null;
  }

  // Signed-in customers: drafts and their own invites
  const signedIn = () => online() && window.SIAuth && SIAuth.user;
  async function getDraft(template) {
    if (!signedIn()) return null;
    const r = await api(`drafts?template=eq.${encodeURIComponent(template)}&select=data,updated_at`);
    return r.ok ? ((await r.json())[0] || null) : null;
  }
  async function saveDraft(template, data) {
    if (!signedIn()) return false;
    const r = await api("drafts?on_conflict=user_id,template", {
      method: "POST", headers: { Prefer: "resolution=merge-duplicates,return=minimal" },
      body: JSON.stringify({ template, data, updated_at: new Date().toISOString() })
    });
    return r.ok;
  }
  async function myDrafts() {
    if (!signedIn()) return [];
    const r = await api("drafts?select=template,data,updated_at&order=updated_at.desc");
    return r.ok ? r.json() : [];
  }
  async function myInvites() {
    if (!signedIn()) return [];
    const r = await api("invites?select=id,template,data,payment,created_at,updated_at,edit_count,edits_allowed&order=created_at.desc");
    return r.ok ? r.json() : [];
  }

  // Views and RSVPs for each of the signed-in couple's invites: { id: { views, rsvps: [{guest, message, at}] } }
  async function myStats() {
    if (!signedIn()) return {};
    try {
      const r = await api("rpc/my_invite_stats", { method: "POST", body: "{}" });
      if (!r.ok) return {};
      const out = {};
      (await r.json()).forEach(x => { out[x.invite_id] = { views: +x.views || 0, rsvps: x.rsvps || [] }; });
      return out;
    } catch (e) { return {}; }
  }

  // The couple's own song: stored in the public "songs" bucket, returns its web address
  const AUDIO_TYPES = { mp3: "audio/mpeg", m4a: "audio/mp4", aac: "audio/aac", wav: "audio/wav", ogg: "audio/ogg", oga: "audio/ogg", webm: "audio/webm" };
  async function uploadSong(file) {
    if (!online()) throw new Error("Song upload needs the website to be online.");
    const ext = ((file.name.match(/\.([a-z0-9]{2,4})$/i) || [])[1] || "mp3").toLowerCase();
    const type = AUDIO_TYPES[ext] || (file.type.startsWith("audio/") ? file.type : "");
    if (!type) throw new Error("Please choose an MP3 or M4A song file.");
    if (file.size > 10 * 1024 * 1024) throw new Error("That song is over 10 MB. Please choose a smaller MP3.");
    const path = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
    const h = { apikey: SUPABASE_ANON_KEY, "Content-Type": type, "x-upsert": "false", "cache-control": "31536000" };
    const tok = window.SIAuth && SIAuth.token;
    if (tok) h.Authorization = "Bearer " + tok;
    const r = await fetch(`${SUPABASE_URL}/storage/v1/object/songs/${path}`, { method: "POST", headers: h, body: file });
    if (!r.ok) throw new Error("Upload failed (" + r.status + "). Please try again.");
    return `${SUPABASE_URL}/storage/v1/object/public/songs/${path}`;
  }

  // The couple's photos: shrunk on the phone to a sharp JPEG (max 1600px), stored in the public "photos" bucket
  async function shrink(file, max = 1600) {
    const url = URL.createObjectURL(file);
    try {
      const img = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => rej(new Error("That file isn't a photo we can read. Please choose a JPG or PNG.")); i.src = url; });
      const k = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight));
      const c = document.createElement("canvas");
      c.width = Math.round(img.naturalWidth * k); c.height = Math.round(img.naturalHeight * k);
      c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
      return await new Promise(res => c.toBlob(res, "image/jpeg", 0.86));
    } finally { URL.revokeObjectURL(url); }
  }
  async function uploadPhoto(file) {
    if (!online()) throw new Error("Photo upload needs the website to be online.");
    if (file.size > 25 * 1024 * 1024) throw new Error("That photo is over 25 MB. Please choose a smaller one.");
    const blob = await shrink(file);
    const path = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}.jpg`;
    const h = { apikey: SUPABASE_ANON_KEY, "Content-Type": "image/jpeg", "x-upsert": "false", "cache-control": "31536000" };
    const tok = window.SIAuth && SIAuth.token;
    if (tok) h.Authorization = "Bearer " + tok;
    const r = await fetch(`${SUPABASE_URL}/storage/v1/object/photos/${path}`, { method: "POST", headers: h, body: blob });
    if (!r.ok) throw new Error("Upload failed (" + r.status + "). Please try again.");
    return `${SUPABASE_URL}/storage/v1/object/public/photos/${path}`;
  }

  return { online, publish, load, teamCreate, createOrder, verifyPayment, claimOrder, claimDevice, submitReview, getDraft, saveDraft, myDrafts, myInvites, myStats, uploadSong, uploadPhoto };
})();

/* A Razorpay payment that succeeded but whose link hasn't been made yet (connection dropped, phone locked…) */
const SIPaid = {
  KEY: "si-paid-pending",
  get() { try { return JSON.parse(localStorage.getItem(this.KEY) || "null"); } catch (e) { return null; } },
  set(p) { try { localStorage.setItem(this.KEY, JSON.stringify(p)); } catch (e) {} },
  clear() { try { localStorage.removeItem(this.KEY); localStorage.removeItem("si-open-order"); } catch (e) {} },
  // checkout was opened but we never heard back (the phone closed the page, or the UPI app took over)
  open() { try { const o = JSON.parse(localStorage.getItem("si-open-order") || "null"); return o && Date.now() - o.at < 7 * 864e5 ? o : null; } catch (e) { return null; } },
  setOpen(o) { try { localStorage.setItem("si-open-order", JSON.stringify({ ...o, at: Date.now() })); } catch (e) {} },
  clearOpen() { try { localStorage.removeItem("si-open-order"); } catch (e) {} }
};
