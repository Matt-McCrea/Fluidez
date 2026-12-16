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
    return { id: l.id, ch: l.ch, nm: l.nm, name: l.name, snd: l.id === 'ayn' ? 'ʿ (ʿayn)' : l.id === 'hamza' ? 'ʾ (hamza)' : l.tr, short: (D.short || {})[l.id] || '', as: (D.as || {})[l.id] || '', say: l.say, lesson: l.lesson, look: (D.look || {})[l.id] || [] };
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
      // common words only: the first two bands
      if (!/^A[12]$/.test(x.b)) return;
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
    syll = (D.syll || []).map(function (s) { return { t: s.t, c: s.c, v: s.v, tr: AR.translit(s.t), ids: s.l ? [IDCH[s.c], IDCH[s.l]] : [IDCH[s.c]], rules: [{ a: 'fatha', i: 'kasra', u: 'damma', 'ā': 'longa', 'ī': 'longi', 'ū': 'longu' }[s.v]].concat(s.l ? ['join'] : []) }; });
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

  /* The marks and rules a word needs. 'loan': a saying the marks do not give. */
  function rulesOf(W) {
    var w = String(W.w), b = strip(w), r = {}, i, c, art = b.length > 2 && /^ال/.test(b);
    if (W.hand) r.loan = 1;
    if (b.length > 1) r.join = 1;
    if (/َ/.test(w)) r.fatha = 1;
    if (/ِ/.test(w)) r.kasra = 1;
    if (/ُ/.test(w)) r.damma = 1;
    if (/ْ/.test(w)) r.sukun = 1;
    if (/ّ/.test(w)) r.shadda = 1;
    if (/[ًٌٍ]/.test(w)) r.tanwin = 1;
    if (/[أإؤئآ]/.test(w)) r.seats = 1;
    if (/ل[ً-ْ]*[اأإآ]/.test(w)) r.la = 1;
    if (art) { r.article = 1; if (SUN.indexOf(b.charAt(2)) !== -1) r.sun = 1; }
    else if (/^ا/.test(w)) r.loan = 1;
    if (w.indexOf('ا', 1) !== -1) r.longa = 1;
    if (/ى/.test(w)) r.longa = 1;
    for (i = 1; i < w.length; i++) {
      c = w.charAt(i);
      var nx = w.charAt(i + 1), marked = /[ً-ْ]/.test(nx);
      if (c === 'ي' && !marked && w.charAt(i - 1) === K) r.longi = 1;
      if (c === 'و' && !marked && w.charAt(i - 1) === U) r.longu = 1;
    }
    return Object.keys(r);
  }

  // ---- vowels ---------------------------------------------------------------------------------------
  var F = 'َ', K = 'ِ', U = 'ُ', O = 'ْ';
  function it(o) { var x = { game: 'vowels', kind: 'choose', ids: [], L: null }; for (var k in o) x[k] = o[k]; return x; }
  var NOVOW = { alif: 1, hamza: 1, marbuta: 1, maqsura: 1, waw: 1, ya: 1 };
  function cons(ctx) { return ctx.letter(function (l) { return !NOVOW[l.id]; }); }
  function natOpt(t) { return { v: t, t: t, nat: true, big: true }; }
  function has(t) { return !!AR.has && AR.has(t, 'msa'); }
  var MK = { fatha: F, kasra: K, damma: U, sukun: O }, MKNOTE = { fatha: 'A stroke above is a.', kasra: 'A stroke below is i.', damma: 'A little waw above is u.', sukun: 'A little circle: no vowel.' };
  function marksMet(ctx, hear) { return Object.keys(MK).filter(function (r) { return ctx.ruleMet(r) && !(hear && r === 'sukun'); }); }

  /* A letter with a short vowel, or none: how is it said? Other marks met first, then other letters. */
  function shortSay(ctx, r) {
    var ms = marksMet(ctx), L = cons(ctx);
    if (!ms.length || !L) return null;
    r = r && ctx.rng() < 0.65 ? r : window.ABC.pick(ms, ctx.rng);
    var t = L.ch + MK[r], ans = AR.translit(t), o = [ans], add = function (x) { var q = AR.translit(x); if (o.length < 4 && o.indexOf(q) === -1) o.push(q); };
    ms.forEach(function (m) { add(L.ch + MK[m]); });
    (ctx.others(L, 3, function (l) { return !NOVOW[l.id]; }) || []).forEach(function (l) { add(l.ch + MK[r]); });
    if (o.length < 2) return null;
    return it({ rule: r, rules: [r], key: 'v1' + t, ids: [L.id], ask: 'How is it said?', show: { k: 'letter', t: t }, options: window.ABC.shuffle(o, ctx.rng).map(function (s) { return { v: s, t: s }; }), answer: ans, say: has(t) ? t : null, pairs2: true, note: MKNOTE[r] });
  }
  function shortHear(ctx, r) {
    var ms = marksMet(ctx, true);
    if (ms.length < 2 || r === 'sukun') return null;
    var L = ctx.letter(function (l) { return !NOVOW[l.id] && ms.every(function (m) { return ctx.canHear(l.ch + MK[m]); }); });
    if (!L) return null;
    r = r && ctx.rng() < 0.6 ? r : window.ABC.pick(ms, ctx.rng);
    var t = L.ch + MK[r];
    return it({ rule: r, rules: [r], key: 'v2' + t, ids: [L.id], ask: 'Listen: which vowel?', show: { k: 'hear', say: t, tr: AR.translit(t) }, options: window.ABC.shuffle(ms, ctx.rng).map(function (m) { return natOpt(L.ch + MK[m]); }), answer: t, say: t, grid: true });
  }
  /* Long or short: one letter or two, each vowel short and long. */
  var LONGS = [[F, 'ا', 'longa'], [K, 'ي', 'longi'], [U, 'و', 'longu']];
  function lengths(ctx, r) {
    var ls = LONGS.filter(function (x) { return ctx.ruleMet(x[2]) && ctx.isMet(IDCH[x[1]]); }), L = cons(ctx);
    if (!ls.length || !L) return null;
    var main = ls.filter(function (x) { return x[2] === r; })[0] || window.ABC.pick(ls, ctx.rng), all = [L.ch + main[0], L.ch + main[0] + main[1]], more = window.ABC.shuffle(ls.filter(function (x) { return x !== main; }), ctx.rng)[0];
    if (more) all.push(L.ch + more[0], L.ch + more[0] + more[1]);
    else { var o2 = (ctx.others(L, 1, function (l) { return !NOVOW[l.id]; }) || [])[0]; if (o2) all.push(o2.ch + main[0], o2.ch + main[0] + main[1]); }
    var ans = window.ABC.pick(all.slice(0, 2), ctx.rng), hear = ctx.canHear(ans) && ctx.rng() < 0.5;
    return it({ rule: main[2], rules: [main[2]], key: 'v3' + ans, ids: [L.id], ask: hear ? 'Listen: short or long?' : 'Short or long: which one is it?', show: hear ? { k: 'hear', say: ans, tr: AR.translit(ans) } : { k: 'sound', t: AR.translit(ans), sub: ans.length > 2 ? 'a long vowel' : 'a short vowel' },
      options: window.ABC.shuffle(all, ctx.rng).map(natOpt), answer: ans, say: has(ans) ? ans : null, grid: true, note: 'A long vowel is written with its own letter: ' + ls.map(function (x) { return x[1] + ' for ' + { longa: 'ā', longi: 'ī', longu: 'ū' }[x[2]]; }).join(', ') + '.' });
  }
  /* Which letter is it, in its joined shape? */
  function joinItem(ctx) {
    if (!ctx.ruleMet('join')) return null;
    var L = ctx.letter(function (l) { return l.id !== 'hamza'; });
    var wrong = L && ctx.others(L, 3, function (l) { return l.id !== 'hamza'; });
    if (!wrong) return null;
    var t = window.ABC.pick(joinForms(L), ctx.rng);
    return it({ rule: 'join', rules: ['join'], L: L, key: 'qj' + t, ids: [L.id], ask: 'Joined up: which letter is it?', show: { k: 'letter', t: t }, options: window.ABC.shuffle([L].concat(wrong), ctx.rng).map(function (l) { return { v: l.id, t: l.ch, nat: true, big: true }; }), answer: L.id, say: L.nm, grid: true });
  }
  function laItem(ctx) {
    if (!ctx.ruleMet('la') || !ctx.isMet('lam') || !ctx.isMet('alif')) return null;
    var L = ctx.letter(function (l) { return !NOVOW[l.id] && l.id !== 'lam' && l.id !== 'kaf' && AR.joins(l.ch); }), c = L ? L.ch : 'ب', sh = [c, 'ل', 'ا'];
    var o = [sh, [c, 'ا', 'ل'], ctx.isMet('kaf') ? [c, 'ك', 'ا'] : [c, 'ل', 'ل']].map(function (x) { return x.join(' '); });
    return it({ rule: 'la', rules: ['la', 'join'], key: 'ql' + c, ids: ['lam', 'alif'], ask: 'Which letters are in it?', show: { k: 'letter', t: c + 'لا' }, options: window.ABC.shuffle(o, ctx.rng).map(function (t) { return { v: t, t: t, nat: true, word: true, wide: true }; }), answer: sh.join(' '), say: null, note: 'ل and ا make one shape: لا.' });
  }
  function shaddaItem(ctx) {
    if (!ctx.ruleMet('shadda')) return null;
    var L = cons(ctx), o2 = L && (ctx.others(L, 1, function (l) { return !NOVOW[l.id]; }) || [])[0];
    if (!o2) return null;
    var dbl = ctx.rng() < 0.5, a = o2.ch + F + L.ch, one = a + F, two = a + 'ّ' + F, t = dbl ? two : one, longer = AR.translit(o2.ch + F + 'ا' + L.ch + F);
    var o = [AR.translit(one), AR.translit(two)];
    if (o.indexOf(longer) === -1) o.push(longer);
    return it({ rule: 'shadda', rules: ['shadda', 'fatha', 'join'], key: 'qs' + t, ids: [L.id], ask: 'How is it said?', show: { k: 'word', t: t }, options: window.ABC.shuffle(o, ctx.rng).map(function (s) { return { v: s, t: s }; }), answer: AR.translit(t), say: null, note: dbl ? 'The little w, shadda, doubles the letter.' : 'No shadda, so the letter is said once.' });
  }
  var SEATS = [['أَ', 'a', 'Hamza above with a stroke above: a.'], ['إِ', 'i', 'Hamza below: i.'], ['أُ', 'u', 'Hamza above with the little waw: u.'], ['آ', 'ā', 'The wave makes it long: ā.']];
  function seatItem(ctx) {
    if (!ctx.ruleMet('seats')) return null;
    var s = window.ABC.pick(SEATS, ctx.rng), L = ctx.letter(function (l) { return !NOVOW[l.id]; }), c = L ? L.ch : '', tail = c ? AR.translit(c) : '';
    return it({ rule: 'seats', rules: ['seats', 'fatha', 'kasra', 'damma'], key: 'qe' + s[0] + c, ids: ['hamza'], ask: 'How is it said?', show: { k: 'letter', t: s[0] + c }, options: window.ABC.shuffle(SEATS, ctx.rng).map(function (x) { return { v: x[1] + tail, t: x[1] + tail }; }), answer: s[1] + tail, say: null, note: s[2] });
  }
  function artWord(ctx, sun) {
    var ok = list('art').filter(function (w) { return (sun === undefined || (rulesOf(w).indexOf('sun') !== -1) === sun) && ctx.allowed(w); }), fr = ok.filter(function (w) { return !ctx.usedW['a' + w.b]; });
    var W = window.ABC.pick(fr.length ? fr : ok, ctx.rng);
    if (W) ctx.usedW['a' + W.b] = 1;
    return W;
  }
  function theItem(ctx) {
    if (!ctx.ruleMet('article')) return null;
    var W = artWord(ctx, false), m = W && /^al-(.*)$/.exec(W.tr);
    if (!m) return null;
    var en = W.en.replace(/^the /, ''), o = ['the ' + en, 'a ' + en, 'my ' + en];
    if (!/^the /.test(W.en) || /,/.test(W.en) || ctx.rng() < 0.5) return it({ W: W, rule: 'article', rules: rulesOf(W), key: 'qa' + W.b, ids: ['lam'], ask: 'How is it said?', show: { k: 'word', t: W.w, sub: W.en }, options: window.ABC.shuffle([W.tr, m[1], 'il-' + m[1]], ctx.rng).map(function (t) { return { v: t, t: t }; }), answer: W.tr, say: has(W.w) ? W.w : null, note: 'ال in front of a word is al-, the.' });
    return it({ W: W, rule: 'article', rules: rulesOf(W), key: 'qb' + W.b, ids: ['lam'], ask: 'What does it mean?', show: { k: 'word', t: W.w }, options: window.ABC.shuffle(o, ctx.rng).map(function (t) { return { v: t, t: t }; }), answer: 'the ' + en, say: has(W.w) ? W.w : null, note: 'ال in front of a word is al-, the.' });
  }
  function tanwin(ctx) {
    if (!ctx.ruleMet('tanwin')) return null;
    var L = cons(ctx);
    if (!L) return null;
    var M = ['ً', 'ٍ', 'ٌ'], m = window.ABC.pick(M, ctx.rng), t = L.ch + m, s = AR.translit(t);
    if (ctx.rng() < 0.5) return it({ rule: 'tanwin', rules: ['tanwin'], key: 'v4' + t, ids: [L.id], ask: 'How is it said?', show: { k: 'letter', t: t }, options: window.ABC.shuffle(M, ctx.rng).map(function (x) { var q = AR.translit(L.ch + x); return { v: q, t: q }; }), answer: s, note: 'A doubled vowel mark adds an n.' });
    return it({ rule: 'tanwin', rules: ['tanwin'], key: 'v5' + t, ids: [L.id], ask: 'Which one is it?', show: { k: 'sound', t: s }, options: window.ABC.shuffle(M, ctx.rng).map(function (x) { return natOpt(L.ch + x); }), answer: t, grid: true, note: 'A doubled vowel mark adds an n.' });
  }
  /* Two words that differ by a long vowel, or by a doubled letter. */
  function twoWords(ctx, key, ask, note) {
    var src = list(key).filter(function (p) { return p.every(ctx.allowed); }), ok = src.filter(function (p) { return p.every(function (w) { return w.ids.every(function (id) { return ctx.allow[id]; }); }); });
    var P = window.ABC.pick(ok.length ? ok : src, ctx.rng);
    if (!P) return null;
    var W = window.ABC.pick(P, ctx.rng), other = P[0] === W ? P[1] : P[0], hear = ctx.canHear(W.w) && ctx.rng() < 0.5;
    var last = W.ids.filter(function (id) { return other.ids.indexOf(id) === -1; });
    return it({ W: W, rules: rulesOf(W).concat(rulesOf(other)), also: other, twin: true, key: 'v6' + W.w, ids: last.length ? last : [W.ids[0]], ask: hear ? 'Listen: which word is it?' : ask, show: hear ? { k: 'hear', say: W.w, tr: W.tr, sub: W.en } : { k: 'sound', t: W.tr, sub: W.en, small: true },
      options: window.ABC.shuffle(P.slice(), ctx.rng).map(function (x) { return { v: x.w, t: x.w, nat: true, word: true, wide: true }; }), answer: W.w, say: has(W.w) ? W.w : null, note: note });
  }
  /* The article: is the l said? */
  function article(ctx) {
    if (!ctx.ruleMet('sun')) return null;
    var W = artWord(ctx);
    if (!W) return null;
    var m = /^(al-|a(?:sh|th|dh|.)-)(.*)$/.exec(W.tr), c = strip(W.w).charAt(2), sun = SUN.indexOf(c) !== -1;
    if (!m) return null;
    var snd = AR.translit(c + F).replace(/a$/, ''), alt = sun ? 'al-' + m[2] : 'a' + snd + '-' + m[2];
    if (!snd || alt === W.tr) return null;
    return it({ W: W, rule: 'sun', rules: rulesOf(W).concat(['sun']), key: 'v7' + W.b, ids: idsOf(c), ask: 'How is it said?', show: { k: 'word', t: W.w, sub: W.en }, options: window.ABC.shuffle([W.tr, alt], ctx.rng).map(function (t) { return { v: t, t: t }; }), answer: W.tr, say: has(W.w) ? W.w : null,
      note: sun ? c + ' is a sun letter: the l melts into it.' : c + ' is a moon letter: the l is said.' });
  }
  function sunMoon(ctx) {
    if (!ctx.ruleMet('sun')) return null;
    var L = ctx.letter(function (l) { return ['alif', 'hamza', 'marbuta', 'maqsura', 'lam'].indexOf(l.id) === -1; });
    if (!L) return null;
    var sun = SUN.indexOf(L.ch) !== -1, s = AR.translit(L.ch + F).replace(/a$/, '');
    var opts = [{ v: 'moon', t: 'al-' + s, sub: 'a moon letter, the l is said' }, { v: 'sun', t: 'a' + s + '-' + s, sub: 'a sun letter, the l melts' }];
    return it({ rule: 'sun', rules: ['sun'], key: 'v8' + L.id, ids: [L.id], L: null, ask: 'After the article ال, what is said?', show: { k: 'letter', t: L.ch, sub: s }, options: window.ABC.shuffle(opts, ctx.rng), answer: sun ? 'sun' : 'moon', say: null, note: sun ? L.ch + ' is a sun letter: a' + s + '-.' : L.ch + ' is a moon letter: al-.' });
  }
  function longWords(c) { return c.ruleMet('longa') ? twoWords(c, 'long', 'Short or long: which word is it?', 'The long vowel has its own letter.') : null; }
  function dblWords(c) { return c.ruleMet('shadda') ? twoWords(c, 'dbl', 'Single or doubled: which word is it?', 'The little w, shadda, doubles a letter.') : null; }
  function marksItem(r) { return function (c) { return (c.rng() < 0.35 ? shortHear(c, r) : null) || shortSay(c, r); }; }
  function longItem(r) { return function (c) { return (c.rng() < 0.3 ? longWords(c) : null) || lengths(c, r); }; }
  var RULEITEM = { join: joinItem, fatha: marksItem('fatha'), kasra: marksItem('kasra'), damma: marksItem('damma'), sukun: marksItem('sukun'), longa: longItem('longa'), longi: longItem('longi'), longu: longItem('longu'), la: laItem,
    shadda: function (c) { return (c.rng() < 0.5 ? dblWords(c) : null) || shaddaItem(c); }, seats: seatItem, article: theItem, sun: function (c) { return c.rng() < 0.5 ? article(c) || sunMoon(c) : sunMoon(c); }, tanwin: tanwin };
  function ruleItem(r, ctx) {
    var x = ctx.ruleMet(r) && RULEITEM[r] ? RULEITEM[r](ctx) : null;
    if (x && !x.rule) x.rule = r;
    return x;
  }
  /* The game of vowels: only the marks met so far. */
  function vowels(ctx) {
    var list = ['fatha', 'kasra', 'damma', 'sukun', 'longa', 'longi', 'longu', 'shadda', 'sun', 'tanwin', 'fatha', 'kasra', 'damma', 'seats', 'article'].filter(ctx.ruleMet);
    for (var i = 0; i < 4; i++) { var x = list.length ? ruleItem(window.ABC.pick(list, ctx.rng), ctx) : null; if (x) return x; }
    return null;
  }

  // ---- take apart, join up --------------------------------------------------------------------------------
  function takeApart(ctx) {
    var W = ctx.word(function (w) { return w.b.length >= 3 && w.b.length <= 6; });
    if (!W) return null;
    var u = units(W.b), inW = {};
    u.forEach(function (x) { inW[x.t] = 1; });
    var dec = [];
    W.ids.forEach(function (id) { dec = dec.concat(BY[id].look || []); });
    dec = window.ABC.uniq(window.ABC.shuffle(dec, ctx.rng)).filter(function (id) { return BY[id] && !inW[BY[id].ch] && ctx.isMet(id) && (!ctx.bound(W) || ctx.ids.length < 4 || ctx.allow[id]); }).slice(0, 2).map(function (id) { return BY[id].ch; });
    return { game: 'join', kind: 'tiles', parts: true, W: W, rules: rulesOf(W), ids: W.ids, L: null, key: 'j1' + W.b, ask: 'Tap its letters in order, from the right', show: null, target: u, tiles: window.ABC.shuffle(u.map(function (x) { return x.t; }).concat(dec), ctx.rng), say: W.w, strict: ctx.bound(W) };
  }
  function joinUp(ctx) {
    var W = ctx.word(function (w) { return w.b.length >= 3 && w.b.length <= 6; });
    if (!W) return null;
    var share = function (x) { var n = 0; x.b.split('').forEach(function (c) { if (W.b.indexOf(c) !== -1) n++; }); return n - Math.abs(x.b.length - W.b.length) * 1.5 + ctx.rng(); };
    var sorted = function (p) { return p.filter(function (x) { return x !== W && x.b !== W.b && x.b.length >= 3 && x.b.length <= 7; }).map(function (x) { return [share(x), x]; }).sort(function (a, b) { return b[0] - a[0]; }).slice(0, 5).map(function (q) { return q[1]; }); };
    var near = sorted(ctx.pool());
    if (near.length < 2) return null;
    var wrong = window.ABC.shuffle(near, ctx.rng).slice(0, 3);
    return { game: 'join', kind: 'choose', W: W, rules: rulesOf(W), ids: W.ids, L: null, key: 'j2' + W.b, ask: 'Join them up, from the right', show: { k: 'loose', list: W.b.split('') }, options: window.ABC.shuffle([W].concat(wrong), ctx.rng).map(function (x) { return { v: x.b, t: x.b, nat: true, word: true }; }), answer: W.b, say: W.w, strict: ctx.bound(W), blame: function () { return []; } };
  }
  function joinMake(ctx) { if (!ctx.ruleMet('join')) return null; return ctx.rng() < 0.5 ? takeApart(ctx) || joinUp(ctx) : joinUp(ctx) || takeApart(ctx); }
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

  /* Strokes of the letters standing alone, in order, each a line on a box of 1 by 1 round the ink:
   * the body from right to left, then the dots, the right one first. */
  function under(k, body, dots) { return [body.map(function (p) { return [p[0], k + p[1] * (1 - k)]; })].concat(dots); }
  var CUP = [[.1,.15],[.45,.06],[.95,.16],[.4,.3],[.08,.62],[.4,.97],[.92,.9]], DAL = [[.66,.1],[.92,.65],[.85,.85],[.6,.9],[.3,.9],[.1,.85]], RA = [[.88,0],[.96,.4],[.6,.85],[.02,1]];
  var SIN = [[.95,.08],[.95,.2],[.98,.38],[.9,.48],[.8,.46],[.77,.2],[.76,.4],[.7,.5],[.55,.5],[.5,.48],[.47,.4],[.46,.22],[.47,.42],[.5,.5],[.5,.65],[.4,.83],[.2,.92],[.06,.8],[.03,.5]], SAD = [[.58,.45],[.65,.22],[.82,.06],[.95,.2],[.92,.4],[.75,.5],[.5,.49],[.44,.45],[.43,.3],[.44,.45],[.46,.55],[.46,.68],[.35,.87],[.2,.93],[.07,.85],[.03,.55]];
  var AYN = [[.5,.1],[.35,.06],[.15,.12],[.06,.25],[.15,.35],[.3,.4],[.5,.35],[.7,.28],[.5,.35],[.3,.42],[.12,.6],[.12,.78],[.3,.92],[.6,.95],[.95,.88]], TTA = [[.36,.85],[.65,.5],[.95,.62],[.85,.92],[.02,.95]], HHA = [[.5,0],[.2,.4],[.12,.8],[.55,1],[.94,.75],[.6,.25],[.45,0]], YA = [[.92,.1],[.75,.09],[.58,.26],[.52,.42],[.62,.54],[.8,.58],[.96,.64],[.9,.77],[.7,.87],[.4,.92],[.15,.83],[.05,.64],[.08,.47]];
  var LINES = { alif: [[[.5,0],[.5,1]]], ba: [[[.97,.08],[.92,.5],[.5,.62],[.08,.5],[.03,.1]],[[.5,.95]]], ta: under(.3, [[.97,0],[.92,.8],[.5,1],[.08,.85],[.03,.1]], [[[.6,.06]],[[.4,.06]]]), tha: under(.4, [[.97,0],[.92,.8],[.5,1],[.08,.85],[.03,.1]], [[[.6,.25]],[[.4,.25]],[[.5,.04]]]),
    nun: under(.2, [[.95,.05],[.95,.6],[.5,1],[.1,.8],[.05,.2]], [[[.5,.05]]]), ya: [YA.map(function (p) { return [p[0], p[1] * .78]; }),[[.6,.95]],[[.4,.95]]], jim: [CUP,[[.55,.6]]], ha: [CUP], kha: under(.24, CUP, [[[.45,.04]]]), dal: [DAL], dhal: under(.3, DAL, [[[.45,.05]]]), ra: [RA], zay: under(.28, RA, [[[.6,.05]]]),
    waw: [[[.9,.5],[.6,.54],[.35,.48],[.27,.3],[.38,.17],[.6,.08],[.8,.2],[.91,.4],[.94,.6],[.85,.78],[.6,.91],[.4,.93],[.1,.88]]], sin: [SIN], shin: under(.22, SIN, [[[.75,.2]],[[.63,.2]],[[.69,.04]]]), sad: [SAD], dad: under(.22, SAD, [[[.72,.05]]]), tta: [TTA,[[.32,0],[.36,.92]]], zza: [TTA,[[.32,0],[.36,.92]],[[.72,.25]]], ayn: [AYN], ghayn: under(.22, AYN, [[[.5,.04]]]),
    fa: [[[.92,.65],[.75,.68],[.64,.64],[.62,.55],[.67,.43],[.78,.36],[.9,.45],[.97,.62],[.97,.75],[.9,.86],[.7,.92],[.45,.94],[.2,.92],[.05,.8],[.04,.62]],[[.76,.1]]], qaf: [[[.88,.58],[.65,.61],[.47,.56],[.43,.47],[.5,.36],[.66,.28],[.82,.36],[.9,.5],[.93,.65],[.85,.82],[.6,.92],[.4,.95],[.15,.88],[.06,.75],[.07,.61]],[[.78,.1]],[[.5,.11]]], kaf: [[[.94,0],[.94,.8],[.5,1],[.06,.92],[.03,.65]],[[.6,.38],[.4,.5],[.62,.62],[.4,.74]]], lam: [[[.9,0],[.93,.7],[.55,1],[.1,.85],[.05,.6]]],
    mim: [[[.2,.19],[.35,.08],[.5,.06],[.65,.12],[.84,.3],[.8,.38],[.45,.4],[.2,.43],[.07,.5],[.09,.7],[.13,.92]]], hha: [[[.53,.17],[.4,.27],[.33,.45],[.36,.65],[.45,.79],[.6,.78],[.68,.6],[.66,.35],[.53,.18]],[[.7,.32],[.76,.28],[.9,.5],[.96,.75],[.93,.9],[.75,.9],[.6,.8]],[[.45,.8],[.3,.87],[.06,.84]]], marbuta: under(.3, HHA, [[[.68,.05]],[[.38,.05]]]), maqsura: [YA], hamza: [[[.69,.3],[.68,.2],[.55,.12],[.4,.15],[.27,.25],[.18,.42],[.22,.58],[.35,.77]],[[.88,.7],[.4,.79],[.1,.9]]]};

  var CFG = {
    key: 'talaqa.abc', lang: 'ar', rtl: true, hue: '#e2b04a', name: { en: 'Letters', native: 'حُرُوف', tr: 'Ḥurūf' },
    tabs: { play: 'اِلْعَبْ', chart: 'الْأَبْجَدِيَّة' }, mix: { native: 'خَلِيط' }, art: ['ع', 'ب', 'ش'], courseLabel: 'The script course and the test',
    steps: D.steps || [], rules: D.rules || {}, out: D.out || {}, rulesOf: rulesOf, ruleItem: ruleItem, signRules: true, ruleWord: 'Something new', rulesHead: 'Vowel marks and rules',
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
    face: function (L, st, rng, ruleMet, fresh) { return fresh || !ruleMet('join') || L.id === 'hamza' || rng() < 0.5 ? L.ch : window.ABC.pick(joinForms(L), rng); },
    spotFace: function (L) { return L.ch; },
    /* Signs carry no vowel marks; they are shown until every letter of the word is known. */
    signFace: function (W) { return W.ids.every(function (id) { return api.status(id) === 'known'; }) ? strip(W.w) : W.w; },
    pairKinds: [
      { key: 'sound', label: 'Match each letter with its sound', ok: function (l) { return !!l.snd; }, make: function (L) { return [{ t: L.ch, nat: true }, { t: L.snd, sub: L.as }]; } },
      { key: 'form', need: ['join'], label: 'Match each letter with its joined shape', ok: function (l) { return l.id !== 'hamza'; }, make: function (L, ctx) { return [{ t: L.ch, nat: true }, { t: window.ABC.pick(joinForms(L), ctx.rng), nat: true }]; } },
      { key: 'form2', need: ['join'], label: 'Match each letter with its joined shape', ok: function (l) { return l.id !== 'hamza' && AR.joins(l.ch); }, make: function (L, ctx) { return [{ t: L.ch, nat: true }, { t: ctx.rng() < 0.5 ? AR.forms(L.ch).medial : AR.forms(L.ch).initial, nat: true }]; } },
      { key: 'long', any: ['longa', 'longi', 'longu'], label: 'Match each short vowel with its long one', ok: function (l) { return !NOVOW[l.id]; }, make: function (L, ctx) {
        var v = window.ABC.pick(LONGS.filter(function (x) { return ctx.ruleMet(x[2]); }), ctx.rng), r = [{ t: L.ch + v[0], nat: true, sub: 'short' }, { t: L.ch + v[0] + v[1], nat: true, sub: 'long' }];
        r.say = L.ch + v[0] + v[1];
        return r;
      } }
    ],
    tileOk: function (L) { return true; }, joins: AR.joins, joinedWord: joinedWord,
    keyboard: ROWS, keyOf: function (c) { c = plain(c); return ONKB[c] ? c : null; }, keyChar: keyChar, sameKey: sameKey, typable: function (b) { return !/[أإآ]/.test(b); },
    addKeyboard: 'To type Arabic, add an Arabic keyboard in your phone\'s settings (on iPhone: Settings, General, Keyboard, Keyboards).',
    keyNote: 'On a phone keyboard, hold ا for أ إ آ.',
    strokes: function (L) { return LINES[L.id] || null; },
    shapes: shapes, shapeNote: shapeNote,
    hand: false, dots: true, noDots: ['kaf', 'hamza'], dotWords: { dots: 'Mind the dots: how many, and where they sit.' }, drawable: function () { return true; },
    drawFace: function (L) { return { ch: L.ch, font: '"Naskh","Geeza Pro",serif', showPrint: null }; },
    strokeHint: function (L) { return (D.stroke || {})[L.id] || ((D.dotted || []).indexOf(L.id) !== -1 ? 'The body from right to left, then the dots.' : 'From right to left.'); },
    lessonDone: function (n) { var B = window.ARHuruf; return !!B && (B.lessonDone(n) || B.unlocked()); },
    /* The course taught it: a lesson passed by its own round, or the test. */
    lessonTaught: function (n) { var B = window.ARHuruf; return !!B && !!(B.lessonTaught ? B.lessonTaught(n) : B.lessonDone(n) || B.unlocked()); },
    passLesson: function (n) { var B = window.ARHuruf; if (B && B.passByGames) B.passByGames(n); },
    unlocked: function () { return !!window.ARHuruf && window.ARHuruf.unlocked(); },
    openMain: function () { if (window.ARHuruf) window.ARHuruf.openAll(); },
    nav: { push: function () {}, at: function () {}, sub: function () {}, back: function () {}, leave: function () {}, round: function () {}, games: function () {}, course: function () {}, exam: null },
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
