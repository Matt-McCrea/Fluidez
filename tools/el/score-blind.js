#!/usr/bin/env node
/* Score the blind judge's picks against the banks' computed answers.
 *   node tools/el/score-blind.js [bank...]
 * A pick agrees when it is the answer or an accepted form (x). Lists every disagreement,
 * every option the judge also accepts that the bank marks wrong, and every bad item. */
'use strict';
const fs = require('fs');
const path = require('path');
const BANKS = process.argv.slice(2).length ? process.argv.slice(2) : ['rimata', 'opsi', 'ptoseis', 'antonymies', 'epitheta', 'arithmoi'];
const dir = path.join(__dirname, 'judge');
const out = [], sum = [];
let N = 0, A = 0;
for (const k of BANKS) {
  global.window = {};
  require(path.join(__dirname, '..', '..', 'ellinika', 'data', `gaps-${k}.js`));
  const rows = window.EL_BANK;
  let n = 0, agree = 0, also = 0, bad = 0;
  fs.readdirSync(dir).filter(f => f.startsWith(k + '-') && f.endsWith('.picks.json')).sort().forEach(f => {
    JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')).forEach(p => {
      const x = rows[p.id]; if (!x) { out.push(`MISSING ${k}#${p.id}`); return; }
      n++;
      const ok = [x.a].concat(x.x || []);
      const line = `${k}#${p.id} [${x.b} ${x.card}] ${x.q}  (${x.e})  answer ${x.a}${x.x ? ' (also ' + x.x.join(', ') + ')' : ''}`;
      if (ok.includes(p.pick)) agree++; else out.push(`DIFF ${line}; judge ${p.pick}`);
      (p.also || []).filter(o => !ok.includes(o)).forEach(o => { also++; out.push(`ALSO ${line}; judge also ${o}`); });
      if (p.bad) { bad++; out.push(`BAD  ${line}; ${p.bad}`); }
    });
  });
  N += n; A += agree;
  sum.push(`${k}: ${agree} of ${n} agree (${n ? (100 * agree / n).toFixed(1) : 0}%); ${n - agree} differ; ${also} second right options; ${bad} bad items`);
}
sum.push(`all: ${A} of ${N} agree (${N ? (100 * A / N).toFixed(1) : 0}%)`);
console.log(sum.join('\n'));
out.forEach(l => console.log(l));
