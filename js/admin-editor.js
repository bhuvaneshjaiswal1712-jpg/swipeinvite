/* =========================================================
   SwipeInvite: Site editor (Team dashboard → Edit site)
   For admins only. Saves to Supabase (site_content "site");
   the database refuses anyone who isn't on the admins list.
   ========================================================= */
(window.SIContent ? SIContent.ready : Promise.resolve()).then(function () {
  const $ = id => document.getElementById(id);
  const open = $("open-editor"), ed = $("editor"), dash = $("dash");
  if (!open || !ed) return;

  async function rpc(fn, body = {}) {
    const r = await fetch(`${SUPABASE_URL}/rest/v1/rpc/${fn}`, {
      method: "POST",
      headers: { apikey: SUPABASE_ANON_KEY, Authorization: "Bearer " + SIAuth.token, "Content-Type": "application/json" },
      body: JSON.stringify(body)
    });
    const t = await r.text();
    if (!r.ok) { let m = t; try { m = JSON.parse(t).message || t; } catch (e) {} throw new Error(m || "Request failed (" + r.status + ")"); }
    return t ? JSON.parse(t) : null;
  }
  const when = iso => { try { return new Date(iso).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" }); } catch (e) { return ""; } };
  const toast = m => { const t = $("toast"); if (!t) return; t.textContent = m; t.classList.add("is-on"); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove("is-on"), 2600); };

  let state = null, dirty = false;
  const base = (window.SIContent && SIContent.baseTemplates) || TEMPLATES;

  async function builtInFaq() {
    try {
      const html = await (await fetch("index.html?v=" + Date.now(), { cache: "no-store" })).text();
      const doc = new DOMParser().parseFromString(html, "text/html");
      return [...doc.querySelectorAll("#faq .faq details")].map(d => ({ q: (d.querySelector("summary") || {}).textContent || "", a: ((d.querySelector("p") || {}).textContent || "").trim() }));
    } catch (e) { return []; }
  }

  async function load() {
    $("ed-status").textContent = "Loading…";
    let cur = null;
    try {
      const r = await fetch(`${SUPABASE_URL}/rest/v1/site_content?key=eq.site&select=value,updated_at,updated_by`, { headers: { apikey: SUPABASE_ANON_KEY }, cache: "no-store" });
      const rows = r.ok ? await r.json() : [];
      cur = rows[0] || null;
    } catch (e) {}
    const v = (cur && cur.value) || {};
    const D = SIContent.defaults;
    state = {
      paused: !!v.paused, paused_msg: v.paused_msg || "",
      banner: { on: !!(v.banner && v.banner.on), text: (v.banner && v.banner.text) || "", link: (v.banner && v.banner.link) || "" },
      price: v.price || D.price, free_edits: v.free_edits ?? D.free_edits,
      whatsapp: v.whatsapp || D.whatsapp, email: v.email || D.email, instagram: v.instagram || "",
      support_name: v.support_name ?? D.support_name, support_phone: v.support_phone || D.support_phone,
      templates: v.templates || {},
      faq: Array.isArray(v.faq) && v.faq.length ? v.faq : await builtInFaq()
    };
    draw();
    $("ed-status").textContent = cur ? `Last saved ${when(cur.updated_at)} by ${cur.updated_by || "team"}` : "Nothing changed yet. The site uses its built-in settings.";
    dirty = false; $("ed-save").disabled = true;
    loadHistory();
  }

  const field = (label, html, hint) => `<label class="ed-f"><span>${label}</span>${html}${hint ? `<small>${hint}</small>` : ""}</label>`;
  const inp = (k, v, attrs = "") => `<input data-k="${k}" value="${esc(v ?? "")}" ${attrs}>`;
  const chk = (k, v, text) => `<label class="ed-check"><input type="checkbox" data-k="${k}" ${v ? "checked" : ""}><span>${text}</span></label>`;

  function draw() {
    const T = state.templates;
    const rows = base.map((t, i) => ({ t, o: T[t.slug] || {}, i })).sort((a, b) => (Number.isFinite(+a.o.order) ? +a.o.order : a.i) - (Number.isFinite(+b.o.order) ? +b.o.order : b.i));
    $("ed-body").innerHTML = `
      <section class="ed-card ed-card--alert">
        <h3>Emergency</h3>
        ${chk("paused", state.paused, "<b>Pause new orders</b>: nobody can pay until you switch this off (existing invites keep working)")}
        ${field("Message shown while paused", inp("paused_msg", state.paused_msg, 'placeholder="New orders are paused for a short while. Please check back soon."'))}
        ${chk("banner.on", state.banner.on, "<b>Show a banner</b> at the top of every page")}
        ${field("Banner text", inp("banner.text", state.banner.text, 'placeholder="Diwali offer: …" maxlength="140"'))}
        ${field("Banner link (optional)", inp("banner.link", state.banner.link, 'placeholder="templates.html or https://…"'))}
      </section>

      <section class="ed-card">
        <h3>Price &amp; contact</h3>
        <div class="ed-grid">
          ${field("Price for every design (₹)", inp("price", state.price, 'type="number" min="1" max="100000" step="1"'), "Changes the price on the whole site and at Razorpay checkout.")}
          ${field("Free changes after going live", inp("free_edits", state.free_edits, 'type="number" min="0" max="50" step="1"'), "For new invites from now on.")}
          ${field("WhatsApp number", inp("whatsapp", state.whatsapp, 'inputmode="numeric" placeholder="918619038319"'), "With 91, no + or spaces.")}
          ${field("Support person (bottom of every page)", inp("support_name", state.support_name, 'placeholder="Arnav" maxlength="40"'))}
          ${field("Support phone", inp("support_phone", state.support_phone, 'inputmode="numeric" placeholder="918619038315"'), "With 91, no + or spaces. Shown for calls and WhatsApp.")}
          ${field("Support email", inp("email", state.email, 'type="email"'))}
          ${field("Instagram", inp("instagram", state.instagram, 'placeholder="@swipeinvite"'), "Leave empty to hide the link.")}
        </div>
      </section>

      <section class="ed-card">
        <h3>Designs <small>${base.length} designs · untick to hide one from the site</small></h3>
        <div class="ed-tpls">${rows.map(({ t, o }, idx) => `
          <div class="ed-tpl${o.hidden ? " is-hidden" : ""}" data-slug="${esc(t.slug)}">
            <img src="${esc(t.cover)}" alt="" loading="lazy">
            <div class="ed-tpl-main">
              <div class="ed-tpl-top">
                ${chk(`t.${t.slug}.show`, !o.hidden, "Show on site")}
                <span class="ed-move"><button type="button" data-move="-1" title="Move up" ${idx === 0 ? "disabled" : ""}>↑</button><button type="button" data-move="1" title="Move down" ${idx === rows.length - 1 ? "disabled" : ""}>↓</button></span>
              </div>
              <div class="ed-grid ed-grid--3">
                ${field("Name", inp(`t.${t.slug}.name`, o.name || "", `placeholder="${esc(t.name)}"`))}
                ${field("Badge", inp(`t.${t.slug}.badge`, o.badge || "", 'placeholder="e.g. New, Bestseller" maxlength="20"'))}
                ${field("Opens with", inp(`t.${t.slug}.opening`, o.opening || "", `placeholder="${esc(t.opening || "")}"`))}
                ${field("Style", inp(`t.${t.slug}.style`, o.style || "", `placeholder="${esc(t.style)}"`))}
                ${field("Region", inp(`t.${t.slug}.region`, o.region || "", `placeholder="${esc(t.region)}"`))}
              </div>
              ${field("Description", `<textarea data-k="t.${t.slug}.blurb" rows="2" placeholder="${esc(t.blurb)}">${esc(o.blurb || "")}</textarea>`, "Empty boxes keep the original wording shown in grey.")}
            </div>
          </div>`).join("")}
        </div>
      </section>

      <section class="ed-card">
        <h3>FAQ <small>questions on the homepage</small></h3>
        <div id="ed-faq">${state.faq.map((f, i) => `
          <div class="ed-faq" data-i="${i}">
            ${field("Question", `<input data-faq="q" value="${esc(f.q)}">`)}
            ${field("Answer", `<textarea data-faq="a" rows="2">${esc(f.a)}</textarea>`)}
            <button class="adm-act adm-act--del" type="button" data-faq-del="${i}">Remove</button>
          </div>`).join("")}
        </div>
        <button class="btn btn--outline btn--sm" type="button" id="ed-faq-add">+ Add a question</button>
      </section>

      <section class="ed-card">
        <h3>History <small>every save is kept; restore one, then press Save</small></h3>
        <div id="ed-hist"><p class="note">Loading…</p></div>
      </section>`;
  }

  function collect() {
    ed.querySelectorAll("[data-k]").forEach(el => {
      const k = el.dataset.k, v = el.type === "checkbox" ? el.checked : el.value.trim();
      if (k.startsWith("t.")) {
        const [, slug, prop] = k.split(".");
        const o = state.templates[slug] = state.templates[slug] || {};
        if (prop === "show") { if (v) delete o.hidden; else o.hidden = true; }
        else if (v) o[prop] = v; else delete o[prop];
      } else if (k.startsWith("banner.")) state.banner[k.split(".")[1]] = v;
      else state[k] = v;
    });
    state.faq = [...ed.querySelectorAll(".ed-faq")].map(r => ({ q: r.querySelector('[data-faq="q"]').value.trim(), a: r.querySelector('[data-faq="a"]').value.trim() })).filter(f => f.q);
  }
  function value() {
    collect();
    const price = Math.round(Number(state.price)), fe = Math.round(Number(state.free_edits));
    if (!(price >= 1 && price <= 100000)) throw new Error("Price must be between ₹1 and ₹1,00,000.");
    if (!(fe >= 0 && fe <= 50)) throw new Error("Free changes must be between 0 and 50.");
    const wa = String(state.whatsapp).replace(/\D/g, "");
    if (!/^\d{10,13}$/.test(wa)) throw new Error("WhatsApp number should be like 918619038319.");
    const tpl = {};
    Object.entries(state.templates).forEach(([s, o]) => { if (o && Object.keys(o).length) tpl[s] = o; });
    if (!base.some(t => !(tpl[t.slug] && tpl[t.slug].hidden))) throw new Error("Keep at least one design visible.");
    const sp = String(state.support_phone || "").replace(/\D/g, "");
    if (sp && !/^\d{10,13}$/.test(sp)) throw new Error("Support phone should be like 918619038315.");
    return { price, free_edits: fe, whatsapp: wa, email: state.email, instagram: state.instagram, support_name: state.support_name, support_phone: sp,
      paused: !!state.paused, paused_msg: state.paused_msg, banner: state.banner, templates: tpl, faq: state.faq };
  }

  async function save() {
    let v;
    try { v = value(); } catch (e) { toast(e.message); $("ed-status").textContent = e.message; return; }
    $("ed-save").disabled = true; $("ed-save").textContent = "Saving…";
    try {
      await rpc("admin_set_content", { p_key: "site", p_value: v });
      try { localStorage.setItem("si-site-v2", JSON.stringify({ v })); } catch (e) {}
      dirty = false; toast("Saved. The site shows it now.");
      $("ed-status").textContent = `Saved just now. Open the site in a new tab to check.`;
      loadHistory();
    } catch (e) { toast("Couldn't save: " + e.message); $("ed-save").disabled = false; }
    finally { $("ed-save").textContent = "Save changes"; }
  }

  async function loadHistory() {
    const box = $("ed-hist"); if (!box) return;
    try {
      const h = await rpc("admin_content_history", { p_key: "site" });
      box.innerHTML = h && h.length ? `<ul class="ed-hist">${h.map((x, i) => `<li><span>${when(x.saved_at)} · ${esc(x.saved_by || "team")} · ₹${esc(String(x.value.price || ""))}${x.value.paused ? " · paused" : ""}</span>${i ? `<button class="btn btn--outline btn--sm" type="button" data-restore="${x.id}">Restore</button>` : "<small>current</small>"}</li>`).join("")}</ul>` : `<p class="note">No saves yet.</p>`;
      box._h = h || [];
    } catch (e) { box.innerHTML = `<p class="note">History isn't available (${esc(e.message)}).</p>`; }
  }

  // events
  open.addEventListener("click", () => { dash.hidden = true; ed.hidden = false; window.scrollTo(0, 0); if (!state) load(); });
  $("ed-back").addEventListener("click", () => {
    if (dirty && !confirm("You have changes that aren't saved. Leave without saving?")) return;
    ed.hidden = true; dash.hidden = false; window.scrollTo(0, 0);
  });
  $("ed-save").addEventListener("click", save);
  ed.addEventListener("input", () => { dirty = true; $("ed-save").disabled = false; });
  ed.addEventListener("change", e => {
    dirty = true; $("ed-save").disabled = false;
    const row = e.target.closest(".ed-tpl"); if (row && e.target.matches('input[type="checkbox"]')) row.classList.toggle("is-hidden", !e.target.checked);
  });
  ed.addEventListener("click", e => {
    const mv = e.target.closest("[data-move]");
    if (mv) {
      collect();
      const slugs = [...ed.querySelectorAll(".ed-tpl")].map(r => r.dataset.slug);
      const i = slugs.indexOf(mv.closest(".ed-tpl").dataset.slug), j = i + Number(mv.dataset.move);
      if (j < 0 || j >= slugs.length) return;
      [slugs[i], slugs[j]] = [slugs[j], slugs[i]];
      slugs.forEach((s, n) => { (state.templates[s] = state.templates[s] || {}).order = n; });
      draw(); loadHistory(); dirty = true; $("ed-save").disabled = false; return;
    }
    if (e.target.id === "ed-faq-add") { collect(); state.faq.push({ q: "", a: "" }); drawKeepFaq(); return; }
    const del = e.target.closest("[data-faq-del]");
    if (del) { collect(); const rowsNow = [...ed.querySelectorAll(".ed-faq")]; const idx = rowsNow.indexOf(del.closest(".ed-faq")); state.faq.splice(idx, 1); drawKeepFaq(); return; }
    const rs = e.target.closest("[data-restore]");
    if (rs) {
      const h = ($("ed-hist")._h || []).find(x => String(x.id) === rs.dataset.restore);
      if (!h) return;
      const v = h.value || {};
      state = { ...state, ...v, banner: { on: false, text: "", link: "", ...(v.banner || {}) }, templates: v.templates || {}, faq: v.faq || [] };
      draw(); loadHistory(); dirty = true; $("ed-save").disabled = false;
      toast("Restored into the form. Press Save changes to put it live.");
    }
  });
  function drawKeepFaq() {
    const keepFaq = state.faq;
    draw(); state.faq = keepFaq; loadHistory(); dirty = true; $("ed-save").disabled = false;
    const last = ed.querySelector(".ed-faq:last-child input"); if (last && !last.value) last.focus();
  }
  window.addEventListener("beforeunload", e => { if (dirty) { e.preventDefault(); e.returnValue = ""; } });
});
