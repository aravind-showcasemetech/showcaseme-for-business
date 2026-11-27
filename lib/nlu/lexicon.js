// Word lists the rule-based understanding uses. Each list mixes the scripts a browser
// speech recogniser returns for Indian languages: Latin (English and romanised Hindi),
// Devanagari (Hindi, Marathi), Tamil, Telugu, Kannada and Bengali.

export const LANGUAGES = {
  hi: { name: 'Hindi', native: 'हिन्दी', speech: 'hi-IN' },
  en: { name: 'English', native: 'English', speech: 'en-IN' },
  ta: { name: 'Tamil', native: 'தமிழ்', speech: 'ta-IN' },
  te: { name: 'Telugu', native: 'తెలుగు', speech: 'te-IN' },
  kn: { name: 'Kannada', native: 'ಕನ್ನಡ', speech: 'kn-IN' },
  bn: { name: 'Bengali', native: 'বাংলা', speech: 'bn-IN' },
  mr: { name: 'Marathi', native: 'मराठी', speech: 'mr-IN' },
};

export const LANGUAGE_NAMES = {
  hi: ['hindi', 'हिंदी', 'हिन्दी', 'ہندی'],
  en: ['english', 'angrezi', 'इंग्लिश', 'अंग्रेजी', 'अंग्रेज़ी', 'ஆங்கிலம்', 'ఇంగ్లీష్', 'ಇಂಗ್ಲಿಷ್', 'ইংরেজি'],
  ta: ['tamil', 'तमिल', 'தமிழ்', 'தமிழில்', 'తమిళం', 'ತಮಿಳು', 'তামিল'],
  te: ['telugu', 'तेलुगु', 'तेलगु', 'తెలుగు', 'தெலுங்கு', 'ತೆಲುಗು', 'তেলেগু'],
  kn: ['kannada', 'कन्नड़', 'कन्नड', 'ಕನ್ನಡ', 'கன்னடம்', 'కన్నడ', 'কন্নড়'],
  bn: ['bengali', 'bangla', 'बंगाली', 'बांग्ला', 'বাংলা', 'বাঙালি', 'பெங்காலி', 'బెంగాలీ', 'ಬಂಗಾಳಿ'],
  mr: ['marathi', 'मराठी', 'மராத்தி', 'మరాఠీ', 'ಮರಾಠಿ', 'মারাঠি'],
};

export const YES = [
  'yes', 'yeah', 'yep', 'yup', 'ok', 'okay', 'correct', 'right', 'sure', 'haan', 'han', 'ha', 'haa',
  'haanji', 'ji', 'hanji', 'theek', 'thik', 'sahi', 'bilkul', 'ho', 'hoy', 'aamaam', 'aama', 'aam',
  'avunu', 'haudu', 'howdu', 'hya', 'hyan', 'हाँ', 'हां', 'हा', 'जी', 'ठीक', 'सही', 'बिल्कुल', 'होय',
  'हो', 'ஆமாம்', 'ஆம்', 'ஆமா', 'சரி', 'சரிதான்', 'అవును', 'అవునండి', 'సరే', 'సరిగ్గా', 'ಹೌದು', 'ಹೌದ್', 'ಸರಿ', 'ಸರಿಯಾಗಿದೆ',
  'হ্যাঁ', 'হাঁ', 'ঠিক', 'হ্যা', 'বরাবর', 'बरोबर', 'हां जी',
];

export const NO = [
  'no', 'nope', 'nah', 'not', 'wrong', 'incorrect', 'nahi', 'nahin', 'nai', 'na', 'naa', 'galat',
  'illa', 'illai', 'kaadu', 'ledu', 'beda', 'nahi', 'नहीं', 'नही', 'ना', 'गलत', 'ग़लत', 'नाही',
  'இல்லை', 'இல்ல', 'வேண்டாம்', 'தப்பு', 'కాదు', 'కాదండి', 'లేదు', 'లేదండి', 'వద్దు', 'తప్పు', 'ಇಲ್ಲ', 'ಬೇಡ', 'ತಪ್ಪು',
  'না', 'ভুল', 'नको', 'चूक',
];

export const BACK = [
  'go back', 'back', 'previous', 'peeche', 'piche', 'pichhe', 'peeche jao', 'पीछे', 'पिछला',
  'pinnadi', 'பின்னாடி', 'பின்னால்', 'venakki', 'వెనక్కి', 'hinde', 'ಹಿಂದೆ', 'pichone', 'পিছনে', 'मागे',
];

export const DONE = [
  "that's all", 'thats all', 'that is all', 'nothing else', 'nothing more', 'no more', 'done', 'finished',
  'bas', 'bas itna', 'itna hi', 'itnahi', 'ho gaya', 'aur kuch nahi', 'aur nahi', 'बस', 'इतना ही',
  'हो गया', 'और कुछ नहीं', 'और नहीं', 'அவ்வளவுதான்', 'அவ்வளவு தான்', 'போதும்', 'అంతే', 'ಅಷ್ಟೇ', 'ಸಾಕು',
  'এইটুকুই', 'ব্যাস', 'আর নেই', 'এটুকুই', 'एवढेच', 'इतकेच', 'झाले',
];

// Words that join items, e.g. "chai 10, samosa 15 aur coffee 20".
export const JOINERS = [
  'aur', 'and', 'also', 'then', 'phir', 'bhi', 'और', 'भी', 'फिर', 'மற்றும்', 'அப்புறம்', 'మరియు', 'ఇంకా',
  'ಮತ್ತು', 'ಇನ್ನು', 'এবং', 'আর', 'आणि', 'व',
];

// Words around a price that are not part of the item's name.
export const PRICE_FILLER = [
  'rs', 'rs.', 'rupees', 'rupee', 'rupaye', 'rupaya', 'rupay', 'rupiya', 'rupaiya', 'inr', '₹', 'ka', 'ki',
  'ke', 'mein', 'me', 'for', 'at', 'is', 'price', 'rate', 'daam', 'dam', 'keemat', 'only', 'sirf', 'bas',
  'per', 'each', 'har', 'रुपये', 'रुपए', 'रुपया', 'रु', 'का', 'की', 'के', 'में', 'दाम', 'कीमत', 'रेट',
  'सिर्फ', 'प्रति', 'ரூபாய்', 'ரூ', 'விலை', 'రూపాయలు', 'రూపాయి', 'రూ', 'ధర', 'ರೂಪಾಯಿ', 'ರೂ', 'ಬೆಲೆ',
  'টাকা', 'রুপি', 'দাম', 'रुपये', 'किंमत', 'हमारे', 'यहाँ', 'yahan', 'hamare', 'we', 'sell', 'have',
  'bechte', 'hain', 'hai', 'है', 'हैं', 'बेचते', 'milta', 'milti', 'मिलता', 'मिलती',
];

export const UNITS = {
  kilo: ['kilo', 'kg', 'kilogram', 'किलो', 'கிலோ', 'కిలో', 'ಕೆಜಿ', 'ಕಿಲೋ', 'কেজি', 'কিলো'],
  piece: ['piece', 'pc', 'pcs', 'nag', 'पीस', 'नग', 'பீஸ்', 'పీస్', 'ಪೀಸ್', 'পিস'],
  plate: ['plate', 'प्लेट', 'பிளேட்', 'ప్లేట్', 'ಪ್ಲೇಟ್', 'প্লেট'],
  dozen: ['dozen', 'darjan', 'दर्जन', 'டஜன்', 'డజను', 'ಡಜನ್', 'ডজন'],
  litre: ['litre', 'liter', 'ltr', 'लीटर', 'லிட்டர்', 'లీటర్', 'ಲೀಟರ್', 'লিটার'],
  metre: ['metre', 'meter', 'मीटर', 'மீட்டர்', 'మీటర్', 'ಮೀಟರ್', 'মিটার'],
  packet: ['packet', 'pack', 'पैकेट', 'பாக்கெட்', 'ప్యాకెట్', 'ಪ್ಯಾಕೆಟ್', 'প্যাকেট'],
  hour: ['hour', 'ghanta', 'घंटा', 'மணி நேரம்', 'గంట', 'ಗಂಟೆ', 'ঘণ্টা'],
};

export const CATEGORIES = {
  kirana: [
    'kirana', 'grocery', 'groceries', 'general store', 'provision', 'provisions', 'supermarket', 'ration',
    'किराना', 'किराने', 'राशन', 'जनरल स्टोर', 'மளிகை', 'కిరాణా', 'ದಿನಸಿ', 'ಕಿರಾಣಿ', 'মুদি', 'किराणा',
  ],
  tailor: [
    'tailor', 'tailoring', 'darzi', 'darji', 'silai', 'stitching', 'boutique', 'blouse', 'दर्जी', 'सिलाई',
    'टेलर', 'बुटीक', 'தையல்', 'டெய்லர்', 'టైలర్', 'కుట్టు', 'ದರ್ಜಿ', 'ಟೈಲರ್', 'দর্জি', 'টেইলার', 'शिंपी',
  ],
  salon: [
    'salon', 'saloon', 'parlour', 'parlor', 'barber', 'beauty', 'haircut', 'nai', 'सैलून', 'पार्लर',
    'नाई', 'ब्यूटी', 'சலூன்', 'பார்லர்', 'సెలూన్', 'పార్లర్', 'ಸಲೂನ್', 'ಪಾರ್ಲರ್', 'সেলুন', 'পার্লার', 'सलून',
  ],
  mechanic: [
    'mechanic', 'garage', 'repair', 'repairing', 'puncture', 'service centre', 'service center', 'workshop',
    'मैकेनिक', 'मिस्त्री', 'गैराज', 'रिपेयर', 'पंचर', 'மெக்கானிக்', 'பழுது', 'మెకానిక్', 'రిపేర్',
    'ಮೆಕ್ಯಾನಿಕ್', 'ರಿಪೇರಿ', 'মেকানিক', 'মেরামত', 'मेकॅनिक',
  ],
  tiffin: [
    'tiffin', 'mess', 'meals', 'catering', 'dhaba', 'canteen', 'food', 'khana', 'hotel', 'restaurant',
    'टिफिन', 'टिफ़िन', 'खाना', 'मेस', 'ढाबा', 'डब्बा', 'டிபன்', 'உணவு', 'மெஸ்', 'టిఫిన్', 'భోజనం',
    'ಟಿಫಿನ್', 'ಊಟ', 'টিফিন', 'খাবার', 'डबा', 'खानावळ',
  ],
};

export const WEEKDAYS = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];

export const DAY_WORDS = {
  sun: ['sunday', 'ravivar', 'itvar', 'etwar', 'रविवार', 'इतवार', 'ஞாயிறு', 'ஞாயிற்றுக்கிழமை', 'ఆదివారం', 'ಭಾನುವಾರ', 'রবিবার', 'রোববার'],
  mon: ['monday', 'somvar', 'सोमवार', 'திங்கள்', 'திங்கட்கிழமை', 'సోమవారం', 'ಸೋಮವಾರ', 'সোমবার'],
  tue: ['tuesday', 'mangalvar', 'मंगलवार', 'मंगळवार', 'செவ்வாய்', 'మంగళవారం', 'ಮಂಗಳವಾರ', 'মঙ্গলবার'],
  wed: ['wednesday', 'budhvar', 'बुधवार', 'புதன்', 'బుధవారం', 'ಬುಧವಾರ', 'বুধবার'],
  thu: ['thursday', 'guruvar', 'brihaspativar', 'गुरुवार', 'बृहस्पतिवार', 'वीरवार', 'வியாழன்', 'గురువారం', 'ಗುರುವಾರ', 'বৃহস্পতিবার'],
  fri: ['friday', 'shukravar', 'शुक्रवार', 'வெள்ளி', 'శుక్రవారం', 'ಶುಕ್ರವಾರ', 'শুক্রবার'],
  sat: ['saturday', 'shanivar', 'शनिवार', 'சனி', 'சனிக்கிழமை', 'శనివారం', 'ಶನಿವಾರ', 'শনিবার'],
};

export const EVERY_DAY = [
  'daily', 'everyday', 'every day', 'all days', 'all week', 'roz', 'rozana', 'roj', 'har din', 'sab din',
  'saare din', 'saton din', 'रोज़', 'रोज', 'रोजाना', 'हर दिन', 'सब दिन', 'सातों दिन', 'தினமும்', 'எல்லா நாளும்',
  'ప్రతిరోజు', 'రోజూ', 'ಪ್ರತಿದಿನ', 'ದಿನಾಲು', 'প্রতিদিন', 'রোজ', 'दररोज', 'रोज़ाना',
];

export const RANGE_WORDS = [
  'se', 'to', 'till', 'until', 'tak', 'upto', 'up', '-', 'से', 'तक', 'लेकर', 'முதல்', 'வரை', 'నుండి',
  'నుంచి', 'వరకు', 'దాకా', 'ರಿಂದ', 'ದಿಂದ', 'ಯಿಂದ', 'ಇಂದ', 'ವರೆಗೆ', 'ದವರೆಗೆ', 'ಯವರೆಗೆ', 'ರವರೆಗೆ', 'லிருந்து', 'இலிருந்து',
  'வரைக்கும்', 'থেকে', 'পর্যন্ত', 'ते', 'पासून', 'पर्यंत',
];

export const CLOSED_WORDS = [
  'closed', 'close', 'off', 'holiday', 'leave', 'shut', 'band', 'bandh', 'chhutti', 'chutti', 'except',
  'chhod', 'chhodke', 'chhodkar', 'छोड़कर', 'छोड़के', 'छोड़',
  'बंद', 'छुट्टी', 'अवकाश', 'விடுமுறை', 'லீவு', 'மூடி', 'மூடியிருக்கும்', 'సెలవు', 'మూసి', 'ರಜೆ',
  'ಮುಚ್ಚಿ', 'ಮುಚ್ಚಿರುತ್ತದೆ', 'বন্ধ', 'ছুটি', 'सुट्टी',
];

export const PERIODS = {
  morning: ['subah', 'subha', 'savere', 'morning', 'am', 'a.m.', 'सुबह', 'सवेरे', 'காலை', 'ఉదయం', 'పొద్దున', 'ಬೆಳಿಗ್ಗೆ', 'ಬೆಳಗ್ಗೆ', 'সকাল', 'সকালে', 'सकाळी'],
  afternoon: ['dopahar', 'dopehar', 'afternoon', 'noon', 'दोपहर', 'மதியம்', 'మధ్యాహ్నం', 'ಮಧ್ಯಾಹ್ನ', 'দুপুর', 'দুপুরে', 'दुपारी'],
  evening: ['shaam', 'sham', 'evening', 'pm', 'p.m.', 'शाम', 'மாலை', 'సాయంత్రం', 'ಸಂಜೆ', 'সন্ধ্যা', 'সন্ধ্যায়', 'संध्याकाळी', 'सायंकाळी'],
  night: ['raat', 'rat', 'night', 'रात', 'இரவு', 'రాత్రి', 'ರಾತ್ರಿ', 'রাত', 'রাতে', 'रात्री'],
};

export const HOUR_WORDS = ['baje', 'bje', 'o\'clock', 'oclock', 'बजे', 'மணி', 'மணிக்கு', 'గంటలు', 'గంటల', 'గంటలకు', 'గంటకు', 'ಗಂಟೆ', 'ಗಂಟೆಗೆ', 'টা', 'টায়', 'टा', 'वाजता', 'वाजे', 'वाजल्यापासून', 'वाजेपर्यंत'];

export const ALL_DAY_HINTS = ['24 hours', '24 hour', '24 ghante', '24 x 7', '24x7', '24/7', 'चौबीस घंटे', '24 घंटे'];

export const LANDMARK_MARKERS = [
  'ke saamne', 'ke samne', 'ke paas', 'ke pass', 'ke peeche', 'ke piche', 'ke bagal mein', 'ke bagal',
  'ke andar', 'near', 'opposite', 'opp', 'beside', 'behind', 'next to', 'in front of', 'close to',
  'के सामने', 'के पास', 'के पीछे', 'के बगल में', 'के बगल', 'के अंदर', 'அருகில்', 'எதிரில்', 'பக்கத்தில்',
  'దగ్గర', 'ఎదురుగా', 'పక్కన', 'ಹತ್ತಿರ', 'ಎದುರು', 'ಪಕ್ಕ', 'কাছে', 'সামনে', 'পাশে', 'जवळ', 'समोर',
];

export const AREA_SUFFIXES = [
  'nagar', 'colony', 'road', 'rd', 'street', 'st', 'market', 'bazaar', 'bazar', 'chowk', 'gali', 'sector',
  'layout', 'puram', 'pet', 'peta', 'halli', 'pally', 'palli', 'ganj', 'bagh', 'pur', 'pura', 'nagaram',
  'नगर', 'कॉलोनी', 'रोड', 'मार्ग', 'बाज़ार', 'बाजार', 'चौक', 'गली', 'सेक्टर', 'पुर', 'गंज', 'நகர்', 'தெரு',
  'சாலை', 'నగర్', 'రోడ్', 'ನಗರ', 'ರಸ್ತೆ', 'রোড', 'নগর', 'বাজার',
];

export const LOCATION_FILLER = [
  'meri', 'mera', 'hamari', 'dukaan', 'dukan', 'shop', 'store', 'is', 'in', 'at', 'located', 'mein', 'me',
  'hai', 'par', 'pe', 'my', 'our', 'the', 'मेरी', 'मेरा', 'दुकान', 'में', 'है', 'पर', 'हमारी',
  'என்', 'எங்கள்', 'கடை', 'உள்ளது', 'இருக்கிறது', 'இருக்கு', 'నా', 'మా', 'షాప్', 'దుకాణం', 'ఉంది',
  'ನನ್ನ', 'ನಮ್ಮ', 'ಅಂಗಡಿ', 'ಇದೆ', 'ಇರೋದು', 'আমার', 'আমাদের', 'দোকান', 'আছে', 'माझं', 'माझे', 'आमचं', 'दुकान', 'आहे',
];

export const NAME_FILLER_START = [
  'my', 'our', 'the', 'shop', 'store', "shop's", "store's", 'name', 'is', "it's", 'its', 'it', 'called',
  'meri', 'mera', 'hamari', 'hamara', 'dukaan', 'dukan', 'ka', 'ki', 'naam', 'nam', 'hai', 'ji',
  'मेरी', 'मेरा', 'हमारी', 'हमारा', 'दुकान', 'का', 'की', 'नाम', 'है', 'जी', 'என்', 'எங்கள்', 'கடை', 'கடையின்',
  'பெயர்', 'నా', 'మా', 'షాప్', 'దుకాణం', 'పేరు', 'ನನ್ನ', 'ನಮ್ಮ', 'ಅಂಗಡಿ', 'ಅಂಗಡಿಯ', 'ಹೆಸರು', 'আমার',
  'আমাদের', 'দোকান', 'দোকানের', 'নাম', 'माझे', 'माझ्या', 'दुकानाचे', 'दुकानाचं', 'नाव', 'எங்க', 'கடை', 'பேரு',
  'షాపు', 'షాప్', 'పేరు', 'ఏమిటంటే', 'ಅಂಗಡಿ', 'ಹೆಸರು', 'আমাদের', 'माझं',
];

export const NAME_FILLER_END = [
  'hai', 'he', 'ji', 'sir', 'madam', 'है', 'हैं', 'जी', 'ஆகும்', 'ஆ', 'தான்', 'ఉంది', 'అండి', 'ಆಗಿದೆ',
  'ಇದೆ', 'है।', 'আছে', 'আজ্ঞে', 'आहे', 'ங்க', 'అని', 'ಅಂತ', 'বলে',
];

// Update calls: what the owner wants to change.
export const ADD_WORDS = ['add', 'new', 'naya', 'nayi', 'nai', 'jodo', 'jod', 'daalo', 'dalo', 'daal', 'नया', 'नई', 'जोड़ो', 'जोड़', 'जोड़ दो', 'डालो', 'புதிய', 'சேர்', 'சேர்க்க', 'కొత్త', 'చేర్చు', 'ಹೊಸ', 'ಸೇರಿಸಿ', 'নতুন', 'যোগ', 'नवीन', 'जोडा'];
export const REMOVE_WORDS = ['remove', 'delete', 'hatao', 'hata', 'nikalo', 'nikal', 'हटाओ', 'हटा', 'निकालो', 'निकाल', 'நீக்கு', 'எடு', 'తీసేయ్', 'తొలగించు', 'ತೆಗೆ', 'ತೆಗೆದುಹಾಕಿ', 'বাদ', 'সরাও', 'काढा'];
export const PRICE_WORDS = ['price', 'rate', 'daam', 'dam', 'keemat', 'cost', 'दाम', 'कीमत', 'रेट', 'விலை', 'ధర', 'ಬೆಲೆ', 'দাম', 'किंमत'];
export const HOURS_WORDS = ['timing', 'timings', 'time', 'samay', 'khulegi', 'khulega', 'khulti', 'open', 'opens', 'समय', 'खुलेगी', 'खुलेगा', 'खुलती', 'நேரம்', 'திறக்கும்', 'సమయం', 'తెరుస్తాం', 'ಸಮಯ', 'ತೆರೆಯುತ್ತದೆ', 'সময়', 'খোলা', 'वेळ'];
export const TODAY_WORDS = ['today', 'aaj', 'aj', 'आज', 'இன்று', 'இன்னைக்கு', 'ఈరోజు', 'ಇಂದು', 'ಇವತ್ತು', 'আজ', 'आज'];
export const TOMORROW_WORDS = ['tomorrow', 'kal', 'कल', 'நாளை', 'రేపు', 'ನಾಳೆ', 'কাল', 'আগামীকাল', 'उद्या'];
export const DAY_AFTER_WORDS = ['parso', 'परसों', 'நாளை மறுநாள்', 'ఎల్లుండి', 'ನಾಡಿದ್ದು', 'পরশু', 'परवा'];
export const EVERY_WORDS = ['every', 'har', 'each', 'हर', 'प्रत्येक', 'ஒவ்வொரு', 'ప్రతి', 'ಪ್ರತಿ', 'প্রতি', 'दर'];

// Which part of the website the owner wants to change after hearing the summary.
export const FIELD_WORDS = {
  name: ['name', 'naam', 'नाम', 'பெயர்', 'పేరు', 'ಹೆಸರು', 'নাম', 'नाव'],
  category: ['type', 'kaam', 'business', 'category', 'काम', 'வேலை', 'పని', 'ಕೆಲಸ', 'কাজ'],
  items: ['item', 'items', 'saaman', 'saman', 'price', 'prices', 'daam', 'menu', 'list', 'सामान', 'दाम', 'பொருள்', 'விலை', 'వస్తువులు', 'ధర', 'ಸಾಮಾನು', 'ಬೆಲೆ', 'জিনিস', 'দাম'],
  hours: ['time', 'timing', 'hours', 'samay', 'din', 'समय', 'टाइमिंग', 'நேரம்', 'సమయం', 'ಸಮಯ', 'সময়', 'वेळ'],
  location: ['address', 'pata', 'location', 'jagah', 'area', 'पता', 'जगह', 'முகவரி', 'చిరునామా', 'ವಿಳಾಸ', 'ঠিকানা', 'पत्ता'],
  whatsapp: ['whatsapp', 'number', 'phone', 'mobile', 'नंबर', 'वॉट्सऐप', 'எண்', 'నంబర్', 'ಸಂಖ್ಯೆ', 'নম্বর'],
};

// "Say that again": repeat the last thing the assistant said.
export const REPEAT = [
  'repeat', 'say again', 'say that again', 'once more', 'pardon', 'what', 'kya', 'kya bola', 'kya kaha',
  'phir se', 'phir se boliye', 'phir se bolo', 'dobara', 'dobara boliye', 'sunai nahi diya', 'suna nahi',
  'फिर से', 'फिर से बोलिए', 'दोबारा', 'क्या', 'क्या बोला', 'क्या कहा', 'सुनाई नहीं दिया', 'மறுபடியும்',
  'மறுபடியும் சொல்லுங்க', 'திரும்ப சொல்லுங்க', 'என்ன', 'మళ్ళీ', 'మళ్ళీ చెప్పండి', 'ఏమన్నారు', 'ಮತ್ತೆ',
  'ಮತ್ತೆ ಹೇಳಿ', 'ಏನು', 'আবার', 'আবার বলুন', 'কী বললেন', 'पुन्हा', 'पुन्हा सांगा', 'काय',
];

// "I don't understand": explain the question with an example.
export const HELP = [
  'help', "don't understand", 'dont understand', 'not understood', 'what do you mean', 'what should i say',
  'samjha nahi', 'samjhi nahi', 'samajh nahi aaya', 'samajh nahi', 'kya matlab', 'matlab', 'kya bolu',
  'kya bolna hai', 'madad', 'समझ नहीं', 'समझ नहीं आया', 'समझा नहीं', 'मतलब', 'क्या मतलब', 'क्या बोलूं',
  'मदद', 'புரியல', 'புரியவில்லை', 'என்ன சொல்லணும்', 'అర్థం కాలేదు', 'అర్థం కాలా', 'ఏం చెప్పాలి', 'ಅರ್ಥ ಆಗಲಿಲ್ಲ',
  'ಅರ್ಥ ಆಗ್ಲಿಲ್ಲ', 'ಏನು ಹೇಳಬೇಕು', 'বুঝলাম না', 'বুঝতে পারিনি', 'কী বলব', 'समजलं नाही', 'समजले नाही', 'काय सांगू',
];

// "Read my website to me": an owner who cannot read hears what customers see.
export const SITE_WORDS = ['website', 'site', 'webpage', 'वेबसाइट', 'साइट', 'வெப்சைட்', 'வலைத்தளம்', 'வலைத்தளத்தை',
  'వెబ్‌సైట్', 'వెబ్సైట్', 'ವೆಬ್‌ಸೈಟ್', 'ವೆಬ್ಸೈಟ್', 'ওয়েবসাইট', 'वेबसाईट'];
export const READ_WORDS = ['read', 'tell', 'sunao', 'suna', 'sunaiye', 'sunado', 'padho', 'padh', 'padhkar', 'batao', 'bataiye', 'kya', 'क्या', 'दाखवा',
  "what's", 'whats', 'सुनाओ', 'सुनाइए', 'सुना', 'पढ़ो', 'पढ़कर', 'बताओ', 'बताइए', 'படி', 'படிங்க', 'படியுங்கள்',
  'சொல்லுங்க', 'என்ன', 'చదువు', 'చదవండి', 'చెప్పండి', 'ఏముంది', 'ಓದಿ', 'ಹೇಳಿ', 'ಏನಿದೆ', 'পড়ে', 'শোনান', 'বলুন',
  'কী', 'वाचून', 'वाचा', 'सांगा', 'काय'];
