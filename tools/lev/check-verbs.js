#!/usr/bin/env node
/* node tools/lev/check-verbs.js [--list] [--out file]
 * Conjugates every verb of the Wiktionary extract that has a conjugation table, from its past and b- present (the head of the entry) and its form, and compares
 * every cell the table has (past, b- present, bare present, orders) with the conjugator (docs/levantine/PLAN.md, Checking item 3).
 * Comparison, after the Amman rules (we is bi-n-, not mn-; bit- and bt- are one; e and o are i and u, which Wiktionary uses for the same vowel):
 *   same    the same letters
 *   colour  the same consonants and long vowels, the vowel after the person prefix differs (yiktub, yoktob)
 *   short   the same consonants and long vowels, other short vowels differ
 *   shape   a different shape: consonants, length or syncope
 *   none    the table has no such cell
 * A cell with several forms in the table counts as the best of them. src/verb-fix.json lists inputs to correct (past, pres, form) and cells accepted as an
 * Amman difference, each with a reason and the native reader's sign-off (null until signed). Exit 1 only on a crash; the numbers are the report. */
'use strict';
const fs = require('fs'), path = require('path');
const W = require('./wikt.js'), R = require('./read.js'), C = require('./conj.js');
const FIX = JSON.parse(fs.readFileSync(path.join(__dirname, 'src', 'verb-fix.json'), 'utf8'));
const args = process.argv.slice(2), LIST = args.includes('--list'), OUT = args.includes('--out') ? args[args.indexOf('--out') + 1] : null;

const key0 = (s, tense, p) => {
  let t = R.normTr(s).replace(/o/g, 'u').replace(/e/g, 'i').replace(/^ʔ(?=[aiuāīū])/, '');
  if (tense === 'pres') {
    if (p === 'iḥna') t = t.replace(/^(bi|mi|b|m)?(?=n)/, '');
    else t = t.replace(/^bit/, 'bt').replace(/^bi(?=[yt])/, 'b');
    t = t.replace(/^b[iu](?=[^aiuāīūēō])/, 'b');
  }
  return t;
};
const VOW = /[aiuāīūēō]/g;
const key1 = (k, tense) => tense === 'imp' ? k.replace(/^[iu](?=[^aiuāīūēō][^aiuāīūēō])/, '') : k.replace(/^(b?)([ytn]|a)[iu](?=[^aiuāīūēō][^aiuāīūēō])/, '$1$2');
const skel = k => k.replace(/[aiu]/g, '');
const rank = { same: 0, colour: 1, short: 2, shape: 3 };
function cmp(mine, theirs, tense, p) {
  const m0 = key0(mine, tense, p); let best = 'shape';
  for (const t of theirs) {
    const t0 = key0(t.tr, tense, p); let k;
    if (m0 === t0) k = 'same';
    else if (key1(m0, tense) === key1(t0, tense)) k = 'colour';
    else if (skel(m0) === skel(t0)) k = 'short';
    else k = 'shape';
    if (rank[k] < rank[best]) best = k;
  }
  return best;
}
const entries = W.entries().filter(e => e.pos === 'verb' && e.table);
const stats = { verbs: 0, skipped: 0, cells: 0, same: 0, colour: 0, short: 0, shape: 0, byTense: {}, byTpl: {}, accepted: 0 };
const lines = [], shapeEx = {};
const accept = FIX.accept || {};
for (const e of entries) {
  const fx = (FIX.inputs || {})[e.word] || {};
  const th = e.table.pres && e.table.pres.huwwe && e.table.pres.huwwe[0].tr;
  const past = fx.past || (e.table.past && e.table.past.huwwe && e.table.past.huwwe[0].tr) || e.tr, pres = fx.pres || (/^ba[^aiuāīūēō]/.test(R.normTr(e.presTr)) && th ? th : e.presTr), form = fx.form || e.form;
  if (!past || !pres || !form) { stats.skipped++; continue; }
  let r; try { r = C.conj({ past, pres, form, cells: fx.cells }); } catch (err) { stats.skipped++; lines.push('CRASH ' + e.word + ' ' + err.message); continue; }
  stats.verbs++;
  const tpl = (e.tpl || []).join('+') || form;
  for (const tense of ['past', 'pres', 'subj', 'imp']) {
    const tb = e.table[tense]; if (!tb) continue;
    const st = (stats.byTense[tense] = stats.byTense[tense] || { same: 0, colour: 0, short: 0, shape: 0 });
    for (const p of Object.keys(tb)) {
      if (!r[tense][p]) continue;
      let k = cmp(r[tense][p], tb[p], tense, p);
      stats.cells++;
      if (k !== 'same' && accept[e.word + '|' + tense + '.' + p]) { stats.accepted++; k = 'same'; }
      stats[k]++; st[k]++;
      const bt = (stats.byTpl[tpl] = stats.byTpl[tpl] || { cells: 0, same: 0 }); bt.cells++; if (k === 'same') bt.same++;
      if (k !== 'same') {
        lines.push([k, e.word, e.tr, form, tpl, tense + '.' + p, 'mine ' + r[tense][p], 'wikt ' + tb[p].map(x => x.tr).join(' / ')].join('\t'));
        if (k === 'shape') { const kk = tense + '.' + p + ' ' + tpl; (shapeEx[kk] = shapeEx[kk] || []).push(e.tr + ': ' + r[tense][p] + ' vs ' + tb[p][0].tr); }
      }
    }
  }
}
const pct = (a, b) => (b ? (100 * a / b).toFixed(1) : '0') + '%';
console.log('verbs conjugated ' + stats.verbs + ' (skipped ' + stats.skipped + ' without past, present or form)');
console.log('cells compared ' + stats.cells + ': same ' + stats.same + ' (' + pct(stats.same, stats.cells) + '), colour ' + stats.colour + ', short-vowel ' + stats.short + ', shape ' + stats.shape + (stats.accepted ? ', accepted by verb-fix ' + stats.accepted : ''));
for (const t of Object.keys(stats.byTense)) { const s = stats.byTense[t], n = s.same + s.colour + s.short + s.shape; console.log('  ' + t.padEnd(5) + ' same ' + pct(s.same, n) + ' (' + n + ' cells)  colour ' + s.colour + '  short ' + s.short + '  shape ' + s.shape); }
const tpls = Object.entries(stats.byTpl).sort((a, b) => (b[1].cells - b[1].same) - (a[1].cells - a[1].same)).slice(0, 12);
console.log('classes with most disagreements (template: same/cells)');
tpls.forEach(([k, v]) => console.log('  ' + k.padEnd(28) + v.same + '/' + v.cells));
console.log('first shape differences');
Object.entries(shapeEx).sort((a, b) => b[1].length - a[1].length).slice(0, 14).forEach(([k, v]) => console.log('  ' + k.padEnd(30) + v.length + '  e.g. ' + v.slice(0, 2).join(' ; ')));
if (OUT) fs.writeFileSync(OUT, lines.sort().join('\n') + '\n');
if (LIST) console.log(lines.join('\n'));
