/* =========================================================
   SwipeInvite — "Add your details" (details.html?t=slug)
   The couple fills in their details for one of your templates.
   For now the details are sent to you on WhatsApp; saving them
   online and auto-filling the invite can be added later.
   ========================================================= */
(function () {
  const t = findShowcase(new URLSearchParams(location.search).get("t"));
  const KEY = "si-details-" + t.slug;
  const STEPS = ["The couple", "Functions", "Extras", "Review"];
  const $ = id => document.getElementById(id);
  let step = 1;

  const blankEvents = ["Haldi", "Mehndi", "Sangeet", "Wedding", "Reception"]
    .map(name => ({ name, date: "", time: "", venue: "", map: "", dress: "" }));
  let d = { bride: "", groom: "", brideFamily: "", groomFamily: "", date: "", city: "", message: "",
            events: blankEvents, rsvpPhone: "", language: "English", song: "", notes: "" };
  try { const saved = JSON.parse(localStorage.getItem(KEY)); if (saved) d = { ...d, ...saved }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(d)); } catch (e) {} };

  // ---- Side card ----
  document.title = `Add your details: ${t.name} – SwipeInvite`;
  $("tpl-label").textContent = `Design: ${t.name}`;
  $("side-cover").src = t.cover;
  $("side-name").textContent = t.name;
  $("side-tags").textContent = `${t.region} · ${t.style}`;
  $("side-price").textContent = t.price;
  $("side-demo").href = t.demo;

  // ---- Simple fields ----
  document.querySelectorAll("[data-k]").forEach(inp => {
    inp.value = d[inp.dataset.k] || inp.value;
    inp.addEventListener("input", () => { d[inp.dataset.k] = inp.value; save(); });
    inp.addEventListener("change", () => { d[inp.dataset.k] = inp.value; save(); });
  });

  // ---- Functions ----
  const box = $("events");
  function drawEvents() {
    box.innerHTML = d.events.map((e, i) => `
      <div class="event-box" data-i="${i}">
        <header><b>${esc(e.name || "New function")}</b><button class="link-btn" type="button" data-remove="${i}">Remove<span class="sr-only"> ${esc(e.name)}</span></button></header>
        <div class="two">
          <div class="field"><label for="ev-name-${i}">Function</label><input id="ev-name-${i}" data-ek="name" value="${esc(e.name)}" placeholder="Sangeet"></div>
          <div class="field"><label for="ev-dress-${i}">Dress code</label><input id="ev-dress-${i}" data-ek="dress" value="${esc(e.dress)}" placeholder="Traditional"></div>
        </div>
        <div class="two">
          <div class="field"><label for="ev-date-${i}">Date</label><input id="ev-date-${i}" type="date" data-ek="date" value="${esc(e.date)}"></div>
          <div class="field"><label for="ev-time-${i}">Time</label><input id="ev-time-${i}" type="time" data-ek="time" value="${esc(e.time)}"></div>
        </div>
        <div class="field"><label for="ev-venue-${i}">Venue name &amp; address</label><input id="ev-venue-${i}" data-ek="venue" value="${esc(e.venue)}" placeholder="The Lake Palace, Udaipur"></div>
        <div class="field"><label for="ev-map-${i}">Google Maps link <span class="opt">(optional)</span></label><input id="ev-map-${i}" data-ek="map" type="url" value="${esc(e.map)}" placeholder="https://maps.app.goo.gl/…"></div>
      </div>`).join("");
  }
  box.addEventListener("input", e => {
    const b = e.target.closest(".event-box"); if (!b || !e.target.dataset.ek) return;
    d.events[+b.dataset.i][e.target.dataset.ek] = e.target.value;
    if (e.target.dataset.ek === "name") b.querySelector("header b").textContent = e.target.value || "New function";
    save();
  });
  box.addEventListener("click", e => {
    const r = e.target.closest("[data-remove]"); if (!r) return;
    d.events.splice(+r.dataset.remove, 1); drawEvents(); save();
  });
  $("add-event").addEventListener("click", () => {
    d.events.push({ name: "", date: "", time: "", venue: "", map: "", dress: "" });
    drawEvents(); save();
    box.querySelector(".event-box:last-child input")?.focus();
  });
  drawEvents();

  // ---- Photos (preview only) ----
  let photoCount = 0;
  $("photos").addEventListener("change", e => {
    const files = [...e.target.files].slice(0, 6);
    photoCount = files.length;
    $("photo-grid").innerHTML = files.map(f => `<img src="${URL.createObjectURL(f)}" alt="${esc(f.name)}">`).join("");
  });

  // ---- Review + WhatsApp message ----
  const fmtDate = s => { if (!s) return ""; const x = new Date(s + "T00:00"); return isNaN(x) ? s : x.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }); };
  const fmtTime = s => { if (!s) return ""; const [h, m] = s.split(":"); const x = new Date(); x.setHours(+h, +m); return x.toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit" }); };
  const evs = () => d.events.filter(e => e.name);

  function buildMessage() {
    const L = [`Hi SwipeInvite! Here are my details for the *${t.name}* invite.`, "",
      `*Couple:* ${d.bride} & ${d.groom}`];
    if (d.brideFamily) L.push(`*Bride's parents:* ${d.brideFamily}`);
    if (d.groomFamily) L.push(`*Groom's parents:* ${d.groomFamily}`);
    if (d.date) L.push(`*Wedding date:* ${fmtDate(d.date)}`);
    if (d.city) L.push(`*City:* ${d.city}`);
    if (d.message) L.push(`*Message:* ${d.message}`);
    if (evs().length) {
      L.push("", "*Functions:*");
      evs().forEach(e => L.push(`• ${e.name}: ${[fmtDate(e.date), fmtTime(e.time), e.venue, e.dress && "Dress: " + e.dress, e.map].filter(Boolean).join(" | ")}`));
    }
    L.push("");
    if (d.rsvpPhone) L.push(`*RSVP number:* ${d.rsvpPhone}`);
    L.push(`*Language:* ${d.language}`);
    if (d.song) L.push(`*Song:* ${d.song}`);
    if (photoCount) L.push(`*Photos:* ${photoCount} (sending next)`);
    if (d.notes) L.push(`*Notes:* ${d.notes}`);
    return L.join("\n");
  }

  function drawReview() {
    const row = (k, v) => v ? `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>` : "";
    $("review").innerHTML =
      row("Couple", `${d.bride} & ${d.groom}`) +
      row("Bride's parents", d.brideFamily) + row("Groom's parents", d.groomFamily) +
      row("Wedding date", fmtDate(d.date)) + row("City", d.city) + row("Message", d.message) +
      (evs().length ? `<div class="review-wide"><dt>Functions</dt><dd><ul>${evs().map(e =>
        `<li><b>${esc(e.name)}</b> ${esc([fmtDate(e.date), fmtTime(e.time), e.venue].filter(Boolean).join(" · "))}</li>`).join("")}</ul></dd></div>` : "") +
      row("RSVP number", d.rsvpPhone) + row("Language", d.language) + row("Song", d.song) +
      row("Photos", photoCount ? `${photoCount} selected` : "") + row("Notes", d.notes);
    $("send").href = waLink(buildMessage());
  }

  // ---- Steps ----
  const back = $("back"), next = $("next");
  function show(focus) {
    document.querySelectorAll(".form-step").forEach(s => s.classList.toggle("is-active", +s.dataset.step === step));
    $("bar").style.width = (step / STEPS.length * 100) + "%";
    $("progress").setAttribute("aria-valuenow", step);
    $("step-count").textContent = `Step ${step} of ${STEPS.length} · ${STEPS[step - 1]}`;
    back.style.visibility = step === 1 ? "hidden" : "visible";
    next.hidden = step === STEPS.length;
    if (step === STEPS.length) drawReview();
    if (focus) {
      window.scrollTo({ top: 0, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
      document.querySelector(".form-step.is-active h2")?.focus({ preventScroll: true });
    }
  }
  next.addEventListener("click", () => {
    if (step === 1 && (!d.bride.trim() || !d.groom.trim())) {
      $("name-err").hidden = false;
      (d.bride.trim() ? $("groom") : $("bride")).focus();
      return;
    }
    $("name-err").hidden = true;
    step = Math.min(step + 1, STEPS.length); show(true);
  });
  back.addEventListener("click", () => { step = Math.max(step - 1, 1); show(true); });
  $("edit").addEventListener("click", () => { step = 1; show(true); });
  show(false);
})();
