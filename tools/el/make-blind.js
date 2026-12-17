#!/usr/bin/env node
/* Blind-judge sheets for the Áptaista grammar banks: a sample of rows without their answer.
 *   node tools/el/make-blind.js            -> tools/el/judge/<bank>-N.json (chunks of 60)
 * Every row of opsi and antonymies; 40% of rimata, ptoseis, epitheta, arithmoi, stratified by
 * card key and band (seeded, so the same build gives the same sample). Each item shows the
 * sentence, the English, the cue and the options shuffled; never the answer, the accepted forms
 * or the why line (which names the answer). The judge writes <bank>-N.picks.json:
 *   [{id, pick, also?: [option...], bad?: "note"}]
 * pick = the option text the judge would put in; also = other options acceptable in that
 * sentence; bad = the sentence is unnatural or the English does not match. Then score-blind.js.
 * Do not rebuild the banks between packing and scoring: ids are row positions. */
'use strict';
const fs = require('fs');
const path = require('path');
const BANKS = ['rimata', 'opsi', 'ptoseis', 'antonymies', 'epitheta', 'arithmoi'];
const ALL = new Set(['opsi', 'antonymies']), SHARE = 0.4, SIZE = +(process.argv[2] || 60);
const dir = path.join(__dirname, 'judge'); fs.mkdirSync(dir, { recursive: true });
fs.readdirSync(dir).filter(f => /^[a-z]+-\d+\.json$/.test(f)).forEach(f => fs.unlinkSync(path.join(dir, f)));
let seed = 20261217;
const rnd = () => ((seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648);
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
let total = 0;
for (const k of BANKS) {
  global.window = {};
  require(path.join(__dirname, '..', '..', 'ellinika', 'data', `gaps-${k}.js`));
  const rows = window.EL_BANK.map((x, id) => Object.assign({ id }, x));
  let pick = rows;
  if (!ALL.has(k)) {
    const groups = {};
    rows.forEach(x => (groups[x.card + '|' + x.b] = groups[x.card + '|' + x.b] || []).push(x));
    pick = [];
    Object.keys(groups).sort().forEach(g => pick.push(...shuffle(groups[g]).slice(0, Math.ceil(groups[g].length * SHARE))));
    pick.sort((a, b) => a.id - b.id);
  }
  const items = shuffle(pick).map(x => ({ id: x.id, q: x.q, e: x.e, c: x.c, o: shuffle(x.o) }));
  for (let i = 0, n = 1; i < items.length; i += SIZE, n++) {
    const chunk = items.slice(i, i + SIZE);
    fs.writeFileSync(path.join(dir, `${k}-${n}.json`), '[' + chunk.map(c => JSON.stringify(c)).join(',\n') + ']\n');
  }
  console.log(`${k}: ${items.length} of ${rows.length} rows in ${Math.ceil(items.length / SIZE)} sheets`);
  total += items.length;
}
console.log(`total ${total}`);
