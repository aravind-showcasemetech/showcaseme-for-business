// Spoken numbers as Indian speakers say them: digits in any Indian script, English words,
// and Hindi words with the fractions people use for prices and times
// ("dedh sau" = 150, "saade teen sau" = 350, "paune do sau" = 175, "saade nau" = 9.5).

const DIGIT_BLOCKS = [0x0966, 0x09e6, 0x0a66, 0x0ae6, 0x0b66, 0x0be6, 0x0c66, 0x0ce6, 0x0d66];

export function normalizeDigits(text) {
  let out = '';
  for (const ch of String(text ?? '')) {
    const code = ch.codePointAt(0);
    const block = DIGIT_BLOCKS.find((start) => code >= start && code <= start + 9);
    out += block === undefined ? ch : String(code - block);
  }
  return out;
}

const UNITS = {
  zero: 0, shunya: 0, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9,
  ten: 10, eleven: 11, twelve: 12, thirteen: 13, fourteen: 14, fifteen: 15, sixteen: 16, seventeen: 17,
  eighteen: 18, nineteen: 19, twenty: 20, thirty: 30, forty: 40, fifty: 50, sixty: 60, seventy: 70,
  eighty: 80, ninety: 90,
  ek: 1, do: 2, teen: 3, char: 4, chaar: 4, paanch: 5, panch: 5, chhe: 6, chhah: 6, che: 6,
  saat: 7, aath: 8, aat: 8, nau: 9, das: 10, dus: 10, gyarah: 11, gyara: 11, barah: 12, baarah: 12,
  bara: 12, terah: 13, chaudah: 14, pandrah: 15, solah: 16, satrah: 17, atharah: 18, unnis: 19, bees: 20,
  pachchees: 25, pachees: 25, pachis: 25, tees: 30, paintees: 35, chalis: 40, chaalis: 40, pachaas: 50,
  pachas: 50, pachpan: 55, saath: 60, sattar: 70, pachattar: 75, assi: 80, nabbe: 90,
  'एक': 1, 'दो': 2, 'तीन': 3, 'चार': 4, 'पांच': 5, 'पाँच': 5, 'छह': 6, 'छः': 6, 'छे': 6, 'सात': 7, 'आठ': 8,
  'नौ': 9, 'दस': 10, 'ग्यारह': 11, 'बारह': 12, 'तेरह': 13, 'चौदह': 14, 'पंद्रह': 15, 'पन्द्रह': 15,
  'सोलह': 16, 'सत्रह': 17, 'अठारह': 18, 'उन्नीस': 19, 'बीस': 20, 'पच्चीस': 25, 'तीस': 30, 'पैंतीस': 35,
  'चालीस': 40, 'पचास': 50, 'पचपन': 55, 'साठ': 60, 'सत्तर': 70, 'पचहत्तर': 75, 'अस्सी': 80, 'नब्बे': 90,
  // Marathi
  'दोन': 2, 'पाच': 5, 'सहा': 6, 'नऊ': 9, 'दहा': 10, 'अकरा': 11, 'बारा': 12, 'पंधरा': 15, 'वीस': 20, 'पंचवीस': 25,
  'चाळीस': 40, 'पन्नास': 50, 'ऐंशी': 80, 'नव्वद': 90, 'दोनशे': 200, 'तीनशे': 300, 'चारशे': 400,
  'पाचशे': 500, 'दीडशे': 150, 'अडीचशे': 250, 'साडेतीनशे': 350, 'साडेचारशे': 450,
  // Tamil (the -நூற்று forms are "three hundred and ...")
  'ஒன்று': 1, 'ஒண்ணு': 1, 'இரண்டு': 2, 'ரெண்டு': 2, 'மூன்று': 3, 'மூணு': 3, 'நான்கு': 4, 'நாலு': 4,
  'ஐந்து': 5, 'அஞ்சு': 5, 'ஆறு': 6, 'ஏழு': 7, 'எட்டு': 8, 'ஒன்பது': 9, 'பத்து': 10, 'பதினைந்து': 15,
  'இருபது': 20, 'முப்பது': 30, 'நாற்பது': 40, 'ஐம்பது': 50, 'அறுபது': 60, 'எழுபது': 70, 'எண்பது': 80,
  'தொண்ணூறு': 90, 'நூறு': 100, 'நூற்று': 100, 'இருநூறு': 200, 'இருநூற்று': 200, 'முந்நூறு': 300,
  'முந்நூற்று': 300, 'நானூறு': 400, 'நானூற்று': 400, 'ஐநூறு': 500, 'ஐநூற்று': 500, 'ஆயிரம்': 1000,
  // Telugu
  'ఒకటి': 1, 'రెండు': 2, 'మూడు': 3, 'నాలుగు': 4, 'ఐదు': 5, 'ఆరు': 6, 'ఏడు': 7, 'ఎనిమిది': 8,
  'తొమ్మిది': 9, 'పది': 10, 'పదిహేను': 15, 'ఇరవై': 20, 'ముప్పై': 30, 'నలభై': 40, 'యాభై': 50, 'అరవై': 60,
  'డెబ్బై': 70, 'ఎనభై': 80, 'తొంభై': 90,
  // Kannada
  'ಒಂದು': 1, 'ಎರಡು': 2, 'ಮೂರು': 3, 'ನಾಲ್ಕು': 4, 'ಐದು': 5, 'ಆರು': 6, 'ಏಳು': 7, 'ಎಂಟು': 8, 'ಒಂಬತ್ತು': 9,
  'ಹತ್ತು': 10, 'ಹದಿನೈದು': 15, 'ಇಪ್ಪತ್ತು': 20, 'ಮೂವತ್ತು': 30, 'ನಲವತ್ತು': 40, 'ಐವತ್ತು': 50, 'ಅರವತ್ತು': 60,
  'ಎಪ್ಪತ್ತು': 70, 'ಎಂಬತ್ತು': 80, 'ತೊಂಬತ್ತು': 90, 'ನೂರು': 100, 'ನೂರ': 100, 'ಇನ್ನೂರು': 200, 'ಇನ್ನೂರ': 200,
  'ಮುನ್ನೂರು': 300, 'ಮುನ್ನೂರ': 300, 'ನಾನೂರು': 400, 'ನಾನೂರ': 400, 'ಐನೂರು': 500, 'ಐನೂರ': 500,
  // Bengali (-শো is "hundred" joined to the number)
  'এক': 1, 'দুই': 2, 'দু': 2, 'তিন': 3, 'চার': 4, 'পাঁচ': 5, 'ছয়': 6, 'ছ': 6, 'সাত': 7, 'আট': 8, 'নয়': 9, 'ন': 9,
  'দশ': 10, 'পনেরো': 15, 'কুড়ি': 20, 'বিশ': 20, 'তিরিশ': 30, 'ত্রিশ': 30, 'চল্লিশ': 40, 'পঞ্চাশ': 50,
  'ষাট': 60, 'সত্তর': 70, 'আশি': 80, 'নব্বই': 90, 'একশো': 100, 'দুশো': 200, 'তিনশো': 300, 'চারশো': 400,
  'পাঁচশো': 500, 'দেড়শো': 150, 'আড়াইশো': 250,
};

// Hindi has its own word for every number from 1 to 99, so a price like "बावन" (52) has to be
// known by name. Spelling variants that speech recognisers and people write are listed too, and the
// lookup below also forgives nukta, chandrabindu and long-or-short vowels.
const HINDI = {
  'एक': 1, 'दो': 2, 'तीन': 3, 'चार': 4, 'पांच': 5, 'पाँच': 5, 'छह': 6, 'छः': 6, 'छे': 6, 'छै': 6, 'सात': 7,
  'आठ': 8, 'नौ': 9, 'दस': 10, 'ग्यारह': 11, 'बारह': 12, 'तेरह': 13, 'चौदह': 14, 'पंद्रह': 15, 'पन्द्रह': 15,
  'सोलह': 16, 'सत्रह': 17, 'अठारह': 18, 'उन्नीस': 19, 'बीस': 20,
  'इक्कीस': 21, 'बाईस': 22, 'तेईस': 23, 'चौबीस': 24, 'पच्चीस': 25, 'छब्बीस': 26, 'सत्ताईस': 27, 'अट्ठाईस': 28,
  'अठ्ठाईस': 28, 'अठाईस': 28, 'उनतीस': 29, 'तीस': 30,
  'इकतीस': 31, 'इकत्तीस': 31, 'बत्तीस': 32, 'तैंतीस': 33, 'तेंतीस': 33, 'चौंतीस': 34, 'पैंतीस': 35, 'छत्तीस': 36,
  'सैंतीस': 37, 'अड़तीस': 38, 'उनतालीस': 39, 'चालीस': 40,
  'इकतालीस': 41, 'बयालीस': 42, 'तैंतालीस': 43, 'तेंतालीस': 43, 'चवालीस': 44, 'चौवालीस': 44, 'चौंतालीस': 44,
  'पैंतालीस': 45, 'छियालीस': 46, 'सैंतालीस': 47, 'अड़तालीस': 48, 'उनचास': 49, 'पचास': 50,
  'इक्यावन': 51, 'बावन': 52, 'तिरपन': 53, 'तिरेपन': 53, 'चौवन': 54, 'चौव्वन': 54, 'पचपन': 55, 'छप्पन': 56,
  'सत्तावन': 57, 'अट्ठावन': 58, 'अठावन': 58, 'उनसठ': 59, 'साठ': 60,
  'इकसठ': 61, 'बासठ': 62, 'तिरसठ': 63, 'तिरेसठ': 63, 'चौंसठ': 64, 'पैंसठ': 65, 'छियासठ': 66, 'सड़सठ': 67,
  'सरसठ': 67, 'अड़सठ': 68, 'उनहत्तर': 69, 'सत्तर': 70,
  'इकहत्तर': 71, 'बहत्तर': 72, 'तिहत्तर': 73, 'चौहत्तर': 74, 'पचहत्तर': 75, 'छिहत्तर': 76, 'सतहत्तर': 77,
  'अठहत्तर': 78, 'उन्यासी': 79, 'उनासी': 79, 'अस्सी': 80,
  'इक्यासी': 81, 'बयासी': 82, 'तिरासी': 83, 'चौरासी': 84, 'पचासी': 85, 'छियासी': 86, 'सत्तासी': 87,
  'अट्ठासी': 88, 'अठासी': 88, 'नवासी': 89, 'नब्बे': 90,
  'इक्यानवे': 91, 'बानवे': 92, 'तिरानवे': 93, 'चौरानवे': 94, 'पंचानवे': 95, 'पिचानवे': 95, 'छियानवे': 96,
  'सत्तानवे': 97, 'अट्ठानवे': 98, 'अठानवे': 98, 'निन्यानवे': 99,
};

// The same numbers written in English letters, as people type them and some recognisers write them.
const HINDI_ROMAN = {
  ikkees: 21, ikkis: 21, baais: 22, bais: 22, teis: 23, teyis: 23, chaubees: 24, chaubis: 24, chobis: 24,
  pachchees: 25, pachees: 25, pachis: 25, chhabbees: 26, chhabbis: 26, sattaees: 27, sattais: 27,
  atthaees: 28, atthais: 28, athais: 28, untees: 29, untis: 29, tees: 30, tis: 30,
  ikattees: 31, iktees: 31, ikatis: 31, battees: 32, battis: 32, taintees: 33, tentis: 33, chauntees: 34,
  chautis: 34, paintees: 35, paintis: 35, chhattees: 36, chhattis: 36, saintees: 37, saintis: 37,
  adtees: 38, adtis: 38, untaalees: 39, untalis: 39, chaalees: 40, chaalis: 40, chalis: 40,
  iktaalees: 41, iktalis: 41, bayaalees: 42, bayalis: 42, byalis: 42, taintaalees: 43, taintalis: 43,
  chavaalees: 44, chawalis: 44, chauvalis: 44, paintaalees: 45, paintalis: 45, chhiyaalees: 46,
  chhiyalis: 46, saintaalees: 47, saintalis: 47, adtaalees: 48, adtalis: 48, unchaas: 49, unchas: 49,
  pachaas: 50, pachas: 50,
  ikyaavan: 51, ikyavan: 51, baavan: 52, bavan: 52, bawan: 52, tirpan: 53, tirepan: 53, chauvan: 54,
  chauwan: 54, pachpan: 55, chhappan: 56, chappan: 56, sattaavan: 57, sattavan: 57, atthaavan: 58,
  athavan: 58, unsath: 59, unsaath: 59, saath: 60, sath: 60,
  iksath: 61, baasath: 62, basath: 62, tirsath: 63, chaunsath: 64, chausath: 64, painsath: 65,
  chhiyaasath: 66, chhiyasath: 66, sadsath: 67, sarsath: 67, adsath: 68, arsath: 68, unhattar: 69, sattar: 70,
  ikhattar: 71, ikahattar: 71, bahattar: 72, tihattar: 73, chauhattar: 74, pachattar: 75, pachhattar: 75,
  chhihattar: 76, sathattar: 77, satattar: 77, athhattar: 78, athattar: 78, unaasi: 79, unasi: 79,
  unyasi: 79, assi: 80,
  ikyaasi: 81, ikyasi: 81, bayaasi: 82, bayasi: 82, tiraasi: 83, tirasi: 83, chauraasi: 84, chaurasi: 84,
  pachaasi: 85, pachasi: 85, chhiyaasi: 86, chhiyasi: 86, sattaasi: 87, sattasi: 87, atthaasi: 88,
  athasi: 88, navaasi: 89, navasi: 89, nabbe: 90,
  ikyaanve: 91, ikyanve: 91, baanve: 92, banve: 92, tiraanve: 93, tiranve: 93, chauraanve: 94,
  chauranve: 94, pachaanve: 95, pachanve: 95, pichanve: 95, chhiyaanve: 96, chhiyanve: 96,
  sattaanve: 97, sattanve: 97, atthaanve: 98, athanve: 98, ninyaanve: 99, ninyanve: 99,
};
Object.assign(UNITS, HINDI, HINDI_ROMAN);

const nfc = (t) => t.normalize('NFC');
// Devanagari written loosely: no nukta, no chandrabindu or anusvara, short vowels for long, ए for ऐ.
const devanagariKey = (t) => nfc(t)
  .replace(/[़ँं]/g, '')
  .replace(/ी/g, 'ि').replace(/ू/g, 'ु').replace(/ै/g, 'े')
  .replace(/ई/g, 'इ').replace(/ऊ/g, 'उ').replace(/ऐ/g, 'ए');
// English letters written loosely: w for v, ee for i, doubled letters single, a final "ah" as "a".
const romanKey = (t) => t
  .replace(/w/g, 'v').replace(/ee/g, 'i').replace(/oo/g, 'u').replace(/chh/g, 'ch')
  .replace(/(.)\1+/g, '$1').replace(/([aeiou])h$/, '$1');

const EXACT = new Map(Object.entries(UNITS).map(([k, v]) => [nfc(k), v]));
// Loose spellings only for Hindi's longer number words (11 and up), never for English words, so a
// word like "tin" is never read as "teen" (3). A loose key that two numbers share is dropped.
const LOOSE = new Map();
const addLoose = (key, v) => LOOSE.set(key, LOOSE.has(key) && LOOSE.get(key) !== v ? null : v);
for (const [k, v] of Object.entries(HINDI)) if (v >= 11) addLoose(devanagariKey(k), v);
for (const [k, v] of Object.entries(HINDI_ROMAN)) addLoose(romanKey(k), v);

/** The value of a number word, forgiving the usual spelling variants, or undefined. */
export function unitValue(t) {
  if (Object.hasOwn(UNITS, t)) return UNITS[t];
  const exact = EXACT.get(nfc(t));
  if (exact !== undefined) return exact;
  let loose;
  if (/[ऀ-ॿ]/.test(t)) loose = LOOSE.get(devanagariKey(t));
  else if (/^[a-z]+$/.test(t)) loose = LOOSE.get(romanKey(t));
  return loose ?? undefined;
}

/** For tests: every loose key that two numbers would share (there should be none). */
export const looseClashes = () => [...LOOSE].filter(([, v]) => v === null).map(([k]) => k);

const MULTIPLIERS = {
  hundred: 100, sau: 100, 'सौ': 100, thousand: 1000, hazaar: 1000, hazar: 1000, hajar: 1000,
  'हज़ार': 1000, 'हजार': 1000, lakh: 100000, lac: 100000, 'लाख': 100000, 'शंभर': 100,
  'వంద': 100, 'వందల': 100, 'వందలు': 100, 'నూరు': 100, 'వెయ్యి': 1000, 'వేల': 1000, 'ಸಾವಿರ': 1000,
  'শো': 100, 'হাজার': 1000,
};

// A fraction word that stands for a number on its own ("dedh" = 1.5).
const FRACTIONS = { dedh: 1.5, dhai: 2.5, adhai: 2.5, 'डेढ़': 1.5, 'डेढ': 1.5, 'ढाई': 2.5 };

// A modifier that changes the number after it ("saade teen" = 3.5).
const MODIFIERS = {
  saade: 0.5, sade: 0.5, saadhe: 0.5, sadhe: 0.5, 'साढ़े': 0.5, 'साढे': 0.5, 'साडे': 0.5, 'সাড়ে': 0.5,
  sava: 0.25, sawa: 0.25, 'सवा': 0.25, 'সোয়া': 0.25, paune: -0.25, pone: -0.25, 'पौने': -0.25, 'পৌনে': -0.25,
};

const SINGLE_DIGIT_WORDS = Object.fromEntries(
  Object.entries(UNITS).filter(([, v]) => v <= 9),
);

/** Splits text into lower-case tokens, keeping each token's original spelling and any comma after it. */
export function tokenize(text) {
  const clean = normalizeDigits(text)
    .replace(/(\d),(?=\d{2,3}\b)/g, '$1')
    .replace(/\b(\d{1,2})[:.](00|15|30|45)(?!\d)/g, '$1$2')
    .replace(/\/-/g, ' ')
    .replace(/[-/]/g, ' - ')
    .replace(/₹/g, ' ₹ ')
    .replace(/\b(rs)\.?(?=\d)/gi, '$1 ');
  const tokens = [];
  const re = /[^\s,.!?;:|()"“”'‘’।॥]+(?:'[a-z]+)?/gu;
  let m;
  while ((m = re.exec(clean)) !== null) {
    const raw = m[0];
    const t = raw.toLowerCase();
    const comma = /^\s*,/.test(clean.slice(m.index + raw.length));
    // "9:30" became "930" above, which the hours reader understands; split "350rs" style tokens.
    const clock = /^(.+?)(টা|টায়|টার)$/u.exec(t);
    if (clock && (unitValue(clock[1]) !== undefined || /^\d+$/.test(clock[1]))) {
      tokens.push({ t: clock[1], raw: raw.slice(0, clock[1].length), comma: false });
      tokens.push({ t: clock[2], raw: raw.slice(clock[1].length), comma });
      continue;
    }
    const glued = /^(\d+)([a-zऀ-෿₹]+)$/u.exec(t);
    if (glued && !/^\d+(st|nd|rd|th)$/.test(t)) {
      tokens.push({ t: glued[1], raw: raw.slice(0, glued[1].length), comma: false });
      tokens.push({ t: glued[2], raw: raw.slice(glued[1].length), comma });
      continue;
    }
    tokens.push({ t, raw, comma });
  }
  return tokens;
}

/** Puts tokens back together as text, keeping the commas the speech recogniser wrote. */
export function joinRaw(tokens) {
  return tokens.map((x, k) => x.raw + (x.comma && k < tokens.length - 1 ? ',' : '')).join(' ');
}

export function isNumberWord(t) {
  return /^\d+$/.test(t) || unitValue(t) !== undefined || Object.hasOwn(MULTIPLIERS, t) || Object.hasOwn(FRACTIONS, t) || Object.hasOwn(MODIFIERS, t);
}

/**
 * Reads the number that starts at tokens[i]. Returns { value, end } where end is the index
 * after the last token used, or null when tokens[i] does not start a number.
 */
export function readNumber(tokens, i) {
  if (i >= tokens.length || !isNumberWord(tokens[i].t)) return null;
  let total = 0;
  let current = 0;
  let modifier = 0;
  let sawMultiplier = false;
  let used = 0;
  let j = i;
  for (; j < tokens.length; j += 1) {
    const t = tokens[j].t;
    if (/^\d+$/.test(t)) {
      const n = Number(t);
      if (used > 0 && current > 0 && !sawMultiplier && /^\d+$/.test(tokens[j - 1].t)) break;
      current = combine(current, n + modifier, sawMultiplier);
      modifier = 0;
    } else if (unitValue(t) !== undefined) {
      const n = unitValue(t);
      // "সাড়ে তিনশো", "साडे तीनशे": half of a hundred on top of a hundreds word.
      const scaled = n >= 100 && n % 100 === 0 && n < 1000 ? n + modifier * 100 : n + modifier;
      current = combine(current, scaled, sawMultiplier || n >= 100);
      if (n >= 100) sawMultiplier = true;
      modifier = 0;
    } else if (Object.hasOwn(FRACTIONS, t)) {
      current += FRACTIONS[t];
    } else if (Object.hasOwn(MODIFIERS, t)) {
      modifier = MODIFIERS[t];
    } else if (Object.hasOwn(MULTIPLIERS, t)) {
      const mult = MULTIPLIERS[t];
      const base = (current || 1) + modifier;
      modifier = 0;
      if (mult >= 1000) {
        total += base * mult;
        current = 0;
      } else {
        current = base * mult;
      }
      sawMultiplier = true;
    } else {
      break;
    }
    used += 1;
  }
  if (used === 0) return null;
  // A modifier with nothing after it ("saade") is not a number.
  const value = total + current;
  if (value === 0 && !tokens.slice(i, j).some((x) => x.t === '0' || x.t === 'zero' || x.t === 'shunya')) {
    return null;
  }
  return { value: Math.round(value * 100) / 100, end: j };
}

// "three fifty" means 350 in Indian English; "ek sau pachaas" is 100 + 50.
function combine(current, n, sawMultiplier) {
  if (current > 0 && current < 10 && n >= 10 && n < 100 && !sawMultiplier) return current * 100 + n;
  return current + n;
}

/** Every number in the text, in order, with the token range it came from. */
export function findNumbers(text) {
  const tokens = tokenize(text);
  const found = [];
  let i = 0;
  while (i < tokens.length) {
    const hit = readNumber(tokens, i);
    if (hit) {
      found.push({ value: hit.value, from: i, to: hit.end });
      i = hit.end;
    } else {
      i += 1;
    }
  }
  return { tokens, numbers: found };
}

/** Phone numbers said digit by digit: "nine eight four double five ..." or "98450 12345". */
export function readDigits(text) {
  const tokens = tokenize(text);
  let digits = '';
  let repeat = 1;
  for (const { t } of tokens) {
    if (t === 'double') { repeat = 2; continue; }
    if (t === 'triple') { repeat = 3; continue; }
    if (/^\+?\d+$/.test(t)) {
      const d = t.replace('+', '');
      digits += d.length === 1 ? d.repeat(repeat) : d;
    } else if (Object.hasOwn(SINGLE_DIGIT_WORDS, t)) {
      digits += String(SINGLE_DIGIT_WORDS[t]).repeat(repeat);
    }
    repeat = 1;
  }
  return digits;
}

/** A 10-digit Indian mobile number from what was said, or null. */
export function readMobile(text) {
  const digits = readDigits(text).replace(/^(?:91|0)(?=\d{10}$)/, '');
  return /^[6-9]\d{9}$/.test(digits) ? digits : null;
}
