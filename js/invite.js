/* =========================================================
   SwipeInvite — invite renderer (demo.html)
   URL options:
     ?t=shahi               template slug
     &p=1                   colour number (0, 1, 2…)
     &guest=Sharma+Family   personal greeting on the cover ("Dear Sharma Family,")
     &draft=1               show the couple's saved draft from create.html
     &embed=1               used inside phone previews on the site
   ========================================================= */
(function () {
  const qs = new URLSearchParams(location.search);
  const tpl = findTemplate(qs.get("t"));
  const style = tpl.ornament || "royal";
  let paletteIndex = Math.max(0, Math.min(parseInt(qs.get("p") || "0", 10) || 0, tpl.palettes.length - 1));
  const guest = (qs.get("guest") || "").trim().slice(0, 40);
  const embed = qs.get("embed") === "1";
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const MAX_PHOTOS = 6;

  let data = JSON.parse(JSON.stringify(DEMO_INVITE));
  if (qs.get("draft") === "1") {
    try {
      const d = JSON.parse(localStorage.getItem("si-draft"));
      if (d) { data = { ...data, ...d.data }; paletteIndex = Math.min(d.palette || 0, tpl.palettes.length - 1); }
    } catch (e) {}
  }

  let opened = false, timer = null, audio = null;
  const app = document.getElementById("app");
  if (embed) document.documentElement.classList.add("is-embed");
  document.documentElement.dataset.o = style;

  const I = (d, w = 1.6) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const ICON = {
    up: I('<path d="M12 19V5M5 12l7-7 7 7"/>', 1.8),
    pin: I('<path d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/>'),
    cal: I('<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>'),
    clock: I('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'),
    shirt: I('<path d="M8 3l4 3 4-3 5 4-3 4-2-1v11H8V10l-2 1-3-4z"/>'),
    music: I('<path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/>'),
    pause: I('<path d="M9 5v14M15 5v14"/>', 2),
    prev: I('<path d="M15 5l-7 7 7 7"/>', 1.8),
    next: I('<path d="M9 5l7 7-7 7"/>', 1.8)
  };

  /* ---------- helpers ---------- */
  function applyPalette() {
    const p = tpl.palettes[paletteIndex] || tpl.palettes[0];
    const r = document.documentElement.style;
    Object.entries(PALETTE.vars(p)).forEach(([k, v]) => r.setProperty(k, v));
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", p.bg);
  }
  const mapLink = e => e.map || "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(e.venue);
  const toDate = iso => { const d = new Date(iso.length === 10 ? iso + "T00:00" : iso); return isNaN(d) ? null : d; };
  const longDate = iso => { const d = toDate(iso || ""); return d ? d.toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long", year: "numeric" }) : ""; };
  const initials = () => ((data.name1 || "").trim()[0] || "") + ((data.name2 || "").trim()[0] || "");
  const events = () => (data.events || []).filter(e => e.name);
  const photos = () => (data.photos || []).filter(Boolean).slice(0, MAX_PHOTOS);
  const divider = () => `<div class="divider" aria-hidden="true">${ORN.glyph(style)}</div>`;

  /* ---------- render ---------- */
  function render() {
    applyPalette();
    const d = data, main = toDate(d.date || "");
    document.title = `${d.name1} & ${d.name2} – Wedding Invitation`;
    const ph = photos();

    app.innerHTML = `
      ${opened ? "" : `
      <div class="cover" id="cover">
        <div class="door door--l">${ORN.frame(style, { crest: false })}</div>
        <div class="door door--r">${ORN.frame(style, { crest: false })}</div>
        <div class="cover-center">
          ${guest ? `<p class="dear">Dear ${esc(guest)},</p>` : ""}
          <p class="caps">You are invited to the wedding of</p>
          <div class="seal"><span data-b="initials">${esc(initials())}</span></div>
          <p class="cover-names"><span data-b="name1">${esc(d.name1)}</span> &amp; <span data-b="name2">${esc(d.name2)}</span></p>
          ${main ? `<p class="caps cover-date">${prettyDate(d.date)}</p>` : ""}
        </div>
        <button class="open-btn" id="open-btn" type="button">${ICON.up}<span>Swipe up to open</span></button>
      </div>`}

      <main class="inv" id="inv" ${opened ? "" : 'aria-hidden="true"'}>
        <section class="sec hero-inv" aria-labelledby="couple">
          ${ORN.frame(style)}
          <div class="hero-body">
            ${d.blessing ? `<p class="blessing">${esc(d.blessing)}</p>` : ""}
            <p class="caps soft">Together with their families</p>
            <h1 class="names" id="couple" tabindex="-1">
              <span data-b="name1">${esc(d.name1)}</span>
              <span class="amp">&amp;</span>
              <span data-b="name2">${esc(d.name2)}</span>
            </h1>
            ${d.family1 || d.family2 ? `<p class="families">${d.family1 ? `<span>${esc(d.family1)}</span>` : ""}${d.family1 && d.family2 ? `<span class="and">and</span>` : ""}${d.family2 ? `<span>${esc(d.family2)}</span>` : ""}</p>` : ""}
            ${divider()}
            <p class="caps">request the pleasure of your company</p>
            ${main ? `<p class="hero-date">${esc(longDate(d.date))}</p>` : ""}
            ${d.city ? `<p class="soft">${esc(d.city)}</p>` : ""}
          </div>
          <div class="scroll-cue" aria-hidden="true">${ICON.up}</div>
        </section>

        ${d.message ? `<section class="sec fade"><p class="message">${esc(d.message)}</p></section>` : ""}

        ${main ? `
        <section class="sec fade" aria-label="Save the date">
          <p class="caps">Save the date</p>
          <div class="sdate">
            <span class="sdate-side">${main.toLocaleDateString("en-IN", { weekday: "long" })}</span>
            <span class="sdate-day">${main.getDate()}</span>
            <span class="sdate-side">${main.toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit" }).toUpperCase()}</span>
          </div>
          <p class="sdate-month">${main.toLocaleDateString("en-IN", { month: "long", year: "numeric" })}</p>
          ${d.city ? `<p class="soft">${esc(d.city)}</p>` : ""}
          ${divider()}
          <p class="caps">Counting down to forever</p>
          <div class="count" id="count" role="timer" aria-live="off"></div>
        </section>` : ""}

        ${events().length ? `
        <section class="sec fade" aria-labelledby="ev-title">
          <p class="caps">The celebrations</p>
          <h2 class="title" id="ev-title">Join us</h2>
          <div class="events">
            ${events().map(e => `
              <article class="event fade">
                ${ORN.frame(style, { crest: false })}
                <div class="event-in">
                  <h3>${esc(e.name)}</h3>
                  <ul class="meta">
                    ${e.date ? `<li>${ICON.cal}<span>${esc(longDate(e.date))}</span></li>` : ""}
                    ${e.time ? `<li>${ICON.clock}<span>${esc(e.time)}</span></li>` : ""}
                    ${e.venue ? `<li>${ICON.pin}<span>${esc(e.venue)}</span></li>` : ""}
                    ${e.dress ? `<li>${ICON.shirt}<span>Dress code: ${esc(e.dress)}</span></li>` : ""}
                  </ul>
                  ${e.venue || e.map ? `<a class="btn btn--sm" href="${esc(mapLink(e))}" target="_blank" rel="noopener">${ICON.pin} Open in Google Maps<span class="sr-only"> (${esc(e.name)})</span></a>` : ""}
                </div>
              </article>`).join("")}
          </div>
        </section>` : ""}

        ${ph.length ? `
        <section class="sec fade gallery-sec" aria-labelledby="g-title">
          <p class="caps">Our story</p>
          <h2 class="title" id="g-title">Moments</h2>
          <div class="gallery">
            <div class="g-track" id="g-track" tabindex="0" aria-label="Photo gallery, swipe to see more">
              ${ph.map((src, i) => `<figure class="g-slide"><img src="${esc(src)}" alt="Photo ${i + 1} of ${ph.length}" loading="lazy" decoding="async"></figure>`).join("")}
            </div>
            ${ph.length > 1 ? `
            <div class="g-nav">
              <button class="g-btn" type="button" data-g="-1" aria-label="Previous photo">${ICON.prev}</button>
              <div class="g-dots" aria-hidden="true">${ph.map((_, i) => `<span${i ? "" : ' class="is-on"'}></span>`).join("")}</div>
              <button class="g-btn" type="button" data-g="1" aria-label="Next photo">${ICON.next}</button>
            </div>` : ""}
          </div>
        </section>` : ""}

        <section class="sec fade" id="rsvp-sec" aria-labelledby="rsvp-title">
          <p class="caps">Kindly reply</p>
          <h2 class="title" id="rsvp-title">RSVP</h2>
          <form class="rsvp" id="rsvp">
            <div class="f"><label for="r-name">Your name</label><input id="r-name" required autocomplete="name" maxlength="60"></div>
            <div class="f"><label for="r-phone">Phone <span class="opt">(optional)</span></label><input id="r-phone" type="tel" autocomplete="tel" inputmode="tel" maxlength="20"></div>
            <div class="f"><label for="r-count">Number of guests</label>
              <select id="r-count">${[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(n => `<option>${n}</option>`).join("")}</select></div>
            ${events().length ? `<fieldset class="f"><legend>Attending</legend>
              <div class="checks">${events().map((e, i) => `<label><input type="checkbox" name="ev" value="${esc(e.name)}" checked> ${esc(e.name)}</label>`).join("")}</div>
            </fieldset>` : ""}
            <div class="f"><label for="r-note">A note for the couple <span class="opt">(optional)</span></label><textarea id="r-note" rows="3" maxlength="300"></textarea></div>
            <button class="btn" type="submit">Send RSVP</button>
          </form>
        </section>

        <footer class="foot fade">
          ${divider()}
          <p class="message">We can't wait to celebrate with you.</p>
          <p class="foot-names"><span data-b="name1">${esc(d.name1)}</span> &amp; <span data-b="name2">${esc(d.name2)}</span></p>
          ${main ? `<div class="actions"><button class="btn btn--ghost" id="ics" type="button">${ICON.cal} Add to calendar</button></div>` : ""}
          <p class="made">Made with <a href="index.html" target="_top">SwipeInvite</a></p>
        </footer>
      </main>

      ${d.music ? `<button class="music-btn" id="music" type="button" aria-label="Play music" aria-pressed="false">${ICON.music}</button>` : ""}
    `;

    document.body.classList.toggle("is-locked", !opened);
    bind();
    tick(); clearInterval(timer); if (main) timer = setInterval(tick, 1000);
  }

  /* Fast update for names/colour typed on the site (no re-render, no flicker) */
  function updateNames() {
    applyPalette();
    app.querySelectorAll('[data-b="name1"]').forEach(el => el.textContent = data.name1);
    app.querySelectorAll('[data-b="name2"]').forEach(el => el.textContent = data.name2);
    app.querySelectorAll('[data-b="initials"]').forEach(el => el.textContent = initials());
    document.title = `${data.name1} & ${data.name2} – Wedding Invitation`;
  }

  function tick() {
    const el = document.getElementById("count"); if (!el) return;
    const target = toDate(data.date || ""); if (!target) return;
    let diff = Math.max(0, target - new Date());
    const dd = Math.floor(diff / 864e5); diff -= dd * 864e5;
    const hh = Math.floor(diff / 36e5); diff -= hh * 36e5;
    const mm = Math.floor(diff / 6e4); const ss = Math.floor((diff - mm * 6e4) / 1e3);
    const pad = n => String(n).padStart(2, "0");
    el.innerHTML = [[dd, "Days"], [pad(hh), "Hours"], [pad(mm), "Mins"], [pad(ss), "Secs"]]
      .map(([n, l]) => `<div><b>${n}</b><span>${l}</span></div>`).join("");
  }

  /* ---------- opening ---------- */
  function open() {
    if (opened) return;
    opened = true;
    const cover = document.getElementById("cover");
    cover.classList.add("is-open");
    document.body.classList.remove("is-locked");
    document.getElementById("inv").removeAttribute("aria-hidden");
    petals();
    setTimeout(() => {
      cover.remove();
      const h = document.getElementById("couple");
      if (h && !embed) h.focus({ preventScroll: true });
    }, reduce ? 300 : 1700);
  }

  function petals() {
    if (reduce) return;
    const n = embed ? 14 : 26;
    for (let i = 0; i < n; i++) {
      const p = document.createElement("span");
      p.className = "petal" + (i % 3 === 0 ? " is-light" : "");
      p.innerHTML = "<i></i>";
      p.style.left = Math.random() * 100 + "%";
      p.style.animationDuration = 4 + Math.random() * 3 + "s";
      p.style.animationDelay = .3 + Math.random() * 1.4 + "s";
      p.style.setProperty("--s", (.6 + Math.random() * .8).toFixed(2));
      p.style.setProperty("--sway", (Math.random() > .5 ? 1 : -1) * (20 + Math.random() * 40) + "px");
      document.body.appendChild(p);
      setTimeout(() => p.remove(), 9000);
    }
  }

  /* ---------- events ---------- */
  function bind() {
    const cover = document.getElementById("cover");
    if (cover) {
      let y0 = null;
      cover.addEventListener("touchstart", e => { y0 = e.touches[0].clientY; }, { passive: true });
      cover.addEventListener("touchmove", e => { if (y0 !== null && y0 - e.touches[0].clientY > 40) { y0 = null; open(); } }, { passive: true });
      cover.addEventListener("touchend", () => { y0 = null; });
      cover.addEventListener("wheel", e => { if (e.deltaY > 8) open(); }, { passive: true });
      cover.addEventListener("click", open);
    }

    // Fade-in on scroll
    const fades = document.querySelectorAll(".fade");
    if (embed || reduce || !("IntersectionObserver" in window)) fades.forEach(el => el.classList.add("is-in"));
    else {
      const io = new IntersectionObserver(en => en.forEach(x => { if (x.isIntersecting) { x.target.classList.add("is-in"); io.unobserve(x.target); } }), { threshold: .12 });
      fades.forEach(el => io.observe(el));
    }

    // Gallery: swipe (native scroll-snap) + buttons + dots
    const track = document.getElementById("g-track");
    if (track) {
      const dots = [...document.querySelectorAll(".g-dots span")];
      const idx = () => Math.round(track.scrollLeft / track.clientWidth);
      track.addEventListener("scroll", () => { const i = idx(); dots.forEach((d, k) => d.classList.toggle("is-on", k === i)); }, { passive: true });
      document.querySelectorAll(".g-btn").forEach(b => b.addEventListener("click", () => {
        track.scrollTo({ left: (idx() + +b.dataset.g) * track.clientWidth, behavior: reduce ? "auto" : "smooth" });
      }));
    }

    // RSVP (no backend yet: saved on this device, guest sees a thank-you)
    document.getElementById("rsvp").addEventListener("submit", e => {
      e.preventDefault();
      const f = e.target, name = f.querySelector("#r-name");
      if (!name.value.trim()) { name.focus(); return; }
      const entry = {
        couple: `${data.name1} & ${data.name2}`, name: name.value.trim(), phone: f.querySelector("#r-phone").value.trim(),
        guests: f.querySelector("#r-count").value, note: f.querySelector("#r-note").value.trim(),
        events: [...f.querySelectorAll('input[name="ev"]:checked')].map(i => i.value), at: new Date().toISOString()
      };
      try { const all = JSON.parse(localStorage.getItem("si-rsvps") || "[]"); all.push(entry); localStorage.setItem("si-rsvps", JSON.stringify(all)); } catch (err) {}
      const box = document.createElement("div");
      box.className = "thanks"; box.setAttribute("role", "status"); box.tabIndex = -1;
      box.innerHTML = `<p>Thank you, ${esc(entry.name)}!</p><span>We can't wait to celebrate with you.</span>`;
      f.replaceWith(box); box.focus();
    });

    document.getElementById("ics")?.addEventListener("click", downloadICS);

    const mb = document.getElementById("music");
    if (mb) mb.addEventListener("click", () => {
      if (!audio) { audio = new Audio(data.music); audio.loop = true; }
      const play = audio.paused;
      if (play) audio.play().catch(() => {}); else audio.pause();
      mb.classList.toggle("is-playing", play);
      mb.setAttribute("aria-pressed", play);
      mb.setAttribute("aria-label", play ? "Pause music" : "Play music");
      mb.innerHTML = play ? ICON.pause : ICON.music;
    });
  }

  /* ---------- Add to calendar: every function with a date ---------- */
  function downloadICS() {
    const pad = n => String(n).padStart(2, "0");
    const stamp = d => `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}T${pad(d.getHours())}${pad(d.getMinutes())}00`;
    const at = (date, time) => {
      const d = toDate(date); if (!d) return null;
      const m = /(\d{1,2})(?::(\d{2}))?\s*(am|pm)?/i.exec(time || "");
      if (m) { let h = +m[1] % 12; if (/pm/i.test(m[3] || "")) h += 12; if (!m[3] && +m[1] >= 12) h = +m[1]; d.setHours(h, +(m[2] || 0)); }
      else d.setHours(10, 0);
      return d;
    };
    const txt = s => String(s || "").replace(/[\\,;]/g, c => "\\" + c).replace(/\n/g, "\\n");
    const list = events().map(e => ({ title: `${e.name}: ${data.name1} & ${data.name2}`, start: at(e.date, e.time), where: e.venue })).filter(x => x.start);
    if (!list.length) { const s = toDate(data.date); if (s) list.push({ title: `${data.name1} & ${data.name2} Wedding`, start: s, where: data.city }); }
    const lines = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//SwipeInvite//EN", "CALSCALE:GREGORIAN"];
    list.forEach((x, i) => {
      const end = new Date(x.start.getTime() + 3 * 36e5);
      lines.push("BEGIN:VEVENT", `UID:${Date.now()}-${i}@swipeinvite`, `DTSTAMP:${stamp(new Date())}`, `DTSTART:${stamp(x.start)}`, `DTEND:${stamp(end)}`,
        `SUMMARY:${txt(x.title)}`, `LOCATION:${txt(x.where)}`, "END:VEVENT");
    });
    lines.push("END:VCALENDAR");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([lines.join("\r\n")], { type: "text/calendar" }));
    a.download = `${(data.name1 + "-" + data.name2).replace(/\W+/g, "-").toLowerCase()}-wedding.ics`;
    document.body.appendChild(a); a.click(); a.remove();
  }

  /* ---------- Live updates from the template page and the create form ---------- */
  window.addEventListener("message", e => {
    if (e.origin !== location.origin && !(e.origin === "null" && location.origin === "null")) return;
    const m = e.data || {};
    if (m.type !== "si-update") return;
    if (typeof m.palette === "number") paletteIndex = Math.max(0, Math.min(m.palette, tpl.palettes.length - 1));
    if (m.data) {
      data = { ...data, ...m.data };
      const y = window.scrollY;
      render();
      window.scrollTo(0, y);
    } else {
      if (m.name1) data.name1 = m.name1;
      if (m.name2) data.name2 = m.name2;
      updateNames();
    }
  });

  render();
})();
