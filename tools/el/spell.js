#!/usr/bin/env node
/* Spell-check the Greek of a desk chapter file.
 *   node tools/el/spell.js tools/desk/src/el/ch05.json [more files]
 *   node tools/el/spell.js --all            every tools/desk/src/el/ch*.json
 * Every Greek word goes through hunspell el_GR (the LibreOffice dictionary, tools/el/vendor/el_GR.dic, fetched by
 * vendor-get.sh; its .dic is already expanded, so no affix rules are needed). A word the dictionary rejects is still
 * fine when the phone app's data (ellinika/data), English Wiktionary (cache-en.json) or Greek Wiktionary (cache-el.json)
 * has it; names from meta.json speakers and outline.json cast, and the file's own `names` list (and
 * tools/el/src/spell-ok.json, a list of words), are fine too. What is left is printed as unknown, with its place;
 * exit 1 if any. The dictionary also knows katharevousa, so an accepted word is not proved modern. */
'use strict';
const fs = require('fs'), path = require('path');
const L = require('./lib.js');
const SRC = path.join(L.ROOT, 'tools', 'desk', 'src', 'el');
const args = process.argv.slice(2);
let files = args.filter((a) => !a.startsWith('--'));
if (args.includes('--all')) files = fs.readdirSync(SRC).filter((f) => /^ch.*\.json$/.test(f)).sort().map((f) => path.join(SRC, f));
if (!files.length) { console.log('usage: node tools/el/spell.js file.json ...  |  --all'); process.exit(0); }

const dicFile = path.join(L.V, 'el_GR.dic');
if (!fs.existsSync(dicFile)) { console.error('no ' + dicFile + ': run tools/el/vendor-get.sh'); process.exit(2); }
const DIC = new Set(new TextDecoder('iso-8859-7').decode(fs.readFileSync(dicFile)).split(/\r?\n/).slice(1).map((w) => w.split('/')[0].normalize('NFC')));

const GW = /[\p{Script=Greek}]+(?:[̀-ͯ]+)?/gu;
const wordsOf = (s) => (String(s).normalize('NFC').replace(/[\p{L}]*_{2,}[\p{L}]*/gu, ' ').match(/[\p{Script=Greek}]+/gu) || []);
let fallback = null;
function loadFallback() {
  if (fallback) return fallback;
  fallback = new Set();
  const add = (w) => { if (w) fallback.add(String(w).normalize('NFC').toLowerCase()); };
  const walk = (o) => { if (typeof o === 'string') wordsOf(o).forEach(add); else if (o && typeof o === 'object') for (const k in o) walk(o[k]); };
  for (const f of fs.readdirSync(path.join(L.ROOT, 'ellinika', 'data'))) if (f.endsWith('.js')) { try { walk(require(path.join(L.ROOT, 'ellinika', 'data', f))); } catch (e) { /* browser-only file */ } }
  for (const f of ['cache-en.json', 'cache-el.json']) {
    const c = L.loadJSON(path.join(L.V, f), []);
    for (const e of c) { add(e.w); for (const fm of e.forms || []) for (const x of L.splitForms(fm[0]) ) String(x).split(/\s+/).forEach(add); }
  }
  return fallback;
}
const okList = new Set();
const names = L.loadJSON(path.join(L.ROOT, 'tools', 'el', 'src', 'spell-ok.json'), []);
names.forEach((w) => wordsOf(w).forEach((x) => okList.add(x.toLowerCase())));
try { Object.keys(L.loadJSON(path.join(SRC, 'meta.json'), {}).speakers || {}).forEach((n) => wordsOf(n).forEach((x) => okList.add(x.toLowerCase()))); } catch (e) { /* none */ }
try { (L.loadJSON(path.join(SRC, 'outline.json'), {}).cast || []).forEach((c) => wordsOf(c.name).forEach((x) => okList.add(x.toLowerCase()))); } catch (e) { /* none */ }

const known = (w) => {
  const lw = w.toLowerCase();
  if (DIC.has(w) || DIC.has(lw) || okList.has(lw)) return true;
  if (/[άέήίόύώ]/.test(lw) && DIC.has(lw.normalize('NFD').replace(/(.*)\u0301/s, '$1').normalize('NFC')) && (lw.normalize('NFD').match(/\u0301/g) || []).length === 2) return true;   /* the second accent before an enclitic: τετράδιό μου */
  if (w.length === 1) return true;                                   /* σ' αγαπώ, an elided letter */
  if (w === w.toUpperCase() && w.length > 1) { const s = L.unstress(lw); if (DIC.has(s)) return true; }   /* a sign in capitals */
  return false;
};

let total = 0;
for (const file of files) {
  let ch; try { ch = JSON.parse(fs.readFileSync(file, 'utf8')); } catch (e) { console.log(path.basename(file) + ': cannot read (' + e.message + ')'); continue; }
  [].concat(ch).forEach((c) => ((c && c.names) || []).forEach((n) => wordsOf(n).forEach((x) => okList.add(x.toLowerCase()))));   /* a shelf file is a list of chapters, each with its names */
  const seen = new Map(), count = new Map();
  const walk = (o, p) => {
    if (typeof o === 'string') { for (const w of wordsOf(o)) { count.set(w, (count.get(w) || 0) + 1); if (!seen.has(w)) seen.set(w, p + ': ' + o.slice(0, 60)); } }
    else if (Array.isArray(o)) o.forEach((x, i) => walk(x, p + '.' + i));
    else if (o && typeof o === 'object') for (const k in o) if (k !== 'names') walk(o[k], p ? p + '.' + k : k);
  };
  walk(ch, '');
  const unknown = [...seen.keys()].filter((w) => !known(w));
  let rescued = [];
  if (unknown.length) { const F = loadFallback(); rescued = unknown.filter((w) => F.has(w.toLowerCase())); }
  const bad = unknown.filter((w) => !rescued.includes(w));
  console.log(path.basename(file) + ': ' + count.size + ' Greek words, ' + bad.length + ' unknown' + (rescued.length ? ' (' + rescued.length + ' not in hunspell but in the phone data or Wiktionary)' : ''));
  for (const w of bad) console.log('  UNKNOWN ' + w + '   (' + count.get(w) + 'x) ' + seen.get(w));
  total += bad.length;
}
if (total) { console.log(total + ' unknown word' + (total === 1 ? '' : 's') + '. A real word: add it to tools/el/src/spell-ok.json or the file\'s "names"; a typo: fix it.'); process.exit(1); }
