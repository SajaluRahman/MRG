export interface EventRecord {
  id: "nikkah" | "wedding" | string;
  title: string;
  titleMl: string;
  meaning: string;
  meaningMl: string;
  dayLabel: string;
  dateLabel: string;
  timeLabel: string;
  timezone: "Asia/Kolkata";
  /** ISO-8601 timestamp with explicit +05:30 offset for Asia/Kolkata */
  startIso: string;
  /** Default 3-hour duration until family confirms exact end time */
  endIso: string;
  endTimeConfirmed: boolean;
  venueName: string;
  venueAddress: string;
  cardImage: string;
  cardImageAlt: string;
  themeTint: "gold" | "emerald";
  dressCode: string;
  dressCodeMl: string;
  colorSwatches: Array<{
    name: string;
    nameMl: string;
    hex: string;
  }>;
  description: string;
}

export interface StoryMoment {
  id: string;
  chapterLabel: string;
  title: string;
  titleMl: string;
  dateOrSeason: string;
  caption: string;
  captionMl: string;
  /** Replace with approved couple photograph path when supplied */
  imageUrl: string | null;
  altText: string;
  placeholderMotif: "hills" | "lantern" | "arch" | "jasmine" | "crescent";
}

export interface HospitalityHighlight {
  id: string;
  title: string;
  titleMl: string;
  detail: string;
  detailMl: string;
}

export interface ScheduleProgramItem {
  dayKey: "nikkah" | "wedding" | "wayanad";
  label: string;
  labelMl: string;
  dateHeading: string;
  dateHeadingMl: string;
  items: Array<{
    time: string;
    title: string;
    titleMl: string;
    note: string;
    noteMl: string;
  }>;
}

export const INVITATION_CONFIG = {
  couple: {
    shortTitle: "Jasalu & Rinsa",
    groomName: "Jasalu Rahman",
    groomFullLine:
      "Jasalu Rahman, son of Jamal (son of the late Baji Haji) and Zaifunnisa",
    brideName: "Rinsa Illiyas",
    brideFullLine:
      "Rinsa Illiyas, daughter of Illiyas (son of the late Abooty Haji and Sabira)",
  },
  welcomeLine: "We joyfully invite you to celebrate the wedding of our beloved",
  openingLocationLine: "Sulthan Bathery, Wayanad",
  openingNikkahBadge: "Nikkah 26 December 2026",
  withRegards:
    "Fajalu Rahman, Ozil Miran, Farsana Yasmin, Sajalu Rahman, Aysha Rinsha",
  /**
   * Still to supply: Set to the family-approved Bismillah string when provided.
   * When null, no opening Arabic sacred text is rendered unless preview mode is explicitly toggled.
   */
  openingBismillah: null as string | null,
  /**
   * Sample Arabic text used ONLY when the user or QA explicitly enables Arabic script preview.
   * Replace with family-supplied text before sending.
   */
  previewArabicBismillah: "بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ",
  /**
   * Still to supply: Family-approved closing dua text.
   */
  closingDua: null as {
    arabic?: string;
    english: string;
    malayalam?: string;
  } | null,
  previewClosingDua: {
    arabic: "بَارَكَ اللَّهُ لَكُمَا وَبَارَكَ عَلَيْكُمَا وَجَمَعَ بَيْنَكُمَا فِي خَيْرٍ",
    english:
      "May Allah bless both of you, shower His blessings upon you, and unite you in goodness.",
    malayalam:
      "അല്ലാഹു നിങ്ങൾക്കിരുവർക്കും അനുഗ്രഹം ചൊരിയുകയും നന്മയിൽ നിങ്ങളെ ഒരുമിപ്പിക്കുകയും ചെയ്യട്ടെ.",
  },
  venue: {
    name: "Alma Convention Center",
    shortAddress: "Ooty Road, Nambikolly, Sulthan Bathery, Wayanad",
    fullAddress:
      "Alma Convention Center, Ooty Road, Nambikolly, Sulthan Bathery, Wayanad, Kerala",
    /** Still to supply: exact approved Google Maps pin URL */
    mapUrl:
      "https://maps.google.com/?q=Alma+Convention+Center,+Ooty+Road,+Nambikolly,+Sulthan+Bathery,+Wayanad,+Kerala",
    mapPinConfirmed: false,
    /** Still to supply: approved family contact phone & WhatsApp numbers */
    contactPhone: "+919000000000",
    contactDisplay: "+91 90000 00000 (Sample — awaiting family number)",
    whatsappNumber: "919000000000",
    contactConfirmed: false,
    travelNotes: [
      "Located along Ooty Road (NH 766 / Mysore–Kozhikode corridor) at Nambikolly, near Sulthan Bathery town.",
      "Approx. 2.5 hours from Kozhikode International Airport (CCJ) and 2 hours from Mysuru.",
      "On-site guest parking and wheelchair-accessible main courtyard entrance available.",
      "December evenings in Wayanad are cool (approx. 17–23 °C); a light shawl is recommended for the evening courtyard.",
    ],
  },
  minaretLines: [
    "Two families. One beautiful beginning.",
    "Join us in celebrating Jasalu and Rinsa",
  ],
  events: [
    {
      id: "nikkah",
      title: "Nikkah",
      titleMl: "നിക്കാഹ്",
      meaning: "Sacred Covenant & Blessings",
      meaningMl: "പവിത്രമായ വിവാഹ ഉടമ്പടിയും പ്രാർത്ഥനകളും",
      dayLabel: "Saturday",
      dateLabel: "26 December 2026",
      timeLabel: "4:00 PM",
      timezone: "Asia/Kolkata",
      startIso: "2026-12-26T16:00:00+05:30",
      endIso: "2026-12-26T19:00:00+05:30",
      endTimeConfirmed: false,
      venueName: "Alma Convention Center",
      venueAddress:
        "Alma Convention Center, Ooty Road, Nambikolly, Sulthan Bathery, Wayanad, Kerala",
      cardImage: "/images/nikkah-card.jpg",
      cardImageAlt:
        "A carved wooden rehal holding a closed decorative book beside pearl tasbih beads, dates, and white jasmine on ivory linen",
      themeTint: "gold",
      dressCode: "Modest festive attire (to be confirmed)",
      dressCodeMl: "ലളിതവും മനോഹരവുമായ ആഘോഷ വസ്ത്രധാരണം (സ്ഥിരീകരിക്കേണ്ടതുണ്ട്)",
      colorSwatches: [
        { name: "Ivory", nameMl: "ഐവറി", hex: "#F4EFE6" },
        { name: "Emerald", nameMl: "എമറാൾഡ്", hex: "#14493A" },
        { name: "Gold", nameMl: "സ്വർണ്ണ നിറം", hex: "#C89B3C" },
        { name: "Soft Rose", nameMl: "ഇളം റോസ്", hex: "#D6A3A0" },
      ],
      description:
        "Gathering in the golden-hour light of Wayanad as vows are solemnized before family, elders, and loved ones.",
    },
    {
      id: "wedding",
      title: "Wedding",
      titleMl: "വിവാഹ വിരുന്ന്",
      meaning: "Evening Celebration & Feast",
      meaningMl: "സായാഹ്ന ആഘോഷവും സ്നേഹവിരുന്നും",
      dayLabel: "Sunday",
      dateLabel: "27 December 2026",
      timeLabel: "6:00 PM",
      timezone: "Asia/Kolkata",
      startIso: "2026-12-27T18:00:00+05:30",
      endIso: "2026-12-27T22:00:00+05:30",
      endTimeConfirmed: false,
      venueName: "Alma Convention Center",
      venueAddress:
        "Alma Convention Center, Ooty Road, Nambikolly, Sulthan Bathery, Wayanad, Kerala",
      cardImage: "/images/wedding-card.jpg",
      cardImageAlt:
        "An engraved brass tray with rose petals, cut-glass attar bottles, a lit pierced brass lantern, and ivory and blush roses on emerald silk",
      themeTint: "emerald",
      dressCode: "Evening traditional or formal festive (to be confirmed)",
      dressCodeMl: "സായാഹ്ന പരമ്പരാഗത അല്ലെങ്കിൽ ആഘോഷ വസ്ത്രധാരണം (സ്ഥിരീകരിക്കേണ്ടതുണ്ട്)",
      colorSwatches: [
        { name: "Ivory", nameMl: "ഐവറി", hex: "#F4EFE6" },
        { name: "Emerald", nameMl: "എമറാൾഡ്", hex: "#14493A" },
        { name: "Gold", nameMl: "സ്വർണ്ണ നിറം", hex: "#C89B3C" },
        { name: "Soft Rose", nameMl: "ഇളം റോസ്", hex: "#D6A3A0" },
      ],
      description:
        "A lantern-lit Wayanad evening of warm hospitality, shared stories, blessings, and a traditional Malabar feast.",
    },
  ] satisfies EventRecord[],
  /**
   * Couple portraits rendered in Chapter 6 (Story courtyard 3D frames, timeline & gallery modal).
   */
  storyMoments: [
    {
      id: "groom",
      chapterLabel: "The Groom",
      title: "Jasalu Rahman",
      titleMl: "ജസാലു റഹ്മാൻ",
      dateOrSeason: "Son of Jamal & Zaifunnisa",
      caption:
        "Jasalu Rahman, son of Jamal (son of the late Baji Haji) and Zaifunnisa — welcoming loved ones to Sulthan Bathery, Wayanad.",
      captionMl:
        "പരേതനായ ബാജി ഹാജിയുടെ മകൻ ജമാലിന്റെയും സൈഫുന്നിസയുടെയും മകൻ ജസാലു റഹ്മാൻ.",
      imageUrl: "/images/groom-jasalu.jpg",
      altText:
        "Portrait of groom Jasalu Rahman in a white linen shirt beside white louvered window shutters",
      placeholderMotif: "hills",
    },
    {
      id: "bride",
      chapterLabel: "The Bride",
      title: "Rinsa Illiyas",
      titleMl: "റിൻസ ഇല്യാസ്",
      dateOrSeason: "Daughter of Illiyas & Sabira",
      caption:
        "Rinsa Illiyas, daughter of Illiyas (son of the late Abooty Haji and Sabira) — stepping forward with grace into a blessed union.",
      captionMl:
        "പരേതനായ അബൂട്ടി ഹാജിയുടെ മകൻ ഇല്യാസിന്റെയും സാബിറയുടെയും മകൾ റിൻസ ഇല്യാസ്.",
      imageUrl: "/images/bride-rinsa.jpg",
      altText:
        "Portrait of bride Rinsa Illiyas in a mustard hijab and patterned white tunic smiling outdoors beside a young plant",
      placeholderMotif: "jasmine",
    },
  ] satisfies StoryMoment[],
  hospitalityHighlights: [
    {
      id: "welcome-refreshments",
      title: "Traditional Wayanad Welcome",
      titleMl: "വയനാടൻ ആതിഥ്യ സൽക്കാരം",
      detail:
        "Warm spiced hospitality, dates, and fragrant rose water await every guest arriving at Alma Convention Centre.",
      detailMl:
        "അൽമ കൺവെൻഷൻ സെന്ററിലേക്ക് എത്തുന്ന എല്ലാ അതിഥികളെയും സ്നേഹപൂർവ്വം സ്വാഗതം ചെയ്യുന്നു.",
    },
    {
      id: "family-dining",
      title: "Thoughtful Dining & Comfort",
      titleMl: "കുടുംബ സൗഹൃദ ഭക്ഷണശാലയും വിശ്രമസൗകര്യവും",
      detail:
        "Spacious halal dining halls with dedicated family seating, elder assistance, and step-free access across the convention floor.",
      detailMl:
        "കുടുംബങ്ങൾക്കും മുതിർന്നവർക്കും സൗകര്യപ്രദമായ ഇരിപ്പിടങ്ങളും ഹലാൽ ഭക്ഷണശാലയും ഒരുക്കിയിട്ടുണ്ട്.",
    },
    {
      id: "prayer-facilities",
      title: "Prayer & Wudu Facilities",
      titleMl: "പ്രാർത്ഥനാ സൗകര്യവും വുളു സ്ഥലവും",
      detail:
        "Clean, quiet prayer areas and wudu facilities are arranged on-site for Asr, Maghrib, and Isha prayers during both gatherings.",
      detailMl:
        "രണ്ട് ദിവസങ്ങളിലും നിസ്കാരത്തിനും വുളുവിനുമുള്ള ശാന്തമായ സൗകര്യങ്ങൾ വേദിയിൽ തന്നെയുണ്ട്.",
    },
  ] satisfies HospitalityHighlight[],
  scheduleProgram: [
    {
      dayKey: "nikkah",
      label: "Day 1 · Nikkah",
      labelMl: "ദിവസം 1 · നിക്കാഹ്",
      dateHeading: "Saturday, 26 December 2026 · 4:00 PM (Asia/Kolkata)",
      dateHeadingMl: "ശനിയാഴ്ച, 26 ഡിസംബർ 2026 · വൈകുന്നേരം 4:00 (IST)",
      items: [
        {
          time: "3:30 PM",
          title: "Arrival & Warm Welcome",
          titleMl: "വരവേൽപ്പും ഒത്തുചേരലും",
          note: "Family reception at the Alma Convention Centre courtyard portico.",
          noteMl: "അൽമ കൺവെൻഷൻ സെന്റർ പൂമുഖത്ത് കുടുംബങ്ങളുടെ സ്വീകരണം.",
        },
        {
          time: "4:00 PM",
          title: "Nikkah Solemnization",
          titleMl: "നിക്കാഹ് കർമ്മം",
          note: "Sacred vows and elders' prayers in the golden-hour hall.",
          noteMl: "മുതിർന്നവരുടെ പ്രാർത്ഥനയോടും അനുഗ്രഹത്തോടും കൂടിയ നിക്കാഹ് ചടങ്ങ്.",
        },
        {
          time: "6:15 PM",
          title: "Maghrib Prayer & Evening Hospitality",
          titleMl: "മഗ്‌രിബ് നിസ്കാരവും സായാഹ്ന സൽക്കാരവും",
          note: "Evening refreshments and warm Malabar hospitality following Maghrib.",
          noteMl: "മഗ്‌രിബ് നിസ്കാരത്തിന് ശേഷം സായാഹ്ന സൽക്കാരം.",
        },
      ],
    },
    {
      dayKey: "wedding",
      label: "Day 2 · Wedding",
      labelMl: "ദിവസം 2 · വിവാഹ വിരുന്ന്",
      dateHeading: "Sunday, 27 December 2026 · 6:00 PM (Asia/Kolkata)",
      dateHeadingMl: "ഞായറാഴ്ച, 27 ഡിസംബർ 2026 · വൈകുന്നേരം 6:00 (IST)",
      items: [
        {
          time: "6:00 PM",
          title: "Evening Reception Begins",
          titleMl: "സായാഹ്ന സ്വീകരണ ആരംഭം",
          note: "Lantern-lit welcome with both families at Alma Convention Centre.",
          noteMl: "ഇരു കുടുംബങ്ങളുടെയും സ്നേഹപൂർവ്വമായ വരവേൽപ്പ്.",
        },
        {
          time: "7:00 PM",
          title: "Evening Hospitality & Gathering",
          titleMl: "വിവാഹ വിരുന്നും ഒത്തുചേരലും",
          note: "Shared celebration, warm conversations, and dinner hospitality.",
          noteMl: "ബന്ധുക്കളും സുഹൃത്തുക്കളും ഒന്നിക്കുന്ന സ്നേഹസൽക്കാരം.",
        },
      ],
    },
    {
      dayKey: "wayanad",
      label: "Wayanad Guide",
      labelMl: "വയനാട് യാത്രാ വിവരങ്ങൾ",
      dateHeading: "Sulthan Bathery, Wayanad · December Weather & Notes",
      dateHeadingMl: "സുൽത്താൻ ബത്തേരി, വയനാട് · യാത്രാ സൗകര്യങ്ങൾ",
      items: [
        {
          time: "Climate",
          title: "Cool Highland Evenings (17–23 °C)",
          titleMl: "തണുത്ത സായാഹ്നങ്ങൾ (17–23 °C)",
          note: "A light shawl or layer is recommended for the evening courtyard breeze.",
          noteMl: "വൈകുന്നേരത്തെ തണുപ്പിന് അനുയോജ്യമായ വസ്ത്രധാരണം തിരഞ്ഞെടുക്കുക.",
        },
        {
          time: "Arrival",
          title: "Parking & Accessibility",
          titleMl: "പാർക്കിംഗും പ്രവേശന സൗകര്യവും",
          note: "Dedicated forecourt drop-off and on-site parking along Ooty Road, Nambikolly.",
          noteMl: "ഊട്ടി റോഡ് നമ്പിക്കൊല്ലിയിൽ വാഹന പാർക്കിംഗ് സൗകര്യം ലഭ്യമാണ്.",
        },
      ],
    },
  ] satisfies ScheduleProgramItem[],
  familyEldersNote:
    "Remembering our late grandfathers Baji Haji and Abooty Haji with love and prayers, as Jamal & Zaifunnisa and Illiyas & Sabira warmly welcome your presence.",
  familyEldersNoteMl:
    "മൺമറഞ്ഞുപോയ മുത്തച്ഛന്മാരായ ബാജി ഹാജിയെയും അബൂട്ടി ഹാജിയെയും പ്രാർത്ഥനയോടെ സ്മരിച്ചുകൊണ്ട് ജമാൽ & സൈഫുന്നിസയും ഇല്യാസ് & സാബിറയും നിങ്ങളെ സ്നേഹപൂർവ്വം സ്വാഗതം ചെയ്യുന്നു.",
};
