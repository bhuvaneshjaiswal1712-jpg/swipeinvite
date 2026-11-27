/* =========================================================
   SwipeInvite — create flow (create.html)
   5 steps, live preview, photos (kept on this device),
   draft saved in localStorage as the couple types.
   ========================================================= */
(function () {
  const qs = new URLSearchParams(location.search);
  const tpl = findTemplate(qs.get("t"));
  const KEY = "si-draft";
  const MAX_PHOTOS = 6;
  const STEPS = ["Couple", "Wedding", "Functions", "Style", "Review"];
  const clone = o => JSON.parse(JSON.stringify(o));
  let step = 1, reached = 1;

  // ---- Load draft (keeps your details even if you switch template) ----
  const startPalette = Math.min(parseInt(qs.get("p") || "0", 10) || 0, tpl.palettes.length - 1);
  let draft = { slug: tpl.slug, palette: startPalette, data: clone(DEMO_INVITE) };
  try {
    const saved = JSON.parse(localStorage.getItem(KEY));
    if (saved && saved.data) {
      draft.data = { ...draft.data, ...saved.data };
      draft.palette = saved.slug === tpl.slug && !qs.has("p") ? Math.min(saved.palette || 0, tpl.palettes.length - 1) : startPalette;
      reached = Math.min(saved.reached || 1, STEPS.length);
    }
  } catch (e) {}
  draft.slug = tpl.slug;
  draft.data.events = draft.data.events || [];
  draft.data.photos = (draft.data.photos || []).slice(0, MAX_PHOTOS);

  const $ = id => document.getElementById(id);
  const form = $("create-form"), frame = $("preview-frame");
  $("tpl-label").textContent = `Design: ${tpl.name}`;
  frame.src = `demo.html?t=${tpl.slug}&p=${draft.palette}&embed=1`;

  // ---- Simple fields ----
  form.querySelectorAll("[data-k]").forEach(inp => {
    inp.value = draft.data[inp.dataset.k] || "";
    inp.addEventListener("input", () => {
      draft.data[inp.dataset.k] = inp.value;
      if (inp.id === "name1" || inp.id === "name2") { inp.removeAttribute("aria-invalid"); $("name-err").hidden = true; }
      save();
    });
  });

  // ---- Functions (events) ----
  const evBox = $("events");
  function drawEvents() {
    evBox.innerHTML = draft.data.events.map((e, i) => `
      <div class="event-box" data-i="${i}">
        <header><b>${esc(e.name || "New function")}</b><button class="link-btn" type="button" data-remove="${i}">Remove<span class="sr-only"> ${esc(e.name || "this function")}</span></button></header>
        <div class="two">
          <div class="field"><label for="ev${i}-name">Function name</label><input id="ev${i}-name" data-ek="name" value="${esc(e.name)}" placeholder="Sangeet"></div>
          <div class="field"><label for="ev${i}-dress">Dress code</label><input id="ev${i}-dress" data-ek="dress" value="${esc(e.dress)}" placeholder="Traditional"></div>
        </div>
        <div class="two">
          <div class="field"><label for="ev${i}-date">Date</label><input id="ev${i}-date" type="date" data-ek="date" value="${esc(e.date)}"></div>
          <div class="field"><label for="ev${i}-time">Time</label><input id="ev${i}-time" data-ek="time" value="${esc(e.time)}" placeholder="7:00 PM"></div>
        </div>
        <div class="field"><label for="ev${i}-venue">Venue</label><input id="ev${i}-venue" data-ek="venue" value="${esc(e.venue)}" placeholder="Venue name, city"><span class="hint">Guests get a Google Maps button for this venue.</span></div>
      </div>`).join("") || `<p class="note">No functions yet. Add your first one below.</p>`;
  }
  evBox.addEventListener("input", e => {
    const box = e.target.closest(".event-box"); if (!box || !e.target.dataset.ek) return;
    draft.data.events[+box.dataset.i][e.target.dataset.ek] = e.target.value;
    if (e.target.dataset.ek === "name") box.querySelector("header b").textContent = e.target.value || "New function";
    save();
  });
  evBox.addEventListener("click", e => {
    const r = e.target.closest("[data-remove]"); if (!r) return;
    draft.data.events.splice(+r.dataset.remove, 1); drawEvents(); save(true);
    $("add-event").focus();
  });
  $("add-event").addEventListener("click", () => {
    draft.data.events.push({ name: "", date: "", time: "", venue: "", dress: "", map: "" });
    drawEvents(); save(true);
    evBox.lastElementChild.querySelector("input").focus();
  });
  drawEvents();

  // ---- Colour ----
  const sw = $("swatches");
  sw.innerHTML = tpl.palettes.map((p, i) =>
    `<button class="swatch" type="button" aria-label="${esc(p.name)}" aria-pressed="${i === draft.palette}" style="background:linear-gradient(135deg, ${p.bg} 50%, ${p.accent} 50%)"></button>`).join("");
  $("swatch-name").textContent = tpl.palettes[draft.palette].name;
  sw.addEventListener("click", e => {
    const b = e.target.closest(".swatch"); if (!b) return;
    draft.palette = [...sw.children].indexOf(b);
    [...sw.children].forEach(c => c.setAttribute("aria-pressed", c === b));
    $("swatch-name").textContent = tpl.palettes[draft.palette].name;
    save(true);
  });

  // ---- Photos: resized on this device, shown in the preview ----
  const grid = $("photo-grid"), fileIn = $("photo-input"), photoNote = $("photo-note");
  const X = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';
  const PLUS = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="M21 16l-5-5-9 9"/></svg>';
  function drawPhotos() {
    const ph = draft.data.photos;
    grid.innerHTML = ph.map((src, i) => `<div class="photo"><img src="${src}" alt="Photo ${i + 1}" loading="lazy"><button class="rm" type="button" data-rm="${i}" aria-label="Remove photo ${i + 1}">${X}</button></div>`).join("") +
      (ph.length < MAX_PHOTOS ? `<button class="photo-add" type="button" id="photo-add">${PLUS}<span>Add photos</span></button>` : "");
    $("photo-count").textContent = `${ph.length} of ${MAX_PHOTOS}`;
  }
  grid.addEventListener("click", e => {
    if (e.target.closest("#photo-add")) { fileIn.click(); return; }
    const r = e.target.closest("[data-rm]"); if (!r) return;
    draft.data.photos.splice(+r.dataset.rm, 1); drawPhotos(); save(true);
    ($("photo-add") || grid.querySelector(".rm"))?.focus();
  });
  fileIn.addEventListener("change", async () => {
    const files = [...fileIn.files].filter(f => f.type.startsWith("image/")).slice(0, MAX_PHOTOS - draft.data.photos.length);
    for (const f of files) { try { draft.data.photos.push(await shrink(f)); } catch (e) {} }
    fileIn.value = "";
    drawPhotos(); save(true);
  });
  // Resize to max 1000px and compress, so 6 photos stay light (about 100–150 KB each)
  function shrink(file, max = 1000) {
    return new Promise((res, rej) => {
      const url = URL.createObjectURL(file), img = new Image();
      img.onload = () => {
        const k = Math.min(1, max / Math.max(img.width, img.height));
        const c = document.createElement("canvas");
        c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
        c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
        URL.revokeObjectURL(url);
        res(c.toDataURL("image/jpeg", .78));
      };
      img.onerror = () => { URL.revokeObjectURL(url); rej(); };
      img.src = url;
    });
  }
  drawPhotos();

  // ---- Save + live preview ----
  let t, flash;
  const savedEl = $("saved");
  function save(now) {
    draft.reached = reached;
    try {
      localStorage.setItem(KEY, JSON.stringify(draft));
      photoNote.textContent = "Up to 6 photos. They stay on this device until you place your order.";
    } catch (e) {
      // Storage full (usually large photos): save everything except photos
      try { localStorage.setItem(KEY, JSON.stringify({ ...draft, data: { ...draft.data, photos: [] } })); } catch (e2) {}
      photoNote.textContent = "Photos show in the preview here, but are too large to keep on this device. We'll collect them on WhatsApp.";
    }
    savedEl.classList.add("is-on"); clearTimeout(flash); flash = setTimeout(() => savedEl.classList.remove("is-on"), 1400);
    clearTimeout(t);
    t = setTimeout(send, now ? 0 : 160);
  }
  const send = () => frame.contentWindow && frame.contentWindow.postMessage({ type: "si-update", palette: draft.palette, data: draft.data }, location.origin === "null" ? "*" : location.origin);
  frame.addEventListener("load", send);

  // ---- Steps ----
  const stepper = $("stepper"), back = $("back"), next = $("next");
  stepper.innerHTML = STEPS.map((s, i) => `<li><button type="button" data-go="${i + 1}"><span class="n">${i + 1}</span><span class="t">${s}</span></button></li>`).join("");
  stepper.addEventListener("click", e => {
    const b = e.target.closest("[data-go]"); if (!b || b.disabled) return;
    const to = +b.dataset.go;
    if (to > 1 && !namesOk()) return;
    go(to);
  });
  function namesOk() {
    const d = draft.data;
    if (d.name1 && d.name1.trim() && d.name2 && d.name2.trim()) return true;
    if (step !== 1) go(1);
    $("name-err").hidden = false;
    ["name1", "name2"].forEach(id => { if (!draft.data[id] || !draft.data[id].trim()) $(id).setAttribute("aria-invalid", "true"); });
    (draft.data.name1 && draft.data.name1.trim() ? $("name2") : $("name1")).focus();
    return false;
  }
  function go(to, focus = true) {
    step = Math.max(1, Math.min(to, STEPS.length));
    reached = Math.max(reached, step);
    form.querySelectorAll(".form-step").forEach(s => s.classList.toggle("is-active", +s.dataset.step === step));
    $("bar").style.width = (step / STEPS.length * 100) + "%";
    $("progress").setAttribute("aria-valuenow", step);
    $("progress").setAttribute("aria-valuetext", `Step ${step} of ${STEPS.length}: ${STEPS[step - 1]}`);
    stepper.querySelectorAll("li").forEach((li, i) => {
      const n = i + 1, b = li.querySelector("button");
      li.className = n === step ? "is-current" : n < step || n <= reached ? "is-done" : "";
      b.disabled = n > reached && n !== step + 1;
      b.setAttribute("aria-label", `Step ${n}: ${STEPS[i]}`);
      if (n === step) b.setAttribute("aria-current", "step"); else b.removeAttribute("aria-current");
    });
    back.style.visibility = step === 1 ? "hidden" : "visible";
    next.style.display = step === STEPS.length ? "none" : "";
    next.textContent = step === STEPS.length - 1 ? "Review" : "Continue";
    if (step === STEPS.length) finish();
    if (focus) {
      const top = form.getBoundingClientRect().top + scrollY - 100;
      if (scrollY > top) window.scrollTo({ top, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
      form.querySelector(".form-step.is-active h2").focus({ preventScroll: true });
    }
    save(true);
  }
  next.addEventListener("click", () => { if (step === 1 && !namesOk()) return; go(step + 1); });
  back.addEventListener("click", () => go(step - 1));

  // ---- Review ----
  function finish() {
    const d = draft.data, p = tpl.palettes[draft.palette];
    const evs = d.events.filter(e => e.name);
    const when = d.date ? new Date(d.date).toLocaleString("en-IN", { weekday: "short", day: "numeric", month: "long", year: "numeric", hour: "numeric", minute: "2-digit" }) : "Not set";
    $("summary").innerHTML = [
      ["Design", `${tpl.name} · ${p.name}`], ["Couple", `${d.name1} & ${d.name2}`], ["Date", when], ["City", d.city || "Not set"],
      ["Functions", evs.length ? evs.map(e => e.name).join(", ") : "None yet"], ["Photos", `${d.photos.length} added`], ["Music", d.music ? "Added" : "None"]
    ].map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join("");

    $("full-preview").href = `demo.html?t=${tpl.slug}&draft=1`;
    const msg = [
      `Hi SwipeInvite! I'd like to order the "${tpl.name}" invite (${p.name}).`,
      `Couple: ${d.name1} & ${d.name2}`,
      d.family1 || d.family2 ? `Families: ${[d.family1, d.family2].filter(Boolean).join(" and ")}` : "",
      `Wedding: ${when}${d.city ? ", " + d.city : ""}`,
      evs.length ? `Functions:\n${evs.map(e => `- ${e.name}: ${[e.date, e.time, e.venue].filter(Boolean).join(", ")}${e.dress ? " (" + e.dress + ")" : ""}`).join("\n")}` : "",
      d.photos.length ? `Photos: ${d.photos.length} (I'll send them here)` : "",
      d.music ? `Song: ${d.music}` : ""
    ].filter(Boolean).join("\n");
    $("order").href = waLink(msg);
  }

  $("reset").addEventListener("click", () => {
    if (!confirm("Clear your details and start again?")) return;
    try { localStorage.removeItem(KEY); } catch (e) {}
    location.href = `create.html?t=${tpl.slug}`;
  });

  // ---- Mobile preview overlay ----
  const preview = $("preview"), toggle = $("toggle-preview"), closeBtn = $("close-preview");
  function setPreview(open) {
    preview.classList.toggle("is-open", open);
    toggle.setAttribute("aria-expanded", open);
    document.body.style.overflow = open ? "hidden" : "";
    if (open) { preview.setAttribute("role", "dialog"); preview.setAttribute("aria-modal", "true"); closeBtn.focus(); }
    else { preview.removeAttribute("role"); preview.removeAttribute("aria-modal"); toggle.focus(); }
  }
  toggle.addEventListener("click", () => setPreview(true));
  closeBtn.addEventListener("click", () => setPreview(false));
  document.addEventListener("keydown", e => { if (e.key === "Escape" && preview.classList.contains("is-open")) setPreview(false); });
  matchMedia("(min-width: 901px)").addEventListener("change", m => { if (m.matches && preview.classList.contains("is-open")) setPreview(false); });

  go(1, false);
})();
