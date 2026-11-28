// Sample shops that show what an owner gets from one call. They are made up: the names, numbers
// and addresses belong to no real business. Each is written the way its owner would say it.

const DAYS = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];
const week = (open, close, closed = []) => Object.fromEntries(
  DAYS.map((d) => [d, closed.includes(d) ? null : { open, close }]),
);

export const EXAMPLES = [
  {
    id: 'sharma-general-store',
    city: 'Patna',
    shop: {
      phone: '9000000011',
      language: 'hi',
      name: 'शर्मा जनरल स्टोर',
      category: 'kirana',
      items: [
        { name: 'आटा', price: 52, unit: 'kilo' },
        { name: 'चावल', price: 60, unit: 'kilo' },
        { name: 'तूर दाल', price: 140, unit: 'kilo' },
        { name: 'सरसों तेल', price: 170, unit: 'litre' },
        { name: 'चीनी', price: 45, unit: 'kilo' },
      ],
      hours: week('07:00', '22:00'),
      holidays: [],
      location: { address: 'बोरिंग रोड, पानी टंकी के पास, पटना', area: 'बोरिंग रोड', landmark: 'पानी टंकी के पास' },
      whatsapp: '9000000011',
      missing: [],
    },
  },
  {
    id: 'lakshmi-tailors',
    city: 'Madurai',
    shop: {
      phone: '9000000012',
      language: 'ta',
      name: 'லட்சுமி டெய்லர்ஸ்',
      category: 'tailor',
      items: [
        { name: 'பிளவுஸ் தையல்', price: 300 },
        { name: 'சுடிதார் தையல்', price: 450 },
        { name: 'ஃபால் பிகோ', price: 50 },
        { name: 'ஆல்டரேஷன்', price: 80 },
      ],
      hours: week('10:00', '21:00', ['sun']),
      holidays: [],
      location: { address: 'காந்தி நகர், பஸ் ஸ்டாண்ட் அருகில், மதுரை', area: 'காந்தி நகர்', landmark: 'பஸ் ஸ்டாண்ட் அருகில்' },
      whatsapp: '9000000012',
      missing: [],
    },
  },
  {
    id: 'style-point-salon',
    city: 'Hyderabad',
    shop: {
      phone: '9000000013',
      language: 'te',
      name: 'Style Point Salon',
      category: 'salon',
      items: [
        { name: 'Haircut', price: 150 },
        { name: 'Shave', price: 80 },
        { name: 'Hair colour', price: 500 },
        { name: 'Facial', price: 400 },
      ],
      hours: week('09:00', '21:00', ['mon']),
      holidays: [],
      location: { address: 'Ameerpet, మెట్రో స్టేషన్ దగ్గర, Hyderabad', area: 'Ameerpet', landmark: 'మెట్రో స్టేషన్ దగ్గర' },
      whatsapp: '9000000013',
      missing: [],
    },
  },
  {
    id: 'raju-auto-works',
    city: 'Bengaluru',
    shop: {
      phone: '9000000014',
      language: 'kn',
      name: 'Raju Auto Works',
      category: 'mechanic',
      items: [
        { name: 'Bike service', price: 450 },
        { name: 'Puncture', price: 80 },
        { name: 'Oil change', price: 350 },
        { name: 'Brake shoe', price: 250 },
      ],
      hours: week('08:30', '20:00', ['sun']),
      holidays: [],
      location: { address: 'ಜಯನಗರ 4th Block, ಬಸ್ ಸ್ಟ್ಯಾಂಡ್ ಹತ್ತಿರ, ಬೆಂಗಳೂರು', area: 'ಜಯನಗರ 4th Block', landmark: 'ಬಸ್ ಸ್ಟ್ಯಾಂಡ್ ಹತ್ತಿರ' },
      whatsapp: '9000000014',
      missing: [],
    },
  },
  {
    id: 'annapurna-tiffin-centre',
    city: 'Pune',
    shop: {
      phone: '9000000015',
      language: 'mr',
      name: 'अन्नपूर्णा टिफिन सेंटर',
      category: 'tiffin',
      items: [
        { name: 'पोळी भाजी थाळी', price: 90, unit: 'plate' },
        { name: 'महिन्याचा डबा', price: 2800 },
        { name: 'पोहे', price: 30, unit: 'plate' },
        { name: 'मिसळ पाव', price: 60, unit: 'plate' },
      ],
      hours: week('07:00', '21:30'),
      holidays: [],
      location: { address: 'कोथरूड, डहाणूकर कॉलनी, पुणे', area: 'कोथरूड', landmark: 'डहाणूकर कॉलनी' },
      whatsapp: '9000000015',
      missing: [],
    },
  },
  {
    id: 'maa-tara-mishti',
    city: 'Kolkata',
    shop: {
      phone: '9000000016',
      language: 'bn',
      name: 'মা তারা মিষ্টান্ন ভাণ্ডার',
      category: 'other',
      items: [
        { name: 'রসগোল্লা', price: 15, unit: 'piece' },
        { name: 'সন্দেশ', price: 20, unit: 'piece' },
        { name: 'মিষ্টি দই', price: 60 },
        { name: 'সিঙাড়া', price: 10, unit: 'piece' },
      ],
      hours: week('08:00', '22:00'),
      holidays: [],
      location: { address: 'গড়িয়াহাট, বাজারের পাশে, কলকাতা', area: 'গড়িয়াহাট', landmark: 'বাজারের পাশে' },
      whatsapp: '9000000016',
      missing: [],
    },
  },
];

export const EXAMPLE = Object.fromEntries(EXAMPLES.map((e) => [e.id, e]));
