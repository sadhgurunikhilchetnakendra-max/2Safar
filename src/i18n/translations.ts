import type {
  BudgetStatus,
  DayStop,
  Language,
  PlaceKind,
  TabId,
  TransportMode,
  TravelStyle,
} from '../types.js';

export const DEFAULT_LANGUAGE: Language = 'hi';

export const LANGUAGE_OPTIONS: { id: Language; label: string; htmlLang: string }[] = [
  { id: 'hi', label: 'हिन्दी', htmlLang: 'hi' },
  { id: 'hinglish', label: 'Hinglish', htmlLang: 'hi-Latn' },
  { id: 'en', label: 'English', htmlLang: 'en' },
];

export interface Strings {
  pageTitle: string;
  tagline: string;
  approx: string;
  perPerson: string;
  selected: string;
  home: {
    headline: string;
    subtitle: string;
    cardAria: string;
    submit: string;
    disclaimerPrefix: string;
    disclaimerMid: string;
    disclaimerOr: string;
    disclaimerSuffix: string;
  };
  form: {
    from: string;
    to: string;
    fromPlaceholder: string;
    toPlaceholder: string;
    travelers: string;
    travelerOne: string;
    travelerMany: string;
    budgetLabel: string;
    budgetPlaceholder: string;
    budgetHint: string;
    days: string;
    dayOne: string;
    dayMany: string;
    nightOne: string;
    nightMany: string;
    nightsForCosting: string;
    styleLabel: string;
    styleNote: string;
    building: string;
    errFrom: string;
    errTo: string;
    errSamePlace: string;
    errBudget: string;
    errGeneral: string;
  };
  location: {
    searching: string;
    loadError: string;
    empty: string;
    useTyped: (text: string) => string;
    useTypedHint: string;
    suggestionsAria: (label: string) => string;
    indiaFallback: string;
  };
  loading: {
    title: string;
    subtitle: string;
    note: string;
    steps: (from: string, to: string) => string[];
  };
  fallback: {
    eyebrow: string;
    defaultTitle: string;
    defaultReason: string;
    newSearch: string;
    route: string;
    trip: string;
    target: string;
    retry: string;
    retrying: string;
    editDetails: string;
    checkLiveTitle: string;
    checkLiveSubtitle: string;
    technicalDetails: string;
    status: string;
    reason: string;
    noDetail: string;
    footer: string;
    badResponseReason: string;
    networkErrorReason: string;
  };
  dashboard: {
    copySummary: string;
    copyShort: string;
    copied: string;
    failed: string;
    printPdf: string;
    pdfShort: string;
    editSearch: string;
    editShort: string;
    close: string;
    estimatedBadge: string;
    groundedBadge: string;
    groundedNoUrlsBadge: string;
    cachedChip: string;
    yourPlan: string;
    targetPerPerson: string;
    approxKm: string;
    bestTime: string;
    openQuickLinks: string;
    editTitle: string;
    editSubtitle: string;
    updatePlan: string;
    perPersonApprox: string;
    group: string;
    finalBudgetBtn: string;
    nearbySuffix: string;
    langMismatchNotice: (planLangLabel: string, currentLangLabel: string) => string;
    regenerateInLang: (currentLangLabel: string) => string;
  };
  tabs: Record<TabId, string>;
  styles: Record<TravelStyle, string>;
  status: Record<BudgetStatus['label'], string>;
  placeKinds: Record<PlaceKind, string>;
  modes: Record<TransportMode, string>;
  periods: Record<DayStop['period'], string>;
  stayNames: Record<string, string>;
  checklistTitles: Record<string, string>;
  foodTiers: { label: string; hint: string }[];
  localTiers: { label: string; hint: string }[];
  cost: {
    eyebrow: string;
    title: string;
    subtitle: string;
    budgetOption: string;
    transportMethod: string;
    stayOption: string;
    ownVehicleOption: string;
    noStayOption: string;
    roundTrip: string;
    perRoomNight: string;
    selectorNote: string;
    styleScaleHint: string;
    estimatedPerPerson: string;
    groupTotalFor: string;
    onTarget: string;
    underTarget: (amt: string) => string;
    overTarget: (amt: string) => string;
    targetLabel: string;
    styleSuffix: string;
    compareTransport: string;
    compareSubtitle: string;
    fastest: string;
    bestValue: string;
    oneWayPerPerson: string;
    ownVehicleBanner: (amt: string) => string;
    whereMoneyGoes: string;
    perPersonWithBuffer: (pct: number) => string;
    allInclusive: string;
    noCosts: string;
    itemisedTitle: string;
    itemisedSubtitle: string;
    colItem: string;
    colCalc: string;
    colAmount: string;
    rowTransport: string;
    rowTransportSub: string;
    rowStay: string;
    rowStaySub: string;
    rowFood: string;
    rowLocal: string;
    rowEntries: string;
    rowSubtotal: string;
    rowSubtotalSub: string;
    rowBuffer: string;
    rowTotalPerPerson: string;
    rowTotalPerPersonSub: string;
    rowGroupTotal: string;
    noStaySelected: string;
    noRouteSelected: string;
    approxOneWayFare: string;
    roomSharingNote: (rooms: number, travelers: number, foodLabel: string, mult: number) => string;
    timingSnapshot: string;
    ownVehicleTiming: (km: number) => string;
    suggestedCorridor: string;
    firstMorningSlot: string;
    fullTimetables: string;
    notice: string;
  };
  routes: {
    eyebrow: string;
    title: string;
    subtitle: (from: string, to: string) => string;
    all: string;
    filterNote: (mode: string) => string;
    travelTimeApprox: string;
    whyThisTime: string;
    corridor: string;
    departureWindowsFrom: string;
    approxTimes: string;
    arrivalNote: string;
    afterArrive: string;
    fareBreakdown: string;
    perPersonOneWayRound: string;
    oneWayTotal: string;
    roundTripX2: string;
    footerNote: string;
    selectedInCost: string;
    useThisRoute: string;
    inYourBudget: string;
    notice: string;
  };
  itinerary: {
    eyebrow: string;
    title: string;
    subtitle: (days: number) => string;
    dayPrefix: string;
    pacing: string;
    mealHint: string;
    tip: string;
    notice: string;
  };
  gems: {
    eyebrow: string;
    title: string;
    subtitle: (place: string) => string;
    spotsTitle: string;
    spotsSubtitle: string;
    offbeatChip: string;
    emptySpotsTitle: string;
    emptySpotsText: string;
    foodTitle: string;
    foodSubtitle: string;
    mustTry: string;
    veg: string;
    vegNonVeg: string;
    jain: string;
    familyFriendly: string;
    emptyFoodTitle: string;
    emptyFoodText: string;
    notice: string;
  };
  nearby: {
    eyebrow: string;
    title: string;
    subtitle: string;
    totalLength: string;
    noNearbyYet: string;
    perPersonTotal: string;
    inclBuffer: (pct: number) => string;
    groupTotal: string;
    forWholeGroup: string;
    dayAdded: string;
    kmAway: (km: number) => string;
    nearbyLabel: string;
    extraCostTitle: string;
    stay: string;
    food: string;
    localTransport: string;
    entry: string;
    dayTotal: string;
    removeBtn: string;
    addBtn: string;
    emptyTitle: string;
    emptyText: string;
    notice: string;
  };
  stay: {
    eyebrow: string;
    title: string;
    subtitle: string;
    sampleDatesNote: (checkIn: string, checkOut: string, travelers: number) => string;
    roomOne: string;
    roomMany: string;
    googleHotels: string;
    mapsStays: string;
    tapToChoose: string;
    roomRateApprox: string;
    perRoomPerNight: string;
    yourShare: (amt: string, nights: number) => string;
    bestFor: string;
    ratingCheck: string;
    bookingNote: string;
    noStayTitle: string;
    noStayDesc: string;
    notice: string;
  };
  guides: {
    eyebrow: string;
    title: string;
    subtitle: string;
    verifiedTitle: string;
    verifiedSubtitle: string;
    groundedChip: string;
    openLiveSource: string;
    openFreshTitle: string;
    noInventedChip: string;
    openFreshEstimated: string;
    openFreshNoUrls: string;
    openFreshCommon: string;
    checklistTitle: string;
    checklistSubtitle: string;
    officialTitle: string;
    officialSubtitle: string;
    notice: string;
  };
  final: {
    eyebrow: string;
    title: string;
    subtitle: string;
    quickCombos: string;
    quickCombosSub: string;
    presets: {
      lowest: { label: string; hint: string };
      gov_premium: { label: string; hint: string };
      train_auto: { label: string; hint: string };
      own_vehicle: { label: string; hint: string };
    };
    step1Title: string;
    step1Sub: string;
    ownVehicleTitle: string;
    builtInCalc: string;
    ownVehicleMeta: (km: number, travelers: number) => string;
    estimatedShare: string;
    calcTitle: string;
    calcDesc: string;
    fieldDistance: string;
    fieldFuel: string;
    fieldMileage: string;
    fieldTolls: string;
    fieldParking: string;
    step2Title: string;
    step2Sub: (rooms: number, travelers: number, nights: number) => string;
    noStayChip: string;
    noStayCardTitle: string;
    noStayCardDesc: string;
    step3Title: string;
    step4Title: string;
    step5Title: string;
    step5Sub: string;
    currentBuffer: (pp: string, grp: string) => string;
    allocationTitle: string;
    allocationSub: string;
    byCategoryTitle: string;
    noCosts: string;
    receiptTitle: string;
    totalPerPerson: string;
    groupTotalLabel: string;
    exactTarget: string;
    underTarget: (amt: string) => string;
    overTarget: (amt: string) => string;
    copySummary: string;
    summaryCopied: string;
    copyFailedHint: string;
    copyHint: string;
    notice: string;
  };
  links: {
    youtubeLabel: string;
    youtubeNote: string;
    googleGuidesLabel: string;
    googleGuidesNote: string;
    mapsReviewsLabel: string;
    mapsReviewsNote: string;
    mapsRouteLabel: string;
    mapsRouteNote: string;
    redBusLabel: string;
    redBusNote: string;
    irctcLabel: string;
    irctcNote: string;
    ntesLabel: string;
    ntesNote: string;
  };
}

const hi: Strings = {
  pageTitle: 'SafarEasy — आपकी भारतीय यात्रा का एक शांत प्लान',
  tagline: 'एक शांत प्लान',
  approx: 'लगभग',
  perPerson: 'प्रति व्यक्ति',
  selected: 'चुना गया',
  home: {
    headline: 'अपनी अगली भारतीय यात्रा का एक शांत प्लान।',
    subtitle: 'बस पाँच जानकारी भरें। हम रूट, ठहरना, खाना और खर्च सब एक साफ़ प्लान में दिखाएँगे।',
    cardAria: 'यात्रा का विवरण',
    submit: 'मेरा प्लान बनाएँ',
    disclaimerPrefix: 'सभी किराए, समय और दरें योजना के लिए लगभग ₹ अनुमान हैं। बुकिंग से पहले लाइव जानकारी',
    disclaimerMid: ',',
    disclaimerOr: 'या',
    disclaimerSuffix: 'पर ज़रूर जाँच लें।',
  },
  form: {
    from: 'कहाँ से (From)',
    to: 'कहाँ तक (To)',
    fromPlaceholder: 'शुरुआती शहर, कस्बा या स्टेशन',
    toPlaceholder: 'मंज़िल शहर, कस्बा या मंदिर',
    travelers: 'कितने लोग',
    travelerOne: 'यात्री',
    travelerMany: 'यात्री',
    budgetLabel: 'प्रति व्यक्ति बजट (₹ में)',
    budgetPlaceholder: 'जैसे 8000',
    budgetHint: '₹500 – ₹5,00,000 प्रति व्यक्ति',
    days: 'दिन',
    dayOne: 'दिन',
    dayMany: 'दिन',
    nightOne: 'रात',
    nightMany: 'रातें',
    nightsForCosting: 'खर्च के लिए',
    styleLabel: 'यात्रा का स्टाइल',
    styleNote: 'स्टाइल केवल खाना, लोकल सफ़र और एंट्री फीस पर लागू होता है। ट्रांसपोर्ट और होटल आपके चुने हुए विकल्प से जुड़ते हैं।',
    building: 'आपका प्लान बन रहा है…',
    errFrom: 'शुरुआती शहर, कस्बा, स्टेशन या मंदिर लिखें।',
    errTo: 'मंज़िल शहर, कस्बा, स्टेशन या मंदिर लिखें।',
    errSamePlace: 'मंज़िल शुरुआती जगह से अलग होनी चाहिए।',
    errBudget: 'प्रति व्यक्ति बजट ₹500 से ₹5,00,000 के बीच रखें।',
    errGeneral: 'कृपया यात्रा की जानकारी जाँचकर फिर से कोशिश करें।',
  },
  location: {
    searching: 'भारतीय शहर, कस्बे, मंदिर और स्टेशन खोजे जा रहे हैं…',
    loadError: 'अभी लाइव सुझाव लोड नहीं हो सके। आप नाम टाइप करके आगे बढ़ सकते हैं।',
    empty: 'लाइव लिस्ट में कोई मैच नहीं मिला। नीचे अपना लिखा नाम चुनें — कोई भी जगह मान्य है।',
    useTyped: (text) => `“${text}” इस्तेमाल करें`,
    useTypedHint: 'लिस्ट में नहीं है? अपनी स्पेलिंग से आगे बढ़ें।',
    suggestionsAria: (label) => `${label} के सुझाव`,
    indiaFallback: 'भारत',
  },
  loading: {
    title: 'एक शांत प्लान तैयार हो रहा है…',
    subtitle: 'यह लगभग अनुमान पर आधारित है।',
    note: 'इसमें कुछ सेकंड लग सकते हैं। SafarEasy पहले लाइव वेब सोर्स खोजता है, फिर तेज़ AI अनुमान बनाता है।',
    steps: (from, to) => [
      `${from} से ${to} का रास्ता मैप किया जा रहा है`,
      'बस, ट्रेन, कैब और ऑटो के विकल्प मिलाए जा रहे हैं',
      'लोकल खाने और ठहरने के साथ आसान डे-बाय-डे प्लान बन रहा है',
      'पूरे बजट का सही हिसाब लगाया जा रहा है',
    ],
  },
  fallback: {
    eyebrow: 'प्लान तैयार नहीं हुआ',
    defaultTitle: 'अभी आपका प्लान नहीं बन सका',
    defaultReason: 'AI प्लानर अभी यह प्लान पूरा नहीं कर पाया। नीचे दिए गए लाइव लिंक काम कर रहे हैं।',
    newSearch: 'नई खोज',
    route: 'रूट',
    trip: 'यात्रा',
    target: 'लक्ष्य बजट',
    retry: 'फिर कोशिश करें',
    retrying: 'कोशिश जारी…',
    editDetails: 'डिटेल्स बदलें',
    checkLiveTitle: 'लाइव जानकारी खुद जाँचें',
    checkLiveSubtitle: 'ये वन-क्लिक लिंक इस रूट के लिए असली सर्च और बुकिंग पेज खोलते हैं। ये AI पर निर्भर नहीं हैं।',
    technicalDetails: 'तकनीकी जानकारी',
    status: 'स्थिति',
    reason: 'कारण',
    noDetail: 'कोई अतिरिक्त जानकारी नहीं मिली।',
    footer: 'SafarEasy कभी भी लाइव सीट संख्या, रूम उपलब्धता, व्लॉग नाम या तारीख़ें गढ़ता नहीं है। जब लाइव सोर्स न हों, तो साफ़ बताता है।',
    badResponseReason: 'प्लानर सर्वर से अनपेक्षित जवाब मिला। कृपया कुछ देर में फिर कोशिश करें या नीचे के लाइव लिंक देखें।',
    networkErrorReason: 'आपका ब्राउज़र SafarEasy सर्वर से जुड़ नहीं पाया। इंटरनेट कनेक्शन जाँचें या नीचे के लाइव लिंक देखें।',
  },
  dashboard: {
    copySummary: 'WhatsApp समरी कॉपी करें',
    copyShort: 'कॉपी',
    copied: 'कॉपी हो गया!',
    failed: 'कॉपी नहीं हुआ',
    printPdf: 'प्रिंट / PDF सेव करें',
    pdfShort: 'PDF',
    editSearch: 'खोज बदलें',
    editShort: 'बदलें',
    close: 'बंद करें',
    estimatedBadge: 'AI का अनुमान — लाइव जानकारी के लिए नीचे लिंक जाँचें',
    groundedBadge: 'लाइव वेब सोर्स के साथ AI प्लान — किराया व समय फिर भी जाँचें',
    groundedNoUrlsBadge: 'सर्च स्टेप पूरा हुआ — लाइव URL नहीं मिले; विवरण जाँच लें',
    cachedChip: '15 मिनट कैश्ड',
    yourPlan: 'आपका शांत प्लान',
    targetPerPerson: 'लक्ष्य / व्यक्ति',
    approxKm: 'किमी लगभग',
    bestTime: 'सही समय:',
    openQuickLinks: 'क्विक लिंक खोलें',
    editTitle: 'खोज बदलें',
    editSubtitle: 'पाँच में से कोई भी जानकारी बदलें। अपडेट करने पर नया प्लान बनेगा और बजट चयन रीसेट होंगे।',
    updatePlan: 'प्लान अपडेट करें',
    perPersonApprox: 'प्रति व्यक्ति · लगभग',
    group: 'ग्रुप',
    finalBudgetBtn: 'फ़ाइनल बजट',
    nearbySuffix: 'आसपास',
    langMismatchNotice: (planLang, currentLang) =>
      `यह प्लान अभी ${planLang} में बना है। पूरा कंटेंट ${currentLang} में देखने के लिए प्लान दोबारा बनाएँ।`,
    regenerateInLang: (currentLang) => `${currentLang} में प्लान बनाएँ`,
  },
  tabs: {
    cost: 'खर्च',
    routes: 'रूट व समय',
    itinerary: 'यात्रा प्लान',
    gems: 'ख़ास जगहें',
    nearby: '+1 दिन',
    stay: 'ठहरना',
    guides: 'व्लॉग्स',
    final: 'फ़ाइनल बजट',
  },
  styles: {
    Budget: 'बजट',
    Balanced: 'संतुलित',
    Comfort: 'आरामदायक',
  },
  status: {
    'Within budget': 'बजट के अंदर',
    'Slightly over': 'थोड़ा ऊपर',
    'Over budget': 'बजट से बाहर',
  },
  placeKinds: {
    City: 'शहर',
    Town: 'कस्बा',
    Village: 'गाँव',
    Temple: 'मंदिर',
    Station: 'स्टेशन',
    Airport: 'एयरपोर्ट',
  },
  modes: {
    gov_bus: 'सरकारी बस',
    private_bus: 'प्राइवेट बस',
    cab_bus: 'कैब + बस',
    train: 'ट्रेन',
    auto: 'ऑटो / शेयर्ड',
    road: 'कैब / ड्राइव',
    flight: 'फ़्लाइट',
  },
  periods: {
    Morning: 'सुबह',
    Afternoon: 'दोपहर',
    Evening: 'शाम',
  },
  stayNames: {
    Budget: 'बजट',
    'Mid-Range': 'मिड-रेंज',
    Comfort: 'कम्फ़र्ट',
  },
  checklistTitles: {
    'Packing & weather': 'पैकिंग और मौसम',
    'Local tips & scams': 'लोकल टिप्स और सावधानी',
    'Tickets & darshan': 'टिकट और दर्शन',
  },
  foodTiers: [
    { label: 'मिनिमल', hint: 'घर का खाना, फल, चाय' },
    { label: 'बेसिक', hint: 'लोकल ढाबा / कैंटीन' },
    { label: 'स्टैंडर्ड', hint: 'वेज थाली / साधारण कैफ़े' },
    { label: 'कम्फ़र्ट', hint: 'AC डाइनिंग / अतिरिक्त स्नैक्स' },
  ],
  localTiers: [
    { label: 'पैदल', hint: 'छोटी दूरी; कोई लोकल किराया नहीं' },
    { label: 'शेयर्ड ऑटो / बस', hint: 'शेयर्ड ऑटो और सिटी बस' },
    { label: 'ऑटो / लोकल कैब', hint: 'ज़रूरी जगहों के लिए ऑटो या कैब' },
    { label: 'पूरे दिन की प्राइवेट कैब', hint: 'पूरे दिन आपके साथ कैब' },
  ],
  cost: {
    eyebrow: 'खर्च अनुमान',
    title: 'पूरा खर्च देखें, फिर अपने हिसाब से सेट करें।',
    subtitle: 'स्टाइल, रूट और ठहरने का विकल्प चुनें। सभी किराए, रूम रेट और दैनिक खर्च लगभग अनुमान हैं।',
    budgetOption: 'बजट विकल्प',
    transportMethod: 'ट्रांसपोर्ट / रूट',
    stayOption: 'होटल / ठहरने का विकल्प',
    ownVehicleOption: 'अपनी गाड़ी (ईंधन + टोल)',
    noStayOption: 'रुकना नहीं — डे ट्रिप या दोस्तों के यहाँ',
    roundTrip: 'आना-जाना',
    perRoomNight: 'रूम/रात',
    selectorNote: '“बजट विकल्प” केवल खाना, लोकल सफ़र और एंट्री फीस को बदलता है। ट्रांसपोर्ट और ठहरना आपके चुने हुए विकल्प पर आधारित हैं।',
    styleScaleHint: 'खाना, लोकल व एंट्री',
    estimatedPerPerson: 'प्रति व्यक्ति अनुमानित खर्च',
    groupTotalFor: 'कुल ग्रुप खर्च',
    onTarget: 'बिल्कुल आपके लक्ष्य बजट पर।',
    underTarget: (amt) => `आपके लक्ष्य बजट से ${amt} कम।`,
    overTarget: (amt) => `आपके लक्ष्य बजट से ${amt} ज़्यादा।`,
    targetLabel: 'लक्ष्य',
    styleSuffix: 'स्टाइल',
    compareTransport: 'ट्रांसपोर्ट तुलना',
    compareSubtitle: 'किसी भी कार्ड पर टैप करके उसे हर जगह चुनें। किराए प्रति व्यक्ति लगभग हैं।',
    fastest: 'सबसे तेज़',
    bestValue: 'सबसे किफ़ायती',
    oneWayPerPerson: 'एक तरफ़ा',
    ownVehicleBanner: (amt) =>
      `अपनी गाड़ी चुनी गई है (${amt} प्रति व्यक्ति आना-जाना)। ईंधन, माइलेज, टोल या पार्किंग ‘फ़ाइनल बजट → स्टेप 1’ में बदलें या ऊपर से कोई रूट चुनें।`,
    whereMoneyGoes: 'पैसा कहाँ खर्च होगा',
    perPersonWithBuffer: (pct) => `प्रति व्यक्ति, ${pct}% इमरजेंसी बफ़र सहित`,
    allInclusive: 'सब मिलाकर',
    noCosts: 'इन सेटिंग्स पर कोई खर्च नहीं है।',
    itemisedTitle: 'मदवार खर्च हिसाब',
    itemisedSubtitle: 'आपकी पसंद का सीधा हिसाब। कोई छिपा हुआ खर्च नहीं।',
    colItem: 'मद',
    colCalc: 'हिसाब कैसे लगा',
    colAmount: 'लगभग ₹',
    rowTransport: 'ट्रांसपोर्ट',
    rowTransportSub: 'आना-जाना',
    rowStay: 'ठहरना',
    rowStaySub: 'रूम शेयर',
    rowFood: 'खाना',
    rowLocal: 'लोकल सफ़र',
    rowEntries: 'एंट्री व गतिविधियाँ',
    rowSubtotal: 'उप-योग (Subtotal)',
    rowSubtotalSub: 'ऊपर की सभी मदों का जोड़',
    rowBuffer: 'इमरजेंसी बफ़र',
    rowTotalPerPerson: 'प्रति व्यक्ति कुल',
    rowTotalPerPersonSub: 'उप-योग + बफ़र',
    rowGroupTotal: 'कुल खर्च',
    noStaySelected: 'कोई ठहरना नहीं चुना गया',
    noRouteSelected: 'कोई रूट नहीं चुना गया',
    approxOneWayFare: 'लगभग एक तरफ़ा किराया',
    roomSharingNote: (rooms, travelers, foodLabel, mult) =>
      `रूम शेयरिंग: ${travelers} यात्रियों के लिए ${rooms} रूम (प्रति रूम 2 लोग)। खाना टियर: ${foodLabel} (${mult}×)। सभी आँकड़े निकटतम रुपये में अनुमानित हैं।`,
    timingSnapshot: 'समय की झलक',
    ownVehicleTiming: (km) =>
      `आप खुद ड्राइव करेंगे, इसलिए निकलने का समय आपका है। आना-जाना लगभग ${km} किमी है। ट्रैफ़िक से बचने के लिए सुबह जल्दी निकलें।`,
    suggestedCorridor: 'सुझाया गया रास्ता:',
    firstMorningSlot: 'सुबह का पहला स्लॉट:',
    fullTimetables: 'पूरा टाइमटेबल',
    notice: 'सभी किराए, समय और दरें योजना के लिए लगभग अनुमान हैं, लाइव कोट या सीट उपलब्धता नहीं। भुगतान से पहले IRCTC, RedBus, होटल या Google Maps पर पुष्टि करें।',
  },
  routes: {
    eyebrow: 'रूट व समय',
    title: 'वहाँ पहुँचने का हर व्यावहारिक रास्ता।',
    subtitle: (from, to) =>
      `${from} → ${to} के लिए। सरकारी बस, प्राइवेट बस, कैब + बस, ट्रेन और ऑटो हमेशा शामिल हैं। फ़्लाइट केवल लंबी दूरी और एयरपोर्ट होने पर दिखती है।`,
    all: 'सभी',
    filterNote: (mode) => `अभी केवल ${mode} के विकल्प दिख रहे हैं। सभी मोड देखने के लिए “सभी” चुनें।`,
    travelTimeApprox: 'यात्रा समय (लगभग)',
    whyThisTime: 'यह समय क्यों:',
    corridor: 'रूट कॉरिडोर',
    departureWindowsFrom: 'निकलने का समय —',
    approxTimes: 'लगभग समय',
    arrivalNote: 'पहुँचने का नोट:',
    afterArrive: 'पहुँचने के बाद:',
    fareBreakdown: 'किराया विवरण',
    perPersonOneWayRound: 'प्रति व्यक्ति · एक तरफ़ा → आना-जाना',
    oneWayTotal: 'एक तरफ़ा कुल',
    roundTripX2: 'आना-जाना × 2',
    footerNote: 'समय और किराए लगभग हैं। बुकिंग से पहले ताज़ा टाइमटेबल और सीट उपलब्धता जाँचें।',
    selectedInCost: 'खर्च में चुना गया',
    useThisRoute: 'यह रूट चुनें',
    inYourBudget: 'आपके बजट में',
    notice: 'निकलने और पहुँचने का समय लगभग है। रात भर चलने वाली सेवाएँ अगले दिन पहुँचती हैं। हमेशा IRCTC / RedBus / Google Maps या ऑपरेटर से जाँचें।',
  },
  itinerary: {
    eyebrow: 'दिन-प्रतिदिन',
    title: 'आपकी यात्रा के लिए एक शांत और सहज प्लान।',
    subtitle: (days) => `ठीक ${days} दिन के लिए बनाया गया, रोज़ाना 2–3 जगहें। समय लचीले सुझाव हैं — खुलने का समय और दर्शन नियम स्थानीय स्तर पर जाँच लें।`,
    dayPrefix: 'दिन',
    pacing: 'रफ़्तार:',
    mealHint: 'खाने का सुझाव:',
    tip: 'टिप:',
    notice: 'यह एक लचीला प्लान है, बुकिंग नहीं। दर्शन स्लॉट, म्यूज़ियम बंद दिन, बोट राइड और एंट्री फीस बदल सकती हैं। एक दिन पहले दोबारा जाँच लें।',
  },
  gems: {
    eyebrow: 'ख़ास जगहें',
    title: 'शांत कोने और लोकल रसोई।',
    subtitle: (place) => `${place} के लिए कुछ कम भीड़भाड़ वाली जगहें और आम खाने-पीने के ठिकाने। ये AI अनुमान हैं — जाने से पहले Google Maps रिव्यू देख लें।`,
    spotsTitle: 'कम देखे गए ऑफबीट स्पॉट',
    spotsSubtitle: 'कम भीड़ वाली जगहें जहाँ सुबह जल्दी जाना अच्छा रहता है।',
    offbeatChip: 'ऑफबीट',
    emptySpotsTitle: 'कोई ऑफबीट जगह नहीं मिली',
    emptySpotsText: 'इस रूट के लिए प्लानर ने कोई ऑफबीट जगह नहीं दी। नया प्लान ट्राई करें या अपने होटल में पूछें।',
    foodTitle: 'लोकल पसंदीदा भोजनालय',
    foodSubtitle: 'क्षेत्रीय खाने के लिए आम जगहें। ऑर्डर से पहले जैन या कम तीखे विकल्प पूछ लें।',
    mustTry: 'ज़रूर ट्राई करें:',
    veg: 'शाकाहारी (Veg)',
    vegNonVeg: 'वेज व नॉन-वेज',
    jain: 'जैन विकल्प',
    familyFriendly: 'परिवार के अनुकूल',
    emptyFoodTitle: 'कोई भोजनालय नहीं मिला',
    emptyFoodText: 'इस रूट के लिए खाने की जगहें नहीं आईं। ठहरने के पास साफ़ व भीड़भाड़ वाली दुकान चुनें।',
    notice: 'नाम, डिश और कीमत के संकेत लगभग हैं। समय, सफ़ाई और मेनू बदल सकते हैं — जाने से पहले रिव्यू और कीमत जाँच लें।',
  },
  nearby: {
    eyebrow: '+1 दिन',
    title: 'पूरा प्लान बदले बिना एक आसपास का दिन जोड़ें।',
    subtitle: 'ये वैकल्पिक जगहें 50–100 किमी दूर हैं। हर विकल्प ठीक एक अतिरिक्त दिन और उसका अलग खर्च जोड़ता है।',
    totalLength: 'कुल यात्रा अवधि',
    noNearbyYet: 'अभी कोई अतिरिक्त दिन नहीं जोड़ा गया',
    perPersonTotal: 'प्रति व्यक्ति कुल',
    inclBuffer: (pct) => `${pct}% बफ़र सहित`,
    groupTotal: 'ग्रुप का कुल खर्च',
    forWholeGroup: 'पूरे ग्रुप के लिए',
    dayAdded: 'दिन जोड़ा गया',
    kmAway: (km) => `${km} किमी दूर`,
    nearbyLabel: 'आसपास',
    extraCostTitle: 'अतिरिक्त खर्च प्रति व्यक्ति / दिन',
    stay: 'ठहरना',
    food: 'खाना',
    localTransport: 'लोकल ट्रांसपोर्ट',
    entry: 'एंट्री / गतिविधि',
    dayTotal: 'इस दिन का कुल',
    removeBtn: 'जोड़ा गया — यह दिन हटाएँ',
    addBtn: '+1 दिन जोड़ें',
    emptyTitle: 'कोई आसपास का विकल्प नहीं मिला',
    emptyText: 'इस रूट के लिए 50–100 किमी दूर की जगहें नहीं आईं। आपका मुख्य प्लान वैसे ही काम करता है।',
    notice: 'आसपास के दिन का कुल खर्च फिक्स्ड मदवार अनुमान है: ठहरना + खाना + लोकल ट्रांसपोर्ट + एंट्री। यह मुख्य दिन, रूट या होटल टियर नहीं बदलता।',
  },
  stay: {
    eyebrow: 'ठहरना',
    title: 'अपनी यात्रा के हिसाब से होटल चुनें।',
    subtitle: 'किसी टियर पर टैप करें ताकि वह खर्च और फ़ाइनल बजट में सिंक हो जाए। रूम रेट लगभग रेंज हैं, लाइव कोट नहीं।',
    sampleDatesNote: (checkIn, checkOut, travelers) =>
      `आपने तारीख़ नहीं डाली है। Google Hotels लिंक में नमूना तारीख़ें ${checkIn} → ${checkOut} और ${travelers} यात्री हैं; वहाँ ज़रूरत के हिसाब से बदल लें।`,
    roomOne: 'रूम',
    roomMany: 'रूम',
    googleHotels: 'Google Hotels',
    mapsStays: 'Google Maps स्टेज़',
    tapToChoose: 'चुनने के लिए टैप करें',
    roomRateApprox: 'रूम रेट · लगभग',
    perRoomPerNight: 'प्रति रूम, प्रति रात (टैक्स से पहले)',
    yourShare: (amt, nights) => `आपका हिस्सा: ${nights} रात के लिए प्रति व्यक्ति ${amt}`,
    bestFor: 'किसके लिए बढ़िया:',
    ratingCheck: 'रेटिंग जाँच:',
    bookingNote: 'बुकिंग नोट:',
    noStayTitle: 'रुकना नहीं — डे ट्रिप या दोस्तों के यहाँ',
    noStayDesc: 'हर जगह ठहरने का खर्च ₹0 कर देता है। एक दिन की यात्रा या परिचितों के यहाँ रुकने पर उपयोगी।',
    notice: 'रूम रेट केवल अनुमानित रेंज हैं। भुगतान से पहले Google Hotels पर टैक्स सहित अंतिम कीमत, रिव्यू और कैंसिलेशन नियम जाँच लें।',
  },
  guides: {
    eyebrow: 'व्लॉग्स व सोर्स',
    title: 'बिना गढ़े हुए नामों के ताज़ा गाइड।',
    subtitle: 'SafarEasy व्यक्तिगत व्लॉग या ब्लॉग कार्ड तभी दिखाता है जब लाइव Search Grounding से असली URL मिलें। नहीं तो सीधे ताज़ा रिज़ल्ट पेज मिलते हैं।',
    verifiedTitle: 'सत्यापित लाइव सोर्स',
    verifiedSubtitle: 'ये URL इस यात्रा के लिए लाइव Search Grounding से आए हैं। ताज़ा जानकारी के लिए खोलें।',
    groundedChip: 'सत्यापित',
    openLiveSource: 'लाइव सोर्स खोलें',
    openFreshTitle: 'ताज़ा रिज़ल्ट खोलें',
    noInventedChip: 'कोई गढ़ा हुआ व्लॉग नहीं',
    openFreshEstimated: 'यह तेज़ AI अनुमान बिना वेब ग्राउंडिंग का है, इसलिए कोई सत्यापित व्लॉग URL नहीं है।',
    openFreshNoUrls: 'इस प्लान के लिए कोई सत्यापित व्लॉग या ब्लॉग URL नहीं आया।',
    openFreshCommon: 'हम चैनल नाम, शीर्षक या तारीख़ें गढ़ते नहीं हैं। इसके बजाय नीचे दिए गए असली लाइव पेज खोलें।',
    checklistTitle: 'ज़रूरी चेकलिस्ट',
    checklistSubtitle: 'पैकिंग, सावधानी और टिकट के तीन झटपट चेक। निकलने से पहले अपने पॉइंट भी जोड़ लें।',
    officialTitle: 'आधिकारिक लिंक',
    officialSubtitle: 'विश्वसनीय बुकिंग, स्टेटस और मैप पेज। नियम व किराए की पुष्टि आधिकारिक साइट पर करें।',
    notice: 'सर्च रिज़ल्ट रोज़ बदलते हैं। भुगतान से पहले जाँच लें कि बुकिंग साइट आधिकारिक है।',
  },
  final: {
    eyebrow: 'फ़ाइनल बजट',
    title: 'स्टेप-बाय-स्टेप अपना सटीक ट्रिप खर्च बनाएँ।',
    subtitle: 'क्विक कॉम्बो चुनें या हर स्टेप खुद सेट करें। हर बदलाव चार्ट, रसीद और WhatsApp समरी को तुरंत अपडेट करता है।',
    quickCombos: 'क्विक कॉम्बो',
    quickCombosSub: 'एक क्लिक में ट्रांसपोर्ट, ठहरना, खाना, लोकल सफ़र और बफ़र सेट करें। आपके जोड़े हुए +1 दिन वैसे ही रहते हैं।',
    presets: {
      lowest: { label: 'सबसे कम खर्च', hint: 'सबसे सस्ता रूट + बजट स्टे + न्यूनतम अतिरिक्त' },
      gov_premium: { label: 'सरकारी बस + प्रीमियम स्टे', hint: 'कम्फ़र्ट टियर के साथ राज्य बस' },
      train_auto: { label: 'ट्रेन + ऑटो / लोकल', hint: 'ट्रेन रूट और लोकल ऑटो/कैब' },
      own_vehicle: { label: 'अपनी गाड़ी (ईंधन + टोल)', hint: 'खुद ड्राइव करें; खर्च ग्रुप में बँटेगा' },
    },
    step1Title: 'ट्रांसपोर्ट रूट',
    step1Sub: 'एक रूट चुनें, या अपनी गाड़ी से चलकर ईंधन, टोल और पार्किंग आपस में बाँटें।',
    ownVehicleTitle: 'अपनी गाड़ी (ईंधन + टोल)',
    builtInCalc: 'इन-बिल्ट कैलकुलेटर',
    ownVehicleMeta: (km, travelers) => `आना-जाना ${km} किमी · ईंधन + टोल + पार्किंग, ${travelers} लोगों में बँटा`,
    estimatedShare: 'प्रति व्यक्ति अनुमानित हिस्सा · लगभग',
    calcTitle: 'ईंधन + टोल कैलकुलेटर',
    calcDesc: 'दूरी अनुमानित सड़क दूरी से शुरू होती है। ईंधन दर बदलने योग्य अनुमान है। टोल व पार्किंग पूरी यात्रा के हैं।',
    fieldDistance: 'दूरी (एक तरफ़ा किमी)',
    fieldFuel: 'ईंधन दर (₹ / लीटर)',
    fieldMileage: 'माइलेज (किमी / लीटर)',
    fieldTolls: 'टोल (₹, आना-जाना)',
    fieldParking: 'पार्किंग / अन्य (₹)',
    step2Title: 'होटल / ठहरने का टियर',
    step2Sub: (rooms, travelers, nights) => `रूम खर्च शेयर होता है: ${travelers} यात्रियों के लिए ${rooms} रूम, ${nights} रात। दरें लगभग हैं।`,
    noStayChip: 'रुकना नहीं',
    noStayCardTitle: 'डे ट्रिप या अपनी जगह',
    noStayCardDesc: 'एक दिन की यात्रा या दोस्तों/परिवार के यहाँ रुकने के लिए इसे चुनें।',
    step3Title: 'खाना टियर',
    step4Title: 'लोकल सफ़र टियर',
    step5Title: 'इमरजेंसी बफ़र',
    step5Sub: 'देरी, सर्ज प्राइस, चाय-नाश्ता और छोटे बदलावों के लिए एक सुरक्षित मार्जिन। यह उप-योग का सटीक प्रतिशत है।',
    currentBuffer: (pp, grp) => `मौजूदा बफ़र: ${pp} प्रति व्यक्ति · ${grp} पूरे ग्रुप के लिए।`,
    allocationTitle: 'खर्च का बँटवारा एक नज़र में',
    allocationSub: 'प्रति व्यक्ति कुल का हिस्सा (+1 दिन और बफ़र सहित)',
    byCategoryTitle: 'कैटेगरी के अनुसार प्रति व्यक्ति खर्च',
    noCosts: 'इन सेटिंग्स पर कोई खर्च नहीं है।',
    receiptTitle: 'संयुक्त रसीद',
    totalPerPerson: 'प्रति व्यक्ति कुल',
    groupTotalLabel: 'कुल ग्रुप खर्च',
    exactTarget: 'बिल्कुल आपके लक्ष्य बजट पर।',
    underTarget: (amt) => `आपके प्रति व्यक्ति लक्ष्य से ${amt} कम।`,
    overTarget: (amt) => `आपके प्रति व्यक्ति लक्ष्य से ${amt} ज़्यादा।`,
    copySummary: 'समरी कॉपी करें',
    summaryCopied: 'समरी कॉपी हो गई!',
    copyFailedHint: 'क्लिपबोर्ड एक्सेस फ़ेल हुआ। ऊपर की रसीद से टेक्स्ट चुनकर कॉपी करें।',
    copyHint: 'समरी कॉपी करने पर WhatsApp के लिए तैयार मैसेज मिलेगा।',
    notice: 'सभी किराए, रूम रेट, खाना और एंट्री फीस लगभग अनुमान हैं। भुगतान से पहले जाँच लें और शॉपिंग का बजट अलग रखें।',
  },
  links: {
    youtubeLabel: 'ताज़ा YouTube व्लॉग्स',
    youtubeNote: 'नई अपलोड तारीख़ के हिसाब से। SafarEasy व्लॉग नाम गढ़ता नहीं है।',
    googleGuidesLabel: 'Google ट्रैवल गाइड — पिछले 3 महीने',
    googleGuidesNote: 'पिछले 3 महीनों के ताज़ा गाइड।',
    mapsReviewsLabel: 'Google Maps रिव्यू',
    mapsReviewsNote: 'ताज़ा फ़ोटो, रिव्यू और खुलने का समय देखें।',
    mapsRouteLabel: 'Google Maps रूट',
    mapsRouteNote: 'मौजूदा सड़क रास्ता, ट्रैफ़िक और ट्रांज़िट विकल्प देखें।',
    redBusLabel: 'RedBus खोज',
    redBusNote: 'आज की प्राइवेट और सरकारी बसें देखें।',
    irctcLabel: 'IRCTC ट्रेन खोज',
    irctcNote: 'आधिकारिक भारतीय रेलवे बुकिंग साइट।',
    ntesLabel: 'NTES ट्रेन स्टेटस',
    ntesNote: 'आधिकारिक लाइव ट्रेन रनिंग स्टेटस और समय।',
  },
};

const hinglish: Strings = {
  pageTitle: 'SafarEasy — Aapke Indian trip ka ek calm plan',
  tagline: 'Ek calm plan',
  approx: 'Approx.',
  perPerson: 'per person',
  selected: 'Selected',
  home: {
    headline: 'Apne next Indian trip ka ek calm plan.',
    subtitle: 'Bas paanch cheezein batayein. Hum route, stay, food aur cost sab ek clear plan mein dikhayenge.',
    cardAria: 'Trip details',
    submit: 'Mera plan banayein',
    disclaimerPrefix: 'Saare fares, timings aur tariffs sirf planning ke liye approx. ₹ estimates hain. Book karne se pehle live details',
    disclaimerMid: ',',
    disclaimerOr: 'ya',
    disclaimerSuffix: 'par zaroor check kar lein.',
  },
  form: {
    from: 'Kahan se (From)',
    to: 'Kahan tak (To)',
    fromPlaceholder: 'Starting city, town ya station',
    toPlaceholder: 'Destination city, town ya mandir',
    travelers: 'Kitne log',
    travelerOne: 'traveler',
    travelerMany: 'travelers',
    budgetLabel: 'Budget per person (₹ mein)',
    budgetPlaceholder: 'jaise 8000',
    budgetHint: '₹500 – ₹5,00,000 per person',
    days: 'Din',
    dayOne: 'din',
    dayMany: 'din',
    nightOne: 'raat',
    nightMany: 'raatein',
    nightsForCosting: 'costing ke liye',
    styleLabel: 'Travel style',
    styleNote: 'Style sirf food, local travel aur entries ko scale karta hai. Transport aur stay aapki pasand ke hisaab se rahenge.',
    building: 'Plan ban raha hai…',
    errFrom: 'Starting city, town, station ya mandir enter karein.',
    errTo: 'Destination city, town, station ya mandir enter karein.',
    errSamePlace: 'Destination origin se alag hona chahiye.',
    errBudget: 'Budget per person ₹500 se ₹5,00,000 ke beech rakhein.',
    errGeneral: 'Please trip details check karke dobara try karein.',
  },
  location: {
    searching: 'Indian cities, towns, mandir aur stations dhoond rahe hain…',
    loadError: 'Abhi live suggestions load nahi ho paaye. Aap naam type karke aage badh sakte hain.',
    empty: 'Live list mein match nahi mila. Neeche apna typed naam select karein — koi bhi jagah allowed hai.',
    useTyped: (text) => `“${text}” use karein`,
    useTypedHint: 'List mein nahi hai? Apni spelling ke saath continue karein.',
    suggestionsAria: (label) => `${label} ke suggestions`,
    indiaFallback: 'India',
  },
  loading: {
    title: 'Ek calm plan ban raha hai…',
    subtitle: 'Ye approx. planning estimate hai.',
    note: 'Isme kuch seconds lag sakte hain. SafarEasy pehle live web sources try karta hai, phir fast AI estimate deta hai.',
    steps: (from, to) => [
      `${from} se ${to} ka route map ho raha hai`,
      'Bus, train, cab aur auto options compare ho rahe hain',
      'Local food aur stay ke saath easy day-by-day plan ban raha hai',
      'Budget ka exact hisaab ho raha hai',
    ],
  },
  fallback: {
    eyebrow: 'Plan ready nahi hua',
    defaultTitle: 'Abhi aapka plan nahi ban paya',
    defaultReason: 'AI planner abhi plan finish nahi kar saka. Neeche diye live links kaam kar rahe hain.',
    newSearch: 'Nayi search',
    route: 'Route',
    trip: 'Trip',
    target: 'Target',
    retry: 'Dobara try karein',
    retrying: 'Try kar rahe hain…',
    editDetails: 'Details edit karein',
    checkLiveTitle: 'Live details khud check karein',
    checkLiveSubtitle: 'Ye one-click links is route ke liye real search aur booking pages kholte hain. Ye AI par depend nahi karte.',
    technicalDetails: 'Technical details',
    status: 'Status',
    reason: 'Reason',
    noDetail: 'Koi extra detail nahi mili.',
    footer: 'SafarEasy kabhi live seat counts, room inventory, vlog names ya dates invent nahi karta. Live source na ho toh seedha batata hai.',
    badResponseReason: 'Planner server se unexpected reply aaya. Thodi der baad retry karein ya neeche ke live links use karein.',
    networkErrorReason: 'Browser SafarEasy server se connect nahi ho paya. Internet check karein ya neeche ke live links dekhein.',
  },
  dashboard: {
    copySummary: 'WhatsApp summary copy karein',
    copyShort: 'Copy',
    copied: 'Copy ho gaya!',
    failed: 'Copy fail hua',
    printPdf: 'Print / PDF save karein',
    pdfShort: 'PDF',
    editSearch: 'Search edit karein',
    editShort: 'Edit',
    close: 'Close',
    estimatedBadge: 'AI estimate — live details ke liye quick links check karein',
    groundedBadge: 'Live web sources ke saath AI plan — fares & timings phir bhi check karein',
    groundedNoUrlsBadge: 'Search step chala — live source URLs nahi aaye; details check karein',
    cachedChip: '15 min cached',
    yourPlan: 'Aapka calm plan',
    targetPerPerson: 'target / person',
    approxKm: 'km approx.',
    bestTime: 'Best time:',
    openQuickLinks: 'Quick links kholein',
    editTitle: 'Search edit karein',
    editSubtitle: 'Paanch mein se koi bhi detail badlein. Update karne se naya plan banega aur budget pickers reset honge.',
    updatePlan: 'Plan update karein',
    perPersonApprox: 'Per person · approx.',
    group: 'Group',
    finalBudgetBtn: 'Final budget',
    nearbySuffix: 'nearby',
    langMismatchNotice: (planLang, currentLang) =>
      `Ye plan abhi ${planLang} mein hai. Poora content ${currentLang} mein dekhne ke liye plan update karein.`,
    regenerateInLang: (currentLang) => `${currentLang} mein banayein`,
  },
  tabs: {
    cost: 'Cost',
    routes: 'Routes & Time',
    itinerary: 'Itinerary',
    gems: 'Gems',
    nearby: '+1 Din',
    stay: 'Stay',
    guides: 'Vlogs',
    final: 'Final Budget',
  },
  styles: {
    Budget: 'Budget',
    Balanced: 'Balanced',
    Comfort: 'Comfort',
  },
  status: {
    'Within budget': 'Budget ke andar',
    'Slightly over': 'Thoda upar',
    'Over budget': 'Budget se bahar',
  },
  placeKinds: {
    City: 'City',
    Town: 'Town',
    Village: 'Gaon',
    Temple: 'Mandir',
    Station: 'Station',
    Airport: 'Airport',
  },
  modes: {
    gov_bus: 'Gov. Bus',
    private_bus: 'Private Bus',
    cab_bus: 'Cab + Bus',
    train: 'Train',
    auto: 'Auto / Shared',
    road: 'Cab / Drive',
    flight: 'Flight',
  },
  periods: {
    Morning: 'Subah',
    Afternoon: 'Dopahar',
    Evening: 'Shaam',
  },
  stayNames: {
    Budget: 'Budget',
    'Mid-Range': 'Mid-Range',
    Comfort: 'Comfort',
  },
  checklistTitles: {
    'Packing & weather': 'Packing & mausam',
    'Local tips & scams': 'Local tips & savdhani',
    'Tickets & darshan': 'Tickets & darshan',
  },
  foodTiers: [
    { label: 'Minimal', hint: 'Ghar ka khana, fruit, chai' },
    { label: 'Basic', hint: 'Local dhaba / canteen' },
    { label: 'Standard', hint: 'Veg thali / normal cafe' },
    { label: 'Comfort', hint: 'AC dining / extra snacks' },
  ],
  localTiers: [
    { label: 'Walking only', hint: 'Chhoti doori; koi local fare nahi' },
    { label: 'Shared auto / bus', hint: 'Shared autos aur city bus' },
    { label: 'Auto / local cab', hint: 'Main hops ke liye auto ya cab' },
    { label: 'Full-day private cab', hint: 'Poore din aapke saath cab' },
  ],
  cost: {
    eyebrow: 'Cost estimator',
    title: 'Poora kharch dekhein, phir apne hisaab se tune karein.',
    subtitle: 'Style, route aur stay chunein. Saare fares, room rates aur daily limits approx. planning estimates hain.',
    budgetOption: 'Budget option',
    transportMethod: 'Transport / route',
    stayOption: 'Hotel / stay option',
    ownVehicleOption: 'Apni gaadi (Fuel + Toll)',
    noStayOption: 'Stay nahi — day trip ya doston ke yahan',
    roundTrip: 'round trip',
    perRoomNight: 'room/night',
    selectorNote: '“Budget option” sirf food, local travel aur entries scale karta hai. Transport aur stay aapki chosen option ke exact numbers dikhate hain.',
    styleScaleHint: 'food, local & entries',
    estimatedPerPerson: 'Estimated per person',
    groupTotalFor: 'Group total for',
    onTarget: 'Bilkul aapke target budget par.',
    underTarget: (amt) => `Aapke target budget se ${amt} kam.`,
    overTarget: (amt) => `Aapke target budget se ${amt} zyada.`,
    targetLabel: 'Target',
    styleSuffix: 'style',
    compareTransport: 'Transport compare karein',
    compareSubtitle: 'Kisi card par tap karein aur wo har jagah lag jayega. Fares approx. per person hain.',
    fastest: 'fastest',
    bestValue: 'best-value',
    oneWayPerPerson: 'One-way',
    ownVehicleBanner: (amt) =>
      `Apni gaadi selected hai (${amt} per person round trip). Fuel, mileage, tolls ya parking ‘Final Budget → Step 1’ mein badlein ya upar route card tap karein.`,
    whereMoneyGoes: 'Paisa kahan ja raha hai',
    perPersonWithBuffer: (pct) => `Per person, ${pct}% emergency buffer ke saath`,
    allInclusive: 'all inclusive',
    noCosts: 'Is settings par koi cost nahi hai.',
    itemisedTitle: 'Itemised estimate',
    itemisedSubtitle: 'Aapke choices ka seedha hisaab. Koi hidden total nahi.',
    colItem: 'Item',
    colCalc: 'Calculation',
    colAmount: 'Approx. ₹',
    rowTransport: 'Transport',
    rowTransportSub: 'round trip',
    rowStay: 'Stay',
    rowStaySub: 'room share',
    rowFood: 'Food',
    rowLocal: 'Local travel',
    rowEntries: 'Entries & activities',
    rowSubtotal: 'Subtotal',
    rowSubtotalSub: 'Upar ki rows ka total',
    rowBuffer: 'Emergency buffer',
    rowTotalPerPerson: 'Total per person',
    rowTotalPerPersonSub: 'Subtotal + buffer',
    rowGroupTotal: 'Total for',
    noStaySelected: 'Stay nahi chuna gaya',
    noRouteSelected: 'Route nahi chuna gaya',
    approxOneWayFare: 'Approx. one-way fare',
    roomSharingNote: (rooms, travelers, foodLabel, mult) =>
      `Room sharing: ${travelers} log ke liye ${rooms} room (2 per room). Food tier: ${foodLabel} (${mult}×). Saare figures nearest rupee mein rounded hain.`,
    timingSnapshot: 'Quick timing snapshot',
    ownVehicleTiming: (km) =>
      `Aap khud drive kar rahe hain, toh time aap set karein. Round trip approx. ${km} km hai. Traffic se bachne ke liye subah jaldi niklein.`,
    suggestedCorridor: 'Suggested road corridor:',
    firstMorningSlot: 'Pehla morning slot:',
    fullTimetables: 'Full timetables',
    notice: 'Saare fares, schedules aur tariffs approx. estimates hain, live quote ya seat availability nahi. Pay karne se pehle IRCTC, RedBus, hotel ya Google Maps par confirm karein.',
  },
  routes: {
    eyebrow: 'Routes & times',
    title: 'Wahan pahunchne ka har practical option.',
    subtitle: (from, to) =>
      `${from} → ${to} ke liye. State bus, private bus, cab + bus, train aur auto hamesha included hain. Flight sirf lambe trips + airport hone par aati hai.`,
    all: 'All',
    filterNote: (mode) => `Sirf ${mode} ki details dikh rahi hain. Sab dekhne ke liye “All” chunein.`,
    travelTimeApprox: 'Travel time (approx.)',
    whyThisTime: 'Ye time kyun:',
    corridor: 'Route corridor',
    departureWindowsFrom: 'Departure windows —',
    approxTimes: 'Approx. times',
    arrivalNote: 'Arrival note:',
    afterArrive: 'Pahunchne ke baad:',
    fareBreakdown: 'Fare breakdown',
    perPersonOneWayRound: 'Per person · one-way → round trip',
    oneWayTotal: 'One-way total',
    roundTripX2: 'Round trip × 2',
    footerNote: 'Schedules aur fares approx. hain. Booking se pehle timetable aur seats check kar lein.',
    selectedInCost: 'Cost mein selected',
    useThisRoute: 'Ye route use karein',
    inYourBudget: 'Aapke budget mein',
    notice: 'Departure aur arrival times approx. windows hain. Overnight buses/trains agle din pahunchti hain. Hamesha IRCTC / RedBus / Google Maps check karein.',
  },
  itinerary: {
    eyebrow: 'Day by day',
    title: 'Trip ke liye ek calm, realistic pace.',
    subtitle: (days) => `Exact ${days} din ke liye banaya gaya, roz 2–3 stops. Timings flexible hain — opening hours aur darshan rules locally check kar lein.`,
    dayPrefix: 'Day',
    pacing: 'Pacing:',
    mealHint: 'Meal hint:',
    tip: 'Tip:',
    notice: 'Ye flexible plan hai, booking nahi. Darshan slots, museum off days, boat rides aur entry fees badal sakti hain.',
  },
  gems: {
    eyebrow: 'Gems',
    title: 'Shaant jaghein aur local kitchens.',
    subtitle: (place) => `${place} ke liye kuch offbeat spots aur everyday eateries. Ye AI estimate hai — jaane se pehle Google Maps reviews check kar lein.`,
    spotsTitle: 'Unexplored & offbeat',
    spotsSubtitle: 'Kam bheed wali jaghein jahan subah jaldi jaana best hai.',
    offbeatChip: 'Offbeat',
    emptySpotsTitle: 'Koi offbeat spots nahi aaye',
    emptySpotsText: 'Is route ke liye quiet spots nahi mile. Fresh plan try karein ya stay host se poochein.',
    foodTitle: 'Local favorite eateries',
    foodSubtitle: 'Regional khane ke liye everyday spots. Order se pehle Jain ya less-spicy option pooch lein.',
    mustTry: 'Must try:',
    veg: 'Veg',
    vegNonVeg: 'Veg & non-veg',
    jain: 'Jain options',
    familyFriendly: 'Family-friendly',
    emptyFoodTitle: 'Koi eateries nahi aayi',
    emptyFoodText: 'Is route ke liye food favorites nahi mile. Stay ke paas clean aur busy shop dekhein.',
    notice: 'Naam, dishes aur price hints approx. hain. Hygiene, timing aur menu badalte rehte hain — reviews dekh lein.',
  },
  nearby: {
    eyebrow: '+1 din',
    title: 'Poora replan kiye bina ek nearby din add karein.',
    subtitle: 'Ye optional trips 50–100 km door hain. Har ek exactly ek extra din aur uska itemised kharch jodta hai.',
    totalLength: 'Total trip length',
    noNearbyYet: 'abhi koi nearby day add nahi hua',
    perPersonTotal: 'Per person total',
    inclBuffer: (pct) => `incl. ${pct}% buffer`,
    groupTotal: 'Group total',
    forWholeGroup: 'poore group ke liye',
    dayAdded: 'Din added',
    kmAway: (km) => `${km} km door`,
    nearbyLabel: 'Nearby',
    extraCostTitle: 'Extra cost per person / day',
    stay: 'Stay',
    food: 'Food',
    localTransport: 'Local transport',
    entry: 'Entry / activity',
    dayTotal: 'Day total',
    removeBtn: 'Added — ye din hatayein',
    addBtn: '+1 din add karein',
    emptyTitle: 'Koi nearby extensions nahi mile',
    emptyText: 'Is route ke liye 50–100 km day trips nahi aaye. Base plan bilkul waise hi kaam karega.',
    notice: 'Nearby day totals fixed itemised estimates hain: stay + food + local transport + entry. Base days, route ya stay tier change nahi hota.',
  },
  stay: {
    eyebrow: 'Stay',
    title: 'Aapke din ke hisaab se sahi stay chunein.',
    subtitle: 'Tap karein toh Cost aur Final Budget mein sync ho jayega. Room rates approx. ranges hain, live quote nahi.',
    sampleDatesNote: (checkIn, checkOut, travelers) =>
      `Aapne dates nahi daali hain. Google Hotels link sample dates ${checkIn} → ${checkOut} aur ${travelers} travelers use karta hai; wahan badal lein.`,
    roomOne: 'room',
    roomMany: 'rooms',
    googleHotels: 'Google Hotels',
    mapsStays: 'Google Maps stays',
    tapToChoose: 'Choose karne ke liye tap karein',
    roomRateApprox: 'Room rate · approx.',
    perRoomPerNight: 'per room, per night (taxes se pehle)',
    yourShare: (amt, nights) => `Aapka share: ${nights} night ke liye ${amt} per person`,
    bestFor: 'Best for:',
    ratingCheck: 'Rating check:',
    bookingNote: 'Booking note:',
    noStayTitle: 'No stay — day trip ya doston ke yahan',
    noStayDesc: 'Har jagah stay cost ₹0 kar deta hai. Same-day trip ya apne place par rukne ke liye useful.',
    notice: 'Room rates planning ranges hain, live prices nahi. Pay karne se pehle Google Hotels par taxes aur cancellation check karein.',
  },
  guides: {
    eyebrow: 'Vlogs & sources',
    title: 'Bina fake names ke fresh guides.',
    subtitle: 'SafarEasy vlog ya blog cards tabhi dikhata hai jab live Search Grounding se real URLs aayein. Warna fresh result pages milte hain.',
    verifiedTitle: 'Verified live sources',
    verifiedSubtitle: 'Ye URLs live Search Grounding se aaye hain. Current details ke liye kholein.',
    groundedChip: 'Grounded',
    openLiveSource: 'Live source kholein',
    openFreshTitle: 'Fresh results kholein',
    noInventedChip: 'No invented vlogs',
    openFreshEstimated: 'Ye fast AI estimate bina web grounding ka hai, isliye verified vlog URLs nahi hain.',
    openFreshNoUrls: 'Is plan ke liye verified vlog ya blog URLs nahi aaye.',
    openFreshCommon: 'Hum fake channel names, titles ya dates nahi banate. Iske badle ye real live pages kholein.',
    checklistTitle: 'Practical checklist',
    checklistSubtitle: 'Packing, scams aur tickets ke 3 quick checks. Nikalne se pehle apni items add kar lein.',
    officialTitle: 'Verified official links',
    officialSubtitle: 'Reliable booking, status aur map pages. Rules aur fares official site par confirm karein.',
    notice: 'Search results roz badalte hain. Pay karne se pehle confirm karein ki booking site official hai.',
  },
  final: {
    eyebrow: 'Final budget',
    title: 'Step by step apna exact trip cost banayein.',
    subtitle: 'Quick combo chunein ya har step khud set karein. Har change charts, receipt aur WhatsApp summary ko turant update karta hai.',
    quickCombos: 'Quick combos',
    quickCombosSub: 'Ek click mein transport, stay, food, local aur buffer set karein. Added nearby days waise hi rahenge.',
    presets: {
      lowest: { label: 'Lowest Cost', hint: 'Sabse sasta route + budget stay + minimal extras' },
      gov_premium: { label: 'Gov. Bus + Premium Stay', hint: 'Comfort tier ke saath state bus' },
      train_auto: { label: 'Train + Auto / Local', hint: 'Train route + autos aur local cabs' },
      own_vehicle: { label: 'Apni Gaadi (Fuel + Toll)', hint: 'Khud drive karein; group mein split' },
    },
    step1Title: 'Transport route',
    step1Sub: 'Ek route chunein, ya apni gaadi se fuel, tolls aur parking split karein.',
    ownVehicleTitle: 'Apni Gaadi (Fuel + Toll)',
    builtInCalc: 'Built-in calculator',
    ownVehicleMeta: (km, travelers) => `Round trip ${km} km · fuel + tolls + parking, ${travelers} log mein split`,
    estimatedShare: 'Estimated share per person · Approx.',
    calcTitle: 'Fuel + toll calculator',
    calcDesc: 'Distance approx. road distance se start hota hai. Fuel price editable assumption hai. Tolls & parking poori trip ke hain.',
    fieldDistance: 'Distance (one-way km)',
    fieldFuel: 'Fuel price (₹ / litre)',
    fieldMileage: 'Mileage (km / litre)',
    fieldTolls: 'Tolls (₹, round trip)',
    fieldParking: 'Parking / other (₹)',
    step2Title: 'Hotel / stay tier',
    step2Sub: (rooms, travelers, nights) => `Room cost share hota hai: ${travelers} log ke liye ${rooms} room, ${nights} night. Rates approx. hain.`,
    noStayChip: 'No stay',
    noStayCardTitle: 'Day trip ya apni jagah',
    noStayCardDesc: 'Same-day trip ya friends/family ke yahan rukne ke liye.',
    step3Title: 'Food tier',
    step4Title: 'Local travel tier',
    step5Title: 'Emergency buffer',
    step5Sub: 'Delays, surge pricing, chai stops aur chhote changes ke liye cushion. Subtotal ka exact %.',
    currentBuffer: (pp, grp) => `Current buffer: ${pp} per person · ${grp} group ke liye.`,
    allocationTitle: 'Allocation at a glance',
    allocationSub: 'Per-person total ka share (nearby days & buffer sahit)',
    byCategoryTitle: 'Category ke hisaab se per-person cost',
    noCosts: 'Is settings par koi cost nahi hai.',
    receiptTitle: 'Combined receipt',
    totalPerPerson: 'Total per person',
    groupTotalLabel: 'Group total',
    exactTarget: 'Bilkul aapke target par.',
    underTarget: (amt) => `Aapke target per person se ${amt} kam.`,
    overTarget: (amt) => `Aapke target per person se ${amt} zyada.`,
    copySummary: 'Summary copy karein',
    summaryCopied: 'Summary copy ho gayi!',
    copyFailedHint: 'Clipboard access fail hua. Upar receipt se select karke copy karein.',
    copyHint: 'Copy summary se WhatsApp-ready message milta hai saare costs aur approx. note ke saath.',
    notice: 'Saare fares, room rates, food aur entry fees approx. planning estimates hain. Pay karne se pehle verify karein.',
  },
  links: {
    youtubeLabel: 'Recent YouTube vlogs',
    youtubeNote: 'Latest upload date se sorted. SafarEasy fake vlog names nahi banata.',
    googleGuidesLabel: 'Google travel guides — pichhle 3 mahine',
    googleGuidesNote: 'Pichhle 3 months ke fresh guides.',
    mapsReviewsLabel: 'Google Maps reviews',
    mapsReviewsNote: 'Recent photos, reviews aur opening hours dekhein.',
    mapsRouteLabel: 'Google Maps route',
    mapsRouteNote: 'Current road route, traffic aur transit options check karein.',
    redBusLabel: 'RedBus search',
    redBusNote: 'Aaj ki private aur state bus options check karein.',
    irctcLabel: 'IRCTC train search',
    irctcNote: 'Official Indian Railways booking site.',
    ntesLabel: 'NTES train status',
    ntesNote: 'Official live train running status aur schedules.',
  },
};

const en: Strings = {
  pageTitle: 'SafarEasy — One calm plan for your Indian trip',
  tagline: 'One calm plan',
  approx: 'Approx.',
  perPerson: 'per person',
  selected: 'Selected',
  home: {
    headline: 'One calm plan for your next Indian trip.',
    subtitle: 'Tell us five things. We compare routes, stays, food and costs in one clear plan.',
    cardAria: 'Trip details',
    submit: 'Plan my trip',
    disclaimerPrefix: 'All fares, timings and tariffs are approximate ₹ estimates for planning only. Verify live details on',
    disclaimerMid: ',',
    disclaimerOr: 'or',
    disclaimerSuffix: 'before you book.',
  },
  form: {
    from: 'From',
    to: 'To',
    fromPlaceholder: 'Starting city, town or station',
    toPlaceholder: 'Destination city, town or temple',
    travelers: 'Travelers',
    travelerOne: 'traveler',
    travelerMany: 'travelers',
    budgetLabel: 'Budget per person in ₹',
    budgetPlaceholder: 'e.g. 8000',
    budgetHint: '₹500 – ₹5,00,000 per person',
    days: 'Days',
    dayOne: 'day',
    dayMany: 'days',
    nightOne: 'night',
    nightMany: 'nights',
    nightsForCosting: 'for costing',
    styleLabel: 'Travel style',
    styleNote: 'Style scales food, local travel and entries. Transport and stay follow your chosen route and tier.',
    building: 'Building your plan…',
    errFrom: 'Enter a starting city, town, station or temple.',
    errTo: 'Enter a destination city, town, station or temple.',
    errSamePlace: 'Destination must be different from origin.',
    errBudget: 'Enter a budget between ₹500 and ₹5,00,000 per person.',
    errGeneral: 'Please check the trip details and try again.',
  },
  location: {
    searching: 'Looking up Indian cities, towns, temples and stations…',
    loadError: 'Live suggestions could not load right now. You can still type the place name and continue.',
    empty: 'No match in the live list. Use your typed text below — any place is allowed.',
    useTyped: (text) => `Use “${text}”`,
    useTypedHint: 'Not listed? Continue with your own spelling.',
    suggestionsAria: (label) => `${label} suggestions`,
    indiaFallback: 'India',
  },
  loading: {
    title: 'Building one calm plan…',
    subtitle: 'All figures are approximate estimates.',
    note: 'This can take a few seconds. SafarEasy first tries live web sources, then falls back to a fast AI estimate.',
    steps: (from, to) => [
      `Mapping the route from ${from} to ${to}`,
      'Comparing bus, train, cab and auto options',
      'Shaping a calm day-by-day pace with local food and stays',
      'Doing the budget math carefully',
    ],
  },
  fallback: {
    eyebrow: 'Plan not ready',
    defaultTitle: 'We could not build your plan right now',
    defaultReason: 'The AI planner could not finish this plan. The live links below still work.',
    newSearch: 'New search',
    route: 'Route',
    trip: 'Trip',
    target: 'Target',
    retry: 'Retry plan',
    retrying: 'Trying again…',
    editDetails: 'Edit trip details',
    checkLiveTitle: 'Check live details yourself',
    checkLiveSubtitle: 'These one-click links open real search and booking pages for this route. They do not depend on the AI service.',
    technicalDetails: 'Technical details',
    status: 'Status',
    reason: 'Reason',
    noDetail: 'No extra detail was returned.',
    footer: 'SafarEasy never invents live seat counts, room inventory, vlog names or publish dates. When live sources are unavailable, it says so.',
    badResponseReason: 'The planner server sent an unexpected reply. Please retry in a moment, or use the live links below.',
    networkErrorReason: 'Your browser could not reach the SafarEasy server. Check your internet connection and try again, or use the live links below.',
  },
  dashboard: {
    copySummary: 'Copy WhatsApp summary',
    copyShort: 'Copy',
    copied: 'Summary copied!',
    failed: 'Copy failed',
    printPdf: 'Print / Save PDF',
    pdfShort: 'PDF',
    editSearch: 'Edit search',
    editShort: 'Edit',
    close: 'Close',
    estimatedBadge: 'Estimated by AI — verify live details via quick links',
    groundedBadge: 'AI plan with live web sources — still verify fares & timings',
    groundedNoUrlsBadge: 'AI plan with a search step — no live source URLs came back; verify details',
    cachedChip: 'Cached 15 min',
    yourPlan: 'Your calm plan',
    targetPerPerson: 'target / person',
    approxKm: 'km approx.',
    bestTime: 'Best time:',
    openQuickLinks: 'Open quick links',
    editTitle: 'Edit search',
    editSubtitle: 'Change any of the five details. Updating builds a fresh plan and resets the budget pickers.',
    updatePlan: 'Update plan',
    perPersonApprox: 'Per person · approx.',
    group: 'Group',
    finalBudgetBtn: 'Final budget',
    nearbySuffix: 'nearby',
    langMismatchNotice: (planLang, currentLang) =>
      `This plan was generated in ${planLang}. Regenerate to read the full itinerary and tips in ${currentLang}.`,
    regenerateInLang: (currentLang) => `Regenerate in ${currentLang}`,
  },
  tabs: {
    cost: 'Cost',
    routes: 'Routes & Times',
    itinerary: 'Itinerary',
    gems: 'Gems',
    nearby: '+1 Day',
    stay: 'Stay',
    guides: 'Vlogs',
    final: 'Final Budget',
  },
  styles: {
    Budget: 'Budget',
    Balanced: 'Balanced',
    Comfort: 'Comfort',
  },
  status: {
    'Within budget': 'Within budget',
    'Slightly over': 'Slightly over',
    'Over budget': 'Over budget',
  },
  placeKinds: {
    City: 'City',
    Town: 'Town',
    Village: 'Village',
    Temple: 'Temple',
    Station: 'Station',
    Airport: 'Airport',
  },
  modes: {
    gov_bus: 'Gov. Bus',
    private_bus: 'Private Bus',
    cab_bus: 'Cab + Bus',
    train: 'Train',
    auto: 'Auto / Shared',
    road: 'Cab / Drive',
    flight: 'Flight',
  },
  periods: {
    Morning: 'Morning',
    Afternoon: 'Afternoon',
    Evening: 'Evening',
  },
  stayNames: {
    Budget: 'Budget',
    'Mid-Range': 'Mid-Range',
    Comfort: 'Comfort',
  },
  checklistTitles: {
    'Packing & weather': 'Packing & weather',
    'Local tips & scams': 'Local tips & scams',
    'Tickets & darshan': 'Tickets & darshan',
  },
  foodTiers: [
    { label: 'Minimal', hint: 'Own food, fruit, tea' },
    { label: 'Basic', hint: 'Local dhaba / canteen' },
    { label: 'Standard', hint: 'Veg thali / normal cafe' },
    { label: 'Comfort', hint: 'AC dining / more snacks' },
  ],
  localTiers: [
    { label: 'Walking only', hint: 'Short walks; no local fare' },
    { label: 'Shared auto / bus', hint: 'Shared autos and city buses' },
    { label: 'Auto / local cab', hint: 'Auto or cab for key hops' },
    { label: 'Private full-day cab', hint: 'Cab with you all day' },
  ],
  cost: {
    eyebrow: 'Cost estimator',
    title: 'See the whole cost, then tune it.',
    subtitle: 'Pick a style, a route and a stay. Every fare, room rate and daily allowance here is an approximate planning estimate.',
    budgetOption: 'Budget option',
    transportMethod: 'Transport method / route',
    stayOption: 'Hotel / stay option',
    ownVehicleOption: 'Own Vehicle (Fuel + Toll)',
    noStayOption: 'No stay — day trip or stay with friends',
    roundTrip: 'round trip',
    perRoomNight: 'room/night',
    selectorNote: '“Budget option” scales only food, local travel and entries. Transport and stay follow the exact route and tier you choose.',
    styleScaleHint: 'food, local & entries',
    estimatedPerPerson: 'Estimated per person',
    groupTotalFor: 'Group total for',
    onTarget: 'Right on your target budget.',
    underTarget: (amt) => `${amt} under your target budget.`,
    overTarget: (amt) => `${amt} over your target budget.`,
    targetLabel: 'Target',
    styleSuffix: 'style',
    compareTransport: 'Compare transport',
    compareSubtitle: 'Tap a card to use it everywhere. Fares are approximate per person.',
    fastest: 'fastest',
    bestValue: 'best-value',
    oneWayPerPerson: 'One-way',
    ownVehicleBanner: (amt) =>
      `Own Vehicle is selected (${amt} per person round trip). Change fuel, mileage, tolls or parking in Final Budget → Step 1, or tap a route card above to switch back.`,
    whereMoneyGoes: 'Where the money goes',
    perPersonWithBuffer: (pct) => `Per person, including ${pct}% emergency buffer`,
    allInclusive: 'all inclusive',
    noCosts: 'No costs at these settings.',
    itemisedTitle: 'Itemised estimate',
    itemisedSubtitle: 'Exact math from your current choices. No hidden totals.',
    colItem: 'Item',
    colCalc: 'How it is calculated',
    colAmount: 'Approx. ₹',
    rowTransport: 'Transport',
    rowTransportSub: 'round trip',
    rowStay: 'Stay',
    rowStaySub: 'room share',
    rowFood: 'Food',
    rowLocal: 'Local travel',
    rowEntries: 'Entries & activities',
    rowSubtotal: 'Subtotal',
    rowSubtotalSub: 'Sum of the rows above',
    rowBuffer: 'Emergency buffer',
    rowTotalPerPerson: 'Total per person',
    rowTotalPerPersonSub: 'Subtotal + buffer',
    rowGroupTotal: 'Total for',
    noStaySelected: 'No stay selected',
    noRouteSelected: 'No route selected',
    approxOneWayFare: 'Approx. one-way fare',
    roomSharingNote: (rooms, travelers, foodLabel, mult) =>
      `Room sharing: ${rooms} room${rooms === 1 ? '' : 's'} for ${travelers} traveler${travelers === 1 ? '' : 's'} (2 per room). Food tier: ${foodLabel} (${mult}×). All figures are approximate and rounded to the nearest rupee.`,
    timingSnapshot: 'Quick timing snapshot',
    ownVehicleTiming: (km) =>
      `You drive, so you set the departure time. Round trip is about ${km} km. Start early to avoid highway traffic and keep breaks flexible.`,
    suggestedCorridor: 'Suggested road corridor:',
    firstMorningSlot: 'First morning slot:',
    fullTimetables: 'Full timetables',
    notice: 'All fares, schedules and tariffs are approximate planning estimates, not live quotes or seat availability. Confirm with the operator, IRCTC, RedBus, the hotel or Google Maps before you pay.',
  },
  routes: {
    eyebrow: 'Routes & times',
    title: 'Every practical way to get there.',
    subtitle: (from, to) =>
      `For ${from} → ${to}. Core modes are always included: state bus, private bus, cab + bus, train and auto / shared. Flight appears only on longer trips with a destination airport.`,
    all: 'All',
    filterNote: (mode) => `Showing only ${mode} details. Choose “All” to compare every mode.`,
    travelTimeApprox: 'Travel time (approx.)',
    whyThisTime: 'Why this time:',
    corridor: 'Route corridor',
    departureWindowsFrom: 'Departure windows from',
    approxTimes: 'Approx. times',
    arrivalNote: 'Arrival note:',
    afterArrive: 'After you arrive:',
    fareBreakdown: 'Fare breakdown',
    perPersonOneWayRound: 'Per person · one-way → round trip',
    oneWayTotal: 'One-way total',
    roundTripX2: 'Round trip × 2',
    footerNote: 'Schedules and fares are approximate. Check the current timetable and seat availability before booking.',
    selectedInCost: 'Selected in Cost',
    useThisRoute: 'Use this route',
    inYourBudget: 'In your budget',
    notice: 'Departure and arrival times are approximate planning windows, not a timetable. Overnight services may arrive the next day. Always check live schedules, boarding points and fares with the operator or on IRCTC / RedBus / Google Maps.',
  },
  itinerary: {
    eyebrow: 'Day by day',
    title: 'A calm, realistic pace for your trip.',
    subtitle: (days) => `Built for exactly ${days} ${days === 1 ? 'day' : 'days'}, with 2–3 stops a day. Timings are flexible suggestions — check current opening hours, darshan rules and dress codes locally.`,
    dayPrefix: 'Day',
    pacing: 'Pacing:',
    mealHint: 'Meal hint:',
    tip: 'Tip:',
    notice: 'This is a flexible plan, not a booking. Temple darshan slots, museum closing days, boat rides and entry fees can change. Re-check them one day before, and keep one evening free for delays.',
  },
  gems: {
    eyebrow: 'Gems',
    title: 'Quiet spots and local kitchens.',
    subtitle: (place) => `A few offbeat ideas and everyday eateries for ${place}. These are suggestions from an AI estimate, not paid promotions. Check recent Google Maps reviews before you go.`,
    spotsTitle: 'Unexplored & offbeat',
    spotsSubtitle: 'Less crowded places that reward an early start.',
    offbeatChip: 'Offbeat',
    emptySpotsTitle: 'No offbeat spots came back',
    emptySpotsText: 'The planner did not return any quiet spots for this route. Try again with a fresh plan, or ask a local at your stay.',
    foodTitle: 'Local favorite eateries',
    foodSubtitle: 'Everyday places for regional food. Ask about Jain or less-spicy options before ordering.',
    mustTry: 'Must try:',
    veg: 'Veg',
    vegNonVeg: 'Veg & non-veg',
    jain: 'Jain options',
    familyFriendly: 'Family-friendly',
    emptyFoodTitle: 'No eateries came back',
    emptyFoodText: 'The planner did not return local food favorites for this route. Look for busy, clean places near your stay and ask for the day’s special.',
    notice: 'Names, dishes and price hints are approximate. Opening hours, hygiene and menus change — check recent reviews on Google Maps and confirm prices before ordering.',
  },
  nearby: {
    eyebrow: '+1 day',
    title: 'Add a nearby day without replanning everything.',
    subtitle: 'These optional extensions are 50–100 km away. Each one adds exactly one day, with its own itemised stay, food, local travel and entry estimate.',
    totalLength: 'Total trip length',
    noNearbyYet: 'no nearby day added yet',
    perPersonTotal: 'Per person total',
    inclBuffer: (pct) => `incl. ${pct}% buffer`,
    groupTotal: 'Group total',
    forWholeGroup: 'for the whole group',
    dayAdded: 'Day added',
    kmAway: (km) => `${km} km away`,
    nearbyLabel: 'Nearby',
    extraCostTitle: 'Extra cost per person / day',
    stay: 'Stay',
    food: 'Food',
    localTransport: 'Local transport',
    entry: 'Entry / activity',
    dayTotal: 'Day total',
    removeBtn: 'Added — remove this day',
    addBtn: 'Add +1 day',
    emptyTitle: 'No nearby extensions came back',
    emptyText: 'The planner did not return any 50–100 km day trips for this route. Your base plan still works exactly as it is.',
    notice: 'Nearby day totals are fixed itemised estimates from the plan: stay + food + local transport + entry. They add to your subtotal, buffer and final totals, but do not change the base days, route or selected stay tier.',
  },
  stay: {
    eyebrow: 'Stay',
    title: 'Pick the stay that fits your day.',
    subtitle: 'Tap a tier to sync it with Cost and Final Budget. Room rates are approximate ranges, not live hotel inventory or quotes.',
    sampleDatesNote: (checkIn, checkOut, travelers) =>
      `You did not enter dates on the home screen. The Google Hotels link uses sample dates ${checkIn} → ${checkOut} and ${travelers} adult${travelers === 1 ? '' : 's'}; change them there if needed.`,
    roomOne: 'room',
    roomMany: 'rooms',
    googleHotels: 'Google Hotels',
    mapsStays: 'Google Maps stays',
    tapToChoose: 'Tap to choose',
    roomRateApprox: 'Room rate · approximate',
    perRoomPerNight: 'per room, per night (before taxes and offers)',
    yourShare: (amt, nights) => `Your share: ${amt} per person for ${nights} night${nights === 1 ? '' : 's'}`,
    bestFor: 'Best for:',
    ratingCheck: 'Rating check:',
    bookingNote: 'Booking note:',
    noStayTitle: 'No stay — day trip or stay with friends',
    noStayDesc: 'Sets the stay cost to ₹0 everywhere. Useful for a same-day trip or when you have your own place to stay. Base-trip costs only.',
    notice: 'Room rates are planning ranges, not live prices or room availability. Compare final prices with taxes on Google Hotels, read recent reviews, and confirm check-in, cancellation and extra-bed rules directly with the property.',
  },
  guides: {
    eyebrow: 'Vlogs & sources',
    title: 'Fresh guides, without made-up names.',
    subtitle: 'SafarEasy shows individual vlog or blog cards only when live Search Grounding returns real URLs. Otherwise, you get one-click pages sorted for fresh results.',
    verifiedTitle: 'Verified live sources',
    verifiedSubtitle: 'These URLs came back from live Search Grounding for this trip. Open them to check current details.',
    groundedChip: 'Grounded',
    openLiveSource: 'Open live source',
    openFreshTitle: 'Open fresh results',
    noInventedChip: 'No invented vlogs',
    openFreshEstimated: 'This plan is a fast AI estimate without web grounding, so there are no verified vlog URLs to show.',
    openFreshNoUrls: 'No verified vlog or blog URLs came back for this plan.',
    openFreshCommon: 'We will not invent channel names, titles or publish dates. Use these real pages instead — they open fresh, live results for your route.',
    checklistTitle: 'Practical checklist',
    checklistSubtitle: 'Three quick checks for packing, local scams and tickets. Add your own before leaving.',
    officialTitle: 'Verified official links',
    officialSubtitle: 'Stable booking, status and map pages. Open the official site to confirm current rules and fares.',
    notice: 'Search results change daily. SafarEasy does not control third-party pages and does not earn from these links. Always check that a booking site is official before you pay.',
  },
  final: {
    eyebrow: 'Final budget',
    title: 'Build the exact trip cost, step by step.',
    subtitle: 'Choose a quick combo or set each step yourself. Every change updates the charts, receipt and WhatsApp summary instantly. All amounts are approximate planning estimates.',
    quickCombos: 'Quick combos',
    quickCombosSub: 'One click sets transport, stay, food, local travel and buffer. Any nearby days you added stay as they are.',
    presets: {
      lowest: { label: 'Lowest Cost', hint: 'Cheapest route + budget stay + minimal extras' },
      gov_premium: { label: 'Gov. Bus + Premium Stay', hint: 'State bus with the Comfort tier' },
      train_auto: { label: 'Train + Auto / Local', hint: 'Train route with autos and local cabs' },
      own_vehicle: { label: 'Own Vehicle (Fuel + Toll)', hint: 'Drive yourself; fuel and tolls split by group' },
    },
    step1Title: 'Transport route',
    step1Sub: 'Pick one route, or drive yourself and split fuel, tolls and parking across travelers.',
    ownVehicleTitle: 'Own Vehicle (Fuel + Toll)',
    builtInCalc: 'Built-in calculator',
    ownVehicleMeta: (km, travelers) => `Round trip ${km} km · fuel + tolls + parking, split across ${travelers}`,
    estimatedShare: 'Estimated share per person · Approx.',
    calcTitle: 'Fuel + toll calculator',
    calcDesc: 'Distance starts from the plan’s approximate road distance. Fuel price is an editable assumption, not a live pump rate. Tolls and parking are for the whole trip.',
    fieldDistance: 'Distance (one-way km)',
    fieldFuel: 'Fuel price (₹ / litre)',
    fieldMileage: 'Mileage (km / litre)',
    fieldTolls: 'Tolls (₹, round trip)',
    fieldParking: 'Parking / other (₹)',
    step2Title: 'Hotel / stay tier',
    step2Sub: (rooms, travelers, nights) =>
      `Room cost is shared: ${rooms} room${rooms === 1 ? '' : 's'} for ${travelers} traveler${travelers === 1 ? '' : 's'}, ${nights} night${nights === 1 ? '' : 's'}. Rates are approximate.`,
    noStayChip: 'No stay',
    noStayCardTitle: 'Day trip or own place',
    noStayCardDesc: 'Use this for a same-day trip or when you stay with friends or family.',
    step3Title: 'Food tier',
    step4Title: 'Local travel tier',
    step5Title: 'Emergency buffer',
    step5Sub: 'A cushion for delays, surge pricing, extra tea stops and small price changes. It is an exact percentage of your subtotal.',
    currentBuffer: (pp, grp) => `Current buffer: ${pp} per person · ${grp} for the group.`,
    allocationTitle: 'Allocation at a glance',
    allocationSub: 'Share of your per-person total, including nearby days and buffer',
    byCategoryTitle: 'Per-person cost by category',
    noCosts: 'No costs at these settings. Add a route, stay or food tier to see the split.',
    receiptTitle: 'Combined receipt',
    totalPerPerson: 'Total per person',
    groupTotalLabel: 'Group total',
    exactTarget: 'Exactly on your target.',
    underTarget: (amt) => `${amt} under your target per person.`,
    overTarget: (amt) => `${amt} over your target per person.`,
    copySummary: 'Copy summary',
    summaryCopied: 'Summary copied!',
    copyFailedHint: 'Clipboard access failed. Select the summary from the receipt above, or try again in a secure browser tab.',
    copyHint: 'Copy summary gives you a WhatsApp-ready message with all selected costs and the approximate-fare note.',
    notice: 'All fares, room rates, food allowances and entry fees are approximate planning estimates, rounded to the nearest rupee. Nothing here is a live quote, a seat count, room inventory or a booking. Verify before you pay, and add your own shopping budget if needed.',
  },
  links: {
    youtubeLabel: 'Recent YouTube vlogs',
    youtubeNote: 'Sorted by latest upload date. No vlog names are invented by SafarEasy.',
    googleGuidesLabel: 'Google travel guides — past 3 months',
    googleGuidesNote: 'Fresh guides from the last 3 months.',
    mapsReviewsLabel: 'Google Maps reviews',
    mapsReviewsNote: 'See recent photos, reviews and opening hours.',
    mapsRouteLabel: 'Google Maps route',
    mapsRouteNote: 'Check the current road route, traffic and transit options.',
    redBusLabel: 'RedBus search',
    redBusNote: 'Check today’s private and state bus options.',
    irctcLabel: 'IRCTC train search',
    irctcNote: 'Official Indian Railways booking site.',
    ntesLabel: 'NTES train status',
    ntesNote: 'Official live train running status and schedules.',
  },
};

export const TRANSLATIONS: Record<Language, Strings> = { hi, hinglish, en };

export function normalizeLanguage(value: unknown): Language {
  if (value === 'en' || value === 'hinglish' || value === 'hi') return value;
  return DEFAULT_LANGUAGE;
}

export function getStrings(language: Language | undefined): Strings {
  return TRANSLATIONS[normalizeLanguage(language)];
}

export function getLanguageLabel(language: Language | undefined): string {
  const norm = normalizeLanguage(language);
  return LANGUAGE_OPTIONS.find((item) => item.id === norm)?.label ?? 'हिन्दी';
}
