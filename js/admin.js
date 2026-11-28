/* =========================================================
   SwipeInvite: team dashboard (admin.html)
   Sign in with Google; only emails in the Supabase "admins" list
   get data back (the database checks this, not this page).
   ========================================================= */
(function () {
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

  let db = { invites: [], drafts: [], customers: [] }, tab = "invites";

  const ic = {
    open: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/></svg>',
    copy: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/></svg>',
    del: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/></svg>',
    mail: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m4 7 8 6 8-6"/></svg>'
  };
  const who = r => r.email ? `<span class="adm-who">${esc(r.customer || r.email)}${r.customer ? ` <small>${esc(r.email)}</small>` : ""}</span>` : `<span class="adm-who adm-guest">Guest checkout</span>`;
  const thumb = slug => { const t = TEMPLATES.find(x => x.slug === slug); return t ? `<img class="adm-thumb" src="${esc(t.cover)}" alt="" loading="lazy">` : `<span class="adm-thumb"></span>`; };

  function rowInvite(r) {
    const link = `${location.origin}/i/${r.id}`, p = r.payment || {};
    return `<article class="adm-row">
      ${thumb(r.template)}
      <div class="adm-info">
        <div class="adm-line1"><b>${esc(names(r.data) || "Unnamed invite")}</b><span class="adm-pill adm-pill--live">Live</span>${p.demo ? '<span class="adm-pill">Demo pay</span>' : ""}</div>
        <p class="adm-sub">${esc(tplName(r.template))} · <span class="adm-link">/i/${esc(r.id)}</span></p>
        <p class="adm-sub">${who(r)}</p>
        <p class="adm-sub">${p.amount ? inr(p.amount) + " · " : ""}${esc(p.method || "")}${p.id ? " · " + esc(p.id) : ""} · ${when(r.created_at)}${r.updated_at && r.updated_at !== r.created_at ? " · edited " + ago(r.updated_at) : ""}</p>
      </div>
      <div class="adm-acts">
        <a class="adm-act" href="${esc(link)}" target="_blank" rel="noopener" title="Open">${ic.open}<span>Open</span></a>
        <button class="adm-act" type="button" data-copy="${esc(link)}" title="Copy link">${ic.copy}<span>Copy</span></button>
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

  function draw() {
    const q = $("q").value.trim().toLowerCase();
    const rows = db[tab].filter(r => !q || JSON.stringify(r).toLowerCase().includes(q));
    const fn = { invites: rowInvite, drafts: rowDraft, customers: rowCustomer }[tab];
    $("list").innerHTML = rows.map(fn).join("");
    show("empty", !rows.length);
    $("empty").textContent = q ? "No matches." : "Nothing here yet.";
  }
  function stats() {
    $("s-live").textContent = db.invites.length;
    $("s-drafts").textContent = db.drafts.length;
    $("s-cust").textContent = db.customers.length;
    const total = db.invites.reduce((a, r) => a + (Number(r.payment && r.payment.amount) || 0), 0);
    $("s-pay").textContent = inr(total);
    $("s-demo").textContent = db.invites.some(r => r.payment && r.payment.demo) ? "(demo)" : "";
    ["invites", "drafts", "customers"].forEach(k => $("c-" + k).textContent = db[k].length);
  }

  async function load() {
    $("refresh").disabled = true;
    try {
      const d = await rpc("admin_overview");
      db = { invites: d.invites || [], drafts: d.drafts || [], customers: d.customers || [] };
      stats(); draw();
    } catch (e) {
      if (e.status === 403 || e.status === 401 || e.status === 400) return denied();
      if (e.status === 404) { message("The admin setup hasn't been run in Supabase yet (admin-setup.sql)."); return; }
      message("Couldn't load the dashboard. " + e.message);
    } finally { $("refresh").disabled = false; }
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
    $("adm-first").textContent = full.split(/[\s@]/)[0];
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
  $("q").addEventListener("input", draw);
  $("refresh").addEventListener("click", load);
  if (SIAuth.enabled) SIAuth.onChange(() => start());
  start();
})();
