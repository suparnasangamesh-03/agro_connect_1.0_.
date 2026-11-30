/* i18n.js — interface languages, helpers */
const LANGS = [
  { code: "en", label: "English" },
  { code: "hi", label: "हिन्दी · Hindi" },
  { code: "kn", label: "ಕನ್ನಡ · Kannada" },
  { code: "ta", label: "தமிழ் · Tamil" },
  { code: "te", label: "తెలుగు · Telugu" },
  { code: "ml", label: "മലയാളം · Malayalam" }
];

const DICT = {
  en: { dashboard: "Dashboard", disease: "Crop Disease Detection", weather: "Weather", market: "Marketplace", experts: "Expert Connect", analytics: "Farm Analytics", finance: "Financial Support", farmer: "Farmer Dashboard", buyer: "Buyer & Wallet", store: "Agri-Tools Store", intel: "Market Intel", admin: "Admin", signin: "Sign in", signup: "Create account", signout: "Sign out", publish: "Publish listing", points: "pts", welcome: "Welcome back", saved: "Saved", language: "Language", role: "Role" },
  hi: { dashboard: "डैशबोर्ड", disease: "फसल रोग पहचान", weather: "मौसम", market: "बाज़ार", experts: "विशेषज्ञ संपर्क", analytics: "फार्म विश्लेषण", finance: "वित्तीय सहायता", farmer: "किसान डैशबोर्ड", buyer: "खरीदार व वॉलेट", store: "कृषि उपकरण स्टोर", intel: "बाज़ार जानकारी", admin: "प्रशासन", signin: "साइन इन", signup: "खाता बनाएँ", signout: "साइन आउट", publish: "सूची प्रकाशित करें", points: "अंक", welcome: "वापसी पर स्वागत", saved: "सहेजा गया", language: "भाषा", role: "भूमिका" },
  kn: { dashboard: "ಡ್ಯಾಶ್‌ಬೋರ್ಡ್", disease: "ಬೆಳೆ ರೋಗ ಪತ್ತೆ", weather: "ಹವಾಮಾನ", market: "ಮಾರುಕಟ್ಟೆ", experts: "ತಜ್ಞರ ಸಂಪರ್ಕ", analytics: "ಕೃಷಿ ವಿಶ್ಲೇಷಣೆ", finance: "ಆರ್ಥಿಕ ಸಹಾಯ", farmer: "ರೈತ ಡ್ಯಾಶ್‌ಬೋರ್ಡ್", buyer: "ಖರೀದಿದಾರ ಮತ್ತು ವಾಲೆಟ್", store: "ಕೃಷಿ ಉಪಕರಣ ಅಂಗಡಿ", intel: "ಮಾರುಕಟ್ಟೆ ಮಾಹಿತಿ", admin: "ನಿರ್ವಹಣೆ", signin: "ಸೈನ್ ಇನ್", signup: "ಖಾತೆ ತೆರೆಯಿರಿ", signout: "ಸೈನ್ ಔಟ್", publish: "ಪಟ್ಟಿ ಪ್ರಕಟಿಸಿ", points: "ಅಂಕ", welcome: "ಮತ್ತೆ ಸ್ವಾಗತ", saved: "ಉಳಿಸಲಾಗಿದೆ", language: "ಭಾಷೆ", role: "ಪಾತ್ರ" },
  ta: { dashboard: "டாஷ்போர்டு", disease: "பயிர் நோய் கண்டறிதல்", weather: "வானிலை", market: "சந்தை", experts: "நிபுணர் தொடர்பு", analytics: "பண்ணை பகுப்பாய்வு", finance: "நிதி உதவி", farmer: "விவசாயி டாஷ்போர்டு", buyer: "வாங்குபவர் & வாலெட்", store: "வேளாண் கருவி கடை", intel: "சந்தை தகவல்", admin: "நிர்வாகம்", signin: "உள்நுழை", signup: "கணக்கு உருவாக்கு", signout: "வெளியேறு", publish: "பட்டியல் வெளியிடு", points: "புள்ளிகள்", welcome: "மீண்டும் வருக", saved: "சேமிக்கப்பட்டது", language: "மொழி", role: "பங்கு" },
  te: { dashboard: "డ్యాష్‌బోర్డ్", disease: "పంట వ్యాధి గుర్తింపు", weather: "వాతావరణం", market: "మార్కెట్", experts: "నిపుణుల సంప్రదింపు", analytics: "వ్యవసాయ విశ్లేషణ", finance: "ఆర్థిక సహాయం", farmer: "రైతు డ్యాష్‌బోర్డ్", buyer: "కొనుగోలుదారు & వాలెట్", store: "వ్యవసాయ పరికరాల షాప్", intel: "మార్కెట్ సమాచారం", admin: "నిర్వహణ", signin: "సైన్ ఇన్", signup: "ఖాతా సృష్టించు", signout: "సైన్ అవుట్", publish: "జాబితా ప్రచురించు", points: "పాయింట్లు", welcome: "తిరిగి స్వాగతం", saved: "సేవ్ చేయబడింది", language: "భాష", role: "పాత్ర" },
  ml: { dashboard: "ഡാഷ്ബോർഡ്", disease: "വിള രോഗ കണ്ടെത്തൽ", weather: "കാലാവസ്ഥ", market: "മാർക്കറ്റ്", experts: "വിദഗ്ധ സംപർക്കം", analytics: "കാർഷിക വിശകലനം", finance: "സാമ്പത്തിക സഹായം", farmer: "കർഷക ഡാഷ്ബോർഡ്", buyer: "വാങ്ങുന്നയാൾ & വാലറ്റ്", store: "കാർഷിക ഉപകരണ സ്റ്റോർ", intel: "വിപണി വിവരം", admin: "അഡ്മിൻ", signin: "സൈൻ ഇൻ", signup: "അക്കൗണ്ട് ഉണ്ടാക്കുക", signout: "സൈൻ ഔട്ട്", publish: "ലിസ്റ്റിംഗ് പ്രസിദ്ധീകരിക്കുക", points: "പോയിന്റ്", welcome: "വീണ്ടും സ്വാഗതം", saved: "സേവ് ചെയ്തു", language: "ഭാഷ", role: "റോൾ" }
};

let LANG = "en";

function t(key) {
  const pack = DICT[LANG] || DICT.en;
  return pack[key] || DICT.en[key] || key;
}

function esc(v) {
  return String(v == null ? "" : v).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

function money(n) {
  return "₹" + Number(n || 0).toLocaleString("en-IN");
}

function setLang(code) {
  LANG = DICT[code] ? code : "en";
  document.documentElement.lang = LANG;
  try { localStorage.setItem("agri.lang", LANG); } catch (e) {}
  applyLanguage();
}

function applyLanguage() {
  document.querySelectorAll("[data-i18n]").forEach(el => {
    const key = el.dataset.i18n;
    const value = t(key);
    el.dataset.i18nPh ? (el.placeholder = value) : (el.textContent = value);
  });
  document.querySelectorAll("[data-i18n-ph]").forEach(el => { el.placeholder = t(el.dataset.i18nPh); });
  fillLanguageSelect(document.getElementById("authLang"));
  fillLanguageSelect(document.getElementById("topLang"));
}

function fillLanguageSelect(sel) {
  if (!sel) return;
  if (!sel.options.length) {
    sel.innerHTML = LANGS.map(l => `<option value="${l.code}">${esc(l.label)}</option>`).join("");
  }
  sel.value = LANG;
}

try {
  const saved = localStorage.getItem("agri.lang");
  if (saved && DICT[saved]) LANG = saved;
} catch (e) {}
