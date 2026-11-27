import { intlLocale } from './languages.js';

// Everything the assistant says, in the seven languages the prototype speaks, plus the
// formatters that read prices, hours and dates back in the owner's language.

const LINES = {
  hi: {
    greet: 'नमस्ते! Showcaseme for Business में आपका स्वागत है। आपकी दुकान की वेबसाइट तीन मिनट में बन जाएगी। आप किस भाषा में बात करना चाहेंगे? हिंदी, English, तमिल, तेलुगु, कन्नड़, बांग्ला या मराठी?',
    langSet: 'ठीक है, हिंदी में बात करते हैं।',
    askName: 'आपकी दुकान का नाम क्या है?',
    askCategory: 'आप क्या काम करते हैं? जैसे किराना, सिलाई, सैलून, मैकेनिक या टिफ़िन।',
    askItems: 'आप क्या बेचते हैं और किस दाम पर? एक-एक करके बताइए। जब हो जाए तो बस बोलिए।',
    askMore: 'और कुछ? नहीं तो बस बोलिए।',
    askHours: 'दुकान किन दिनों में, कितने बजे से कितने बजे तक खुली रहती है?',
    askLocation: 'दुकान कहाँ है? इलाका, पास का कोई लैंडमार्क और शहर बताइए।',
    askWhatsappSame: 'क्या ग्राहक आपको इसी नंबर पर WhatsApp कर सकते हैं, जो {last4} पर ख़त्म होता है?',
    askWhatsappNumber: 'अपना WhatsApp नंबर बताइए।',
    summary: '{name}, {category}। दाम के साथ {count} चीज़ें। {hours}। पता: {address}।',
    askPublish: 'क्या आपकी वेबसाइट अभी लाइव कर दें?',
    published: 'हो गया! आपकी वेबसाइट लाइव है। लिंक WhatsApp और SMS पर भेज दिया है। कुछ भी बदलना हो तो इसी नंबर पर फिर से मिस्ड कॉल दीजिए।',
    whichField: 'ठीक है, क्या बदलना है: नाम, काम, सामान और दाम, समय, या पता?',
    right: 'सही है?',
    unclearLine: 'माफ़ कीजिए, लाइन साफ़ नहीं है। एक बार फिर बोलिए।',
    notUnderstood: 'माफ़ कीजिए, ठीक से समझ नहीं आया। एक बार फिर बोलिए।',
    narrower: {
      language: 'बस भाषा का नाम बोलिए, जैसे हिंदी या तमिल।',
      name: 'सिर्फ़ दुकान का नाम बोलिए।',
      category: 'एक शब्द में बताइए, जैसे किराना या सैलून।',
      items: 'एक चीज़ का नाम और उसका दाम बोलिए, जैसे: चाय दस रुपये।',
      hours: 'दुकान कितने बजे खुलती है, और कितने बजे बंद होती है?',
      location: 'सिर्फ़ इलाके का नाम बोलिए।',
      whatsapp: 'नंबर एक-एक अंक करके बोलिए, या कीपैड पर दबाइए।',
      field: 'नाम, सामान, समय या पता: क्या बदलना है?',
      update: 'जैसे बोलिए: रविवार को दुकान बंद रहेगी, या चाय का दाम पंद्रह कर दो।',
    },
    skipMissing: 'कोई बात नहीं, यह बाद में WhatsApp पर पूछ लेंगे। आगे बढ़ते हैं।',
    sayYesNo: 'कृपया हाँ या ना बोलिए।',
    callBackLater: 'लगता है अभी बात नहीं हो पा रही। हम दस मिनट में फिर कॉल करेंगे।',
    goingBack: 'ठीक है, पिछला सवाल।',
    resume: 'नमस्ते! पिछली बार जहाँ रुके थे, वहीं से आगे बढ़ते हैं।',
    maxItems: 'अभी के लिए दस चीज़ें काफ़ी हैं।',
    needOneItem: 'कम से कम एक चीज़ बताइए।',
    tellAgain: 'ठीक है, फिर से बताइए।',
    updateGreet: 'नमस्ते! {name} की वेबसाइट में क्या बदलना है?',
    updateAskItem: 'कौन सी चीज़, और किस दाम पर?',
    confirm: {
      holiday: '{date} को दुकान बंद दिखाएँ?',
      weekly_closed: 'हर {day} दुकान बंद दिखाएँ?',
      add_item: '{items} जोड़ दें?',
      price: '{name} का दाम {price} रुपये कर दें?',
      remove_item: '{name} हटा दें?',
      hours: 'समय {hours} कर दें?',
    },
    updated: 'वेबसाइट पर बदल दिया। और कुछ बदलना है?',
    bye: 'धन्यवाद! कुछ बदलना हो तो फिर से मिस्ड कॉल दीजिए।',
    weekly: 'नमस्ते! पिछले हफ़्ते {visits} लोगों ने आपकी वेबसाइट देखी, {calls} ने कॉल किया, {whatsapp} ने WhatsApp किया और {directions} ने रास्ता देखा।',
    help: {
      language: 'आप जिस भाषा में आराम से बात करते हैं, उसका नाम बोलिए, जैसे हिंदी, तमिल या English।',
      name: 'दुकान के बोर्ड पर जो नाम लिखा है, वही बोलिए, जैसे: शर्मा जनरल स्टोर।',
      category: 'आपकी दुकान किस चीज़ की है? जैसे किराना, सिलाई, सैलून, मैकेनिक या टिफ़िन।',
      items: 'हर चीज़ का नाम और दाम बोलिए, जैसे: चाय दस रुपये, समोसा पंद्रह रुपये। सब हो जाए तो बस बोलिए।',
      hours: 'किन दिनों में और कितने बजे से कितने बजे तक दुकान खुली रहती है, जैसे: सोमवार से शनिवार, सुबह दस से रात नौ, रविवार बंद।',
      location: 'दुकान का इलाका और पास की कोई पहचान बोलिए, जैसे: गांधी नगर, बस स्टैंड के सामने।',
      whatsapp: 'ग्राहक जिस नंबर पर आपको WhatsApp करेंगे, वह नंबर बोलिए।',
      confirm: 'अगर मैंने सही सुना है तो हाँ बोलिए। गलत है तो ना बोलिए और सही बात बताइए।',
      publish: 'हाँ बोलेंगे तो आपकी वेबसाइट सबके लिए खुल जाएगी। कुछ बदलना हो तो ना बोलिए।',
      field: 'बताइए क्या बदलना है: नाम, सामान, समय या पता।',
      update: 'जैसे बोलिए: रविवार को दुकान बंद रहेगी, चाय का दाम पंद्रह कर दो, या मेरी वेबसाइट सुनाओ।',
    },
    readIntro: 'आपकी वेबसाइट पर यह लिखा है।',
    readItems: 'दाम: {items}',
    readHours: 'समय: {hours}',
    readHolidays: 'छुट्टी: {dates}',
    readAddress: 'पता: {address}',
    afterRead: 'कुछ बदलना है?',
    nothingYet: 'आपकी वेबसाइट पर अभी कुछ नहीं है। आगे बढ़ते हैं।',
    rupees: 'रुपये',
    closed: '{days} बंद',
    timeRange: '{a} से {b} तक',
    dayRange: '{a} से {b}',
    everyDay: 'हर दिन',
    periods: { morning: 'सुबह', afternoon: 'दोपहर', evening: 'शाम', night: 'रात' },
    time: '{period} {h} बजे',
  },
  en: {
    langSet: "Okay, let's talk in English.",
    askName: "What is your shop's name?",
    askCategory: 'What work do you do? For example grocery, tailoring, salon, mechanic or tiffin.',
    askItems: "Tell me what you sell and the price, one at a time. Say that's all when you're done.",
    askMore: "Anything else? Or say that's all.",
    askHours: 'Which days and what hours are you open?',
    askLocation: 'Where is the shop? Tell me the area, a landmark nearby and the town.',
    askWhatsappSame: 'Can customers WhatsApp you on this number, the one ending in {last4}?',
    askWhatsappNumber: 'Please tell me your WhatsApp number.',
    summary: '{name}, {category}. {count} items with prices. {hours}. Address: {address}.',
    askPublish: 'Shall I put your website live now?',
    published: "Done! Your website is live. I've sent the link on WhatsApp and SMS. To change anything, give a missed call to this number again.",
    whichField: 'Okay, what should I change: the name, the type of work, items and prices, the hours or the address?',
    right: 'Right?',
    unclearLine: "Sorry, the line isn't clear. Please say that again.",
    notUnderstood: "Sorry, I didn't catch that. Please say it once more.",
    narrower: {
      language: 'Just say the language, like Hindi or Tamil.',
      name: "Just the shop's name, please.",
      category: 'In one word, like grocery or salon.',
      items: 'Say one item and its price, like: tea, 10 rupees.',
      hours: 'What time do you open, and what time do you close?',
      location: 'Just the name of the area, please.',
      whatsapp: 'Say the number digit by digit, or type it on the keypad.',
      field: 'Name, items, hours or address: what should I change?',
      update: 'You can say: closed this Sunday, or make tea 15 rupees.',
    },
    skipMissing: "No problem, we'll ask for this on WhatsApp later. Let's move on.",
    sayYesNo: 'Please say yes or no.',
    callBackLater: "It seems we can't talk right now. We'll call you back in 10 minutes.",
    goingBack: 'Okay, the previous question.',
    resume: "Hello again! Let's continue from where we stopped.",
    maxItems: 'Ten items is enough for now.',
    needOneItem: 'Please tell me at least one item.',
    tellAgain: 'Okay, please tell me again.',
    updateGreet: "Hello! What should I change on {name}'s website?",
    updateAskItem: 'Which item, and at what price?',
    confirm: {
      holiday: 'Show the shop as closed on {date}?',
      weekly_closed: 'Show the shop as closed every {day}?',
      add_item: 'Add {items}?',
      price: 'Change the price of {name} to {price} rupees?',
      remove_item: 'Remove {name}?',
      hours: 'Change the hours to {hours}?',
    },
    updated: 'Updated on your website. Anything else to change?',
    bye: 'Thank you! To change anything, give a missed call again.',
    weekly: 'Hello! Last week {visits} people saw your website, {calls} called you, {whatsapp} sent a WhatsApp message and {directions} looked up directions.',
    help: {
      language: 'Say the language you are most comfortable in, like Hindi, Tamil or English.',
      name: "Say the name on your shop's signboard, like: Sharma General Store.",
      category: 'What does your shop do? For example grocery, tailoring, salon, mechanic or tiffin.',
      items: "Say each item and its price, like: tea 10 rupees, samosa 15 rupees. When you're done, say that's all.",
      hours: 'Say the days and times you are open, like: Monday to Saturday, 10 am to 9 pm, closed Sunday.',
      location: 'Say the area and something well known nearby, like: Gandhi Nagar, opposite the bus stand.',
      whatsapp: 'Say the number customers should WhatsApp you on.',
      confirm: 'If I heard you right, say yes. If not, say no and tell me the right answer.',
      publish: 'Say yes and your website opens for everyone. Say no if you want to change something.',
      field: 'Tell me what to change: the name, items, hours or address.',
      update: 'You can say: closed this Sunday, make tea 15 rupees, or read my website.',
    },
    readIntro: 'Here is what your website says.',
    readItems: 'Prices: {items}',
    readHours: 'Hours: {hours}',
    readHolidays: 'Holidays: {dates}',
    readAddress: 'Address: {address}',
    afterRead: 'Would you like to change anything?',
    nothingYet: "Your website is empty so far. Let's carry on.",
    rupees: 'rupees',
    closed: 'closed {days}',
    timeRange: '{a} to {b}',
    dayRange: '{a} to {b}',
    everyDay: 'every day',
    periods: { morning: 'am', afternoon: 'pm', evening: 'pm', night: 'pm' },
    time: '{h} {period}',
  },
  ta: {
    langSet: 'சரி, தமிழில் பேசலாம்.',
    askName: 'உங்கள் கடையின் பெயர் என்ன?',
    askCategory: 'நீங்கள் என்ன தொழில் செய்கிறீர்கள்? உதாரணமாக மளிகை, தையல், சலூன், மெக்கானிக் அல்லது டிபன்.',
    askItems: 'நீங்கள் என்ன விற்கிறீர்கள், என்ன விலை? ஒவ்வொன்றாகச் சொல்லுங்கள். முடிந்ததும் அவ்வளவுதான் என்று சொல்லுங்கள்.',
    askMore: 'வேறு ஏதாவது? இல்லையென்றால் அவ்வளவுதான் என்று சொல்லுங்கள்.',
    askHours: 'கடை எந்த நாட்களில், எத்தனை மணி முதல் எத்தனை மணி வரை திறந்திருக்கும்?',
    askLocation: 'கடை எங்கே இருக்கிறது? பகுதி, அருகில் உள்ள அடையாளம், ஊர் சொல்லுங்கள்.',
    askWhatsappSame: 'வாடிக்கையாளர்கள் {last4} இல் முடியும் இதே எண்ணில் உங்களுக்கு WhatsApp செய்யலாமா?',
    askWhatsappNumber: 'உங்கள் WhatsApp எண்ணைச் சொல்லுங்கள்.',
    summary: '{name}, {category}. விலையுடன் {count} பொருட்கள். {hours}. முகவரி: {address}.',
    askPublish: 'உங்கள் வலைத்தளத்தை இப்போது வெளியிடலாமா?',
    published: 'முடிந்தது! உங்கள் வலைத்தளம் இப்போது இணையத்தில் உள்ளது. இணைப்பை WhatsApp மற்றும் SMS இல் அனுப்பியுள்ளோம். ஏதாவது மாற்ற வேண்டுமென்றால், இதே எண்ணுக்கு மீண்டும் மிஸ்டு கால் கொடுங்கள்.',
    whichField: 'சரி, எதை மாற்ற வேண்டும்: பெயர், தொழில், பொருட்கள் மற்றும் விலை, நேரம், அல்லது முகவரி?',
    right: 'சரியா?',
    unclearLine: 'மன்னிக்கவும், லைன் தெளிவாக இல்லை. மீண்டும் சொல்லுங்கள்.',
    notUnderstood: 'மன்னிக்கவும், சரியாகப் புரியவில்லை. இன்னொரு முறை சொல்லுங்கள்.',
    narrower: {
      language: 'மொழியின் பெயரை மட்டும் சொல்லுங்கள், உதாரணமாக தமிழ் அல்லது ஹிந்தி.',
      name: 'கடையின் பெயரை மட்டும் சொல்லுங்கள்.',
      category: 'ஒரே வார்த்தையில் சொல்லுங்கள், உதாரணமாக மளிகை அல்லது சலூன்.',
      items: 'ஒரு பொருளும் அதன் விலையும் சொல்லுங்கள், உதாரணமாக: டீ பத்து ரூபாய்.',
      hours: 'கடை எத்தனை மணிக்குத் திறக்கும், எத்தனை மணிக்கு மூடும்?',
      location: 'பகுதியின் பெயரை மட்டும் சொல்லுங்கள்.',
      whatsapp: 'எண்ணை ஒவ்வொரு இலக்கமாகச் சொல்லுங்கள், அல்லது கீபேடில் அழுத்துங்கள்.',
      field: 'பெயர், பொருட்கள், நேரம் அல்லது முகவரி: எதை மாற்ற வேண்டும்?',
      update: 'இப்படிச் சொல்லலாம்: இந்த ஞாயிறு கடை விடுமுறை, அல்லது டீ விலை பதினைந்து ரூபாய்.',
    },
    skipMissing: 'பரவாயில்லை, இதை பின்னர் WhatsApp இல் கேட்கிறோம். அடுத்ததுக்குப் போகலாம்.',
    sayYesNo: 'ஆமாம் அல்லது இல்லை என்று சொல்லுங்கள்.',
    callBackLater: 'இப்போது பேச முடியவில்லை போலிருக்கிறது. பத்து நிமிடத்தில் மீண்டும் அழைக்கிறோம்.',
    goingBack: 'சரி, முந்தைய கேள்வி.',
    resume: 'வணக்கம்! கடந்த முறை நிறுத்திய இடத்திலிருந்து தொடரலாம்.',
    maxItems: 'இப்போதைக்கு பத்து பொருட்கள் போதும்.',
    needOneItem: 'குறைந்தது ஒரு பொருளையாவது சொல்லுங்கள்.',
    tellAgain: 'சரி, மீண்டும் சொல்லுங்கள்.',
    updateGreet: 'வணக்கம்! {name} வலைத்தளத்தில் என்ன மாற்ற வேண்டும்?',
    updateAskItem: 'எந்தப் பொருள், என்ன விலை?',
    confirm: {
      holiday: '{date} அன்று கடை மூடியிருக்கும் என்று காட்டலாமா?',
      weekly_closed: 'ஒவ்வொரு {day} கடை மூடியிருக்கும் என்று காட்டலாமா?',
      add_item: '{items} சேர்க்கலாமா?',
      price: '{name} விலையை {price} ரூபாயாக மாற்றலாமா?',
      remove_item: '{name} நீக்கலாமா?',
      hours: 'நேரத்தை {hours} என மாற்றலாமா?',
    },
    updated: 'வலைத்தளத்தில் மாற்றிவிட்டோம். வேறு ஏதாவது மாற்ற வேண்டுமா?',
    bye: 'நன்றி! ஏதாவது மாற்ற வேண்டுமென்றால் மீண்டும் மிஸ்டு கால் கொடுங்கள்.',
    weekly: 'வணக்கம்! கடந்த வாரம் {visits} பேர் உங்கள் வலைத்தளத்தைப் பார்த்தார்கள், {calls} பேர் அழைத்தார்கள், {whatsapp} பேர் WhatsApp செய்தார்கள், {directions} பேர் வழி பார்த்தார்கள்.',
    help: {
      language: 'நீங்கள் சௌகரியமாகப் பேசும் மொழியின் பெயரைச் சொல்லுங்கள், உதாரணமாக தமிழ், ஹிந்தி அல்லது English.',
      name: 'உங்கள் கடைப் பலகையில் உள்ள பெயரைச் சொல்லுங்கள், உதாரணமாக: லட்சுமி ஸ்டோர்ஸ்.',
      category: 'உங்கள் கடை எதற்கானது? உதாரணமாக மளிகை, தையல், சலூன், மெக்கானிக் அல்லது டிபன்.',
      items: 'ஒவ்வொரு பொருளும் அதன் விலையும் சொல்லுங்கள், உதாரணமாக: டீ பத்து ரூபாய், வடை பதினைந்து ரூபாய். முடிந்ததும் அவ்வளவுதான் என்று சொல்லுங்கள்.',
      hours: 'கடை திறந்திருக்கும் நாட்களும் நேரமும் சொல்லுங்கள், உதாரணமாக: திங்கள் முதல் சனி வரை, காலை 10 முதல் இரவு 9 வரை, ஞாயிறு விடுமுறை.',
      location: 'பகுதியும் அருகில் உள்ள அடையாளமும் சொல்லுங்கள், உதாரணமாக: காந்தி நகர், பஸ் ஸ்டாண்ட் அருகில்.',
      whatsapp: 'வாடிக்கையாளர்கள் உங்களுக்கு WhatsApp செய்ய வேண்டிய எண்ணைச் சொல்லுங்கள்.',
      confirm: 'நான் சரியாகக் கேட்டிருந்தால் ஆமாம் என்று சொல்லுங்கள். இல்லையென்றால் இல்லை என்று சொல்லி சரியானதைச் சொல்லுங்கள்.',
      publish: 'ஆமாம் என்றால் உங்கள் வலைத்தளம் எல்லோருக்கும் திறக்கும். ஏதாவது மாற்ற வேண்டுமென்றால் இல்லை என்று சொல்லுங்கள்.',
      field: 'எதை மாற்ற வேண்டும் என்று சொல்லுங்கள்: பெயர், பொருட்கள், நேரம் அல்லது முகவரி.',
      update: 'இப்படிச் சொல்லலாம்: இந்த ஞாயிறு கடை விடுமுறை, டீ விலை பதினைந்து ரூபாய், அல்லது என் வலைத்தளத்தைப் படியுங்கள்.',
    },
    readIntro: 'உங்கள் வலைத்தளத்தில் இருப்பது இது.',
    readItems: 'விலைகள்: {items}',
    readHours: 'நேரம்: {hours}',
    readHolidays: 'விடுமுறை: {dates}',
    readAddress: 'முகவரி: {address}',
    afterRead: 'ஏதாவது மாற்ற வேண்டுமா?',
    nothingYet: 'உங்கள் வலைத்தளத்தில் இன்னும் எதுவும் இல்லை. தொடரலாம்.',
    rupees: 'ரூபாய்',
    closed: '{days} விடுமுறை',
    timeRange: '{a} முதல் {b} வரை',
    dayRange: '{a} முதல் {b} வரை',
    everyDay: 'தினமும்',
    periods: { morning: 'காலை', afternoon: 'மதியம்', evening: 'மாலை', night: 'இரவு' },
    time: '{period} {h} மணி',
  },
  te: {
    langSet: 'సరే, తెలుగులో మాట్లాడుకుందాం.',
    askName: 'మీ షాప్ పేరు ఏమిటి?',
    askCategory: 'మీరు ఏ పని చేస్తారు? ఉదాహరణకు కిరాణా, టైలరింగ్, సెలూన్, మెకానిక్ లేదా టిఫిన్.',
    askItems: 'మీరు ఏమి అమ్ముతారు, ఏ ధరకు? ఒక్కొక్కటిగా చెప్పండి. అయిపోయాక అంతే అని చెప్పండి.',
    askMore: 'ఇంకా ఏమైనా ఉందా? లేకపోతే అంతే అని చెప్పండి.',
    askHours: 'షాప్ ఏ రోజుల్లో, ఎన్ని గంటల నుండి ఎన్ని గంటల వరకు తెరిచి ఉంటుంది?',
    askLocation: 'షాప్ ఎక్కడ ఉంది? ఏరియా, దగ్గరలోని ల్యాండ్‌మార్క్, ఊరు చెప్పండి.',
    askWhatsappSame: 'కస్టమర్లు {last4} తో ముగిసే ఇదే నంబర్‌కు మీకు WhatsApp చేయవచ్చా?',
    askWhatsappNumber: 'మీ WhatsApp నంబర్ చెప్పండి.',
    summary: '{name}, {category}. ధరలతో {count} వస్తువులు. {hours}. చిరునామా: {address}.',
    askPublish: 'మీ వెబ్‌సైట్‌ను ఇప్పుడే లైవ్ చేయమంటారా?',
    published: 'అయిపోయింది! మీ వెబ్‌సైట్ లైవ్‌లో ఉంది. లింక్‌ను WhatsApp, SMS లో పంపాము. ఏదైనా మార్చాలంటే, ఇదే నంబర్‌కు మళ్ళీ మిస్డ్ కాల్ ఇవ్వండి.',
    whichField: 'సరే, ఏమి మార్చాలి: పేరు, పని, వస్తువులు మరియు ధరలు, సమయం, లేదా చిరునామా?',
    right: 'సరేనా?',
    unclearLine: 'క్షమించండి, లైన్ స్పష్టంగా లేదు. మళ్ళీ చెప్పండి.',
    notUnderstood: 'క్షమించండి, సరిగ్గా అర్థం కాలేదు. ఇంకోసారి చెప్పండి.',
    narrower: {
      language: 'భాష పేరు మాత్రమే చెప్పండి, ఉదాహరణకు తెలుగు లేదా హిందీ.',
      name: 'షాప్ పేరు మాత్రమే చెప్పండి.',
      category: 'ఒక్క మాటలో చెప్పండి, ఉదాహరణకు కిరాణా లేదా సెలూన్.',
      items: 'ఒక వస్తువు, దాని ధర చెప్పండి, ఉదాహరణకు: టీ పది రూపాయలు.',
      hours: 'షాప్ ఎన్ని గంటలకు తెరుస్తారు, ఎన్ని గంటలకు మూసేస్తారు?',
      location: 'ఏరియా పేరు మాత్రమే చెప్పండి.',
      whatsapp: 'నంబర్‌ను ఒక్కో అంకెగా చెప్పండి, లేదా కీప్యాడ్‌లో నొక్కండి.',
      field: 'పేరు, వస్తువులు, సమయం లేదా చిరునామా: ఏది మార్చాలి?',
      update: 'ఇలా చెప్పవచ్చు: ఈ ఆదివారం షాప్ సెలవు, లేదా టీ ధర పదిహేను రూపాయలు.',
    },
    skipMissing: 'పర్వాలేదు, దీన్ని తర్వాత WhatsApp లో అడుగుతాం. ముందుకు వెళ్దాం.',
    sayYesNo: 'అవును లేదా కాదు అని చెప్పండి.',
    callBackLater: 'ఇప్పుడు మాట్లాడటం కుదరడం లేదు అనిపిస్తోంది. పది నిమిషాల్లో మళ్ళీ కాల్ చేస్తాం.',
    goingBack: 'సరే, ముందు ప్రశ్న.',
    resume: 'నమస్కారం! పోయినసారి ఆగిన చోట నుండి కొనసాగిద్దాం.',
    maxItems: 'ప్రస్తుతానికి పది వస్తువులు చాలు.',
    needOneItem: 'కనీసం ఒక్క వస్తువైనా చెప్పండి.',
    tellAgain: 'సరే, మళ్ళీ చెప్పండి.',
    updateGreet: 'నమస్కారం! {name} వెబ్‌సైట్‌లో ఏమి మార్చాలి?',
    updateAskItem: 'ఏ వస్తువు, ఏ ధరకు?',
    confirm: {
      holiday: '{date} న షాప్ మూసి ఉంటుందని చూపించమంటారా?',
      weekly_closed: 'ప్రతి {day} షాప్ మూసి ఉంటుందని చూపించమంటారా?',
      add_item: '{items} చేర్చమంటారా?',
      price: '{name} ధరను {price} రూపాయలకు మార్చమంటారా?',
      remove_item: '{name} తీసేయమంటారా?',
      hours: 'సమయాన్ని {hours} గా మార్చమంటారా?',
    },
    updated: 'వెబ్‌సైట్‌లో మార్చేశాం. ఇంకా ఏమైనా మార్చాలా?',
    bye: 'ధన్యవాదాలు! ఏదైనా మార్చాలంటే మళ్ళీ మిస్డ్ కాల్ ఇవ్వండి.',
    weekly: 'నమస్కారం! పోయిన వారం {visits} మంది మీ వెబ్‌సైట్ చూశారు, {calls} మంది కాల్ చేశారు, {whatsapp} మంది WhatsApp చేశారు, {directions} మంది దారి చూశారు.',
    help: {
      language: 'మీకు సౌకర్యంగా ఉండే భాష పేరు చెప్పండి, ఉదాహరణకు తెలుగు, హిందీ లేదా English.',
      name: 'మీ షాప్ బోర్డు మీద ఉన్న పేరు చెప్పండి, ఉదాహరణకు: లక్ష్మి స్టోర్స్.',
      category: 'మీ షాప్ దేనికి సంబంధించింది? ఉదాహరణకు కిరాణా, టైలరింగ్, సెలూన్, మెకానిక్ లేదా టిఫిన్.',
      items: 'ప్రతి వస్తువు, దాని ధర చెప్పండి, ఉదాహరణకు: టీ పది రూపాయలు, సమోసా పదిహేను రూపాయలు. అయిపోయాక అంతే అని చెప్పండి.',
      hours: 'షాప్ తెరిచి ఉండే రోజులు, సమయం చెప్పండి, ఉదాహరణకు: సోమవారం నుండి శనివారం వరకు, ఉదయం 10 నుండి రాత్రి 9 వరకు, ఆదివారం సెలవు.',
      location: 'ఏరియా, దగ్గరలోని గుర్తు చెప్పండి, ఉదాహరణకు: గాంధీ నగర్, బస్ స్టాండ్ దగ్గర.',
      whatsapp: 'కస్టమర్లు మీకు WhatsApp చేయాల్సిన నంబర్ చెప్పండి.',
      confirm: 'నేను సరిగ్గా విన్నట్లయితే అవును అని చెప్పండి. లేకపోతే కాదు అని చెప్పి సరైనది చెప్పండి.',
      publish: 'అవును అంటే మీ వెబ్‌సైట్ అందరికీ తెరుచుకుంటుంది. ఏదైనా మార్చాలంటే కాదు అని చెప్పండి.',
      field: 'ఏమి మార్చాలో చెప్పండి: పేరు, వస్తువులు, సమయం లేదా చిరునామా.',
      update: 'ఇలా చెప్పవచ్చు: ఈ ఆదివారం షాప్ సెలవు, టీ ధర పదిహేను రూపాయలు, లేదా నా వెబ్‌సైట్ చదవండి.',
    },
    readIntro: 'మీ వెబ్‌సైట్‌లో ఇది ఉంది.',
    readItems: 'ధరలు: {items}',
    readHours: 'సమయం: {hours}',
    readHolidays: 'సెలవులు: {dates}',
    readAddress: 'చిరునామా: {address}',
    afterRead: 'ఏమైనా మార్చాలా?',
    nothingYet: 'మీ వెబ్‌సైట్‌లో ఇంకా ఏమీ లేదు. కొనసాగిద్దాం.',
    rupees: 'రూపాయలు',
    closed: '{days} సెలవు',
    timeRange: '{a} నుండి {b} వరకు',
    dayRange: '{a} నుండి {b} వరకు',
    everyDay: 'ప్రతిరోజు',
    periods: { morning: 'ఉదయం', afternoon: 'మధ్యాహ్నం', evening: 'సాయంత్రం', night: 'రాత్రి' },
    time: '{period} {h} గంటలు',
  },
  kn: {
    langSet: 'ಸರಿ, ಕನ್ನಡದಲ್ಲಿ ಮಾತನಾಡೋಣ.',
    askName: 'ನಿಮ್ಮ ಅಂಗಡಿಯ ಹೆಸರೇನು?',
    askCategory: 'ನೀವು ಯಾವ ಕೆಲಸ ಮಾಡುತ್ತೀರಿ? ಉದಾಹರಣೆಗೆ ದಿನಸಿ, ಟೈಲರಿಂಗ್, ಸಲೂನ್, ಮೆಕ್ಯಾನಿಕ್ ಅಥವಾ ಟಿಫಿನ್.',
    askItems: 'ನೀವು ಏನು ಮಾರುತ್ತೀರಿ, ಯಾವ ಬೆಲೆಗೆ? ಒಂದೊಂದಾಗಿ ಹೇಳಿ. ಮುಗಿದ ಮೇಲೆ ಅಷ್ಟೇ ಎಂದು ಹೇಳಿ.',
    askMore: 'ಇನ್ನೇನಾದರೂ ಇದೆಯಾ? ಇಲ್ಲದಿದ್ದರೆ ಅಷ್ಟೇ ಎಂದು ಹೇಳಿ.',
    askHours: 'ಅಂಗಡಿ ಯಾವ ದಿನಗಳಲ್ಲಿ, ಎಷ್ಟು ಗಂಟೆಯಿಂದ ಎಷ್ಟು ಗಂಟೆಯವರೆಗೆ ತೆರೆದಿರುತ್ತದೆ?',
    askLocation: 'ಅಂಗಡಿ ಎಲ್ಲಿದೆ? ಏರಿಯಾ, ಹತ್ತಿರದ ಗುರುತು ಮತ್ತು ಊರು ಹೇಳಿ.',
    askWhatsappSame: 'ಗ್ರಾಹಕರು {last4} ನಲ್ಲಿ ಕೊನೆಗೊಳ್ಳುವ ಇದೇ ನಂಬರಿಗೆ ನಿಮಗೆ WhatsApp ಮಾಡಬಹುದೇ?',
    askWhatsappNumber: 'ನಿಮ್ಮ WhatsApp ನಂಬರ್ ಹೇಳಿ.',
    summary: '{name}, {category}. ಬೆಲೆಯೊಂದಿಗೆ {count} ವಸ್ತುಗಳು. {hours}. ವಿಳಾಸ: {address}.',
    askPublish: 'ನಿಮ್ಮ ವೆಬ್‌ಸೈಟ್ ಅನ್ನು ಈಗಲೇ ಲೈವ್ ಮಾಡೋಣವೇ?',
    published: 'ಆಯಿತು! ನಿಮ್ಮ ವೆಬ್‌ಸೈಟ್ ಲೈವ್ ಆಗಿದೆ. ಲಿಂಕ್ ಅನ್ನು WhatsApp ಮತ್ತು SMS ನಲ್ಲಿ ಕಳುಹಿಸಿದ್ದೇವೆ. ಏನಾದರೂ ಬದಲಾಯಿಸಬೇಕಾದರೆ, ಇದೇ ನಂಬರಿಗೆ ಮತ್ತೆ ಮಿಸ್ಡ್ ಕಾಲ್ ಕೊಡಿ.',
    whichField: 'ಸರಿ, ಏನು ಬದಲಾಯಿಸಬೇಕು: ಹೆಸರು, ಕೆಲಸ, ವಸ್ತುಗಳು ಮತ್ತು ಬೆಲೆ, ಸಮಯ, ಅಥವಾ ವಿಳಾಸ?',
    right: 'ಸರಿನಾ?',
    unclearLine: 'ಕ್ಷಮಿಸಿ, ಲೈನ್ ಸ್ಪಷ್ಟವಾಗಿಲ್ಲ. ಮತ್ತೊಮ್ಮೆ ಹೇಳಿ.',
    notUnderstood: 'ಕ್ಷಮಿಸಿ, ಸರಿಯಾಗಿ ಅರ್ಥವಾಗಲಿಲ್ಲ. ಇನ್ನೊಮ್ಮೆ ಹೇಳಿ.',
    narrower: {
      language: 'ಭಾಷೆಯ ಹೆಸರನ್ನು ಮಾತ್ರ ಹೇಳಿ, ಉದಾಹರಣೆಗೆ ಕನ್ನಡ ಅಥವಾ ಹಿಂದಿ.',
      name: 'ಅಂಗಡಿಯ ಹೆಸರನ್ನು ಮಾತ್ರ ಹೇಳಿ.',
      category: 'ಒಂದೇ ಪದದಲ್ಲಿ ಹೇಳಿ, ಉದಾಹರಣೆಗೆ ದಿನಸಿ ಅಥವಾ ಸಲೂನ್.',
      items: 'ಒಂದು ವಸ್ತು ಮತ್ತು ಅದರ ಬೆಲೆ ಹೇಳಿ, ಉದಾಹರಣೆಗೆ: ಟೀ ಹತ್ತು ರೂಪಾಯಿ.',
      hours: 'ಅಂಗಡಿ ಎಷ್ಟು ಗಂಟೆಗೆ ತೆರೆಯುತ್ತದೆ, ಎಷ್ಟು ಗಂಟೆಗೆ ಮುಚ್ಚುತ್ತದೆ?',
      location: 'ಏರಿಯಾದ ಹೆಸರನ್ನು ಮಾತ್ರ ಹೇಳಿ.',
      whatsapp: 'ನಂಬರನ್ನು ಒಂದೊಂದು ಅಂಕಿಯಾಗಿ ಹೇಳಿ, ಅಥವಾ ಕೀಪ್ಯಾಡ್‌ನಲ್ಲಿ ಒತ್ತಿ.',
      field: 'ಹೆಸರು, ವಸ್ತುಗಳು, ಸಮಯ ಅಥವಾ ವಿಳಾಸ: ಯಾವುದನ್ನು ಬದಲಾಯಿಸಬೇಕು?',
      update: 'ಹೀಗೆ ಹೇಳಬಹುದು: ಈ ಭಾನುವಾರ ಅಂಗಡಿ ರಜೆ, ಅಥವಾ ಟೀ ಬೆಲೆ ಹದಿನೈದು ರೂಪಾಯಿ.',
    },
    skipMissing: 'ಪರವಾಗಿಲ್ಲ, ಇದನ್ನು ನಂತರ WhatsApp ನಲ್ಲಿ ಕೇಳುತ್ತೇವೆ. ಮುಂದೆ ಹೋಗೋಣ.',
    sayYesNo: 'ಹೌದು ಅಥವಾ ಇಲ್ಲ ಎಂದು ಹೇಳಿ.',
    callBackLater: 'ಈಗ ಮಾತನಾಡಲು ಆಗುತ್ತಿಲ್ಲ ಅನಿಸುತ್ತದೆ. ಹತ್ತು ನಿಮಿಷದಲ್ಲಿ ಮತ್ತೆ ಕರೆ ಮಾಡುತ್ತೇವೆ.',
    goingBack: 'ಸರಿ, ಹಿಂದಿನ ಪ್ರಶ್ನೆ.',
    resume: 'ನಮಸ್ಕಾರ! ಹಿಂದಿನ ಬಾರಿ ನಿಲ್ಲಿಸಿದ ಕಡೆಯಿಂದ ಮುಂದುವರಿಸೋಣ.',
    maxItems: 'ಸದ್ಯಕ್ಕೆ ಹತ್ತು ವಸ್ತುಗಳು ಸಾಕು.',
    needOneItem: 'ಕನಿಷ್ಠ ಒಂದು ವಸ್ತುವನ್ನಾದರೂ ಹೇಳಿ.',
    tellAgain: 'ಸರಿ, ಮತ್ತೊಮ್ಮೆ ಹೇಳಿ.',
    updateGreet: 'ನಮಸ್ಕಾರ! {name} ವೆಬ್‌ಸೈಟ್‌ನಲ್ಲಿ ಏನು ಬದಲಾಯಿಸಬೇಕು?',
    updateAskItem: 'ಯಾವ ವಸ್ತು, ಯಾವ ಬೆಲೆಗೆ?',
    confirm: {
      holiday: '{date} ರಂದು ಅಂಗಡಿ ಮುಚ್ಚಿರುತ್ತದೆ ಎಂದು ತೋರಿಸೋಣವೇ?',
      weekly_closed: 'ಪ್ರತಿ {day} ಅಂಗಡಿ ಮುಚ್ಚಿರುತ್ತದೆ ಎಂದು ತೋರಿಸೋಣವೇ?',
      add_item: '{items} ಸೇರಿಸೋಣವೇ?',
      price: '{name} ಬೆಲೆಯನ್ನು {price} ರೂಪಾಯಿಗೆ ಬದಲಾಯಿಸೋಣವೇ?',
      remove_item: '{name} ತೆಗೆದುಹಾಕೋಣವೇ?',
      hours: 'ಸಮಯವನ್ನು {hours} ಎಂದು ಬದಲಾಯಿಸೋಣವೇ?',
    },
    updated: 'ವೆಬ್‌ಸೈಟ್‌ನಲ್ಲಿ ಬದಲಾಯಿಸಿದ್ದೇವೆ. ಇನ್ನೇನಾದರೂ ಬದಲಾಯಿಸಬೇಕೇ?',
    bye: 'ಧನ್ಯವಾದಗಳು! ಏನಾದರೂ ಬದಲಾಯಿಸಬೇಕಾದರೆ ಮತ್ತೆ ಮಿಸ್ಡ್ ಕಾಲ್ ಕೊಡಿ.',
    weekly: 'ನಮಸ್ಕಾರ! ಕಳೆದ ವಾರ {visits} ಜನರು ನಿಮ್ಮ ವೆಬ್‌ಸೈಟ್ ನೋಡಿದರು, {calls} ಜನರು ಕರೆ ಮಾಡಿದರು, {whatsapp} ಜನರು WhatsApp ಮಾಡಿದರು, {directions} ಜನರು ದಾರಿ ನೋಡಿದರು.',
    help: {
      language: 'ನಿಮಗೆ ಆರಾಮವಾಗಿ ಮಾತನಾಡುವ ಭಾಷೆಯ ಹೆಸರು ಹೇಳಿ, ಉದಾಹರಣೆಗೆ ಕನ್ನಡ, ಹಿಂದಿ ಅಥವಾ English.',
      name: 'ನಿಮ್ಮ ಅಂಗಡಿಯ ಬೋರ್ಡ್ ಮೇಲಿರುವ ಹೆಸರು ಹೇಳಿ, ಉದಾಹರಣೆಗೆ: ಲಕ್ಷ್ಮಿ ಸ್ಟೋರ್ಸ್.',
      category: 'ನಿಮ್ಮ ಅಂಗಡಿ ಯಾವುದಕ್ಕೆ ಸಂಬಂಧಿಸಿದ್ದು? ಉದಾಹರಣೆಗೆ ದಿನಸಿ, ಟೈಲರಿಂಗ್, ಸಲೂನ್, ಮೆಕ್ಯಾನಿಕ್ ಅಥವಾ ಟಿಫಿನ್.',
      items: 'ಪ್ರತಿ ವಸ್ತು ಮತ್ತು ಅದರ ಬೆಲೆ ಹೇಳಿ, ಉದಾಹರಣೆಗೆ: ಟೀ ಹತ್ತು ರೂಪಾಯಿ, ಸಮೋಸಾ ಹದಿನೈದು ರೂಪಾಯಿ. ಮುಗಿದ ಮೇಲೆ ಅಷ್ಟೇ ಎಂದು ಹೇಳಿ.',
      hours: 'ಅಂಗಡಿ ತೆರೆದಿರುವ ದಿನಗಳು ಮತ್ತು ಸಮಯ ಹೇಳಿ, ಉದಾಹರಣೆಗೆ: ಸೋಮವಾರದಿಂದ ಶನಿವಾರದವರೆಗೆ, ಬೆಳಿಗ್ಗೆ 10 ರಿಂದ ರಾತ್ರಿ 9 ರವರೆಗೆ, ಭಾನುವಾರ ರಜೆ.',
      location: 'ಏರಿಯಾ ಮತ್ತು ಹತ್ತಿರದ ಗುರುತು ಹೇಳಿ, ಉದಾಹರಣೆಗೆ: ಗಾಂಧಿ ನಗರ, ಬಸ್ ಸ್ಟ್ಯಾಂಡ್ ಹತ್ತಿರ.',
      whatsapp: 'ಗ್ರಾಹಕರು ನಿಮಗೆ WhatsApp ಮಾಡಬೇಕಾದ ನಂಬರ್ ಹೇಳಿ.',
      confirm: 'ನಾನು ಸರಿಯಾಗಿ ಕೇಳಿದ್ದರೆ ಹೌದು ಎಂದು ಹೇಳಿ. ಇಲ್ಲದಿದ್ದರೆ ಇಲ್ಲ ಎಂದು ಹೇಳಿ ಸರಿಯಾದದ್ದನ್ನು ಹೇಳಿ.',
      publish: 'ಹೌದು ಎಂದರೆ ನಿಮ್ಮ ವೆಬ್‌ಸೈಟ್ ಎಲ್ಲರಿಗೂ ತೆರೆಯುತ್ತದೆ. ಏನಾದರೂ ಬದಲಾಯಿಸಬೇಕಾದರೆ ಇಲ್ಲ ಎಂದು ಹೇಳಿ.',
      field: 'ಏನು ಬದಲಾಯಿಸಬೇಕು ಎಂದು ಹೇಳಿ: ಹೆಸರು, ವಸ್ತುಗಳು, ಸಮಯ ಅಥವಾ ವಿಳಾಸ.',
      update: 'ಹೀಗೆ ಹೇಳಬಹುದು: ಈ ಭಾನುವಾರ ಅಂಗಡಿ ರಜೆ, ಟೀ ಬೆಲೆ ಹದಿನೈದು ರೂಪಾಯಿ, ಅಥವಾ ನನ್ನ ವೆಬ್‌ಸೈಟ್ ಓದಿ.',
    },
    readIntro: 'ನಿಮ್ಮ ವೆಬ್‌ಸೈಟ್‌ನಲ್ಲಿ ಇದು ಇದೆ.',
    readItems: 'ಬೆಲೆಗಳು: {items}',
    readHours: 'ಸಮಯ: {hours}',
    readHolidays: 'ರಜೆಗಳು: {dates}',
    readAddress: 'ವಿಳಾಸ: {address}',
    afterRead: 'ಏನಾದರೂ ಬದಲಾಯಿಸಬೇಕೇ?',
    nothingYet: 'ನಿಮ್ಮ ವೆಬ್‌ಸೈಟ್‌ನಲ್ಲಿ ಇನ್ನೂ ಏನೂ ಇಲ್ಲ. ಮುಂದುವರಿಸೋಣ.',
    rupees: 'ರೂಪಾಯಿ',
    closed: '{days} ರಜೆ',
    timeRange: '{a} ರಿಂದ {b} ವರೆಗೆ',
    dayRange: '{a} ರಿಂದ {b} ವರೆಗೆ',
    everyDay: 'ಪ್ರತಿದಿನ',
    periods: { morning: 'ಬೆಳಿಗ್ಗೆ', afternoon: 'ಮಧ್ಯಾಹ್ನ', evening: 'ಸಂಜೆ', night: 'ರಾತ್ರಿ' },
    time: '{period} {h} ಗಂಟೆ',
  },
  bn: {
    langSet: 'ঠিক আছে, বাংলায় কথা বলি।',
    askName: 'আপনার দোকানের নাম কী?',
    askCategory: 'আপনি কী কাজ করেন? যেমন মুদি, দর্জি, সেলুন, মেকানিক বা টিফিন।',
    askItems: 'আপনি কী বিক্রি করেন, কত দামে? একটা একটা করে বলুন। হয়ে গেলে ব্যাস বলুন।',
    askMore: 'আর কিছু? না হলে ব্যাস বলুন।',
    askHours: 'দোকান কোন কোন দিন, কটা থেকে কটা পর্যন্ত খোলা থাকে?',
    askLocation: 'দোকান কোথায়? এলাকা, কাছাকাছি কোনো চিহ্ন আর শহরের নাম বলুন।',
    askWhatsappSame: 'খদ্দেররা কি আপনাকে {last4} দিয়ে শেষ হওয়া এই নম্বরেই WhatsApp করতে পারবেন?',
    askWhatsappNumber: 'আপনার WhatsApp নম্বর বলুন।',
    summary: '{name}, {category}। দাম সহ {count}টি জিনিস। {hours}। ঠিকানা: {address}।',
    askPublish: 'আপনার ওয়েবসাইট কি এখনই লাইভ করে দেব?',
    published: 'হয়ে গেছে! আপনার ওয়েবসাইট লাইভ। লিঙ্কটি WhatsApp আর SMS-এ পাঠিয়ে দিয়েছি। কিছু বদলাতে চাইলে এই নম্বরে আবার মিসড কল দিন।',
    whichField: 'ঠিক আছে, কী বদলাতে হবে: নাম, কাজ, জিনিস আর দাম, সময়, না ঠিকানা?',
    right: 'ঠিক আছে?',
    unclearLine: 'দুঃখিত, লাইন পরিষ্কার নয়। আবার বলুন।',
    notUnderstood: 'দুঃখিত, ঠিক বুঝতে পারিনি। আর একবার বলুন।',
    narrower: {
      language: 'শুধু ভাষার নাম বলুন, যেমন বাংলা বা হিন্দি।',
      name: 'শুধু দোকানের নাম বলুন।',
      category: 'এক কথায় বলুন, যেমন মুদি বা সেলুন।',
      items: 'একটা জিনিস আর তার দাম বলুন, যেমন: চা দশ টাকা।',
      hours: 'দোকান কটায় খোলে, আর কটায় বন্ধ হয়?',
      location: 'শুধু এলাকার নাম বলুন।',
      whatsapp: 'নম্বরটা একটা একটা সংখ্যা করে বলুন, বা কিপ্যাডে টিপুন।',
      field: 'নাম, জিনিস, সময় না ঠিকানা: কোনটা বদলাতে হবে?',
      update: 'এভাবে বলতে পারেন: এই রবিবার দোকান বন্ধ, বা চায়ের দাম পনেরো টাকা।',
    },
    skipMissing: 'কোনো ব্যাপার না, এটা পরে WhatsApp-এ জেনে নেব। এগিয়ে যাই।',
    sayYesNo: 'হ্যাঁ বা না বলুন।',
    callBackLater: 'মনে হচ্ছে এখন কথা বলা যাচ্ছে না। আমরা দশ মিনিট পরে আবার ফোন করব।',
    goingBack: 'ঠিক আছে, আগের প্রশ্ন।',
    resume: 'নমস্কার! গতবার যেখানে থেমেছিলাম, সেখান থেকে শুরু করি।',
    maxItems: 'এখনকার মতো দশটা জিনিসই যথেষ্ট।',
    needOneItem: 'অন্তত একটা জিনিস বলুন।',
    tellAgain: 'ঠিক আছে, আবার বলুন।',
    updateGreet: 'নমস্কার! {name}-এর ওয়েবসাইটে কী বদলাতে হবে?',
    updateAskItem: 'কোন জিনিস, কত দামে?',
    confirm: {
      holiday: '{date} দোকান বন্ধ দেখাব?',
      weekly_closed: 'প্রতি {day} দোকান বন্ধ দেখাব?',
      add_item: '{items} যোগ করব?',
      price: '{name}-এর দাম {price} টাকা করে দেব?',
      remove_item: '{name} বাদ দেব?',
      hours: 'সময় {hours} করে দেব?',
    },
    updated: 'ওয়েবসাইটে বদলে দিয়েছি। আর কিছু বদলাতে হবে?',
    bye: 'ধন্যবাদ! কিছু বদলাতে চাইলে আবার মিসড কল দিন।',
    weekly: 'নমস্কার! গত সপ্তাহে {visits} জন আপনার ওয়েবসাইট দেখেছেন, {calls} জন ফোন করেছেন, {whatsapp} জন WhatsApp করেছেন আর {directions} জন রাস্তা দেখেছেন।',
    help: {
      language: 'আপনি যে ভাষায় স্বচ্ছন্দে কথা বলেন, তার নাম বলুন, যেমন বাংলা, হিন্দি বা English।',
      name: 'দোকানের সাইনবোর্ডে যে নাম লেখা আছে, সেটাই বলুন, যেমন: লক্ষ্মী স্টোর্স।',
      category: 'আপনার দোকান কীসের? যেমন মুদি, দর্জি, সেলুন, মেকানিক বা টিফিন।',
      items: 'প্রতিটা জিনিস আর তার দাম বলুন, যেমন: চা দশ টাকা, শিঙাড়া পনেরো টাকা। হয়ে গেলে ব্যাস বলুন।',
      hours: 'কোন কোন দিন, কটা থেকে কটা পর্যন্ত দোকান খোলা থাকে বলুন, যেমন: সোমবার থেকে শনিবার, সকাল দশটা থেকে রাত নটা, রবিবার বন্ধ।',
      location: 'এলাকা আর কাছাকাছি কোনো চিহ্ন বলুন, যেমন: গান্ধী নগর, বাস স্ট্যান্ডের কাছে।',
      whatsapp: 'খদ্দেররা যে নম্বরে আপনাকে WhatsApp করবেন, সেই নম্বর বলুন।',
      confirm: 'আমি ঠিক শুনে থাকলে হ্যাঁ বলুন। ভুল হলে না বলে ঠিকটা বলুন।',
      publish: 'হ্যাঁ বললে আপনার ওয়েবসাইট সবার জন্য খুলে যাবে। কিছু বদলাতে চাইলে না বলুন।',
      field: 'কী বদলাতে হবে বলুন: নাম, জিনিস, সময় না ঠিকানা।',
      update: 'এভাবে বলতে পারেন: এই রবিবার দোকান বন্ধ, চায়ের দাম পনেরো টাকা, বা আমার ওয়েবসাইট পড়ে শোনান।',
    },
    readIntro: 'আপনার ওয়েবসাইটে এটা লেখা আছে।',
    readItems: 'দাম: {items}',
    readHours: 'সময়: {hours}',
    readHolidays: 'ছুটি: {dates}',
    readAddress: 'ঠিকানা: {address}',
    afterRead: 'কিছু বদলাতে হবে?',
    nothingYet: 'আপনার ওয়েবসাইটে এখনও কিছু নেই। এগিয়ে যাই।',
    rupees: 'টাকা',
    closed: '{days} বন্ধ',
    timeRange: '{a} থেকে {b} পর্যন্ত',
    dayRange: '{a} থেকে {b}',
    everyDay: 'প্রতিদিন',
    periods: { morning: 'সকাল', afternoon: 'দুপুর', evening: 'সন্ধ্যা', night: 'রাত' },
    time: '{period} {h}টা',
  },
  mr: {
    langSet: 'ठीक आहे, मराठीत बोलूया.',
    askName: 'तुमच्या दुकानाचं नाव काय आहे?',
    askCategory: 'तुम्ही कोणता व्यवसाय करता? उदाहरणार्थ किराणा, शिवणकाम, सलून, मेकॅनिक किंवा डबा.',
    askItems: 'तुम्ही काय विकता, आणि कितीला? एकेक करून सांगा. झालं की बस म्हणा.',
    askMore: 'आणखी काही? नाहीतर बस म्हणा.',
    askHours: 'दुकान कोणत्या दिवशी, किती वाजल्यापासून किती वाजेपर्यंत उघडं असतं?',
    askLocation: 'दुकान कुठे आहे? परिसर, जवळची खूण आणि गाव सांगा.',
    askWhatsappSame: 'ग्राहक तुम्हाला {last4} ने संपणाऱ्या याच नंबरवर WhatsApp करू शकतात का?',
    askWhatsappNumber: 'तुमचा WhatsApp नंबर सांगा.',
    summary: '{name}, {category}. किमतीसह {count} वस्तू. {hours}. पत्ता: {address}.',
    askPublish: 'तुमची वेबसाइट आत्ताच लाइव्ह करू का?',
    published: 'झालं! तुमची वेबसाइट लाइव्ह आहे. लिंक WhatsApp आणि SMS वर पाठवली आहे. काही बदलायचं असेल तर याच नंबरवर पुन्हा मिस्ड कॉल द्या.',
    whichField: 'ठीक आहे, काय बदलायचं: नाव, व्यवसाय, वस्तू आणि किंमती, वेळ, की पत्ता?',
    right: 'बरोबर?',
    unclearLine: 'माफ करा, लाइन स्पष्ट नाही. पुन्हा सांगा.',
    notUnderstood: 'माफ करा, नीट समजलं नाही. आणखी एकदा सांगा.',
    narrower: {
      language: 'फक्त भाषेचं नाव सांगा, उदाहरणार्थ मराठी किंवा हिंदी.',
      name: 'फक्त दुकानाचं नाव सांगा.',
      category: 'एका शब्दात सांगा, उदाहरणार्थ किराणा किंवा सलून.',
      items: 'एक वस्तू आणि तिची किंमत सांगा, उदाहरणार्थ: चहा दहा रुपये.',
      hours: 'दुकान किती वाजता उघडतं, आणि किती वाजता बंद होतं?',
      location: 'फक्त परिसराचं नाव सांगा.',
      whatsapp: 'नंबर एकेक अंक करून सांगा, किंवा कीपॅडवर दाबा.',
      field: 'नाव, वस्तू, वेळ की पत्ता: काय बदलायचं?',
      update: 'असं म्हणू शकता: या रविवारी दुकान बंद, किंवा चहाची किंमत पंधरा रुपये.',
    },
    skipMissing: 'काही हरकत नाही, हे नंतर WhatsApp वर विचारू. पुढे जाऊया.',
    sayYesNo: 'हो किंवा नाही म्हणा.',
    callBackLater: 'आत्ता बोलणं होत नाहीये असं दिसतंय. आम्ही दहा मिनिटांत पुन्हा कॉल करू.',
    goingBack: 'ठीक आहे, मागचा प्रश्न.',
    resume: 'नमस्कार! मागच्या वेळी जिथे थांबलो, तिथून पुढे जाऊया.',
    maxItems: 'सध्या दहा वस्तू पुरेशा आहेत.',
    needOneItem: 'किमान एक वस्तू सांगा.',
    tellAgain: 'ठीक आहे, पुन्हा सांगा.',
    updateGreet: 'नमस्कार! {name} च्या वेबसाइटवर काय बदलायचं?',
    updateAskItem: 'कोणती वस्तू, आणि कितीला?',
    confirm: {
      holiday: '{date} ला दुकान बंद दाखवू का?',
      weekly_closed: 'दर {day} दुकान बंद दाखवू का?',
      add_item: '{items} जोडू का?',
      price: '{name} ची किंमत {price} रुपये करू का?',
      remove_item: '{name} काढू का?',
      hours: 'वेळ {hours} करू का?',
    },
    updated: 'वेबसाइटवर बदल केला. आणखी काही बदलायचं आहे का?',
    bye: 'धन्यवाद! काही बदलायचं असेल तर पुन्हा मिस्ड कॉल द्या.',
    weekly: 'नमस्कार! मागच्या आठवड्यात {visits} लोकांनी तुमची वेबसाइट पाहिली, {calls} जणांनी कॉल केला, {whatsapp} जणांनी WhatsApp केलं आणि {directions} जणांनी रस्ता पाहिला.',
    help: {
      language: 'तुम्ही ज्या भाषेत सहज बोलता, तिचं नाव सांगा, उदाहरणार्थ मराठी, हिंदी किंवा English.',
      name: 'दुकानाच्या पाटीवर जे नाव आहे ते सांगा, उदाहरणार्थ: लक्ष्मी स्टोअर्स.',
      category: 'तुमचं दुकान कशाचं आहे? उदाहरणार्थ किराणा, शिवणकाम, सलून, मेकॅनिक किंवा डबा.',
      items: 'प्रत्येक वस्तू आणि तिची किंमत सांगा, उदाहरणार्थ: चहा दहा रुपये, वडापाव पंधरा रुपये. झालं की बस म्हणा.',
      hours: 'दुकान कोणत्या दिवशी आणि किती वाजल्यापासून किती वाजेपर्यंत उघडं असतं ते सांगा, उदाहरणार्थ: सोमवार ते शनिवार, सकाळी दहा ते रात्री नऊ, रविवारी बंद.',
      location: 'परिसर आणि जवळची खूण सांगा, उदाहरणार्थ: गांधी नगर, बस स्टँड जवळ.',
      whatsapp: 'ग्राहकांनी तुम्हाला ज्या नंबरवर WhatsApp करावं तो नंबर सांगा.',
      confirm: 'मी बरोबर ऐकलं असेल तर हो म्हणा. चुकलं असेल तर नाही म्हणा आणि बरोबर उत्तर सांगा.',
      publish: 'हो म्हटलं तर तुमची वेबसाइट सगळ्यांसाठी उघडेल. काही बदलायचं असेल तर नाही म्हणा.',
      field: 'काय बदलायचं ते सांगा: नाव, वस्तू, वेळ की पत्ता.',
      update: 'असं म्हणू शकता: या रविवारी दुकान बंद, चहाची किंमत पंधरा रुपये, किंवा माझी वेबसाइट वाचून दाखवा.',
    },
    readIntro: 'तुमच्या वेबसाइटवर हे आहे.',
    readItems: 'किंमती: {items}',
    readHours: 'वेळ: {hours}',
    readHolidays: 'सुट्ट्या: {dates}',
    readAddress: 'पत्ता: {address}',
    afterRead: 'काही बदलायचं आहे का?',
    nothingYet: 'तुमच्या वेबसाइटवर अजून काही नाही. पुढे जाऊया.',
    rupees: 'रुपये',
    closed: '{days} बंद',
    timeRange: '{a} ते {b}',
    dayRange: '{a} ते {b}',
    everyDay: 'दररोज',
    periods: { morning: 'सकाळी', afternoon: 'दुपारी', evening: 'संध्याकाळी', night: 'रात्री' },
    time: '{period} {h} वाजता',
  },
};

// Hours, days and "closed" for the languages the call does not speak, so a shop's website reads
// naturally in all 23. Drafted for the prototype; have native speakers check them before launch.
const SITE_LINES = {
  gu: {"periods": {"morning": "સવારે", "afternoon": "બપોરે", "evening": "સાંજે", "night": "રાત્રે"}, "time": "{period} {h} વાગ્યે", "timeRange": "{a} થી {b} સુધી", "dayRange": "{a} થી {b}", "closed": "{days} બંધ", "everyDay": "દરરોજ"},
  pa: {"periods": {"morning": "ਸਵੇਰੇ", "afternoon": "ਦੁਪਹਿਰ", "evening": "ਸ਼ਾਮ", "night": "ਰਾਤ"}, "time": "{period} {h} ਵਜੇ", "timeRange": "{a} ਤੋਂ {b} ਤੱਕ", "dayRange": "{a} ਤੋਂ {b}", "closed": "{days} ਬੰਦ", "everyDay": "ਹਰ ਰੋਜ਼"},
  ml: {"periods": {"morning": "രാവിലെ", "afternoon": "ഉച്ചയ്ക്ക്", "evening": "വൈകുന്നേരം", "night": "രാത്രി"}, "time": "{period} {h} മണി", "timeRange": "{a} മുതൽ {b} വരെ", "dayRange": "{a} മുതൽ {b} വരെ", "closed": "{days} അവധി", "everyDay": "എല്ലാ ദിവസവും"},
  or: {"periods": {"morning": "ସକାଳ", "afternoon": "ଦିନ", "evening": "ସନ୍ଧ୍ୟା", "night": "ରାତି"}, "time": "{period} {h}ଟା", "timeRange": "{a}ରୁ {b} ପର୍ଯ୍ୟନ୍ତ", "dayRange": "{a}ରୁ {b}", "closed": "{days} ବନ୍ଦ", "everyDay": "ପ୍ରତିଦିନ"},
  as: {"periods": {"morning": "পুৱা", "afternoon": "দুপৰীয়া", "evening": "সন্ধিয়া", "night": "নিশা"}, "time": "{period} {h} বজাত", "timeRange": "{a}ৰ পৰা {b}লৈ", "dayRange": "{a}ৰ পৰা {b}লৈ", "closed": "{days} বন্ধ", "everyDay": "প্ৰতিদিনে"},
  ur: {"periods": {"morning": "صبح", "afternoon": "دوپہر", "evening": "شام", "night": "رات"}, "time": "{period} {h} بجے", "timeRange": "{a} سے {b} تک", "dayRange": "{a} سے {b}", "closed": "{days} بند", "everyDay": "ہر روز"},
  ne: {"periods": {"morning": "बिहान", "afternoon": "दिउँसो", "evening": "साँझ", "night": "राति"}, "time": "{period} {h} बजे", "timeRange": "{a} देखि {b} सम्म", "dayRange": "{a} देखि {b}", "closed": "{days} बन्द", "everyDay": "हरेक दिन"},
  kok: {"periods": {"morning": "सकाळीं", "afternoon": "दनपारां", "evening": "सांजेर", "night": "रातीं"}, "time": "{period} {h} वरां", "timeRange": "{a} थावन {b} मेरेन", "dayRange": "{a} थावन {b}", "closed": "{days} बंद", "everyDay": "दर दिसा"},
  mai: {"periods": {"morning": "भोरमे", "afternoon": "दुपहरमे", "evening": "साँझमे", "night": "रातिमे"}, "time": "{period} {h} बजे", "timeRange": "{a} सँ {b} धरि", "dayRange": "{a} सँ {b}", "closed": "{days} बन्द", "everyDay": "सभ दिन"},
  doi: {"periods": {"morning": "सवेरे", "afternoon": "दपैहरी", "evening": "संझा", "night": "रातीं"}, "time": "{period} {h} बजे", "timeRange": "{a} थमां {b} तगर", "dayRange": "{a} थमां {b}", "closed": "{days} बंद", "everyDay": "हर रोज"},
  brx: {"periods": {"morning": "सुबुं", "afternoon": "सान गेजेर", "evening": "बेलासि", "night": "हर"}, "time": "{period} {h} बाजि", "timeRange": "{a} निफ्राय {b} सिम", "dayRange": "{a} निफ्राय {b}", "closed": "{days} बन्द", "everyDay": "सानफ्रोम"},
  sa: {"periods": {"morning": "प्रातः", "afternoon": "मध्याह्ने", "evening": "सायं", "night": "रात्रौ"}, "time": "{period} {h} वादने", "timeRange": "{a} तः {b} पर्यन्तम्", "dayRange": "{a} तः {b}", "closed": "{days} पिहितम्", "everyDay": "प्रतिदिनम्"},
  ks: {"periods": {"morning": "صُبحٕ", "afternoon": "دۄپہر", "evening": "شامَس", "night": "راتھ"}, "time": "{period} {h} بجے", "timeRange": "{a} پؠٹھ {b} تام", "dayRange": "{a} پؠٹھ {b}", "closed": "{days} بنٛد", "everyDay": "پرٛتھ دۄہ"},
  sd: {"periods": {"morning": "صبح", "afternoon": "منجهند", "evening": "شام", "night": "رات"}, "time": "{period} {h} وڳي", "timeRange": "{a} کان {b} تائين", "dayRange": "{a} کان {b}", "closed": "{days} بند", "everyDay": "هر روز"},
  mni: {"periods": {"morning": "অয়ুক্তা", "afternoon": "নুমিদাংগী মমাংদা", "evening": "নুমিদাংবেলদা", "night": "অহানবদা"}, "time": "{period} {h} তা", "timeRange": "{a}দগী {b}ফাওবা", "dayRange": "{a}দগী {b}ফাওবা", "closed": "{days} থিংলি", "everyDay": "নুমিৎ খুদিংগী"},
  sat: {"periods": {"morning": "ᱥᱮᱛᱟᱜ", "afternoon": "ᱛᱤᱥᱤᱧ", "evening": "ᱧᱤᱫᱟᱹ", "night": "ᱧᱤᱫᱟᱹ"}, "time": "{period} {h} ᱵᱟᱡᱮ", "timeRange": "{a} ᱠᱷᱚᱱ {b} ᱦᱟᱹᱵᱤᱡ", "dayRange": "{a} ᱠᱷᱚᱱ {b}", "closed": "{days} ᱵᱚᱸᱫ", "everyDay": "ᱡᱷᱚᱛᱚ ᱢᱟᱦᱟᱸ"},
};

export const CATEGORY_LABELS = {
  kirana: { en: 'Grocery and general store', hi: 'किराना स्टोर', ta: 'மளிகைக் கடை', te: 'కిరాణా దుకాణం', kn: 'ದಿನಸಿ ಅಂಗಡಿ', bn: 'মুদির দোকান', mr: 'किराणा दुकान', gu: 'કરિયાણાની દુકાન', pa: 'ਕਰਿਆਨੇ ਦੀ ਦੁਕਾਨ', ml: 'പലചരക്ക് കട', or: 'ମୁଦି ଦୋକାନ', as: 'মুদিৰ দোকান', ur: 'کریانہ اسٹور', ne: 'किराना पसल', kok: 'किराणा दुकान', mai: 'किराना दोकान', doi: 'करियाना हट्टी', brx: 'किराना दकान', sa: 'किराणापण्यशाला', ks: 'کِرانہٕ دُکان', sd: 'ڪرياني جو دڪان', mni: 'কিরানা দুকান', sat: 'ᱠᱤᱨᱟᱱᱟ ᱫᱩᱠᱟᱱ' },
  tailor: { en: 'Tailoring', hi: 'सिलाई की दुकान', ta: 'தையல் கடை', te: 'టైలర్ షాప్', kn: 'ಟೈಲರ್ ಅಂಗಡಿ', bn: 'দর্জির দোকান', mr: 'शिवणकाम', gu: 'દરજી', pa: 'ਦਰਜ਼ੀ', ml: 'തയ്യൽ കട', or: 'ଦରଜି', as: 'দৰ্জী', ur: 'درزی', ne: 'सिलाई पसल', kok: 'शिंपी', mai: 'दर्जी', doi: 'दर्जी', brx: 'दर्जि', sa: 'सूचिकः', ks: 'درزی', sd: 'درزي', mni: 'দর্জি', sat: 'ᱫᱚᱨᱡᱤ' },
  salon: { en: 'Salon', hi: 'सैलून', ta: 'சலூன்', te: 'సెలూన్', kn: 'ಸಲೂನ್', bn: 'সেলুন', mr: 'सलून', gu: 'સલૂન', pa: 'ਸੈਲੂਨ', ml: 'സലൂൺ', or: 'ସେଲୁନ୍', as: 'চেলুন', ur: 'سیلون', ne: 'सैलुन', kok: 'सलून', mai: 'सैलून', doi: 'सैलून', brx: 'सेलुन', sa: 'केशकर्तनालयः', ks: 'سیلون', sd: 'سيلون', mni: 'সেলুন', sat: 'ᱥᱮᱞᱩᱱ' },
  mechanic: { en: 'Mechanic and repairs', hi: 'मैकेनिक और रिपेयर', ta: 'மெக்கானிக் கடை', te: 'మెకానిక్ షాప్', kn: 'ಮೆಕ್ಯಾನಿಕ್ ಅಂಗಡಿ', bn: 'মেকানিকের দোকান', mr: 'मेकॅनिक', gu: 'મિકેનિક', pa: 'ਮਕੈਨਿਕ', ml: 'മെക്കാനിക്', or: 'ମେକାନିକ୍', as: 'মেকানিক', ur: 'مکینک', ne: 'मेकानिक', kok: 'मेकॅनिक', mai: 'मैकेनिक', doi: 'मकैनिक', brx: 'मेकानिक', sa: 'यन्त्रकारः', ks: 'مکینِک', sd: 'ميڪينڪ', mni: 'মেকানিক', sat: 'ᱢᱮᱠᱟᱱᱤᱠ' },
  tiffin: { en: 'Tiffin and meals', hi: 'टिफ़िन और खाना', ta: 'டிபன் கடை', te: 'టిఫిన్ సెంటర్', kn: 'ಟಿಫಿನ್ ಸೆಂಟರ್', bn: 'টিফিন', mr: 'डबा आणि जेवण', gu: 'ટિફિન', pa: 'ਟਿਫ਼ਿਨ', ml: 'ടിഫിൻ', or: 'ଟିଫିନ୍', as: 'টিফিন', ur: 'ٹفن', ne: 'टिफिन', kok: 'डबो', mai: 'टिफिन', doi: 'टिफिन', brx: 'टिफिन', sa: 'भोजनपात्रम्', ks: 'ٹِفِن', sd: 'ٽفن', mni: 'টিফিন', sat: 'ᱴᱤᱯᱷᱤᱱ' },
  other: { en: 'Local shop', hi: 'दुकान', ta: 'கடை', te: 'దుకాణం', kn: 'ಅಂಗಡಿ', bn: 'দোকান', mr: 'दुकान', gu: 'દુકાન', pa: 'ਦੁਕਾਨ', ml: 'കട', or: 'ଦୋକାନ', as: 'দোকান', ur: 'دکان', ne: 'पसल', kok: 'दुकान', mai: 'दोकान', doi: 'हट्टी', brx: 'दकान', sa: 'आपणः', ks: 'دُکان', sd: 'دڪان', mni: 'দুকান', sat: 'ᱫᱩᱠᱟᱱ' },
};

export const SUPPORTED = Object.keys(LINES);
const WEEK = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];
const ORDER = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];

const fill = (template, vars = {}) => template.replace(/\{(\w+)\}/g, (_, k) => (vars[k] ?? ''));

/** A line in the owner's language, falling back to English, then Hindi. */
export function line(lang, key, vars) {
  const path = key.split('.');
  const pick = (table, code) => path.reduce((o, k) => (o == null ? o : o[k]), table[code]);
  const template = pick(LINES, lang) ?? pick(SITE_LINES, lang) ?? pick(LINES, 'en') ?? pick(LINES, 'hi') ?? '';
  return fill(template, vars);
}

export const categoryLabel = (key, lang) => (CATEGORY_LABELS[key] ?? CATEGORY_LABELS.other)[lang] ?? CATEGORY_LABELS[key ?? 'other']?.en;

const locale = (lang) => intlLocale(lang);

export function dayName(day, lang) {
  // 2026-11-01 was a Sunday.
  const date = new Date(Date.UTC(2026, 10, 1 + WEEK.indexOf(day)));
  return new Intl.DateTimeFormat(locale(lang), { weekday: 'long', timeZone: 'UTC' }).format(date);
}

export function dateName(isoDate, lang) {
  const d = new Date(`${isoDate}T00:00:00Z`);
  return new Intl.DateTimeFormat(locale(lang), { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' }).format(d);
}

function periodOf(h) {
  if (h >= 4 && h < 12) return 'morning';
  if (h >= 12 && h < 16) return 'afternoon';
  if (h >= 16 && h < 19) return 'evening';
  return 'night';
}

export function timeName(hhmm, lang) {
  const [h, m] = hhmm.split(':').map(Number);
  const h12 = h % 12 === 0 ? 12 : h % 12;
  const shown = m === 0 ? String(h12) : `${h12}:${String(m).padStart(2, '0')}`;
  const periods = LINES[lang]?.periods ?? SITE_LINES[lang]?.periods ?? LINES.en.periods;
  return fill(LINES[lang]?.time ?? SITE_LINES[lang]?.time ?? LINES.en.time, { h: shown, period: periods[periodOf(h)] });
}

/** "Monday to Saturday, 10 am to 9 pm, closed Sunday" in the owner's language. */
export function hoursName(hours, lang) {
  if (!hours) return '';
  const groups = [];
  for (const d of ORDER) {
    const v = hours[d];
    const key = v ? `${v.open}-${v.close}` : 'closed';
    const last = groups.at(-1);
    if (last && last.key === key) last.days.push(d);
    else groups.push({ key, days: [d], v });
  }
  const daysText = (days) => {
    if (days.length === 7) return line(lang, 'everyDay');
    if (days.length >= 3) return line(lang, 'dayRange', { a: dayName(days[0], lang), b: dayName(days.at(-1), lang) });
    return days.map((d) => dayName(d, lang)).join(', ');
  };
  const open = groups.filter((g) => g.v).map((g) => `${daysText(g.days)}, ${line(lang, 'timeRange', {
    a: timeName(g.v.open, lang), b: timeName(g.v.close, lang),
  })}`);
  const closedDays = ORDER.filter((d) => !hours[d]);
  const closed = closedDays.length ? [line(lang, 'closed', { days: closedDays.map((d) => dayName(d, lang)).join(', ') })] : [];
  return [...open, ...closed].join(', ');
}

export function priceName(item, lang) {
  return item.price == null ? item.name : `${item.name} ${item.price} ${line(lang, 'rupees')}`;
}

export const itemsName = (list, lang) => list.map((x) => priceName(x, lang)).join(', ');

/** A mobile number read out in two groups, digit by digit: "9 8 4 5 0, 1 2 3 4 5". */
export const digitsName = (digits) => `${digits.slice(0, 5).split('').join(' ')}, ${digits.slice(5).split('').join(' ')}`;

/** What the assistant reads back for a step, followed by "right?". */
export function readBack(step, value, lang) {
  let text = '';
  if (step === 'name') text = value;
  else if (step === 'category') text = categoryLabel(value, lang);
  else if (step === 'items') text = itemsName(value, lang);
  else if (step === 'hours') text = hoursName(value, lang);
  else if (step === 'location') text = value.address;
  else if (step === 'whatsapp') text = digitsName(value);
  const stop = lang === 'hi' || lang === 'bn' ? '।' : '.';
  return `${text}${stop} ${line(lang, 'right')}`;
}

export function summary(shop, lang) {
  return line(lang, 'summary', {
    name: shop.name ?? '',
    category: categoryLabel(shop.category ?? 'other', lang),
    count: shop.items.filter((x) => x.price != null).length,
    hours: hoursName(shop.hours, lang),
    address: shop.location?.address ?? '',
  });
}

export function changeName(change, lang) {
  const vars = {};
  if (change.type === 'holiday') vars.date = dateName(change.date, lang);
  if (change.type === 'weekly_closed') vars.day = dayName(change.day, lang);
  if (change.type === 'add_item') vars.items = itemsName(change.items, lang);
  if (change.type === 'price') Object.assign(vars, { name: change.name, price: change.price });
  if (change.type === 'remove_item') vars.name = change.name;
  if (change.type === 'hours') vars.hours = hoursName(change.hours, lang);
  return line(lang, `confirm.${change.type}`, vars);
}

const todayInIndia = (now) => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' }).format(now);

/** The whole website read aloud, for an owner who never looks at a screen. */
export function siteSpeech(shop, lang, now = new Date()) {
  if (!shop?.name) return line(lang, 'nothingYet');
  const stop = lang === 'hi' || lang === 'bn' ? '।' : '.';
  const parts = [line(lang, 'readIntro'), `${shop.name}, ${categoryLabel(shop.category ?? 'other', lang)}${stop}`];
  if (shop.items?.length) parts.push(`${line(lang, 'readItems', { items: itemsName(shop.items, lang) })}${stop}`);
  if (shop.hours) parts.push(`${line(lang, 'readHours', { hours: hoursName(shop.hours, lang) })}${stop}`);
  const upcoming = (shop.holidays ?? []).filter((d) => d >= todayInIndia(now));
  if (upcoming.length) {
    parts.push(`${line(lang, 'readHolidays', { dates: upcoming.map((d) => dateName(d, lang)).join(', ') })}${stop}`);
  }
  if (shop.location?.address) parts.push(`${line(lang, 'readAddress', { address: shop.location.address })}${stop}`);
  return parts.join(' ');
}
