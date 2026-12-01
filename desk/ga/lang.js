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
  var L = Desk.lang, g0 = L.grade, match = null, seenV = null;
  function matcher() { var V = window.GA_VERBS || null; if (!match || seenV !== V) { seenV = V; match = window.GADialect.make({ verbs: V || [], GA: window.GA }); if (!V && L.ready) L.ready().catch(function () {}); } return match; }
  L.grade = function (given, it) {
    var g = g0(given, it), acc = [it.x].concat(it.alts || []).filter(Boolean); if (g.ok && !g.near) return g;
    if (/^#\/verbs\//.test(location.hash) && L._alts) { var a = L._alts[it.x] || []; if (a.length && window.GA.check(given, a) === 'good') return { ok: true, near: false, note: '' }; return g; }
    var unit = (/^#\/ch\/([^\/]+)/.exec(location.hash) || [])[1] || '', m = null; if (g.ok) return g;
    try { m = matcher()(given, acc); } catch (e) { m = null; } if (!m) return g;
    if (window.GADialect.POINT[unit]) return m.kind === 'dialect' ? { ok: false, near: false, note: 'This unit asks for the standard form. ' + m.notes.join(' ') } : g;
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
