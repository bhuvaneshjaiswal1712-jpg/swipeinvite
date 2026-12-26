/* =========================================================
   SwipeInvite — shared site script
   Header + footer live here so you edit them in one place.
   ========================================================= */

const ICONS = {
  menu: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg>',
  close: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>',
  up: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M12 19V5M5 12l7-7 7 7"/></svg>'
};
const reduceMotion = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const BRAND = `<img src="assets/logo-mark-sm.png" alt="" width="46" height="44" decoding="async">
  <span class="brand-word"><b>SWIPEINVITE</b><small>DIGITAL INVITATIONS</small></span>`;

function renderHeader() {
  const el = document.getElementById("site-header");
  if (!el) return;
  el.className = "header";
  const here = location.pathname.split("/").pop() || "index.html";
  const cur = f => (here === f ? ' aria-current="page"' : "");
  el.innerHTML = `
    <div class="wrap">
      <a class="brand" href="index.html" aria-label="SwipeInvite home">${BRAND}</a>
      <button class="menu-btn" type="button" aria-label="Open menu" aria-expanded="false" aria-controls="nav">${ICONS.menu}</button>
      <nav class="nav" id="nav" aria-label="Main">
        <a href="templates.html"${cur("templates.html")}>Templates</a>
        <a href="index.html#how">How it works</a>
        <a href="index.html#pricing">Pricing</a>
        <a href="index.html#faq">FAQ</a>
        <button class="nav-login" type="button" data-nav-login><span class="g" aria-hidden="true">G</span>Log in</button>
        <div class="nav-user" hidden>
          <button class="nav-user-btn" type="button" aria-haspopup="true" aria-expanded="false"><span class="acc-ic is-user" aria-hidden="true"></span><span class="nu-first"></span><svg class="nu-car" viewBox="0 0 12 12" width="12" height="12" aria-hidden="true"><path d="M2.5 4.5 6 8l3.5-3.5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg></button>
          <div class="nav-user-menu" role="menu">
            <div class="nu-who"><span class="acc-ic is-user" aria-hidden="true"></span><p><b class="nu-name"></b><small class="nu-mail"></small></p></div>
            <a class="nu-dash" href="admin.html" role="menuitem" hidden>Team dashboard</a>
            <button class="nu-out" type="button" role="menuitem" data-switch>Use another account</button>
            <button class="nu-out" type="button" role="menuitem" data-signout>Sign out</button>
          </div>
        </div>
        <a class="nav-account" href="account.html"${cur("account.html")}><span class="acc-ic" aria-hidden="true"></span><span class="acc-label">My invites</span></a>
        <a class="btn btn--primary btn--sm" href="templates.html">Start your invite</a>
      </nav>
    </div>`;
  const btn = el.querySelector(".menu-btn"), nav = el.querySelector(".nav");
  const setOpen = open => {
    nav.classList.toggle("is-open", open);
    btn.setAttribute("aria-expanded", open);
    btn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    btn.innerHTML = open ? ICONS.close : ICONS.menu;
  };
  btn.addEventListener("click", () => setOpen(!nav.classList.contains("is-open")));
  nav.querySelectorAll("a").forEach(a => a.addEventListener("click", () => setOpen(false)));
  document.addEventListener("keydown", e => { if (e.key === "Escape" && nav.classList.contains("is-open")) { setOpen(false); btn.focus(); } });
  document.addEventListener("click", e => { if (nav.classList.contains("is-open") && !e.composedPath().includes(el)) setOpen(false); });
  // Log in / signed-in profile (before "My invites")
  const login = el.querySelector(".nav-login"), box = el.querySelector(".nav-user"), ubtn = box.querySelector(".nav-user-btn");
  const authOn = !!(window.SIAuth && SIAuth.enabled);
  login.addEventListener("click", () => { setOpen(false); if (authOn) SIAuth.signIn(location.href); else location.href = "account.html"; });
  const setMenu = open => { box.classList.toggle("is-open", open); ubtn.setAttribute("aria-expanded", open); };
  ubtn.addEventListener("click", e => { e.stopPropagation(); setMenu(!box.classList.contains("is-open")); });
  document.addEventListener("click", e => { if (!e.composedPath().includes(box)) setMenu(false); });
  document.addEventListener("keydown", e => { if (e.key === "Escape") setMenu(false); });
  box.querySelector("[data-signout]").addEventListener("click", async () => { await SIAuth.signOut(); location.reload(); });
  box.querySelector("[data-switch]").addEventListener("click", () => SIAuth.signIn(location.href, true));
  if (authOn) {
    const paint = () => {
      const u = SIAuth.user;
      login.hidden = !!u; box.hidden = !u;
      if (!u) return;
      const full = SIAuth.name(), pic = SIAuth.avatar();
      box.querySelector(".nu-first").textContent = full.split(/[\s@]/)[0];
      box.querySelector(".nu-name").textContent = full;
      box.querySelector(".nu-mail").textContent = u.email || "";
      box.querySelectorAll(".acc-ic").forEach(ic => { if (pic) { ic.style.backgroundImage = `url("${pic}")`; ic.textContent = ""; } else ic.textContent = (full[0] || "").toUpperCase(); });
      // the dashboard link only appears for admin accounts (checked by the database)
      const dash = box.querySelector(".nu-dash");
      dash.hidden = true;
      SIAuth.isAdmin().then(ok => { dash.hidden = !ok; });
    };
    login.hidden = true; // avoid a flash before we know
    SIAuth.onChange(paint); SIAuth.ready.then(paint);
  }
  const onScroll = () => el.classList.toggle("is-scrolled", window.scrollY > 8);
  window.addEventListener("scroll", onScroll, { passive: true }); onScroll();
}

function renderFooter() {
  const el = document.getElementById("site-footer");
  if (!el) return;
  el.className = "footer";
  el.innerHTML = `
    <div class="wrap">
      <div class="footer-top">
        <div>
          <a class="brand" href="index.html" aria-label="SwipeInvite home">${BRAND.replace('decoding="async"', 'loading="lazy" decoding="async"')}</a>
          <p class="footer-tag">One link. Every celebration.</p>
        </div>
        ${SUPPORT_PHONE ? `<div class="footer-support">
          <p class="footer-support-label">Support</p>
          <p class="footer-support-name">${esc(SUPPORT_NAME || "SwipeInvite support")}</p>
          <p class="footer-support-links"><a href="tel:+${esc(SUPPORT_PHONE)}">${esc(prettyPhone(SUPPORT_PHONE))}</a><a href="${waLink("Hi " + (SUPPORT_NAME || "SwipeInvite") + ", I need help with my invite.", SUPPORT_PHONE)}" target="_blank" rel="noopener">WhatsApp</a></p>
          <p class="footer-support-links"><a href="mailto:${esc(CONTACT_EMAIL)}">${esc(CONTACT_EMAIL)}</a></p>
        </div>` : ""}
        <nav class="footer-links" aria-label="Footer">
          <a href="templates.html">Templates</a>
          <a href="index.html#how">How it works</a>
          <a href="index.html#pricing">Pricing</a>
          <a href="index.html#faq">FAQ</a>
          <a href="${waLink("Hi SwipeInvite!")}" target="_blank" rel="noopener">WhatsApp us</a>
          ${/instagram\.com\/[^/]+/.test(INSTAGRAM_URL) ? `<a href="${esc(INSTAGRAM_URL)}" target="_blank" rel="noopener">Instagram</a>` : ""}
        </nav>
      </div>
      <div class="footer-bottom">
        <span>© ${new Date().getFullYear()} SwipeInvite. All rights reserved.</span>
        <span class="footer-legal"><a href="contact.html">Contact</a><a href="privacy.html">Privacy</a><a href="terms.html">Terms</a><a href="terms.html#refunds">Refunds</a></span>
      </div>
    </div>`;
}

function initReveal(scope = document) {
  const els = scope.querySelectorAll(".reveal:not(.is-in)");
  if (!("IntersectionObserver" in window) || reduceMotion()) { els.forEach(e => e.classList.add("is-in")); return; }
  const io = new IntersectionObserver(entries => {
    entries.forEach(en => { if (en.isIntersecting) { en.target.classList.add("is-in"); io.unobserve(en.target); } });
  }, { threshold: .12, rootMargin: "0px 0px -40px 0px" });
  els.forEach(e => io.observe(e));
}

/* ---------- Mini invite: small static preview (fast, no iframe) ---------- */
function miniInvite(t, pIndex = 0, n1 = DEMO_INVITE.name1, n2 = DEMO_INVITE.name2, swipe = false) {
  const p = t.palettes[pIndex] || t.palettes[0];
  const longest = Math.max(...`${n1} ${n2}`.split(/\s+/).map(w => w.length));   // long names get smaller letters
  return `<div class="mini mini--${t.ornament}" style="${PALETTE.style(p)}">
    ${ORN.frame(t.ornament)}
    <div class="m-body">
      <div class="m-top">Together with their families</div>
      <div class="m-pair"${longest > 7 ? ` style="--mk:${Math.max(.42, 7.6 / longest).toFixed(2)}"` : ""}><div class="m-name">${esc(n1)}</div><div class="m-amp">&amp;</div><div class="m-name">${esc(n2)}</div></div>
      <div class="m-rule">${ORN.glyph(t.ornament)}</div>
      <div class="m-date">${prettyDate(DEMO_INVITE.date)}</div>
      <div class="m-city">${esc(DEMO_INVITE.city.split(",")[0])}</div>
    </div>
    ${swipe ? `<div class="m-swipe">${ICONS.up}Swipe up</div>` : ""}
  </div>`;
}
const phone = (inner, cls = "") => `<div class="phone ${cls}"><div class="screen">${inner}</div></div>`;

function templateCard(t) {
  const cover = `<div class="phone"><div class="screen"><img class="cover-img" src="${esc(t.cover)}" alt="" loading="lazy" decoding="async"></div></div>`;
  if (t.soon) {
    return `<article class="card card--soon reveal">
    <div class="card-preview">${cover}<span class="soon-badge">Coming soon</span></div>
    <div class="card-body">
      <div class="card-meta"><h3>${esc(t.name)}</h3><span class="price">Coming soon</span></div>
      <p class="tags">${esc(t.region)} · ${esc(t.style)}</p>
      <p class="card-line">${esc(t.blurb)}</p>
    </div>
    <div class="card-actions card-actions--one">
      <a class="btn btn--outline btn--sm" href="${waLink(`Hi SwipeInvite! Please tell me when the ${t.name} invite is ready.`)}" target="_blank" rel="noopener">Notify me<span class="sr-only"> when ${esc(t.name)} is ready</span></a>
    </div>
  </article>`;
  }
  return `<article class="card reveal">
    <a class="card-preview" href="template.html?t=${t.slug}" aria-label="${esc(t.name)} template details">${cover}<span class="live-badge">Live demo</span>${t.badge ? `<span class="soon-badge card-badge">${esc(t.badge)}</span>` : ""}</a>
    <div class="card-body">
      <div class="card-meta"><h3><a href="template.html?t=${t.slug}">${esc(t.name)}</a></h3><span class="price">${esc(t.price)}</span></div>
      <p class="card-plan">${t.pages} animated pages · all included</p>
      <p class="tags">${esc(t.region)} · ${esc(t.style)}</p>
      ${t.opening ? `<p class="card-line">Opens with: <b>${esc(t.opening)}</b></p>` : ""}
    </div>
    <div class="card-actions">
      <a class="btn btn--outline btn--sm" href="${esc(t.demo)}" target="_blank" rel="noopener">Live demo<span class="sr-only"> of ${esc(t.name)} (opens in new tab)</span></a>
      <a class="btn btn--primary btn--sm" href="details.html?t=${t.slug}">Personalise<span class="sr-only"> ${esc(t.name)}</span></a>
    </div>
  </article>`;
}

/* ---------- Home hero gate: a different couple every time the doors open ---------- */
function initGate() {
  const gate = document.getElementById("gate");
  if (!gate || gate.dataset.ready) return;
  gate.dataset.ready = "1";
  const hint = document.getElementById("gate-open");
  const replay = document.getElementById("gate-replay");
  const caption = document.getElementById("gate-caption");
  const petals = document.getElementById("gate-petals");
  const imgBg = gate.querySelector(".gate-courtyard"), imgG = gate.querySelector(".puppet--groom img"), imgB = gate.querySelector(".puppet--bride img");
  // each scene sets where its puppets stand so their feet are on the floor
  const COUPLES = [
    { key: "rajasthani", label: "A Rajasthani wedding", bg: "assets/courtyard.webp", groom: "assets/puppet-groom.webp", bride: "assets/puppet-bride.webp", pos: {} },
    { key: "punjabi", label: "A Punjabi wedding", pos: { "--p-top": "3%" } },
    { key: "marathi", label: "A Marathi wedding", pos: { "--p-top": "3%" } },
    { key: "south", label: "A South Indian wedding", pos: { "--p-top": "3%" } },
    { key: "gujarati", label: "A Gujarati wedding", pos: { "--p-top": "3%" } },
    { key: "christian", label: "A Christian wedding", pos: { "--p-top": "19%", "--p-w": "39%", "--p-gl": "15%", "--p-br": "14%", "--p-bt": "25%" } }
  ].map(c => Object.assign({ bg: `assets/couples/${c.key}-bg.webp`, groom: `assets/couples/${c.key}-groom.webp`, bride: `assets/couples/${c.key}-bride.webp` }, c));
  const VARS = ["--p-top", "--p-w", "--p-gl", "--p-br", "--p-gt", "--p-bt"];
  const store = { get() { try { return parseInt(localStorage.getItem("si-couple"), 10) || 0; } catch (e) { return 0; } }, set(v) { try { localStorage.setItem("si-couple", v); } catch (e) {} } };

  // load + decode all three pictures of a couple before it is ever shown (no half-loaded or mixed couples)
  const cache = {};
  const fetchImg = src => new Promise(res => { const i = new Image(); i.decoding = "async"; i.onload = () => (i.decode ? i.decode() : Promise.resolve()).catch(() => {}).then(() => res(true)); i.onerror = () => res(false); i.src = src; });
  const load = i => cache[i] || (cache[i] = Promise.all([COUPLES[i].bg, COUPLES[i].groom, COUPLES[i].bride].map(fetchImg)).then(r => r.every(Boolean) || (delete cache[i], false)));
  const decodeEl = el => (el.decode ? el.decode() : Promise.resolve()).catch(() => {});
  let shown = -1;
  const apply = i => {
    const c = COUPLES[i];
    VARS.forEach(k => gate.style.removeProperty(k));
    Object.entries(c.pos).forEach(([k, v]) => gate.style.setProperty(k, v));
    imgBg.src = c.bg; imgG.src = c.groom; imgB.src = c.bride;
    shown = i;
    return Promise.all([imgBg, imgG, imgB].map(decodeEl));
  };
  // get couple i fully ready on screen; falls back to the Rajasthani pair if a set fails to load
  const prepare = async i => {
    if (shown === i) return i;
    if (!(await load(i))) i = 0;
    if (shown !== i) await apply(i);
    return i;
  };

  let cur = store.get() % COUPLES.length, timer, busy = false, swapT;
  let ready = prepare(cur).then(i => (cur = i));
  const warm = () => load((cur + 1) % COUPLES.length);   // fetch the next couple in the background
  if (document.readyState === "complete") setTimeout(warm, 600); else addEventListener("load", () => setTimeout(warm, 600), { once: true });

  const open = async () => {
    if (busy || gate.classList.contains("is-open")) return;
    busy = true;
    const slow = setTimeout(() => hint.classList.add("is-loading"), 150);
    await ready;
    clearTimeout(slow); hint.classList.remove("is-loading");
    busy = false;
    gate.classList.add("is-open");
    caption.innerHTML = `<span class="gc-who">${COUPLES[cur].label}</span>That's how your guests will feel.`;
    replay.hidden = false;
    store.set((cur + 1) % COUPLES.length);
    warm();
    if (!reduceMotion()) {
      petals.innerHTML = Array.from({ length: 26 }, () => {
        const ang = Math.random() * Math.PI * 2, dist = 120 + Math.random() * 220;
        return `<span style="--tx:${(Math.cos(ang) * dist).toFixed(0)}px;--ty:${(Math.sin(ang) * dist + 160).toFixed(0)}px;--r:${(Math.random() * 720 - 360).toFixed(0)}deg;--s:${(0.6 + Math.random() * 0.8).toFixed(2)};--d:${(2.4 + Math.random() * 2).toFixed(1)}s;--delay:${(0.4 + Math.random() * 0.6).toFixed(2)}s"></span>`;
      }).join("");
      timer = setTimeout(() => gate.classList.add("is-dancing"), 2300);
    } else {
      gate.classList.add("is-dancing");
    }
  };
  const close = () => {
    clearTimeout(timer);
    gate.classList.remove("is-open", "is-dancing");
    petals.innerHTML = "";
    caption.textContent = "Your guests open a door, not a PDF.";
    replay.hidden = true;
    hint.focus({ preventScroll: true });
    // the next couple goes in only after the doors have fully shut, so nobody sees the change
    const next = (cur + 1) % COUPLES.length;
    // opening again early simply waits until the doors have shut and the next couple is ready
    const doorsShut = new Promise(r => { swapT = setTimeout(r, reduceMotion() ? 0 : 1800); });
    ready = Promise.all([load(next), doorsShut]).then(() => prepare(next)).then(i => (cur = i));
  };
  gate.addEventListener("click", open);
  hint.addEventListener("click", e => { e.stopPropagation(); open(); });
  replay.addEventListener("click", close);
  let x0 = null, y0 = null;
  gate.addEventListener("touchstart", e => { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true });
  gate.addEventListener("touchend", e => {
    if (x0 === null) return;
    const dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0;
    if (Math.abs(dx) > 30 || dy < -30) open();
    x0 = y0 = null;
  });
}

/* ---------- Home ---------- */
function initHome() {
  const gate = document.getElementById("gate");
  if (!gate && !document.getElementById("hero-fan")) return;
  const fan = document.getElementById("hero-fan");
  if (fan) {
  const [c0, c1, c2] = [HERO_COUPLES[1] || ["Meera", "Kabir"], HERO_COUPLES[0], HERO_COUPLES[2] || ["Isha", "Rohan"]];
  fan.innerHTML =
    phone(miniInvite(findTemplate("gulabi"), 0, ...c0)) +
    `<div class="phone phone--lg"><div class="screen" id="hero-center">${miniInvite(findTemplate("shahi"), 0, ...c1, true)}</div></div>` +
    phone(miniInvite(findTemplate("sage"), 0, ...c2));

  // Rotate couple names on the centre phone
  const pair = document.querySelector("#hero-center .m-pair");
  if (!reduceMotion() && HERO_COUPLES.length > 1) {
    let i = 0;
    setInterval(() => {
      if (document.hidden) return;
      i = (i + 1) % HERO_COUPLES.length;
      pair.classList.add("is-out");
      setTimeout(() => {
        const names = pair.querySelectorAll(".m-name");
        names[0].textContent = HERO_COUPLES[i][0]; names[1].textContent = HERO_COUPLES[i][1];
        pair.classList.remove("is-out");
      }, 450);
    }, 3200);
  }

  }

  // Marquee: built from the styles and regions in data.js
  const words = [...new Set(TEMPLATES.flatMap(t => [t.style, t.region]))];
  const run = words.map(w => `<span>${esc(w)}</span><span class="star"></span>`).join("");
  const mq = document.getElementById("marquee-track");
  if (mq) mq.innerHTML = run + run;

  document.getElementById("featured").innerHTML = TEMPLATES.filter(t => !t.soon).map(templateCard).join("");

  // Try your names
  const tryBox = document.getElementById("try-phone");
  const in1 = document.getElementById("try-n1"), in2 = document.getElementById("try-n2");
  const shahi = findTemplate("shahi");
  const draw = () => { tryBox.innerHTML = miniInvite(shahi, 1, in1.value.trim() || DEMO_INVITE.name1, in2.value.trim() || DEMO_INVITE.name2, true); };
  in1.addEventListener("input", draw); in2.addEventListener("input", draw); draw();

  // Prices and WhatsApp links from data.js
  document.querySelectorAll("[data-plan]").forEach(el => { el.textContent = PRICE; });

  const talk = document.getElementById("talk-link");
  if (talk) talk.href = "custom.html";
}

/* ---------- Templates page ---------- */
function initTemplates() {
  const grid = document.getElementById("template-grid");
  if (!grid) return;
  const state = { style: "All", region: "All" };
  const rows = { style: document.getElementById("filter-style"), region: document.getElementById("filter-region") };
  const count = document.getElementById("result-count");
  const match = (t, s = state) => (s.style === "All" || t.style === s.style) && (s.region === "All" || t.region === s.region);

  // A chip only appears if at least one template has that value (given the other filter).
  function drawChips() {
    ["style", "region"].forEach(key => {
      const other = key === "style" ? "region" : "style";
      const values = [...new Set(TEMPLATES.filter(t => state[other] === "All" || t[other] === state[other]).map(t => t[key]))];
      if (state[key] !== "All" && !values.includes(state[key])) state[key] = "All";
      rows[key].querySelectorAll(".chip").forEach(c => c.remove());
      rows[key].insertAdjacentHTML("beforeend", ["All", ...values].map(v =>
        `<button class="chip" type="button" data-key="${key}" data-val="${esc(v)}" aria-pressed="${v === state[key]}">${esc(v)}</button>`).join(""));
    });
  }
  function draw() {
    const list = TEMPLATES.filter(t => match(t));
    grid.innerHTML = list.map(templateCard).join("");
    if (count) count.textContent = `${list.length} design${list.length === 1 ? "" : "s"}`;
    initReveal(grid);
  }
  document.querySelector(".filters").addEventListener("click", e => {
    const b = e.target.closest(".chip"); if (!b) return;
    state[b.dataset.key] = b.dataset.val;
    drawChips(); draw();
    const again = document.querySelector(`.chip[data-key="${b.dataset.key}"][data-val="${CSS.escape(b.dataset.val)}"]`);
    if (again) again.focus({ preventScroll: true });
    // phones: keep each chosen chip in view, clear of the faded edge
    Object.values(rows).forEach(row => { const on = row.querySelector('[aria-pressed="true"]'); if (on) row.scrollLeft = on.offsetLeft - row.offsetLeft - (row.clientWidth - on.offsetWidth) / 2; });
  });
  drawChips(); draw();
}

/* ---------- Template detail page ---------- */
function initDetail() {
  const root = document.getElementById("detail");
  if (!root) return;
  const t = findShowcase(new URLSearchParams(location.search).get("t"));
  document.title = `${t.name} – SwipeInvite`;
  document.getElementById("demo-frame").src = t.demo;

  root.querySelector("[data-name]").textContent = t.name;
  root.querySelector("[data-tags]").textContent = `${t.region} · ${t.style}`;
  root.querySelector("[data-blurb]").textContent = t.blurb;
  document.querySelectorAll("[data-price]").forEach(e => e.textContent = t.price);
  document.querySelectorAll("[data-plan-name]").forEach(e => e.textContent = `${t.pages} animated pages · everything included`);
  document.querySelectorAll("[data-tname]").forEach(e => e.textContent = t.name);
  // These invites come fully designed, so the colour and name pickers are not used here
  root.querySelectorAll(".opt").forEach(el => el.remove());
  const note = root.querySelector(".detail-visual .note");
  if (note && t.opening) note.textContent = `Live demo: "${t.opening}" to open it, then scroll.`;

  const demoUrl = new URL(t.demo, location.href).href;
  document.getElementById("open-demo").href = t.demo;
  document.getElementById("share-demo").href = waLink(`Look at this wedding invite design: ${demoUrl}`, "");
  document.querySelectorAll("[data-use]").forEach(a => {
    a.href = `details.html?t=${t.slug}`;
    a.textContent = "Add your details";
  });

  document.getElementById("related").innerHTML = TEMPLATES.filter(x => x.slug !== t.slug).slice(0, 3).map(templateCard).join("");

  // Mobile sticky bar: hide while the main button is on screen
  const bar = document.querySelector(".sticky-buy"), mainBtn = document.getElementById("use-main");
  if (bar && mainBtn && "IntersectionObserver" in window) {
    new IntersectionObserver(([en]) => bar.classList.toggle("is-hidden", en.isIntersecting)).observe(mainBtn);
  }
}

/* ---------- Phones: app-style bottom tab bar ---------- */
function renderTabbar() {
  const page = (location.pathname.split("/").pop() || "index").replace(/\.html$/, "") || "index";
  document.body.classList.add("pg-" + page);
  // pages with their own bottom bar (editor, template detail) or no site chrome skip it
  if (!document.getElementById("site-header") || ["details", "create", "demo", "template"].includes(page)) return;
  const ic = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const tab = (href, key, label, svg) => `<a href="${href}"${page === key ? ' aria-current="page"' : ""}>${svg}<span>${label}</span></a>`;
  const bar = document.createElement("nav");
  bar.className = "tabbar"; bar.setAttribute("aria-label", "Quick links");
  bar.innerHTML =
    tab("index.html", "index", "Home", ic('<path d="M4 11.5 12 5l8 6.5"/><path d="M6 10v9h12v-9"/><path d="M10 19v-5h4v5"/>')) +
    tab("templates.html", "templates", "Designs", ic('<rect x="4" y="3.5" width="7" height="11" rx="1.6"/><rect x="13" y="3.5" width="7" height="7" rx="1.6"/><rect x="13" y="12.5" width="7" height="8" rx="1.6"/><rect x="4" y="16.5" width="7" height="4" rx="1.2"/>')) +
    `<a class="tb-create" href="templates.html"><span class="tb-plus">${ic('<path d="M12 6v12M6 12h12"/>')}</span><span>Create</span></a>` +
    tab("account.html", "account", "My invites", ic('<circle cx="12" cy="8.5" r="3.5"/><path d="M5 20c1.2-3.6 4-5.5 7-5.5s5.8 1.9 7 5.5"/>')) +
    `<a href="${waLink("Hi SwipeInvite! I have a question about a wedding invite.")}" target="_blank" rel="noopener">${ic('<path d="M4.5 19.5 5.6 16A7.5 7.5 0 1 1 8.4 18.6z"/><path d="M9.2 9.4c.2 2.4 2.1 4.6 5.3 5.4l1-1.3-1.7-.9-.8.7c-1-.4-1.8-1.2-2.3-2.2l.7-.8-.8-1.8z"/>')}<span>Help</span></a>`;
  document.body.appendChild(bar);
  document.body.classList.add("has-tabbar");
}

/* ---------- Floating green WhatsApp button (every page) ---------- */
function renderWaFloat() {
  if (window.self !== window.top || document.querySelector(".wa-float")) return;
  const a = document.createElement("a");
  a.className = "wa-float"; a.target = "_blank"; a.rel = "noopener";
  a.href = waLink("Hi SwipeInvite! I have a question about a wedding invite.", typeof SUPPORT_PHONE !== "undefined" && SUPPORT_PHONE ? SUPPORT_PHONE : WHATSAPP_NUMBER);
  a.setAttribute("aria-label", "Chat with us on WhatsApp"); a.title = "Chat with us on WhatsApp";
  a.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413Z"/></svg>';
  document.body.appendChild(a);
  // out of the way while typing (on phones it sat on top of the form fields)
  const typing = e => e.target.matches && e.target.matches("input:not([type=radio]):not([type=checkbox]):not([type=file]), textarea, select");
  document.addEventListener("focusin", e => { if (typing(e)) a.classList.add("is-away"); });
  document.addEventListener("focusout", () => a.classList.remove("is-away"));
}

/* ---------- Paid, but the link wasn't made yet: a way back from any page ---------- */
async function renderPaidNotice() {
  if (document.getElementById("pay-rzp") || document.body.classList.contains("pg-details") || !document.getElementById("site-header")) return;
  const get = k => { try { return JSON.parse(localStorage.getItem(k) || "null"); } catch (e) { return null; } };
  let p = get("si-paid-pending");
  if (!p) {
    // checkout was opened but never reported back: ask the server if the money went through
    const o = get("si-open-order");
    if (!o || !o.claim || Date.now() - o.at > 7 * 864e5) return;
    try {
      const r = await fetch(SUPABASE_URL + "/functions/v1/razorpay-verify", { method: "POST", headers: { apikey: SUPABASE_ANON_KEY, "Content-Type": "application/json" }, body: JSON.stringify({ order_id: o.order_id, claim: o.claim }) });
      if (r.status === 404 || r.status === 400) localStorage.removeItem("si-open-order");
      if (r.ok && (await r.json()).paid) p = o;
    } catch (e) {}
  }
  if (!p || !p.template) return;
  const n = document.createElement("a");
  n.className = "paid-notice"; n.href = `details.html?t=${encodeURIComponent(p.template)}&step=99`;
  n.innerHTML = "<b>Your payment went through.</b> Tap here to get your invite link.";
  document.getElementById("site-header").after(n);
}

/* ---------- Visitor counts for the team dashboard ----------
   Adds 1 to a daily total, at most once per device per day for each thing.
   No name, address, device or cookie is sent. The team's own visits aren't counted. */
window.siStat = function (kind, slug = "") {
  try {
    if (window.self !== window.top || localStorage.getItem("si-team") === "1" || typeof SUPABASE_URL === "undefined" || !SUPABASE_URL) return;
    // only real visits to the real address (not Vercel's preview copies, robots or local testing)
    if ((navigator.webdriver || !/(^|\.)swipeinvite\.in$/.test(location.hostname)) && !localStorage.getItem("si-stat-test")) return;
    const day = new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });
    let seen = JSON.parse(localStorage.getItem("si-stat") || "{}");
    if (seen.day !== day) seen = { day };
    [...new Set(["", slug])].forEach(s => {
      const key = kind + ":" + s;
      if (seen[key]) return;
      seen[key] = 1;
      fetch(SUPABASE_URL + "/rest/v1/rpc/log_site", { method: "POST", keepalive: true, headers: { apikey: SUPABASE_ANON_KEY, "Content-Type": "application/json" }, body: JSON.stringify({ p_kind: kind, p_template: s }) }).catch(() => {});
    });
    localStorage.setItem("si-stat", JSON.stringify(seen));
  } catch (e) {}
};

/* ---------- Reviews from paying customers (approved by the team); hidden while there are none ---------- */
async function initReviews() {
  const sec = document.getElementById("reviews");
  if (!sec || typeof SUPABASE_URL === "undefined" || !SUPABASE_URL) return;
  try {
    const r = await fetch(SUPABASE_URL + "/rest/v1/rpc/get_reviews", { method: "POST", headers: { apikey: SUPABASE_ANON_KEY, "Content-Type": "application/json" }, body: "{}" });
    const list = r.ok ? await r.json() : [];
    if (!list.length) return;
    sec.querySelector(".reviews").innerHTML = list.map(x => {
      const t = TEMPLATES.find(k => k.slug === x.template);
      return `<figure class="review"><div class="rv-stars" role="img" aria-label="${+x.stars} out of 5 stars">${"★".repeat(+x.stars)}<i>${"★".repeat(5 - x.stars)}</i></div>
        <blockquote>${esc(x.body)}</blockquote>
        <figcaption><b>${esc(x.name)}</b>${[x.city, t && t.name + " design"].filter(Boolean).map(esc).join(" · ")}</figcaption></figure>`;
    }).join("");
    sec.hidden = false;
  } catch (e) {}
}

document.addEventListener("DOMContentLoaded", initGate);
document.addEventListener("DOMContentLoaded", () => (window.SIContent ? SIContent.ready : Promise.resolve()).then(() => {
  renderHeader();
  renderTabbar();
  renderWaFloat();
  renderPaidNotice();
  renderFooter();
  applySiteExtras();
  initHome();
  initTemplates();
  initDetail();
  initReveal();
  initReviews();
  const slug = new URLSearchParams(location.search).get("t") || "";
  const count = () => { siStat("visit"); if (document.body.classList.contains("pg-template") && TEMPLATES.some(t => t.slug === slug)) siStat("design", slug); };
  // signed-in team members are recognised first, so they aren't counted
  if (window.SIAuth && SIAuth.enabled) SIAuth.ready.then(u => u ? SIAuth.isAdmin() : false).then(count, count); else count();
}));

/* ---- Things the team sets in the Site editor ---- */
function applySiteExtras() {
  const S = typeof SITE !== "undefined" ? SITE : {};
  // contact page: number and email from the editor
  const wn = document.getElementById("c-wa-num");
  if (wn) wn.textContent = "+" + WHATSAPP_NUMBER.replace(/^(\d{2})(\d{5})(\d+)$/, "$1 $2 $3");
  const cs = document.getElementById("c-support");
  if (cs) { cs.hidden = !SUPPORT_PHONE; cs.href = "tel:+" + SUPPORT_PHONE; document.getElementById("c-sup-num").textContent = prettyPhone(SUPPORT_PHONE); document.getElementById("c-sup-name").textContent = SUPPORT_NAME || "SwipeInvite"; }
  const cm = document.getElementById("c-mail");
  if (cm) { cm.href = "mailto:" + CONTACT_EMAIL; const b = cm.querySelector("b"); if (b) b.textContent = CONTACT_EMAIL; }
  // prices written in page text
  document.querySelectorAll("[data-price-text]").forEach(el => { el.textContent = PRICE; });
  document.querySelectorAll("[data-free-edits]").forEach(el => { el.textContent = FREE_EDITS; });
  // announcement banner on top of every page
  const b = S.banner || {};
  if (b.on && b.text && !document.querySelector(".si-banner")) {
    const d = document.createElement(b.link ? "a" : "div");
    d.className = "si-banner";
    d.textContent = b.text;
    if (b.link) { d.href = b.link; if (/^https?:/.test(b.link)) { d.target = "_blank"; d.rel = "noopener"; } }
    document.body.prepend(d);
  }
  // orders paused: a clear notice on the pages where people buy
  if (S.paused && /templates|template|details|index|^$/.test((location.pathname.split("/").pop() || "").replace(".html", ""))) {
    if (!document.querySelector(".si-paused")) {
      const p = document.createElement("div");
      p.className = "si-paused"; p.setAttribute("role", "status");
      p.textContent = S.paused_msg || "New orders are paused for a short while. Please check back soon or message us on WhatsApp.";
      const main = document.querySelector("main") || document.body;
      main.prepend(p);
    }
  }
  // FAQ written by the team
  const faq = document.querySelector("#faq .faq");
  if (faq && Array.isArray(S.faq) && S.faq.filter(x => x && x.q).length) {
    faq.innerHTML = S.faq.filter(x => x && x.q).map(x => `<details><summary>${esc(x.q)}</summary><p>${esc(x.a || "").replace(/\n/g, "<br>")}</p></details>`).join("");
  }
}


/* ---- Personal guest links (My invites and the "your invite is live" screen) ----
   <div class="guest-maker" data-link="https://swipeinvite.in/i/…"> with an input,
   a [data-guest-copy] button and a [data-guest-wa] link. */
(function () {
  // swipeinvite.in/i/<invite>/Sharma-ji-and-family (capitals kept, spaces become dashes, Hindi works)
  const slugName = name => name.trim().replace(/[\/?#%]+/g, " ").replace(/\s+/g, "-").replace(/-+/g, "-").replace(/^-|-$/g, "").slice(0, 40);
  const guestLink = (link, name) => {
    const n = slugName(name);
    if (!n) return link;
    return /\/i\/[^/?#]+$/.test(link) ? `${link}/${encodeURIComponent(n).replace(/%2D/gi, "-")}` : link + (link.includes("?") ? "&" : "?") + "guest=" + encodeURIComponent(name.trim());
  };
  const waText = (name, link) => `${name ? "Dear " + name + ", you" : "You"}'re invited! 💌 Open our wedding invitation: ${link}`;
  const gmUpdate = box => {
    const name = box.querySelector("input").value.trim(), wa = box.querySelector("[data-guest-wa]");
    const link = name ? guestLink(box.dataset.link, name) : box.dataset.link;
    if (wa) wa.href = "https://wa.me/?text=" + encodeURIComponent(waText(name, link));
    return link;
  };
  // Many guests at once: one name per line -> a list of links
  const bulkDraw = box => {
    const out = box.querySelector(".guest-bulk-out"), ta = box.querySelector(".guest-bulk textarea");
    if (!out || !ta) return;
    const names = [...new Set(ta.value.split(/\n|,/).map(x => x.trim()).filter(Boolean))].slice(0, 500);
    out.innerHTML = names.length ? `<p class="note"><b>${names.length}</b> link${names.length === 1 ? "" : "s"} ready. <button class="btn btn--outline btn--sm" type="button" data-guest-copy-all>Copy all</button></p><ul>${names.map(n => {
      const l = guestLink(box.dataset.link, n);
      return `<li><span><b>${esc(n)}</b><small>${esc(l)}</small></span><span class="guest-row-btns"><button class="btn btn--outline btn--sm" type="button" data-guest-copy-one="${esc(l)}">Copy</button><a class="btn btn--primary btn--sm" href="https://wa.me/?text=${encodeURIComponent(waText(n, l))}" target="_blank" rel="noopener">WhatsApp</a></span></li>`;
    }).join("")}</ul>` : "";
    out.dataset.all = names.map(n => `${n}: ${guestLink(box.dataset.link, n)}`).join("\n");
  };
  window.SIGuestLinks = { refresh: () => document.querySelectorAll(".guest-maker").forEach(b => { gmUpdate(b); bulkDraw(b); }) };
  document.addEventListener("input", e => { const b = e.target.closest && e.target.closest(".guest-maker"); if (b) { gmUpdate(b); if (e.target.closest(".guest-bulk")) bulkDraw(b); } });
  // add the bulk box under every single-name maker
  const addBulk = box => {
    if (box.querySelector(".guest-bulk")) return;
    const d = document.createElement("details");
    d.className = "guest-bulk";
    d.innerHTML = `<summary>Many guests? Make all links at once</summary>
      <label><span>Paste your guest list, one name per line</span><textarea rows="5" placeholder="Sharma ji and family&#10;Verma family&#10;Priya & Rohan"></textarea></label>
      <div class="guest-bulk-out"></div>`;
    box.appendChild(d);
  };
  const scanBulk = () => document.querySelectorAll(".guest-maker").forEach(addBulk);
  new MutationObserver(scanBulk).observe(document.documentElement, { childList: true, subtree: true });
  document.addEventListener("DOMContentLoaded", scanBulk); scanBulk();
  document.addEventListener("toggle", e => { const b = e.target.querySelector && e.target.querySelector(".guest-maker"); if (b) gmUpdate(b); }, true);
  document.addEventListener("click", async e => {
    const one = e.target.closest && e.target.closest("[data-guest-copy-one]");
    if (one) { try { await navigator.clipboard.writeText(one.dataset.guestCopyOne); one.textContent = "Copied"; setTimeout(() => one.textContent = "Copy", 1500); } catch (er) {} return; }
    const all = e.target.closest && e.target.closest("[data-guest-copy-all]");
    if (all) { const out = all.closest(".guest-bulk-out"); try { await navigator.clipboard.writeText(out.dataset.all || ""); all.textContent = "All copied"; setTimeout(() => all.textContent = "Copy all", 1800); } catch (er) {} return; }
    const btn = e.target.closest && e.target.closest("[data-guest-copy]"); if (!btn) return;
    const box = btn.closest(".guest-maker"), link = gmUpdate(box), note = box.querySelector(".note");
    try { await navigator.clipboard.writeText(link); note.textContent = "Copied: " + link; } catch (er) { note.textContent = link; }
  });
})();

/* ---- Up / down buttons beside the phone previews (the preview itself has no scrollbar) ---- */
(function () {
  const UP = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 15l6-6 6 6"/></svg>';
  const DOWN = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>';
  // the element that really scrolls inside the invite (page or a full-screen container)
  const scroller = doc => {
    let best = doc.scrollingElement || doc.documentElement, bestH = best.scrollHeight - best.clientHeight;
    doc.querySelectorAll("body *").forEach(el => {
      const h = el.scrollHeight - el.clientHeight;
      if (h > bestH + 20 && el.clientHeight > 200) { const o = getComputedStyle(el).overflowY; if (o === "auto" || o === "scroll") { best = el; bestH = h; } }
    });
    return best;
  };
  // One click = one step. Invites that scroll are scrolled; invites that change page by swiping get ONE wheel
  // turn, exactly like a touchpad. (Sending a key press as well made them jump two pages.)
  const move = (frame, dir) => {
    let doc; try { doc = frame.contentDocument; } catch (e) { return; }
    if (!doc || !doc.body) return;
    const w = frame.contentWindow, el = scroller(doc), room = el.scrollHeight - el.clientHeight;
    const locked = [doc.documentElement, doc.body].some(e => /hidden|clip/.test(getComputedStyle(e).overflowY));
    const scrolls = room > 20 && !(el === (doc.scrollingElement || doc.documentElement) && locked);
    if (scrolls) {
      const page = w.SI && w.SI.pageStep ? w.SI.pageStep() : 0;       // invites built of full-screen pages: stop exactly on one
      if (page) {
        const from = Date.now() - (frame._at || 0) < 700 ? frame._to : Math.round(el.scrollTop / page);
        frame._to = Math.max(0, Math.min(Math.round(room / page), from + dir)); frame._at = Date.now();
        el.scrollTo({ top: frame._to * page, behavior: "smooth" });
      } else el.scrollBy({ top: dir * el.clientHeight * 0.85, behavior: "smooth" });
      return;
    }
    // the invites ignore a second turn while a page is still moving, so a quick second click waits its turn
    const turn = () => {
      frame._at = Date.now(); frame._next = 0;
      const t = doc.elementFromPoint(w.innerWidth / 2, w.innerHeight / 2) || doc.body;
      try { t.dispatchEvent(new w.WheelEvent("wheel", { deltaY: dir * 400, bubbles: true, cancelable: true })); } catch (e) {}
    };
    const gap = 720 - (Date.now() - (frame._at || 0));
    if (gap <= 0) turn(); else if (!frame._next) frame._next = setTimeout(turn, gap);
  };
  const add = box => {
    if (box.querySelector(".pv-side") || (box.nextElementSibling && box.nextElementSibling.classList.contains("pv-side")) || (box.parentElement && box.parentElement.querySelector(".live-info .pv-side"))) return;
    const frame = box.querySelector("iframe"); if (!frame) return;
    const nav = document.createElement("div");
    nav.className = "pv-side";
    nav.innerHTML = `<button type="button" aria-label="Scroll the preview up" data-dir="-1">${UP}</button><button type="button" aria-label="Scroll the preview down" data-dir="1">${DOWN}</button>`;
    nav.addEventListener("click", e => { const b = e.target.closest("button"); if (b) move(frame, Number(b.dataset.dir)); });
    // details page: the phone frame clips its edges, so the buttons go in the column beside it
    const side = box.classList.contains("live-phone") && box.parentElement && box.parentElement.querySelector(".live-info");
    if (side) { nav.classList.add("pv-side--inline"); nav.insertAdjacentHTML("afterbegin", '<span>Scroll preview</span>'); side.appendChild(nav); }
    // phones: no room beside the frame, so the buttons sit in a row under it (beside it they pushed the page sideways)
    else if (box.getBoundingClientRect().right + 56 > document.documentElement.clientWidth) { nav.classList.add("pv-side--inline", "pv-side--below"); nav.insertAdjacentHTML("afterbegin", '<span>Scroll preview</span>'); box.insertAdjacentElement("afterend", nav); }
    else box.appendChild(nav);
  };
  const scan = () => document.querySelectorAll(".live-phone, .phone--xl").forEach(add);
  document.addEventListener("DOMContentLoaded", () => { scan(); setTimeout(scan, 1500); });
})();
