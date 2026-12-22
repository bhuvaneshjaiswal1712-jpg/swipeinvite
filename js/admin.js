/* =========================================================
   SwipeInvite: team dashboard (admin.html)
   Sign in with Google; only emails in the Supabase "admins" list
   get data back (the database checks this, not this page).
   ========================================================= */
(window.SIContent ? SIContent.ready : Promise.resolve()).then(function () {
  const $ = id => document.getElementById(id);
  const show = (id, on = true) => { $(id).hidden = !on; };
  const tplName = slug => (TEMPLATES.find(t => t.slug === slug) || { name: slug }).name;
  const when = iso => { if (!iso) return ""; try { return new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }); } catch (e) { return ""; } };
  const ago = iso => {
    if (!iso) return "never";
    const m = Math.round((Date.now() - new Date(iso)) / 60000);
    if (m < 1) return "just now"; if (m < 60) return m + " min ago";
    const h = Math.round(m / 60); if (h < 24) return h + " h ago";
    const d = Math.round(h / 24); return d < 30 ? d + " days ago" : when(iso);
  };
  const names = data => {
    const b = (data && (data.bride || data["bride.name"])) || "", g = (data && (data.groom || data["groom.name"])) || "";
    return [b, g].filter(Boolean).join(" & ");
  };
  const inr = n => "₹" + Number(n || 0).toLocaleString("en-IN");
  const toast = text => { const t = $("toast"); t.textContent = text; t.classList.add("is-on"); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove("is-on"), 2200); };

  async function rpc(fn, body = {}) {
    const r = await fetch(`${SUPABASE_URL}/rest/v1/rpc/${fn}`, {
      method: "POST",
      headers: { apikey: SUPABASE_ANON_KEY, Authorization: "Bearer " + SIAuth.token, "Content-Type": "application/json" },
      body: JSON.stringify(body)
    });
    if (!r.ok) { const e = new Error("Request failed (" + r.status + ")"); e.status = r.status; throw e; }
    const txt = await r.text();
    return txt ? JSON.parse(txt) : null;
  }

  let db = { payments: [], invites: [], drafts: [], customers: [], reviews: [] }, stat = {}, tab = "payments";

  const ic = {
    open: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/></svg>',
    copy: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/></svg>',
    del: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/></svg>',
    edit: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M4 20h4L19 9l-4-4L4 16v4zM13.5 6.5l4 4"/></svg>',
    rupee: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M7 5h10M7 9h10M7 5c5 0 6 8 0 8l7 6"/></svg>',
    mail: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m4 7 8 6 8-6"/></svg>'
  };
  const who = r => r.email ? `<span class="adm-who">${esc(r.customer || r.email)}${r.customer ? ` <small>${esc(r.email)}</small>` : ""}</span>` : `<span class="adm-who adm-guest">Guest checkout</span>`;
  const thumb = slug => { const t = TEMPLATES.find(x => x.slug === slug); return t ? `<img class="adm-thumb" src="${esc(t.cover)}" alt="" loading="lazy">` : `<span class="adm-thumb"></span>`; };

  const back = r => Number(r.refunded) || 0;   // rupees refunded
  function rowPayment(r) {
    const inv = db.invites.find(i => i.id === r.invite_id), link = r.invite_id ? `${location.origin}/i/${r.invite_id}` : "";
    return `<article class="adm-row">
      ${inv ? thumb(inv.template) : `<span class="adm-thumb adm-thumb--rupee">${ic.rupee}</span>`}
      <div class="adm-info">
        <div class="adm-line1"><b>${inr(r.amount)}</b>${back(r) >= r.amount ? '<span class="adm-pill adm-pill--back">Refunded</span>' : `<span class="adm-pill adm-pill--live">Paid</span>${back(r) ? `<span class="adm-pill adm-pill--back">${inr(back(r))} refunded</span>` : ""}`}${r.is_test ? '<span class="adm-pill">Test</span>' : ""}${r.method ? `<span class="adm-pill">${esc(String(r.method).toUpperCase())}</span>` : ""}</div>
        <p class="adm-sub">${esc(inv ? (names(inv.data) || "Unnamed invite") + " · " + tplName(inv.template) : (r.invite_id ? "Invite deleted" : "No invite link"))}</p>
        <p class="adm-sub">${r.email ? esc(r.email) : ""}${r.email && r.contact ? " · " : ""}${r.contact ? esc(r.contact) : ""}</p>
        <p class="adm-sub"><span class="adm-link">${esc(r.payment_id)}</span> · ${when(r.created_at)} ${new Date(r.created_at).toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit" })}</p>
      </div>
      <div class="adm-acts">
        <a class="adm-act" href="https://dashboard.razorpay.com/app/payments/${encodeURIComponent(r.payment_id)}" target="_blank" rel="noopener" title="Open in Razorpay (refunds)">${ic.rupee}<span>Razorpay</span></a>
        ${link ? `<a class="adm-act" href="${esc(link)}" target="_blank" rel="noopener" title="Open invite">${ic.open}<span>Invite</span></a>` : ""}
        ${r.contact ? `<a class="adm-act" href="https://wa.me/${esc(String(r.contact).replace(/\D/g, ""))}${link ? "?text=" + encodeURIComponent("Hi! This is SwipeInvite. Your wedding invite is ready: " + link) : ""}" target="_blank" rel="noopener" title="WhatsApp customer">${ic.mail}<span>WhatsApp</span></a>` : ""}
      </div>
    </article>`;
  }
  function rowInvite(r) {
    const link = `${location.origin}/i/${r.id}`, p = r.payment || {}, st = stat[r.id] || { views: 0, rsvps: 0 };
    return `<article class="adm-row">
      ${thumb(r.template)}
      <div class="adm-info">
        <div class="adm-line1"><b>${esc(names(r.data) || "Unnamed invite")}</b><span class="adm-pill adm-pill--live">Live</span>${p.demo ? '<span class="adm-pill">Demo pay</span>' : ""}${p.team ? '<span class="adm-pill">Team (free)</span>' : ""}${p.test ? '<span class="adm-pill">₹1 test</span>' : ""}</div>
        <p class="adm-sub">${esc(tplName(r.template))} · <span class="adm-link">/i/${esc(r.id)}</span></p>
        <p class="adm-sub">${who(r)}</p>
        <p class="adm-sub">${p.amount ? inr(p.amount) + " · " : ""}${esc(p.method || "")}${p.payment_id || p.id ? " · " + esc(p.payment_id || p.id) : ""} · ${when(r.created_at)}${r.updated_at && r.updated_at !== r.created_at ? " · edited " + ago(r.updated_at) : ""}</p>
        <p class="adm-sub adm-stat-line"><b>${st.views}</b> views · <b>${st.rsvps}</b> RSVPs${st.last_view ? " · last opened " + ago(st.last_view) : ""}${r.edits_allowed != null ? ` · changes <b>${r.edit_count || 0}/${r.edits_allowed}</b>` : ""}</p>
      </div>
      <div class="adm-acts">
        <a class="adm-act" href="${esc(link)}" target="_blank" rel="noopener" title="Open">${ic.open}<span>Open</span></a>
        <button class="adm-act" type="button" data-copy="${esc(link)}" title="Copy link">${ic.copy}<span>Copy</span></button>
        ${r.edits_allowed != null ? `<button class="adm-act" type="button" data-add-edits="${esc(r.id)}" title="Allow 3 more changes">${ic.edit}<span>+3 changes</span></button>` : ""}
        <button class="adm-act adm-act--del" type="button" data-del-invite="${esc(r.id)}" data-label="${esc(names(r.data) || r.id)}" title="Delete">${ic.del}<span>Delete</span></button>
      </div>
    </article>`;
  }
  function rowDraft(r) {
    const prev = `${location.origin}/invites/${r.template}/#d=${LZString.compressToEncodedURIComponent(JSON.stringify(r.data || {}))}`;
    const filled = Object.keys(r.data || {}).length;
    return `<article class="adm-row">
      ${thumb(r.template)}
      <div class="adm-info">
        <div class="adm-line1"><b>${esc(names(r.data) || "No names yet")}</b><span class="adm-pill">Draft</span></div>
        <p class="adm-sub">${esc(tplName(r.template))} · ${filled} field${filled === 1 ? "" : "s"} changed</p>
        <p class="adm-sub">${who(r)}</p>
        <p class="adm-sub">Last edited ${ago(r.updated_at)}</p>
      </div>
      <div class="adm-acts">
        <a class="adm-act" href="${esc(prev)}" target="_blank" rel="noopener" title="Preview">${ic.open}<span>Preview</span></a>
        ${r.email ? `<a class="adm-act" href="mailto:${esc(r.email)}?subject=${encodeURIComponent("Your SwipeInvite wedding invite")}" title="Email customer">${ic.mail}<span>Email</span></a>` : ""}
        <button class="adm-act adm-act--del" type="button" data-del-draft="${esc(r.user_id)}|${esc(r.template)}" data-label="${esc((names(r.data) || "this draft") + " (" + tplName(r.template) + ")")}" title="Delete">${ic.del}<span>Delete</span></button>
      </div>
    </article>`;
  }
  function rowCustomer(r) {
    const pic = r.avatar ? `<span class="acc-ic is-user adm-av" style="background-image:url('${esc(r.avatar)}')"></span>` : `<span class="acc-ic is-user adm-av">${esc(((r.name || r.email || "?")[0] || "").toUpperCase())}</span>`;
    return `<article class="adm-row adm-row--cust">
      ${pic}
      <div class="adm-info">
        <div class="adm-line1"><b>${esc(r.name || r.email)}</b></div>
        <p class="adm-sub">${esc(r.email || "")}</p>
        <p class="adm-sub">${r.invites} live · ${r.drafts} draft${r.drafts == 1 ? "" : "s"} · joined ${when(r.created_at)} · seen ${ago(r.last_sign_in_at)}</p>
      </div>
      <div class="adm-acts">
        ${r.email ? `<a class="adm-act" href="mailto:${esc(r.email)}" title="Email">${ic.mail}<span>Email</span></a>` : ""}
      </div>
    </article>`;
  }

  function rowReview(r) {
    const inv = db.invites.find(i => i.id === r.invite_id), st = { pending: "Waiting", approved: "On the website", hidden: "Hidden" }[r.status] || r.status;
    return `<article class="adm-row">
      ${inv ? thumb(inv.template) : `<span class="adm-thumb"></span>`}
      <div class="adm-info">
        <div class="adm-line1"><b>${esc(r.name)}</b><span class="adm-pill ${r.status === "approved" ? "adm-pill--live" : ""}">${st}</span></div>
        <p class="adm-sub"><span class="rv-stars" aria-label="${+r.stars} out of 5">${"★".repeat(+r.stars)}<i>${"★".repeat(5 - r.stars)}</i></span>${r.city ? " · " + esc(r.city) : ""} · ${when(r.created_at)}</p>
        <p class="adm-review">${esc(r.body)}</p>
        <p class="adm-sub">Paid invite <span class="adm-link">/i/${esc(r.invite_id || "")}</span></p>
      </div>
      <div class="adm-acts">
        ${r.status !== "approved" ? `<button class="adm-act" type="button" data-review="${+r.id}|approved">${ic.open}<span>Show on site</span></button>` : ""}
        ${r.status !== "hidden" ? `<button class="adm-act" type="button" data-review="${+r.id}|hidden">${ic.del}<span>Hide</span></button>` : ""}
      </div>
    </article>`;
  }

  // Website visitors: how far people get, from the daily totals
  let days = 7;
  async function visitors() {
    let v; try { v = await rpc("admin_site_stats", { p_days: days }); } catch (e) { return show("visit", false); }
    const T = v.totals || {}, n = k => +T[k] || 0;
    const steps = [["Visited the site", n("visit")], ["Opened a design", n("design")], ["Started their details", n("start")], ["Reached the payment page", n("paystep")], ["Opened checkout", n("checkout")], ["Paid", +v.paid || 0]];
    const max = Math.max(1, ...steps.map(s => s[1]));
    $("v-funnel").innerHTML = steps.map(([l, x]) => `<li><span>${l}</span><b>${x.toLocaleString("en-IN")}</b><i style="width:${(x / max * 100).toFixed(1)}%"></i></li>`).join("");
    $("v-top").innerHTML = (v.designs || []).slice(0, 5).map(d => `<li><span>${esc(tplName(d.t))}</span><b>${(+d.n).toLocaleString("en-IN")}</b></li>`).join("") || "<li><span>No designs opened yet</span></li>";
    show("visit", true);
  }

  function draw() {
    const q = $("q").value.trim().toLowerCase();
    const rows = db[tab].filter(r => !q || JSON.stringify(r).toLowerCase().includes(q));
    const fn = { payments: rowPayment, invites: rowInvite, drafts: rowDraft, customers: rowCustomer, reviews: rowReview }[tab];
    $("list").innerHTML = rows.map(fn).join("");
    show("empty", !rows.length);
    $("empty").textContent = q ? "No matches." : (tab === "payments" ? "No real payments yet. They appear here the moment a customer pays." : tab === "reviews" ? "No reviews yet. Paying customers can write one from My invites." : "Nothing here yet.");
  }
  function stats() {
    const real = db.payments.filter(r => !r.is_test && back(r) < r.amount), now = new Date();
    const sum = a => a.reduce((t, r) => t + (Number(r.amount) || 0) - back(r), 0);
    const month = real.filter(r => { const d = new Date(r.created_at); return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear(); });
    const today = real.filter(r => new Date(r.created_at).toDateString() === now.toDateString());
    $("s-pay").textContent = inr(sum(real));
    $("s-pay-sub").textContent = `${real.length} payment${real.length === 1 ? "" : "s"}${today.length ? ` · ${today.length} today` : ""}`;
    const gone = db.payments.filter(r => !r.is_test && back(r));
    if (gone.length) $("s-pay-sub").textContent += ` · ${inr(gone.reduce((t, r) => t + back(r), 0))} refunded`;
    $("s-month").textContent = inr(sum(month));
    $("s-month-sub").textContent = `${month.length} order${month.length === 1 ? "" : "s"} in ${now.toLocaleDateString("en-IN", { month: "long" })}`;
    const demo = db.invites.filter(r => r.payment && r.payment.demo).length, team = db.invites.filter(r => r.payment && r.payment.team).length;
    $("s-live").textContent = db.invites.length;
    $("s-live-sub").textContent = [demo ? `${demo} from demo checkout` : "", team ? `${team} free team` : ""].filter(Boolean).join(" · ");
    const v = Object.values(stat);
    $("s-views").textContent = v.reduce((t, x) => t + x.views, 0).toLocaleString("en-IN");
    $("s-rsvps").textContent = v.reduce((t, x) => t + x.rsvps, 0) + " RSVPs";
    $("s-drafts").textContent = db.drafts.length;
    $("s-cust").textContent = db.customers.length;
    ["payments", "invites", "drafts", "customers", "reviews"].forEach(k => $("c-" + k).textContent = db[k].length);
    const wait = db.reviews.filter(r => r.status === "pending").length;
    if (wait) $("c-reviews").textContent = `${wait} new`;
  }

  async function load() {
    $("refresh").disabled = true;
    try {
      visitors();
      const [d, pays, st, revs] = await Promise.all([
        rpc("admin_overview"),
        rpc("admin_payments").catch(() => []),
        rpc("admin_invite_stats").catch(() => []),
        rpc("admin_reviews").catch(() => [])
      ]);
      db = { payments: pays || [], invites: d.invites || [], drafts: d.drafts || [], customers: d.customers || [], reviews: revs || [] };
      stat = {}; (st || []).forEach(x => { stat[x.invite_id] = { views: +x.views || 0, rsvps: +x.rsvps || 0, last_view: x.last_view }; });
      stats(); draw();
      refunds();
    } catch (e) {
      if (e.status === 403 || e.status === 401 || e.status === 400) return denied();
      if (e.status === 404) { message("The admin setup hasn't been run in Supabase yet (admin-setup.sql)."); return; }
      message("Couldn't load the dashboard. " + e.message);
    } finally { $("refresh").disabled = false; }
  }
  // refunds are made in Razorpay: fetch them in the background and redraw if something changed
  async function refunds() {
    if (!db.payments.length) return;
    try {
      const r = await fetch(`${SUPABASE_URL}/functions/v1/razorpay-verify`, { method: "POST", headers: { apikey: SUPABASE_ANON_KEY, Authorization: "Bearer " + SIAuth.token, "Content-Type": "application/json" }, body: JSON.stringify({ sync_refunds: true }) });
      if (r.ok && (await r.json()).changed) { db.payments = await rpc("admin_payments") || db.payments; stats(); draw(); }
    } catch (e) {}
  }
  function message(t) { $("msg").textContent = t; show("msg", true); }
  function denied() {
    show("dash", false); show("gate-denied", true);
    $("denied-mail").textContent = (SIAuth.user && SIAuth.user.email) || "This account";
  }

  async function start() {
    ["gate-signin", "gate-denied", "gate-off", "dash", "msg"].forEach(id => show(id, false));
    if (!SIAuth.enabled) return show("gate-off", true);
    await SIAuth.ready;
    const u = SIAuth.user;
    show("adm-me", !!u);
    if (!u) return show("gate-signin", true);
    const full = SIAuth.name(), pic = SIAuth.avatar(), p = $("adm-pic");
    $("adm-name").textContent = full;
    if (pic) p.style.backgroundImage = `url("${pic}")`; else p.textContent = (full[0] || "").toUpperCase();
    let ok = false;
    try { ok = await rpc("is_admin"); } catch (e) { if (e.status === 404) { message("Run admin-setup.sql in Supabase first."); return; } }
    if (!ok) return denied();
    $("adm-first").textContent = full.includes("@") ? "team" : full.split(/\s/)[0];
    show("dash", true);
    load();
  }

  // events
  document.addEventListener("click", async e => {
    if (e.target.closest("[data-signin]")) return SIAuth.signIn(location.href);
    if (e.target.closest("[data-signout]")) { await SIAuth.signOut(); location.reload(); return; }
    const tb = e.target.closest("[data-tab]");
    if (tb) {
      tab = tb.dataset.tab;
      document.querySelectorAll("[data-tab]").forEach(b => b.setAttribute("aria-selected", b === tb));
      return draw();
    }
    const dy = e.target.closest("[data-days]");
    if (dy) {
      days = +dy.dataset.days;
      document.querySelectorAll("[data-days]").forEach(b => b.setAttribute("aria-pressed", b === dy));
      return visitors();
    }
    const rv = e.target.closest("[data-review]");
    if (rv) {
      const [id, status] = rv.dataset.review.split("|");
      try { await rpc("admin_set_review", { p_id: +id, p_status: status }); toast(status === "approved" ? "Now showing on the home page" : "Hidden from the website"); load(); }
      catch (er) { toast("Couldn't change it (" + er.message + ")"); }
      return;
    }
    const ae = e.target.closest("[data-add-edits]");
    if (ae) {
      try { const left = await rpc("admin_add_edits", { p_id: ae.dataset.addEdits, p_n: 3 }); toast(`Done: ${left} changes left for this couple`); load(); }
      catch (er) { toast("Couldn't add changes (" + er.message + ")"); }
      return;
    }
    const cp = e.target.closest("[data-copy]");
    if (cp) { try { await navigator.clipboard.writeText(cp.dataset.copy); toast("Link copied"); } catch (er) { toast(cp.dataset.copy); } return; }
    const di = e.target.closest("[data-del-invite]"), dd = e.target.closest("[data-del-draft]");
    if (di || dd) {
      const el = di || dd;
      $("confirm-text").textContent = di
        ? `The invite "${el.dataset.label}" will stop opening for guests. This can't be undone.`
        : `The draft "${el.dataset.label}" will be removed from the customer's account. This can't be undone.`;
      const dlg = $("confirm");
      const ans = await new Promise(res => {
        dlg.showModal();
        dlg.onclick = ev => { const b = ev.target.closest("button[value]"); if (b) { dlg.close(); res(b.value === "yes"); } };
        dlg.oncancel = () => res(false);
      });
      if (!ans) return;
      try {
        if (di) await rpc("admin_delete_invite", { p_id: di.dataset.delInvite });
        else { const [u, t] = dd.dataset.delDraft.split("|"); await rpc("admin_delete_draft", { p_user: u, p_template: t }); }
        toast("Deleted"); load();
      } catch (er) { toast("Couldn't delete (" + er.message + ")"); }
    }
  });
  // email + password sign-in (hello@swipeinvite.in)
  $("pw-form").addEventListener("submit", async e => {
    e.preventDefault();
    const em = $("pw-email").value.trim(), pw = $("pw-pass").value, err = $("pw-err"), btn = $("pw-btn");
    if (!em || !pw) { err.textContent = "Enter your email and password."; err.hidden = false; return; }
    err.hidden = true; btn.disabled = true; btn.textContent = "Signing in…";
    try { await SIAuth.signInWithPassword(em, pw); $("pw-pass").value = ""; }
    catch (er) { err.textContent = er.message; err.hidden = false; }
    finally { btn.disabled = false; btn.textContent = "Sign in"; }
  });
  $("q").addEventListener("input", draw);
  $("refresh").addEventListener("click", load);
  if (SIAuth.enabled) SIAuth.onChange(() => start());
  start();
});
