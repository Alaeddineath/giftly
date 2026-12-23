/* Giftly: the screens, dialogs and storage. */
(function () {
  'use strict';

  var C = window.GiftlyCore, I = window.GiftlyI18n;
  var KEY = 'giftly.data', PKEY = 'giftly.prefs';
  var state, prefs, undoSnap = null, toastTimer = null, moneyYear = null, ideaFilter = 'open', ideaPerson = '';
  var view = document.getElementById('view');

  /* ---------- Basics ---------- */

  function t(key, vars) { return I.t(prefs.lang, key, vars); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function today() { return window.GIFTLY_TODAY || C.localToday(); }
  function shift() { return state.settings.hijriShift || 0; }
  function locale() { return I.LANGS[prefs.lang].locale; }
  function byId(list, id) { for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i]; return null; }
  function person(id) { return byId(state.people, id); }
  function occasion(id) { return byId(state.occasions, id); }

  function loadAll() {
    try { prefs = JSON.parse(localStorage.getItem(PKEY) || '{}') || {}; } catch (e) { prefs = {}; }
    if (!I.LANGS[prefs.lang]) prefs.lang = I.detect(navigator.languages || [navigator.language]);
    if (['system', 'light', 'dark'].indexOf(prefs.theme) < 0) prefs.theme = 'system';
    var raw = null;
    try { raw = localStorage.getItem(KEY); } catch (e) { raw = null; }
    state = raw ? C.load(raw) : null;
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { toast(t('saveFailed')); } }
  function savePrefs() { try { localStorage.setItem(PKEY, JSON.stringify(prefs)); } catch (e) { /* private mode */ } }

  // Every change goes through here, so it can be undone.
  function change(msg, fn) {
    var before = state.people.length || state.occasions.length || state.gifts.length ? JSON.stringify(state) : null;
    fn();
    save();
    render();
    toast(msg, before);
  }

  /* ---------- Formatting ---------- */

  var fmtCache = {};
  function dfmt(opts) {
    var k = locale() + JSON.stringify(opts);
    if (!fmtCache[k]) fmtCache[k] = new Intl.DateTimeFormat(locale(), Object.assign({ timeZone: 'UTC' }, opts));
    return fmtCache[k];
  }
  function asDate(s) { var p = s.split('-'); return new Date(Date.UTC(+p[0], +p[1] - 1, +p[2])); }
  function fmtLong(s) { return dfmt({ weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(asDate(s)); }
  function fmtMedium(s) { return dfmt({ day: 'numeric', month: 'long', year: 'numeric' }).format(asDate(s)); }
  function fmtDayMonth(s) { return dfmt({ day: 'numeric', month: 'long' }).format(asDate(s)); }
  function fmtWeekday(s) { return dfmt({ weekday: 'short' }).format(asDate(s)); }
  function fmtMonthYear(y, m) { return dfmt({ month: 'long', year: 'numeric' }).format(new Date(Date.UTC(y, m - 1, 1))); }
  function monthName(m) { return dfmt({ month: 'long' }).format(new Date(Date.UTC(2024, m - 1, 1))); }
  function monthShort(m) { return dfmt({ month: 'short' }).format(new Date(Date.UTC(2024, m - 1, 1))); }
  function fmtHijri(s) { var h = C.toHijri(s, shift()); return t('hijriDate', { d: h.d, month: t('hm' + h.m), y: h.y }); }
  function money(n) {
    var cur = state.settings.currency;
    try {
      return new Intl.NumberFormat(locale(), { style: 'currency', currency: cur, maximumFractionDigits: n % 1 ? 2 : 0, minimumFractionDigits: 0 }).format(n);
    } catch (e) { return n + ' ' + cur; }
  }
  function names(ids) {
    var list = ids.map(person).filter(Boolean).map(function (p) { return p.name; });
    if (!list.length) return '';
    try { return new Intl.ListFormat(locale(), { type: 'conjunction' }).format(list); } catch (e) { return list.join(', '); }
  }
  function when(days) {
    if (days === 0) return t('todayWord');
    if (days === 1) return t('tomorrow');
    if (days < 0) return t('daysAgo', { n: -days });
    if (days < 60) return t('inDays', { n: days });
    return t('inMonths', { n: Math.round(days / 30.4) });
  }
  var PERSONAL_TITLE = { birthday: 'ofBirthday', anniversary: 'ofAnniversary', graduation: 'ofGraduation', wedding: 'ofWedding', new_baby: 'ofNewBaby' };
  function occTitle(o) {
    if (o.title) return o.title;
    var who = names(o.people || []);
    if (PERSONAL_TITLE[o.kind] && who) {
      var s = t(PERSONAL_TITLE[o.kind], { name: who });
      return prefs.lang === 'fr' ? s.replace(/\bde (?=[aeiouyàâéèêëîïôûüh])/gi, 'd’') : s;
    }
    return t('preset_' + o.kind);
  }
  function yearsText(o, n) {
    if (n == null) return '';
    return o.kind === 'birthday' ? t('turnsN', { n: n }) : t('yearsN', { n: n });
  }
  function planBadge(plan, count) {
    var cls = { none: 'warn', ideas: 'soft', ready: 'good', given: 'done' }[plan];
    var text = plan === 'ideas' ? t('ideasN', { n: count }) : t('plan_' + plan);
    return '<span class="pill ' + cls + '">' + esc(text) + '</span>';
  }

  var GLYPH = {
    cake: '<path d="M5 20h14M6 20v-6a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v6M6 16c2 1.4 4-1.4 6 0s4 1.4 6 0M12 12V8M12 5.5a1.2 1.2 0 0 0 0-2.4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>',
    heart: '<path d="M12 19.5s-7-4.3-7-9.3A3.9 3.9 0 0 1 12 7.8a3.9 3.9 0 0 1 7 2.4c0 5-7 9.3-7 9.3z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>',
    moon: '<path d="M15.5 4.5a7.5 7.5 0 1 0 4 11.8 6 6 0 0 1-4-11.8z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M18.5 4.5l.5 1.4 1.4.5-1.4.5-.5 1.4-.5-1.4-1.4-.5 1.4-.5z" fill="currentColor"/>',
    star: '<path d="M12 4l2.3 4.8 5.2.7-3.8 3.6.9 5.2L12 15.8l-4.6 2.5.9-5.2-3.8-3.6 5.2-.7z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>',
    cap: '<path d="M3 9.5L12 5l9 4.5-9 4.5zM7 11.5v4c3 2 7 2 10 0v-4M21 9.5V14" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>',
    baby: '<circle cx="12" cy="10" r="5" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M10 10h.01M14 10h.01M10.5 12.3c.9.6 2.1.6 3 0M8 19c1-1.5 2.4-2 4-2s3 .5 4 2" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>',
    gift: '<path d="M4 10h16v3H4zM5.5 13h13v7h-13zM12 10v10M12 10c-1.5-3.5-5-4-5-1.8S10 10 12 10zm0 0c1.5-3.5 5-4 5-1.8S14 10 12 10z" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/>'
  };
  var KIND_GLYPH = { birthday: 'cake', anniversary: 'heart', valentines: 'heart', wedding: 'heart', eid_fitr: 'moon', eid_adha: 'moon', mawlid: 'moon', hijri_new_year: 'moon', yennayer: 'star', christmas: 'star', graduation: 'cap', new_baby: 'baby', other: 'gift' };
  function glyph(kind) { return '<svg viewBox="0 0 24 24" aria-hidden="true">' + GLYPH[KIND_GLYPH[kind] || 'gift'] + '</svg>'; }
  function avatar(p, size) {
    var letter = Array.from(p.name.trim())[0] || '?';
    return '<span class="avatar c-' + p.colour + (size ? ' ' + size : '') + '" aria-hidden="true">' + esc(letter.toUpperCase()) + '</span>';
  }
  function chip(p) { return '<a class="chip" href="#/person/' + encodeURIComponent(p.id) + '">' + avatar(p, 'xs') + esc(p.name) + '</a>'; }

  /* ---------- Shell ---------- */

  function applyLang() {
    var L = I.LANGS[prefs.lang];
    document.documentElement.lang = prefs.lang;
    document.documentElement.dir = L.dir;
    document.title = t('pageTitle');
    document.querySelectorAll('[data-i18n]').forEach(function (el) { el.textContent = t(el.dataset.i18n); });
    document.querySelectorAll('[data-i18n-title]').forEach(function (el) { el.title = t(el.dataset.i18nTitle); });
    document.querySelectorAll('[data-i18n-aria]').forEach(function (el) { el.setAttribute('aria-label', t(el.dataset.i18nAria)); });
    var sel = document.getElementById('lang');
    sel.innerHTML = Object.keys(I.LANGS).map(function (k) { return '<option value="' + k + '"' + (k === prefs.lang ? ' selected' : '') + '>' + I.LANGS[k].name + '</option>'; }).join('');
  }
  function applyTheme() {
    if (prefs.theme === 'system') delete document.documentElement.dataset.theme;
    else document.documentElement.dataset.theme = prefs.theme;
  }

  function route() {
    var h = (location.hash || '#/').slice(1).split('/').filter(Boolean);
    if (!h.length) return { name: 'upcoming' };
    if (h[0] === 'person' && h[1]) return { name: 'person', id: decodeURIComponent(h[1]) };
    if (['people', 'ideas', 'money'].indexOf(h[0]) >= 0) return { name: h[0] };
    return { name: 'upcoming' };
  }

  function render() {
    var r = route();
    if (r.name === 'person' && !person(r.id)) { location.hash = '#/people'; return; }
    document.querySelectorAll('.tabs a').forEach(function (a) {
      var on = a.dataset.route === r.name || (r.name === 'person' && a.dataset.route === 'people');
      if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });
    var empty = !state || (!state.people.length && !state.occasions.length);
    if (empty) { renderWelcome(); }
    else if (r.name === 'people') renderPeople();
    else if (r.name === 'person') renderPerson(r.id);
    else if (r.name === 'ideas') renderIdeas();
    else if (r.name === 'money') renderMoney();
    else renderUpcoming();
    var fab = document.getElementById('add-btn');
    var fabLabel = { upcoming: 'newOccasion', people: 'newPerson', person: 'newIdea', ideas: 'newIdea' }[r.name];
    fab.hidden = empty || !fabLabel;
    if (fabLabel) fab.querySelector('span').textContent = t(fabLabel);
    var badge = document.querySelector('.tabs .badge');
    var n = state ? C.needsAttention(C.upcoming(state, today(), 60, shift())).length : 0;
    badge.hidden = !n; badge.textContent = n;
  }

  function fabAction() {
    var r = route();
    if (r.name === 'people') openPersonForm();
    else if (r.name === 'person') openGiftForm({ personId: r.id });
    else if (r.name === 'ideas') openGiftForm({ personId: ideaPerson || undefined });
    else openOccasionForm();
  }

  /* ---------- Welcome ---------- */

  function renderWelcome() {
    view.innerHTML =
      '<section class="welcome">' +
      '<div class="welcome-art" aria-hidden="true"><svg viewBox="0 0 24 24">' + GLYPH.gift + '</svg></div>' +
      '<h1>' + esc(t('welcomeTitle')) + '</h1>' +
      '<p class="lead">' + esc(t('welcomeHint')) + '</p>' +
      '<ul class="pitch">' + [1, 2, 3, 4].map(function (n) { return '<li>' + esc(t('pitch' + n)) + '</li>'; }).join('') + '</ul>' +
      '<div class="row center"><button class="btn primary" type="button" data-act="start">' + esc(t('addFirstPerson')) + '</button>' +
      '<button class="btn" type="button" data-act="sample">' + esc(t('trySample')) + '</button></div>' +
      '<p class="fine">' + esc(t('privacyNote')) + '</p></section>';
  }

  /* ---------- Coming up ---------- */

  function renderUpcoming() {
    var list = C.upcoming(state, today(), 366, shift());
    var attention = C.needsAttention(list);
    var html = '<div class="page-head"><h1>' + esc(t('comingUp')) + '</h1><p class="sub">' + esc(fmtLong(today())) + ' · ' + esc(fmtHijri(today())) + '</p></div>';

    if (attention.length) {
      html += '<section class="alert" aria-labelledby="att-h"><h2 id="att-h">' + esc(t('needsGiftN', { n: attention.length })) + '</h2><ul>' +
        attention.map(function (e) {
          return '<li><button type="button" class="link" data-open="' + esc(e.occ.id) + '|' + e.date + '">' + esc(occTitle(e.occ)) + '</button> <span>' + esc(when(e.days)) + '</span></li>';
        }).join('') + '</ul></section>';
    }

    var month30 = list.filter(function (e) { return e.days < 30; }).length;
    var sum = C.yearSummary(state, C.yearOf(today()));
    html += '<div class="stats-row">' +
      stat(t('next30'), String(month30)) +
      stat(t('ideasSaved'), String(state.gifts.filter(function (g) { return g.status === 'idea'; }).length)) +
      stat(t('spentThisYear'), money(sum.spent), sum.budget ? t('ofBudget', { budget: money(sum.budget) }) : '') + '</div>';

    if (!list.length) html += '<p class="empty-note">' + esc(t('nothingComing')) + '</p>';
    var lastKey = '';
    html += '<ol class="timeline">';
    list.forEach(function (e) {
      var key = e.date.slice(0, 7);
      if (key !== lastKey) { html += '<li class="month-head"><h2>' + esc(fmtMonthYear(C.yearOf(e.date), C.monthOf(e.date))) + '</h2></li>'; lastKey = key; }
      html += upcomingRow(e);
    });
    html += '</ol>';

    var missing = C.HOLIDAYS.filter(function (k) { return !state.occasions.some(function (o) { return o.kind === k; }); });
    if (missing.length) {
      html += '<section class="suggest"><h2>' + esc(t('addHolidays')) + '</h2><div class="chips">' +
        missing.map(function (k) { return '<button type="button" class="chip-btn" data-holiday="' + k + '">' + glyph(k) + esc(t('preset_' + k)) + '</button>'; }).join('') +
        '</div></section>';
    }
    view.innerHTML = html;
  }

  function stat(label, value, sub) {
    return '<div class="stat"><span class="stat-v">' + esc(value) + '</span><span class="stat-l">' + esc(label) + '</span>' + (sub ? '<span class="stat-s">' + esc(sub) + '</span>' : '') + '</div>';
  }

  function upcomingRow(e) {
    var o = e.occ;
    var bits = [when(e.days)];
    if (e.years) bits.push(yearsText(o, e.years));
    bits.push(o.cal === 'hijri' ? fmtHijri(e.date) : '');
    var people = (o.people || []).map(person).filter(Boolean);
    var budget = o.budget ? '<span class="budget-mini' + (e.over ? ' over' : '') + '">' + esc(money(e.spent)) + ' / ' + esc(money(o.budget)) + '</span>' : '';
    return '<li class="event' + (e.days < 7 ? ' soon' : '') + '"><button type="button" class="event-btn" data-open="' + esc(o.id) + '|' + e.date + '">' +
      '<span class="date-block"><span class="d">' + esc(dfmt({ day: 'numeric' }).format(asDate(e.date))) + '</span><span class="w">' + esc(fmtWeekday(e.date)) + '</span></span>' +
      '<span class="kind k-' + o.kind + '">' + glyph(o.kind) + '</span>' +
      '<span class="event-main"><span class="event-title">' + esc(occTitle(o)) + '</span>' +
      '<span class="event-sub">' + esc(bits.filter(Boolean).join(' · ')) + '</span>' +
      (people.length > 1 || (people.length === 1 && !C.preset(o.kind).personal) ? '<span class="avatars">' + people.slice(0, 6).map(function (p) { return avatar(p, 'xs'); }).join('') + (people.length > 6 ? '<span class="more">+' + (people.length - 6) + '</span>' : '') + '</span>' : '') +
      '</span><span class="event-end">' + (people.length ? planBadge(e.plan, e.gifts.length) : '') + budget + '</span></button></li>';
  }

  /* ---------- One occasion on one date ---------- */

  function openOccurrence(occId, date) {
    var o = occasion(occId);
    if (!o) return;
    var gifts = C.giftsFor(state, o.id, date);
    var days = C.diffDays(today(), date);
    var yrs = C.yearsOn(o, date, shift());
    var people = o.people.map(person).filter(Boolean);
    var html = '<div class="occ-date"><span class="kind big k-' + o.kind + '">' + glyph(o.kind) + '</span><div>' +
      '<p class="big-date">' + esc(fmtLong(date)) + '</p><p class="muted">' + esc(fmtHijri(date)) + '</p>' +
      '<p><span class="pill soft">' + esc(when(days)) + '</span>' + (yrs ? ' <span class="pill soft">' + esc(yearsText(o, yrs)) + '</span>' : '') + '</p></div></div>';
    if (people.length) html += '<div class="chips">' + people.map(chip).join('') + '</div>';
    else html += '<p class="muted">' + esc(t('noPeopleYet')) + '</p>';

    if (o.budget) {
      var spent = gifts.filter(C.isSpent).reduce(function (a, g) { return a + C.price(g); }, 0);
      var pct = Math.min(100, Math.round(spent / o.budget * 100));
      html += '<div class="budget-bar' + (spent > o.budget ? ' over' : '') + '"><div class="bar"><span style="width:' + pct + '%"></span></div><p>' +
        esc(t('spentOfBudget', { spent: money(spent), budget: money(o.budget) })) + '</p></div>';
    }

    html += '<h3>' + esc(t('giftsThisTime')) + '</h3>';
    html += gifts.length ? '<ul class="gift-list">' + gifts.map(function (g) { return giftRow(g, people.length > 1); }).join('') + '</ul>' : '<p class="muted">' + esc(t('noGiftsYet')) + '</p>';
    if (people.length) html += '<button type="button" class="btn" data-act="add-gift" data-occ="' + esc(o.id) + '" data-date="' + date + '">' + esc(t('addGiftIdea')) + '</button>';

    var someday = state.gifts.filter(function (g) { return !g.occasionId && g.status !== 'given' && o.people.indexOf(g.personId) >= 0; });
    if (someday.length) {
      html += '<h3>' + esc(t('fromIdeaList')) + '</h3><ul class="gift-list">' + someday.map(function (g) {
        var p = person(g.personId);
        return '<li class="gift"><span class="gift-main"><span class="gift-title">' + esc(g.title) + '</span><span class="gift-sub">' + esc(p ? p.name : '') + (C.price(g) ? ' · ' + esc(money(g.price)) : '') + '</span></span>' +
          '<button type="button" class="btn small" data-use="' + esc(g.id) + '" data-occ="' + esc(o.id) + '" data-date="' + date + '">' + esc(t('useForThis')) + '</button></li>';
      }).join('') + '</ul>';
    }

    var before = state.gifts.filter(function (g) { return g.status === 'given' && o.people.indexOf(g.personId) >= 0 && g.forDate !== date; })
      .sort(function (a, b) { return (b.givenOn || '') < (a.givenOn || '') ? -1 : 1; }).slice(0, 5);
    if (before.length) {
      html += '<h3>' + esc(t('givenBefore')) + '</h3><ul class="history">' + before.map(function (g) {
        var p = person(g.personId);
        return '<li><span>' + esc(g.title) + '</span><span class="muted">' + esc((people.length > 1 && p ? p.name + ' · ' : '') + (g.givenOn ? C.yearOf(g.givenOn) : '')) + '</span></li>';
      }).join('') + '</ul>';
    }
    html += '<div class="dialog-foot"><button type="button" class="btn" data-act="edit-occ" data-occ="' + esc(o.id) + '">' + esc(t('editOccasion')) + '</button></div>';
    openDialog(occTitle(o), html);
    dialogContext = { type: 'occurrence', occId: occId, date: date };
  }

  function giftRow(g, showPerson) {
    var p = person(g.personId);
    var sub = [];
    if (showPerson && p) sub.push(p.name);
    if (C.price(g)) sub.push(money(g.price));
    if (g.where) sub.push(g.where);
    var next = C.nextStatus(g.status);
    return '<li class="gift s-' + g.status + '"><button type="button" class="status-btn" data-advance="' + esc(g.id) + '"' + (g.status === 'given' ? ' disabled' : '') +
      ' title="' + esc(g.status === 'given' ? t('status_given') : t('markAs', { status: t('status_' + next) })) + '"><span class="dot"></span>' + esc(t('status_' + g.status)) + '</button>' +
      '<button type="button" class="gift-main" data-gift="' + esc(g.id) + '"><span class="gift-title">' + esc(g.title) + '</span>' +
      (sub.length ? '<span class="gift-sub">' + esc(sub.join(' · ')) + '</span>' : '') + '</button></li>';
  }

  /* ---------- People ---------- */

  function nextFor(pid) {
    var best = null;
    state.occasions.forEach(function (o) {
      if (o.people.indexOf(pid) < 0) return;
      var d = C.nextOccurrence(o, today(), shift());
      if (d && (!best || d < best.date)) best = { occ: o, date: d };
    });
    return best;
  }

  function renderPeople() {
    var html = '<div class="page-head"><h1>' + esc(t('people')) + '</h1></div>';
    if (!state.people.length) html += '<p class="empty-note">' + esc(t('noPeople')) + '</p>';
    var rows = state.people.map(function (p) { return { p: p, next: nextFor(p.id) }; })
      .sort(function (a, b) { return (a.next ? a.next.date : '9') < (b.next ? b.next.date : '9') ? -1 : 1; });
    html += '<ul class="people-grid">' + rows.map(function (r) {
      var p = r.p;
      var ideas = state.gifts.filter(function (g) { return g.personId === p.id && g.status !== 'given'; }).length;
      var given = state.gifts.filter(function (g) { return g.personId === p.id && g.status === 'given'; }).length;
      return '<li><a class="person-card" href="#/person/' + encodeURIComponent(p.id) + '">' + avatar(p, 'lg') +
        '<span class="pc-name">' + esc(p.name) + '</span>' + (p.relation ? '<span class="pc-rel">' + esc(p.relation) + '</span>' : '') +
        '<span class="pc-next">' + (r.next ? esc(t(r.next.occ.kind === 'birthday' ? 'birthdayWhen' : 'nextWhen', { what: occTitle(r.next.occ), when: when(C.diffDays(today(), r.next.date)) })) : esc(t('noDates'))) + '</span>' +
        '<span class="pc-counts">' + esc(t('ideasN', { n: ideas })) + ' · ' + esc(t('givenN', { n: given })) + '</span></a></li>';
    }).join('') + '</ul>';
    view.innerHTML = html;
  }

  function renderPerson(id) {
    var p = person(id);
    var occs = state.occasions.filter(function (o) { return o.people.indexOf(id) >= 0; })
      .map(function (o) { return { o: o, date: C.nextOccurrence(o, today(), shift()) }; })
      .sort(function (a, b) { return (a.date || '9') < (b.date || '9') ? -1 : 1; });
    var open = state.gifts.filter(function (g) { return g.personId === id && g.status !== 'given'; });
    var given = state.gifts.filter(function (g) { return g.personId === id && g.status === 'given'; })
      .sort(function (a, b) { return (b.givenOn || '') < (a.givenOn || '') ? -1 : 1; });
    var html = '<div class="person-head">' + avatar(p, 'xl') + '<div><h1>' + esc(p.name) + '</h1>' + (p.relation ? '<p class="sub">' + esc(p.relation) + '</p>' : '') + '</div>' +
      '<div class="row end"><button type="button" class="btn small" data-act="edit-person" data-person="' + esc(id) + '">' + esc(t('edit')) + '</button>' +
      '<button type="button" class="btn small" data-act="share-ideas" data-person="' + esc(id) + '">' + esc(t('shareIdeas')) + '</button></div></div>';

    html += '<section class="card"><div class="card-head"><h2>' + esc(t('occasions')) + '</h2><button type="button" class="btn small" data-act="add-occ-for" data-person="' + esc(id) + '">' + esc(t('addOccasion')) + '</button></div>';
    html += occs.length ? '<ul class="occ-list">' + occs.map(function (r) {
      if (!r.date) {
        return '<li><button type="button" class="occ-row" data-editocc="' + esc(r.o.id) + '"><span class="kind k-' + r.o.kind + '">' + glyph(r.o.kind) + '</span><span class="event-main"><span class="event-title">' + esc(occTitle(r.o)) + '</span><span class="event-sub">' + esc(t('passed')) + '</span></span></button></li>';
      }
      var yrs = C.yearsOn(r.o, r.date, shift());
      return '<li><button type="button" class="occ-row" data-open="' + esc(r.o.id) + '|' + r.date + '"><span class="kind k-' + r.o.kind + '">' + glyph(r.o.kind) + '</span><span class="event-main"><span class="event-title">' + esc(occTitle(r.o)) + '</span>' +
        '<span class="event-sub">' + esc([fmtMedium(r.date), when(C.diffDays(today(), r.date)), yrs ? yearsText(r.o, yrs) : ''].filter(Boolean).join(' · ')) + '</span></span>' +
        planBadge(C.planState(C.giftsFor(state, r.o.id, r.date)), C.giftsFor(state, r.o.id, r.date).length) + '</button></li>';
    }).join('') + '</ul>' : '<p class="muted">' + esc(t('noDatesHint')) + '</p>';
    html += '</section>';

    html += '<section class="card"><div class="card-head"><h2>' + esc(t('ideasAndPlans')) + '</h2><button type="button" class="btn small" data-act="add-gift-for" data-person="' + esc(id) + '">' + esc(t('newIdea')) + '</button></div>';
    html += open.length ? '<ul class="gift-list">' + open.map(function (g) {
      return giftRow(g, false).replace('</button></li>', (g.occasionId && occasion(g.occasionId) ? '<span class="gift-for">' + esc(occTitle(occasion(g.occasionId))) + ' · ' + esc(fmtDayMonth(g.forDate)) + '</span>' : '<span class="gift-for">' + esc(t('someday')) + '</span>') + '</button></li>');
    }).join('') + '</ul>' : '<p class="muted">' + esc(t('noIdeasPerson')) + '</p>';
    html += '</section>';

    if (p.likes || p.sizes || p.notes) {
      html += '<section class="card"><h2>' + esc(t('about')) + '</h2><dl class="about">' +
        (p.likes ? '<dt>' + esc(t('likes')) + '</dt><dd>' + esc(p.likes) + '</dd>' : '') +
        (p.sizes ? '<dt>' + esc(t('sizes')) + '</dt><dd>' + esc(p.sizes) + '</dd>' : '') +
        (p.notes ? '<dt>' + esc(t('notes')) + '</dt><dd>' + esc(p.notes) + '</dd>' : '') + '</dl></section>';
    }

    html += '<section class="card"><h2>' + esc(t('givenHistory')) + '</h2>';
    if (!given.length) html += '<p class="muted">' + esc(t('noHistory')) + '</p>';
    else {
      var byYear = {};
      given.forEach(function (g) { var y = g.givenOn ? C.yearOf(g.givenOn) : '–'; (byYear[y] = byYear[y] || []).push(g); });
      Object.keys(byYear).sort().reverse().forEach(function (y) {
        html += '<h3 class="year-h">' + esc(y) + '</h3><ul class="history">' + byYear[y].map(function (g) {
          var o = g.occasionId && occasion(g.occasionId);
          return '<li><button type="button" class="link" data-gift="' + esc(g.id) + '">' + esc(g.title) + '</button><span class="muted">' + esc([o ? occTitle(o) : '', C.price(g) ? money(g.price) : ''].filter(Boolean).join(' · ')) + '</span></li>';
        }).join('') + '</ul>';
      });
    }
    html += '</section>';
    view.innerHTML = html;
  }

  /* ---------- Ideas ---------- */

  function renderIdeas() {
    var filters = ['open', 'idea', 'bought', 'wrapped', 'given', 'all'];
    var list = state.gifts.filter(function (g) {
      if (ideaPerson && g.personId !== ideaPerson) return false;
      if (ideaFilter === 'open') return g.status !== 'given';
      if (ideaFilter === 'all') return true;
      return g.status === ideaFilter;
    });
    var html = '<div class="page-head"><h1>' + esc(t('gifts')) + '</h1></div>' +
      '<div class="filters"><div class="seg" role="group" aria-label="' + esc(t('show')) + '">' + filters.map(function (f) {
        return '<button type="button" data-filter="' + f + '" aria-pressed="' + (f === ideaFilter) + '">' + esc(t('filter_' + f)) + '</button>';
      }).join('') + '</div>' +
      '<label class="inline"><span class="sr">' + esc(t('forWhom')) + '</span><select id="idea-person"><option value="">' + esc(t('everyone')) + '</option>' +
      state.people.map(function (p) { return '<option value="' + esc(p.id) + '"' + (p.id === ideaPerson ? ' selected' : '') + '>' + esc(p.name) + '</option>'; }).join('') + '</select></label></div>';
    if (!list.length) {
      html += '<p class="empty-note">' + esc(state.gifts.length ? t('noMatch') : t('noIdeas')) + '</p>';
    } else {
      var total = list.reduce(function (a, g) { return a + C.price(g); }, 0);
      html += '<p class="muted">' + esc(t('giftsN', { n: list.length })) + (total ? ' · ' + esc(money(total)) : '') + '</p>';
      state.people.forEach(function (p) {
        var mine = list.filter(function (g) { return g.personId === p.id; });
        if (!mine.length) return;
        html += '<section class="card"><h2 class="with-avatar">' + avatar(p, 'sm') + '<a href="#/person/' + encodeURIComponent(p.id) + '">' + esc(p.name) + '</a></h2><ul class="gift-list">' +
          mine.map(function (g) {
            var o = g.occasionId && occasion(g.occasionId);
            return giftRow(g, false).replace('</button></li>', '<span class="gift-for">' + esc(o ? occTitle(o) + ' · ' + fmtDayMonth(g.forDate) : t('someday')) + '</span></button></li>');
          }).join('') + '</ul></section>';
      });
    }
    view.innerHTML = html;
  }

  /* ---------- Money ---------- */

  function renderMoney() {
    if (!moneyYear) moneyYear = C.yearOf(today());
    var s = C.yearSummary(state, moneyYear);
    var html = '<div class="page-head row between"><h1>' + esc(t('money')) + '</h1><div class="year-nav">' +
      '<button type="button" class="icon-btn" data-year="-1" aria-label="' + esc(t('prevYear')) + '"><svg viewBox="0 0 24 24" class="flip" aria-hidden="true"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg></button>' +
      '<strong>' + moneyYear + '</strong>' +
      '<button type="button" class="icon-btn" data-year="1" aria-label="' + esc(t('nextYear')) + '"><svg viewBox="0 0 24 24" class="flip" aria-hidden="true"><path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg></button></div></div>';

    html += '<section class="card money-top">' + ring(s) + '<div class="money-figs">' +
      fig(t('spent'), money(s.spent)) + fig(t('stillPlanned'), money(s.planned)) +
      (s.budget ? fig(s.left >= 0 ? t('left') : t('overBy'), money(Math.abs(s.left)), s.left < 0 ? 'bad' : '') : '') +
      fig(t('giftsGiven'), String(s.given)) + '</div>' +
      '<form class="budget-form" id="budget-form"><label for="year-budget">' + esc(t('yearlyBudget')) + '</label><div class="row"><input id="year-budget" type="number" min="0" step="any" inputmode="decimal" value="' + (state.settings.yearBudget || '') + '" placeholder="' + esc(t('noBudget')) + '">' +
      '<button class="btn small" type="submit">' + esc(t('save')) + '</button></div></form></section>';

    html += '<section class="card"><h2>' + esc(t('byMonth')) + '</h2>' + monthChart(s.byMonth) + '</section>';

    html += '<section class="card"><h2>' + esc(t('byPerson')) + '</h2>';
    if (!s.byPerson.length) html += '<p class="muted">' + esc(t('nothingSpent')) + '</p>';
    else {
      var max = s.byPerson[0].total || 1;
      html += '<ul class="hbars">' + s.byPerson.map(function (r) {
        var p = person(r.personId);
        if (!p) return '';
        return '<li><span class="hb-name">' + avatar(p, 'xs') + esc(p.name) + '</span><span class="hb-bar"><span class="c-' + p.colour + '" style="width:' + Math.max(3, Math.round(r.total / max * 100)) + '%"></span></span><span class="hb-v">' + esc(money(r.total)) + '</span></li>';
      }).join('') + '</ul>';
    }
    html += '</section>';

    var budgets = C.occasionBudgets(state, moneyYear, shift());
    html += '<section class="card"><h2>' + esc(t('occasionBudgets')) + '</h2>';
    html += budgets.length ? '<ul class="history">' + budgets.map(function (b) {
      return '<li><button type="button" class="link" data-open="' + esc(b.occ.id) + '|' + b.date + '">' + esc(occTitle(b.occ)) + '</button><span class="' + (b.over ? 'bad' : 'muted') + '">' +
        esc(b.budget ? t('spentOfBudget', { spent: money(b.spent), budget: money(b.budget) }) : money(b.spent)) + '</span></li>';
    }).join('') + '</ul>' : '<p class="muted">' + esc(t('noOccasionBudgets')) + '</p>';
    html += '</section>';
    view.innerHTML = html;
  }

  function fig(label, value, cls) { return '<div class="fig"><span class="fig-v ' + (cls || '') + '">' + esc(value) + '</span><span class="fig-l">' + esc(label) + '</span></div>'; }

  function ring(s) {
    var r = 42, c = 2 * Math.PI * r;
    var pct = s.budget ? Math.min(1, s.spent / s.budget) : 0;
    var label = s.budget ? Math.round(s.spent / s.budget * 100) + '%' : money(s.spent);
    return '<svg class="ring' + (s.budget && s.spent > s.budget ? ' over' : '') + '" viewBox="0 0 100 100" role="img" aria-label="' + esc(s.budget ? t('ringLabel', { spent: money(s.spent), budget: money(s.budget) }) : t('spent') + ' ' + money(s.spent)) + '">' +
      '<circle cx="50" cy="50" r="' + r + '" class="ring-bg"/>' +
      (s.budget ? '<circle cx="50" cy="50" r="' + r + '" class="ring-fg" stroke-dasharray="' + (c * pct).toFixed(1) + ' ' + c.toFixed(1) + '" transform="rotate(-90 50 50)"/>' : '') +
      '<text x="50" y="54" text-anchor="middle">' + esc(label) + '</text></svg>';
  }

  function monthChart(values) {
    var max = Math.max.apply(null, values) || 1;
    var w = 24, gap = 6, h = 110;
    var rtl = I.LANGS[prefs.lang].dir === 'rtl';
    var bars = values.map(function (v, i) {
      var x = (rtl ? 11 - i : i) * (w + gap);
      var bh = v ? Math.max(3, Math.round(v / max * h)) : 0;
      return '<g><title>' + esc(monthName(i + 1) + ': ' + money(v)) + '</title><rect x="' + x + '" y="' + (h - bh) + '" width="' + w + '" height="' + bh + '" rx="4" class="mbar"/>' +
        '<text x="' + (x + w / 2) + '" y="' + (h + 16) + '" text-anchor="middle">' + esc(monthShort(i + 1).replace('.', '').slice(0, 4)) + '</text></g>';
    }).join('');
    return '<svg class="mchart" viewBox="0 0 ' + (12 * (w + gap) - gap) + ' ' + (h + 22) + '" role="img" aria-label="' + esc(t('byMonth')) + '">' +
      '<line x1="0" y1="' + h + '" x2="' + (12 * (w + gap) - gap) + '" y2="' + h + '" class="axis"/>' + bars + '</svg>';
  }

  /* ---------- Dialog ---------- */

  var dialog = document.getElementById('dialog'), backdrop = document.getElementById('backdrop');
  var lastFocus = null, dialogContext = null;
  function openDialog(title, html, wide) {
    if (dialog.hidden) lastFocus = document.activeElement;
    document.getElementById('dialog-title').textContent = title;
    document.getElementById('dialog-body').innerHTML = html;
    dialog.classList.toggle('wide', !!wide);
    dialog.hidden = false; backdrop.hidden = false;
    document.body.classList.add('modal-open');
    dialogContext = null;
    var first = dialog.querySelector('.dialog-body input:not([type=hidden]), .dialog-body select, .dialog-body textarea, .dialog-body button');
    (first || document.getElementById('dialog-x')).focus();
  }
  function closeDialog() {
    if (dialog.hidden) return;
    dialog.hidden = true; backdrop.hidden = true;
    document.body.classList.remove('modal-open');
    dialogContext = null;
    if (dialog.contains(document.activeElement)) document.activeElement.blur();
    if (lastFocus && document.contains(lastFocus) && lastFocus !== document.body) lastFocus.focus();
  }
  function refreshDialog() {
    if (dialogContext && dialogContext.type === 'occurrence') {
      if (occasion(dialogContext.occId)) openOccurrence(dialogContext.occId, dialogContext.date); else closeDialog();
    }
  }

  function field(label, input, hint, id) {
    return '<div class="field"><label' + (id ? ' for="' + id + '"' : '') + '>' + esc(label) + '</label>' + input + (hint ? '<p class="hint">' + esc(hint) + '</p>' : '') + '</div>';
  }
  function options(list, selected) {
    return list.map(function (o) { return '<option value="' + esc(o[0]) + '"' + (String(o[0]) === String(selected) ? ' selected' : '') + '>' + esc(o[1]) + '</option>'; }).join('');
  }
  function range(a, b) { var out = []; for (var i = a; i <= b; i++) out.push(i); return out; }

  /* ---------- Person form ---------- */

  function birthdayOf(pid) {
    for (var i = 0; i < state.occasions.length; i++) {
      var o = state.occasions[i];
      if (o.kind === 'birthday' && o.cal === 'greg' && o.people.length === 1 && o.people[0] === pid) return o;
    }
    return null;
  }

  function openPersonForm(id) {
    var p = id ? person(id) : null;
    var b = p ? birthdayOf(p.id) : null;
    var colour = p ? p.colour : C.COLOURS[state ? state.people.length % C.COLOURS.length : 0];
    var html = '<form id="person-form" novalidate>' +
      field(t('name'), '<input id="pf-name" name="pname" required maxlength="60" autocomplete="off" value="' + esc(p ? p.name : '') + '">', '', 'pf-name') +
      field(t('relation'), '<input id="pf-rel" name="relation" maxlength="60" placeholder="' + esc(t('relationHint')) + '" value="' + esc(p ? p.relation : '') + '">', '', 'pf-rel') +
      '<fieldset class="field"><legend>' + esc(t('colour')) + '</legend><div class="swatches">' + C.COLOURS.map(function (c) {
        return '<label class="swatch c-' + c + '"><input type="radio" name="colour" value="' + c + '"' + (c === colour ? ' checked' : '') + '><span class="sr">' + esc(t('colour_' + c)) + '</span></label>';
      }).join('') + '</div></fieldset>' +
      '<fieldset class="field"><legend>' + esc(t('birthday')) + '</legend><div class="date-row">' +
      '<select name="bday" aria-label="' + esc(t('day')) + '"><option value="">' + esc(t('day')) + '</option>' + options(range(1, 31).map(function (d) { return [d, d]; }), b ? b.day : '') + '</select>' +
      '<select name="bmonth" aria-label="' + esc(t('month')) + '"><option value="">' + esc(t('month')) + '</option>' + options(range(1, 12).map(function (m) { return [m, monthName(m)]; }), b ? b.month : '') + '</select>' +
      '<input name="byear" type="number" min="1900" max="' + C.yearOf(today()) + '" inputmode="numeric" placeholder="' + esc(t('yearOptional')) + '" aria-label="' + esc(t('yearBorn')) + '" value="' + (b && b.year ? b.year : '') + '">' +
      '</div><p class="hint">' + esc(t('birthdayHint')) + '</p></fieldset>' +
      field(t('likes'), '<textarea id="pf-likes" name="likes" rows="2" maxlength="500" placeholder="' + esc(t('likesHint')) + '">' + esc(p ? p.likes : '') + '</textarea>', '', 'pf-likes') +
      field(t('sizes'), '<input id="pf-sizes" name="sizes" maxlength="200" placeholder="' + esc(t('sizesHint')) + '" value="' + esc(p ? p.sizes : '') + '">', '', 'pf-sizes') +
      field(t('notes'), '<textarea id="pf-notes" name="notes" rows="2" maxlength="1000">' + esc(p ? p.notes : '') + '</textarea>', '', 'pf-notes') +
      '<p class="error" id="pf-error" role="alert" hidden></p>' +
      '<div class="dialog-foot">' + (p ? '<button type="button" class="btn danger" data-act="delete-person" data-person="' + esc(p.id) + '">' + esc(t('delete')) + '</button>' : '') +
      '<span class="grow"></span><button type="button" class="btn" data-act="close">' + esc(t('cancel')) + '</button><button type="submit" class="btn primary">' + esc(t('save')) + '</button></div></form>';
    openDialog(p ? t('editPerson') : t('newPerson'), html);
    document.getElementById('person-form').addEventListener('submit', function (e) {
      e.preventDefault();
      var f = e.target, err = document.getElementById('pf-error');
      var name = f.elements.pname.value.trim();
      var day = +f.elements.bday.value, month = +f.elements.bmonth.value, year = parseInt(f.elements.byear.value, 10);
      if (!name) { err.textContent = t('nameNeeded'); err.hidden = false; f.elements.pname.focus(); return; }
      if ((day && !month) || (month && !day)) { err.textContent = t('dayAndMonth'); err.hidden = false; return; }
      if (day && day > C.daysInMonth(2024, month)) { err.textContent = t('noSuchDate'); err.hidden = false; return; }
      var data = { name: name, relation: f.elements.relation.value.trim(), colour: f.elements.colour.value, likes: f.elements.likes.value.trim(), sizes: f.elements.sizes.value.trim(), notes: f.elements.notes.value.trim() };
      var isNew = !state;
      if (isNew) { state = C.emptyState(); state.settings.currency = I.currencyFor(prefs.lang); }
      var target = p || null;
      change(t(p ? 'savedPerson' : 'addedPerson', { name: name }), function () {
        if (!target) { target = Object.assign({ id: C.uid() }, data); state.people.push(target); }
        else Object.assign(target, data);
        var bo = birthdayOf(target.id);
        if (day && month) {
          if (!bo) { bo = { id: C.uid(), kind: 'birthday', title: '', cal: 'greg', people: [target.id], remind: state.settings.remind, budget: 0 }; state.occasions.push(bo); }
          bo.day = day; bo.month = month;
          if (year >= 1900 && year <= C.yearOf(today())) bo.year = year; else delete bo.year;
        } else if (bo) {
          state.occasions = state.occasions.filter(function (o) { return o !== bo; });
        }
      });
      closeDialog();
      if (!p) location.hash = '#/person/' + encodeURIComponent(target.id);
    });
  }

  /* ---------- Occasion form ---------- */

  function openOccasionForm(id, opts) {
    opts = opts || {};
    var o = id ? occasion(id) : null;
    var kind = o ? o.kind : (opts.kind || 'birthday');
    var pre = C.preset(kind);
    var cur = o ? JSON.parse(JSON.stringify(o)) : {
      kind: kind, title: '', cal: pre.cal, month: pre.month || C.monthOf(today()), day: pre.day || 1,
      date: today(), people: opts.personId ? [opts.personId] : (pre.personal ? [] : state.people.map(function (p) { return p.id; })),
      remind: state.settings.remind, budget: 0
    };
    if (!cur.date) cur.date = today();
    if (!cur.month) cur.month = C.monthOf(today());
    if (!cur.day) cur.day = 1;
    var html = '<form id="occ-form" novalidate>' +
      field(t('kindLabel'), '<select id="of-kind" name="kind">' + options(C.PRESETS.map(function (p) { return [p.key, t('preset_' + p.key)]; }), cur.kind) + '</select>', '', 'of-kind') +
      '<fieldset class="field"><legend>' + esc(t('forWhom')) + '</legend>' +
      (state.people.length ? '<div class="checks">' + state.people.map(function (p) {
        return '<label class="check-chip"><input type="checkbox" name="people" value="' + esc(p.id) + '"' + (cur.people.indexOf(p.id) >= 0 ? ' checked' : '') + '>' + avatar(p, 'xs') + esc(p.name) + '</label>';
      }).join('') + '</div>' : '<p class="hint">' + esc(t('addPeopleFirst')) + '</p>') + '</fieldset>' +
      field(t('titleLabel'), '<input id="of-title" name="otitle" maxlength="80" value="' + esc(cur.title) + '">', t('titleHint'), 'of-title') +
      '<fieldset class="field"><legend>' + esc(t('calendar')) + '</legend><div class="seg" id="of-cal">' + ['greg', 'hijri', 'once'].map(function (c) {
        return '<label><input type="radio" name="cal" value="' + c + '"' + (cur.cal === c ? ' checked' : '') + '><span>' + esc(t('cal_' + c)) + '</span></label>';
      }).join('') + '</div></fieldset>' +
      '<div class="field" id="of-when"></div>' +
      '<div class="two">' +
      field(t('remindMe'), '<select id="of-remind" name="remind">' + options(C.REMIND.map(function (n) { return [n, n ? t('daysBefore', { n: n }) : t('onTheDay')]; }), cur.remind) + '</select>', '', 'of-remind') +
      field(t('budget'), '<input id="of-budget" name="budget" type="number" min="0" step="any" inputmode="decimal" placeholder="' + esc(t('noBudget')) + '" value="' + (cur.budget || '') + '">', '', 'of-budget') +
      '</div><p class="preview" id="of-preview" aria-live="polite"></p><p class="error" id="of-error" role="alert" hidden></p>' +
      '<div class="dialog-foot">' + (o ? '<button type="button" class="btn danger" data-act="delete-occ" data-occ="' + esc(o.id) + '">' + esc(t('delete')) + '</button>' : '') +
      '<span class="grow"></span><button type="button" class="btn" data-act="close">' + esc(t('cancel')) + '</button><button type="submit" class="btn primary">' + esc(t('save')) + '</button></div></form>';
    openDialog(o ? t('editOccasion') : t('newOccasion'), html);
    var form = document.getElementById('occ-form');

    function read() {
      var people = Array.prototype.filter.call(form.querySelectorAll('input[name=people]'), function (i) { return i.checked; }).map(function (i) { return i.value; });
      var c = form.elements.cal.value;
      var out = { kind: form.elements.kind.value, title: form.elements.otitle.value.trim(), cal: c, people: people, remind: +form.elements.remind.value, budget: parseFloat(form.elements.budget.value) || 0 };
      if (c === 'once') out.date = form.elements.date ? form.elements.date.value : '';
      else {
        out.day = +form.elements.day.value; out.month = +form.elements.month.value;
        var y = parseInt(form.elements.year.value, 10); if (y > 0) out.year = y;
      }
      return out;
    }
    function drawWhen() {
      var c = form.elements.cal.value, box = document.getElementById('of-when');
      var k = form.elements.kind.value;
      var yearLabel = k === 'birthday' ? t('yearBorn') : t('yearStarted');
      if (c === 'once') {
        box.innerHTML = '<label for="of-date">' + esc(t('date')) + '</label><input id="of-date" name="date" type="date" value="' + esc(cur.date) + '">';
      } else {
        var months = range(1, 12).map(function (m) { return [m, c === 'hijri' ? t('hm' + m) : monthName(m)]; });
        var thisYear = c === 'hijri' ? C.toHijri(today(), shift()).y : C.yearOf(today());
        box.innerHTML = '<span class="label" id="of-date-l">' + esc(t('date')) + '</span><div class="date-row" role="group" aria-labelledby="of-date-l">' +
          '<select name="day" aria-label="' + esc(t('day')) + '">' + options(range(1, c === 'hijri' ? 30 : 31).map(function (d) { return [d, d]; }), cur.day) + '</select>' +
          '<select name="month" aria-label="' + esc(t('month')) + '">' + options(months, cur.month) + '</select>' +
          '<input name="year" type="number" min="1" max="' + thisYear + '" inputmode="numeric" placeholder="' + esc(t('yearOptional')) + '" aria-label="' + esc(yearLabel) + '" value="' + (cur.year || '') + '"></div>' +
          '<p class="hint">' + esc(c === 'hijri' ? t('hijriHint') : yearLabel + ' · ' + t('yearHint')) + '</p>';
      }
      preview();
    }
    function preview() {
      var d = read(), out = document.getElementById('of-preview');
      document.getElementById('of-title').placeholder = occTitle({ kind: d.kind, title: '', people: d.people });
      var err = validate(d);
      if (err) { out.textContent = ''; return; }
      var next = C.nextOccurrence(d, today(), shift());
      out.textContent = next ? t('nextOn', { date: fmtLong(next), when: when(C.diffDays(today(), next)) }) : t('alreadyPassed');
    }
    function validate(d) {
      if (d.cal === 'once') return C.isISO(d.date) ? '' : t('pickDate');
      if (!d.day || !d.month) return t('pickDate');
      if (d.cal === 'greg' && d.day > C.daysInMonth(2024, d.month)) return t('noSuchDate');
      if (d.kind === 'other' && !d.title) return t('titleNeeded');
      return '';
    }
    form.addEventListener('change', function (e) {
      var d = read();
      if (e.target.name === 'kind') {
        var p = C.preset(d.kind);
        if (p.month) { cur.month = p.month; cur.day = p.day; }
        form.querySelectorAll('input[name=cal]').forEach(function (i) { i.checked = i.value === p.cal; });
        if (!p.personal && !o && !d.people.length) form.querySelectorAll('input[name=people]').forEach(function (i) { i.checked = true; });
        drawWhen(); return;
      }
      if (e.target.name === 'cal') {
        if (d.cal !== 'once' && cur.cal !== d.cal) { cur.day = 1; cur.month = d.cal === 'hijri' ? C.toHijri(today(), shift()).m : C.monthOf(today()); delete cur.year; }
        cur.cal = d.cal; drawWhen(); return;
      }
      if (d.cal !== 'once') { cur.day = d.day; cur.month = d.month; cur.year = d.year; } else cur.date = d.date;
      preview();
    });
    form.addEventListener('input', preview);
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var d = read(), err = validate(d), box = document.getElementById('of-error');
      if (err) { box.textContent = err; box.hidden = false; return; }
      var title = d.title || occTitle({ kind: d.kind, title: '', people: d.people });
      var target = o;
      change(t(o ? 'savedOccasion' : 'addedOccasion', { name: title }), function () {
        if (!target) { target = { id: C.uid() }; state.occasions.push(target); }
        ['month', 'day', 'year', 'date'].forEach(function (k) { delete target[k]; });
        Object.assign(target, d);
      });
      closeDialog();
    });
    drawWhen();
  }

  /* ---------- Gift form ---------- */

  function occasionChoices(pid) {
    var out = [];
    var end = C.addDays(today(), 400);
    state.occasions.forEach(function (o) {
      if (o.people.indexOf(pid) < 0) return;
      C.occurrencesBetween(o, today(), end, shift()).slice(0, 1).forEach(function (d) { out.push({ o: o, date: d }); });
    });
    return out.sort(function (a, b) { return a.date < b.date ? -1 : 1; });
  }

  function openGiftForm(opts) {
    opts = opts || {};
    if (!state.people.length) { openPersonForm(); return; }
    var g = opts.id ? byId(state.gifts, opts.id) : null;
    var cur = g ? Object.assign({}, g) : {
      title: '', personId: opts.personId && person(opts.personId) ? opts.personId : state.people[0].id,
      occasionId: opts.occasionId || null, forDate: opts.forDate || null, price: 0, where: '', notes: '', status: 'idea'
    };
    var html = '<form id="gift-form" novalidate>' +
      field(t('giftLabel'), '<input id="gf-title" name="gtitle" required maxlength="120" autocomplete="off" placeholder="' + esc(t('giftHint')) + '" value="' + esc(cur.title) + '">', '', 'gf-title') +
      '<p class="warn-box" id="gf-similar" role="status" hidden></p>' +
      '<div class="two">' + field(t('forWhom'), '<select id="gf-person" name="person">' + options(state.people.map(function (p) { return [p.id, p.name]; }), cur.personId) + '</select>', '', 'gf-person') +
      field(t('forWhen'), '<select id="gf-occ" name="occ"></select>', '', 'gf-occ') + '</div>' +
      '<div class="two">' + field(t('price'), '<input id="gf-price" name="price" type="number" min="0" step="any" inputmode="decimal" value="' + (cur.price || '') + '">', '', 'gf-price') +
      field(t('status'), '<select id="gf-status" name="status">' + options(C.STATUSES.map(function (s) { return [s, t('status_' + s)]; }), cur.status) + '</select>', '', 'gf-status') + '</div>' +
      field(t('where'), '<input id="gf-where" name="where" maxlength="200" placeholder="' + esc(t('whereHint')) + '" value="' + esc(cur.where) + '">', '', 'gf-where') +
      field(t('notes'), '<textarea id="gf-notes" name="notes" rows="2" maxlength="1000">' + esc(cur.notes) + '</textarea>', '', 'gf-notes') +
      '<p class="error" id="gf-error" role="alert" hidden></p>' +
      '<div class="dialog-foot">' + (g ? '<button type="button" class="btn danger" data-act="delete-gift" data-gift="' + esc(g.id) + '">' + esc(t('delete')) + '</button>' : '') +
      '<span class="grow"></span><button type="button" class="btn" data-act="close">' + esc(t('cancel')) + '</button><button type="submit" class="btn primary">' + esc(t('save')) + '</button></div></form>';
    openDialog(g ? t('editGift') : t('newIdea'), html);
    var form = document.getElementById('gift-form');
    function fillOcc() {
      var pid = form.elements.person.value;
      var choices = occasionChoices(pid);
      var selected = cur.occasionId ? cur.occasionId + '|' + cur.forDate : '';
      var opts2 = [['', t('somedayLong')]];
      var seen = false;
      choices.forEach(function (c) {
        var v = c.o.id + '|' + c.date;
        if (v === selected) seen = true;
        opts2.push([v, occTitle(c.o) + ' · ' + fmtDayMonth(c.date)]);
      });
      if (selected && !seen && occasion(cur.occasionId) && cur.forDate) opts2.push([selected, occTitle(occasion(cur.occasionId)) + ' · ' + fmtMedium(cur.forDate)]);
      form.elements.occ.innerHTML = options(opts2, selected);
    }
    function similar() {
      var box = document.getElementById('gf-similar');
      var hits = C.similarGiven(state, form.elements.person.value, form.elements.gtitle.value, g ? g.id : null);
      if (!hits.length) { box.hidden = true; return; }
      var h = hits[0], p = person(h.personId);
      box.textContent = t('similarWarn', { name: p.name, gift: h.title, year: h.givenOn ? C.yearOf(h.givenOn) : '' }).replace(/\s+\./, '.');
      box.hidden = false;
    }
    form.elements.person.addEventListener('change', function () { cur.occasionId = null; cur.forDate = null; fillOcc(); similar(); });
    form.elements.gtitle.addEventListener('input', similar);
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var title = form.elements.gtitle.value.trim(), box = document.getElementById('gf-error');
      if (!title) { box.textContent = t('giftNeeded'); box.hidden = false; form.elements.gtitle.focus(); return; }
      var occ = form.elements.occ.value ? form.elements.occ.value.split('|') : [null, null];
      var target = g;
      var status = form.elements.status.value;
      change(t(g ? 'savedGift' : 'addedGift', { name: title }), function () {
        if (!target) { target = { id: C.uid(), createdAt: today(), status: 'idea' }; state.gifts.push(target); }
        target.title = title; target.personId = form.elements.person.value;
        target.occasionId = occ[0]; target.forDate = occ[1];
        target.price = parseFloat(form.elements.price.value) || 0;
        target.where = form.elements.where.value.trim(); target.notes = form.elements.notes.value.trim();
        if (target.status !== status) C.setStatus(target, status, today());
      });
      closeDialog();
      if (opts.back) openOccurrence(opts.back.occId, opts.back.date);
    });
    fillOcc(); similar();
  }

  /* ---------- Settings ---------- */

  function openSettings() {
    var s = state ? state.settings : C.emptyState().settings;
    var html = '<form id="settings-form">' +
      '<div class="two">' + field(t('language'), '<select id="sf-lang" name="lang">' + options(Object.keys(I.LANGS).map(function (k) { return [k, I.LANGS[k].name]; }), prefs.lang) + '</select>', '', 'sf-lang') +
      field(t('theme'), '<select id="sf-theme" name="theme">' + options(['system', 'light', 'dark'].map(function (k) { return [k, t('theme_' + k)]; }), prefs.theme) + '</select>', '', 'sf-theme') + '</div>' +
      (state ? '<div class="two">' + field(t('currency'), '<select id="sf-cur" name="currency">' + options(C.CURRENCIES.map(function (c) { return [c, c]; }), s.currency) + '</select>', '', 'sf-cur') +
      field(t('defaultRemind'), '<select id="sf-remind" name="remind">' + options(C.REMIND.map(function (n) { return [n, n ? t('daysBefore', { n: n }) : t('onTheDay')]; }), s.remind) + '</select>', '', 'sf-remind') + '</div>' +
      field(t('hijriShift'), '<select id="sf-shift" name="shift">' + options([-2, -1, 0, 1, 2].map(function (n) { return [n, n ? t(n > 0 ? 'dayLater' : 'dayEarlier', { n: Math.abs(n) }) : t('asCalculated')]; }), s.hijriShift) + '</select>', t('hijriShiftHint', { date: fmtHijri(today()) }), 'sf-shift') : '') +
      '</form>' +
      (state ? '<h3>' + esc(t('yourData')) + '</h3><div class="stack">' +
        '<button type="button" class="btn" data-act="ics">' + esc(t('exportCalendar')) + '</button><p class="hint">' + esc(t('exportCalendarHint')) + '</p>' +
        '<button type="button" class="btn" data-act="backup">' + esc(t('backup')) + '</button>' : '<div class="stack">') +
      '<label class="btn file-btn">' + esc(t('restore')) + '<input type="file" id="restore-file" accept="application/json,.json"></label>' +
      (state ? '<button type="button" class="btn danger" data-act="erase">' + esc(t('eraseAll')) + '</button>' : '') + '</div>' +
      '<p class="fine">' + esc(t('privacyNote')) + '</p>';
    openDialog(t('settings'), html);
    var form = document.getElementById('settings-form');
    form.addEventListener('change', function (e) {
      var n = e.target.name;
      if (n === 'lang') { prefs.lang = e.target.value; savePrefs(); applyLang(); render(); openSettings(); return; }
      if (n === 'theme') { prefs.theme = e.target.value; savePrefs(); applyTheme(); return; }
      if (!state) return;
      if (n === 'currency') state.settings.currency = e.target.value;
      if (n === 'remind') state.settings.remind = +e.target.value;
      if (n === 'shift') state.settings.hijriShift = +e.target.value;
      save(); render();
      if (n === 'shift') openSettings();
      toast(t('saved'));
    });
    document.getElementById('restore-file').addEventListener('change', function (e) {
      var file = e.target.files[0];
      if (!file) return;
      var reader = new FileReader();
      reader.onload = function () {
        var parsed;
        try { parsed = JSON.parse(reader.result); } catch (err) { toast(t('restoreFailed')); return; }
        var next = C.load(parsed);
        if (!next.people.length && !next.occasions.length) { toast(t('restoreFailed')); return; }
        var before = state ? JSON.stringify(state) : null;
        state = next; save(); closeDialog(); render();
        toast(t('restored', { n: next.people.length }), before);
      };
      reader.readAsText(file);
    });
  }

  function download(name, text, type) {
    var blob = new Blob([text], { type: type });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = name;
    document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
  }

  /* ---------- Sample ---------- */

  function sample() {
    var s = C.emptyState();
    s.settings.currency = I.currencyFor(prefs.lang);
    var big = s.settings.currency === 'DZD' || s.settings.currency === 'MAD' ? 100 : 1;
    var td = today(), y = C.yearOf(td);
    var ppl = I.samplePeople(prefs.lang).map(function (p, i) {
      return { id: 'sp' + i, name: p.name, relation: p.relation, colour: C.COLOURS[[0, 4, 2, 6][i]], likes: p.likes, sizes: p.sizes || '', notes: '' };
    });
    s.people = ppl;
    function at(days) { var d = C.addDays(td, days); return { month: C.monthOf(d), day: +d.slice(8) }; }
    var a = at(4), b = at(9), c = at(150), d = at(230);
    if (a.month === 2 && a.day === 29) a.day = 28;
    if (b.month === 2 && b.day === 29) b.day = 28;
    if (c.month === 2 && c.day === 29) c.day = 28;
    if (d.month === 2 && d.day === 29) d.day = 28;
    s.occasions = [
      { id: 'so1', kind: 'birthday', title: '', cal: 'greg', month: a.month, day: a.day, year: y - 34, people: ['sp0'], remind: 7, budget: 60 * big },
      { id: 'so2', kind: 'birthday', title: '', cal: 'greg', month: b.month, day: b.day, year: y - 9, people: ['sp2'], remind: 14, budget: 40 * big },
      { id: 'so3', kind: 'birthday', title: '', cal: 'greg', month: c.month, day: c.day, year: y - 61, people: ['sp3'], remind: 14, budget: 0 },
      { id: 'so4', kind: 'anniversary', title: '', cal: 'greg', month: d.month, day: d.day, year: y - 6, people: ['sp0', 'sp1'], remind: 7, budget: 0 },
      { id: 'so5', kind: 'eid_fitr', title: '', cal: 'hijri', month: 10, day: 1, people: ['sp0', 'sp1', 'sp2', 'sp3'], remind: 14, budget: 120 * big },
      { id: 'so6', kind: 'eid_adha', title: '', cal: 'hijri', month: 12, day: 10, people: ['sp2', 'sp3'], remind: 7, budget: 0 }
    ];
    var next1 = C.nextOccurrence(s.occasions[0], td, 0);
    var last1 = C.lastOccurrence(s.occasions[0], td, 0);
    var last2 = C.lastOccurrence(s.occasions[1], td, 0);
    var last3 = C.lastOccurrence(s.occasions[2], td, 0);
    var nextEid = C.nextOccurrence(s.occasions[4], td, 0);
    var lastEid = C.lastOccurrence(s.occasions[4], td, 0);
    var G = I.sampleGifts(prefs.lang);
    function gift(i, pid, status, priceUnits, occ, date) {
      var g = { id: 'sg' + i, personId: pid, title: G[i], status: 'idea', price: priceUnits * big, where: '', notes: '', occasionId: occ || null, forDate: date || null, createdAt: C.addDays(td, -30) };
      C.setStatus(g, status, date && date < td ? date : td);
      return g;
    }
    s.gifts = [
      gift(0, 'sp0', 'bought', 45, 'so1', next1),
      gift(1, 'sp0', 'idea', 25, 'so1', next1),
      gift(2, 'sp0', 'given', 50, 'so1', last1),
      gift(3, 'sp2', 'idea', 30),
      gift(4, 'sp2', 'given', 35, 'so2', last2),
      gift(5, 'sp3', 'given', 40, 'so3', last3),
      gift(6, 'sp3', 'idea', 20),
      gift(7, 'sp1', 'idea', 30, 'so5', nextEid),
      gift(8, 'sp2', 'given', 20, 'so5', lastEid),
      gift(9, 'sp1', 'given', 30, 'so5', lastEid)
    ];
    s.settings.yearBudget = 600 * big;
    return s;
  }

  /* ---------- Toast and undo ---------- */

  var NO_UNDO = {};
  undoSnap = NO_UNDO;
  function toast(msg, before) {
    var el = document.getElementById('toast');
    document.getElementById('toast-msg').textContent = msg;
    undoSnap = before === undefined ? NO_UNDO : before;
    document.getElementById('toast-undo').hidden = undoSnap === NO_UNDO;
    el.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.hidden = true; undoSnap = NO_UNDO; }, 6000);
  }
  function undo() {
    if (undoSnap === NO_UNDO) return;
    state = undoSnap === null ? null : C.load(undoSnap);
    if (state) save(); else { try { localStorage.removeItem(KEY); } catch (e) { /* ignore */ } }
    undoSnap = NO_UNDO;
    render();
    refreshDialog();
    toast(t('undone'));
  }

  /* ---------- Events ---------- */

  document.addEventListener('click', function (e) {
    var el = e.target.closest('[data-act],[data-open],[data-holiday],[data-advance],[data-gift],[data-use],[data-filter],[data-year],[data-editocc]');
    if (!el) return;
    var d = el.dataset;
    if (d.open) { var parts = d.open.split('|'); openOccurrence(parts[0], parts[1]); return; }
    if (d.editocc) { openOccasionForm(d.editocc); return; }
    if (d.holiday) { openOccasionForm(null, { kind: d.holiday }); return; }
    if (d.filter) { ideaFilter = d.filter; render(); return; }
    if (d.year) { moneyYear += +d.year; render(); return; }
    if (d.advance) {
      var g = byId(state.gifts, d.advance);
      if (!g) return;
      var nx = C.nextStatus(g.status);
      change(t('markedAs', { name: g.title, status: t('status_' + nx) }), function () { C.setStatus(g, nx, today()); });
      refreshDialog();
      return;
    }
    if (d.use) {
      var ug = byId(state.gifts, d.use);
      change(t('planned', { name: ug.title }), function () { ug.occasionId = d.occ; ug.forDate = d.date; });
      refreshDialog();
      return;
    }
    if (d.gift && !d.act) {
      var back = dialogContext && dialogContext.type === 'occurrence' ? { occId: dialogContext.occId, date: dialogContext.date } : null;
      openGiftForm({ id: d.gift, back: back });
      return;
    }
    switch (d.act) {
      case 'start': openPersonForm(); break;
      case 'sample':
        state = sample(); save(); render(); toast(t('sampleLoaded'), null); break;
      case 'close': closeDialog(); break;
      case 'add-gift':
        var oc = occasion(d.occ);
        openGiftForm({ personId: oc.people[0], occasionId: d.occ, forDate: d.date, back: { occId: d.occ, date: d.date } });
        break;
      case 'edit-occ': openOccasionForm(d.occ); break;
      case 'edit-person': openPersonForm(d.person); break;
      case 'add-occ-for': openOccasionForm(null, { personId: d.person, kind: 'anniversary' }); break;
      case 'add-gift-for': openGiftForm({ personId: d.person }); break;
      case 'share-ideas': shareIdeas(d.person); break;
      case 'delete-person':
        var dp = person(d.person);
        change(t('deletedX', { name: dp.name }), function () { C.removePerson(state, dp.id); });
        closeDialog(); location.hash = '#/people'; break;
      case 'delete-occ':
        var dob = occasion(d.occ), title = occTitle(dob);
        change(t('deletedX', { name: title }), function () { C.removeOccasion(state, dob.id); });
        closeDialog(); break;
      case 'delete-gift':
        var dg = byId(state.gifts, d.gift);
        change(t('deletedX', { name: dg.title }), function () { state.gifts = state.gifts.filter(function (x) { return x !== dg; }); });
        closeDialog(); break;
      case 'ics':
        var ics = C.toICS(state, today(), 3, function (o, date) {
          var yrs = C.yearsOn(o, date, shift());
          return occTitle(o) + (yrs ? ' (' + yearsText(o, yrs) + ')' : '');
        }, today(), shift());
        download('giftly-occasions.ics', ics, 'text/calendar'); toast(t('calendarSaved')); break;
      case 'backup':
        download('giftly-backup-' + today() + '.json', JSON.stringify(state, null, 2), 'application/json'); toast(t('backupSaved')); break;
      case 'erase':
        if (el.dataset.armed !== '1') { el.dataset.armed = '1'; el.textContent = t('eraseConfirm'); return; }
        var before = JSON.stringify(state);
        state = null;
        try { localStorage.removeItem(KEY); } catch (err) { /* ignore */ }
        closeDialog(); location.hash = '#/'; render(); toast(t('erased'), before); break;
    }
  });

  function shareIdeas(pid) {
    var p = person(pid);
    var text = C.ideaListText(p, state.gifts, t('ideasFor', { name: p.name }), money);
    if (text.indexOf('\n') < 0) { toast(t('noIdeasPerson')); return; }
    if (navigator.share) { navigator.share({ title: t('ideasFor', { name: p.name }), text: text }).catch(function () {}); return; }
    if (navigator.clipboard) navigator.clipboard.writeText(text).then(function () { toast(t('copied')); }, function () { toast(t('copyFailed')); });
    else toast(t('copyFailed'));
  }

  document.addEventListener('change', function (e) {
    if (e.target.id === 'lang') { prefs.lang = e.target.value; savePrefs(); applyLang(); render(); }
    if (e.target.id === 'idea-person') { ideaPerson = e.target.value; render(); }
  });
  document.addEventListener('submit', function (e) {
    if (e.target.id !== 'budget-form') return;
    e.preventDefault();
    var v = parseFloat(document.getElementById('year-budget').value) || 0;
    change(t('budgetSaved'), function () { state.settings.yearBudget = v > 0 ? v : 0; });
  });

  document.getElementById('add-btn').addEventListener('click', fabAction);
  document.getElementById('settings-btn').addEventListener('click', openSettings);
  document.getElementById('theme-btn').addEventListener('click', function () {
    var dark = prefs.theme === 'dark' || (prefs.theme === 'system' && window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches);
    prefs.theme = dark ? 'light' : 'dark'; savePrefs(); applyTheme();
  });
  document.getElementById('dialog-x').addEventListener('click', closeDialog);
  backdrop.addEventListener('click', closeDialog);
  document.getElementById('toast-undo').addEventListener('click', undo);
  window.addEventListener('hashchange', function () { closeDialog(); render(); window.scrollTo(0, 0); });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { closeDialog(); return; }
    if (e.key === 'Tab' && !dialog.hidden) {
      var items = Array.prototype.filter.call(dialog.querySelectorAll('button, input, select, textarea, a[href]'), function (x) { return !x.disabled && x.offsetParent !== null; });
      if (items.length) {
        var first = items[0], last = items[items.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
      return;
    }
    if (e.ctrlKey || e.metaKey || e.altKey || !dialog.hidden) return;
    if (/^(INPUT|SELECT|TEXTAREA)$/.test(document.activeElement.tagName)) return;
    if (!state) return;
    var k = e.key.toLowerCase();
    if (k === 'n') { e.preventDefault(); fabAction(); }
    else if (k === 'u') location.hash = '#/';
    else if (k === 'p') location.hash = '#/people';
    else if (k === 'g') location.hash = '#/ideas';
    else if (k === 'm') location.hash = '#/money';
  });

  if (window.matchMedia) {
    var mq = matchMedia('(prefers-color-scheme: dark)');
    if (mq.addEventListener) mq.addEventListener('change', applyTheme);
  }

  /* ---------- Start ---------- */

  loadAll();
  applyLang();
  applyTheme();
  render();
  if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) {
    window.addEventListener('load', function () { navigator.serviceWorker.register('sw.js').catch(function () {}); });
  }
})();
