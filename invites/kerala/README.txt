KERALA BACKWATERS WEDDING INVITE
================================

What's inside
- index.html  : the whole invite (code + styles + animations)
- assets/     : all 24 images (WebP)

How to put it on a website
1. Upload the whole folder (index.html + assets folder) to any web host,
   keeping the same structure. Works on Netlify, Vercel, GitHub Pages,
   Hostinger, cPanel, etc. No server code or database needed.
   Quickest: drag the unzipped folder onto https://app.netlify.com/drop
2. Open the site link on a phone - it is designed for mobile (9:16).
   Note: double-clicking index.html from your computer may not show the
   images in some browsers; it needs to be served from a web host
   (or a local server like "npx serve" / VS Code Live Server).

How to change names, dates, venue, RSVP number
- Open index.html in any text editor and find the block that starts with:
      /* ============ EDIT THIS ============ */
      const CONFIG={
- Edit the text inside the quotes (groom, bride, parents, dates,
  weddingISO for the countdown, venue, mapUrl, rsvpPhone, events, know).
- rsvpPhone: WhatsApp number with country code, digits only,
  e.g. 919812345678
- Also update the footer line ("Sample names, dates and venue...") at the
  bottom of the HTML, or delete it.

Fonts load from Google Fonts, so the site needs internet (normal for any website).
