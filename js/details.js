/* =========================================================
   SwipeInvite: "Add your details" (details.html?t=slug)
   Builds the form from TEMPLATE_FORMS[slug] (js/template-forms.js):
   one step per page ("layer") of that invite, then a review step.
   A live preview of the couple's own invite updates as they type.
   The last step takes payment (demo for now) and publishes their link.
   ========================================================= */
(window.SIContent ? SIContent.ready : Promise.resolve()).then(function () {
  const t = findShowcase(new URLSearchParams(location.search).get("t"));
  const form = TEMPLATE_FORMS[t.slug];
  const $ = id => document.getElementById(id);
  const KEY = "si-details-v3-" + t.slug;
  const pages = form.layers;                       // the real pages of the invite
  // Quick start: only the essentials from every page, so the invite is ready in a minute
  const essentials = [];
  pages.forEach(L => L.fields.forEach(f => {
    if ((f.req || /^ceremonyTime$/.test(f.k)) && !essentials.some(e => e.k === f.k)) essentials.push(f);
  }));
  pages.forEach(L => L.fields.forEach(f => { if (f.type === "song" && !essentials.includes(f)) essentials.push(f); }));
  const quick = { id: "quick", quick: true, title: "Quick start", fields: essentials,
    sub: "Just the essentials. Every other page already has beautiful wording, so your invite is ready as soon as these are in." };
  const layers = [quick, ...pages];
  const TOTAL = layers.length + 1;
  const thumb = L => L.quick ? t.cover : `assets/pages/${t.slug}-${L.id}.webp`;
  const RM = matchMedia("(prefers-reduced-motion: reduce)").matches;

  // ---- data (nested keys like "bride.name" are stored flat) ----
  const clone = v => JSON.parse(JSON.stringify(v));
  const wKey = (L, n) => `w.${L.id}.${n}`;
  const DEF = siDefaults(t.slug);
  let d = clone(DEF);
  try {
    const saved = JSON.parse(localStorage.getItem(KEY));
    if (saved) Object.keys(saved).forEach(k => { if (k in d) d[k] = saved[k]; });
  } catch (e) {}
  let step = 1;
  // ---- live preview of their own invite ----
  const previewSrc = `invites/${t.slug}/?preview=1`;
  let pvTimer = 0;
  // while a page is being edited, the preview opens on that page instead of starting from the opening
  // (first step: from the opening, until a colour is picked there; then the page with the couple's names, so it shows)
  const namesPage = (layers.find(L => L.id === "hero") || layers[2] || {}).id || "";
  let showNames = false;
  const pageOf = n => layers[n - 1] && !layers[n - 1].quick ? layers[n - 1].id : showNames ? namesPage : "";
  const srcFor = id => previewSrc + (id ? "&show=" + id : "") + "&r=" + Date.now();
  let pvPage = "";                                  // page shown in the full-screen preview ("" = from the start)
  const frameSrc = f => srcFor(f.id === "pv-frame" ? pvPage : pageOf(step));
  function refreshPreview(now) {
    clearTimeout(pvTimer);
    pvTimer = setTimeout(() => {
      document.querySelectorAll("iframe.live-frame").forEach(f => { if (f.offsetParent !== null || f.dataset.always) f.src = frameSrc(f); });
      document.querySelectorAll(".pv-status").forEach(el => el.textContent = "Updated");
    }, now ? 0 : 1100);
    document.querySelectorAll(".pv-status").forEach(el => el.textContent = "Updating…");
  }
  // ---- saving: this device always; the customer's account when signed in ----
  let cloudTimer = 0;
  function showSaved(text) { const el = $("save-state"); if (el) { el.textContent = text; el.classList.add("is-on"); } }
  const save = colourOnly => {
    try { localStorage.setItem(KEY, JSON.stringify(d)); localStorage.setItem(KEY + "-at", String(Date.now())); } catch (e) {}
    showSaved("Saved");
    if (colourOnly === true) recolourPreview(); else refreshPreview();
    if (window.SIAuth && SIAuth.user) {
      clearTimeout(cloudTimer);
      cloudTimer = setTimeout(async () => { if (await SIStore.saveDraft(t.slug, diff())) showSaved("Saved to your account"); }, 1500);
    }
  };

  // colours change in the open preview straight away, without reloading it
  function recolourPreview() {
    [$("live-frame"), $("pv-frame")].forEach(f => {
      if (!f || !f.getAttribute("src")) return;
      try { f.contentWindow.SI.recolour(d); } catch (e) { if (f.offsetParent !== null) f.src = frameSrc(f); }
    });
    document.querySelectorAll(".pv-status").forEach(el => el.textContent = "Updated");
  }

  // ---- side card ----
  document.title = `Add your details: ${t.name} – SwipeInvite`;
  $("tpl-label").textContent = `Design: ${t.name}`;
  $("live-frame").src = previewSrc;
  $("side-name").textContent = t.name;
  $("side-tags").textContent = `${t.region} · ${t.style}`;
  $("side-price").textContent = t.price;
  $("side-demo").href = t.demo;
  $("intro").textContent = form.intro;

  // ---- field rendering ----
  const fid = (k, i, sub) => "f-" + (k + (i != null ? "-" + i + "-" + sub : "")).replace(/[^a-z0-9-]/gi, "_");
  const optTag = f => f.req ? "" : ` <span class="optional">(optional)</span>`;

  function input(f, val, id, attrs) {
    const ph = f.ph ? ` placeholder="${esc(f.ph)}"` : "";
    const req = f.req ? " required aria-required=\"true\"" : "";
    if (f.type === "textarea") return `<textarea id="${id}" rows="${f.rows || 3}"${ph}${req} ${attrs}>${esc(val)}</textarea>`;
    if (f.type === "select") return `<select id="${id}" ${attrs}>${f.options.map(o => `<option${o === val ? " selected" : ""}>${esc(o)}</option>`).join("")}</select>`;
    const type = { tel: "tel", url: "url", date: "date", time: "time", number: "number" }[f.type] || "text";
    const extra = f.type === "tel" ? ' inputmode="tel"' : f.type === "number" ? ' min="1" max="12" inputmode="numeric"' : "";
    return `<input id="${id}" type="${type}" value="${esc(val)}"${ph}${req}${extra} ${attrs}>`;
  }

  function fieldHTML(f, L) {
    const id = (L && L.quick ? "q" : "") + fid(f.k);
    const hidden = f.when && d[f.when.k] !== f.when.eq ? " hidden" : "";
    const hint = f.hint ? `<p class="hint" id="${id}-h">${esc(f.hint)}</p>` : "";
    const desc = f.hint ? ` aria-describedby="${id}-h"` : "";
    if (f.type === "choice") {
      return `<fieldset class="field choice${hidden}" data-wrap="${f.k}"><legend>${esc(f.label)}</legend><div class="choice-row">${
        f.options.map(([v, l]) => `<label class="choice-opt"><input type="radio" name="${id}" value="${esc(v)}" data-k="${f.k}"${d[f.k] === v ? " checked" : ""}><span>${esc(l)}</span></label>`).join("")
      }</div>${f.hint ? `<p class="hint">${esc(f.hint)}</p>` : ""}</fieldset>`;
    }
    if (f.type === "list") return `<div class="list-wrap" data-list="${f.k}">${listHTML(f)}</div>`;
    if (f.type === "song") return songHTML(f, id);
    if (f.type === "photo") return photoHTML(f, id);
    return `<div class="field${f.half ? " half" : ""}${hidden}" data-wrap="${f.k}"><label for="${id}">${esc(f.label)}${optTag(f)}</label>${input(f, d[f.k], id, `data-k="${f.k}"${desc}`)}${hint}</div>`;
  }

  // ---- background song: no music, the soft flute, or their own upload ----
  const FLUTE = "/invites/vrindavan/assets/flute.mp3";
  const SONG_OPTS = [["none", "No music"], ["flute", "Soft flute"], ["own", "My own song"]];
  function songHTML(f, id) {
    return `<fieldset class="field song-field" data-wrap="${f.k}">
      <legend>${esc(f.label)} <span class="optional">(optional)</span></legend>
      <div class="choice-row">${SONG_OPTS.map(([v, l]) => `<label class="choice-opt"><input type="radio" name="${id}" value="${v}" data-k="${f.k}"${d[f.k] === v ? " checked" : ""}><span>${l}</span></label>`).join("")}</div>
      <div class="song-own" data-song-own>
        <div class="song-card" data-song-card></div>
        <label class="song-drop">
          <input type="file" accept="audio/*,.mp3,.m4a,.aac,.wav,.ogg" data-song-upload>
          <span class="song-ic" aria-hidden="true">♪</span>
          <span class="song-drop-t"><b data-song-drop-label>Upload your song</b><small>MP3 or M4A, up to 10 MB</small></span>
        </label>
        <div class="field song-start"><label for="${id}-start">Start the song at</label><input id="${id}-start" type="text" inputmode="numeric" placeholder="0:00" data-k="musicStart" value="${esc(d.musicStart || "")}"><p class="hint">Skip a long intro, e.g. 0:45</p></div>
        <p class="song-status" data-song-status role="status" aria-live="polite"></p>
      </div>
      <div class="song-flute" data-song-flute><button type="button" class="link-btn" data-song-play="flute">▶ Listen to the flute</button></div>
      <p class="hint">It plays softly once guests open the invite, and they can mute it any time.</p>
    </fieldset>`;
  }
  // ---- the couple's photos ----
  function photoHTML(f, id) {
    const v = d[f.k];
    return `<div class="field photo-field half" data-wrap="${f.k}" data-photo="${f.k}">
      <span class="photo-label">${esc(f.label)} <span class="optional">(optional)</span></span>
      <div class="photo-box">
        ${v ? `<img src="${esc(v)}" alt="">` : `<span class="photo-empty" aria-hidden="true">+</span>`}
        <label class="photo-pick"><input type="file" accept="image/*" data-photo-upload="${f.k}"><span>${v ? "Change photo" : "Add photo"}</span></label>
      </div>
      ${v ? `<button type="button" class="link-btn" data-photo-remove="${f.k}">Remove</button>` : ""}
      <p class="photo-status" data-photo-status="${f.k}" role="status" aria-live="polite"></p>
      ${f.hint && f.hint.trim() ? `<p class="hint">${esc(f.hint)}</p>` : ""}
    </div>`;
  }
  function redrawPhoto(k) {
    const f = layers.flatMap(L => L.fields).find(x => x.k === k);
    stepsEl.querySelectorAll(`[data-photo="${CSS.escape(k)}"]`).forEach(w => { const id = w.querySelector("input").id; w.outerHTML = photoHTML(f, id); });
  }
  async function uploadPhoto(input) {
    const k = input.dataset.photoUpload, file = input.files && input.files[0];
    if (!file) return;
    const status = t => stepsEl.querySelectorAll(`[data-photo-status="${CSS.escape(k)}"]`).forEach(el => { el.textContent = t; el.classList.toggle("is-err", /couldn|over|please|fail|isn't/i.test(t)); });
    status("Uploading…");
    try { d[k] = await SIStore.uploadPhoto(file); save(); redrawPhoto(k); }
    catch (e) { status("Couldn't upload: " + e.message); }
  }

  let songAudio = null, songPlaying = "";
  function stopSong() { if (songAudio) { songAudio.pause(); songAudio = null; } songPlaying = ""; drawSongs(); }
  function playSong(which) {
    if (songPlaying === which) return stopSong();
    if (songAudio) songAudio.pause();
    songAudio = new Audio(which === "flute" ? FLUTE : d.musicUrl);
    const st = startSec(d.musicStart);
    if (which === "own" && st) songAudio.addEventListener("loadedmetadata", () => { try { songAudio.currentTime = st; } catch (e) {} }, { once: true });
    songAudio.onended = stopSong;
    songAudio.play().catch(() => {});
    songPlaying = which; drawSongs();
  }
  const startSec = s => { s = String(s || "").trim(); if (!s) return 0; const p = s.split(":").map(Number); return p.some(isNaN) ? 0 : p.reduce((a, b) => a * 60 + b, 0); };
  function drawSongs() {
    stepsEl.querySelectorAll(".song-field").forEach(w => {
      w.querySelector("[data-song-own]").hidden = d.music !== "own";
      w.querySelector("[data-song-flute]").hidden = d.music !== "flute";
      w.querySelector("[data-song-play=flute]").textContent = songPlaying === "flute" ? "❚❚ Stop" : "▶ Listen to the flute";
      const card = w.querySelector("[data-song-card]");
      card.hidden = !d.musicUrl;
      card.innerHTML = d.musicUrl ? `<span class="song-ic" aria-hidden="true">♪</span><span class="song-name"><b>${esc(d.musicName || "Your song")}</b><small>Ready · plays in your invite</small></span>
        <button type="button" class="song-btn" data-song-play="own">${songPlaying === "own" ? "❚❚ Stop" : "▶ Play"}</button>
        <button type="button" class="link-btn" data-song-remove>Remove</button>` : "";
      w.querySelector("[data-song-drop-label]").textContent = d.musicUrl ? "Choose a different song" : "Upload your song";
    });
  }
  async function uploadSong(input) {
    const file = input.files && input.files[0];
    if (!file) return;
    const status = t => stepsEl.querySelectorAll("[data-song-status]").forEach(el => { el.textContent = t; el.classList.toggle("is-err", /couldn|over|please|fail/i.test(t)); });
    status(`Uploading “${file.name}”…`);
    stepsEl.querySelectorAll(".song-drop").forEach(l => l.classList.add("is-busy"));
    try {
      const url = await SIStore.uploadSong(file);
      if (songPlaying) stopSong();
      d.musicUrl = url; d.musicName = file.name.replace(/\.[a-z0-9]{2,4}$/i, ""); d.music = "own";
      save(); drawSongs(); status("");
    } catch (e) { status("Couldn't upload: " + e.message); }
    finally { input.value = ""; stepsEl.querySelectorAll(".song-drop").forEach(l => l.classList.remove("is-busy")); }
  }

  function listHTML(f) {
    const items = d[f.k];
    return items.map((it, i) => {
      const canToggle = f.toggle || (f.toggleOnly || []).includes(i);
      const off = it.on === false;
      const title = it[f.title] || `${f.itemName || "Item"} ${i + 1}`;
      const head = `<header><b>${it.page ? `<span class="page-tag">${esc(it.page)}</span>` : ""}${esc(title || "Untitled")}</b>${
        canToggle ? `<label class="incl"><input type="checkbox" data-on="${i}"${off ? "" : " checked"}> Include</label>` :
        !f.fixed ? `<button class="link-btn" type="button" data-del="${i}">Remove<span class="sr-only"> ${esc(title)}</span></button>` : ""}</header>`;
      const body = f.item.map(sf => {
        const id = fid(f.k, i, sf.k);
        const hint = sf.hint ? `<p class="hint">${esc(sf.hint)}</p>` : "";
        const sf2 = it["_ph_" + sf.k] ? { ...sf, ph: it["_ph_" + sf.k] } : sf;
        return `<div class="field${sf.half ? " half" : ""}"><label for="${id}">${esc(sf.label)}</label>${input(sf2, it[sf.k] ?? "", id, `data-lk="${f.k}" data-li="${i}" data-ls="${sf.k}"`)}${hint}</div>`;
      }).join("");
      return `<div class="event-box${off ? " is-off" : ""}">${head}<div class="grid2">${body}</div></div>`;
    }).join("") + (!f.fixed && (!f.max || items.length < f.max) ? `<button class="btn btn--outline btn--sm" type="button" data-add="${f.k}">${esc(f.add || "+ Add")}</button>` : "");
  }

  function wordingHTML(L) {
    const lines = L.wording || [];
    if (!lines.length) return "";
    const changed = lines.filter(([, text], n) => d[wKey(L, n)] !== text).length;
    return `<details class="wording"${changed ? " open" : ""}>
      <summary><span>Wording on this page</span><small>${lines.length} line${lines.length > 1 ? "s" : ""} · change any of them</small></summary>
      <div class="wording-body">${lines.map(([label, text], n) => {
        const id = "w-" + L.id + "-" + n, long = text.length > 60;
        const attrs = `id="${id}" data-k="${wKey(L, n)}" data-orig="${esc(text)}"`;
        return `<div class="field"><div class="wording-label"><label for="${id}">${esc(label)}</label><button type="button" class="link-btn" data-reset="${id}">Reset</button></div>${
          long ? `<textarea rows="2" ${attrs}>${esc(d[wKey(L, n)])}</textarea>` : `<input type="text" ${attrs} value="${esc(d[wKey(L, n)])}">`}</div>`;
      }).join("")}</div>
    </details>`;
  }

  // ---- text colours for one page: headings, other words, and a glow to lift them off the background ----
  const COLOURS = [["#FFFFFF", "White"], ["#FFF3D6", "Cream"], ["#F2C75C", "Gold"], ["#9A6A14", "Dark gold"], ["#E8517E", "Pink"], ["#B3261E", "Red"], ["#6B1420", "Maroon"], ["#1F5B3A", "Green"], ["#1B2A5C", "Navy"], ["#1E1512", "Black"]];
  const cKey = (id, k) => `c.${id}.${k}`;
  const cName = v => (COLOURS.find(c => c[0].toLowerCase() === String(v).toLowerCase()) || [, String(v).toUpperCase()])[1];
  // "*" = the whole invite (first step): shows a colour when every page has it, and sets every page at once
  const cGet = (id, k) => { if (id !== "*") return d[cKey(id, k)]; const v = d[cKey(pages[0].id, k)]; return pages.every(L => d[cKey(L.id, k)] === v) ? v : ""; };
  const cSet = (id, k, v) => (id === "*" ? pages.map(L => L.id) : [id]).forEach(x => { d[cKey(x, k)] = v; });
  const cChanged = id => id === "*" ? pages.some(L => cChanged(L.id)) : ["h", "t", "s"].some(k => d[cKey(id, k)]);
  const cId = L => L.quick ? "*" : L.id;
  function coloursInner(id) {
    const all = id === "*";
    const row = (k, label) => {
      const v = cGet(id, k), own = v && !COLOURS.some(c => c[0].toLowerCase() === v.toLowerCase());
      return `<div class="tc-row" role="group" aria-label="${label}"><p class="tc-label">${label}<small>${v ? cName(v) : "Design's own"}</small></p><div class="tc-dots">
        <button type="button" class="tc-dot tc-auto${v ? "" : " is-on"}" data-col="${k}" data-val="" aria-pressed="${!v}" aria-label="Design's own colour" title="Design's own"></button>
        ${COLOURS.map(([hex, name]) => { const on = v && v.toLowerCase() === hex.toLowerCase(); return `<button type="button" class="tc-dot${on ? " is-on" : ""}" style="--c:${hex}" data-col="${k}" data-val="${hex}" aria-pressed="${!!on}" aria-label="${name}" title="${name}"></button>`; }).join("")}
        <label class="tc-dot tc-any${own ? " is-on" : ""}"${own ? ` style="--c:${esc(v)}"` : ""} title="Any colour"><input type="color" data-colpick="${k}" value="${esc(v || "#ffffff")}" aria-label="${label}: pick any colour"></label></div></div>`;
    };
    const s = cGet(id, "s");
    return row("h", "Headings and names") + row("t", "Other words") + `
      <div class="tc-row" role="group" aria-label="Make the words stand out"><p class="tc-label">Make the words stand out<small>A soft shadow behind the words</small></p><div class="tc-seg">${
        [["", "Off"], ["soft", "Soft"], ["strong", "Strong"]].map(([v, l]) => `<button type="button" data-col="s" data-val="${v}" class="${s === v ? "is-on" : ""}" aria-pressed="${s === v}">${l}</button>`).join("")}</div></div>
      <div class="tc-foot"><button type="button" class="btn btn--outline btn--sm tc-see" data-colsee>${all ? "See my invite" : "See this page"}</button><button type="button" class="link-btn" data-colall${!all && cChanged(id) ? "" : " hidden"}>Use on every page</button><button type="button" class="link-btn" data-colreset${cChanged(id) ? "" : " hidden"}>${all ? "Reset all pages" : "Reset this page"}</button></div>`;
  }
  // Sits right under the page title so nobody misses it. Open on computers, one tap away on phones.
  const coloursHTML = L => { const id = cId(L); return `<details class="wording tc"${cChanged(id) || matchMedia("(min-width: 1000px)").matches ? " open" : ""}>
      <summary><i class="tc-ic" aria-hidden="true"></i><span>${L.quick ? "Change text colours" : "Change text colours on this page"}<small>${L.quick ? "For the whole invite. You can also change one page at a time later." : "Use this if the background makes the words hard to read."}</small></span></summary>
      <div class="wording-body tc-slot"><div class="tc-body" data-colours="${id}">${coloursInner(id)}</div></div>
    </details>`; };
  const drawColours = id => document.querySelectorAll(`[data-colours="${id}"]`).forEach(b => {
    const at = [...b.querySelectorAll(".tc-dots")].map(x => x.scrollLeft);
    b.innerHTML = coloursInner(id);
    b.querySelectorAll(".tc-dots").forEach((x, i) => { x.scrollLeft = at[i] || 0; });
  });
  // a change on the first step shows on every page's box, and the other way round
  const drawAll = id => id === "*" ? ["*", ...pages.map(L => L.id)].forEach(drawColours) : [id, "*"].forEach(drawColours);
  function setColour(id, k, val, redraw = true) { cSet(id, k, val); if (redraw) drawAll(id); save(true); if (id === "*" && !showNames && namesPage) { showNames = true; if (!pv.open) refreshPreview(true); } }
  document.addEventListener("click", e => {
    const box = e.target.closest("[data-colours]"); if (!box) return;
    const id = box.dataset.colours, b = e.target.closest("[data-col]");
    if (b) {
      const { col, val } = b.dataset; setColour(id, col, val);
      box.querySelector(`[data-col="${col}"][data-val="${val}"]`)?.focus({ preventScroll: true });
    } else if (e.target.closest("[data-colreset]")) {
      ["h", "t", "s"].forEach(k => cSet(id, k, "")); drawAll(id); save(true);
    } else if (e.target.closest("[data-colall]")) {
      ["h", "t", "s"].forEach(k => cSet("*", k, d[cKey(id, k)])); drawAll("*");
      save(true); e.target.closest("[data-colall]") && (box.querySelector("[data-colall]").textContent = "Used on every page ✓");
    } else if (e.target.closest("[data-colsee]")) openPv(id);
  });
  document.addEventListener("input", e => { const p = e.target.closest && e.target.closest("[data-colpick]"); if (p) { p.parentElement.style.setProperty("--c", p.value); setColour(p.closest("[data-colours]").dataset.colours, p.dataset.colpick, p.value, false); } });
  document.addEventListener("change", e => { const p = e.target.closest && e.target.closest("[data-colpick]"); if (p) drawAll(p.closest("[data-colours]").dataset.colours); });

  // ---- build steps ----
  const stepsEl = $("steps");
  stepsEl.innerHTML = layers.map((L, n) => `
    <fieldset class="form-step${L.quick ? " form-step--quick" : ""}" data-step="${n + 1}">
      <div class="step-head">
        <img class="step-thumb" data-src="${esc(thumb(L))}" alt="" width="72" height="128">
        <div>
          <p class="layer-tag">${L.quick ? "Start here · about 1 minute" : `Page ${n} of ${pages.length} in your invite`}</p>
          <h2 tabindex="-1">${esc(L.title)}</h2>
          <p class="sub">${esc(L.sub)}</p>
        </div>
      </div>
      <p class="error" role="alert" hidden></p>
      ${coloursHTML(L)}
      ${L.fields.length ? `<div class="grid2">${L.fields.map(f => fieldHTML(f, L)).join("")}</div>` : `<p class="note">Nothing to fill in here. You can still change the words below.</p>`}
      ${wordingHTML(L)}
      ${L.quick ? `
      <div class="quick-done">
        <p><b>That's all you need.</b> Want to add functions, family names, notes or change any words? Go page by page. Or go straight to payment.</p>
        <div class="quick-btns">
          <button class="btn btn--primary" type="button" data-go="2">Personalise each page</button>
          <button class="btn btn--outline" type="button" data-go="${TOTAL}">Skip to Check &amp; pay</button>
        </div>
      </div>
      <div class="signin-nudge" id="signin-nudge" hidden>
        <p><b>Save your invite to your account.</b> Sign in with Google and come back from any phone, any time.</p>
        <button class="btn btn--outline btn--sm g-btn" type="button" data-signin><span class="g" aria-hidden="true">G</span>Continue with Google</button>
      </div>` : ""}
    </fieldset>`).join("") + `
    <fieldset class="form-step" data-step="${TOTAL}">
      <p class="layer-tag">Last step</p>
      <h2 tabindex="-1">Check &amp; <em>pay</em></h2>
      <p class="sub">Your invite is ready. Check the details below and in the preview, then pay to get the link you share with your guests. The SwipeInvite watermark is removed from your paid link.</p>
      <div class="review" id="review"></div>
      <section class="pay" id="pay" aria-labelledby="pay-h">
        <header class="pay-head"><h3 id="pay-h">Payment</h3>${DEMO_PAYMENT ? '<span class="demo-badge">Demo · no money is charged</span>' : ""}</header>
        <div class="pay-sum"><span>${esc(t.name)} invite<small>${t.pages} animated pages, your own link, unlimited guests, no watermark</small></span><b id="pay-amt"></b></div>
        <div class="save-warn" id="save-warn" hidden>
          <h4><span class="sw-ic" aria-hidden="true">!</span>Log in before you pay, so you don't lose your invite</h4>
          <table>
            <thead><tr><td></td><th scope="col">With login</th><th scope="col">Without login</th></tr></thead>
            <tbody>
              <tr><th scope="row">Get your invite link</th><td class="y">Yes</td><td class="y">Yes</td></tr>
              <tr><th scope="row">Open and edit it</th><td class="y">On any phone</td><td class="n">Only on this device</td></tr>
              <tr><th scope="row">See guest views and RSVPs in one list</th><td class="y">Yes</td><td class="n">No</td></tr>
              <tr><th scope="row">If you change phone or clear your browser</th><td class="y">Nothing is lost</td><td class="n">You must contact us</td></tr>
            </tbody>
          </table>
          <p class="sw-app" id="sw-app" hidden>Google login may not work inside this app. If it doesn't, continue without login and keep your invite link safe.</p>
          <button class="btn btn--primary g-btn" type="button" data-signin><span class="g" aria-hidden="true">G</span>Log in with Google</button>
          <button class="sw-skip" type="button" id="sw-skip">Continue without login</button>
        </div>
        <p class="save-ok" id="save-ok" hidden></p>
        <div id="pay-choices">
        ${DEMO_PAYMENT ? `<fieldset class="choice"><legend>Pay with</legend><div class="choice-row">
          <label class="choice-opt"><input type="radio" name="paym" value="rzp" checked><span>UPI apps, cards &amp; netbanking</span></label>
          <label class="choice-opt"><input type="radio" name="paym" value="upi"><span>Scan UPI QR</span></label>
        </div></fieldset>` : ""}
        <div class="pay-panel" data-panel="rzp">
          <p class="note">Secure checkout by Razorpay: Google Pay, PhonePe, Paytm, any UPI app, card, netbanking or wallet.</p>
          <button class="btn btn--primary" type="button" id="pay-rzp">Pay <span class="amt"></span></button>
          <p class="error" id="pay-err" role="alert" hidden></p>
          <div class="team-free" id="team-free" hidden>
            <button class="btn btn--outline" type="button" id="pay-team">Create free (team)</button>
            <p class="note">Only you see this, because you're signed in with a SwipeInvite admin account. Customers see the normal ${PRICE} payment.</p>
            <button class="btn btn--outline" type="button" id="pay-test">Make a ₹1 test payment</button>
            <p class="note">A real ₹1 payment through Razorpay, to check that everything works. It isn't counted as revenue, and you can refund it in Razorpay.</p>
          </div>
        </div>
        <div class="pay-panel" data-panel="upi" hidden>
          <div class="upi-box">
            <div class="qr" id="upi-qr" aria-label="Demo UPI QR code"></div>
            <div>
              <p class="label">Pay to UPI ID</p>
              <p class="upi-id">swipeinvite@demo</p>
              <p class="note">Amount: <b class="amt"></b>. After paying, enter the 12-digit UPI reference (UTR) from your payment app.</p>
              <div class="field"><label for="utr">UPI reference number</label><input id="utr" inputmode="numeric" maxlength="12" autocomplete="off" placeholder="12 digits"></div>
              <p class="error" id="utr-err" role="alert" hidden>Please enter the 12-digit reference number.</p>
              <button class="btn btn--primary" type="button" id="pay-upi">I've paid</button>
            </div>
          </div>
        </div>
        <p class="note pay-help">Questions before paying? <a href="${waLink(`Hi SwipeInvite! I have a question about the ${t.name} invite.`)}" target="_blank" rel="noopener">Chat with us on WhatsApp</a></p>
      </div>
      </section>
      <section class="done" id="done" hidden aria-live="polite">
        <p class="label" id="done-label">Payment received${DEMO_PAYMENT ? " (demo)" : ""}</p>
        <h3>Your invite is live</h3>
        <p class="sub">Share this link with your guests on WhatsApp. It opens your ${esc(t.name)} invite on any phone.</p>
        <div class="link-row"><input id="final-link" readonly aria-label="Your invite link"><button class="btn btn--outline btn--sm" type="button" id="copy-link">Copy</button></div>
        <p class="note" id="link-note" role="status"></p>
        <div class="send-row">
          <a class="btn btn--primary" id="share-wa" target="_blank" rel="noopener">Share on WhatsApp</a>
          <a class="btn btn--outline" id="open-final" target="_blank" rel="noopener">Open my invite</a>
        </div>
        <div class="save-warn" id="done-save" hidden>
          <h4><span class="sw-ic" aria-hidden="true">!</span>This invite is saved only on this device</h4>
          <p>Log in to add it to your account. You can then edit it from any phone and see your guests' views and RSVPs.</p>
          <button class="btn btn--primary g-btn" type="button" data-signin><span class="g" aria-hidden="true">G</span>Log in with Google</button>
        </div>
        <details class="acct-guest done-guest"><summary>Personal link for each guest</summary>
          <p class="note">Type a guest's or family's name and the invite greets them by name.</p>
          <div class="guest-maker" id="done-guest" data-link="">
            <label><span>Guest or family name</span><input type="text" maxlength="40" placeholder="e.g. Sharma Family"></label>
            <div class="guest-btns"><button class="btn btn--outline btn--sm" type="button" data-guest-copy>Copy link</button><a class="btn btn--primary btn--sm" data-guest-wa target="_blank" rel="noopener">Send on WhatsApp</a></div>
            <p class="note" role="status"></p>
          </div>
        </details>
        <p class="note">Order <b id="order-id"></b>. Want to change something? Edit any page, then press <b>Update my link</b> here. <span id="edits-rule">You get <b>${FREE_EDITS} free changes</b>: fix everything you need in one go, because each press counts as one. </span><span id="edits-left"></span></p>
        <button class="btn btn--outline btn--sm" type="button" id="republish">Update my link</button>
      </section>
    </fieldset>`;

  const layerList = $("layer-list");
  layerList.innerHTML = layers.map((L, n) => `<li><button type="button" data-go="${n + 1}"><span class="n">${L.quick ? "★" : n}</span>${esc(L.title)}</button></li>`).join("") +
    `<li><button type="button" data-go="${TOTAL}"><span class="n">✓</span>Check &amp; pay</button></li>`;
  const strip = $("page-strip");
  if (strip) strip.innerHTML = layers.map((L, n) => `<button type="button" data-go="${n + 1}" aria-label="${esc(L.title)}">${L.quick ? "★ Start" : n}</button>`).join("") +
    `<button type="button" data-go="${TOTAL}" aria-label="Check and pay">Pay</button>`;

  // ---- events ----
  const listField = k => layers.flatMap(L => L.fields).find(f => f.k === k);
  function redrawList(k) {
    const wrap = stepsEl.querySelector(`[data-list="${CSS.escape(k)}"]`);
    wrap.innerHTML = listHTML(listField(k));
  }
  function applyWhen() {
    layers.forEach(L => L.fields.forEach(f => {
      if (!f.when) return;
      stepsEl.querySelectorAll(`[data-wrap="${CSS.escape(f.k)}"]`).forEach(w => { w.hidden = d[f.when.k] !== f.when.eq; });
    }));
  }
  function onInput(e) {
    const el = e.target;
    if (el.dataset.songUpload !== undefined) { if (e.type === "change") uploadSong(el); return; }
    if (el.dataset.photoUpload !== undefined) { if (e.type === "change") uploadPhoto(el); return; }
    if (el.dataset.k) { d[el.dataset.k] = el.value; if (el.type === "radio") { applyWhen(); if (el.dataset.k === "music") { if (songPlaying) stopSong(); drawSongs(); } } save(); return; }
    if (el.dataset.lk) {
      const k = el.dataset.lk, i = +el.dataset.li, s = el.dataset.ls;
      d[k][i][s] = el.value; save();
      const f = listField(k);
      if (s === f.title) { const b = el.closest(".event-box").querySelector("header b"); b.lastChild.textContent = el.value || "Untitled"; }
      return;
    }
    if (el.dataset.on != null) {
      const box = el.closest(".list-wrap"), k = box.dataset.list;
      d[k][+el.dataset.on].on = el.checked;
      el.closest(".event-box").classList.toggle("is-off", !el.checked); save();
    }
  }
  stepsEl.addEventListener("input", onInput);
  stepsEl.addEventListener("change", onInput);
  stepsEl.addEventListener("click", e => {
    const pr = e.target.closest("[data-photo-remove]");
    if (pr) { d[pr.dataset.photoRemove] = ""; save(); redrawPhoto(pr.dataset.photoRemove); return; }
    const sp = e.target.closest("[data-song-play]");
    if (sp) { playSong(sp.dataset.songPlay); return; }
    if (e.target.closest("[data-song-remove]")) { if (songPlaying) stopSong(); d.musicUrl = ""; d.musicName = ""; d.music = "none"; stepsEl.querySelectorAll('input[data-k="music"]').forEach(r => { r.checked = r.value === "none"; }); save(); drawSongs(); return; }
    const add = e.target.closest("[data-add]"), del = e.target.closest("[data-del]"), rst = e.target.closest("[data-reset]");
    if (rst) { const el = $(rst.dataset.reset); el.value = el.dataset.orig; d[el.dataset.k] = el.value; save(); return; }
    if (add) {
      const f = listField(add.dataset.add);
      d[f.k].push(Object.fromEntries([...f.item.map(s => [s.k, ""]), ["on", true]]));
      redrawList(f.k); save();
      const boxes = stepsEl.querySelectorAll(`[data-list="${CSS.escape(f.k)}"] .event-box`);
      boxes[boxes.length - 1].querySelector("input,textarea")?.focus();
    }
    if (del) {
      const k = del.closest(".list-wrap").dataset.list;
      d[k].splice(+del.dataset.del, 1); redrawList(k); save();
    }
  });

  // ---- formatting ----
  const fmtDate = s => { if (!s) return ""; const x = new Date(s + "T00:00"); return isNaN(x) ? s : x.toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short", year: "numeric" }); };
  const fmtTime = s => { if (!s) return ""; const [h, m] = s.split(":"); const x = new Date(); x.setHours(+h, +m); return x.toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit" }); };
  const show = (f, v) => {
    if (v == null || v === "") return "";
    if (f.type === "date") return fmtDate(v);
    if (f.type === "time") return fmtTime(v);
    if (f.type === "choice") return (f.options.find(o => o[0] === v) || [, v])[1];
    if (f.type === "photo") return v ? "Photo added" : "";
    if (f.type === "song") return v === "own" ? (d.musicUrl ? (d.musicName || "Our own song") + (d.musicStart ? ", from " + d.musicStart : "") : "Own song (not uploaded yet)") : v === "flute" ? "Soft flute" : "No music";
    return String(v);
  };
  const visible = f => !f.when || d[f.when.k] === f.when.eq;

  // Each page as label/value rows (also used for the WhatsApp text)
  function pageRows(L) {
    const rows = [];
    L.fields.filter(visible).forEach(f => {
      if (f.type === "list") {
        d[f.k].forEach((it, i) => {
          const base = Array.isArray(f.def) ? f.def[i] : null;
          if (it.on === false) { rows.push({ list: true, label: it[f.title] || "Item " + (i + 1), value: "not included, remove it" }); return; }
          if (base && f.item.every(s => String(it[s.k] ?? "") === String(base[s.k] ?? ""))) return;   // untouched
          const title = it[f.title];
          const BARE = ["date", "time", "where", "line", "1", "0", "hi"];
          const rest = f.item.filter(s => s.k !== f.title).map(s => {
            const v = show(s, it[s.k]); if (!v) return "";
            if (s.k === "hours") return v + " hrs";
            if (s.k === "end") return "till " + v;
            return BARE.includes(s.k) ? v : `${s.label}: ${v}`;
          }).filter(Boolean);
          if (title || rest.length) rows.push({ list: true, label: title || "Untitled", value: rest.join(" · ") });
        });
      } else {
        if (f.def !== undefined && d[f.k] === f.def) return;   // unchanged, keep the design
        const v = show(f, d[f.k]);
        if (v) rows.push({ label: f.label, value: v });
      }
    });
    (L.wording || []).forEach(([label, text], n) => {
      const v = (d[wKey(L, n)] ?? text).trim();
      if (v !== text) rows.push({ label: `Change “${text}” to`, value: v || "(remove this line)" });
    });
    if (cChanged(L.id)) {
      const g = k => d[cKey(L.id, k)];
      rows.push({ label: "Text colours", value: [g("h") && "headings " + cName(g("h")), g("t") && "other words " + cName(g("t")), g("s") && g("s") + " shadow"].filter(Boolean).join(" · ") });
    }
    return rows;
  }

  function buildMessage() {
    const L = [`Hi SwipeInvite! Here are my details for the *${t.name}* invite.`];
    pages.forEach((layer, n) => {
      const rows = pageRows(layer);
      if (!rows.length) return;
      L.push("", `*${n + 1}. ${layer.title}*`);
      rows.forEach(r => L.push(r.list ? `• ${r.label}${r.value ? ": " + r.value : ""}` : `${r.label}: ${r.value}`));
    });
    if (d.extraNotes) L.push("", `*Notes:* ${d.extraNotes}`);
    return L.join("\n");
  }

  function drawReview() {
    $("review").innerHTML = pages.map((layer, n) => {
      const rows = pageRows(layer);
      return `<section class="review-page"><header><h3><span class="n">${n + 1}</span>${esc(layer.title)}</h3><button class="link-btn" type="button" data-go="${n + 2}">Edit<span class="sr-only"> ${esc(layer.title)}</span></button></header>${
        rows.length ? `<dl>${rows.map(r => `<div${r.list ? ' class="li"' : ""}><dt>${esc(r.label)}</dt><dd>${esc(r.value || "")}</dd></div>`).join("")}</dl>` : `<p class="empty">Nothing added yet. We'll keep the design's wording.</p>`
      }</section>`;
    }).join("");

  }

  // ---- steps ----
  let shownStep = 0;
  let seen = new Set([1]);
  try { seen = new Set([1, ...(JSON.parse(localStorage.getItem(KEY + "-seen")) || [])]); } catch (e) {}
  const back = $("back"), next = $("next");
  function missing(n) {
    const L = layers[n - 1]; if (!L) return [];
    return L.fields.filter(f => f.req && visible(f) && !String(d[f.k] || "").trim());
  }
  function go(n, focus = true) {
    step = Math.max(1, Math.min(TOTAL, n));
    seen.add(step); try { localStorage.setItem(KEY + "-seen", JSON.stringify([...seen])); } catch (e) {}
    stepsEl.querySelectorAll(".form-step").forEach(s => s.classList.toggle("is-active", +s.dataset.step === step));
    // the same field can sit on Quick start and on its page: show the latest value on both
    stepsEl.querySelectorAll(".form-step.is-active [data-k]").forEach(el => {
      const v = d[el.dataset.k];
      if (el.type === "radio") el.checked = el.value === v;
      else if (document.activeElement !== el && el.value !== (v ?? "")) el.value = v ?? "";
    });
    drawSongs();
    const img = stepsEl.querySelector(".form-step.is-active .step-thumb");
    if (img && !img.src) img.src = img.dataset.src;
    $("bar").style.width = (step / TOTAL * 100) + "%";
    $("progress").setAttribute("aria-valuenow", step);
    $("progress").setAttribute("aria-valuemax", TOTAL);
    if (step === TOTAL) window.siStat && siStat("paystep", t.slug);
    $("step-count").textContent = step === 1 ? "Quick start · the essentials" : step < TOTAL ? `Page ${step - 1} of ${pages.length} · ${layers[step - 1].title}` : "Last step · Check & pay";
    layerList.querySelectorAll("button").forEach(b => {
      const g = +b.dataset.go;
      b.classList.toggle("is-current", g === step);
      b.toggleAttribute("aria-current", g === step);
      b.classList.toggle("is-done", g < TOTAL && g !== step && seen.has(g) && !missing(g).length);
    });
    if (strip) strip.querySelectorAll("button").forEach(b => {
      const g = +b.dataset.go;
      b.classList.toggle("is-current", g === step);
      b.classList.toggle("is-done", g < TOTAL && g !== step && seen.has(g) && !missing(g).length);
      if (g === step) b.scrollIntoView({ block: "nearest", inline: "center", behavior: RM ? "auto" : "smooth" });
    });
    back.style.visibility = step === 1 ? "hidden" : "visible";
    next.hidden = step === TOTAL;
    next.textContent = step === 1 ? "Personalise pages" : step === TOTAL - 1 ? "Check & pay" : "Next page";
    if (step === TOTAL) drawReview();
    if (step !== shownStep) { if (shownStep || step > 1) refreshPreview(true); shownStep = step; }     // the side preview follows the page
    if (focus) {
      window.scrollTo({ top: 0, behavior: RM ? "auto" : "smooth" });
      stepsEl.querySelector(".form-step.is-active h2")?.focus({ preventScroll: true });
    }
  }
  function tryGo(n) {
    // moving forward past a page with missing required fields stops on that page
    for (let s = step; s < n; s++) {
      const miss = missing(s);
      if (miss.length) {
        if (s !== step) go(s, false);
        const err = stepsEl.querySelector(`.form-step[data-step="${s}"] .error`);
        const names = miss.map(f => f.label.replace(/^./, c => c.toLowerCase()));
        err.textContent = `Please add ${names.length > 1 ? names.slice(0, -1).join(", ") + " and " + names.at(-1) : names[0]} to continue.`;
        err.hidden = false;
        $((s === 1 ? "q" : "") + fid(miss[0].k))?.focus();
        return;
      }
      stepsEl.querySelector(`.form-step[data-step="${s}"] .error`).hidden = true;
    }
    go(n);
  }
  next.addEventListener("click", () => tryGo(step + 1));
  back.addEventListener("click", () => go(step - 1));
  document.addEventListener("click", e => { const g = e.target.closest("[data-go]"); if (g) tryGo(+g.dataset.go); });

  // ---- payment (demo) and publishing ----
  const ORDER = "si-order-" + t.slug;
  const priceNum = parseInt(String(t.price).replace(/[^\d]/g, ""), 10) || DEMO_PRICE;
  const amount = "₹" + priceNum.toLocaleString("en-IN");
  $("pay-amt").textContent = amount;
  document.querySelectorAll("#pay .amt").forEach(el => el.textContent = amount);
  const diff = () => Object.fromEntries(Object.keys(d).filter(k => JSON.stringify(d[k]) !== JSON.stringify(DEF[k])).map(k => [k, d[k]]));
  const coupleNames = () => {
    const pick = k => (d[k] || "").trim();
    const b = pick("bride") || pick("bride.name"), g = pick("groom") || pick("groom.name");
    return [b, g].filter(Boolean).join(" ") || t.name;
  };

  document.querySelectorAll('input[name="paym"]').forEach(r => r.addEventListener("change", () => {
    document.querySelectorAll(".pay-panel").forEach(p => p.hidden = p.dataset.panel !== r.value);
    if (r.value === "upi") drawQR();
  }));
  let qrDone = false;
  function drawQR() {
    if (qrDone) return; qrDone = true;
    const box = $("upi-qr");
    const s = document.createElement("script");
    s.src = "invites/udaipur/assets/qrcode.js";
    s.onload = () => {
      try {
        // Demo QR: plain text, NOT a payable UPI link, so nobody can send real money to it.
        const q = qrcode(0, "M"); q.addData(`SWIPEINVITE DEMO PAYMENT - NOT REAL - ${amount}`); q.make();
        box.innerHTML = q.createSvgTag({ cellSize: 4, margin: 2, scalable: true });
      } catch (e) { box.textContent = "QR"; }
    };
    document.head.appendChild(s);
  }

  // Demo checkout window (stands in for Razorpay until a real account is connected)
  let showSaveNudge = () => {};
  const dlg = $("checkout");

  // ---- Real payments with Razorpay (when PAYMENTS_LIVE is on in data.js) ----
  const loadRzp = () => window.Razorpay ? Promise.resolve() : new Promise((res, rej) => {
    const sc = document.createElement("script");
    sc.src = "https://checkout.razorpay.com/v1/checkout.js";
    sc.onload = res; sc.onerror = () => rej(new Error("Couldn't open the payment window. Check your internet and try again."));
    document.head.appendChild(sc);
  });
  // A payment that went through but whose link isn't made yet (see SIPaid in store.js)
  const pendingPaid = () => { const p = SIPaid.get(); return p && p.template === t.slug ? p : null; };
  const payLabel = $("pay-rzp").innerHTML;
  const askSettle = msg => {
    const btn = $("pay-rzp"), err = $("pay-err");
    btn.disabled = false; btn.textContent = "Get my link (already paid)";
    err.textContent = msg; err.hidden = false;
  };
  async function settle(p) {
    const btn = $("pay-rzp"), err = $("pay-err");
    err.hidden = true; btn.disabled = true; btn.textContent = "Payment received. Making your link…";
    let r, last;
    for (const wait of [0, 2000, 4000, 8000]) {
      if (wait) await new Promise(x => setTimeout(x, wait));
      try { const { amount: _a, ...body } = p; r = await SIStore.verifyPayment(body); break; }
      catch (e) { last = e; if (e.status && e.status < 500) break; }
    }
    if (!r) return askSettle((last && last.status ? last.message : "Your payment went through, but the connection dropped before your link was ready.") + " You won't be charged again: press the button to try once more. Payment reference: " + p.payment_id);
    finishPaid(r, p);
  }
  function finishPaid(r, p) {
    const btn = $("pay-rzp");
    SIPaid.clear();
    const prevSaved = JSON.parse(localStorage.getItem(ORDER) || "null");
    const order = { id: p.payment_id, amount: p.amount, demo: false, ...(r.test ? { test: true } : {}), at: new Date().toISOString(), method: "Razorpay",
      editKey: r.edit_key || (prevSaved && prevSaved.id === r.id && prevSaved.order && prevSaved.order.editKey) || "" };
    const saved = { order, link: `${location.origin}/i/${r.id}`, short: true, id: r.id, template: t.slug, names: p.names };
    try { localStorage.setItem(ORDER, JSON.stringify(saved)); } catch (e) {}
    btn.disabled = false; btn.innerHTML = payLabel; $("pay-err").hidden = true;
    showDone(saved, r.test ? "Test payment worked. You can refund the ₹1 in Razorpay." : "Payment successful. A receipt is on its way from Razorpay.");
  }
  // Checkout was opened earlier but the page never heard back: ask the server whether it was paid
  async function checkOpen() {
    const o = SIPaid.open();
    if (!o || !o.claim || o.template !== t.slug || pendingPaid()) return false;
    try {
      const r = await SIStore.claimOrder(o.order_id, o.claim);
      if (!r.paid) return false;
      finishPaid(r, { payment_id: r.payment_id, amount: r.amount, names: o.names });
      return true;
    } catch (e) { if (e.status === 404 || e.status === 400) SIPaid.clearOpen(); return false; }
  }
  if (PAYMENTS_LIVE && SIPaid.open()) {
    checkOpen();
    // coming back from the UPI app
    document.addEventListener("visibilitychange", () => { if (!document.hidden && SIPaid.open() && !$("pay-rzp").dataset.busy) checkOpen(); });
  }
  if (pendingPaid()) askSettle("You've already paid for this invite. Press the button to get your link.");

  async function livePay(test) {
    const btn = $("pay-rzp"), err = $("pay-err"), label = payLabel;
    const fail = m => { delete btn.dataset.busy; err.textContent = m; err.hidden = false; btn.disabled = false; btn.innerHTML = label; };
    if (SITE.paused && !test) { err.textContent = SITE.paused_msg || "New orders are paused for a short while. Please check back soon or message us on WhatsApp."; err.hidden = false; return; }
    err.hidden = true; btn.disabled = true; btn.dataset.busy = "1"; btn.textContent = "Opening secure checkout…";
    try {
      if (await checkOpen()) { delete btn.dataset.busy; return; }     // an earlier payment had gone through: never charge twice
      await loadRzp();
      const o = await SIStore.createOrder(t.slug, diff(), coupleNames(), test === true);
      if (o.claim) SIPaid.setOpen({ order_id: o.order_id, claim: o.claim, template: t.slug, names: coupleNames() });
      if (!test) window.siStat && siStat("checkout", t.slug);
      const user = window.SIAuth && SIAuth.user;
      const rzp = new Razorpay({
        key: o.key_id, amount: o.amount, currency: o.currency, order_id: o.order_id,
        name: "SwipeInvite", description: `${t.name} wedding invite`,
        image: location.origin + "/assets/logo-mark.png",
        prefill: { name: user ? SIAuth.name() : "", email: user ? (user.email || "") : "" },
        notes: { names: coupleNames() },
        theme: { color: "#5A1419" },
        // closed without a result: the money may still have gone through in the UPI app, so check
        modal: { ondismiss: async () => {
          if (pendingPaid()) return;
          btn.textContent = "Checking your payment…";
          const done = await checkOpen();
          delete btn.dataset.busy;
          if (!done && !pendingPaid()) { btn.disabled = false; btn.innerHTML = label; }
        } },
        handler: resp => {
          const paid = { order_id: resp.razorpay_order_id, payment_id: resp.razorpay_payment_id, signature: resp.razorpay_signature,
            template: t.slug, data: diff(), names: coupleNames(), amount: o.amount / 100 };
          // remember it first: if the connection drops now, the couple gets their link later without paying again
          delete btn.dataset.busy;
          SIPaid.set(paid);
          settle(paid);
        }
      });
      rzp.on("payment.failed", r => fail("Payment didn't go through" + (r && r.error && r.error.description ? ": " + r.error.description : "") + ". No money was taken. Please try again."));
      rzp.open();
    } catch (e) { fail(e.message); }
  }

  // Team only: free invite button, shown after the database confirms this account is an admin
  const teamCheck = async () => { const box = $("team-free"); if (box) box.hidden = !(window.SIAuth && SIAuth.enabled && await SIAuth.isAdmin()); };
  if (window.SIAuth && SIAuth.enabled) { SIAuth.ready.then(teamCheck); SIAuth.onChange(teamCheck); }
  $("pay-team").addEventListener("click", async () => {
    const b = $("pay-team"), err = $("pay-err"), label = b.textContent;
    err.hidden = true; b.disabled = true; b.textContent = "Creating…";
    try {
      const res = await SIStore.teamCreate(t.slug, diff(), coupleNames());
      const order = { id: "TEAM-" + Date.now().toString(36).toUpperCase().slice(-6), amount: 0, demo: false, team: true, at: new Date().toISOString(), method: "Team (free)" };
      const saved = { order, link: res.link, short: true, id: res.id, template: t.slug, names: coupleNames() };
      try { localStorage.setItem(ORDER, JSON.stringify(saved)); } catch (e) {}
      showDone(saved, "Free team invite created. It doesn't count as revenue.");
    } catch (e) { err.textContent = e.message; err.hidden = false; }
    finally { b.disabled = false; b.textContent = label; }
  });

  $("pay-test").addEventListener("click", () => { const done = pendingPaid(); return done ? settle(done) : livePay(true); });
  $("pay-rzp").addEventListener("click", () => {
    const done = pendingPaid();
    if (done) return settle(done);
    if (PAYMENTS_LIVE) return livePay();
    dlg.querySelectorAll(".ck-amt").forEach(el => el.textContent = amount);
    dlg.querySelectorAll(".ck-step").forEach(x => x.hidden = x.dataset.s !== "pick");
    dlg.showModal();
  });
  dlg.addEventListener("click", e => {
    const m = e.target.closest("[data-method]");
    if (m) {
      dlg.querySelector(".ck-method").textContent = m.dataset.method;
      dlg.querySelectorAll(".ck-step").forEach(x => x.hidden = x.dataset.s !== "confirm");
      dlg.querySelector("#ck-pay").focus();
    }
    if (e.target.closest("[data-close]")) dlg.close();
    if (e.target.closest("#ck-back")) dlg.querySelectorAll(".ck-step").forEach(x => x.hidden = x.dataset.s !== "pick");
  });
  $("ck-pay").addEventListener("click", async () => {
    dlg.querySelectorAll(".ck-step").forEach(x => x.hidden = x.dataset.s !== "busy");
    await new Promise(r => setTimeout(r, 1600));
    dlg.querySelectorAll(".ck-step").forEach(x => x.hidden = x.dataset.s !== "ok");
    await new Promise(r => setTimeout(r, 1100));
    dlg.close();
    paid({ method: "Razorpay · " + dlg.querySelector(".ck-method").textContent });
  });
  $("pay-upi").addEventListener("click", async () => {
    const utr = $("utr").value.replace(/\D/g, "");
    if (utr.length !== 12) { $("utr-err").hidden = false; $("utr").focus(); return; }
    $("utr-err").hidden = true;
    const b = $("pay-upi"); b.disabled = true; b.textContent = "Checking payment…";
    await new Promise(r => setTimeout(r, 1500));
    b.disabled = false; b.textContent = "I've paid";
    paid({ method: "UPI QR", utr });
  });

  async function paid(info) {
    const order = { id: "SI-" + Date.now().toString(36).toUpperCase().slice(-6), amount: priceNum, demo: DEMO_PAYMENT, at: new Date().toISOString(), ...info };
    try { await publish(order); } catch (e) { /* message already shown */ }
  }
  async function publish(order) {
    const note = $("link-note");
    const prev = JSON.parse(localStorage.getItem(ORDER) || "null"), isUpdate = !!(prev && prev.id);
    try {
      const res = await SIStore.publish(t.slug, diff(), coupleNames(), order, prev && prev.id);
      const saved = { order, link: res.link, short: res.short, id: res.id, template: t.slug, names: coupleNames(), editsLeft: res.editsLeft ?? (prev && prev.editsLeft) };
      try { localStorage.setItem(ORDER, JSON.stringify(saved)); } catch (e) {}
      showDone(saved, res.short ? "" : "Demo link: it holds your details inside it, so it's long. Short links like swipeinvite.in/i/your-names switch on once the site's database is connected.");
    } catch (e) {
      // a failed update keeps the live link on screen (never send them back to payment)
      if (isUpdate) { $("pay").hidden = true; $("done").hidden = false; }
      else { $("pay").hidden = false; $("done").hidden = true; }
      alertBox(e.message);
      if (e.code === "EDIT_LIMIT") {
        const n = $("link-note"), a = document.createElement("a");
        a.href = waLink(`Hi SwipeInvite! I've used my ${FREE_EDITS} free changes on my invite ${prev && prev.id ? "(/i/" + prev.id + ")" : ""} and need one more change.`);
        a.target = "_blank"; a.rel = "noopener"; a.textContent = " Message us on WhatsApp";
        n.appendChild(a);
        try { const s = JSON.parse(localStorage.getItem(ORDER) || "null"); if (s) { s.editsLeft = 0; localStorage.setItem(ORDER, JSON.stringify(s)); } } catch (er) {}
        showLeft(0);
      }
      throw e;
    }
  }
  function showLeft(n) {
    const el = $("edits-left"); if (!el) return;
    el.textContent = n == null ? "" : n > 0 ? `${n} of ${FREE_EDITS} left.` : "No free changes left.";
  }
  function alertBox(msg) { const n = $("link-note"); n.textContent = msg; }
  function showDone(saved, msg) {
    setTimeout(() => showSaveNudge(), 0);
    $("pay").hidden = true; $("done").hidden = false;
    $("final-link").value = saved.link;
    $("open-final").href = saved.link;
    $("share-wa").href = "https://wa.me/?text=" + encodeURIComponent(`You're invited! 💌 Open our wedding invitation: ${saved.link}`);
    $("order-id").textContent = saved.order.id;
    const gm = $("done-guest");
    if (gm) { gm.dataset.link = saved.link; window.SIGuestLinks && SIGuestLinks.refresh(); }
    $("link-note").textContent = msg || "";
    const team = !!(saved.order && saved.order.team);
    showLeft(team ? null : saved.editsLeft);
    $("done-label").textContent = team ? "Team invite (free)" : "Payment received" + (DEMO_PAYMENT ? " (demo)" : "");
    $("edits-rule").hidden = team;
    $("done").scrollIntoView({ behavior: RM ? "auto" : "smooth", block: "start" });
  }
  $("copy-link").addEventListener("click", async () => {
    try { await navigator.clipboard.writeText($("final-link").value); $("link-note").textContent = "Link copied."; }
    catch (e) { $("final-link").select(); $("link-note").textContent = "Press Ctrl+C (or long-press) to copy."; }
  });
  $("republish").addEventListener("click", async () => {
    const saved = JSON.parse(localStorage.getItem(ORDER) || "null"); if (!saved) return;
    $("republish").textContent = "Updating…";
    try { await publish(saved.order); } catch (e) { $("republish").textContent = "Update my link"; return; }
    $("republish").textContent = "Update my link";
    const now = JSON.parse(localStorage.getItem(ORDER) || "null");
    const left = now && now.editsLeft != null && !(now.order && now.order.team) ? ` ${now.editsLeft} of ${FREE_EDITS} free changes left.` : "";
    $("link-note").textContent = (now && now.short ? "Updated. Your guests will see the changes on the same link." : "Updated. Share this new link with your guests.") + left;
  });
  // already paid on this device? show the link instead of payment
  try { const saved = JSON.parse(localStorage.getItem(ORDER) || "null"); if (saved) { $("pay").hidden = true; $("done").hidden = false; $("final-link").value = saved.link; $("open-final").href = saved.link; $("share-wa").href = "https://wa.me/?text=" + encodeURIComponent(`You're invited! 💌 Open our wedding invitation: ${saved.link}`); $("order-id").textContent = saved.order.id; } } catch (e) {}

  document.addEventListener("input", () => window.siStat && siStat("start", t.slug), { once: true });

  // ---- phone-size preview (opens over the page) ----
  const pv = $("pv-sheet");
  // From a page's colour box it opens on that page, with the colours under it, so they change as you look
  function openPv(id) {
    pvPage = typeof id === "string" && id !== "*" ? id : id === "*" ? namesPage : "";
    $("pv-frame").src = srcFor(pvPage);
    const dock = $("pv-dock"), box = typeof id === "string" && stepsEl.querySelector(`[data-colours="${id}"]`);
    dock.hidden = !box;
    if (box) { dock.append(box); dock.scrollTop = 0; }
    if (!pv.open) pv.showModal();
  }
  pv.addEventListener("close", () => {
    const box = $("pv-dock").querySelector("[data-colours]");
    if (box) stepsEl.querySelector(`.form-step[data-step="${layers.findIndex(L => cId(L) === box.dataset.colours) + 1}"] .tc-slot`).append(box);
    pvPage = ""; $("pv-frame").removeAttribute("src");
  });
  $("pv-open").addEventListener("click", () => openPv());
  $("pv-open2").addEventListener("click", () => openPv());
  pv.addEventListener("click", e => { if (e.target.closest("[data-close]")) pv.close(); });
  $("pv-reload").addEventListener("click", () => { $("live-frame").src = srcFor(""); });

  // ---- Google sign-in (only when the account system is switched on) ----
  document.addEventListener("click", e => { const b = e.target.closest("[data-signin]"); if (b) SIAuth.signIn(b.closest(".save-warn") ? `${location.origin}${location.pathname}?t=${t.slug}&step=${TOTAL}` : location.href); });
  if (window.SIAuth && SIAuth.enabled) {
    // payment page: choose login (recommended) or continue without it, then the Pay button shows
    let skipped = false; try { skipped = sessionStorage.getItem("si-nologin") === "1"; } catch (e) {}
    if (/Instagram|FBAN|FBAV|FB_IAB|Snapchat|Line\//i.test(navigator.userAgent)) $("sw-app").hidden = false;
    const nudge = () => {
      const u = SIAuth.user, n = $("signin-nudge"); if (n) n.hidden = !!u;
      const ask = !u && !skipped && !pendingPaid();
      $("save-warn").hidden = !ask; $("pay-choices").hidden = ask;
      $("save-ok").hidden = !u; if (u) { $("save-ok").textContent = `✓ Your invite will be saved to ${u.email || "your account"} `; $("save-ok").insertAdjacentHTML("beforeend", '<button type="button" class="save-switch">Use another account</button>'); }
      const o = (() => { try { return JSON.parse(localStorage.getItem(ORDER) || "null"); } catch (e) { return null; } })();
      $("done-save").hidden = !!u || !(o && o.order && o.order.editKey);
    };
    showSaveNudge = nudge;
    $("save-ok").addEventListener("click", e => { if (e.target.closest(".save-switch")) SIAuth.signIn(`${location.origin}${location.pathname}?t=${t.slug}&step=${TOTAL}`, true); });
    $("sw-skip").addEventListener("click", () => { skipped = true; try { sessionStorage.setItem("si-nologin", "1"); } catch (e) {} nudge(); $("pay-rzp").focus(); });
    SIAuth.onChange(nudge);
    SIAuth.ready.then(async () => {
      nudge();
      if (!SIAuth.user) return;
      if (await SIStore.claimDevice()) $("link-note").textContent = "Saved to your account. Find it in My invites on any phone.";
      const row = await SIStore.getDraft(t.slug);
      let localAt = 0; try { localAt = +(localStorage.getItem(KEY + "-at") || 0); } catch (e) {}
      const theirs = row && Object.assign(clone(DEF), row.data), rowAt = row ? new Date(row.updated_at).getTime() : 0;
      const same = theirs && [...new Set([...Object.keys(theirs), ...Object.keys(d)])].every(k => JSON.stringify(theirs[k]) === JSON.stringify(d[k]));
      if (row && !same && rowAt > localAt) {
        // The account has newer details: keep them here WITH their time, then redraw once. Without the time this
        // page would find the account "newer" on every load and refresh forever; the mark is a second safety net.
        const mark = KEY + "-synced";
        let ok = false;
        try {
          ok = sessionStorage.getItem(mark) !== row.updated_at;
          localStorage.setItem(KEY, JSON.stringify(theirs)); localStorage.setItem(KEY + "-at", String(rowAt));
          sessionStorage.setItem(mark, row.updated_at);
        } catch (e) { ok = false; }
        if (ok) { d = theirs; location.reload(); return; }
      } else if (localAt && !same) { SIStore.saveDraft(t.slug, diff()); }
      showSaved("Saved to your account");
    });
  }

  // open on the page asked for (from "My invites"), else Quick start
  const startAt = parseInt(new URLSearchParams(location.search).get("step"), 10);
  go(startAt > 0 ? startAt : 1, false);
});
