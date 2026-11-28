RAJPUTINVITE - Dipesh weds Puffu
================================

What's inside
- index.html   the whole invite (all code is in this one file)
- assets/      all images (keep this folder next to index.html)

How to put it on a website
1. Upload index.html and the assets folder together, exactly as they are,
   to any web host (Netlify, Vercel, GitHub Pages, Hostinger, cPanel...).
   Example: drag the unzipped folder onto https://app.netlify.com/drop
2. Open the site address on a phone. It is built for mobile (portrait).
3. It must be served over the web (http/https). Double-clicking index.html
   on a computer may not show everything.

Editing names, dates, venue and RSVP number
- Open index.html in any text editor and search for "const CONFIG".
- Change the names, family names, event dates/times, venue, mapUrl and
  rsvpPhone (WhatsApp number with country code, no + or spaces, e.g. 919876543210).
- Set sample:false to hide the "Sample ..." line in the footer.
- Save and upload index.html again.

Personal guest links
- Add ?guest=NAME to the address, e.g.  https://your-site.com/?guest=Sharma%20ji
  The envelope will then say "Padharo Sharma ji sa".

WhatsApp link preview
- To show the preview image when the link is shared on WhatsApp, open
  index.html, find  <meta property="og:image" content="assets/og.jpg">
  and change it to the full address, e.g.
  https://your-site.com/assets/og.jpg

Needs internet for: Google Fonts and the QR code library (loaded from
fonts.googleapis.com and cdnjs.cloudflare.com).
