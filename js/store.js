/* =========================================================
   SwipeInvite: publishing a customer's invite.
   With Supabase set up (js/data.js) the couple gets a short link,
   /i/<names>-<code>. Without it (demo mode) the link carries the
   details inside it, so it still works on any phone.
   Supabase table "invites": id text primary key, template text,
   data jsonb, payment jsonb, created_at timestamptz default now().
   ========================================================= */
window.SIStore = (function () {
  const online = () => !!(typeof SUPABASE_URL !== "undefined" && SUPABASE_URL && SUPABASE_ANON_KEY);
  const head = () => ({ apikey: SUPABASE_ANON_KEY, Authorization: "Bearer " + SUPABASE_ANON_KEY, "Content-Type": "application/json" });
  const slugify = s => String(s || "").toLowerCase().normalize("NFKD").replace(/[^\w\s-]/g, "").trim().replace(/[\s_]+/g, "-").replace(/-+/g, "-").slice(0, 40) || "invite";
  const code = () => Math.random().toString(36).slice(2, 6);

  async function publish(template, data, names, payment) {
    const origin = location.origin;
    if (!online()) {
      return { link: `${origin}/invites/${template}/#d=${LZString.compressToEncodedURIComponent(JSON.stringify(data))}`, short: false };
    }
    for (let tries = 0; tries < 4; tries++) {
      const id = `${slugify(names)}-${code()}`;
      const r = await fetch(`${SUPABASE_URL}/rest/v1/invites`, {
        method: "POST", headers: { ...head(), Prefer: "return=minimal" },
        body: JSON.stringify({ id, template, data, payment })
      });
      if (r.ok) return { link: `${origin}/i/${id}`, short: true, id };
      if (r.status !== 409) throw new Error("Could not save the invite (" + r.status + ")");
    }
    throw new Error("Could not create a link, please try again");
  }

  async function load(id) {
    const r = await fetch(`${SUPABASE_URL}/rest/v1/invites?id=eq.${encodeURIComponent(id)}&select=template,data`, { headers: head() });
    if (!r.ok) throw new Error("Could not load the invite (" + r.status + ")");
    const rows = await r.json();
    return rows[0] || null;
  }

  return { online, publish, load };
})();
