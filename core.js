/* Giftly core: dates in two calendars, what is coming up, gifts and money.
   No access to the page, so it can be tested in Node. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.GiftlyCore = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var DAY = 86400000;

  // Kinds of occasion. cal: 'greg' repeats every year on the same day,
  // 'hijri' repeats every year in the Islamic calendar, 'once' happens one time.
  var PRESETS = [
    { key: 'birthday', cal: 'greg', personal: true },
    { key: 'anniversary', cal: 'greg', personal: true },
    { key: 'eid_fitr', cal: 'hijri', month: 10, day: 1 },
    { key: 'eid_adha', cal: 'hijri', month: 12, day: 10 },
    { key: 'mawlid', cal: 'hijri', month: 3, day: 12 },
    { key: 'hijri_new_year', cal: 'hijri', month: 1, day: 1 },
    { key: 'yennayer', cal: 'greg', month: 1, day: 12 },
    { key: 'christmas', cal: 'greg', month: 12, day: 25 },
    { key: 'valentines', cal: 'greg', month: 2, day: 14 },
    { key: 'graduation', cal: 'once', personal: true },
    { key: 'wedding', cal: 'once', personal: true },
    { key: 'new_baby', cal: 'once', personal: true },
    { key: 'other', cal: 'greg' }
  ];
  var HOLIDAYS = PRESETS.filter(function (p) { return p.month && !p.personal; }).map(function (p) { return p.key; });
  var STATUSES = ['idea', 'bought', 'wrapped', 'given'];
  var COLOURS = ['rose', 'coral', 'amber', 'olive', 'teal', 'sky', 'indigo', 'plum'];
  var REMIND = [0, 1, 3, 7, 14, 30];
  var CURRENCIES = ['DZD', 'EUR', 'USD', 'GBP', 'CAD', 'MAD', 'TND', 'SAR', 'AED'];

  function preset(key) {
    for (var i = 0; i < PRESETS.length; i++) if (PRESETS[i].key === key) return PRESETS[i];
    return PRESETS[PRESETS.length - 1];
  }

  /* ---------- Plain dates as 'YYYY-MM-DD' ---------- */

  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function iso(y, m, d) { return y + '-' + pad(m) + '-' + pad(d); }
  function toDays(s) { var p = s.split('-'); return Math.round(Date.UTC(+p[0], +p[1] - 1, +p[2]) / DAY); }
  function fromDays(n) { var d = new Date(n * DAY); return iso(d.getUTCFullYear(), d.getUTCMonth() + 1, d.getUTCDate()); }
  function addDays(s, n) { return fromDays(toDays(s) + n); }
  function diffDays(a, b) { return toDays(b) - toDays(a); }
  function isLeap(y) { return (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0; }
  function daysInMonth(y, m) { return [31, isLeap(y) ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][m - 1]; }
  function localToday(now) {
    var d = now || new Date();
    return iso(d.getFullYear(), d.getMonth() + 1, d.getDate());
  }
  function isISO(s) {
    if (typeof s !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;
    var p = s.split('-').map(Number);
    return p[1] >= 1 && p[1] <= 12 && p[2] >= 1 && p[2] <= daysInMonth(p[0], p[1]);
  }
  function yearOf(s) { return +s.slice(0, 4); }
  function monthOf(s) { return +s.slice(5, 7); }

  /* ---------- Hijri calendar ----------
     Uses the browser's Umm al-Qura calendar when it has one, and the
     tabular Islamic calendar otherwise. Both can differ from the local
     moon sighting by a day or two, so the user can shift them. */

  function tabularToDays(y, m, d) {
    return d + Math.ceil(29.5 * (m - 1)) + (y - 1) * 354 + Math.floor((3 + 11 * y) / 30) - 492149;
  }
  function tabularFromDays(n) {
    var y = Math.floor((30 * (n + 492148) + 10646) / 10631);
    var m = Math.min(12, Math.ceil((n - 29 - tabularToDays(y, 1, 1)) / 29.5) + 1);
    if (m < 1) m = 1;
    var d = n - tabularToDays(y, m, 1) + 1;
    return { y: y, m: m, d: d };
  }

  var fmt = null, fmtTried = false;
  function umalqura() {
    if (!fmtTried) {
      fmtTried = true;
      try {
        var f = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura-nu-latn', { year: 'numeric', month: 'numeric', day: 'numeric', timeZone: 'UTC' });
        if (/^islamic/.test(f.resolvedOptions().calendar)) fmt = f;
      } catch (e) { fmt = null; }
    }
    return fmt;
  }
  var useTabular = false;
  function setTabular(on) { useTabular = !!on; }

  function hijriOfDays(n) {
    var f = !useTabular && umalqura();
    if (!f) return tabularFromDays(n);
    var out = {};
    f.formatToParts(new Date(n * DAY)).forEach(function (p) {
      if (p.type === 'year' || p.type === 'month' || p.type === 'day') out[p.type[0]] = parseInt(p.value, 10);
    });
    return { y: out.y, m: out.m, d: out.d };
  }

  // shift: days to add to the calendar date (local moon sighting).
  function toHijri(s, shift) { return hijriOfDays(toDays(s) - (shift || 0)); }

  function fromHijri(y, m, d, shift) {
    var guess = tabularToDays(y, m, Math.min(d, 30));
    var want = [y, m, d];
    function find(dd) {
      for (var k = 0; k <= 6; k++) {
        for (var s = -1; s <= 1; s += 2) {
          var n = guess + k * s;
          var h = hijriOfDays(n);
          if (h.y === want[0] && h.m === want[1] && h.d === dd) return n;
          if (k === 0) break;
        }
      }
      return null;
    }
    var n = find(d);
    if (n === null && d === 30) n = find(29); // a 29-day month: use its last day
    if (n === null) n = guess;
    return fromDays(n + (shift || 0));
  }

  /* ---------- When an occasion happens ---------- */

  function gregInYear(y, m, d) { return iso(y, m, Math.min(d, daysInMonth(y, m))); }

  // Every date the occasion falls on from a to b, both included.
  function occurrencesBetween(occ, a, b, shift) {
    var out = [];
    if (occ.cal === 'once') {
      if (isISO(occ.date) && occ.date >= a && occ.date <= b) out.push(occ.date);
      return out;
    }
    if (occ.cal === 'hijri') {
      var ya = toHijri(a, shift).y - 1, yb = toHijri(b, shift).y + 1;
      for (var hy = ya; hy <= yb; hy++) {
        var h = fromHijri(hy, occ.month, occ.day, shift);
        if (h >= a && h <= b && out.indexOf(h) < 0) out.push(h);
      }
      return out;
    }
    for (var y = yearOf(a); y <= yearOf(b); y++) {
      var g = gregInYear(y, occ.month, occ.day);
      if (g >= a && g <= b) out.push(g);
    }
    return out;
  }

  function nextOccurrence(occ, from, shift) {
    var list = occurrencesBetween(occ, from, addDays(from, 400), shift);
    return list.length ? list[0] : null;
  }

  function lastOccurrence(occ, before, shift) {
    var list = occurrencesBetween(occ, addDays(before, -400), addDays(before, -1), shift);
    return list.length ? list[list.length - 1] : null;
  }

  // How many years it marks on that date: the age on a birthday, the years
  // married on an anniversary. Null when no starting year was given.
  function yearsOn(occ, date, shift) {
    if (!occ.year || occ.cal === 'once') return null;
    var y = occ.cal === 'hijri' ? toHijri(date, shift).y : yearOf(date);
    var n = y - occ.year;
    return n > 0 ? n : null;
  }

  /* ---------- Gifts ---------- */

  function giftsFor(state, occId, date) {
    return state.gifts.filter(function (g) { return g.occasionId === occId && g.forDate === date; });
  }

  // Where the gift planning stands for one occasion.
  function planState(gifts) {
    var s = 'none';
    gifts.forEach(function (g) {
      if (g.status === 'given') s = 'given';
      else if ((g.status === 'bought' || g.status === 'wrapped') && s !== 'given') s = 'ready';
      else if (g.status === 'idea' && s === 'none') s = 'ideas';
    });
    return s;
  }

  function nextStatus(st) { var i = STATUSES.indexOf(st); return STATUSES[Math.min(STATUSES.length - 1, i + 1)]; }
  function isSpent(g) { return g.status === 'bought' || g.status === 'wrapped' || g.status === 'given'; }
  function price(g) { return typeof g.price === 'number' && isFinite(g.price) && g.price > 0 ? g.price : 0; }
  function sum(list) { return list.reduce(function (a, g) { return a + price(g); }, 0); }

  // Everything coming up in the next `days` days, nearest first.
  function upcoming(state, today, days, shift) {
    var end = addDays(today, days - 1);
    var out = [];
    state.occasions.forEach(function (occ) {
      occurrencesBetween(occ, today, end, shift).forEach(function (date) {
        var gifts = giftsFor(state, occ.id, date);
        var spent = sum(gifts.filter(isSpent));
        out.push({
          occ: occ, date: date, days: diffDays(today, date), gifts: gifts,
          plan: planState(gifts), spent: spent, planned: sum(gifts),
          years: yearsOn(occ, date, shift),
          over: occ.budget > 0 && spent > occ.budget
        });
      });
    });
    out.sort(function (a, b) { return a.date < b.date ? -1 : a.date > b.date ? 1 : a.occ.title < b.occ.title ? -1 : 1; });
    return out;
  }

  // Coming up inside its reminder window with nothing bought yet.
  function needsAttention(list) {
    return list.filter(function (e) {
      var r = typeof e.occ.remind === 'number' ? e.occ.remind : 7;
      return e.days <= r && (e.plan === 'none' || e.plan === 'ideas') && (e.occ.people || []).length > 0;
    });
  }

  function words(s) {
    return String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f\u064b-\u065f]/g, '')
      .replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه')
      .split(/[^\p{L}\p{N}]+/u).filter(function (w) { return w.length >= 3; });
  }

  // Gifts already given to this person that sound like the new one.
  function similarGiven(state, personId, title, exceptId) {
    var mine = words(title);
    if (!mine.length) return [];
    return state.gifts.filter(function (g) {
      if (g.id === exceptId || g.personId !== personId || g.status !== 'given') return false;
      var theirs = words(g.title);
      return mine.some(function (w) { return theirs.some(function (v) { return v === w || (w.length >= 5 && v.length >= 5 && (v.indexOf(w) === 0 || w.indexOf(v) === 0)); }); });
    });
  }

  // The year a gift's money belongs to.
  function giftYear(g) {
    var d = g.forDate || g.givenOn || g.boughtOn || g.createdAt;
    return d ? yearOf(d) : null;
  }

  function yearSummary(state, year) {
    var gifts = state.gifts.filter(function (g) { return giftYear(g) === year; });
    var spentGifts = gifts.filter(isSpent);
    var byPerson = {}, byMonth = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
    spentGifts.forEach(function (g) {
      byPerson[g.personId] = (byPerson[g.personId] || 0) + price(g);
      var d = g.forDate || g.givenOn || g.boughtOn || g.createdAt;
      byMonth[monthOf(d) - 1] += price(g);
    });
    var people = Object.keys(byPerson).map(function (id) { return { personId: id, total: byPerson[id] }; })
      .sort(function (a, b) { return b.total - a.total; });
    var spent = sum(spentGifts);
    var planned = sum(gifts.filter(function (g) { return g.status === 'idea'; }));
    var budget = state.settings.yearBudget > 0 ? state.settings.yearBudget : 0;
    return {
      year: year, spent: spent, planned: planned, budget: budget,
      left: budget ? budget - spent : null,
      given: gifts.filter(function (g) { return g.status === 'given'; }).length,
      bought: spentGifts.length, byPerson: people, byMonth: byMonth
    };
  }

  // Budgets of the occasions in a year compared with what was spent on them.
  function occasionBudgets(state, year, shift) {
    var out = [];
    state.occasions.forEach(function (occ) {
      occurrencesBetween(occ, iso(year, 1, 1), iso(year, 12, 31), shift).forEach(function (date) {
        var gifts = giftsFor(state, occ.id, date);
        var spent = sum(gifts.filter(isSpent));
        if (!occ.budget && !spent) return;
        out.push({ occ: occ, date: date, budget: occ.budget || 0, spent: spent, over: occ.budget > 0 && spent > occ.budget });
      });
    });
    return out.sort(function (a, b) { return a.date < b.date ? -1 : 1; });
  }

  /* ---------- Calendar file (.ics) ---------- */

  function icsEscape(s) { return String(s).replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n'); }
  function utf8Len(ch) { var c = ch.codePointAt(0); return c < 0x80 ? 1 : c < 0x800 ? 2 : c < 0x10000 ? 3 : 4; }
  function fold(line) {
    var out = [], cur = '', len = 0, max = 75;
    Array.from(line).forEach(function (ch) {
      var n = utf8Len(ch);
      if (len + n > max) { out.push(cur); cur = ' '; len = 1; max = 75; }
      cur += ch; len += n;
    });
    out.push(cur);
    return out.join('\r\n');
  }

  // label(occ, date) gives the event's title; remindText the alarm's text.
  function toICS(state, from, years, label, stamp, shift) {
    var to = addDays(from, Math.round(365.25 * years));
    var lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Giftly//Gift planner//EN', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH'];
    var dtstamp = (stamp || '2026-01-01').replace(/-/g, '') + 'T000000Z';
    state.occasions.forEach(function (occ) {
      occurrencesBetween(occ, from, to, shift).forEach(function (date) {
        var t = label(occ, date);
        lines.push('BEGIN:VEVENT', 'UID:' + occ.id + '-' + date.replace(/-/g, '') + '@giftly', 'DTSTAMP:' + dtstamp,
          'DTSTART;VALUE=DATE:' + date.replace(/-/g, ''), 'DTEND;VALUE=DATE:' + addDays(date, 1).replace(/-/g, ''),
          'SUMMARY:' + icsEscape(t), 'TRANSP:TRANSPARENT');
        var r = typeof occ.remind === 'number' ? occ.remind : 7;
        if (r > 0) lines.push('BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:' + icsEscape(t), 'TRIGGER:-P' + r + 'D', 'END:VALARM');
        lines.push('END:VEVENT');
      });
    });
    lines.push('END:VCALENDAR');
    return lines.map(fold).join('\r\n') + '\r\n';
  }

  /* ---------- Saved data ---------- */

  function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 8); }

  function emptyState() {
    return { version: 1, people: [], occasions: [], gifts: [], settings: { currency: 'DZD', yearBudget: 0, remind: 7, hijriShift: 0 } };
  }

  function num(v) { var n = typeof v === 'string' ? parseFloat(v.replace(',', '.')) : v; return typeof n === 'number' && isFinite(n) && n >= 0 ? n : 0; }
  function int(v, lo, hi, dflt) { var n = parseInt(v, 10); return isFinite(n) && n >= lo && n <= hi ? n : dflt; }
  function str(v, max) { return typeof v === 'string' ? v.slice(0, max || 200) : ''; }

  // Reads saved or imported data and drops anything that does not fit.
  function load(raw) {
    var s = emptyState();
    var d = raw;
    if (typeof raw === 'string') { try { d = JSON.parse(raw); } catch (e) { return s; } }
    if (!d || typeof d !== 'object') return s;
    var set = d.settings || {};
    s.settings.currency = CURRENCIES.indexOf(set.currency) >= 0 ? set.currency : 'DZD';
    s.settings.yearBudget = num(set.yearBudget);
    s.settings.remind = REMIND.indexOf(set.remind) >= 0 ? set.remind : 7;
    s.settings.hijriShift = int(set.hijriShift, -2, 2, 0);
    var ids = {};
    (Array.isArray(d.people) ? d.people : []).forEach(function (p) {
      if (!p || !str(p.name).trim() || !p.id || ids[p.id]) return;
      ids[p.id] = true;
      s.people.push({
        id: String(p.id), name: str(p.name, 60).trim(), relation: str(p.relation, 60),
        colour: COLOURS.indexOf(p.colour) >= 0 ? p.colour : COLOURS[s.people.length % COLOURS.length],
        likes: str(p.likes, 500), sizes: str(p.sizes, 200), notes: str(p.notes, 1000)
      });
    });
    var occIds = {};
    (Array.isArray(d.occasions) ? d.occasions : []).forEach(function (o) {
      if (!o || !o.id || occIds[o.id]) return;
      var cal = ['greg', 'hijri', 'once'].indexOf(o.cal) >= 0 ? o.cal : 'greg';
      var out = {
        id: String(o.id), kind: preset(o.kind).key, title: str(o.title, 80).trim(), cal: cal,
        people: (Array.isArray(o.people) ? o.people : []).filter(function (id) { return ids[id]; }),
        remind: REMIND.indexOf(o.remind) >= 0 ? o.remind : 7, budget: num(o.budget)
      };
      if (cal === 'once') { if (!isISO(o.date)) return; out.date = o.date; }
      else {
        out.month = int(o.month, 1, 12, 0); out.day = int(o.day, 1, cal === 'hijri' ? 30 : 31, 0);
        if (!out.month || !out.day) return;
        if (cal === 'greg' && out.day > daysInMonth(2024, out.month)) return;
        var y = int(o.year, 1, 3000, 0); if (y) out.year = y;
      }
      if (!out.title) return;
      occIds[o.id] = true;
      s.occasions.push(out);
    });
    var giftIds = {};
    (Array.isArray(d.gifts) ? d.gifts : []).forEach(function (g) {
      if (!g || !g.id || giftIds[g.id] || !ids[g.personId] || !str(g.title).trim()) return;
      giftIds[g.id] = true;
      var out = {
        id: String(g.id), personId: g.personId, title: str(g.title, 120).trim(),
        status: STATUSES.indexOf(g.status) >= 0 ? g.status : 'idea',
        price: num(g.price), where: str(g.where, 200), notes: str(g.notes, 1000),
        occasionId: occIds[g.occasionId] ? g.occasionId : null,
        forDate: occIds[g.occasionId] && isISO(g.forDate) ? g.forDate : null,
        createdAt: isISO(g.createdAt) ? g.createdAt : null
      };
      ['boughtOn', 'givenOn'].forEach(function (k) { if (isISO(g[k])) out[k] = g[k]; });
      s.gifts.push(out);
    });
    return s;
  }

  // Changing a gift's status, with the day it happened.
  function setStatus(g, status, today) {
    g.status = status;
    if (status === 'idea') { delete g.boughtOn; delete g.givenOn; }
    if ((status === 'bought' || status === 'wrapped') && !g.boughtOn) g.boughtOn = today;
    if (status === 'given') { if (!g.boughtOn) g.boughtOn = today; g.givenOn = g.forDate && g.forDate <= today ? g.forDate : today; }
    if (status !== 'given') delete g.givenOn;
    return g;
  }

  // Removing a person takes their gifts with them and their name off shared occasions.
  function removePerson(state, id) {
    state.people = state.people.filter(function (p) { return p.id !== id; });
    state.gifts = state.gifts.filter(function (g) { return g.personId !== id; });
    state.occasions = state.occasions.filter(function (o) {
      var had = o.people.indexOf(id) >= 0;
      o.people = o.people.filter(function (p) { return p !== id; });
      return !(had && preset(o.kind).personal && o.people.length === 0);
    });
    return state;
  }

  function removeOccasion(state, id) {
    state.occasions = state.occasions.filter(function (o) { return o.id !== id; });
    state.gifts.forEach(function (g) { if (g.occasionId === id) { g.occasionId = null; g.forDate = null; } });
    return state;
  }

  // The plain text of someone's gift ideas, to share or paste.
  function ideaListText(person, gifts, heading, fmtPrice) {
    var lines = [heading];
    gifts.filter(function (g) { return g.personId === person.id && g.status !== 'given'; }).forEach(function (g) {
      var bits = ['- ' + g.title];
      if (price(g)) bits.push(fmtPrice(g.price));
      if (g.where) bits.push(g.where);
      lines.push(bits.join(' · '));
    });
    return lines.join('\n');
  }

  return {
    PRESETS: PRESETS, HOLIDAYS: HOLIDAYS, STATUSES: STATUSES, COLOURS: COLOURS, REMIND: REMIND, CURRENCIES: CURRENCIES,
    preset: preset, iso: iso, addDays: addDays, diffDays: diffDays, daysInMonth: daysInMonth, localToday: localToday,
    isISO: isISO, yearOf: yearOf, monthOf: monthOf,
    toHijri: toHijri, fromHijri: fromHijri, setTabular: setTabular, tabularFromDays: tabularFromDays, tabularToDays: tabularToDays, toDays: toDays, fromDays: fromDays,
    occurrencesBetween: occurrencesBetween, nextOccurrence: nextOccurrence, lastOccurrence: lastOccurrence, yearsOn: yearsOn,
    giftsFor: giftsFor, planState: planState, nextStatus: nextStatus, isSpent: isSpent, price: price,
    upcoming: upcoming, needsAttention: needsAttention, similarGiven: similarGiven, giftYear: giftYear,
    yearSummary: yearSummary, occasionBudgets: occasionBudgets, toICS: toICS,
    uid: uid, emptyState: emptyState, load: load, setStatus: setStatus, removePerson: removePerson, removeOccasion: removeOccasion,
    ideaListText: ideaListText
  };
});
