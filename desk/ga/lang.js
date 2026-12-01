/* DESK Irish adapter */
Desk.lang = Desk.lite({ conj: { tenses: function (v) {
    var f = v.f || {}, P = [['mé', 'me'], ['tú', 'tu'], ['sé', 'se'], ['sí', 'si'], ['muid', 'muid'], ['sibh', 'sibh'], ['siad', 'siad'], ['saor (someone, autonomous)', 'saor']];
    function rows(t) { var o = f[t]; return o ? P.filter(function (p) { return o[p[1]]; }).map(function (p) { return [p[0], o[p[1]][0]]; }) : []; }
    return [{ id: 'lait', name: 'Present', te: 'an aimsir láithreach', rows: rows('lait') }, { id: 'caite', name: 'Past', te: 'an aimsir chaite', rows: rows('caite') }, { id: 'fhaist', name: 'Future', te: 'an aimsir fháistineach', rows: rows('fhaist') },
      { id: 'coinn', name: 'Conditional', te: 'an modh coinníollach', rows: rows('coinn') }, { id: 'gnath', name: 'Past habitual (used to)', te: 'an aimsir ghnáthchaite', rows: rows('gnath') }, { id: 'ord', name: 'Command', te: 'an modh ordaitheach', rows: rows('ord') },
      { id: 'nonfinite', name: 'Other forms', te: 'foirmeacha eile', rows: [['verbal noun (-ing)', v.vn], ['verbal adjective (done)', v.va]] }];
  } }, code: 'ga', name: 'Irish', bcp: 'ga-IE', app: 'gaeilge', appName: 'Líofa', glob: 'GA', text: window.GA,
  accents: ['á', 'é', 'í', 'ó', 'ú', 'Á', 'É', 'Í', 'Ó', 'Ú'], nearNote: 'Right, but look at the long marks',
  wordRe: /[\p{L}\p{M}]+(?:[-'’][\p{L}\p{M}]+)*/gu,
  prefixes: function (k) { var out = []; try { var d = window.GA.demutate(k); (Array.isArray(d) ? d : [d]).forEach(function (x) { if (x && x !== k) out.push(x); }); } catch (e) {} return out; },
  path: function (p) { return { lait: 'present', gnathlait: 'present habitual', caite: 'past', fhaist: 'future', coinn: 'conditional', gnath: 'past habitual', ord: 'command' }[p[0]] || ''; },
  info: function (h) { var w = h.e.word; return w ? [w.g === 'm' ? 'masculine' : w.g === 'f' ? 'feminine' : '', w.pl ? 'plural ' + w.pl : '', w.gs ? 'genitive ' + w.gs : ''].filter(Boolean).join(', ') : h.e.verb ? 'verb' + (h.e.verb.vn ? ', ag ' + h.e.verb.vn : '') : ''; },
  table: function (e, p) { var v = e.verb; if (!v || !v.f) return null; var t = p && v.f[p[0]] ? p[0] : (v.f.lait ? 'lait' : Object.keys(v.f)[0]), f = v.f[t]; if (!f || typeof f !== 'object') return null; var P = { me: 'mé', tu: 'tú', se: 'sé', si: 'sí', muid: 'muid', sibh: 'sibh', siad: 'siad' }; return { head: [{ lait: 'Present', caite: 'Past', fhaist: 'Future', coinn: 'Conditional' }[t] || t, ''], rows: ['me', 'tu', 'se', 'si', 'muid', 'sibh', 'siad'].filter(function (k) { return f[k]; }).map(function (k) { var x = Array.isArray(f[k]) ? f[k] : [f[k]]; return [P[k], x[0] + (x[1] === 0 ? '' : '')]; }) }; },
  levels: { A1: 'You know little or nothing. You will learn to introduce yourself, say what you have and like, and what you do, did and will do.',
    A2: 'You can say what you do, did and will do in short sentences. You will learn to say what you think and what other people say, to compare, count, describe and plan, and to say what you would like.',
    B1: 'You can manage everyday conversation. You will learn the genitive, would and used to, reported speech, and how to explain, advise and tell a story.',
    B2: 'You can talk and write about most everyday things. You will learn to argue, report and write formally, with the rest of the genitive, of is, and of the dialects.' },
  base: function (w) { try { return window.GA.demutate(w); } catch (e) { return w; } },
  proofNote: 'the starts of words (séimhiú and urú), is and tá, go and the verb after it, some verb forms, days, numbers and some genitives',
  proof: function (text) { return Desk.script('data-rooms.js').then(function () { if (!Desk.lang._proof) Desk.lang._proof = window.GAProof.make({ nouns: window.GA_ROOMS.nouns.trim().split('\n').map(function (l) { return l.split('|'); }), verbs: window.GA_VERBS, words: window.GA_WORDS }); return Desk.lang._proof(text); }); } });
