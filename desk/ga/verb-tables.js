/* LÍOFA desk: the conjugation tables of a verb, as An Caighdeán Oifigiúil 2017 (chapter 5) gives them.
 * GAVerbTables(v, more, GA): v an entry of gaeilge/data/verbs.js (forms unmutated), more its entry of data-verbs.js, GA = ga-text.js, which adds
 * séimhiú, urú and d'. -> [{ id, name, te, rows: [[label, form]] }]. Also .alts[form] = other right answers in Fill it in. Tested by tools/ga/test-verb-tables.js. */
(function (root) {
  'use strict';
  var P = [['mé', 'me'], ['tú', 'tu'], ['sé', 'se'], ['sí', 'si'], ['muid', 'muid'], ['sibh', 'sibh'], ['siad', 'siad'], ['someone (saor)', 'saor']];
  var PR = { me: 'mé', tu: 'tú', se: 'sé', si: 'sí', muid: 'muid', sibh: 'sibh', siad: 'siad' };
  var T = [['lait', 'Present', 'an aimsir láithreach'], ['gnathlait', 'Present habitual (usually)', 'an aimsir ghnáthláithreach'], ['caite', 'Past', 'an aimsir chaite'], ['fhaist', 'Future', 'an aimsir fháistineach'],
    ['coinn', 'Conditional', 'an modh coinníollach'], ['gnath', 'Past habitual (used to)', 'an aimsir ghnáthchaite']];
  var EX = [['ní', 'not (ní)'], ['an', 'question (an)'], ['go', 'that (go)'], ['nach', 'that not (nach)']];
  function tables(v, more, GA) {
    var out = [], alts = {}, f = v.f || {};
    function alt(form, a) { if (a && a !== form) (alts[form] = alts[form] || []).push(a); }
    function full(part, t, p) { var w = GA.formAfter(part, v, t, p); if (w == null) return null; if (v.v === 'bí' && t === 'lait' && part === 'ní') return w; return (part ? GA.particleWord(part, v, t) + ' ' : '') + w; }
    function row(label, part, t, p) {
      var w = full(part, t, p), pr = PR[p]; if (!w) return null;
      if (pr) { var syn = f[t][p][2];
        if (!syn) alt(w, w + ' ' + pr);
        else if (t !== 'lait' && t !== 'gnathlait' || p === 'muid') { var b = full(part, t, 'se'); if (b) { alt(w, b + ' ' + pr); alt(w, b); } }
        if (v.v === 'bí' && t === 'lait' && p === 'me') alt(w, { 'tá': 'táim', 'níl': 'nílim', 'an bhfuil': 'an bhfuilim', 'go bhfuil': 'go bhfuilim', 'nach bhfuil': 'nach bhfuilim' }[w]); }
      return [label, w];
    }
    function some(l) { return l.filter(Boolean); }
    T.forEach(function (x) {
      var t = x[0]; if (!f[t]) return;
      var who = f[t].se ? 'se' : 'saor';
      out.push({ id: t, name: x[1], te: x[2], rows: some(P.map(function (p) { return f[t][p[1]] && row(p[0], '', t, p[1]); }).concat(EX.map(function (e) { return f[t][who] && row(e[1] + (who === 'se' ? ', sé' : ''), e[0], t, who); }))) });
      /* a verb with a form of its own after ní, an, go and nach: every person */
      if (!P.some(function (p) { var s = f[t][p[1]]; return s && s[1] && s[1] !== s[0]; }) && !(v.v === 'faigh' && t === 'caite')) return;
      [['ní', 'ní'], ['an', 'an, go and nach']].forEach(function (e) {
        out.push({ id: t + '-' + e[0], name: x[1] + ' after ' + e[1], te: '', rows: some(P.map(function (p) { return f[t][p[1]] && row(p[0], e[0], t, p[1]); })) });
      });
    });
    if (more) {
      var c = more[0], s = more[1], C = ['mé', 'tú', 'sé, sí', 'muid', 'sibh', 'siad', 'someone (saor)'];
      out.push({ id: 'ord', name: 'Commands', te: 'an modh ordaitheach', rows: C.map(function (l, i) { if (i === 2) { alt(c[i], c[i] + ' sé'); alt(c[i], c[i] + ' sí'); } if (i === 3) alt(c[i], c[2] + ' muid'); return [l, c[i]]; }).concat([['don’t (ná), tú', 'ná ' + GA.hPrefix(c[1])], ['don’t (ná), sibh', 'ná ' + GA.hPrefix(c[4])]]) });
      var go = function (w) { return 'go ' + GA.eclipse(w); }, nar = v.v === 'bí' ? 'ná raibh' : v.v === 'abair' ? 'nár ' + s[0] : 'nár ' + GA.lenite(s[0]);
      out.push({ id: 'subj', name: 'Present subjunctive (wishes)', te: 'an modh foshuiteach', rows: [['mé', s[0]], ['tú', s[0]], ['sé', s[0]], ['sí', s[0]], ['muid', s[1]], ['sibh', s[0]], ['siad', s[0]], ['someone (saor)', s[2]]].map(function (r) {
        var w = go(r[1]); if (r[0] === 'muid') { alt(w, go(s[0]) + ' muid'); alt(w, go(s[0])); } else if (r[0].length < 5) alt(w, w + ' ' + r[0]); return [r[0], w]; }).concat([['not (nár), sé', nar]]) });
    } else if (f.ord) out.push({ id: 'ord', name: 'Commands', te: 'an modh ordaitheach', rows: P.filter(function (p) { return f.ord[p[1]]; }).map(function (p) { return [p[0], f.ord[p[1]][0]]; }) });
    out.push({ id: 'nonfinite', name: 'Other forms', te: 'foirmeacha eile', rows: [['verbal noun (-ing, to)', v.vn], ['verbal adjective (done)', v.va]].filter(function (r) { return r[1]; }) });
    if (v.v === 'déan') [['rinne', 'dhein'], ['rinneamar', 'dheineamar'], ['rinneadh', 'deineadh'], ['ní dhearna', 'níor dhein'], ['ní dhearnamar', 'níor dheineamar'], ['ní dhearnadh', 'níor deineadh'], ['an ndearna', 'ar dhein'], ['an ndearnamar', 'ar dheineamar'], ['an ndearnadh', 'ar deineadh'], ['go ndearna', 'gur dhein'], ['nach ndearna', 'nár dhein']].forEach(function (x) { alt(x[0], x[1]); ['mé', 'tú', 'sé', 'sí', 'sibh', 'siad'].forEach(function (p) { alt(x[0], x[1] + ' ' + p); }); });
    if (v.v === 'clois') out.forEach(function (t) { t.rows.forEach(function (r) { if (/clois|chlois/.test(r[1]) && r[1]) { alt(r[1], r[1].replace(/clois/, 'cluin').replace(/chlois/, 'chluin').replace('cluinteáil', 'cluinstin')); } }); });
    tables.alts = alts;
    return out;
  }
  /* every form of the verb with the start it has in a sentence, for look-up: [form, tense] */
  tables.forms = function (v, GA) {
    var out = [], seen = {};
    Object.keys(v.f || {}).forEach(function (t) { Object.keys(v.f[t]).forEach(function (p) { ['', 'ní', 'an', 'go', 'a', 'dá'].forEach(function (pt) {
      var w = null; try { w = GA.formAfter(pt, v, t, p); } catch (e) { /* no such form */ }
      [w, w && pt === '' && v.v !== 'abair' && t !== 'ord' ? GA.lenite(GA.slot(v, t, p).ind) : null].concat(pt ? [] : v.f[t][p]).forEach(function (x) { if (typeof x === 'string' && x && !seen[x]) { seen[x] = 1; out.push([x, t]); } }); }); }); });
    return out;
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = tables; else root.GAVerbTables = tables;
})(typeof window !== 'undefined' ? window : this);
