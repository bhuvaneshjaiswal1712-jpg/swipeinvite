VRINDAVANINVITE - animated wedding invite (Ananya weds Keshav)
==============================================================

WHAT'S INSIDE
  index.html   the whole invite (one page)
  assets/      paintings, animation frames, flute music and bell sound

HOW TO PUT IT ON A WEBSITE
  1. Unzip and upload the whole VRINDAVANINVITE folder (index.html + assets/)
     to the website, keeping the folder structure exactly as it is.
  2. Open it at its web address, e.g. https://yoursite.com/VRINDAVANINVITE/
  It works on any normal web host (Netlify, Vercel, GitHub Pages, cPanel, etc.).

  Note: it must be opened from a web address (https://...), not by
  double-clicking index.html on a computer - browsers block the painted
  scenes from loading when a file is opened directly from disk.
  To preview locally, run in the folder:  python3 -m http.server
  and open http://localhost:8000

CHANGING NAMES, DATES AND DETAILS
  Open index.html in any text editor and find the block that starts with
      const CONFIG={
  Everything you'd change is there: couple names, parents, dates, events
  (day, time, place, dress code), venue name/address, Google Maps link,
  RSVP-by date, WhatsApp number (country code + number, no + or spaces),
  family names, music file and volume.
  All current names, dates, venue and phone number are SAMPLE data.

PERSONAL GUEST LINKS
  Add ?guest=Name to the address to greet a guest by name and pre-fill
  their RSVP, e.g.  https://yoursite.com/VRINDAVANINVITE/?guest=Meera

NEEDS INTERNET FOR
  Google Fonts (the lettering) and the QR-code library (cdnjs). Both load
  automatically when the page is online.

MUSIC
  assets/flute.mp3 is "Krishna Flute Theme" (Iftekharul x Stereo India),
  supplied by the client. Make sure you have the rights to use it publicly.
  To change it, replace the file or set music:'' in CONFIG to turn it off.
  The bell sound (assets/bell.mp3) is synthesised.
