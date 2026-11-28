/* =========================================================
   SwipeInvite: one "Add your details" form per template.
   Every page ("layer") of each invite is listed in the order guests
   see it, with:
     fields   the details on that page (names, dates, venues…). Keys match
              the CONFIG block in invites/<slug>/index.html.
     wording  every fixed line of text on that page, filled with the
              current words so the couple can change any of them.
     art      (some pages) keep the painted couple or paint them from photos.

   Field types: text, textarea, date, time, tel, url, number, select, choice, list, song
   Options: req, ph (placeholder), hint, def (starting value), half, when {k, eq}
   list: item (fields), fixed, toggle, toggleOnly [indexes], max, add, title, itemName.
         An item may carry "_ph_<key>" to give that item its own example text.
   ========================================================= */
(function () {
  const F = (k, label, type = "text", o = {}) => ({ k, label, type, ...o });
  const H = o => ({ half: true, ...o });
  const W = (...lines) => lines;                    // [label, current text]
  const art = (k, who = "the couple") => F(k, "Painting of " + who, "choice", {
    def: "keep", options: [["keep", "Keep the painted couple"], ["custom", "Paint us from our photos"]],
    hint: "For a custom painting, send 2–3 clear photos on WhatsApp after you submit. Our team will confirm the timing and cost."
  });
  const ceremony = (label, k = "ceremony") => [
    F(k + "Date", `${label} date`, "date", H({ req: true, hint: "Used for the countdown and calendar" })),
    F(k + "Time", `${label} time`, "time", H({}))
  ];
  const rsvpFields = (by, phone) => [
    F("rsvpBy", "Reply by date", "date", H({ hint: `e.g. ${by}` })),
    F("rsvpPhone", "WhatsApp number for RSVPs", "tel", H({ req: true, ph: phone, hint: "Guests' replies come to this number" }))
  ];
  const venueFields = (k, s) => [
    F(k[0], "Venue name", "text", { req: true, ph: s[0] }),
    F(k[1], "Venue address", "textarea", { rows: 2, ph: s[1] }),
    F(k[2], "Google Maps link", "url", { ph: "https://maps.app.goo.gl/…", hint: "Open the venue in Google Maps, tap Share and paste the link here. We make the QR code from it." })
  ];
  // One function on its own page (Udaipur, Vrindavan): keys like "events.2.where"
  const evPage = (i, s, extra = []) => [
    F(`events.${i}.name`, "Function name", "text", H({ def: s.name })),
    ...extra,
    F(`events.${i}.date`, "Date", "date", H({})),
    F(`events.${i}.time`, "Time", "time", H({})),
    F(`events.${i}.where`, "Venue", "text", H({ ph: s.where })),
    F(`events.${i}.dress`, "Dress code", "text", H({ ph: s.dress }))
  ];
  const mapF = i => F(`events.${i}.map`, "Google Maps link", "url", { ph: "https://maps.app.goo.gl/…" });

  window.TEMPLATE_FORMS = {

    /* ================= UDAIPUR: 10 pages ================= */
    udaipur: {
      intro: "Udaipur opens with a sunrise over Lake Pichola, then one painted page for every function.",
      layers: [
        { id: "opening", title: "Opening: sunrise", sub: "A sketch of the lake. Guests touch the sun and it paints itself in colour, then your names appear over the royal boat.",
          fields: [
            F("bride", "Bride's name", "text", H({ req: true, ph: "Riddhi" })),
            F("groom", "Groom's name", "text", H({ req: true, ph: "Arjun" })),
            F("dateLine", "Dates line", "text", H({ ph: "12 – 14 February 2027" })),
            F("city", "Place line", "text", H({ ph: "Lake Pichola · Udaipur" })),
            ...ceremony("Pheras"),
            art("art.opening", "the couple in the boat")
          ],
          wording: W(["Invocation", "॥ श्री गणेशाय नमः ॥"], ["Title over the lake", "A morning in Udaipur"], ["Greeting", "An invitation awaits you"],
                     ["Tap hint", "Touch the sun"], ["Line above names", "Together with their families"], ["Scroll hint", "Swipe up"]) },
        { id: "families", title: "Families", sub: "A marble balcony over the lake, with the blessings of both families.",
          fields: [
            F("elders", "With the blessings of (elders)", "text", { ph: "Smt. Kamla Devi & Late Shri Ramniwas Goenka" }),
            F("brideParents", "Bride's parents", "text", H({ ph: "Shri Sunil & Smt. Kavita Goenka" })),
            F("groomParents", "Groom's parents", "text", H({ ph: "son of Shri Rajesh & Smt. Meena Khandelwal" })),
            F("darshan", "Darshanabhilashi line", "text", { ph: "Darshanabhilashi · Goenka & Khandelwal Parivar" })
          ],
          wording: W(["Above elders", "With the blessings of"], ["After parents", "request the honour of your presence"],
                     ["Before bride", "at the wedding of their daughter"], ["Between names", "with"]) },
        { id: "haldi", title: "Haldi", sub: "Saheliyon ki Bari with running fountains. Guests tap the arch to flip it for venue, dress code, calendar and directions.",
          fields: [...evPage(0, { name: "Haldi & Ban", where: "Saheliyon ki Bari Lawns, Udaipur", dress: "Shades of haldi yellow" },
                     [F("events.0.short", "Short name for RSVP", "text", H({ def: "Haldi" }))]), mapF(0)],
          wording: W(["Tap hint", "Tap the arch for details"], ["Card buttons", "Calendar · Directions"]) },
        { id: "mehendi", title: "Mehendi & Sangeet", sub: "Bagore ki Haveli at golden hour, with falling petals.",
          fields: [...evPage(1, { name: "Mehendi & Sangeet", where: "Bagore ki Haveli Courtyard, Gangaur Ghat", dress: "Leheriya and bandhej in bright colours" },
                     [F("events.1.short", "Short name for RSVP", "text", H({ def: "Mehendi & Sangeet" }))]), mapF(1)] },
        { id: "baraat", title: "Baraat", sub: "Gangaur Ghat at dusk, with the groom on a white horse.",
          fields: [...evPage(2, { name: "Baraat", where: "Gangaur Ghat, Udaipur", dress: "Safas for gentlemen, festive poshak" },
                     [F("events.2.short", "Short name for RSVP", "text", H({ def: "Baraat" }))]), mapF(2)] },
        { id: "pheras", title: "Pheras", sub: "Jag Mandir at night, with the sacred fire and lanterns that light one by one.",
          fields: [...evPage(3, { name: "Pheras", where: "Jag Mandir Island Palace", dress: "Royal Indian formal" },
                     [F("events.3.short", "Short name for RSVP", "text", H({ def: "Pheras" }))]), mapF(3)] },
        { id: "reception", title: "Reception", sub: "A durbar hall with chandeliers opening onto the moonlit lake.",
          fields: [
            F("events.4.show", "Reception page", "choice", { def: "yes", options: [["yes", "Include the Reception"], ["no", "No reception, remove this page"]] }),
            ...[...evPage(4, { name: "Reception", where: "Durbar Hall, The Pichola Palace", dress: "Black tie or Indo-western" },
              [F("events.4.short", "Short name for RSVP", "text", H({ def: "Reception" }))]), mapF(4)].map(f => ({ ...f, when: { k: "events.4.show", eq: "yes" } }))
          ] },
        { id: "venue", title: "Venue", sub: "The City Palace lit at night, with a QR code and a map button.",
          fields: venueFields(["venueName", "venueAddr", "mapUrl"], ["The Pichola Palace", "Lake Pichola, Udaipur, Rajasthan 313001"]),
          wording: W(["Heading", "The venue"], ["Under the QR code", "Scan for directions"], ["Map button", "Open in Maps"]) },
        { id: "rsvp", title: "RSVP", sub: "Ghat steps lit by diyas. Guests pick the functions, touch the thali to leave a kumkum print, and reply on WhatsApp.",
          fields: rsvpFields("15 January 2027", "+91 98290 00000"),
          wording: W(["Above date", "Kindly respond by"], ["Question", "Will you join us?"],
                     ["Thali line", "Touch the thali to seal your reply with a kumkum thumb-print."], ["Send button", "Send reply on WhatsApp"]) },
        { id: "closing", title: "Closing", sub: "The lake at night with a lantern boat and fireworks.",
          fields: [F("families", "Signed by (families)", "text", { ph: "Goenka & Khandelwal Families" })],
          wording: W(["Big greeting", "Padharo Sa"], ["Line", "Your presence will complete our celebration"], ["Above families", "With love"]) }
      ]
    },

    /* ================= RAJPUT: 8 pages ================= */
    rajput: {
      intro: "Rajput opens with a wax-sealed envelope, then the couple, families, festivities, the ceremony, venue, RSVP and a thank-you.",
      layers: [
        { id: "envelope", title: "Opening: the envelope", sub: "A royal envelope with a wax seal. Guests tap the seal to open it.",
          fields: [
            F("groom", "Groom's first name", "text", H({ req: true, ph: "Dipesh" })),
            F("bride", "Bride's first name", "text", H({ req: true, ph: "Puffu" }))
          ],
          wording: W(["Above names", "The wedding of"], ["Greeting", "Padharo sa"], ["Tap hint", "Tap the seal to open"]) },
        { id: "hero", title: "The couple", sub: "The painted couple in Rajput wedding attire, with your names and date.",
          fields: [
            F("dateLine", "Date line", "text", H({ ph: "12 · February · 2027" })),
            art("art.hero")
          ],
          wording: W(["Invocation", "॥ श्री गणेशाय नमः ॥"], ["Above names", "Together with their families"], ["Between names", "weds"], ["Scroll hint", "Scroll"]) },
        { id: "families", title: "Our families", sub: "Full names with Kunwar and Baisa, parents and elders.",
          fields: [
            F("groomFull", "Groom's full name", "text", H({ ph: "Dipesh Singh Rathore" })),
            F("brideFull", "Bride's full name", "text", H({ ph: "Puffu Kanwar Bhati" })),
            F("groomParents", "Groom's parents", "text", { ph: "Son of Thakur Mahendra Singh Ji & Thakurani Sunita Kanwar Ji" }),
            F("brideParents", "Bride's parents", "text", { ph: "Daughter of Thakur Vikram Singh Ji & Thakurani Rekha Kanwar Ji" }),
            F("elders", "Seeking blessings of", "text", { ph: "Thakur Bhawani Singh Ji Rathore & Thakurani Gulab Kanwar Ji" })
          ],
          wording: W(["Heading", "Our Families"], ["Line", "With the blessings of our elders and the love of our families"],
                     ["Title before groom", "Kunwar"], ["Title before bride", "Baisa"]) },
        { id: "fest", title: "Wedding festivities", sub: "Every rasam has its own gold icon. Guests tap one for time, venue and dress code.",
          fields: [
            F("events", "Festivities", "list", { title: "n", itemName: "Rasam", max: 8, add: "+ Add a rasam",
              def: [["Tilak", "तिलक", "Rathore Haveli, Jaisalmer", "Pastels and safas"], ["Mayra", "मायरा", "Bhati Haveli, Jaisalmer", "Bandhej and bright safas"],
                    ["Pithi", "पीठी", "Courtyard, Suryagarh", "Shades of yellow"], ["Mehendi", "मेहंदी", "Lake Terrace, Suryagarh", "Lavender and rose"],
                    ["Baraat", "बारात", "Palace Gate, Suryagarh", "Pink safa, achkan, poshak"], ["Phere", "फेरे", "Lakeside Mandap, Suryagarh", "Traditional royal attire"]]
                .map(([n, hi, w, d]) => ({ n, hi, date: "", time: "", end: "", where: "", dress: "", on: true, _ph_where: w, _ph_dress: d })),
              item: [
                F("n", "Rasam", "text", H({})),
                F("hi", "Name in Hindi", "text", H({ hint: "Leave blank and we'll write it" })),
                F("date", "Date", "date", H({})),
                F("time", "Starts", "time", H({})),
                F("end", "Ends", "time", H({ hint: "For Add to Calendar" })),
                F("dress", "Dress code", "text", H({})),
                F("where", "Venue", "text", {})
              ] })
          ],
          wording: W(["Heading", "Wedding Festivities"], ["Tap hint", "Tap a ceremony for details"]) },
        { id: "ceremony", title: "The wedding ceremony", sub: "The big day as a calendar card, with a live countdown.",
          fields: ceremony("Phere"),
          wording: W(["Heading", "The Wedding Ceremony"], ["Line", "We request the honour of your gracious presence as we tie the sacred knot"],
                     ["Countdown labels", "Days · Hours · Mins"], ["Button", "Add to calendar"]) },
        { id: "venue", title: "Venue & location", sub: "A gold line drawing of the palace, with a QR code and directions.",
          fields: venueFields(["venue", "venueAddr", "mapUrl"], ["Suryagarh Palace", "Kahala Phata, Sam Road, Jaisalmer, Rajasthan 345001"]),
          wording: W(["Heading", "Venue & Location"], ["Under the QR code", "Scan for location"], ["Button", "Get directions"]) },
        { id: "rsvp", title: "RSVP", sub: "Guests answer, add a blessing and press the royal seal to send it on WhatsApp.",
          fields: rsvpFields("10 January 2027", "+91 99999 99999"),
          wording: W(["Heading", "Kindly Respond"], ["Answer 1", "Joyfully attending"], ["Answer 2", "Attending some ceremonies"],
                     ["Answer 3", "Regretfully unable to attend"], ["Message box", "Blessings for the couple"], ["Seal hint", "Press the royal seal"], ["After sending", "Hukum, we await you"]) },
        { id: "thanks", title: "Thank you", sub: "The closing page with your names and families.",
          fields: [F("families", "Family names", "text", { ph: "The Rathore & Bhati families" })],
          wording: W(["Hindi line 1", "आपकी उपस्थिति ही"], ["Hindi line 2", "हमारा सौभाग्य है"], ["English line", "Your presence is our greatest blessing"]) }
      ]
    },

    /* ================= VRINDAVAN: darshan + 9 scenes ================= */
    vrindavan: {
      intro: "Vrindavan opens with a temple bell and darshan, then guests swipe along the Yamuna through painted scenes, with flute music.",
      layers: [
        { id: "darshan", title: "Darshan (opening)", sub: "Shri Radha Krishna in a house of jasmine. Guests ring the bell to begin, and the music starts.",
          fields: [],
          wording: W(["Invocation", "॥ श्री राधे ॥"], ["Blessing line", "With the blessings of Shri Radha Krishna"], ["Button", "Ring the bell"], ["Top greeting", "राधे राधे"], ["Swipe hint", "Swipe along the Yamuna"]) },
        { id: "hero", title: "The couple", sub: "The first scene, with your names, dates and a days-to-go counter.",
          fields: [
            F("bride.name", "Bride's name", "text", H({ req: true, ph: "Ananya" })),
            F("groom.name", "Groom's name", "text", H({ req: true, ph: "Keshav" })),
            F("dates", "Dates line", "text", H({ ph: "18 – 20 February 2027" })),
            F("place", "Place", "text", H({ ph: "Vrindavan" })),
            ...ceremony("Shaadi"),
            art("art.hero")
          ],
          wording: W(["Invocation", "॥ श्री राधे ॥"], ["Blessing line", "With the blessings of Shri Radha Krishna"], ["Counter", "days to go"]) },
        { id: "families", title: "Families", sub: "Both families, from Barsana's side and Nandgaon's side.",
          fields: [
            F("bride.full", "Bride's full name", "text", H({ ph: "Ananya Bansal" })),
            F("groom.full", "Groom's full name", "text", H({ ph: "Keshav Mittal" })),
            F("bride.parents", "Bride's parents", "text", H({ ph: "Daughter of Shri Pankaj & Smt. Ritu Bansal" })),
            F("groom.parents", "Groom's parents", "text", H({ ph: "Son of Shri Alok & Smt. Nidhi Mittal" }))
          ],
          wording: W(["Heading", "Together with their families, with joy we invite you"], ["Under bride's family", "of Barsana's side"], ["Under groom's family", "of Nandgaon's side"]) },
        { id: "mehendi", title: "Mehendi", sub: "Under the kadamba tree, by the jhoola.",
          fields: evPage(0, { name: "Mehendi", where: "Kadamba Grove Lawn", dress: "Fresh greens and soft pinks" },
            [F("events.0.line", "Scene line", "text", H({ def: "Under the kadamba, by the jhoola" }))]),
          wording: W(["Details button", "Details"]) },
        { id: "haldi", title: "Haldi", sub: "The colours of Barsana at the kund.",
          fields: evPage(1, { name: "Haldi", where: "Kund Courtyard", dress: "Yellow and white, ready for colour" },
            [F("events.1.line", "Scene line", "text", H({ def: "Colours of Barsana at the kund" }))]) },
        { id: "sangeet", title: "Sangeet", sub: "A raas under the first moon.",
          fields: evPage(2, { name: "Sangeet", where: "Nidhi Lawn", dress: "Fuchsia, turquoise and sparkle" },
            [F("events.2.line", "Scene line", "text", H({ def: "A raas under the first moon" }))]) },
        { id: "shaadi", title: "Shaadi (pheras)", sub: "The pheras, blessed by Shri Radha Krishna.",
          fields: evPage(3, { name: "Shaadi", where: "Temple Ghat Mandap", dress: "Traditional: royal blue, ivory or gold" },
            [F("events.3.line", "Scene line", "text", H({ def: "Pheras at 10:15 PM, blessed by Shri Radha Krishna" }))]) },
        { id: "venue", title: "Venue", sub: "The venue scene with a map button.",
          fields: venueFields(["venue.name", "venue.addr", "venue.map"], ["Kadamba Kunj", "Chhatikara Road, Vrindavan, Uttar Pradesh 281121"]),
          wording: W(["Heading", "The venue"], ["Button", "Open in Maps"]) },
        { id: "rsvp", title: "RSVP", sub: "Guests choose the functions they'll join and reply on WhatsApp.",
          fields: rsvpFields("25 January 2027", "+91 98765 43210"),
          wording: W(["Above date", "Kindly reply by"], ["Question", "Will you join us?"], ["Guests label", "Guests including you"], ["Functions label", "Joining for"]) },
        { id: "closing", title: "Closing", sub: "A last blessing with your family names.",
          fields: [F("families", "Signed by (families)", "text", { ph: "The Bansal & Mittal families" })],
          wording: W(["Greeting", "राधे राधे"], ["Line", "With love and blessings,"], ["Button", "Back to the darshan"]) }
      ]
    },

    /* ================= KEDARNATH: 12 pages, English + Hindi ================= */
    kedarnath: {
      intro: "Kedarnath opens with temple doors, then a diya, the gathbandhan, events, seven pheras, the yatra route, your story and a countdown. Guests can switch between English and Hindi.",
      layers: [
        { id: "doors", title: "Opening: temple doors", sub: "Guests tap the temple doors to open them. A personal link can greet each family by name.",
          fields: [
            F("family", "Family surname", "text", H({ ph: "Chaudhary", hint: "For “Dear … Family” guest links" })),
            F("hindi", "Hindi version", "select", H({ def: "We'll translate it", options: ["We'll translate it", "I'll send the Hindi text", "English only"] }))
          ],
          wording: W(["Invocation", "॥ ॐ नमः शिवाय ॥"], ["Line", "You are invited"], ["Tap hint", "Tap the doors to open"]) },
        { id: "hero", title: "Shiv–Parvati blessing", sub: "Lord Shiva and Maa Parvati bless you from the clouds, above your names.",
          fields: [
            F("groom", "Groom's first name", "text", H({ req: true, ph: "Dipesh" })),
            F("bride", "Bride's first name", "text", H({ req: true, ph: "Puffu" })),
            F("dateLong", "Date line", "text", H({ ph: "20 · 02 · 2027" })),
            F("place", "Place line", "text", H({ ph: "Triyuginarayan, Uttarakhand" }))
          ],
          wording: W(["Hindi title", "शुभ विवाह"], ["Between names", "weds"], ["Hindi blessing", "शिव–पार्वती के आशीर्वाद से"],
                     ["Blessing line", "With the blessings of Mahadev and Maa Parvati, we begin a new journey together"], ["Scroll hint", "Scroll to begin the yatra"]) },
        { id: "bless", title: "The invitation (diya)", sub: "Guests light the diya by Shri Ganesh. The elders and parents invite everyone.",
          fields: [
            F("elders", "With the blessings of", "text", { ph: "Our elders and Kul Devta" }),
            F("groomParents", "Groom's parents", "text", H({ ph: "The Chaudhary Family" })),
            F("groomFull", "Groom's full name", "text", H({ ph: "Dipesh Chaudhary" })),
            F("brideParents", "Bride's parents", "text", H({ ph: "Shri … & Smt. …" })),
            F("brideFull", "Bride's full name", "text", H({ ph: "Puffu …" }))
          ],
          wording: W(["Tap hint", "Tap to light the diya"], ["Invocation", "॥ श्री गणेशाय नमः ॥"], ["Above elders", "With the blessings of"],
                     ["After parents", "request the pleasure of your presence at the wedding of their son"], ["Between names", "with"], ["Before bride's parents", "daughter of"]) },
        { id: "knot", title: "Gathbandhan", sub: "Guests drag the red thread from her dupatta to his patka to tie the knot.",
          fields: [art("art.knot")],
          wording: W(["Invocation", "॥ शिव–शक्ति ॥"], ["Line under names", "Bound by one sacred thread, for seven lifetimes"], ["Small heading", "Gathbandhan"],
                     ["Heading", "Two Souls, One Thread"], ["Line", "Draw her dupatta to his patka and tie the sacred knot"], ["Drag hint", "Drag the red thread to the groom"]) },
        { id: "events", title: "Wedding events", sub: "Five painted cards guests swipe through and tap for details.",
          fields: [
            F("events", "Events", "list", { fixed: true, toggle: true, title: "name",
              def: [["Haldi", 3, "Chaudhary family camp, Guptkashi", "Shades of yellow"], ["Mehendi", 4, "Himalayan Retreat lawns, Sonprayag", "Greens & pinks"],
                    ["Sangeet", 4, "Himalayan Retreat courtyard", "Festive & sparkly"], ["Vivah", 4, "Triyuginarayan Temple", "Traditional, warm layers"],
                    ["Reception", 4, "Himalayan Retreat, Sonprayag", "Evening formal"]]
                .map(([name, hours, w, d]) => ({ name, date: "", time: "", hours, where: "", dress: "", on: true, _ph_where: w, _ph_dress: d })),
              item: [
                F("name", "Event name", "text", H({})),
                F("dress", "Dress code", "text", H({})),
                F("date", "Date", "date", H({})),
                F("time", "Time", "time", H({})),
                F("where", "Venue", "text", H({})),
                F("hours", "Hours", "number", H({ hint: "Length, for Add to Calendar" }))
              ] })
          ],
          wording: W(["Small heading", "The celebrations"], ["Heading", "Shubh Muhurat"], ["Hint", "Swipe, then tap a card for details"]) },
        { id: "vows", title: "Saat phere", sub: "Guests tap the sacred fire seven times. Each round reveals one promise.",
          fields: [
            F("vowsMode", "The seven vows", "choice", { def: "classic", options: [["classic", "Keep the traditional seven"], ["custom", "Write our own"]] }),
            F("vows", "Your seven vows", "textarea", { rows: 7, when: { k: "vowsMode", eq: "custom" }, ph: "One vow per line\nWe will nourish each other, in body and in spirit.\nWe will grow strong together, in mind and in heart.\n…" })
          ],
          wording: W(["Small heading", "Saat Phere"], ["Heading", "Around the Eternal Flame"],
                     ["Line", "At Triyuginarayan, the fire that witnessed Shiv and Parvati's wedding still burns. Walk the seven rounds with us."],
                     ["Tap hint", "Tap the agni for each phera"], ["Under the vows", "Each round is one sacred promise."]) },
        { id: "yatra", title: "The yatra (route)", sub: "An illustrated mountain road. Guests scroll to travel it, with a tip at every stop.",
          fields: [
            ...venueFields(["venue", "venueAddr", "mapUrl"], ["Triyuginarayan Temple", "Triyuginarayan, Rudraprayag district, Uttarakhand"]),
            F("route", "Stops on the map", "list", { fixed: true, title: "name",
              def: [["Rishikesh", "Start", "Your yatra begins here. Our cabs leave on 17 Feb at 6 AM."], ["Devprayag", "~70 km", "Where the Bhagirathi and Alaknanda meet. A perfect chai stop."],
                    ["Rudraprayag", "~140 km", "The Alaknanda meets the Mandakini."], ["Guptkashi", "~185 km", "Haldi with the family."],
                    ["Sonprayag", "~215 km", "Your stay, and the Mehendi, Sangeet and Reception."], ["Triyuginarayan", "~227 km", "The eternal flame. Our Vivah."]]
                .map(([name, km, tip], i) => ({ page: "Stop " + (i + 1), name, km, tip: "", on: true, _ph_tip: tip })),
              item: [F("name", "Stop", "text", H({})), F("km", "Distance", "text", H({})), F("tip", "Tip for guests", "textarea", { rows: 2 })] })
          ],
          wording: W(["Small heading", "The Yatra"], ["Heading", "Journey to the Eternal Flame"], ["Buttons", "Open in Maps · Add to Calendar"], ["Scroll hint", "Scroll to travel the route"]) },
        { id: "note", title: "A note from the families", sub: "A short letter, written in by hand.",
          fields: [
            F("note", "Your note", "textarea", { rows: 5, def: "Just as Parvati's devotion found its way to Shiva across the high Himalayas, two families have found each other. Your presence will be our greatest blessing as our children begin this new chapter of life. Come, be part of our yatra." }),
            F("noteSign", "Signed by", "text", { ph: "The Chaudhary Family" })
          ],
          wording: W(["Heading", "A note from our families"]) },
        { id: "know", title: "Things to know", sub: "Travel tips for a mountain wedding.",
          fields: [
            F("know", "Tips", "list", { title: "0", itemName: "Tip", max: 8, add: "+ Add a tip",
              def: [["Weather", "February nights drop below freezing. Bring thermals, a warm shawl and comfortable shoes."], ["Getting there", "Nearest airport: Jolly Grant, Dehradun. Cabs from Rishikesh on 17 Feb."],
                    ["Stay", "Rooms are reserved for all guests at the Himalayan Retreat, Sonprayag."], ["Altitude", "The venue is at about 2,000 m. Take it easy and drink plenty of water."],
                    ["Temple etiquette", "Dress modestly, remove footwear at the temple and follow the priests' guidance."]]
                .map(([h, t]) => ({ 0: h, 1: "", on: true, _ph_1: t })),
              item: [F("0", "Heading", "text", {}), F("1", "Tip", "textarea", { rows: 2 })] })
          ],
          wording: W(["Small heading", "For your journey"], ["Heading", "Things to Know"]) },
        { id: "rsvp", title: "RSVP", sub: "Guests reply on WhatsApp.",
          fields: rsvpFields("31 January 2027", "+91 99999 99999"),
          wording: W(["Above date", "Kindly reply by"], ["Question", "Will you join us?"], ["Answer: yes", "Joyfully accept"], ["Answer: no", "Regretfully decline"],
                     ["Message box", "Blessings for the couple"], ["Button", "Send on WhatsApp"]) },
        { id: "stars", title: "Our story in the stars", sub: "A night sky where each star holds one moment of your story.",
          fields: [
            F("story", "Moments", "list", { title: "0", itemName: "Moment", max: 8, add: "+ Add a moment",
              def: Array.from({ length: 6 }, () => ({ 0: "", 1: "", on: true })),
              item: [F("0", "Year · place", "text", { ph: "2019 · Dehradun" }), F("1", "What happened", "textarea", { rows: 2, ph: "Two strangers at a friend's wedding, arguing over the last plate of jalebi." })] })
          ],
          wording: W(["Small heading", "Written in the stars"], ["Heading", "Our Story"],
                     ["Line", "Each star holds a moment of our journey. Follow them, and see what Mahadev drew for us."], ["Tap hint", "Tap the glowing star"]) },
        { id: "night", title: "Countdown", sub: "A night sky counting down to the Vivah, where guests light five diyas.",
          fields: ceremony("Vivah"),
          wording: W(["Small heading", "The countdown begins"], ["Heading", "Until We Say “Tathastu”"], ["Diya line", "Light five diyas for the couple"],
                     ["Footer invocation", "॥ हर हर महादेव ॥"], ["Footer", "With love,"]) }
      ]
    },

    /* ================= KERALA: 10 pages ================= */
    kerala: {
      intro: "Kerala opens with carved temple doors, then the couple on a houseboat, a nilavilakku, events, the route, your note, tips, RSVP and a countdown.",
      layers: [
        { id: "doors", title: "Opening: temple doors", sub: "Carved wooden doors that guests tap to open.",
          fields: [],
          wording: W(["Tap hint", "Tap the doors to open"]) },
        { id: "hero", title: "The couple on the houseboat", sub: "The backwaters at golden hour, with your names and date.",
          fields: [
            F("groom", "Groom's name", "text", H({ req: true, ph: "Arjun" })),
            F("bride", "Bride's name", "text", H({ req: true, ph: "Lakshmi" })),
            F("dateLong", "Date line", "text", H({ ph: "Sunday, 14 February 2027" })),
            F("place", "Place", "text", H({ ph: "Kumarakom, Kerala" })),
            art("art.hero", "the couple on the houseboat")
          ],
          wording: W(["Above names", "Together with their families"], ["Below names", "invite you to their wedding"], ["Scroll hint", "Swipe up"]) },
        { id: "bless", title: "Blessing (nilavilakku)", sub: "Guests tap the brass lamp to light it, and the parents' invitation appears.",
          fields: [
            F("brideParents", "Bride's parents", "text", H({ ph: "Mr. Raghavan Nair & Mrs. Sreedevi Nair" })),
            F("groomParents", "Groom's parents", "text", H({ ph: "Mr. Vijay Menon & Mrs. Anjali Menon" }))
          ],
          wording: W(["Tap hint", "Tap the lamp to light it"], ["Malayalam word", "ശുഭം"], ["Opening line", "With joy in our hearts and the blessings of our elders,"],
                     ["After bride's parents", "request the pleasure of your company at the wedding of their daughter"], ["Between names", "with"], ["Before groom's parents", "son of"]) },
        { id: "couple", title: "Two hearts, one shore", sub: "Guests tap to unveil you both in kasavu and jasmine.",
          fields: [art("art.couple")],
          wording: W(["Heading", "Two hearts, one shore"], ["Line", "On a quiet morning by the backwaters, in kasavu and jasmine, we begin forever."], ["Tap hint", "Tap to unveil the couple"]) },
        { id: "events", title: "The celebrations", sub: "Five painted cards: guests swipe through the days and tap for time and place.",
          fields: [
            F("events", "Events", "list", { fixed: true, toggle: true, title: "name",
              def: [["Nischayam", "Nalukettu Courtyard", "Pastels & silk"], ["Mehendi", "Coconut Grove Lawn", "Greens & florals"], ["Muhurtham", "Kalyana Mandapam", "Kasavu & traditional"],
                    ["Sadya", "Heritage Dining Hall", "Come hungry"], ["Reception", "Backwater Deck", "Evening glam"]]
                .map(([name, w, d]) => ({ name, date: "", time: "", where: "", dress: "", on: true, _ph_where: w, _ph_dress: d })),
              item: [
                F("name", "Event name", "text", H({})),
                F("dress", "Dress code", "text", H({})),
                F("date", "Date", "date", H({})),
                F("time", "Time", "time", H({})),
                F("where", "Venue", "text", {})
              ] })
          ],
          wording: W(["Heading", "The celebrations"], ["Line", "Swipe through the days. Tap a card for time and place."]) },
        { id: "route", title: "See the route", sub: "A map card with the venue, and a temple elephant guests tap for blessings.",
          fields: venueFields(["venue", "venueAddr", "mapUrl"], ["Lakeside Heritage Resort", "Kumarakom, Kottayam, Kerala"]),
          wording: W(["Heading (first words)", "See the"], ["Heading (highlighted word)", "route"], ["Button", "open in Maps"], ["Tap hint", "Tap the elephant for blessings"]) },
        { id: "note", title: "A note from us", sub: "A personal letter from the two of you, signed with your names.",
          fields: [
            F("note", "Your note", "textarea", { rows: 5, def: "We grew up a few backwater bends apart and somehow found each other in a city far from home. It means the world to bring you back to where we began, to the palms, the lamps and the slow water. Come hungry for sadya, ready to dance, and stay for the stories." })
          ],
          wording: W(["Heading", "A note from us"]) },
        { id: "know", title: "Things to know", sub: "Dress code, weather, travel and stay.",
          fields: [
            F("know", "Tips", "list", { title: "0", itemName: "Tip", max: 6, add: "+ Add a tip",
              def: [["Dress code", "Cream, gold and kasavu for the Muhurtham. Comfortable footwear."], ["Weather", "February in Kumarakom is warm, around 24–33°C."],
                    ["Getting there", "Kochi airport is about 2 hours by road. Kottayam station is 30 minutes away."], ["Stay", "Rooms are held for guests at the venue."]]
                .map(([h, t]) => ({ 0: h, 1: "", on: true, _ph_1: t })),
              item: [F("0", "Heading", "text", {}), F("1", "Tip", "textarea", { rows: 2 })] })
          ],
          wording: W(["Heading", "Things to know"]) },
        { id: "rsvp", title: "RSVP & boat race", sub: "Guests reply on WhatsApp, then tap the water to start a snake-boat race.",
          fields: rsvpFields("20 January 2027", "+91 98xxxxxxxx"),
          wording: W(["Question", "Will you join us?"], ["Above date", "Kindly reply by"], ["Answer: yes", "Joyfully yes"], ["Answer: no", "Sadly no"],
                     ["Message box", "A wish for the couple"], ["Button", "Send RSVP on WhatsApp"], ["Boat race hint", "Tap the water for a boat race"]) },
        { id: "count", title: "Countdown", sub: "The backwaters at night with floating lamps guests can light.",
          fields: ceremony("Muhurtham"),
          wording: W(["Heading", "The countdown begins"], ["Labels", "days · hours · mins · secs"], ["Tap hint", "Tap the floating lamps to light them"]) }
      ]
    }
  };

  // Starting value of every field for a template (shared by the form and the invites)
  // Every design gets a background song picker on its opening page
  // (no music, the soft flute, or the couple's own uploaded song).
  Object.keys(window.TEMPLATE_FORMS).forEach(slug => {
    const first = window.TEMPLATE_FORMS[slug].layers[0];
    if (!first.fields.some(f => f.type === "song"))
      first.fields.push(F("music", "Background song", "song", { def: slug === "vrindavan" ? "flute" : "none" }));
  });

  window.siDefaults = function (slug) {
    const form = window.TEMPLATE_FORMS[slug], d = {};
    if (!form) return d;
    form.layers.forEach(L => {
      L.fields.forEach(f => {
        d[f.k] = f.def !== undefined ? JSON.parse(JSON.stringify(f.def)) : "";
        if (f.type === "song") { d.musicUrl = ""; d.musicName = ""; d.musicStart = ""; }
      });
      (L.wording || []).forEach(([, text], n) => { d[`w.${L.id}.${n}`] = text; });
    });
    d.extraNotes = "";
    return d;
  };
})();
