// The sample shop shown on the landing page. Its words are as the owner would say them;
// the labels, days and hours change with the language a visitor picks.
export const SAMPLE_SHOP = {
  phone: '9000000001',
  language: 'hi',
  name: 'Lakshmi Tailors',
  category: 'tailor',
  items: [
    { name: 'Blouse stitching', price: 300 },
    { name: 'Fall pico', price: 50 },
    { name: 'Saree fall', price: 40 },
  ],
  hours: {
    sun: null,
    mon: { open: '10:00', close: '21:00' },
    tue: { open: '10:00', close: '21:00' },
    wed: { open: '10:00', close: '21:00' },
    thu: { open: '10:00', close: '21:00' },
    fri: { open: '10:00', close: '21:00' },
    sat: { open: '10:00', close: '21:00' },
  },
  holidays: [],
  location: { address: 'Gandhi Nagar, bus stand ke saamne, Madurai', area: 'Gandhi Nagar', landmark: 'bus stand ke saamne' },
  whatsapp: '9000000001',
  missing: [],
};
