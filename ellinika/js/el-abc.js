/* ============================================================================
 * EL ABC: the letter games of Áptaista (docs/alphabet-games.md). The engine, the
 * screens and most games are shared/abc.js; this file supplies the Greek: the
 * letters, the words, the keyboard, the strokes, and the game of sounds and
 * spellings (in place of Svobodno's stress and vowels): the five spellings of i,
 * ε and αι, ο and ω, αυ and ευ, μπ ντ γκ, γ and χ before e and i, the tonos and
 * the two dots. Everything is kept in aptaista.abc. Open from the first minute.
 * Needs: EL (el-text.js), EL_ABC (data/abc.js), EL_LETTERS and EL_LESSONS
 * (data/letters.js), UI.gr (a Greek text node, as UI.ru), and, when present,
 * ELGrammata (the letters course, as RUBukvy), EL_WORDS, EL.has and EL.play.
 * ========================================================================== */
window.ELAbc = (function () {
  var UI = window.UI, EL = window.EL, D = window.EL_ABC || {};
  var TONOS = '΄';                                       // the accent key, as drawn
  function nfc(s) { return s.normalize ? s.normalize('NFC') : s; }
  /* No tonos, no diaeresis, case kept. */
  function bare(s) { s = String(s || ''); return s.normalize ? s.normalize('NFD').replace(/[́̈́̈́]/g, '').normalize('NFC') : s; }
  /* The tonos taken off, the diaeresis kept. */
  function noTonos(s) { s = String(s || ''); return s.normalize ? s.normalize('NFD').replace(/[́́]/g, '').normalize('NFC') : s; }
  /* The bare small letter of one character (ά α, ϊ ι, Σ σ; ς stays ς). */
  function baseChar(c) { c = String(c || ''); return (c.normalize ? c.normalize('NFD') : c).charAt(0).toLowerCase(); }
  function low(s) { return EL.finalSigma(nfc(String(s || '')).toLowerCase()); }
  function hasTonos(c) { return /[́́]/.test(c.normalize ? c.normalize('NFD') : c); }
  function pick(a, rng) { return window.ABC.pick(a, rng); }
  function shuffle(a, rng) { return window.ABC.shuffle(a, rng); }

  // ---- the letters: those of the course, with their sound example and look-alikes -------
  var LET = (window.EL_LETTERS || []).map(function (l) {
    var say = D.say && D.say[l.id] != null ? D.say[l.id] : l.say;          // not what the sound line says already
    return { id: l.id, ch: l.ch, up: l.up, fin: l.fin || null, nm: l.nm, name: l.name, snd: l.snd, short: (D.short || {})[l.id] || '', as: (D.as || {})[l.id] || '', say: say, lesson: l.lesson, look: (D.look || {})[l.id] || [] };
  });
  var IDCH = {}, BY = {};
  LET.forEach(function (l) { IDCH[l.ch] = l.id; BY[l.id] = l; if (l.fin) IDCH[l.fin] = l.id; });
  var ALPHA = EL.ALPHABET.split('').map(function (c) { return IDCH[c]; });

  /* Letter ids of a word: a mark rides on its letter, spaces and apostrophes are skipped. null if
   * something is not a Greek letter. */
  function idsOf(b) {
    var out = [], s = low(b);
    for (var i = 0; i < s.length; i++) {
      var c = s.charAt(i);
      if (c === ' ' || c === '\'') continue;
      var id = EL.idOf(c);
      if (!id) return null;
      out.push(id);
    }
    return out;
  }
  /* The tiles of a word: one a letter, with its tonos or dots on it. */
  function units(b) {
    var out = [], s = low(b);
    for (var i = 0; i < s.length; i++) { var c = s.charAt(i); if (c !== ' ' && c !== '\'') out.push({ t: c, id: EL.idOf(c) }); }
    return out;
  }
  /* What is typed for a word: an accented vowel is the accent key, then the vowel. */
  function keyUnits(b) {
    var out = [];
    units(b).forEach(function (u) { if (hasTonos(u.t)) out.push({ t: TONOS }); out.push(u); });
    return out;
  }

  // ---- the words: this course's own, the lessons', then the word list ----------------------
  function words() {
    var out = [];
    function add(gr, en, extra) {
      var w = { w: gr, b: low(gr), en: en };
      for (var k in extra) w[k] = extra[k];
      w.tr = EL.translit(gr);
      if (EL.special(gr)) w.hand = true;               // said as no rule says: never Spell
      out.push(w);
    }
    (D.words || []).forEach(function (x) { add(x.el, x.en, { sign: !!x.cat, cat: x.cat, own: true }); });
    (window.EL_LESSONS || []).forEach(function (l) { l.words.forEach(function (x) { add(x.el, x.en, { own: true, lesson: true }); }); });
    (window.EL_WORDS || []).forEach(function (x) {
      var gr = x.el || x.w;
      // common words only: the first two bands
      if (!gr || !/^A[12]$/.test(x.b) || /[\s-]/.test(gr) || !x.en || x.en.length > 26 || gr.length > 10) return;
      add(gr, x.en, {});
    });
    EL.know(out.map(function (w) { return w.w; }));
    return out;
  }
  /* The sound rules a word needs before its sound follows from its spelling. 'loan': no rule gives it. */
  function rulesOf(W) {
    var r = EL.rules(W.w).filter(function (x) { return x !== 'caps'; });
    if (W.hand && r.indexOf('loan') === -1) r.push('loan');
    return r;
  }
  var twins = null;
  function twinList() {
    if (twins) return twins;
    twins = (D.twins || []).map(function (p) {
      return p.map(function (x) { var b = low(x.el); return { w: x.el, b: b, en: x.en, tr: EL.translit(x.el), ids: window.ABC.uniq(idsOf(b) || []) }; });
    });
    return twins;
  }
  var syll = null;
  function syllList() {
    if (syll) return syll;
    syll = (D.syll || []).map(function (s) { return { t: s.t, c: s.c, v: s.v, tr: EL.translit(s.t), ids: window.ABC.uniq(idsOf(s.t)), rules: EL.rules(s.t) }; });
    return syll;
  }

  /* A wrong way to say a word: one letter read the English way (η as n, ρ as p, ν as v, β as b),
   * or as its look-alike. The accent stays where it was. Never the same sound as the word. */
  var MIS = { 'η': 'ν', 'ρ': 'π', 'ν': 'β', 'υ': 'ου', 'β': 'μπ', 'χ': 'ξ', 'δ': 'ντ', 'γ': 'γκ', 'θ': 'δ', 'ε': 'η', 'ψ': 'σ', 'ξ': 'ζ', 'ζ': 'ξ',
    'μ': 'ου', 'π': 'ν', 'λ': 'δ', 'φ': 'ψ', 'σ': 'ο', 'κ': 'χ', 'ω': 'ου', 'τ': 'γ' };
  function misread(W) {
    var out = [];
    if (W.hand) return out;                                                // said by hand: the rules would not match
    var s = nfc(W.w);
    for (var i = 0; i < s.length; i++) {
      var c = s.charAt(i), d = c.normalize ? c.normalize('NFD') : c, base = d.charAt(0).toLowerCase(), m = MIS[base === 'ς' ? 'σ' : base];
      if (!m) continue;
      if (d.charAt(0) !== base) m = m.charAt(0).toUpperCase() + m.slice(1);
      var t = EL.translit(s.slice(0, i) + nfc(m + d.slice(1)) + s.slice(i + 1));
      if (t.toLowerCase() !== W.tr.toLowerCase() && out.indexOf(t) === -1) out.push(t);
    }
    return out;
  }

  // ---- sounds and spellings ---------------------------------------------------------------------
  function base(o) { var it = { game: 'spellings', kind: 'choose', ids: [], L: null }; for (var k in o) it[k] = o[k]; return it; }
  function opt(v, t, sub) { var o = { v: v, t: t }; if (sub) o.sub = sub; return o; }
  function natOpt(v, t) { return { v: v, t: t, nat: true, word: true }; }
  function idsIn(s) { return window.ABC.uniq(idsOf(s) || []); }
  function met(ctx, c) { return ctx.isMet(IDCH[c]); }
  function sylls(w) { return EL.syllables(w.w); }
  function dedupe(list) { var seen = {}, out = []; list.forEach(function (o) { if (!seen[o.v]) { seen[o.v] = 1; out.push(o); } }); return out; }
  function wordItem(ctx, test) { return ctx.word(function (w) { return !w.hand && !/\s/.test(w.b) && w.b.length <= 10 && test(w); }); }

  /* The same word with its tonos moved to another vowel: wrong options for the accent. */
  function moved(W) {
    var b = noTonos(W.w), out = [], had = EL.rules(W.w).indexOf('split') !== -1;
    for (var i = 0; i < b.length; i++) {
      var c = b.charAt(i);
      if ('αεηιουω'.indexOf(baseChar(c)) === -1) continue;
      var v = nfc(b.slice(0, i) + c.normalize('NFD') + '\u0301' + b.slice(i + 1));
      if (low(v) === W.b || out.indexOf(v) !== -1) continue;
      if (!had && EL.rules(v).indexOf('split') !== -1) continue;        // a tonos on the first of a pair makes another spelling, not another stress
      if (EL.syllables(v) !== EL.syllables(W.w)) continue;
      out.push(v);
    }
    return out;
  }
  function tonosItem(ctx) {
    if (ctx.rng() < 0.35) { var t = tonosTwin(ctx); if (t) return t; }
    var W = wordItem(ctx, function (w) { return sylls(w) >= 2 && moved(w).length >= 1; });
    if (!W) return null;
    var wrong = shuffle(moved(W), ctx.rng).slice(0, ctx.easy ? 1 : 2), hear = ctx.canHear(W.w);
    return base({ rule: 'tonos', rules: rulesOf(W), W: W, key: 'e1' + W.b, ids: [], ask: 'Where does the accent go?', show: hear ? { k: 'hear', say: W.w, tr: W.tr, sub: W.en } : { k: 'sound', t: W.tr, sub: W.en },
      options: shuffle([natOpt(W.b, W.w)].concat(wrong.map(function (v) { return natOpt(low(v), v); })), ctx.rng), answer: W.b, say: W.w, words: true, strict: ctx.bound(W),
      note: 'The accent sits on the vowel you lean on: ' + W.tr + '.' });
  }
  /* πότε or ποτέ: the accent makes the word. */
  function tonosTwin(ctx) {
    var list = twinList().filter(function (p) { return bare(p[0].b) === bare(p[1].b) && p.every(function (w) { return ctx.allowed(w); }); });
    var P = pick(list, ctx.rng);
    if (!P) return null;
    var W = pick(P, ctx.rng), O = P[0] === W ? P[1] : P[0];
    return base({ rule: 'tonos', rules: ['tonos'], key: 'e2' + W.b, ids: [], ask: 'What does it mean?', show: { k: 'word', t: W.w, sub: W.tr },
      options: shuffle([opt(W.en, W.en), opt(O.en, O.en)], ctx.rng), answer: W.en, say: W.w, note: 'The accent makes the word: ' + W.w + ' is ' + W.en + ', ' + O.w + ' is ' + O.en + '.' });
  }
  var DSND = { 'κ': 'k', 'λ': 'l', 'μ': 'm', 'ν': 'n', 'π': 'p', 'ρ': 'r', 'σ': 's', 'τ': 't', 'β': 'v' };
  function doubleItem(ctx) {
    var W = wordItem(ctx, function (w) { return /(κκ|λλ|μμ|νν|ππ|ρρ|σσ|ττ|ββ)/.test(w.b); });
    if (!W) return null;
    var d = /(κκ|λλ|μμ|νν|ππ|ρρ|σσ|ττ|ββ)/.exec(W.b)[1].charAt(0), s = DSND[d], at = W.tr.toLowerCase().indexOf(s);
    if (at < 0) return null;
    var wrong = W.tr.slice(0, at) + s + W.tr.slice(at);
    return base({ rule: 'double', rules: rulesOf(W), W: W, key: 'e3' + W.b, ids: [IDCH[d]], ask: 'How is it said?', show: { k: 'word', t: W.w, sub: W.en },
      options: shuffle([opt(W.tr, W.tr), opt(wrong, wrong)], ctx.rng), answer: W.tr, say: W.w, words: true, strict: ctx.bound(W), note: 'A double letter is said once.' });
  }
  /* What a vowel spelling says, and which spelling says a sound. */
  var SAYS = {
    'η': { a: 'i', n: 'ee, the same as ι', w: [['n', 'as in no'], ['e', 'as in met']], need: ['ii'], r: 'isound', note: 'η says ee, the same as ι. It is never n.' },
    'υ': { a: 'i', n: 'ee, the same as ι', w: [['u', 'as in up'], ['v', 'as in van']], need: ['y'], r: 'isound', note: 'υ says ee, the same as ι.' },
    'ω': { a: 'o', n: 'as in lot', w: [['oh', 'as in go'], ['w', 'as in we']], need: ['oo'], r: 'osound', note: 'ω says the same short o as ο. It is not long.' },
    'αι': { a: 'e', n: 'as in met', w: [['ai', 'as in aisle'], ['a', 'as in father']], need: ['a', 'i'], r: 'ai', note: 'αι is one vowel: e, the same as ε.' },
    'ει': { a: 'i', n: 'ee, as in see', w: [['ay', 'as in eight'], ['e', 'as in met']], need: ['e', 'i'], r: 'eioi', note: 'ει is one vowel: i.' },
    'οι': { a: 'i', n: 'ee, as in see', w: [['oy', 'as in boy'], ['o', 'as in lot']], need: ['o', 'i'], r: 'eioi', note: 'οι is one vowel: i.' },
    'ου': { a: 'ou', n: 'as in soup', w: [['ow', 'as in out'], ['o', 'as in lot']], need: ['o', 'y'], r: 'ou', note: 'ου is one vowel: the oo of food.' }
  };
  var SOUNDS = { i: ['ι', 'η', 'υ', 'ει', 'οι'], e: ['ε', 'αι'], o: ['ο', 'ω'], ou: ['ου'], a: ['α'] };
  var SOUND_SUB = { i: 'ee, as in see', e: 'as in met', o: 'as in lot', ou: 'as in soup', a: 'as in father' };
  function spellingMet(ctx, sp) {
    var S = SAYS[sp];
    if (!S) return sp.split('').every(function (c) { return met(ctx, c); });
    return S.need.every(ctx.isMet) && ctx.ruleMet(S.r);
  }
  function soundOf(sp) { return SAYS[sp] ? SAYS[sp].a : { 'ι': 'i', 'ε': 'e', 'ο': 'o', 'α': 'a' }[sp]; }
  function vowelItem(ctx, rule) {
    var list = Object.keys(SAYS).filter(function (sp) { return SAYS[sp].r === rule && spellingMet(ctx, sp); });
    var sp = pick(list, ctx.rng);
    if (!sp) return null;
    var S = SAYS[sp], ids = idsIn(sp);
    if (ctx.rng() < 0.5) {
      return base({ rule: rule, rules: [rule], key: 'e4' + sp, ids: ids, L: ids.length === 1 ? BY[ids[0]] : null, ask: 'What does it say?', show: { k: 'letter', t: sp },
        options: shuffle([opt(S.a, S.a, S.n)].concat(S.w.map(function (w) { return opt(w[0], w[0], w[1]); })), ctx.rng), answer: S.a, note: S.note });
    }
    // the other way: which one says this sound?
    var snd = S.a, others = [];
    Object.keys(SOUNDS).forEach(function (k) { if (k !== snd) SOUNDS[k].forEach(function (x) { if (spellingMet(ctx, x)) others.push(x); }); });
    if (others.length < 2) return null;
    var wrong = shuffle(others, ctx.rng).slice(0, ctx.easy ? 2 : 3);
    return base({ rule: rule, rules: [rule], key: 'e5' + sp, ids: ids, ask: 'Which one says ' + snd + '?', show: { k: 'sound', t: snd, sub: SOUND_SUB[snd] },
      options: shuffle([sp].concat(wrong), ctx.rng).map(function (x) { return { v: x, t: x, nat: true, big: true }; }), answer: sp, grid: true,
      note: snd === 'i' ? 'The i sound has five spellings: ι η υ ει οι.' : snd === 'e' ? 'e has two spellings: ε and αι.' : snd === 'o' ? 'o has two spellings: ο and ω.' : S.note });
  }
  /* Two words of one sound: which spelling has this meaning? */
  var homos = null;
  function homoItem(ctx, rule) {
    if (!homos) homos = (D.homophones || []).map(function (p) { return p.map(function (x) { var b = low(x.el); return { w: x.el, b: b, en: x.en, tr: EL.translit(x.el), ids: window.ABC.uniq(idsOf(b) || []) }; }); });
    var list = homos.filter(function (p) { return p.every(function (w) { return ctx.allowed(w); }) && p.some(function (w) { return EL.rules(w.w).indexOf(rule) !== -1; }); });
    var P = pick(list, ctx.rng);
    if (!P) return null;
    var W = pick(P, ctx.rng), O = P[0] === W ? P[1] : P[0];
    return base({ rule: rule, rules: EL.rules(W.w).concat(EL.rules(O.w)).filter(function (r, i, a) { return a.indexOf(r) === i && r !== 'caps'; }), key: 'e19' + W.b, ids: [],
      ask: 'Same sound: which one means ' + W.en + '?', show: { k: 'sound', t: W.tr, sub: W.en },
      options: shuffle([natOpt(W.b, W.w), natOpt(O.b, O.w)], ctx.rng), answer: W.b, note: W.w + ' is ' + W.en + '; ' + O.w + ' is ' + O.en + '. Only the spelling tells them apart.' });
  }
  /* γ and χ before e and i, on syllables. */
  var VS = { 'α': 'a', 'ο': 'o', 'ου': 'ou', 'ω': 'o', 'ε': 'e', 'ι': 'i', 'η': 'i', 'υ': 'i', 'αι': 'e', 'ει': 'i', 'οι': 'i' };
  function softItem(ctx, c) {
    if (!met(ctx, c)) return null;
    var vs = Object.keys(VS).filter(function (v) { return spellingMet(ctx, v); });
    var v = pick(vs, ctx.rng);
    if (!v) return null;
    var V = VS[v], soft = V === 'e' || V === 'i', g = c === 'γ';
    var ans = (soft ? (g ? 'y' : 'h') : (g ? 'gh' : 'kh')) + (g && soft && V === 'i' ? 'i' : V);
    var o = g ? ['gh' + V, 'y' + V, 'g' + V] : ['kh' + V, 'h' + V, 'k' + V];
    if (g && soft && V === 'i') o[1] = 'yi';
    return base({ rule: g ? 'gsoft' : 'khsoft', rules: [g ? 'gsoft' : 'khsoft'], key: 'e6' + c + v, ids: idsIn(c + v), L: BY[IDCH[c]], ask: 'How is it said?', show: { k: 'letter', t: c + v },
      options: shuffle(dedupe(o.map(function (x) { return opt(x, x); })), ctx.rng), answer: ans, say: cfgHas(c + v) ? c + v : null,
      note: soft ? 'Before e and i, ' + c + ' says ' + (g ? 'y, as in yes.' : 'h, as in huge.') : 'Before a, o and u, ' + c + ' says ' + (g ? 'gh, a soft gargle.' : 'kh, as in loch.') });
  }
  function thItem(ctx) {
    var c = pick(['δ', 'θ'].filter(function (x) { return met(ctx, x); }), ctx.rng);
    if (!c) return null;
    var L = BY[IDCH[c]];
    return base({ rule: 'th2', rules: ['th2'], key: 'e7' + c, ids: [L.id], L: L, ask: 'Which sound is it?', show: { k: 'letter', t: c },
      options: shuffle([opt('dh', 'dh', 'th as in this'), opt('th', 'th', 'th as in thin'), opt('d', 'd', 'as in day')], ctx.rng), answer: c === 'δ' ? 'dh' : 'th', say: L.nm,
      note: c === 'δ' ? 'δ is the th of this. It is never d.' : 'θ is the th of thin.' });
  }
  function finalItem(ctx) {
    var mid = ctx.rng() < 0.4;
    var W = wordItem(ctx, function (w) { return mid ? /σ./.test(w.w) : /ς$/.test(w.w); });
    if (!W) return null;
    var wrong = mid ? W.w.replace(/σ(?=.)/, 'ς') : W.w.replace(/ς$/, 'σ');
    return base({ rule: 'final', rules: rulesOf(W), W: W, key: 'e8' + W.b + mid, ids: ['s'], ask: 'Which is spelt right?', show: { k: 'sound', t: W.tr, sub: W.en },
      options: shuffle([natOpt(W.b, W.w), natOpt('x', wrong)], ctx.rng), answer: W.b, say: W.w, words: true, strict: ctx.bound(W), note: 'σ inside a word, ς at the end of it.' });
  }
  var VOICED = 'βγδζλμνρ';
  function szItem(ctx) {
    var z = ctx.rng() < 0.6;
    function spot(w) { var m = z ? /σ(?=[βγδζλμνρ])/.exec(w.w) : /σ(?=[κπτφχθ])/.exec(w.w); return m ? m.index : -1; }
    var W = wordItem(ctx, function (w) { return spot(w) >= 0; });
    if (!W) return null;
    return base({ rule: 'sz', rules: rulesOf(W), W: W, key: 'e9' + W.b, ids: ['s'], ask: 'What does the marked σ say?', show: { k: 'mark', t: W.w, at: spot(W) },
      options: shuffle([opt('s', 's'), opt('z', 'z')], ctx.rng), answer: z ? 'z' : 's', say: W.w, words: true, strict: ctx.bound(W),
      note: (z ? 'Before ' : 'Here σ is s: only ') + VOICED.split('').filter(function (c) { return met(ctx, c); }).join(' ') + (z ? ', σ says z.' : ' after it make it z.') });
  }
  function glideItem(ctx) {
    var W = wordItem(ctx, function (w) { return rulesOf(w).indexOf('glide') !== -1; });
    if (!W) return null;
    var wrong = EL.translit(W.w, { noGlide: true });
    if (wrong === W.tr) return null;
    return base({ rule: 'glide', rules: rulesOf(W), W: W, key: 'e10' + W.b, ids: [], ask: 'How is it said?', show: { k: 'word', t: W.w, sub: W.en },
      options: shuffle([opt(W.tr, W.tr), opt(wrong, wrong)], ctx.rng), answer: W.tr, say: W.w, words: true, strict: ctx.bound(W),
      note: 'An i with no accent, after a consonant and before a vowel, glides into a y.' });
  }
  function avevItem(ctx) {
    var W = wordItem(ctx, function (w) { return /(αυ|ευ|αύ|εύ)/.test(w.b); });
    if (!W) return null;
    var m = /(α|ε)(υ|ύ)(.?)/.exec(W.b), a = m[1] === 'α' ? 'a' : 'e', nx = m[3], f = !nx || 'θκξπστφχψς'.indexOf(nx) !== -1;
    return base({ rule: 'avev', rules: rulesOf(W), W: W, key: 'e11' + W.b, ids: idsIn(m[1] + 'υ'), ask: 'How is ' + m[1] + 'υ said here?', show: { k: 'word', t: W.w, sub: W.en },
      options: shuffle([opt(a + 'v', a + 'v'), opt(a + 'f', a + 'f'), opt(a + 'u', a + 'u')], ctx.rng), answer: a + (f ? 'f' : 'v'), say: W.w, words: true, strict: ctx.bound(W),
      note: f ? (nx ? 'Before ' + nx + ', a letter with no voice, it is ' + a + 'f.' : 'At the end of a word it is ' + a + 'f.') : 'Before ' + nx + ' it is ' + a + 'v.' });
  }
  /* The pair read as one, as if the dots or the split were not there. */
  function merged(w) {
    var s = nfc(w).normalize('NFD').replace(/̈/g, ''), d = s;
    // a tonos on the first of a pair moves to the second: τσάι as τσαί
    d = d.replace(/([αεοΑΕΟ])́([ιυ])/g, '$1$2́');
    return EL.translit(nfc(d));
  }
  function splitItem(ctx) {
    var W = wordItem(ctx, function (w) { return rulesOf(w).indexOf('split') !== -1; });
    if (!W) return null;
    var wrong = merged(W.w);
    if (wrong === W.tr) return null;
    return base({ rule: 'split', rules: rulesOf(W), W: W, key: 'e12' + W.b, ids: [], ask: 'How is it said?', show: { k: 'word', t: W.w, sub: W.en },
      options: shuffle([opt(W.tr, W.tr), opt(wrong, wrong)], ctx.rng), answer: W.tr, say: W.w, words: true, strict: ctx.bound(W),
      note: /[ϊϋΐΰ]/.test(W.w) ? 'The two dots keep the vowel apart from the one before it.' : 'The accent on the first letter keeps the two vowels apart.' });
  }
  var MB = { 'μπ': ['b', 'mb', 'mp'], 'ντ': ['d', 'nd', 'nt'], 'γκ': ['g', 'ng', 'nk'] };
  function mbItem(ctx) {
    var W = wordItem(ctx, function (w) { return /(μπ|ντ|γκ)/.test(w.b) && !/(μπ|ντ|γκ).*(μπ|ντ|γκ)/.test(w.b); });
    if (!W) return null;
    var m = /(μπ|ντ|γκ)/.exec(W.b), pv = W.b.charAt(m.index - 1), nx = W.b.charAt(m.index + 2);
    var edge = !pv || !nx || 'αεηιουωάέήίόύώϊϋΐΰ'.indexOf(pv) === -1, o = MB[m[1]];
    return base({ rule: 'mb', rules: rulesOf(W), W: W, key: 'e13' + W.b, ids: idsIn(m[1]), ask: 'How is ' + m[1] + ' said here?', show: { k: 'word', t: W.w, sub: W.en },
      options: shuffle(o.map(function (x) { return opt(x, x); }), ctx.rng), answer: edge ? o[0] : o[1], say: W.w, words: true, strict: ctx.bound(W),
      note: edge ? (pv ? 'After a consonant or at the end, ' + m[1] + ' is ' + o[0] + '.' : 'At the start of a word ' + m[1] + ' is ' + o[0] + '.') : 'Between vowels ' + m[1] + ' is ' + o[1] + '. A plain ' + o[0] + ' is heard too.' });
  }
  var NG = { 'γγ': ['ng', 'gg', 'gh'], 'γχ': ['nkh', 'gkh', 'kh'] };
  function ngItem(ctx) {
    var W = wordItem(ctx, function (w) { return /(γγ|γχ)/.test(w.b) && !/^συγγ/.test(w.b); });
    if (!W) return null;
    var p = /(γγ|γχ)/.exec(W.b)[1], soft = /γχ[εέιίηήυύ]|γχ(αι|ει|οι)/.test(W.b), o = NG[p].slice();
    if (p === 'γχ' && soft) o = ['nh', 'gh', 'h'];
    return base({ rule: 'ng', rules: rulesOf(W), W: W, key: 'e14' + W.b, ids: ['g'], ask: 'How is ' + p + ' said here?', show: { k: 'word', t: W.w, sub: W.en },
      options: shuffle(o.map(function (x) { return opt(x, x); }), ctx.rng), answer: o[0], say: W.w, words: true, strict: ctx.bound(W),
      note: p === 'γγ' ? 'γγ says ng, as in finger.' : 'γχ says n and then χ.' });
  }
  function tsdzItem(ctx) {
    var W = wordItem(ctx, function (w) { return /(τσ|τς|τζ)/.test(w.b); });
    if (!W) return null;
    var p = /(τσ|τς|τζ)/.exec(W.b)[1], z = p === 'τζ', o = z ? ['dz', 'ts', 'z'] : ['ts', 's', 'dz'];
    return base({ rule: 'tsdz', rules: rulesOf(W), W: W, key: 'e15' + W.b, ids: idsIn(p), ask: 'How is ' + p + ' said here?', show: { k: 'word', t: W.w, sub: W.en },
      options: shuffle(o.map(function (x) { return opt(x, x); }), ctx.rng), answer: o[0], say: W.w, words: true, strict: ctx.bound(W), note: z ? 'τζ is one sound, dz.' : p + ' is one sound, ts.' });
  }
  function capsItem(ctx) {
    var W = wordItem(ctx, function (w) { return w.sign && sylls(w) >= 2 && moved(w).length >= 1; });
    if (!W) return null;
    var wrong = shuffle(moved(W), ctx.rng).slice(0, ctx.easy ? 1 : 2);
    return base({ rule: 'caps', rules: rulesOf(W).concat(['caps']), W: W, key: 'e16' + W.b, ids: [], ask: 'Which word is it?', show: { k: 'sign', t: EL.caps(W.w), cat: W.cat },
      options: shuffle([natOpt(W.b, W.w)].concat(wrong.map(function (v) { return natOpt(low(v), v); })), ctx.rng), answer: W.b, say: W.w, words: true, strict: ctx.bound(W),
      note: 'Capitals drop the accent. The word is ' + W.w + ', ' + W.tr + ', ' + W.en + '.' });
  }
  var PUNCT = [['Τι κάνεις;', 'How are you?', ';'], ['Πού είναι το μετρό;', 'Where is the metro?', ';'], ['Είναι αργά· πάμε.', 'It is late; let us go.', '·']];
  function punctItem(ctx) {
    var P = pick(PUNCT, ctx.rng), q = P[2] === ';';
    return base({ rule: 'punct', rules: ['punct'], key: 'e17' + P[0], ids: [], ask: 'What is ' + P[2] + ' here?', show: { k: 'word', t: P[0], sub: EL.translit(P[0]) },
      options: shuffle([opt('q', 'a question mark'), opt('s', 'a semicolon'), opt('f', 'a full stop')], ctx.rng), answer: q ? 'q' : 's',
      note: q ? '; is the Greek question mark: ' + P[1] : 'The raised dot · is the Greek semicolon.' });
  }
  var ENCL = [['το όνομά μου', 'το όνομα μου', 'my name'], ['το τηλέφωνό σου', 'το τηλέφωνο σου', 'your telephone'], ['η οικογένειά μας', 'η οικογένεια μας', 'our family']];
  function encliticItem(ctx) {
    var P = pick(ENCL, ctx.rng);
    return base({ rule: 'enclitic', rules: ['enclitic'], key: 'e18' + P[0], ids: [], ask: 'Which is spelt right?', show: { k: 'sound', t: EL.translit(P[0]), sub: P[2] },
      options: shuffle([natOpt('y', P[0]), natOpt('n', P[1])], ctx.rng), answer: 'y', say: P[0],
      note: 'Stressed three syllables from the end, the word takes a second accent before μου, σου, μας.' });
  }
  function handItem(ctx) {
    var L = ctx.letter(function (l) { return ((D.rules || {}).hand || {}).hand.indexOf(l.ch) !== -1; });
    if (!L) return null;
    var wrong = ctx.others(L, 3);
    if (!wrong) return null;
    return base({ rule: 'hand', rules: ['hand'], L: L, ids: [L.id], key: 'qh' + L.id, noMiss: true, ask: 'Handwriting: which letter is it?', show: { k: 'letter', t: L.ch, cls: 'hand' },
      options: shuffle([L].concat(wrong), ctx.rng).map(function (l) { return { v: l.id, t: l.ch, nat: true, big: true }; }), answer: L.id, say: L.nm, grid: true });
  }
  function cfgHas(t) { return !!EL.has && EL.has(t, 'el'); }
  var RULEITEM = {
    tonos: tonosItem, double: doubleItem, isound: function (c) { return spells(c, 'isound'); }, osound: function (c) { return spells(c, 'osound'); },
    ai: function (c) { return spells(c, 'ai'); }, eioi: function (c) { return spells(c, 'eioi'); }, ou: function (c) { return vowelItem(c, 'ou'); },
    khsoft: function (c) { return softItem(c, 'χ'); }, gsoft: function (c) { return softItem(c, 'γ'); }, th2: thItem, final: finalItem, sz: szItem,
    glide: glideItem, avev: avevItem, split: splitItem, mb: mbItem, ng: ngItem, tsdz: tsdzItem, caps: capsItem, punct: punctItem, enclitic: encliticItem, hand: handItem
  };
  /* A vowel spelling: what it says, which says a sound, or two words of one sound. */
  function spells(ctx, rule) { return (ctx.rng() < 0.3 && homoItem(ctx, rule)) || vowelItem(ctx, rule) || homoItem(ctx, rule); }
  function ruleItem(r, ctx) { return ctx.ruleMet(r) && RULEITEM[r] ? RULEITEM[r](ctx) : null; }
  /* Sounds and spellings: only the rules met so far, the spellings of one sound most often. */
  function spellingsMake(ctx) {
    var list = ['tonos', 'tonos', 'isound', 'isound', 'eioi', 'eioi', 'ai', 'ai', 'osound', 'ou', 'avev', 'avev', 'mb', 'mb', 'gsoft', 'khsoft', 'split', 'glide', 'th2', 'final', 'sz',
      'double', 'ng', 'tsdz', 'caps', 'punct', 'enclitic'].filter(ctx.ruleMet);
    for (var i = 0; i < 5; i++) { var it = ruleItem(pick(list, ctx.rng), ctx); if (it) return it; }
    return null;
  }

  // ---- the keyboard: the standard Greek layout ------------------------------------------------
  var KB = D.keyboard || { rows: [], codes: [] };
  var ROWS = KB.rows, CODE = {}, ONKB = {};
  ROWS.forEach(function (r, ri) { r.forEach(function (c, i) { ONKB[c] = 1; var code = (KB.codes[ri] || [])[i]; if (code && code !== 'KeyQ') CODE[code] = c; }); });
  function keyBase(c) { var b = baseChar(c); return b === 'ς' ? 'σ' : b; }
  /* A key pressed or a letter typed, as the key it stands for. An accented vowel typed on a phone is
   * the accent key and the vowel (two at once); after the computer's own dead key, the vowel only. */
  var dead = false;
  function keyChar(e) {
    var k = e.key || '';
    if (k === 'Dead') { if (e.code === KB.deadCode) { dead = true; return TONOS; } return null; }
    if (k === ';' && e.code === KB.deadCode) { dead = true; return TONOS; }         // an English keyboard: the ; key is the accent key
    if (k.length === 1) {
      var c = nfc(k).toLowerCase();
      if (c === TONOS || c === '´' || c === '́') { dead = true; return TONOS; }
      var b = baseChar(c);
      if (ONKB[b] && b !== ';' && b !== TONOS) {
        var acc = hasTonos(c);
        if (acc && !dead) return TONOS + b;
        dead = false;
        return b;
      }
      if (ONKB[c]) { dead = false; return c; }
    }
    if (e.code && CODE[e.code]) { var x = CODE[e.code]; if (x !== TONOS) dead = false; else dead = true; return x; }
    return null;
  }
  /* Typed for wanted. A final σ for ς is fine, and a vowel is the same key with its accent or without. */
  function sameKey(want, got) {
    if (want === TONOS || got === TONOS) return want === got;
    return keyBase(want) === keyBase(got);
  }
  function keyOf(c) {
    if (c === TONOS) return TONOS;
    var b = baseChar(c);
    return ONKB[b] && b !== ';' ? b : null;
  }
  function typable(b) { return !/[\s']/.test(b) && (idsOf(b) || []).length > 0; }
  function keysMake(ctx) {
    var r = ctx.rng();
    if (ctx.ruleMet('final') && ctx.isMet('s') && r < 0.08) return { game: 'keys', kind: 'keys', ids: ['s'], L: BY.s, key: 'k1fs', ask: 'Find it on the keyboard', show: { k: 'letter', t: 'ς', sub: 's at the end of a word' }, target: [{ t: 'ς', id: 's' }], say: null, find: true };
    if (ctx.ruleMet('tonos') && r < 0.16) return { game: 'keys', kind: 'keys', ids: [], L: null, key: 'k1ac', ask: 'Find the accent key', show: { k: 'letter', t: TONOS, sub: 'press it, then the vowel' }, target: [{ t: TONOS }], say: null, find: true };
    var it = api.make.keys(ctx);
    if (it && it.W) it.target = keyUnits(it.W.b);
    return it;
  }

  // ---- the shapes of a letter -----------------------------------------------------------------------------
  var PRINT = '-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,"Noto Sans",Arial,sans-serif', SCRIPT = '"Aptaista Hand",cursive';
  function shapes(L) {
    var s = [{ t: L.up, label: 'capital' }, { t: L.ch, label: 'small' }];
    if (L.fin) s.push({ t: L.fin, label: 'at the end of a word' });
    s.push({ t: L.up + ' ' + L.ch + (L.fin ? ' ' + L.fin : ''), label: 'by hand', cls: 'hand' });
    return s;
  }
  function drawFace(L, hand, ctx, up) {
    var cap = up;
    if (cap === undefined) {
      var f = ctx && ctx.state.face;
      cap = f && f.id === L.id ? f.cap : (ctx ? ctx.rng() < 0.3 : false);
      if (ctx) ctx.state.face = { id: L.id, cap: cap };
    }
    return { ch: cap ? L.up : L.ch, up: cap, font: hand ? SCRIPT : PRINT, showPrint: hand ? (cap ? L.up : L.ch) : null };
  }
  /* Greek handwriting is close to print, so the same strokes serve both. */
  function strokes(L, up) { return (up ? (D.caps || {})[L.id] : (D.small || {})[L.id]) || null; }
  /* Sign words are shown in capitals once capitals are taught; before that as written, with the accent. */
  function capsMet() { try { return !!(api.state().R || {}).caps || CFG.lessonTaught(8); } catch (e) { return false; } }

  var CFG = {
    key: 'aptaista.abc', lang: 'el', rtl: false, hue: '#2f5d8a', name: { en: 'Letters', native: 'Γράμματα', tr: 'Ghrámata' },
    tabs: { play: 'Παιχνίδια', chart: 'Αλφάβητο' }, mix: { native: 'Όλα μαζί' }, art: ['Ω', 'λ', 'Ψ'], courseLabel: 'The letters course and the test',
    steps: D.steps || [], rules: D.rules || {}, out: D.out || {}, rulesOf: rulesOf, ruleItem: ruleItem, signRules: true, ruleWord: 'A sound rule', rulesHead: 'Sound rules',
    letters: LET, alphabet: ALPHA, clash: D.clash || {}, sets: D.sets || [],
    get twins() { return twinList(); },
    groups: (window.EL_LESSONS || []).filter(function (l) { return l.letters.length; }).map(function (l) { return { n: l.n, native: l.title }; }),
    node: function (t, cls) { return UI.gr(t, cls); },
    rich: function (p, t) { return UI.rich(p, t); },
    has: cfgHas,
    play: function (t) { return EL.play && EL.play(t, 'el'); },
    /* Off line only the letter bundles are sure to be there. */
    offline: function (t) { return /^audio\/l-/.test((window.EL_AUDIO || {})[t + '|el'] || ''); },
    bare: bare, idsOf: idsOf, units: units, words: words, syll: syllList,
    syllClash: function (a, b) { return a.tr === b.tr; },
    misread: misread,
    face: function (L, st, rng, ruleMet, fresh) { return fresh ? L.up + ' ' + L.ch : rng() < 0.4 ? L.up : L.ch; },
    spotFace: function (L) { return L.ch; },
    signFace: function (W) { return W.cat === 'sign' && capsMet() ? EL.caps(W.w) : W.w; },
    pairKinds: [
      { key: 'sound', label: 'Match each letter with its sound', ok: function (l) { return !!l.snd; }, make: function (L) { return [{ t: L.ch, nat: true }, { t: L.snd, sub: L.as }]; } },
      { key: 'case', label: 'Match each capital with its small letter', ok: function () { return true; }, make: function (L) { return [{ t: L.up, nat: true }, { t: L.ch, nat: true }]; } },
      { key: 'hand', need: ['hand'], label: 'Match print with handwriting', ok: function () { return true; }, make: function (L) { return [{ t: L.ch, nat: true }, { t: L.ch, nat: true, font: 'hand', cls: 'is-hand' }]; } }
    ],
    tileOk: function () { return true; }, joins: function () { return false; },
    keyboard: ROWS, keyOf: keyOf, keyChar: keyChar, sameKey: sameKey, typable: typable,
    addKeyboard: 'To type Greek, add a Greek keyboard in your phone\'s settings (on iPhone: Settings, General, Keyboard, Keyboards).',
    keyNote: 'The accent key is right of λ (the ; key on an English keyboard): press it, then the vowel. On a phone, hold the vowel or use its accent key. ς is on the W key.',
    strokes: function (L, face) { return strokes(L, face.up); },
    shapes: shapes, shapeNote: function (L) { return (D.hand || {})[L.id] || ''; },
    hand: true, dots: false, drawable: function () { return true; }, drawFace: drawFace, strokeHint: function (L) { return (D.stroke || {})[L.id] || 'From the top, left to right.'; },
    lessonDone: function (n) { var B = window.ELGrammata; return !!B && (B.lessonDone(n) || B.unlocked()); },
    /* The course taught it: a lesson passed by its own round, or the test. */
    lessonTaught: function (n) { var B = window.ELGrammata; return !!B && !!(B.lessonTaught ? B.lessonTaught(n) : B.lessonDone(n) || B.unlocked()); },
    passLesson: function (n) { var B = window.ELGrammata; if (B && B.passByGames) B.passByGames(n); },
    unlocked: function () { return !!window.ELGrammata && window.ELGrammata.unlocked(); },
    openMain: function () { if (window.ELGrammata) window.ELGrammata.openAll(); },
    nav: { push: function () {}, at: function () {}, sub: function () {}, back: function () {}, leave: function () {}, round: function () {}, games: function () {}, course: function () {}, exam: null },
    games: [
      { key: 'sounds', en: 'Sounds', native: 'Ήχοι', hue: '#2f5d8a', line: 'Which sound, which letter', art: [{ t: 'χ' }, { t: 'kh', nat: false }] },
      { key: 'listen', en: 'Listen', native: 'Άκου', hue: '#1f6b66', line: 'Hear it, pick it', hear: true, art: [{ t: '🔊', nat: false, cls: 'emo' }, { t: 'δ' }] },
      { key: 'pairs', en: 'Pairs', native: 'Ζευγάρια', hue: '#7a3a5a', line: 'Tap the two that go together', art: [{ t: 'Λ', cls: 'box' }, { t: 'λ', cls: 'box' }] },
      { key: 'look', en: 'Look-alikes', native: 'Μοιάζουν', hue: '#a8432a', line: 'ν or υ? ζ or ξ?', art: [{ t: 'ν' }, { t: 'υ' }] },
      { key: 'signs', mk: 'signs', en: 'Signs', native: 'Πινακίδες', hue: '#2f5d8a', wordy: true, line: 'Real words you can work out', letters: false, art: [{ t: 'ΤΑΞΙ', cls: 'plate' }] },
      { key: 'read', en: 'Read', native: 'Διάβασε', hue: '#3f6b3a', wordy: true, line: 'How is the word said?', art: [{ t: 'νερό', cls: 'wide' }] },
      { key: 'spell', en: 'Spell', native: 'Γράμμα γράμμα', hue: '#8a5f0e', wordy: true, line: 'Build the word from tiles', art: [{ t: 'κ', cls: 'box' }, { t: 'ό', cls: 'box' }, { t: 'τ', cls: 'box' }] },
      { key: 'write', en: 'Write', native: 'Γράψε', hue: '#6a4a8a', line: 'Draw it with your finger', draws: true, art: [{ t: 'Ξξ', cls: 'hand' }] },
      { key: 'keys', en: 'Keyboard', native: 'Πληκτρολόγιο', hue: '#4a5a6a', line: 'Find the keys, type the word', make: keysMake, art: [{ t: 'ς', cls: 'key' }, { t: 'ε', cls: 'key' }, { t: 'ρ', cls: 'key' }] },
      { key: 'spellings', en: 'Sounds and spellings', native: 'Ήχοι και γραφή', hue: '#9a4a1a', wordy: true, weight: 1.6, line: 'Five ways to write i, and the accent', make: spellingsMake, art: [{ t: 'ει', cls: 'acc' }, { t: 'οι' }] },
      { key: 'order', en: 'Order', native: 'Με τη σειρά', hue: '#5a5a14', line: 'Alphabet order, for the dictionary', letters: false, art: [{ t: 'α' }, { t: 'β' }, { t: 'γ' }] }
    ]
  };
  var api = window.ABC.create(CFG);
  api.init = function (nav) { for (var k in nav) CFG.nav[k] = nav[k]; };
  /* For the tests and the letters course. */
  api.el = { keyChar: keyChar, sameKey: sameKey, keyOf: keyOf, keyUnits: keyUnits, units: units, idsOf: idsOf, misread: misread, moved: moved, merged: merged, ruleItem: ruleItem, rulesOf: rulesOf };
  return api;
})();
