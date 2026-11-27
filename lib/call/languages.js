// Every language a shop's website can be read in: India's 22 scheduled languages and English.
// `intl` is the locale used for day and month names; `dir` is the writing direction.
// The call itself speaks the seven languages in script.js; customers can read any shop in all 23.

export const SITE_LANGUAGES = [
  { code: 'en', name: 'English', native: 'English', intl: 'en-IN', dir: 'ltr' },
  { code: 'hi', name: 'Hindi', native: 'हिन्दी', intl: 'hi-IN', dir: 'ltr' },
  { code: 'bn', name: 'Bengali', native: 'বাংলা', intl: 'bn-IN', dir: 'ltr' },
  { code: 'te', name: 'Telugu', native: 'తెలుగు', intl: 'te-IN', dir: 'ltr' },
  { code: 'mr', name: 'Marathi', native: 'मराठी', intl: 'mr-IN', dir: 'ltr' },
  { code: 'ta', name: 'Tamil', native: 'தமிழ்', intl: 'ta-IN', dir: 'ltr' },
  { code: 'ur', name: 'Urdu', native: 'اردو', intl: 'ur-IN', dir: 'rtl' },
  { code: 'gu', name: 'Gujarati', native: 'ગુજરાતી', intl: 'gu-IN', dir: 'ltr' },
  { code: 'kn', name: 'Kannada', native: 'ಕನ್ನಡ', intl: 'kn-IN', dir: 'ltr' },
  { code: 'or', name: 'Odia', native: 'ଓଡ଼ିଆ', intl: 'or-IN', dir: 'ltr' },
  { code: 'ml', name: 'Malayalam', native: 'മലയാളം', intl: 'ml-IN', dir: 'ltr' },
  { code: 'pa', name: 'Punjabi', native: 'ਪੰਜਾਬੀ', intl: 'pa-IN', dir: 'ltr' },
  { code: 'as', name: 'Assamese', native: 'অসমীয়া', intl: 'as-IN', dir: 'ltr' },
  { code: 'mai', name: 'Maithili', native: 'मैथिली', intl: 'mai-IN', dir: 'ltr' },
  { code: 'sat', name: 'Santali', native: 'ᱥᱟᱱᱛᱟᱲᱤ', intl: 'sat-Olck-IN', dir: 'ltr' },
  { code: 'ks', name: 'Kashmiri', native: 'کٲشُر', intl: 'ks-IN', dir: 'rtl' },
  { code: 'ne', name: 'Nepali', native: 'नेपाली', intl: 'ne-IN', dir: 'ltr' },
  { code: 'sd', name: 'Sindhi', native: 'سنڌي', intl: 'sd-Arab', dir: 'rtl' },
  { code: 'kok', name: 'Konkani', native: 'कोंकणी', intl: 'kok-IN', dir: 'ltr' },
  { code: 'doi', name: 'Dogri', native: 'डोगरी', intl: 'doi-IN', dir: 'ltr' },
  { code: 'mni', name: 'Manipuri', native: 'মৈতৈলোন্', intl: 'mni-IN', dir: 'ltr' },
  { code: 'brx', name: 'Bodo', native: 'बड़ो', intl: 'brx-IN', dir: 'ltr' },
  { code: 'sa', name: 'Sanskrit', native: 'संस्कृतम्', intl: 'sa-IN', dir: 'ltr' },
];

export const SITE_LANGUAGE = Object.fromEntries(SITE_LANGUAGES.map((l) => [l.code, l]));
export const isSiteLanguage = (code) => Object.hasOwn(SITE_LANGUAGE, code);
export const intlLocale = (code) => SITE_LANGUAGE[code]?.intl ?? `${code}-IN`;
export const textDir = (code) => SITE_LANGUAGE[code]?.dir ?? 'ltr';
