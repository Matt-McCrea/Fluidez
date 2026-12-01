/* DESK French adapter */
Desk.lang = Desk.lite({ conj: { tenses: function (v) {
    var f = v.f || {}, P = [['je', 'je'], ['tu', 'tu'], ['il / elle / on', 'il'], ['nous', 'nous'], ['vous', 'vous'], ['ils / elles', 'ils']];
    if (v.def) P = [['il', 'il']]; /* falloir, pleuvoir: only il exists */
    var rf = !!v.pron, RP = { je: 'me', tu: 'te', il: 'se', nous: 'nous', vous: 'vous', ils: 'se' };
    var VW = /^[aeiouyéèêâîôûœh]/i;
    /* reflexive pronoun before the verb, elided before a vowel (m’habille); je becomes j’ before a vowel (j’ai, j’irai) */
    function refl(k, w) { if (!rf) return w; var r = RP[k]; return (r === 'nous' || r === 'vous') ? r + ' ' + w : (VW.test(w) ? r.charAt(0) + '’' + w : r + ' ' + w); }
    function lab(label, w) { return /(^|que )je$/.test(label) && VW.test(w) ? label.replace(/je$/, 'j’') : label; }
    /* the second spelling or form people also use: paie and paye, m’assieds and m’assois. In print: X (or Y) */
    function two(w) {
      if (/ayer$/.test(v.v)) { var st = v.v.slice(0, -4); return w.indexOf(st + 'aie') === 0 && w.indexOf(st + 'ay') !== 0 ? st + 'ay' + w.slice(st.length + 2) : ''; }
      if (/asseoir$/.test(v.v)) return w.replace(/^assieds?$/, function (x) { return x === 'assied' ? 'assoit' : 'assois'; }).replace(/^assiér/, 'assoir').replace(/^assey(?=e(s|nt)?$)/, 'assoi').replace(/^assey/, 'assoy');
      return '';
    }
    function or(w, fn) { var y = two(w); return fn(w) + (y && y !== w ? ' (or ' + fn(y) + ')' : ''); }
    function rows(t, pre) { var o = f[t]; return o ? P.filter(function (p) { return o[p[1]]; }).map(function (p) { var w = or(String(o[p[1]]), function (x) { return refl(p[1], x); }), l = pre ? (v.def ? 'qu’il' : { je: 'que je', tu: 'que tu', il: 'qu’il / elle / on', nous: 'que nous', vous: 'que vous', ils: 'qu’ils / elles' }[p[1]]) : p[0]; return [lab(l, w), w]; }) : []; }
    /* the perfect: with être the participle agrees, (e) and (s) show the endings it can take; se rappeler has its object after it, so no agreement */
    var K = ['je', 'tu', 'il', 'nous', 'vous', 'ils'], AV = ['ai', 'as', 'a', 'avons', 'avez', 'ont'], ET = ['suis', 'es', 'est', 'sommes', 'êtes', 'sont'];
    var be = v.aux === 'e' || v.aux === 'ae' || rf, agr = be && v.v !== 'se rappeler', endS = /s$/.test(f.pp || '');
    function end(i) { return !agr ? '' : i < 3 ? '(e)' : i === 4 ? '(e)(s)' : endS ? '(es)' : '(e)s'; }
    var pc = f.pp ? P.map(function (p) { var i = K.indexOf(p[1]), w = refl(p[1], (be ? ET : AV)[i]) + ' ' + f.pp + end(i) + (v.aux === 'ae' ? ' (or ' + AV[i] + ' ' + f.pp + ')' : ''); return [lab(p[0], w), w]; }) : [];
    var ppr = v.v === 'falloir' ? '' : f.ppr ? or(f.ppr, function (x) { return refl('il', x); }) : '';
    var imper = f.imper ? [['tu', 'toi'], ['nous', 'nous'], ['vous', 'vous']].filter(function (p) { return f.imper[p[0]]; }).map(function (p) { return [p[0], or(f.imper[p[0]], function (x) { return x + (rf ? '-' + p[1] : ''); })]; }) : [];
    return [{ id: 'pres', name: 'Present', te: 'présent', rows: rows('pres') }, { id: 'pc', name: 'Perfect (did, have done' + (v.aux === 'ae' ? '; with an object it takes avoir' : '') + ')', te: 'passé composé', rows: pc }, { id: 'imp', name: 'Imperfect', te: 'imparfait', rows: rows('imp') }, { id: 'fut', name: 'Future', te: 'futur simple', rows: rows('fut') }, { id: 'cond', name: 'Conditional', te: 'conditionnel', rows: rows('cond') }, { id: 'subj', name: 'Present subjunctive', te: 'subjonctif présent', rows: rows('subj', true) }, { id: 'imper', name: 'Command', te: 'impératif', rows: imper },
      { id: 'nonfinite', name: 'Other forms', te: 'formes non personnelles', rows: [['infinitive', f.inf || v.v], ['present participle (-ing)', ppr], ['past participle', f.pp]] }];
  } }, code: 'fr', name: 'French', bcp: 'fr-FR', app: 'francais', appName: 'Couramment', glob: 'FR', text: window.FR,
  accents: ['à', 'â', 'ç', 'é', 'è', 'ê', 'ë', 'î', 'ï', 'ô', 'ù', 'û', 'œ', '«', '»'],
  wordRe: /[\p{L}\p{M}]+(?:-[\p{L}\p{M}]+)*/gu,
  path: function (p) { var t = { pres: 'present', imp: 'imperfect', fut: 'future', cond: 'conditional', subj: 'subjunctive', imper: 'command', pp: 'past participle' }; return (t[p[0]] || '') + (p[1] ? ', ' + p[1] : ''); },
  info: function (h) { var w = h.e.word; return w && w.g ? (w.g === 'm' ? 'masculine' : w.g === 'f' ? 'feminine' : '') : h.e.verb ? 'verb' : ''; },
  table: function (e, p) { var v = e.verb; if (!v || !v.f) return null; var t = p && v.f[p[0]] && typeof v.f[p[0]] === 'object' ? p[0] : 'pres', f = v.f[t]; if (!f) return null; return { head: [{ pres: 'Present', imp: 'Imperfect', fut: 'Future', cond: 'Conditional', subj: 'Subjunctive' }[t] || t, ''], rows: Object.keys(f).map(function (k) { return [k === 'il' ? 'il, elle, on' : k === 'ils' ? 'ils, elles' : k, String(f[k])]; }) }; },
  proofNote: 'gender with the article, elision, du and des, and verb endings after a pronoun',
  proof: function (text, idx, h) {
    var out = [], ws = h.words(text), G = {};
    /* one spelling, two genders and two meanings (le poste, la poste): nothing is said about these */
    var TWO = /^(poste|tour|crème|livre|mode|voile|manche|mémoire|physique|vase|critique|somme|moule|page|poêle|garde|guide|aide|mort|place|politique|radio|rose|merci|cartouche|trompette)$/;
    idx.list.forEach(function (e) { if (e.word && e.word.pos === 'n' && !TWO.test(e.word.fr) && e.word.g) { var n = h.fold(e.x).replace(/^(le|la|un|une|l') ?/, ''); G[n] = G[n] && G[n] !== e.word.g ? 'x' : e.word.g; } });
    ws.forEach(function (w, i) {
      var l = w.w.toLowerCase(), nx = ws[i + 1], g = nx && G[nx.w.toLowerCase()];
      /* after a subject or ne, le and la are object pronouns: je la juge */
      if (g && /^(le|la)$/.test(l) && i && /^(je|tu|il|elle|on|nous|vous|ils|elles|ne|n|me|te)$/.test(ws[i - 1].w.toLowerCase())) g = '';
      if (g === 'f' && /^(le|un|mon|ton|son|ce|du)$/.test(l) && !(/^(mon|ton|son)$/.test(l) && /^[aeiouyéèêàâîôûh]/i.test(nx.w))) out.push({ start: w.start, end: nx.end, msg: 'Is ' + nx.w + ' masculine or feminine? Look again at ' + w.w + '.' });
      if (g === 'm' && /^(la|une|ma|ta|sa|cette)$/.test(l)) out.push({ start: w.start, end: nx.end, msg: 'Is ' + nx.w + ' masculine or feminine? Look again at ' + w.w + '.' });
      if (nx && /^(le|la|je|de|que|ne|me|te|se)$/.test(l) && /^[aeiouéèêàâîôû]/i.test(nx.w) && !/^(oui|onze|un|onzième)$/i.test(nx.w) && text.slice(w.end, nx.start) === ' ') out.push({ start: w.start, end: nx.end, msg: 'Does ' + w.w + ' keep its vowel before ' + nx.w + '?' });
      if (nx && /^(de|à)$/.test(l) && /^(le|les)$/.test(nx.w.toLowerCase()) && ws[i + 2] && G[ws[i + 2].w.toLowerCase()]) out.push({ start: w.start, end: nx.end, msg: w.w + ' ' + nx.w + ' joins into one word. Look again.' });
      var per = { je: 'je', tu: 'tu', il: 'il', elle: 'il', on: 'il', nous: 'nous', vous: 'vous', ils: 'ils', elles: 'ils' }[l];
      /* the verb may stand after ne and object pronouns: tu ne me parles pas */
      var j = i + 1; while (per && j < ws.length - 1 && j < i + 4 && /^(ne|n|me|m|te|t|se|s|le|la|les|l|lui|leur|y|en)$/.test(ws[j].w.toLowerCase())) j++;
      var vb = per && ws[j]; if (vb && !/^[ ’']$/.test(text.slice(ws[j - 1].end, vb.start))) vb = null;
      if (vb && l !== 'nous' && l !== 'vous') { var fl = vb.w.toLowerCase(), fs = (idx.form[h.bare(fl)] || []).filter(function (r) { return r.path && r.path.length === 2 && r.path[0] !== 'imper' && String((r.e.verb.f[r.path[0]] || {})[r.path[1]]) === fl; }); if (fs.length && !fs.some(function (r) { return r.path[1] === per; })) out.push({ start: w.start, end: vb.end, msg: 'Does ' + vb.w + ' go with ' + w.w + '?' }); }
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
  /* A dictation line: another spelling with the same sound (Ses clés, Ces clés) is right too. The page sends only the line. */
  function sameSound(it) {
    if ('alts' in it) return []; var c = Desk.currentChapter && Desk.currentChapter(), out = [];
    ((c && c.dictation) || []).forEach(function (d) { (d.lines || []).forEach(function (l) { if (l.x === it.x && l.alts) out = out.concat(l.alts); }); });
    return out;
  }
  var g0 = L.grade; L.verbForms = forms;
  if (g0) L.grade = function (given, it) { var fs = forms(it.x).concat(sameSound(it)); return fs.length < 2 ? g0(given, it) : g0(given, Object.assign({}, it, { x: it.x, alts: fs.concat(it.alts || []) })); };
})(Desk.lang);
