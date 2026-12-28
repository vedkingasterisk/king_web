import { SERVICE_PAGES, SERVICES_INDEX } from "../../src/data/serviceRoutes";
import { SOLUTION_PAGES, SOLUTIONS_INDEX } from "../../src/data/solutionRoutes";
import { COMPANY_PAGES } from "../../src/data/companyRoutes";
import { PUBLIC_PAGES } from "../../src/data/publicRoutes";
import type { Entry } from "./types";
export type Language = "en" | "hi" | "gu";
export const language = (q: string): Language =>
  /[\u0a80-\u0aff]|\b(chhe|kem|shu|mane|joie|batavo)\b/i.test(q)
    ? "gu"
    : /[\u0900-\u097f]|\b(hai|hain|mujhe|dikhao|batao|kya|kaise|chahiye|kitna)\b/i.test(q)
      ? "hi"
      : "en";
export const responses = {
  en: {
    missing:
      "I couldn't find that information on the KingAsterisk website. Would you like me to connect you with our team?",
    unrelated:
      "I'm here to help you with KingAsterisk Technologies, our services, solutions and company information.",
    demo: "I can show you the Live Demo button on the homepage.",
    view: "View",
    guide: "Show Live Demo",
    jobs: "Open positions",
    quote: "From the website",
    plans: "Published plans",
  },
  hi: {
    missing: "मुझे KingAsterisk की वेबसाइट पर यह जानकारी नहीं मिली। क्या आप हमारी टीम से संपर्क करना चाहेंगे?",
    unrelated: "मैं KingAsterisk Technologies, हमारी सेवाओं, समाधानों और कंपनी के बारे में आपकी मदद कर सकती हूँ।",
    demo: "मैं आपको होमपेज पर Live Demo का बटन दिखा सकती हूँ।",
    view: "देखें",
    guide: "Live Demo दिखाएँ",
    jobs: "उपलब्ध पद",
    quote: "वेबसाइट से",
    plans: "प्रकाशित प्लान",
  },
  gu: {
    missing: "મને KingAsterisk ની વેબસાઇટ પર આ માહિતી મળી નથી. શું તમે અમારી ટીમનો સંપર્ક કરવા માંગો છો?",
    unrelated: "હું KingAsterisk Technologies, અમારી સેવાઓ, ઉકેલો અને કંપની વિશે તમને મદદ કરી શકું છું.",
    demo: "હું તમને હોમપેજ પર Live Demo નું બટન બતાવી શકું છું.",
    view: "જુઓ",
    guide: "Live Demo બતાવો",
    jobs: "ખાલી જગ્યાઓ",
    quote: "વેબસાઇટ પરથી",
    plans: "પ્રકાશિત પ્લાન",
  },
};
// Reviewed translations are keyed to the exact original text. A new CMS
// description cannot silently reuse an obsolete translation.
const translations: Record<string, [string, string]> = {
  "predictive-dialer": [
    "एजेंट की उपलब्धता के अनुसार बड़ी संख्या में आउटबाउंड कॉल की गति तय करें।",
    "એજન્ટની ઉપલબ્ધતા પ્રમાણે મોટા પ્રમાણમાં આઉટબાઉન્ડ કૉલની ગતિ નક્કી કરો.",
  ],
  "power-dialer": ["एजेंट के तैयार होते ही अगली कॉल लगाएँ।", "એજન્ટ તૈયાર થાય કે તરત આગલો કૉલ કરો."],
  "auto-dialer": [
    "नियमित आउटबाउंड कॉल अपने आप लगाएँ और कॉल सूची पर लगातार काम करें।",
    "નિયમિત આઉટબાઉન્ડ કૉલ આપમેળે કરો અને કૉલ સૂચિમાં સતત આગળ વધો.",
  ],
  "preview-dialer": [
    "कॉल से पहले एजेंट को ग्राहक की जानकारी देखने का समय दें।",
    "કૉલ પહેલાં એજન્ટને ગ્રાહકની વિગતો જોવા માટે સમય આપો.",
  ],
  "progressive-dialer": [
    "हर उपलब्ध एजेंट के लिए एक बार में एक संपर्क को कॉल करें।",
    "દરેક ઉપલબ્ધ એજન્ટ માટે એક સમયે એક સંપર્કને કૉલ કરો.",
  ],
  "call-center-dialer": [
    "एक ही प्लेटफ़ॉर्म से इनबाउंड और आउटबाउंड अभियान चलाएँ।",
    "એક જ પ્લેટફોર્મ પરથી ઇનબાઉન્ડ અને આઉટબાઉન્ડ અભિયાન ચલાવો.",
  ],
  "custom-vicidial": [
    "अपनी टीम के लिए VICIdial के इंटरफ़ेस, अभियान, रिपोर्ट और इंटीग्रेशन अनुकूलित करें।",
    "તમારી ટીમ માટે VICIdial ઇન્ટરફેસ, અભિયાન, રિપોર્ટ અને ઇન્ટિગ્રેશન કસ્ટમાઇઝ કરો.",
  ],
  "crm-dialer": [
    "ग्राहकों के रिकॉर्ड और कॉल की प्रक्रिया एक साथ जोड़ें।",
    "ગ્રાહકના રેકોર્ડ અને કૉલની પ્રક્રિયાને સાથે જોડો.",
  ],
  "asterisk-development": [
    "Asterisk पर अपनी ज़रूरत के अनुसार डायल प्लान, रूटिंग और इंटीग्रेशन बनाएँ।",
    "Asterisk પર જરૂરિયાત મુજબ ડાયલ પ્લાન, રૂટિંગ અને ઇન્ટિગ્રેશન બનાવો.",
  ],
  "pbx-solution": [
    "एक्सटेंशन, कतारें, कॉल ट्रांसफ़र और व्यावसायिक कॉल रूटिंग संभालें।",
    "એક્સ્ટેન્શન, કતાર, કૉલ ટ્રાન્સફર અને વ્યવસાયના કૉલનું રૂટિંગ સંભાળો.",
  ],
  "multi-language-dialer": [
    "टीम और कॉल करने वालों को उनकी भाषा में सेवा दें।",
    "ટીમ અને કૉલ કરનારને તેમની ભાષામાં સેવા આપો.",
  ],
  "avatar-dialer": [
    "एजेंट की बातचीत में एकरूपता के लिए पहले से रिकॉर्ड किए जवाब इस्तेमाल करें।",
    "એજન્ટની વાતચીતમાં એકરૂપતા માટે અગાઉથી રેકોર્ડ કરેલા જવાબ વાપરો.",
  ],
  "ivr-solution": [
    "कॉल करने वालों को सही कतार या स्वयं सेवा विकल्प तक पहुँचाएँ।",
    "કૉલ કરનારને યોગ્ય કતાર અથવા સ્વસેવાના વિકલ્પ સુધી પહોંચાડો.",
  ],
  "voice-broadcasting-software": [
    "बड़े पैमाने पर रिकॉर्ड की गई घोषणाएँ भेजें और जवाब एकत्र करें।",
    "મોટા પાયે રેકોર્ડ કરેલી જાહેરાતો મોકલો અને જવાબો મેળવો.",
  ],
  "cluster-dialer-setup": ["कॉन्टैक्ट सेंटर का काम कई सर्वरों में बाँटें।", "કોન્ટેક્ટ સેન્ટરનું કામ અનેક સર્વર પર વહેંચો."],
  "browser-based-mobile-dialer": [
    "मोबाइल या डेस्कटॉप के ब्राउज़र से कॉन्टैक्ट सेंटर की कॉल करें और संभालें।",
    "મોબાઇલ કે ડેસ્કટોપના બ્રાઉઝરથી કૉલ કરો અને સંભાળો.",
  ],
  "voip-development": [
    "व्यवसाय की जरूरतों के अनुसार वॉइस, SIP, WebRTC और कॉलिंग वर्कफ़्लो बनाएँ।",
    "વ્યવસાયની જરૂરિયાત મુજબ વૉઇસ, SIP, WebRTC અને કૉલિંગ વર્કફ્લો બનાવો.",
  ],
  "crm-development": [
    "अपने CRM में ग्राहक के रिकॉर्ड और कॉलिंग वर्कफ़्लो जोड़ें।",
    "તમારા CRM માં ગ્રાહકના રેકોર્ડ અને કૉલિંગ વર્કફ્લો જોડો.",
  ],
  "custom-product-development": [
    "अपनी टीम के काम के हिसाब से सॉफ़्टवेयर बनवाएँ।",
    "તમારી ટીમના કામ પ્રમાણે સોફ્ટવેર બનાવો.",
  ],
  "route-grid": [
    "वॉइस रूट की तुलना करें और कैरियर उपलब्ध न होने की योजना बनाएँ।",
    "વૉઇસ રૂટની સરખામણી કરો અને કેરિયર ઉપલબ્ધ ન હોય ત્યારે શું કરવું તે નક્કી કરો.",
  ],
  "voip-billing-software": [
    "कॉल रिकॉर्ड से दर, राउंडिंग और बिल की समीक्षा तक की प्रक्रिया देखें।",
    "કૉલ રેકોર્ડથી દર, રાઉન્ડિંગ અને બિલની સમીક્ષા સુધીની પ્રક્રિયા જુઓ.",
  ],
  "ai-integration": [
    "कॉल ट्रांसक्रिप्ट से समीक्षा योग्य सारांश, कार्य और CRM नोट बनाएँ।",
    "કૉલ ટ્રાન્સક્રિપ્ટ પરથી સમીક્ષા કરી શકાય એવો સારાંશ, કાર્ય અને CRM નોંધ બનાવો.",
  ],
  services: [
    "KingAsterisk के कॉन्टैक्ट सेंटर सॉफ़्टवेयर, डायलिंग मोड और टेलीफ़ोनी विकास की जानकारी लें।",
    "KingAsterisk ના કોન્ટેક્ટ સેન્ટર સોફ્ટવેર, ડાયલિંગ મોડ અને ટેલિફોની વિકાસ વિશે જાણો.",
  ],
  solutions: [
    "ब्राउज़र कॉलिंग, कैरियर रूटिंग, VoIP बिलिंग, CRM और AI इंटीग्रेशन देखें।",
    "બ્રાઉઝર કૉલિંગ, કેરિયર રૂટિંગ, VoIP બિલિંગ, CRM અને AI ઇન્ટિગ્રેશન જુઓ.",
  ],
  "about-us": [
    "KingAsterisk ज़रूरत के अनुसार कॉन्टैक्ट सेंटर और टेलीफ़ोनी सॉफ़्टवेयर बनाता है।",
    "KingAsterisk જરૂરિયાત મુજબ કોન્ટેક્ટ સેન્ટર અને ટેલિફોની સોફ્ટવેર બનાવે છે.",
  ],
  "our-team": [
    "KingAsterisk के समाधान बनाने और सहायता देने वाली टीम से मिलें।",
    "KingAsterisk ના ઉકેલો બનાવતી અને સહાય આપતી ટીમને મળો.",
  ],
  "clients-reviews": ["प्रोजेक्ट और सहायता पर ग्राहकों की राय पढ़ें।", "પ્રોજેક્ટ અને સહાય વિશે ગ્રાહકોના અભિપ્રાય વાંચો."],
  pricing: ["हमारे सपोर्ट प्लान और प्रोजेक्ट की कीमतें देखें।", "અમારા સપોર્ટ પ્લાન અને પ્રોજેક્ટની કિંમતો જુઓ."],
  career: ["खुले पद देखें और हमारी टीम से जुड़ने के लिए आवेदन करें।", "ખાલી જગ્યાઓ જુઓ અને અમારી ટીમમાં જોડાવા અરજી કરો."],
  "our-culture": ["ऑफ़िस, टीम के उत्सव और उपलब्धियाँ देखें।", "ઓફિસ, ટીમની ઉજવણી અને સિદ્ધિઓ જુઓ."],
  faq: ["इंस्टॉलेशन, तकनीकी सहायता और इंटीग्रेशन के उत्तर देखें।", "ઇન્સ્ટોલેશન, ટેકનિકલ સહાય અને ઇન્ટિગ્રેશનના જવાબો જુઓ."],
  brochure: ["KingAsterisk का कॉन्टैक्ट सेंटर सॉफ़्टवेयर ब्रोशर देखें।", "KingAsterisk નું કોન્ટેક્ટ સેન્ટર સોફ્ટવેર બ્રોશર જુઓ."],
  blog: [
    "VICIdial, Asterisk, VoIP, CRM और कॉन्टैक्ट सेंटर पर हमारे लेख पढ़ें।",
    "VICIdial, Asterisk, VoIP, CRM અને કોન્ટેક્ટ સેન્ટર વિશે અમારા લેખો વાંચો.",
  ],
  portfolios: [
    "डायलर, CRM, मोबाइल कॉलिंग, PBX और बिलिंग के प्रोजेक्ट देखें।",
    "ડાયલર, CRM, મોબાઇલ કૉલિંગ, PBX અને બિલિંગના પ્રોજેક્ટ જુઓ.",
  ],
  contact: [
    "सहायता और प्रोजेक्ट के कोटेशन के लिए अहमदाबाद में हमारी टीम से संपर्क करें।",
    "સહાય અને પ્રોજેક્ટના ભાવ માટે અમદાવાદમાં અમારી ટીમનો સંપર્ક કરો.",
  ],
};
const dictionary = new Map(
  [
    ...SERVICE_PAGES,
    ...SOLUTION_PAGES,
    ...COMPANY_PAGES,
    ...PUBLIC_PAGES,
    { ...SERVICES_INDEX, slug: "services" },
    { ...SOLUTIONS_INDEX, slug: "solutions" },
  ].map((p) => [String(p.description), translations[p.slug]]),
);
export function localized(e: Entry, lang: Language) {
  if (lang === "en") return e.content;
  return dictionary.get(e.content)?.[lang === "hi" ? 0 : 1] ?? responses[lang].quote + " — " + e.content;
}
