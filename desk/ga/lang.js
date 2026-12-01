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
  proofNote: 'the starts of words (séimhiú and urú), is and tá, go and the verb after it, some verb forms, days, numbers and some genitives',
  proof: function (text) { return Desk.script('data-rooms.js').then(function () { if (!Desk.lang._proof) Desk.lang._proof = window.GAProof.make({ nouns: window.GA_ROOMS.nouns.trim().split('\n').map(function (l) { return l.split('|'); }), verbs: window.GA_VERBS, words: window.GA_WORDS }); return Desk.lang._proof(text); }); } });

/* Grading: forms of other dialects, and other words for the same thing, are right, with a note (dialect.js). On a verb page the pronoun may be written too. */
(function () {
  var L = Desk.lang, g0 = L.grade, match = null, seenV = null, T = window.GA;
  /* the verbs (for bhíos, chuaigh muid) must be there before the first mark: loaded as soon as a page with exercises opens or a box is entered */
  function early() { if (!window.GA_VERBS && L.ready) L.ready().catch(function () {}); }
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
    var g = raw(given), out = null;
    acc.forEach(function (x) {
      var a = raw(x), bad = []; if (a.length !== g.length) return;
      for (var i = 0; i < a.length; i++) if (a[i] !== g[i]) { if (T.bare(T.demutate(a[i])) !== T.bare(T.demutate(g[i]))) return; if (T.bare(a[i]) !== T.bare(g[i])) bad.push(g[i]); }
      if (bad.length && (!out || bad.length < out.length)) out = bad;
    });
    if (!out || g.length < 2) return '';
    /* the lesson's own sentence about this mistake says more */
    var h = ''; try { h = Desk.hintFor ? Desk.hintFor(given, acc) : ''; } catch (e) {}
    if (h && !/^(Look |Much of |The (model|answer|words)|These are|A small|A word|Something|Only an|Yours)/.test(h)) return '';
    return 'The right words. Check how ' + out.map(function (w) { return '“' + w + '”'; }).join(' and ') + (out.length > 1 ? ' begin.' : ' begins.');
  }

  function marks(g, given, acc) {
    var o = otherWord(given, acc); if (o) return { ok: false, near: false, note: o };
    var f = T.fold(given), hy = acc.filter(function (x) { return T.fold(x) !== f && T.fold(x).replace(/-/g, '') === f.replace(/-/g, ''); })[0];
    if (hy) return { ok: true, near: true, note: 'Right, but look at the hyphen: ' + hy };
    return g;
  }
  L.grade = function (given, it) {
    var g = g0(given, it), acc = [it.x].concat(it.alts || []).filter(Boolean); if (g.ok && !g.near) return g;
    if (/^#\/verbs\//.test(hash()) && L._alts) { var a = L._alts[it.x] || []; if (a.length && T.check(given, a) === 'good') return { ok: true, near: false, note: '' }; return g; }
    if (g.ok) return marks(g, given, acc);
    var unit = (/^#\/ch\/([^\/]+)/.exec(hash()) || [])[1] || '', m = null, fl = flat(given), hy = acc.filter(function (x) { return flat(x) === fl; })[0];
    if (hy && fl) return { ok: true, near: true, note: 'Right, but look at the hyphen: ' + hy };
    try { m = matcher()(given, acc); } catch (e) { m = null; }
    if (!m) {
      var c = copula(given, acc, it.en); if (c) return { ok: true, near: true, note: 'Right. That is good Irish too. The pattern to learn here: ' + c };
      var st = starts(given, acc); return st ? { ok: false, near: false, note: st } : g;
    }
    if (window.GADialect.POINT[unit] && !(window.GADialect.standardToo(m, given) && T.fold(given) !== T.fold(it.bad || ''))) return m.kind === 'dialect' ? { ok: false, near: false, note: 'This unit asks for the standard form. ' + m.notes.join(' ') } : g;
    return m.kind === 'same' ? (m.near ? { ok: true, near: true, note: 'Right, but look at the long marks: ' + it.x } : { ok: true, near: false, note: '' }) : { ok: true, near: true, note: 'Right. ' + m.notes.join(' ') };
  };
  /* the verb whose English is the word asked for comes first: to go, téigh */
  var C = L.conj, f0 = C.find;
  C.find = function (q) {
    var r = f0(q), en = String(q || '').trim().toLowerCase().replace(/^to /, ''); if (!/^[a-z ]+$/.test(en)) return r;
    function rank(x) { var s = String(x.en || '').toLowerCase().replace(/^to /, '').split(/[,;]\s*/); return x.form || x.inf === q ? 0 : s[0].replace(/ *\(.*?\)/g, '') === en ? 1 : s.some(function (p) { return p.replace(/^to /, '').replace(/ *\(.*?\)/g, '') === en; }) ? 2 : 3; }
    return r.map(function (x, i) { return [rank(x), i, x]; }).sort(function (a, b) { return a[0] - b[0] || a[1] - b[1]; }).map(function (x) { return x[2]; });
  };
})();
