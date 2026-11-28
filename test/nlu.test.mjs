import { test } from 'node:test';
import assert from 'node:assert/strict';

import { findNumbers, readMobile, normalizeDigits, looseClashes } from '../lib/nlu/numbers.js';
import {
  yesNo, isBack, isDone, detectLanguage, shopName, category, items, hours, location, update, field,
  isRepeat, isHelp, wantsSite,
} from '../lib/nlu/parse.js';
import { slugify } from '../lib/call/shop.js';

const value = (text) => findNumbers(text).numbers.map((n) => n.value);

// Hindi has a word of its own for every number from 1 to 99 (बावन is 52, not "fifty two").
const HINDI_1_TO_99 = `एक दो तीन चार पांच छह सात आठ नौ दस ग्यारह बारह तेरह चौदह पंद्रह सोलह सत्रह अठारह उन्नीस बीस
इक्कीस बाईस तेईस चौबीस पच्चीस छब्बीस सत्ताईस अट्ठाईस उनतीस तीस इकतीस बत्तीस तैंतीस चौंतीस पैंतीस छत्तीस सैंतीस
अड़तीस उनतालीस चालीस इकतालीस बयालीस तैंतालीस चवालीस पैंतालीस छियालीस सैंतालीस अड़तालीस उनचास पचास इक्यावन बावन
तिरपन चौवन पचपन छप्पन सत्तावन अट्ठावन उनसठ साठ इकसठ बासठ तिरसठ चौंसठ पैंसठ छियासठ सड़सठ अड़सठ उनहत्तर सत्तर
इकहत्तर बहत्तर तिहत्तर चौहत्तर पचहत्तर छिहत्तर सतहत्तर अठहत्तर उन्यासी अस्सी इक्यासी बयासी तिरासी चौरासी पचासी
छियासी सत्तासी अट्ठासी नवासी नब्बे इक्यानवे बानवे तिरानवे चौरानवे पंचानवे छियानवे सत्तानवे अट्ठानवे निन्यानवे`.split(/\s+/);

test('reads every Hindi number word from 1 to 99', () => {
  assert.equal(HINDI_1_TO_99.length, 99);
  HINDI_1_TO_99.forEach((word, i) => assert.deepEqual(value(word), [i + 1], word));
  assert.deepEqual(looseClashes(), [], 'no loose spelling stands for two numbers');
});

test('forgives how Hindi numbers get written: nukta, anusvara, vowels, English letters', () => {
  assert.deepEqual(value('अड\u093Cतीस'), [38], 'ड़ as two characters');
  assert.deepEqual(value('अ\u095Cतीस'), [38], 'ड़ as one character');
  assert.deepEqual(value('चौसठ'), [64]);
  assert.deepEqual(value('तेंतीस'), [33]);
  assert.deepEqual(value('तैतीस'), [33]);
  for (const w of ['baavan', 'bavan', 'bawan', 'baawan']) assert.deepEqual(value(w), [52], w);
  assert.deepEqual(value('chhappan'), [56]);
  assert.deepEqual(value('chappan'), [56]);
  assert.deepEqual(value('ikyaavan'), [51]);
  assert.deepEqual(value('ninyanve'), [99]);
  assert.deepEqual(value('एक सौ बावन'), [152]);
  assert.deepEqual(value('दो सौ निन्यानवे'), [299]);
  for (const w of ['tin', 'constructor', 'toString', 'hasOwnProperty']) assert.deepEqual(value(w), [], `${w} is not a number`);
});

test('reads items priced in Hindi number words', () => {
  assert.deepEqual(items('आटा बावन रुपये किलो, चावल साठ रुपये किलो'), [
    { name: 'आटा', price: 52, unit: 'kilo' }, { name: 'चावल', price: 60, unit: 'kilo' },
  ]);
  assert.deepEqual(items('aata baavan rupaye kilo'), [{ name: 'Aata', price: 52, unit: 'kilo' }]);
  assert.deepEqual(items('पोहे अड़तीस रुपये प्लेट'), [{ name: 'पोहे', price: 38, unit: 'plate' }]);
});

test('reads prices the way Indian speakers say them', () => {
  assert.deepEqual(value('saade teen sau'), [350]);
  assert.deepEqual(value('dedh sau'), [150]);
  assert.deepEqual(value('dhai hazaar'), [2500]);
  assert.deepEqual(value('paune do sau'), [175]);
  assert.deepEqual(value('sava sau'), [125]);
  assert.deepEqual(value('ek sau pachaas'), [150]);
  assert.deepEqual(value('three fifty'), [350]);
  assert.deepEqual(value('साढ़े तीन सौ'), [350]);
  assert.deepEqual(value('₹1,200'), [1200]);
  assert.deepEqual(value('350/-'), [350]);
});

test('reads digits written in Indian scripts', () => {
  assert.equal(normalizeDigits('९८४५०'), '98450');
  assert.equal(normalizeDigits('௧௨௩'), '123');
  assert.equal(normalizeDigits('౪౫'), '45');
});

test('reads a mobile number said digit by digit', () => {
  assert.equal(readMobile('nine eight four double five 1 2 3 4 5'), '9845512345');
  assert.equal(readMobile('+91 98450 12345'), '9845012345');
  assert.equal(readMobile('12345'), null);
});

test('understands yes and no in seven languages', () => {
  for (const t of ['haan', 'haan ji sahi hai', 'yes', 'हाँ', 'ஆமாம்', 'అవును', 'ಹೌದು', 'হ্যাঁ', 'होय', 'theek hai na']) {
    assert.equal(yesNo(t), 'yes', t);
  }
  for (const t of ['nahi', 'no, not 350, 300', 'नहीं', 'இல்லை', 'కాదు', 'ಇಲ್ಲ', 'না', 'galat hai']) {
    assert.equal(yesNo(t), 'no', t);
  }
  assert.equal(yesNo('hmm'), null);
});

test('go back and done only when meant', () => {
  assert.equal(isBack('peeche jao'), true);
  assert.equal(isBack('go back'), true);
  assert.equal(isBack('the back side road'), false);
  assert.equal(isDone('bas itna hi'), true);
  assert.equal(isDone("that's all"), true);
  assert.equal(isDone('அவ்வளவுதான்'), true);
});

test('picks the language the owner asks for', () => {
  assert.equal(detectLanguage('Tamil'), 'ta');
  assert.equal(detectLanguage('तमिल में'), 'ta');
  assert.equal(detectLanguage('English please'), 'en');
  assert.equal(detectLanguage('বাংলা'), 'bn');
  assert.equal(detectLanguage('నమస్కారం'), 'te');
});

test('keeps the shop name and drops "my shop is"', () => {
  assert.equal(shopName('Lakshmi Tailors'), 'Lakshmi Tailors');
  assert.equal(shopName('mera dukaan ka naam sharma general store hai'), 'Sharma General Store');
  assert.equal(shopName('मेरी दुकान का नाम लक्ष्मी टेलर्स है'), 'लक्ष्मी टेलर्स');
});

test('maps the kind of work to a category', () => {
  assert.equal(category('silai ka kaam'), 'tailor');
  assert.equal(category('किराने की दुकान'), 'kirana');
  assert.equal(category('I run a salon'), 'salon');
  assert.equal(category('puncture repair'), 'mechanic');
  assert.equal(category('something else'), null);
});

test('reads several items and prices from one sentence, with or without commas', () => {
  assert.deepEqual(items('Blouse stitching saade teen sau, fall pico pachaas'), [
    { name: 'Blouse stitching', price: 350 }, { name: 'Fall pico', price: 50 },
  ]);
  assert.deepEqual(items('chai 10 rupaye samosa 15 aur coffee 20'), [
    { name: 'Chai', price: 10 }, { name: 'Samosa', price: 15 }, { name: 'Coffee', price: 20 },
  ]);
  assert.deepEqual(items('चावल 60 रुपये किलो और दाल 120 रुपये किलो'), [
    { name: 'चावल', price: 60, unit: 'kilo' }, { name: 'दाल', price: 120, unit: 'kilo' },
  ]);
});

test('reads opening hours with days, closed days and am/pm words', () => {
  const week = (open, close, closed = []) => Object.fromEntries(
    ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'].map((d) => [d, closed.includes(d) ? null : { open, close }]),
  );
  assert.deepEqual(hours('Monday se Saturday, subah das se raat nau, Sunday band'), week('10:00', '21:00', ['sun']));
  assert.deepEqual(hours('10 am to 9 pm, closed on Sunday'), week('10:00', '21:00', ['sun']));
  assert.deepEqual(hours('सोमवार से शनिवार सुबह 10 बजे से रात 9 बजे तक, रविवार बंद'), week('10:00', '21:00', ['sun']));
  assert.deepEqual(hours('roz saade nau se saade aath'), week('09:30', '20:30'));
  assert.deepEqual(hours('24 ghante khula'), week('00:00', '23:59'));
  assert.equal(hours('das baje'), null, 'one time is not enough: the call asks again');
});

test('splits the address into area and landmark', () => {
  assert.deepEqual(location('Gandhi Nagar, bus stand ke saamne'), {
    address: 'Gandhi Nagar, bus stand ke saamne', area: 'Gandhi Nagar', landmark: 'bus stand ke saamne',
  });
  assert.equal(location('Gandhi Nagar bus stand ke saamne').area, 'Gandhi Nagar');
  assert.equal(location('गांधी नगर बस स्टैंड के सामने').landmark, 'बस स्टैंड के सामने');
  assert.equal(location('meri dukaan MG Road par hai').address, 'MG Road');
});

test('understands changes on a later call', () => {
  const shop = { items: [{ name: 'Blouse stitching', price: 350 }, { name: 'Fall pico', price: 50 }] };
  const now = new Date('2026-11-27T10:00:00+05:30'); // a Friday
  assert.deepEqual(update('Sunday ko dukaan band rahegi', shop, now), { type: 'holiday', date: '2026-11-29' });
  assert.deepEqual(update('kal chhutti hai', shop, now), { type: 'holiday', date: '2026-11-28' });
  assert.deepEqual(update('har Sunday band', shop, now), { type: 'weekly_closed', day: 'sun' });
  assert.deepEqual(update('naya item add karo, 40 rupaye ka', shop, now), { type: 'add_item', items: [] });
  assert.deepEqual(update('naya item add karo, saree fall 40 rupaye ka', shop, now), {
    type: 'add_item', items: [{ name: 'Saree fall', price: 40 }],
  });
  assert.deepEqual(update('blouse stitching ka daam 300 kar do', shop, now), { type: 'price', name: 'Blouse stitching', price: 300 });
  assert.deepEqual(update('fall pico hata do', shop, now), { type: 'remove_item', name: 'Fall pico' });
  assert.equal(update('timing badlo, subah 9 se raat 8', shop, now).hours.mon.close, '20:00');
  assert.equal(update('hello', shop, now), null);
});

test('knows which part to change after the summary', () => {
  assert.equal(field('naam galat hai'), 'name');
  assert.equal(field('timing badalna hai'), 'hours');
  assert.equal(field('pata'), 'location');
});

test('reads numbers said in Tamil, Telugu, Kannada, Bengali and Marathi', () => {
  assert.deepEqual(value('முந்நூற்று ஐம்பது'), [350]);
  assert.deepEqual(value('మూడు వందల యాభై'), [350]);
  assert.deepEqual(value('ಮುನ್ನೂರ ಐವತ್ತು'), [350]);
  assert.deepEqual(value('সাড়ে তিনশো'), [350]);
  assert.deepEqual(value('দেড়শো'), [150]);
  assert.deepEqual(value('साडे तीनशे'), [350]);
  assert.deepEqual(value('दीडशे'), [150]);
});

test('reads opening hours in five more languages, including joined words', () => {
  const sixDays = (h) => ['mon', 'tue', 'wed', 'thu', 'fri', 'sat'].every((d) => h[d]?.open === '10:00' && h[d]?.close === '21:00') && h.sun === null;
  for (const t of [
    'திங்கள் முதல் சனி வரை காலை 10 மணி முதல் இரவு 9 மணி வரை, ஞாயிறு விடுமுறை',
    'సోమవారం నుండి శనివారం వరకు ఉదయం 10 గంటల నుండి రాత్రి 9 గంటల వరకు, ఆదివారం సెలవు',
    'ಸೋಮವಾರದಿಂದ ಶನಿವಾರದವರೆಗೆ ಬೆಳಿಗ್ಗೆ 10 ಗಂಟೆಯಿಂದ ರಾತ್ರಿ 9 ಗಂಟೆಯವರೆಗೆ, ಭಾನುವಾರ ರಜೆ',
    'সোমবার থেকে শনিবার সকাল দশটা থেকে রাত নটা, রবিবার বন্ধ',
    'सोमवार ते शनिवार सकाळी दहा ते रात्री नऊ, रविवारी बंद',
  ]) assert.ok(sixDays(hours(t)), t);
});

test('reads names, items, kind of shop and address in five more languages', () => {
  assert.equal(shopName('எங்கள் கடையின் பெயர் லட்சுமி டெய்லர்ஸ்'), 'லட்சுமி டெய்லர்ஸ்');
  assert.equal(shopName('మా షాప్ పేరు లక్ష్మి టైలర్స్'), 'లక్ష్మి టైలర్స్');
  assert.equal(shopName('ನಮ್ಮ ಅಂಗಡಿಯ ಹೆಸರು ಲಕ್ಷ್ಮಿ ಟೈಲರ್ಸ್'), 'ಲಕ್ಷ್ಮಿ ಟೈಲರ್ಸ್');
  assert.equal(shopName('আমার দোকানের নাম লক্ষ্মী টেইলার্স'), 'লক্ষ্মী টেইলার্স');
  assert.equal(shopName('माझ्या दुकानाचं नाव लक्ष्मी टेलर्स आहे'), 'लक्ष्मी टेलर्स');
  assert.deepEqual(items('టీ పది రూపాయలు, కాఫీ పదిహేను రూపాయలు'), [{ name: 'టీ', price: 10 }, { name: 'కాఫీ', price: 15 }]);
  assert.deepEqual(items('চা দশ টাকা, কফি পনেরো টাকা'), [{ name: 'চা', price: 10 }, { name: 'কফি', price: 15 }]);
  assert.equal(category('মুদির দোকান'), 'kirana');
  assert.equal(category('மளிகைக் கடை'), 'kirana');
  assert.equal(location('గాంధీ నగర్ బస్ స్టాండ్ దగ్గర').area, 'గాంధీ నగర్');
  assert.equal(location('ಗಾಂಧಿ ನಗರ ಬಸ್ ಸ್ಟ್ಯಾಂಡ್ ಹತ್ತಿರ').landmark, 'ಬಸ್ ಸ್ಟ್ಯಾಂಡ್ ಹತ್ತಿರ');
  for (const t of ['ஆமா', 'అవునండి', 'ಹೌದು', 'হ্যাঁ', 'हो']) assert.equal(yesNo(t), 'yes', t);
  for (const t of ['தப்பு', 'లేదండి', 'ಇಲ್ಲ', 'না', 'नाही']) assert.equal(yesNo(t), 'no', t);
  const now = new Date('2026-11-27T10:00:00+05:30');
  assert.deepEqual(update('रविवारी दुकान बंद', {}, now), { type: 'holiday', date: '2026-11-29' });
});

test('hears "say it again", "I don\'t understand" and "read my website" in seven languages', () => {
  for (const t of ['phir se boliye', 'kya?', 'say that again please', 'మళ్ళీ చెప్పండి', 'ಮತ್ತೆ ಹೇಳಿ', 'আবার বলুন', 'पुन्हा सांगा', 'மறுபடியும் சொல்லுங்க']) {
    assert.equal(isRepeat(t), true, t);
  }
  for (const t of ['Lakshmi Tailors', 'phir se fashion house']) assert.equal(isRepeat(t), false, t);
  for (const t of ['samajh nahi aaya', 'what do you mean', 'புரியல', 'అర్థం కాలేదు', 'বুঝলাম না', 'समजलं नाही']) {
    assert.equal(isHelp(t), true, t);
  }
  assert.equal(isHelp('nahi'), false);
  for (const t of ['meri website sunao', 'read my website', 'என் வலைத்தளத்தைப் படியுங்கள்', 'నా వెబ్‌సైట్ చదవండి', 'আমার ওয়েবসাইট পড়ে শোনান', 'माझी वेबसाइट वाचून दाखवा']) {
    assert.equal(wantsSite(t), true, t);
  }
  assert.equal(wantsSite('website mein naya item add karo'), false);
});

test('makes web addresses from shop names in any Indian script', () => {
  assert.equal(slugify('लक्ष्मी टेलर्स', '9845012345'), 'lakshmi-telars');
  assert.equal(slugify('లక్ష్మి టైలర్స్', '9845012345'), 'lakshmi-tailars');
  assert.equal(slugify('शर्मा जनरल स्टोर', '9845012345'), 'sharma-janaral-stor');
  assert.equal(slugify('Sharma General Store', '9845012345'), 'sharma-general-store');
  assert.equal(slugify('!!', '9845012345'), 'shop-2345');
});

test('a shop website reads in all 23 languages: labels, shop types, hours and dates', async () => {
  const { SITE_LANGUAGES } = await import('../lib/call/languages.js');
  const { LABELS } = await import('../lib/call/site.js');
  const { categoryLabel, hoursName, dateName } = await import('../lib/call/script.js');
  assert.equal(SITE_LANGUAGES.length, 23);
  const hours = { sun: null, mon: { open: '10:00', close: '21:00' }, tue: null, wed: null, thu: null, fri: null, sat: null };
  for (const { code } of SITE_LANGUAGES) {
    for (const key of Object.keys(LABELS.en)) assert.ok(LABELS[code]?.[key] !== undefined, `${code} label ${key}`);
    for (const cat of ['kirana', 'tailor', 'salon', 'mechanic', 'tiffin', 'other']) {
      assert.ok(categoryLabel(cat, code), `${code} ${cat}`);
      if (code !== 'en') assert.notEqual(categoryLabel(cat, code), categoryLabel(cat, 'en'), `${code} ${cat} is translated`);
    }
    const h = hoursName(hours, code);
    assert.ok(h && !h.includes('{'), `${code} hours: ${h}`);
    if (code !== 'en') {
      assert.doesNotMatch(h, /Monday|Sunday|\bam\b|\bpm\b/, `${code} hours are not in English: ${h}`);
      assert.doesNotMatch(dateName('2026-11-29', code), /Sunday|November/, `${code} date`);
    }
  }
});
