/**
 * CivicAI Multilingual Intelligence Engine (EN / HI / MR)
 * -------------------------------------------------------
 * Supports English, Hindi (हिन्दी), and Marathi (मराठी) for citizen
 * complaint intake while translating complaints into English for officers
 * and preserving the citizen's original text.
 *
 * Uses clearly labeled client-side dictionary/rule translation + classification
 * so the demo works offline; replace `translateAndAnalyzeText()` internals with
 * a live translation/LLM endpoint when connected.
 */

export const SUPPORTED_LANGUAGES = [
  { code: 'en', label: 'English', nativeLabel: 'English', tag: 'EN' },
  { code: 'hi', label: 'Hindi', nativeLabel: 'हिन्दी (Hindi)', tag: 'HI' },
  { code: 'mr', label: 'Marathi', nativeLabel: 'मराठी (Marathi)', tag: 'MR' },
];

export const CITIZEN_UI_COPY = {
  en: {
    heading: 'File a Civic Grievance',
    subheading: 'Submit in English, Hindi, or Marathi — officers receive translated English + original text',
    voiceTitle: 'Multilingual Voice & Sample Intake',
    voiceSub: 'Test instant transcription & translation into English officer tickets',
    stepCategory: '1. Select Issue Category *',
    titleLabel: 'Complaint Title',
    titleOptional: '(optional — auto-generated if blank)',
    titlePlaceholder: 'e.g., Large pothole near Northgate Metro Gate 3',
    descLabel: 'Complaint Description *',
    descPlaceholder: 'Describe the issue in English, Hindi, or Marathi...',
    locLabel: 'Location / Street Landmark *',
    locPlaceholder: 'e.g., Northgate Metro Gate 3',
    wardLabel: 'Municipal Ward',
    nameLabel: 'Your Name',
    namePlaceholder: 'Optional (Anonymous allowed)',
    photoLabel: 'Upload Photo Evidence (ProofScan AI)',
    submitBtn: 'Submit Complaint & Run AI Triage',
    linkBtn: 'Link Report to Cluster',
  },
  hi: {
    heading: 'नागरिक शिकायत दर्ज करें (Citizen Grievance)',
    subheading: 'हिन्दी में शिकायत लिखें — अधिकारियों को अंग्रेज़ी अनुवाद और मूल पाठ दोनों मिलेंगे',
    voiceTitle: 'बहुभाषी वॉइस और सैंपल इनपुट (Demo)',
    voiceSub: 'त्वरित अनुवाद और स्वचालित श्रेणी पहचान का परीक्षण करें',
    stepCategory: '1. समस्या की श्रेणी चुनें *',
    titleLabel: 'शिकायत का शीर्षक',
    titleOptional: '(वैकल्पिक — खाली होने पर स्वतः बनेगा)',
    titlePlaceholder: 'उदा. नॉर्थगेट मेट्रो गेट 3 के पास गहरा गड्ढा',
    descLabel: 'शिकायत का विवरण *',
    descPlaceholder: 'अपनी समस्या हिन्दी में लिखें (जैसे सड़क, पानी, कचरा या स्ट्रीटलाइट)...',
    locLabel: 'स्थान / सड़क का नाम *',
    locPlaceholder: 'उदा. 14th Main, Northgate Metro',
    wardLabel: 'नगर निगम वार्ड',
    nameLabel: 'आपका नाम',
    namePlaceholder: 'वैकल्पिक',
    photoLabel: 'फ़ोटो प्रमाण अपलोड करें (ProofScan AI)',
    submitBtn: 'शिकायत दर्ज करें और AI विश्लेषण देखें',
    linkBtn: 'मौजूदा क्लस्टर से जोड़ें',
  },
  mr: {
    heading: 'नागरी तक्रार नोंदवा (Citizen Grievance)',
    subheading: 'मराठीत तक्रार लिहा — अधिकाऱ्यांना इंग्रजी भाषांतर व मूळ मजकूर दोन्ही दिसतील',
    voiceTitle: 'बहुभाषिक व्हॉइस व नमुना इनपुट (Demo)',
    voiceSub: 'त्वरित भाषांतर आणि स्वयंचलित वर्गवारी तपासा',
    stepCategory: '1. समस्येचा प्रकार निवडा *',
    titleLabel: 'तक्रारीचे शीर्षक',
    titleOptional: '(ऐच्छिक — रिकामे ठेवल्यास आपोआप तयार होईल)',
    titlePlaceholder: 'उदा. नॉर्थगेट मेट्रो गेट ३ जवळ मोठा खड्डा',
    descLabel: 'तक्रारीचा तपशील *',
    descPlaceholder: 'तुमची समस्या मराठीत लिहा (उदा. खड्डा, कचरा, पाणी गळती, पथदिवा)...',
    locLabel: 'ठिकाण / रस्त्याचे नाव *',
    locPlaceholder: 'उदा. St. Xavier School Lane, Eastwood',
    wardLabel: 'प्रभाग (Ward)',
    nameLabel: 'तुमचे नाव',
    namePlaceholder: 'ऐच्छिक',
    photoLabel: 'फोटो पुरावा अपलोड करा (ProofScan AI)',
    submitBtn: 'तक्रार नोंदवा आणि AI तपासणी करा',
    linkBtn: 'सध्याच्या क्लस्टरशी जोडा',
  },
};

export const LANGUAGE_SAMPLES = {
  hi: {
    title: 'नॉर्थगेट मेट्रो गेट 3 के पास गहरा गड्ढा',
    description:
      'नॉर्थगेट मेट्रो गेट 3 के सामने मुख्य सड़क पर बड़ा गड्ढा है और पानी भरने से गाड़ियां फिसल रही हैं। कृपया तुरंत मरम्मत कराएं।',
    location: 'Northgate Metro Gate 3',
    category: 'potholes',
  },
  mr: {
    title: 'स्कूल लेनजवळ पाण्याच्या पाईपमधून मोठी गळती',
    description:
      'स्कूल लेन ईस्टवूड येथे सकाळपासून पाण्याच्या पाईपमधून खूप पाणी वाहत आहे आणि रस्त्यावर पाणी साचले आहे.',
    location: 'St. Xavier School Lane, Eastwood',
    category: 'water',
  },
};

const PHRASE_MAP = [
  ['नॉर्थगेट मेट्रो गेट 3', 'Northgate Metro Gate 3'],
  ['नॉर्थगेट मेट्रो', 'Northgate Metro'],
  ['स्कूल लेन ईस्टवूड', 'School Lane Eastwood'],
  ['स्कूल लेन', 'School Lane'],
  ['सेक्टर 4 मार्केट', 'Sector 4 Market'],
  ['गहरा गड्ढा', 'deep pothole'],
  ['बड़ा गड्ढा', 'large pothole'],
  ['मोठा खड्डा', 'large pothole'],
  ['खड्डा', 'pothole'],
  ['गड्ढा', 'pothole'],
  ['मुख्य सड़क', 'main road'],
  ['सड़क पर', 'on the road'],
  ['रस्त्यावर', 'on the road'],
  ['पाण्याच्या पाईपमधून', 'from the water pipeline'],
  ['पाणी वाहत आहे', 'water is leaking continuously'],
  ['पाणी साचले आहे', 'water has accumulated'],
  ['पानी भरने से', 'due to water accumulation'],
  ['गाड़ियां फिसल रही हैं', 'vehicles are skidding'],
  ['पाण्याची गळती', 'water leakage'],
  ['पानी लीक', 'water leak'],
  ['कचरा', 'garbage waste'],
  ['कुப்பை', 'garbage'],
  ['कूड़ा', 'garbage'],
  ['स्ट्रीटलाइट', 'streetlight'],
  ['पथदिवा', 'streetlight'],
  ['बत्ती बंद', 'light is out'],
  ['दिवा बंद', 'streetlight is off'],
  ['अंधेरा', 'darkness'],
  ['अंधार', 'darkness'],
  ['कृपया तुरंत मरम्मत कराएं', 'please arrange urgent repair'],
  ['त्वरित दुरुस्ती करा', 'please repair urgently'],
];

const DEVANAGARI_REGEX = /[\u0900-\u097F]/;

export function detectLanguageFromText(text = '', preferredCode = 'en') {
  if (!DEVANAGARI_REGEX.test(text)) {
    // Check romanized Marathi vs Hindi cues
    const lower = text.toLowerCase();
    if (lower.includes('khadda') || lower.includes('galti') || lower.includes('paani yet')) return 'mr';
    if (lower.includes('gaddha') || lower.includes('paani bhar') || lower.includes('sadak')) return 'hi';
    return preferredCode;
  }

  // Distinguish Marathi vs Hindi Devanagari markers
  const marathiMarkers = ['आहे', 'येथे', 'जवळ', 'खड्डा', 'रस्ता', 'पाणी', 'गळती', 'कृपया त्वरित', 'दिवा', 'साचले'];
  const isMarathi = marathiMarkers.some((m) => text.includes(m));
  if (isMarathi) return 'mr';
  if (preferredCode === 'mr') return 'mr';
  return 'hi';
}

export function classifyMultilingualText(text = '', fallbackCategory = 'potholes') {
  const lower = text.toLowerCase();
  if (
    lower.includes('गड्ढा') ||
    lower.includes('खड्डा') ||
    lower.includes('सड़क') ||
    lower.includes('रस्त्या') ||
    lower.includes('pothole') ||
    lower.includes('road') ||
    lower.includes('asphalt')
  ) {
    return 'potholes';
  }
  if (
    lower.includes('पानी') ||
    lower.includes('पाणी') ||
    lower.includes('पाईप') ||
    lower.includes('गळती') ||
    lower.includes('लीक') ||
    lower.includes('water') ||
    lower.includes('pipe') ||
    lower.includes('leak') ||
    lower.includes('flood')
  ) {
    return 'water';
  }
  if (
    lower.includes('कचरा') ||
    lower.includes('कूड़ा') ||
    lower.includes('घाण') ||
    lower.includes('garbage') ||
    lower.includes('waste') ||
    lower.includes('trash') ||
    lower.includes('bin')
  ) {
    return 'garbage';
  }
  if (
    lower.includes('लाइट') ||
    lower.includes('बत्ती') ||
    lower.includes('दिवा') ||
    lower.includes('वीज') ||
    lower.includes('अंध') ||
    lower.includes('light') ||
    lower.includes('lamp') ||
    lower.includes('dark')
  ) {
    return 'streetlights';
  }
  return fallbackCategory;
}

/**
 * Translates citizen complaint text (EN/HI/MR) into English for officers while
 * preserving the original text, and classifies category + urgency.
 */
export function translateAndAnalyzeComplaint({
  title = '',
  description = '',
  location = '',
  selectedLanguage = 'en',
  selectedCategory = 'potholes',
}) {
  const combined = `${title} ${description}`;
  const detectedCode = detectLanguageFromText(combined, selectedLanguage);
  const detectedCategory = classifyMultilingualText(combined, selectedCategory);

  const langInfo = SUPPORTED_LANGUAGES.find((l) => l.code === detectedCode) || SUPPORTED_LANGUAGES[0];

  if (detectedCode === 'en') {
    return {
      isSimulated: true,
      detectedLanguageCode: 'en',
      detectedLanguageLabel: 'English',
      wasTranslated: false,
      translatedTitle: title,
      translatedDescription: description,
      originalTitle: title,
      originalDescription: description,
      detectedCategory,
      summaryEnglish: description.trim().slice(0, 140),
    };
  }

  // Exact match for preset sample phrases or phrase-by-phrase simulated translation
  let translatedDesc = description;
  let translatedTitle = title;

  for (const [src, dst] of PHRASE_MAP) {
    translatedDesc = translatedDesc.replaceAll(src, dst);
    translatedTitle = translatedTitle.replaceAll(src, dst);
  }

  // If Devanagari characters remain after phrase replacement, generate a clean English operational translation
  if (DEVANAGARI_REGEX.test(translatedDesc)) {
    const categoryEnglish = {
      potholes: 'severe pothole / road surface damage',
      water: 'water pipeline leakage / waterlogging',
      garbage: 'uncollected municipal garbage / overflowing bin',
      streetlights: 'non-functional streetlight / dark corridor',
    }[detectedCategory];

    translatedDesc = `[Simulated ${langInfo.label} -> English Translation] Citizen reported ${categoryEnglish} near ${
      location || 'reported location'
    }, requesting urgent municipal crew inspection.`;
  }

  if (!translatedTitle.trim() || DEVANAGARI_REGEX.test(translatedTitle)) {
    const titlePrefix = {
      potholes: 'Road pothole hazard',
      water: 'Water leakage issue',
      garbage: 'Garbage accumulation',
      streetlights: 'Streetlight outage',
    }[detectedCategory];
    translatedTitle = `${titlePrefix} near ${location || 'reported location'}`;
  }

  return {
    isSimulated: true,
    detectedLanguageCode: detectedCode,
    detectedLanguageLabel: langInfo.label,
    wasTranslated: true,
    translatedTitle: translatedTitle.trim(),
    translatedDescription: translatedDesc.trim(),
    originalTitle: title.trim(),
    originalDescription: description.trim(),
    detectedCategory,
    summaryEnglish: `Translated from ${langInfo.label}: ${translatedTitle.trim()} at ${location || 'ward location'}.`,
  };
}
