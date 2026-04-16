import { Router } from "express";
import { SendChatMessageBody } from "@workspace/api-zod";

const router = Router();

const translations: Record<string, Record<string, string>> = {
  en: {
    greeting: "Hello! I'm your AI health assistant. How can I help you today?",
    fever_response: "For fever, drink plenty of fluids, rest, and take paracetamol if above 38°C. If fever persists beyond 3 days or goes above 40°C, consult a doctor immediately.",
    bp_response: "For high blood pressure: reduce salt intake, exercise regularly, avoid stress, and take prescribed medications. Monitor BP daily. Normal BP is 120/80 mmHg.",
    emergency_response: "EMERGENCY DETECTED! Call 108 (ambulance) immediately. Keep the patient calm. Do NOT give water if unconscious. Stay on the line with emergency services.",
    diabetes_response: "For diabetes management: monitor blood glucose regularly, follow a low-sugar diet, take medications as prescribed, exercise 30 min daily, and get HbA1c tested every 3 months.",
    heart_response: "For heart health: maintain healthy weight, exercise regularly, eat a heart-healthy diet, avoid smoking, and monitor BP and cholesterol. Chest pain needs immediate emergency care.",
    medicine_response: "To set medication reminders: note the name, dose, and time. Take medications at the same time daily. Never skip doses without consulting your doctor.",
    schemes_response: "Government health schemes available: Ayushman Bharat (up to 5 lakh coverage), PM Jan Arogya Yojana, ESIC, and state health insurance. Check the Schemes section for details.",
    spo2_response: "SpO2 below 95% is concerning. Sit upright, take slow deep breaths. If below 90%, seek emergency care immediately. Normal SpO2 is 95-100%.",
    cold_response: "For cold and cough: stay hydrated, use steam inhalation, take warm fluids, rest well. If symptoms persist over a week or you have difficulty breathing, see a doctor.",
    default_response: "I understand your concern. Please provide more specific symptoms for better guidance. You can ask about fever, BP, diabetes, heart health, emergency help, or government schemes.",
  },
  hi: {
    greeting: "नमस्ते! मैं आपका AI स्वास्थ्य सहायक हूं। आज मैं आपकी कैसे मदद कर सकता हूं?",
    fever_response: "बुखार के लिए: खूब पानी पिएं, आराम करें, और 38°C से ऊपर होने पर पेरासिटामोल लें। 3 दिन से ज्यादा बुखार रहे या 40°C से ऊपर जाए तो तुरंत डॉक्टर से मिलें।",
    bp_response: "उच्च रक्तचाप के लिए: नमक कम करें, नियमित व्यायाम करें, तनाव से बचें, और दवाई समय पर लें। सामान्य BP 120/80 mmHg है।",
    emergency_response: "आपातकाल! तुरंत 108 (एम्बुलेंस) पर कॉल करें। मरीज को शांत रखें। बेहोश हो तो पानी न दें। आपातकालीन सेवाओं के साथ लाइन पर रहें।",
    diabetes_response: "मधुमेह प्रबंधन: नियमित ब्लड शुगर जांच करें, कम चीनी वाला आहार लें, दवाई समय पर लें, रोज 30 मिनट व्यायाम करें।",
    heart_response: "हृदय स्वास्थ्य: स्वस्थ वजन बनाए रखें, नियमित व्यायाम करें, धूम्रपान बंद करें। सीने में दर्द होने पर तुरंत आपातकालीन देखभाल लें।",
    medicine_response: "दवा अनुस्मारक के लिए: नाम, खुराक और समय नोट करें। हर दिन एक ही समय पर दवा लें। डॉक्टर की सलाह के बिना दवा बंद न करें।",
    schemes_response: "सरकारी स्वास्थ्य योजनाएं: आयुष्मान भारत (5 लाख तक), PM जन आरोग्य योजना, ESIC। विवरण के लिए योजनाएं अनुभाग देखें।",
    spo2_response: "SpO2 95% से नीचे चिंताजनक है। सीधे बैठें, धीरे-धीरे गहरी सांस लें। 90% से नीचे हो तो तुरंत आपातकालीन देखभाल लें।",
    cold_response: "सर्दी-खांसी के लिए: पानी पिएं, भाप लें, गर्म तरल पदार्थ पिएं, आराम करें। एक हफ्ते से ज्यादा रहे तो डॉक्टर से मिलें।",
    default_response: "आपकी चिंता समझ में आती है। बेहतर मार्गदर्शन के लिए विशिष्ट लक्षण बताएं। आप बुखार, BP, मधुमेह, या आपातकालीन सहायता के बारे में पूछ सकते हैं।",
  },
  te: {
    greeting: "నమస్కారం! నేను మీ AI ఆరోగ్య సహాయకుడిని. నేను ఈరోజు మీకు ఎలా సహాయపడగలను?",
    fever_response: "జ్వరం కోసం: పుష్కలంగా నీళ్ళు తాగండి, విశ్రాంతి తీసుకోండి, 38°C పైన ఉంటే పారాసిటమాల్ తీసుకోండి. 3 రోజులు తగ్గకపోతే లేదా 40°C పైన పోతే వెంటనే డాక్టర్‌ని చూడండి.",
    bp_response: "అధిక రక్తపోటు కోసం: ఉప్పు తగ్గించండి, క్రమంగా వ్యాయామం చేయండి, ఒత్తిడి తగ్గించండి, మందులు సమయానికి తీసుకోండి. సాధారణ BP 120/80 mmHg.",
    emergency_response: "అత్యవసరం! వెంటనే 108 (అంబులెన్స్) కి కాల్ చేయండి. రోగిని శాంతంగా ఉంచండి. స్పృహ లేకపోతే నీళ్ళు ఇవ్వకండి.",
    diabetes_response: "మధుమేహ నిర్వహణ: క్రమంగా రక్త చక్కెర తనిఖీ చేయండి, తక్కువ చక్కెర ఆహారం తీసుకోండి, మందులు సమయానికి తీసుకోండి, రోజూ 30 నిమిషాలు వ్యాయామం చేయండి.",
    heart_response: "గుండె ఆరోగ్యం: ఆరోగ్యకరమైన బరువు నిర్వహించండి, క్రమంగా వ్యాయామం చేయండి, ధూమపానం మానండి. ఛాతీ నొప్పికి వెంటనే అత్యవసర సంరక్షణ తీసుకోండి.",
    medicine_response: "మందుల రిమైండర్ కోసం: పేరు, మోతాదు మరియు సమయం గమనించండి. ప్రతి రోజూ అదే సమయానికి మందులు తీసుకోండి.",
    schemes_response: "ప్రభుత్వ ఆరోగ్య పథకాలు: ఆయుష్మాన్ భారత్ (5 లక్షల వరకు), PM జన ఆరోగ్య యోజన, ESIC. వివరాల కోసం పథకాలు విభాగం చూడండి.",
    spo2_response: "SpO2 95% కంటే తక్కువ ఆందోళనకరం.똑바로కూర్చోండి, నెమ్మదిగా లోతుగా శ్వాస తీసుకోండి. 90% కంటే తక్కువ అయితే వెంటనే అత్యవసర సంరక్షణ తీసుకోండి.",
    cold_response: "జలుబు, దగ్గు కోసం: నీళ్ళు తాగండి, ఆవిరి పట్టండి, వేడి పానీయాలు తాగండి, విశ్రాంతి తీసుకోండి. వారం కంటే ఎక్కువ ఉంటే డాక్టర్‌ని చూడండి.",
    default_response: "మీ ఆందోళన అర్థమైంది. మెరుగైన మార్గదర్శనం కోసం నిర్దిష్ట లక్షణాలు తెలపండి. జ్వరం, BP, మధుమేహం, లేదా అత్యవసర సహాయం గురించి అడగవచ్చు.",
  },
};

function detectCategory(msg: string): string {
  const lower = msg.toLowerCase();
  if (lower.includes("fever") || lower.includes("temperature") || lower.includes("बुखार") || lower.includes("జ్వరం")) return "fever";
  if (lower.includes("bp") || lower.includes("blood pressure") || lower.includes("hypertension") || lower.includes("रक्तचाप") || lower.includes("రక్తపోటు")) return "bp";
  if (lower.includes("emergency") || lower.includes("ambulance") || lower.includes("sos") || lower.includes("heart attack") || lower.includes("stroke") || lower.includes("आपातकाल") || lower.includes("అత్యవసరం")) return "emergency";
  if (lower.includes("diabetes") || lower.includes("glucose") || lower.includes("sugar") || lower.includes("insulin") || lower.includes("मधुमेह") || lower.includes("మధుమేహ")) return "diabetes";
  if (lower.includes("heart") || lower.includes("chest") || lower.includes("cardiac") || lower.includes("हृदय") || lower.includes("గుండె")) return "heart";
  if (lower.includes("medicine") || lower.includes("medication") || lower.includes("remind") || lower.includes("dose") || lower.includes("दवा") || lower.includes("మందు")) return "medicine";
  if (lower.includes("scheme") || lower.includes("ayushman") || lower.includes("government") || lower.includes("insurance") || lower.includes("योजना") || lower.includes("పథకం")) return "schemes";
  if (lower.includes("spo2") || lower.includes("oxygen") || lower.includes("ऑक्सीजन") || lower.includes("ఆక్సిజన్")) return "spo2";
  if (lower.includes("cold") || lower.includes("cough") || lower.includes("flu") || lower.includes("सर्दी") || lower.includes("జలుబు")) return "cold";
  if (lower.includes("hello") || lower.includes("hi") || lower.includes("hey") || lower.includes("namaste") || lower.includes("నమస్కారం")) return "greeting";
  return "default";
}

function getSuggestions(category: string, lang: string): string[] {
  const suggestions: Record<string, Record<string, string[]>> = {
    en: {
      fever: ["How long does fever last?", "When to go to hospital?", "Best fever medicines"],
      bp: ["How to lower BP naturally", "BP monitoring tips", "BP diet advice"],
      emergency: ["Call ambulance now", "Emergency contacts", "First aid steps"],
      diabetes: ["Diabetic diet plan", "Glucose monitoring", "Insulin tips"],
      heart: ["Heart healthy foods", "Exercise for heart", "Heart rate monitoring"],
      medicine: ["Set medication reminder", "Drug interactions", "Medicine side effects"],
      schemes: ["Ayushman Bharat", "PMJAY eligibility", "State health schemes"],
      spo2: ["SpO2 normal range", "Breathing exercises", "Pulse oximeter usage"],
      cold: ["Home remedies for cold", "When to see doctor", "Immune boosting foods"],
      greeting: ["Check my health", "Emergency help", "Government schemes"],
      default: ["Fever symptoms", "Emergency help", "Medicine reminder", "Health schemes"],
    },
    hi: {
      fever: ["बुखार कितने दिन रहता है?", "अस्पताल कब जाएं?", "बुखार की दवाई"],
      bp: ["BP कैसे कम करें", "BP मॉनिटरिंग", "BP डाइट सलाह"],
      emergency: ["अभी एम्बुलेंस बुलाएं", "आपातकालीन संपर्क", "प्राथमिक चिकित्सा"],
      diabetes: ["मधुमेह डाइट", "ब्लड शुगर जांच", "इंसुलिन टिप्स"],
      heart: ["हृदय स्वस्थ भोजन", "हृदय व्यायाम", "हृदय गति"],
      medicine: ["दवा रिमाइंडर", "दवाओं की बातचीत", "साइड इफेक्ट"],
      schemes: ["आयुष्मान भारत", "PMJAY पात्रता", "राज्य स्वास्थ्य योजनाएं"],
      spo2: ["SpO2 सामान्य", "श्वास अभ्यास", "पल्स ऑक्सीमीटर"],
      cold: ["सर्दी घरेलू उपाय", "डॉक्टर कब जाएं", "प्रतिरक्षा बूस्टर"],
      greeting: ["मेरा स्वास्थ्य जांचें", "आपातकालीन सहायता", "सरकारी योजनाएं"],
      default: ["बुखार लक्षण", "आपातकालीन सहायता", "दवा रिमाइंडर", "स्वास्थ्य योजनाएं"],
    },
    te: {
      fever: ["జ్వరం ఎంతకాలం ఉంటుంది?", "ఆసుపత్రికి ఎప్పుడు వెళ్ళాలి?", "జ్వర మందులు"],
      bp: ["BP ఎలా తగ్గించాలి", "BP పర్యవేక్షణ", "BP ఆహారం"],
      emergency: ["ఇప్పుడే అంబులెన్స్ పిలవండి", "అత్యవసర సంప్రదింపులు", "ప్రథమ చికిత్స"],
      diabetes: ["మధుమేహ ఆహారం", "రక్త చక్కెర పర్యవేక్షణ", "ఇన్సులిన్ చిట్కాలు"],
      heart: ["గుండె ఆరోగ్య ఆహారం", "గుండె వ్యాయామం", "గుండె గతి"],
      medicine: ["మందుల రిమైండర్", "మందుల పరస్పర చర్య", "దుష్ప్రభావాలు"],
      schemes: ["ఆయుష్మాన్ భారత్", "PMJAY అర్హత", "రాష్ట్ర పథకాలు"],
      spo2: ["SpO2 సాధారణ", "శ్వాస వ్యాయామాలు", "పల్స్ ఆక్సిమీటర్"],
      cold: ["జలుబు ఇంటి చికిత్స", "డాక్టర్ ఎప్పుడు", "రోగనిరోధక ఆహారం"],
      greeting: ["నా ఆరోగ్యం తనిఖీ", "అత్యవసర సహాయం", "ప్రభుత్వ పథకాలు"],
      default: ["జ్వర లక్షణాలు", "అత్యవసర సహాయం", "మందుల రిమైండర్", "ఆరోగ్య పథకాలు"],
    },
  };
  const langSugg = suggestions[lang] || suggestions.en;
  return (langSugg[category] || langSugg.default) ?? [];
}

router.post("/chat", async (req, res): Promise<void> => {
  const parseResult = SendChatMessageBody.safeParse(req.body);
  if (!parseResult.success) {
    res.status(400).json({ error: "Invalid request body" });
    return;
  }

  const { message, language = "en" } = parseResult.data;
  const lang = language as string;
  const t = translations[lang] || translations.en;

  const category = detectCategory(message);
  const replyKey = (category === "greeting" ? "greeting" : `${category}_response`) as keyof typeof t;
  const reply = t[replyKey] || t.default_response;
  const suggestions = getSuggestions(category, lang);

  res.json({
    reply,
    category,
    language: lang,
    suggestions,
  });
});

export default router;
