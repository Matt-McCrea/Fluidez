/* DESK course page, chapter page, settings. Contract: docs/desktop/SPEC.md */
(function () {
  'use strict';
  var D = window.Desk;
  var READ = { n: '1.125rem', l: '1.125rem', x: '1.125rem' };

  function applyLook() {
    var s = D.get('set', {});
    document.documentElement.dataset.theme = s.theme || 'light';
    document.documentElement.style.setProperty('--readsize', READ[s.read] || READ.n); document.documentElement.style.fontSize = { n: '16px', l: '18px', x: '20.5px' }[s.read] || '16px';
  }
  var start0 = D.start;
  D.start = function () { applyLook(); return start0.apply(D, arguments); };

  function chapters() { return D.units(); }
  function bandsOf() { var out = [], seen = {}; chapters().forEach(function (c) { if (!seen[c.band]) { seen[c.band] = 1; out.push(c.band); } }); return out; }
  function tally(c) { return D.lessonTally(c.id); }
  function bar(d, t) {
    var b = D.el('div', 'bar'), i = D.el('i'); i.style.width = (t ? Math.round(100 * d / t) : 0) + '%'; b.appendChild(i);
    b.setAttribute('role', 'progressbar'); b.setAttribute('aria-valuemin', '0'); b.setAttribute('aria-valuemax', String(t)); b.setAttribute('aria-valuenow', String(d)); b.setAttribute('aria-label', d + ' of ' + t + ' done');
    return b;
  }
  function plural(n, w) { return n + ' ' + w + (n === 1 ? '' : 's'); }
  function stepKind(s, c) { if (s.part !== 'lesson') return D.partName(s.part, c); var i = c.lessons.map(function (l) { return l.id; }).indexOf(s.id) + 1; return 'Lesson ' + i + ' of ' + c.lessons.length; }
  /* lessons done are the measure of a unit; what else was done is said beside it */
  var DID = { story: ['story part', 'read', 1], texts: ['text', 'read', 1], hear: ['listening piece', 'heard', 1], listen: ['dictation', 'done', 1], translate: ['translation', 'done', 1], scene: ['conversation', 'had', 1], talk: ['speaking page', 'done', 1], write: ['text of your own', 'written'] };
  function lessonLine(c, short) {
    var t = tally(c), te = testOf(c), out = t.d + ' of ' + t.t + ' lessons done'; if (te) { var st = D.stepState(c.id, te), g = D.gotOf(c.id, 'test', te.id); out += st === 'done' ? ', the test done' + (g ? ' (' + g[0] + ' of ' + g[1] + ' right)' : '') : st === 'half' && g && !short ? ', the test taken (' + g[0] + ' of ' + g[1] + ' right)' : ''; }
    return out + '.';
  }
  function alsoLine(c) {
    var o = []; Object.keys(DID).forEach(function (p) { var n = D.steps(c.id).filter(function (s) { return s.part === p && D.stepState(c.id, s) === 'done'; }).length; if (n) o.push(p === 'write' ? plural(n, 'text') + ' of your own written' : plural(n, DID[p][0]) + ' ' + DID[p][1]); });
    return o.length ? 'Also: ' + o.join(', ') + '.' : '';
  }
  function testOf(c) { return D.steps(c.id).filter(function (s) { return s.part === 'test'; })[0] || null; }
  function gotWords(c, s) { if (s.part !== 'lesson' && s.part !== 'test' || D.stepState(c.id, s) === 'done') return ''; var g = D.gotOf(c.id, s.part, s.id); return !g || !g[0] && s.part === 'lesson' ? '' : s.part === 'test' ? g[0] + ' of ' + g[1] + ' right' : g[0] + ' of ' + g[1] + ' exercises'; }
  function tick(state) { var t = D.el('span', state === 'done' ? 'tick' : state === 'half' ? 'halftick' : 'notick', state === 'done' ? '✓' : state === 'half' ? '◐' : ''); t.setAttribute('aria-label', state === 'done' ? 'done' : state === 'half' ? 'started, not finished' : 'not done'); return t; }
  function stepRow(c, s, i, isNext, kind) {
    var li = D.el('li', 'step ' + D.stepState(c.id, s) + (isNext ? ' next' : '')), a = D.el('a'); a.href = D.stepHash(c.id, s);
    a.appendChild(tick(D.stepState(c.id, s))); a.appendChild(D.el('span', 'no', String(i)));
    var two = s.part === 'story' || s.part === 'texts', nm = two ? D.names(s.id, s.title) : null, lt = D.lessonTitle({ title: two ? nm.main : s.title, te: two ? nm.te : s.part === 'lesson' ? s.te : '' }); if (!two || !nm.te) D.tagTitle(lt.firstChild, s.part); if (kind && s.part !== 'lesson') lt.insertBefore(D.el('span', 'kindtag', D.partName(s.part, c)), lt.firstChild); var gw = gotWords(c, s); if (gw) lt.appendChild(D.el('span', 'small muted', '  ' + gw)); a.appendChild(lt); if (isNext) a.appendChild(D.el('span', 'nexttag', 'next'));
    li.appendChild(a); return li;
  }
  /* a lesson has one number everywhere: its place among the lessons of its unit. The other steps have none. */
  function lessonNo(c, s) { var i = s.part === 'lesson' ? c.lessons.map(function (l) { return l.id; }).indexOf(s.id) : -1; return i < 0 ? '' : i + 1; }
  /* after a test that is not enough yet: the mark, and the lessons to look at again */
  function testLook(host, c) {
    var te = testOf(c), g = te && D.gotOf(c.id, 'test', te.id), ids = D.lookOf(c.id); if (!g || D.stepState(c.id, te) === 'done') return;
    var p = D.el('p', null); p.appendChild(link(D.stepHash(c.id, te), 'The test')); p.appendChild(document.createTextNode(': ' + g[0] + ' of ' + g[1] + ' right.'));
    var ls = ids.map(function (id) { return c.lessons.filter(function (l) { return l.id === id; })[0]; }).filter(Boolean);
    if (ls.length) { p.appendChild(document.createTextNode(' Look again at ')); ls.forEach(function (l, i) { if (i) p.appendChild(document.createTextNode(', ')); p.appendChild(link('#/ch/' + c.id + '/lesson/' + encodeURIComponent(l.id), l.title)); }); p.appendChild(document.createTextNode('.')); }
    host.appendChild(p);
  }
  function startLevel(b) { var c = D.units(b).filter(function (x) { return !x.optional; })[0]; if (c) D.startAt(c.id); else D.update('set', {}, function (o) { o.startBand = b; }); applyLook(); }
  function fresh() { var p = D.get('prog', {}); return ![p.done, p.half, p.got].some(function (o) { return Object.keys(o || {}).length; }) && !D.setting('startBand'); }

  /* ---- home ---- */
  function link(href, text, cls) { var a = D.el('a', cls || '', text); a.href = href; return a; }
  /* the face of the desk, as on its phone app: the name (in both scripts where there are two), a word of welcome, the app's own pattern (theme.css) */
  var FACE = { es: { hello: 'Bienvenida' }, ga: { hello: 'Fáilte' }, fr: { hello: 'Bienvenue' }, nl: { hello: 'Welkom' }, ru: { native: 'Свобо́дно', hello: 'Добро́ пожа́ловать' }, ar: { native: 'طَلَاقَة فُصْحَى', hello: 'أَهْلًا' }, lev: { native: 'طَلَاقَة', hello: 'أَهْلًا' }, el: { native: 'Άπταιστα', hello: 'Καλώς ήρθατε' } };
  function face(host) {
    var f = FACE[D.lang.code] || {}, b = D.el('div', 'face'), n = D.el('p', 'fname'); b.dataset.face = D.lang.code;
    n.appendChild(D.el('span', 'fbrand', D.brand())); if (f.native) { var s = D.el('span', 'fnative', f.native); s.lang = D.lang.bcp; s.dir = D.lang.dir; s.dataset.nosnd = '1'; n.appendChild(s); } b.appendChild(n);
    if (f.hello) { var h = D.el('p', 'fhello'); h.appendChild(D.el('span', null, 'Welcome')); h.appendChild(D.target(f.hello, { plain: true })); var sb = D.sayBtn(f.hello); if (sb) h.appendChild(sb); b.appendChild(h); }
    host.appendChild(b);
  }
  /* beside the page: the words of the next lesson, with their sound */
  var NUM = ['', 'one', 'two', 'three', 'four', 'five', 'six'];
  function sixWords(grid, nx) {
    var c = nx ? nx.c : D.units().filter(function (x) { return !x.optional; })[0], lid = nx && nx.st.part === 'lesson' ? nx.st.id : null; if (!c) return;
    D.loadChapter(c.id).then(function (ch) {
      if (!grid.isConnected) return;
      var L = ch.lessons.filter(function (l) { return l.id === lid; })[0] || ch.lessons.filter(function (l) { return !D.isDone(ch.id, 'lesson', l.id); })[0]; if (!L) return;
      var ws = (L.words || []).filter(function (w) { return w.x && w.en && String(w.x).length <= 28 && !/…|\.\.\.|_/.test(w.x); }).slice(0, 6); if (ws.length < 3) return;
      var side = D.el('aside', 'sixwords'), h = D.el('h2', null, 'Lesson ' + (ch.lessons.indexOf(L) + 1) + ' in ' + NUM[ws.length] + ' words'); h.id = 'sixw'; side.setAttribute('aria-labelledby', 'sixw'); side.appendChild(h); side.appendChild(D.el('p', 'lt', L.title));
      var ul = D.el('ul'); ws.forEach(function (w) { var li = D.el('li'); li.appendChild(D.target(w.x)); var sb = D.sayBtn(w.x); if (sb) li.appendChild(sb); var t = Array.isArray(w.tr) ? w.tr[0] : w.tr; if (t) { var tr = D.el('span', 'tr', t); tr.dir = 'ltr'; li.appendChild(tr); } li.appendChild(D.el('span', 'en', w.en)); ul.appendChild(li); }); side.appendChild(ul);
      side.appendChild(link(D.stepHash(ch.id, { part: 'lesson', id: L.id }), D.isDone(ch.id, 'lesson', L.id) || D.stepState(ch.id, { part: 'lesson', id: L.id }) ? 'Open the lesson' : 'Start the lesson', 'go')); grid.appendChild(side);
    }, function () {});
  }
  function homeGrid(page) { page.classList.add('wide'); face(page); var g = D.el('div', 'homegrid'), m = D.el('div', 'homemain'); g.appendChild(m); page.appendChild(g); return { grid: g, main: m }; }
  D.screen('home', function (page) {
    var hg = homeGrid(page), host = hg.main;
    /* a desk may put its own card first (D.lang.homeTop(host, fresh)), or say something before the course and stop there by returning true */
    if (D.lang.homeTop && D.lang.homeTop(host, fresh())) return;
    if (fresh()) { welcome(host); sixWords(hg.grid, null); return; }
    var nx = D.nextStep(), done = Object.keys(D.get('prog', {}).done || {}).length; sixWords(hg.grid, nx);
    host.appendChild(D.el('h1', null, 'What to do next'));
    awayCard(host);
    if (nx) {
      var card = D.el('div', 'continue'), left = D.el('div'), got = gotWords(nx.c, nx.st), go = D.el('a', 'btn primary big', done || got ? 'Continue' : 'Start'); go.href = D.stepHash(nx.c.id, nx.st);
      left.appendChild(D.el('div', 'tag', nx.c.band + ' ' + D.unitName(nx.c) + ', ' + nx.c.title)); var ct = D.el('b', 'ctitle', nx.st.part === 'lesson' ? '' : D.partName(nx.st.part, nx.c) + ': '); ct.appendChild(D.nameNode(nx.st.id, nx.st.title, nx.st.part)); left.appendChild(ct); if (nx.st.part === 'lesson') left.appendChild(D.el('div', 'muted', stepKind(nx.st, nx.c) + (got ? ', ' + got + ' done' : ''))); else { var hte = D.teNode(nx.st.id, nx.st.title, 'te'); if (hte) left.appendChild(hte); }
      card.appendChild(left); card.appendChild(go); host.appendChild(card);
      var t = tally(nx.c), te = testOf(nx.c), halfT = te && D.stepState(nx.c.id, te);
      if (te && t.d === t.t && nx.st.part !== 'test' && halfT !== 'done') { var tp = D.el('p', 'muted', 'The lessons of this unit are done. You can also '); tp.appendChild(link(D.stepHash(nx.c.id, te), halfT === 'half' ? 'take the test again' : 'take the test')); tp.appendChild(document.createTextNode(' and go on to the next unit.')); host.appendChild(tp); }
    } else courseDone(host);
    dueBox(host); goOver(host); storyCard(host, nx); if (D.lang.homeMore) D.lang.homeMore(host, nx);   /* a desk's own card after the story (the Levantine desk: Standard Arabic reading) */
    if (nx) {
      var un = D.units(nx.c.band).filter(function (c) { return !c.optional; }), ln = 0, ld = 0;
      un.forEach(function (c) { var y = tally(c); ln += y.t; ld += y.d; });
      host.appendChild(D.el('h2', null, D.unitName(nx.c) + (nx.c.optional ? '' : ' of ' + un.length) + ': ' + nx.c.title));
      host.appendChild(D.el('p', 'muted', lessonLine(nx.c, true))); host.appendChild(bar(tally(nx.c).d, tally(nx.c).t)); var al = alsoLine(nx.c); if (al) host.appendChild(D.el('p', 'small muted', al));
      testLook(host, nx.c);
      /* from the next step on; what was begun and left is one line, not the list again */
      var all = D.order(nx.c.id), from = all.map(function (s) { return s.part + '/' + s.id; }).indexOf(nx.st.part + '/' + nx.st.id), open = all.filter(function (s, i) { return i >= from && D.stepState(nx.c.id, s) === ''; }), earlier = all.filter(function (s, i) { return i < from && D.stepState(nx.c.id, s) === ''; }), halfs = all.filter(function (s) { return s.part !== 'test' && D.stepState(nx.c.id, s) === 'half'; });
      if (halfs.length) { var hp = D.el('p', null, 'Started, not finished: '); if (halfs.length < 3) halfs.forEach(function (s, i) { if (i) hp.appendChild(document.createTextNode(', ')); var ha = D.nameNode(s.id, s.title, s.part, 'a'); ha.href = D.stepHash(nx.c.id, s); hp.appendChild(ha); var g = gotWords(nx.c, s); if (g) hp.appendChild(document.createTextNode(' (' + g + (s.part === 'lesson' ? ' done' : '') + ')')); }); else hp.appendChild(link('#/ch/' + nx.c.id, halfs.length + ' steps')); host.appendChild(hp); }
      var ol = D.el('ol', 'steps'); open.concat(earlier).slice(0, 6).forEach(function (s) { ol.appendChild(stepRow(nx.c, s, lessonNo(nx.c, s), s.id === nx.st.id && s.part === nx.st.part, true)); }); host.appendChild(ol);
      var more = D.el('div', 'row'), ua = D.el('a', 'btn', 'See the whole unit'); ua.href = '#/ch/' + nx.c.id; more.appendChild(ua); var la2 = D.el('a', 'btn ghost', 'Choose another lesson'); la2.href = '#/lessons/' + nx.c.band; more.appendChild(la2); host.appendChild(more);
      var early = D.units(nx.c.band).filter(function (c) { return !c.optional && c.id !== nx.c.id && un.indexOf(c) < un.indexOf(nx.c) && !D.unitDone(c.id) && (tally(c).d || D.steps(c.id).some(function (s) { return D.stepState(c.id, s); })); }).slice(0, 3);
      if (early.length) { var ep = D.el('p', 'small muted', 'Not finished: '); early.forEach(function (c, i) { if (i) ep.appendChild(document.createTextNode(', ')); ep.appendChild(link('#/ch/' + c.id, D.unitName(c) + ', ' + c.title)); }); host.appendChild(ep); }
      var p0 = D.get('prog', {}), m = p0.last && /^#\/ch\/([^\/]+)\/([^\/]+)\/(.+)$/.exec(p0.last), lastDone = 0; Object.keys(p0.done || {}).forEach(function (k) { lastDone = Math.max(lastDone, p0.done[k]); });
      if (m && p0.last !== D.stepHash(nx.c.id, nx.st) && (p0.lastTs || 0) > lastDone) { var lc = D.courseChapter(m[1]), ls = lc && D.steps(lc.id).filter(function (s) { return s.part === m[2] && s.id === decodeURIComponent(m[3]); })[0]; if (ls && D.stepState(lc.id, ls) !== 'done') { var lp = D.el('p', 'small muted', 'You were last looking at: '); lp.appendChild(link(p0.last, D.stepName(ls) + ' (' + lc.band + ' ' + D.unitName(lc) + ')')); host.appendChild(lp); } }
      var lv = D.el('p', 'small muted', 'Level ' + D.levelName(nx.c.band) + ': ' + ld + ' of ' + ln + ' lessons done. '); lv.appendChild(link('#/check/' + nx.c.band, 'Check your level')); host.appendChild(lv);
    }
    host.appendChild(D.el('h2', null, 'Looking for something?')); host.appendChild(jumps());
  });
  /* mistakes of an earlier day, or questions of finished lessons whose day has come, wait under Continue */
  function goOver(host) { var n = D.review ? D.review.mistakes().length : 0; if (!n && !(D.review && D.review.lessonsDue())) return; var p = D.el('p', 'goover'), a = D.el('a', 'btn', n && n <= 30 ? 'Go over ' + n + ' from earlier lessons' : 'Go over earlier lessons'); a.href = '#/review'; p.appendChild(a); host.appendChild(p); }
  /* writing and texts that wait for a second go */
  function dueBox(host) {
    var due = D.dueWork(); if (!due.length) return; var box = D.el('div', 'duebox');
    due.slice(0, 3).forEach(function (x) { var r = D.el('div', 'row between'); r.appendChild(D.el('span', null, x.t)); r.appendChild(link(x.h, x.b, 'btn small')); box.appendChild(r); });
    if (due.length > 3) box.appendChild(link('#/mywork/writing', (due.length - 3) + ' more in My work', 'small')); host.appendChild(box);
  }
  /* what the story stopped at: the last line of the part before, where it was read; else how this part begins */
  function opening(x, into) {
    var l = D.storyList(), i = l.map(function (y) { return y.c.id + '/' + y.e.id; }).indexOf(x.c.id + '/' + x.e.id), pv = i > 0 && D.stepState(l[i - 1].c.id, { part: 'story', id: l[i - 1].e.id }) === 'done' ? l[i - 1] : null, at = pv || x;
    D.loadChapter(at.c.id).then(function (c) {
      var s = (c.story || []).filter(function (z) { return z.id === at.e.id; })[0], all = s ? [].concat.apply([], s.paras || []) : []; if (!all.length || !into.isConnected) return;
      var q = D.el('div', 'opening'); if (pv) q.appendChild(D.el('div', 'small muted', 'The last part ended:')); q.appendChild(D.target(pv ? all[all.length - 1].x : all.slice(0, 2).map(function (z) { return z.x; }).join(' '), { plain: true })); into.appendChild(q);
    }, function () {});
  }
  function storyName(x) { var b = D.el('b', 'ctitle', 'Part ' + x.n + ': '); b.appendChild(D.nameNode(x.e.id, x.e.title, 'story')); return b; }
  function storyCard(host, nx) {
    var x = D.storyDue(); if (!x || nx && nx.st.part === 'story' && nx.st.id === x.e.id && nx.c.id === x.c.id) return;
    var href = '#/ch/' + x.c.id + '/story/' + encodeURIComponent(x.e.id);
    if (!D.storyOpen(x)) return;
    var card = D.el('div', 'continue storycard'), l = D.el('div'); l.appendChild(D.el('div', 'tag', 'The story' + (nx && x.c.id !== nx.c.id ? ', ' + x.c.band + ' ' + D.unitName(x.c) : ''))); l.appendChild(storyName(x)); var te = D.teNode(x.e.id, x.e.title, 'te'); if (te) l.appendChild(te);
    card.appendChild(l); card.appendChild(link(href, 'Read it', 'btn')); host.appendChild(card); opening(x, l);
  }
  /* back after more than ten days: where you were, and three ways back in */
  var AWAY = 10;
  function awayCard(host) {
    var aw = D.setting('away'), p = D.get('prog', {}); if (!aw) return;
    var since = 0; [p.done || {}, p.half || {}].forEach(function (o) { Object.keys(o).forEach(function (k) { since = Math.max(since, o[k]); }); }); if (since > aw.ts) return;
    var ll = p.lastLesson, c = ll && D.courseChapter(ll.ch), L = c && c.lessons.filter(function (l) { return l.id === ll.lesson; })[0]; if (!L) return;
    var b = D.el('div', 'panel away'), r = D.el('div', 'row'); b.appendChild(D.el('p', null, 'Last time: ' + D.unitName(c) + ', lesson ' + ll.i + ', ' + D.dot(L.title)));
    var bw = link('#/review/words/' + c.id + '/' + encodeURIComponent(L.id), 'Go over its words', 'btn'); r.appendChild(bw);
    var l = D.storyList().filter(function (x) { return D.stepState(x.c.id, { part: 'story', id: x.e.id }) === 'done'; }), last = l[l.length - 1]; if (last) r.appendChild(link('#/ch/' + last.c.id + '/story/' + encodeURIComponent(last.e.id), 'Read the last part of the story again', 'btn'));
    r.appendChild(D.btn('Go on', 'btn ghost', function () { D.update('set', {}, function (o) { delete o.away; }); D.reroute(); })); b.appendChild(r); host.appendChild(b);
  }
  D.visited = function () {
    var s = D.get('set', {}), v = s.visit, now = D.now(); if (v && D.day(now) === D.day(v)) return;
    D.update('set', {}, function (o) { if (v && now - v > AWAY * 86400000) o.away = { ts: now }; o.visit = now; });
  };
  function courseDone(host) {
    var bands = bandsOf(), b = bands[bands.length - 1];
    host.appendChild(D.el('p', 'lead', 'You have done the lessons and the tests to the end of the course.'));
    var r = D.el('div', 'row'); r.appendChild(link('#/end/' + b, 'See what you can do now', 'btn primary')); r.appendChild(link('#/reading', 'Read something', 'btn')); r.appendChild(link('#/lessons', 'Go back to a lesson', 'btn ghost')); host.appendChild(r);
  }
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
    } else { var l = D.el('a', 'btn', 'I know some already: let me choose a lesson'); l.href = '#/lessons'; l.addEventListener('click', function () { startLevel(bands[0]); }); g.appendChild(l); }
    g.appendChild(levelTests());
    host.appendChild(g);
  }

  /* not sure where to start: the level check of each level */
  function levelTests() {
    var p = D.el('p', 'muted'), b = bandsOf(); p.appendChild(document.createTextNode(b.length > 1 ? 'Not sure? Take a level check: ' : 'Not sure where to start? '));
    b.forEach(function (x, i) { if (i) p.appendChild(document.createTextNode(', ')); p.appendChild(link('#/check/' + x, b.length > 1 ? x : 'Take the level check')); });
    p.appendChild(document.createTextNode('. About 30 questions from the whole level. The result says where to start.')); return p;
  }

  /* ---- lessons: the contents page ---- */
  D.screen('lessons', function (host, args) {
    var bands = bandsOf(), nx = D.nextStep(), b = bands.indexOf(args.id) >= 0 ? args.id : (nx ? nx.c.band : bands[0]), q = '';
    host.classList.add('wide'); face(host); host.appendChild(D.el('h1', null, 'Lessons'));
    host.appendChild(D.el('p', 'muted', 'Every unit and its lessons. Nothing is locked: open any one you like.'));
    host.appendChild(levelTests()); if (!D.units(b).some(function (c) { return (c.counts || {}).hear || (c.counts || {}).talk; }) && D.units().some(function (c) { return (c.counts || {}).hear; })) host.appendChild(D.el('p', 'muted', b + ' has no listening and no speaking pages yet, because its texts have no recordings.')); if (bands.length > 1) { var tabs = D.el('div', 'tabsbar'); tabs.setAttribute('role', 'tablist'); bands.forEach(function (x) { var t = D.el('button', null, D.levelName(x)); t.type = 'button'; t.setAttribute('role', 'tab'); t.setAttribute('aria-selected', x === b ? 'true' : 'false'); t.addEventListener('click', function () { D.go('#/lessons/' + x); }); tabs.appendChild(t); }); host.appendChild(tabs); }
    var fi = D.el('input', 'field'); fi.type = 'search'; fi.placeholder = 'Filter these lessons, for example: ' + ({ es: 'past, por, directions', fr: 'past, gender, directions', nl: 'past, word order, directions', ru: 'genitive, aspect, directions', el: 'aorist, genitive, directions', ar: 'past, plural, directions', ga: 'past, genitive, directions' }[D.lang.code] || 'past, directions'); fi.setAttribute('aria-label', 'Filter lessons'); fi.style.maxWidth = '460px'; host.appendChild(fi);
    var body = D.el('div'); host.appendChild(body); var hits = null, turn = 0; fi.addEventListener('input', function () { q = fold(fi.value); var my = ++turn; D.search.lessonHits(fi.value).then(function (h) { if (my === turn) { hits = h; draw(); } }); });
    function fold(s) { return String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim(); }
    function unit(c) {
      var t = tally(c), ls = c.lessons.filter(function (l) { return !q || hits && hits[l.id] || fold(l.title + ' ' + (l.te || '') + ' ' + c.title).indexOf(q) >= 0; }); if (q && !ls.length) return null;
      var r = D.el('section', 'unitrow'), h = D.el('div', 'uhead'), a = D.el('a', 'utitle'); a.href = '#/ch/' + c.id; a.appendChild(D.el('span', 'tag', D.unitName(c))); a.appendChild(D.el('b', null, c.title)); h.appendChild(a);
      if (c.goal) h.appendChild(D.el('p', 'muted small', c.goal));
      var st = D.steps(c.id), ns = st.filter(function (s) { return s.part === 'story'; }).length, bits = [plural(c.lessons.length, 'lesson')]; if (ns) bits.push(plural(ns, 'story part')); var rest = st.length - c.lessons.length - ns; if (rest) bits.push(rest + ' more steps');
      h.appendChild(D.el('p', 'small', bits.join(' · '))); h.appendChild(bar(t.d, t.t)); h.appendChild(D.el('p', 'small muted', lessonLine(c))); r.appendChild(h);
      var ol = D.el('ol', 'steps'); ls.forEach(function (l) { var i = c.lessons.indexOf(l), s = st.filter(function (x) { return x.part === 'lesson' && x.id === l.id; })[0] || { part: 'lesson', id: l.id, title: l.title, te: l.te }; ol.appendChild(stepRow(c, s, i + 1, nx && nx.c.id === c.id && nx.st.id === l.id)); });
      r.appendChild(ol); return r;
    }
    function draw() {
      D.clear(body); var cs = D.units(b), main = cs.filter(function (c) { return !c.optional; }), deep = cs.filter(function (c) { return c.optional; }), any = 0;
      main.forEach(function (c) { var u = unit(c); if (u) { any++; body.appendChild(u); } });
      if (deep.length) { var det = D.el('details', 'deeper'); det.open = !!q; det.appendChild(D.el('summary', null, 'Going deeper: ' + plural(deep.length, 'optional unit'))); deep.forEach(function (c) { var u = unit(c); if (u) { any++; det.appendChild(u); } }); if (det.childNodes.length > 1) body.appendChild(det); }
      if (!any) {
        var els = bands.filter(function (x) { return x !== b && D.units(x).some(function (c) { return c.lessons.some(function (l) { return hits && hits[l.id] || fold(l.title + ' ' + (l.te || '') + ' ' + c.title).indexOf(q) >= 0; }); }); }), np = D.el('p', 'muted', 'No lesson at this level matches. ' + (els.length ? 'There are some at ' : 'The search box at the top looks through all levels.'));
        els.forEach(function (x, i) { if (i) np.appendChild(document.createTextNode(', ')); var xb = D.btn(x, 'linkbtn', function () { try { sessionStorage.setItem(D.key('lfilter'), fi.value); } catch (e) { /* none */ } D.go('#/lessons/' + x); }); np.appendChild(xb); }); if (els.length) np.appendChild(document.createTextNode('.')); body.appendChild(np);
      }
    }
    try { var keptF = sessionStorage.getItem(D.key('lfilter')); sessionStorage.removeItem(D.key('lfilter')); if (keptF) { fi.value = keptF; fi.dispatchEvent(new Event('input')); } } catch (e) { /* none */ }
    draw(); if (nx && nx.c.band === b && !args.id) { var el = body.querySelector('.step.next'); if (el && el.getBoundingClientRect().top > window.innerHeight) el.scrollIntoView({ block: 'center' }); }
  });

  /* ---- one unit ---- */
  /* what the learner wrote in a unit, oldest first: texts, and answers in their own words */
  function ownWriting(chId) {
    var out = []; D.get('writing', []).forEach(function (w) { if (w.ch === chId && w.versions.length) out.push({ title: w.task || 'Writing', text: w.versions[w.versions.length - 1].text, ts: w.versions[0].ts, h: '#/ch/' + chId + '/write/' + encodeURIComponent(w.item || '') }); });
    return out.sort(function (a, b) { return a.ts - b.ts; });
  }
  function canList(list) { var ul = D.el('ul', 'ticked'); list.forEach(function (x) { ul.appendChild(D.el('li', null, x)); }); return ul; }
  function writingBox(w, head) { var d = D.el('div', 'ownbox'); d.appendChild(D.el('div', 'small muted', head + w.title)); var t = D.el('div', 'reading', w.text); t.lang = D.lang.bcp; t.dir = D.lang.dir; t.style.whiteSpace = 'pre-wrap'; d.appendChild(t); d.appendChild(link(w.h, 'Open it', 'small')); return d; }
  function canDoOf(ch) { var l = ch.canDo || []; return l.length ? l : (ch.lessons || []).map(function (x) { return x.canDo; }).filter(Boolean); }
  /* the lessons of a unit whose test questions are not all right yet (wrong, empty or kept in the last test, and not put right since),
     in lesson order, each with how many are left. Before this was kept: the lessons the test named. */
  function stillMissing(c, ch) {
    var m = D.missOf(c.id), n = {};
    if (m) Object.keys(m).forEach(function (k) { if (m[k]) n[m[k]] = (n[m[k]] || 0) + 1; }); else (D.lookOf(c.id) || []).forEach(function (id) { n[id] = 0; });
    return (ch.lessons || []).filter(function (l) { return n.hasOwnProperty(l.id); }).map(function (l) { return { l: l, left: n[l.id], of: (ch.test || []).filter(function (t) { return t.lesson === l.id; }).length }; });
  }
  /* what a unit lets you do. All clear: the unit's own list, ticked. Something missing: the can do of each lesson, ticked only when its test questions were right or put right since */
  function canBox(c, ch, done) {
    var miss = done ? stillMissing(c, ch) : [], ids = miss.map(function (x) { return x.l.id; }), per = (ch.lessons || []).filter(function (l) { return l.canDo; });
    if (!done || !miss.length || !per.length) { var u = canList(canDoOf(ch)); if (!done || miss.length) u.className = ''; return { ul: u, all: done && !miss.length }; }
    var ul = D.el('ul', 'ticked');
    per.forEach(function (l) { var li = D.el('li', null, l.canDo); if (ids.indexOf(l.id) >= 0) { li.className = 'notyet'; li.appendChild(document.createTextNode(' ')); li.appendChild(D.el('span', 'small muted', 'to look at again')); } ul.appendChild(li); });
    return { ul: ul, all: false };
  }
  /* the end of a unit: what you can do now, what you wrote, the next unit */
  function unitEnd(host, c, ch) {
    var p = D.el('section', 'panel unitend'), can = canDoOf(ch), own = ownWriting(c.id), te = testOf(c), g = te && D.gotOf(c.id, 'test', te.id), us = D.units().filter(function (x) { return !x.optional; }), nu = c.optional ? null : us[us.map(function (x) { return x.id; }).indexOf(c.id) + 1], last = !c.optional && (!nu || nu.band !== c.band);
    p.appendChild(D.el('h2', null, D.unitName(c) + ' is done')); if (g) p.appendChild(D.el('p', 'muted', 'The test: ' + g[0] + ' of ' + g[1] + ' right.'));
    /* what the test showed missing is not ticked until its questions are right: those lessons stand apart, with a link */
    var look = stillMissing(c, ch), cb = canBox(c, ch, true);
    if (can.length) { p.appendChild(D.el('h3', null, cb.all ? 'What you can do now' : 'What this unit teaches')); p.appendChild(cb.ul); }
    if (look.length) {
      p.appendChild(D.el('h3', null, 'To look at again')); var lu = D.el('ul', 'lookagain');
      look.forEach(function (x) { var l = x.l, li = D.el('li'), hd = D.el('div'); hd.appendChild(link('#/ch/' + c.id + '/lesson/' + encodeURIComponent(l.id), l.title)); if (x.left && x.of) hd.appendChild(D.el('span', 'muted', ', ' + x.left + ' of ' + x.of + ' test questions to put right')); li.appendChild(hd); lu.appendChild(li); });
      p.appendChild(lu); p.appendChild(D.el('p', 'small muted', 'The questions you missed in the test come back on Home from tomorrow. When they are right, the tick comes.'));
    }
    if (own.length) { p.appendChild(D.el('h3', null, 'What you wrote')); p.appendChild(writingBox(own[0], '')); if (own.length > 1) p.appendChild(link('#/mywork/writing', 'All your writing is in My work', 'small')); }
    var r = D.el('div', 'row'); r.style.marginTop = '16px';
    if (last && D.units(c.band).every(function (x) { return x.optional || D.unitDone(x.id); })) { r.appendChild(link('#/end/' + c.band, 'The end of ' + c.band, 'btn primary')); if (nu) r.appendChild(link('#/ch/' + nu.id, 'Go to ' + nu.band + ' ' + D.unitName(nu), 'btn')); }
    else if (nu) { r.appendChild(link('#/ch/' + nu.id, 'Go to ' + (nu.band !== c.band ? nu.band + ' ' : '') + D.unitName(nu) + ', ' + nu.title, 'btn primary')); }
    p.appendChild(r);
    var x = nu && D.storyDue(); if (x && x.c.id === nu.id) { var sp = D.el('div', 'storynext'); sp.appendChild(D.el('div', 'small muted', 'The story goes on there')); var sn = storyName(x); sn.className = ''; sp.appendChild(sn); p.appendChild(sp); opening(x, sp); }
    host.appendChild(p);
  }
  /* the end of a level (and of the course): #/end/<level> */
  D.screen('end', function (host, a) {
    var bands = bandsOf(), b = bands.indexOf(a.id) >= 0 ? a.id : bands[0], un = D.units(b).filter(function (c) { return !c.optional; }), nb = bands[bands.indexOf(b) + 1], dn = un.filter(function (c) { return D.unitDone(c.id); }).length;
    host.appendChild(D.el('h1', null, dn === un.length ? 'The end of ' + D.levelName(b) : D.levelName(b) + ': ' + dn + ' of ' + un.length + ' units done'));
    var box = D.el('div'); host.appendChild(box); box.appendChild(D.el('p', 'muted', 'Opening the level'));
    var at = location.hash;
    Promise.all(un.map(function (c) { return D.loadChapter(c.id).catch(function () { return null; }); })).then(function (chs) {
      if (location.hash !== at) return; D.clear(box);
      var own = []; un.forEach(function (c) { own = own.concat(ownWriting(c.id)); }); own.sort(function (x, y) { return x.ts - y.ts; });
      if (own.length) { box.appendChild(D.el('h2', null, own.length > 1 ? 'The first and the latest thing you wrote' : 'What you wrote')); var two = D.el('div', 'twocol'); two.appendChild(writingBox(own[0], '')); if (own.length > 1) two.appendChild(writingBox(own[own.length - 1], '')); box.appendChild(two); }
      box.appendChild(D.el('h2', null, nb ? 'Where to go now' : 'What is left'));
      var r = D.el('div', 'row'), nu = nb && D.units(nb).filter(function (c) { return !c.optional; })[0];
      if (nu) r.appendChild(link('#/ch/' + nu.id, 'Go to ' + D.levelName(nb), 'btn primary'));
      r.appendChild(link('#/reading', 'Read something', nu ? 'btn' : 'btn primary')); var mk = D.get('errs', []).length; if (mk) r.appendChild(link('#/mywork/mistakes', plural(mk, 'mistake') + ' to go over', 'btn')); if (D.lang.practice) r.appendChild(link('#/phone', 'Practise on your phone', 'btn')); r.appendChild(link('#/check/' + b, 'Take the level check', 'btn')); box.appendChild(r);
      if (!nb) box.appendChild(D.el('p', 'muted', 'This is the last level of the course. The lessons, the texts and the story stay open.'));
      box.appendChild(D.el('h2', null, dn === un.length ? 'What you can do now' : 'What this level teaches'));
      un.forEach(function (c, i) { var ch = chs[i]; if (!ch) return; var can = canDoOf(ch); if (!can.length) return; var h = D.el('h3'); h.appendChild(link('#/ch/' + c.id, D.unitName(c) + ', ' + c.title)); box.appendChild(h); box.appendChild(canBox(c, ch, D.unitDone(c.id)).ul); });
    });
  });
  D.screen('chapter', function (host, args) {
    var c = D.courseChapter(args.ch.id), t = tally(c), un = D.units(c.band).filter(function (x) { return !x.optional; }), st = D.steps(c.id), over = D.unitDone(c.id), next = D.nextIn(c.id), can = canDoOf(args.ch), got = next ? gotWords(c, next) : '', touched = st.some(function (s) { return D.stepState(c.id, s); });
    var up = D.el('a', 'kicker', D.levelName(c.band) + ' · ' + D.unitName(c) + (c.optional ? '' : ' of ' + un.length)); up.href = '#/lessons/' + c.band; host.appendChild(up);
    host.appendChild(D.el('h1', null, c.title)); if (c.goal) host.appendChild(D.el('p', 'lead', c.goal));
    if (over) unitEnd(host, c, args.ch);
    var head = D.el('div', 'continue'), l = D.el('div'); l.appendChild(D.el('b', 'ctitle', next ? (over ? 'Still open: ' : touched || got ? 'Next: ' : 'First: ') + D.stepName(next) : 'You have done every step of this unit')); l.appendChild(D.el('div', 'muted', lessonLine(c))); l.appendChild(bar(t.d, t.t)); var al = alsoLine(c); if (al) l.appendChild(D.el('div', 'small muted', al)); head.appendChild(l);
    if (next) { var go = D.el('a', over ? 'btn' : 'btn primary big', over ? 'Do it' : touched || got ? 'Continue' : 'Start'); go.href = D.stepHash(c.id, next); head.appendChild(go); } if (next || !over) host.appendChild(head);
    if (!over && can.length) { var det = D.el('details', 'cando'); det.open = !t.d; det.appendChild(D.el('summary', null, 'What you will be able to do')); var ul = D.el('ul'); can.forEach(function (x) { ul.appendChild(D.el('li', null, x)); }); det.appendChild(ul); host.appendChild(det); }
    if (!over) host.appendChild(D.el('p', 'muted', 'Do the lessons in order.' + (c.lessons.length > 4 && st.some(function (s) { return s.part === 'story'; }) ? ' The story starts after lesson 3.' : '') + ' The rest can be done in any order, and you can leave out what does not interest you. The unit is done when its lessons' + (testOf(c) ? ' and its test' : '') + ' are done.'));
    var n = 0;
    D.PARTS.forEach(function (pt) {
      var its = st.filter(function (s) { return s.part === pt[0]; }); if (!its.length) return; var nd = its.filter(function (s) { return D.stepState(c.id, s) === 'done'; }).length;
      var sec = D.el('section', 'upart'), h = D.el('h2'); h.appendChild(document.createTextNode(D.partName(pt[0], c) + ' ')); h.appendChild(D.el('span', 'cnt' + (nd === its.length ? ' all' : ''), nd + ' of ' + its.length)); sec.appendChild(h);
      sec.appendChild(D.el('p', 'muted small', D.PARTWHAT[pt[0]].replace(/\ba LANG/g, (/^[AEIO]/.test(D.lang.name) ? 'an ' : 'a ') + D.lang.name).replace(/LANG/g, D.lang.name))); var ol = D.el('ol', 'steps'); its.forEach(function (s) { n++; ol.appendChild(stepRow(c, s, its.length > 1 || pt[0] === 'lesson' ? its.indexOf(s) + 1 : '', next && s.id === next.id && s.part === next.part)); }); sec.appendChild(ol); host.appendChild(sec);
    });
    var pap = args.ch.paper;
    if (pap) {
      var ps = D.el('section', 'upart'); ps.id = 'paper'; ps.appendChild(D.el('h2', null, pap.title)); ps.appendChild(D.el('p', null, pap.note));
      var pl = D.el('ul', 'steps'); pap.parts.forEach(function (x) { var s = st.filter(function (z) { return z.part === x[2] && z.id === x[3]; })[0]; if (!s) return; var li = D.el('li', 'step ' + D.stepState(c.id, s)), a = D.el('a'); a.href = D.stepHash(c.id, s); a.appendChild(tick(D.stepState(c.id, s))); a.appendChild(D.el('span', 'no', '')); var t = D.el('span'); t.appendChild(D.el('b', null, x[0] + ': ')); t.appendChild(document.createTextNode(s.title)); t.appendChild(D.el('span', 'small muted', '  ' + x[1])); a.appendChild(t); li.appendChild(a); pl.appendChild(li); });
      ps.appendChild(pl); host.appendChild(ps);
    }
    /* 'I already know this unit' ticks every part of it (lessons, story, reading, listening, writing, test), so Home goes on to the next unit */
    var pending = D.steps(c.id).filter(function (s) { return D.stepState(c.id, s) !== 'done'; }), know = D.el('div', 'row'); know.style.marginTop = '26px'; host.appendChild(know);
    function ask() {
      D.clear(know); if (!pending.length) return;
      know.appendChild(D.btn('I already know this unit', 'btn', function () {
        D.clear(know); var te = pending.filter(function (s) { return s.part === 'test'; })[0];
        know.appendChild(D.el('p', null, 'Tick all ' + plural(pending.length, 'part') + ' of this unit as done, lessons, reading, listening, writing and the test? You can still open them.'));
        var yes = D.btn('Yes, tick them', 'btn primary', function () { pending.forEach(function (s) { D.done(c.id, s.part, s.id, { k: 1 }); }); D.toast('Unit ticked.'); D.reroute(); }); know.appendChild(yes);
        if (te) { var ta = D.el('a', 'btn', 'Take the test to be sure'); ta.href = D.stepHash(c.id, te); know.appendChild(ta); }
        know.appendChild(D.btn('Cancel', 'btn ghost', ask)); yes.focus();
      }));
      var i = D.units(c.band).indexOf(c), nu = D.units()[D.units().map(function (x) { return x.id; }).indexOf(c.id) + 1]; if (nu) { var a = D.el('a', 'btn ghost', 'Go to the next unit'); a.href = '#/ch/' + nu.id; know.appendChild(a); }
    }
    ask();
  });

  /* ---- phone ---- */
  D.screen('phone', function (host) {
    var pr = D.lang.practice, ll = D.get('prog', {}).lastLesson, url = D.phoneUrl(D.placeCode(ll)), bare = D.phoneUrl('');
    host.appendChild(D.el('h1', null, 'Practise on your phone'));
    host.appendChild(D.el('p', 'lead', pr.name + ' is the phone app that goes with this course: short rounds on words, verb forms, phrases and grammar.'));
    var sp = D.el('div', 'phonebox'), im = D.qr(url, 190); sp.appendChild(im);
    var ol = D.el('ol'); ['Point your phone camera at this square' + (ll ? '. It opens the app at your last lesson. You can also type ' : ', or type ') + bare, 'On an iPhone tap Share, then Add to Home Screen, so it opens like an app.'].forEach(function (x) { ol.appendChild(D.el('li', null, x)); });
    if (ll) { var lc = D.courseChapter(ll.ch), lt = lc && lc.lessons[ll.i - 1], li = D.el('li', null, 'Your last lesson' + (lt ? ' is ' + lt.title : '') + '. If the app is open already, tap the card at the top of the board, then Change place' + (D.lang.code === 'es' ? ' (Cambiar lugar)' : '') + ', and type this code: '); li.appendChild(D.el('b', 'code', ll.band + ' ' + ll.n + '.' + ll.i)); ol.appendChild(li); ol.appendChild(D.el('li', null, 'The code covers every lesson since your last code.')); }
    else ol.appendChild(D.el('li', null, 'Finish a lesson here and a code appears, so the phone knows what to practise.'));
    if (/^(ru|ar|lev)$/.test(D.lang.code)) ol.appendChild(D.el('li', null, 'Practise the letters there too: ' + (D.lang.code === 'ar' ? 'Script, then Letters.' : 'Letters.')));
    sp.appendChild(ol); host.appendChild(sp);
    var a = D.el('a', 'btn', 'Open ' + pr.name + ' on this computer'); a.href = pr.url + (ll ? '#' + D.placeCode(ll) : ''); host.appendChild(a);
  });

  /* ---- backup: export and merge-import ---- */
  function prefix() { return 'desk.' + D.lang.code + '.'; }
  function exportAll() {
    var data = {}, p = prefix(), i, k, raw;
    for (i = 0; i < localStorage.length; i++) { k = localStorage.key(i); if (k.indexOf(p) === 0) { raw = localStorage.getItem(k); try { data[k.slice(p.length)] = JSON.parse(raw); } catch (e) { /* skip unreadable */ } } }
    return { format: 'desk-backup', v: 1, lang: D.lang.code, ts: D.now(), data: data };
  }
  var SHAPE = { prog: 'o', ans: 'o', set: 'o', notes: 'a', words: 'a', errs: 'a', writing: 'a', back: 'a', rev: 'o' };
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
      out.done = dn; out.last = cur.last || inc.last; if (cur.knew || inc.knew) out.knew = Object.assign({}, inc.knew, cur.knew);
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
      return k === 'errs' ? D.capErrors(res) : res;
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
    if (D.sound && D.sound.settings) D.sound.settings(look, radios, save);

    var bands = bandsOf();
    if (bands.length > 1) { var st = group('Your level', 'Home goes to the start of this level. Nothing you have done is lost.'); radios(st, 'Level', bands.map(function (b) { return [b, D.levelName(b)]; }), s.startBand || bands[0], function (v) { startLevel(v); }); }
    if (D.lang.code === 'es') { var vg = group('Vosotros'); radios(vg, 'The you all of Spain (vosotros) in verb tables', [['', 'Hide it'], ['y', 'Show it']], s.vosotros ? 'y' : '', function (v) { save('vosotros', !!v); }); }

    if (D.tour) { var tg = group('The tour', 'A short walk round the desk, one stop at a time.'); tg.appendChild(D.btn('Take the tour again', 'btn', function () { D.tour.start(); })); }

    var bk = group('Back up and restore', 'Your work is kept in this browser only. Save a file now and then. Restoring adds to what is here and never overwrites it.');
    var row = D.el('div', 'row'); bk.appendChild(row);
    row.appendChild(D.btn('Save a backup file', 'btn primary', function () { download(exportAll(), 'desk-' + D.lang.code + '-' + new Date().toISOString().slice(0, 10) + '.json'); }));
    var fl = D.el('input'); fl.type = 'file'; fl.accept = 'application/json,.json'; fl.id = 'importfile'; fl.setAttribute('aria-label', 'Choose a backup file to restore');
    fl.className = 'sr'; var fll = D.el('label', 'btn filebtn', 'Restore from a file'); fll.htmlFor = 'importfile'; row.appendChild(fl); row.appendChild(fll);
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
    var ci = D.input({ label: 'Type ERASE to confirm' }); ci.lang = 'en'; ci.dir = 'ltr'; ci.placeholder = 'Type ERASE'; ci.dataset.nobar = '1'; ci.style.maxWidth = '200px';
    var eb = D.btn('Erase everything', 'btn', function () {
      var p = prefix(), kill = [], i; for (i = 0; i < localStorage.length; i++) if (localStorage.key(i).indexOf(p) === 0) kill.push(localStorage.key(i));
      kill.forEach(function (k) { localStorage.removeItem(k); }); applyLook(); D.renderRail(); D.toast('Everything for ' + D.lang.name + ' is erased.'); D.go('#/');
    });
    eb.disabled = true; ci.addEventListener('input', function () { eb.disabled = ci.value.trim() !== 'ERASE'; });
    var r2 = D.el('div', 'row'); r2.appendChild(ci); r2.appendChild(eb); er.appendChild(r2);
  });
})();
