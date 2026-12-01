/* DESK Dutch adapter */
Desk.lang = Desk.lite({ conj: { tenses: function (v) {
    var f = v.f || {}, ott = f.ott || {}, ovt = f.ovt || {}, z = v.aux === 'z', both = v.aux === 'hz', sep = v.sep || '';
    var P = [['ik', 'ik'], ['jij', 'jij'], ['u', 'u'], ['hij / zij / het', 'hij'], ['wij', 'wij'], ['jullie', 'jullie'], ['zij (plural)', 'zij']];
    var AZ = ['ben', 'bent', 'bent', 'is', 'zijn', 'zijn', 'zijn'];
    var A = z ? AZ : ['heb', 'hebt', 'heeft', 'heeft', 'hebben', 'hebben', 'hebben'];
    /* a separable verb splits in a main clause: belt op, belde op; mid is put after the verb part (belt u op) */
    function sp(w, mid) { if (!sep || !w) return mid && w ? w + ' ' + mid : w; if (w.indexOf(sep) === 0 && w.length > sep.length) return w.slice(sep.length) + (mid ? ' ' + mid : '') + ' ' + sep; return mid ? w + ' ' + mid : w; }
    var modal = /^(mogen|kunnen|moeten|willen|zullen)$/.test(v.v || '');
    /* verbs said only of a thing: het and zij, and no command */
    var thing = /^(gebeuren|lukken|schelen|blijken|kosten|duren|klinken|betekenen)$/.test(v.v || ''), noCommand = modal || thing || /^(heten|hoeven|lijken)$/.test(v.v || '');
    var rf = /^(gedragen|herinneren)$/.test(v.v || ''), RP = { ik: 'me', jij: 'je', u: 'zich', hij: 'zich', wij: 'ons', jullie: 'je', zij: 'zich' };
    /* the second form people also use, printed X (or Y): ik houd (or hou), jij kunt (or kan), u heeft (or hebt) */
    function dropD(w) { return /(houd|rijd|snijd)$/.test(w) ? w.slice(0, -1) : ''; }
    function presTwo(k, w) {
      if (k === 'ik') return dropD(w);
      if (k === 'jij' || k === 'u') { if (/^(kunnen|willen|zullen)$/.test(v.v)) return ott.hij; if (k === 'u' && v.v === 'hebben') return 'hebt'; }
      return '';
    }
    function cell(k, w, w2, tail) { function one(x) { return sp(x, rf ? RP[k] : '') + (tail || ''); } return one(w) + (w2 && w2 !== w ? ' (or ' + one(w2) + ')' : ''); }
    var ROWS = thing ? [['het', 'hij'], ['zij (plural)', 'zij']] : P;
    var imp = f.imp && !noCommand ? [['jij', (function () { var d = dropD(f.imp), m = rf ? 'je' : ''; return sp(f.imp, m) + '!' + (d ? ' (or ' + sp(d, m) + '!)' : ''); })()], ['u', (v.v === 'zijn' ? 'weest u' : sp(ott.u || f.imp, rf ? 'u zich' : 'u')) + '!'], ['let’s (wij)', 'laten we ' + (rf ? 'ons ' : '') + (f.inf || v.v) + '!']] : [];
    var SG2 = { willen: 'wou', verraden: 'verraadde', jagen: 'jaagde' }, PL2 = { verraden: 'verraadden', jagen: 'jaagden' }, SG = { ik: 1, jij: 1, u: 1, hij: 1 };
    var IX = ['ik', 'jij', 'u', 'hij', 'wij', 'jullie', 'zij'];
    var out = [{ id: 'ott', name: 'Present', te: 'onvoltooid tegenwoordige tijd', rows: ROWS.map(function (p) { return [p[0], cell(p[1], ott[p[1]], presTwo(p[1], ott[p[1]]))]; }) },
      { id: 'ovt', name: 'Simple past', te: 'onvoltooid verleden tijd', rows: ovt.sg ? ROWS.map(function (p) { var sg = SG[p[1]]; return [p[0], cell(p[1], sg ? ovt.sg : ovt.pl || ovt.sg, (sg ? SG2 : PL2)[v.v])]; }) : [] },
      { id: 'vtt', name: 'Perfect (did, have done)', te: 'voltooid tegenwoordige tijd', rows: f.vd && f.vd !== '-' ? ROWS.map(function (p) { var i = IX.indexOf(p[1]), also = []; if (p[1] === 'u' && !z) also.push('hebt'); if (both) also.push(AZ[i]); return [p[0], A[i] + ' ' + (rf ? RP[p[1]] + ' ' : '') + f.vd + (also.length ? ' (or ' + also.join(', ') + ')' : '')]; }) : [] },
      { id: 'imp', name: 'Command', te: 'gebiedende wijs', rows: imp },
      { id: 'nonfinite', name: 'Other forms', te: 'overige vormen', rows: [['infinitive', (rf ? 'zich ' : '') + (f.inf || v.v)]].concat(f.vd && f.vd !== '-' ? [['past participle', f.vd]] : []) }];
    return out;
  } }, code: 'nl', name: 'Dutch', bcp: 'nl-NL', app: 'nederlands',
  /* English heads: can, must, may, shall take no to; a reflexive verb says so */
  extra: function (idx) { idx.list.forEach(function (e) { if (!e.verb) return; e.en = e.en.replace(/^to (can|must|may|shall)\b/, '$1'); if (e.x === 'gedragen') e.en = 'to behave (zich gedragen)'; if (e.x === 'herinneren') e.en = 'to remember (zich herinneren), remind'; }); },
  appName: 'Vlot', glob: 'NL', text: window.NL,
  accents: ['é', 'è', 'ë', 'ï', 'ö', 'ü', 'á', 'ó'],
  path: function (p) { return ({ ott: 'present', ovt: 'simple past', vd: 'past participle', imp: 'command' }[p[0]] || '') + (p[1] && p[1] !== 'jinv' ? ', ' + p[1] : ''); },
  info: function (h) { var w = h.e.word; return w && w.pos === 'n' ? [w.art || w.g || '', w.pl ? 'plural ' + w.pl : ''].filter(Boolean).join(', ') : h.e.verb ? 'verb' : ''; },
  table: function (e, p) { var v = e.verb; if (!v || !v.f) return null; if (p && p[0] === 'ovt') return { head: ['Simple past', ''], rows: [['ik, jij, hij', v.f.ovt.sg], ['wij, jullie, zij', v.f.ovt.pl], ['participle', v.f.vd]] }; var f = v.f.ott || {}; return { head: ['Present', ''], rows: ['ik', 'jij', 'u', 'hij', 'wij', 'jullie', 'zij'].map(function (k) { return [k, f[k] || '']; }).concat(v.f.vd ? [['participle', v.f.vd]] : []) }; },
  proofNote: 'de and het, and the present tense after a pronoun',
  proof: function (text, idx, h) {
    var out = [], ws = h.words(text), A = {}, PL = {};
    idx.list.forEach(function (e) { var w = e.word; if (w && w.pos === 'n' && /^(de|het|dh)$/.test(w.g)) { var k = e.x.toLowerCase(); A[k] = A[k] && A[k] !== w.g ? 'x' : w.g; if (w.pl) PL[w.pl.toLowerCase()] = 1; } });
    ws.forEach(function (w, i) {
      var l = w.w.toLowerCase(), nx = ws[i + 1], touch = nx && text.slice(w.end, nx.start) === ' ', nl = nx && nx.w.toLowerCase(), a = touch && (nx.w === nl || i === 0) && !PL[nl] && A[nl];
      if (a === 'het' && /^(de|deze|onze|elke|welke)$/.test(l)) out.push({ start: w.start, end: nx.end, msg: 'Is ' + nx.w + ' a de word or a het word? Look again at ' + w.w + '.' });
      if (a === 'de' && /^(het|dit|elk)$/.test(l) && nl !== 'spijt' && !(idx.form[h.bare(nl)] || []).some(function (r) { return r.e.verb; }) && !(l === 'het' && (i && /^(is|was|vind|vindt|vond|heb|hebt|heeft|had|wordt|werd|regent)$/.test(ws[i - 1].w.toLowerCase()) || nl === 'tijd'))) out.push({ start: w.start, end: nx.end, msg: 'Is ' + nx.w + ' a de word or a het word? Look again at ' + w.w + '.' });
      var per = { ik: 'ik', jij: 'jij', hij: 'hij', wij: 'wij', we: 'wij', jullie: 'jullie' }[l];
      if (per && nx && text.slice(w.end, nx.start) === ' ') { var fs = (idx.form[h.bare(nx.w.toLowerCase())] || []).filter(function (r) { return r.path && r.path[0] === 'ott' && String(r.e.verb.f.ott[r.path[1]]) === nx.w.toLowerCase(); }); var first = i === 0 || /[.!?,]\s*$/.test(text.slice(0, w.start)); if (first && fs.length && !(idx.form[h.bare(nx.w.toLowerCase())] || []).some(function (r) { return r.path && r.path[0] === 'ovt'; }) && !fs.some(function (r) { return r.path[1] === per; })) out.push({ start: w.start, end: nx.end, msg: 'Does ' + nx.w + ' go with ' + w.w + '?' }); }
    });
    return out;
  } });
/* A verb table prints X (or Y), allé(e), allé(e)(s). A learner types one of them, so each one is right. */
(function (L) {
  function forms(x) {
    x = String(x || ''); if (!/\((or |e\)|s\)|es\))/.test(x)) return [x];
    var m = /^(.*?) \(or (.*)\)([!?.]?)$/.exec(x), base = m ? m[1] + m[3] : x, list = [base], out = [];
    if (m) m[2].split(/, /).forEach(function (y) { list.push((/ /.test(y) || !/ /.test(base) ? y : y + base.slice(base.indexOf(' '))) + (/[!?.]$/.test(y) || / /.test(base) && !/ /.test(y) ? '' : m[3])); });
    list.forEach(function (w) { var ws = [w]; for (;;) { var k = /\((e|s|es)\)/.exec(ws[0]); if (!k) break; ws = ws.map(function (z) { return z.replace(k[0], k[1]); }).concat(ws.map(function (z) { return z.replace(k[0], ''); })); } out = out.concat(ws.filter(function (z) { return !/ss$/.test(z); })); });
    return out;
  }
  var g0 = L.grade; L.verbForms = forms;
  if (g0) L.grade = function (given, it) { var fs = forms(it.x); return fs.length < 2 ? g0(given, it) : g0(given, Object.assign({}, it, { x: it.x, alts: fs.concat(it.alts || []) })); };
})(Desk.lang);
