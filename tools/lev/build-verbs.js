#!/usr/bin/env node
/* node tools/lev/build-verbs.js
 * Conjugates every verb of the lexicon that has a past and a b- present, and writes src/verbs.json for the desk's Verbs pages, the look-up and the drill:
 *   [{ x, tr, pr, prTr, form, cls, en, past, subj, pres, imp, ap }]   persons ana inta inti huwwe hiyye iḥna intu humme, in Latin;
 * the future (raḥ + the bare present), the negatives (mā + the form) and the participle's feminine and plural come from conj.js at run time.
 * The Arabic script of each form is not built here: it needs the Latin-to-script step of the desk build (read.js markFrom works on a bare spelling). */
'use strict';
const fs = require('fs'), path = require('path');
const C = require('./conj.js'), L = require('./lex.js');
const FIX = JSON.parse(fs.readFileSync(path.join(__dirname, 'src', 'verb-fix.json'), 'utf8'));
const out = []; let skipped = 0;
for (const o of L.loadLex()) {
  if (o.pos !== 'verb' || !o.form || !o.prTr) continue;
  const bare = o.x.replace(/[ً-ْ]/g, ''), pf = (FIX.presFix || {})[bare + '|' + o.tr] || {}, fx = Object.assign({}, (FIX.inputs || {})[bare] || {}, pf.past ? { past: pf.past } : {});
  try {
    const r = C.conj({ past: fx.past || o.tr, pres: fx.pres || o.prTr, form: fx.form || o.form, cells: fx.cells });
    out.push({ x: o.x, tr: o.tr, pr: o.pr, prTr: o.prTr, form: o.form, cls: o.cls, en: o.en, past: r.past, subj: r.subj, pres: r.pres, imp: r.imp, ap: r.ap });
  } catch (e) { skipped++; }
}
fs.writeFileSync(path.join(__dirname, 'src', 'verbs.json'), JSON.stringify(out));
console.log('verbs conjugated ' + out.length + ' (skipped ' + skipped + ') -> src/verbs.json');
