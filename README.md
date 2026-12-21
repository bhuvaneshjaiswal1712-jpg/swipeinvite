# SwipeInvite — website

Plain HTML, CSS and JavaScript. No framework, no build step, no installs.

## Run it (VS Code + Live Server)
1. In VS Code: **File → Open Folder… → Downloads/SWIPEINVITE**
2. Install the extension **Live Server** (by Ritwick Dey) from the Extensions tab.
3. Right-click `index.html` → **Open with Live Server**. The site opens at `http://127.0.0.1:5500` and refreshes every time you save.

Use Live Server rather than double-clicking the files: the live previews, drafts and photo upload work best over `http://`.

## Pages
| File | What it is |
|---|---|
| `index.html` | Home: hero with 3 phones, collection, try your names, features, how it works, comparison, pricing, reviews, FAQ |
| `templates.html` | All designs with Style / Region filter chips (chips appear automatically from your templates) |
| `template.html?t=shahi` | One design: live phone demo, colours, try your names, sticky "Use this template" bar on mobile |
| `demo.html?t=shahi` | **The invite guests see** (doors open, petals, functions, countdown, gallery, RSVP) |
| `create.html?t=shahi` | 5-step form with live preview, photos, saved draft, WhatsApp order |

### Invite link options
`demo.html?t=shahi&p=1&guest=Sharma+Family`
- `t` = template slug · `p` = colour number (0, 1, 2…) · `guest` = shows "Dear Sharma Family," on the cover
- `draft=1` shows the couple's saved draft from the create form (on the same device)

## What to edit
Almost everything lives in **`js/data.js`**:
- **Prices:** `PLANS` (replace `₹[PRICE]`) and the `price` on each template
- **WhatsApp number:** `WHATSAPP_NUMBER` (replace `91XXXXXXXXXX`; country code, no `+` or spaces)
- **Instagram link:** `INSTAGRAM_URL`
- **Hero couple names:** `HERO_COUPLES`
- **Demo invite text:** `DEMO_INVITE` (names, families, blessing line, date, city, message, functions, photos, music)
- **Templates:** `TEMPLATES`. To add one, copy a block and change `slug`, `name`, `style`, `region`, `blurb` and colours.
  - `ornament` picks the border style: `royal`, `floral`, `minimal`, `paithani`, `kasavu`, `deco`, `phulkari`, `alpana`
  - Text contrast is checked automatically, so any accent colour stays readable.

Other places:
- **Brand colours and fonts:** top of `css/style.css` (`:root`)
- **Header and footer links:** `js/main.js` (`renderHeader` / `renderFooter`)
- **Plan features, reviews, FAQ, refund policy:** `index.html` (search for `[Placeholder` and `[Write`)
- **Ornament artwork:** `js/ornaments.js` (SVG) and `css/ornaments.css` (sizes)

## Files
```
css/style.css       site styles
css/invite.css      the invite (demo.html)
css/ornaments.css   borders, corners and crests shared by previews and the invite
js/data.js          your content (edit this)
js/ornaments.js     ornament art + automatic readable colours
js/main.js          header, footer, home, templates and detail page
js/invite.js        renders the invite
js/create.js        the create form
assets/logo-mark-sm.png  sharp, light logo used in the header/footer
```

## Adding photos and music to the demo
Put files in `assets/` and list them in `DEMO_INVITE`:
```js
photos: ["assets/photo-1.jpg", "assets/photo-2.jpg"],   // up to 6
music: "assets/song.mp3"                                 // never autoplays
```
Keep photos around 1000px wide and under 200 KB each so the invite stays fast.

## Brand colours
Cream `#FBF6EC` · Beige `#F3E9D8` · Ivory `#FFFDF8` · Maroon `#5A1419` · Deep maroon `#3D0B10`
Gold `#D4A548` · Light gold `#F0D38A` · Deep gold (text) `#8A6420` · Muted `#6B5E54` · Borders `#E6DAC6`

## Payments with Razorpay (no GST)
One price for every design: **₹2,799** (`PRICE` in js/data.js and `PRICE_PAISE` in both functions). No GST line.

Already done:
- Database: `features-setup.sql` (views and RSVPs) and part 1 of `razorpay-setup.sql` have been run.
- Server functions `razorpay-order` and `razorpay-verify` (in `supabase/functions/`) are deployed on Supabase with "Verify JWT" off.
- The checkout code is in js/details.js and stays in demo mode until `PAYMENTS_LIVE` is turned on.

To go live:
1. Razorpay dashboard → Account & Settings → API Keys → generate **Live** keys (Test keys first, if you want to try it).
2. Supabase → Edge Functions → **Secrets** → add `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET`. Type them yourself; never put the secret in the website files.
3. Set `PAYMENTS_LIVE = true` in js/data.js and deploy.
4. Run part 2 of `razorpay-setup.sql` (the `revoke insert` line) so only a verified payment can create an invite link.
5. Make one real ₹2,799 payment, check the link works, then refund it from the Razorpay dashboard.

## Views, RSVPs and personal guest links
- Every guest who opens a paid link adds a view; every RSVP sent on WhatsApp is copied to the couple's "My invites" page.
- Personal links: `swipeinvite.in/i/<id>?guest=Sharma+Family` greets the guest by name. The couple makes these from "My invites" or from the "Your invite is live" screen.

## Contact
- Email: **hello@swipeinvite.in** (Zoho Mail free plan, mail.zoho.in). DNS (MX, SPF, DKIM, DMARC) is set in Hostinger.
- WhatsApp: put the real number in `WHATSAPP_NUMBER` in js/data.js. Until then, "Help" and "Chat with us" links go to the contact page.

## Put it online (free)
Drag the whole SWIPEINVITE folder onto https://app.netlify.com/drop. You get a live link in seconds.
