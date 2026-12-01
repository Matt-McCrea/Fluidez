/* DESK Russian adapter */
Desk.lang = Desk.lite({ conj: { tenses: function (v) {
    var P = ['я', 'ты', 'он / она / оно', 'мы', 'вы', 'они'], inf = v.inf, pr = Array.isArray(v.pres) ? v.pres : null, fu = Array.isArray(v.fut) ? v.fut : null, pa = v.past || {}, im = v.imp || {};
    function arr(a) { return a && a.some(Boolean) ? P.map(function (p, i) { return [p, a[i]]; }) : []; }
    var BUD = ['бу́ду', 'бу́дешь', 'бу́дет', 'бу́дем', 'бу́дете', 'бу́дут'];
    var asp = v.asp === 'p' ? 'perfective' : v.asp === 'i' ? 'imperfective' : 'both aspects';
    return [{ id: 'pres', name: 'Present', te: 'настоящее время', rows: v.asp === 'p' ? [] : arr(pr) },
      { id: 'past', name: 'Past (' + asp + ')', te: 'прошедшее время', rows: [['он (a man)', pa.m], ['она (a woman)', pa.f], ['оно (it)', pa.n], ['они, мы, вы (more than one)', pa.pl]] },
      { id: 'fut', name: 'Future', te: 'будущее время', rows: fu ? arr(fu) : (v.asp === 'p' ? arr(pr) : P.map(function (p, i) { return [p, BUD[i] + ' ' + inf]; })) },
      { id: 'imp', name: 'Command', te: 'повелительное наклонение', rows: [['ты', im.sg], ['вы', im.pl]] },
      { id: 'nonfinite', name: 'Other forms', te: 'другие формы', rows: [['infinitive', inf]].concat(v.pair ? [['aspect partner', v.pair]] : []) }];
  } }, code: 'ru', latin: true, audioFile: 'audio.js', audioSuffix: '|ru', name: 'Russian', bcp: 'ru-RU', app: 'russkiy', appName: 'Svobodno', glob: 'RU', text: window.RU, data: ['verbs.js', 'words.js', 'nouns.js'], arrayForms: true,
  accents: 'йцукенгшщзхъфывапролджэячсмитьбюё'.split(''), nearNote: 'Right, but look at the spelling',
  bare: function (s) { return String(s).normalize('NFC').replace(/\u0301/g, '').toLowerCase().replace(/ё/g, 'е'); },
  path: function (p, e) {
    if (p[0] === 'sg' || p[0] === 'pl') return ['nominative', 'genitive', 'dative', 'accusative', 'instrumental', 'prepositional'][p[1]] + (p[0] === 'pl' ? ' plural' : '');
    var P = ['я', 'ты', 'он, она', 'мы', 'вы', 'они'], t = { pres: e.verb && e.verb.asp === 'p' ? 'future' : 'present', past: 'past', imp: 'command', fut: 'future' }[p[0]] || ''; return t + (typeof p[1] === 'number' ? ', ' + P[p[1]] : '');
  },
  info: function (h) { var e = h.e, n = e.noun, v = e.verb; if (n) return { m: 'masculine', f: 'feminine', n: 'neuter' }[n.g] || 'noun'; if (v) return (v.asp === 'i' ? 'imperfective' : v.asp === 'p' ? 'perfective' : 'both aspects') + (v.pair ? ', pair ' + v.pair : ''); return ''; },
  table: function (e) {
    if (e.noun) return { head: ['', 'one', 'many'], rows: ['nom', 'gen', 'dat', 'acc', 'ins', 'prep'].map(function (c, i) { return [c, (e.noun.sg || [])[i] || '', (e.noun.pl || [])[i] || '']; }) };
    var v = e.verb, f = v && (v.pres || v.fut); if (!Array.isArray(f)) return null; return { head: [v.asp === 'p' ? 'Future' : 'Present', ''], rows: ['я', 'ты', 'он, она', 'мы', 'вы', 'они'].map(function (p, i) { return [p, f[i] || '']; }).concat(v.past ? [['past', [v.past.m, v.past.f, v.past.pl].join(', ')]] : []) };
  },
  extra: function (idx, add) { var N = window.RU_NOUNS || {}, en = {}; idx.list.forEach(function (e) { if (e.word) en[String(e.x).replace(/\u0301/g, '')] = e; }); Object.keys(N).forEach(function (k) { var e = en[k]; if (!e) return; e.noun = N[k]; ['sg', 'pl'].forEach(function (n) { (N[k][n] || []).forEach(function (f, i) { if (f) add(f, { e: e, path: [n, i] }); }); }); }); } });
/* ---- Latin letters. Typed by the sound or letter by letter (kharasho, khorosho, horosho), they count wherever the sounds are given,
 * and the Russian is always shown. Where they don't (the letters lessons, the later units), the note says what to do. ---- */
(function () {
  var CY = /[Ѐ-ӿ]/, V = 'аеёиоуыэюя', VOICELESS = 'пфктшсхцчщ', VOICED = 'бгджз';
  var C = { 'б': 'b', 'в': '[vw]', 'г': 'g', 'д': 'd', 'ж': '(?:zh|j)', 'з': 'z', 'й': '(?:y|i|j)', 'к': '[kc]', 'л': 'l', 'м': 'm', 'н': 'n', 'п': 'p', 'р': 'r', 'с': 's', 'т': 't', 'ф': 'f', 'х': '(?:kh|h|x|ch)', 'ц': '(?:ts|c|tz)', 'ч': '(?:ch|tch)', 'ш': 'sh', 'щ': '(?:shch|sch|shsh|sh)', 'ъ': '', 'ь': '' };
  var DE = { 'б': '[bp]', 'в': '[vwf]', 'г': '[gk]', 'д': '[dt]', 'ж': '(?:zh|j|sh)', 'з': '[zs]' }, VO = { 'с': '[sz]', 'т': '[td]', 'к': '[kcg]', 'п': '[pb]', 'ш': '(?:sh|zh)' };
  var L2 = { 'а': 'a', 'б': 'b', 'в': 'v', 'г': 'g', 'д': 'd', 'е': 'e', 'ё': 'yo', 'ж': 'zh', 'з': 'z', 'и': 'i', 'й': 'y', 'к': 'k', 'л': 'l', 'м': 'm', 'н': 'n', 'о': 'o', 'п': 'p', 'р': 'r', 'с': 's', 'т': 't', 'у': 'u', 'ф': 'f', 'х': 'kh', 'ц': 'ts', 'ч': 'ch', 'ш': 'sh', 'щ': 'shch', 'ъ': '', 'ы': 'y', 'ь': '', 'э': 'e', 'ю': 'yu', 'я': 'ya' };
  function latinOnly(s) { return /[a-z]/i.test(String(s).normalize('NFD')) && !CY.test(s); }
  function typed(s) { return String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z]/g, ''); }
  function clean(x) { return String(x).replace(/\([^()Ѐ-ӿ]*[a-z][^()Ѐ-ӿ]*\)/gi, ' ').normalize('NFD').replace(/й/g, 'й').replace(/ё/g, 'ё').replace(/Й/g, 'Й').replace(/Ё/g, 'Ё').toLowerCase(); }
  var MEM = Object.create(null);
  /* one Russian word (stress marks kept) as a pattern of the ways it is written in Latin */
  function pat(w) {
    if (MEM[w] != null) return MEM[w];
    var L = [], i, s = ''; for (i = 0; i < w.length; i++) { if (w[i] === '́') { if (L.length) L[L.length - 1].s = 1; } else if (/[а-яё]/.test(w[i])) L.push({ c: w[i], s: w[i] === 'ё' ? 1 : 0 }); }
    var vs = L.filter(function (l) { return V.indexOf(l.c) >= 0; }), marked = vs.some(function (l) { return l.s; }), bare = L.map(function (l) { return l.c; }).join('');
    if (vs.length === 1 && bare !== 'не' && bare !== 'на' && bare !== 'но') vs[0].s = 1;
    for (i = 0; i < L.length; i++) {
      var c = L[i].c, st = L[i].s || !marked && vs.length > 1 && 0, n = L[i + 1] && L[i + 1].c, p = L[i - 1] && L[i - 1].c, rest = bare.slice(i), soft = !p || V.indexOf(p) >= 0 || p === 'ь' || p === 'ъ';
      if (/^тьс?я|^ться|^тся/.test(rest) && /^тьс|^тс/.test(rest)) { s += '(?:t?sya|tsa|tsia|tsja)'; i = L.length; break; }
      if (rest.indexOf('вств') === 0) { s += '[vw]?'; continue; }
      if (rest.indexOf('лнц') === 0 || rest.indexOf('здн') === 0 && 0) { s += 'l?'; continue; }
      if (c === 'д' && /^(?:дн|дц|дк)/.test(rest) && p === 'з') { s += 'd?'; continue; }
      if (c === 'ч' && /^что|^чтобы/.test(rest) || c === 'ч' && /^ч(?:но|на)/.test(rest) && /^(?:конеч|скуч|яич)/.test(bare)) { s += '(?:ch|sh)'; continue; }
      if (/^йст/.test(rest)) { s += '(?:y|i|j)?'; continue; }
      if (/^сч/.test(rest)) { s += '(?:shch|sch|sh|sc)'; i++; continue; }
      if (c === 'г' && /^г[оё]/.test(rest) && /[оеё]$/.test(bare.slice(0, i)) && (i === L.length - 2 || /^го(?:дня)/.test(rest) && 1)) { s += '[gv]'; continue; }
      if (c === 'г' && /^гк/.test(rest)) { s += '(?:g|k|kh|h)'; continue; }
      if (V.indexOf(c) >= 0) {
        if (c === 'а') s += !st && /[чщ]/.test(p || '') ? '[ai]' : 'a';
        else if (c === 'о') s += st ? 'o' : '[oa]';
        else if (c === 'у') s += '(?:u|ou|oo)';
        else if (c === 'э') s += 'e';
        else if (c === 'ы') s += '(?:y|i|iy|ui)';
        else if (c === 'и') s += n && /[яею]/.test(n) ? '(?:iy|i|y)?' : soft && p ? '(?:i|ee|yi|ii)' : '(?:i|ee)';
        else if (c === 'е') s += st ? '(?:ye|je|ie|e|yeh)' : '(?:ye|yi|je|ie|e|i|y)';
        else if (c === 'ё') s += '(?:yo|jo|io|o|ye|e)';
        else if (c === 'ю') s += '(?:yu|ju|iu|you' + (soft ? '' : '|u') + ')';
        else if (c === 'я') s += '(?:ya|ja|ia' + (soft ? '' : '|a') + (st || i === L.length - 1 ? '' : '|yi|ye|i|e') + ')';
        continue;
      }
      var run = bare.slice(i + 1).replace(/^[ьъ]/, ''), nx = run[0], k = C[c];
      if (DE[c] && (!nx || VOICELESS.indexOf(nx) >= 0)) k = DE[c]; else if (VO[c] && nx && VOICED.indexOf(nx) >= 0) k = VO[c];
      if (c === 'й' && (p === 'и' || p === 'ы')) k = '(?:y|i|j)?';
      if (n === c) { s += k + k + '?'; i++; continue; }
      if (c === 'ь' && n && /[оиеёюя]/.test(n)) k = '[yij]?';
      s += k;
    }
    return (MEM[w] = s);
  }
  function nums(s) { return (String(s).match(/\d+/g) || []).join(' '); }
  function words(x) { return clean(x).split(/[^а-яё́-]+/).map(function (w) { return w.replace(/-/g, ''); }).filter(function (w) { return /[а-яё]/.test(w); }); }
  var RX = Object.create(null);
  function rx(p, open) { var k = (open ? '>' : '') + p; return RX[k] || (RX[k] = new RegExp('^(?:' + p + ')' + (open ? '' : '$'))); }
  function forms(it) { return [it.x].concat(it.alts || []).filter(function (x) { return x && CY.test(x); }).map(function (x) { var t = words(x); return { x: x, t: t, re: t.map(pat) }; }).filter(function (f) { return f.t.length; }); }
  function match(given, it) {
    var J = typed(given), hit = null; if (!J) return null; forms(it).some(function (f) { if (nums(given) === nums(f.x) && rx(f.re.join('')).test(J)) { hit = f; return true; } return false; });
    return hit || ([].concat(it.tr || []).some(function (t) { return typed(t) === J && nums(t) === nums(given); }) ? { x: it.x } : null);
  }
  function allowed(it) { return !!(it.tr || !('tr' in it) || (it.alts || []).some(function (a) { return a && latinOnly(a); })); }
  function bones(w) { return typed(w).replace(/[aeiouyj]+/g, '').replace(/(.)\1+/g, '$1'); }
  function near(a, b) { if (a === b) return 0; if (Math.abs(a.length - b.length) > 1) return 2; var i = 0; while (i < a.length && a[i] === b[i]) i++; return a.slice(i + 1) === b.slice(i + 1) || a.slice(i) === b.slice(i + 1) || a.slice(i + 1) === b.slice(i) ? 1 : 2; }
  function lit(w) { return w.split('').map(function (c) { return L2[c] == null ? '' : L2[c]; }).join(''); }
  function why(given, F) {
    var g = String(given).toLowerCase().replace(/[^\p{L}\p{M}\s-]/gu, '').split(/[\s-]+/).filter(Boolean), J = typed(given), best = null;
    F.forEach(function (f) {
      var k, m, w = 0; for (k = f.re.length; k > 0; k--) { m = rx(f.re.slice(0, k).join(''), true).exec(J); if (m) { var at = m[0].length, n = 0; w = 0; while (w < g.length && n + typed(g[w]).length <= at) { n += typed(g[w]).length; w++; } if (n === at || w >= g.length) break; } }
      if (!k) w = 0; var hit = f.re.filter(function (r) { return g.some(function (x) { return rx(r).test(typed(x)); }); }).length;
      if (!best || k > best.k || k === best.k && hit > best.hit) best = { f: f, k: k, w: w, hit: hit };
    });
    if (!best) return '';
    var f = best.f, uw = g[best.w], mt = f.t[best.k], ord = 'Look at “' + uw + '”: ';
    if (uw == null) return best.k ? 'Something is missing after “' + g[g.length - 1] + '”.' : 'Something is missing at the start.';
    if (mt == null) return ord.slice(0, -1) + ' it is not needed.';
    if (f.t.length > 1 && g.length === f.t.length && f.re.every(function (r) { return g.some(function (x) { return rx(r).test(typed(x)); }); })) return 'The words are right, but not in this order.';
    var a = bones(uw), b = bones(lit(mt)), one = g.length < 2;
    if (a && a === b || near(a, b) < 2 && Math.max(a.length, b.length) > 2) { var x = typed(uw), y = lit(mt), p = 0; while (p < x.length && x[p] === y[p]) p++; return (one ? 'Check ' : ord + 'check ') + (p > 2 && x.slice(-2) !== y.slice(-2) && p >= Math.min(x.length, y.length) - 3 ? 'how it ends.' : 'the spelling.'); }
    if (g.length < f.t.length) { var j; for (j = best.k + 1; j < f.t.length; j++) if (rx(f.re[j]).test(typed(uw))) return best.k ? 'Something is missing after “' + g[best.w - 1] + '”.' : 'Something is missing at the start.'; }
    return one ? 'Another word is wanted.' : 'The model has another word where you wrote “' + uw + '”. Yours may be right too.';
  }
  /* Latin words written as the Russian words they stand for, where the open units have them */
  var LEX = null, LEXN = -1, CONV = Object.create(null);
  function lex() {
    var L = Desk.loaded ? Desk.loaded() : [], S = (window.DESK_SEARCH || {}).words || [], n = L.length + (S.length ? 1000 : 0); if (LEX && n === LEXN) return LEX;
    LEXN = n; LEX = []; CONV = Object.create(null); var seen = {};
    function add(x) { words(x).forEach(function (w) { var k = w.replace(/́/g, ''); if (seen[k]) return; seen[k] = 1; LEX.push({ w: k, re: pat(w), v: lit(k) }); }); }
    L.forEach(function (c) { (function walk(o) { if (!o) return; if (typeof o === 'string') { if (CY.test(o) && o.length < 400) add(o); return; } if (typeof o === 'object') Object.keys(o).forEach(function (k) { if (k === 'x' || k === 'alts' || k === 'accept' || k === 'any' || k === 'all' || k === 'model' || k === 'label' || k === 'npc' || /^\d+$/.test(k) || typeof o[k] === 'object') walk(o[k]); }); })(c); });
    S.forEach(function (w) { add(w[0]); }); return LEX;
  }
  function raw(w) { return w.replace(/shch/g, 'щ').replace(/zh/g, 'ж').replace(/kh/g, 'х').replace(/ts/g, 'ц').replace(/ch/g, 'ч').replace(/sh/g, 'ш').replace(/y[ao]|yu|ye/g, function (m) { return { ya: 'я', yo: 'ё', yu: 'ю', ye: 'е' }[m]; }).replace(/[a-z]/g, function (c) { return { a: 'а', b: 'б', c: 'к', d: 'д', e: 'е', f: 'ф', g: 'г', h: 'х', i: 'и', j: 'й', k: 'к', l: 'л', m: 'м', n: 'н', o: 'о', p: 'п', q: 'к', r: 'р', s: 'с', t: 'т', u: 'у', v: 'в', w: 'в', x: 'х', y: 'ы', z: 'з' }[c]; }).replace(/([аеёиоуыэюя])ы/g, '$1й'); }
  function cyr(w) {
    var J = typed(w); if (!J) return w; lex(); if (CONV[J]) return CONV[J]; var best = null;
    LEX.forEach(function (e) { if (rx(e.re).test(J)) { var d = e.v === J ? 0 : 1 + Math.abs(e.v.length - J.length); if (!best || d < best.d) best = { w: e.w, d: d }; } });
    return (CONV[J] = best ? best.w : raw(J));
  }
  function toCyr(s) { return String(s).replace(/[\p{L}\p{M}'’ʹ]+/gu, function (w) { return CY.test(w) || !/[a-z]/i.test(w) ? w : cyr(w); }); }
  function best(given, acc) {
    var out = null, hs = -1; (acc || []).forEach(function (x) { if (latinOnly(x)) return; if (out && out.m) return; if (match(given, { x: x })) { out = { x: x, m: 1 }; return; }
      var g = String(given).split(/\s+/).map(typed), F = forms({ x: x })[0]; if (!F) return; var h = F.re.filter(function (r) { return g.some(function (w) { return rx(r).test(w); }); }).length * 2 - F.re.length * 0.5; if (h > hs || !out) { hs = h; out = { x: x }; } });
    return out && out.x;
  }
  Desk.lang.latin = { only: latinOnly, match: match, forms: forms, why: why, typed: typed, best: best, cyr: toCyr };

  Desk.lang.grade = (function (grade) { return function (given, it) {
    if (!latinOnly(given) || ![it.x].concat(it.alts || []).some(function (x) { return CY.test(x || ''); })) return grade(given, it);
    if (!allowed(it)) return { ok: false, near: false, note: 'Type it in Russian letters. The letters are under the box.' };
    var f = match(given, it), g = f ? null : grade(given, it);
    if (f || g.ok) return { ok: true, near: true, note: 'Right. In Russian letters: ' + (f ? f.x : it.x) };
    return { ok: false, near: false, note: why(given, forms(it)) };
  }; })(Desk.lang.grade);
  /* replies of a conversation and the writing lists: Latin words count as the Russian ones */
  Desk.lang.fold = (function (fold) { return function (s) { return s && latinOnly(s) ? fold(toCyr(s)) : fold(s); }; })(Desk.lang.fold);
  if (Desk.check) Desk.check = (function (check) { return function (c, text) { var r = check(c, text); return r.pass || !/[a-z]/i.test(text) || /^m(?:in|ax)/.test(c.type) ? r : check(c, toCyr(text)); }; })(Desk.check);
  /* a word looked up by its sound: privet */
  Desk.lang.lookup = (function (look) { return function (q, opt) {
    if (!latinOnly(q)) return look(q, opt);
    return Promise.resolve(look(q, opt)).then(function (out) {
      out = out || []; var J = typed(q), c = J.length > 2 ? lex().filter(function (e) { return rx(e.re).test(J); })[0] : null; if (!c) return out;
      return Promise.resolve(look(c.w)).then(function (more) { more = (more || []).slice(0, 4); var xs = more.map(function (m) { return m.x; }); out = out.filter(function (o) { return xs.indexOf(o.x) < 0; }); return out.some(function (o) { return (' ' + String(o.en).toLowerCase().replace(/[^a-z ]/g, ' ') + ' ').indexOf(' ' + q.toLowerCase() + ' ') >= 0; }) ? out.concat(more) : more.concat(out); });
    });
  }; })(Desk.lang.lookup);

  Desk.lang.sound = function (x) { var t = RU.translit(String(x).replace(/_{2,}/g, ' ').trim()); return /[Ѐ-ӿ]/.test(t) ? '' : t; };
  Desk.lang.letters = /^a1-0[123]-l1$/;
  Desk.lang.keySounds = { 'а': 'a', 'б': 'b', 'в': 'v', 'г': 'g', 'д': 'd', 'е': 'ye', 'ё': 'yo', 'ж': 'zh', 'з': 'z', 'и': 'ee', 'й': 'y', 'к': 'k', 'л': 'l', 'м': 'm', 'н': 'n', 'о': 'o', 'п': 'p', 'р': 'r', 'с': 's', 'т': 't', 'у': 'oo', 'ф': 'f', 'х': 'kh', 'ц': 'ts', 'ч': 'ch', 'ш': 'sh', 'щ': 'shch', 'ъ': 'hard', 'ы': 'y', 'ь': 'soft', 'э': 'e', 'ю': 'yu', 'я': 'ya' };
  Desk.lang.typeNote = 'Type Russian letters, or the sounds in Latin letters. Stress marks are never needed.';
})();
/* "Пока́! (paká)": the reading in brackets is not said, so the recording of the line is still found */
['canSay', 'say', 'sayBtn'].forEach(function (k) { var f = Desk[k]; if (f) Desk[k] = function (x, a) { if (typeof x === 'string' && /[Ѐ-ӿ]/.test(x)) x = x.replace(/ \([^()Ѐ-ӿ]*[a-z][^()Ѐ-ӿ]*\)$/i, ''); return f(x, a); }; });
