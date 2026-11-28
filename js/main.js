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
  document.addEventListener("click", e => { if (nav.classList.contains("is-open") && !el.contains(e.target)) setOpen(false); });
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
        <nav class="footer-links" aria-label="Footer">
          <a href="templates.html">Templates</a>
          <a href="index.html#how">How it works</a>
          <a href="index.html#pricing">Pricing</a>
          <a href="index.html#faq">FAQ</a>
          <a href="${waLink("Hi SwipeInvite!")}" target="_blank" rel="noopener">WhatsApp us</a>
          <a href="${esc(INSTAGRAM_URL)}" target="_blank" rel="noopener">Instagram</a>
        </nav>
      </div>
      <div class="footer-bottom">
        <span>© ${new Date().getFullYear()} SwipeInvite. All rights reserved.</span>
        <span class="footer-legal"><a href="#">Privacy</a><a href="#">Terms</a><a href="#">Refunds</a></span>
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
  return `<div class="mini mini--${t.ornament}" style="${PALETTE.style(p)}">
    ${ORN.frame(t.ornament)}
    <div class="m-body">
      <div class="m-top">Together with their families</div>
      <div class="m-pair"><div class="m-name">${esc(n1)}</div><div class="m-amp">&amp;</div><div class="m-name">${esc(n2)}</div></div>
      <div class="m-rule">${ORN.glyph(t.ornament)}</div>
      <div class="m-date">${prettyDate(DEMO_INVITE.date)}</div>
      <div class="m-city">${esc(DEMO_INVITE.city.split(",")[0])}</div>
    </div>
    ${swipe ? `<div class="m-swipe">${ICONS.up}Swipe up</div>` : ""}
  </div>`;
}
const phone = (inner, cls = "") => `<div class="phone ${cls}"><div class="screen">${inner}</div></div>`;

function templateCard(t) {
  const dots = t.palettes.map(p => `<span style="background:linear-gradient(135deg, ${p.bg} 50%, ${p.accent} 50%)" title="${esc(p.name)}"></span>`).join("");
  return `<article class="card reveal">
    <a class="card-preview" href="template.html?t=${t.slug}" aria-label="${esc(t.name)} template details" style="--tint:${t.palettes[0].accent}">
      ${phone(miniInvite(t))}
    </a>
    <div class="card-body">
      <div class="card-meta"><h3><a href="template.html?t=${t.slug}">${esc(t.name)}</a></h3><span class="price">${esc(t.price)}</span></div>
      <p class="tags">${esc(t.region)} · ${esc(t.style)}</p>
      <div class="card-colours"><span class="dots" aria-hidden="true">${dots}</span><span>${t.palettes.length} colour${t.palettes.length > 1 ? "s" : ""}</span></div>
    </div>
    <div class="card-actions">
      <a class="btn btn--outline btn--sm" href="demo.html?t=${t.slug}" target="_blank" rel="noopener">Live demo<span class="sr-only"> of ${esc(t.name)} (opens in new tab)</span></a>
      <a class="btn btn--primary btn--sm" href="template.html?t=${t.slug}">View details<span class="sr-only"> of ${esc(t.name)}</span></a>
    </div>
  </article>`;
}

/* ---------- Home ---------- */
function initHome() {
  // Hero gate: tap / swipe opens the doors, the kathputli couple drops in and dances
  const gate = document.getElementById("gate");
  if (gate) {
    const hint = document.getElementById("gate-open");
    const replay = document.getElementById("gate-replay");
    const caption = document.getElementById("gate-caption");
    const petals = document.getElementById("gate-petals");
    let timer;
    const open = () => {
      if (gate.classList.contains("is-open")) return;
      gate.classList.add("is-open");
      caption.textContent = "That's how your guests will feel.";
      replay.hidden = false;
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

  document.getElementById("featured").innerHTML = TEMPLATES.slice(0, 4).map(templateCard).join("");

  // Try your names
  const tryBox = document.getElementById("try-phone");
  const in1 = document.getElementById("try-n1"), in2 = document.getElementById("try-n2");
  const shahi = findTemplate("shahi");
  const draw = () => { tryBox.innerHTML = miniInvite(shahi, 1, in1.value.trim() || DEMO_INVITE.name1, in2.value.trim() || DEMO_INVITE.name2, true); };
  in1.addEventListener("input", draw); in2.addEventListener("input", draw); draw();

  // Prices and WhatsApp links from data.js
  document.querySelectorAll("[data-plan]").forEach(el => { el.textContent = PLANS[el.dataset.plan].price; });
  const talk = document.getElementById("talk-link");
  if (talk) talk.href = waLink("Hi SwipeInvite! I'd like a bespoke wedding invite.");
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
    if (again) again.focus();
  });
  drawChips(); draw();
}

/* ---------- Template detail page ---------- */
function initDetail() {
  const root = document.getElementById("detail");
  if (!root) return;
  const t = findTemplate(new URLSearchParams(location.search).get("t"));
  document.title = `${t.name} – SwipeInvite`;
  const frame = document.getElementById("demo-frame");
  frame.src = `demo.html?t=${t.slug}&embed=1`;

  root.querySelector("[data-name]").textContent = t.name;
  root.querySelector("[data-tags]").textContent = `${t.region} · ${t.style}`;
  root.querySelector("[data-blurb]").textContent = t.blurb;
  document.querySelectorAll("[data-price]").forEach(e => e.textContent = t.price);
  document.querySelectorAll("[data-tname]").forEach(e => e.textContent = t.name);

  const state = { p: 0, name1: "", name2: "" };
  const send = () => frame.contentWindow && frame.contentWindow.postMessage({
    type: "si-update", palette: state.p, name1: state.name1 || DEMO_INVITE.name1, name2: state.name2 || DEMO_INVITE.name2
  }, location.origin === "null" ? "*" : location.origin);
  frame.addEventListener("load", send);

  const sw = document.getElementById("swatches"), swName = document.getElementById("swatch-name");
  sw.innerHTML = t.palettes.map((p, i) =>
    `<button class="swatch" type="button" aria-label="${esc(p.name)}" aria-pressed="${i === 0}" style="background:linear-gradient(135deg, ${p.bg} 50%, ${p.accent} 50%)"></button>`).join("");
  swName.textContent = t.palettes[0].name;
  sw.addEventListener("click", e => {
    const b = e.target.closest(".swatch"); if (!b) return;
    state.p = [...sw.children].indexOf(b);
    [...sw.children].forEach(c => c.setAttribute("aria-pressed", c === b));
    swName.textContent = t.palettes[state.p].name;
    updateLinks(); send();
  });
  document.getElementById("d-n1").addEventListener("input", e => { state.name1 = e.target.value.trim(); updateLinks(); send(); });
  document.getElementById("d-n2").addEventListener("input", e => { state.name2 = e.target.value.trim(); updateLinks(); send(); });

  // Links carry the chosen colour so the full demo and the create form match what they see
  function updateLinks() {
    const q = new URLSearchParams({ t: t.slug });
    if (state.p) q.set("p", state.p);
    const demoUrl = new URL("demo.html?" + q, location.href).href;
    document.getElementById("open-demo").href = demoUrl;
    document.getElementById("share-demo").href = waLink(`Look at this wedding invite design: ${demoUrl}`, "");
    document.querySelectorAll("[data-use]").forEach(a => a.href = "create.html?" + q);
  }
  updateLinks();

  document.getElementById("related").innerHTML = TEMPLATES.filter(x => x.slug !== t.slug).slice(0, 3).map(templateCard).join("");

  // Mobile sticky bar: hide while the main button is on screen
  const bar = document.querySelector(".sticky-buy"), mainBtn = document.getElementById("use-main");
  if (bar && mainBtn && "IntersectionObserver" in window) {
    new IntersectionObserver(([en]) => bar.classList.toggle("is-hidden", en.isIntersecting)).observe(mainBtn);
  }
}

document.addEventListener("DOMContentLoaded", () => {
  renderHeader();
  renderFooter();
  initHome();
  initTemplates();
  initDetail();
  initReveal();
});
