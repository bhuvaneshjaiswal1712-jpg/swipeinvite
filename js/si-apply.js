/* =========================================================
   SwipeInvite: puts a customer's details into a template invite.
   Loaded by every invites/<slug>/index.html (before its own script),
   which calls  SI.config(CONFIG)  right after its CONFIG block.

   Where the details come from:
     ?preview=1  live preview while editing (this device's saved form)
     #d=…        a published link with the details packed inside it
     ?id=…       a short link (/i/<id>), loaded by /i/ from the database
   With none of these the invite shows its normal demo text.
   ========================================================= */
(function () {
  // Inside the site's phone previews: no scrollbars (guests on phones never see them anyway)
  if (window.self !== window.top) {
    const st = document.createElement("style");
    st.textContent = "html,body,*{scrollbar-width:none!important;-ms-overflow-style:none!important}*::-webkit-scrollbar{display:none!important;width:0!important;height:0!important}";
    (document.head || document.documentElement).appendChild(st);
  }

  const slug = (location.pathname.match(/\/invites\/([^/]+)/) || [])[1];

  // ---- Smooth on every phone ----
  // Quality level: 0 = full, 1 = lighter, 2 = lightest. Phones with little memory start at 1; any phone that
  // can't keep up while the invite is open steps down by itself. Words and pictures stay sharp at every level:
  // only the resolution of the moving water, petals and sparks, and a few glows, are reduced.
  const Q = window.SIQ = { level: 0 };
  try {
    const mem = navigator.deviceMemory || 8;
    Q.level = Math.max(mem <= 2 ? 2 : mem <= 4 ? 1 : 0, +(sessionStorage.getItem("si-q") || 0));
    // the designs size their drawing layers with devicePixelRatio: hand them the ratio for the current level
    const own = Object.getOwnPropertyDescriptor(window, "devicePixelRatio"), realGet = own && own.get;
    if (realGet) Object.defineProperty(window, "devicePixelRatio", { configurable: true, get: () => Math.min(realGet.call(window) || 1, [1.5, 1, .75][Q.level]) });
  } catch (e) {}
  (function () {
    const st = document.createElement("style");
    // frosted glass (live blur of what's behind) is the slowest thing a phone can draw while scrolling: solid panels instead
    st.textContent = "*,*::before,*::after{-webkit-backdrop-filter:none!important;backdrop-filter:none!important}" +
      ".si-off,.si-off *,.si-off *::before,.si-off *::after{animation-play-state:paused!important}" + ({
        rajput: ".arch{background:#2a1740e2!important}.mist{filter:none!important}",
        kerala: ".glass,details{background:#fffaf0ee!important}.clock div{background:#0b1d2cb8!important}",
        kedarnath: ".glass:not(#stars .glass,#yatra .glass){background:#fffaf0ec!important}#stars .glass{background:rgba(18,23,53,.82)!important}.clock div{background:#0c0f24c0!important}"
      }[slug] || "") +
      // lighter: moving glows and big soft shadows go
      "html.si-l1 .sweep,html.si-l1 .shim{display:none!important}" +
      "html.si-l1 :is(#couple .pair,#curtain .half img,.card .frm,.frame,.niche .arch,#h-divine img,#hero .couple,.vig,#diya img,.art>.hang,#jaali .h,.hang,.pel img,.tas img){filter:none!important}" +
      "html.si-l2 :is(.breathe,.dust,.mist,.bulbs,.glow){animation:none!important}html.si-l2 .lan::after{animation:none!important}" + (/^cathedral/.test(slug) ? "html.si-l2 .dust,html.si-l2 .pt{display:none!important}" : "");
    (document.head || document.documentElement).appendChild(st);
    const root = document.documentElement;
    const show = () => { root.classList.toggle("si-l1", Q.level > 0); root.classList.toggle("si-l2", Q.level > 1); };
    show();
    let last = 0, n = 0, sum = 0, slow = 0, before = 0;
    const tick = now => {
      if (Q.level > 1) return;
      const gap = now - last; last = now;
      if (gap > 0 && gap < 400 && !document.hidden) { n++; sum += gap; }
      if (sum > 900) {
        const avg = sum / n; n = sum = 0;
        slow = avg > 25 ? slow + 1 : 0;
        // a phone in battery saver is held at a steady 30 a second whatever we do: leave it alone
        if (before && avg > 31 && avg < 36 && before > 31 && before < 36) return;
        if (slow >= 2) {
          before = avg; slow = 0; Q.level++; show();
          try { sessionStorage.setItem("si-q", Q.level); } catch (e) {}
          window.dispatchEvent(new Event("resize"));
        }
      }
      requestAnimationFrame(tick);
    };
    addEventListener("load", () => setTimeout(() => requestAnimationFrame(t => { last = t; tick(t); }), 700));
    // pages that aren't on screen stop animating
    addEventListener("load", () => {
      if (!("IntersectionObserver" in window) || /^(udaipur|vrindavan|jaipur|cathedral-premium)$/.test(slug)) return;
      const io = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle("si-off", !e.isIntersecting)), { rootMargin: "15% 15%" });
      document.querySelectorAll("section").forEach(s => io.observe(s));
    });
  })();
  const form = window.TEMPLATE_FORMS && TEMPLATE_FORMS[slug];
  const P = new URLSearchParams(location.search);
  let data = null;
  try {
    if (P.has("preview")) data = JSON.parse(localStorage.getItem("si-details-v3-" + slug) || "null");
    else if (location.hash.startsWith("#d=")) data = JSON.parse(LZString.decompressFromEncodedURIComponent(location.hash.slice(3)));
    else if (P.get("id")) {
      data = JSON.parse(sessionStorage.getItem("si-inv-" + P.get("id")) || "null");
      if (!data) { location.replace("/i/" + encodeURIComponent(P.get("id")) + (P.get("guest") ? "?guest=" + encodeURIComponent(P.get("guest")) : "")); }
    }
  } catch (e) { data = null; }

  // ---- Watermark: on every demo, preview and #d= link; only a paid short link (?id=… from /i/…) has none ----
  const paidLink = !!P.get("id");
  if (!paidLink) {
    const logo = new URL("../../assets/logo-mark.png", location.href.split("#")[0].split("?")[0].replace(/[^/]*$/, "")).href;
    const st = document.createElement("style");
    st.textContent = `
      .si-wm{position:fixed;inset:0;z-index:2147483000;pointer-events:none;overflow:hidden}
      .si-wm::before{content:"";position:absolute;inset:0;background:url("${logo.replace("logo-mark.png", "wm2.png")}") center/250px auto repeat;opacity:.2}
      .si-wm-mark{position:absolute;left:50%;top:50%;width:min(54vw,260px);aspect-ratio:1;transform:translate(-50%,-50%);background:url("${logo}") center/contain no-repeat;opacity:.12}
      .si-wm-tag{position:absolute;left:50%;top:max(10px,env(safe-area-inset-top));transform:translateX(-50%);display:flex;align-items:center;gap:6px;padding:4px 11px 4px 6px;border-radius:999px;background:rgba(61,11,16,.5);color:#F7E7C6;font:600 9.5px/1 system-ui,sans-serif;letter-spacing:.12em;text-transform:uppercase;white-space:nowrap}
      .si-wm-tag i{width:16px;height:16px;background:url("${logo}") center/contain no-repeat}
      body{-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}input,textarea,select{-webkit-user-select:auto;user-select:auto}
      img{-webkit-user-drag:none;-webkit-touch-callout:none}
      @media print{body{display:none!important}}`;
    document.head.appendChild(st);
    // unpaid demos: no "save picture" by long-press, right-click or dragging
    document.addEventListener("contextmenu", e => { if (!e.target.closest("input,textarea")) e.preventDefault(); });
    document.addEventListener("dragstart", e => e.preventDefault());
    const addWm = () => {
      if (document.querySelector(".si-wm")) return;
      const w = document.createElement("div");
      w.className = "si-wm"; w.setAttribute("aria-hidden", "true");
      w.innerHTML = '<div class="si-wm-mark"></div><div class="si-wm-tag"><i></i>SwipeInvite preview</div>';
      document.body.appendChild(w);
    };
    if (document.body) addWm(); else document.addEventListener("DOMContentLoaded", addWm);
  }

  if (!data && P.has("preview")) data = {};      // nothing typed yet: the design's own words, but colours and page jumps still work
  if (!form || !data) { window.SI = { config() {} }; return; }

  const D = siDefaults(slug);
  const v = { ...D, ...data };
  const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  // a value the couple actually set (not empty, not the starting value)
  const val = k => { const x = v[k]; return x !== undefined && x !== "" && !same(x, D[k]) ? x : undefined; };
  const put = (obj, path, x) => { if (x === undefined) return; const p = path.split("."); let o = obj; while (p.length > 1) { const k = p.shift(); o = o[k] = o[k] || {}; } o[p[0]] = x; };
  const copy = (C, keys) => keys.forEach(k => put(C, k, val(k)));

  // ---- date and time formats each template expects ----
  const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  const MON = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  const parts = d => { const [y, m, dd] = d.split("-").map(Number); const w = new Date(Date.UTC(y, m - 1, dd)).getUTCDay(); return { y, m, dd, w }; };
  const longDay = d => { const p = parts(d); return `${DAYS[p.w]}, ${p.dd} ${MON[p.m - 1]}`; };                 // Friday, 12 February
  const longDayY = d => longDay(d) + " " + parts(d).y;                                                          // Friday, 12 February 2027
  const shortDay = d => { const p = parts(d); return `${DAYS[p.w].slice(0, 3)}, ${p.dd} ${MON[p.m - 1].slice(0, 3)} ${p.y}`; }; // Fri, 12 Feb 2027
  const fullDate = d => { const p = parts(d); return `${p.dd} ${MON[p.m - 1]} ${p.y}`; };                       // 15 January 2027
  const t12 = t => { if (!t) return ""; let [h, m] = t.split(":").map(Number); const ap = h >= 12 ? "PM" : "AM"; h = h % 12 || 12; return `${h}:${String(m).padStart(2, "0")} ${ap}`; };
  const t12s = t => t12(t).replace(":00 ", " ");                                                              // 7 PM, 7:30 PM
  const iso = (d, t) => `${d}T${t || "00:00"}:00+05:30`;
  const utc = (d, t, addH = 0) => new Date(new Date(iso(d, t)).getTime() + addH * 36e5).toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  const phone = p => { if (!p) return p; let x = String(p).replace(/\D/g, ""); if (x.length === 10) x = "91" + x; return x; };
  const ceremony = C => { if (val("ceremonyDate")) C.weddingISO = iso(v.ceremonyDate, v.ceremonyTime || "19:00"); };
  const common = C => {
    ceremony(C);
    if (val("rsvpBy")) C.rsvpBy = fullDate(v.rsvpBy);
    if (val("rsvpPhone")) C.rsvpPhone = phone(v.rsvpPhone);
    C.sample = false;
  };
  // events with ISO start/end (Pichola, Sheesh Mahal): keep design text for anything left blank
  function isoEvents(base, map, extra) {
    const out = [];
    (v.events || []).forEach((it, i) => {
      if (it.on === false) return;
      const b = base[i] || { ...base[base.length - 1] };
      const e = { ...b };
      Object.entries(map).forEach(([from, to]) => { if (filled(it[from])) e[to] = it[from]; });
      if (map.hi && !filled(it.hi) && filled(it.name) && it.name !== b[map.name]) e.hi = it.name;
      if (filled(it.date)) {
        e.start = iso(it.date, it.time || "12:00");
        e.end = it.end ? iso(it.date, it.end) : new Date(new Date(e.start).getTime() + 3 * 36e5 + 19800000).toISOString().slice(0, 19) + "+05:30";
      } else if (filled(it.time) && e.start) e.start = e.start.slice(0, 11) + it.time + ":00+05:30";
      if (extra) extra(e, out.length);
      out.push(e);
    });
    return out.length ? out : base;
  }
  const listOn = k => (v[k] || []).filter(it => it.on !== false);
  const filled = x => x !== undefined && x !== null && x !== "";

  // tips list: keep the template's text for anything left blank; Hindi copy follows the English if changed
  function mergeTips(base, baseHi = []) {
    const out = [], outHi = [];
    (v.know || []).forEach((it, i) => {
      if (it.on === false) return;
      const b = base[i] || ["", ""];
      const e = [filled(it[0]) ? it[0] : b[0], filled(it[1]) ? it[1] : b[1]];
      if (!e[0] && !e[1]) return;
      out.push(e);
      outHi.push(D.know[i] && same(it, D.know[i]) && baseHi[i] ? baseHi[i] : e);
    });
    return [out, outHi];
  }

  const ADAPT = {
    udaipur(C) {
      copy(C, ["bride", "groom", "dateLine", "city", "elders", "brideParents", "groomParents", "darshan", "families", "venueName", "venueAddr", "mapUrl"]);
      common(C);
      C.events.forEach((e, i) => {
        const g = k => val(`events.${i}.${k}`);
        if (g("name")) e.name = g("name");
        if (g("short")) e.short = g("short");
        if (g("where")) e.where = g("where");
        if (g("dress")) e.dress = g("dress");
        if (g("map")) e.map = g("map");
        const d = g("date"), t = g("time");
        if (d) e.day = longDay(d);
        if (t) e.time = t12(t);
        if (d) { e.start = utc(d, t || "12:00"); e.end = utc(d, t || "12:00", 3); }
      });
      if (v["events.4.show"] === "no") C.events[4].show = false;
    },
    rajput(C) {
      copy(C, ["groom", "bride", "groomFull", "brideFull", "groomParents", "brideParents", "elders", "families", "dateLine", "venue", "venueAddr", "mapUrl"]);
      common(C);
      if (val("ceremonyDate")) {
        const p = parts(v.ceremonyDate);
        C.dateDay = String(p.dd); C.cerDay = DAYS[p.w]; C.cerMonth = `${MON[p.m - 1].slice(0, 3).toUpperCase()} ${p.y}`;
        if (!val("dateLine")) C.dateLine = `${p.dd} · ${MON[p.m - 1]} · ${p.y}`;
      }
      if (val("ceremonyTime")) C.cerTime = t12(v.ceremonyTime);
      if (val("events")) {
        const old = C.events;
        C.events = v.events.map((it, i) => ({ it, base: old[i] || { icon: "icon" + ((i % 6) + 1), hi: "" } })).filter(x => x.it.on !== false).map(({ it, base }) => {
          const e = { ...base };
          if (filled(it.n)) e.n = it.n;
          if (filled(it.hi)) e.hi = it.hi; else if (filled(it.n) && it.n !== base.n) e.hi = it.n;
          if (filled(it.where)) e.where = it.where;
          if (filled(it.dress)) e.dress = it.dress;
          if (filled(it.date)) {
            e.start = `${it.date}T${it.time || "12:00"}`;
            e.end = it.end ? `${it.date}T${it.end}` : new Date(new Date(e.start + ":00+05:30").getTime() + 2 * 36e5 + 19800000).toISOString().slice(0, 16);
          }
          return e;
        });
      }
    },
    vrindavan(C) {
      copy(C, ["bride.name", "groom.name", "bride.full", "groom.full", "bride.parents", "groom.parents", "dates", "place", "families", "venue.name", "venue.addr", "venue.map"]);
      common(C);
      C.events.forEach((e, i) => {
        const g = k => val(`events.${i}.${k}`);
        ["name", "line", "where", "dress"].forEach(k => { if (g(k)) e[k] = g(k); });
        const d = g("date"), t = g("time");
        if (d) e.day = longDayY(d);
        if (t) e.time = t12(t) + " onwards";
        if (d) { e.start = iso(d, t || "12:00"); e.end = new Date(new Date(e.start).getTime() + 4 * 36e5 + 19800000).toISOString().slice(0, 19) + "+05:30"; }
      });
    },
    kedarnath(C) {
      copy(C, ["family", "groom", "bride", "groomFull", "brideFull", "groomParents", "brideParents", "elders", "dateLong", "place", "venue", "venueAddr", "mapUrl"]);
      common(C);
      // Hindi side: until translated, show the English the couple typed
      if (C.hi) ["groom", "bride", "groomFull", "brideFull", "family", "groomParents", "elders", "place", "venue", "venueAddr", "rsvpBy"].forEach(k => { if (val(k) || (k === "rsvpBy" && val("rsvpBy"))) C.hi[k] = C[k]; });
      if (val("events")) {
        C.events = v.events.map((it, i) => ({ it, base: C.events[i] })).filter(x => x.it.on !== false && x.base).map(({ it, base }) => {
          const e = { ...base };
          if (filled(it.name) && it.name !== base.name) { e.name = it.name; e.hi = it.name; }
          if (filled(it.where)) { e.where = it.where; e.whereHi = it.where; }
          if (filled(it.dress)) { e.dress = it.dress; e.dressHi = it.dress; }
          if (filled(it.hours)) e.hours = +it.hours;
          if (filled(it.date)) { e.date = shortDay(it.date); e.dateHi = e.date; e.start = iso(it.date, it.time || "12:00"); }
          if (filled(it.time)) { e.time = t12(it.time); e.timeHi = e.time; }
          return e;
        });
      }
      if (v.vowsMode === "custom" && val("vows")) {
        const lines = v.vows.split("\n").map(s => s.trim()).filter(Boolean).slice(0, 7);
        C.vows = C.vows.map((old, i) => lines[i] ? [lines[i], lines[i]] : old);
      }
      if (val("route")) v.route.forEach((it, i) => {
        const s = C.route.stops[i]; if (!s) return;
        if (filled(it.name) && it.name !== s.name) { s.name = it.name; s.hi = it.name; }
        if (filled(it.km)) { s.km = it.km; s.kmHi = it.km; }
        if (filled(it.tip)) { s.tip = it.tip; s.tipHi = it.tip; }
      });
      if (val("know")) { const r = mergeTips(C.know, C.knowHi); C.know = r[0]; C.knowHi = r[1]; }
      if (val("story")) {
        const own = listOn("story").filter(it => it[0] || it[1]);
        if (own.length) { C.story = C.story.map((old, i) => own[i] ? [own[i][0] || old[0], own[i][1] || old[1]] : old); C.storyHi = C.story.map((x, i) => own[i] ? x : C.storyHi[i]); }
      }
    },
    kerala(C) {
      copy(C, ["groom", "bride", "brideParents", "groomParents", "dateLong", "place", "venue", "venueAddr", "mapUrl"]);
      common(C);
      if (val("events")) {
        C.events = v.events.map((it, i) => ({ it, base: C.events[i] })).filter(x => x.it.on !== false && x.base).map(({ it, base }) => {
          const e = { ...base };
          ["name", "where", "dress"].forEach(k => { if (filled(it[k])) e[k] = it[k]; });
          if (filled(it.date) || filled(it.time)) {
            const [od, ot] = base.when.split(" · ");
            e.when = `${filled(it.date) ? shortDay(it.date).replace(/ \d{4}$/, "") : od} · ${filled(it.time) ? t12(it.time) : ot}`;
          }
          return e;
        });
      }
      if (val("know")) C.know = mergeTips(C.know)[0];
    },
    // ================= New designs (December 2026) =================
    cathedral(C) { ADAPT.cathedralAny(C); },
    "cathedral-premium"(C) { ADAPT.cathedralAny(C); },
    cathedralAny(C) {
      copy(C, ["bride", "groom", "brideParents", "groomParents", "brideRel", "groomRel", "families", "heroLine", "blessLine", "verse", "verseRef", "coupleLine", "church"]);
      common(C);
      if (!val("coupleLine") && (val("bride") || val("groom"))) C.coupleLine = `${C.bride} and ${C.groom}, joined before God, family and friends.`;
      if (val("ceremonyDate")) { C.dateLong = longDayY(v.ceremonyDate); C.dateShort = fullDate(v.ceremonyDate); }
      C.events.forEach((e, i) => {
        const g = k => val(`events.${i}.${k}`);
        ["name", "where", "dress", "note", "map"].forEach(k => { if (g(k)) e[k] = g(k); });
        const d = g("date"), t = g("time"), en = g("end");
        if (d || t) {
          const [od, ot] = e.when.split(" · ");
          e.when = `${d ? longDayY(d) : od} · ${t ? t12s(t) : ot}`;
        }
        if (d) { e.start = utc(d, t || "12:00"); e.end = en ? utc(d, en) : utc(d, t || "12:00", 3); }
        if (g("order")) e.order = String(v[`events.${i}.order`]).split("\n").map(l => l.trim()).filter(Boolean).map(l => {
          const m = l.match(/^(\d{1,2}(?:[:.]\d{2})?\s*(?:am|pm|AM|PM)?)\s*[-–:·]?\s*(.+)$/);
          return m ? [m[1].toUpperCase().replace(".", ":"), m[2]] : ["", l];
        });
      });
      if (val("venues")) C.venues = C.venues.map((x, i) => {
        const it = v.venues[i] || {}, o = { ...x };
        if (filled(it.n)) o.n = it.n; if (filled(it.a)) o.a = it.a; if (filled(it.map)) o.map = it.map;
        return o;
      });
    },
    pichola(C) {
      copy(C, ["bride", "groom", "brideFull", "groomFull", "brideParents", "groomParents", "blessing", "dates", "venue", "address", "mapUrl", "closing"]);
      common(C);
      C.short = `${C.bride} & ${C.groom}`;
      if (val("events")) C.events = isoEvents(C.events, { name: "k", hi: "hi", where: "where", dress: "dress", note: "note" });
    },
    jaipur(C) {
      copy(C, ["bride", "groom", "brideFull", "groomFull", "brideParents", "groomParents", "elders", "families", "dates"]);
      common(C);
      C.mono = `${(C.bride || " ")[0]} ${(C.groom || " ")[0]}`.toUpperCase();
      C.events.forEach((e, i) => {
        const g = k => val(`events.${i}.${k}`);
        ["name", "hi", "venue", "address", "dress", "note"].forEach(k => { if (g(k)) e[k] = g(k); });
        const d = g("date"), t = g("time"), en = g("end");
        if (d) { e.start = iso(d, t || "12:00"); e.end = en ? iso(d, en) : new Date(new Date(e.start).getTime() + 3 * 36e5 + 19800000).toISOString().slice(0, 19) + "+05:30"; }
        else if (t) { e.start = e.start.slice(0, 11) + t + ":00+05:30"; }
      });
    },
    sheeshmahal(C) {
      copy(C, ["bride", "groom", "brideFull", "groomFull", "brideParents", "groomParents", "script", "openLine", "heroLine", "blessKick", "blessing", "inviteLine", "eventsKick", "city", "dateRange", "venue", "address", "mapUrl", "bridePhoto", "groomPhoto"]);
      common(C);
      if (val("rsvpBy")) C.rsvpKick = "RSVP by " + fullDate(v.rsvpBy);
      [0, 1].forEach(i => {
        const l = val(`families.${i}.lines`), el = val(`families.${i}.elders`);
        if (l) C.families[i].lines = String(l).split("\n").map(x => x.trim()).filter(Boolean);
        if (el !== undefined) C.families[i].elders = el;
      });
      if (val("events")) C.events = isoEvents(C.events, { name: "name", where: "where", dress: "dress", note: "note" }, (e, i) => { e.icon = i % 5; });
      const gal = [0, 1, 2].map(i => val(`gallery.${i}`)).filter(Boolean);
      if (gal.length) C.gallery = gal;
    },
    resham(C) {
      copy(C, ["bride", "groom", "brideParents", "groomParents", "brideFamily", "groomFamily", "blessing", "script", "dateRange", "city", "venueName", "venueAddr", "mapUrl"]);
      common(C);
      C.coupleLine = `${C.bride} & ${C.groom}`;
      if (val("brideParents")) C.brideRole = "Daughter of " + v.brideParents;
      if (val("groomParents")) C.groomRole = "Son of " + v.groomParents;
      const bi = (C.bride || "")[0], gi = (C.groom || "")[0];
      if (bi && gi && (bi.toUpperCase() !== "A" || gi.toUpperCase() !== "V")) { C.monogramImages = false; C.initialB = bi.toUpperCase(); C.initialG = gi.toUpperCase(); }
      if (val("events")) {
        C.events = v.events.map((it, i) => ({ it, base: C.events[i] })).filter(x => x.it.on !== false && x.base).map(({ it, base }) => {
          const e = { ...base };
          if (filled(it.name)) e.en = it.name;
          if (filled(it.hi)) e.hi = it.hi; else if (filled(it.name) && it.name !== base.en) e.hi = it.name;
          ["where", "dress", "note"].forEach(k => { if (filled(it[k])) e[k] = it[k]; });
          if (filled(it.date) || filled(it.time)) {
            const [od, ot] = base.when.split(" · ");
            e.when = `${filled(it.date) ? longDay(it.date) : od} · ${filled(it.time) ? t12s(it.time) : ot}`;
          }
          if (filled(it.date)) { e.start = utc(it.date, it.time || "12:00"); e.end = it.end ? utc(it.date, it.end) : utc(it.date, it.time || "12:00", 3); }
          return e;
        });
        if (!C.events.some(e => e.big)) { const p = C.events.find(e => e.id === "pheras") || C.events[0]; if (p) p.big = true; }
      }
      const big = C.events.find(e => e.big) || C.events[0];
      if (big && (val("events") || val("ceremonyDate"))) {
        if (val("ceremonyDate")) big.when = `${longDay(v.ceremonyDate)} · ${t12s(v.ceremonyTime || "20:00")}`;
        C.pherasLine = `${big.en} · ${big.when}`;
      }
    }

  };

  // ---- text on the page: wording changes and notes ----
  const pairs = [];
  form.layers.forEach(L => (L.wording || []).forEach(([, orig], n) => {
    const now = v[`w.${L.id}.${n}`];
    if (now === undefined || now === orig) return;
    const a = orig.split(" · "), b = String(now).split(" · ");
    if (a.length > 1 && a.length === b.length) a.forEach((x, i) => x !== b[i] && pairs.push([x, b[i]]));
    else pairs.push([orig, now]);
  }));
  const seen = new WeakMap();
  function fixText(node) {
    const t = node.nodeValue; if (!t || !t.trim() || seen.get(node) === t) return;
    let out = t;
    for (const [a, b] of pairs) {
      if (out.trim() === a) out = out.replace(a, b);
      else if (a.length >= 8 && out.includes(a) && !out.includes(b)) out = out.split(a).join(b);
    }
    if (out !== t) node.nodeValue = out;
    seen.set(node, node.nodeValue);
  }
  function walk(root) {
    if (!pairs.length) return;
    if (root.nodeType === 3) return fixText(root);
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    let n; while ((n = w.nextNode())) { const p = n.parentNode && n.parentNode.nodeName; if (p !== "SCRIPT" && p !== "STYLE") fixText(n); }
  }
  function notes() {
    if (slug === "resham") {
      [["bride", "photo.bride"], ["groom", "photo.groom"]].forEach(([who, k]) => {
        const src = val(k); if (!src) return;
        document.querySelectorAll(`img[src*="RESHAMINVITE_${who}"]`).forEach(img => { img.src = src; img.style.objectFit = "cover"; });
      });
    }
    if (slug === "kerala" && val("note")) {
      const box = document.querySelector("#note .ink"); if (!box) return;
      const ps = box.querySelectorAll(":scope > p");
      ps.forEach((p, i) => { if (i === 0) p.textContent = v.note; else p.remove(); });
    }
    if (slug === "kedarnath") {
      if (val("note")) {
        ["n1", "n2", "n3"].forEach((k, i) => {
          const p = document.querySelector(`#note [data-t="${k}"]`); if (!p) return;
          p.removeAttribute("data-t");
          if (i === 0) p.textContent = v.note; else p.remove();
        });
      }
      if (val("noteSign")) { const s = document.querySelector('#note [data-t="nSig"]'); if (s) { s.removeAttribute("data-t"); s.textContent = v.noteSign; } }
    }
  }

  window.SI = {
    data: v,
    config(C) {
      nameCfg = C;
      try { (ADAPT[slug] || (() => {}))(C); } catch (e) { console.warn("SwipeInvite: could not apply details", e); }
      // the song is played by SwipeInvite's own player (below), so the design's built-in music stays off
      if ("music" in C) C.music = "";
      // tab title (and anything that reads it) shows the couple's own names
      if (val("bride") || val("groom") || val("bride.name")) {
        const b = C.bride || (C.bride && C.bride.name) || v.bride || v["bride.name"], g = C.groom || v.groom || v["groom.name"];
        if (typeof b === "string" && typeof g === "string") document.title = `${b} weds ${g} · Wedding invitation`;
      }
    }
  };

  // ---- Background song: plays after the guest's first tap, with a mute button ----
  const songUrl = v.music === "own" && v.musicUrl ? v.musicUrl
    : v.music === "flute" ? location.origin + "/invites/vrindavan/assets/flute.mp3" : "";
  if (songUrl) {
    const startAt = (s => { s = String(s || "").trim(); if (!s) return 0; const p = s.split(":").map(Number); return p.some(isNaN) ? 0 : p.reduce((a, b) => a * 60 + b, 0); })(v.musicStart);
    const audio = new Audio(songUrl);
    audio.loop = true; audio.preload = "auto"; audio.volume = 0;
    if (startAt) audio.addEventListener("loadedmetadata", () => { if (audio.currentTime < startAt) try { audio.currentTime = startAt; } catch (e) {} }, { once: true });
    const st = document.createElement("style");
    st.textContent = `.si-song{position:fixed;right:calc(max(12px,env(safe-area-inset-right)) + ${slug === "kedarnath" ? 52 : 0}px);top:max(12px,env(safe-area-inset-top));z-index:2147483100;width:40px;height:40px;border-radius:50%;border:1px solid rgba(240,211,138,.7);background:rgba(61,11,16,.72);color:#F7E7C6;display:none;align-items:center;justify-content:center;cursor:pointer;-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px);box-shadow:0 6px 18px -8px rgba(0,0,0,.6);padding:0}
      .si-song.on{display:flex}.si-song svg{width:18px;height:18px}.si-song .bars{display:flex;gap:2px;align-items:flex-end;height:14px}
      .si-song .bars i{width:3px;background:currentColor;border-radius:2px;animation:siB 1s ease-in-out infinite}.si-song .bars i:nth-child(2){animation-delay:-.4s}.si-song .bars i:nth-child(3){animation-delay:-.7s}
      .si-song.muted .bars i{animation:none;height:3px!important}
      @keyframes siB{0%,100%{height:4px}50%{height:14px}}
      @media (prefers-reduced-motion:reduce){.si-song .bars i{animation:none;height:9px}}`;
    document.head.appendChild(st);
    const btn = document.createElement("button");
    btn.type = "button"; btn.className = "si-song"; btn.setAttribute("aria-label", "Mute music");
    btn.innerHTML = '<span class="bars" aria-hidden="true"><i></i><i></i><i></i></span>';
    let started = false, fade = 0;
    const fadeTo = (target, ms) => { clearInterval(fade); const step = (target - audio.volume) / (ms / 60); fade = setInterval(() => { const nv = audio.volume + step; if ((step > 0 && nv >= target) || (step < 0 && nv <= target) || !step) { audio.volume = Math.max(0, Math.min(1, target)); clearInterval(fade); } else audio.volume = Math.max(0, Math.min(1, nv)); }, 60); };
    const begin = e => {
      if (started || (e && e.target && e.target.closest && e.target.closest(".si-song"))) return;
      started = true;
      if (startAt && audio.readyState >= 1 && audio.currentTime < startAt) try { audio.currentTime = startAt; } catch (er) {}
      audio.play().then(() => { btn.classList.add("on"); fadeTo(.7, 2500); }).catch(() => { started = false; });
    };
    ["pointerdown", "touchend", "click", "keydown"].forEach(ev => document.addEventListener(ev, begin, { capture: true, passive: true }));
    btn.addEventListener("click", () => {
      audio.muted = !audio.muted;
      btn.classList.toggle("muted", audio.muted);
      btn.setAttribute("aria-label", audio.muted ? "Play music" : "Mute music");
    });
    document.addEventListener("visibilitychange", () => { if (!started) return; if (document.hidden) audio.pause(); else audio.play().catch(() => {}); });
    const addBtn = () => document.body.appendChild(btn);
    if (document.body) addBtn(); else document.addEventListener("DOMContentLoaded", addBtn);
  }

  // ---- Long names: shrink a name only when it would be cut off on this screen ----
  let nameCfg = null;
  const fitNames = (() => {
    const cx = document.createElement("canvas").getContext("2d");
    const touched = new Map();
    const ONE_LINE = { rajput: ".front .nm", jaipur: ".sc p.nm", kedarnath: "#gGuest" };   // these must stay on one line or they run into the artwork
    const names = () => {
      const C = nameCfg || {}, out = new Set();
      const add = x => { if (typeof x === "string" && x.trim().length > 1) out.add(x.trim()); else if (x && typeof x === "object") { add(x.name); add(x.full); } };
      [C, C.hi || {}].forEach(o => ["bride", "groom", "brideFull", "groomFull", "short"].forEach(k => add(o[k])));
      add(guestName);
      return [...out];
    };
    return () => {
      const list = names(); if (!list.length || !document.body) return;
      touched.forEach((s, el) => { el.style.fontSize = s.fs; el.style.whiteSpace = s.ws; });
      touched.clear();
      const vw = document.documentElement.clientWidth, els = new Set();
      const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      for (let n; (n = walk.nextNode());) {
        const p = n.parentElement;
        if (!p || /^(SCRIPT|STYLE|OPTION|TEXTAREA)$/.test(p.tagName) || !list.some(x => n.nodeValue.includes(x))) continue;
        const one = ONE_LINE[slug] && p.closest(ONE_LINE[slug]);
        els.add(one || p);
      }
      els.forEach(el => {
        const cs = getComputedStyle(el), size = parseFloat(cs.fontSize);
        if (size < 20) return;                                // small print wraps on its own
        const single = ONE_LINE[slug] && el.matches(ONE_LINE[slug]);
        // room = the narrowest box around the name (0 = inline or hidden, so it says nothing)
        let room = vw - 28;
        for (let b = single || cs.display === "inline" || cs.display === "inline-block" ? el.parentElement : el; b && b !== document.body; b = b.parentElement) {
          if (!b.clientWidth) continue;
          const c = getComputedStyle(b), w = b.clientWidth - parseFloat(c.paddingLeft) - parseFloat(c.paddingRight);
          if (w > 60) room = Math.min(room, w);
          // side by side (bride | groom): each gets an equal share, not whatever its name pushes it to
          const pr = b.parentElement, pc = pr && getComputedStyle(pr);
          if (pc && pr.clientWidth && (/flex/.test(pc.display) ? !/column/.test(pc.flexDirection) : /grid/.test(pc.display) && pc.gridTemplateColumns.split(" ").length > 1)) {
            // (full-width pages in a swipe track aren't columns)
            const kids = [...pr.children].filter(k => k.offsetWidth > 60 && k.offsetWidth < pr.clientWidth * .9 && getComputedStyle(k).position !== "absolute").length;
            if (kids > 1) room = Math.min(room, pr.clientWidth / kids - 10);
          }
        }
        cx.font = `${cs.fontStyle} ${cs.fontWeight} ${size}px ${cs.fontFamily}`;
        const ls = parseFloat(cs.letterSpacing) || 0;
        const wide = t => { t = cs.textTransform === "uppercase" ? t.toUpperCase() : t; const m = cx.measureText(t); return Math.max(m.width, (m.actualBoundingBoxRight || 0) + (m.actualBoundingBoxLeft || 0)) + ls * t.length; };
        const text = el.textContent.replace(/\s+/g, " ").trim(), bits = [];
        for (let tw = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), n; (n = tw.nextNode());) bits.push(...n.nodeValue.trim().split(/\s+/));   // <br> counts as a break
        const word = Math.max(...bits.map(wide)) * 1.05, whole = wide(text) * 1.05;
        let line = single || /nowrap|pre$/.test(cs.whiteSpace), need = line ? whole : word, wrap = false;
        if (line && !single && room / need < .62 && text.includes(" ")) { need = word; wrap = true; }
        if (need <= room) return;
        touched.set(el, { fs: el.style.fontSize, ws: el.style.whiteSpace });
        if (wrap) el.style.whiteSpace = "normal";
        if (single) el.style.whiteSpace = "nowrap";
        el.style.fontSize = Math.max(15, size * room / need).toFixed(1) + "px";
      });
    };
  })();
  (() => {
    let t; const soon = ms => { clearTimeout(t); t = setTimeout(fitNames, ms); };
    document.addEventListener("DOMContentLoaded", () => { fitNames(); if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitNames); });
    addEventListener("load", () => { fitNames(); setTimeout(fitNames, 1500); });
    addEventListener("resize", () => soon(200));
    document.addEventListener("click", () => soon(500), true);   // language switch, pages that appear on tap
  })();

  // ---- Guest's own name on the link (?guest=Sharma+Family) ----
  const guestName = (P.get("guest") || "").replace(/[<>"]/g, "").trim().slice(0, 40);
  if (guestName && slug === "kedarnath" && !location.hash) {
    // Kedarnath reads the guest's name from the #part of the link
    history.replaceState(null, "", location.pathname + location.search + "#" + encodeURIComponent(guestName));
  }
  // these two have an RSVP form that doesn't pick the guest's name up by itself
  if (guestName && (slug === "kerala" || slug === "kedarnath")) {
    addEventListener("load", () => { const i = document.getElementById(slug === "kerala" ? "rName" : "rn"); if (i && !i.value) i.value = guestName; });
  }
  if (guestName && slug === "kerala") {
    // Kerala has no greeting of its own: a small "Dear …" card on the cover, gone after the first tap
    const g = document.createElement("div");
    g.className = "si-guest";
    g.innerHTML = '<small>Dear</small><b></b>';
    g.querySelector("b").textContent = guestName;
    const gs = document.createElement("style");
    gs.textContent = ".si-guest{position:fixed;left:50%;top:max(18px,env(safe-area-inset-top));transform:translateX(-50%);z-index:2147482000;text-align:center;padding:8px 18px;border-radius:999px;background:rgba(255,250,238,.86);color:#5A1419;font:500 15px/1.2 Georgia,serif;box-shadow:0 8px 22px -12px rgba(0,0,0,.5);transition:opacity .6s;pointer-events:none;white-space:nowrap}.si-guest small{display:block;font:600 9px/1.4 system-ui,sans-serif;letter-spacing:.2em;text-transform:uppercase;color:#8A6420}.si-guest.out{opacity:0}";
    document.head.appendChild(gs);
    const put = () => document.body.appendChild(g);
    if (document.body) put(); else document.addEventListener("DOMContentLoaded", put);
    document.addEventListener("pointerdown", () => setTimeout(() => g.classList.add("out"), 900), { once: true, capture: true });
  }

  // ---- Views and RSVPs for the couple's "My invites" page (paid links only) ----
  const inviteId = P.get("id");
  if (inviteId && !P.has("preview")) {
    const SB = "https://xzffzlrczopdjorjlaon.supabase.co", KEY = "sb_publishable_ljMTaYtzSgO6IAZChyu-6g_kuMmCsJX";
    const logEvent = (kind, message) => {
      try {
        fetch(SB + "/rest/v1/rpc/log_invite_event", {
          method: "POST", keepalive: true,
          headers: { apikey: KEY, "Content-Type": "application/json" },
          body: JSON.stringify({ p_id: inviteId, p_kind: kind, p_guest: guestName || null, p_message: message || null })
        }).catch(() => {});
      } catch (e) {}
    };
    // the couple opening their own invite from this device isn't counted
    let mine = false;
    try { for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k && k.startsWith("si-order-") && (localStorage.getItem(k) || "").includes("/i/" + inviteId + '"')) mine = true; } } catch (e) {}
    try {
      if (!mine && !sessionStorage.getItem("si-viewed-" + inviteId)) { sessionStorage.setItem("si-viewed-" + inviteId, "1"); logEvent("view"); }
    } catch (e) { if (!mine) logEvent("view"); }
    // every design sends its RSVP as a WhatsApp message: keep a copy for the couple
    window.addEventListener("click", e => {
      const a = e.target && e.target.closest && e.target.closest('a[href*="wa.me/"],a[href*="api.whatsapp.com/"]');
      if (!a || e.defaultPrevented) return;
      let text = "";
      try { text = new URL(a.href).searchParams.get("text") || ""; } catch (er) {}
      if (text) logEvent("rsvp", text);
    });
  }

  // ---- Text colours the couple picked, page by page (keys c.<page>.h / .t / .s) ----
  // h = headings and names, t = all other words, s = a glow or shadow that lifts words off the background
  const ids = o => Object.fromEntries(Object.entries(o).map(([k, s]) => [k, [s]]));
  const same_ = (...a) => ids(Object.fromEntries(a.map(x => [x, "#" + x])));
  const nth = (sel, list) => Object.fromEntries(list.map((k, i) => [k, [sel, i]]));
  const PAGES = {
    udaipur: { ...ids({ opening: "#lake" }), ...same_("families", "haldi", "mehendi", "baraat", "pheras", "reception", "venue", "rsvp", "closing") },
    rajput: ids({ envelope: "#env", hero: "#hero", families: "#fam", fest: "#fest", ceremony: "#cer", venue: "#venue", rsvp: "#rsvp", thanks: "#close" }),
    vrindavan: { darshan: ["#intro"], ...nth("#track .scene", ["hero", "families", "mehendi", "haldi", "sangeet", "shaadi", "venue", "rsvp", "closing"]) },
    kedarnath: { doors: ["#gate"], ...same_("hero", "bless", "knot", "events", "vows", "yatra", "note", "know", "rsvp", "stars", "night") },
    kerala: { doors: ["#gate"], ...same_("hero", "bless", "couple", "events", "route", "note", "know", "rsvp", "count") },
    cathedral: { ...ids({ doors: "#open", hero: "#p-hero", bless: "#p-bless", couple: "#p-couple" }), ...nth(".pn.ev", ["ev0", "ev1", "ev2"]), ...ids({ venue: "#p-venue", rsvp: "#p-rsvp", close: "#p-close" }) },
    "cathedral-premium": ids(Object.fromEntries(["doors", "hero", "bless", "couple", "ev0", "ev1", "ev2", "venue", "rsvp", "close"].map((k, i) => [k, `.cap[data-c="${i}"]`]))),
    pichola: ids({ opening: "#open", hero: "#hero", families: "#fam", events: "#events", venue: "#venue", rsvp: "#rsvp", closing: "#close" }),
    jaipur: { jaali: ["#intro"], ...nth("#app section.sc", ["hero", "families", "ev0", "ev1", "ev2", "ev3", "rsvp", "closing"]) },
    sheeshmahal: { ...ids({ curtain: "#open", families: "#fam" }), ...same_("hero", "bless", "count", "couple", "events", "gallery", "venue", "rsvp", "closing") },
    resham: { ...ids({ hoop: "#op", events: "#events1,#events2" }), ...same_("hero", "families", "couple", "countdown", "venue", "rsvp", "closing") }
  }[slug] || {};
  const pageEls = id => { const p = PAGES[id]; if (!p) return []; const all = [...document.querySelectorAll(p[0])]; return p[1] == null ? all : all.slice(p[1], p[1] + 1); };
  const HEX = /^#[0-9a-f]{6}$/i;
  const recolour = (() => {
    let picks = {}, sheet, seenEl = new WeakMap(), queued = false;
    const lumOf = s => { const m = String(s).match(/[\d.]+/g); return m && m.length > 2 ? (.299 * m[0] + .587 * m[1] + .114 * m[2]) / 255 : .5; };
    const hexLum = h => lumOf([1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)).join(","));
    // buttons and hint pills keep the design's own colours, so they always stay readable
    const skip = p => p.closest(".hint,.pill,.chip,.swipe,.skip,.ophint,.chips,.si-wm,select,textarea,script,style") || (b => b && !b.matches(".card,.ev,.sun"))(p.closest("button,a"));
    function role(p, page) {
      if (seenEl.has(p)) return seenEl.get(p);
      const cs = getComputedStyle(p), W = Math.min(page.clientWidth || innerWidth, 480);
      let size = parseFloat(cs.fontSize);
      // sizes that grow with the screen are judged as if on a 390px phone, so every phone agrees
      if (slug !== "kedarnath" && Math.abs(size - Math.round(size)) > .02) size *= 390 / W;
      let clip = false; for (let e = p; e && e !== page; e = e.parentElement) { const c = getComputedStyle(e); if ((c.webkitBackgroundClip || c.backgroundClip) === "text") { clip = e; break; } }
      const r = { h: size >= 19.9 || !!p.closest("h1,h2,h3"), clip, lum: clip ? .62 : lumOf(cs.color) };
      seenEl.set(p, r); return r;
    }
    // small button-like plates (seg buttons, "tap here" pills) keep their own words' colour
    function plate(p, page) {
      for (let e = p; e && e !== page; e = e.parentElement) {
        if (!e.offsetHeight) continue;
        if (e.offsetHeight > 63) return false;
        const c = getComputedStyle(e), m = c.backgroundColor.match(/[\d.]+/g) || [];
        if (parseFloat(c.borderTopLeftRadius) >= 8 && (m.length < 4 || +m[3] > .25)) return true;
      }
      return false;
    }
    function stamp() {
      queued = false;
      Object.keys(picks).forEach(id => pageEls(id).forEach(page => {
        const w = document.createTreeWalker(page, NodeFilter.SHOW_TEXT), foil = [];
        for (let n; (n = w.nextNode());) {
          const p = n.parentElement;
          if (!n.nodeValue.trim() || p.dataset.sic || skip(p)) continue;
          const r = role(p, page);
          if (!r.h && plate(p, page)) continue;
          p.dataset.sic = id + (r.h ? ".h" : ".t");
          p.dataset.sil = r.lum > .5 ? "l" : "d";
          if (r.clip) { p.dataset.sig = r.clip === p ? "own" : "in"; foil.push(p); }
        }
        // gold foil: the words around it tell whether this page is light or dark
        const dark = page.querySelectorAll("[data-sil=d]:not([data-sig])").length, light = page.querySelectorAll("[data-sil=l]:not([data-sig])").length;
        foil.forEach(p => { p.dataset.sil = dark > light ? "d" : "l"; });
      }));
    }
    const glow = (light, strong) => { const c = a => light ? `rgba(20,8,6,${a})` : `rgba(255,250,238,${a})`;
      return strong ? [`0 0 .12em ${c(.95)}`, `0 0 .3em ${c(.9)}`, `0 0 .7em ${c(.8)}`, `0 1px 2px ${c(.9)}`] : [`0 0 .35em ${c(.7)}`, `0 1px 2px ${c(.55)}`]; };
    function rules() {
      let out = "";
      Object.entries(picks).forEach(([id, c]) => ["h", "t"].forEach(k => {
        const sel = `[data-sic="${id}.${k}"]`, col = c[k];
        if (col) out += `${sel}{color:${col}!important;-webkit-text-fill-color:${col}!important}${sel}[data-sig=own]{background-image:none!important}text${sel},tspan${sel}{fill:${col}!important}`;
        if (c.s) ["l", "d"].forEach(l => {
          const light = col ? hexLum(col) > .5 : l === "l", g = glow(light, c.s === "strong"), me = `${sel}[data-sil=${l}]`;
          // gold-foil words are see-through, so a text shadow would show through them: use a filter instead
          out += col ? `${me}{text-shadow:${g.join(",")}!important}` : `${me}:not([data-sig]){text-shadow:${g.join(",")}!important}${me}[data-sig=own]{filter:${l === "l"
            ? `drop-shadow(0 1px 1px rgba(20,8,6,${c.s === "strong" ? .95 : .7})) drop-shadow(0 0 ${c.s === "strong" ? 5 : 3}px rgba(20,8,6,${c.s === "strong" ? .8 : .5}))`
            : `drop-shadow(0 0 ${c.s === "strong" ? ".6px" : ".5px"} rgba(58,22,8,${c.s === "strong" ? 1 : .7}))${c.s === "strong" ? " drop-shadow(0 1px 1px rgba(58,22,8,.55))" : ""}`}!important}`;
        });
      }));
      return out;
    }
    const later = () => { if (!queued) { queued = true; requestAnimationFrame(stamp); } };
    let watching = false;
    return src => {
      picks = {};
      Object.keys(PAGES).forEach(id => {
        const g = k => src[`c.${id}.${k}`], h = HEX.test(g("h")) ? g("h") : "", t = HEX.test(g("t")) ? g("t") : "", s = /^(soft|strong)$/.test(g("s")) ? g("s") : "";
        if (h || t || s) picks[id] = { h, t, s };
      });
      const any = Object.keys(picks).length;
      if (!any && !sheet) return;
      if (!sheet) { sheet = document.createElement("style"); document.head.appendChild(sheet); }
      stamp();                       // judge sizes and own colours before any new colour is applied
      sheet.textContent = rules();
      if (any && !watching) { watching = true; new MutationObserver(later).observe(document.body, { subtree: true, childList: true }); }
    };
  })();
  window.SI.recolour = recolour;

  // ---- Editing preview: open straight on the page being edited (?preview=1&show=<page>) ----
  // Each design hands over SI.jump(i, el, scroll) from inside its own script.
  function showPage(id) {
    const i = form.layers.findIndex(L => L.id === id), el = pageEls(id)[0], root = document.documentElement;
    if (i < 1 || !el || !SI.jump) return;
    // scrolling designs: go to the page (f = how far into a tall page), and again as pictures load above it
    const scroll = (f = 0) => [0, 120, 500, 1200].forEach(ms => setTimeout(() => {
      root.classList.remove("locked"); root.style.scrollBehavior = "auto";
      const r = el.getBoundingClientRect(), tall = r.height - innerHeight;
      window.scrollTo(0, r.top + scrollY + (tall > 0 ? tall * f : 0));
    }, ms));
    try { SI.jump(i, id, scroll); } catch (e) { console.warn("SwipeInvite: preview could not jump to the page", e); }
  }
  if (P.has("preview") && P.get("show")) addEventListener("load", () => setTimeout(() => showPage(P.get("show")), 60));

  const css = document.createElement("style");
  css.textContent = ".sample,#sample,#samplenote{display:none!important}";
  document.head.appendChild(css);
  function start() {
    notes(); walk(document.body); recolour(v);
    new MutationObserver(ms => ms.forEach(m => {
      if (m.type === "characterData") fixText(m.target);
      m.addedNodes && m.addedNodes.forEach(walk);
    })).observe(document.body, { subtree: true, childList: true, characterData: true });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
})();
