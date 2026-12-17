/* ============================================================================
 * EL GRAMMATA: stage 0, the Greek letters course (docs/greek/research-script.md).
 *
 * Eight lessons from data/letters.js. Each is a card (what to look at, the
 * letters, the words) and then a round of its own kinds, mixed with earlier
 * letters one in four. Eight of ten right passes the lesson. The exit test is the
 * thirty items of EL_EXAM (ten letters, ten words, ten signs): 24 right opens the
 * board and sets the start band (it says nothing of the level).
 *
 * Round kinds: sound (letter to sound), hear (hear a letter, pick it), shape
 * (capital and small), read (a word: how is it said), build (letter tiles, the
 * accent included), rule (a word that shows one of the lesson's sound rules: how is
 * it said), caps (a word in capitals, as on a sign: how is it said) and sign (a sign
 * in capitals: what is it).
 * Every letter and lesson word is an SRS item (ids b:l: b:s: b:r: b:b: b:u: b:c: b:g:).
 * Progress is kept in aptaista.grammata.
 * ========================================================================== */
window.ELGrammata = (function () {
  var UI = window.UI, EL = window.EL, GC = window.ELCore;
  var KEY = 'aptaista.grammata';
  var PASS = 8, ROUND = 10, EXAM = 30, EXAM_PASS = 24, EXAM_A2 = 28;
  var HUE = '#2f5d8a';
  var host = function () { return document.getElementById('stage-host'); };
  var nav = { board: function () {}, push: function () {}, back: function () {}, round: function () {} };
  var lastItem = null;

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  function clear(n) { while (n && n.firstChild) n.removeChild(n.firstChild); }
  function button(cls, text, fn) {
    var b = el('button', cls, text);
    b.type = 'button';
    if (fn) b.addEventListener('click', fn);
    return b;
  }
  function letters() { return window.EL_LETTERS || []; }
  function lessons() { return window.EL_LESSONS || []; }
  function lessonN(n) { return lessons().filter(function (l) { return l.n === n; })[0] || null; }
  function rnd(rng) { return (rng || Math.random)(); }
  function pick(a, rng) { return a.length ? a[Math.floor(rnd(rng) * a.length)] : null; }
  function shuffle(a, rng) { return GC.shuffle(a, rng); }
  function wordTr(w) { return w.tr || EL.translit(w.el); }
  /* No accent, no dots: for comparing words by their letters. */
  function bare(s) { return EL.strip(s); }
  function shown(W) { return W.caps ? EL.caps(W.el) : W.el; }

  // ---- progress -----------------------------------------------------------------
  var mem = null;
  function load() {
    if (mem) return mem;
    try { mem = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { mem = {}; }
    mem.passed = mem.passed || {};
    mem.exam = mem.exam || {};
    return mem;
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(mem || {})); } catch (e) {} }
  function state() { return load(); }
  function unlocked() { return !!load().exam.passed; }
  function lessonOpen(n) { return !!lessonN(n); }               // none is locked: the order is only a suggestion
  function lessonDone(n) { return !!load().passed[n]; }
  function started() { var s = load(); return !!(s.started || s.exam.passed || (window.Profile && window.Profile.placed())); }
  function _reset() { mem = null; }
  function markStarted() { load().started = true; save(); }
  /* Every letter known in the letters games: the games open exactly as after the test. */
  function openAll() {
    var s = load();
    s.started = true; s.exam.passed = true; s.exam.by = 'games';
    lessons().forEach(function (l) { if (!s.passed[l.n]) s.passed[l.n] = 'games'; });
    if (!window.Profile.placed()) window.Profile.set('A1');
    window.Profile.markPlaced();
    save();
  }
  /* Every letter of a lesson known in the letter games: the lesson counts as passed. Its cards were
   * not read, though, so its sound rules are not counted as taught (lessonTaught). */
  function passByGames(n) { var s = load(); if (lessonN(n) && !s.passed[n]) { s.passed[n] = 'games'; save(); } }
  function lessonTaught(n) { var s = load(); return s.passed[n] === true || (!!s.exam.passed && s.exam.by !== 'games'); }
  function gamesCard(w) { if (window.ELAbc) w.appendChild(window.ELAbc.entryCard()); }

  // ---- item building ----------------------------------------------------------------
  function base(over) {
    var it = { kind: 'grammata', play: 'choose', cefr: 'A1', bonus: 0, topic: 'grammata', level: null, stage0: true };
    for (var k in over) it[k] = over[k];
    return it;
  }
  /* Letters that look or sound alike (the `fam` field) come first among the wrong options. */
  function distinctPick(L, pool, rng, valueOf, bad) {
    var cands = pool.filter(function (o) { return o.id !== L.id; });
    var near = L.fam ? cands.filter(function (o) { return o.fam === L.fam; }) : [];
    var rest = cands.filter(function (o) { return near.indexOf(o) === -1; });
    var out = [], seen = {};
    seen[valueOf(L)] = 1;
    shuffle(near, rng).concat(shuffle(rest, rng)).forEach(function (o) {
      var v = valueOf(o);
      if (out.length >= 3 || !v || seen[v] || (bad && bad(o))) return;
      seen[v] = 1; out.push(v);
    });
    return out.length === 3 ? out : null;
  }
  function sameSound(L) { return function (o) { return o.snd === L.snd; }; }
  function hasSound(l) { return !!l.snd; }

  function soundItem(L, pool, rng, hear) {
    if (!hasSound(L)) return null;
    var snd = pool.filter(hasSound);
    var say = { t: L.nm, v: 'el' };
    var it;
    if (hear) {
      var wrong = distinctPick(L, snd, rng, function (o) { return o.ch; }, sameSound(L));
      if (!wrong) return null;
      it = base({ id: 'b:l:' + L.id, answer: L.ch, options: shuffle([L.ch].concat(wrong), rng), optEl: true, optBig: true,
        promptSay: say, say: say, note: L.name + ': ' + L.say, el: L.ch, drill: 'letter', hear: true, prompt: '',
        hearLabel: 'Listen, then pick the letter', level: 'full' });
      return it;
    }
    var wr = distinctPick(L, snd, rng, function (o) { return o.snd; }, sameSound(L));
    if (!wr) return null;
    return base({ id: 'b:l:' + L.id, prompt: L.ch, pEl: true, pBig: true, level: 'full', sub: 'Which sound is it?',
      answer: L.snd, ansLatin: true, options: shuffle([L.snd].concat(wr), rng), optEl: false,
      say: say, note: L.name + ': ' + L.say, el: L.ch, drill: 'letter' });
  }
  /* A capital and its small letter: given one, pick the other. */
  function shapeItem(L, pool, rng) {
    var toSmall = rnd(rng) < 0.5;
    var from = toSmall ? L.up : L.ch, ans = toSmall ? L.ch : L.up;
    var wrong = distinctPick(L, pool, rng, function (o) { return toSmall ? o.ch : o.up; });
    if (!wrong) return null;
    return base({ id: 'b:s:' + L.id + ':' + (toSmall ? 's' : 'c'), prompt: from, pEl: true, pBig: true, level: 'full',
      sub: toSmall ? 'Which is the small letter?' : 'Which is the capital letter?',
      answer: ans, options: shuffle([ans].concat(wrong), rng), optEl: true, optBig: true,
      say: { t: L.nm, v: 'el' }, note: L.up + ' ' + L.ch + ' (' + L.name + ')', el: from, drill: 'shape' });
  }
  /* Three other sound lines: those of other words, of about the same length, never the same line. */
  function wrongLines(W, wordPool, rng) {
    var t = wordTr(W), ans = bare(W.el);
    var cands = wordPool.filter(function (o) { return o !== W && wordTr(o) !== t && bare(o.el) !== ans && !/\s/.test(o.el); });
    var near = cands.filter(function (o) { return Math.abs(bare(o.el).length - ans.length) <= 2; });
    var out = [], seen = {};
    seen[t] = 1;
    shuffle(near, rng).concat(shuffle(cands, rng)).forEach(function (o) {
      var v = wordTr(o);
      if (out.length < 3 && !seen[v]) { seen[v] = 1; out.push(v); }
    });
    return out.length === 3 ? out : null;
  }
  /* Read a word, pick how it sounds. The wrong sounds are other lesson words'. A word given in capitals is read as a sign. */
  function readItem(W, wordPool, rng, sub, drill, note) {
    var t = wordTr(W), out = wrongLines(W, wordPool, rng);
    if (!out) return null;
    var txt = shown(W);
    return base({ id: 'b:' + (drill === 'rule' ? 'u' : W.caps ? 'c' : 'r') + ':' + W.el, prompt: txt, pEl: true, level: 'full', sub: sub || 'How is it said?', answer: t, ansLatin: true,
      options: shuffle([t].concat(out), rng), optEl: false, promptSay: { t: W.el, v: 'el' }, say: { t: W.el, v: 'el' },
      note: note || (txt + ' means ' + W.en), el: W.el, en: W.en, drill: drill || (W.caps ? 'caps' : 'read') });
  }
  /* The lesson's own sound rules: a word that shows one, and the rule's name. */
  function ruleItem(L, wordPool, rng) {
    var R = (window.EL_ABC && window.EL_ABC.rules) || {};
    var want = (L && L.rules) || [], cands = [];
    wordPool.forEach(function (w) {
      if (w.caps || /\s/.test(w.el)) return;
      EL.rules(w.el).forEach(function (r) { if (want.indexOf(r) !== -1 && R[r]) cands.push({ w: w, r: r }); });
    });
    var c = pick(cands, rng);
    if (!c) return null;
    return readItem(c.w, wordPool, rng, 'How is it said? Mind: ' + R[c.r].t.toLowerCase(), 'rule', c.w.el + ' means ' + c.w.en + '. ' + (R[c.r].say || [''])[0]);
  }
  /* A sign in capitals: what is it? The wrong answers are other lesson words, in English. */
  function signItem(W, wordPool, rng) {
    var cands = wordPool.filter(function (o) { return o !== W && o.en !== W.en && !/\s/.test(o.el); });
    var out = [], seen = {};
    seen[W.en] = 1;
    shuffle(cands, rng).forEach(function (o) { if (out.length < 3 && !seen[o.en]) { seen[o.en] = 1; out.push(o.en); } });
    if (out.length < 3) return null;
    return base({ id: 'b:g:' + W.el, prompt: EL.caps(W.el), pEl: true, pBig: true, level: 'full', sub: 'What does the sign say?', answer: W.en,
      options: shuffle([W.en].concat(out), rng), optEl: false, promptSay: { t: W.el, v: 'el' }, say: { t: W.el, v: 'el' },
      note: EL.caps(W.el) + ' is ' + W.el + ' (' + wordTr(W) + ')', el: W.el, en: W.en, drill: 'sign' });
  }
  function buildItem(W, pool, rng) {
    var target = nfcOf(W.el).replace(/ /g, '');
    if (target.length < 2 || target.length > 10) return null;
    var inWord = {};
    target.split('').forEach(function (c) { inWord[EL.strip(c).toLowerCase()] = 1; });
    var decoys = shuffle(pool.map(function (l) { return l.ch; }).filter(function (c) { return !inWord[c]; }), rng).slice(0, 2);
    if (decoys.length < 2) return null;
    return base({ id: 'b:b:' + W.el, play: 'build', prompt: W.en, pSub: wordTr(W), answer: W.el, accept: [W.el], target: target,
      tiles: shuffle(target.split('').concat(decoys), rng), promptSay: { t: W.el, v: 'el' }, say: { t: W.el, v: 'el' },
      note: null, el: W.el, en: W.en, drill: 'build' });
  }
  function nfcOf(s) { s = String(s || ''); return s.normalize ? s.normalize('NFC') : s; }

  var LETTER_KINDS = ['sound', 'hear', 'shape'];
  /* One item of a kind. L: a letter, W: a word, pool: the letters in play, wordPool: the words in play, lesson: for rule questions. */
  function make(kind, L, W, pool, wordPool, rng, lesson) {
    var it = null;
    if (kind === 'hear' && L && !EL.has(L.nm)) kind = 'sound';
    if (kind === 'sound' || kind === 'hear') it = L && soundItem(L, pool, rng, kind === 'hear');
    else if (kind === 'shape') it = L && shapeItem(L, pool, rng);
    else if (kind === 'read') it = W && readItem(W, wordPool, rng);
    else if (kind === 'caps') it = W && readItem(W.caps ? W : { el: W.el, en: W.en, caps: true, tr: W.tr }, wordPool, rng, 'This is a sign. How is it said?');
    else if (kind === 'sign') it = W && signItem(W, wordPool, rng);
    else if (kind === 'rule') it = ruleItem(lesson, wordPool, rng);
    else if (kind === 'build') it = W && buildItem(W, pool, rng);
    return it;
  }

  // ---- a lesson round --------------------------------------------------------------------
  function lettersOf(n) {
    var L = lessonN(n);
    return letters().filter(function (l) { return L && L.letters.indexOf(l.id) !== -1; });
  }
  function poolOf(n) { return letters().filter(function (l) { return l.lesson <= n; }); }
  function earlierOf(n) { return letters().filter(function (l) { return l.lesson < n; }); }
  function wordsUpTo(n) {
    var out = [];
    lessons().forEach(function (l) { if (l.n <= n) l.words.forEach(function (w) { out.push(w); }); });
    return out;
  }

  function lessonDealer(n) {
    var L = lessonN(n), pool = poolOf(n), earlier = earlierOf(n);
    var mine = lettersOf(n);
    var targets = mine.length ? mine : earlier;
    var words = (L && L.words) || [];
    var wordPool = wordsUpTo(n);
    var li = 0, wi = 0, ki = 0;
    var lo = null, wo = null;
    return function (rng) {
      for (var tries = 0; tries < 16; tries++) {
        var it = null;
        if (earlier.length && mine.length && rnd(rng) < 0.25) {
          // an earlier letter, in a letter kind
          it = make(pick(LETTER_KINDS, rng), pick(earlier, rng), null, pool, wordPool, rng);
        } else {
          var kind = L.kinds[ki++ % L.kinds.length];
          var letter = null, word = null;
          if (LETTER_KINDS.indexOf(kind) !== -1) {
            if (!lo || li >= lo.length) { lo = shuffle(targets, rng); li = 0; }
            letter = lo[li++];
          } else if (kind !== 'rule') {
            if (!wo || wi >= wo.length) { wo = shuffle(words, rng); wi = 0; }
            word = wo[wi++];
          }
          it = make(kind, letter, word, pool, wordPool, rng, L);
        }
        if (it) { lastItem = it; return it; }
      }
      return null;
    };
  }

  // ---- the exit test -------------------------------------------------------------------------
  /* The thirty items of EL_EXAM: a letter (which sound), a word (how is it said) or a sign (what is it). */
  function examItems(rng) {
    var out = [];
    (window.EL_EXAM || []).forEach(function (x) {
      var it;
      if (x.kind === 'sound') {
        it = base({ id: 'x:l:' + x.el, prompt: x.el, pEl: true, pBig: true, level: 'full', sub: 'Which sound is it?', answer: x.answer, ansLatin: true,
          options: shuffle([x.answer].concat(x.wrong), rng), optEl: false, el: x.el, drill: 'letter' });
        var L = letters().filter(function (l) { return l.ch === x.el; })[0];
        if (L) it.say = { t: L.nm, v: 'el' };
      } else if (x.kind === 'read') {
        it = base({ id: 'x:r:' + x.el, prompt: x.caps ? EL.caps(x.el) : x.el, pEl: true, level: 'full', sub: x.caps ? 'This is a sign. How is it said?' : 'How is it said?', answer: x.answer, ansLatin: true,
          options: shuffle([x.answer].concat(x.wrong), rng), optEl: false, say: { t: x.el, v: 'el' }, el: x.el, drill: 'read' });
      } else {
        it = base({ id: 'x:g:' + x.el, prompt: EL.caps(x.el), pEl: true, pBig: true, level: 'full', sub: 'What does the sign say?', answer: x.answer,
          options: shuffle([x.answer].concat(x.wrong), rng), optEl: false, say: { t: x.el, v: 'el' }, el: x.el, drill: 'sign' });
      }
      out.push(it);
    });
    return shuffle(out, rng).slice(0, EXAM);
  }
  function examDealer(rng) {
    var list = examItems(rng), i = 0;
    return function () { var it = list[i++] || null; if (it) lastItem = it; return it; };
  }

  // ---- screens -----------------------------------------------------------------------------------
  function top(title, onBack) {
    var t = el('div', 'arc-stats-top');
    if (onBack) t.appendChild(button('arc-back', '←', onBack));
    t.appendChild(el('h2', null, title));
    return t;
  }
  function wrapEl() {
    var w = el('div', 'arc-stats arc-grammata');
    w.style.setProperty('--g', HUE);
    return w;
  }
  function show(w) { var h = host(); clear(h); h.appendChild(w); try { if (typeof window.scrollTo === 'function') window.scrollTo(0, 0); } catch (e) {} }

  function strandHead(en, gr, tr) {
    var h = el('div', 'sp-strand');
    h.appendChild(el('b', null, en));
    h.appendChild(UI.gr(gr));
    h.appendChild(el('span', 'tr', tr));
    return h;
  }
  var NAME = { en: 'Letters', el: 'Γράμματα', tr: 'Ghrámata' };

  function firstOpen() {
    var w = el('div', 'arc arc-first');
    var brand = el('div', 'arc-first-brand');
    brand.appendChild(UI.gr('Άπταιστα', 'big'));
    brand.appendChild(el('div', 'arc-brand', 'Áptaista'));
    w.appendChild(brand);
    w.appendChild(el('p', 'arc-sub', 'You can start speaking Greek now, and learn the letters alongside. The word and grammar games open when you know the letters: pass the letters test, or learn them all in the letter games.'));
    if (window.ELSpeak) window.ELSpeak.section(w, true);
    w.appendChild(strandHead(NAME.en, NAME.el, NAME.tr));
    var b1 = button('arc-mode on', null, function () { load().started = true; save(); nav.push('card'); lessonCard(1); });
    b1.appendChild(el('b', null, 'I\'m new to Greek letters'));
    b1.appendChild(el('span', null, 'Start with lesson 1: the first letters'));
    var b2 = button('arc-mode', null, function () { load().started = true; save(); nav.push('exam'); examIntro(); });
    b2.appendChild(el('b', null, 'I can read Greek'));
    b2.appendChild(el('span', null, 'Take the letters test: ' + EXAM + ' questions, ' + EXAM_PASS + ' to open the word and grammar games'));
    var row = el('div', 'arc-modes');
    row.appendChild(b1); row.appendChild(b2);
    gamesCard(w);
    w.appendChild(row);
    show(w);
  }

  function path() {
    var open = unlocked();
    var w = wrapEl();
    w.appendChild(top('Letters', nav.back));
    w.appendChild(el('p', 'arc-sub', open
      ? 'The Greek letters course. Lessons stay open for review.'
      : 'Eight lessons. Each ends in a round: 8 of 10 passes it. The letter games share this progress: a lesson you pass counts its letters as met, and a lesson counts as passed once you know all its letters there. Pass the letters test, or know every letter, and the word and grammar games open.'));
    gamesCard(w);
    var list = el('div', 'arc-picks');
    lessons().forEach(function (l) {
      var ok = lessonOpen(l.n), done = lessonDone(l.n);
      var b = el('button', 'arc-pick' + (done ? ' on' : ''));
      b.type = 'button';
      b.disabled = !ok;
      var t = el('b', null, l.n + '  ');
      t.appendChild(UI.gr(l.title));
      b.appendChild(t);
      b.appendChild(el('span', null, l.en + (done ? ' · passed' : ok ? '' : ' · locked')));
      b.addEventListener('click', function () { nav.push('card'); lessonCard(l.n); });
      list.appendChild(b);
    });
    w.appendChild(list);
        if (open) {
      w.appendChild(button('arc-wtbtn', 'Review the letters and words (10 questions)', function () { reviewRound(); }));
    }
    w.appendChild(button('arc-wtbtn', open ? 'Take the letters test again' : 'Skip to the letters test', function () { nav.push('exam'); examIntro(); }));
    show(w);
  }

  function letterCard(L) {
    var c = el('div', 'hr-letter');
    var head = el('div', 'hr-letter-head');
    head.appendChild(UI.gr(L.up + ' ' + L.ch, 'hr-big'));
    var meta = el('div', 'hr-meta');
    meta.appendChild(el('b', null, L.name));
    if (L.tr && hasSound(L)) meta.appendChild(UI.tr(L.tr, 'block'));
    head.appendChild(meta);
    var sp = UI.speaker(L.nm, 'el');
    if (sp) head.appendChild(sp);
    c.appendChild(head);
    c.appendChild(UI.rich(el('p', 'hr-say'), L.say));
    return c;
  }

  function lessonCard(n) {
    var L = lessonN(n);
    if (!L) { path(); return; }
    var w = wrapEl();
    var t = top('Lesson ' + n, function () { nav.back(); });
    w.appendChild(t);
    var title = el('div', 'hr-title');
    title.appendChild(UI.gr(L.title, 'big'));
    title.appendChild(el('p', 'arc-sub', L.en));
    w.appendChild(title);
    if (L.card && L.card.how) {
      w.appendChild(el('div', 'arc-group', 'What to look at'));
      var ul = el('ul', 'arc-when');
      L.card.how.forEach(function (h) { ul.appendChild(UI.rich(el('li'), h)); });
      w.appendChild(ul);
    }
    var mine = lettersOf(n);
    if (mine.length) {
      w.appendChild(el('div', 'arc-group', mine.length === 1 ? 'The letter' : 'The letters'));
      mine.forEach(function (l) { w.appendChild(letterCard(l)); });
    }
    if (L.words && L.words.length) {
      w.appendChild(el('div', 'arc-group', 'Words to read'));
      L.words.forEach(function (x) {
        var r = el('div', 'hr-word');
        r.appendChild(UI.gr(shown(x), 'big'));
        var m = el('span', 'hr-wmeta');
        m.appendChild(UI.tr(wordTr(x)));
        m.appendChild(el('span', 'hr-wen', x.en));
        r.appendChild(m);
        var sp = UI.speaker(x.el, 'el');
        if (sp) r.appendChild(sp);
        w.appendChild(r);
      });
    }
    if (L.card && L.card.tip) {
      w.appendChild(el('div', 'arc-group', 'Tip'));
      w.appendChild(UI.rich(el('p', 'arc-how arc-tip'), L.card.tip));
    }
    var go = el('button', 'arc-mode on hr-start');
    go.type = 'button';
    go.appendChild(el('b', null, 'Start the round'));
    go.appendChild(el('span', null, '10 questions, 8 right to pass'));
    go.addEventListener('click', function () { startLessonRound(n); });
    var modes = el('div', 'arc-modes');
    modes.appendChild(go);
    w.appendChild(modes);
    show(w);
  }

  function runCfg(cfg) {
    nav.round();
    window.GameRound.run(host(), cfg);
  }

  function startLessonRound(n) {
    var L = lessonN(n);
    if (!L) return;
    var deal = lessonDealer(n);
    runCfg({
      key: 'grammata:t', title: 'Letters ' + n, kind: 'grammata', hue: HUE, count: ROUND, duration: null,
      draw: function (rng) { return deal(rng); },
      againLabel: 'The whole lesson again', again: function () { startLessonRound(n); }, backLabel: 'Back to the lessons',
      onExit: function () { path(); },
      onFinish: function (r) {
        var ok = r.right >= PASS;
        var box = el('div', 'hr-result');
        if (ok) {
          var s = load(); s.passed[n] = true; save();
          box.appendChild(el('div', 'g-over-verdict pb', 'Well done. Lesson ' + n + ' passed: ' + r.right + ' of ' + r.seen + ' right'));
          var nextL = lessonN(n + 1);
          box.next = nextL ? { text: 'Next: lesson ' + (n + 1), on: function () { nav.push('card'); lessonCard(n + 1); } }
            : { text: 'Next: the letters test', on: function () { nav.push('exam'); examIntro(); } };
        } else {
          box.appendChild(el('div', 'g-over-verdict', r.right + ' of ' + r.seen + ' right. ' + PASS + ' are needed to pass.'));
          box.appendChild(button('arc-btn', 'Read the card again', function () { nav.push('card'); lessonCard(n); }));
        }
        return box;
      }
    });
  }

  function reviewRound() {
    var mx = 0;
    lessons().forEach(function (l) { if (lessonDone(l.n) || unlocked()) mx = Math.max(mx, l.n); });
    var deal = lessonDealer(Math.max(1, mx));
    var pools = [];
    for (var i = 1; i <= Math.max(1, mx); i++) pools.push(lessonDealer(i));
    var k = 0;
    runCfg({
      key: 'grammata:t', title: 'Letters review', kind: 'grammata', hue: HUE, count: ROUND, duration: null,
      draw: function (rng) { return pools[k++ % pools.length](rng) || deal(rng); },
      again: reviewRound, onExit: function () { path(); }
    });
  }

  function examIntro() {
    var w = wrapEl();
    w.appendChild(top('Letters test', function () { nav.back(); }));
    w.appendChild(el('p', 'arc-sub', EXAM + ' questions: ten letters, ten words and ten signs. Get ' + EXAM_PASS + ' right and the word and grammar games open.'));
    var row = el('div', 'arc-modes');
    var b = el('button', 'arc-mode on');
    b.type = 'button';
    b.appendChild(el('b', null, 'Start the letters test'));
    b.appendChild(el('span', null, 'No clock'));
    b.addEventListener('click', startExam);
    row.appendChild(b);
    w.appendChild(row);
    show(w);
  }

  function startExam() {
    var deal = examDealer();
    runCfg({
      key: 'grammata:x', title: 'Letters test', kind: 'grammata', hue: HUE, count: EXAM, duration: null,
      draw: function (rng) { return deal(rng); },
      againLabel: 'Take it again', again: startExam,
      onExit: function () { if (unlocked()) nav.board(); else path(); },
      onFinish: function (r) {
        var s = load(), box = el('div', 'hr-result');
        s.exam.best = Math.max(s.exam.best || 0, r.right);
        s.exam.last = r.right; s.exam.at = Date.now();
        if (r.right >= EXAM_PASS) {
          s.exam.passed = true; delete s.exam.by;
          lessons().forEach(function (l) { s.passed[l.n] = true; });
          if (!window.Profile.placed()) window.Profile.set('A1');          // reading the letters says nothing of the level
          window.Profile.markPlaced();
          save();
          box.appendChild(el('div', 'g-over-verdict pb', 'Well done. Passed: ' + r.right + ' of ' + r.seen + ' right. The word and grammar games are open.'));
          box.next = { text: 'Next: the word and grammar games', on: function () { nav.board(); } };
        } else {
          save();
          box.appendChild(el('div', 'g-over-verdict', r.right + ' of ' + r.seen + '. ' + EXAM_PASS + ' are needed.'));
          box.appendChild(button('arc-btn', 'Go to the lessons', function () { path(); }));
        }
        return box;
      }
    });
  }

  function init(o) {
    for (var k in o) nav[k] = o[k];
    if (window.ELSpeak) window.ELSpeak.init({ board: o.board, push: o.push, back: o.back, round: o.round, leave: function () { o.board(); } });
  }

  return {
    init: init, state: state, unlocked: unlocked, started: started, openAll: openAll, passByGames: passByGames, lessonTaught: lessonTaught, lessonOpen: lessonOpen, lessonDone: lessonDone,
    firstOpen: firstOpen, path: path, markStarted: markStarted, lessonCard: lessonCard, startLessonRound: startLessonRound,
    reviewRound: reviewRound, examIntro: examIntro, startExam: startExam,
    lessonDealer: lessonDealer, examItems: examItems, make: make, PASS: PASS, EXAM: EXAM, EXAM_PASS: EXAM_PASS, EXAM_A2: EXAM_A2,
    NAME: NAME, last: function () { return lastItem; }, _reset: _reset, HUE: HUE
  };
})();
