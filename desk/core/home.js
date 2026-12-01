/* DESK course page, chapter page, settings. Contract: docs/desktop/SPEC.md */
(function () {
  'use strict';
  var D = window.Desk;
  var READ = { n: '1.16rem', l: '1.2rem', x: '1.24rem' };

  function applyLook() {
    var s = D.get('set', {});
    document.documentElement.dataset.theme = s.theme || 'light';
    document.documentElement.style.setProperty('--readsize', READ[s.read] || READ.n); document.documentElement.style.fontSize = { n: '16px', l: '18px', x: '20.5px' }[s.read] || '16px';
  }
  var start0 = D.start;
  D.start = function () { applyLook(); return start0.apply(D, arguments); };

  function chapters() { return D.units(); }
  function bandsOf() { var out = [], seen = {}; chapters().forEach(function (c) { if (!seen[c.band]) { seen[c.band] = 1; out.push(c.band); } }); return out; }
  function tally(c) { var st = D.steps(c.id), d = 0; st.forEach(function (s) { if (D.stepState(c.id, s) === 'done') d++; }); return { d: d, t: st.length }; }
  function bar(d, t) {
    var b = D.el('div', 'bar'), i = D.el('i'); i.style.width = (t ? Math.round(100 * d / t) : 0) + '%'; b.appendChild(i);
    b.setAttribute('role', 'progressbar'); b.setAttribute('aria-valuemin', '0'); b.setAttribute('aria-valuemax', String(t)); b.setAttribute('aria-valuenow', String(d)); b.setAttribute('aria-label', d + ' of ' + t + ' done');
    return b;
  }
  function plural(n, w) { return n + ' ' + w + (n === 1 ? '' : 's'); }
  function stepKind(s, c) { if (s.part !== 'lesson') return D.partName(s.part, c); var i = c.lessons.map(function (l) { return l.id; }).indexOf(s.id) + 1; return 'Lesson ' + i + ' of ' + c.lessons.length; }
  function tick(state) { var t = D.el('span', state === 'done' ? 'tick' : state === 'half' ? 'halftick' : 'notick', state === 'done' ? '✓' : state === 'half' ? '◐' : ''); t.setAttribute('aria-label', state === 'done' ? 'done' : state === 'half' ? 'started, not finished' : 'not done'); return t; }
  function stepRow(c, s, i, isNext, kind) {
    var li = D.el('li', 'step ' + D.stepState(c.id, s) + (isNext ? ' next' : '')), a = D.el('a'); a.href = D.stepHash(c.id, s);
    a.appendChild(tick(D.stepState(c.id, s))); a.appendChild(D.el('span', 'no', String(i)));
    var lt = D.lessonTitle({ title: s.title, te: s.part === 'lesson' ? s.te : '' }); if (kind && s.part !== 'lesson') lt.insertBefore(D.el('span', 'kindtag', D.partName(s.part, c)), lt.firstChild); a.appendChild(lt); if (isNext) a.appendChild(D.el('span', 'nexttag', 'next'));
    li.appendChild(a); return li;
  }
  function startLevel(b) { D.update('set', {}, function (o) { o.startBand = b; }); applyLook(); }
  function fresh() { return !Object.keys(D.get('prog', {}).done || {}).length && !D.setting('startBand'); }

  /* ---- home ---- */
  D.screen('home', function (host) {
    if (fresh()) return welcome(host);
    var nx = D.nextStep(), now = D.now();
    host.appendChild(D.el('h1', null, 'What to do next'));
    if (nx) {
      var card = D.el('div', 'continue'), left = D.el('div'), go = D.el('a', 'btn primary big', Object.keys(D.get('prog', {}).done || {}).length ? 'Continue' : 'Start'); go.href = D.stepHash(nx.c.id, nx.st);
      left.appendChild(D.el('div', 'tag', nx.c.band + ' ' + D.unitName(nx.c) + ', ' + nx.c.title)); left.appendChild(D.el('b', 'ctitle', (nx.st.part === 'lesson' ? '' : D.partName(nx.st.part, nx.c) + ': ') + nx.st.title)); left.appendChild(D.el('div', 'muted', stepKind(nx.st, nx.c)));
      card.appendChild(left); card.appendChild(go); host.appendChild(card);
      var last = D.get('prog', {}).last, m = last && /^#\/ch\/([^\/]+)\/([^\/]+)\/(.+)$/.exec(last);
      if (m && last !== D.stepHash(nx.c.id, nx.st)) { var lc = D.courseChapter(m[1]), ls = lc && D.steps(lc.id).filter(function (s) { return s.part === m[2] && s.id === decodeURIComponent(m[3]); })[0]; if (ls && D.stepState(lc.id, ls) !== 'done') { var lp = D.el('p', 'small muted', 'You were last looking at: '), la = D.el('a', null, ls.title + ' (' + lc.band + ' ' + D.unitName(lc) + ')'); la.href = last; lp.appendChild(la); host.appendChild(lp); } }
      var t = tally(nx.c), un = D.units(nx.c.band).filter(function (c) { return !c.optional; }), ud = un.filter(function (c) { var y = tally(c); return y.t && y.d === y.t; }).length, ln = 0, ld = 0;
      un.forEach(function (c) { c.lessons.forEach(function (l) { ln++; if (D.isDone(c.id, 'lesson', l.id)) ld++; }); });
      host.appendChild(D.el('h2', null, D.unitName(nx.c) + ' of ' + un.length + ': ' + nx.c.title));
      var halfs = D.steps(nx.c.id).filter(function (s) { return D.stepState(nx.c.id, s) === 'half'; }); if (halfs.length) { var hp = D.el('p', null, 'Started, not finished: '); halfs.slice(0, 3).forEach(function (s, i) { if (i) hp.appendChild(document.createTextNode(', ')); var a = D.el('a', null, s.title); a.href = D.stepHash(nx.c.id, s); hp.appendChild(a); }); host.appendChild(hp); }
      host.appendChild(D.el('p', 'muted', t.d + ' of ' + t.t + ' steps done' + (halfs.length ? ', ' + halfs.length + ' started' : '') + '.')); host.appendChild(bar(t.d, t.t));
      var ol = D.el('ol', 'steps'), n = 0, all = D.steps(nx.c.id); all.forEach(function (s, i) { if (D.stepState(nx.c.id, s) !== 'done' && n < 6) { n++; ol.appendChild(stepRow(nx.c, s, i + 1, s.id === nx.st.id && s.part === nx.st.part, true)); } }); host.appendChild(ol);
      var more = D.el('div', 'row'), ua = D.el('a', 'btn', 'See all ' + t.t + ' steps of this unit'); ua.href = '#/ch/' + nx.c.id; more.appendChild(ua); var la2 = D.el('a', 'btn ghost', 'Choose another lesson'); la2.href = '#/lessons/' + nx.c.band; more.appendChild(la2); host.appendChild(more);
      host.appendChild(D.el('p', 'small muted', 'Level ' + D.levelName(nx.c.band) + ': ' + ld + ' of ' + ln + ' lessons done.'));
    } else host.appendChild(D.el('p', 'lead', 'You have done every step of the course. Pick any lesson to go back to.'));
    var due = [];
    D.get('writing', []).forEach(function (w) { if (w.again && w.again <= now && !w.done && w.ch) due.push({ t: 'Write it again: ' + (w.title || 'a piece of yours'), h: '#/ch/' + w.ch + '/write/' + encodeURIComponent(w.item || (w.id || '').split('/')[1] || '') }); });
    D.get('back', []).forEach(function (b) { if (!b.done && b.due && b.due <= now && b.ch) due.push({ t: 'Back into ' + D.lang.name + ': ' + (b.title || 'a text you put into English'), h: '#/ch/' + b.ch + '/translate/' + encodeURIComponent(b.item || String(b.id).split('/').pop()) }); });
    if (due.length) { var dbox = D.el('div', 'note'); dbox.appendChild(D.el('b', null, 'Ready to come back to')); var dul = D.el('ul'); due.slice(0, 6).forEach(function (x) { var li = D.el('li'), a = D.el('a', null, x.t); a.href = x.h; li.appendChild(a); dul.appendChild(li); }); dbox.appendChild(dul); host.appendChild(dbox); }
    host.appendChild(D.el('h2', null, 'Looking for something?')); host.appendChild(jumps());
  });
  function jumps() {
    var g = D.el('div', 'cards');
    [['#/lessons', 'Pick a lesson', 'Every unit and lesson, by level.'], ['#/grammar', 'Check a tense or a rule', 'How it is formed, when to use it, common mistakes.'], D.lang.conj ? ['#/verbs', 'See all the forms of a verb', 'Type any verb, in any form, in either language.'] : null, ['#/reading', 'Read something', 'The story, and texts by level and topic.'], ['#/mywork/mistakes', 'Go over your mistakes', 'What went wrong, with the right answer, to practise again.'], ['#/phone', 'Practise on your phone', 'Short rounds on what you learnt here.']].filter(Boolean).forEach(function (x) { var a = D.el('a', 'chcard'); a.href = x[0]; a.appendChild(D.el('b', null, x[1])); a.appendChild(D.el('span', 'muted small', x[2])); g.appendChild(a); });
    return g;
  }
  function welcome(host) {
    host.appendChild(D.el('h1', null, 'Learn ' + D.lang.name));
    host.appendChild(D.el('p', 'lead', 'The course is made of units. Each has a few lessons, then a story, reading, listening, translation and writing on the same theme.'));
    host.appendChild(D.el('h2', null, 'Where would you like to start?'));
    var bands = bandsOf(), g = D.el('div', 'stack');
    var b0 = D.el('button', 'levelcard'); b0.type = 'button'; b0.appendChild(D.el('b', null, 'I am new to ' + D.lang.name)); b0.className += ' first'; b0.appendChild(D.el('span', 'muted', 'Start with the first lesson.')); b0.addEventListener('click', function () { startLevel(bands[0]); var n = D.nextStep(); if (n) D.go(D.stepHash(n.c.id, n.st)); else D.reroute(); }); g.appendChild(b0);
    if (bands.length > 1) {
      g.appendChild(D.el('p', 'muted', 'Or choose your level. You can change it later, and every lesson is open.'));
      bands.slice(bands[0] === 'A1' ? 1 : 0).forEach(function (b) { var c = D.el('button', 'levelcard'); c.type = 'button'; c.appendChild(D.el('b', null, D.levelName(b))); c.appendChild(D.el('span', 'muted', D.levelText(b))); c.addEventListener('click', function () { startLevel(b); D.reroute(); }); g.appendChild(c); });
      g.appendChild(levelTests());
    } else { var l = D.el('a', 'btn', 'I know some already: let me choose a lesson'); l.href = '#/lessons'; l.addEventListener('click', function () { startLevel(bands[0]); }); g.appendChild(l); }
    host.appendChild(g);
  }

  /* not sure which level: the test of the last unit of each level */
  function levelTests() {
    var p = D.el('p', 'muted'), b = bandsOf(), n = 0; p.appendChild(document.createTextNode('Not sure? Try the test of the last unit of a level: '));
    b.slice(0, -1).forEach(function (x) { var u = D.units(x).filter(function (c) { return !c.optional; }), c = u[u.length - 1], t = c && D.steps(c.id).filter(function (s) { return s.part === 'test'; })[0]; if (!t) return; if (n++) p.appendChild(document.createTextNode(', ')); var a = D.el('a', null, x); a.href = D.stepHash(c.id, t); p.appendChild(a); });
    p.appendChild(document.createTextNode('. If you get most of it, start with the next level.')); if (!n) p.hidden = true; return p;
  }

  /* ---- lessons: the contents page ---- */
  D.screen('lessons', function (host, args) {
    var bands = bandsOf(), nx = D.nextStep(), b = bands.indexOf(args.id) >= 0 ? args.id : (nx ? nx.c.band : bands[0]), q = '';
    host.classList.add('wide'); host.appendChild(D.el('h1', null, 'Lessons'));
    host.appendChild(D.el('p', 'muted', 'Every unit and its lessons. Nothing is locked: open any one you like.'));
    if (bands.length > 1) { host.appendChild(levelTests()); var tabs = D.el('div', 'tabsbar'); tabs.setAttribute('role', 'tablist'); bands.forEach(function (x) { var t = D.el('button', null, D.levelName(x)); t.type = 'button'; t.setAttribute('role', 'tab'); t.setAttribute('aria-selected', x === b ? 'true' : 'false'); t.addEventListener('click', function () { D.go('#/lessons/' + x); }); tabs.appendChild(t); }); host.appendChild(tabs); }
    var fi = D.el('input', 'field'); fi.type = 'search'; fi.placeholder = 'Filter these lessons, for example: ' + ({ es: 'past, por, directions', fr: 'past, gender, directions', nl: 'past, word order, directions', ru: 'genitive, aspect, directions', ar: 'past, plural, directions', ga: 'past, genitive, directions' }[D.lang.code] || 'past, directions'); fi.setAttribute('aria-label', 'Filter lessons'); fi.style.maxWidth = '460px'; host.appendChild(fi);
    var body = D.el('div'); host.appendChild(body); var hits = null, turn = 0; fi.addEventListener('input', function () { q = fold(fi.value); var my = ++turn; D.search.lessonHits(fi.value).then(function (h) { if (my === turn) { hits = h; draw(); } }); });
    function fold(s) { return String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim(); }
    function unit(c) {
      var t = tally(c), ls = c.lessons.filter(function (l) { return !q || hits && hits[l.id] || fold(l.title + ' ' + (l.te || '') + ' ' + c.title).indexOf(q) >= 0; }); if (q && !ls.length) return null;
      var r = D.el('section', 'unitrow'), h = D.el('div', 'uhead'), a = D.el('a', 'utitle'); a.href = '#/ch/' + c.id; a.appendChild(D.el('span', 'tag', D.unitName(c))); a.appendChild(D.el('b', null, c.title)); h.appendChild(a);
      if (c.goal) h.appendChild(D.el('p', 'muted small', c.goal));
      var st = D.steps(c.id), ns = st.filter(function (s) { return s.part === 'story'; }).length, bits = [plural(c.lessons.length, 'lesson')]; if (ns) bits.push(plural(ns, 'story part')); var rest = st.length - c.lessons.length - ns; if (rest) bits.push(rest + ' more steps');
      h.appendChild(D.el('p', 'small', bits.join(' · '))); h.appendChild(bar(t.d, t.t)); h.appendChild(D.el('p', 'small muted', t.d + ' of ' + t.t + ' steps done')); r.appendChild(h);
      var ol = D.el('ol', 'steps'); ls.forEach(function (l) { var i = c.lessons.indexOf(l), s = st.filter(function (x) { return x.part === 'lesson' && x.id === l.id; })[0] || { part: 'lesson', id: l.id, title: l.title, te: l.te }; ol.appendChild(stepRow(c, s, i + 1, nx && nx.c.id === c.id && nx.st.id === l.id)); });
      r.appendChild(ol); return r;
    }
    function draw() {
      D.clear(body); var cs = D.units(b), main = cs.filter(function (c) { return !c.optional; }), deep = cs.filter(function (c) { return c.optional; }), any = 0;
      main.forEach(function (c) { var u = unit(c); if (u) { any++; body.appendChild(u); } });
      if (deep.length) { var det = D.el('details', 'deeper'); det.open = !!q; det.appendChild(D.el('summary', null, 'Going deeper: ' + plural(deep.length, 'optional unit'))); deep.forEach(function (c) { var u = unit(c); if (u) { any++; det.appendChild(u); } }); if (det.childNodes.length > 1) body.appendChild(det); }
      if (!any) { body.appendChild(D.el('p', 'muted', 'No lesson at this level matches. The search box at the top looks through all levels.')); }
    }
    draw(); if (nx && nx.c.band === b && !args.id) { var el = body.querySelector('.step.next'); if (el && el.getBoundingClientRect().top > window.innerHeight) el.scrollIntoView({ block: 'center' }); }
  });

  /* ---- one unit ---- */
  D.screen('chapter', function (host, args) {
    var c = D.courseChapter(args.ch.id), t = tally(c), un = D.units(c.band).filter(function (x) { return !x.optional; }), st = D.steps(c.id), next = st.filter(function (s) { return D.stepState(c.id, s) !== 'done'; })[0];
    var up = D.el('a', 'kicker', D.levelName(c.band) + ' · ' + D.unitName(c) + (c.optional ? '' : ' of ' + un.length)); up.href = '#/lessons/' + c.band; host.appendChild(up);
    host.appendChild(D.el('h1', null, c.title)); if (c.goal) host.appendChild(D.el('p', 'lead', c.goal));
    var head = D.el('div', 'continue'), l = D.el('div'); l.appendChild(D.el('b', 'ctitle', next ? (t.d ? 'Next: ' : 'First: ') + next.title : 'You have done every step of this unit')); l.appendChild(D.el('div', 'muted', t.d + ' of ' + t.t + ' steps done')); l.appendChild(bar(t.d, t.t)); head.appendChild(l);
    if (next) { var go = D.el('a', 'btn primary big', t.d ? 'Continue' : 'Start'); go.href = D.stepHash(c.id, next); head.appendChild(go); } host.appendChild(head);
    if ((args.ch.canDo || []).length) { var det = D.el('details', 'cando'); det.open = !t.d; det.appendChild(D.el('summary', null, 'What you will be able to do')); var ul = D.el('ul'); args.ch.canDo.forEach(function (x) { ul.appendChild(D.el('li', null, x)); }); det.appendChild(ul); host.appendChild(det); }
    host.appendChild(D.el('p', 'muted', 'Do the lessons in order. After that, the rest can be done in any order, and you can leave out what does not interest you.'));
    var n = 0;
    D.PARTS.forEach(function (pt) {
      var its = st.filter(function (s) { return s.part === pt[0]; }); if (!its.length) return; var nd = its.filter(function (s) { return D.stepState(c.id, s) === 'done'; }).length;
      var sec = D.el('section', 'upart'), h = D.el('h2'); h.appendChild(document.createTextNode(D.partName(pt[0], c) + ' ')); h.appendChild(D.el('span', 'cnt' + (nd === its.length ? ' all' : ''), nd + ' of ' + its.length)); sec.appendChild(h);
      sec.appendChild(D.el('p', 'muted small', D.PARTWHAT[pt[0]].replace(/\ba LANG/g, (/^[AEIO]/.test(D.lang.name) ? 'an ' : 'a ') + D.lang.name).replace(/LANG/g, D.lang.name))); var ol = D.el('ol', 'steps'); its.forEach(function (s) { n++; ol.appendChild(stepRow(c, s, pt[0] === 'lesson' ? its.indexOf(s) + 1 : its.length > 1 ? its.indexOf(s) + 1 : '', next && s === next)); }); sec.appendChild(ol); host.appendChild(sec);
    });
    var pap = args.ch.paper;
    if (pap) {
      var ps = D.el('section', 'upart'); ps.id = 'paper'; ps.appendChild(D.el('h2', null, pap.title)); ps.appendChild(D.el('p', null, pap.note));
      var pl = D.el('ul', 'steps'); pap.parts.forEach(function (x) { var s = st.filter(function (z) { return z.part === x[2] && z.id === x[3]; })[0]; if (!s) return; var li = D.el('li', 'step ' + D.stepState(c.id, s)), a = D.el('a'); a.href = D.stepHash(c.id, s); a.appendChild(tick(D.stepState(c.id, s))); a.appendChild(D.el('span', 'no', '')); var t = D.el('span'); t.appendChild(D.el('b', null, x[0] + ': ')); t.appendChild(document.createTextNode(s.title)); t.appendChild(D.el('span', 'small muted', '  ' + x[1])); a.appendChild(t); li.appendChild(a); pl.appendChild(li); });
      ps.appendChild(pl); host.appendChild(ps);
    }
    var pending = c.lessons.filter(function (x) { return !D.isDone(c.id, 'lesson', x.id); }), know = D.el('div', 'row'); know.style.marginTop = '26px'; host.appendChild(know);
    function ask() {
      D.clear(know); if (!pending.length) return;
      know.appendChild(D.btn('I already know the lessons in this unit', 'btn', function () {
        D.clear(know); know.appendChild(D.el('p', null, 'Tick ' + plural(pending.length, 'lesson') + ' as done? You can still open them.'));
        var yes = D.btn('Yes, tick them', 'btn primary', function () { pending.forEach(function (x) { D.done(c.id, 'lesson', x.id); }); D.toast('Lessons ticked.'); D.reroute(); }); know.appendChild(yes); know.appendChild(D.btn('Cancel', 'btn ghost', ask)); yes.focus();
      }));
      var i = D.units(c.band).indexOf(c), nu = D.units()[D.units().map(function (x) { return x.id; }).indexOf(c.id) + 1]; if (nu) { var a = D.el('a', 'btn ghost', 'Go to the next unit'); a.href = '#/ch/' + nu.id; know.appendChild(a); }
    }
    ask();
  });

  /* ---- phone ---- */
  D.screen('phone', function (host) {
    var pr = D.lang.practice, url = 'https://matt-mccrea.github.io/Fluidez/' + pr.url.replace(/^(\.\.\/)+/, ''), ll = D.get('prog', {}).lastLesson;
    host.appendChild(D.el('h1', null, 'Practise on your phone'));
    host.appendChild(D.el('p', 'lead', pr.name + ' is the phone app that goes with this course: short rounds on words, verb forms, phrases and grammar.'));
    var sp = D.el('div', 'phonebox'), im = D.el('img'); im.src = 'qr.svg'; im.alt = 'QR code for ' + url; im.width = 190; im.height = 190; sp.appendChild(im);
    var ol = D.el('ol'); ['Point your phone camera at this square, or type ' + url, 'On an iPhone tap Share, then Add to Home Screen, so it opens like an app.'].forEach(function (x) { ol.appendChild(D.el('li', null, x)); });
    if (ll) { var lc = D.courseChapter(ll.ch), lt = lc && lc.lessons[ll.i - 1], li = D.el('li', null, 'To practise your last lesson' + (lt ? ' (' + lt.title + ')' : '') + ', tap the card at the top of the board, then Change place' + (D.lang.code === 'es' ? ' (Cambiar lugar)' : '') + ', and type this code: '); li.appendChild(D.el('b', 'code', ll.band + ' ' + ll.n + '.' + ll.i)); ol.appendChild(li); }
    else ol.appendChild(D.el('li', null, 'Finish a lesson here and a code appears, so the phone knows what to practise.'));
    sp.appendChild(ol); host.appendChild(sp);
    var a = D.el('a', 'btn', 'Open ' + pr.name + ' on this computer'); a.href = pr.url; host.appendChild(a);
  });

  /* ---- backup: export and merge-import ---- */
  function prefix() { return 'desk.' + D.lang.code + '.'; }
  function exportAll() {
    var data = {}, p = prefix(), i, k, raw;
    for (i = 0; i < localStorage.length; i++) { k = localStorage.key(i); if (k.indexOf(p) === 0) { raw = localStorage.getItem(k); try { data[k.slice(p.length)] = JSON.parse(raw); } catch (e) { /* skip unreadable */ } } }
    return { format: 'desk-backup', v: 1, lang: D.lang.code, ts: D.now(), data: data };
  }
  var SHAPE = { prog: 'o', ans: 'o', set: 'o', notes: 'a', words: 'a', errs: 'a', writing: 'a', back: 'a' };
  function validate(obj) {
    if (!obj || typeof obj !== 'object' || obj.format !== 'desk-backup') return 'This is not a Desk backup file.';
    if (obj.lang !== D.lang.code) return 'This backup is for another language (' + obj.lang + '), not ' + D.lang.code + '.';
    if (!obj.data || typeof obj.data !== 'object' || Array.isArray(obj.data)) return 'The backup has no data in it.';
    var bad = null;
    Object.keys(obj.data).forEach(function (k) {
      var v = obj.data[k], t = SHAPE[k];
      if (t === 'a' && !Array.isArray(v)) bad = bad || 'The part called "' + k + '" is damaged.';
      if (t === 'o' && (!v || typeof v !== 'object' || Array.isArray(v))) bad = bad || 'The part called "' + k + '" is damaged.';
    });
    return bad;
  }
  function entryKey(k, e) { if (e && e.id != null) return 'i' + e.id; if (k === 'words' && e) return 'w' + e.x; return 't' + (e && e.ts) + '|' + (e && (e.ref || e.x) || ''); }
  function mergeKey(k, cur, inc) {
    if (cur == null) return inc;
    if (k === 'prog') {
      var out = {}, dn = {}, a = cur.done || {}, b = inc.done || {};
      Object.keys(a).concat(Object.keys(b)).forEach(function (key) { var x = a[key], y = b[key]; dn[key] = x && y ? Math.min(x, y) : (x || y); });
      var la = cur.lastLesson, lb = inc.lastLesson;
      out.done = dn; out.last = cur.last || inc.last;
      if (la || lb) out.lastLesson = la && lb ? ((lb.ts || 0) > (la.ts || 0) ? lb : la) : (la || lb);
      Object.keys(inc).concat(Object.keys(cur)).forEach(function (key) { if (!(key in out)) out[key] = key in cur ? cur[key] : inc[key]; });
      return out;
    }
    if (k === 'ans') { var o2 = {}; Object.keys(inc).forEach(function (key) { o2[key] = inc[key]; }); Object.keys(cur).forEach(function (key) { o2[key] = cur[key]; }); return o2; }
    if (Array.isArray(cur) && Array.isArray(inc)) {
      var seen = {}, res = [], byId = {};
      cur.forEach(function (e) { seen[entryKey(k, e)] = 1; res.push(e); byId[entryKey(k, e)] = e; });
      inc.forEach(function (e) {
        var kk = entryKey(k, e);
        if (!seen[kk]) { seen[kk] = 1; res.push(e); byId[kk] = e; }
        else if (k === 'writing' && e.versions && byId[kk].versions) {
          var have = {}; byId[kk].versions.forEach(function (v) { have[v.ts] = 1; });
          e.versions.forEach(function (v) { if (!have[v.ts]) byId[kk].versions.push(v); });
          byId[kk].versions.sort(function (x, y) { return x.ts - y.ts; }); byId[kk].done = byId[kk].done || e.done;
        }
      });
      if (k === 'errs' || k === 'notes' || k === 'words') res.sort(function (x, y) { return (y.ts || 0) - (x.ts || 0); });
      return k === 'errs' ? res.slice(0, 400) : res;
    }
    if (inc && typeof inc === 'object' && !Array.isArray(inc) && cur && typeof cur === 'object') { var o3 = {}; Object.keys(inc).forEach(function (key) { o3[key] = inc[key]; }); Object.keys(cur).forEach(function (key) { o3[key] = cur[key]; }); return o3; }
    return cur;
  }
  function mergeInto(obj) { Object.keys(obj.data).forEach(function (k) { D.set(k, mergeKey(k, D.get(k, null), obj.data[k])); }); applyLook(); D.renderRail(); }
  D.backup = { exportAll: exportAll, validate: validate, merge: mergeKey, mergeInto: mergeInto };

  function download(obj, name) {
    var blob = new Blob([JSON.stringify(obj, null, 1)], { type: 'application/json' }), a = D.el('a'); a.href = URL.createObjectURL(blob); a.download = name;
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000);
  }

  D.screen('settings', function (host) {
    var s = D.get('set', {}), n = 0;
    function save(k, v) { D.update('set', {}, function (o) { o[k] = v; }); applyLook(); }
    function group(title, hint) { var g = D.el('section'); g.appendChild(D.el('h2', null, title)); if (hint) g.appendChild(D.el('p', 'muted', hint)); host.appendChild(g); return g; }
    function radios(parent, name, opts, cur, fn) {
      var f = D.el('fieldset'); f.style.border = '0'; f.style.padding = '0'; var lg = D.el('legend', 'small muted', name); lg.className = 'small muted'; f.appendChild(lg);
      var row = D.el('div', 'row');
      opts.forEach(function (o) {
        var id = 'st' + (++n), l = D.el('label', 'btn'), r = D.el('input'); r.type = 'radio'; r.name = name.replace(/\W/g, ''); r.value = o[0]; r.id = id; r.checked = cur === o[0];
        r.addEventListener('change', function () { if (r.checked) fn(o[0]); }); l.appendChild(r); l.appendChild(document.createTextNode(' ' + o[1])); row.appendChild(l);
      });
      f.appendChild(row); parent.appendChild(f);
    }
    host.appendChild(D.el('h1', null, 'Settings'));

    var look = group('Look');
    radios(look, 'Theme', [['light', 'Light'], ['dark', 'Dark']], s.theme || 'light', function (v) { save('theme', v); });
    radios(look, 'Text size', [['n', 'Normal'], ['l', 'Large'], ['x', 'Larger']], s.read || 'n', function (v) { save('read', v); });

    var bands = bandsOf();
    if (bands.length > 1) { var st = group('Your level', 'Home and Lessons open at this level until you have done some steps.'); radios(st, 'Level', bands.map(function (b) { return [b, D.levelName(b)]; }), s.startBand || bands[0], function (v) { save('startBand', v); }); }
    if (D.lang.code === 'es') { var vg = group('Vosotros'); radios(vg, 'The you all of Spain (vosotros) in verb tables', [['', 'Hide it'], ['y', 'Show it']], s.vosotros ? 'y' : '', function (v) { save('vosotros', !!v); }); }

    var bk = group('Back up and restore', 'Your work is kept in this browser only. Save a file now and then. Restoring adds to what is here and never overwrites it.');
    var row = D.el('div', 'row'); bk.appendChild(row);
    row.appendChild(D.btn('Save a backup file', 'btn primary', function () { download(exportAll(), 'desk-' + D.lang.code + '-' + new Date().toISOString().slice(0, 10) + '.json'); }));
    var fl = D.el('input'); fl.type = 'file'; fl.accept = 'application/json,.json'; fl.id = 'importfile'; fl.setAttribute('aria-label', 'Choose a backup file to restore');
    row.appendChild(fl);
    var msg = D.el('div', 'small'); msg.setAttribute('aria-live', 'polite'); bk.appendChild(msg);
    fl.addEventListener('change', function () {
      D.clear(msg); var f = fl.files && fl.files[0]; if (!f) return;
      var rd = new FileReader();
      rd.onload = function () {
        var obj; try { obj = JSON.parse(rd.result); } catch (e) { msg.appendChild(D.el('div', 'flag', 'That file could not be read as a backup.')); return; }
        var bad = validate(obj); if (bad) { msg.appendChild(D.el('div', 'flag', bad)); return; }
        var keys = Object.keys(obj.data);
        msg.appendChild(D.el('p', null, 'This backup holds ' + keys.length + ' kinds of saved work' + (obj.ts ? ', saved ' + new Date(obj.ts).toLocaleDateString() : '') + '. It will be added to what is here.'));
        msg.appendChild(D.btn('Add it to this browser', 'btn primary', function () { mergeInto(obj); D.toast('Backup added.'); D.reroute(); }));
      };
      rd.onerror = function () { msg.appendChild(D.el('div', 'flag', 'That file could not be read.')); };
      rd.readAsText(f);
    });

    var er = group('Start again', 'This deletes every lesson tick, answer, note, saved word and piece of writing for ' + D.lang.name + ' in this browser. Save a backup first.');
    var ci = D.input({ label: 'Type ERASE to confirm' }); ci.lang = 'en'; ci.dir = 'ltr'; ci.placeholder = 'Type ERASE'; ci.style.maxWidth = '200px';
    var eb = D.btn('Erase everything', 'btn', function () {
      var p = prefix(), kill = [], i; for (i = 0; i < localStorage.length; i++) if (localStorage.key(i).indexOf(p) === 0) kill.push(localStorage.key(i));
      kill.forEach(function (k) { localStorage.removeItem(k); }); applyLook(); D.renderRail(); D.toast('Everything for ' + D.lang.name + ' is erased.'); D.go('#/');
    });
    eb.disabled = true; ci.addEventListener('input', function () { eb.disabled = ci.value.trim() !== 'ERASE'; });
    var r2 = D.el('div', 'row'); r2.appendChild(ci); r2.appendChild(eb); er.appendChild(r2);
  });
})();
