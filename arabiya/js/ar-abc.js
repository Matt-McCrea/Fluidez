/* ============================================================================
 * AR ABC: the letters games of Ṭalāqa (docs/alphabet-games.md). The engine, the
 * screens and most games are shared/abc.js; this file supplies the Arabic: the
 * letters and their joined shapes, the words, the keyboard, and the games of
 * vowel marks and of joining. Everything is kept in talaqa.abc. Nothing is locked.
 * ========================================================================== */
window.ARAbc = (function () {
  var UI = window.UI, AR = window.AR, D = window.AR_ABC || {};
  var ZWJ = '‍';                             // keeps a letter in its joined shape at the edge of a span
  var SUN = AR.SUN;
  function strip(s) { return AR.strip(s); }

  // ---- the letters ---------------------------------------------------------------------------
  var LET = (window.AR_LETTERS || []).map(function (l) {
    return { id: l.id, ch: l.ch, nm: l.nm, name: l.name, snd: l.id === 'ayn' ? 'ʿ (ʿayn)' : l.id === 'hamza' ? 'ʾ (hamza)' : l.tr, short: l.id === 'ayn' ? 'ʿ' : l.id === 'hamza' ? 'ʾ' : '', as: (D.as || {})[l.id] || '', say: l.say, lesson: l.lesson, look: (D.look || {})[l.id] || [] };
  });
  var IDCH = {}, BY = {};
  LET.forEach(function (l) { IDCH[l.ch] = l.id; BY[l.id] = l; });
  var ALPHA = 'ابتثجحخدذرزسشصضطظعغفقكلمنهوي'.split('').map(function (c) { return IDCH[c]; });
  /* A seated hamza is a hamza and, where there is one, the letter under it. */
  var SEAT = { 'أ': ['hamza', 'alif'], 'إ': ['hamza', 'alif'], 'آ': ['hamza', 'alif'], 'ؤ': ['hamza', 'waw'], 'ئ': ['hamza'] };
  function idsOf(b) {
    var out = [];
    for (var i = 0; i < b.length; i++) {
      var c = b.charAt(i), s = SEAT[c] || (IDCH[c] ? [IDCH[c]] : null);
      if (!s) return null;
      out = out.concat(s);
    }
    return out;
  }
  function units(b) { return b.split('').map(function (c) { return { t: c, id: IDCH[c] || (SEAT[c] || [])[0] }; }); }

  // ---- the words --------------------------------------------------------------------------------
  function words() {
    var out = [];
    function add(ar, en, extra) {
      var w = { w: ar, b: strip(ar), en: en };
      for (var k in extra) w[k] = extra[k];
      w.tr = extra.tr || AR.translit(ar);
      out.push(w);
    }
    (D.words || []).forEach(function (x) { add(x.ar, x.en, { sign: !!x.cat, cat: x.cat, own: true, tr: x.tr, hand: !!x.tr }); });
    (window.AR_LESSONS || []).forEach(function (l) { l.words.forEach(function (x) { if (!/^the syllable/.test(x.en)) add(x.ar, x.en, { own: true, lesson: true, tr: x.tr, hand: !!x.tr }); }); });
    (window.AR_WORDS || []).forEach(function (x) {
      // not two words, not a dagger alif (the saying would miss it), not a half vowelled entry
      if (/\s/.test(x.ar) || /ٰ|ٱ/.test(x.ar) || !x.en || x.en.length > 26 || strip(x.ar).length > 9 || AR.unvowelled(x.ar).length) return;
      add(x.ar, x.en, {});
    });
    return out;
  }
  function wordOf(x) { var b = strip(x.ar); return { w: x.ar, b: b, en: x.en, tr: AR.translit(x.ar), ids: window.ABC.uniq(idsOf(b) || []) }; }
  var lists = {};
  function list(k) { return lists[k] || (lists[k] = (D[k] || []).map(function (p) { return Array.isArray(p) ? p.map(wordOf) : wordOf(p); })); }
  var syll = null;
  function syllList() {
    if (syll) return syll;
    syll = (D.syll || []).map(function (s) { return { t: s.t, c: s.c, v: s.v, tr: AR.translit(s.t), ids: s.l ? [IDCH[s.c], IDCH[s.l]] : [IDCH[s.c]] }; });
    return syll;
  }

  /* Wrong ways to say a word: one letter taken for another with the same body, or a vowel
   * of the wrong length. Never the same saying as the word. */
  var MIS = { 'ب': 'تن', 'ت': 'بث', 'ث': 'تن', 'ن': 'بت', 'ي': 'بت', 'ج': 'حخ', 'ح': 'جخ', 'خ': 'حج', 'د': 'ذر', 'ذ': 'دز', 'ر': 'زد', 'ز': 'رذ', 'س': 'ش', 'ش': 'س', 'ص': 'ض', 'ض': 'ص', 'ط': 'ظ', 'ظ': 'ط', 'ع': 'غ', 'غ': 'ع', 'ف': 'ق', 'ق': 'ف', 'ك': 'ل', 'ل': 'ك', 'ه': 'م', 'م': 'ه' };
  var LEN = { 'ā': 'a', 'ī': 'i', 'ū': 'u', a: 'ā', i: 'ī', u: 'ū' };
  function misread(W, ctx) {
    var out = [], i, art = /^ا[^ً-ْ]*ل/.test(W.w);
    if (!W.hand) for (i = art ? 3 : 0; i < W.w.length; i++) {
      var c = W.w.charAt(i), m = MIS[c];
      // a long vowel written with ya or nothing after it is left alone
      if (!m || (c === 'ي' && !/[ً-ْ]/.test(W.w.charAt(i + 1)))) continue;
      var t = AR.translit(W.w.slice(0, i) + window.ABC.pick(m.split(''), ctx.rng) + W.w.slice(i + 1));
      if (t !== W.tr) out.push(t);
    }
    var k = [], tr = W.tr;
    for (i = 0; i < tr.length; i++) if (LEN[tr.charAt(i)] && !(i + 1 < tr.length && /[yw]/.test(tr.charAt(i + 1))) && !/^al-|^a.{1,2}-/.test(tr)) k.push(i);
    window.ABC.shuffle(k, ctx.rng).slice(0, 1).forEach(function (q) { out.push(tr.slice(0, q) + LEN[tr.charAt(q)] + tr.slice(q + 1)); });
    return out.filter(function (x) { return x !== tr; });
  }

  // ---- vowels ---------------------------------------------------------------------------------------
  var F = 'َ', K = 'ِ', U = 'ُ', O = 'ْ';
  function it(o) { var x = { game: 'vowels', kind: 'choose', ids: [], L: null }; for (var k in o) x[k] = o[k]; return x; }
  var NOVOW = { alif: 1, hamza: 1, marbuta: 1, maqsura: 1, waw: 1, ya: 1 };
  function cons(ctx) { return ctx.letter(function (l) { return !NOVOW[l.id]; }); }
  function natOpt(t) { return { v: t, t: t, nat: true, big: true }; }
  function has(t) { return !!AR.has && AR.has(t, 'msa'); }

  /* A letter with a short vowel, or none: how is it said? */
  function shortSay(ctx) {
    var L = cons(ctx);
    if (!L) return null;
    var m = window.ABC.pick([F, K, U, O], ctx.rng), t = L.ch + m;
    return it({ key: 'v1' + t, ids: [L.id], ask: 'How is it said?', show: { k: 'letter', t: t }, options: window.ABC.shuffle([F, K, U, O], ctx.rng).map(function (x) { var s = AR.translit(L.ch + x); return { v: s, t: s }; }), answer: AR.translit(t), say: has(t) ? t : null, pairs2: true,
      note: m === F ? 'A stroke above is a.' : m === K ? 'A stroke below is i.' : m === U ? 'A little waw above is u.' : 'A little circle: no vowel.' });
  }
  function shortHear(ctx) {
    var L = ctx.letter(function (l) { return !NOVOW[l.id] && [F, K, U].every(function (m) { return ctx.canHear(l.ch + m); }); });
    if (!L) return null;
    var m = window.ABC.pick([F, K, U], ctx.rng), t = L.ch + m;
    return it({ key: 'v2' + t, ids: [L.id], ask: 'Listen: which vowel?', show: { k: 'hear', say: t, tr: AR.translit(t) }, options: window.ABC.shuffle([F, K, U], ctx.rng).map(function (x) { return natOpt(L.ch + x); }), answer: t, say: t, grid: true });
  }
  /* Long or short: one letter, two vowels, each short and long. */
  var LONGS = [[F, 'ا', 'a'], [K, 'ي', 'i'], [U, 'و', 'u']];
  function lengths(ctx) {
    var L = cons(ctx);
    if (!L) return null;
    var two = window.ABC.shuffle(LONGS, ctx.rng).slice(0, 2), all = [];
    two.forEach(function (x) { all.push(L.ch + x[0], L.ch + x[0] + x[1]); });
    var ans = window.ABC.pick(all, ctx.rng), hear = ctx.canHear(ans) && ctx.rng() < 0.5;
    return it({ key: 'v3' + ans, ids: [L.id], ask: hear ? 'Listen: short or long?' : 'Short or long: which one is it?', show: hear ? { k: 'hear', say: ans, tr: AR.translit(ans) } : { k: 'sound', t: AR.translit(ans), sub: ans.length > 2 ? 'a long vowel' : 'a short vowel' },
      options: window.ABC.shuffle(all, ctx.rng).map(natOpt), answer: ans, say: has(ans) ? ans : null, grid: true, note: 'A long vowel is written with its own letter: ا for ā, ي for ī, و for ū.' });
  }
  function tanwin(ctx) {
    var L = cons(ctx);
    if (!L) return null;
    var M = ['ً', 'ٍ', 'ٌ'], m = window.ABC.pick(M, ctx.rng), t = L.ch + m, s = AR.translit(t);
    if (ctx.rng() < 0.5) return it({ key: 'v4' + t, ids: [L.id], ask: 'How is it said?', show: { k: 'letter', t: t }, options: window.ABC.shuffle(M, ctx.rng).map(function (x) { var q = AR.translit(L.ch + x); return { v: q, t: q }; }), answer: s, note: 'A doubled vowel mark adds an n.' });
    return it({ key: 'v5' + t, ids: [L.id], ask: 'Which one is it?', show: { k: 'sound', t: s }, options: window.ABC.shuffle(M, ctx.rng).map(function (x) { return natOpt(L.ch + x); }), answer: t, grid: true, note: 'A doubled vowel mark adds an n.' });
  }
  /* Two words that differ by a long vowel, or by a doubled letter. */
  function twoWords(ctx, key, ask, note) {
    var src = list(key), ok = src.filter(function (p) { return p.every(function (w) { return w.ids.every(function (id) { return ctx.allow[id]; }); }); });
    var met = ok.filter(function (p) { return p.every(function (w) { return w.ids.every(function (id) { return api.status(id) !== 'new' || ctx.focus.indexOf(id) !== -1; }); }); });
    var P = window.ABC.pick(met, ctx.rng) || (ctx.rng() < 0.15 ? window.ABC.pick(ok, ctx.rng) : null);
    if (!P) return null;
    var W = window.ABC.pick(P, ctx.rng), other = P[0] === W ? P[1] : P[0], hear = ctx.canHear(W.w) && ctx.rng() < 0.5;
    var last = W.ids.filter(function (id) { return other.ids.indexOf(id) === -1; });
    return it({ W: W, also: other, twin: true, key: 'v6' + W.w, ids: last.length ? last : [W.ids[0]], ask: hear ? 'Listen: which word is it?' : ask, show: hear ? { k: 'hear', say: W.w, tr: W.tr, sub: W.en } : { k: 'sound', t: W.tr, sub: W.en, small: true },
      options: window.ABC.shuffle(P.slice(), ctx.rng).map(function (x) { return { v: x.w, t: x.w, nat: true, word: true, wide: true }; }), answer: W.w, say: has(W.w) ? W.w : null, note: note });
  }
  /* The article: is the l said? */
  function article(ctx) {
    var ok = list('art').filter(function (w) { return w.ids.every(function (id) { return ctx.allow[id]; }) && !ctx.usedW['a' + w.b]; });
    var W = window.ABC.pick(ok, ctx.rng);
    if (!W) return null;
    ctx.usedW['a' + W.b] = 1;
    var m = /^(al-|a(?:sh|th|dh|.)-)(.*)$/.exec(W.tr), c = strip(W.w).charAt(2), sun = SUN.indexOf(c) !== -1;
    if (!m) return null;
    var snd = AR.translit(c + F).replace(/a$/, ''), alt = sun ? 'al-' + m[2] : 'a' + snd + '-' + m[2];
    if (!snd || alt === W.tr) return null;
    return it({ W: W, key: 'v7' + W.b, ids: idsOf(c), ask: 'How is it said?', show: { k: 'word', t: W.w, sub: W.en }, options: window.ABC.shuffle([W.tr, alt], ctx.rng).map(function (t) { return { v: t, t: t }; }), answer: W.tr, say: has(W.w) ? W.w : null,
      note: sun ? c + ' is a sun letter: the l melts into it.' : c + ' is a moon letter: the l is said.' });
  }
  function sunMoon(ctx) {
    var L = ctx.letter(function (l) { return ['alif', 'hamza', 'marbuta', 'maqsura', 'lam'].indexOf(l.id) === -1; });
    if (!L) return null;
    var sun = SUN.indexOf(L.ch) !== -1, s = AR.translit(L.ch + F).replace(/a$/, '');
    var opts = [{ v: 'moon', t: 'al-' + s, sub: 'a moon letter, the l is said' }, { v: 'sun', t: 'a' + s + '-' + s, sub: 'a sun letter, the l melts' }];
    return it({ key: 'v8' + L.id, ids: [L.id], L: null, ask: 'After the article ال, what is said?', show: { k: 'letter', t: L.ch, sub: s }, options: window.ABC.shuffle(opts, ctx.rng), answer: sun ? 'sun' : 'moon', say: null, note: sun ? L.ch + ' is a sun letter: a' + s + '-.' : L.ch + ' is a moon letter: al-.' });
  }
  function vowels(ctx) {
    var r = ctx.rng(), f = null;
    var long = function (c) { return twoWords(c, 'long', 'Short or long: which word is it?', 'The long vowel has its own letter.'); };
    var dbl = function (c) { return twoWords(c, 'dbl', 'Single or doubled: which word is it?', 'The little w, shadda, doubles a letter.'); };
    var order = r < 0.28 ? [shortSay] : r < 0.4 ? [shortHear] : r < 0.58 ? [lengths] : r < 0.68 ? [tanwin] : r < 0.78 ? [long] : r < 0.88 ? [dbl] : r < 0.95 ? [article] : [sunMoon];
    f = order[0](ctx);
    return f || shortSay(ctx) || lengths(ctx);
  }

  // ---- take apart, join up --------------------------------------------------------------------------------
  function takeApart(ctx) {
    var W = ctx.word(function (w) { return w.b.length >= 3 && w.b.length <= 6; });
    if (!W) return null;
    var u = units(W.b), inW = {};
    u.forEach(function (x) { inW[x.t] = 1; });
    var dec = [];
    W.ids.forEach(function (id) { dec = dec.concat(BY[id].look || []); });
    dec = window.ABC.uniq(window.ABC.shuffle(dec, ctx.rng)).filter(function (id) { return BY[id] && !inW[BY[id].ch] && (!ctx.bound(W) || ctx.ids.length < 4 || ctx.allow[id]); }).slice(0, 2).map(function (id) { return BY[id].ch; });
    return { game: 'join', kind: 'tiles', parts: true, W: W, ids: W.ids, L: null, key: 'j1' + W.b, ask: 'Tap its letters in order, from the right', show: null, target: u, tiles: window.ABC.shuffle(u.map(function (x) { return x.t; }).concat(dec), ctx.rng), say: W.w, strict: ctx.bound(W) };
  }
  function joinUp(ctx) {
    var W = ctx.word(function (w) { return w.b.length >= 3 && w.b.length <= 6; });
    if (!W) return null;
    var share = function (x) { var n = 0; x.b.split('').forEach(function (c) { if (W.b.indexOf(c) !== -1) n++; }); return n - Math.abs(x.b.length - W.b.length) * 1.5 + ctx.rng(); };
    var sorted = function (p) { return p.filter(function (x) { return x !== W && x.b !== W.b && x.b.length >= 3 && x.b.length <= 7; }).map(function (x) { return [share(x), x]; }).sort(function (a, b) { return b[0] - a[0]; }).slice(0, 5).map(function (q) { return q[1]; }); };
    var near = sorted(ctx.pool());
    if (near.length < 3) near = sorted(api.words());
    if (near.length < 3) return null;
    var wrong = window.ABC.shuffle(near, ctx.rng).slice(0, 3);
    return { game: 'join', kind: 'choose', W: W, ids: W.ids, L: null, key: 'j2' + W.b, ask: 'Join them up, from the right', show: { k: 'loose', list: W.b.split('') }, options: window.ABC.shuffle([W].concat(wrong), ctx.rng).map(function (x) { return { v: x.b, t: x.b, nat: true, word: true }; }), answer: W.b, say: W.w, strict: ctx.bound(W), blame: function () { return []; } };
  }
  function joinMake(ctx) { return ctx.rng() < 0.5 ? takeApart(ctx) || joinUp(ctx) : joinUp(ctx) || takeApart(ctx); }
  /* A joined word with every letter in its own span. Each span carries zero width joiners where its
   * letter joins, so the shapes hold in every browser; lam and alif stay one span, for they are one shape. */
  function joinedWord(W, target) {
    var node = UI.ar('', 'abc-jw'), spans = [], i = 0;
    while (i < target.length) {
      var c = target[i].t, n = 1;
      if (c === 'ل' && target[i + 1] && /[اأإآ]/.test(target[i + 1].t)) { c += target[i + 1].t; n = 2; }
      var before = i > 0 && AR.joins(target[i - 1].t), lastCh = c.charAt(c.length - 1), after = i + n < target.length && AR.joins(lastCh);
      var s = document.createElement('span');
      s.className = 'abc-jl';
      s.textContent = (before ? ZWJ : '') + c + (after ? ZWJ : '');
      s._a = i; s._z = i + n - 1;
      node.appendChild(s);
      spans.push(s);
      i += n;
    }
    return { node: node, spans: spans };
  }

  // ---- the keyboard: Arabic 101 ---------------------------------------------------------------------------------
  var ROWS = [['ذ'], 'ضصثقفغعهخحجد'.split(''), 'شسيبلاتنمكط'.split(''), ['ئ', 'ء', 'ؤ', 'ر', 'لا', 'ى', 'ة', 'و', 'ز', 'ظ']];
  var CODE = { Backquote: 'ذ' };
  ['KeyQ', 'KeyW', 'KeyE', 'KeyR', 'KeyT', 'KeyY', 'KeyU', 'KeyI', 'KeyO', 'KeyP', 'BracketLeft', 'BracketRight'].forEach(function (k, i) { CODE[k] = ROWS[1][i]; });
  ['KeyA', 'KeyS', 'KeyD', 'KeyF', 'KeyG', 'KeyH', 'KeyJ', 'KeyK', 'KeyL', 'Semicolon', 'Quote'].forEach(function (k, i) { CODE[k] = ROWS[2][i]; });
  ['KeyZ', 'KeyX', 'KeyC', 'KeyV', 'KeyB', 'KeyN', 'KeyM', 'Comma', 'Period', 'Slash'].forEach(function (k, i) { CODE[k] = ROWS[3][i]; });
  var ONKB = {};
  ROWS.forEach(function (r) { r.forEach(function (c) { ONKB[c] = 1; }); });
  function keyChar(e) {
    var k = e.key && e.key.length <= 2 ? AR.normalize(e.key) : '';
    if (ONKB[k]) return k;
    if (/^[أإآ]$/.test(k)) return 'ا';
    return CODE[e.code] || null;
  }
  function plain(c) { return /[أإآ]/.test(c) ? 'ا' : c; }
  function sameKey(want, got) { return plain(want) === plain(got); }

  // ---- shapes ---------------------------------------------------------------------------------------------------------
  function shapes(L) {
    var f = AR.forms(L.ch);
    if (L.id === 'hamza') return [{ t: 'ء', label: 'alone' }, { t: 'أ', label: 'on alif' }, { t: 'إ', label: 'under alif' }, { t: 'ؤ', label: 'on wāw' }, { t: 'ئ', label: 'on yāʾ' }];
    if (L.id === 'marbuta' || L.id === 'maqsura') return [{ t: f.alone, label: 'alone' }, { t: f.final, label: 'end' }];
    return [{ t: f.alone, label: 'alone' }, { t: f.initial, label: 'start' }, { t: f.medial, label: 'middle' }, { t: f.final, label: 'end' }];
  }
  function shapeNote(L) {
    if (L.id === 'hamza') return 'Joins nothing. It often rides on another letter.';
    if (L.id === 'marbuta' || L.id === 'maqsura') return 'Only at the end of a word. Joins the letter before it.';
    return AR.joins(L.ch) ? 'Joins on both sides.' : 'Joins the letter before it, never the one after.';
  }
  function joinForms(L) {
    var f = AR.forms(L.ch);
    return AR.joins(L.ch) ? [f.initial, f.medial, f.final] : [f.final];
  }

  var CFG = {
    key: 'talaqa.abc', lang: 'ar', rtl: true, hue: '#e2b04a', name: { en: 'Letters', native: 'حُرُوف', tr: 'Ḥurūf' },
    tabs: { play: 'اِلْعَبْ', chart: 'الْأَبْجَدِيَّة' }, mix: { native: 'خَلِيط' }, art: ['ع', 'ب', 'ش'], courseLabel: 'The script course and the test',
    letters: LET, alphabet: ALPHA, clash: D.clash || {}, sets: D.sets || [],
    get twins() { return list('twins'); },
    groups: (window.AR_LESSONS || []).filter(function (l) { return l.letters.length; }).map(function (l) { return { n: l.n, native: l.letters.map(function (id) { return BY[id].ch; }).join(' ') }; }),
    node: function (t, cls) { return UI.ar(t, cls); },
    rich: function (p, t) { return UI.rich(p, t); },
    has: has,
    play: function (t) { return AR.play(t, 'msa'); },
    offline: function (t) { return /^audio\/l-/.test((window.AR_AUDIO || {})[t + '|msa'] || ''); },
    bare: strip, idsOf: idsOf, units: units, words: words, syll: syllList,
    syllClash: function (a, b) { return a.tr === b.tr; },
    misread: misread,
    /* A letter being learnt is met in its joined shapes as well. */
    face: function (L, st, rng) { return st === 'new' || L.id === 'hamza' || rng() < 0.5 ? L.ch : window.ABC.pick(joinForms(L), rng); },
    spotFace: function (L) { return L.ch; },
    /* Signs carry no vowel marks; they are shown until every letter of the word is known. */
    signFace: function (W) { return W.ids.every(function (id) { return api.status(id) === 'known'; }) ? strip(W.w) : W.w; },
    pairKinds: [
      { key: 'sound', label: 'Match each letter with its sound', ok: function (l) { return !!l.snd; }, make: function (L) { return [{ t: L.ch, nat: true }, { t: L.snd, sub: L.as }]; } },
      { key: 'form', label: 'Match each letter with its joined shape', ok: function (l) { return l.id !== 'hamza'; }, make: function (L, ctx) { return [{ t: L.ch, nat: true }, { t: window.ABC.pick(joinForms(L), ctx.rng), nat: true }]; } },
      { key: 'form2', label: 'Match each letter with its joined shape', ok: function (l) { return l.id !== 'hamza' && AR.joins(l.ch); }, make: function (L, ctx) { return [{ t: L.ch, nat: true }, { t: ctx.rng() < 0.5 ? AR.forms(L.ch).medial : AR.forms(L.ch).initial, nat: true }]; } },
      { key: 'long', label: 'Match each short vowel with its long one', ok: function (l) { return !NOVOW[l.id]; }, make: function (L, ctx) {
        var v = window.ABC.pick(LONGS, ctx.rng), r = [{ t: L.ch + v[0], nat: true, sub: 'short' }, { t: L.ch + v[0] + v[1], nat: true, sub: 'long' }];
        r.say = L.ch + v[0] + v[1];
        return r;
      } }
    ],
    tileOk: function (L) { return true; }, joins: AR.joins, joinedWord: joinedWord,
    keyboard: ROWS, keyOf: function (c) { c = plain(c); return ONKB[c] ? c : null; }, keyChar: keyChar, sameKey: sameKey, typable: function (b) { return !/[أإآ]/.test(b); },
    keyNote: 'On a phone, hold ا for أ إ آ.',
    shapes: shapes, shapeNote: shapeNote,
    hand: false, dots: true, noDots: ['kaf', 'hamza'], dotWords: { dots: 'Mind the dots: how many, and where they sit.' }, drawable: function () { return true; },
    drawFace: function (L) { return { ch: L.ch, font: '"Naskh","Geeza Pro",serif', showPrint: null }; },
    strokeHint: function (L) { return (D.stroke || {})[L.id] || ((D.dotted || []).indexOf(L.id) !== -1 ? 'The body first, from right to left. The dots come last.' : 'From right to left.'); },
    lessonDone: function (n) { var B = window.ARHuruf; return !!B && (B.lessonDone(n) || B.unlocked()); },
    unlocked: function () { return !!window.ARHuruf && window.ARHuruf.unlocked(); },
    openMain: function () { if (window.ARHuruf) window.ARHuruf.openAll(); },
    nav: { push: function () {}, at: function () {}, sub: function () {}, back: function () {}, leave: function () {}, round: function () {}, games: function () {}, course: function () {} },
    games: [
      { key: 'sounds', en: 'Sounds', native: 'أَصْوَات', hue: '#e2b04a', line: 'Which sound, which letter', art: [{ t: 'ش' }, { t: 'sh', nat: false }] },
      { key: 'listen', en: 'Listen', native: 'اِسْتَمِعْ', hue: '#35c2b4', line: 'Hear it, pick it', hear: true, art: [{ t: '🔊', nat: false, cls: 'emo' }, { t: 'د' }] },
      { key: 'pairs', en: 'Pairs', native: 'أَزْوَاج', hue: '#e98aa6', line: 'Tap the two that go together', art: [{ t: 'ب', cls: 'box' }, { t: 'ـبـ', cls: 'box' }] },
      { key: 'look', en: 'Look-alikes', native: 'مُتَشَابِهَات', hue: '#ff8f6b', line: 'One body, different dots', art: [{ t: 'ج' }, { t: 'ح' }, { t: 'خ' }] },
      { key: 'join', mk: 'join', en: 'Take apart, join up', native: 'وَصْل', hue: '#7fd08a', wordy: true, weight: 2, letters: false, line: 'Letters into words and back', make: joinMake, art: [{ t: 'ب ا ب', cls: 'wide' }, { t: 'باب' }] },
      { key: 'vowels', en: 'Vowels', native: 'حَرَكَات', hue: '#6db7f0', weight: 2, line: 'The marks above and below', make: vowels, art: [{ t: 'بَ' }, { t: 'بِ' }, { t: 'بُ' }] },
      { key: 'signs', mk: 'signs', en: 'Signs', native: 'لَافِتَات', hue: '#4fb06d', wordy: true, letters: false, line: 'Real words you can work out', art: [{ t: 'تاكسي', cls: 'plate' }] },
      { key: 'read', en: 'Read', native: 'اِقْرَأْ', hue: '#c79bf2', wordy: true, line: 'How is the word said?', art: [{ t: 'بَيْت', cls: 'wide' }] },
      { key: 'spell', en: 'Spell', native: 'تَهْجِئَة', hue: '#f1cd7d', wordy: true, line: 'Build the word from tiles', art: [{ t: 'ن', cls: 'box' }, { t: 'و', cls: 'box' }, { t: 'ر', cls: 'box' }] },
      { key: 'write', en: 'Write', native: 'اُكْتُبْ', hue: '#a98af0', line: 'Draw it with your finger', draws: true, art: [{ t: 'ع' }] },
      { key: 'keys', en: 'Keyboard', native: 'لَوْحَة الْمَفَاتِيح', hue: '#9db4d8', line: 'Find the keys, type the word', art: [{ t: 'ض', cls: 'key' }, { t: 'ص', cls: 'key' }, { t: 'ث', cls: 'key' }] },
      { key: 'order', en: 'Order', native: 'تَرْتِيب', hue: '#d9b36a', letters: false, line: 'Alphabet order, for the dictionary', art: [{ t: 'ا' }, { t: 'ب' }, { t: 'ت' }] }
    ]
  };
  var api = window.ABC.create(CFG);
  api.init = function (nav) { for (var k in nav) CFG.nav[k] = nav[k]; };
  return api;
})();
