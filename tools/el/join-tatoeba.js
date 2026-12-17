// usage: bzcat eng_sentences.tsv.bz2 | node join-tatoeba.js ell_sentences.tsv ell-eng_links.tsv
// Prints: greekId, greek, englishId, english (tab separated), one row per linked pair.
const fs = require('fs');
const el = new Map();
for (const l of fs.readFileSync(process.argv[2], 'utf8').split('\n')) { const p = l.split('\t'); if (p[2]) el.set(p[0], p[2]); }
const links = new Map(); // englishId -> [greekIds]
for (const l of fs.readFileSync(process.argv[3], 'utf8').split('\n')) {
  const [a, b] = l.split('\t'); if (!b || !el.has(a)) continue;
  if (!links.has(b)) links.set(b, []); links.get(b).push(a);
}
const rl = require('readline').createInterface({ input: process.stdin });
rl.on('line', (l) => { const p = l.split('\t'); const g = links.get(p[0]); if (g && p[2]) for (const id of g) process.stdout.write(id + '\t' + el.get(id) + '\t' + p[0] + '\t' + p[2] + '\n'); });
