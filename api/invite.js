// Opens /i/<invite> links. Same page as i/index.html, but with the couple's names already in
// the title, so WhatsApp shows "Asha weds Ravi" in the link preview (WhatsApp doesn't run scripts).
// If anything goes wrong the plain page is sent, so an invite always opens.
const fs = require("fs"), path = require("path");
const SB = "https://xzffzlrczopdjorjlaon.supabase.co", KEY = "sb_publishable_ljMTaYtzSgO6IAZChyu-6g_kuMmCsJX";
const page = fs.readFileSync(path.join(process.cwd(), "i", "index.html"), "utf8");
const clean = s => String(typeof s === "string" ? s : "").replace(/\s+/g, " ").trim().slice(0, 40);
const esc = s => s.replace(/[&<>"']/g, c => "&#" + c.charCodeAt(0) + ";");

module.exports = async (req, res) => {
  let html = page, found = false;
  try {
    const id = String((req.query && req.query.id) || "");
    if (/^[\w-]{3,60}$/.test(id)) {
      const r = await fetch(SB + "/rest/v1/rpc/get_invite", { method: "POST", signal: AbortSignal.timeout(2500),
        headers: { apikey: KEY, "Content-Type": "application/json" }, body: JSON.stringify({ p_id: id }) });
      const row = r.ok ? (await r.json())[0] : null, d = (row && row.data) || {};
      const b = clean(d.bride || d["bride.name"]), g = clean(d.groom || d["groom.name"]);
      if (b && g) {
        const t = esc(`${b} weds ${g}`);
        html = html.replace(/<title>[^<]*<\/title>/, () => `<title>${t}</title>`)
          .replace(/(property="og:title" content=")[^"]*/, (_, a) => a + t)
          .replace(/(property="og:description" content=")[^"]*/, (_, a) => a + "You're invited! Tap to open our wedding invitation: events, venues and RSVP.");
        found = true;
      }
    }
  } catch (e) { /* plain page */ }
  res.setHeader("Content-Type", "text/html; charset=utf-8");
  res.setHeader("Cache-Control", found ? "public, max-age=0, s-maxage=300, stale-while-revalidate=86400" : "public, max-age=0, s-maxage=20");
  res.status(200).send(html);
};
