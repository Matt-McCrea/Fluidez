/* DESK Irish adapter */
Desk.lang = Desk.lite({ data: ['verbs.js', 'words.js', '../../desk/ga/data-verbs.js'], conj: { tenses: function (v) { var t = window.GAVerbTables(v, (window.GA_VERBS_MORE || {})[v.v], window.GA); Desk.lang._alts = window.GAVerbTables.alts; return t; } },
  /* look-up and the verb search know every form with the start it has in a sentence (bhí, raibh, d'ól, bhfaca) */
  extra: function (idx, add) { idx.list.forEach(function (e) { if (e.verb) window.GAVerbTables.forms(e.verb, window.GA).forEach(function (x) { add(x[0], { e: e, path: [x[1]] }); }); }); },
 code: 'ga', name: 'Irish', bcp: 'ga-IE', app: 'gaeilge', appName: 'Líofa', glob: 'GA', text: window.GA,
  accents: ['á', 'é', 'í', 'ó', 'ú', 'Á', 'É', 'Í', 'Ó', 'Ú'], nearNote: 'Right, but look at the long marks',
  wordRe: /[\p{L}\p{M}]+(?:[-'’][\p{L}\p{M}]+)*/gu,
  prefixes: function (k) { var out = []; try { var d = window.GA.demutate(k); (Array.isArray(d) ? d : [d]).forEach(function (x) { if (x && x !== k) out.push(x); }); } catch (e) {} return out; },
  path: function (p) { return { lait: 'present', gnathlait: 'present habitual', caite: 'past', fhaist: 'future', coinn: 'conditional', gnath: 'past habitual', ord: 'command' }[p[0]] || ''; },
  info: function (h) { var w = h.e.word; return w ? [w.g === 'm' ? 'masculine' : w.g === 'f' ? 'feminine' : '', w.pl ? 'plural ' + w.pl : '', w.gs ? 'genitive ' + w.gs : ''].filter(Boolean).join(', ') : h.e.verb ? 'verb' + (h.e.verb.vn ? ', ag ' + h.e.verb.vn : '') : ''; },
  table: function (e, p) { var v = e.verb; if (!v || !v.f) return null; var t = p && v.f[p[0]] && p[0] !== 'ord' ? p[0] : 'lait', T = window.GAVerbTables(v, null, window.GA).filter(function (x) { return x.id === t; })[0]; return T ? { head: [T.name, ''], rows: T.rows.slice(0, 7).map(function (r) { return [r[0], r[1]]; }) } : null; },
  levels: { A1: 'You know little or nothing. You will learn to introduce yourself, say what you have and like, and what you do, did and will do.',
    A2: 'You can say what you do, did and will do in short sentences. You will learn to say what you think and what other people say, to compare, count, describe and plan, and to say what you would like.',
    B1: 'You can manage everyday conversation. You will learn the genitive, would and used to, reported speech, and how to explain, advise and tell a story.',
    B2: 'You can talk and write about most everyday things. You will learn to argue, report and write formally, with the rest of the genitive, of is, and of the dialects.' },
  base: function (w) { try { return window.GA.demutate(w); } catch (e) { return w; } },
  proofNote: 'the starts of words (séimhiú and urú), is and tá, go and the verb after it, some verb forms, days, numbers, some genitives, the mistakes each lesson warns of, and in A1 and A2 words the course does not have',
  proof: function (text) { return Desk.script('data-rooms.js').then(function () { if (!Desk.lang._proof) Desk.lang._proof = window.GAProof.make({ nouns: window.GA_ROOMS.nouns.trim().split('\n').map(function (l) { return l.split('|'); }), verbs: window.GA_VERBS, words: window.GA_WORDS, watch: window.GA_ROOMS.watch, forms: window.GA_ROOMS.forms });
    /* in A1 and A2 a word the course does not have is asked about (spelling) */
    var c = Desk.currentChapter && Desk.currentChapter(), band = c && c.band || (/^#\/ch\/(a[12])/i.test((window.location || {}).hash || '') ? 'A' : ''); return Desk.lang._proof(text, { spell: /^A/i.test(band || '') }); }); } });

/* Grading: forms of other dialects, and other words for the same thing, are right, with a note (dialect.js). On a verb page the pronoun may be written too. */
(function () {
  var L = Desk.lang, g0 = L.grade, match = null, seenV = null, T = window.GA;
  /* the verbs (for bhíos, chuaigh muid) must be there before the first mark: loaded as soon as a page with exercises opens or a box is entered */
  function early() { if (!window.GA_VERBS && L.ready) L.ready().catch(function () {}); if (!window.GA_ROOMS && Desk.script) Desk.script('data-rooms.js').catch(function () {}); }
  function route() { if (/^#\/(ch|review|verbs|test|level|back)\b/.test((window.location || {}).hash || '')) early(); }
  try { document.addEventListener('focusin', early); window.addEventListener('hashchange', route); route(); } catch (e) {}
  function matcher() { var V = window.GA_VERBS || null; if (!match || seenV !== V) { seenV = V; match = window.GADialect.make({ verbs: V || [], GA: T }); early(); } return match; }
  function hash() { return (window.location || {}).hash || ''; }
  function flat(s) { return T.fold(s).replace(/(^| )ró (?=[^ ])/g, '$1ró').replace(/-/g, ''); }
  function raw(s) { return T.fold(s).split(' '); }

  /* ---- two words that differ only in the long mark (fear, féar): the wrong one is wrong, not a slip of the mark ---- */
  var PAIRS = 'fear man|féar grass|sean old|seán the name|ait strange|áit place|solas light|sólás comfort|seo this|seó show|páiste child|paiste patch|céad hundred|cead permission|mála bag|mala eyebrow|bríste trousers|briste broken|cainteach talkative|cáinteach critical|leite porridge|léite read|bradán salmon|brádán drizzle|léacht lecture|leacht liquid|cás case|cas turn|bruite boiled|brúite pressed|seal a while|seál shawl|feasta from now on|féasta feast|leas welfare|léas ray|leamh dull|léamh reading|cúr foam|cur putting|rós rose|ros headland|séid blow|seid shed|tairg offer|táirg produce|éirim gist|éirím I get up|ban women|bán white|leann ale|léann learning|coir crime|cóir just|arsa said|ársa ancient'.split('|').map(function (x) { return [x.split(' ')[0], x.slice(x.indexOf(' ') + 1)]; });
  var SMALL = 'ar on|ár our|mo my|mó bigger|na the|ná than, nor|do to, your|dó to him|di to her|dí of a drink|i in|í her|sin that|sín stretch'.split('|').map(function (x) { return [x.split(' ')[0], x.slice(x.indexOf(' ') + 1)]; });
  function find(l, w) { return l.filter(function (p) { return p[0] === w; })[0]; }
  function otherWord(given, acc) {
    var g = raw(given), best = null, name = /[^.?!] S[eé]an\b/.test(given);   /* Sean, with its capital, can only be the name */
    acc.forEach(function (x) { var a = raw(x); if (a.length !== g.length || T.bare(a.join(' ')) !== T.bare(g.join(' '))) return; var d = []; a.forEach(function (w, i) { if (w !== g[i]) d.push(i); }); if (!best || d.length < best.d.length) best = { a: a, d: d }; });
    if (!best) return '';
    var hit = null;
    best.d.some(function (i) {
      var w = T.demutate(g[i]), x = T.demutate(best.a[i]), l = find(PAIRS, w) && find(PAIRS, x) ? PAIRS : best.d.length === 1 && find(SMALL, g[i]) && find(SMALL, best.a[i]) ? SMALL : null;
      if (!l || w === x || name && w === 'sean') return false; hit = [g[i], (find(l, w) || find(l, g[i]))[1]]; return true;
    });
    return hit ? 'Look at the long marks: “' + hit[0] + '” is another word (' + hit[1] + ').' : '';
  }

  /* ---- a job or a kind of person: Tá sé ina chócaire and Cócaire atá ann say what Is cócaire é says ---- */
  var WHO = { 'mé': ['mé', 'i mo ', 'l'], 'tú': ['tú', 'i do ', 'l'], 'thú': ['tú', 'i do ', 'l'], 'é': ['sé', 'ina ', 'l'], 'í': ['sí', 'ina ', 'h'], muid: ['muid', 'inár ', 'e'], sinn: ['muid', 'inár ', 'e'], sibh: ['sibh', 'in bhur ', 'e'], iad: ['siad', 'ina ', 'e'] };
  var TA = { is: 'tá ', 'ní': 'níl ', an: 'an bhfuil ', nach: 'nach bhfuil ' };
  function change(n, k) { return k === 'l' ? T.lenite(n) : k === 'e' ? T.eclipse(n) : T.hPrefix(n); }
  function otherWays(s, en) {
    var f = T.fold(s), m = /^(is|ní|an|nach) ((?!as |le |é |í |iad |mise |tusa |mé |féidir |maith |breá |fearr )[^ ].*?) (mé|tú|thú|é|í|muid|sinn|sibh|iad)( [^ ].*)?$/.exec(f), out = [];
    if (!m) return out;
    if (m[4]) { if (!/^ [A-ZÁÉÍÓÚ]/.test(String(s).slice(String(s).toLowerCase().lastIndexOf(m[4].trim()) - 1)) || !/^(é|í)$/.test(m[3])) return out; out.push(TA[m[1]] + m[4].trim() + ' ' + WHO[m[3]][1] + change(m[2], WHO[m[3]][2])); return out; }
    if (/\b(I|he|she|you|we|they|who)\b/i.test(en || '') && !/\bit\b/i.test(en || '')) { var w = WHO[m[3]]; out.push(TA[m[1]] + w[0] + ' ' + w[1] + change(m[2], w[2])); }
    if (m[1] === 'is' && /^(é|í|iad)$/.test(m[3])) out.push(m[2] + ' atá ann');
    return out;
  }
  function copula(given, acc, en) {
    var hit = '';
    acc.some(function (x) {
      var ss = String(x).split(/(?<=[.?!])\s+/), all = [['', false]]; if (ss.length > 3) return false;
      ss.forEach(function (s) { var alt = otherWays(s, en), next = []; all.forEach(function (p) { next.push([p[0] + ' ' + s, p[1]]); alt.forEach(function (o) { next.push([p[0] + ' ' + o, true]); }); }); all = next; });
      return all.some(function (p) { if (p[1] && T.check(given, [p[0]]) !== 'wrong') { hit = x; return true; } return false; });
    });
    return hit;
  }

  /* ---- what is known to be wrong is said, so that nothing is called "may be right": the right words with another start ---- */
  function starts(given, acc) {
    var g = raw(given), out = null, rw = String(given).replace(/[.,;:!?]/g, ' ').trim().split(/\s+/);
    acc.forEach(function (x) {
      var a = raw(x), bad = []; if (a.length !== g.length) return;
      for (var i = 0; i < a.length; i++) if (a[i] !== g[i]) { if (T.bare(T.demutate(a[i])) !== T.bare(T.demutate(g[i]))) return; if (T.bare(a[i]) !== T.bare(g[i])) bad.push(rw.length === g.length ? rw[i].replace(/^[“"']+|[”"']+$/g, '') : g[i]); }
      var cg = raw(T.central(given)[0] || given); if (cg.length === a.length) bad = bad.filter(function (w) { var k = rw.indexOf(w) >= 0 ? rw.indexOf(w) : g.indexOf(w); return !(k >= 0 && cg[k] === a[k] && g[k] !== cg[k]); });
      if (bad.length && (!out || bad.length < out.length)) out = bad;
    });
    if (!out || g.length < 2) return '';
    /* the lesson's own sentence about this mistake says more */
    var h = ''; try { h = Desk.hintFor ? Desk.hintFor(given, acc) : ''; } catch (e) {}
    if (h && !/^(Look |Much of |Not the |The (model|answer|words)|These are|A small|A word|Something|Only an|Yours)/.test(h)) return '';
    return 'The right words. Check how ' + out.map(function (w) { return '“' + w + '”'; }).join(' and ') + (out.length > 1 ? ' begin.' : ' begins.');
  }

  /* ---- a gap is marked in its sentence: phósadar for phós siad, chugham for chugam ---- */
  function gapOf(it) {
    var c = Desk.currentChapter && Desk.currentChapter(), hit = null; if (!c) return null;
    (c.lessons || []).forEach(function (l) { (l.sets || []).forEach(function (st) { (st.items || []).forEach(function (x) { if (!hit && x.x === it.x && (x.en || '') === (it.en || '') && /___/.test(x.q || '')) hit = x; }); }); });
    if (!hit) ((c.test && c.test.items) || c.test || []).forEach(function (x) { if (!hit && x && x.x === it.x && (x.en || '') === (it.en || '') && /___/.test(x.q || '')) hit = x; });
    return hit;
  }
  var PRON = { 'mé': 1, 'tú': 1, 'sé': 1, 'sí': 1, muid: 1, sibh: 1, siad: 1 };
  function inGap(q, w) { var line = String(q).split('\n')[0].replace(/\s*\([^()]*\)\s*$/, ''); return line.replace(/___/, w); }
  function gapMatch(given, acc, it) {
    var q = gapOf(it); if (!q) return null; var m = matcher(), full = acc.map(function (a) { return inGap(q.q, a); }), out = null;
    var after = /___\s+(\S+)/.exec(String(q.q).split('\n')[0]), tries = [inGap(q.q, given)];
    if (after && PRON[after[1].toLowerCase()]) tries.push(inGap(String(q.q).replace(/___\s+\S+/, '___'), given));
    tries.some(function (g) { try { out = m(g, full); } catch (e) { out = null; } return !!out; });
    return out;
  }

  /* ---- what a wrong line is told: the lesson's own warning, whole; the small word that is missing, by name; the person of a pronoun ---- */
  function plainT(h) { return String(h).replace(/<br\s*\/?>/g, '\n').replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim(); }
  var watchMemo = typeof WeakMap === 'function' ? new WeakMap() : null;
  function watches(c) {
    if (!c) return []; var l = watchMemo && watchMemo.get(c); if (l) return l; l = [];
    (c.lessons || []).forEach(function (Ls) { (function walk(bs) { (bs || []).forEach(function (b) {
      if (b.tabs) b.tabs.forEach(function (t) { walk(t.blocks); });
      [].concat(b.items || [], b.html || []).forEach(function (h) { if (typeof h !== 'string' || !/wrong/.test(h)) return;
        h.split(/<br\s*\/?>|<\/li>|<\/p>/).forEach(function (line) {
          line = line.replace(/<b>Watch out\.?<\/b>\s*/i, '');
          /* every "is wrong" of the line, each with the words in italics of its own sentence; one word too, when it is a list of single
           * words or a word of four letters or more (panel r4: Ceannfaidh is wrong too, Téfaidh, tagfaidh, ithfidh are wrong) */
          var bad = [], rw = /\b(?:is|are) wrong\b/g, m, from = 0;
          while ((m = rw.exec(line))) {
            var seg = line.slice(from, m.index); from = m.index + m[0].length;
            var mask = seg.replace(/<i>[\s\S]*?<\/i>/g, function (x) { return new Array(x.length + 1).join('x'); }), cut0 = Math.max(mask.lastIndexOf('. '), mask.lastIndexOf('! '), mask.lastIndexOf('? ')); seg = seg.slice(cut0 + 1);
            var re = /<i>([\s\S]*?)<\/i>/g, k; while ((k = re.exec(seg))) { var ps = plainT(k[1]).split(/,\s+/); if (ps.some(function (x) { return x.trim().split(/\s+/).length > 2; })) ps = [plainT(k[1])];
              ps.forEach(function (x) { var n = x.trim().split(/\s+/).length; if (n > 1 || n === 1 && T.fold(x).length >= 4) bad.push(T.fold(x)); }); }
          }
          var say = plainT(line); if (bad.length && say) l.push({ bad: bad, say: /[.!?]$/.test(say) ? say : say + '.' });
        });
      });
    }); })(Ls.blocks); });
    if (watchMemo) watchMemo.set(c, l); return l;
  }
  function watchLine(given, acc) {
    var c = Desk.currentChapter && Desk.currentChapter(), g = ' ' + T.fold(given) + ' ', A = acc.map(function (a) { return ' ' + T.fold(a) + ' '; }), hit = '';
    /* a form after a particle is another form: níor fhan mé is right where fhan mé alone is wrong (panel r4) */
    var PRT = /(?:^| )(?:ní|níor|ar|gur|nár|nach|an|go|má|sular|murar|cár|dá|mura|sula|a) $/;
    watches(c).some(function (w) { return w.bad.some(function (b) { var k = g.indexOf(' ' + b + ' '); if (k < 0 || A.some(function (a) { return a.indexOf(' ' + b + ' ') >= 0; })) return false; while (k >= 0 && /^([bcdfgmpst]h|d')/.test(b) && PRT.test(g.slice(0, k + 1))) k = g.indexOf(' ' + b + ' ', k + 1); if (k < 0) return false; hit = w.say; return true; }); });
    return hit;
  }
  var SETS = [['agam', 'at me'], ['agat', 'at you'], ['aige', 'at him'], ['aici', 'at her'], ['againn', 'at us'], ['agaibh', 'at you (more than one)'], ['acu', 'at them'],
    ['orm', 'on me'], ['ort', 'on you'], ['air', 'on him'], ['uirthi', 'on her'], ['orainn', 'on us'], ['oraibh', 'on you (more than one)'], ['orthu', 'on them'],
    ['dom', 'to me'], ['duit', 'to you'], ['dó', 'to him'], ['di', 'to her'], ['dúinn', 'to us'], ['daoibh', 'to you (more than one)'], ['dóibh', 'to them'],
    ['liom', 'with me'], ['leat', 'with you'], ['leis', 'with him'], ['léi', 'with her'], ['linn', 'with us'], ['libh', 'with you (more than one)'], ['leo', 'with them'],
    ['chugam', 'to me'], ['chugat', 'to you'], ['chuige', 'to him'], ['chuici', 'to her'], ['chugainn', 'to us'], ['chugaibh', 'to you (more than one)'], ['chucu', 'to them'],
    ['díom', 'off me'], ['díot', 'off you'], ['de', 'off him'], ['di', 'off her'], ['dínn', 'off us'], ['díbh', 'off you (more than one)'], ['díobh', 'off them'],
    ['fúm', 'about me'], ['fút', 'about you'], ['faoi', 'about him'], ['fúithi', 'about her'], ['fúinn', 'about us'], ['fúibh', 'about you (more than one)'], ['fúthu', 'about them'],
    ['romham', 'before me'], ['romhat', 'before you'], ['roimhe', 'before him'], ['roimpi', 'before her'], ['romhainn', 'before us'], ['romhaibh', 'before you (more than one)'], ['rompu', 'before them'],
    ['uaim', 'from me'], ['uait', 'from you'], ['uaidh', 'from him'], ['uaithi', 'from her'], ['uainn', 'from us'], ['uaibh', 'from you (more than one)'], ['uathu', 'from them'],
    ['ionam', 'in me'], ['ionat', 'in you'], ['ann', 'in him'], ['inti', 'in her'], ['ionainn', 'in us'], ['ionaibh', 'in you (more than one)'], ['iontu', 'in them'],
    ['asam', 'out of me'], ['asat', 'out of you'], ['as', 'out of him'], ['aisti', 'out of her'], ['asainn', 'out of us'], ['asaibh', 'out of you (more than one)'], ['astu', 'out of them']];
  var SETOF = {}; SETS.forEach(function (x, i) { (SETOF[x[0]] = SETOF[x[0]] || []).push(Math.floor(i / 7)); });
  var PART = { 'níor': 'didn’t (níor, before the past)', 'ní': 'not (ní)', 'gur': 'that (gur, before the past)', 'go': 'that (go)', 'nár': 'that ... not (nár, before the past)', 'nach': 'that ... not (nach)', 'ar': 'the past question (ar)', 'an': 'the question (an)' };
  var SMALLW = { a: 1, an: 1, go: 1, na: 1, 'ag': 1, ar: 1, 'le': 1, leis: 1, i: 1, sa: 1, ann: 1, 'é': 1, 'í': 1, iad: 1, 'is': 1, 'tá': 1, 'atá': 1, 'ná': 1, 'ní': 1, 'níl': 1, 'do': 1, de: 1, 'ó': 1, 'mo': 1, 'féin': 1, 'seo': 1, sin: 1 };
  function words(s) { return T.fold(s).split(' ').filter(Boolean); }
  function rawWords(s) { return String(s).replace(/[.,;:!?"“”]/g, ' ').trim().split(/\s+/).filter(Boolean); }
  function tellWrong(given, acc) {
    var w = watchLine(given, acc); if (w) return w;
    var g = words(given), say = '';
    acc.some(function (x) {
      var a = words(x), r = rawWords(x), i, d = [];
      if (a.length === g.length + 1) {
        for (i = 0; i < g.length && g[i] === a[i]; i++); if (g.slice(i).join(' ') !== a.slice(i + 1).join(' ') || !SMALLW[a[i]]) return false;
        if (a[i] === 'a' && /^[A-ZÁÉÍÓÚ]/.test(r[i + 1] || '')) say = 'The a for speaking to someone is missing before ' + r[i + 1] + '.';
        else if (i === 0 && a[i] === 'an') say = 'The question word an is missing at the start.';
        else say = '“' + a[i] + '” is missing ' + (i === 0 ? 'at the start' : i >= g.length ? 'at the end' : 'before “' + r[i + 1] + '”') + '.';
        return true;
      }
      if (a.length !== g.length) return false;
      for (i = 0; i < a.length; i++) if (a[i] !== g[i]) d.push(i); if (d.length !== 1) return false; i = d[0];
      var sa = SETOF[a[i]], sg = SETOF[g[i]], common = sa && sg && sa.filter(function (k) { return sg.indexOf(k) >= 0; })[0];
      if (common != null) { var gl = SETS.filter(function (z, j) { return z[0] === g[i] && Math.floor(j / 7) === common; })[0]; say = '“' + g[i] + '” is “' + gl[1] + '”. Who is meant here?'; return true; }
      if (PART[a[i]] && PART[g[i]]) { say = '“' + g[i] + '” is ' + PART[g[i]] + '. Look again at what the line says.'; return true; }
      return false;
    });
    return say;
  }
  /* the words a hint may never call misspelt: the course's own, the verb tables', the dialect forms */
  var K = null, k0 = L.known;
  function knownSet() {
    if (K && K.v === window.GA_VERBS && K.r === window.GA_ROOMS) return K.s; var s = Object.create(null);
    if (window.GA_ROOMS && window.GA_ROOMS.forms) window.GA_ROOMS.forms.split(' ').forEach(function (w) { s[w] = 1; });
    (window.GADialect ? window.GADialect.FORM.concat(window.GADialect.SAME) : []).forEach(function (f) { (f[0] + ' ' + f[1]).split(' ').forEach(function (w) { s[w] = 1; }); });
    if (window.GA_VERBS && window.GAVerbTables && window.GAVerbTables.forms) window.GA_VERBS.forEach(function (v) { try { window.GAVerbTables.forms(v, T).forEach(function (x) { String(x[0]).split(' ').forEach(function (w) { s[T.fold(w)] = 1; }); }); } catch (e) {} });
    try { var mm = matcher(); if (mm && mm.known) mm.known(s); } catch (e) {}
    K = { v: window.GA_VERBS, r: window.GA_ROOMS, s: s }; return s;
  }
  /* panel r4 (learner-ga 1): does an item's stock reason name a fault of this answer? Not when every Irish form the reason prescribes
   * ("Calling Seán: a Sheáin.", "use a thug") is already in it. For the core to ask before it shows it.why beside a wrong answer. */
  L.whyFits = function (given, why) {
    var g = ' ' + T.fold(given) + ' ', frags = [], EN = /^(the|is|of|to|for|with|and|it|you|in|on|at|be|not|no|that|this|before|after|its|one|two|three)$/;
    String(why || '').split(/(?<=[.!?])\s+/).forEach(function (s) {
      var m = /(?::|\buse|\bis|\bsay)\s+([^:]+?)[.!?]?$/i.exec(s); if (!m) return;
      m[1].split(/,\s*|\s+or\s+/).forEach(function (f) { var ws = T.fold(f).split(' ').filter(Boolean); if (ws.length && ws.every(function (w) { return !EN.test(w) && L.known(w); })) frags.push(ws.join(' ')); });
    });
    return !frags.length || !frags.every(function (f) { return g.indexOf(' ' + f + ' ') >= 0; });
  };
  L.known = function (w) { if (k0 && k0(w)) return true; var f = T.fold(w), s = knownSet(); return !!(s[f] || s[T.demutate(f)] || s[f.replace(/^(?:h|n-|t-)/, '')]); };

  function marks(g, given, acc) {
    var o = otherWord(given, acc); if (o) return { ok: false, near: false, note: o };
    var f = T.fold(given), hy = acc.filter(function (x) { return T.fold(x) !== f && T.fold(x).replace(/-/g, '') === f.replace(/-/g, ''); })[0];
    if (hy) return { ok: true, near: true, note: 'Right, but look at the hyphen: ' + hy };
    return g;
  }
  /* i Ngaillimh: the letter put before a capital is small */
  function capital(given, acc) {
    var g = rawWords(given), hit = '';
    acc.some(function (x) { var a = rawWords(x); if (a.length !== g.length) return false; return a.some(function (w, i) { if (w !== g[i] && w.toLowerCase() === g[i].toLowerCase() && /^(n|m|g|b|d|bh|h|t)[A-ZÁÉÍÓÚ]/.test(w) && /^(N|M|G|B|D|BH|Bh|H|T)[A-ZÁÉÍÓÚa-záéíóú]/.test(g[i])) { hit = 'Right, but look at the capital: the letter put before a name is small, ' + w + '.'; return true; } return false; }); });
    return hit;
  }
  /* a form that is right but not the one the course writes (ar an bhord, roimh an chruinniú): said, as everywhere else */
  function otherWay(given, it) {
    var m = null; try { m = matcher()(given, [it.x]); } catch (e) {}
    if (!m && T.fold(given).split(' ').length <= 2) { try { m = gapMatch(given, [it.x], it); } catch (e) {} }
    if (!m) { var c = T.central(given).filter(function (x) { return T.check(x, [it.x]) !== 'wrong'; })[0]; if (c) return 'That form is allowed by the standard too. This course writes ' + it.x + '.'; return ''; }
    return m.kind === 'dialect' && m.notes.length && (m.tags || []).every(function (t) { return t === 'uru' || t === 'sa'; }) ? m.notes.join(' ') : '';
  }
  /* a line of several sentences: each sentence may be said as the unit says it anywhere else (Sin Eoin in a lesson, Sin é Eoin in the translation) */
  var unitMemo = typeof WeakMap === 'function' ? new WeakMap() : null;
  function unitAlts(c) {
    if (!c) return {}; var m = unitMemo && unitMemo.get(c); if (m) return m; m = Object.create(null);
    function add(it) { if (!it || !it.x || /___/.test(it.q || '')) return; var k = T.fold(it.x); m[k] = (m[k] || []).concat(it.alts || []); }
    (c.lessons || []).forEach(function (l) { (l.sets || []).forEach(function (st) { (st.items || []).forEach(add); }); });
    ((c.test && c.test.items) || c.test || []).forEach(add); (c.translate || []).forEach(function (t) { (t.lines || []).forEach(add); });
    if (unitMemo) unitMemo.set(c, m); return m;
  }
  function split(x) { return String(x).trim().split(/(?<=[.?!])\s+/).filter(Boolean); }
  function bySentence(given, acc, inner, en) {
    var gs = split(given); if (gs.length < 2) return null; var U = unitAlts(Desk.currentChapter && Desk.currentChapter()), notes = [], near = false;
    var al = acc.map(split).filter(function (a) { return a.length === gs.length; }); if (!al.length) return null;
    for (var i = 0; i < gs.length; i++) {
      var pool = []; al.forEach(function (a) { pool.push(a[i]); (U[T.fold(a[i])] || []).forEach(function (z) { pool.push(z); }); });
      var r = inner(gs[i], { x: pool[0], alts: pool.slice(1), en: en }); if (!r || !r.ok) return null; if (r.near) near = true; if (r.note && !/^Right\.?$/.test(r.note)) notes.push(String(r.note).replace(/^Right\.\s*/, ''));
    }
    return { ok: true, near: near || notes.length > 0, note: notes.length ? 'Right. ' + notes.join(' ') : '' };
  }
  L.grade = function (given, it) {
    var r0 = grade1(given, it); if (r0.ok) return r0;
    var bs = null; try { bs = bySentence(given, [it.x].concat(it.alts || []).filter(Boolean), function (g, x) { var r = grade1(g, x); return r.ok ? r : null; }, it.en); } catch (e) {}
    return bs || r0;
  };
  function grade1(given, it) {
    var g = g0(given, it), acc = [it.x].concat(it.alts || []).filter(Boolean);
    if (g.ok && !g.near) { var cap = capital(given, acc); if (cap) return { ok: true, near: true, note: cap }; var dn = T.fold(given) !== T.fold(it.x) && otherWay(given, it); return dn ? { ok: true, near: true, note: 'Right. ' + dn } : g; }
    if (/^#\/verbs\//.test(hash()) && L._alts) { var a = L._alts[it.x] || []; if (a.length && T.check(given, a) === 'good') return { ok: true, near: false, note: '' }; return g; }
    if (g.ok) return marks(g, given, acc);
    var unit = (/^#\/ch\/([^\/]+)/.exec(hash()) || [])[1] || '', m = null, fl = flat(given), hy = acc.filter(function (x) { return flat(x) === fl; })[0];
    if (hy && fl) return { ok: true, near: true, note: 'Right, but look at the hyphen: ' + hy };
    try { m = matcher()(given, acc); } catch (e) { m = null; }
    if (!m && T.fold(given).split(' ').length <= 2) m = gapMatch(given, acc, it);
    if (!m) {
      var c = copula(given, acc, it.en); if (c) return { ok: true, near: true, note: 'Right. That is good Irish too. The pattern to learn here: ' + c };
      var st = starts(given, acc); if (st) return { ok: false, near: false, note: st };
      var tw = ''; try { tw = tellWrong(given, acc); } catch (e) {} return tw ? { ok: false, near: false, note: tw } : g;
    }
    if (window.GADialect.POINT[unit] && !(window.GADialect.standardToo(m, given) && T.fold(given) !== T.fold(it.bad || ''))) return m.kind === 'dialect' ? { ok: false, near: false, note: 'This unit asks for the standard form. ' + m.notes.join(' ') } : g;
    return m.kind === 'same' ? (m.near ? { ok: true, near: true, note: 'Right, but look at the long marks: ' + it.x } : { ok: true, near: false, note: '' }) : { ok: true, near: true, note: 'Right. ' + m.notes.join(' ') };
  }
  /* the verb whose English is the word asked for comes first: to go, téigh */
  var C = L.conj, f0 = C.find;
  C.find = function (q) {
    var r = f0(q), en = String(q || '').trim().toLowerCase().replace(/^to /, ''); if (!/^[a-z ]+$/.test(en)) return r;
    function rank(x) { var s = String(x.en || '').toLowerCase().replace(/^to /, '').split(/[,;]\s*/); return x.form || x.inf === q ? 0 : s[0].replace(/ *\(.*?\)/g, '') === en ? 1 : s.some(function (p) { return p.replace(/^to /, '').replace(/ *\(.*?\)/g, '') === en; }) ? 2 : 3; }
    return r.map(function (x, i) { return [rank(x), i, x]; }).sort(function (a, b) { return a[0] - b[0] || a[1] - b[1]; }).map(function (x) { return x[2]; });
  };
})();
