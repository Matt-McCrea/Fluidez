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
  proof: function (text, idx, h) {
    var out = [], ws = h.words(text), GA = window.GA;
    ws.forEach(function (w, i) {
      var l = w.w.toLowerCase(), nx = ws[i + 1]; if (!nx || text.slice(w.end, nx.start) !== ' ') return; var n = nx.w;
      if (/^(mo|do)$/.test(l) && /^[bcdfgmpst]/i.test(n) && !GA.isLenited(n) && !/^s[cfmptv]/i.test(n) && (l === 'mo' || (idx.form[h.bare(n.toLowerCase())] || []).some(function (r) { return r.e.word && r.e.word.pos === 'n'; }))) out.push({ start: w.start, end: nx.end, msg: 'What happens to a word after ' + w.w + '? Look again at ' + n + '.' });
      if (/^(i)$/.test(l) && /^[bcdfgpt]/i.test(n) && !GA.isEclipsed(n) && /^[a-záéíóú]/.test(n)) out.push({ start: w.start, end: nx.end, msg: 'What does i do to the next word? Look again at ' + n + '.' });
      if (/^(níor|ar)$/.test(l) && l === 'níor' && /^[bcdfgmpst]/i.test(n) && !GA.isLenited(n) && !/^s[cfmptv]/i.test(n)) out.push({ start: w.start, end: nx.end, msg: 'Níor changes the start of the verb. Look again at ' + n + '.' });
    });
    return out;
  } });
