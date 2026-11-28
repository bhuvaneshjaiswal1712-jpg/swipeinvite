/* =========================================================
   SwipeInvite: one "Add your details" form per template.
   Each template's form follows the pages ("layers") of that invite,
   in the same order guests see them. Field keys match the CONFIG
   block inside invites/<slug>/index.html, so the details can later
   be filled into the invite automatically.

   Field types: text, textarea, date, time, tel, url, number, select, choice, list
   Options:
     req   (required)        ph    (placeholder)    hint  (help text)
     def   (starting value)  half  (half width)     when  {k, eq} (show only if)
   A "list" field has: item (fields), fixed (no add/remove), toggle (can switch
   items off), max, add (button label), title (key used as the card title).
   ========================================================= */
(function () {
  const F = (k, label, type = "text", o = {}) => ({ k, label, type, ...o });
  const half = o => ({ half: true, ...o });

  // Shared building blocks
  const rsvp = (by, phone) => [
    F("rsvpBy", "Reply by date", "date", half({ hint: `Shown on the RSVP page, e.g. ${by}` })),
    F("rsvpPhone", "WhatsApp number for RSVPs", "tel", half({ req: true, ph: phone, hint: "Guests' replies come to this number" }))
  ];
  const venue = (keys, s) => [
    F(keys[0], "Venue name", "text", { req: true, ph: s[0] }),
    F(keys[1], "Venue address", "textarea", { ph: s[1], rows: 2 }),
    F(keys[2], "Google Maps link", "url", { ph: "https://maps.app.goo.gl/…", hint: "Open the venue in Google Maps, tap Share and paste the link. We make the QR code from it." })
  ];
  const ceremony = (label = "Main ceremony") => [
    F("ceremonyDate", `${label} date`, "date", half({ req: true, hint: "Starts the “days to go” countdown" })),
    F("ceremonyTime", `${label} time`, "time", half({}))
  ];
  const ev = (name, extra = {}) => ({ name, date: "", time: "", where: "", dress: "", map: "", on: true, ...extra });

  window.TEMPLATE_FORMS = {

    /* ---------------- UDAIPUR (10 pages) ---------------- */
    udaipur: {
      intro: "Udaipur opens with a sunrise over Lake Pichola, then one painted page for each function.",
      layers: [
        { id: "cover", title: "Opening", sub: "The sunrise cover guests touch to begin.", fields: [
          F("bride", "Bride's name", "text", half({ req: true, ph: "Riddhi" })),
          F("groom", "Groom's name", "text", half({ req: true, ph: "Arjun" })),
          F("dateLine", "Dates line", "text", half({ ph: "12 – 14 February 2027", hint: "Exactly as it should read" })),
          F("city", "Place line", "text", half({ ph: "Lake Pichola · Udaipur" })),
          ...ceremony("Pheras")
        ]},
        { id: "families", title: "Families", sub: "The blessings page that introduces both families.", fields: [
          F("elders", "With the blessings of (elders)", "text", { ph: "Smt. Kamla Devi & Late Shri Ramniwas Goenka" }),
          F("brideParents", "Bride's parents", "text", half({ ph: "Shri Sunil & Smt. Kavita Goenka" })),
          F("groomParents", "Groom's parents", "text", half({ ph: "son of Shri Rajesh & Smt. Meena Khandelwal" })),
          F("darshan", "Darshanabhilashi line", "text", { ph: "Darshanabhilashi · Goenka & Khandelwal Parivar" }),
          F("families", "Family names (closing)", "text", { ph: "Goenka & Khandelwal Families" })
        ]},
        { id: "events", title: "Function pages", sub: "Each function has its own painted page: Haldi, Mehendi & Sangeet, Baraat, Pheras and Reception. Guests tap the arch to flip it for venue and dress code.", fields: [
          F("events", "Functions", "list", { fixed: true, title: "name", toggleOnly: [4], def: [
            ev("Haldi & Ban", { page: "Haldi page" }), ev("Mehendi & Sangeet", { page: "Mehendi page" }),
            ev("Baraat", { page: "Baraat page" }), ev("Pheras", { page: "Pheras page" }), ev("Reception", { page: "Reception page" })],
            item: [
              F("name", "Function name", "text", half({})),
              F("date", "Date", "date", half({})),
              F("time", "Time", "time", half({})),
              F("dress", "Dress code", "text", half({ ph: "Shades of haldi yellow" })),
              F("where", "Venue", "text", { ph: "Saheliyon ki Bari Lawns, Udaipur" }),
              F("map", "Google Maps link", "url", { ph: "https://maps.app.goo.gl/…" })
            ]})
        ]},
        { id: "venue", title: "Venue", sub: "The main venue page, with a map button and QR code.",
          fields: venue(["venueName", "venueAddr", "mapUrl"], ["The Pichola Palace", "Lake Pichola, Udaipur, Rajasthan 313001"]) },
        { id: "rsvp", title: "RSVP", sub: "Guests pick the functions they'll attend and reply on WhatsApp.", fields: rsvp("15 January 2027", "+91 98290 00000") }
      ]
    },

    /* ---------------- RAJPUT (7 pages) ---------------- */
    rajput: {
      intro: "Rajput opens with a wax-sealed envelope, then families, festivities, the ceremony, venue and RSVP.",
      layers: [
        { id: "names", title: "Names", sub: "The seal page and the names guests see first.", fields: [
          F("groom", "Groom's first name", "text", half({ req: true, ph: "Dipesh" })),
          F("bride", "Bride's first name", "text", half({ req: true, ph: "Puffu" })),
          F("groomFull", "Groom's full name", "text", half({ ph: "Dipesh Singh Rathore" })),
          F("brideFull", "Bride's full name", "text", half({ ph: "Puffu Kanwar Bhati" }))
        ]},
        { id: "families", title: "Our families", sub: "Parents, elders and both family names.", fields: [
          F("groomParents", "Groom's parents", "text", { ph: "Son of Thakur Mahendra Singh Ji & Thakurani Sunita Kanwar Ji" }),
          F("brideParents", "Bride's parents", "text", { ph: "Daughter of Thakur Vikram Singh Ji & Thakurani Rekha Kanwar Ji" }),
          F("elders", "Seeking blessings of", "text", { ph: "Thakur Bhawani Singh Ji Rathore & Thakurani Gulab Kanwar Ji" }),
          F("families", "Family names", "text", { ph: "The Rathore & Bhati families" })
        ]},
        { id: "fest", title: "Wedding festivities", sub: "All the rasams before the wedding, each with its own icon.", fields: [
          F("events", "Festivities", "list", { title: "n", itemName: "Rasam", max: 8, add: "+ Add a rasam", def: [
            ev("Tilak"), ev("Mayra"), ev("Pithi"), ev("Mehendi"), ev("Baraat"), ev("Phere")].map(e => ({ n: e.name, hi: "", date: "", time: "", end: "", where: "", dress: "", on: true })),
            item: [
              F("n", "Rasam", "text", half({ ph: "Tilak" })),
              F("hi", "Name in Hindi", "text", half({ ph: "तिलक", hint: "Leave blank and we'll write it" })),
              F("date", "Date", "date", half({})),
              F("time", "Starts", "time", half({})),
              F("end", "Ends", "time", half({ hint: "For Add to Calendar" })),
              F("dress", "Dress code", "text", half({ ph: "Pastels and safas" })),
              F("where", "Venue", "text", { ph: "Rathore Haveli, Jaisalmer" })
            ]})
        ]},
        { id: "ceremony", title: "The wedding ceremony", sub: "The big day, shown with its date, day and time.", fields: ceremony("Wedding") },
        { id: "venue", title: "Venue & location", sub: "Venue name, address and a map button.",
          fields: venue(["venue", "venueAddr", "mapUrl"], ["Suryagarh Palace", "Kahala Phata, Sam Road, Jaisalmer, Rajasthan 345001"]) },
        { id: "rsvp", title: "RSVP", sub: "Guests reply on WhatsApp. A thank-you page closes the invite.", fields: rsvp("10 January 2027", "+91 99999 99999") }
      ]
    },

    /* ---------------- VRINDAVAN (darshan + 4 scenes + RSVP) ---------------- */
    vrindavan: {
      intro: "Vrindavan opens with a temple bell and darshan, then one painted scene for each function, with flute music.",
      layers: [
        { id: "darshan", title: "Darshan (opening)", sub: "Guests ring the bell to open the invite.", fields: [
          F("bride.name", "Bride's name", "text", half({ req: true, ph: "Ananya" })),
          F("groom.name", "Groom's name", "text", half({ req: true, ph: "Keshav" })),
          F("dates", "Dates line", "text", half({ ph: "18 – 20 February 2027" })),
          F("place", "Place", "text", half({ ph: "Vrindavan" })),
          ...ceremony("Shaadi")
        ]},
        { id: "families", title: "Families", sub: "Full names and parents for both sides.", fields: [
          F("bride.full", "Bride's full name", "text", half({ ph: "Ananya Bansal" })),
          F("groom.full", "Groom's full name", "text", half({ ph: "Keshav Mittal" })),
          F("bride.parents", "Bride's parents", "text", half({ ph: "Daughter of Shri Pankaj & Smt. Ritu Bansal" })),
          F("groom.parents", "Groom's parents", "text", half({ ph: "Son of Shri Alok & Smt. Nidhi Mittal" })),
          F("families", "Family names", "text", { ph: "The Bansal & Mittal families" })
        ]},
        { id: "scenes", title: "Function scenes", sub: "Four painted scenes: Mehendi, Haldi, Sangeet and Shaadi. Each has a short line under its name.", fields: [
          F("events", "Scenes", "list", { fixed: true, title: "name", def: [
            ev("Mehendi", { line: "Under the kadamba, by the jhoola" }), ev("Haldi", { line: "Colours of Barsana at the kund" }),
            ev("Sangeet", { line: "A raas under the first moon" }), ev("Shaadi", { line: "Pheras at 10:15 PM, blessed by Shri Radha Krishna" })],
            item: [
              F("name", "Function name", "text", half({})),
              F("line", "Scene line", "text", half({ hint: "A short poetic line" })),
              F("date", "Date", "date", half({})),
              F("time", "Time", "time", half({})),
              F("where", "Venue", "text", half({ ph: "Kadamba Grove Lawn" })),
              F("dress", "Dress code", "text", half({ ph: "Fresh greens and soft pinks" }))
            ]})
        ]},
        { id: "venue", title: "Venue & RSVP", sub: "The RSVP sheet shows the venue, a map QR code and the reply button.", fields: [
          ...venue(["venue.name", "venue.addr", "venue.map"], ["Kadamba Kunj", "Chhatikara Road, Vrindavan, Uttar Pradesh 281121"]),
          ...rsvp("25 January 2027", "+91 98765 43210")
        ]},
        { id: "music", title: "Music", sub: "Soft music plays while guests scroll through the scenes.", fields: [
          F("musicChoice", "Background music", "choice", { def: "flute", options: [
            ["flute", "Keep the Krishna flute"], ["own", "Use my own song"], ["none", "No music"]] }),
          F("song", "Song name or link", "text", { ph: "e.g. Radha Krishna instrumental", when: { k: "musicChoice", eq: "own" } })
        ]}
      ]
    },

    /* ---------------- KEDARNATH (11 pages, English + Hindi) ---------------- */
    kedarnath: {
      intro: "Kedarnath opens with temple doors and a diya, then the gathbandhan, events, seven vows, yatra route, your story and a countdown. It is in English and Hindi.",
      layers: [
        { id: "bless", title: "Blessing (opening)", sub: "Guests light the diya. This page names the elders and parents.", fields: [
          F("elders", "With the blessings of", "text", { ph: "Our elders and Kul Devta" }),
          F("groomParents", "Groom's parents", "text", half({ ph: "The Chaudhary Family" })),
          F("brideParents", "Bride's parents", "text", half({ ph: "Shri … & Smt. …" })),
          F("family", "Family surname", "text", half({ ph: "Chaudhary", hint: "Used for “Dear … Family” guest links" }))
        ]},
        { id: "knot", title: "The couple (gathbandhan)", sub: "Guests drag the red thread to tie the knot between your names.", fields: [
          F("groom", "Groom's first name", "text", half({ req: true, ph: "Dipesh" })),
          F("bride", "Bride's first name", "text", half({ req: true, ph: "Puffu" })),
          F("groomFull", "Groom's full name", "text", half({ ph: "Dipesh Chaudhary" })),
          F("brideFull", "Bride's full name", "text", half({ ph: "" })),
          F("hindi", "Hindi version", "select", { def: "We'll translate it", options: ["We'll translate it", "I'll send the Hindi text", "English only"], hint: "Every page has an English / हिंदी switch" })
        ]},
        { id: "events", title: "Wedding events", sub: "Five painted cards: Haldi, Mehendi, Sangeet, Vivah and Reception.", fields: [
          F("events", "Events", "list", { fixed: true, toggle: true, title: "name", def: [
            ev("Haldi", { hours: 3 }), ev("Mehendi", { hours: 3 }), ev("Sangeet", { hours: 4 }), ev("Vivah", { hours: 5 }), ev("Reception", { hours: 4 })],
            item: [
              F("name", "Event name", "text", half({})),
              F("dress", "Dress code", "text", half({ ph: "Shades of yellow" })),
              F("date", "Date", "date", half({})),
              F("time", "Time", "time", half({})),
              F("where", "Venue", "text", half({ ph: "Chaudhary family camp, Guptkashi" })),
              F("hours", "Length (hours)", "number", half({ hint: "For Add to Calendar" }))
            ]})
        ]},
        { id: "vows", title: "The seven vows", sub: "Seven pheras, seven promises, revealed one at a time.", fields: [
          F("vowsMode", "Vows", "choice", { def: "classic", options: [["classic", "Keep the traditional seven"], ["custom", "Write our own"]] }),
          F("vows", "Your seven vows", "textarea", { rows: 7, when: { k: "vowsMode", eq: "custom" }, ph: "One vow per line\nWe will nourish each other, in body and in spirit.\n…" })
        ]},
        { id: "route", title: "Route to the venue", sub: "An illustrated yatra map from Rishikesh to the temple, with tips at each stop.", fields: [
          ...venue(["venue", "venueAddr", "mapUrl"], ["Triyuginarayan Temple", "Triyuginarayan, Rudraprayag district, Uttarakhand"]),
          F("place", "Place line", "text", half({ ph: "Triyuginarayan, Uttarakhand" })),
          F("routeMode", "Route map", "select", half({ def: "Keep Rishikesh → Triyuginarayan", options: ["Keep Rishikesh → Triyuginarayan", "Change the stops"] })),
          F("routeStops", "Your stops and tips", "textarea", { rows: 4, when: { k: "routeMode", eq: "Change the stops" }, ph: "Rishikesh – start, cabs leave at 6 AM\nDevprayag – tea stop\n…" })
        ]},
        { id: "note", title: "A note from the families", sub: "A short letter from both families.", fields: [
          F("note", "Your note", "textarea", { rows: 5, def: "Just as Parvati's devotion found its way to Shiva across the high Himalayas, two families have found each other. Your presence will be our greatest blessing as our children begin this new chapter of life. Come, be part of our yatra." }),
          F("noteSign", "Signed by", "text", { ph: "The Chaudhary Family" })
        ]},
        { id: "know", title: "Things to know", sub: "Travel tips for a mountain wedding.", fields: [
          F("know", "Tips", "list", { title: "0", itemName: "Tip", max: 8, add: "+ Add a tip", def: ["Weather", "Getting there", "Stay", "Altitude", "Temple etiquette"].map(t => ({ 0: t, 1: "", on: true })),
            item: [F("0", "Heading", "text", {}), F("1", "Tip", "textarea", { rows: 2, ph: "February nights drop below freezing. Bring thermals and a warm shawl." })] })
        ]},
        { id: "rsvp", title: "RSVP", sub: "Guests reply on WhatsApp.", fields: rsvp("31 January 2027", "+91 99999 99999") },
        { id: "stars", title: "Our story in the stars", sub: "Six moments of your story, each one a star in the night sky.", fields: [
          F("story", "Moments", "list", { title: "0", itemName: "Moment", max: 8, add: "+ Add a moment", def: Array.from({ length: 6 }, () => ({ 0: "", 1: "", on: true })),
            item: [F("0", "Year · place", "text", { ph: "2019 · Dehradun" }), F("1", "What happened", "textarea", { rows: 2, ph: "Two strangers at a friend's wedding, arguing over the last plate of jalebi." })] })
        ]},
        { id: "night", title: "Countdown", sub: "The last page counts down to the Vivah.", fields: ceremony("Vivah") }
      ]
    },

    /* ---------------- KERALA (7 pages) ---------------- */
    kerala: {
      intro: "Kerala opens with a nilavilakku lamp, then the couple, events, the route, a note from you, travel tips and RSVP.",
      layers: [
        { id: "bless", title: "Blessing (opening)", sub: "Guests light the lamp. The parents invite everyone to the wedding.", fields: [
          F("brideParents", "Bride's parents", "text", half({ ph: "Mr. Raghavan Nair & Mrs. Sreedevi Nair" })),
          F("groomParents", "Groom's parents", "text", half({ ph: "Mr. Vijay Menon & Mrs. Anjali Menon" })),
          F("bride", "Bride's name", "text", half({ req: true, ph: "Lakshmi" })),
          F("groom", "Groom's name", "text", half({ req: true, ph: "Arjun" }))
        ]},
        { id: "couple", title: "The couple", sub: "Guests tap to unveil you both by the backwaters.", fields: [
          F("coupleLine", "Line under “Two hearts, one shore”", "text", { def: "On a quiet morning by the backwaters, in kasavu and jasmine, we begin forever." }),
          F("place", "Place", "text", half({ ph: "Kumarakom, Kerala" })),
          F("dateLong", "Date line", "text", half({ ph: "Sunday, 14 February 2027" })),
          ...ceremony("Muhurtham")
        ]},
        { id: "events", title: "Events", sub: "Five painted cards: Nischayam, Mehendi, Muhurtham, Sadya and Reception.", fields: [
          F("events", "Events", "list", { fixed: true, toggle: true, title: "name", def: [
            ev("Nischayam"), ev("Mehendi"), ev("Muhurtham"), ev("Sadya"), ev("Reception")],
            item: [
              F("name", "Event name", "text", half({})),
              F("dress", "Dress code", "text", half({ ph: "Pastels & silk" })),
              F("date", "Date", "date", half({})),
              F("time", "Time", "time", half({})),
              F("where", "Venue", "text", { ph: "Nalukettu Courtyard" })
            ]})
        ]},
        { id: "route", title: "Route & venue", sub: "A map card with the venue and an elephant guests tap for blessings.",
          fields: venue(["venue", "venueAddr", "mapUrl"], ["Lakeside Heritage Resort", "Kumarakom, Kottayam, Kerala"]) },
        { id: "note", title: "A note from us", sub: "A short personal letter from the two of you.", fields: [
          F("note", "Your note", "textarea", { rows: 5, def: "We grew up a few backwater bends apart and somehow found each other in a city far from home. It means the world to bring you back to where we began, to the palms, the lamps and the slow water. Come hungry for sadya, ready to dance, and stay for the stories." })
        ]},
        { id: "know", title: "Good to know", sub: "Dress code, weather, travel and stay.", fields: [
          F("know", "Tips", "list", { title: "0", itemName: "Tip", max: 6, add: "+ Add a tip", def: ["Dress code", "Weather", "Getting there", "Stay"].map(t => ({ 0: t, 1: "", on: true })),
            item: [F("0", "Heading", "text", {}), F("1", "Tip", "textarea", { rows: 2, ph: "Cream, gold and kasavu for the Muhurtham. Comfortable footwear." })] })
        ]},
        { id: "rsvp", title: "RSVP", sub: "Guests reply on WhatsApp.", fields: rsvp("20 January 2027", "+91 98xxxxxxxx") }
      ]
    }
  };
})();
