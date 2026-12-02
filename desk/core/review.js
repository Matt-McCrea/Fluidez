/* DESK review: earlier mistakes and questions of finished lessons come back on Home, ten at a time (#/review),
 * and every unit test takes a few questions from earlier units. Nothing comes back for ever: a mistake goes when it is right on a later day,
 * a question when it was right at two reviews (store 'rev'). Load after lesson.js. */
(function () {
  'use strict';
  var D = window.Desk, TEN = 10, AGES = [1, 7, 30], CH = 4;

  function target(x) { return typeof x === 'string' && !!x.trim() && D.guess(x) === 'x'; }
  /* a mistake as a question that can be asked again: {kind, item}, or null. The item knows which entry it is (_ref, _q). */
  function askable(e) {
    var ref = e.ref || '';
    if (/\/(hear|story|texts|scene)\//.test(ref) || /^(Dictation|There and back)/.test(e.q || '') || !e.q) return null;   /* needs its text or its recording */
    if (e.kind && e.item && D.canMix(e.kind)) return { kind: e.kind, item: Object.assign({}, e.item, { _ref: ref, _q: e.q }) };
    if (e.kind === 'match' && target(e.q) && e.x) return { kind: 'type', item: { en: e.x, x: e.q, _ref: ref, _q: e.q } };
    if (target(e.x)) return { kind: 'type', item: { en: e.q, x: e.x, why: e.rule || '', _ref: ref, _q: e.q } };
    return null;
  }
  function unread() { return D.get('ans', {})['rv/asked'] || {}; }
  function askedToday() { var a = unread(); return a.d === D.day() ? a.k || {} : {}; }
  function setAsked(ks) { D.update('ans', {}, function (o) { var a = o['rv/asked']; if (!a || a.d !== D.day()) a = { d: D.day(), k: {} }; ks.forEach(function (k) { a.k[k] = 1; }); o['rv/asked'] = a; }); }
  function eKey(e) { return 'e' + D.hash((e.ref || '') + '|' + e.q); }
  /* mistakes of an earlier day, oldest first */
  function mistakes() {
    var seen = {}, t = D.day();
    return D.get('errs', []).filter(function (e) { var k = eKey(e); if (seen[k] || D.day(e.ts) >= t || !askable(e)) return false; seen[k] = 1; return true; }).sort(function (a, b) { return a.ts - b.ts; });
  }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  /* lessons finished (not ticked as known) one day, seven and thirty days ago or more: in turn from each age, the latest of each first */
  function lessons() {
    var p = D.get('prog', {}), knew = p.knew || {}, done = p.done || {}, by = [[], [], []], out = [], t = D.day();
    Object.keys(done).forEach(function (k) { var m = /^([^\/]+)\/lesson\/(.+)$/.exec(k), age = t - D.day(done[k]); if (!m || knew[k] || age < 1 || !D.courseChapter(m[1])) return; by[age >= AGES[2] ? 2 : age >= AGES[1] ? 1 : 0].push({ ch: m[1], id: m[2], ts: done[k], age: age }); });
    by.forEach(function (l) { l.sort(function (a, b) { return b.ts - a.ts; }); });
    for (var i = 0; by.some(function (l) { return l[i]; }); i++) by.forEach(function (l) { if (l[i]) out.push(l[i]); });
    return out;
  }
  function due(key, age) { var r = D.get('rev', {})[key]; if (!r) return true; if (r.n >= 2 || r.d === D.day()) return false; return r.c < step(age); }
  function step(age) { return AGES.filter(function (a) { return age >= a; }).length; }
  /* is there a lesson that may have questions? Told without its unit: 'rv/none' is the day nothing was found; after it, when a lesson
   * has come to its next age or a question was asked that day */
  function lessonsDue() {
    var ls = lessons(), none = (D.get('ans', {})['rv/none'] || {}).d, t = D.day(), rev;
    if (none == null || !ls.length) return ls.length > 0;
    if (none >= t) return false;
    rev = D.get('rev', {});
    return ls.some(function (l) { return step(l.age) > step(l.age - (t - none)); }) || Object.keys(rev).some(function (k) { return rev[k].d === none && rev[k].n < 2; });
  }
  /* up to n typed and gap questions from finished lessons */
  function fromLessons(n, skip) {
    var ls = lessons(), chs = [], out = []; if (n < 1 || !ls.length) return Promise.resolve([]);
    ls = ls.filter(function (l) { if (chs.indexOf(l.ch) < 0) { if (chs.length >= CH) return false; chs.push(l.ch); } return true; });
    return Promise.all(chs.map(function (id) { return D.loadChapter(id).catch(function () { return null; }); })).then(function () {
      var taken = {}; D.get('errs', []).forEach(function (e) { taken[e.ref] = 1; });
      var per = ls.map(function (l) {
        var c = D.loaded().filter(function (x) { return x.id === l.ch; })[0], L = c && (c.lessons || []).filter(function (x) { return x.id === l.id; })[0], its = [];
        /* at a week and a month the unit's own new sentences come first: its test questions on this lesson, then a line of its translations */
        var first = [];
        if (L && l.age >= AGES[1]) {
          (c.test || []).forEach(function (it, j) { var kd = it.kind || 'choose'; if (it.lesson !== l.id || !/^(gap|type|fix|order)$/.test(kd)) return; var rk = D.revKey(l.ch, kd, it), ref = l.ch + '/test#' + (j + 1), k = 'l' + D.hash(ref + rk); if (skip[k] || taken[ref] || !due(rk, l.age)) return; first.push({ kind: kd, item: Object.assign({}, it, { _ref: ref }), rk: rk, k: k }); });
          (c.translate || []).forEach(function (t) { (t.lines || []).forEach(function (ln, j) { if (!ln.en || !ln.x || String(ln.x).split(/\s+/).length > 12) return; var it = { en: ln.en, x: ln.x, alts: ln.alts, tr: ln.tr }, rk = D.revKey(l.ch, 'type', it), ref = l.ch + '/translate/' + t.id + '#' + (j + 1), k = 'l' + D.hash(ref + rk); if (skip[k] || !due(rk, l.age)) return; first.push({ kind: 'type', item: Object.assign({}, it, { _ref: ref }), rk: rk, k: k }); }); });
          first = shuffle(first).slice(0, 3);
        }
        if (L) (L.sets || []).forEach(function (s, i) { if (s.kind !== 'type' && s.kind !== 'gap') return; (s.items || []).forEach(function (it, j) { var rk = D.revKey(l.ch, s.kind, it), ref = D.setKey(c, L, s, i) + '#' + (j + 1), k = 'l' + D.hash(ref + rk); if (skip[k] || taken[ref] || !due(rk, l.age)) return; its.push({ kind: s.kind, item: Object.assign({}, it, { _ref: ref }), rk: rk, k: k }); }); });
        return first.concat(shuffle(its));
      });
      for (var i = 0; out.length < n && per.some(function (l) { return l[i]; }); i++) per.forEach(function (l) { if (l[i] && out.length < n) out.push(l[i]); });
      return out;
    });
  }
  function build() {
    var skip = askedToday(), ms = mistakes().filter(function (e) { return !skip[eKey(e)]; }).slice(0, TEN).map(function (e) { var q = askable(e); q.k = eKey(e); q.rk = D.revKey(String(e.ref).split('/')[0], q.kind, q.item); return q; });
    return fromLessons(TEN - ms.length, skip).then(function (l) { return shuffle(ms.concat(l)); });
  }

  /* ---- older questions in a unit test: five from the tests of the unit before and of the unit four before ---- */
  function older(c, key, n) {
    n = n || 5; var us = D.units().filter(function (x) { return !x.optional; }), i = us.map(function (x) { return x.id; }).indexOf(c.id), from = [1, 2, 4].map(function (k) { return us[i - k]; }).filter(function (u, k) { return i - [1, 2, 4][k] >= 0 && u; });
    if (!from.length) return Promise.resolve([]);
    return Promise.all(from.map(function (u) { return D.loadChapter(u.id).catch(function () { return null; }); })).then(function (chs) {
      chs = chs.filter(Boolean);
      function make(ch, j) { var it = (ch.test || [])[j], kd = it && (it.kind || 'choose'); return it && D.canMix(kd) ? { kind: kd, item: Object.assign({}, it, { _ref: ch.id + '/test#' + (j + 1) }), ch: ch.id, rk: D.revKey(ch.id, kd, it) } : null; }
      var kept = D.get('ans', {})[key], out = [];
      /* the same five until the test is taken again */
      if (Array.isArray(kept)) { kept.forEach(function (p) { var ch = chs.filter(function (x) { return x.id === p[0]; })[0], q = ch && make(ch, p[1]); if (q && q.rk === p[2]) out.push(q); }); return out; }
      var seen = D.get('rev', {}), pools = chs.map(function (ch) { return shuffle((ch.test || []).map(function (it, j) { return make(ch, j); }).filter(function (q) { return q && !D.revDone(q.rk); })).sort(function (a, b) { return (seen[a.rk] ? 1 : 0) - (seen[b.rk] ? 1 : 0); }); });
      /* in turn from each earlier test, the questions not asked yet first */
      for (var r = 0; out.length < n && pools.some(function (p) { return p.length; }); r++) pools.forEach(function (p) { if (out.length < n && p.length) out.push(p.shift()); });
      out = shuffle(out); D.update('ans', {}, function (o) { o[key] = out.map(function (q) { return [q.ch, +/#(\d+)$/.exec(q.item._ref)[1] - 1, q.rk]; }); });
      return out;
    });
  }

  D.review = { askable: askable, mistakes: mistakes, build: build, older: older, lessons: lessons, lessonsDue: lessonsDue };

  /* ---- the words of one lesson, ten, for someone back after some time ---- */
  function wordsPage(host, chId, lesson) {
    var at = location.hash, cc = D.courseChapter(chId); host.appendChild(D.el('h1', null, 'Go over the words')); if (!cc) return;
    D.loadChapter(chId).then(function (c) {
      if (location.hash !== at) return; var L = c.lessons.filter(function (l) { return l.id === lesson; })[0]; if (!L) return;
      var p = D.el('p', 'muted'), a = D.el('a', null, L.title); a.href = '#/ch/' + chId + '/lesson/' + encodeURIComponent(lesson); p.appendChild(document.createTextNode('From the lesson ')); p.appendChild(a); p.appendChild(document.createTextNode(/[.?!]$/.test(L.title) ? '' : '.')); host.appendChild(p);
      var items = shuffle((L.words || []).filter(function (w) { return w.x && w.en && !/[\/,]/.test(w.x); })).slice(0, TEN).map(function (w) { return { en: w.en, x: w.x, tr: w.tr }; });
      D.update('ans', {}, function (o) { delete o['rv/words']; });
      host.appendChild(D.setInst({ id: 'review' }, { kind: 'type', title: 'Say it in ' + D.lang.name, items: items }, 'rv/words', { noErr: true }).node);
      var r = D.el('div', 'row'), h = D.el('a', 'btn primary', 'Home'); h.href = '#/'; r.appendChild(h); host.appendChild(r);
    });
  }
  /* ---- the page: ten at a time ---- */
  D.screen('review', function (host, args) {
    if (args && args.id === 'words') return wordsPage(host, args.rest[1], args.rest[2]);
    var at = location.hash, body = D.el('div');
    host.appendChild(D.el('h1', null, 'Go over earlier lessons'));
    host.appendChild(D.el('p', 'muted', 'Your earlier mistakes first, then questions from lessons you have finished, all mixed. A mistake you put right here is taken off your list.'));
    host.appendChild(body);
    function start(fresh) {
      var o = D.get('ans', {}), set = o['rv/set'];
      if (!fresh && set && set.d === D.day() && set.items && set.items.length && !set.over) return show(set.items);
      build().then(function (items) {
        if (location.hash !== at || !body.isConnected) return;
        D.update('ans', {}, function (a) { delete a['rv/now']; a['rv/set'] = { d: D.day(), items: items }; if (items.length) delete a['rv/none']; else a['rv/none'] = { d: D.day() }; }); show(items, fresh);
      });
    }
    function show(items, focus) {
      D.clear(body);
      if (!items.length) { body.appendChild(D.el('p', null, mistakes().length ? 'You have gone over everything for today.' : 'Nothing to go over now. Mistakes come back here on the next day, and questions of a lesson after a day, a week and a month.')); var h = D.el('a', 'btn', 'Home'); h.href = '#/'; body.appendChild(h); return; }
      var end = D.el('div'), inst = D.setInst({ id: 'review' }, { kind: 'mixed', items: items }, 'rv/now', {
        onRight: function (u, i, first) { D.reviewed(items[i].rk, first); }, onWrong: function (u, i) { D.reviewed(items[i].rk, false); },
        onState: function () { if (inst) done(true); }
      });
      body.appendChild(inst.node); body.appendChild(end); done(false);
      if (focus) { var f = inst.node.querySelector('input,textarea,button'); if (f) f.focus({ preventScroll: true }); window.scrollTo(0, 0); }
      function done(now) {
        var t = inst.tally(); if (t.left || end.firstChild) return;
        setAsked(items.map(function (x) { return x.k; })); D.update('ans', {}, function (a) { if (a['rv/set']) a['rv/set'].over = 1; });
        var p = D.el('div', 'panel'), r = D.el('div', 'row'); p.appendChild(D.el('p', 'lead', t.right + ' of ' + t.total + ' right first time.'));
        r.appendChild(D.btn('Next ten', 'btn primary', function () { start(true); })); var h = D.el('a', 'btn ghost', 'Home'); h.href = '#/'; r.appendChild(h); p.appendChild(r); end.appendChild(p);
      }
    }
    start(false);
  });
})();
