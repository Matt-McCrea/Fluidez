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
    return { id: l.id, ch: l.ch, up: l.up, nm: l.nm, name: l.name, snd: snd, short: (D.short || {})[l.id] || '', as: (D.as || {})[l.id] || '', say: l.say, lesson: l.lesson, look: (D.look || {})[l.id] || [] };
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
      // common words only: the first two bands
      if (!/^A[12]$/.test(x.b) || /[\s-]/.test(x.ru) || !x.en || x.en.length > 26 || bare(x.ru).length > 10) return;
      add(x.ru, x.en, { tr: x.tr });
    });
    return out;
  }
  /* The sound rules a word needs before its spelling follows from its sound. 'loan': no rule gives it. */
  var VOICED = 'бвгджз', DEAF = 'кпстфхцчшщ';
  function rulesOf(W) {
    var w = String(W.w).toLowerCase(), b = bare(w), r = {}, st = RU.stressOf(w), cs = [], i;
    if (W.hand || RU.special(b) || /[сзж]ч|ть?ся$|[оеё]го$|ьи/.test(b)) r.loan = 1;
    // the stressed vowel, counted on the bare letters
    for (i = 0; i < w.length; i++) if (w.charAt(i) !== ACUTE) cs.push({ c: w.charAt(i), s: i === st });
    var many = cs.filter(function (x) { return VOW.indexOf(x.c) !== -1; }).length > 1;
    if (many) r.stress = 1;
    cs.forEach(function (x, k) {
      var p = k ? cs[k - 1].c : '', c = x.c, red = many && !x.s, after = p && VOW.indexOf(p) === -1 && 'ьъ'.indexOf(p) === -1, n = k + 1, nx;
      if (c === 'о' && red) r.weako = 1;
      if (c === 'а' && red && /[чщ]/.test(p) && k < cs.length - 1) r.loan = 1;
      if (c === 'е') { r.evow = 1; if (red && !(after && 'жшц'.indexOf(p) !== -1) && (after || k < cs.length - 1)) r.weake = 1; }
      if ((c === 'и' || (c === 'е' && red)) && p && 'жшц'.indexOf(p) !== -1) r.husk = 1;
      if ('яюё'.indexOf(c) !== -1) { r.yvow = 1; if (c === 'я' && red && k < cs.length - 1) r.weake = 1; }
      if (c === 'й') r.short = 1;
      if (c === 'ь') r.soft = 1;
      if (c === 'ъ') r.hard = 1;
      while (n < cs.length && 'ьъ'.indexOf(cs[n].c) !== -1) n++;
      nx = n < cs.length ? cs[n].c : '';
      if (VOICED.indexOf(c) !== -1 && (!nx || DEAF.indexOf(nx) !== -1)) r.ends = 1;
      if (DEAF.indexOf(c) !== -1 && nx && 'бгджз'.indexOf(nx) !== -1) r.ends = 1;
    });
    return Object.keys(r);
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
    syll = (D.syll || []).map(function (s) { return { t: s.t, c: s.c, v: s.v, tr: RU.translit(s.t), ids: [IDCH[s.c], IDCH[s.v]], rules: 'яюё'.indexOf(s.v) !== -1 ? ['yvow'] : [] }; });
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
    return base({ rule: 'stress', rules: rulesOf(W), kind: 'stress', W: W, key: 't1' + W.b, ask: hear ? 'Listen, then tap the stressed vowel' : 'Tap the stressed vowel', ids: [IDCH[chars[RU.stressOf(W.w.toLowerCase())]]],
      show: hear ? { k: 'hear', say: W.w, tr: W.tr } : { k: 'sound', t: W.tr, sub: W.en, small: true }, chars: chars, vowels: vs, at: RU.stressOf(W.w.toLowerCase()), say: W.w, strict: ctx.bound(W) });
  }
  /* What an unstressed о or е says. */
  function weak(ctx, c) {
    if (!c) { var cs = ['о', 'о', 'е'].filter(function (x) { return ctx.ruleMet(x === 'о' ? 'weako' : 'weake'); }); c = window.ABC.pick(cs, ctx.rng); if (!c) return null; }
    var W = ctx.word(function (w) { return !w.hand && w.b.length <= 9 && w.w.indexOf(ACUTE) !== -1 && spots(w, c).length > 0; });
    if (!W) return null;
    var s = window.ABC.pick(spots(W, c), ctx.rng);
    var opts = c === 'о' ? [opt('o', 'o'), opt('a', 'a'), opt('u', 'u')] : [opt('e', 'e'), opt('i', 'i'), opt('a', 'a')];
    var ans = c === 'о' ? (s.stressed ? 'o' : 'a') : (s.stressed ? 'e' : 'i');
    return base({ rule: c === 'о' ? 'weako' : 'weake', rules: rulesOf(W), W: W, key: 't2' + W.b + s.at, ids: [IDCH[c]], ask: 'What does the marked ' + c + ' say?', show: { k: 'mark', t: W.w, at: s.at },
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
  function met(ctx, c) { return ctx.isMet(IDCH[c]); }
  function partner(ctx) {
    if (!ctx.ruleMet('pairs')) return null;
    var known = HARD.filter(function (p) { return met(ctx, p[0]) && met(ctx, p[1]); });
    if (known.length < 2) return null;
    var P = window.ABC.pick(known, ctx.rng), soft = ctx.rng() < 0.6;
    var from = soft ? P[0] : P[1], ans = soft ? P[1] : P[0];
    var all = [];
    known.forEach(function (p) { all.push(soft ? p[1] : p[0]); });
    var wrong = window.ABC.shuffle(all.filter(function (c) { return c !== ans; }), ctx.rng).slice(0, 3);
    return base({ rule: 'pairs', rules: ['pairs'], key: 't3' + from, ids: [IDCH[ans]], L: BY[IDCH[ans]], ask: soft ? 'Which is its soft partner?' : 'Which is its hard partner?', show: { k: 'letter', t: from },
      options: window.ABC.shuffle([ans].concat(wrong), ctx.rng).map(function (c) { return { v: IDCH[c], t: c, nat: true, big: true }; }), answer: IDCH[ans], say: BY[IDCH[ans]].nm, grid: true,
      note: P[0] + ' and ' + P[1] + ' are a pair: ' + P[1] + ' is the soft one.' });
  }
  function softer(ctx) {
    if (!ctx.ruleMet('pairs')) return null;
    var P = window.ABC.pick(HARD.slice(0, 4).filter(function (p) { return met(ctx, p[0]) && met(ctx, p[1]); }), ctx.rng), cons = 'бвдзлмнпрст'.split('').filter(function (c) { return met(ctx, c); });
    if (!P || !cons.length) return null;
    var c = window.ABC.pick(cons, ctx.rng), ans = c + P[1];
    return base({ rule: 'pairs', rules: ['pairs'], key: 't4' + ans, ids: [IDCH[P[1]]], L: BY[IDCH[P[1]]], ask: 'In which one is ' + c + ' soft?', show: { k: 'letter', t: c },
      options: window.ABC.shuffle([c + P[0], ans], ctx.rng).map(function (t) { return { v: t, t: t, nat: true, big: true }; }), answer: ans, say: RU.has(ans) ? ans : null, grid: true,
      note: P[1] + ' softens the letter before it, ' + P[0] + ' does not.' });
  }
  /* What ь and ъ are doing in a word. */
  function signs(ctx, only) {
    var W = ctx.word(function (w) { return w.b.length <= 9 && only !== 'soft' && /ъ/.test(w.b) || w.b.length <= 9 && only !== 'hard' && (/[бвдзлмнпрст]ь(?![аеёиоуыэюя])/.test(w.b)); });
    if (!W || !ctx.ruleMet('soft') || !ctx.ruleMet('hard')) return null;
    var hard = /ъ/.test(W.b), m = hard ? null : /([бвдзлмнпрст])ь(?![аеёиоуыэюя])/.exec(W.b), c = hard ? 'ъ' : 'ь';
    var opts = hard ? [opt('wall', 'keeps the y sound apart'), opt('i', 'says a short i'), opt('voice', 'is said like ы')]
      : [opt('soft', 'softens the ' + m[1] + ' before it'), opt('i', 'says a short i'), opt('wall', 'keeps the y sound apart')];
    return base({ rule: hard ? 'hard' : 'soft', rules: rulesOf(W).concat(['soft', 'hard']), W: W, key: 't5' + W.b, ids: [IDCH[c]], ask: 'What does ' + c + ' do here?', show: { k: 'word', t: W.w }, options: window.ABC.shuffle(opts, ctx.rng), answer: hard ? 'wall' : 'soft', say: W.w, words: true, strict: ctx.bound(W) });
  }
  /* A voiced letter at the end of a word loses its voice. */
  var END = { 'б': ['b', 'p'], 'в': ['v', 'f'], 'г': ['g', 'k'], 'д': ['d', 't'], 'ж': ['zh', 'sh'], 'з': ['z', 's'] };
  function ending(ctx) {
    if (!ctx.ruleMet('ends')) return null;
    var W = ctx.word(function (w) { return !w.hand && w.b.length >= 3 && w.b.length <= 9 && END[w.b.charAt(w.b.length - 1)]; });
    if (!W) return null;
    var c = W.b.charAt(W.b.length - 1), e = END[c];
    return base({ rule: 'ends', rules: rulesOf(W).concat(['ends']), W: W, key: 't6' + W.b, ids: [IDCH[c]], ask: 'What does the last letter say?', show: { k: 'mark', t: W.w, at: W.w.length - 1 }, options: window.ABC.shuffle([opt(e[0], e[0]), opt(e[1], e[1])], ctx.rng), answer: e[1], say: W.w, words: true, strict: ctx.bound(W),
      note: 'At the end of a word ' + c + ' is said ' + e[1] + '.' });
  }
  /* The small rules, on made up syllables. All of it from letters met. */
  var LAT = { 'б': 'b', 'в': 'v', 'д': 'd', 'з': 'z', 'л': 'l', 'м': 'm', 'н': 'n', 'п': 'p', 'р': 'r', 'с': 's', 'т': 't', 'к': 'k', 'ф': 'f' };
  function oneOf(ctx, list) { return window.ABC.pick(list.split('').filter(function (c) { return met(ctx, c); }), ctx.rng); }
  function sayIt(ctx, rule, t, ans, wrong, ids, note) {
    var seen = {}, o = [];
    [ans].concat(wrong).forEach(function (x) { if (!seen[x]) { seen[x] = 1; o.push(opt(x, x)); } });
    return base({ rule: rule, rules: [rule], key: 'q' + rule + t, ids: ids.map(function (c) { return IDCH[c]; }), ask: 'How is it said?', show: { k: 'letter', t: t }, options: window.ABC.shuffle(o, ctx.rng), answer: ans, say: RU.has(t) ? t : null, note: note });
  }
  function evow(ctx) {
    var c = oneOf(ctx, 'мтнскрпл'), l = LAT[c], at = ctx.rng() < 0.5;
    if (!c || !met(ctx, 'е')) return null;
    return at ? sayIt(ctx, 'evow', 'е' + c, 'ye' + l, ['e' + l, l + 'e'], ['е'], 'At the start of a word е says ye.') : sayIt(ctx, 'evow', c + 'е', l + 'e', [l + 'a', 'ye' + l], ['е'], 'After a consonant е says e, and the consonant goes soft.');
  }
  function shortI(ctx) {
    var v = oneOf(ctx, 'аоу'), l = { 'а': 'a', 'о': 'o', 'у': 'u' }[v];
    if (!v || !met(ctx, 'й') || !met(ctx, 'и')) return null;
    var c = oneOf(ctx, 'мбдпк'), k = LAT[c];
    return ctx.rng() < 0.65 ? sayIt(ctx, 'short', c + v + 'й', k + l + 'y', [k + l + 'i', k + 'y' + l], ['й'], 'й with its cap is a quick y.') : sayIt(ctx, 'short', c + v + 'и', k + l + 'i', [k + l + 'y', k + 'i' + l], ['и'], 'и without a cap is a full ee.');
  }
  function husk(ctx) {
    var h = oneOf(ctx, 'жшц'), c = ctx.rng() < 0.65 ? h : oneOf(ctx, 'мнлрт');
    if (!h || !c || !met(ctx, 'и') || !met(ctx, 'ы')) return null;
    var l = LAT[c] || { 'ж': 'zh', 'ш': 'sh', 'ц': 'ts' }[c], hu = 'жшц'.indexOf(c) !== -1;
    return sayIt(ctx, 'husk', c + 'и', l + (hu ? 'y' : 'i'), [l + (hu ? 'i' : 'y'), l + 'a'], ['и'], hu ? 'After ' + c + ' the letter и is said like ы.' : 'Only ж, ш and ц turn и into ы.');
  }
  function yvow(ctx) {
    var v = oneOf(ctx, 'яюё'), c = oneOf(ctx, 'бвдзлмнпрстф'), l = LAT[c], p = { 'я': 'a', 'ю': 'u', 'ё': 'o' }[v];
    if (!v || !c) return null;
    return ctx.rng() < 0.6 ? sayIt(ctx, 'yvow', c + v, l + 'y' + p, [l + p, 'y' + p + l], [v], 'After a consonant ' + v + ' softens it.') : sayIt(ctx, 'yvow', v + c, 'y' + p + l, [p + l, l + 'y' + p], [v], 'At the start ' + v + ' is y' + p + '.');
  }
  function softMark(ctx) {
    var c = oneOf(ctx, 'тнлс'), l = LAT[c], soft = ctx.rng() < 0.6, h = 'ma' + l;
    if (!c || !met(ctx, 'ь') || !met(ctx, 'а') || !met(ctx, 'я')) return null;
    return sayIt(ctx, 'soft', 'ма' + c + (soft ? 'ь' : ''), soft ? h + 'ʹ' : h, [soft ? h : h + 'ʹ', h + 'ya'], ['ь'], soft ? 'ь makes ' + c + ' soft: the stroke ʹ shows it.' : 'No ь, so ' + c + ' stays hard.');
  }
  function hardMark(ctx) {
    var c = oneOf(ctx, 'бдвс'), l = LAT[c], wall = ctx.rng() < 0.6;
    if (!c || !met(ctx, 'ъ') || !met(ctx, 'е')) return null;
    return sayIt(ctx, 'hard', c + (wall ? 'ъе' : 'е'), l + (wall ? 'ye' : 'e'), [l + (wall ? 'e' : 'ye'), l + 'a'], ['ъ'], wall ? 'ъ keeps the y of е apart.' : 'No ъ, so е only softens ' + c + '.');
  }
  function handItem(ctx) {
    var L = ctx.letter(function (l) { return 'тдипгв'.indexOf(l.ch) !== -1; });
    if (!L) return null;
    var wrong = ctx.others(L, 3);
    if (!wrong) return null;
    return base({ rule: 'hand', rules: ['hand'], L: L, ids: [L.id], key: 'qh' + L.id, noMiss: true, ask: 'Handwriting: which letter is it?', show: { k: 'letter', t: L.ch, cls: 'hand' }, options: window.ABC.shuffle([L].concat(wrong), ctx.rng).map(function (l) { return { v: l.id, t: l.ch, nat: true, big: true }; }), answer: L.id, say: L.nm, grid: true });
  }
  var RULEITEM = {
    evow: evow, stress: tapStress, weako: function (c) { return weak(c, 'о'); }, weake: function (c) { return weak(c, 'е'); }, ends: ending, short: shortI, hand: handItem, husk: husk, yvow: yvow,
    pairs: function (c) { return (c.rng() < 0.5 ? partner(c) : softer(c)) || partner(c); },
    soft: function (c) { return c.rng() < 0.5 ? signs(c, 'soft') || softMark(c) : softMark(c); }, hard: function (c) { return c.rng() < 0.5 ? signs(c, 'hard') || hardMark(c) : hardMark(c); }
  };
  function ruleItem(r, ctx) { return ctx.ruleMet(r) && RULEITEM[r] ? RULEITEM[r](ctx) : null; }
  /* Stress and vowels: only the rules met so far. */
  function stressMake(ctx) {
    var list = ['stress', 'stress', 'weako', 'weako', 'weake', 'ends', 'pairs', 'pairs', 'soft', 'hard', 'husk', 'yvow', 'short', 'evow'].filter(ctx.ruleMet);
    for (var i = 0; i < 4; i++) { var it = ruleItem(window.ABC.pick(list, ctx.rng), ctx); if (it) return it; }
    return null;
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

  /* Strokes of the printed letters in order, each a line on a box of 1 by 1 round the ink. */
  var CAP = { a: [[[.5,0],[0,1]],[[.5,0],[1,1]],[[.2,.64],[.8,.64]]], b: [[[.95,0],[.1,0],[.1,1],[.6,1],[.93,.72],[.6,.44],[.1,.44]]], e: [[[.1,0],[.1,1],[.95,1]],[[.1,0],[.95,0]],[[.1,.47],[.85,.47]]],
    yo: [[[.1,.2],[.1,1],[.95,1]],[[.1,.2],[.95,.2]],[[.1,.58],[.85,.58]],[[.3,.04]],[[.72,.04]]], f: [[[.5,0],[.5,1]],[[.5,.14],[.2,.18],[.05,.47],[.2,.76],[.5,.8]],[[.5,.14],[.8,.18],[.95,.47],[.8,.76],[.5,.8]]], y: [[[.06,.2],[.06,1]],[[.06,1],[.94,.2]],[[.94,.2],[.94,1]],[[.27,0],[.5,.12],[.73,0]]], u: [[[.02,0],[.55,.68]],[[.98,0],[.55,.68],[.36,.94],[.06,1]]] };
  var LINES = { a: [[[.12,.1],[.5,0],[.85,.22],[.87,1]],[[.85,.42],[.35,.48],[.05,.75],[.3,1],[.85,.8]]], b: [[[.92,.02],[.45,.12],[.12,.4],[.08,.7],[.5,1],[.92,.7],[.5,.38],[.12,.58]]], v: [[[.1,0],[.1,1]],[[.1,0],[.65,.03],[.82,.25],[.6,.47],[.1,.47]],[[.1,.47],[.8,.54],[.92,.75],[.7,1],[.1,1]]],
    g: [[[.1,0],[.1,1]],[[.1,0],[1,0]]], d: [[[.28,0],[.26,.5],[.12,.8]],[[.28,0],[.8,0],[.8,.8]],[[.03,1],[.03,.8],[.97,.8],[.97,1]]], e: [[[.08,.5],[.92,.5],[.82,.12],[.5,0],[.08,.35],[.1,.72],[.5,1],[.92,.94]]],
    yo: [[[.08,.64],[.92,.64],[.82,.36],[.5,.27],[.08,.5],[.1,.8],[.5,1],[.92,.96]],[[.28,.05]],[[.72,.05]]], zh: [[[.5,0],[.5,1]],[[.05,0],[.28,.42],[.5,.5]],[[.3,.5],[.02,1]],[[.95,0],[.72,.42],[.5,.5]],[[.7,.5],[.98,1]]], z: [[[.08,.08],[.5,0],[.9,.25],[.4,.48],[.95,.75],[.5,1],[.05,.93]]],
    i: [[[.06,0],[.06,1]],[[.06,1],[.94,0]],[[.94,0],[.94,1]]], y: [[[.06,.28],[.06,1]],[[.06,1],[.94,.28]],[[.94,.28],[.94,1]],[[.22,0],[.5,.15],[.78,0]]], k: [[[.08,0],[.08,1]],[[.92,0],[.4,.45],[.1,.5]],[[.4,.48],[.95,1]]], l: [[[.28,0],[.25,.7],[.02,1]],[[.28,0],[.92,0],[.92,1]]],
    m: [[[.06,1],[.1,0],[.5,.75],[.9,0],[.94,1]]], n: [[[.07,0],[.07,1]],[[.93,0],[.93,1]],[[.07,.47],[.93,.47]]], o: [[[.5,0],[.06,.5],[.5,1],[.94,.5],[.5,0]]], p: [[[.07,0],[.07,1]],[[.07,0],[.93,0],[.93,1]]], r: [[[.08,0],[.08,1]],[[.08,.08],[.5,0],[.92,.35],[.5,.7],[.08,.64]]],
    s: [[[.95,.08],[.55,0],[.06,.5],[.5,1],[.95,.93]]], t: [[[0,0],[1,0]],[[.5,0],[.5,1]]], u: [[[.02,0],[.5,.68]],[[.98,0],[.5,.7],[.3,.95],[.02,1]]], f: [[[.5,0],[.5,1]],[[.5,.28],[.2,.25],[.04,.5],[.2,.74],[.5,.72]],[[.5,.28],[.8,.25],[.96,.5],[.8,.74],[.5,.72]]], kh: [[[.03,0],[.97,1]],[[.97,0],[.03,1]]],
    ts: [[[.06,0],[.06,.8],[.96,.8],[.96,1]],[[.8,0],[.8,.8]]], ch: [[[.06,0],[.08,.45],[.4,.58],[.93,.5]],[[.93,0],[.93,1]]], sh: [[[.04,0],[.04,1],[.96,1]],[[.5,0],[.5,1]],[[.96,0],[.96,1]]], shch: [[[.04,0],[.04,.8],[.97,.8],[.97,1]],[[.46,0],[.46,.8]],[[.87,0],[.87,.8]]],
    hard: [[[0,0],[.3,0],[.3,1]],[[.3,.4],[.7,.4],[.95,.7],[.7,1],[.3,1]]], yy: [[[.06,0],[.06,1]],[[.06,.4],[.4,.4],[.62,.7],[.4,1],[.06,1]],[[.95,0],[.95,1]]], soft: [[[.1,0],[.1,1]],[[.1,.4],[.6,.4],[.93,.7],[.6,1],[.1,1]]], ee: [[[.05,.08],[.45,0],[.94,.5],[.45,1],[.05,.93]],[[.3,.48],[.94,.48]]],
    yu: [[[.05,0],[.05,1]],[[.05,.48],[.35,.48]],[[.67,0],[.35,.5],[.67,1],[.97,.5],[.67,0]]], ya: [[[.9,1],[.9,0],[.4,0],[.1,.28],[.4,.56],[.9,.56]],[[.5,.56],[.06,1]]] };
  function strokes(L, up) { return (up && CAP[L.id]) || LINES[L.id] || null; }

  var CFG = {
    key: 'svobodno.abc', lang: 'ru', rtl: false, hue: '#1f45b5', name: { en: 'Letters', native: 'Бу́квы', tr: 'Búkvy' },
    tabs: { play: 'Игра́ть', chart: 'Алфави́т' }, mix: { native: 'Всё вме́сте' }, art: ['Ж', 'ф', 'Я'], courseLabel: 'The letters course and the test',
    steps: D.steps || [], rules: D.rules || {}, out: D.out || {}, rulesOf: rulesOf, ruleItem: ruleItem, signRules: false, ruleWord: 'A sound rule', rulesHead: 'Sound rules',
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
    face: function (L, st, rng, ruleMet, fresh) { return fresh ? L.up + ' ' + L.ch : rng() < 0.4 ? L.up : L.ch; },
    spotFace: function (L) { return L.ch; },
    signFace: function (W) { var b = bare(W.w); return W.cat === 'sign' ? b.toUpperCase() : W.cat === 'place' ? b.charAt(0).toUpperCase() + b.slice(1) : b; },
    pairKinds: [
      { key: 'sound', label: 'Match each letter with its sound', ok: function (l) { return !!l.snd; }, make: function (L) { return [{ t: L.ch, nat: true }, { t: L.snd, sub: L.as }]; } },
      { key: 'case', label: 'Match each capital with its small letter', ok: function () { return true; }, make: function (L) { return [{ t: L.up, nat: true }, { t: L.ch, nat: true }]; } },
      { key: 'hand', need: ['hand'], label: 'Match print with handwriting', ok: function () { return true; }, make: function (L) { return [{ t: L.ch, nat: true }, { t: L.ch, nat: true, font: 'hand', cls: 'is-hand' }]; } },
      { key: 'vowel', need: ['pairs'], label: 'Match the hard and soft partners', ok: function () { return false; },
        all: function (ctx) { var l = HARD.filter(function (p) { return met(ctx, p[0]) && met(ctx, p[1]); }); return l.map(function (p) { return BY[IDCH[p[0]]]; }); },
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
    addKeyboard: 'To type Russian, add a Russian keyboard in your phone\'s settings (on iPhone: Settings, General, Keyboard, Keyboards).',
    keyNote: 'On a phone keyboard, hold е for ё and ь for ъ.',
    strokes: function (L, face) { return face.font === SCRIPT ? null : strokes(L, face.up); },
    shapes: shapes, shapeNote: function (L) { return (D.hand || {})[L.id] || ''; },
    hand: true, dots: false, drawable: function () { return true; }, drawFace: drawFace, strokeHint: function (L) { return (D.stroke || {})[L.id] || 'From the top, left to right.'; },
    lessonDone: function (n) { var B = window.RUBukvy; return !!B && (B.lessonDone(n) || B.unlocked()); },
    /* The course taught it: a lesson passed by its own round, or the test. */
    lessonTaught: function (n) { var B = window.RUBukvy; return !!B && !!(B.lessonTaught ? B.lessonTaught(n) : B.lessonDone(n) || B.unlocked()); },
    passLesson: function (n) { var B = window.RUBukvy; if (B && B.passByGames) B.passByGames(n); },
    unlocked: function () { return !!window.RUBukvy && window.RUBukvy.unlocked(); },
    openMain: function () { if (window.RUBukvy) window.RUBukvy.openAll(); },
    nav: { push: function () {}, at: function () {}, sub: function () {}, back: function () {}, leave: function () {}, round: function () {}, games: function () {}, course: function () {}, exam: null },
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
