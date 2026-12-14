'use strict';
/* Shared by tools/ru/lookup.js and tools/ru/stress.js: every form and its stress from the three local sources.
 *   phone  russkiy/data/words.js, nouns.js, verbs.js (gated, judged)
 *   open   tools/ru/vendor/nouns.csv adjectives.csv verbs.csv others.csv (OpenRussian, apostrophe after the stressed vowel)
 *   wikt   tools/ru/vendor/kaikki-russian.jsonl (Wiktionary), read once into tools/ru/vendor/wikt-forms.tsv, which is rebuilt when the jsonl is newer
 * An index maps a bare form (no stress mark, lower case, ё kept) to { phone, open, wikt }, each a Set of marked forms.
 * A word of one vowel carries no mark in the index; a form with no mark and two vowels says nothing about stress and is left out. */
const fs = require('fs'), path = require('path'), readline = require('readline');
const ROOT = path.resolve(__dirname, '../..') + '/', V = ROOT + 'tools/ru/vendor/';
const RU = require(ROOT + 'russkiy/js/ru-text.js');
const ACUTE = '́', VOW = /[аеёиоуыэюя]/gi;
const strip = s => String(s).normalize('NFC').replace(/[̀́]/g, '').toLowerCase();
const vowels = s => (String(s).match(VOW) || []).length;
/* one token to its index form, or '' if it carries no stress information */
function clean(t) {
  t = RU.fromApostrophe(String(t)).normalize('NFC').toLowerCase().replace(/[*\/]/g, '').replace(/[^Ѐ-ӿ́]/g, '');
  if (!/[Ѐ-ӿ]/.test(t)) return '';
  t = t.replace(/́/g, ACUTE);
  const n = vowels(t);
  if (n <= 1 || /ё/.test(t)) return t.replace(/́/g, '');
  return t.indexOf(ACUTE) >= 0 ? t : '';
}
function add(idx, src, raw) {
  String(raw == null ? '' : raw).split(/[\s,;]+/).forEach(tok => {
    const f = clean(tok); if (!f) return; const k = strip(f);
    const e = idx.get(k) || {}; (e[src] = e[src] || new Set()).add(f); idx.set(k, e);
  });
}
function csv(file) {
  if (!fs.existsSync(file)) return [];
  const L = fs.readFileSync(file, 'utf8').split('\n'), head = L[0].split('\t');
  return L.slice(1).filter(Boolean).map(l => { const c = l.split('\t'), o = {}; head.forEach((h, i) => { o[h] = c[i]; }); return o; });
}
function loadPhone(idx) {
  const W = require(ROOT + 'russkiy/data/words.js'), N = require(ROOT + 'russkiy/data/nouns.js'), Vb = require(ROOT + 'russkiy/data/verbs.js');
  W.forEach(w => add(idx, 'phone', w.ru));
  Object.keys(N).forEach(k => { add(idx, 'phone', k); [].concat(N[k].sg || [], N[k].pl || []).forEach(f => add(idx, 'phone', f)); });
  const SKIP = { en: 1, b: 1, asp: 1, pair: 1, rank: 1, th: 1, pos: 1 };
  (function walk(o, k) { if (typeof o === 'string') { if (!SKIP[k]) add(idx, 'phone', o); } else if (Array.isArray(o)) o.forEach(x => walk(x, k)); else if (o && typeof o === 'object') Object.keys(o).forEach(j => walk(o[j], j)); })(Vb);
}
function loadOpen(idx) {
  ['nouns', 'adjectives', 'verbs', 'others'].forEach(f => csv(V + f + '.csv').forEach(r => { Object.keys(r).forEach(c => { if (!/^(bare|translations_|gender|partner|animate|indeclinable|sg_only|pl_only|aspect)/.test(c)) add(idx, 'open', r[c]); }); add(idx, 'open', r.accented); }));
}
const META = { romanization: 1, 'table-tags': 1, 'inflection-template': 1, class: 1 };
function wiktTsv() { return V + 'wikt-forms.tsv'; }
function buildWikt() {
  const src = V + 'kaikki-russian.jsonl', out = wiktTsv();
  if (!fs.existsSync(src)) return Promise.resolve(false);
  if (fs.existsSync(out) && fs.statSync(out).mtimeMs > fs.statSync(src).mtimeMs) return Promise.resolve(true);
  process.stderr.write('reading Wiktionary once (about a minute)...\n');
  const idx = new Map(), rl = readline.createInterface({ input: fs.createReadStream(src, { encoding: 'utf8' }), crlfDelay: Infinity });
  return new Promise(ok => {
    rl.on('line', l => {
      if (!l) return; let d; try { d = JSON.parse(l); } catch (e) { return; }
      (d.forms || []).forEach(f => { if (!f || !f.form || (f.tags || []).some(t => META[t])) return; add(idx, 'wikt', f.form); });
      add(idx, 'wikt', d.word && vowels(d.word) <= 1 ? d.word : '');
    });
    rl.on('close', () => { const o = []; idx.forEach((e, k) => o.push(k + '\t' + [...e.wikt].join(','))); fs.writeFileSync(out, o.join('\n') + '\n'); ok(true); });
  });
}
function loadWikt(idx) {
  const f = wiktTsv(); if (!fs.existsSync(f)) return false;
  fs.readFileSync(f, 'utf8').split('\n').forEach(l => { if (!l) return; const [k, v] = l.split('\t'); const e = idx.get(k) || {}; e.wikt = new Set(v.split(',').filter(Boolean)); idx.set(k, e); });
  return true;
}
async function load(opts) {
  opts = opts || {}; const idx = new Map();
  loadPhone(idx); loadOpen(idx);
  if (opts.wikt !== false) { await buildWikt(); loadWikt(idx); }
  return idx;
}
/* where the mark stands in a marked form: the index of the vowel letter it follows, or -1 */
const at = f => String(f).normalize('NFC').indexOf(ACUTE) - 1;
/* the set of marked forms the sources give for a bare form, and the sources behind each */
function candidates(idx, bare) {
  const e = idx.get(strip(bare)), by = new Map();
  if (e) ['phone', 'open', 'wikt'].forEach(s => (e[s] || []).forEach(f => { (by.get(f) || by.set(f, []).get(f)).push(s); }));
  return by;
}
/* the same index without waiting: the Wiktionary part only if wikt-forms.tsv is already there */
function loadSync() { const idx = new Map(); loadPhone(idx); loadOpen(idx); loadWikt(idx); return idx; }
module.exports = { loadSync, ROOT, V, RU, ACUTE, strip, vowels, clean, csv, load, candidates, at, META };
