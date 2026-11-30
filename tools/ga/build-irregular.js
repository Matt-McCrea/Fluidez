#!/usr/bin/env node
/* ============================================================================
 * build-irregular.js: gaeilge/data/irregular.js (window.GA_IRREG) for Líofa's
 * "Which verbs" option in Briathra.   node tools/ga/build-irregular.js [--print]
 *
 * The irregular verbs of the Caighdeán are eleven: abair, beir, bí, clois, déan, faigh,
 * feic, ith, tabhair, tar, téigh. Every other verb counts as regular. For each of the
 * eleven, irregularIn(verb, tense) compares its real forms (gaeilge/data/verbs.js) with
 * the regular first-conjugation formation from its stem (the imperative), broad or
 * slender by the stem's last vowel:
 *   lait       -aim / -im, -ann / -eann          gnath      -ainn / -inn
 *   caite      the bare stem                      gnathlait  -aim / -im (bí alone has a habitual present)
 *   fhaist     -faidh / -fidh                     coinn      -fainn / -finn
 *   ord        tu: the stem, sibh: -aigí / -igí, muid: -aimis / -imis
 *   saor       the autonomous form of the tense the sentence is in (saor.caite, saor.lait,
 *              saor.fhaist, saor.coinn): -adh/-eadh, -tar/-tear, -far/-fear, -faí/-fí
 *   ag         the verbal noun: none of the eleven has a regular -adh / -eadh one
 * So déan is regular in the present and the future (déanaim, déanfaidh) and irregular in the
 * past (rinne); ith is irregular only in the future and conditional (íosfaidh); beir is
 * regular in the present, irregular in the past (rug) and future (béarfaidh).
 * Judgement calls: OVERRIDE below (verb -> tense key -> true/false).
 * ========================================================================== */
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = path.join(__dirname, '..', '..');
const IRR = ['abair', 'beir', 'bí', 'clois', 'déan', 'faigh', 'feic', 'ith', 'tabhair', 'tar', 'téigh'];
const OVERRIDE = {
  // tabharfaidh, thabharfadh: a regular verb of this shape would have -óidh, -ódh (labhróidh), so these are learnt as irregular
  tabhair: { fhaist: true, coinn: true, 'saor.fhaist': true, 'saor.coinn': true },
  // bígí and bímis are the plain imperative endings added to bí
  'bí': { ord: false }
};
const TENSES = ['lait', 'caite', 'fhaist', 'coinn', 'gnath', 'gnathlait', 'ord', 'ag', 'saor.lait', 'saor.caite', 'saor.fhaist', 'saor.coinn'];

const slender = s => /[eéií]$/.test(s.replace(/[^aeiouáéíóú]+$/, ''));
function regular(stem, t) {
  const sl = slender(stem);
  switch (t) {
    case 'lait': return { me: stem + (sl ? 'im' : 'aim'), se: stem + (sl ? 'eann' : 'ann') };
    case 'caite': return { me: stem, se: stem };
    case 'fhaist': return { me: stem + (sl ? 'fidh' : 'faidh'), se: stem + (sl ? 'fidh' : 'faidh') };
    case 'coinn': return { me: stem + (sl ? 'finn' : 'fainn'), se: stem + (sl ? 'feadh' : 'fadh') };
    case 'gnath': return { me: stem + (sl ? 'inn' : 'ainn'), se: stem + (sl ? 'eadh' : 'adh') };
    case 'gnathlait': return { me: stem + (sl ? 'im' : 'aim'), se: stem + (sl ? 'eann' : 'ann') };
    case 'saor.caite': return { saor: stem + (sl ? 'eadh' : 'adh') };
    case 'saor.lait': return { saor: stem + (sl ? 'tear' : 'tar') };
    case 'saor.fhaist': return { saor: stem + (sl ? 'fear' : 'far') };
    case 'saor.coinn': return { saor: stem + (sl ? 'fí' : 'faí') };
    case 'ord': return { tu: stem, sibh: stem + (sl ? 'igí' : 'aigí'), muid: stem + (sl ? 'imis' : 'aimis') };
  }
  return null;
}
function irregularIn(verb, tense) {
  const ov = OVERRIDE[verb.v] && OVERRIDE[verb.v][tense];
  if (ov !== undefined) return ov;
  if (IRR.indexOf(verb.v) === -1) return false;
  if (tense === 'ag') return true;
  const key = tense.replace(/^saor\./, '');
  const real = verb.f[key];
  const rule = regular(verb.v, tense);
  if (!real || !rule) return false;
  // th + t is written t: ith, itear (not ithtear)
  return Object.keys(rule).some(p => (real[p] || [])[0] !== rule[p].replace(/tht/g, 't'));
}

function load() {
  const w = {}; w.window = w;
  const ctx = vm.createContext(w);
  vm.runInContext(fs.readFileSync(path.join(ROOT, 'gaeilge/data/verbs.js'), 'utf8'), ctx);
  vm.runInContext(fs.readFileSync(path.join(ROOT, 'gaeilge/data/gaps-briathra.js'), 'utf8'), ctx);
  return { verbs: w.GA_VERBS, bank: w.GA_BANK.filter(g => g.k === 'briathra') };
}
const rowKey = g => (g.t === 'saor' && g.tt ? 'saor.' + g.tt : g.t);

if (require.main === module) {
  const { verbs, bank } = load();
  verbs.sort((a, b) => a.r - b.r);
  const out = {}, lines = [];
  TENSES.forEach(t => {
    out[t] = verbs.filter(v => irregularIn(v, t)).map(v => v.v);
    const rows = bank.filter(g => rowKey(g) === t), inBank = new Set(rows.map(g => g.v));
    const list = out[t].filter(v => inBank.has(v));
    const n = rows.filter(g => list.indexOf(g.v) !== -1).length;
    lines.push(`${t}: ${list.length} irregular verbs with sentences, ${n} of ${rows.length} sentences\n   irregular: ${list.join(' ')}\n   regular among the eleven: ${IRR.filter(v => inBank.has(v) && list.indexOf(v) === -1).join(' ')}`);
  });
  console.log(process.argv.includes('--print') ? lines.join('\n') : lines.map(l => l.split('\n')[0]).join('\n'));
  const header = `/* ============================================================================
 * IRREGULAR: GENERATED by tools/ga/build-irregular.js. Do not edit.
 * { tense: [irregular verbs] }; saor has one list per tense (saor.caite ...).
 * The eleven irregular verbs, tense by tense; the rule is in the generator (irregularIn).
 * ========================================================================== */
`;
  fs.writeFileSync(path.join(ROOT, 'gaeilge/data/irregular.js'), header + '(function (w) {\nw.GA_IRREG = ' + JSON.stringify(out) + ';\n})(window);\n');
}
module.exports = { irregularIn, rowKey };
