export type SupportedLocale = "en" | "ml";

export interface UiDictionary {
  languageName: string;
  nav: {
    chapters: string;
    soundOn: string;
    soundOff: string;
    reducedMotionOn: string;
    reducedMotionOff: string;
    languageLabel: string;
    arabicPreviewOn: string;
    arabicPreviewOff: string;
  };
  ch1: {
    scrollPrompt: string;
    preparingWorld: string;
  };
  ch2: {
    heading: string;
    scrollCue: string;
  };
  ch3: {
    heading: string;
  };
  ch4: {
    heading: string;
    subtitle: string;
    traceHint: string;
    lanternHint: string;
    progressLabel: string;
  };
  ch5: {
    heading: string;
    subtitle: string;
    groomScrollHeading: string;
    brideScrollHeading: string;
    unrollButton: string;
    fullyUnrolled: string;
  };
  ch6: {
    heading: string;
    subtitle: string;
    openGallery: string;
    prevMoment: string;
    nextMoment: string;
    closeGallery: string;
    standInLabel: string;
  };
  ch7: {
    heading: string;
    subtitle: string;
    tapHint: string;
    countdownTitle: string;
    celebrationArrived: string;
    addGoogle: string;
    downloadIcs: string;
  };
  ch8: {
    heading: string;
    subtitle: string;
    flipToDetails: string;
    flipToFront: string;
    swatchConfirmNote: string;
  };
  ch9: {
    heading: string;
    subtitle: string;
    rotateLeft: string;
    rotateRight: string;
    directions: string;
    callFamily: string;
    whatsappFamily: string;
    travelNotes: string;
  };
  ch10: {
    heading: string;
    subtitle: string;
    lightLamps: string;
    lampsLitLabel: string;
    resetLamps: string;
  };
  ch11: {
    heading: string;
    subtitle: string;
    lanternNote: string;
  };
  ch12: {
    heading: string;
    subtitle: string;
    scatterPetal: string;
    petalsSessionLabel: string;
    copyInvite: string;
    copiedInvite: string;
    eldersTitle: string;
  };
  ch13: {
    heading: string;
    subtitle: string;
    lightFirstLantern: string;
    lanternsLitLabel: string;
    withRegardsPrefix: string;
    returnToMosque: string;
    credits: string;
  };
}

export const DICTIONARY: Record<SupportedLocale, UiDictionary> = {
  en: {
    languageName: "English",
    nav: {
      chapters: "Chapters",
      soundOn: "Sound On",
      soundOff: "Sound Off",
      reducedMotionOn: "Gentle Motion",
      reducedMotionOff: "Full Motion",
      languageLabel: "മലയാളം",
      arabicPreviewOn: "Hide Sample Arabic",
      arabicPreviewOff: "Preview Arabic Text",
    },
    ch1: {
      scrollPrompt: "Scroll down to view the invitation",
      preparingWorld: "Preparing the Wayanad dawn view…",
    },
    ch2: {
      heading: "Arrival at the Mosque",
      scrollCue: "Keep scrolling to ascend the minaret",
    },
    ch3: {
      heading: "Above the Tiered Roofs",
    },
    ch4: {
      heading: "The Threshold",
      subtitle:
        "Trace the stone floor or scroll forward to open the carved teak doors into the hall.",
      traceHint: "Tap or trace floor pattern",
      lanternHint: "Brush or tap lanterns to chime",
      progressLabel: "Doors & Girih Reveal",
    },
    ch5: {
      heading: "The Prayer Hall",
      subtitle:
        "Move gently across the teak colonnade toward the rehal and family scrolls.",
      groomScrollHeading: "Groom's Family",
      brideScrollHeading: "Bride's Family",
      unrollButton: "Unroll Family Scrolls",
      fullyUnrolled: "Both family scrolls revealed",
    },
    ch6: {
      heading: "Our Story",
      subtitle:
        "Moments suspended along the sunlit courtyard arcade—drag frames to sway or open the gallery.",
      openGallery: "Open Gallery at This Moment",
      prevMoment: "Previous",
      nextMoment: "Next",
      closeGallery: "Close",
      standInLabel: "Couple Photo Stand-in (To be supplied)",
    },
    ch7: {
      heading: "The Nikkah",
      subtitle:
        "Illuminate all five glass panes of the brass lantern to reveal each sacred Nikkah detail.",
      tapHint: "Tap or hover the lantern panels (or continue scrolling)",
      countdownTitle: "Countdown to Nikkah (Asia/Kolkata)",
      celebrationArrived: "The blessed Nikkah hour has arrived.",
      addGoogle: "Google Calendar",
      downloadIcs: "Download .ics",
    },
    ch8: {
      heading: "The Celebrations",
      subtitle:
        "Select a celebration to softly tint the courtyard and flip for dress code & venue details.",
      flipToDetails: "View Venue & Dress Code",
      flipToFront: "Back to Schedule",
      swatchConfirmNote: "Suggested palette (to be confirmed by families)",
    },
    ch9: {
      heading: "The Venue",
      subtitle:
        "Rotate the Alma Convention Center diorama to preview the approach from Ooty Road.",
      rotateLeft: "Rotate Left",
      rotateRight: "Rotate Right",
      directions: "Directions",
      callFamily: "Call Family",
      whatsappFamily: "WhatsApp",
      travelNotes: "Travel & Arrival Notes",
    },
    ch10: {
      heading: "Malabar Hospitality",
      subtitle:
        "Warm welcomes, quiet prayer spaces, and generous family dining across both days at Alma Convention Centre.",
      lightLamps: "Kindle Hospitality Lamp",
      lampsLitLabel: "Hospitality Lamps Lit",
      resetLamps: "Dim Lamps",
    },
    ch11: {
      heading: "Schedule & Etiquette",
      subtitle:
        "Explore the gathering times for Nikkah and Wedding along with Wayanad visitor notes.",
      lanternNote: "Two Celebration Days Illuminated",
    },
    ch12: {
      heading: "Family & Keepsake",
      subtitle:
        "Tap or drag across the garden pool to drift rose petals onto the water, or save a keepsake invitation link.",
      scatterPetal: "Drift Rose Petals",
      petalsSessionLabel: "Petals Drifting on Pool",
      copyInvite: "Copy Invitation Link",
      copiedInvite: "Invitation Link Copied",
      eldersTitle: "With Gratitude & Prayers",
    },
    ch13: {
      heading: "A Thousand Lanterns",
      subtitle:
        "Kindle the foreground fanous lantern to send a wave of light across the night garden.",
      lightFirstLantern: "Light the First Lantern",
      lanternsLitLabel: "Courtyard Lanterns Lit",
      withRegardsPrefix: "With regards:",
      returnToMosque: "Return to the Mosque",
      credits:
        "Handcrafted for the families of Jasalu & Rinsa · Wayanad, Kerala · December 2026",
    },
  },
  ml: {
    languageName: "മലയാളം",
    nav: {
      chapters: "അധ്യായങ്ങൾ",
      soundOn: "ശബ്ദം ഓൺ",
      soundOff: "ശബ്ദം ഓഫ്",
      reducedMotionOn: "ലളിത ചലനം",
      reducedMotionOff: "പൂർണ്ണ ചലനം",
      languageLabel: "English",
      arabicPreviewOn: "അറബിക് മാതൃക മറയ്ക്കുക",
      arabicPreviewOff: "അറബിക് മാതൃക കാണുക",
    },
    ch1: {
      scrollPrompt: "കാണാൻ താഴേക്ക് സ്ക്രോൾ ചെയ്യുക",
      preparingWorld: "വയനാടൻ പ്രഭാത ദൃശ്യം ഒരുങ്ങുന്നു…",
    },
    ch2: {
      heading: "പള്ളിമുറ്റത്തേക്കുള്ള വരവ്",
      scrollCue: "മിനാരം കാണാൻ തുടർന്നും സ്ക്രോൾ ചെയ്യുക",
    },
    ch3: {
      heading: "തട്ടുകളുള്ള മേൽക്കൂരകൾക്ക് മുകളിലൂടെ",
    },
    ch4: {
      heading: "പൂമുഖ വാതിൽ",
      subtitle:
        "തറയിലെ ജ്യാമിതീയ ചിത്രപ്പണികൾ തെളിയാനും തേക്ക് വാതിലുകൾ തുറക്കാനും സ്ക്രോൾ ചെയ്യുക.",
      traceHint: "ചിത്രപ്പണിയിൽ തൊടുക",
      lanternHint: "റാന്തലുകളിൽ തൊട്ടാൽ മണിമുഴക്കം",
      progressLabel: "വാതിൽ തുറക്കൽ",
    },
    ch5: {
      heading: "പ്രാർത്ഥനാ മണ്ഡപം",
      subtitle:
        "തേക്ക് തൂണുകൾക്കിടയിലൂടെ റഹലിലേക്കും കുടുംബ ചുരുളുകളിലേക്കും നീങ്ങുക.",
      groomScrollHeading: "വരന്റെ കുടുംബം",
      brideScrollHeading: "വധുവിന്റെ കുടുംബം",
      unrollButton: "കുടുംബ ചുരുളുകൾ തുറക്കുക",
      fullyUnrolled: "രണ്ട് കുടുംബങ്ങളുടെയും വിവരങ്ങൾ തുറന്നു",
    },
    ch6: {
      heading: "ഞങ്ങളുടെ കഥ",
      subtitle:
        "മുറ്റത്തെ കമാനങ്ങൾക്കിടയിൽ തൂങ്ങുന്ന ഓർമ്മകൾ — ചിത്രങ്ങൾ കാണാൻ ഗാലറി തുറക്കുക.",
      openGallery: "ഗാലറി തുറക്കുക",
      prevMoment: "മുൻപത്തേത്",
      nextMoment: "അടുത്തത്",
      closeGallery: "അടയ്ക്കുക",
      standInLabel: "ചിത്രത്തിന്റെ മാതൃക (കുടുംബം നൽകാനുള്ളത്)",
    },
    ch7: {
      heading: "നിക്കാഹ്",
      subtitle:
        "നിക്കാഹിന്റെ അഞ്ച് പ്രധാന വിവരങ്ങൾ കാണാൻ പിച്ചള റാന്തലിലെ അഞ്ച് വിളക്കുകൾ തെളിക്കുക.",
      tapHint: "റാന്തലിൽ തൊടുക അല്ലെങ്കിൽ സ്ക്രോൾ ചെയ്യുക",
      countdownTitle: "നിക്കാഹിലേക്കുള്ള കൗണ്ട്ഡൗൺ (IST)",
      celebrationArrived: "ശുഭമുഹൂർത്തം എത്തിച്ചേർന്നു.",
      addGoogle: "Google കലണ്ടർ",
      downloadIcs: ".ics ഡൗൺലോഡ്",
    },
    ch8: {
      heading: "ആഘോഷങ്ങൾ",
      subtitle:
        "വേദിയും വസ്ത്രധാരണവും കാണാൻ കാർഡ് മറിച്ചുനോക്കുക.",
      flipToDetails: "വേദിയും മറ്റു വിവരങ്ങളും",
      flipToFront: "സമയക്രമം കാണുക",
      swatchConfirmNote: "നിറങ്ങൾ (കുടുംബത്തിന്റെ സ്ഥിരീകരണത്തിന് വിധേയം)",
    },
    ch9: {
      heading: "വിവാഹ വേദി",
      subtitle:
        "അൽമ കൺവെൻഷൻ സെന്ററിന്റെ മാതൃക തിരിച്ചുനോക്കുക.",
      rotateLeft: "ഇടത്തോട്ട് തിരിക്കുക",
      rotateRight: "വലത്തോട്ട് തിരിക്കുക",
      directions: "വഴികാട്ടി",
      callFamily: "വിളിക്കുക",
      whatsappFamily: "വാട്സ്ആപ്പ്",
      travelNotes: "യാത്രാ വിവരങ്ങൾ",
    },
    ch10: {
      heading: "മലബാർ ആതിഥ്യം",
      subtitle:
        "അൽമ കൺവെൻഷൻ സെന്ററിലെ സ്നേഹോജ്ജ്വലമായ വരവേൽപ്പും അതിഥി സൗകര്യങ്ങളും.",
      lightLamps: "സൽക്കാര വിളക്ക് തെളിക്കുക",
      lampsLitLabel: "തെളിഞ്ഞ വിളക്കുകൾ",
      resetLamps: "വിളക്കുകൾ അണയ്ക്കുക",
    },
    ch11: {
      heading: "സമയക്രമവും മാർഗ്ഗനിർദ്ദേശങ്ങളും",
      subtitle:
        "നിക്കാഹ്, വിവാഹ വിരുന്ന് സമയക്രമങ്ങളും വയനാട് യാത്രാ കുറിപ്പുകളും.",
      lanternNote: "രണ്ട് ആഘോഷ ദിനങ്ങളുടെ വിളക്കുകൾ",
    },
    ch12: {
      heading: "കുടുംബ സ്നേഹവും ഓർമ്മക്കുറിപ്പും",
      subtitle:
        "കുളത്തിലേക്ക് റോസാദളങ്ങൾ വിതറുക അല്ലെങ്കിൽ ക്ഷണക്കത്ത് ലിങ്ക് പകർത്തുക.",
      scatterPetal: "റോസാദളങ്ങൾ വിതറുക",
      petalsSessionLabel: "കുളത്തിൽ ഒഴുകുന്ന ദളങ്ങൾ",
      copyInvite: "ക്ഷണക്കത്ത് ലിങ്ക് പകർത്തുക",
      copiedInvite: "ലിങ്ക് പകർത്തി",
      eldersTitle: "നന്ദിയോടും പ്രാർത്ഥനയോടും",
    },
    ch13: {
      heading: "ആയിരം റാന്തലുകൾ",
      subtitle:
        "രാത്രി മുറ്റം പ്രകാശപൂരിതമാക്കാൻ ആദ്യത്തെ ഫാനൂസ് റാന്തൽ തെളിക്കുക.",
      lightFirstLantern: "ആദ്യ റാന്തൽ തെളിക്കുക",
      lanternsLitLabel: "തെളിഞ്ഞ റാന്തലുകൾ",
      withRegardsPrefix: "സ്നേഹപൂർവ്വം:",
      returnToMosque: "പള്ളിയിലേക്ക് മടങ്ങുക",
      credits:
        "ജസാലു & റിൻസ കുടുംബങ്ങളുടെ സ്നേഹക്ഷണം · വയനാട്, കേരളം · ഡിസംബർ 2026",
    },
  },
};
