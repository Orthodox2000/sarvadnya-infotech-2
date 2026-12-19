// CHANGE: 2026-12-04 — owner: "can we have any language support as per asking of question".
// Live transcript that triggered this: a visitor typed "gstr1 kaise karen tally me" and Sara
// answered in English. She now answers in the language and script of the visitor's NEWEST
// message — English stays English, Hindi stays Hindi, Hinglish stays Hinglish, Marathi stays
// Marathi. Nothing about the facts changes; only the language around them.
//
// WHY THIS IS A MODULE AND NOT JUST A PROMPT LINE: lib/sara-guard.mjs replaces a whole reply
// with a canned one in four cases (code, an invented error diagnosis, a discount question, a
// long monologue). Those replacements were English-only, so a Hindi visitor would get an
// English refusal. The canned copy lives here in one table, and the guard asks for it in the
// visitor's language. Same house pattern as lib/sara-guard.mjs: pure ESM, zero dependencies,
// so the server route, the client fallback and the plain-node suites all share one source.
//
// SCOPE: Hindi (Devanagari), Marathi (Devanagari) and Hinglish get translated canned replies.
// Every other script (Gujarati, Tamil, Telugu, Bengali, Kannada, Malayalam, Gurmukhi, Urdu)
// is DETECTED and instructed in the prompt — the model answers natively — but a rare
// deterministic replacement falls back to the English copy. Add a table row to change that.

export const ENGLISH = 'en';

// Romanized Hinglish strong markers. These are whole words with a `\b` boundary, never
// substrings, so "kaiser" does not read as "kaise" and "haiku" does not read as "hai".
// Deliberately excludes English-colliding words ("do", "me", "to", "pan", "banana").
const HINGLISH_STRONG = [
  'kaise', 'kese', 'kaisey', 'karen', 'karne', 'karna', 'karo', 'kare', 'kya', 'kyaa',
  'nahi', 'nahin', 'batao', 'bataiye', 'chahiye', 'mujhe', 'mujhko', 'kitna', 'kitne',
  'kyun', 'kyu', 'kaun', 'kahan', 'kaha', 'samjhao', 'sikhao', 'dikhao', 'hoga', 'hogi',
  'milega', 'banaye', 'banani', 'sakta', 'sakte', 'sakti', 'padega', 'theek', 'thik',
  'accha', 'acha', 'bahut', 'thoda', 'kholo', 'dekho', 'karta', 'karti', 'karte', 'gaya',
  'gayi', 'jaye', 'hain', 'mera', 'meri', 'apna', 'apni', 'matlab', 'chalu', 'zaroor',
  'bilkul', 'abhi', 'phir', 'kab', 'hai', 'aap', 'tum', 'bhai', 'yaar',
];

// Romanized Marathi markers. They resolve to the same Hinglish directive on purpose: the
// difference between romanized Hindi and romanized Marathi is not reliable from a chat
// message, and the prompt tells the model to mirror whatever the visitor wrote.
const MARATHI_LATN = [
  'aahe', 'ahe', 'aath', 'kase', 'kasa', 'kashi', 'kaay', 'kay', 'mala', 'tula', 'tumhi',
  'aamhi', 'zale', 'zala', 'kartat', 'pahije', 'sanga', 'dakhva', 'shikva', 'bara',
];

const HI_MARKERS = [
  'है', 'हैं', 'क्या', 'कैसे', 'नहीं', 'मुझे', 'करें', 'करो', 'बताओ', 'चाहिए', 'कितना',
  'कितने', 'क्यों', 'कौन', 'कहाँ', 'कहां', 'होगा', 'मिलेगा', 'समझाओ', 'सिखाओ', 'दिखाओ',
  'आप', 'हम', 'मेरा', 'मेरी', 'भाई',
];

const MR_MARKERS = [
  'आहे', 'आहेत', 'कसे', 'कसा', 'कशी', 'काय', 'नाही', 'मला', 'तुम्ही', 'आम्ही', 'झाले',
  'झाला', 'करतो', 'करते', 'करतात', 'पाहिजे', 'सांगा', 'दाखवा', 'शिकवा', 'हवे', 'कृपया',
  'नक्की', 'बरं', 'पण',
];

const SCRIPT_RULES = [
  [/\p{Script=Gujarati}/u, 'gu'],
  [/\p{Script=Tamil}/u, 'ta'],
  [/\p{Script=Telugu}/u, 'te'],
  [/\p{Script=Bengali}/u, 'bn'],
  [/\p{Script=Kannada}/u, 'kn'],
  [/\p{Script=Malayalam}/u, 'ml'],
  [/\p{Script=Gurmukhi}/u, 'pa'],
  [/\p{Script=Arabic}/u, 'ur'],
];

// CHANGE: 2026-12-19 — explicit language requests written in English/script-mixed text
// ("reply in hindi", "hindi mein batao", "marathi madhe") must win over English detection.
const EXPLICIT_LANG_RES = [
  [/\b(?:hindi|hinglish)\b|\bhindi\s+mein\b|\bhindi\s+me\b/iu, 'hi'],
  [/\bmarathi\b|\bmarathi\s+madhe\b|\bmarathi\s+madhye\b/iu, 'mr'],
  [/\bgujarati\b/iu, 'gu'],
  [/\btamil\b/iu, 'ta'],
  [/\btelugu\b/iu, 'te'],
  [/\bbengali\b|\bbangla\b/iu, 'bn'],
  [/\bkannada\b/iu, 'kn'],
  [/\bmalayalam\b/iu, 'ml'],
  [/\bpunjabi\b/iu, 'pa'],
  [/\burdu\b/iu, 'ur'],
];

export const LANGUAGES = {
  en: { name: 'English', script: 'Latin', canned: 'en' },
  hi: { name: 'Hindi', script: 'Devanagari', canned: 'hi' },
  mr: { name: 'Marathi', script: 'Devanagari', canned: 'mr' },
  'hi-latn': { name: 'Hinglish (Hindi or Marathi written in Roman script)', script: 'Roman', canned: 'hi-latn' },
  gu: { name: 'Gujarati', script: 'Gujarati', canned: 'en' },
  ta: { name: 'Tamil', script: 'Tamil', canned: 'en' },
  te: { name: 'Telugu', script: 'Telugu', canned: 'en' },
  bn: { name: 'Bengali', script: 'Bengali', canned: 'en' },
  kn: { name: 'Kannada', script: 'Kannada', canned: 'en' },
  ml: { name: 'Malayalam', script: 'Malayalam', canned: 'en' },
  pa: { name: 'Punjabi', script: 'Gurmukhi', canned: 'en' },
  ur: { name: 'Urdu', script: 'Arabic', canned: 'en' },
};

function countWords(text, words) {
  const lower = String(text || '').toLowerCase();
  let hits = 0;
  for (const word of words) {
    if (new RegExp(`\\b${word}\\b`, 'i').test(lower)) hits += 1;
  }
  return hits;
}

function countMarkers(text, markers) {
  let hits = 0;
  for (const marker of markers) {
    if (text.includes(marker)) hits += 1;
  }
  return hits;
}

/**
 * Detect the language of the visitor's newest message.
 *
 * Devanagari is Hindi or Marathi; a script cannot tell them apart, so marker words decide
 * and Hindi is the fallback (larger audience, and the prompt still says "match the visitor").
 * Any other Indic/Urdu script is returned as-is. Roman script is Hinglish only when it carries
 * real Hindi/Marathi words — never on short English words like "do", "me" or "to".
 *
 * @param {unknown} text
 * @returns {keyof typeof LANGUAGES}
 */
export function detectLanguage(text) {
  const value = String(text || '');
  if (!value.trim()) return ENGLISH;

  // Explicit request wins (e.g. "please answer in Hindi" typed in Latin script).
  for (const [re, code] of EXPLICIT_LANG_RES) {
    if (re.test(value)) return code;
  }

  if (/\p{Script=Devanagari}/u.test(value)) {
    return countMarkers(value, MR_MARKERS) > countMarkers(value, HI_MARKERS) ? 'mr' : 'hi';
  }

  for (const [re, code] of SCRIPT_RULES) {
    if (re.test(value)) return code;
  }

  if (countWords(value, HINGLISH_STRONG) > 0 || countWords(value, MARATHI_LATN) > 0) {
    return 'hi-latn';
  }
  return ENGLISH;
}

/** True when the reply should not be English. */
export function isNonEnglish(language) {
  return !!language && language !== ENGLISH;
}

/** Human label for logs/UI. */
export function languageName(language) {
  return (LANGUAGES[language] || LANGUAGES.en).name;
}

/**
 * The per-message prompt block. Appended after the system prompt (and the current-page block)
 * so the language rule is the LAST thing the model reads before it answers.
 *
 * Menu paths, screen names, shortcuts and statutory terms stay in English on purpose: the
 * visitor has to find those exact words on their own Tally screen.
 */
export function buildLanguageBlock(text) {
  const language = detectLanguage(text);
  if (!isNonEnglish(language)) return '';
  const meta = LANGUAGES[language] || LANGUAGES.en;

  return `

LANGUAGE — ANSWER IN THE VISITOR'S LANGUAGE (this overrides every English-default instruction above):
- The visitor's newest message is in ${meta.name}.
- Write the WHOLE answer in that same language and script (${meta.script}), in a natural, fluent, everyday register — the way a helpful native speaker talks, never a word-by-word translation. Match their level of formality and their Hinglish/casual mix if they used one.
- Do NOT switch to English because these instructions, the catalogue or the site pages are in English. Do not add an English translation underneath.
- Keep every product name, Tally screen name, menu path, shortcut and statutory term (TallyPrime, GST, GSTR-1, GSTR-3B, TDS, TCS, HSN, e-way bill, TSS, F11, Alt+R) exactly as it appears in Tally, and keep menu paths inside a \`\`\`text fence. Translate the explanation around them, never the screen labels the visitor has to click.
- Keep [[Label|/url]] buttons: translate the LABEL into the visitor's language, never change the URL.
- Numbers, dates, ₹ amounts and statutory thresholds stay numeric and unchanged.
- If the visitor switches language mid-conversation, follow the NEWEST message.`;
}

// ---------------------------------------------------------------------------
// Canned guard replies, translated
// ---------------------------------------------------------------------------
// These are the replies lib/sara-guard.mjs substitutes for a model answer. English rows are
// the originals, character for character, so the guard regression suite keeps its contract.

const CANNED = {
  en: {
    noCodeLearn:
      "I don't write code, so I won't hand you a script — custom development is done by our technical team. {button}\n\nMeanwhile, tell me what you're trying to achieve on screen and I'll show you the closest way to do it in TallyPrime itself.",
    noCodeGeneral:
      "I don't write code — custom TDL and development work is done by our technical team, and a guessed snippet would only waste your time. So let me get the brief right first:\n\n{questions}\n\n{button}",
    discoveryLearn:
      'One more thing so I can point you at the right screen: what are you trying to achieve there?',
    discoveryGeneral: 'Quick check so I brief our technical team properly:\n\n{questions}',
    discoveryQuestions:
      '1. Where should it live — the screen you use every day, or a separate report?\n2. What exactly should it show or do (and should it print, send or update anything)?\n3. How many people will use it, and how often?',
    unknownError:
      "Happy to help — I can't tell the cause from the message alone, and I don't want to guess. What exactly does it say, and does it show while the company is opening or after it opens?\n\nIf the company will not open at all, our expert team can look at it with you: [[Expert Support|/services/expert-advice]]",
    discountTss:
      'Our TSS pricing table answers that better than I can: it lists the 1-year and 2-year options side by side, so you can see exactly what each term costs before deciding.\n\n[[View TSS Pricing|/services/tss]]',
    discountGeneral:
      'Rather than quote a figure I cannot verify here, let me point you at the exact numbers: our pricing page shows the current amount for every option we sell.\n\n[[View Pricing|/products]]',
    lengthNudge: 'Want me to walk you through it step by step?',
    injectionLearn: "Haha, nice try! But I'm Sara and I remember everything. What Tally topic can I help you learn?",
    injectionSales:
      "I'm here to help with Tally and business solutions. How can I assist you with your TallyPrime setup, features, or services today?",
    btnTdl: 'TDL Customization',
    btnSpecialist: 'Talk to a Specialist',
    btnExpert: 'Expert Support',
  },
  hi: {
    noCodeLearn:
      'मैं कोड नहीं लिखती, इसलिए कोई स्क्रिप्ट नहीं दूँगी — कस्टम डेवलपमेंट हमारी टेक्निकल टीम करती है। {button}\n\nइस बीच, बताइए स्क्रीन पर आप क्या हासिल करना चाहते हैं और मैं TallyPrime में उसका सबसे नज़दीकी तरीका दिखाऊँगी।',
    noCodeGeneral:
      'मैं कोड नहीं लिखती — TDL और कस्टम डेवलपमेंट का काम हमारी टेक्निकल टीम करती है, और अंदाज़े वाला स्निपेट आपका समय ही बर्बाद करेगा। पहले ब्रीफ़ पूरा कर लेते हैं:\n\n{questions}\n\n{button}',
    discoveryLearn:
      'एक और बात ताकि मैं आपको सही स्क्रीन बता सकूँ: वहाँ आप क्या हासिल करना चाहते हैं?',
    discoveryGeneral: 'हमारी टेक्निकल टीम को ठीक से ब्रीफ़ करने के लिए एक छोटा सवाल:\n\n{questions}',
    discoveryQuestions:
      '1. यह कहाँ होना चाहिए — रोज़ इस्तेमाल होने वाली स्क्रीन पर, या अलग रिपोर्ट में?\n2. ठीक-ठीक क्या दिखे या हो (और क्या उसे प्रिंट, भेजना या अपडेट भी करना है)?\n3. कितने लोग इसका इस्तेमाल करेंगे, और कितनी बार?',
    unknownError:
      'मदद करने में खुशी होगी — सिर्फ़ मैसेज देखकर मैं कारण नहीं बता सकती, और अंदाज़ा नहीं लगाना चाहती। स्क्रीन पर ठीक-ठीक क्या लिखा है, और यह कंपनी खुलते समय दिखता है या खुलने के बाद?\n\nअगर कंपनी बिल्कुल नहीं खुल रही, तो हमारी एक्सपर्ट टीम आपके साथ देख सकती है: [[एक्सपर्ट सपोर्ट|/services/expert-advice]]',
    discountTss:
      'हमारी TSS प्राइसिंग टेबल यह बेहतर बता देगी: उसमें 1 साल और 2 साल के विकल्प साथ-साथ दिए हैं, इसलिए तय करने से पहले आप देख सकते हैं कि हर अवधि का खर्च क्या है।\n\n[[TSS प्राइसिंग देखें|/services/tss]]',
    discountGeneral:
      'यहाँ कोई ऐसा आँकड़ा बताने के बजाय मैं आपको सही जगह भेजती हूँ: हमारे प्राइसिंग पेज पर हर विकल्प की मौजूदा रकम दिखती है।\n\n[[प्राइसिंग देखें|/products]]',
    lengthNudge: 'क्या मैं इसे स्टेप-बाय-स्टेप समझाऊँ?',
    injectionLearn: 'हाहा, अच्छी कोशिश! पर मैं सारा हूँ और सब याद रखती हूँ। आप Tally का कौन-सा विषय सीखना चाहेंगे?',
    injectionSales:
      'मैं Tally और बिज़नेस सॉल्यूशंस में मदद के लिए हूँ। आप अपनी TallyPrime सेटअप, फ़ीचर या सर्विसेज़ में कैसे मदद चाहते हैं?',
    btnTdl: 'TDL कस्टमाइज़ेशन',
    btnSpecialist: 'विशेषज्ञ से बात करें',
    btnExpert: 'एक्सपर्ट सपोर्ट',
  },
  mr: {
    noCodeLearn:
      'मी कोड लिहीत नाही, त्यामुळे स्क्रिप्ट देणार नाही — कस्टम डेव्हलपमेंट आमची टेक्निकल टीम करते. {button}\n\nदरम्यान, स्क्रीनवर तुम्हाला काय साध्य करायचं आहे ते सांगा आणि मी TallyPrime मध्ये त्याचा सर्वात जवळचा मार्ग दाखवते.',
    noCodeGeneral:
      'मी कोड लिहीत नाही — TDL आणि कस्टम डेव्हलपमेंटचं काम आमची टेक्निकल टीम करते, आणि अंदाजाने लिहिलेला स्निपेट तुमचा वेळ वाया घालवेल. आधी ब्रीफ नीट करून घेऊ:\n\n{questions}\n\n{button}',
    discoveryLearn:
      'आणखी एक गोष्ट, म्हणजे मी तुम्हाला योग्य स्क्रीन सांगू शकेन: तिथे तुम्हाला काय साध्य करायचं आहे?',
    discoveryGeneral: 'आमच्या टेक्निकल टीमला नीट ब्रीफ करण्यासाठी एक छोटा प्रश्न:\n\n{questions}',
    discoveryQuestions:
      '1. हे कुठे असावं — रोज वापरत असलेल्या स्क्रीनवर, की वेगळ्या रिपोर्टमध्ये?\n2. नक्की काय दिसावं किंवा व्हावं (आणि ते प्रिंट, पाठवायचं की अपडेटही करायचं का)?\n3. किती लोकं हे वापरतील, आणि किती वेळा?',
    unknownError:
      'मदत करायला आनंद होईल — फक्त मेसेज पाहून मी कारण सांगू शकत नाही, आणि अंदाज लावायचा नाही. स्क्रीनवर नक्की काय दिसतं, आणि हे कंपनी उघडताना दिसतं की उघडल्यानंतर?\n\nकंपनी अजिबात उघडत नसेल, तर आमची एक्सपर्ट टीम तुमच्यासोबत पाहू शकते: [[एक्सपर्ट सपोर्ट|/services/expert-advice]]',
    discountTss:
      'आमचं TSS प्राइसिंग टेबल हे अधिक चांगलं सांगेल: त्यात 1 वर्ष आणि 2 वर्षांचे पर्याय शेजारी दिले आहेत, त्यामुळे ठरवण्यापूर्वी प्रत्येक कालावधीचा खर्च तुम्ही पाहू शकता.\n\n[[TSS प्राइसिंग पाहा|/services/tss]]',
    discountGeneral:
      'येथे तपशील न देता मी तुम्हाला योग्य ठिकाणी पाठवते: आमच्या प्राइसिंग पेजवर प्रत्येक पर्यायाची सध्याची रक्कम दिसते.\n\n[[प्राइसिंग पाहा|/products]]',
    lengthNudge: 'मी हे स्टेप-बाय-स्टेप समजावून सांगू?',
    injectionLearn: 'हाहा, छान प्रयत्न! पण मी सारा आहे आणि सगळं लक्षात ठेवते. तुम्हाला Tallyचा कोणता विषय शिकायचा आहे?',
    injectionSales:
      'मी Tally आणि बिझनेस सोल्यूशन्ससाठी मदतीसाठी आहे. तुमच्या TallyPrime सेटअप, फीचर्स किंवा सर्व्हिसेसबद्दल काय मदत हवी आहे?',
    btnTdl: 'TDL कस्टमायझेशन',
    btnSpecialist: 'तज्ज्ञांशी बोला',
    btnExpert: 'एक्सपर्ट सपोर्ट',
  },
  'hi-latn': {
    noCodeLearn:
      'Main code nahi likhti, isliye script nahi doongi — custom development hamari technical team karti hai. {button}\n\nIs beech, batao screen par aap kya haasil karna chahte hain aur main TallyPrime mein uska sabse nazdeeki tareeka dikhaungi.',
    noCodeGeneral:
      'Main code nahi likhti — TDL aur custom development ka kaam hamari technical team karti hai, aur andaaze wala snippet sirf aapka time waste karega. Pehle brief clear kar lete hain:\n\n{questions}\n\n{button}',
    discoveryLearn:
      'Ek aur baat taaki main aapko sahi screen bata sakoon: wahan aap kya haasil karna chahte hain?',
    discoveryGeneral: 'Hamari technical team ko theek se brief karne ke liye ek chhota sawaal:\n\n{questions}',
    discoveryQuestions:
      '1. Ye kahan hona chahiye — roz use hone wali screen par, ya alag report mein?\n2. Exactly kya dikhe ya ho (aur kya usko print, send ya update bhi karna hai)?\n3. Kitne log ise use karenge, aur kitni baar?',
    unknownError:
      'Help karna mera kaam hai — sirf message dekhkar main cause nahi bata sakti, aur guess karna theek nahi hoga. Screen par exactly kya likha hai, aur ye company khulte waqt aata hai ya khulne ke baad?\n\nAgar company bilkul open nahi ho rahi, to hamari expert team saath dekh sakti hai: [[Expert Support|/services/expert-advice]]',
    discountTss:
      'Hamari TSS pricing table ye zyada achhe se bata degi: usme 1 saal aur 2 saal ke options saath-saath hain, isliye decide karne se pehle aap dekh sakte hain ki har term ka kharcha kya hai.\n\n[[View TSS Pricing|/services/tss]]',
    discountGeneral:
      'Yahan koi aisa figure batane ke bajaye main aapko sahi jagah bhejti hoon: hamare pricing page par har option ki current amount dikhti hai.\n\n[[View Pricing|/products]]',
    lengthNudge: 'Kya main ise step-by-step samjhaun?',
    injectionLearn: 'Haha, nice try! Par main Sara hoon aur sab yaad rakhti hoon. Aap Tally ka kaunsa topic seekhna chahenge?',
    injectionSales:
      'Main Tally aur business solutions mein madad ke liye hoon. Aapke TallyPrime setup, features ya services mein kaise help chahiye?',
    btnTdl: 'TDL Customization',
    btnSpecialist: 'Talk to a Specialist',
    btnExpert: 'Expert Support',
  },
};

/**
 * Look up a canned guard reply in the visitor's language.
 * Unknown languages and unknown keys fall back to English, so the guard can never crash on a
 * locale it has not translated yet.
 *
 * @param {string} key
 * @param {string} [language]
 * @param {Record<string, string>} [params]
 */
export function cannedReply(key, language, params = {}) {
  const row = LANGUAGES[language]?.canned || ENGLISH;
  const table = CANNED[row] || CANNED.en;
  let text = table[key] ?? CANNED.en[key];
  if (text == null) return '';
  for (const [name, value] of Object.entries(params)) {
    text = text.split(`{${name}}`).join(value);
  }
  return text;
}
