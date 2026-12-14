#!/usr/bin/env node
/* kaikki-ptc.js: participles and verbal adverbs of every Russian verb, from the Wiktionary dump
 * (tools/ru/vendor/kaikki-russian.jsonl, fetched by curl from kaikki.org), written to vendor/ptc.json
 * { bare infinitive: { ap, aa, pp, ps, ad, av } }  ap active present, aa active past, pp passive present, ps passive past,
 * ad adverb of the imperfective (-я), av adverb of the perfective (-в). Stress marks as Wiktionary has them.
 *   node tools/ru/kaikki-ptc.js        require() gives load() */
'use strict';
const fs = require('fs'), path = require('path'), readline = require('readline');
const VENDOR = path.join(__dirname, 'vendor'), SRC = path.join(VENDOR, 'kaikki-russian.jsonl'), OUT = path.join(VENDOR, 'ptc.json');
const strip = s => String(s).replace(/́/g, '');
function build() {
  return new Promise(res => {
    const idx = {};
    readline.createInterface({ input: fs.createReadStream(SRC) }).on('line', l => {
      if (l.indexOf('"pos": "verb"') < 0 || l.indexOf('participle') < 0) return;
      let d; try { d = JSON.parse(l); } catch (e) { return; }
      if (d.lang_code !== 'ru' || d.pos !== 'verb' || !d.forms) return;
      const o = {}, put = (k, f) => { if (!(k in o) && f && f !== '-' && /^[а-яё́]+$/i.test(f)) o[k] = f; };
      let imp = false;
      d.forms.forEach(f => {
        const t = f.tags || []; if (t.includes('imperfective') && t.includes('canonical')) imp = true;
        if (t.includes('participle') && t.includes('active') && t.includes('present')) put('ap', f.form);
        else if (t.includes('participle') && t.includes('active') && t.includes('past')) put('aa', f.form);
        else if (t.includes('participle') && t.includes('passive') && t.includes('present')) put('pp', f.form);
        else if (t.includes('participle') && t.includes('passive') && t.includes('past')) put('ps', f.form);
        else if (t.includes('adverbial') && t.includes('present')) put('ad', f.form);
        else if (t.includes('adverbial') && t.includes('past')) put('av', f.form);
      });
      const w = strip(d.word); if (Object.keys(o).length && !(w in idx)) idx[w] = o;
    }).on('close', () => { fs.writeFileSync(OUT, JSON.stringify(idx)); console.log(Object.keys(idx).length + ' verbs with participles'); res(idx); });
  });
}
function load() { return JSON.parse(fs.readFileSync(OUT, 'utf8')); }
module.exports = { build, load, OUT };
if (require.main === module) build();
