/* =========================================================
   SwipeInvite: "Add your details" (details.html?t=slug)
   Builds the form from TEMPLATE_FORMS[slug] (js/template-forms.js):
   one step per page ("layer") of that invite, then a review step.
   Details are saved on the device and sent on WhatsApp for now.
   ========================================================= */
(function () {
  const t = findShowcase(new URLSearchParams(location.search).get("t"));
  const form = TEMPLATE_FORMS[t.slug];
  const $ = id => document.getElementById(id);
  const KEY = "si-details-v3-" + t.slug;
  const layers = form.layers;
  const TOTAL = layers.length + 1;
  const RM = matchMedia("(prefers-reduced-motion: reduce)").matches;

  // ---- data (nested keys like "bride.name" are stored flat) ----
  const clone = v => JSON.parse(JSON.stringify(v));
  let d = {};
  const wKey = (L, n) => `w.${L.id}.${n}`;
  layers.forEach(L => {
    L.fields.forEach(f => { d[f.k] = f.def !== undefined ? clone(f.def) : ""; });
    (L.wording || []).forEach(([, text], n) => { d[wKey(L, n)] = text; });
  });
  d.extraNotes = "";
  try {
    const saved = JSON.parse(localStorage.getItem(KEY));
    if (saved) Object.keys(saved).forEach(k => { if (k in d) d[k] = saved[k]; });
  } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(d)); } catch (e) {} };

  // ---- side card ----
  document.title = `Add your details: ${t.name} – SwipeInvite`;
  $("tpl-label").textContent = `Design: ${t.name}`;
  $("side-cover").src = t.cover;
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

  function fieldHTML(f) {
    const id = fid(f.k);
    const hidden = f.when && d[f.when.k] !== f.when.eq ? " hidden" : "";
    const hint = f.hint ? `<p class="hint" id="${id}-h">${esc(f.hint)}</p>` : "";
    const desc = f.hint ? ` aria-describedby="${id}-h"` : "";
    if (f.type === "choice") {
      return `<fieldset class="field choice${hidden}" data-wrap="${f.k}"><legend>${esc(f.label)}</legend><div class="choice-row">${
        f.options.map(([v, l]) => `<label class="choice-opt"><input type="radio" name="${id}" value="${esc(v)}" data-k="${f.k}"${d[f.k] === v ? " checked" : ""}><span>${esc(l)}</span></label>`).join("")
      }</div></fieldset>`;
    }
    if (f.type === "list") return `<div class="list-wrap" data-list="${f.k}">${listHTML(f)}</div>`;
    return `<div class="field${f.half ? " half" : ""}${hidden}" data-wrap="${f.k}"><label for="${id}">${esc(f.label)}${optTag(f)}</label>${input(f, d[f.k], id, `data-k="${f.k}"${desc}`)}${hint}</div>`;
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

  // ---- build steps ----
  const stepsEl = $("steps");
  stepsEl.innerHTML = layers.map((L, n) => `
    <fieldset class="form-step" data-step="${n + 1}">
      <p class="layer-tag">Page ${n + 1} of the invite</p>
      <h2 tabindex="-1">${esc(L.title)}</h2>
      <p class="sub">${esc(L.sub)}</p>
      <p class="error" role="alert" hidden></p>
      ${L.fields.length ? `<div class="grid2">${L.fields.map(fieldHTML).join("")}</div>` : `<p class="note">Nothing to fill in here. You can still change the words below.</p>`}
      ${wordingHTML(L)}
    </fieldset>`).join("") + `
    <fieldset class="form-step" data-step="${TOTAL}">
      <p class="layer-tag">Last step</p>
      <h2 tabindex="-1">Check &amp; <em>send</em></h2>
      <p class="sub">Look everything over. When you send it, our team builds your ${esc(t.name)} invite and shares a preview link.</p>
      <div class="review" id="review"></div>
      <div class="field"><label for="extraNotes">Anything else? <span class="optional">(optional)</span></label><textarea id="extraNotes" rows="3" data-k="extraNotes" placeholder="Special requests, colours, a family member to mention…">${esc(d.extraNotes)}</textarea></div>
      <div class="send-row">
        <a class="btn btn--primary" id="send" target="_blank" rel="noopener">Send details on WhatsApp</a>
        <button class="btn btn--outline" type="button" id="copy">Copy all details</button>
      </div>
      <p class="note" id="copy-note" role="status">Your details are saved on this device, so you can come back and change them any time.</p>
    </fieldset>`;

  const layerList = $("layer-list");
  layerList.innerHTML = layers.map((L, n) => `<li><button type="button" data-go="${n + 1}"><span class="n">${n + 1}</span>${esc(L.title)}</button></li>`).join("") +
    `<li><button type="button" data-go="${TOTAL}"><span class="n">✓</span>Check &amp; send</button></li>`;

  // ---- events ----
  const listField = k => layers.flatMap(L => L.fields).find(f => f.k === k);
  function redrawList(k) {
    const wrap = stepsEl.querySelector(`[data-list="${CSS.escape(k)}"]`);
    wrap.innerHTML = listHTML(listField(k));
  }
  function applyWhen() {
    layers.forEach(L => L.fields.forEach(f => {
      if (!f.when) return;
      const w = stepsEl.querySelector(`[data-wrap="${CSS.escape(f.k)}"]`);
      if (w) w.hidden = d[f.when.k] !== f.when.eq;
    }));
  }
  function onInput(e) {
    const el = e.target;
    if (el.dataset.k) { d[el.dataset.k] = el.value; if (el.type === "radio") applyWhen(); save(); return; }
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
    return rows;
  }

  function buildMessage() {
    const L = [`Hi SwipeInvite! Here are my details for the *${t.name}* invite.`];
    layers.forEach((layer, n) => {
      const rows = pageRows(layer);
      if (!rows.length) return;
      L.push("", `*${n + 1}. ${layer.title}*`);
      rows.forEach(r => L.push(r.list ? `• ${r.label}${r.value ? ": " + r.value : ""}` : `${r.label}: ${r.value}`));
    });
    if (d.extraNotes) L.push("", `*Notes:* ${d.extraNotes}`);
    return L.join("\n");
  }

  function drawReview() {
    $("review").innerHTML = layers.map((layer, n) => {
      const rows = pageRows(layer);
      return `<section class="review-page"><header><h3><span class="n">${n + 1}</span>${esc(layer.title)}</h3><button class="link-btn" type="button" data-go="${n + 1}">Edit<span class="sr-only"> ${esc(layer.title)}</span></button></header>${
        rows.length ? `<dl>${rows.map(r => `<div${r.list ? ' class="li"' : ""}><dt>${esc(r.label)}</dt><dd>${esc(r.value || "")}</dd></div>`).join("")}</dl>` : `<p class="empty">Nothing added yet. We'll keep the design's wording.</p>`
      }</section>`;
    }).join("");
    $("send").href = waLink(buildMessage());
  }

  // ---- steps ----
  let step = 1;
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
    $("bar").style.width = (step / TOTAL * 100) + "%";
    $("progress").setAttribute("aria-valuenow", step);
    $("progress").setAttribute("aria-valuemax", TOTAL);
    $("step-count").textContent = step < TOTAL ? `Page ${step} of ${layers.length} · ${layers[step - 1].title}` : "Last step · Check & send";
    layerList.querySelectorAll("button").forEach(b => {
      const g = +b.dataset.go;
      b.classList.toggle("is-current", g === step);
      b.toggleAttribute("aria-current", g === step);
      b.classList.toggle("is-done", g < TOTAL && g !== step && seen.has(g) && !missing(g).length);
    });
    back.style.visibility = step === 1 ? "hidden" : "visible";
    next.hidden = step === TOTAL;
    next.textContent = step === TOTAL - 1 ? "Review" : "Next page";
    if (step === TOTAL) drawReview();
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
        $(fid(miss[0].k))?.focus();
        return;
      }
      stepsEl.querySelector(`.form-step[data-step="${s}"] .error`).hidden = true;
    }
    go(n);
  }
  next.addEventListener("click", () => tryGo(step + 1));
  back.addEventListener("click", () => go(step - 1));
  document.addEventListener("click", e => { const g = e.target.closest("[data-go]"); if (g) tryGo(+g.dataset.go); });

  $("copy").addEventListener("click", async () => {
    const msg = buildMessage();
    try { await navigator.clipboard.writeText(msg); $("copy-note").textContent = "Copied. Paste it into WhatsApp or an email to us."; }
    catch (e) { $("copy-note").textContent = "Couldn't copy automatically. Use the WhatsApp button instead."; }
  });

  go(1, false);
})();
