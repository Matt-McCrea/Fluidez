#!/usr/bin/env node
/* Look a Greek word up in our data and in both Wiktionaries, side by side.
 *   node tools/el/lookup.js γράφω πόλη μεγάλος [--full]
 *   node tools/el/lookup.js --attest "φράση" ...   counts the phrase in Tatoeba (data only) and in the Wiktionaries' examples, with the rank of each word in el_50k
 * For each word: our table (verbs.js, nouns.js, words.js, function words), then the English kaikki forms
 * and the Greek kaikki forms grouped by tags (first 30 rows, --full for all), then the disagreements:
 * every form of ours that the English or the Greek Wiktionary does not list anywhere on the page, and
 * the first form of each English cell that we do not have. Reads the caches in tools/el/vendor
 * (tools/el/extract.js and extract.js --el); a word missing from cache-el.json is reported as such. */
'use strict';
const path = require('path');
const L = require('./lib.js');
const D = path.join(L.ROOT, 'ellinika', 'data');
const ATTEST = process.argv.includes('--attest');
if (ATTEST) {
  const fs = require('fs'), readline = require('readline');
  const bare = (x) => String(x).normalize('NFD').replace(/[\u0300-\u036f]/g, '').normalize('NFC').toLowerCase().replace(/ς/g, 'σ');
  const phrases = process.argv.slice(2).filter((a) => !a.startsWith('--'));
  const esc = (x) => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/\s+/g, '\\s+');
  const mk = (q) => new RegExp('(^|[^\\p{L}])' + esc(bare(q).trim()) + '(?=$|[^\\p{L}])', 'u');
  const rxs = phrases.map(mk), res = phrases.map(() => ({ w: 0, t: 0, ex: [] }));
  const rank = new Map(); try { fs.readFileSync(path.join(L.V, 'el_50k.txt'), 'utf8').split('\n').forEach((l, i) => { const w = l.split(' ')[0]; if (w && !rank.has(w)) rank.set(w, i + 1); }); } catch (e) { /* no list */ }
  (async () => {
    const tat = path.join(L.V, 'tatoeba-el-en.tsv');
    if (fs.existsSync(tat)) fs.readFileSync(tat, 'utf8').split('\n').forEach((l) => { const c = l.split('\t'), el = bare(c[1] || ''); rxs.forEach((r, i) => { if (r.test(el)) { res[i].t++; if (res[i].ex.length < 4) res[i].ex.push('Tatoeba: ' + c[1] + '  |  ' + c[3]); } }); });
    for (const f of ['kaikki-greek.jsonl', 'elwikt-greek.jsonl']) {
      const src = path.join(L.V, f); if (!fs.existsSync(src)) continue;
      await new Promise((ok) => { const rl = readline.createInterface({ input: fs.createReadStream(src, { encoding: 'utf8' }), crlfDelay: Infinity });
        rl.on('line', (l) => { if (l.indexOf('"text"') < 0) return; let d; try { d = JSON.parse(l); } catch (e) { return; }
          const seen = new Set(); const ex = (e) => { const t = bare((e && (e.text || e)) || ''); if (typeof t === 'string' && t) rxs.forEach((r, i) => { if (r.test(t) && !seen.has(i + t)) { seen.add(i + t); res[i].w++; if (res[i].ex.length < 6) res[i].ex.push('Wiktionary (' + d.word + '): ' + String(e.text || e).slice(0, 140)); } }); };
          (d.senses || []).forEach((s) => (s.examples || []).forEach(ex)); (d.examples || []).forEach(ex); });
        rl.on('close', ok); });
    }
    phrases.forEach((q, i) => {
      console.log('"' + q + '": Tatoeba ' + res[i].t + ', Wiktionary examples ' + res[i].w + (res[i].t + res[i].w === 0 ? '   (not attested: check it with a person)' : ''));
      console.log('   rank in el_50k: ' + q.split(/\s+/).map((w) => w + ' ' + (rank.get(w.normalize('NFC').toLowerCase()) || rank.get(bare(w)) || 'not in the list')).join(', '));
      res[i].ex.forEach((e) => console.log('   ' + e));
    });
  })();
} else {
const args = process.argv.slice(2).filter((a) => !a.startsWith('--'));
const FULL = process.argv.includes('--full');
if (!args.length) { console.log('usage: node tools/el/lookup.js λέξη [λέξη ...] [--full]'); process.exit(0); }

const V = require(path.join(D, 'verbs.js'));
const { EL_NOUNS: N, EL_ADJ: A } = require(path.join(D, 'nouns.js'));
const W = require(path.join(D, 'words.js'));
const FW = L.loadJSON(path.join(__dirname, 'src', 'function-words.json'));
const en = L.loadEn();
const el = L.loadJSON(path.join(L.V, 'cache-el.json'), []);

const group = (forms) => { const m = new Map(); for (const [f, t] of forms) { const k = Array.isArray(t) ? t.join(' ') : t; if (!m.has(k)) m.set(k, []); m.get(k).push(f); } return [...m]; };
const show = (title, forms) => {
  const g = group(forms);
  console.log('  ' + title + ' (' + forms.length + ' forms)');
  for (const [t, fs] of (FULL ? g : g.slice(0, 30))) console.log('    ' + (t || '(no tags)') + ': ' + fs.join(', '));
  if (!FULL && g.length > 30) console.log('    ... ' + (g.length - 30) + ' more rows (--full)');
};
const collect = (o, out, pre) => {
  if (o === null || o === undefined) return;
  if (typeof o === 'string') { out.push([pre, o]); return; }
  if (Array.isArray(o)) { o.forEach((x, i) => collect(x, out, pre + '.' + i)); return; }
  for (const [k, v] of Object.entries(o)) if (!['en', 'cls', 'r', 'b', 'g', 'base', 'why'].includes(k)) collect(v, out, pre ? pre + '.' + k : k);
};

for (const w of args) {
  console.log('\n=== ' + w);
  const ours = [];
  const verb = V[(V.INDEX || {})[w]];
  if (verb) { console.log('ours: verb ' + verb.v + ' "' + verb.en + '" class ' + verb.cls + ', band ' + verb.b + (verb.dpn ? ', medio-passive lemma' : '') + (verb.la ? ', also spelt ' + verb.la.join(' ') : ''));
    for (const c of ['pres', 'impf', 'aor', 'dep', 'impC', 'impS']) if (verb[c] !== undefined) console.log('  ' + c.padEnd(5) + ' ' + (verb[c] ? verb[c].map((x) => x || '—').join(', ') : 'null'));
    console.log('  inf ' + verb.inf + '   ger ' + verb.ger + '   ppp ' + verb.ppp);
    if (verb.mp) for (const c of ['pres', 'impf', 'aor', 'dep', 'imp']) console.log('  mp.' + c.padEnd(5) + ' ' + (verb.mp[c] || []).map((x) => x || '—').join(', '));
    if (verb.alt) console.log('  alt ' + Object.entries(verb.alt).map(([k, v]) => k + ': ' + v.join('/')).join('; '));
    collect(verb, ours, ''); }
  if (N[w]) { const x = N[w]; console.log('ours: noun ' + w + ' (' + x.g + ')' + (x.ind ? ' indeclinable' : '') + '   [nom acc gen voc]');
    console.log('  sg ' + (x.sg ? x.sg.map((f) => f || '—').join(', ') : 'none') + '\n  pl ' + (x.pl ? x.pl.map((f) => f || '—').join(', ') : 'none'));
    if (x.alt) console.log('  alt ' + JSON.stringify(x.alt)); collect(x, ours, ''); }
  if (A[w]) { const a = A[w]; console.log('ours: adjective ' + w + ' (' + a.cls + ')   [nom acc gen voc]');
    for (const g of ['m', 'f', 'n']) console.log('  ' + g + ' sg ' + a[g].sg.map((f) => f || '—').join(', ') + ' | pl ' + a[g].pl.map((f) => f || '—').join(', '));
    if (a.cmp || a.sup) console.log('  comparative ' + (a.cmp || '—') + ', superlative ' + (a.sup || '—')); collect(a, ours, ''); }
  for (const x of W) if (x.el === w) console.log('ours: word "' + x.en + '" ' + x.pos + (x.art ? ' ' + x.art : '') + ', rank ' + x.r + ', band ' + x.b);
  const fw = FW.words.find((x) => x.el === w || (x.forms || []).includes(w)); if (fw) console.log('ours: function word ' + fw.el + ' (' + fw.pos + ') "' + fw.en + '"');
  if (!ours.length && !fw && !W.some((x) => x.el === w)) console.log('ours: not in the data');

  const E = en.filter((e) => e.w === w);
  const EL = el.filter((e) => e.w === w);
  const enForms = new Set(), elForms = new Set();
  for (const e of E) { console.log('English Wiktionary: ' + e.pos + (e.formOf ? ' (form of ' + e.formOf + ')' : '') + (e.altOf ? ' (alt of ' + e.altOf + ')' : '') + ' ' + (e.tmpl || '') + ' "' + (e.gl[0] ? e.gl[0].g : '') + '"');
    show('forms', e.forms); for (const [f] of e.forms) for (const x of L.splitForms(f)) enForms.add(x.replace(/^θα /, '')); }
  if (!E.length) console.log('English Wiktionary: no page');
  for (const e of EL) { console.log('Greek Wiktionary: ' + e.pos + ' "' + (e.gl[0] || '') + '"'); show('forms', e.forms); for (const [f] of e.forms) for (const x of L.splitForms(f)) for (const y of x.split(' ')) elForms.add(y); }
  if (!EL.length) console.log('Greek Wiktionary: not in cache-el.json (run extract.js --el after a build, or the page has no table)');

  if (ours.length) {
    const lemma = verb ? verb.v : w;
    const flag = [];
    for (const [k, f] of ours) for (const t of f.replace(/^να /, '').split(' ')) {
      if (t === lemma) continue;
      const inEn = enForms.has(t) || enForms.has(f), inEl = elForms.has(t);
      if (E.length && !inEn) flag.push(k + ' ' + f + ': not on the English page');
      if (EL.length && !inEl) flag.push(k + ' ' + f + ': not on the Greek page');
    }
    console.log(flag.length ? 'disagreements (' + flag.length + '):\n  ' + flag.join('\n  ') : 'disagreements: none (every form of ours is on the pages that exist)');
  }
}
}
