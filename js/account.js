/* =========================================================
   SwipeInvite: "My invites" (account.html)
   Signed in with Google: drafts and live invites from the account.
   Always: drafts and invites saved on this device.
   ========================================================= */
(window.SIContent ? SIContent.ready : Promise.resolve()).then(function () {
  const $ = id => document.getElementById(id);
  const live = TEMPLATES.filter(x => !x.soon);
  const tplOf = slug => live.find(x => x.slug === slug);
  const namesOf = data => {
    const b = (data && (data.bride || data["bride.name"])) || "", g = (data && (data.groom || data["groom.name"])) || "";
    return [b, g].filter(Boolean).join(" & ");
  };
  const when = iso => { try { return new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }); } catch (e) { return ""; } };
  const share = link => "https://wa.me/?text=" + encodeURIComponent(`You're invited! 💌 Open our wedding invitation: ${link}`);

  const ago = iso => { try { return new Date(iso).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" }); } catch (e) { return ""; } };
  function statsHTML(st) {
    if (!st) return "";
    const n = st.rsvps.length;
    return `<p class="acct-stats"><span><b>${st.views}</b> ${st.views === 1 ? "view" : "views"}</span><span><b>${n}</b> ${n === 1 ? "RSVP" : "RSVPs"}</span></p>
      ${n ? `<details class="acct-rsvps"><summary>See RSVPs</summary><ul>${st.rsvps.map(r => `<li><small>${esc(ago(r.at))}${r.guest ? " · link for " + esc(r.guest) : ""}</small><p>${esc(r.message || "")}</p></li>`).join("")}</ul></details>` : ""}`;
  }
  function guestHTML(link) {
    return `<details class="acct-guest"><summary>Personal link for a guest</summary>
      <div class="guest-maker" data-link="${esc(link)}">
        <label><span>Guest or family name</span><input type="text" maxlength="40" placeholder="e.g. Sharma Family"></label>
        <div class="guest-btns"><button class="btn btn--outline btn--sm" type="button" data-guest-copy>Copy link</button><a class="btn btn--primary btn--sm" data-guest-wa target="_blank" rel="noopener">Send on WhatsApp</a></div>
        <p class="note" role="status"></p>
      </div></details>`;
  }

  // Reviews: only for real, paid invites (the database checks this too)
  function reviewHTML(o) {
    if (!o.reviewId) return "";
    let sent = false; try { sent = !!localStorage.getItem("si-reviewed-" + o.reviewId); } catch (e) {}
    return `<details class="acct-guest"><summary>${sent ? "Change your review" : "Write a review"}</summary>
      <form class="review-form" data-review="${esc(o.reviewId)}" data-key="${esc(o.reviewKey || "")}" novalidate>
        <fieldset class="rf-stars"><legend>Your rating</legend>${[5, 4, 3, 2, 1].map(n => `<input type="radio" name="stars" id="rs-${esc(o.reviewId)}-${n}" value="${n}"><label for="rs-${esc(o.reviewId)}-${n}" aria-label="${n} star${n > 1 ? "s" : ""}">★</label>`).join("")}</fieldset>
        <label><span>Your name</span><input name="name" type="text" maxlength="60" autocomplete="name" value="${esc((o.names || "").slice(0, 60))}"></label>
        <label><span>City (optional)</span><input name="city" type="text" maxlength="40"></label>
        <label><span>Your review</span><textarea name="body" rows="4" maxlength="600" placeholder="How did your guests like it?"></textarea></label>
        <button class="btn btn--primary btn--sm" type="submit">Send review</button>
        <p class="note" role="status">We may show your review, name and city on our website.</p>
      </form></details>`;
  }
  document.addEventListener("submit", async e => {
    const f = e.target.closest(".review-form"); if (!f) return;
    e.preventDefault();
    const note = f.querySelector(".note"), btn = f.querySelector("button"), v = new FormData(f), stars = +v.get("stars");
    if (!stars) { note.textContent = "Tap a star to give your rating."; return; }
    if ((v.get("name") || "").trim().length < 2) { note.textContent = "Please add your name."; return; }
    if ((v.get("body") || "").trim().length < 10) { note.textContent = "Please write a few more words."; return; }
    btn.disabled = true;
    try {
      const r = await SIStore.submitReview({ p_invite: f.dataset.review, p_key: f.dataset.key, p_name: v.get("name"), p_city: v.get("city"), p_stars: stars, p_body: v.get("body") });
      if (r === "ok") { note.textContent = "Thank you! Your review has been sent to our team."; try { localStorage.setItem("si-reviewed-" + f.dataset.review, "1"); } catch (er) {} }
      else note.textContent = r === "incomplete" ? "Please fill in your rating, name and review." : "This invite can't be reviewed from here. Please message us instead.";
    } catch (er) { note.textContent = er.message; }
    btn.disabled = false;
  });

  function card(t, o) {
    return `<article class="acct-card">
      <div class="phone"><div class="screen"><img class="cover-img" src="${esc(t.cover)}" alt="" loading="lazy"></div></div>
      <div class="acct-body">
        <p class="acct-tag ${o.paid ? "is-live" : ""}">${o.paid ? "Live" : "Draft"}${o.where ? " · " + esc(o.where) : ""}</p>
        <h3>${esc(o.names || "Your invite")}</h3>
        <p class="acct-meta">${esc(t.name)} design${o.date ? " · " + esc(o.date) : ""}</p>
        ${o.paid ? statsHTML(o.stats) : ""}
        ${o.paid && o.editsLeft != null ? `<p class="acct-edits">${o.editsLeft > 0 ? `<b>${o.editsLeft}</b> of ${FREE_EDITS} free changes left` : `No free changes left. <a href="${esc(waLink("Hi SwipeInvite! I need another change on my invite " + o.link))}" target="_blank" rel="noopener">Message us</a> to change more.`}</p>` : ""}
        <div class="acct-btns">
          ${o.paid ? `<a class="btn btn--primary btn--sm" href="${esc(o.link)}" target="_blank" rel="noopener">Open</a>
            <a class="btn btn--outline btn--sm" href="${share(o.link)}" target="_blank" rel="noopener">Share</a>
            <a class="btn btn--outline btn--sm" href="details.html?t=${t.slug}&step=2">Edit</a>`
          : `<a class="btn btn--primary btn--sm" href="details.html?t=${t.slug}">Continue</a>
            <a class="btn btn--outline btn--sm" href="details.html?t=${t.slug}&step=${(TEMPLATE_FORMS[t.slug].layers.length + 2)}">Pay &amp; publish</a>`}
        </div>
        ${o.paid ? guestHTML(o.link) + reviewHTML(o) : ""}
      </div>
    </article>`;
  }

  // invites and drafts kept on this phone / computer
  function deviceItems() {
    const paid = [], drafts = [];
    live.forEach(t => {
      try {
        const order = JSON.parse(localStorage.getItem("si-order-" + t.slug) || "null");
        const data = JSON.parse(localStorage.getItem("si-details-v3-" + t.slug) || "null");
        const at = +(localStorage.getItem("si-details-v3-" + t.slug + "-at") || 0);
        if (order) paid.push({ t, o: { paid: true, link: order.link, names: order.names || namesOf(data), date: when(order.order && order.order.at), where: "this device", ...(order.order && order.order.method === "Razorpay" && !order.order.test && order.order.editKey ? { reviewId: order.id, reviewKey: order.order.editKey } : {}) } });
        else if (data && Object.keys(data).length) drafts.push({ t, o: { names: namesOf(data), date: at ? when(at) : "", where: "this device" } });
      } catch (e) {}
    });
    return { paid, drafts };
  }

  function draw(paid, drafts) {
    $("paid").innerHTML = paid.map(x => card(x.t, x.o)).join("");
    $("drafts").innerHTML = drafts.map(x => card(x.t, x.o)).join("");
    $("paid-wrap").hidden = !paid.length;
    $("drafts-wrap").hidden = !drafts.length;
    $("empty").hidden = !!(paid.length || drafts.length);
  }

  async function render() {
    const dev = deviceItems();
    if (!SIAuth.enabled) {
      draw(dev.paid, dev.drafts);
      $("device-note").hidden = false;
      $("device-note").textContent = "These are the invites saved on this device.";
      return;
    }
    await SIAuth.ready;
    const user = SIAuth.user;
    $("signin-card").hidden = !!user;
    $("acct-user").hidden = !user;
    if (!user) {
      draw(dev.paid, dev.drafts);
      $("acct-lead").textContent = "Sign in to see your invites on any device. Invites saved on this device are below.";
      return;
    }
    $("acct-name").textContent = SIAuth.name();
    $("acct-mail").textContent = user.email || "";
    const pic = SIAuth.avatar(), ic = $("acct-pic");
    if (pic) ic.style.backgroundImage = `url("${pic}")`; else ic.textContent = (SIAuth.name()[0] || "").toUpperCase();
    $("acct-lead").textContent = "Your invites and drafts, on every device you sign in to.";
    await SIStore.claimDevice();
    const [inv, dr, stats] = await Promise.all([SIStore.myInvites(), SIStore.myDrafts(), SIStore.myStats ? SIStore.myStats() : {}]);
    const paid = inv.filter(r => tplOf(r.template)).map(r => ({ t: tplOf(r.template), o: { paid: true, link: `${location.origin}/i/${r.id}`, names: namesOf(r.data), date: when(r.updated_at || r.created_at), stats: stats[r.id] || { views: 0, rsvps: [] }, ...(r.payment && r.payment.payment_id && !r.payment.test && !r.payment.team && !r.payment.demo ? { reviewId: r.id } : {}), editsLeft: r.edits_allowed != null ? Math.max(0, r.edits_allowed - (r.edit_count || 0)) : null } }));
    const paidTpl = new Set(inv.map(r => r.template));
    const drafts = dr.filter(r => tplOf(r.template) && !paidTpl.has(r.template)).map(r => ({ t: tplOf(r.template), o: { names: namesOf(r.data), date: when(r.updated_at) } }));
    // add device-only items not yet in the account
    dev.paid.forEach(x => { if (!paid.some(p => p.o.link === x.o.link)) paid.push(x); });
    dev.drafts.forEach(x => { if (!drafts.some(p => p.t.slug === x.t.slug) && !paidTpl.has(x.t.slug)) drafts.push(x); });
    draw(paid, drafts);
  }

  document.addEventListener("click", e => { if (e.target.closest("[data-signin]")) SIAuth.signIn(location.href); });
  $("switch").addEventListener("click", () => SIAuth.signIn(location.href, true));
  $("signout").addEventListener("click", async () => { await SIAuth.signOut(); location.reload(); });
  if (SIAuth.enabled) SIAuth.onChange(() => render());
  render();
});
