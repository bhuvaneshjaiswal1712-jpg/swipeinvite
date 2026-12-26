/* =========================================================
   SwipeInvite — data
   Everything you may want to change lives in this file:
   prices, WhatsApp number, templates, demo invite text.
   ========================================================= */

// ---- Your plans and prices (change these) ----
// A template's plan is set by how many pages it has:
// One simple price: every design, every feature, one wedding.
let PRICE = "₹1,999";
let PRICE_NUM = 1999;
const PLANS = { all: { name: "SwipeInvite", pages: "All pages", price: PRICE } };   // kept so older code still works
const planFor = () => "all";

// ---- WhatsApp number for orders and "Talk to us" (country code, no + or spaces) ----
let WHATSAPP_NUMBER = "918619038319";

// ---- Social links (footer) ----
let INSTAGRAM_URL = "https://instagram.com/";

// ---- Couple names that rotate on the home page hero phone ----
const HERO_COUPLES = [["Ananya", "Arjun"], ["Meera", "Kabir"], ["Isha", "Rohan"], ["Zoya", "Aman"]];

// ---- Built-in design engine (used by demo.html / create.html only) ----
// style / region  → used for the filter chips (chips appear automatically)
// ornament        → the border style of the design:
//                   royal · floral · minimal · paithani · kasavu · deco · phulkari · alpana
// palettes        → bg (background), ink (text), accent (lines/ornaments), soft (cards),
//                   btn (button colour), btnInk (button text). Text contrast is checked automatically.
const BUILTIN_TEMPLATES = [
  {
    slug: "shahi", name: "Shahi", style: "Royal", region: "Rajasthani", ornament: "royal", price: "₹[PRICE]",
    blurb: "Maroon and gold, regal and timeless. Our signature design with an arched palace frame.",
    palettes: [
      { name: "Maroon",  bg: "#3D0B10", ink: "#FBF3E4", accent: "#D4A548", soft: "#4E1218", btn: "#D4A548", btnInk: "#3D0B10" },
      { name: "Ivory",   bg: "#FBF6EC", ink: "#5A1419", accent: "#B8892F", soft: "#F3E9D8", btn: "#5A1419", btnInk: "#FBF6EC" },
      { name: "Emerald", bg: "#0E2A22", ink: "#F6EFDF", accent: "#D4A548", soft: "#16382E", btn: "#D4A548", btnInk: "#0E2A22" }
    ]
  },
  {
    slug: "gulabi", name: "Gulabi", style: "Floral", region: "Punjabi", ornament: "floral", price: "₹[PRICE]",
    blurb: "Soft blush florals in every corner for a romantic, joyful celebration.",
    palettes: [
      { name: "Blush", bg: "#F8EDEA", ink: "#5B2B32", accent: "#C98C8F", soft: "#F1DFDB", btn: "#5B2B32", btnInk: "#FFF8F6" },
      { name: "Peach", bg: "#FCEFE6", ink: "#6A3324", accent: "#D9926B", soft: "#F6E0D2", btn: "#6A3324", btnInk: "#FFF8F2" }
    ]
  },
  {
    slug: "sage", name: "Sage", style: "Minimal", region: "Modern", ornament: "minimal", price: "₹[PRICE]",
    blurb: "Quiet, modern and elegant. One fine line, lots of space, nothing extra.",
    palettes: [
      { name: "Sage",  bg: "#EEF0E8", ink: "#24352B", accent: "#8A9F86", soft: "#E2E7DB", btn: "#24352B", btnInk: "#F6F8F2" },
      { name: "Stone", bg: "#F2EFEA", ink: "#2E2B27", accent: "#A69B8A", soft: "#E8E3DB", btn: "#2E2B27", btnInk: "#FAF8F4" }
    ]
  },
  {
    slug: "kesar", name: "Kesar", style: "Traditional", region: "Marathi", ornament: "paithani", price: "₹[PRICE]",
    blurb: "Saffron warmth with a woven paithani temple border and paisley crest.",
    palettes: [
      { name: "Saffron",  bg: "#FFF4E2", ink: "#5C2310", accent: "#D9822B", soft: "#FBE6C8", btn: "#7A2E12", btnInk: "#FFF6E8" },
      { name: "Paithani", bg: "#2C0F3A", ink: "#FBEFD9", accent: "#E3B04B", soft: "#3A1650", btn: "#E3B04B", btnInk: "#2C0F3A" }
    ]
  },
  {
    slug: "kasavu", name: "Kasavu", style: "Traditional", region: "South Indian", ornament: "kasavu", price: "₹[PRICE]",
    blurb: "Ivory with gold kasavu bands and a temple lamp, serene and graceful.",
    palettes: [
      { name: "Kasavu", bg: "#FFFBF2", ink: "#3F3220", accent: "#C9A04A", soft: "#F5EDDC", btn: "#3F3220", btnInk: "#FFFBF2" },
      { name: "Temple", bg: "#4A1410", ink: "#FBF0DA", accent: "#E0B256", soft: "#5A1A15", btn: "#E0B256", btnInk: "#4A1410" }
    ]
  },
  {
    slug: "neelam", name: "Neelam", style: "Royal", region: "Modern", ornament: "deco", price: "₹[PRICE]",
    blurb: "Midnight blue and champagne with art deco corners for an evening celebration.",
    palettes: [
      { name: "Midnight", bg: "#141A2B", ink: "#F3EEE4", accent: "#D9C08F", soft: "#1E2638", btn: "#D9C08F", btnInk: "#141A2B" }
    ]
  },
  {
    slug: "phulkari", name: "Phulkari", style: "Floral", region: "Punjabi", ornament: "phulkari", price: "₹[PRICE]",
    blurb: "Bright and festive, with geometric stars inspired by phulkari embroidery.",
    palettes: [
      { name: "Festive", bg: "#FFF6EE", ink: "#7A1630", accent: "#E5932E", soft: "#FDE8D6", btn: "#7A1630", btnInk: "#FFF6EE" }
    ]
  },
  {
    slug: "shubho", name: "Shubho", style: "Traditional", region: "Bengali", ornament: "alpana", price: "₹[PRICE]",
    blurb: "Red and white with alpana rosettes and dotted corners.",
    palettes: [
      { name: "Lal Paar", bg: "#FFFDF8", ink: "#8E1B1B", accent: "#C7372F", soft: "#F8ECE6", btn: "#8E1B1B", btnInk: "#FFFDF8" }
    ]
  }
];

// =========================================================
// ---- YOUR TEMPLATES (shown on the website) ----
// Each live template is a complete invite in /invites/<folder>/.
// To add one: put its folder in /invites, add a cover image in
// /assets/covers, and copy one block below.
// soon: true  → shows as "Coming soon" (no demo yet).
// =========================================================
const TEMPLATES = [
  {
    slug: "udaipur", name: "Udaipur", style: "Royal", region: "Rajasthani", pages: 10, price: "",
    opening: "Touch the sun",
    blurb: "A sunrise on the lake: guests touch the sun to begin, then drift past boats, swans, a jhoola and every function.",
    demo: "invites/udaipur/", cover: "assets/covers/udaipur.webp"
  },
  {
    slug: "rajput", name: "Rajput", style: "Royal", region: "Rajasthani", pages: 8, price: "",
    opening: "Tap the seal",
    blurb: "A velvet envelope with a peacock wax seal. Break the seal and the palace celebrations unfold.",
    demo: "invites/rajput/", cover: "assets/covers/rajput.webp"
  },
  {
    slug: "vrindavan", name: "Vrindavan", style: "Devotional", region: "North Indian", pages: 10, price: "",
    opening: "Ring the bell",
    blurb: "Ring the temple bell and the curtain parts on a Krishna-themed celebration, with flute music and lotus ponds.",
    demo: "invites/vrindavan/", cover: "assets/covers/vrindavan.webp"
  },
  {
    slug: "kedarnath", name: "Kedarnath", style: "Devotional", region: "Pahadi", pages: 12, price: "",
    opening: "Tap the doors",
    blurb: "Silver temple doors in the Himalayas open to a divine celebration, in Hindi or English.",
    demo: "invites/kedarnath/", cover: "assets/covers/kedarnath.webp"
  },
  {
    slug: "kerala", name: "Kerala", style: "Traditional", region: "South Indian", pages: 10, price: "",
    opening: "Tap the doors",
    blurb: "Carved teak doors open onto the backwaters, with snake boats, temple elephants and brass lamps.",
    demo: "invites/kerala/", cover: "assets/covers/kerala.webp"
  },
  {
    slug: "pichola", name: "Pichola", style: "Traditional", region: "Rajasthani", pages: 7, price: "",
    opening: "Tap the lotus",
    blurb: "A pichwai painting of Lake Pichola: tap the lotus and the night lake blooms into lotuses, boats, sacred cows and Shrinathji.",
    demo: "invites/pichola/", cover: "assets/covers/pichola.webp"
  },
  {
    slug: "jaipur", name: "Jaipur", style: "Royal", region: "Rajasthani", pages: 9, price: "",
    opening: "Open the jaali",
    blurb: "A carved marble jaali opens on the Pink City: a peacock gate, Hawa Mahal, painted functions and a wax-seal RSVP.",
    demo: "invites/jaipur/", cover: "assets/covers/jaipur.webp"
  },
  {
    slug: "sheeshmahal", name: "Sheesh Mahal", style: "Royal", region: "North Indian", pages: 11, price: "",
    opening: "Pull the tassel",
    blurb: "Pull the velvet tassel into a mirror palace, with your photos behind jewelled shutters and a royal entry-pass RSVP.",
    demo: "invites/sheeshmahal/", cover: "assets/covers/sheeshmahal.webp"
  },
  {
    slug: "resham", name: "Resham", style: "Traditional", region: "North Indian", pages: 9, price: "",
    opening: "Tap the needle",
    blurb: "Gold zardozi embroidery: the needle stitches your monogram, then every page is an embroidered patch, with your portraits.",
    demo: "invites/resham/", cover: "assets/covers/resham.webp"
  },
  {
    slug: "cathedral", name: "Cathedral", style: "Elegant", region: "Christian", pages: 10, price: "",
    opening: "Open the doors",
    blurb: "Carved church doors open on a sunlit cathedral: stained-glass windows for each service and a wedding register RSVP.",
    demo: "invites/cathedral/", cover: "assets/covers/cathedral.webp"
  },
  {
    slug: "cathedral-premium", name: "Cathedral Premium", style: "Elegant", region: "Christian", pages: 10, price: "",
    opening: "Open the doors",
    blurb: "A cinematic walk through the cathedral: the doors swing open, the nave glides past and guests light a candle to reply.",
    demo: "invites/cathedral-premium/", cover: "assets/covers/cathedral-premium.webp"
  }
];
TEMPLATES.forEach(t => { if (!t.soon) { t.plan = "all"; t.price = PRICE; } });
function findShowcase(slug) {
  const live = TEMPLATES.filter(t => !t.soon);
  return live.find(t => t.slug === slug) || live[0];
}

// ---- Demo invite content (shown on every live demo) ----
const DEMO_INVITE = {
  name1: "Ananya", name2: "Arjun",
  family1: "Mr. & Mrs. Sharma", family2: "Mr. & Mrs. Mehta",
  blessing: "|| Shree Ganeshaya Namah ||",   // leave "" to hide
  date: "2027-02-14T19:00",
  city: "Udaipur, Rajasthan",
  message: "With the blessings of our families, we invite you to celebrate the beginning of our forever.",
  events: [
    // map: optional exact Google Maps link. If empty, the venue name is searched.
    { name: "Haldi",     date: "2027-02-12", time: "10:00 AM", venue: "The Courtyard, Lake Palace Road",  dress: "Shades of yellow", map: "" },
    { name: "Mehndi",    date: "2027-02-12", time: "4:00 PM",  venue: "Garden Lawns, Lake Palace Road",   dress: "Green & pastel",   map: "" },
    { name: "Sangeet",   date: "2027-02-13", time: "7:30 PM",  venue: "The Grand Ballroom, Udaipur",      dress: "Indo-western glam", map: "" },
    { name: "Wedding",   date: "2027-02-14", time: "7:00 PM",  venue: "Jagmandir Island Palace, Udaipur", dress: "Traditional",      map: "" },
    { name: "Reception", date: "2027-02-15", time: "8:00 PM",  venue: "The Leela Palace, Udaipur",        dress: "Formal",           map: "" }
  ],
  photos: [],  // up to 6, e.g. ["assets/photo-1.jpg", "assets/photo-2.jpg"]
  music: ""    // e.g. "assets/song.mp3" — never autoplays, guests tap to play
};

/* ---------- Helpers (no need to edit below) ---------- */
function findTemplate(slug) {
  return BUILTIN_TEMPLATES.find(t => t.slug === slug) || BUILTIN_TEMPLATES[0];
}
function esc(s) {
  return String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}
function prettyDate(iso, opts) {
  const d = new Date(iso);
  if (isNaN(d)) return "";
  return d.toLocaleDateString("en-IN", opts || { day: "2-digit", month: "2-digit", year: "numeric" }).replace(/\//g, " · ");
}
// Business email shown on the contact page and receipts
let CONTACT_EMAIL = "hello@swipeinvite.in";
// Free changes after an invite goes live (one change = one press of "Update my link").
// The database enforces this (edit-limit.sql); the team can add more from the dashboard.
let FREE_EDITS = 3;
// Support person shown at the bottom of every page and on the contact page
let SUPPORT_NAME = "Arnav";
let SUPPORT_PHONE = "918619038315";
const prettyPhone = n => "+" + String(n).replace(/^(\d{2})(\d{5})(\d+)$/, "$1 $2 $3");
function waLink(text, number = WHATSAPP_NUMBER) {
  // until the real WhatsApp number is filled in above, "talk to us" links go to the contact page
  if (number && /X/i.test(number)) return "/contact.html";
  return `https://wa.me/${number}${text ? "?text=" + encodeURIComponent(text) : ""}`;
}

/* ---------- Publishing customer invites ----------
   Short links (/i/<name>) and Google sign-in use the Supabase project
   "swipeinvite". Only the public (publishable) key belongs here, never a secret key.
   Empty these two to go back to demo mode (details packed inside the link). */
const SUPABASE_URL = "https://xzffzlrczopdjorjlaon.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_ljMTaYtzSgO6IAZChyu-6g_kuMmCsJX";   // public key, safe in the browser
// Turn on once Google is enabled in Supabase (Authentication → Sign In / Providers → Google)
const GOOGLE_SIGNIN = true;

/* ---------- Payment ----------
   DEMO_PAYMENT: true shows the demo checkout (no money moves).
   DEMO_PRICE is used while a template's price still says [PRICE]. */
// Real payments: set PAYMENTS_LIVE to true once Razorpay is approved and the
// razorpay-order / razorpay-verify functions are deployed with your keys (see README).
const PAYMENTS_LIVE = true;
const DEMO_PAYMENT = !PAYMENTS_LIVE;
let DEMO_PRICE = PRICE_NUM;


/* =========================================================
   Site editor (Team dashboard → Edit site)
   The team's changes live in Supabase (table site_content, key "site").
   Every page waits for them (at most 1.5 s, then uses the last copy it saw),
   so price, contact details, banner, pause switch, designs and FAQ can be
   changed without touching the code. The defaults above are used when
   nothing has been changed.
   ========================================================= */
const SITE_DEFAULTS = { price: PRICE_NUM, whatsapp: WHATSAPP_NUMBER, email: CONTACT_EMAIL, instagram: "", free_edits: FREE_EDITS, support_name: SUPPORT_NAME, support_phone: SUPPORT_PHONE };
const BASE_TEMPLATES = TEMPLATES.map(t => ({ ...t }));
let SITE = { ...SITE_DEFAULTS };
const inrText = n => "₹" + Number(n).toLocaleString("en-IN");
function applySite(c) {
  c = c && typeof c === "object" ? c : {};
  SITE = { ...SITE_DEFAULTS, ...c };
  const n = Math.round(Number(SITE.price));
  if (n >= 1 && n <= 100000) { PRICE_NUM = n; PRICE = inrText(n); DEMO_PRICE = n; }
  if (/^\d{10,13}$/.test(String(SITE.whatsapp || ""))) WHATSAPP_NUMBER = String(SITE.whatsapp);
  if (/@/.test(SITE.email || "")) CONTACT_EMAIL = SITE.email;
  INSTAGRAM_URL = SITE.instagram ? (/^https?:/.test(SITE.instagram) ? SITE.instagram : "https://instagram.com/" + String(SITE.instagram).replace(/^@/, "")) : "https://instagram.com/";
  if (/^\d{1,2}$/.test(String(SITE.free_edits))) FREE_EDITS = Number(SITE.free_edits);
  if (typeof SITE.support_name === "string") SUPPORT_NAME = SITE.support_name.trim().slice(0, 40);
  if (/^\d{10,13}$/.test(String(SITE.support_phone || ""))) SUPPORT_PHONE = String(SITE.support_phone);
  PLANS.all.price = PRICE;
  // designs: hide, rename, re-describe, relabel and reorder
  const tc = SITE.templates || {};
  const list = BASE_TEMPLATES.map((t, i) => {
    const o = tc[t.slug] || {};
    const x = { ...t, price: PRICE, plan: "all", _order: Number.isFinite(+o.order) ? +o.order : i };
    ["name", "blurb", "opening", "style", "region", "badge"].forEach(k => { if (typeof o[k] === "string" && o[k].trim()) x[k] = o[k].trim(); });
    x.hidden = !!o.hidden;
    return x;
  }).filter(t => !t.hidden).sort((a, b) => a._order - b._order);
  TEMPLATES.length = 0; list.forEach(t => TEMPLATES.push(t));
}
window.SIContent = (function () {
  const KEY = "si-site-v2";   // stored as {v: settings} so "nothing saved yet" still counts as known
  let cached = null, known = false;
  try { const s = JSON.parse(localStorage.getItem(KEY) || "null"); if (s && "v" in s) { cached = s.v; known = true; } } catch (e) {}
  const ready = new Promise(resolve => {
    let done = false;
    const finish = c => { if (done) return; done = true; try { applySite(c); } catch (e) { console.warn("site settings", e); } resolve(SITE); };
    // don't hold the page up: with saved settings show at once and refresh them quietly for next time;
    // on a first visit wait at most 700 ms. (Price and pause are also checked on the server at payment.)
    if (known) finish(cached); else setTimeout(() => finish(cached), 700);
    try {
      fetch(`${SUPABASE_URL}/rest/v1/site_content?key=eq.site&select=value`, { headers: { apikey: SUPABASE_ANON_KEY }, cache: "no-store" })
        .then(r => r.ok ? r.json() : Promise.reject(r.status))
        .then(rows => { const c = rows && rows[0] ? rows[0].value : null; try { localStorage.setItem(KEY, JSON.stringify({ v: c })); } catch (e) {} finish(c); })
        .catch(() => finish(cached));
    } catch (e) { finish(cached); }
  });
  return { ready, get site() { return SITE; }, defaults: SITE_DEFAULTS, baseTemplates: BASE_TEMPLATES };
})();
