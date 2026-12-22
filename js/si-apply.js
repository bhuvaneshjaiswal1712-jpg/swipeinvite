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
      .si-wm::before{content:"";position:absolute;inset:-50%;background:url("${logo}") repeat;background-size:96px auto;opacity:.11;transform:rotate(-22deg)}
      .si-wm-mark{position:absolute;left:50%;top:50%;width:min(54vw,260px);aspect-ratio:1;transform:translate(-50%,-50%);background:url("${logo}") center/contain no-repeat;opacity:.16}
      .si-wm-tag{position:absolute;left:50%;top:max(10px,env(safe-area-inset-top));transform:translateX(-50%);display:flex;align-items:center;gap:6px;padding:4px 11px 4px 6px;border-radius:999px;background:rgba(61,11,16,.62);color:#F7E7C6;font:600 9.5px/1 system-ui,sans-serif;letter-spacing:.12em;text-transform:uppercase;white-space:nowrap}
      .si-wm-tag i{width:16px;height:16px;background:url("${logo}") center/contain no-repeat}
      @media print{.si-wm{display:block}}`;
    document.head.appendChild(st);
    const addWm = () => {
      if (document.querySelector(".si-wm")) return;
      const w = document.createElement("div");
      w.className = "si-wm"; w.setAttribute("aria-hidden", "true");
      w.innerHTML = '<div class="si-wm-mark"></div><div class="si-wm-tag"><i></i>SwipeInvite preview</div>';
      document.body.appendChild(w);
    };
    if (document.body) addWm(); else document.addEventListener("DOMContentLoaded", addWm);
  }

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
            const kids = [...pr.children].filter(k => k.offsetWidth > 60 && getComputedStyle(k).position !== "absolute").length;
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

  const css = document.createElement("style");
  css.textContent = ".sample,#sample,#samplenote{display:none!important}";
  document.head.appendChild(css);
  function start() {
    notes(); walk(document.body);
    new MutationObserver(ms => ms.forEach(m => {
      if (m.type === "characterData") fixText(m.target);
      m.addedNodes && m.addedNodes.forEach(walk);
    })).observe(document.body, { subtree: true, childList: true, characterData: true });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
})();
