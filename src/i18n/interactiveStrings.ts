import type { Language, TravelStyle } from '../types.js';
import type { TripMoodId } from '../lib/themeMood.js';

export interface HomePreset {
  id: string;
  emoji: string;
  from: string;
  to: string;
  days: number;
  travelers: number;
  budgetPerPerson: number;
  style: TravelStyle;
  label: Record<Language, string>;
}

export const HOME_PRESETS: HomePreset[] = [
  {
    id: 'darshan',
    emoji: '🛕',
    from: 'Pune',
    to: 'Shirdi',
    days: 2,
    travelers: 2,
    budgetPerPerson: 5000,
    style: 'Balanced',
    label: {
      hi: 'वीकेंड दर्शन (पुणे → शिर्डी)',
      hinglish: 'Weekend Darshan (Pune → Shirdi)',
      en: 'Weekend Darshan (Pune → Shirdi)',
    },
  },
  {
    id: 'hills',
    emoji: '⛰️',
    from: 'Delhi',
    to: 'Rishikesh',
    days: 3,
    travelers: 4,
    budgetPerPerson: 7500,
    style: 'Budget',
    label: {
      hi: 'पहाड़ व नदी (दिल्ली → ऋषिकेश)',
      hinglish: 'Hills & River (Delhi → Rishikesh)',
      en: 'Hills & River (Delhi → Rishikesh)',
    },
  },
  {
    id: 'beach',
    emoji: '🌊',
    from: 'Mumbai',
    to: 'Alibaug',
    days: 2,
    travelers: 3,
    budgetPerPerson: 6000,
    style: 'Balanced',
    label: {
      hi: 'बीच एस्केप (मुंबई → अलीबाग)',
      hinglish: 'Beach Escape (Mumbai → Alibaug)',
      en: 'Beach Escape (Mumbai → Alibaug)',
    },
  },
  {
    id: 'heritage',
    emoji: '🏰',
    from: 'Jaipur',
    to: 'Udaipur',
    days: 3,
    travelers: 4,
    budgetPerPerson: 9500,
    style: 'Comfort',
    label: {
      hi: 'रॉयल फ़ैमिली (जयपुर → उदयपुर)',
      hinglish: 'Family Heritage (Jaipur → Udaipur)',
      en: 'Family Heritage (Jaipur → Udaipur)',
    },
  },
];

export interface InteractiveStrings {
  moods: Record<TripMoodId, string>;
  homeMode: {
    sentence: string;
    classic: string;
    presetsLabel: string;
    voiceBtn: string;
    voiceListening: string;
    voiceHint: string;
    voiceError: string;
    sentenceParts: {
      iWant: string;
      from: string;
      to: string;
      with: string;
      forDays: string;
      budget: string;
      styleWord: string;
      fromPlaceholder: string;
      toPlaceholder: string;
      budgetPlaceholder: string;
    };
  };
  ticket: {
    passLabel: string;
    pnrLabel: string;
    distanceLabel: string;
    stubSummary: string;
    stubTransport: string;
    stubStay: string;
    flipHint: string;
    postcardBtn: string;
    noStay: string;
    ownVehicle: string;
    roomsNeeded: (r: number) => string;
    roundTripPP: string;
    staySharePP: string;
    styleStamp: string;
  };
  thermostat: {
    adjustBtn: string;
    hideAdjust: string;
    title: string;
    subtitle: string;
    saved: (amt: string) => string;
    over: (amt: string) => string;
    exact: string;
    chips: {
      cheapestRoute: string;
      budgetStyle: string;
      simpleFood: string;
      sharedLocal: string;
      noStay: string;
      lowerBuffer: string;
      addNearby: string;
      upgradeStay: string;
    };
    noChips: string;
  };
  corridor: {
    eyebrow: string;
    title: string;
    subtitle: string;
    cheapSlow: string;
    balanced: string;
    fast: string;
    selectedBadge: string;
    useBtn: string;
    durationLabel: string;
    fareRound: string;
  };
  race: {
    eyebrow: string;
    title: string;
    subtitle: string;
    optionA: string;
    optionB: string;
    ownVehicleOpt: string;
    roundTripPP: string;
    groupTotal: string;
    timeLabel: string;
    comfortLabel: string;
    winnerCheaper: string;
    winnerFaster: string;
    tie: string;
    savingsNote: (amt: string, who: string) => string;
    breakEvenTitle: string;
    breakEvenText: (n: number, transitName: string) => string;
    breakEvenAlready: (transitName: string) => string;
    breakEvenNever: (transitName: string) => string;
    comfortLevels: [string, string, string, string, string];
  };
  timeline: {
    arcTitle: string;
    visitedCount: (done: number, total: number) => string;
    markVisited: string;
    visited: string;
    dragHint: string;
    moveUp: string;
    moveDown: string;
    moveToDay: (d: number) => string;
    resetOrder: string;
    snapTitle: string;
    snapSubtitle: string;
    snapped: string;
    snapBtn: string;
    removeSnap: string;
    dayAddedBadge: string;
  };
  checklist: {
    progressLabel: string;
    readyText: (done: number, total: number) => string;
    addPlaceholder: string;
    addBtn: string;
    deleteItem: string;
    customBadge: string;
    resetBtn: string;
  };
  split: {
    eyebrow: string;
    title: string;
    subtitle: string;
    adultsLabel: string;
    kidsLabel: string;
    kidsHint: string;
    editMembers: string;
    memberPrefix: string;
    skipStay: string;
    skipTransport: string;
    paidAdvance: string;
    perAdultNote: string;
    netToPay: string;
    toReceive: string;
    settled: string;
    copyBtn: string;
    copied: string;
    shareCardBtn: string;
    summaryTitle: (from: string, to: string) => string;
    summaryLine: (name: string, net: number) => string;
    summaryFooter: string;
  };
  postcard: {
    title: string;
    subtitle: string;
    download: string;
    share: string;
    sharedOk: string;
    approxStamp: string;
    topStopsHeading: string;
    perPerson: string;
    groupTotal: string;
    daysSuffix: string;
    travelersSuffix: string;
    close: string;
  };
}

const hi: InteractiveStrings = {
  moods: {
    default: 'क्लासिक सफ़र',
    temple: 'तीर्थ / दर्शन मूड',
    hills: 'पहाड़ व प्रकृति मूड',
    beach: 'समुद्री किनारा मूड',
    heritage: 'विरासत व किले मूड',
  },
  homeMode: {
    sentence: 'आसान वाक्य मोड',
    classic: 'क्लासिक फ़ॉर्म',
    presetsLabel: '1-टैप लोकप्रिय ट्रिप',
    voiceBtn: 'बोलकर भरें',
    voiceListening: 'सुन रहे हैं…',
    voiceHint: 'जैसे: "पुणे से शिर्डी 2 दिन 2 लोग 6000 रुपये"',
    voiceError: 'आवाज़ समझ नहीं आई — कृपया टाइप करें।',
    sentenceParts: {
      iWant: 'मैं',
      from: 'से',
      to: 'जाना चाहता हूँ,',
      with: 'के साथ,',
      forDays: 'के लिए, बजट',
      budget: 'प्रति व्यक्ति और',
      styleWord: 'स्टाइल में।',
      fromPlaceholder: 'पुणे / दिल्ली…',
      toPlaceholder: 'शिर्डी / गोवा…',
      budgetPlaceholder: '6000',
    },
  },
  ticket: {
    passLabel: 'डिजिटल यात्रा पास',
    pnrLabel: 'ट्रिप कोड',
    distanceLabel: 'लगभग दूरी',
    stubSummary: 'सारांश',
    stubTransport: 'सफ़र',
    stubStay: 'ठहरना',
    flipHint: 'विवरण बदलने के लिए स्टब पर टैप करें',
    postcardBtn: 'पोस्टकार्ड बनाएँ',
    noStay: 'डे ट्रिप / ठहरना नहीं',
    ownVehicle: 'अपनी गाड़ी (ईंधन + टोल)',
    roomsNeeded: (r) => `${r} रूम (शेयर्ड)`,
    roundTripPP: 'आना-जाना / व्यक्ति',
    staySharePP: 'ठहरने का हिस्सा / व्यक्ति',
    styleStamp: 'स्टाइल',
  },
  thermostat: {
    adjustBtn: 'तेज़ बदलाव',
    hideAdjust: 'बंद करें',
    title: 'बजट थर्मोस्टैट',
    subtitle: 'एक टैप में खर्च घटाएँ या ट्रिप अपग्रेड करें',
    saved: (amt) => `${amt} बचा`,
    over: (amt) => `${amt} ऊपर`,
    exact: 'बिल्कुल लक्ष्य पर',
    chips: {
      cheapestRoute: 'सबसे सस्ता रूट',
      budgetStyle: 'बजट स्टाइल (AC कम)',
      simpleFood: 'सादा खाना / ढाबा',
      sharedLocal: 'शेयर्ड ऑटो / बस',
      noStay: 'होटल हटाओ (डे ट्रिप)',
      lowerBuffer: '5% बफ़र कम करो',
      addNearby: '+1 दिन आसपास जोड़ो',
      upgradeStay: 'बेहतर स्टे लो',
    },
    noChips: 'सभी बचत विकल्प पहले से चालू हैं।',
  },
  corridor: {
    eyebrow: 'रूट कॉरिडोर स्लाइडर',
    title: 'स्लाइड करें: सस्ता सफ़र ↔ सबसे तेज़ सफ़र',
    subtitle: 'स्लाइडर खिसकाकर देखें कि समय और किराया कैसे बदलता है, फिर पसंद का विकल्प चुनें।',
    cheapSlow: 'सस्ता (किफ़ायती)',
    balanced: 'संतुलित',
    fast: 'तेज़',
    selectedBadge: 'चुना हुआ',
    useBtn: 'यह रूट लगाएँ',
    durationLabel: 'समय',
    fareRound: 'आना-जाना',
  },
  race: {
    eyebrow: 'आमने-सामने तुलना',
    title: 'दो विकल्पों की रेस देखें',
    subtitle: 'बस, ट्रेन, कैब या अपनी गाड़ी में से कोई भी दो चुनकर फ़र्क और ब्रेक-ईवन जानें।',
    optionA: 'विकल्प A',
    optionB: 'विकल्प B',
    ownVehicleOpt: 'अपनी गाड़ी (ईंधन + टोल)',
    roundTripPP: 'आना-जाना / व्यक्ति',
    groupTotal: 'ग्रुप कुल',
    timeLabel: 'समय',
    comfortLabel: 'आराम',
    winnerCheaper: 'ज़्यादा किफ़ायती',
    winnerFaster: 'ज़्यादा तेज़',
    tie: 'बराबर',
    savingsNote: (amt, who) => `${who} से पूरे ग्रुप के लगभग ${amt} बचेंगे।`,
    breakEvenTitle: 'अपनी गाड़ी कब सस्ती पड़ती है?',
    breakEvenText: (n, name) => `${n} या उससे ज़्यादा लोग हों तो ${name} के मुकाबले अपनी गाड़ी सस्ती पड़ेगी।`,
    breakEvenAlready: (name) => `अकेले जाने पर भी अपनी गाड़ी ${name} से सस्ती पड़ रही है।`,
    breakEvenNever: (name) => `मौजूदा दूरी व टोल पर ${name} बड़ी संख्या में भी सस्ता रहता है।`,
    comfortLevels: ['बेसिक', 'सामान्य', 'ठीक-ठाक', 'अच्छा', 'प्रीमियम'],
  },
  timeline: {
    arcTitle: 'दिन की धूप-रेखा (सुबह → दोपहर → शाम)',
    visitedCount: (done, total) => `${done}/${total} घूमी हुई`,
    markVisited: 'घूम लिया',
    visited: 'हो गया',
    dragHint: 'स्पॉट ड्रैग करके दूसरे दिन में ले जाएँ या तीर बटन से क्रम बदलें।',
    moveUp: 'ऊपर',
    moveDown: 'नीचे',
    moveToDay: (d) => `दिन ${d}`,
    resetOrder: 'असली क्रम वापस लाएँ',
    snapTitle: 'आसपास का +1 दिन टाइमलाइन में जोड़ें',
    snapSubtitle: 'बिना पूरा प्लान बदले सीधे कार्ड जोड़ें और बजट में देखें।',
    snapped: 'जुड़ा हुआ',
    snapBtn: '+ टाइमलाइन में जोड़ें',
    removeSnap: 'हटाएँ',
    dayAddedBadge: '+1 दिन',
  },
  checklist: {
    progressLabel: 'तैयारी पूरी',
    readyText: (done, total) => `${total} में से ${done} आइटम तैयार`,
    addPlaceholder: 'अपना आइटम जोड़ें (जैसे प्रसाद डिब्बा, पावर बैंक)…',
    addBtn: 'जोड़ें',
    deleteItem: 'हटाएँ',
    customBadge: 'आपका',
    resetBtn: 'सब अनचेक करें',
  },
  split: {
    eyebrow: 'ग्रुप स्प्लिट व हिसाब',
    title: 'हर एक का सही हिस्सा (UPI तैयार)',
    subtitle: 'किसका कितना देना बाकी है और किसने एडवांस दिया — तुरंत जोड़ें और ग्रुप में कॉपी करें।',
    adultsLabel: 'वयस्क (Adult)',
    kidsLabel: 'बच्चे (रूम शेयर फ्री)',
    kidsHint: 'बच्चे माता-पिता के साथ रूम शेयर करें तो अतिरिक्त रूम खर्च नहीं जोड़ते (अनुमान के लिए)।',
    editMembers: 'सदस्यों का हिसाब बदलें',
    memberPrefix: 'यात्री',
    skipStay: 'रुकना नहीं',
    skipTransport: 'अपना ट्रांसपोर्ट',
    paidAdvance: 'पहले दिया ₹',
    perAdultNote: 'प्रति वयस्क अनुमानित हिस्सा',
    netToPay: 'देना है',
    toReceive: 'लेना है',
    settled: 'बराबर',
    copyBtn: 'UPI हिसाब कॉपी करें',
    copied: 'कॉपी हो गया!',
    shareCardBtn: 'पोस्टकार्ड इमेज',
    summaryTitle: (from, to) => `SafarEasy हिसाब — ${from} → ${to}`,
    summaryLine: (name, net) =>
      net > 0 ? `• ${name}: देना है ₹${net}` : net < 0 ? `• ${name}: लेना है ₹${Math.abs(net)}` : `• ${name}: बराबर`,
    summaryFooter: '(लगभग अनुमान — भुगतान से पहले आपस में पुष्टि करें)',
  },
  postcard: {
    title: 'आपका शेयर करने लायक ट्रिप पोस्टकार्ड',
    subtitle: 'इसे डाउनलोड करें या सीधे फ़ैमिली WhatsApp ग्रुप में भेजें।',
    download: 'PNG डाउनलोड करें',
    share: 'शेयर करें',
    sharedOk: 'शेयर हो गया!',
    approxStamp: 'लगभग अनुमान · SafarEasy',
    topStopsHeading: 'मुख्य आकर्षण',
    perPerson: 'प्रति व्यक्ति लगभग',
    groupTotal: 'ग्रुप कुल',
    daysSuffix: 'दिन',
    travelersSuffix: 'यात्री',
    close: 'बंद करें',
  },
};

const hinglish: InteractiveStrings = {
  moods: {
    default: 'Classic Safar',
    temple: 'Temple / Darshan Mood',
    hills: 'Hills & Nature Mood',
    beach: 'Beach Coastal Mood',
    heritage: 'Heritage & Fort Mood',
  },
  homeMode: {
    sentence: 'Story Sentence Mode',
    classic: 'Classic Form',
    presetsLabel: '1-Tap Popular Trips',
    voiceBtn: 'Bolkar bharo',
    voiceListening: 'Sun rahe hain…',
    voiceHint: 'Try: "Pune se Shirdi 2 din 2 log 6000"',
    voiceError: 'Voice samajh nahi aaya — type karke try karein.',
    sentenceParts: {
      iWant: 'Main',
      from: 'se',
      to: 'jaana chahta hoon,',
      with: 'ke saath,',
      forDays: 'ke liye, budget',
      budget: 'per person aur',
      styleWord: 'style mein.',
      fromPlaceholder: 'Pune / Delhi…',
      toPlaceholder: 'Shirdi / Goa…',
      budgetPlaceholder: '6000',
    },
  },
  ticket: {
    passLabel: 'Digital Yatra Pass',
    pnrLabel: 'Trip Code',
    distanceLabel: 'Approx. Distance',
    stubSummary: 'Summary',
    stubTransport: 'Transport',
    stubStay: 'Stay',
    flipHint: 'Details dekhne ke liye stub par tap karein',
    postcardBtn: 'Postcard PNG',
    noStay: 'Day trip / no stay',
    ownVehicle: 'Apni gaadi (Fuel + Tolls)',
    roomsNeeded: (r) => `${r} room${r === 1 ? '' : 's'} shared`,
    roundTripPP: 'Round trip / person',
    staySharePP: 'Stay share / person',
    styleStamp: 'Style',
  },
  thermostat: {
    adjustBtn: 'Quick Tweak',
    hideAdjust: 'Band karo',
    title: 'Budget Thermostat',
    subtitle: '1 tap mein kharch balance karein ya upgrade dekhein',
    saved: (amt) => `${amt} bacha`,
    over: (amt) => `${amt} upar`,
    exact: 'Exact target par',
    chips: {
      cheapestRoute: 'Sasta route lo',
      budgetStyle: 'Budget style (AC kam)',
      simpleFood: 'Simple dhaba food',
      sharedLocal: 'Shared auto / bus',
      noStay: 'Hotel hatao (Day trip)',
      lowerBuffer: '5% buffer kam karo',
      addNearby: '+1 din nearby jodo',
      upgradeStay: 'Better stay lo',
    },
    noChips: 'Saare saving tweaks pehle se applied hain.',
  },
  corridor: {
    eyebrow: 'Route Corridor Slider',
    title: 'Slide karke dekho: Sasta ↔ Tez safar',
    subtitle: 'Slider drag karein aur dekhein mode, duration aur ₹ fare kaise badalta hai.',
    cheapSlow: 'Sasta (Slow)',
    balanced: 'Balanced',
    fast: 'Tez (Fast)',
    selectedBadge: 'Selected',
    useBtn: 'Ye route chuno',
    durationLabel: 'Time',
    fareRound: 'Round trip',
  },
  race: {
    eyebrow: 'Head-to-Head Compare',
    title: 'Do options ki race dekho',
    subtitle: 'Bus, train, cab ya apni gaadi mein se koi bhi 2 select karke compare karein.',
    optionA: 'Option A',
    optionB: 'Option B',
    ownVehicleOpt: 'Apni gaadi (Fuel + Tolls)',
    roundTripPP: 'Round trip / person',
    groupTotal: 'Group total',
    timeLabel: 'Time',
    comfortLabel: 'Comfort',
    winnerCheaper: 'Sasta',
    winnerFaster: 'Tez',
    tie: 'Equal',
    savingsNote: (amt, who) => `${who} se poore group ke approx. ${amt} bachte hain.`,
    breakEvenTitle: 'Apni gaadi kab sasti padegi?',
    breakEvenText: (n, name) => `${n}+ log hon toh ${name} ke comparison mein apni gaadi sasti padti hai.`,
    breakEvenAlready: (name) => `1 person ke liye bhi apni gaadi ${name} se sasti hai.`,
    breakEvenNever: (name) => `Is distance par ${name} bade group mein bhi sasta rehta hai.`,
    comfortLevels: ['Basic', 'Simple', 'Decent', 'Good', 'Premium'],
  },
  timeline: {
    arcTitle: 'Sun-Arc Timeline (Subah → Dopahar → Shaam)',
    visitedCount: (done, total) => `${done}/${total} visited`,
    markVisited: 'Ho gaya?',
    visited: 'Visited',
    dragHint: 'Stops drag karke din badlein ya buttons se order adjust karein.',
    moveUp: 'Up',
    moveDown: 'Down',
    moveToDay: (d) => `Day ${d}`,
    resetOrder: 'Reset order',
    snapTitle: 'Nearby +1 din timeline mein snap karein',
    snapSubtitle: 'Base plan badle bina extra din card jodo aur budget live dekho.',
    snapped: 'Added',
    snapBtn: '+ Snap to timeline',
    removeSnap: 'Remove',
    dayAddedBadge: '+1 Day',
  },
  checklist: {
    progressLabel: 'Trip Ready',
    readyText: (done, total) => `${total} mein se ${done} items checked`,
    addPlaceholder: 'Apna item add karein (jaise Prasad box, Power bank)…',
    addBtn: 'Add',
    deleteItem: 'Delete',
    customBadge: 'Custom',
    resetBtn: 'Sab uncheck',
  },
  split: {
    eyebrow: 'Group Split & UPI Hisaab',
    title: 'Har ek ka hisaab ek jagah',
    subtitle: 'Kids, advance payments aur skip toggles ke saath live split calculate karein.',
    adultsLabel: 'Adults',
    kidsLabel: 'Kids (free room share)',
    kidsHint: 'Kids agar same room share karein toh extra room cost skip rakhein.',
    editMembers: 'Members customize karein',
    memberPrefix: 'Traveler',
    skipStay: 'No stay',
    skipTransport: 'Own transport',
    paidAdvance: 'Paid ₹',
    perAdultNote: 'Approx. share per adult',
    netToPay: 'Dena hai',
    toReceive: 'Lena hai',
    settled: 'Settled',
    copyBtn: 'Copy UPI Hisaab',
    copied: 'Copied!',
    shareCardBtn: 'Postcard Image',
    summaryTitle: (from, to) => `SafarEasy Hisaab — ${from} → ${to}`,
    summaryLine: (name, net) =>
      net > 0 ? `• ${name}: dena hai ₹${net}` : net < 0 ? `• ${name}: lena hai ₹${Math.abs(net)}` : `• ${name}: settled`,
    summaryFooter: '(Approx. estimate — confirm before settling)',
  },
  postcard: {
    title: 'Shareable Trip Postcard',
    subtitle: 'Download PNG ya seedha family WhatsApp group mein share karein.',
    download: 'Download PNG',
    share: 'Share Card',
    sharedOk: 'Shared!',
    approxStamp: 'Approx. Estimate · SafarEasy',
    topStopsHeading: 'Top Highlights',
    perPerson: 'Per person approx.',
    groupTotal: 'Group total',
    daysSuffix: 'din',
    travelersSuffix: 'log',
    close: 'Close',
  },
};

const en: InteractiveStrings = {
  moods: {
    default: 'Classic Journey',
    temple: 'Temple / Darshan Mood',
    hills: 'Hills & Nature Mood',
    beach: 'Coastal Beach Mood',
    heritage: 'Heritage & Fort Mood',
  },
  homeMode: {
    sentence: 'Sentence Builder',
    classic: 'Classic Form',
    presetsLabel: '1-Tap Popular Trips',
    voiceBtn: 'Voice input',
    voiceListening: 'Listening…',
    voiceHint: 'Try: "Pune to Shirdi 2 days 2 people 6000"',
    voiceError: 'Could not catch that — please type it in.',
    sentenceParts: {
      iWant: 'I want to go from',
      from: 'to',
      to: 'with',
      with: 'for',
      forDays: 'with a budget of',
      budget: 'per person, traveling',
      styleWord: 'style.',
      fromPlaceholder: 'Pune / Delhi…',
      toPlaceholder: 'Shirdi / Goa…',
      budgetPlaceholder: '6000',
    },
  },
  ticket: {
    passLabel: 'Digital Yatra Pass',
    pnrLabel: 'Trip Code',
    distanceLabel: 'Approx. Distance',
    stubSummary: 'Summary',
    stubTransport: 'Transport',
    stubStay: 'Stay',
    flipHint: 'Tap a stub to switch ticket details',
    postcardBtn: 'Postcard PNG',
    noStay: 'Day trip / no stay',
    ownVehicle: 'Own vehicle (Fuel + Tolls)',
    roomsNeeded: (r) => `${r} room${r === 1 ? '' : 's'} shared`,
    roundTripPP: 'Round trip / person',
    staySharePP: 'Stay share / person',
    styleStamp: 'Style',
  },
  thermostat: {
    adjustBtn: 'Quick Tweak',
    hideAdjust: 'Hide',
    title: 'Budget Thermostat',
    subtitle: 'Re-balance cost or upgrade in one tap',
    saved: (amt) => `${amt} under`,
    over: (amt) => `${amt} over`,
    exact: 'On target',
    chips: {
      cheapestRoute: 'Cheapest route',
      budgetStyle: 'Budget style',
      simpleFood: 'Simple dhaba food',
      sharedLocal: 'Shared auto / bus',
      noStay: 'Skip hotel (Day trip)',
      lowerBuffer: 'Trim 5% buffer',
      addNearby: 'Add +1 nearby day',
      upgradeStay: 'Upgrade stay',
    },
    noChips: 'All saving tweaks are already active.',
  },
  corridor: {
    eyebrow: 'Route Corridor Slider',
    title: 'Scrub from Cheapest to Fastest',
    subtitle: 'Slide across options to watch mode, duration, and ₹ fare morph live.',
    cheapSlow: 'Cheapest',
    balanced: 'Balanced',
    fast: 'Fastest',
    selectedBadge: 'Selected',
    useBtn: 'Use this route',
    durationLabel: 'Duration',
    fareRound: 'Round trip',
  },
  race: {
    eyebrow: 'Side-by-Side Compare',
    title: 'Race any two travel options',
    subtitle: 'Compare Bus, Train, Cab, Flight, or Own Vehicle with break-even math.',
    optionA: 'Option A',
    optionB: 'Option B',
    ownVehicleOpt: 'Own vehicle (Fuel + Tolls)',
    roundTripPP: 'Round trip / person',
    groupTotal: 'Group total',
    timeLabel: 'Time',
    comfortLabel: 'Comfort',
    winnerCheaper: 'Cheaper',
    winnerFaster: 'Faster',
    tie: 'Tie',
    savingsNote: (amt, who) => `${who} saves your group roughly ${amt} round-trip.`,
    breakEvenTitle: 'When is Own Vehicle cheaper?',
    breakEvenText: (n, name) => `At ${n}+ travelers, Own Vehicle becomes cheaper than ${name}.`,
    breakEvenAlready: (name) => `Even solo, Own Vehicle beats ${name} on cost.`,
    breakEvenNever: (name) => `At this distance and toll cost, ${name} stays cheaper even for a large group.`,
    comfortLevels: ['Basic', 'Simple', 'Decent', 'Good', 'Premium'],
  },
  timeline: {
    arcTitle: 'Sun-Arc Timeline (Morning → Afternoon → Evening)',
    visitedCount: (done, total) => `${done}/${total} visited`,
    markVisited: 'Mark done',
    visited: 'Visited',
    dragHint: 'Drag stops between days or use arrow buttons to reorder.',
    moveUp: 'Up',
    moveDown: 'Down',
    moveToDay: (d) => `Day ${d}`,
    resetOrder: 'Reset order',
    snapTitle: 'Snap a +1 nearby day into this timeline',
    snapSubtitle: 'Add an extra day card directly without changing your base plan.',
    snapped: 'Added',
    snapBtn: '+ Add to timeline',
    removeSnap: 'Remove',
    dayAddedBadge: '+1 Day',
  },
  checklist: {
    progressLabel: 'Trip Ready',
    readyText: (done, total) => `${done} of ${total} items checked`,
    addPlaceholder: 'Add your own item (e.g. Power bank, Medicine)…',
    addBtn: 'Add',
    deleteItem: 'Delete',
    customBadge: 'Custom',
    resetBtn: 'Uncheck all',
  },
  split: {
    eyebrow: 'Group Split & UPI Calc',
    title: 'Exact per-person split',
    subtitle: 'Track kids, skipped rooms/transport, and advance payments with copyable text.',
    adultsLabel: 'Adults',
    kidsLabel: 'Kids (free room share)',
    kidsHint: 'Assumes kids share existing rooms with no extra room charge.',
    editMembers: 'Customize members',
    memberPrefix: 'Traveler',
    skipStay: 'No stay',
    skipTransport: 'Own ride',
    paidAdvance: 'Paid ₹',
    perAdultNote: 'Estimated share per adult',
    netToPay: 'Owes',
    toReceive: 'Gets back',
    settled: 'Settled',
    copyBtn: 'Copy Split Text',
    copied: 'Copied!',
    shareCardBtn: 'Postcard Image',
    summaryTitle: (from, to) => `SafarEasy Split — ${from} → ${to}`,
    summaryLine: (name, net) =>
      net > 0 ? `• ${name}: owes ₹${net}` : net < 0 ? `• ${name}: gets back ₹${Math.abs(net)}` : `• ${name}: settled`,
    summaryFooter: '(Approximate estimate — verify before transferring)',
  },
  postcard: {
    title: 'Shareable Trip Postcard',
    subtitle: 'Download PNG or share straight to your WhatsApp group.',
    download: 'Download PNG',
    share: 'Share Card',
    sharedOk: 'Shared!',
    approxStamp: 'Approx. Estimate · SafarEasy',
    topStopsHeading: 'Top Highlights',
    perPerson: 'Per person approx.',
    groupTotal: 'Group total',
    daysSuffix: 'days',
    travelersSuffix: 'travelers',
    close: 'Close',
  },
};

const DICT: Record<Language, InteractiveStrings> = { hi, hinglish, en };

export function getInteractiveStrings(language: Language): InteractiveStrings {
  return DICT[language] ?? DICT.hi;
}
