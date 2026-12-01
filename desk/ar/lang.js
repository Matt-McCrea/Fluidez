/* DESK Arabic adapter */
Desk.lang = Desk.lite({ conj: { tenses: function (v) {
    var f = v.f || {}, P = [['ana', 'I'], ['nahnu', 'we'], ['anta', 'you (man)'], ['anti', 'you (woman)'], ['antum', 'you all (men)'], ['antunna', 'you all (women)'], ['antuma', 'you two'], ['huwa', 'he'], ['hiya', 'she'], ['hum', 'they (men)'], ['hunna', 'they (women)'], ['huma', 'they two (men)'], ['humaf', 'they two (women)']];
    function rows(t) { var o = f[t]; return o ? P.filter(function (p) { return o[p[0]]; }).map(function (p) { return [p[1], o[p[0]]]; }) : []; }
    return [{ id: 'madi', name: 'Past', te: 'الماضي', rows: rows('madi') }, { id: 'mudari', name: 'Present', te: 'المضارع', rows: rows('mudari') },
      { id: 'amr', name: 'Command', te: 'الأمر', rows: rows('amr') }, { id: 'mansub', name: 'After أَن and لَن (subjunctive)', te: 'المنصوب', rows: rows('mansub') }, { id: 'majzum', name: 'After لَم (jussive)', te: 'المجزوم', rows: rows('majzum') },
      { id: 'nonfinite', name: 'Other forms', te: 'صيغ أخرى', rows: [['verbal noun', v.ms]] }];
  } }, code: 'ar', latin: true, audioFile: 'audio.js', audioSuffix: '|msa', name: 'Arabic', bcp: 'ar', dir: 'rtl', app: 'arabiya', appName: 'Ṭalāqa', glob: 'AR', text: window.AR,
  accents: 'ء آ أ إ ا ب ت ث ج ح خ د ذ ر ز س ش ص ض ط ظ ع غ ف ق ك ل م ن ه ة و ؤ ي ئ ى ؟ ،'.split(' '), nearNote: 'Right, but look at the spelling',
  bare: function (s) { return window.AR.loose ? window.AR.loose(s) : window.AR.strip(s); },
  prefixes: function (k) { var out = []; [/^(?:و|ف)/, /^(?:ال)/, /^(?:وال|فال|بال|كال)/, /^(?:لل)/, /^(?:ب|ل|ك)/].forEach(function (r) { if (r.test(k) && k.replace(r, '').length > 1) out.push(k.replace(r, '')); }); [/(?:ي|ك|ه|ها|نا|كم|هم)$/].forEach(function (r) { if (r.test(k) && k.replace(r, '').length > 1) { out.push(k.replace(r, '')); out.push(k.replace(r, '') + 'ة'); if (/تي$|تك$|ته$|تها$|تنا$/.test(k)) out.push(k.replace(/ت(?:ي|ك|ه|ها|نا)$/, 'ة')); } }); return out; },
  path: function (p) { var t = { madi: 'past', mudari: 'present', mansub: 'after أن, لن, كي', majzum: 'after لم', amr: 'command' }[p[0]] || '', per = { ana: 'I', anta: 'you (man)', anti: 'you (woman)', huwa: 'he', hiya: 'she', nahnu: 'we', antum: 'you all', hum: 'they' }[p[1]] || ''; return t + (per ? ', ' + per : ''); },
  info: function (h) { var w = h.e.word, v = h.e.verb; return w ? [w.root ? 'root ' + w.root.split('').join(' ') : '', w.pl ? 'plural ' + w.pl : ''].filter(Boolean).join(', ') : v ? 'verb, form ' + ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'][v.form] : ''; },
  table: function (e, p) { var v = e.verb; if (!v || !v.f) return null; var t = p && v.f[p[0]] && typeof v.f[p[0]] === 'object' ? p[0] : 'mudari', f = v.f[t]; if (!f) return null; return { head: [{ madi: 'Past', mudari: 'Present' }[t] || t, ''], rows: [['ana', 'I'], ['anta', 'you (man)'], ['anti', 'you (woman)'], ['huwa', 'he'], ['hiya', 'she'], ['nahnu', 'we'], ['antum', 'you all'], ['hum', 'they']].filter(function (x) { return f[x[0]]; }).map(function (x) { return [x[1], f[x[0]]]; }) }; } });
/* ---- Latin letters. The sounds typed plainly are right: no macrons, dots, ʿ or ʾ, with or without the last vowels of words
 * (khalf al-bayt, khalfa l-bayt), al- before a sun letter, ou oo o for u, ai ei for ay. The full spelling is then shown. ---- */
(function () {
  var AR = window.AR, SCRIPT = /[ؠ-يٱ]/, ONE = { 'ʿ': "", 'ʾ': "", 'ḥ': 'h', 'ṣ': 's', 'ḍ': '(?:d|dh)', 'ṭ': 't', 'ẓ': '(?:z|dh|d)', 'j': '(?:j|g|dj)', 'q': 'q', 'y': '(?:y|i)', 'w': '(?:w|u|ou)' };
  var VOW = { a: '[ae]', i: '[ie]', u: '(?:ou|oo|u|o)', 'ā': '(?:aa|a|e)', 'ī': '(?:ii|iyy|iy|ee|i|e|y)', 'ū': '(?:uu|ou|oo|u|o)', 'ē': '(?:ee|ei|ai|e|i|ay)', 'ō': '(?:oo|ou|o|u|aw)', e: '[eia]', o: '(?:o|u|ou)' };
  var DI = { kh: '(?:kh|5|x)', gh: 'gh', sh: '(?:sh|ch)', th: 'th', dh: '(?:dh|th)' }, KEEP = /^(anta|anti|huwa|hiya)$/;
  var NAMES = { 'birīṭāniyā': 'britain|britania|britanya', 'līdz': 'leeds', 'lundun': 'london', 'lundunu': 'london', 'lunduna': 'london' };
  function latinOnly(s) { return /[a-z]/i.test(String(s).normalize('NFD')) && !SCRIPT.test(s); }
  /* what was typed, only its letters: 3 and 2 are the catches, 7 and 5 the h and the kh of text messages */
  function typed(s) { return String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/7/g, 'h').replace(/5/g, 'kh').replace(/[^a-z]/g, ''); }
  function low(s) { return String(s).normalize('NFC').toLowerCase().replace(/[^\p{L}ʿʾ \-]/gu, ' ').replace(/\s+/g, ' ').trim(); }
  /* one word of the full spelling as a pattern. o: {last: the last short vowel may go, hard: exact doubling} */
  function body(s) {
    var out = '', i = 0, c, d;
    while (i < s.length) {
      c = s[i]; d = s.slice(i, i + 2);
      if (/^(ay|aw)$/.test(d) && !/[aiuāīū]/.test(s[i + 2] || '')) { if (s[i + 2] === d[1]) { out += (d === 'ay' ? '(?:ayy|aiy|ay|ai|ei)' : '(?:aww|aw|au)'); i += 3; } else { out += d === 'ay' ? '(?:ay|ai|ei|ey)' : '(?:aw|au|ow|ou)'; i += 2; } continue; }
      if (/^iyy/.test(s.slice(i))) { out += '(?:iyy|iy|i|ey)'; i += 3; continue; }
      if (d === 'iy') { out += '(?:iy|ey|i|y)'; i += 2; continue; }
      if (d === 'uw') { out += '(?:uw|ow|ouw|u|o|w)'; i += 2; continue; }
      if (DI[d]) { if (s.slice(i + 2, i + 4) === d) { out += '(?:' + d + '|' + d[0] + d + ')?' + DI[d]; i += 4; } else { out += DI[d]; i += 2; } continue; }
      if (VOW[c]) { out += VOW[c]; i++; continue; }
      if (c === 'ʿ' || c === 'ʾ') { i++; if (s[i] === c) i++; continue; }
      if (/[\p{L}]/u.test(c)) { var r = ONE[c] != null ? ONE[c] : c; if (s[i + 1] === c) { out += r + r + '?'; i += 2; } else { out += r; i++; } continue; }
      i++;
    }
    return out;
  }
  /* how the Arabic word ends tells what may be left out: fem -a(tun) keeps its a, -un and -in and a short vowel may go, -an may be -a */
  function ending(t, E) {
    if (KEEP.test(t) || t.replace(/[^\p{L}]/gu, '').length <= 2) return body(t);
    if (NAMES[t]) return '(?:' + body(t) + '|' + NAMES[t] + ')';
    var k = E[t] || '', m;
    if (k === 'fem') { m = /^(.*a)(t[aiu]n?)?$/.exec(t); if (m) return body(m[1].slice(0, -1)) + '[ae](?:h|t' + (m[2] ? '|' + body(m[2]) : '') + ')?'; }
    if (k === 'un' && (m = /^(.{2,})[ui]n$/.exec(t))) return body(m[1]) + '(?:' + body(t.slice(-2)) + ')?';
    if (k === 'an' && (m = /^(.{2,})an$/.exec(t))) return body(m[1]) + '(?:[ae]n|aa?)';
    if (/[aiu]$/.test(t) && !/(?:ay|aw)$/.test(t)) return body(t.slice(0, -1)) + '(?:' + VOW[t.slice(-1)] + (/a$/.test(t) && !k ? 'h?' : '') + ')?';
    return body(t);
  }
  function word(tok, E) {
    var seg = tok.split('-'), out = '', i, s, n;
    for (i = 0; i < seg.length - 1; i++) {
      s = seg[i]; n = seg[i + 1] || ''; var c = s.replace(/^[ai]/, '');
      if (c === 'l' || s === 'al' || s === 'il') out += '(?:[aeiu]?l)';
      else if (c && n.indexOf(c) === 0 && /^(?:sh|th|dh|[tdrzsṣḍṭẓnl])$/.test(c)) out += '(?:[aeiu]?(?:' + body(c) + '|l)' + (c === 'l' ? '' : '|[aeiu](?=' + body(c) + '))') + (c === 'l' ? ')' : '');
      else out += body(s);
    }
    return out + ending(seg[seg.length - 1], E);
  }
  /* the spellings of an Arabic line: said with its stops, and word by word in full */
  function ends(x, E) {
    x.split(/[\s\/]+/).forEach(function (w) {
      w = w.replace(/[^ؠ-ٱ]/g, ''); if (!w) return; var full = low(AR.translit(w)), pause = low(AR.sentence(w)), k = /ة[ً-ْ]*$/.test(w) ? 'fem' : /[ٌٍ]$/.test(w) ? 'un' : /ً[اى]?$|ً$/.test(w) ? 'an' : 'v';
      [full, pause].forEach(function (f) { f = f.split(' ').pop().split('-').pop(); if (k === 'fem' || !E[f]) E[f] = k; });
    });
  }
  function forms(it) {
    var E = {}, out = [], A = [it.x].concat(it.alts || []).filter(Boolean);
    A.forEach(function (x) { if (SCRIPT.test(x)) ends(String(x), E); });
    [].concat(it.tr || []).forEach(function (t) { out.push({ s: t, x: it.x }); });
    A.forEach(function (x) {
      if (!SCRIPT.test(x)) { if (/[āīūḥṣḍṭẓʿʾ\-]/.test(x)) out.push({ s: x, x: it.x }); return; }
      if (!AR.hasMarks(x)) return; var flat = String(x).replace(/[.,;:!?()،؛؟…]/g, ' ').trim();
      out.push({ s: AR.sentence(x), x: x }); out.push({ s: AR.sentence(flat + ' يَا').replace(/ yā$/, ''), x: x }); out.push({ s: AR.sentence(flat), x: x });
    });
    out.forEach(function (f) { f.t = low(f.s).split(' ').filter(Boolean); f.re = f.t.map(function (t) { return word(t, E); }); });
    return out.filter(function (f) { return f.t.length; });
  }
  var RX = Object.create(null);
  function rx(p) { return RX[p] || (RX[p] = new RegExp('^(?:' + p + ')$')); }
  function pre(p) { p = '>' + p; return RX[p] || (RX[p] = new RegExp('^(?:' + p.slice(1) + ')')); }
  function bones(w) { return typed(w).replace(/(?:ou|oo|ai|ei|ee|[aeiouy])+/g, '').replace(/(.)\1+/g, '$1').replace(/^l(?=.{2})/, ''); }
  function near(a, b) { if (a === b) return 0; if (Math.abs(a.length - b.length) > 1) return 2; var i = 0; while (i < a.length && a[i] === b[i]) i++; return a.slice(i + 1) === b.slice(i + 1) || a.slice(i) === b.slice(i + 1) || a.slice(i + 1) === b.slice(i) ? 1 : 2; }
  function plainT(s) { return low(s).normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[ʿʾ]/g, ''); }
  /* what is different, said of what was typed */
  function why(given, F) {
    var g = low(given.replace(/[3'’‘`´]/g, '').replace(/7/g, 'h').replace(/5/g, 'kh')).split(' ').filter(Boolean), J = typed(given), best = null;
    F.forEach(function (f) {
      var k, m = null; for (k = f.re.length; k > 0; k--) { m = pre(f.re.slice(0, k).join('')).exec(J); if (m) { var at = m[0].length, n = 0, w = 0; while (w < g.length && n + typed(g[w]).length <= at) { n += typed(g[w]).length; w++; } if (n === at || w >= g.length) break; m = null; } }
      if (!k) w = 0; var hit = f.re.filter(function (r) { return g.some(function (x) { return rx(r).test(typed(x)); }); }).length;
      if (!best || k > best.k || k === best.k && hit > best.hit) best = { f: f, k: k, w: w || 0, hit: hit };
    });
    if (!best) return '';
    var f = best.f, uw = g[best.w], mt = f.t[best.k], ord = 'Look at “' + uw + '”: ';
    if (uw == null) return best.k ? 'Something is missing after “' + g[g.length - 1] + '”.' : 'Something is missing at the start.';
    if (mt == null) return ord.slice(0, -1) + ' it is not needed.';
    if (f.t.length > 1 && f.re.every(function (r) { return g.some(function (x) { return rx(r).test(typed(x)); }); }) && g.length === f.t.length) return 'The words are right, but not in this order.';
    var ut = typed(uw), mp = plainT(mt).replace(/[^a-z]/g, ''), art = /^(?:[ai]?l|[ai]?(sh|th|dh|[tdrzsṣḍṭẓn])(?=-\1))-/, mb = mt.replace(art, '');
    if (mb !== mt && rx(word(mb, {})).test(ut)) return 'The same word, with al- before it.';
    if (mb === mt && /^(?:al|el)/.test(ut) && rx(word(mt, {})).test(ut.slice(2))) return 'The same word, without al-.';
    if (/^an[td]?[ai]$|^[ae]nt$|^ent[aei]$|^inti$/.test(ut) && /^ant[ai]$/.test(mt)) return 'anta is to a man, anti is to a woman.';
    if (/^(?:huwa|hiya)$/.test(mt) && /^h[uoie]+[wy]?a?$/.test(ut)) return 'huwa is he, hiya is she.';
    if (/k[ai]$/.test(mp) && /k[aie]$/.test(ut) && bones(ut) === bones(mp)) return ord + '-ka is to a man, -ki is to a woman.';
    if (/^h[aio]d/.test(ut) && /^hādh/.test(mt) && !/dh|th/.test(ut)) return ord + 'the sound is dh, as the th in this.';
    var a = bones(ut), b = bones(mb);
    if (a && a === b) return (g.length > 1 ? ord + 'the' : 'The') + ' letters are right. Check the vowels and the end.';
    if (a && near(a, b) < 2 && Math.max(a.length, b.length) > 2) return (g.length > 1 ? ord + 'check' : 'Check') + ' the spelling.';
    if (g.length < f.t.length) { var j; for (j = best.k + 1; j < f.t.length; j++) if (rx(f.re[j]).test(ut)) return best.k ? 'Something is missing after “' + g[best.w - 1] + '”.' : 'Something is missing at the start.'; }
    return g.length < 2 ? 'Another word is wanted.' : 'The model has another word where you wrote “' + uw + '”. Yours may be right too.';
  }
  function note(given, f) {
    var show = f.s.replace(/[.!]+$/, ''), J = low(given), sun = /(?:^| )[ai]?(sh|th|dh|[tdrzsṣḍṭẓn])-(?=\1)/.exec(f.s.toLowerCase());
    var m = f.t.filter(function (t) { return /(?:k|t)[ai]$/.test(t) && typed(given).indexOf(plainT(t).replace(/[^a-z]/g, '')) < 0; })[0];
    if (sun && /(?:^|[ -])[ae]l[- ]?(?:sh|th|dh|[tdrzsn])/.test(J)) return 'Right. The l of al- is said as the sun letter: ' + show;
    if (m && /k[ai]$/.test(m)) return 'Right. The end shows who it is, -ka to a man and -ki to a woman: ' + show;
    return 'Right. The full spelling: ' + show;
  }
  /* ok: {ok, f}. it.tr (or a Latin model) says that Latin counts; a reply of a conversation has neither and always takes it */
  function allowed(it) { return !!(it.tr || !('tr' in it) || (it.alts || []).concat(it.x || []).some(function (a) { return a && latinOnly(a); })); }
  function match(given, it) { var J = typed(given), hit = null; forms(it).some(function (f) { if (J && rx(f.re.join('')).test(J)) { hit = f; return true; } return false; }); return hit; }
  function best(given, acc) {
    var out = null, hs = -1; (acc || []).forEach(function (x) { if (latinOnly(x)) return; if (out && out.m) return; if (match(given, { x: x })) { out = { x: x, m: 1 }; return; }
      var g = String(given).split(/\s+/).map(typed), F = forms({ x: x })[0]; if (!F) return; var h = F.re.filter(function (r) { return g.some(function (w) { return rx(r).test(w); }); }).length * 2 - F.re.length * 0.5; if (h > hs || !out) { hs = h; out = { x: x }; } });
    return out && out.x;
  }
  Desk.lang.latin = { only: latinOnly, match: match, forms: forms, why: why, typed: typed, best: best };

  Desk.lang.grade = (function (grade) { return function (given, it) {
    if (!latinOnly(given)) return grade(given, it);
    if (!allowed(it)) return { ok: false, near: false, note: 'Type it in Arabic letters. The letters are under the box.' };
    var g = grade(given, it), f = match(given, it); if (f && g.ok && low(given) === low(f.s)) return { ok: true, near: false, note: '' };
    if (f) return { ok: true, near: true, note: note(given, f) };
    if (g.ok) return g;
    return { ok: false, near: false, note: why(given, forms(it)) };
  }; })(Desk.lang.grade);

  /* the sound of a line: from the data of the course (sound.js looks there first), the dialect lines by hand, the rest from its marks */
  Desk.lang.sound = function (x) {
    x = String(x).replace(/_{2,}/g, ' ').trim(); var S = window.AR_DESK_SOUNDS || {}, n = AR.normalize(x); if (S[n]) return S[n];
    if (/ـ/.test(x)) return '';
    var ws = n.split(' '); if (ws.some(function (w) { return SCRIPT.test(w) && w.length > 2 && !AR.hasMarks(w); })) return '';
    return AR.sentence(x);
  };
  Desk.lang.letters = /^a1-0[123]-3$/;
  Desk.lang.keySounds = { 'ء': 'ʾ', 'آ': 'ʾā', 'أ': 'ʾa', 'إ': 'ʾi', 'ا': 'ā', 'ب': 'b', 'ت': 't', 'ث': 'th', 'ج': 'j', 'ح': 'ḥ', 'خ': 'kh', 'د': 'd', 'ذ': 'dh', 'ر': 'r', 'ز': 'z', 'س': 's', 'ش': 'sh', 'ص': 'ṣ', 'ض': 'ḍ', 'ط': 'ṭ', 'ظ': 'ẓ', 'ع': 'ʿ', 'غ': 'gh', 'ف': 'f', 'ق': 'q', 'ك': 'k', 'ل': 'l', 'م': 'm', 'ن': 'n', 'ه': 'h', 'ة': '-a', 'و': 'w ū', 'ؤ': 'ʾ', 'ي': 'y ī', 'ئ': 'ʾ', 'ى': '-ā' };
  Desk.lang.typeNote = 'Type Arabic letters or the Latin spelling. Lines, dots and the last vowels are never needed.';

  /* the writing lists and the replies of a conversation: a word they ask for may stand in plain Latin */
  if (Desk.check) Desk.check = (function (check) { return function (c, text) {
    var r = check(c, text); if (r.pass || !/[a-z]/i.test(text) || !(c.any || c.all)) return r;
    var ws = low(String(text).replace(/[3'’‘`´]/g, '').replace(/7/g, 'h').replace(/5/g, 'kh')).split(' ').filter(Boolean).map(typed);
    function has(w) { return forms({ x: w }).some(function (f) { var p = f.re.join(''), i, n; for (i = 0; i < ws.length; i++) for (n = 1; n <= f.t.length + 1 && i + n <= ws.length; n++) if (rx(p).test(ws.slice(i, i + n).join(''))) return true; return false; }); }
    if (c.type === 'contains' && c.any && c.any.some(has) || c.type === 'containsAll' && c.all && c.all.every(function (w) { return check({ type: 'contains', any: [w] }, text).pass || has(w); })) return { pass: true, detail: '' };
    return r;
  }; })(Desk.check);

  /* a word looked up by its sound: marhaba, shukran */
  Desk.lang.lookup = (function (look) { return function (q, opt) {
    return Promise.resolve(look(q, opt)).then(function (out) {
      if (!latinOnly(q) || String(q).trim().length < 3) return out; out = out || [];
      var S = (window.DESK_SEARCH || {}).words || [], J = typed(q), add = [];
      S.some(function (w) { if (SCRIPT.test(w[0]) && w[0].length < 30 && AR.hasMarks(w[0]) && !out.concat(add).some(function (o) { return o.x === w[0]; }) && w[0].split(/ \/ /).some(function (p) { return match(q, { x: p }); })) add.push({ x: w[0], en: w[1], info: 'From the course' }); return add.length > 3; });
      return add.concat(out);
    });
  }; })(Desk.lang.lookup);
})();
/* Most people type without hamza and with ه for ة: the writing lists, the replies of a scene and the
 * word by word comparison take that too. Only the typed exercises still name the slip.
 * In Latin: no marks over or under letters, o and ou are u, ai is ay. */
Desk.lang.fold = (function (fold) { return function (s) {
  s = fold(s); if (/[ؠ-ي]/.test(s)) return window.AR.loose(s);
  return s.normalize('NFD').replace(/[̀-ͯʿʾ'`]/g, '').replace(/ou|oo|o/g, 'u').replace(/ee/g, 'i').replace(/ai|ei/g, 'ay');
}; })(Desk.lang.fold);
/* a question is one with its mark, or with a question word */
Desk.lang.check = function (c, text) {
  if (c.type !== 'question') return { pass: true, detail: '' };
  var t = ' ' + Desk.lang.fold(text) + ' ';
  return { pass: /[?؟]/.test(text) || / (و?(هل|بكم|كم|اين|متي|كيف|لماذا|ماذا)|hali?|bi-?kami?|kami?|ayna|mat[aā]|kayfa|lim[aā]dh[aā]|m[aā]dh[aā]) /.test(t), detail: '' };
};
