#!/usr/bin/env node
/* build-irregular.js: which verbs are irregular in which tense, for the Verbs tile's "Which verbs"
 * row. Writes arabiya/data/irregular.js ({tense: [verb, ...]}, commonest first) and prints a list per
 * tense to check by eye.   node tools/ar/build-irregular.js
 *
 * irregularIn(verb, tense), the rule. "Irregular (weak)" means: some form of that tense is not what a
 * sound verb of the same form would have, i.e. the verb is weak (assimilated wāw, hollow, defective),
 * doubled, or hamzated in a way that shows. The test is on the consonant skeleton of verbs.js's
 * paradigms (vowel marks and shadda dropped; hamza seats أ إ ؤ ئ ء counted as one letter, so a hamza
 * that only changes its seat, as in قَرَؤُوا, is not an irregularity; آ counts as two letters):
 *   madi:     every person is the 3rd person masculine's letters plus the person's ending
 *             (ت تم تن تما وا ن ا تا نا). قُلْتُ, رَمَيْتُ, أَحْبَبْتُ against قَالَ, رَمَى, أَحَبَّ fail.
 *   mudari, mansub, majzum: the same, after the prefix (أ ت ي ن) and with the endings ين ون ان ن
 *             (mansub and majzum: ي وا ا ن); AND the 3rd person's stem must be the past's letters (minus
 *             the initial hamza or alif of forms IV, VIII, X). يَقُولُ, يَرْمِي, يَصِلُ (وَصَلَ), آكُلُ
 *             (أَكَلَ) fail; يَكْتُبُ, يَسْأَلُ, يَقْرَأُ, يَسْتَخْرِجُ pass.
 *   a tense is the paradigm it uses: mudari, mustaqbal, la and kana the present; lam the jussive;
 *   lan the subjunctive; majhul either the past or the present; amr the jussive of the 2nd persons
 *   and the stem check, plus OVERRIDES (كُلْ, خُذْ, مُرْ drop their hamza).
 * OVERRIDES: judgement calls, listed below. */
'use strict';
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..', '..', 'arabiya');
global.window = global;
const V = require(path.join(ROOT, 'data/verbs.js'));
global.AR_BANK = [];
require(path.join(ROOT, 'data/gaps-afal.js'));

const OVERRIDES = { amr: { in: ['أَكَلَ', 'أَخَذَ', 'أَمَرَ'], out: [] } };

const letters = s => String(s || '')
  .replace(/[ً-ْٰـ]/g, '')
  .replace(/آ/g, 'ءا').replace(/[أإؤئء]/g, 'ء').replace(/ٱ/g, 'ا');
const MADI = { ana: 'ت', anta: 'ت', anti: 'ت', hiya: 'ت', antum: 'تم', antunna: 'تن', antuma: 'تما', hum: 'وا', hunna: 'ن', huma: 'ا', humaf: 'تا', nahnu: 'نا' };
const MUD = { ana: '', anta: '', huwa: '', hiya: '', nahnu: '', anti: 'ين', antum: 'ون', hum: 'ون', antuma: 'ان', huma: 'ان', humaf: 'ان', antunna: 'ن', hunna: 'ن' };
const SUB = { ana: '', anta: '', huwa: '', hiya: '', nahnu: '', anti: 'ي', antum: 'وا', hum: 'وا', antuma: 'ا', huma: 'ا', humaf: 'ا', antunna: 'ن', hunna: 'ن' };

/* a final ن before an ending ن is written once, with a shadda (سَكَنَّا, تَسْكُنَّ): not an irregularity */
const same = (a, b) => a.replace(/ن+/g, 'ن') === b.replace(/ن+/g, 'ن');
function madiDeviates(v) {
  const huwa = letters(v.f.madi.huwa);
  return Object.keys(v.f.madi).some(p => p !== 'huwa' && !same(letters(v.f.madi[p]), huwa + MADI[p]));
}
/* the 3rd person's stem against the past's letters */
function stemDeviates(v) {
  const past = letters(v.f.madi.huwa);
  const want = [4, 8, 10].indexOf(v.form) !== -1 ? past.slice(1) : past;
  return letters(v.f.mudari.huwa).slice(1) !== want;
}
function paradigmDeviates(v, mood, ends, persons) {
  const par = v.f[mood], base = letters(par.huwa).slice(1);
  return Object.keys(par).some(p => (!persons || persons.indexOf(p) !== -1) && !same(letters(par[p]).slice(1), base + ends[p]));
}
const mudIrr = v => stemDeviates(v) || paradigmDeviates(v, 'mudari', MUD);
const majzIrr = (v, persons) => stemDeviates(v) || paradigmDeviates(v, 'majzum', SUB, persons);
const mansIrr = v => stemDeviates(v) || paradigmDeviates(v, 'mansub', SUB);
function irregularIn(v, tense) {
  const ov = OVERRIDES[tense];
  if (ov && ov.in.indexOf(v.v) !== -1) return true;
  if (ov && ov.out.indexOf(v.v) !== -1) return false;
  switch (tense) {
    case 'madi': return madiDeviates(v);
    case 'mudari': case 'mustaqbal': case 'la': case 'kana': return mudIrr(v);
    case 'lam': return majzIrr(v);
    case 'lan': return mansIrr(v);
    case 'majhul': return madiDeviates(v) || mudIrr(v);
    case 'amr': return majzIrr(v, ['anta', 'anti', 'antum', 'antuma', 'antunna']);
  }
  return false;
}

if (require.main === module) {
  const byV = {}; V.forEach(v => byV[v.v] = v);
  const out = {}, rep = [];
  const strip = s => s.replace(/[ً-ْٰ]/g, '');
  Object.keys(AR_BANK.reduce((a, r) => (a[r.t] = 1, a), {})).sort().forEach(t => {
    const rows = AR_BANK.filter(r => r.t === t), verbs = {};
    rows.forEach(r => { verbs[r.v] = (verbs[r.v] || 0) + 1; });
    const irr = Object.keys(verbs).filter(x => irregularIn(byV[x], t)).sort((a, b) => byV[a].r - byV[b].r);
    out[t] = irr;
    const sent = irr.reduce((n, x) => n + verbs[x], 0);
    console.log('\n' + t + ': ' + irr.length + ' of ' + Object.keys(verbs).length + ' verbs, ' + sent + ' of ' + rows.length + ' sentences\n  ' + irr.map(x => strip(x) + ' (' + verbs[x] + ')').join(', '));
    if (process.argv.includes('--regular')) console.log('  REGULAR: ' + Object.keys(verbs).filter(x => irr.indexOf(x) === -1).map(strip).join(', '));
  });
  const js = '/* Ṭalāqa irregular verbs per tense: generated by tools/ar/build-irregular.js (the rule is documented there).\n * "Irregular (weak)", commonest first. Do not edit. */\n(function (root) {\n  var I = ' + JSON.stringify(out) + ';\n  if (typeof module !== "undefined" && module.exports) module.exports = I;\n  else root.AR_IRREGULAR = I;\n})(this);\n';
  fs.writeFileSync(path.join(ROOT, 'data/irregular.js'), js);
}
module.exports = { irregularIn };
