KEDARNATH INVITE
================

A static website: one index.html plus an assets/ folder. There is no server code,
database or build step.

HOW TO PUT IT ONLINE
- Upload the whole folder (index.html + assets/) to any static host:
  Netlify (drag and drop the folder at app.netlify.com/drop), Vercel, GitHub Pages,
  Cloudflare Pages, or any normal web hosting via cPanel/FTP into public_html.
- Keep index.html and the assets/ folder side by side. The page loads images
  from "assets/...".
- To test locally, run a tiny server in this folder (for example: python3 -m http.server)
  and open http://localhost:8000. Opening index.html directly by double-click
  mostly works, but some browsers block the map image that way.
- Use HTTPS (all the hosts above do this automatically).

HOW TO EDIT THE TEXT
Open index.html and search for "CONFIG". Everything is in that one block:
- names, family, elders
- weddingISO (drives the countdown, format 2027-02-20T19:30:00+05:30)
- events (date, time, venue, dress code, start time for calendar links)
- venue, mapUrl, rsvpBy, rsvpPhone (WhatsApp number with country code, no +)
- story (love-story moments), vows, know (travel tips), route stops
- the "hi" fields and the "...Hi" fields hold the Hindi versions
Set  sample:false  once the real details are in, to hide the "sample" note.
NOTE: the dates, venue, WhatsApp number and story are still SAMPLE text.

PERSONAL LINKS FOR EACH FAMILY
Add #family-name to the end of the website link, e.g.
  https://your-site.com/#sharma-family   -> doors say "Dear Sharma Family"

EXTERNAL THINGS IT USES
- Google Fonts (loaded from fonts.googleapis.com)
- Google Maps / Google Calendar / WhatsApp links (open in new tabs)
Nothing else is loaded from outside.
