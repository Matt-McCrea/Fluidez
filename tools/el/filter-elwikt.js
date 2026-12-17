// Stream filter for the 1.1 GB Greek-edition kaikki file. Reads JSONL on stdin,
// keeps Modern Greek entries of the useful parts of speech (not proper names, 229 MB of them), drops bulky fields.
const rl = require('readline').createInterface({ input: process.stdin, crlfDelay: Infinity });
const POS = new Set(['verb', 'noun', 'adj', 'adv', 'num', 'pron', 'det', 'prep', 'conj', 'particle', 'intj', 'article']);
let n = 0, kept = 0;
rl.on('line', (l) => {
  n++;
  let o; try { o = JSON.parse(l); } catch (e) { return; }
  if (o.lang_code !== 'el' || !POS.has(o.pos)) return;
  const senses = (o.senses || []).slice(0, 4).map((s) => ({ glosses: s.glosses, tags: s.tags, raw_tags: s.raw_tags, form_of: s.form_of, alt_of: s.alt_of }));
  process.stdout.write(JSON.stringify({ word: o.word, pos: o.pos, forms: o.forms, senses, tags: o.tags, head_templates: o.head_templates }) + '\n');
  kept++;
});
rl.on('close', () => console.error('elwikt filter: read ' + n + ' kept ' + kept));
