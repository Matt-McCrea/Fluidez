/* DESK Greek adapter (Áptaista). Desk.lite over the phone app's data (ellinika/data: verbs, words, nouns) and its text rules (ellinika/js/el-text.js).
   Greek writes its tonos, so nothing fades: every line is shown as written. A missing or misplaced tonos is a near miss, unless it spells another word.
   Latin keys type Greek letters as a Greek keyboard puts them (a α, b β, ... q ;, ; before a vowel the tonos), so the real layout is learnt. */
var EL_P = ['εγώ', 'εσύ', 'αυτός, αυτή, αυτό', 'εμείς', 'εσείς', 'αυτοί, αυτές, αυτά'];
/* the definite article by gender: [singular, plural] x [nominative, accusative, genitive, vocative] */
var EL_ART = { m: [['ο', 'τον', 'του', ''], ['οι', 'τους', 'των', '']], f: [['η', 'την', 'της', ''], ['οι', 'τις', 'των', '']], n: [['το', 'το', 'του', ''], ['τα', 'τα', 'των', '']] };
Desk.lang = Desk.lite({ conj: { tenses: function (v) {
    function arr(a, f) { return a && a.some(Boolean) ? EL_P.map(function (p, i) { return [p, a[i] ? (f ? f(a[i], i) : a[i]) : '']; }) : []; }
    function withInf(aux) { return v.inf ? aux.map(function (a, i) { return [EL_P[i], a + ' ' + v.inf]; }) : []; }
    var mp = v.mp || {}, imC = v.impC || [], imS = v.impS || [], hasMp = !!v.mp;
    var out = [
      { id: 'pres', name: 'Present', te: 'ενεστώτας', rows: arr(v.pres) },
      { id: 'aor', name: 'Simple past', te: 'αόριστος', rows: arr(v.aor) },
      { id: 'impf', name: 'Past continuous (imperfect)', te: 'παρατατικός', rows: arr(v.impf) },
      { id: 'futc', name: 'Future continuous (θα + present)', te: 'εξακολουθητικός μέλλοντας', rows: arr(v.pres, function (f) { return 'θα ' + f; }) },
      { id: 'futs', name: 'Future simple (θα + dependent)', te: 'στιγμιαίος μέλλοντας', rows: arr(v.dep, function (f) { return 'θα ' + f; }) },
      { id: 'subj', name: 'να forms (continuous and dependent)', te: 'υποτακτική', rows: v.pres && v.dep ? EL_P.map(function (p, i) { return [p, [v.pres[i] && 'να ' + v.pres[i], v.dep[i] && 'να ' + v.dep[i]].filter(Boolean).join(', ')]; }) : [] },
      { id: 'imp', name: 'Commands (continuous, simple)', te: 'προστακτική', rows: [['εσύ, continuous', imC[0]], ['εσείς, continuous', imC[1]], ['εσύ, simple', imS[0]], ['εσείς, simple', imS[1]]] },
      { id: 'perf', name: 'Perfect (έχω + the perfect form)', te: 'παρακείμενος', rows: withInf(['έχω', 'έχεις', 'έχει', 'έχουμε', 'έχετε', 'έχουν']) },
      { id: 'plup', name: 'Pluperfect (είχα + the perfect form)', te: 'υπερσυντέλικος', rows: withInf(['είχα', 'είχες', 'είχε', 'είχαμε', 'είχατε', 'είχαν']) }
    ];
    if (hasMp) out.push(
      { id: 'mp-pres', name: 'Medio-passive present', te: 'παθητική φωνή, ενεστώτας', rows: arr(mp.pres) },
      { id: 'mp-impf', name: 'Medio-passive past continuous', te: 'παθητική φωνή, παρατατικός', rows: arr(mp.impf) },
      { id: 'mp-aor', name: 'Medio-passive simple past', te: 'παθητική φωνή, αόριστος', rows: arr(mp.aor) },
      { id: 'mp-subj', name: 'Medio-passive dependent (after θα and να)', te: 'παθητική φωνή, υποτακτική', rows: arr(mp.dep) },
      { id: 'mp-imp', name: 'Medio-passive command', te: 'παθητική φωνή, προστακτική', rows: [['εσύ', (mp.imp || [])[0]], ['εσείς', (mp.imp || [])[1]]] });
    out.push({ id: 'other', name: 'Other forms (perfect form, gerund, participle)', te: 'απαρέμφατο, μετοχές', rows: [['perfect form (after έχω and είχα: απαρέμφατο)', v.inf], ['gerund (ενεργητική μετοχή)', v.ger], ['participle (passive, -μένος)', v.ppp]] });
    return out;
  } }, code: 'el', audioFile: 'audio.js', audioBase: 'https://matt-mccrea.github.io/fluidez-audio-el/', phoneAudio: 'https://matt-mccrea.github.io/fluidez-audio-el/phone/',
  /* "Α α" is heard as its name; "γάλα (ghála), milk; γυναίκα (yinéka), woman" as γάλα, γυναίκα; a bare ending or letter pair has no button */
  sayAs: function (x) {
    var t = String(x || '').trim(), N = { 'α': 'άλφα', 'β': 'βήτα', 'γ': 'γάμα', 'δ': 'δέλτα', 'ε': 'έψιλον', 'ζ': 'ζήτα', 'η': 'ήτα', 'θ': 'θήτα', 'ι': 'γιώτα', 'κ': 'κάπα', 'λ': 'λάμδα', 'μ': 'μι', 'ν': 'νι', 'ξ': 'ξι', 'ο': 'όμικρον', 'π': 'πι', 'ρ': 'ρο', 'σ': 'σίγμα', 'τ': 'ταυ', 'υ': 'ύψιλον', 'φ': 'φι', 'χ': 'χι', 'ψ': 'ψι', 'ω': 'ωμέγα' };
    var m = /^([Α-Ω]) ([α-ω])( ς)?$/.exec(t); if (m) return N[m[2]] || '';
    if (/[a-z]{2}/i.test(t)) t = t.split(';').map(function (p) { var g = p.replace(/\([^)]*\)/g, '').replace(/,?\s*[a-z][a-z ,'’]*$/i, '').trim(); return /[a-z]/i.test(g) ? '' : g; }).filter(Boolean).join(', ').replace(/\s+,/g, ',');
    if (/^-|^[α-ω]{1,2}$/.test(t) && !/^(ο|η|οι|να|θα|αν|με|σε|τι|πώ|πω|δω|ως|μα|πού|πια)$/.test(t)) return '';
    return t;
  }, audioSuffix: '|el', name: 'Greek', bcp: 'el-GR', app: 'ellinika', appName: 'Áptaista', glob: 'EL', text: window.EL, data: ['verbs.js', 'words.js', 'nouns.js'], arrayForms: true, bandFirst: true,
  accents: 'άέήίόύώΐΰϊϋαβγδεζηθικλμνξοπρστυφχψως'.split(''), nearNote: 'Right, but look at the accent',
  /* the bare letters: no tonos, no diaeresis, lower case, every sigma as σ */
  bare: function (s) { return String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').normalize('NFC').toLowerCase().replace(/ς/g, 'σ'); },
  forms: function (v) { return { pres: v.pres, impf: v.impf, aor: v.aor, dep: v.dep, impC: v.impC, impS: v.impS, inf: v.inf, ger: v.ger, ppp: v.ppp, mp: v.mp, alt: v.alt, la: v.la }; },
  path: function (p, e) {
    var P = ['for I', 'for you', 'for he, she or it', 'for we', 'for you, plural or polite', 'for they'], N = { pres: 'present', impf: 'past continuous', aor: 'simple past', dep: 'dependent (after θα and να)', impC: 'command, continuous', impS: 'command, simple', inf: 'perfect form (after έχω)', ger: 'gerund', ppp: 'participle', la: 'other spelling' };
    var CASE = ['nominative', 'accusative', 'genitive', 'vocative'], G = { m: 'masculine', f: 'feminine', n: 'neuter' };
    if (p[0] === 'sg' || p[0] === 'pl') return CASE[p[1]] + (p[0] === 'pl' ? ' plural' : '');
    if (p[0] === 'adj') return G[p[1]] + ' ' + (p[2] === 'pl' ? 'plural ' : '') + CASE[p[3]];
    if (p[0] === 'alt') { var m = String(p[1]).split('.'), mp = m[0] === 'mp'; if (mp) m.shift(); return (mp ? 'medio-passive ' : '') + (N[m[0]] || m[0]) + (m[1] != null ? ', ' + P[m[1]] : '') + ', other form'; }
    if (p[0] === 'mp') return 'medio-passive ' + ({ pres: 'present', impf: 'past continuous', aor: 'simple past', dep: 'dependent', imp: 'command' }[p[1]] || '') + (typeof p[2] === 'number' && p[1] !== 'imp' ? ', ' + P[p[2]] : '');
    return (N[p[0]] || '') + (typeof p[1] === 'number' && p[0] !== 'impC' && p[0] !== 'impS' ? ', ' + P[p[1]] : '');
  },
  info: function (h) {
    var e = h.e, w = e.word, v = e.verb;
    if (w) { if (w.pos === 'noun') return ({ m: 'masculine', f: 'feminine', n: 'neuter' }[w.g] || 'noun') + ' noun'; return ({ adj: 'adjective', adv: 'adverb', pron: 'pronoun', prep: 'preposition', conj: 'conjunction', num: 'number', art: 'article', intj: 'interjection', part: 'particle' })[w.pos] || ''; }
    if (v) return 'verb' + (v.dpn ? ' (passive form, active meaning)' : '') + (v.la ? ', also ' + v.la[0] : '');
    return '';
  },
  table: function (e) {
    var N = window.EL_NOUNS || {}, n = e.word && N[e.word.el]; if (!n || !n.sg) return null;
    /* every noun with its article, as the course teaches it (the vocative has none) */
    var A = EL_ART[n.g || e.word.g] || null;
    function w(a, f) { return f ? (a ? a + ' ' + f : f) : ''; }
    return { head: ['', 'one', 'many'], rows: ['nominative', 'accusative', 'genitive', 'vocative'].map(function (c, i) { return [c, w(A && A[0][i], (n.sg || [])[i]), w(A && A[1][i], (n.pl || [])[i])]; }) };
  },
  extra: function (idx, add) {
    var N = window.EL_NOUNS || {}, A = window.EL_ADJ || {}, en = {}, an = {};
    idx.list.forEach(function (e) { if (e.word && e.word.pos === 'noun') en[e.x] = e; else if (e.word && e.word.pos === 'adj') an[String(e.x).split(',')[0]] = e; });
    Object.keys(N).forEach(function (k) { var e = en[k]; if (!e) return; ['sg', 'pl'].forEach(function (n) { (N[k][n] || []).forEach(function (f, i) { add(f, { e: e, path: [n, i] }); }); }); });
    Object.keys(A).forEach(function (k) { var e = an[k]; if (!e) return; ['m', 'f', 'n'].forEach(function (g) { ['sg', 'pl'].forEach(function (n) { ((A[k][g] || {})[n] || []).forEach(function (f, i) { add(f, { e: e, path: ['adj', g, n, i] }); }); }); }); });
  } });

(function () {
  'use strict';
  var EL = window.EL, L = Desk.lang;
  /* ---- Latin keys as a Greek keyboard puts the letters (docs/greek/PLAN.md, Decided: Latin typing) ---- */
  var KEY = { a: 'α', b: 'β', c: 'ψ', d: 'δ', e: 'ε', f: 'φ', g: 'γ', h: 'η', i: 'ι', j: 'ξ', k: 'κ', l: 'λ', m: 'μ', n: 'ν', o: 'ο', p: 'π', q: ';', r: 'ρ', s: 'σ', t: 'τ', u: 'θ', v: 'ω', w: 'ς', x: 'χ', y: 'υ', z: 'ζ' };
  var UP = { w: 'Σ' }, VOWEL = 'αεηιουω';
  function pick(c) { var lo = c.toLowerCase(), g = KEY[lo]; if (!g) return null; return c === lo ? g : UP[lo] || g.toUpperCase(); }
  function isVowel(g) { return !!g && VOWEL.indexOf(g.toLowerCase()) >= 0; }
  /* a whole string typed on Latin keys: ; before a vowel is the tonos, : before ι or υ the diaeresis */
  function toGreek(s) {
    s = String(s); var out = '', i, c, g, nx;
    for (i = 0; i < s.length; i++) {
      c = s.charAt(i); nx = pick(s.charAt(i + 1) || '');
      if (c === ';' && isVowel(nx)) { out += (nx + '́').normalize('NFC'); i++; continue; }
      if (c === ':' && nx && /[ιυ]/i.test(nx)) { out += (nx + '̈').normalize('NFC'); i++; continue; }
      g = pick(c); out += g == null ? c : g;
    }
    return EL.finalSigma(out);
  }
  function latinOnly(s) { return /[a-z]/i.test(String(s)) && !/[Ͱ-Ͽἀ-῿]/.test(s); }
  function hasGreek(x) { return /[Ͱ-Ͽἀ-῿]/.test(x || ''); }
  L.toGreek = toGreek;
  /* a noun with its article (το νερό), for search results and look-up heads; other words as they are */
  L.withArticle = function (x, w) { var g = w && w.pos === 'noun' && (w.g || ((window.EL_NOUNS || {})[x] || {}).g), a = g && EL_ART[g]; return a && !/^(ο|η|το|οι|τα) /.test(x) ? a[0][0] + ' ' + x : x; };
  /* a Latin-only answer is read as the Greek those keys make (pasted, or from a field that did not convert); the Greek is shown in the note */
  L.grade = (function (grade) { return function (given, it) {
    var acc = [it.x].concat(it.alts || []).filter(Boolean);
    if (!latinOnly(given) || !acc.some(hasGreek)) return grade(given, it);
    var g = toGreek(given), r = grade(g, it);
    return r.ok ? { ok: true, near: true, keys: true, note: Desk.dot('Right. In Greek letters: ' + g) } : { ok: false, near: false, note: 'Type it in Greek letters. The keys give them as a Greek keyboard would: a is α, b is β, q is ; and ; before a vowel is the accent.' };
  }; })(L.grade);
  /* near and wrong: say exactly what the accent or the spelling is (EL.note), where the answer is a Greek line */
  L.grade = (function (grade) { return function (given, it) {
    var r = grade(given, it), acc = [it.x].concat(it.alts || []).filter(hasGreek);
    if (!acc.length || !hasGreek(given)) return r;
    /* the folded comparison drops every accent, so πότε / ποτέ would pass: the accent that makes another word is wrong */
    if (r.ok && !r.near) { if (acc.some(function (a) { return EL.loose(a) === EL.loose(given); }) && EL.check(given, acc) === 'wrong') r = { ok: false, near: false, note: '' }; else return r; }
    var best = acc.filter(function (a) { return EL.loose(a) === EL.loose(given); })[0] || acc[0], n = '';
    try { n = EL.note(given, best); } catch (e) { n = ''; }
    if (r.ok && r.near) { if (EL.check(given, acc) === 'wrong') return { ok: false, near: false, note: Desk.dot(n || 'Look at the accent: that is another word') }; return n ? { ok: true, near: true, note: n } : r; }
    return !r.note && n ? { ok: false, near: false, note: n } : r;
  }; })(L.grade);
  /* a gap inside a word (μ___ρα, μηχαν___) is graded as the whole word: μηχανη for μηχανή is a missing accent, not the article η */
  function inWord(it) { var m = /([\p{L}\p{M}]*)_{3,}([\p{L}\p{M}]*)/u.exec(String(it && it.q || '')); return m && (m[1] || m[2]) ? function (x) { return m[1] + String(x).trim() + m[2]; } : null; }
  L.grade = (function (grade) { return function (given, it) {
    var w = inWord(it); if (!w || !hasGreek(given) || /\s/.test(String(given).trim())) return grade(given, it);
    return grade(w(given), Object.assign({}, it, { x: w(it.x), alts: (it.alts || []).map(w), q: '' }));
  }; })(L.grade);
  /* a missing or misplaced accent is a near miss: amber, and typed again (Desk.grade) */
  L.nearRetry = true;
  /* the reading in Latin letters under Greek lines in A1 units 1 to 4 (core/sound.js), where a line has no tr of its own */
  L.sound = function (x) { var t = EL.translit(String(x).replace(/_{2,}/g, ' ').trim()); return hasGreek(t) ? '' : t; };
  /* the letters bar: the diaeresis vowels from B1; never on a box where English is typed */
  L.rareAccents = ['ΐ', 'ΰ', 'ϊ', 'ϋ']; L.rareFrom = 'B1'; L.barFloat = true;
  function english(f) { return f.type === 'search' || !!f.dataset.nobar || f.lang === 'en' || /^(A verb|Search)/.test(f.getAttribute('aria-label') || '') || (f.dataset.exp != null && !hasGreek(f.dataset.exp)); }
  L.noBar = english;
  /* a name follows these words (Με λένε Άννα): in a conversation the learner's own name stands there, in Greek or Latin letters */
  L.nameAnchor = /^(λενε|λεγομαι|ονομαζομαι)$/;
  /* the side column: always a heading and a Close; the header button one name (core/dock.js) */
  L.dockTidy = true;
  /* Verbs: a search that finds nothing (core/verbs.js); Greek has no infinitive */
  L.verbHint = 'Try the I form (γράφω) or the English.';
  /* speaker labels start with a capital (Κυρία Κική), in stories and texts (core/pages.js) */
  L.capSpeaker = true;
  /* a1-01 There and back needs letters Letters 2 teaches: it waits for that lesson (core/pages.js gate) */
  L.opensAfter = { 'a1-01-b1': 'a1-02-l1' };
  /* the key map: shown in the first lesson and behind Keys by the letters, with a Greek keys switch (core.js) */
  L.keyMap = { name: 'Greek keys', keys: KEY, notes: [[';', 'then a vowel types the accent: ; then a gives ά'], [':', 'then i or y types the two dots: : then i gives ϊ'], ['w', 'types ς, the s at the end of a word. An s at the end turns into ς by itself'], ['q', 'types ; which is the Greek question mark']] };
  /* search: a word typed by its sound (nero, kalimera, efharisto) finds the Greek; the headword itself first; a word once */
  function rom(s) { return String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z ]+/g, '').replace(/kh|ch/g, 'h').replace(/dh/g, 'd').replace(/gh/g, 'g').replace(/ph/g, 'f').replace(/ou/g, 'u').replace(/y/g, 'i').replace(/w/g, 'o').replace(/ks/g, 'x').replace(/(.)\1/g, '$1').trim(); }
  var ART = /^(ο|η|το|οι|τα|τη|την|τον|ένας|μία|μια|ένα) /;
  function head(x) { return EL.strip(String(x).replace(/\s*\([^)]*\)/g, ' ')).replace(ART, '').trim(); }
  var romIdx = null;
  function romFind(q) {
    if (!romIdx) { romIdx = Object.create(null); var S = window.DESK_SEARCH, add = function (x) { if (!x || !hasGreek(x)) return; var k = rom(EL.translit(head(x))); if (k && !romIdx[k]) romIdx[k] = String(x).replace(/\s*\([^)]*\)/g, '').trim(); }; (window.EL_WORDS || []).forEach(function (w) { add(w.el); }); (window.EL_VERBS || []).forEach(function (v) { add(v.v || v.inf); }); ((S && S.words) || []).forEach(function (w) { add(w[0]); }); }
    return romIdx[rom(q)] || '';
  }
  L.lookup = (function (look) { return function (q, opt) {
    q = String(q || '').trim();
    var g = latinOnly(q) && !/ /.test(q) ? Promise.all([L.ready && L.ready(), Desk.search && Desk.search.load ? Desk.search.load() : 0]).then(function () { return romFind(q); }, function () { return ''; }) : Promise.resolve('');
    return g.then(function (gr) {
      return Promise.all([look(q, opt), gr ? look(gr, opt) : []]).then(function (rs) {
        var out = (rs[1] || []).concat(rs[0] || []), seen = Object.create(null), keep = [], k0 = gr ? head(gr) : head(q), en = q.toLowerCase();
        out.forEach(function (e) {
          var k = head(e.x), o = seen[k]; if (!o) { seen[k] = e; keep.push(e); return; }
          var lab = ART.test(o.x) ? o.x : e.x; if (/^From /.test(o.info || '') && !/^From /.test(e.info || '')) { keep[keep.indexOf(o)] = seen[k] = o = Object.assign({}, e); } if (ART.test(lab)) o.x = lab;   /* a word once: with its article, and its card where there is one */
        });
        function exact(e) { return head(e.x) === k0 || String(e.en || '').toLowerCase().split(/[;,(]/)[0].replace(/^(to|a|an|the) /, '').trim() === en.replace(/^(to|a|an|the) /, ''); }
        return keep.filter(exact).concat(keep.filter(function (e) { return !exact(e); }));
      });
    });
  }; })(L.lookup);
  L.typeNote = 'Type Greek letters. With a Latin keyboard the keys give the letters of a Greek keyboard: a is α, b is β, q is ;, and ; before a vowel puts on the accent.';

  /* live: in an answer box a Latin key types the Greek letter. Off where English is typed (searches), and for a learner whose keyboard already types Greek. */
  var native = false, pend = new WeakMap();
  function put(f, t) { var s = f.selectionStart, e = f.selectionEnd; f.value = f.value.slice(0, s) + t + f.value.slice(e); f.selectionStart = f.selectionEnd = s + t.length; f.dispatchEvent(new Event('input', { bubbles: true })); }
  function final(f) { var v = f.value, w = EL.finalSigma(v); if (w !== v) { var s = f.selectionStart; f.value = w; f.selectionStart = f.selectionEnd = s; } }
  var make = Desk.input;
  if (typeof make === 'function') Desk.input = function (opts) {
    var f = make(opts);
    f.addEventListener('keydown', function (e) {
      if (native || e.ctrlKey || e.metaKey || e.altKey || e.isComposing || english(f) || (Desk.keysOn && !Desk.keysOn())) return;   /* English boxes, and the Greek keys switched off (a foreign name in Latin letters), keep the Latin keys */
      var k = e.key; if (!k || k.length !== 1) return;
      if (/[Ͱ-Ͽ]/.test(k)) { native = true; return; }
      var p = pend.get(f); pend.delete(f);
      if (k === ';' || k === ':') { e.preventDefault(); pend.set(f, k); return; }
      var g = pick(k);
      if (p && g && (p === ';' ? isVowel(g) : /[ιυ]/i.test(g))) { e.preventDefault(); put(f, (g + (p === ';' ? '́' : '̈')).normalize('NFC')); return; }
      if (g != null) { e.preventDefault(); put(f, g); return; }
      if (p) put(f, p);
      if (!/[\p{L}\p{N}]/u.test(k)) final(f);   /* a space or a mark after σ: it was the end of the word, ς */
    });
    f.addEventListener('blur', function () { final(f); });
    return f;
  };
})();
