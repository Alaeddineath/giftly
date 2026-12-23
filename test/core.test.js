'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const C = require('../core.js');

const occ = (o) => Object.assign({ id: 'o' + Math.random(), kind: 'other', title: 'X', people: [], remind: 7, budget: 0 }, o);
function state(extra) {
  const s = C.emptyState();
  s.people = [{ id: 'p1', name: 'Lina', colour: 'rose' }, { id: 'p2', name: 'Sami', colour: 'teal' }];
  return Object.assign(s, extra || {});
}

test('plain dates add, subtract and know leap years', () => {
  assert.equal(C.addDays('2026-12-31', 1), '2027-01-01');
  assert.equal(C.addDays('2028-03-01', -1), '2028-02-29');
  assert.equal(C.diffDays('2026-12-23', '2027-01-12'), 20);
  assert.equal(C.daysInMonth(2027, 2), 28);
  assert.ok(C.isISO('2028-02-29'));
  assert.ok(!C.isISO('2027-02-29'));
  assert.ok(!C.isISO('2026-13-01'));
  assert.equal(C.localToday(new Date(2026, 11, 23, 23, 59)), '2026-12-23');
});

test('Hijri dates follow the Umm al-Qura calendar', () => {
  assert.deepEqual(C.toHijri('2026-12-23'), { y: 1448, m: 7, d: 14 });
  assert.equal(C.fromHijri(1448, 10, 1), '2027-03-09'); // Eid al-Fitr 1448
  assert.equal(C.fromHijri(1447, 12, 10), '2026-05-27'); // Eid al-Adha 1447
});

test('Hijri dates go both ways for every day of twelve years', () => {
  for (let n = C.toDays('2020-01-01'); n < C.toDays('2032-01-01'); n++) {
    const s = C.fromDays(n);
    const h = C.toHijri(s);
    assert.equal(C.fromHijri(h.y, h.m, h.d), s);
  }
});

test('without a built-in Islamic calendar, the arithmetic one stays within a day or two', () => {
  C.setTabular(true);
  try {
    for (let n = C.toDays('2000-01-01'); n < C.toDays('2040-01-01'); n += 3) {
      const s = C.fromDays(n);
      const h = C.toHijri(s);
      assert.ok(h.d >= 1 && h.d <= 30 && h.m >= 1 && h.m <= 12);
      assert.equal(C.fromHijri(h.y, h.m, h.d), s);
    }
    assert.ok(Math.abs(C.diffDays('2027-03-09', C.fromHijri(1448, 10, 1))) <= 2);
  } finally { C.setTabular(false); }
});

test('a day-30 Hijri occasion falls on the 29th in a shorter month', () => {
  for (let m = 1; m <= 12; m++) {
    const d = C.fromHijri(1448, m, 30);
    const h = C.toHijri(d);
    assert.equal(h.y, 1448);
    assert.equal(h.m, m);
    assert.ok(h.d === 30 || h.d === 29);
  }
});

test('the local moon sighting can move Hijri dates by a day', () => {
  const eid = occ({ cal: 'hijri', month: 10, day: 1 });
  assert.equal(C.nextOccurrence(eid, '2026-12-23', 0), '2027-03-09');
  assert.equal(C.nextOccurrence(eid, '2026-12-23', 1), '2027-03-10');
  assert.deepEqual(C.toHijri('2027-03-10', 1), { y: 1448, m: 10, d: 1 });
});

test('yearly dates come round again, and 29 February falls on the 28th in other years', () => {
  const bday = occ({ cal: 'greg', month: 1, day: 5 });
  assert.equal(C.nextOccurrence(bday, '2026-12-23'), '2027-01-05');
  assert.equal(C.nextOccurrence(bday, '2027-01-05'), '2027-01-05');
  assert.equal(C.lastOccurrence(bday, '2027-01-05'), '2026-01-05');
  const leap = occ({ cal: 'greg', month: 2, day: 29 });
  assert.equal(C.nextOccurrence(leap, '2026-12-23'), '2027-02-28');
  assert.equal(C.nextOccurrence(leap, '2027-03-01'), '2028-02-29');
  const once = occ({ cal: 'once', date: '2027-06-20' });
  assert.equal(C.nextOccurrence(once, '2026-12-23'), '2027-06-20');
  assert.equal(C.nextOccurrence(once, '2027-06-21'), null);
});

test('Hijri occasions come about eleven days earlier each year', () => {
  const eid = occ({ cal: 'hijri', month: 12, day: 10 });
  const list = C.occurrencesBetween(eid, '2026-01-01', '2029-12-31');
  assert.equal(list.length, 4);
  for (let i = 1; i < list.length; i++) {
    const gap = C.diffDays(list[i - 1], list[i]);
    assert.ok(gap >= 353 && gap <= 356, String(gap));
  }
});

test('ages and anniversaries count the years, in either calendar', () => {
  const bday = occ({ cal: 'greg', month: 3, day: 2, year: 1996 });
  assert.equal(C.yearsOn(bday, '2027-03-02'), 31);
  assert.equal(C.yearsOn(occ({ cal: 'greg', month: 3, day: 2 }), '2027-03-02'), null);
  const hb = occ({ cal: 'hijri', month: 10, day: 1, year: 1440 });
  assert.equal(C.yearsOn(hb, '2027-03-09'), 8);
});

test('the coming-up list is in date order and says how the gifts stand', () => {
  const s = state({
    occasions: [
      occ({ id: 'a', title: 'Lina', cal: 'greg', month: 1, day: 5, people: ['p1'], remind: 14, budget: 3000 }),
      occ({ id: 'b', title: 'Sami', cal: 'greg', month: 12, day: 24, people: ['p2'], remind: 3 }),
      occ({ id: 'c', title: 'Later', cal: 'greg', month: 6, day: 1, people: ['p2'] })
    ],
    gifts: [
      { id: 'g1', personId: 'p1', title: 'Scarf', status: 'bought', price: 3500, occasionId: 'a', forDate: '2027-01-05' },
      { id: 'g2', personId: 'p1', title: 'Book', status: 'idea', price: 1200, occasionId: 'a', forDate: '2027-01-05' }
    ]
  });
  const list = C.upcoming(s, '2026-12-23', 60);
  assert.deepEqual(list.map((e) => e.occ.id), ['b', 'a']);
  assert.equal(list[0].days, 1);
  assert.equal(list[0].plan, 'none');
  assert.equal(list[1].plan, 'ready');
  assert.equal(list[1].spent, 3500);
  assert.equal(list[1].planned, 4700);
  assert.ok(list[1].over);
  assert.deepEqual(C.needsAttention(list).map((e) => e.occ.id), ['b']);
});

test('plan state: given beats bought beats ideas', () => {
  assert.equal(C.planState([]), 'none');
  assert.equal(C.planState([{ status: 'idea' }]), 'ideas');
  assert.equal(C.planState([{ status: 'idea' }, { status: 'wrapped' }]), 'ready');
  assert.equal(C.planState([{ status: 'given' }, { status: 'idea' }]), 'given');
  assert.equal(C.nextStatus('idea'), 'bought');
  assert.equal(C.nextStatus('given'), 'given');
});

test('setting a status records when it was bought and given', () => {
  const g = { status: 'idea', forDate: '2027-01-05' };
  C.setStatus(g, 'bought', '2026-12-23');
  assert.equal(g.boughtOn, '2026-12-23');
  C.setStatus(g, 'given', '2027-01-06');
  assert.equal(g.givenOn, '2027-01-05');
  C.setStatus(g, 'idea', '2027-01-06');
  assert.equal(g.boughtOn, undefined);
  assert.equal(g.givenOn, undefined);
  const early = { status: 'idea', forDate: '2027-01-05' };
  C.setStatus(early, 'given', '2026-12-30');
  assert.equal(early.givenOn, '2026-12-30');
});

test('it warns about a gift that sounds like one already given', () => {
  const s = state({
    gifts: [
      { id: 'g1', personId: 'p1', title: 'Perfume (Chanel)', status: 'given', givenOn: '2025-01-05' },
      { id: 'g2', personId: 'p2', title: 'Perfume', status: 'given' },
      { id: 'g3', personId: 'p1', title: 'Écharpe en laine', status: 'given' },
      { id: 'g4', personId: 'p1', title: 'عطر فرنسي', status: 'given' },
      { id: 'g5', personId: 'p1', title: 'Board game', status: 'idea' }
    ]
  });
  assert.deepEqual(C.similarGiven(s, 'p1', 'a perfume').map((g) => g.id), ['g1']);
  assert.deepEqual(C.similarGiven(s, 'p1', 'echarpe rouge').map((g) => g.id), ['g3']);
  assert.deepEqual(C.similarGiven(s, 'p1', 'عطر').map((g) => g.id), ['g4']);
  assert.deepEqual(C.similarGiven(s, 'p1', 'board game'), []);
  assert.deepEqual(C.similarGiven(s, 'p1', 'perfumes').map((g) => g.id), ['g1']);
  assert.deepEqual(C.similarGiven(s, 'p1', 'Perfume', 'g1'), []);
});

test('the year summary adds up money spent by person and month, against the budget', () => {
  const s = state({
    gifts: [
      { id: 'g1', personId: 'p1', title: 'A', status: 'given', price: 2000, forDate: '2027-01-05' },
      { id: 'g2', personId: 'p2', title: 'B', status: 'bought', price: 5000, forDate: '2027-03-09' },
      { id: 'g3', personId: 'p2', title: 'C', status: 'idea', price: 800, forDate: '2027-03-09' },
      { id: 'g4', personId: 'p1', title: 'D', status: 'given', price: 900, givenOn: '2026-06-01' },
      { id: 'g5', personId: 'p1', title: 'E', status: 'wrapped', createdAt: '2027-07-01' }
    ]
  });
  s.settings.yearBudget = 6000;
  const y = C.yearSummary(s, 2027);
  assert.equal(y.spent, 7000);
  assert.equal(y.planned, 800);
  assert.equal(y.left, -1000);
  assert.equal(y.given, 1);
  assert.equal(y.bought, 3);
  assert.deepEqual(y.byPerson.map((p) => p.personId), ['p2', 'p1']);
  assert.equal(y.byMonth[0], 2000);
  assert.equal(y.byMonth[2], 5000);
  assert.equal(C.yearSummary(s, 2026).spent, 900);
});

test('occasion budgets show which occasions went over', () => {
  const s = state({
    occasions: [occ({ id: 'a', cal: 'greg', month: 1, day: 5, budget: 1000 }), occ({ id: 'b', cal: 'greg', month: 4, day: 1 })],
    gifts: [{ id: 'g1', personId: 'p1', title: 'A', status: 'given', price: 1500, occasionId: 'a', forDate: '2027-01-05' }]
  });
  const b = C.occasionBudgets(s, 2027);
  assert.equal(b.length, 1);
  assert.ok(b[0].over);
});

test('the calendar file has one event per date, with reminders, escaped and folded', () => {
  const s = state({
    occasions: [
      occ({ id: 'a', cal: 'greg', month: 1, day: 5, remind: 3, title: 'Lina, birthday; party' }),
      occ({ id: 'b', cal: 'hijri', month: 10, day: 1, remind: 0, title: 'عيد الفطر مع العائلة الكبيرة في بيت الجدة والجد والأعمام والأخوال' })
    ]
  });
  const ics = C.toICS(s, '2026-12-23', 2, (o) => o.title, '2026-12-23');
  assert.ok(ics.startsWith('BEGIN:VCALENDAR\r\n'));
  assert.equal((ics.match(/BEGIN:VEVENT/g) || []).length, 4);
  assert.ok(ics.includes('DTSTART;VALUE=DATE:20270105'));
  assert.ok(ics.includes('DTSTART;VALUE=DATE:20270309'));
  assert.ok(ics.includes('SUMMARY:Lina\\, birthday\\; party'));
  assert.equal((ics.match(/TRIGGER:-P3D/g) || []).length, 2);
  for (const line of ics.split('\r\n')) assert.ok(Buffer.byteLength(line) <= 75, line);
});

test('loading saved data keeps what fits and drops the rest', () => {
  const s = C.load({
    settings: { currency: 'XXX', yearBudget: '50000', remind: 5, hijriShift: 9 },
    people: [{ id: 'p1', name: ' Lina ', colour: 'nope' }, { id: 'p1', name: 'Dup' }, { name: 'No id' }],
    occasions: [
      { id: 'a', title: 'Lina', cal: 'greg', month: 2, day: 30, people: ['p1'] },
      { id: 'b', title: 'Lina', cal: 'greg', month: 2, day: 29, people: ['p1', 'ghost'], year: '1996' },
      { id: 'c', title: 'Trip', cal: 'once', date: '2027-02-30' },
      { id: 'd', title: 'Eid', cal: 'hijri', month: 10, day: 30, kind: 'eid_fitr' }
    ],
    gifts: [
      { id: 'g1', personId: 'p1', title: 'Scarf', status: 'weird', price: '12,5', occasionId: 'b', forDate: '2027-02-28' },
      { id: 'g2', personId: 'ghost', title: 'Lost' },
      { id: 'g3', personId: 'p1', title: 'Old', occasionId: 'a', forDate: '2027-02-28' }
    ]
  });
  assert.equal(s.settings.currency, 'DZD');
  assert.equal(s.settings.yearBudget, 50000);
  assert.equal(s.settings.remind, 7);
  assert.equal(s.settings.hijriShift, 0);
  assert.equal(s.people.length, 1);
  assert.equal(s.people[0].name, 'Lina');
  assert.ok(C.COLOURS.includes(s.people[0].colour));
  assert.deepEqual(s.occasions.map((o) => o.id), ['b', 'd']);
  assert.deepEqual(s.occasions[0].people, ['p1']);
  assert.equal(s.occasions[0].year, 1996);
  assert.equal(s.gifts.length, 2);
  assert.equal(s.gifts[0].status, 'idea');
  assert.equal(s.gifts[0].price, 12.5);
  assert.equal(s.gifts[1].occasionId, null);
  assert.deepEqual(C.load('not json'), C.emptyState());
});

test('removing someone removes their gifts and their own occasions, but keeps shared ones', () => {
  const s = state({
    occasions: [
      occ({ id: 'a', kind: 'birthday', cal: 'greg', month: 1, day: 5, people: ['p1'] }),
      occ({ id: 'b', kind: 'eid_fitr', cal: 'hijri', month: 10, day: 1, people: ['p1'] }),
      occ({ id: 'c', kind: 'anniversary', cal: 'greg', month: 5, day: 5, people: ['p1', 'p2'] })
    ],
    gifts: [{ id: 'g1', personId: 'p1', title: 'A', status: 'idea' }, { id: 'g2', personId: 'p2', title: 'B', status: 'idea', occasionId: 'c', forDate: '2027-05-05' }]
  });
  C.removePerson(s, 'p1');
  assert.deepEqual(s.occasions.map((o) => o.id), ['b', 'c']);
  assert.deepEqual(s.occasions[0].people, []);
  assert.deepEqual(s.gifts.map((g) => g.id), ['g2']);
  C.removeOccasion(s, 'c');
  assert.equal(s.gifts[0].occasionId, null);
  assert.equal(s.gifts[0].forDate, null);
});

test('an idea list can be shared as plain text, without gifts already given', () => {
  const text = C.ideaListText({ id: 'p1' }, [
    { personId: 'p1', title: 'Scarf', status: 'idea', price: 2500, where: 'Market' },
    { personId: 'p1', title: 'Book', status: 'given' },
    { personId: 'p2', title: 'Pen', status: 'idea' }
  ], 'Ideas for Lina', (n) => n + ' DA');
  assert.equal(text, 'Ideas for Lina\n- Scarf · 2500 DA · Market');
});
