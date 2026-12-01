#!/usr/bin/env node
/* node tools/ga/test-verb-tables.js: the desk's verb pages, all verbs. Against the phone's verb data, a second reading of the mutation rules
 * (written here, not GA's), and the tables of An Caighdeán Oifigiúil 2017 (the eleven irregular verbs, 5.4) when the text is there. */
'use strict';
const fs = require('fs'), path = require('path'), R = path.join(__dirname, '..', '..') + '/';
global.window = global;
const GA = require(R + 'gaeilge/js/ga-text.js'), V = require(R + 'gaeilge/data/verbs.js'), T = require(R + 'desk/ga/verb-tables.js'); require(R + 'desk/ga/data-verbs.js');
let n = 0, bad = 0; const ok = (c, m) => { n++; if (!c) { bad++; console.log('FAIL ' + m); } };
// rules, written again
const SOFT = w => /^[bcdgmpt]/.test(w) || /^f/.test(w) ? w[0] + 'h' + w.slice(1) : /^s([aeiouáéíóú]|[lnr])/.test(w) ? 'sh' + w.slice(1) : w;
const URU = w => ({ b: 'm', c: 'g', d: 'n', f: 'bh', g: 'n', p: 'b', t: 'd' }[w[0]] || '') + w;
const D = w => /^[aeiouáéíóú]/.test(w) ? "d'" + w : /^f/.test(w) && !/^f[^aeiouáéíóúlr]/.test(w) ? "d'" + SOFT(w) : SOFT(w);
const PS = { 'mé': 'me', 'tú': 'tu', 'sé': 'se', 'sí': 'si', 'muid': 'muid', 'sibh': 'sibh', 'siad': 'siad', 'someone (saor)': 'saor' };
const IRR = /^(bí|abair|beir|clois|déan|faigh|feic|ith|tabhair|tar|téigh)$/;
V.forEach(v => {
  const t = T(v, window.GA_VERBS_MORE[v.v], GA), by = {}; t.forEach(x => { by[x.id] = x; });
  ok(!!window.GA_VERBS_MORE[v.v], v.v + ': no entry in data-verbs.js (run tools/ga/build-verb-more.js)');
  ['lait', 'caite', 'fhaist', 'coinn', 'gnath', 'ord', 'subj', 'nonfinite'].concat(v.v === 'bí' ? ['gnathlait'] : []).forEach(id => ok(by[id] && by[id].rows.length, v.v + ': no ' + id));
  t.forEach(x => x.rows.forEach(r => ok(r[1] && !/undefined|null|\s$/.test(r[1]), v.v + ' ' + x.id + ' ' + r[0] + ': ' + r[1])));
  // every person of the phone's data is on the page, and none is there unmutated
  Object.keys(v.f).filter(k => k !== 'ord').forEach(k => Object.keys(v.f[k]).forEach(p => {
    const row = by[k].rows.find(r => PS[r[0]] === p), raw = v.f[k][p][0]; ok(!!row, v.v + ' ' + k + ' ' + p + ' is missing'); if (!row) return;
    let want = raw;
    if (/caite|coinn|gnath$/.test(k) && v.v !== 'abair' && !(v.v === 'faigh' && k === 'caite') && !(k === 'caite' && p === 'saor' && !/^(bí|feic|clois|téigh|tar)$/.test(v.v))) want = D(raw);
    if (v.v === 'faigh' && k === 'fhaist') want = SOFT(raw);
    ok(row[1] === want, v.v + ' ' + k + ' ' + p + ': ' + row[1] + ', expected ' + want);
  }));
  if (!IRR.test(v.v)) ['lait', 'caite', 'fhaist', 'coinn', 'gnath'].forEach(k => {
    const p = v.f[k].se ? 'se' : 'saor', raw = v.f[k][p][0], g = l => (by[k].rows.find(r => r[0].indexOf(l) === 0) || [])[1], past = k === 'caite', s = past && p === 'saor' ? raw : SOFT(raw), vow = /^[aeiouáéíóú]/.test(raw);
    ok(g('not (ní)') === (past ? 'níor ' + s : 'ní ' + s), v.v + ' ' + k + ' ní: ' + g('not (ní)'));
    ok(g('question') === (past ? 'ar ' + s : 'an ' + (vow ? raw : URU(raw))), v.v + ' ' + k + ' an: ' + g('question'));
    ok(g('that (go)') === (past ? 'gur ' + s : 'go ' + (vow ? 'n-' + raw : URU(raw))), v.v + ' ' + k + ' go: ' + g('that (go)'));
    ok(g('that not') === (past ? 'nár ' + s : 'nach ' + (vow ? 'n-' + raw : URU(raw))), v.v + ' ' + k + ' nach: ' + g('that not'));
  });
});
// the Caighdeán's own tables
const CO = __dirname + '/vendor/caighdean-2017.txt';
if (fs.existsSync(CO)) {
  const all = fs.readFileSync(CO, 'utf8').replace(/’/g, "'"), body = all.slice(all.lastIndexOf('5.4.5 An Fhoirm Spleách'), all.lastIndexOf('5.5 An tAinm Briathartha'));
  ['ABAIR', 'BEIR', 'BÍ', 'CLOIS/CLUIN', 'DÉAN', 'FAIGH', 'FEIC', 'ITH', 'TABHAIR', 'TAR', 'TÉIGH'].forEach(h => {
    const a = body.indexOf('\n' + h + '\n'), z = body.indexOf('Tábla 5', a), sec = ' ' + body.slice(a, z).replace(/[\s/]+/g, ' ') + ' ', name = h.split('/')[0].toLowerCase(), v = V.find(x => x.v === name);
    ok(a > 0 && z > a, 'no table ' + h + ' in the Caighdeán text'); if (!v) return ok(false, 'no verb ' + name);
    T(v, window.GA_VERBS_MORE[v.v], GA).forEach(t => t.rows.forEach(r => {
      if (/^(that|question|not|don)/.test(r[0]) || /-an$/.test(t.id)) return;
      let w = r[1]; if (w === 'bheith' || /^ní bhfu[ai]/.test(w)) return;   // 5.4.5 has ní bhfuair, the table does not
      ok(sec.indexOf(' ' + w + ' ') >= 0, 'Caighdeán ' + h + ' has no "' + w + '" (' + t.name + ', ' + r[0] + ')');
    }));
  });
}
// Fill it in: a few right answers beside the one shown
T(V.find(v => v.v === 'bí'), window.GA_VERBS_MORE['bí'], GA);
[['bhí', 'bhí mé'], ['bhíomar', 'bhí muid'], ['tá', 'táim'], ['go rabhaimid', 'go raibh muid']].forEach(x => ok((T.alts[x[0]] || []).indexOf(x[1]) >= 0, 'Fill it in refuses ' + x[1] + ' for ' + x[0]));
T(V.find(v => v.v === 'déan'), window.GA_VERBS_MORE['déan'], GA); ok(T.alts.rinne.indexOf('dhein') >= 0, 'dhein');
console.log(bad ? bad + ' of ' + n + ' FAILED' : 'verb tables: ' + n + ' checks passed, ' + V.length + ' verbs');
process.exit(bad ? 1 : 0);
