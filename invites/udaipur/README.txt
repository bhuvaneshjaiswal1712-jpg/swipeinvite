UDAIPUR INVITE - animated wedding invitation (mobile first, 9:16)
==================================================================

WHAT IS INSIDE
  index.html      the whole invite (layout, animation and all the text)
  assets/         paintings (.webp), fonts, and qrcode.js

HOW TO PUT IT ON A WEBSITE
  1. Upload the whole "UDAIPUR INVITE" folder (index.html + assets) to any web host
     or static hosting (Netlify, Vercel, GitHub Pages, cPanel, any server).
     Keep the folder structure exactly as it is.
  2. Open the address of index.html, for example https://yoursite.com/udaipur-invite/
  3. It must be opened from a web address (http:// or https://).
     Double-clicking index.html on a computer may show a blank or still lake,
     because browsers block the moving-water effect for local files.
     To test locally, run:  python -m http.server  inside the folder,
     then open http://localhost:8000

  No build step, no database, no external services needed. Everything is self-hosted.

HOW TO CHANGE THE NAMES, DATES AND DETAILS
  Open index.html in any text editor and find the block that starts with:
      const CONFIG={
  Edit the text between the quotes:
    bride, groom, dateLine, city
    weddingISO       date/time used for the "days to go" counter (keep the +05:30)
    elders, brideParents, groomParents, darshan, families
    venueName, venueAddr, mapUrl   (the QR code is made from mapUrl automatically)
    rsvpBy           reply-by date shown on the RSVP page
    rsvpPhone        WhatsApp number with country code, digits only, e.g. 919812345678
    events[]         each event's name, day, time, venue (where), dress code and map link
                     start/end are for "Add to Calendar", in UTC (India time minus 5:30),
                     format YYYYMMDDTHHMMSSZ
  To remove the Reception page, change  show:true  to  show:false  on the Reception event.

  The sample-data notes at the bottom of each page are in lines with class="sample";
  delete those lines once real details are filled in.

PERSONAL LINK FOR EACH GUEST (optional)
  Add ?guest=Name to the link, e.g.
      https://yoursite.com/udaipur-invite/?guest=Mehta%20Family
  The opening greets them by name and their name is pre-filled in the RSVP.

NOTES
  - Works on modern phones and desktop browsers. Respects "reduce motion" settings.
  - The RSVP opens WhatsApp with a ready message; the guest presses Send themselves.
  - Current content is SAMPLE: names, families, dates, times, venues, dress codes,
    RSVP date and WhatsApp number (91 98290 00000) are all placeholders.
