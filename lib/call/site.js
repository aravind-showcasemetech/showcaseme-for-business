// What the shop's page needs besides the shop itself: its labels in all 23 languages and the
// Call, WhatsApp and Directions links. Shared by the live page and the preview beside the call.

export const LABELS = {
  en: { call: 'Call', whatsapp: 'WhatsApp', directions: 'Directions', openNow: 'Open now', closedNow: 'Closed now', closedToday: 'Closed today for a holiday', prices: 'Prices', hours: 'Opening hours', address: 'Address', holidays: 'Holidays', madeBy: 'Made by voice on a phone call with Showcaseme for Business', missing: 'Coming soon', perUnit: { kilo: 'per kg', piece: 'each', plate: 'per plate', dozen: 'per dozen', litre: 'per litre', metre: 'per metre', packet: 'per packet', hour: 'per hour' } },
  hi: { call: 'कॉल करें', whatsapp: 'WhatsApp', directions: 'रास्ता देखें', openNow: 'अभी खुला है', closedNow: 'अभी बंद है', closedToday: 'आज छुट्टी है', prices: 'दाम', hours: 'खुलने का समय', address: 'पता', holidays: 'छुट्टियाँ', madeBy: 'Showcaseme for Business पर एक फ़ोन कॉल से बनी वेबसाइट', missing: 'जल्द आ रहा है', perUnit: { kilo: 'प्रति किलो', piece: 'प्रति पीस', plate: 'प्रति प्लेट', dozen: 'प्रति दर्जन', litre: 'प्रति लीटर', metre: 'प्रति मीटर', packet: 'प्रति पैकेट', hour: 'प्रति घंटा' } },
  ta: { call: 'அழைக்க', whatsapp: 'WhatsApp', directions: 'வழி', openNow: 'இப்போது திறந்துள்ளது', closedNow: 'இப்போது மூடியுள்ளது', closedToday: 'இன்று விடுமுறை', prices: 'விலைகள்', hours: 'திறந்திருக்கும் நேரம்', address: 'முகவரி', holidays: 'விடுமுறை நாட்கள்', madeBy: 'Showcaseme for Business இல் ஒரு தொலைபேசி அழைப்பில் உருவான வலைத்தளம்', missing: 'விரைவில்', perUnit: {} },
  te: { call: 'కాల్ చేయండి', whatsapp: 'WhatsApp', directions: 'దారి', openNow: 'ఇప్పుడు తెరిచి ఉంది', closedNow: 'ఇప్పుడు మూసి ఉంది', closedToday: 'ఈరోజు సెలవు', prices: 'ధరలు', hours: 'తెరిచి ఉండే సమయం', address: 'చిరునామా', holidays: 'సెలవులు', madeBy: 'Showcaseme for Business లో ఒక ఫోన్ కాల్‌తో తయారైన వెబ్‌సైట్', missing: 'త్వరలో', perUnit: {} },
  kn: { call: 'ಕರೆ ಮಾಡಿ', whatsapp: 'WhatsApp', directions: 'ದಾರಿ', openNow: 'ಈಗ ತೆರೆದಿದೆ', closedNow: 'ಈಗ ಮುಚ್ಚಿದೆ', closedToday: 'ಇಂದು ರಜೆ', prices: 'ಬೆಲೆಗಳು', hours: 'ತೆರೆದಿರುವ ಸಮಯ', address: 'ವಿಳಾಸ', holidays: 'ರಜೆಗಳು', madeBy: 'Showcaseme for Business ನಲ್ಲಿ ಒಂದು ಫೋನ್ ಕರೆಯಿಂದ ಮಾಡಿದ ವೆಬ್‌ಸೈಟ್', missing: 'ಶೀಘ್ರದಲ್ಲೇ', perUnit: {} },
  bn: { call: 'ফোন করুন', whatsapp: 'WhatsApp', directions: 'রাস্তা', openNow: 'এখন খোলা', closedNow: 'এখন বন্ধ', closedToday: 'আজ ছুটি', prices: 'দাম', hours: 'খোলার সময়', address: 'ঠিকানা', holidays: 'ছুটির দিন', madeBy: 'Showcaseme for Business-এ একটি ফোন কলে তৈরি ওয়েবসাইট', missing: 'শীঘ্রই', perUnit: {} },
  mr: { call: 'कॉल करा', whatsapp: 'WhatsApp', directions: 'रस्ता', openNow: 'आत्ता उघडं आहे', closedNow: 'आत्ता बंद आहे', closedToday: 'आज सुट्टी', prices: 'किंमती', hours: 'उघडण्याची वेळ', address: 'पत्ता', holidays: 'सुट्ट्या', madeBy: 'Showcaseme for Business वर एका फोन कॉलने बनलेली वेबसाइट', missing: 'लवकरच', perUnit: {} },
  // Labels below were drafted for the prototype; have native speakers check them before launch.
  gu: {"call": "કૉલ કરો", "whatsapp": "WhatsApp", "directions": "રસ્તો જુઓ", "openNow": "હમણાં ખુલ્લું છે", "closedNow": "હમણાં બંધ છે", "closedToday": "આજે રજા છે", "prices": "ભાવ", "hours": "ખુલવાનો સમય", "address": "સરનામું", "holidays": "રજાઓ", "madeBy": "Showcaseme for Business પર એક ફોન કૉલથી બનેલી વેબસાઇટ", "missing": "જલ્દી આવી રહ્યું છે", "perUnit": {}},
  pa: {"call": "ਕਾਲ ਕਰੋ", "whatsapp": "WhatsApp", "directions": "ਰਸਤਾ ਵੇਖੋ", "openNow": "ਹੁਣ ਖੁੱਲ੍ਹਾ ਹੈ", "closedNow": "ਹੁਣ ਬੰਦ ਹੈ", "closedToday": "ਅੱਜ ਛੁੱਟੀ ਹੈ", "prices": "ਕੀਮਤਾਂ", "hours": "ਖੁੱਲ੍ਹਣ ਦਾ ਸਮਾਂ", "address": "ਪਤਾ", "holidays": "ਛੁੱਟੀਆਂ", "madeBy": "Showcaseme for Business ਉੱਤੇ ਇੱਕ ਫ਼ੋਨ ਕਾਲ ਨਾਲ ਬਣੀ ਵੈੱਬਸਾਈਟ", "missing": "ਜਲਦੀ ਆ ਰਿਹਾ ਹੈ", "perUnit": {}},
  ml: {"call": "വിളിക്കുക", "whatsapp": "WhatsApp", "directions": "വഴി", "openNow": "ഇപ്പോൾ തുറന്നിരിക്കുന്നു", "closedNow": "ഇപ്പോൾ അടച്ചിരിക്കുന്നു", "closedToday": "ഇന്ന് അവധി", "prices": "വിലകൾ", "hours": "പ്രവർത്തന സമയം", "address": "വിലാസം", "holidays": "അവധി ദിവസങ്ങൾ", "madeBy": "Showcaseme for Business-ൽ ഒരു ഫോൺ കോളിലൂടെ തയ്യാറാക്കിയ വെബ്സൈറ്റ്", "missing": "ഉടൻ വരുന്നു", "perUnit": {}},
  or: {"call": "କଲ୍ କରନ୍ତୁ", "whatsapp": "WhatsApp", "directions": "ରାସ୍ତା", "openNow": "ବର୍ତ୍ତମାନ ଖୋଲା ଅଛି", "closedNow": "ବର୍ତ୍ତମାନ ବନ୍ଦ ଅଛି", "closedToday": "ଆଜି ଛୁଟି", "prices": "ଦାମ", "hours": "ଖୋଲିବା ସମୟ", "address": "ଠିକଣା", "holidays": "ଛୁଟି ଦିନ", "madeBy": "Showcaseme for Business ରେ ଗୋଟିଏ ଫୋନ୍ କଲ୍‌ରେ ତିଆରି ୱେବସାଇଟ୍", "missing": "ଶୀଘ୍ର ଆସୁଛି", "perUnit": {}},
  as: {"call": "ফোন কৰক", "whatsapp": "WhatsApp", "directions": "বাট চাওক", "openNow": "এতিয়া খোলা আছে", "closedNow": "এতিয়া বন্ধ আছে", "closedToday": "আজি বন্ধ", "prices": "দাম", "hours": "খোলাৰ সময়", "address": "ঠিকনা", "holidays": "বন্ধৰ দিন", "madeBy": "Showcaseme for Business-ত এটা ফোন কলেৰে তৈয়াৰ কৰা ৱেবছাইট", "missing": "সোনকালে আহিব", "perUnit": {}},
  ur: {"call": "کال کریں", "whatsapp": "WhatsApp", "directions": "راستہ دیکھیں", "openNow": "ابھی کھلا ہے", "closedNow": "ابھی بند ہے", "closedToday": "آج چھٹی ہے", "prices": "قیمتیں", "hours": "کھلنے کا وقت", "address": "پتہ", "holidays": "چھٹیاں", "madeBy": "Showcaseme for Business پر ایک فون کال سے بنی ویب سائٹ", "missing": "جلد آ رہا ہے", "perUnit": {}},
  ne: {"call": "कल गर्नुहोस्", "whatsapp": "WhatsApp", "directions": "बाटो हेर्नुहोस्", "openNow": "अहिले खुला छ", "closedNow": "अहिले बन्द छ", "closedToday": "आज बिदा छ", "prices": "मूल्य", "hours": "खुल्ने समय", "address": "ठेगाना", "holidays": "बिदाहरू", "madeBy": "Showcaseme for Business मा एउटा फोन कलबाट बनेको वेबसाइट", "missing": "छिट्टै आउँदैछ", "perUnit": {}},
  kok: {"call": "कॉल करात", "whatsapp": "WhatsApp", "directions": "वाट पळयात", "openNow": "आतां उगडें आसा", "closedNow": "आतां बंद आसा", "closedToday": "आयज सुटी", "prices": "मोल", "hours": "उगडपाचो वेळ", "address": "पत्तो", "holidays": "सुटयो", "madeBy": "Showcaseme for Business चेर एका फोन कॉलान तयार केल्लें वेबसायट", "missing": "बेगीनूच येता", "perUnit": {}},
  mai: {"call": "कॉल करू", "whatsapp": "WhatsApp", "directions": "बाट देखू", "openNow": "एखन खुजल अछि", "closedNow": "एखन बन्द अछि", "closedToday": "आइ छुट्टी अछि", "prices": "दाम", "hours": "खुजबाक समय", "address": "पता", "holidays": "छुट्टी", "madeBy": "Showcaseme for Business पर एकटा फोन कॉल सँ बनल वेबसाइट", "missing": "जल्दिए आबि रहल अछि", "perUnit": {}},
  doi: {"call": "कॉल करो", "whatsapp": "WhatsApp", "directions": "रस्ता दिक्खो", "openNow": "हून खुल्ला ऐ", "closedNow": "हून बंद ऐ", "closedToday": "अज्ज छुट्टी ऐ", "prices": "कीमतां", "hours": "खुल्लने दा समां", "address": "पता", "holidays": "छुट्टियां", "madeBy": "Showcaseme for Business पर इक फोन कॉल कन्नै बनी दी वेबसाइट", "missing": "जल्दी आवा करदा ऐ", "perUnit": {}},
  brx: {"call": "कल खालाम", "whatsapp": "WhatsApp", "directions": "लामा नाय", "openNow": "दानो खेवनाय", "closedNow": "दानो बन्द", "closedToday": "दिनै बन्द", "prices": "बेसेन", "hours": "खेवनाय समाव", "address": "थावनि", "holidays": "बन्दनि सान", "madeBy": "Showcaseme for Business आव मोनसे फोन कलजों बानायनाय वेबसाइट", "missing": "गोख्रैयै फैगासिनो", "perUnit": {}},
  sa: {"call": "दूरवाणीं कुरु", "whatsapp": "WhatsApp", "directions": "मार्गः", "openNow": "इदानीम् उद्घाटितम्", "closedNow": "इदानीं पिहितम्", "closedToday": "अद्य अवकाशः", "prices": "मूल्यानि", "hours": "उद्घाटनसमयः", "address": "सङ्केतः", "holidays": "अवकाशदिनानि", "madeBy": "Showcaseme for Business इत्यत्र एकेन दूरवाणीसंवादेन निर्मितं जालपुटम्", "missing": "शीघ्रम् आगच्छति", "perUnit": {}},
  ks: {"call": "کال کٔرِو", "whatsapp": "WhatsApp", "directions": "وَتھ وُچھِو", "openNow": "وۄنۍ کُھلہٕ", "closedNow": "وۄنۍ بنٛد", "closedToday": "اَز چھُٹی", "prices": "قیمَتھ", "hours": "کُھلنُک وَق", "address": "پَتہٕ", "holidays": "چھُٹیہٕ", "madeBy": "Showcaseme for Business پؠٹھ اَکِس فون کالہٕ سٟتۍ بنیومُت ویب سائٹ", "missing": "جلدی یِیِ", "perUnit": {}},
  sd: {"call": "ڪال ڪريو", "whatsapp": "WhatsApp", "directions": "رستو ڏسو", "openNow": "هاڻي کليل آهي", "closedNow": "هاڻي بند آهي", "closedToday": "اڄ موڪل آهي", "prices": "قيمتون", "hours": "کلڻ جو وقت", "address": "پتو", "holidays": "موڪلون", "madeBy": "Showcaseme for Business تي هڪ فون ڪال سان ٺهيل ويب سائيٽ", "missing": "جلد اچي رهيو آهي", "perUnit": {}},
  mni: {"call": "কল তৌবিয়ু", "whatsapp": "WhatsApp", "directions": "লম্বী য়েংবিয়ু", "openNow": "হৌজিক হাংলি", "closedNow": "হৌজিক থিংলি", "closedToday": "ঙসি নুমিৎ খাংলি", "prices": "মমল", "hours": "হাংদোকপগী মতম", "address": "মফম", "holidays": "নুমিৎ খাংবা", "madeBy": "Showcaseme for Business দা ফোন কল অমগী মখাদা শেম্বা ৱেবসাইট", "missing": "থুনা লাক্কনি", "perUnit": {}},
  sat: {"call": "ᱠᱚᱞ ᱢᱮ", "whatsapp": "WhatsApp", "directions": "ᱦᱚᱨ", "openNow": "ᱱᱤᱛᱚᱜ ᱠᱷᱩᱞᱟᱹ", "closedNow": "ᱱᱤᱛᱚᱜ ᱵᱚᱸᱫ", "closedToday": "ᱛᱮᱦᱮᱧ ᱪᱷᱩᱴᱤ", "prices": "ᱜᱚᱱᱚᱝ", "hours": "ᱠᱷᱩᱞᱟᱹ ᱚᱠᱛᱚ", "address": "ᱴᱷᱤᱠᱟᱹᱱᱟᱹ", "holidays": "ᱪᱷᱩᱴᱤ", "madeBy": "Showcaseme for Business ᱨᱮ ᱢᱤᱫ ᱯᱷᱚᱱ ᱠᱚᱞ ᱛᱮ ᱵᱮᱱᱟᱣ ᱣᱮᱵᱥᱟᱭᱤᱴ", "missing": "ᱞᱚᱜᱚᱱ ᱦᱤᱡᱩᱜ ᱠᱟᱱᱟ", "perUnit": {}},
};

export const labels = (lang) => ({
  ...LABELS.en,
  ...(LABELS[lang] ?? {}),
  perUnit: { ...LABELS.en.perUnit, ...(LABELS[lang]?.perUnit ?? {}) },
});

const digitsOnly = (s) => String(s ?? '').replace(/\D/g, '').slice(-10);

export function links(shop) {
  const phone = digitsOnly(shop.phone);
  const wa = digitsOnly(shop.whatsapp);
  const place = [shop.name, shop.location?.address].filter(Boolean).join(', ');
  return {
    call: phone.length === 10 ? `tel:+91${phone}` : null,
    whatsapp: wa.length === 10 ? `https://wa.me/91${wa}?text=${encodeURIComponent(`Hello ${shop.name ?? ''}`.trim())}` : null,
    directions: place ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(place)}` : null,
  };
}

export const formatPrice = (n) => new Intl.NumberFormat('en-IN').format(n);
