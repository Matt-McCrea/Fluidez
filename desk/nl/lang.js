/* DESK Dutch adapter */
Desk.lang = Desk.lite({ conj: { tenses: function (v) {
    var f = v.f || {}, ott = f.ott || {}, ovt = f.ovt || {}, z = v.aux === 'z' ? true : false, both = v.aux === 'hz';
    var P = [['ik', 'ik'], ['jij', 'jij'], ['u', 'u'], ['hij / zij / het', 'hij'], ['wij', 'wij'], ['jullie', 'jullie'], ['zij (plural)', 'zij']];
    var A = z ? ['ben', 'bent', 'is', 'is', 'zijn', 'zijn', 'zijn'] : ['heb', 'hebt', 'heeft', 'heeft', 'hebben', 'hebben', 'hebben'];
    var pl = { wij: 1, jullie: 1, zij: 1 };
    var out = [{ id: 'ott', name: 'Present', te: 'onvoltooid tegenwoordige tijd', rows: P.map(function (p) { return [p[0], ott[p[1]]]; }) },
      { id: 'ovt', name: 'Simple past', te: 'onvoltooid verleden tijd', rows: ovt.sg ? [['ik', ovt.sg], ['jij', ovt.sg], ['u', ovt.sg], ['hij / zij / het', ovt.sg], ['wij', ovt.pl || ovt.sg], ['jullie', ovt.pl || ovt.sg], ['zij (plural)', ovt.pl || ovt.sg]] : [] },
      { id: 'vtt', name: 'Perfect (did, have done)', te: 'voltooid tegenwoordige tijd', rows: f.vd ? P.map(function (p, i) { return [p[0], A[i] + ' ' + f.vd + (both ? ' (or ' + (i < 4 ? ['ben', 'bent', 'is', 'is'][i] : 'zijn') + ')' : '')]; }) : [] },
      { id: 'imp', name: 'Command', te: 'gebiedende wijs', rows: f.imp ? [['jij', f.imp], ['u', f.imp + (/t$/.test(f.imp) ? '' : 't')], ['wij', (f.inf || v.v) + ' wij']] : [] },
      { id: 'nonfinite', name: 'Other forms', te: 'overige vormen', rows: [['infinitive', f.inf || v.v], ['past participle', f.vd]] }];
    return out;
  } }, code: 'nl', name: 'Dutch', bcp: 'nl-NL', app: 'nederlands', appName: 'Vlot', glob: 'NL', text: window.NL,
  accents: ['é', 'è', 'ë', 'ï', 'ö', 'ü', 'á', 'ó'],
  path: function (p) { return ({ ott: 'present', ovt: 'simple past', vd: 'past participle', imp: 'command' }[p[0]] || '') + (p[1] && p[1] !== 'jinv' ? ', ' + p[1] : ''); },
  info: function (h) { var w = h.e.word; return w && w.pos === 'n' ? [w.art || w.g || '', w.pl ? 'plural ' + w.pl : ''].filter(Boolean).join(', ') : h.e.verb ? 'verb' : ''; },
  table: function (e, p) { var v = e.verb; if (!v || !v.f) return null; if (p && p[0] === 'ovt') return { head: ['Simple past', ''], rows: [['ik, jij, hij', v.f.ovt.sg], ['wij, jullie, zij', v.f.ovt.pl], ['participle', v.f.vd]] }; var f = v.f.ott || {}; return { head: ['Present', ''], rows: ['ik', 'jij', 'u', 'hij', 'wij', 'jullie', 'zij'].map(function (k) { return [k, f[k] || '']; }).concat(v.f.vd ? [['participle', v.f.vd]] : []) }; },
  proofNote: 'de and het, and the present tense after a pronoun',
  proof: function (text, idx, h) {
    var out = [], ws = h.words(text), A = {};
    idx.list.forEach(function (e) { var m = /^(de|het) (\S+)$/.exec(e.x || ''); if (m && e.word) A[m[2]] = A[m[2]] && A[m[2]] !== m[1] ? 'x' : m[1]; });
    ws.forEach(function (w, i) {
      var l = w.w.toLowerCase(), nx = ws[i + 1], a = nx && A[nx.w.toLowerCase()];
      if (a === 'het' && /^(de|deze|die|onze|elke|welke)$/.test(l) && !(l === 'die' || l === 'de' && /en$|s$/.test(nx.w))) out.push({ start: w.start, end: nx.end, msg: 'Is ' + nx.w + ' a de word or a het word? Look again at ' + w.w + '.' });
      if (a === 'de' && /^(het|dit|ons|elk)$/.test(l) && !(l === 'het' && i && /^(is|was|vind|vindt|heb|heeft|regent)$/.test(ws[i - 1].w.toLowerCase())) && l !== 'ons') out.push({ start: w.start, end: nx.end, msg: 'Is ' + nx.w + ' a de word or a het word? Look again at ' + w.w + '.' });
      var per = { ik: 'ik', jij: 'jij', hij: 'hij', wij: 'wij', we: 'wij', jullie: 'jullie' }[l];
      if (per && nx && text.slice(w.end, nx.start) === ' ') { var fs = (idx.form[h.bare(nx.w.toLowerCase())] || []).filter(function (r) { return r.path && r.path[0] === 'ott' && String(r.e.verb.f.ott[r.path[1]]) === nx.w.toLowerCase(); }); var first = i === 0 || /[.!?,]\s*$/.test(text.slice(0, w.start)); if (first && fs.length && !fs.some(function (r) { return r.path[1] === per; })) out.push({ start: w.start, end: nx.end, msg: 'Does ' + nx.w + ' go with ' + w.w + '?' }); }
    });
    return out;
  } });
