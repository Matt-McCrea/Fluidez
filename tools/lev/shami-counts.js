#!/usr/bin/env node
/* Word counts from the Jordanian and Palestinian parts of the Shami corpus (Apache 2.0, tweets).
   Counts only: the text is read from the two files named on the command line and not kept.
   Output tools/lev/vendor/shami-counts.json: { src, tokens: {jo, ps}, counts: { word: [jo, ps] } }
   Words are folded the way the lexicon folds them (marks off, alif and hamza forms together, ة kept, ى as ي).
     node tools/lev/shami-counts.js <jordinian.txt> <Palestinian.txt>   (vendor-get.sh does this) */
const fs = require('fs'), path = require('path');
const OUT = path.join(__dirname, 'vendor', 'shami-counts.json');
const MARKS = /[ؐ-ًؚ-ٰٟۖ-ۭـ]/g;
function fold(w) {
  return w.replace(MARKS, '').replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/[ؤئ]/g, 'ء').replace(/[گڨ]/g, 'ق');
}
function count(file) {
  const m = new Map(); let n = 0;
  for (const line of fs.readFileSync(file, 'utf8').split('\n')) {
    for (const t of line.split(/[^ء-يٱپچڤگڨ]+/)) {
      if (!t || t.length > 20) continue;
      const w = fold(t); if (!w) continue;
      m.set(w, (m.get(w) || 0) + 1); n++;
    }
  }
  return { m, n };
}
if (require.main === module) {
  const [jf, pf] = process.argv.slice(2);
  if (!jf || !pf) { console.error('usage: node shami-counts.js jordinian.txt Palestinian.txt'); process.exit(1); }
  const j = count(jf), p = count(pf), counts = {};
  for (const [w, c] of j.m) counts[w] = [c, 0];
  for (const [w, c] of p.m) (counts[w] || (counts[w] = [0, 0]))[1] = c;
  for (const w of Object.keys(counts)) if (counts[w][0] + counts[w][1] < 2) delete counts[w];
  fs.writeFileSync(OUT, JSON.stringify({ src: 'GU-CLASP/shami-corpus Data/jordinian.txt, Palestinian.txt (counts only)', tokens: { jo: j.n, ps: p.n }, counts }));
  console.log('tokens jo', j.n, 'ps', p.n, 'types kept', Object.keys(counts).length);
}
module.exports = { fold };
