'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const I = require('../i18n.js');
const C = require('../core.js');

const langs = Object.keys(I.LANGS);
const en = I.STRINGS.en;
const holes = (v) => (typeof v === 'object' ? Object.values(v).join(' ') : v).match(/\{\w+\}/g) || [];

test('every language has every string, with the same placeholders', () => {
  for (const lang of langs) {
    const table = I.STRINGS[lang];
    assert.deepEqual(Object.keys(table).sort(), Object.keys(en).sort(), lang);
    for (const key of Object.keys(en)) {
      assert.equal(typeof table[key], typeof en[key], `${lang}.${key}`);
      const want = new Set(holes(en[key]).filter((h) => h !== '{n}'));
      const got = new Set(holes(table[key]).filter((h) => h !== '{n}'));
      assert.deepEqual([...got].sort(), [...want].sort(), `${lang}.${key}`);
      if (typeof en[key] === 'object') assert.ok(table[key].other, `${lang}.${key} needs an "other" form`);
    }
  }
});

test('Arabic plurals cover every form the language uses', () => {
  for (const [key, v] of Object.entries(I.STRINGS.ar)) {
    if (typeof v !== 'object') continue;
    for (const form of ['zero', 'one', 'two', 'few', 'many', 'other']) assert.ok(v[form], `ar.${key}.${form}`);
  }
});

test('plural forms follow each language', () => {
  assert.equal(I.t('en', 'inDays', { n: 1 }), 'in 1 day');
  assert.equal(I.t('en', 'turnsN', { n: 31 }), 'turns 31');
  assert.equal(I.t('fr', 'inDays', { n: 0 }), 'dans 0 jour');
  assert.equal(I.t('fr', 'yearsN', { n: 2 }), '2 ans');
  assert.equal(I.t('ar', 'inDays', { n: 2 }), 'بعد يومين');
  assert.equal(I.t('ar', 'inDays', { n: 5 }), 'بعد 5 أيام');
  assert.equal(I.t('ar', 'inDays', { n: 12 }), 'بعد 12 يومًا');
  assert.equal(I.t('ar', 'ideasN', { n: 1 }), 'فكرة واحدة');
  assert.equal(I.t('ar', 'turnsN', { n: 100 }), 'العمر 100 سنة');
});

test('missing keys fall back to English, then to the key itself', () => {
  assert.equal(I.t('xx', 'newIdea'), 'New gift idea');
  assert.equal(I.t('fr', 'no_such_key'), 'no_such_key');
  assert.equal(I.t('en', 'ofBirthday', { name: 'Lina' }), "Lina's birthday");
  assert.equal(I.t('ar', 'ofBirthday', { name: 'لينا' }), 'عيد ميلاد لينا');
});

test('language, currency and sample family suit the person', () => {
  assert.equal(I.detect(['ar-DZ', 'fr']), 'ar');
  assert.equal(I.detect(['de-DE', 'fr-CA']), 'fr');
  assert.equal(I.detect(['de']), 'en');
  assert.equal(I.currencyFor('ar'), 'DZD');
  for (const lang of langs) {
    assert.equal(I.samplePeople(lang).length, 4);
    assert.equal(I.sampleGifts(lang).length, 10);
    assert.ok(C.CURRENCIES.includes(I.currencyFor(lang)));
  }
  assert.notDeepEqual(I.samplePeople('ar'), I.samplePeople('en'));
});

test('every string the page asks for exists, and none is left unused', () => {
  const root = path.join(__dirname, '..');
  const app = fs.readFileSync(path.join(root, 'app.js'), 'utf8');
  const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  const used = new Set();
  for (const m of app.matchAll(/\bt\('([a-zA-Z0-9_]+)'(?!\s*\+)/g)) used.add(m[1]);
  for (const m of app.matchAll(/t\([^()]*\?\s*'(\w+)'\s*:\s*'(\w+)'/g)) { used.add(m[1]); used.add(m[2]); }
  for (const m of html.matchAll(/data-i18n(?:-title|-aria)?="(\w+)"/g)) used.add(m[1]);
  // Keys the app picks from a table or builds from a name.
  ['ofBirthday', 'ofAnniversary', 'ofGraduation', 'ofWedding', 'ofNewBaby', 'newOccasion', 'newPerson', 'newIdea'].forEach((k) => used.add(k));
  C.PRESETS.forEach((p) => used.add('preset_' + p.key));
  C.COLOURS.forEach((k) => used.add('colour_' + k));
  C.STATUSES.forEach((k) => used.add('status_' + k));
  ['open', 'idea', 'bought', 'wrapped', 'given', 'all'].forEach((k) => used.add('filter_' + k));
  ['none', 'ready', 'given'].forEach((k) => used.add('plan_' + k));
  ['greg', 'hijri', 'once'].forEach((k) => used.add('cal_' + k));
  ['system', 'light', 'dark'].forEach((k) => used.add('theme_' + k));
  for (let i = 1; i <= 12; i++) used.add('hm' + i);
  for (let i = 1; i <= 4; i++) used.add('pitch' + i);
  assert.deepEqual([...used].filter((k) => !(k in en)), [], 'strings that do not exist');
  assert.deepEqual(Object.keys(en).filter((k) => !used.has(k)), [], 'strings nobody uses');
});
