/* =========================================================
   SwipeInvite: one "Add your details" form per template.
   Every page ("layer") of each invite is listed in the order guests
   see it, with:
     fields   the details on that page (names, dates, venues…). Keys match
              the CONFIG block in invites/<slug>/index.html.
     wording  every fixed line of text on that page, filled with the
              current words so the couple can change any of them.
     art      (some pages) keep the painted couple or paint them from photos.

   Field types: text, textarea, date, time, tel, url, number, select, choice, list, song, photo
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


  /* ================= New designs (December 2026) ================= */
  // Event list helper: one row per function, sample text shown as examples
  const evList = (samples, o = {}) => F("events", o.label || "Functions", "list", {
    title: "name", itemName: "Function", fixed: !!o.fixed, toggle: !!o.toggle, max: o.max, add: o.add,
    def: samples.map(s => {
      const it = { name: s.name, on: true };
      (o.item || []).forEach(f => { if (f.k !== "name") { it[f.k] = ""; if (s[f.k]) it["_ph_" + f.k] = s[f.k]; } });
      return it;
    }),
    item: o.item
  });
  const EV_BASIC = (more = []) => [
    F("name", "Function", "text", H({})),
    ...more,
    F("date", "Date", "date", H({})),
    F("time", "Starts", "time", H({})),
    F("end", "Ends", "time", H({ hint: "For Add to Calendar" })),
    F("dress", "Dress code", "text", H({})),
    F("where", "Venue", "text", {}),
    F("note", "Note for guests", "text", {})
  ];
  const photo = (k, label, hint) => F(k, label, "photo", { hint: hint || "A clear portrait photo works best. You can change it any time before you pay." });

  // ---- Cathedral (Classic and Premium share the same details) ----
  const CATH_EV = [
    { name: "Engagement", where: "St. Gabriel's Parish Hall, Cubbon Road, Bengaluru", dress: "Semi-formal in shades of blue", note: "Ring ceremony followed by dinner.",
      order: "6:00 PM Welcome and prayer\n6:30 PM Ring ceremony\n7:00 PM Toasts from the families\n7:30 PM Dinner" },
    { name: "Holy Matrimony", where: "St. Gabriel's Cathedral, Cubbon Road, Bengaluru", dress: "Formal: ivory, pastels or dark suits", note: "Please be seated by 10:45 AM.",
      order: "11:00 AM Processional\n11:20 AM Vows and exchange of rings\n11:50 AM Signing of the register\n12:15 PM Recessional and photographs" },
    { name: "Reception", where: "The Glasshouse Lawns, Bengaluru", dress: "Evening wear with touches of green", note: "An evening under the lights.",
      order: "7:00 PM The couple's entrance\n7:30 PM Toasts and cake cutting\n8:00 PM First dance\n8:30 PM Dinner and dancing" }
  ];
  const cathEvPage = (i, premium) => ({
    id: "ev" + i, title: CATH_EV[i].name, sub: i === 1 ? "The wedding service, under a stained-glass window. Guests open the order of the day." : `A stained-glass window for the ${CATH_EV[i].name.toLowerCase()}, with the order of the day.`,
    fields: [
      F(`events.${i}.name`, "Name of the event", "text", H({ def: CATH_EV[i].name })),
      F(`events.${i}.date`, "Date", "date", H({})),
      F(`events.${i}.time`, "Starts", "time", H({})),
      F(`events.${i}.end`, "Ends", "time", H({ hint: "For Add to Calendar" })),
      F(`events.${i}.where`, "Venue", "text", { ph: CATH_EV[i].where }),
      F(`events.${i}.map`, "Google Maps link", "url", { ph: "https://maps.app.goo.gl/…" }),
      F(`events.${i}.dress`, "Dress code", "text", H({ ph: CATH_EV[i].dress })),
      F(`events.${i}.note`, "Note for guests", "text", H({ ph: CATH_EV[i].note })),
      F(`events.${i}.order`, "Order of the day", "textarea", { rows: 4, def: CATH_EV[i].order, hint: "One line each: time, then what happens. e.g. 6:30 PM Ring ceremony" })
    ],
    wording: premium ? W(["Button", "Order of the day"]) : W(["Tap hint", "Tap the window for the order of the day"], ["Calendar button", "Add to calendar"], ["Map button", "Directions"])
  });
  const cathedralForm = premium => ({
    intro: premium
      ? "Cathedral Premium opens with carved church doors, then glides through the nave, a blessing niche, your portrait in stained glass, each service, the venue, a candle-lit RSVP and a night-time farewell."
      : "Cathedral opens with carved church doors, then guests swipe through the nave, the blessing, a stained-glass portrait, each service, the venue, the wedding register and a farewell.",
    layers: [
      { id: "doors", title: "Opening: church doors", sub: premium ? "Carved oak doors. Guests tap or swipe up and the doors swing open into the cathedral." : "Carved oak doors with iron rings. Guests tap the ring and the doors open.",
        fields: [
          F("bride", "Bride's first name", "text", H({ req: true, ph: "Anna" })),
          F("groom", "Groom's first name", "text", H({ req: true, ph: "Joel" }))
        ],
        wording: premium
          ? W(["Greeting", "With joy in our hearts,"], ["Title (line 1)", "You are"], ["Title (line 2)", "invited"], ["Tap hint", "Tap or swipe up to open the doors"])
          : W(["Greeting", "With joy in our hearts,"], ["Title", "You are invited"], ["Tap hint", "Tap the door ring to enter"]) },
      { id: "hero", title: "The nave", sub: "The cathedral aisle with your names in gold script, the date, the church and a days-to-go count.",
        fields: [
          ...ceremony("Wedding service"),
          F("church", "Church (shown under the date)", "text", { ph: "St. Gabriel's Cathedral, Bengaluru" }),
          F("heroLine", "Line above your names", "text", { def: "Together with their families" })
        ],
        wording: premium ? W(["Between names", "and"]) : W(["Swipe hint", "Swipe"]) },
      { id: "bless", title: "The blessing", sub: "A carved stone niche with a verse and the invitation from both families.",
        fields: [
          F("verse", "Verse", "text", { def: "“A threefold cord is not quickly broken.”" }),
          F("verseRef", "Verse reference", "text", H({ def: "Ecclesiastes 4:12 (KJV)" })),
          ...(premium ? [] : [F("blessLine", "Opening line", "text", { def: "By the grace of God and with the blessings of our families," })]),
          F("brideParents", "Bride's parents", "text", H({ ph: "Mr. Thomas & Mrs. Susan Mathew" })),
          F("groomParents", "Groom's parents", "text", H({ ph: "Mr. Francis & Mrs. Lydia D'Souza" })),
          F("brideRel", "Invitation line", "text", { def: "request the honour of your presence at the marriage of their daughter" }),
          F("groomRel", "Before the groom's parents", "text", H({ def: "son of" }))
        ],
        wording: W(["Between names", "with"]) },
      { id: "couple", title: "Two lives, one light", sub: "You both as a stained-glass window, with a line about you.",
        fields: [
          F("coupleLine", "Line under the window", "text", { def: "Anna and Joel, joined before God, family and friends.", hint: "Change the names here to yours" }),
          F("art.window", "Stained-glass portrait", "choice", { def: "keep", options: [["keep", "Keep the sample window"], ["custom", "Make a window from our photos"]],
            hint: "For your own window, send 2–3 clear photos on WhatsApp after you pay. Our team will confirm the timing and cost." })
        ],
        wording: premium ? W(["Heading (line 1)", "Two lives,"], ["Heading (line 2)", "one light"]) : W(["Heading", "Two lives, one light"]) },
      cathEvPage(0, premium), cathEvPage(1, premium), cathEvPage(2, premium),
      { id: "venue", title: "Where we gather", sub: "The church at golden hour, with each venue, map buttons and a QR code.",
        fields: [
          F("venues", "Venues", "list", { title: "n", itemName: "Venue", fixed: true,
            def: [{ n: "", a: "", map: "", _ph_n: "St. Gabriel's Cathedral", _ph_a: "Cubbon Road, Bengaluru · Engagement and wedding" },
                  { n: "", a: "", map: "", _ph_n: "The Glasshouse Lawns", _ph_a: "Bengaluru · Reception" }],
            item: [F("n", "Venue name", "text", H({})), F("a", "Address · which events", "text", H({})), F("map", "Google Maps link", "url", { ph: "https://maps.app.goo.gl/…" })] })
        ],
        wording: premium
          ? W(["Heading (line 1)", "Where we"], ["Heading (line 2)", "gather"], ["Map button", "Open in Maps"], ["QR button", "Show QR for the church"])
          : W(["Heading", "Where we gather"], ["Map button", "Open in Maps"], ["QR button", "Show QR for the church"]) },
      { id: "rsvp", title: premium ? "RSVP: light a candle" : "RSVP: sign the register", sub: premium ? "Guests fill in a card and light a candle to send their reply on WhatsApp." : "An open wedding register. Guests sign with a quill and send their reply on WhatsApp.",
        fields: rsvpFields("1 April 2027", "+91 98000 00000"),
        wording: premium
          ? W(["Heading (line 1)", "Light a candle"], ["Heading (line 2)", "for us"], ["Candle hint", "Tap a candle below to light it"], ["After lighting", "Thank you, your candle is lit. Send your reply to the family:"],
              ["WhatsApp button", "Send reply on WhatsApp"], ["Can't come link", "Can't come? Send your wishes"])
          : W(["Heading", "Sign the register"], ["Quill hint", "Tap the quill to sign."], ["After signing", "Thank you for signing. Send your reply to the family:"],
              ["WhatsApp button", "Send reply on WhatsApp"], ["Can't come link", "Can't come? Send your wishes"]) },
      { id: "close", title: "With love", sub: premium ? "The cathedral lit up at night as you walk out together." : "The cathedral at night, lit for the celebration.",
        fields: [F("families", "Family names", "text", { ph: "The Mathew & D'Souza families" })],
        wording: W(["Heading", "With love"]) }
    ]
  });
  window.TEMPLATE_FORMS.cathedral = cathedralForm(false);
  window.TEMPLATE_FORMS["cathedral-premium"] = cathedralForm(true);

  /* ---------------- PICHOLA (Pichwai of Pichola) ---------------- */
  window.TEMPLATE_FORMS.pichola = {
    intro: "Pichola opens on a dark lake with one lotus. Guests tap it and the night turns into a pichwai painting: your names, families, every function, the venue, a floating-diya RSVP and Shrinathji's blessing.",
    layers: [
      { id: "opening", title: "Opening: the lotus", sub: "Lake Pichola at night. Guests tap the lotus and it blooms.",
        fields: [
          F("bride", "Bride's first name", "text", H({ req: true, ph: "Tara" })),
          F("groom", "Groom's first name", "text", H({ req: true, ph: "Aarav" }))
        ],
        wording: W(["Greeting", "An invitation awaits you on Lake Pichola"], ["Invocation", "॥ श्री गणेशाय नमः ॥"], ["Tap hint", "Tap the lotus"]) },
      { id: "hero", title: "Your names", sub: "Boats on the lake below the City Palace, with your names, dates and a days-to-go count.",
        fields: [
          F("dates", "Dates line", "text", { ph: "5 – 8 MARCH 2027 · UDAIPUR" }),
          ...ceremony("Pheras")
        ],
        wording: W(["Above names", "॥ शुभ विवाह ॥"]) },
      { id: "families", title: "Families", sub: "Two painted cows by the lake, above the invitation from both families.",
        fields: [
          F("blessing", "Blessings line", "text", { ph: "With the blessings of Smt. Kamla Devi Lodha & Smt. Sushila Devi Bhandari" }),
          F("brideFull", "Bride's full name", "text", H({ ph: "Tara Lodha" })),
          F("groomFull", "Groom's full name", "text", H({ ph: "Aarav Bhandari" })),
          F("brideParents", "Bride's parents", "text", H({ ph: "daughter of Shri Vikram & Smt. Anjali Lodha" })),
          F("groomParents", "Groom's parents", "text", H({ ph: "son of Shri Manish & Smt. Pooja Bhandari" }))
        ],
        wording: W(["Invocation", "श्री गणेशाय नमः"], ["Heading", "Together with their families"], ["Invitation line", "request the honour of your presence as their children begin a life together."]) },
      { id: "events", title: "The celebrations", sub: "A lotus path through every function. Guests tap a lotus for time, place, dress code and directions.",
        fields: [evList([
          { name: "Haldi", hi: "हल्दी", where: "Fateh Sagar lakeside, Udaipur", dress: "Yellows and marigold", note: "Morning by the lake" },
          { name: "Mehendi", hi: "मेहंदी", where: "Gulab Bagh rose garden, Udaipur", dress: "Greens and florals", note: "An afternoon among the roses" },
          { name: "Sangeet", hi: "संगीत", where: "Ambrai Ghat, Udaipur", dress: "Festive pinks and jewel tones", note: "Music as the sun sets on Pichola" },
          { name: "Baraat & Pheras", hi: "बारात · फेरे", where: "Pichola Bagh, Lake Pichola, Udaipur", dress: "Traditional royal wear", note: "Baraat at 7 PM, pheras at 9 PM" },
          { name: "Reception", hi: "स्वागत समारोह", where: "The Durbar Terrace, Pichola Bagh, Udaipur", dress: "Evening glamour, Indo-western welcome", note: "Dinner and celebrations under the lanterns" }
        ], { fixed: true, toggle: true, item: EV_BASIC([F("hi", "Name in Hindi", "text", H({ hint: "Leave blank to keep it" }))]) })],
        wording: W(["Heading", "The celebrations"], ["Line", "From morning on Fateh Sagar to the last lantern on Pichola"], ["Tap hint", "Tap the lotus for details"],
                   ["Calendar button", "Add to calendar"], ["Map button", "Directions"]) },
      { id: "venue", title: "The venue", sub: "The palace lit up across the water, with the venue and a map button.",
        fields: venueFields(["venue", "address", "mapUrl"], ["Pichola Bagh", "Lakeside lawns, Lake Pichola, Udaipur, Rajasthan"]),
        wording: W(["Heading", "The venue"], ["Map button", "Open in Maps"]) },
      { id: "rsvp", title: "RSVP: float a diya", sub: "Guests reply, then light a diya that floats across the lake to you.",
        fields: rsvpFields("15 February 2027", "+91 98000 00000"),
        wording: W(["Heading", "Will you join us?"], ["Diya line", "Then light your diya below and let it float."], ["Diya hint", "Tap the diya"],
                   ["After sending", "Your diya is floating to the couple."], ["WhatsApp button", "Send reply on WhatsApp"]) },
      { id: "closing", title: "Closing: Shrinathji", sub: "A pichwai of Shrinathji above the lit palace, with your families' welcome.",
        fields: [F("closing", "Closing line", "text", { ph: "With love from the Lodha & Bhandari families" })],
        wording: W(["Welcome", "Padharo Sa"], ["Welcome in Hindi", "पधारो सा"]) }
    ]
  };

  /* ---------------- JAIPUR ---------------- */
  const JP_EV = [
    { name: "Haldi", hi: "हल्दी", venue: "Saxena Haveli", address: "C-Scheme, Jaipur", dress: "Shades of yellow and ivory", note: "A little turmeric may fly — wear something you love but won’t mind splashed." },
    { name: "Mehendi", hi: "मेहँदी", venue: "Saxena Haveli", address: "C-Scheme, Jaipur", dress: "Greens and rose pinks", note: "Henna artists for every guest, with chai and music in the garden." },
    { name: "Sangeet", hi: "संगीत", venue: "Nahargarh Terrace, Rajmahal Bagh", address: "Nahargarh Fort Road, Jaipur", dress: "Royal Indo-western — bring your dancing shoes", note: "Sunset drinks first, then the families take the stage." },
    { name: "Pheras", hi: "फेरे", venue: "Jal Mahal Ghat, Rajmahal Bagh", address: "Amer Road, Jaipur", dress: "Traditional Rajasthani — reds and golds welcome", note: "Baraat arrives at 7 PM; pheras begin at the muhurat." }
  ];
  const jpEv = i => ({
    id: "ev" + i, title: JP_EV[i].name, sub: ["Haldi in a sunny haveli courtyard.", "Mehendi under a floral jhoola.", "The sangeet on a palace terrace at sunset.", "The pheras at Jal Mahal by night, with diyas on the water."][i],
    fields: [
      F(`events.${i}.name`, "Function", "text", H({ def: JP_EV[i].name })),
      F(`events.${i}.hi`, "Name in Hindi", "text", H({ def: JP_EV[i].hi })),
      F(`events.${i}.date`, "Date", "date", H({})),
      F(`events.${i}.time`, "Starts", "time", H({})),
      F(`events.${i}.end`, "Ends", "time", H({ hint: "For Add to Calendar" })),
      F(`events.${i}.dress`, "Dress code", "text", H({ ph: JP_EV[i].dress })),
      F(`events.${i}.venue`, "Venue", "text", H({ ph: JP_EV[i].venue })),
      F(`events.${i}.address`, "Address", "text", H({ ph: JP_EV[i].address })),
      F(`events.${i}.note`, "Note for guests", "text", { ph: JP_EV[i].note })
    ],
    wording: W(["Button", "Details"], ["Calendar button", "Add to calendar"], ["Map button", "Directions"])
  });
  window.TEMPLATE_FORMS.jaipur = {
    intro: "Jaipur opens behind a carved jaali screen. Guests scroll and it opens on the couple at a Pink City palace gate, then the families, four painted functions, a wax-seal RSVP and a moonlit farewell.",
    layers: [
      { id: "jaali", title: "Opening: the jaali", sub: "A carved marble jaali with your names in a medallion. Guests tap or scroll to open it.",
        fields: [
          F("bride", "Bride's first name", "text", H({ req: true, ph: "Meher" })),
          F("groom", "Groom's first name", "text", H({ req: true, ph: "Kabir" }))
        ],
        wording: W(["Above names", "You are invited"], ["Tap hint", "Tap or scroll to open"]) },
      { id: "hero", title: "The couple", sub: "The painted couple at a peacock gate, with your names, dates and a days-to-go count.",
        fields: [
          F("dates", "Dates line", "text", { ph: "22 – 24 January 2027 · Jaipur" }),
          ...ceremony("Pheras"),
          F("art.hero", "Painting of the couple", "choice", { def: "keep", options: [["keep", "Keep the painted couple"], ["custom", "Paint us from our photos"]],
            hint: "For a custom painting, send 2–3 clear photos on WhatsApp after you pay. Our team will confirm the timing and cost." })
        ],
        wording: W(["Above names", "The royal wedding of"], ["Scroll hint", "Scroll gently"]) },
      { id: "families", title: "Families", sub: "Hawa Mahal behind the invitation from both families.",
        fields: [
          F("elders", "Seeking blessings of", "text", { ph: "Smt. Kamla & Shri Harish Saxena · Smt. Vimla & Shri Bhanwar Singh Rathore" }),
          F("brideParents", "Bride's parents", "text", H({ ph: "Shri Rohit & Smt. Shalini Saxena" })),
          F("groomParents", "Groom's parents", "text", H({ ph: "son of Shri Vikramaditya & Smt. Gayatri Rathore" })),
          F("brideFull", "Bride's full name", "text", H({ ph: "Meher Saxena" })),
          F("groomFull", "Groom's full name", "text", H({ ph: "Kabir Rathore" }))
        ],
        wording: W(["Heading", "With the blessings of"], ["Invitation line", "request the pleasure of your company at the wedding of their daughter"], ["Between names", "with"]) },
      jpEv(0), jpEv(1), jpEv(2), jpEv(3),
      { id: "rsvp", title: "RSVP: the wax seal", sub: "Guests reply and press a wax seal with your initials to send it on WhatsApp.",
        fields: rsvpFields("5 January 2027", "+91 98000 00000"),
        wording: W(["Heading", "Kindly reply"], ["Seal hint", "Press the seal to sign your reply"], ["WhatsApp button", "Send reply on WhatsApp"]) },
      { id: "closing", title: "Closing", sub: "The couple on a terrace over moonlit Jaipur.",
        fields: [F("families", "Family names", "text", { ph: "The Saxena & Rathore families" })],
        wording: W(["Welcome", "Padharo Mhare Des"], ["Welcome in Hindi", "पधारो म्हारे देस"], ["Sign-off", "With love and warm regards,"]) }
    ]
  };

  /* ---------------- SHEESH MAHAL ---------------- */
  window.TEMPLATE_FORMS.sheeshmahal = {
    intro: "Sheesh Mahal opens on velvet curtains with a gold tassel. Guests pull it and walk into a mirror palace: your names, a scratch-to-reveal date, your photos in jewelled windows, families, festivities, a gallery, the venue and a royal entry-pass RSVP.",
    layers: [
      { id: "curtain", title: "Opening: the curtain", sub: "Red velvet curtains with a gold tassel. Guests pull the tassel to enter.",
        fields: [
          F("bride", "Bride's first name", "text", H({ req: true, ph: "Saanvi" })),
          F("groom", "Groom's first name", "text", H({ req: true, ph: "Dev" })),
          F("openLine", "Line above your names", "text", { def: "YOU ARE INVITED TO" })
        ],
        wording: W(["Tap hint", "Pull the tassel to enter"]) },
      { id: "hero", title: "The palace", sub: "The mirror palace lit up at night, with your names, dates and city.",
        fields: [
          F("script", "Script line", "text", H({ def: "॥ शुभ विवाह ॥", hint: "Any language, e.g. ਸ਼ੁਭ ਵਿਆਹ" })),
          F("heroLine", "Line above names", "text", H({ def: "ARE GETTING MARRIED" })),
          F("dateRange", "Dates", "text", H({ ph: "16 – 19 APRIL 2027" })),
          F("city", "City", "text", H({ ph: "NEW DELHI" }))
        ],
        wording: W(["Scroll hint", "Scroll to enter the palace"]) },
      { id: "bless", title: "The blessing", sub: "A painted jharokha holding the invitation.",
        fields: [
          F("blessKick", "Heading", "text", { def: "With the blessings of our elders" }),
          F("inviteLine", "Invitation line", "text", { def: "request the pleasure of your company at the wedding of their children" }),
          F("blessing", "Message", "textarea", { rows: 2, def: "With joyful hearts and the blessings of our elders, we invite you to share in the celebrations." })
        ],
        wording: W(["Title", "Shubh Vivah"], ["Line", "Together with their families"]) },
      { id: "count", title: "Countdown & save the date", sub: "Four jewelled windows count down to the wedding. Guests scratch a mirror to reveal the date.",
        fields: ceremony("Wedding"),
        wording: W(["Heading", "Counting the moments"], ["Title", "Until We Wed"], ["Mirror title", "SAVE THE DATE"], ["Mirror line", "We're getting married"], ["Scratch hint", "Scratch the mirror to reveal"]) },
      { id: "couple", title: "The royal couple", sub: "Your photos behind jewelled shutters that open one by one.",
        fields: [
          photo("bridePhoto", "Bride's photo"), photo("groomPhoto", "Groom's photo"),
          F("brideFull", "Bride's full name", "text", H({ ph: "Saanvi Malhotra" })),
          F("groomFull", "Groom's full name", "text", H({ ph: "Dev Kapoor" })),
          F("brideParents", "Under the bride", "text", H({ ph: "Daughter of Shri Rajiv & Smt. Neha Malhotra" })),
          F("groomParents", "Under the groom", "text", H({ ph: "Son of Shri Sanjay & Smt. Anita Kapoor" }))
        ],
        wording: W(["Heading", "With love and grace"], ["Title", "The Royal Couple"], ["Label", "THE BRIDE"], ["Label", "THE GROOM"]) },
      { id: "families", title: "Our families", sub: "Two gold plaques, one for each family.",
        fields: [
          F("families.0.lines", "Bride's family (one name per line)", "textarea", H({ rows: 3, def: "Shri Rajiv & Smt. Neha Malhotra\nIshaan Malhotra (brother)" })),
          F("families.1.lines", "Groom's family (one name per line)", "textarea", H({ rows: 3, def: "Shri Sanjay & Smt. Anita Kapoor\nMeera Kapoor (sister)" })),
          F("families.0.elders", "Bride's side blessings", "text", H({ def: "Blessings: Smt. Kamla & Late Shri Om Prakash Malhotra" })),
          F("families.1.elders", "Groom's side blessings", "text", H({ def: "Blessings: Shri Harish & Smt. Sushma Kapoor" }))
        ],
        wording: W(["Heading", "With love and blessings"], ["Title", "Our Families"], ["Bride's plaque", "The Bride's Family"], ["Groom's plaque", "The Groom's Family"]) },
      { id: "events", title: "The royal festivities", sub: "Hanging banners for each function. Guests tap Details for time, place and dress code.",
        fields: [
          F("eventsKick", "Heading", "text", { def: "Four days of celebration" }),
          evList([
            { name: "Haldi", where: "The Courtyard, Aaina Bagh Palace", dress: "Shades of yellow", note: "Expect turmeric — wear something you love but don't mind." },
            { name: "Mehendi", where: "Rose Garden Terrace", dress: "Greens and florals", note: "Mehendi artists for every guest." },
            { name: "Sangeet", where: "The Durbar Hall", dress: "Indo-western glamour", note: "Family performances, then the dance floor opens." },
            { name: "Wedding", where: "The Sheesh Mahal Lawn", dress: "Royal Indian traditional", note: "Baraat arrives at 8 PM; ceremony follows." },
            { name: "Reception", where: "The Crystal Ballroom", dress: "Indian formal or black tie", note: "Dinner and blessings for the newlyweds." }
          ], { toggle: true, max: 7, add: "+ Add a function", item: EV_BASIC() })
        ],
        wording: W(["Title", "The Royal Festivities"], ["Button", "DETAILS"]) },
      { id: "gallery", title: "Royal gallery", sub: "Your photos in a swipeable gilded frame.",
        fields: [photo("gallery.0", "Photo 1", "Portrait photos look best. Add up to three."), photo("gallery.1", "Photo 2", " "), photo("gallery.2", "Photo 3", " ")],
        wording: W(["Heading", "Moments to treasure"], ["Title", "Royal Gallery"]) },
      { id: "venue", title: "The venue", sub: "A mirrored frame with the venue, date, QR code and map button.",
        fields: venueFields(["venue", "address", "mapUrl"], ["Aaina Bagh Palace", "Mehrauli, New Delhi"]),
        wording: W(["Heading", "Where hearts unite"], ["Title", "The Venue"], ["Line", "Join us at"], ["QR hint", "Scan for directions"], ["Map button", "Open in Maps"]) },
      { id: "rsvp", title: "RSVP: royal entry pass", sub: "Guests reply and seal a royal entry pass to send on WhatsApp.",
        fields: rsvpFields("1 April 2027", "+91 98000 00000"),
        wording: W(["Title", "Kindly Respond"], ["Button", "Seal my entry pass"], ["Pass title", "ROYAL ENTRY PASS"], ["WhatsApp button", "Send reply on WhatsApp"], ["Note", "This opens WhatsApp with your reply ready to send."]) },
      { id: "closing", title: "Closing", sub: "The mirror hall glowing gold, with your names. The family line is made from your full names.",
        fields: [],
        wording: W(["Heading", "We await your gracious presence"]) }
    ]
  };

  /* ---------------- RESHAM (embroidery) ---------------- */
  window.TEMPLATE_FORMS.resham = {
    intro: "Resham opens on an embroidery hoop. Guests tap the needle and it stitches your monogram in gold thread, then every page is a piece of zardozi: your names, families, two days of functions, your portraits, a countdown, the venue and a tie-the-knot RSVP.",
    layers: [
      { id: "hoop", title: "Opening: the hoop", sub: "An embroidery hoop on silk. Guests tap the needle and your initials are sewn in gold.",
        fields: [
          F("bride", "Bride's first name", "text", H({ req: true, ph: "Aanya" })),
          F("groom", "Groom's first name", "text", H({ req: true, ph: "Vihaan" }))
        ],
        wording: W(["Script line", "शुभ विवाह"], ["Above names", "You are invited"], ["Tap hint", "Tap the needle to begin"]) },
      { id: "hero", title: "Your names", sub: "An embroidered medallion with your names, dates and a days-to-go count.",
        fields: [
          F("dateRange", "Dates", "text", H({ ph: "12 – 14 March 2027" })),
          F("city", "City", "text", H({ ph: "New Delhi" })),
          F("script", "Script line", "text", H({ def: "शुभ विवाह" }))
        ],
        wording: W(["Above names", "Together with their families"], ["Swipe hint", "Swipe up"]) },
      { id: "families", title: "Families", sub: "An embroidered arch with the invitation from both families.",
        fields: [
          F("blessing", "Blessings line", "text", { ph: "With the blessings of our elders, Smt. Kamla Devi Mehra & Smt. Sushila Kapoor" }),
          F("brideParents", "Bride's parents", "text", H({ ph: "Mrs. Ritu & Mr. Sanjeev Mehra" })),
          F("groomParents", "Groom's parents", "text", H({ ph: "Mrs. Neha & Mr. Rohit Kapoor" })),
          F("brideFamily", "Bride's family name", "text", H({ ph: "Mehra" })),
          F("groomFamily", "Groom's family name", "text", H({ ph: "Kapoor" }))
        ],
        wording: W(["Label", "The bride's parents"], ["Invitation line", "request the pleasure of your company at the wedding of their daughter"], ["Between names", "with"], ["Before groom's parents", "son of"]) },
      { id: "events", title: "The celebrations", sub: "Two pages of embroidered patches, one for each function. Guests tap a patch for details.",
        fields: [evList([
          { name: "Haldi", hi: "हल्दी", where: "Poolside Lawn, The Mehra Residency", dress: "Shades of yellow", note: "Turmeric, marigolds and lots of laughter." },
          { name: "Mehendi", hi: "मेहंदी", where: "The Garden Terrace, The Mehra Residency", dress: "Greens & pastels", note: "Henna, chaat and folk songs." },
          { name: "Sangeet", hi: "संगीत", where: "The Ballroom, The Mehra Residency", dress: "Glamorous Indo-western", note: "Performances by both families — then the dance floor is yours." },
          { name: "Baraat", hi: "बारात", where: "From the hotel gate to The Ivory Courtyard", dress: "Bright & festive; safas provided", note: "Dhol, dancing and the groom's grand arrival." },
          { name: "Pheras", hi: "फेरे", where: "The Ivory Courtyard, Jaipur Road", dress: "Traditional finery", note: "The seven vows under the stars, followed by dinner." },
          { name: "Reception", hi: "स्वागत समारोह", where: "The Crystal Hall, The Ivory Courtyard", dress: "Black tie / evening wear", note: "Dinner and celebrations with the newlyweds." }
        ], { fixed: true, toggle: true, item: EV_BASIC([F("hi", "Name in Hindi", "text", H({ hint: "Leave blank to keep it" }))]) })],
        wording: W(["Page 1 heading", "The celebrations"], ["Page 1 hint", "Day one · Tap a patch for details"], ["Page 2 heading", "The wedding"], ["Page 2 hint", "Days two & three · Tap a patch for details"],
                   ["Button", "Details"], ["Calendar button", "Add to calendar"], ["Map button", "Directions"]) },
      { id: "couple", title: "The bride & groom", sub: "Your portraits in embroidered oval frames.",
        fields: [photo("photo.bride", "Bride's portrait"), photo("photo.groom", "Groom's portrait")],
        wording: W(["Heading", "The bride & groom"], ["Label", "The bride"], ["Label", "The groom"]) },
      { id: "countdown", title: "Counting the days", sub: "A countdown to the pheras, with a Save the date button.",
        fields: ceremony("Pheras"),
        wording: W(["Heading", "Counting the days"], ["Line", "…until forever begins"], ["Button", "Save the date"]) },
      { id: "venue", title: "The venue", sub: "An embroidered map of the venue with directions and a QR code.",
        fields: venueFields(["venueName", "venueAddr", "mapUrl"], ["The Ivory Courtyard", "Jaipur Road, Chhattarpur, New Delhi"]),
        wording: W(["Heading", "The venue"], ["Under the venue", "Pheras & Reception"], ["Map button", "Directions"], ["QR hint", "Scan for the map"]) },
      { id: "rsvp", title: "RSVP: tie the knot", sub: "Guests reply, then tap the thread to tie a knot and send it on WhatsApp.",
        fields: rsvpFields("20 February 2027", "+91 98000 00000"),
        wording: W(["Heading", "Will you join us?"], ["Knot hint", "Tap the thread to tie the knot"], ["After tying", "Bandhan bandh gaya — see you there!"],
                   ["WhatsApp button", "Send my reply on WhatsApp"], ["Can't come link", "Can't make it? Send your blessings"]) },
      { id: "closing", title: "Closing", sub: "An embroidered palace at night, with your names and families.",
        fields: [],
        wording: W(["Heading", "We await your gracious presence"], ["Sign-off", "With love"]) }
    ]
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
      ["h", "t", "s"].forEach(k => { d[`c.${L.id}.${k}`] = ""; });     // text colours ("" = the design's own)
    });
    d.extraNotes = "";
    return d;
  };
})();
