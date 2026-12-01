/* ============================================================================
 * RU ABC: the letters games of Svobodno (docs/alphabet-games.md). The engine, the
 * screens and most games are shared/abc.js; this file supplies the Russian: the
 * letters, the words, the keyboard, handwriting, and the game of stress and vowels.
 * Everything is kept in svobodno.abc. Open from the first minute: nothing is locked.
 * ========================================================================== */
window.RUAbc = (function () {
  var UI = window.UI, RU = window.RU, D = window.RU_ABC || {};
  var ACUTE = '́';
  var VOW = 'аеёиоуыэюя';
  function bare(s) { return String(s || '').replace(/́/g, ''); }
  function trOf(w) { return w.tr || RU.translit(w.ru || w.w); }

  // ---- the letters: those of the course, with their sound example and look-alikes -------
  var LET = (window.RU_LETTERS || []).map(function (l) {
    var silent = l.id === 'soft' || l.id === 'hard', snd = silent ? '' : l.id === 'e' ? 'ye' : l.tr;
    return { id: l.id, ch: l.ch, up: l.up, nm: l.nm, name: l.name, snd: snd, as: (D.as || {})[l.id] || '', say: l.say, lesson: l.lesson, look: (D.look || {})[l.id] || [] };
  });
  var IDCH = {}, BY = {};
  LET.forEach(function (l) { IDCH[l.ch] = l.id; BY[l.id] = l; });
  var ALPHA = RU.ALPHABET.split('').map(function (c) { return IDCH[c]; });

  function idsOf(b) {
    var out = [];
    for (var i = 0; i < b.length; i++) { var id = IDCH[b.charAt(i)]; if (!id) return null; out.push(id); }
    return out;
  }
  function units(b) { return b.split('').map(function (c) { return { t: c, id: IDCH[c] }; }); }

  // ---- the words: this course's own, the lessons', then the word list ----------------------
  function words() {
    var out = [];
    function add(ru, en, extra) {
      var w = { w: ru, b: bare(ru).toLowerCase(), en: en };
      for (var k in extra) w[k] = extra[k];
      w.tr = extra.tr || RU.translit(ru);
      out.push(w);
    }
    (D.words || []).forEach(function (x) { add(x.ru, x.en, { sign: !!x.cat, cat: x.cat, own: true, tr: x.tr, hand: !!x.tr }); });
    (window.RU_LESSONS || []).forEach(function (l) { l.words.forEach(function (x) { add(x.ru, x.en, { own: true, lesson: true, tr: x.tr }); }); });
    (window.RU_WORDS || []).forEach(function (x) {
      if (/[\s-]/.test(x.ru) || !x.en || x.en.length > 26 || bare(x.ru).length > 10) return;
      add(x.ru, x.en, { tr: x.tr });
    });
    return out;
  }
  var twins = null;
  function twinList() {
    if (twins) return twins;
    twins = (D.twins || []).map(function (p) {
      return p.map(function (x) { var b = bare(x.ru).toLowerCase(); return { w: x.ru, b: b, en: x.en, tr: RU.translit(x.ru), ids: window.ABC.uniq(idsOf(b) || []) }; });
    });
    return twins;
  }
  var syll = null;
  function syllList() {
    if (syll) return syll;
    syll = (D.syll || []).map(function (s) { return { t: s.t, c: s.c, v: s.v, tr: RU.translit(s.t), ids: [IDCH[s.c], IDCH[s.v]] }; });
    return syll;
  }

  /* A wrong way to say a word: the word with one letter taken for another, so the mistake is
   * the one an English eye makes (р read as p, в as b). Never the same sound as the word. */
  var MIS = { 'в': 'б', 'б': 'в', 'р': 'п', 'п': 'н', 'н': 'х', 'с': 'к', 'х': 'с', 'у': 'и', 'и': 'у', 'з': 'с', 'г': 'р', 'д': 'л', 'л': 'п', 'ж': 'х', 'ш': 'щ', 'щ': 'ш', 'ц': 'ч', 'ч': 'ц', 'ы': 'у', 'э': 'а', 'ю': 'о', 'я': 'а', 'ё': 'е', 'м': 'т', 'т': 'м', 'ф': 'р', 'к': 'с' };
  function misread(W) {
    var out = [];
    if (W.hand) return out;                                                // said by hand: the rules would not match
    for (var i = 0; i < W.w.length; i++) {
      var c = W.w.charAt(i), lc = c.toLowerCase(), m = MIS[lc];
      if (!m) continue;
      var t = RU.translit(W.w.slice(0, i) + (c === lc ? m : m.toUpperCase()) + W.w.slice(i + 1));
      if (t.toLowerCase() !== W.tr.toLowerCase()) out.push(t);
    }
    return out;
  }

  // ---- stress and vowels -----------------------------------------------------------------------
  var HARD = [['а', 'я'], ['о', 'ё'], ['у', 'ю'], ['ы', 'и'], ['э', 'е']];
  function base(o) { var it = { game: 'stress', kind: 'choose', ids: [], L: null }; for (var k in o) it[k] = o[k]; return it; }
  function opt(v, t, sub) { return { v: v, t: t, sub: sub }; }

  function tapStress(ctx) {
    var W = ctx.word(function (w) { return !w.hand && w.b.indexOf('ё') === -1 && w.b.length <= 9 && w.b.split('').filter(function (c) { return VOW.indexOf(c) !== -1; }).length >= 2 && RU.stressOf(w.w.toLowerCase()) >= 0; });
    if (!W) return null;
    var chars = W.b.split(''), vs = [];
    chars.forEach(function (c, i) { if (VOW.indexOf(c) !== -1) vs.push(i); });
    var hear = ctx.canHear(W.w);
    return base({ kind: 'stress', W: W, key: 't1' + W.b, ask: hear ? 'Listen, then tap the stressed vowel' : 'Tap the stressed vowel', ids: [IDCH[chars[RU.stressOf(W.w.toLowerCase())]]],
      show: hear ? { k: 'hear', say: W.w, tr: W.tr } : { k: 'sound', t: W.tr, sub: W.en, small: true }, chars: chars, vowels: vs, at: RU.stressOf(W.w.toLowerCase()), say: W.w, strict: ctx.bound(W) });
  }
  /* What an unstressed о or е says. */
  function weak(ctx) {
    var c = ctx.rng() < 0.6 ? 'о' : 'е';
    var W = ctx.word(function (w) { return !w.hand && w.b.length <= 9 && w.w.indexOf(ACUTE) !== -1 && spots(w, c).length > 0; });
    if (!W) return null;
    var s = window.ABC.pick(spots(W, c), ctx.rng);
    var opts = c === 'о' ? [opt('o', 'o'), opt('a', 'a'), opt('u', 'u')] : [opt('e', 'e'), opt('i', 'i'), opt('a', 'a')];
    var ans = c === 'о' ? (s.stressed ? 'o' : 'a') : (s.stressed ? 'e' : 'i');
    return base({ W: W, key: 't2' + W.b + s.at, ids: [IDCH[c]], ask: 'What does the marked ' + c + ' say?', show: { k: 'mark', t: W.w, at: s.at },
      options: window.ABC.shuffle(opts, ctx.rng), answer: ans, say: W.w, words: true, strict: ctx.bound(W),
      note: c === 'о' ? (s.stressed ? 'Stressed, so it keeps its o.' : 'No stress on it, so it is said a.') : (s.stressed ? 'Stressed, so it keeps its e.' : 'No stress on it, so it is said i.') });
  }
  /* Where о, or е after a consonant, stands in a marked word. Not е after ж ш ц, not the last letter. */
  function spots(w, c) {
    var out = [], t = w.w;
    for (var i = 0; i < t.length; i++) {
      if (t.charAt(i).toLowerCase() !== c) continue;
      var st = t.charAt(i + 1) === ACUTE, p = t.charAt(i - 1).toLowerCase(), last = i + (st ? 2 : 1) >= t.length;
      if (c === 'е' && (last || !p || VOW.indexOf(p) !== -1 || 'жшцьъ'.indexOf(p) !== -1 || p === ACUTE)) continue;
      if (c === 'о' && (VOW.indexOf(p) !== -1 || p === ACUTE)) continue;
      out.push({ at: i, stressed: st });
    }
    return out;
  }
  function met(ctx, c) { var id = IDCH[c]; return ctx.allow[id] && (api.status(id) !== 'new' || ctx.focus.indexOf(id) !== -1); }
  function partner(ctx, any) {
    var known = HARD.filter(function (p) { return met(ctx, p[0]) && met(ctx, p[1]); });
    if (!known.length && !any) return null;
    var P = window.ABC.pick(known.length ? known : HARD, ctx.rng), soft = ctx.rng() < 0.6;
    var from = soft ? P[0] : P[1], ans = soft ? P[1] : P[0];
    var all = [];
    HARD.forEach(function (p) { all.push(soft ? p[1] : p[0]); });
    var wrong = window.ABC.shuffle(all.filter(function (c) { return c !== ans; }), ctx.rng).slice(0, 3);
    return base({ key: 't3' + from, ids: [IDCH[ans]], L: BY[IDCH[ans]], ask: soft ? 'Which is its soft partner?' : 'Which is its hard partner?', show: { k: 'letter', t: from },
      options: window.ABC.shuffle([ans].concat(wrong), ctx.rng).map(function (c) { return { v: IDCH[c], t: c, nat: true, big: true }; }), answer: IDCH[ans], say: BY[IDCH[ans]].nm, grid: true,
      note: P[0] + ' and ' + P[1] + ' are a pair: ' + P[1] + ' is the soft one.' });
  }
  function softer(ctx) {
    var P = window.ABC.pick(HARD.slice(0, 4).filter(function (p) { return met(ctx, p[0]) && met(ctx, p[1]); }), ctx.rng), cons = 'бвдзлмнпрст'.split('').filter(function (c) { return met(ctx, c); });
    if (!P || !cons.length) return null;
    var c = window.ABC.pick(cons, ctx.rng), ans = c + P[1];
    return base({ key: 't4' + ans, ids: [IDCH[P[1]]], L: BY[IDCH[P[1]]], ask: 'In which one is ' + c + ' soft?', show: { k: 'letter', t: c },
      options: window.ABC.shuffle([c + P[0], ans], ctx.rng).map(function (t) { return { v: t, t: t, nat: true, big: true }; }), answer: ans, say: RU.has(ans) ? ans : null, grid: true,
      note: P[1] + ' softens the letter before it, ' + P[0] + ' does not.' });
  }
  /* What ь and ъ are doing in a word. */
  function signs(ctx) {
    var W = ctx.word(function (w) { return w.b.length <= 9 && (/ъ/.test(w.b) || /[бвдзлмнпрст]ь(?![аеёиоуыэюя])/.test(w.b)); });
    if (!W) return null;
    var hard = /ъ/.test(W.b), m = hard ? null : /([бвдзлмнпрст])ь(?![аеёиоуыэюя])/.exec(W.b), c = hard ? 'ъ' : 'ь';
    var opts = hard ? [opt('wall', 'keeps the y sound apart'), opt('i', 'says a short i'), opt('voice', 'is said like ы')]
      : [opt('soft', 'softens the ' + m[1] + ' before it'), opt('i', 'says a short i'), opt('wall', 'keeps the y sound apart')];
    return base({ W: W, key: 't5' + W.b, ids: [IDCH[c]], ask: 'What does ' + c + ' do here?', show: { k: 'word', t: W.w }, options: window.ABC.shuffle(opts, ctx.rng), answer: hard ? 'wall' : 'soft', say: W.w, words: true, strict: ctx.bound(W) });
  }
  /* A voiced letter at the end of a word loses its voice. */
  var END = { 'б': ['b', 'p'], 'в': ['v', 'f'], 'г': ['g', 'k'], 'д': ['d', 't'], 'ж': ['zh', 'sh'], 'з': ['z', 's'] };
  function ending(ctx) {
    var W = ctx.word(function (w) { return !w.hand && w.b.length >= 3 && w.b.length <= 9 && END[w.b.charAt(w.b.length - 1)]; });
    if (!W) return null;
    var c = W.b.charAt(W.b.length - 1), e = END[c];
    return base({ W: W, key: 't6' + W.b, ids: [IDCH[c]], ask: 'What does the last letter say?', show: { k: 'mark', t: W.w, at: W.w.length - 1 }, options: window.ABC.shuffle([opt(e[0], e[0]), opt(e[1], e[1])], ctx.rng), answer: e[1], say: W.w, words: true, strict: ctx.bound(W),
      note: 'At the end of a word ' + c + ' is said ' + e[1] + '.' });
  }
  function stressMake(ctx) {
    var list = [tapStress, tapStress, weak, weak, partner, softer, signs, ending], f = window.ABC.pick(list, ctx.rng);
    return f(ctx) || tapStress(ctx) || partner(ctx, true);
  }

  // ---- the keyboard: ЙЦУКЕН, with ё where a computer has it -----------------------------------------
  var ROWS = [['ё'], 'йцукенгшщзхъ'.split(''), 'фывапролджэ'.split(''), 'ячсмитьбю'.split('')];
  var CODE = { Backquote: 'ё' };
  ['KeyQ', 'KeyW', 'KeyE', 'KeyR', 'KeyT', 'KeyY', 'KeyU', 'KeyI', 'KeyO', 'KeyP', 'BracketLeft', 'BracketRight'].forEach(function (k, i) { CODE[k] = ROWS[1][i]; });
  ['KeyA', 'KeyS', 'KeyD', 'KeyF', 'KeyG', 'KeyH', 'KeyJ', 'KeyK', 'KeyL', 'Semicolon', 'Quote'].forEach(function (k, i) { CODE[k] = ROWS[2][i]; });
  ['KeyZ', 'KeyX', 'KeyC', 'KeyV', 'KeyB', 'KeyN', 'KeyM', 'Comma', 'Period'].forEach(function (k, i) { CODE[k] = ROWS[3][i]; });
  var ONKB = {};
  ROWS.forEach(function (r) { r.forEach(function (c) { ONKB[c] = 1; }); });
  function keyChar(e) {
    var k = e.key && e.key.length === 1 ? e.key.toLowerCase() : '';
    if (ONKB[k]) return k;
    return CODE[e.code] || null;
  }
  function sameKey(want, got) { want = want.toLowerCase(); got = got.toLowerCase(); return want === got || (want === 'ё' && got === 'е'); }

  // ---- the shapes of a letter -----------------------------------------------------------------------------
  var PRINT = '"PT Sans",-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,Arial,sans-serif', SCRIPT = '"Svobodno Hand",cursive';
  function shapes(L) {
    return [{ t: L.up, label: 'capital' }, { t: L.ch, label: 'small' }, { t: L.ch, label: 'in italics', cls: 'ital' }, { t: L.up + ' ' + L.ch, label: 'by hand', cls: 'hand' }];
  }
  function drawFace(L, hand, ctx, up) {
    var cap = up;
    if (cap === undefined) {
      var f = ctx && ctx.state.face;
      cap = f && f.id === L.id ? f.cap : (ctx ? ctx.rng() < 0.3 : false);
      if (L.id === 'soft' || L.id === 'hard' || L.id === 'yy') cap = false;        // no word starts with one
      if (ctx) ctx.state.face = { id: L.id, cap: cap };
    }
    return { ch: cap ? L.up : L.ch, up: cap, font: hand ? SCRIPT : PRINT, showPrint: hand ? (cap ? L.up : L.ch) : null };
  }

  var CFG = {
    key: 'svobodno.abc', lang: 'ru', rtl: false, hue: '#1f45b5', name: { en: 'Letters', native: 'Бу́квы', tr: 'Búkvy' },
    tabs: { play: 'Игра́ть', chart: 'Алфави́т' }, mix: { native: 'Всё вме́сте' }, art: ['Ж', 'ф', 'Я'], courseLabel: 'The letters course and the test',
    letters: LET, alphabet: ALPHA, clash: D.clash || {}, sets: D.sets || [],
    get twins() { return twinList(); },
    groups: (window.RU_LESSONS || []).filter(function (l) { return l.letters.length; }).map(function (l) { return { n: l.n, native: bare(l.title) }; }),
    node: function (t, cls) { return UI.ru(t, cls); },
    rich: function (p, t) { return UI.rich(p, t); },
    has: function (t) { return !!RU.has && RU.has(t, 'ru'); },
    play: function (t) { return RU.play(t, 'ru'); },
    /* Off line only the letter bundles are sure to be there. */
    offline: function (t) { return /^audio\/l-/.test((window.RU_AUDIO || {})[t + '|ru'] || ''); },
    bare: bare, idsOf: idsOf, units: units, words: words, syll: syllList,
    syllClash: function (a, b) { return a.tr === b.tr; },
    misread: misread,
    face: function (L, st, rng) { return st === 'new' ? L.up + ' ' + L.ch : rng() < 0.4 ? L.up : L.ch; },
    spotFace: function (L) { return L.ch; },
    signFace: function (W) { var b = bare(W.w); return W.cat === 'sign' ? b.toUpperCase() : W.cat === 'place' ? b.charAt(0).toUpperCase() + b.slice(1) : b; },
    pairKinds: [
      { key: 'sound', label: 'Match each letter with its sound', ok: function (l) { return !!l.snd; }, make: function (L) { return [{ t: L.ch, nat: true }, { t: L.snd, sub: L.as }]; } },
      { key: 'case', label: 'Match each capital with its small letter', ok: function () { return true; }, make: function (L) { return [{ t: L.up, nat: true }, { t: L.ch, nat: true }]; } },
      { key: 'hand', label: 'Match print with handwriting', ok: function () { return true; }, make: function (L) { return [{ t: L.ch, nat: true }, { t: L.ch, nat: true, font: 'hand', cls: 'is-hand' }]; } },
      { key: 'vowel', label: 'Match the hard and soft partners', ok: function () { return false; },
        all: function (ctx) { var l = HARD.filter(function (p) { return ctx.allow[IDCH[p[0]]] || ctx.allow[IDCH[p[1]]]; }); return (l.length > 2 ? l : HARD).map(function (p) { return BY[IDCH[p[0]]]; }); },
        make: function (L) {
          var p = HARD.filter(function (x) { return x[0] === L.ch; })[0];
          if (!p) return null;
          var r = [{ t: p[0], nat: true, sub: 'hard' }, { t: p[1], nat: true, sub: 'soft' }];
          r.ids = [IDCH[p[0]], IDCH[p[1]]]; r.say = BY[IDCH[p[1]]].nm;
          return r;
        } }
    ],
    tileOk: function () { return true; }, joins: function () { return false; },
    keyboard: ROWS, keyOf: function (c) { c = c.toLowerCase(); return ONKB[c] ? c : null; }, keyChar: keyChar, sameKey: sameKey, typable: function () { return true; },
    keyNote: 'On a phone, hold е for ё and ь for ъ.',
    shapes: shapes, shapeNote: function (L) { return (D.hand || {})[L.id] || ''; },
    hand: true, dots: false, drawable: function () { return true; }, drawFace: drawFace, strokeHint: function (L) { return (D.stroke || {})[L.id] || ''; },
    lessonDone: function (n) { var B = window.RUBukvy; return !!B && (B.lessonDone(n) || B.unlocked()); },
    unlocked: function () { return !!window.RUBukvy && window.RUBukvy.unlocked(); },
    openMain: function () { if (window.RUBukvy) window.RUBukvy.openAll(); },
    nav: { push: function () {}, at: function () {}, sub: function () {}, back: function () {}, leave: function () {}, round: function () {}, games: function () {}, course: function () {} },
    games: [
      { key: 'sounds', en: 'Sounds', native: 'Зву́ки', hue: '#1f45b5', line: 'Which sound, which letter', art: [{ t: 'ж' }, { t: 'zh', nat: false }] },
      { key: 'listen', en: 'Listen', native: 'Слу́шать', hue: '#0a6f78', line: 'Hear it, pick it', hear: true, art: [{ t: '🔊', nat: false, cls: 'emo' }, { t: 'д' }] },
      { key: 'pairs', en: 'Pairs', native: 'Па́ры', hue: '#a8326a', line: 'Tap the two that go together', art: [{ t: 'Б', cls: 'box' }, { t: 'б', cls: 'box' }] },
      { key: 'look', en: 'Look-alikes', native: 'Похо́жие', hue: '#c8202f', line: 'ш or щ? и or й?', art: [{ t: 'ш' }, { t: 'щ' }] },
      { key: 'signs', mk: 'signs', en: 'Signs', native: 'Вы́вески', hue: '#1b62a8', wordy: true, line: 'Real words you can work out', letters: false, art: [{ t: 'ТАКСИ', cls: 'plate' }] },
      { key: 'read', en: 'Read', native: 'Чита́ть', hue: '#2a6b36', wordy: true, line: 'How is the word said?', art: [{ t: 'кот', cls: 'wide' }] },
      { key: 'spell', en: 'Spell', native: 'По бу́квам', hue: '#8a5f00', wordy: true, line: 'Build the word from tiles', art: [{ t: 'д', cls: 'box' }, { t: 'о', cls: 'box' }, { t: 'м', cls: 'box' }] },
      { key: 'write', en: 'Write', native: 'Писа́ть', hue: '#5b4fc0', line: 'Draw it with your finger', draws: true, art: [{ t: 'Жж', cls: 'hand' }] },
      { key: 'keys', en: 'Keyboard', native: 'Клавиату́ра', hue: '#3c5a6b', line: 'Find the keys, type the word', art: [{ t: 'й', cls: 'key' }, { t: 'ц', cls: 'key' }, { t: 'у', cls: 'key' }] },
      { key: 'stress', en: 'Stress and vowels', native: 'Ударе́ние', hue: '#b3541a', wordy: true, weight: 1.6, line: 'Where the voice leans', make: stressMake, art: [{ t: 'о́', cls: 'acc' }, { t: 'а' }] },
      { key: 'order', en: 'Order', native: 'По поря́дку', hue: '#66600f', line: 'Alphabet order, for the dictionary', letters: false, art: [{ t: 'а' }, { t: 'б' }, { t: 'в' }] }
    ]
  };
  var api = window.ABC.create(CFG);
  api.init = function (nav) { for (var k in nav) CFG.nav[k] = nav[k]; };
  return api;
})();
