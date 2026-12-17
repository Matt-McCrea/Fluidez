/* DESK Russian adapter */
/* verbs by bare infinitive, and the families of verbs of motion (stem идти, prefix при, ...), built from RU_VERBS the first time a table is asked for */
var RU_IDX = null;
function ruIdx() {
  if (RU_IDX) return RU_IDX;
  var by = {}, fam = {}, V = window.RU_VERBS || [];
  V.forEach(function (x) { by[window.RU ? window.RU.strip(x.inf) : x.inf.replace(/́/g, '')] = x; if (x.stem && x.pre) (fam[x.stem] = fam[x.stem] || {})[x.pre] = (fam[x.stem][x.pre] || []).concat(x); });
  return (RU_IDX = { by: by, fam: fam });
}
Desk.lang = Desk.lite({ conj: { tenses: function (v) {
    var P = ['я', 'ты', 'он / она / оно', 'мы', 'вы', 'они'], inf = v.inf, pr = Array.isArray(v.pres) ? v.pres : null, fu = Array.isArray(v.fut) ? v.fut : null, pa = v.past || {}, im = v.imp || {}, pt = v.ptc || {}, ad = v.adv || {};
    function arr(a) { return a && a.some(Boolean) ? P.map(function (p, i) { return [p, a[i]]; }) : []; }
    var BUD = ['бу́ду', 'бу́дешь', 'бу́дет', 'бу́дем', 'бу́дете', 'бу́дут'];
    var asp = v.asp === 'p' ? 'perfective' : v.asp === 'i' ? 'imperfective' : 'both aspects';
    function bb(f) { return f ? f + ' бы' : ''; }
    var X = ruIdx(), partner = v.pair ? X.by[v.pair] : null, I = v.asp === 'p' ? partner : v, Pf = v.asp === 'p' ? v : partner;
    var out = [{ id: 'pres', name: 'Present', te: 'настоящее время', rows: v.asp === 'p' ? [] : arr(pr) },
      { id: 'past', name: 'Past (' + asp + ')', te: 'прошедшее время', rows: [['он (a man)', pa.m], ['она (a woman)', pa.f], ['оно (it)', pa.n], ['они, мы, вы (more than one)', pa.pl]] },
      { id: 'fut', name: v.asp === 'p' ? 'Future (perfective, simple)' : 'Future (imperfective, бу́ду + infinitive)', te: 'будущее время', rows: fu ? arr(fu) : (v.asp === 'p' ? arr(pr) : P.map(function (p, i) { return [p, BUD[i] + ' ' + inf]; })) },
      { id: 'imp', name: 'Command', te: 'повелительное наклонение', rows: [['ты', im.sg], ['вы', im.pl]] },
      { id: 'cond', name: 'Conditional (past + бы)', te: 'условное наклонение', rows: [['он (a man)', bb(pa.m)], ['она (a woman)', bb(pa.f)], ['оно (it)', bb(pa.n)], ['они, мы, вы (more than one)', bb(pa.pl)]] },
      { id: 'pact', name: 'Active participles', te: 'действительные причастия', rows: [['who is doing it', pt.ap], ['who did it', pt.aa]] },
      { id: 'ppass', name: 'Passive participles', te: 'страдательные причастия', rows: [['being done, long form', pt.pp], ['was done, long form', pt.ps]].concat(pt.sh ? [['was done, short form, он', pt.sh[0]], ['was done, short form, она', pt.sh[1]], ['was done, short form, оно', pt.sh[2]], ['was done, short form, они', pt.sh[3]]] : []) },
      { id: 'adv', name: 'Verbal adverbs', te: 'деепричастия', rows: [['imperfective, while doing it', ad.i], ['perfective, after doing it', ad.p]] }];
    /* the aspect partner, both ways: this verb and its partner side by side (read only, no drill) */
    if (partner) {
      var pa2 = function (x, k) { return x ? x.past[k] : ''; }, rows = [['imperfective, infinitive', I && I.inf], ['perfective, infinitive', Pf && Pf.inf],
        ['imperfective, past (он)', pa2(I, 'm')], ['perfective, past (он)', pa2(Pf, 'm')],
        ['imperfective, future (я)', I ? 'бу́ду ' + I.inf : ''], ['perfective, future (я)', Pf && Pf.fut ? Pf.fut[0] : ''],
        ['imperfective, command (ты)', I && I.imp ? I.imp.sg : ''], ['perfective, command (ты)', Pf && Pf.imp ? Pf.imp.sg : '']];
      out.push({ id: 'pair', ro: true, name: 'Aspect partner', te: 'видовая пара', rows: rows });
    }
    /* prefixed verbs of motion: every prefix on this verb's stem, imperfective then perfective */
    if (v.stem) {
      var PM = [['при', 'arriving, bringing'], ['у', 'leaving, taking away'], ['в', 'going in'], ['вы', 'going out'], ['по', 'setting off'], ['пере', 'across, moving over'], ['про', 'past, through'], ['под', 'up to, approaching'], ['от', 'away from'], ['до', 'as far as, reaching'], ['за', 'dropping in, behind'], ['об', 'round, avoiding'], ['с', 'down, off'], ['раз', 'apart, in different directions']], F = X.fam[v.stem] || {}, mrows = [];
      PM.forEach(function (m) {
        var vs = F[m[0]] || []; if (!vs.length) return;
        var i = vs.filter(function (x) { return x.asp === 'i'; })[0], q = vs.filter(function (x) { return x.asp === 'p'; })[0];
        mrows.push([m[0] + '- ' + m[1], [i && i.inf, q && q.inf].filter(Boolean).join(', ')]);
      });
      if (mrows.length) out.push({ id: 'motion', ro: true, name: 'Prefixed verbs of motion', te: 'приставочные глаголы движения', rows: mrows });
    }
    out.push({ id: 'nonfinite', name: 'Other forms', te: 'другие формы', rows: [['infinitive', inf]].concat(v.pair ? [['aspect partner', v.pair]] : []) });
    return out;
  } }, code: 'ru', latin: true, audioFile: 'audio.js', audioBase: 'https://matt-mccrea.github.io/fluidez-audio-ru/', audioSuffix: '|ru', name: 'Russian', bcp: 'ru-RU', app: 'russkiy', appName: 'Svobodno', glob: 'RU', text: window.RU, data: ['verbs.js', 'words.js', 'nouns.js'], arrayForms: true,
  accents: 'йцукенгшщзхъфывапролджэячсмитьбюё'.split(''), nearNote: 'Right, but look at the spelling',
  bare: function (s) { return String(s).normalize('NFC').replace(/\u0301/g, '').toLowerCase().replace(/ё/g, 'е'); },
  path: function (p, e) {
    if (p[0] === 'sg' || p[0] === 'pl') return ['nominative', 'genitive', 'dative', 'accusative', 'instrumental', 'prepositional'][p[1]] + (p[0] === 'pl' ? ' plural' : '');
    var P = ['я', 'ты', 'он, она', 'мы', 'вы', 'они'];
    if (p[0] === 'ptc') return { ap: 'present active participle', aa: 'past active participle', pp: 'present passive participle', ps: 'past passive participle', sh: 'past passive participle, short' }[p[1]] || 'participle';
    if (p[0] === 'adv') return 'verbal adverb';
    var t = { pres: e.verb && e.verb.asp === 'p' ? 'future' : 'present', past: 'past', imp: 'command', fut: 'future' }[p[0]] || ''; return t + (typeof p[1] === 'number' ? ', ' + P[p[1]] : '');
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
  /* Polish and Czech letters count as their sounds: czy, szkoła, žena */
  function typed(s) { return String(s).toLowerCase().replace(/[čć]|cz/g, 'ch').replace(/[šś]|sz/g, 'sh').replace(/[žż]/g, 'zh').replace(/ł/g, 'l').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z]/g, ''); }
  function clean(x) { return String(x).replace(/\([^()Ѐ-ӿ]*[a-z][^()Ѐ-ӿ]*\)/gi, ' ').normalize('NFD').replace(/й/g, 'й').replace(/ё/g, 'ё').replace(/Й/g, 'Й').replace(/Ё/g, 'Ё').toLowerCase(); }
  var MEM = Object.create(null);
  /* one Russian word (stress marks kept) as a pattern of the ways it is written in Latin */
  function pat(w) {
    if (MEM[w] != null) return MEM[w];
    var L = [], i, s = ''; for (i = 0; i < w.length; i++) { if (w[i] === '́') { if (L.length) L[L.length - 1].s = 1; } else if (/[а-яё]/.test(w[i])) L.push({ c: w[i], s: w[i] === 'ё' ? 1 : 0 }); }
    var vs = L.filter(function (l) { return V.indexOf(l.c) >= 0; }), marked = vs.some(function (l) { return l.s; }), bare = L.map(function (l) { return l.c; }).join('');
    if (vs.length === 1 && !CLITIC.test(bare)) vs[0].s = 1;
    if (L.length === 1 && ONE[bare]) return (MEM[w] = ONE[bare]);                                         // в саду́ and f Tómski, с and z
    s = pat1(L, vs, marked, bare);
    /* the reading the desk prints under the line is always right: zhyvú, sichás, pazhálsta */
    var tr = window.RU && RU.translit ? typed(RU.translit(w)) : ''; if (tr && !rx(s).test(tr)) s = '(?:' + s + '|' + tr + ')';
    return (MEM[w] = s);
  }
  var CLITIC = /^(?:не|на|но|до|по|о|об|во|со|ко|за|из|от|без|под|над|про|при|ни)$/, ONE = { 'в': '[vwf]', 'к': '[kg]', 'с': '[sz]' };
  function pat1(L, vs, marked, bare) {
    var i, s = '';
    for (i = 0; i < L.length; i++) {
      var c = L[i].c, st = L[i].s || !marked && vs.length > 1 && 0, n = L[i + 1] && L[i + 1].c, p = L[i - 1] && L[i - 1].c, rest = bare.slice(i), soft = !p || V.indexOf(p) >= 0 || p === 'ь' || p === 'ъ';
      if (/^тьс?я|^ться|^тся/.test(rest) && /^тьс|^тс/.test(rest)) { s += '(?:t?sya|tsa|tsia|tsja)'; i = L.length; break; }
      if (rest.indexOf('вств') === 0) { s += '[vw]?'; continue; }
      if (rest.indexOf('лнц') === 0 || rest.indexOf('здн') === 0 && 0) { s += 'l?'; continue; }
      if (rest === 'ий') { s += '(?:iy|ij|ii|i|yy|y)'; i = L.length; break; }                               // russky, sini; never -ee: that is the neuter
      if (rest === 'ее' && !st && !L[i + 1].s) { s += '(?:(?:ye|e)(?:ye|je|e|yi)|' + (/[жшщчц]/.test(p || '') ? 'y(?:ye|je|e)' : 'i(?:ye|je)') + ')'; i = L.length; break; }   // khoroshee, kharoshyye; never -iy: that is the masculine
      if (rest === 'е' && !st && p && V.indexOf(p) >= 0) { s += '(?:ye|je|ie|e|yi)'; continue; }            // novoye, novye: the last e is always heard
      if (/^[дт]ц/.test(rest) && p !== 'з') { s += '[dt]?(?:ts|c|tz)'; i++; continue; }                     // dvatsat, dvadtsat
      if (c === 'д' && /^(?:дн|дц|дк)/.test(rest) && p === 'з') { s += 'd?'; continue; }
      if (c === 'ч' && /^что|^чтобы/.test(rest) || c === 'ч' && /^ч(?:но|на|ни|ны)/.test(rest) && /^(?:конеч|скуч|яич)/.test(bare)) { s += '(?:ch|sh)'; continue; }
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
        else if (c === 'и') s += n === 'й' ? '(?:i|yi|ii)' : n && /[яею]/.test(n) ? '(?:iy|i|y)?' : soft && p ? '(?:i|ee|yi|ii)' : '(?:i|ee)';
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
    return s;
  }
  function nums(s) { return (String(s).match(/\d+/g) || []).join(' '); }
  function words(x) { return clean(x).split(/[^а-яё́-]+/).map(function (w) { return w.replace(/-/g, ''); }).filter(function (w) { return /[а-яё]/.test(w); }); }
  var RX = Object.create(null);
  function rx(p, open) { var k = (open ? '>' : '') + p; return RX[k] || (RX[k] = new RegExp('^(?:' + p + ')' + (open ? '' : '$'))); }
  /* the reading of the whole line, word by word, as printed under it: f Tómski, ni dom */
  function heard(x) { return window.RU && RU.translit ? RU.translit(String(x).replace(/\([^()Ѐ-ӿ]*[a-z][^()Ѐ-ӿ]*\)/gi, ' ')).split(/\s+/).map(typed).filter(Boolean) : []; }
  function forms(it) { return [it.x].concat(it.alts || []).filter(function (x) { return x && CY.test(x); }).map(function (x) { var t = words(x), re = t.map(pat), h = heard(x); if (h.length === t.length) re = re.map(function (r, i) { return rx(r).test(h[i]) ? r : '(?:' + r + '|' + h[i] + ')'; }); return { x: x, t: t, re: re }; }).filter(function (f) { return f.t.length; }); }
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
    var a = bones(uw), b = bones(lit(mt)), one = g.length < 2, tw = typed(uw), mb = rb(mt), cw = rb(cyr(uw));
    /* another form of the word (moy for мои́, kniga for кни́ги) is a mistake of form, not of spelling */
    if (cw !== mb && isWord(cw) && !rx(f.re[best.k]).test(tw)) { var fn = formNote(uw, cw, mb); if (fn) return fn; }
    if (f.t[best.k + 1] && rx(f.re[best.k] + f.re[best.k + 1]).test(tw)) return ord + 'that is two words.';
    if (g.length < f.t.length) { var j; for (j = best.k + 1; j < f.t.length; j++) if (rx(f.re[j]).test(tw)) return best.k ? 'Something is missing after “' + g[best.w - 1] + '”.' : 'Something is missing at the start.'; }
    if (a && a === b || near(a, b) < 2 && Math.max(a.length, b.length) > 2) { var x = tw, y = lit(mt), p = 0; while (p < x.length && x[p] === y[p]) p++; return (one ? 'Check ' : ord + 'check ') + (p > 2 && x.slice(-2) !== y.slice(-2) && p >= Math.min(x.length, y.length) - 3 ? 'how it ends.' : 'the spelling.'); }
    var com = kinds(uw).filter(function (k) { return (KIND[mb] || []).indexOf(k) >= 0; });
    if (com.length === 1) return (one ? 'Check' : ord + 'check') + AIM[com[0]] + '.';
    return one ? 'Another word is wanted.' : 'The model has another word where you wrote “' + uw + '”.';
  }
  function rb(s) { return RU.strip(String(s)).replace(/ /g, ''); }
  /* ---- small words by kind: a hint names the kind where two differ ---- */
  var SMALL = {
    'a pronoun': 'я ты он она оно мы вы они меня тебя его её нас вас их мне тебе ему ей нам вам им',
    'a possessive': 'мой моя моё мои твой твоя твоё твои наш наша наше наши ваш ваша ваше ваши свой своя своё свои его её их',
    'a preposition': 'в во на с со к ко у о об от до из за под над перед по для без через про при',
    'a question word': 'кто что где куда откуда когда как почему зачем сколько чей чья чьё чьи какой какая какое какие',
    'this or that': 'это этот эта эти тот та то те', 'a negative': 'не нет ни', 'a linking word': 'и а но или'
  }, AIM = { 'a pronoun': ' the pronoun', 'a possessive': ' the word for my, your, our', 'a preposition': ' the preposition', 'a question word': ' the question word', 'this or that': ' this or that', 'a negative': ' the word for not', 'a linking word': ' the linking word' }, KIND = Object.create(null), SMALLRE = [];
  Object.keys(SMALL).forEach(function (k) { SMALL[k].split(' ').forEach(function (w) { var b = rb(w); (KIND[b] = KIND[b] || []).push(k); SMALLRE.push({ k: k, w: w }); }); });
  function kinds(w) { if (CY.test(w)) return KIND[rb(w)] || []; var t = typed(w), out = []; SMALLRE.forEach(function (s) { if (out.indexOf(s.k) < 0 && rx(pat(s.w)).test(t)) out.push(s.k); }); return out; }
  /* a real word: a small word, a word of the course or of the word lists */
  var LEXSET = null, LEXSN = -1;
  function isWord(b) { if (!b) return false; if (KIND[b]) return true; var L = lex(); if (!LEXSET || LEXSN !== LEXN) { LEXSET = Object.create(null); LEXSN = LEXN; L.forEach(function (e) { LEXSET[rb(e.w)] = 1; }); } return !!LEXSET[b] || !!(Desk.lang.known && Desk.lang.known(b)); }
  /* мой for мои́: my for one or for more than one. Else another form of the word, or another word */
  var POSS = { 'мой': ['мои', 'my'], 'твой': ['твои', 'your'], 'свой': ['свои', 'your own'] };
  function formNote(q, g, m) {
    if (POSS[g] && POSS[g][0] === m) return 'For more than one, ' + POSS[g][1] + ' is ' + m + ', not ' + g + '.';
    if (POSS[m] && POSS[m][0] === g) return 'For one thing (a masculine word), ' + POSS[m][1] + ' is ' + m + ', not ' + g + '.';
    var p = 0; while (p < g.length && g[p] === m[p]) p++;
    if (p >= 3 || p >= 2 && g.length < 5 && m.length < 5) return 'Look at “' + q + '”: that is another form of the word. Check how it ends.';
    return '';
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
  /* ---- the mistakes a lesson warns of ("Я говорю́ ру́сский is wrong. Say ..."): typed in either script, they get the lesson's own line ---- */
  function plainH(h) { return String(h).replace(/<br\s*\/?>/gi, ' ').replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim(); }
  function spec(w) { var c = clean(w).replace(/-/g, ''); return { k: rb(c), re: pat(c), v: lit(rb(c)) }; }
  function specs(x) { return words(x).map(function (w) { return spec(w); }); }
  /* one watch line: {bad: [[spec]], good: [[spec]], say} */
  function watchLines(c) {
    var out = [];
    (c.lessons || []).forEach(function (L) { (function walk(bs) { (bs || []).forEach(function (b) {
      if (b.tabs) b.tabs.forEach(function (t) { walk(t.blocks); });
      (b.items || []).concat(b.html || []).forEach(function (h) { if (typeof h === 'string') String(h).split(/<br\s*\/?>/i).forEach(function (seg) {
        var at = seg.search(/\b(?:is|are) wrong\b/); if (at < 0) return;
        var pre = seg.slice(0, at), cut = Math.max(pre.lastIndexOf(': '), pre.lastIndexOf('. ')), from = cut < 0 ? 0 : cut + 2, bad = [], good = [], bx = [], gx = [], m, re = /<([ib])>([\s\S]*?)<\/\1>/g;
        while ((m = re.exec(pre.slice(from)))) if (CY.test(m[2])) { bad.push(specs(m[2])); bx.push(plainH(m[2])); }
        var rest = seg.slice(at).split(/(?<=[.!?])\s+/), say = [], k;
        for (k = 0; k < rest.length; k++) { say.push(rest[k]); if (/<b>/.test(rest[k])) break; }
        say = say.join(' '); re = /<b>([\s\S]*?)<\/b>/g; while ((m = re.exec(say))) if (CY.test(m[1])) { good.push(specs(m[1])); gx.push(plainH(m[1])); }
        if (bad.length) out.push({ bad: bad, good: good, bx: bx, gx: gx, say: plainH(seg.slice(from, at) + say) });
      }); });
    }); })(L.blocks); });
    return out;
  }
  var WOF = typeof WeakMap === 'function' ? new WeakMap() : null;
  function watches() {
    var c = Desk.currentChapter && Desk.currentChapter(); if (!c) return [];
    var w = WOF && WOF.get(c); if (!w) { w = watchLines(c); if (WOF) WOF.set(c, w); } return w;
  }
  function gtoks(s) { return String(s).split(/[\s.,;:!?¿¡«»"“”()…]+/).map(function (w) { return w.replace(/[-‐']/g, ''); }).filter(function (w) { return /[\p{L}]/u.test(w); }); }
  function has(t, s) { return CY.test(t) ? rb(t) === s.k : rx(s.re).test(typed(t)); }
  /* in Latin letters a word must be there as itself: kh- is not enough for хо́лодно */
  function like(t, s) { if (has(t, s)) return true; if (s.k.length < 4 || !CY.test(t)) return false; return rb(t).slice(0, 4) === s.k.slice(0, 4); }
  /* the words of a mistake one after the other in one clause of the text */
  function seq(text, B) { return String(text).split(/[.,;:!?¿¡«»"“”()…]+/).some(function (c) { var g = gtoks(c), i; for (i = 0; i + B.length <= g.length; i++) if (B.every(function (s, j) { return has(g[i + j], s); })) return true; return false; }); }
  function watch(given, it) {
    var g = gtoks(given), W = watches(); if (!g.length || !W.length) return '';
    var model = [it.x].concat(it.alts || []).filter(function (x) { return x && CY.test(x); }), ms = [];
    /* a reply of a conversation says more than the line: only the mistake itself, word for word, and not where a model has it */
    if (it.whole) { var hw = ''; W.forEach(function (w) { w.bad.forEach(function (B) { if (!hw && B.length > 1 && seq(given, B) && !model.some(function (x) { return seq(x, B); })) hw = w.say; }); }); return hw; }
    model.forEach(function (x) { ms = ms.concat(specs(x)); }); forms(it).forEach(function (f) { f.re.forEach(function (r, i) { ms.push({ k: rb(f.t[i]), re: r }); }); });
    var U = g.filter(function (t) { return !ms.some(function (s) { return has(t, s); }); }), hit = '', top = 0;
    /* the line whose mistake is most fully in the answer */
    W.forEach(function (w) { w.bad.forEach(function (B) {
      var sc = B.filter(function (s) { return g.some(function (t) { return has(t, s); }); }).length / B.length; if (sc <= top) return;
      var gk = {}; w.good.forEach(function (G) { G.forEach(function (s) { gk[s.k] = 1; }); });
      var D = B.filter(function (s) { return !gk[s.k]; }), O = B.filter(function (s) { return gk[s.k]; });
      if (D.some(function (s) { return ms.some(function (m) { return m.k === s.k; }); })) return;
      if (!D.length) { var i, ok = false; for (i = 0; i + B.length <= g.length && !ok; i++) ok = B.every(function (s, j) { return has(g[i + j], s); }); if (ok) { hit = w.say; top = sc; } return; }
      if (!D.every(function (s) { return g.some(function (t) { return has(t, s); }); }) || !D.some(function (s) { return U.some(function (t) { return has(t, s); }); })) return;
      if (O.filter(function (s) { return g.some(function (t) { return like(t, s); }); }).length * 2 < O.length) return;
      hit = w.say; top = sc;
    }); });
    return hit;
  }
  /* ---- Russian letters: a real word for another is not a spelling slip; two words written as one; a slip inside a word ---- */
  function ctoks(s) { return RU.strip(String(s)).split(' ').filter(Boolean); }
  function lev(a, b) { var d = [], i, j; for (i = 0; i <= a.length; i++) { d[i] = [i]; for (j = 1; j <= b.length; j++) d[i][j] = i ? Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)) : j; } return d[a.length][b.length]; }
  function formSlip(given, it) {
    var a = [it.x].concat(it.alts || []).filter(function (x) { return x && CY.test(x) && RU.loose(x) === RU.loose(given); })[0]; if (!a) return '';
    var g = ctoks(given), m = ctoks(a), i; if (g.length !== m.length) return '';
    for (i = 0; i < g.length; i++) if (g[i] !== m[i] && isWord(g[i])) return formNote(g[i], g[i], m[i]) || 'Look at “' + g[i] + '”: that is another word. Check the spelling.';
    return '';
  }
  function scriptNote(given, it) {
    var g = ctoks(given), m = null, hs = -1, i, j;
    [it.x].concat(it.alts || []).filter(function (x) { return x && CY.test(x); }).forEach(function (x) { var t = ctoks(x), h = t.filter(function (w) { return g.indexOf(w) >= 0; }).length * 100 + t.filter(function (w, k) { return g[k] === w || g[k] && w.length > 2 && g[k].slice(0, 3) === w.slice(0, 3); }).length * 10 + (t.length === g.length ? 1 : 0); if (h > hs) { hs = h; m = t; } });   /* the model with most of the words, then in their places */
    if (!m || !g.length) return '';
    for (i = 0; i < g.length; i++) for (j = 0; j + 1 < m.length; j++) if (g[i] === m[j] + m[j + 1] && g.indexOf(m[j]) < 0) return 'Look at “' + g[i] + '”: that is two words.';
    if (g.length !== m.length) return '';
    var d = g.map(function (w, k) { return w !== m[k] ? k : -1; }).filter(function (k) { return k >= 0; });
    /* two words in other forms of the model's words: хочу́ си́няя ла́мпа for си́нюю ла́мпу */
    if (d.length === 2) { var two = d.map(function (k) { var a = g[k], b = m[k], q = 0; while (q < a.length && a[q] === b[q]) q++; return (isWord(a) ? formNote(a, a, b) : '') || (q >= 3 && a.length - q <= 2 && b.length - q <= 2 && /^[аеёиоуыэюяйьмтлхвш]*$/.test(a.slice(q) + b.slice(q)) ? 'Look at “' + a + '”: check how it ends.' : ''); }); return two[0] && two[1] ? two[0] : ''; }
    if (d.length !== 1) return '';
    var w = g[d[0]], t = m[d[0]], p = 0; while (p < w.length && w[p] === t[p]) p++;
    if (isWord(w)) { var com = (KIND[w] || []).filter(function (k) { return (KIND[t] || []).indexOf(k) >= 0; }); return formNote(w, w, t) || (com.length === 1 && com[0] === 'a pronoun' ? 'Look at “' + w + '”: check the pronoun.' : ''); }
    if (p >= 3 && w.length - p <= 2 && t.length - p <= 2 && /^[аеёиоуыэюяйьмтлхвш]*$/.test(w.slice(p) + t.slice(p))) return 'Look at “' + w + '”: check how it ends.';   /* an ending, not a letter typed twice (паппа) */
    if (t.length >= 3 && lev(w, t) <= (t.length >= 5 ? 2 : 1)) return g.length < 2 ? 'Check the spelling.' : 'Look at “' + w + '”: check the spelling.';
    return '';
  }
  Desk.lang.latin = { only: latinOnly, match: match, forms: forms, why: why, typed: typed, best: best, cyr: toCyr, watch: watch, watchLines: watchLines };

  Desk.lang.grade = (function (grade) { return function (given, it) {
    if (!latinOnly(given) || ![it.x].concat(it.alts || []).some(function (x) { return CY.test(x || ''); })) return grade(given, it);
    if (!allowed(it)) return { ok: false, near: false, note: 'Type it in Russian letters. The letters are under the box.' };
    var f = match(given, it), g = f ? null : grade(given, it);
    if (f || g.ok) return { ok: true, near: true, note: 'Right. In Russian letters: ' + (f ? f.x : it.x) };
    return { ok: false, near: false, note: why(given, forms(it)) };
  }; })(Desk.lang.grade);
  Desk.lang.grade = (function (grade) { return function (given, it) {
    var r = grade(given, it), cy = CY.test(given);
    if (r.ok && r.near && cy) { var fs = formSlip(given, it); if (fs) return { ok: false, near: false, note: fs }; }
    if (r.ok || /Russian letters\./.test(r.note || '')) return r;
    var w = watch(given, it); if (w) return { ok: false, near: false, note: w };
    if (cy && !r.note) { var s = scriptNote(given, it); if (s) return { ok: false, near: false, note: s }; }
    return r;
  }; })(Desk.lang.grade);
  Desk.lang.smallKinds = function (w) { return KIND[rb(w)] || []; }; Desk.lang.smallKind = function (w) { return (KIND[rb(w)] || [])[0] || ''; };
  /* replies of a conversation and the writing lists: Latin words count as the Russian ones */
  Desk.lang.fold = (function (fold) { return function (s) { return s && latinOnly(s) ? fold(toCyr(s)) : fold(s); }; })(Desk.lang.fold);
  /* none: what a reply must not say (tools/lang-scenes) */
  if (Desk.check) Desk.check = (function (check) { return function (c, text) { if (c.type === 'none') return { pass: !new RegExp(c.pattern, c.flags || 'iu').test(toCyr(text)), detail: '' }; var r = check(c, text); return r.pass || !/[a-z]/i.test(text) || /^m(?:in|ax)/.test(c.type) ? r : check(c, toCyr(text)); }; })(Desk.check);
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
/* Stress marks in what is read, by band (docs/russian/PLAN.md). The data keeps every mark; the desk hides them at display.
   A2 and below: all marked. B1: only the words build.js lists in the chapter's keepStress (forms met fewer than 5 times in earlier units, and homographs).
   B2: none. Lessons, tables, word lists and answers are never faded. A switch on the page shows them all, a tap shows one word. */
Desk.lang.fadeLabel = 'Show stress marks';
Desk.lang.fade = function (c, it, part) {
  if (!/^(story|texts|hear)$/.test(part) || !c) return null;
  function bare(w) { return String(w).normalize('NFC').replace(/[̀́]/g, ''); }
  if (c.band === 'B2' || c.band === 'C1') return bare;
  if (c.band !== 'B1') return null;
  var keep = {}; (c.keepStress || []).forEach(function (k) { keep[k] = 1; });
  return function (w) { var b = bare(w); return keep[b.toLowerCase()] ? w : b; };
};
