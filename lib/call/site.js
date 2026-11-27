// What the shop's page needs besides the shop itself: its labels in seven languages and the
// Call, WhatsApp and Directions links. Shared by the live page and the preview beside the call.

export const LABELS = {
  en: { call: 'Call', whatsapp: 'WhatsApp', directions: 'Directions', openNow: 'Open now', closedNow: 'Closed now', closedToday: 'Closed today for a holiday', prices: 'Prices', hours: 'Opening hours', address: 'Address', holidays: 'Holidays', madeBy: 'Made by voice on a phone call with Showcaseme for Business', missing: 'Coming soon', perUnit: { kilo: 'per kg', piece: 'each', plate: 'per plate', dozen: 'per dozen', litre: 'per litre', metre: 'per metre', packet: 'per packet', hour: 'per hour' } },
  hi: { call: 'कॉल करें', whatsapp: 'WhatsApp', directions: 'रास्ता देखें', openNow: 'अभी खुला है', closedNow: 'अभी बंद है', closedToday: 'आज छुट्टी है', prices: 'दाम', hours: 'खुलने का समय', address: 'पता', holidays: 'छुट्टियाँ', madeBy: 'Showcaseme for Business पर एक फ़ोन कॉल से बनी वेबसाइट', missing: 'जल्द आ रहा है', perUnit: { kilo: 'प्रति किलो', piece: 'प्रति पीस', plate: 'प्रति प्लेट', dozen: 'प्रति दर्जन', litre: 'प्रति लीटर', metre: 'प्रति मीटर', packet: 'प्रति पैकेट', hour: 'प्रति घंटा' } },
  ta: { call: 'அழைக்க', whatsapp: 'WhatsApp', directions: 'வழி', openNow: 'இப்போது திறந்துள்ளது', closedNow: 'இப்போது மூடியுள்ளது', closedToday: 'இன்று விடுமுறை', prices: 'விலைகள்', hours: 'திறந்திருக்கும் நேரம்', address: 'முகவரி', holidays: 'விடுமுறை நாட்கள்', madeBy: 'Showcaseme for Business இல் ஒரு தொலைபேசி அழைப்பில் உருவான வலைத்தளம்', missing: 'விரைவில்', perUnit: {} },
  te: { call: 'కాల్ చేయండి', whatsapp: 'WhatsApp', directions: 'దారి', openNow: 'ఇప్పుడు తెరిచి ఉంది', closedNow: 'ఇప్పుడు మూసి ఉంది', closedToday: 'ఈరోజు సెలవు', prices: 'ధరలు', hours: 'తెరిచి ఉండే సమయం', address: 'చిరునామా', holidays: 'సెలవులు', madeBy: 'Showcaseme for Business లో ఒక ఫోన్ కాల్‌తో తయారైన వెబ్‌సైట్', missing: 'త్వరలో', perUnit: {} },
  kn: { call: 'ಕರೆ ಮಾಡಿ', whatsapp: 'WhatsApp', directions: 'ದಾರಿ', openNow: 'ಈಗ ತೆರೆದಿದೆ', closedNow: 'ಈಗ ಮುಚ್ಚಿದೆ', closedToday: 'ಇಂದು ರಜೆ', prices: 'ಬೆಲೆಗಳು', hours: 'ತೆರೆದಿರುವ ಸಮಯ', address: 'ವಿಳಾಸ', holidays: 'ರಜೆಗಳು', madeBy: 'Showcaseme for Business ನಲ್ಲಿ ಒಂದು ಫೋನ್ ಕರೆಯಿಂದ ಮಾಡಿದ ವೆಬ್‌ಸೈಟ್', missing: 'ಶೀಘ್ರದಲ್ಲೇ', perUnit: {} },
  bn: { call: 'ফোন করুন', whatsapp: 'WhatsApp', directions: 'রাস্তা', openNow: 'এখন খোলা', closedNow: 'এখন বন্ধ', closedToday: 'আজ ছুটি', prices: 'দাম', hours: 'খোলার সময়', address: 'ঠিকানা', holidays: 'ছুটির দিন', madeBy: 'Showcaseme for Business-এ একটি ফোন কলে তৈরি ওয়েবসাইট', missing: 'শীঘ্রই', perUnit: {} },
  mr: { call: 'कॉल करा', whatsapp: 'WhatsApp', directions: 'रस्ता', openNow: 'आत्ता उघडं आहे', closedNow: 'आत्ता बंद आहे', closedToday: 'आज सुट्टी', prices: 'किंमती', hours: 'उघडण्याची वेळ', address: 'पत्ता', holidays: 'सुट्ट्या', madeBy: 'Showcaseme for Business वर एका फोन कॉलने बनलेली वेबसाइट', missing: 'लवकरच', perUnit: {} },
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
