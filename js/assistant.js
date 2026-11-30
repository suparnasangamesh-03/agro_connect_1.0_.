/* assistant.js — multilingual assistant: detects the language and replies in it */

const AI_SPEECH = {
  en: "en-IN", hi: "hi-IN", kn: "kn-IN", ta: "ta-IN", te: "te-IN", ml: "ml-IN",
  mr: "mr-IN", bn: "bn-IN", gu: "gu-IN", pa: "pa-IN", ur: "ur-IN",
  es: "es-ES", fr: "fr-FR", ar: "ar-SA", zh: "zh-CN"
};

const AI_T = {
  en: {
    greeting: "Hello {name}! I'm your AgriConnect AI assistant. Ask about prices, weather, disease, loans or bids — in any language.",
    price: "Best market signal today: {top}. Open Market Intel for the full mandi comparison.",
    weather: "Weather in {place}: {temp}°C, {cond}. {advice}",
    disease: "Open Crop Disease Detection, upload a leaf photo and tick the symptoms — I'll rank likely diseases with organic and chemical treatment.",
    loan: "Financial support: Kisan Credit Card up to ₹3,00,000 at 4% effective interest, PM-KISAN ₹6,000 a year and PMFBY crop insurance. Try the EMI calculator.",
    expert: "Expert Connect has agronomists, plant pathologists and market advisors who speak your language. Open it to book a call.",
    bid: "There are {count} active bids waiting. Open Marketplace to compare offers, or Farmer Dashboard to accept the best one.",
    points: "You have {points} reward points. Earn 25 per listing and 50 per accepted deal, then redeem them in the Agri-Tools Store.",
    help: "I can help with crop prices, weather, disease screening, bidding, reward points, expert calls and farm loans. Ask in any language — I answer in the same one."
  }
};

const AI_EXTRA = {};

AI_EXTRA.hi = { greeting: "नमस्ते {name}! मैं AgriConnect AI सहायक हूँ। भाव, मौसम, रोग, ऋण या बोली — किसी भी भाषा में पूछें।", price: "आज का सबसे अच्छा बाज़ार संकेत: {top}। पूरी मंडी तुलना बाज़ार जानकारी में देखें।", weather: "{place} का मौसम: {temp}°C, {cond}। {advice}", disease: "फसल रोग पहचान खोलें, पत्ती की फोटो अपलोड करें और लक्षण चुनें — संभावित रोग तथा जैविक व रासायनिक इलाज मिलेगा।", loan: "किसान क्रेडिट कार्ड ₹3,00,000 तक 4% ब्याज, PM-KISAN ₹6,000/वर्ष और PMFBY बीमा। EMI कैलकुलेटर आज़माएँ।", expert: "विशेषज्ञ संपर्क में कृषि विशेषज्ञ और बाज़ार सलाहकार आपकी भाषा में उपलब्ध हैं।", bid: "अभी {count} बोलियाँ सक्रिय हैं। बाज़ार में तुलना करें या किसान डैशबोर्ड में स्वीकारें।", points: "आपके {points} रिवॉर्ड अंक हैं। कृषि उपकरण स्टोर में भुनाएँ।", help: "मैं भाव, मौसम, रोग, बोली, अंक, विशेषज्ञ कॉल और कृषि ऋण में मदद करता हूँ। आप जिस भाषा में लिखेंगे उसी में उत्तर दूँगा।" };
AI_EXTRA.kn = { greeting: "ನಮಸ್ಕಾರ {name}! ನಾನು AgriConnect AI ಸಹಾಯಕ. ದರ, ಹವಾಮಾನ, ರೋಗ, ಸಾಲ ಅಥವಾ ಬಿಡ್ ಬಗ್ಗೆ ಯಾವುದೇ ಭಾಷೆಯಲ್ಲಿ ಕೇಳಿ.", price: "ಇಂದಿನ ಉತ್ತಮ ಮಾರುಕಟ್ಟೆ ಸೂಚನೆ: {top}. ಪೂರ್ಣ ಮಂಡಿ ಹೋಲಿಕೆಗೆ ಮಾರುಕಟ್ಟೆ ಮಾಹಿತಿ ತೆರೆಯಿರಿ.", weather: "{place} ಹವಾಮಾನ: {temp}°C, {cond}. {advice}", disease: "ಬೆಳೆ ರೋಗ ಪತ್ತೆ ತೆರೆಯಿರಿ, ಎಲೆಯ ಫೋಟೋ ಅಪ್‌ಲೋಡ್ ಮಾಡಿ ಲಕ್ಷಣ ಆರಿಸಿ — ಸಾಧ್ಯವಾದ ರೋಗ ಮತ್ತು ಚಿಕಿತ್ಸೆ ತಿಳಿಯುತ್ತದೆ.", loan: "ಕಿಸಾನ್ ಕ್ರೆಡಿಟ್ ಕಾರ್ಡ್ ₹3,00,000 ವರೆಗೆ 4% ಬಡ್ಡಿ, PM-KISAN ₹6,000/ವರ್ಷ, PMFBY ವಿಮೆ. EMI ಕ್ಯಾಲ್ಕುಲೇಟರ್ ನೋಡಿ.", expert: "ತಜ್ಞರ ಸಂಪರ್ಕದಲ್ಲಿ ಕೃಷಿ ತಜ್ಞರು ಮತ್ತು ಮಾರುಕಟ್ಟೆ ಸಲಹೆಗಾರರು ನಿಮ್ಮ ಭಾಷೆಯಲ್ಲಿ ಇದ್ದಾರೆ.", bid: "ಈಗ {count} ಸಕ್ರಿಯ ಬಿಡ್‌ಗಳಿವೆ. ಮಾರುಕಟ್ಟೆಯಲ್ಲಿ ಹೋಲಿಸಿ ಅಥವಾ ರೈತ ಡ್ಯಾಶ್‌ಬೋರ್ಡ್‌ನಲ್ಲಿ ಸ್ವೀಕರಿಸಿ.", points: "ನಿಮಗೆ {points} ರಿವಾರ್ಡ್ ಅಂಕಗಳಿವೆ. ಕೃಷಿ ಉಪಕರಣ ಅಂಗಡಿಯಲ್ಲಿ ಬಳಸಿ.", help: "ದರ, ಹವಾಮಾನ, ರೋಗ, ಬಿಡ್, ಅಂಕ, ತಜ್ಞರ ಕರೆ ಮತ್ತು ಸಾಲದಲ್ಲಿ ಸಹಾಯ ಮಾಡುತ್ತೇನೆ. ನೀವು ಬರೆಯುವ ಭಾಷೆಯಲ್ಲೇ ಉತ್ತರಿಸುತ್ತೇನೆ." };
AI_EXTRA.ta = { greeting: "வணக்கம் {name}! நான் AgriConnect AI உதவியாளர். விலை, வானிலை, நோய், கடன் அல்லது ஏலம் பற்றி எந்த மொழியிலும் கேளுங்கள்.", price: "இன்றைய சிறந்த சந்தை சமிக்ஞை: {top}. முழு சந்தை ஒப்பீட்டுக்கு சந்தை தகவலைத் திறக்கவும்.", weather: "{place} வானிலை: {temp}°C, {cond}. {advice}", disease: "பயிர் நோய் கண்டறிதலைத் திறந்து இலை புகைப்படத்தை பதிவேற்றி அறிகுறிகளைத் தேர்ந்தெடுக்கவும் — சிகிச்சையுடன் பதில் தருவேன்.", loan: "கிசான் கிரெடிட் கார்டு ₹3,00,000 வரை 4% வட்டி, PM-KISAN ₹6,000/ஆண்டு, PMFBY காப்பீடு. EMI கணக்கீட்டைப் பாருங்கள்.", expert: "நிபுணர் தொடர்பில் வேளாண் நிபுணர்கள் உங்கள் மொழியில் உள்ளனர்.", bid: "இப்போது {count} ஏலங்கள் உள்ளன. சந்தையில் ஒப்பிடுங்கள் அல்லது விவசாயி டாஷ்போர்டில் ஏற்கவும்.", points: "உங்களிடம் {points} புள்ளிகள் உள்ளன. வேளாண் கருவி கடையில் பயன்படுத்துங்கள்.", help: "விலை, வானிலை, நோய், ஏலம், புள்ளிகள், நிபுணர் அழைப்பு, கடன் — எழுதும் மொழியில் பதில் தருவேன்." };
AI_EXTRA.te = { greeting: "నమస్కారం {name}! నేను AgriConnect AI సహాయకుడు. ధరలు, వాతావరణం, వ్యాధి, రుణం లేదా బిడ్ గురించి ఏ భాషలోనైనా అడగండి.", price: "నేటి ఉత్తమ మార్కెట్ సంకేతం: {top}. పూర్తి పోలిక కోసం మార్కెట్ సమాచారం తెరవండి.", weather: "{place} వాతావరణం: {temp}°C, {cond}. {advice}", disease: "పంట వ్యాధి గుర్తింపు తెరిచి ఆకు ఫోటో అప్‌లోడ్ చేసి లక్షణాలు ఎంచుకోండి — చికిత్సతో సమాధానం ఇస్తాను.", loan: "కిసాన్ క్రెడిట్ కార్డ్ ₹3,00,000 వరకు 4% వడ్డీ, PM-KISAN ₹6,000/సంవత్సరం, PMFBY బీమా. EMI కాలిక్యులేటర్ చూడండి.", expert: "నిపుణుల సంప్రదింపులో వ్యవసాయ నిపుణులు మీ భాషలో ఉన్నారు.", bid: "ఇప్పుడు {count} బిడ్‌లు ఉన్నాయి. మార్కెట్‌లో పోల్చి లేదా రైతు డాష్‌బోర్డ్‌లో అంగీకరించండి.", points: "మీకు {points} పాయింట్లు ఉన్నాయి. వ్యవసాయ పరికరాల షాప్‌లో వాడండి.", help: "ధరలు, వాతావరణం, వ్యాధి, బిడ్, పాయింట్లు, నిపుణుల కాల్, రుణాలలో సహాయం చేస్తాను. మీరు రాసే భాషలోనే సమాధానం." };
AI_EXTRA.ml = { greeting: "നമസ്കാരം {name}! ഞാൻ AgriConnect AI സഹായി. വില, കാലാവസ്ഥ, രോഗം, വായ്പ അല്ലെങ്കിൽ ബിഡ് — ഏത് ഭാഷയിലും ചോദിക്കൂ.", price: "ഇന്നത്തെ മികച്ച വിപണി സൂചന: {top}. പൂർണ താരതമ്യത്തിന് വിപണി വിവരം തുറക്കൂ.", weather: "{place} കാലാവസ്ഥ: {temp}°C, {cond}. {advice}", disease: "വിള രോഗ കണ്ടെത്തൽ തുറന്ന് ഇലയുടെ ഫോട്ടോ അപ്‌ലോഡ് ചെയ്ത് ലക്ഷണങ്ങൾ തിരഞ്ഞെടുക്കൂ — ചികിത്സയും നൽകാം.", loan: "കിസാൻ ക്രെഡിറ്റ് കാർഡ് ₹3,00,000 വരെ 4% പലിശ, PM-KISAN ₹6,000/വർഷം, PMFBY ഇൻഷുറൻസ്. EMI കാൽക്കുലേറ്റർ കാണൂ.", expert: "വിദഗ്ധ സംപർക്കത്തിൽ കാർഷിക വിദഗ്ധർ നിങ്ങളുടെ ഭാഷയിൽ ഉണ്ട്.", bid: "ഇപ്പോൾ {count} ബിഡുകൾ ഉണ്ട്. മാർക്കറ്റിൽ താരതമ്യം ചെയ്യൂ അല്ലെങ്കിൽ കർഷക ഡാഷ്ബോർഡിൽ സ്വീകരിക്കൂ.", points: "നിങ്ങൾക്ക് {points} പോയിന്റുകൾ ഉണ്ട്. ഉപകരണ സ്റ്റോറിൽ ഉപയോഗിക്കൂ.", help: "വില, കാലാവസ്ഥ, രോഗം, ബിഡ്, പോയിന്റ്, വിദഗ്ധ കോൾ, വായ്പ — നിങ്ങൾ എഴുതുന്ന ഭാഷയിൽ മറുപടി." };
AI_EXTRA.mr = { greeting: "नमस्कार {name}! मी AgriConnect AI सहाय्यक आहे. भाव, हवामान, रोग, कर्ज किंवा बोली — कोणत्याही भाषेत विचारा.", price: "आजचा सर्वोत्तम बाजार संकेत: {top}. संपूर्ण तुलनेसाठी बाजार माहिती उघडा.", weather: "{place} हवामान: {temp}°C, {cond}. {advice}", disease: "पीक रोग ओळख उघडा, पानाचा फोटो अपलोड करा आणि लक्षणे निवडा — उपचारासह उत्तर मिळेल.", loan: "किसान क्रेडिट कार्ड ₹3,00,000 पर्यंत 4% व्याज, PM-KISAN ₹6,000/वर्ष, PMFBY विमा. EMI कॅल्क्युलेटर पहा.", expert: "तज्ज्ञ संपर्कात कृषी तज्ज्ञ तुमच्या भाषेत उपलब्ध आहेत.", bid: "सध्या {count} बोली सक्रिय आहेत. बाजारात तुलना करा किंवा शेतकरी डॅशबोर्डवर स्वीकारा.", points: "तुमच्याकडे {points} गुण आहेत. उपकरण स्टोअरमध्ये वापरा.", help: "भाव, हवामान, रोग, बोली, गुण, तज्ज्ञ कॉल आणि कर्जात मदत करतो. तुम्ही लिहाल त्या भाषेत उत्तर देईन." };
AI_EXTRA.bn = { greeting: "নমস্কার {name}! আমি AgriConnect AI সহায়ক। দাম, আবহাওয়া, রোগ, ঋণ বা বিড — যেকোনো ভাষায় জিজ্ঞাসা করুন।", price: "আজকের সেরা বাজার সংকেত: {top}। সম্পূর্ণ তুলনার জন্য বাজার তথ্য খুলুন।", weather: "{place}-এর আবহাওয়া: {temp}°C, {cond}। {advice}", disease: "ফসল রোগ শনাক্তকরণ খুলুন, পাতার ছবি আপলোড করুন ও লক্ষণ বাছুন — চিকিৎসাসহ উত্তর পাবেন।", loan: "কিষাণ ক্রেডিট কার্ড ₹3,00,000 পর্যন্ত ৪% সুদ, PM-KISAN ₹6,000/বছর, PMFBY বীমা। EMI ক্যালকুলেটর দেখুন।", expert: "বিশেষজ্ঞ সংযোগে কৃষি বিশেষজ্ঞরা আপনার ভাষায় আছেন।", bid: "এখন {count}টি বিড আছে। বাজারে তুলনা করুন বা কৃষক ড্যাশবোর্ডে গ্রহণ করুন।", points: "আপনার {points} পয়েন্ট আছে। কৃষি সরঞ্জাম স্টোরে ব্যবহার করুন।", help: "দাম, আবহাওয়া, রোগ, বিড, পয়েন্ট, বিশেষজ্ঞ কল ও ঋণে সাহায্য করি। আপনি যে ভাষায় লিখবেন সেই ভাষায় উত্তর দেব।" };
AI_EXTRA.gu = { greeting: "નમસ્તે {name}! હું AgriConnect AI સહાયક છું. ભાવ, હવામાન, રોગ, લોન કે બોલી — કોઈપણ ભાષામાં પૂછો.", price: "આજનો શ્રેષ્ઠ બજાર સંકેત: {top}. સંપૂર્ણ સરખામણી માટે બજાર માહિતી ખોલો.", weather: "{place} હવામાન: {temp}°C, {cond}. {advice}", disease: "પાક રોગ ઓળખ ખોલો, પાનનો ફોટો અપલોડ કરો અને લક્ષણ પસંદ કરો — સારવાર સાથે જવાબ મળશે.", loan: "કિસાન ક્રેડિટ કાર્ડ ₹3,00,000 સુધી 4% વ્યાજ, PM-KISAN ₹6,000/વર્ષ, PMFBY વીમો. EMI કેલ્ક્યુલેટર જુઓ.", expert: "નિષ્ણાત સંપર્કમાં કૃષિ નિષ્ણાતો તમારી ભાષામાં છે.", bid: "હાલ {count} બોલી સક્રિય છે. બજારમાં સરખામણી કરો અથવા ખેડૂત ડેશબોર્ડમાં સ્વીકારો.", points: "તમારી પાસે {points} પોઈન્ટ છે. સાધન સ્ટોરમાં વાપરો.", help: "ભાવ, હવામાન, રોગ, બોલી, પોઈન્ટ, નિષ્ણાત કૉલ અને લોનમાં મદદ કરું. તમે લખશો તે ભાષામાં જવાબ." };
AI_EXTRA.pa = { greeting: "ਸਤ ਸ੍ਰੀ ਅਕਾਲ {name}! ਮੈਂ AgriConnect AI ਸਹਾਇਕ ਹਾਂ। ਭਾਅ, ਮੌਸਮ, ਰੋਗ, ਕਰਜ਼ਾ ਜਾਂ ਬੋਲੀ — ਕਿਸੇ ਵੀ ਭਾਸ਼ਾ ਵਿੱਚ ਪੁੱਛੋ।", price: "ਅੱਜ ਦਾ ਸਭ ਤੋਂ ਵਧੀਆ ਮੰਡੀ ਸੰਕੇਤ: {top}. ਪੂਰੀ ਤੁਲਨਾ ਲਈ ਮੰਡੀ ਜਾਣਕਾਰੀ ਖੋਲ੍ਹੋ।", weather: "{place} ਮੌਸਮ: {temp}°C, {cond}. {advice}", disease: "ਫ਼ਸਲ ਰੋਗ ਪਛਾਣ ਖੋਲ੍ਹੋ, ਪੱਤੇ ਦੀ ਫ਼ੋਟੋ ਅੱਪਲੋਡ ਕਰੋ ਤੇ ਲੱਛਣ ਚੁਣੋ — ਇਲਾਜ ਨਾਲ ਜਵਾਬ ਮਿਲੇਗਾ।", loan: "ਕਿਸਾਨ ਕ੍ਰੈਡਿਟ ਕਾਰਡ ₹3,00,000 ਤੱਕ 4% ਵਿਆਜ, PM-KISAN ₹6,000/ਸਾਲ, PMFBY ਬੀਮਾ। EMI ਕੈਲਕੁਲੇਟਰ ਵੇਖੋ।", expert: "ਮਾਹਰ ਸੰਪਰਕ ਵਿੱਚ ਖੇਤੀ ਮਾਹਰ ਤੁਹਾਡੀ ਭਾਸ਼ਾ ਵਿੱਚ ਹਨ।", bid: "ਹੁਣ {count} ਬੋਲੀਆਂ ਹਨ। ਮੰਡੀ ਵਿੱਚ ਤੁਲਨਾ ਕਰੋ ਜਾਂ ਕਿਸਾਨ ਡੈਸ਼ਬੋਰਡ ਵਿੱਚ ਮਨਜ਼ੂਰ ਕਰੋ।", points: "ਤੁਹਾਡੇ ਕੋਲ {points} ਪੁਆਇੰਟ ਹਨ। ਸੰਦ ਸਟੋਰ ਵਿੱਚ ਵਰਤੋ।", help: "ਭਾਅ, ਮੌਸਮ, ਰੋਗ, ਬੋਲੀ, ਪੁਆਇੰਟ, ਮਾਹਰ ਕਾਲ ਤੇ ਕਰਜ਼ੇ ਵਿੱਚ ਮਦਦ ਕਰਦਾ ਹਾਂ। ਜਿਸ ਭਾਸ਼ਾ ਵਿੱਚ ਲਿਖੋਗੇ ਉਸੇ ਵਿੱਚ ਜਵਾਬ।" };
AI_EXTRA.ur = { greeting: "السلام علیکم {name}! میں AgriConnect AI معاون ہوں۔ قیمتیں، موسم، بیماری، قرض یا بولی — کسی بھی زبان میں پوچھیں۔", price: "آج کا بہترین منڈی اشارہ: {top}۔ مکمل موازنے کے لیے مارکیٹ معلومات کھولیں۔", weather: "{place} کا موسم: {temp}°C، {cond}۔ {advice}", disease: "فصل بیماری کی شناخت کھولیں، پتے کی تصویر اپ لوڈ کریں اور علامات منتخب کریں — علاج کے ساتھ جواب ملے گا۔", loan: "کسان کریڈٹ کارڈ ₹3,00,000 تک 4% سود، PM-KISAN ₹6,000/سال، PMFBY بیمہ۔ EMI کیلکولیٹر دیکھیں۔", expert: "ماہر رابطے میں زرعی ماہرین آپ کی زبان میں دستیاب ہیں۔", bid: "فی الحال {count} بولیاں ہیں۔ مارکیٹ میں موازنہ کریں یا کسان ڈیش بورڈ میں قبول کریں۔", points: "آپ کے {points} پوائنٹس ہیں۔ زرعی سامان اسٹور میں استعمال کریں۔", help: "قیمتوں، موسم، بیماری، بولی، پوائنٹس، ماہر کال اور قرض میں مدد کرتا ہوں۔ جس زبان میں لکھیں اسی میں جواب دوں گا۔" };
AI_EXTRA.es = { greeting: "¡Hola {name}! Soy tu asistente AgriConnect AI. Pregunta por precios, clima, enfermedades, préstamos o pujas, en cualquier idioma.", price: "Mejor señal de mercado hoy: {top}. Abre Market Intel para comparar todos los mercados.", weather: "Clima en {place}: {temp}°C, {cond}. {advice}", disease: "Abre Detección de Enfermedades, sube una foto de hoja y marca los síntomas — te daré tratamientos orgánicos y químicos.", loan: "Kisan Credit Card hasta ₹3,00,000 al 4%, PM-KISAN ₹6,000 al año y seguro PMFBY. Prueba la calculadora de cuotas.", expert: "Expert Connect tiene agrónomos y asesores en tu idioma.", bid: "Hay {count} pujas activas. Abre Marketplace para comparar o la Hoja del Agricultor para aceptar la mejor.", points: "Tienes {points} puntos. Gana 25 por publicación y 50 por trato aceptado, y canjéalos en la tienda.", help: "Ayudo con precios, clima, enfermedades, pujas, puntos, expertos y créditos. Respondo en el idioma en que escribas." };
AI_EXTRA.fr = { greeting: "Bonjour {name} ! Je suis votre assistant AgriConnect AI. Posez vos questions sur les prix, la météo, les maladies, les prêts ou les enchères, dans n'importe quelle langue.", price: "Meilleur signal du marché : {top}. Ouvrez Market Intel pour comparer les marchés.", weather: "Météo à {place} : {temp}°C, {cond}. {advice}", disease: "Ouvrez Détection des maladies, téléversez une photo de feuille et cochez les symptômes — je donne les traitements bio et chimiques.", loan: "Kisan Credit Card jusqu'à ₹3,00,000 à 4 %, PM-KISAN ₹6,000/an et assurance PMFBY. Essayez le calculateur de prêt.", expert: "Expert Connect propose des agronomes et conseillers dans votre langue.", bid: "Il y a {count} enchères actives. Ouvrez Marketplace pour comparer ou le tableau agriculteur pour accepter la meilleure.", points: "Vous avez {points} points. Gagnez-en 25 par annonce et 50 par accord accepté, puis échangez-les en boutique.", help: "J'aide sur les prix, la météo, les maladies, les enchères, les points, les experts et les prêts. Je réponds dans votre langue." };
AI_EXTRA.ar = { greeting: "مرحبًا {name}! أنا مساعد AgriConnect AI. اسأل عن الأسعار أو الطقس أو الأمراض أو القروض أو المزادات بأي لغة.", price: "أفضل مؤشر سوق اليوم: {top}. افتح معلومات السوق للمقارنة الكاملة.", weather: "الطقس في {place}: {temp}°م، {cond}. {advice}", disease: "افتح كشف أمراض المحاصيل وارفع صورة ورقة وحدد الأعراض — سأذكر العلاج العضوي والكيميائي.", loan: "بطاقة كيسان الائتمانية حتى 3,00,000 روبية بفائدة 4%، وPM-KISAN 6,000 سنويًا، وتأمين PMFBY. جرّب حاسبة الأقساط.", expert: "يضم Expert Connect خبراء زراعيين يتحدثون لغتك.", bid: "هناك {count} مزايدة نشطة. افتح السوق للمقارنة أو لوحة المزارع لقبول الأفضل.", points: "لديك {points} نقطة. اكسب 25 لكل إعلان و50 لكل صفقة مقبولة، واستبدلها في المتجر.", help: "أساعد في الأسعار والطقس والأمراض والمزادات والنقاط والخبراء والقروض. سأجيب باللغة التي تكتب بها." };
AI_EXTRA.zh = { greeting: "你好 {name}！我是你的 AgriConnect AI 助手。可以用任何语言询问价格、天气、病害、贷款或竞拍。", price: "今日最佳市场信号：{top}。打开市场情报查看完整批发市场比较。", weather: "{place} 天气：{temp}°C，{cond}。{advice}", disease: "打开作物病害检测，上传叶片照片并勾选症状，我会给出有机和化学防治方案。", loan: "Kisan 信用卡最高 ₹3,00,000，实际利率 4%；PM-KISAN 每年 ₹6,000；PMFBY 作物保险。可用贷款计算器。", expert: "专家连接提供可用你的语言沟通的农艺师和市场顾问。", bid: "目前有 {count} 个有效竞价。打开市场比较报价，或在农户面板接受最佳报价。", points: "你有 {points} 个奖励积分。每次上架得 25 分，成交得 50 分，可在农机商店兑换。", help: "我可以帮助了解价格、天气、病害、竞价、积分、专家和农业贷款。我会用你使用的语言回答。" };


const AI_KEYWORDS = {
  price: ["price", "rate", "mandi", "market", "cost", "भाव", "दाम", "कीमत", "ಬೆಲೆ", "ಮಾರುಕಟ್ಟೆ", "விலை", "ధర", "വില", "দাম", "ભાવ", "ਕੀਮਤ", "قیمت", "precio", "prix", "سعر", "价格"],
  weather: ["weather", "rain", "temperature", "मौसम", "बारिश", "ಹವಾಮಾನ", "மழை", "వాతావరణం", "കാലാവസ്ഥ", "আবহাওয়া", "હવામાન", "ਮੌਸਮ", "موسم", "clima", "météo", "طقس", "天气"],
  disease: ["disease", "pest", "leaf", "spot", "रोग", "कीट", "ಪತ್ತೆ", "ರೋಗ", "நோய்", "వ్యాధి", "രോഗം", "রোগ", "રોગ", "ਰੋਗ", "بیماری", "enfermedad", "maladie", "مرض", "病害"],
  loan: ["loan", "credit", "scheme", "subsidy", "kcc", "ऋण", "लोन", "योजना", "सब्सिडी", "ಸಾಲ", "கடன்", "రుణం", "വായ്പ", "ঋণ", "લોન", "ਕਰਜ਼ਾ", "قرض", "préstamo", "prêt", "贷款"],
  expert: ["expert", "agronomist", "consult", "विशेषज्ञ", "ತಜ್ಞ", "நிபுணர்", "నిపుణుడు", "വിദഗ്ധ", "বিশেষজ্ঞ", "નિષ્ણાત", "ਮਾਹਰ", "ماہر", "experto", "专家"],
  bid: ["bid", "auction", "offer", "बोली", "ಬಿಡ್", "ஏலம்", "బిడ్", "ലേലം", "বিড", "બોલી", "ਬੋਲੀ", "بولی", "enchère", "مزاد", "竞拍"],
  points: ["point", "reward", "loyalty", "अंक", "पॉइंट", "ರಿವಾರ್ಡ್", "புள்ளி", "పాయింట్", "പോയിന്റ്", "পয়েন্ট", "પોઈન્ટ", "ਪੁਆਇੰਟ", "پوائنٹس", "puntos", "نقاط", "积分"],
  greeting: ["hello", "hi", "hey", "namaste", "namaskara", "vanakkam", "नमस्ते", "नमस्कार", "ನಮಸ್ಕಾರ", "வணக்கம்", "నమస్కారం", "നമസ്കാരം", "নমস্কার", "નમસ્તે", "ਸਤ ਸ੍ਰੀ", "السلام", "hola", "bonjour", "مرحبا", "你好"]
};

const AI_SCRIPTS = [
  [/[\u0C80-\u0CFF]/, "kn"], [/[\u0B80-\u0BFF]/, "ta"], [/[\u0C00-\u0C7F]/, "te"],
  [/[\u0D00-\u0D7F]/, "ml"], [/[\u0980-\u09FF]/, "bn"], [/[\u0A80-\u0AFF]/, "gu"],
  [/[\u0A00-\u0A7F]/, "pa"], [/[\u4E00-\u9FFF]/, "zh"], [/[\u0679\u0688\u0691\u06BA\u06D2\u06BE]/, "ur"]
];

let aiVoiceOn = false;
let aiGreeted = false;

function detectLanguage(text) {
  const s = String(text || "");
  for (const pair of AI_SCRIPTS) if (pair[0].test(s)) return pair[1];
  if (/[\u0600-\u06FF]/.test(s)) return "ar";
  if (/[\u0900-\u097F]/.test(s)) return /(आहे|नाही|काय|मला|तुम्ही)/.test(s) ? "mr" : "hi";
  const low = s.toLowerCase();
  if (/[áéíóúñ¿¡]|precio|clima|hola|gracias/.test(low)) return "es";
  if (/[àâçèêëîïôûù]|prix|météo|bonjour|merci/.test(low)) return "fr";
  return DICT[LANG] ? LANG : "en";
}

function detectIntent(text) {
  const low = String(text || "").toLowerCase();
  let best = "help", bestHits = 0;
  Object.keys(AI_KEYWORDS).forEach(intent => {
    let hits = 0;
    AI_KEYWORDS[intent].forEach(k => { if (low.includes(k.toLowerCase())) hits++; });
    if (hits > bestHits) { bestHits = hits; best = intent; }
  });
  return best;
}

function topSignal() {
  let best = { crop: "Tomato", price: 0, market: "Bengaluru" };
  MANDI.forEach(row => Object.keys(row.prices).forEach(m => {
    if (row.prices[m] > best.price) best = { crop: row.crop, price: row.prices[m], market: m };
  }));
  return best.crop + " ₹" + best.price + "/kg in " + best.market;
}

function aiPack(lang) {
  return AI_T[lang] || AI_EXTRA[lang] || AI_T.en;
}

function aiReplyFor(intent, lang) {
  const pack = aiPack(lang);
  const w = state.weather;
  const vars = {
    name: session && session.name ? session.name.split(" ")[0] : "farmer",
    top: topSignal(),
    place: w ? w.place : state.weatherPlace,
    temp: w ? Math.round(w.temp) : "—",
    cond: w ? weatherKey(w.code) : "—",
    advice: w && w.rain >= 50 ? "Postpone spraying and irrigation." : w && w.temp >= 34 ? "Irrigate early morning or evening." : "Good conditions for field work.",
    count: state.bids.filter(b => b.status === "pending").length,
    points: (session && state.points[session.id]) || 0
  };
  const template = pack[intent] || pack.help;
  return template.replace(/\{(\w+)\}/g, (m, k) => (vars[k] !== undefined ? vars[k] : m));
}

function addMsg(text, who, lang) {
  const box = document.getElementById("aiMessages");
  if (!box) return;
  const el = document.createElement("div");
  el.className = "msg " + who;
  el.dir = "auto";
  el.textContent = text;
  if (who === "bot" && lang) {
    const tag = document.createElement("small");
    tag.textContent = String(lang).toUpperCase() + " · " + new Date().toLocaleTimeString(LANG, { hour: "2-digit", minute: "2-digit" });
    el.appendChild(tag);
  }
  box.appendChild(el);
  box.scrollTop = box.scrollHeight;
  const langTag = document.getElementById("aiLangTag");
  if (langTag && who === "bot" && lang) langTag.textContent = String(lang).toUpperCase() + " · replies in your language";
}

function sendAI(preset) {
  const input = document.getElementById("aiUserInput");
  if (!input) return;
  const q = String(preset != null ? preset : input.value).trim();
  if (!q) return;
  if (preset == null) input.value = "";
  addMsg(q, "user");
  const lang = detectLanguage(q);
  const reply = aiReplyFor(detectIntent(q), lang);
  setTimeout(() => {
    addMsg(reply, "bot", lang);
    if (aiVoiceOn) speak(reply, lang);
  }, 180);
}

function pickVoice(langCode) {
  const synth = window.speechSynthesis;
  if (!synth) return null;
  const want = String(AI_SPEECH[langCode] || AI_SPEECH[LANG] || "en-IN").replace("_", "-").toLowerCase();
  const voices = synth.getVoices() || [];
  const base = want.slice(0, 2);
  return voices.find(v => String(v.lang || "").replace("_", "-").toLowerCase() === want)
    || voices.find(v => String(v.lang || "").toLowerCase().startsWith(base))
    || voices.find(v => v.default) || voices[0] || null;
}

function speak(text, langCode, attempt) {
  const synth = window.speechSynthesis;
  if (!synth || typeof SpeechSynthesisUtterance === "undefined") return;
  const tries = attempt || 0;
  if (!synth.getVoices().length && tries < 15) {
    setTimeout(() => speak(text, langCode, tries + 1), 200);
    return;
  }
  const u = new SpeechSynthesisUtterance(String(text).replace(/[₹*#_]/g, " "));
  const voice = pickVoice(langCode);
  if (voice) { u.voice = voice; u.lang = voice.lang; }
  else u.lang = AI_SPEECH[langCode] || AI_SPEECH[LANG] || "en-IN";
  u.rate = 0.95;
  u.onerror = ev => { if (ev && ev.error === "not-allowed") showToast("Voice output is blocked in this app window — replies stay on screen."); };
  synth.cancel();
  setTimeout(() => { try { synth.speak(u); } catch (e) {} }, 80);
}

function toggleAI(force) {
  const panel = document.getElementById("aiPanel");
  if (!panel) return;
  const open = typeof force === "boolean" ? force : !panel.classList.contains("open");
  panel.classList.toggle("open", open);
  if (open) {
    if (!aiGreeted) { aiGreeted = true; addMsg(aiReplyFor("greeting", LANG), "bot", LANG); }
    setTimeout(() => document.getElementById("aiUserInput").focus(), 150);
  }
}

function toggleVoice() {
  aiVoiceOn = !aiVoiceOn;
  const btn = document.getElementById("aiVoice");
  if (btn) { btn.style.opacity = aiVoiceOn ? "1" : ".65"; btn.textContent = aiVoiceOn ? "🔊" : "🔇"; }
  if (aiVoiceOn) speak(aiReplyFor("help", LANG), LANG);
  showToast(aiVoiceOn ? "Voice replies on — matching the reply language." : "Voice replies off.");
}

function renderAIChips() {
  const chips = document.getElementById("aiChips");
  if (!chips) return;
  const items = [
    { label: "🛒 Market price", text: "market price" },
    { label: "🌦️ Weather", text: "weather" },
    { label: "🍃 Disease", text: "leaf disease" },
    { label: "💰 Loan", text: "crop loan" },
    { label: "🤝 Bids", text: "bids" }
  ];
  chips.innerHTML = items.map(i => `<button type="button" data-text="${esc(i.text)}">${esc(i.label)}</button>`).join("");
  chips.querySelectorAll("button").forEach(b => b.addEventListener("click", () => sendAI(b.dataset.text)));
}

function startVoice() {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  const mic = document.getElementById("aiMic");
  const stop = () => { if (mic) mic.classList.remove("live"); };
  if (typeof SR !== "function") return showToast("Voice input needs Chrome or Edge. Please type your question.");
  let rec;
  try { rec = new SR(); } catch (e) { return showToast("Voice input is unavailable in this window — please type."); }
  rec.lang = AI_SPEECH[LANG] || "en-IN";
  rec.interimResults = false;
  rec.maxAlternatives = 1;
  if (mic) mic.classList.add("live");
  showToast("Listening… speak your question.");
  let settled = false;
  const finish = message => {
    if (settled) return;
    settled = true;
    clearTimeout(watchdog);
    try { rec.abort(); } catch (e) {}
    stop();
    if (message) showToast(message);
  };
  const watchdog = setTimeout(() => finish("Voice input isn't available in this app window. Open the site in Chrome or Edge, or press Win+H to dictate."), 9000);
  rec.onresult = ev => {
    const text = ev.results[0][0].transcript;
    document.getElementById("aiUserInput").value = text;
    finish();
    sendAI(text);
  };
  rec.onerror = ev => {
    const err = (ev && ev.error) || "";
    const map = {
      network: "Voice input is blocked in this app window. Open the site in Chrome or Edge, or press Win+H to dictate.",
      "not-allowed": "Microphone access denied — allow the mic in your browser settings, then try again.",
      "service-not-allowed": "This app blocks the mic — open the site in Chrome or Edge for voice input.",
      "audio-capture": "No microphone found. Connect one and try again.",
      "no-speech": "I didn't catch that — tap the mic and speak again."
    };
    finish(map[err] || "Voice input failed — please type your question.");
  };
  rec.onend = () => finish();
  try { rec.start(); } catch (e) { finish("Voice input could not start — please type your question."); }
}

function wireAssistant() {
  renderAIChips();
  const voiceBtn = document.getElementById("aiVoice");
  if (voiceBtn) voiceBtn.addEventListener("click", toggleVoice);
  if (window.speechSynthesis) {
    window.speechSynthesis.getVoices();
    window.speechSynthesis.addEventListener("voiceschanged", () => window.speechSynthesis.getVoices());
  }
}

window.addEventListener("DOMContentLoaded", wireAssistant);
