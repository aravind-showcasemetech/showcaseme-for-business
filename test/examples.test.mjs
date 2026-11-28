// The sample shops on the landing page and /examples/<id>: each one must draw a complete website
// in its owner's language, with nothing falling back to English.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { EXAMPLES, EXAMPLE } from '../lib/call/examples.js';
import { CATEGORY_LABELS, SUPPORTED, hoursName } from '../lib/call/script.js';
import { labels } from '../lib/call/site.js';
import { slugify } from '../lib/call/shop.js';

test('sample shops are complete and distinct', () => {
  assert.equal(EXAMPLES.length, 6);
  assert.equal(Object.keys(EXAMPLE).length, EXAMPLES.length, 'ids are unique');
  assert.equal(new Set(EXAMPLES.map((e) => e.shop.phone)).size, EXAMPLES.length, 'phones are unique');
  assert.equal(new Set(EXAMPLES.map((e) => e.shop.language)).size, EXAMPLES.length, 'one language each');
  for (const { id, city, shop } of EXAMPLES) {
    assert.match(id, /^[a-z0-9-]+$/);
    assert.ok(city);
    assert.ok(SUPPORTED.includes(shop.language), `${id}: owner language is one the call speaks`);
    assert.ok(CATEGORY_LABELS[shop.category], `${id}: known category`);
    assert.ok(shop.items.length >= 3 && shop.items.every((x) => x.name && x.price > 0), `${id}: priced items`);
    assert.ok(shop.location.address && shop.whatsapp && shop.missing.length === 0, `${id}: nothing missing`);
    assert.ok(hoursName(shop.hours, shop.language), `${id}: hours read out`);
    assert.ok(slugify(shop.name, shop.phone), `${id}: name makes a slug`);
  }
});

test('sample shops show units in the owner language, not English', () => {
  const english = labels('en').perUnit;
  for (const { id, shop } of EXAMPLES) {
    const units = labels(shop.language).perUnit;
    for (const { unit } of shop.items.filter((x) => x.unit)) {
      assert.ok(units[unit], `${id}: has a label for ${unit}`);
      if (shop.language !== 'en') assert.notEqual(units[unit], english[unit], `${id}: ${unit} is translated`);
    }
  }
});

test('sample shops never use the phone numbers of the sample calls', () => {
  const callPhones = ['9000000001', '9000000002', '9000000003'];
  for (const { shop } of EXAMPLES) assert.ok(!callPhones.includes(shop.phone));
});

test('every site language labels price units itself', async () => {
  const { SITE_LANGUAGES } = await import('../lib/call/languages.js');
  const english = labels('en').perUnit;
  for (const { code } of SITE_LANGUAGES.filter((l) => l.code !== 'en')) {
    const units = labels(code).perUnit;
    for (const unit of Object.keys(english)) assert.notEqual(units[unit], english[unit], `${code}: ${unit}`);
  }
});
