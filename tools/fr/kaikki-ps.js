#!/usr/bin/env node
/* kaikki-ps.js: the passé simple (tagged "historic" in kaikki, which kaikki-index.js drops)
 * for every verb, from the 593 MB dump, written to vendor/ps.json { infinitive: { je, tu, il, nous, vous, ils } }.
 *   node tools/fr/kaikki-ps.js        (build)    require() gives load() */
'use strict';
const fs = require('fs'), path = require('path'), readline = require('readline');
const VENDOR = path.join(__dirname, 'vendor');
const SRC = path.join(VENDOR, 'kaikki-french.jsonl'), OUT = path.join(VENDOR, 'ps.json');
function person(t) {
  const sg = t.includes('singular'), pl = t.includes('plural');
  if (t.includes('first-person')) return sg ? 'je' : pl ? 'nous' : null;
  if (t.includes('second-person')) return sg ? 'tu' : pl ? 'vous' : null;
  if (t.includes('third-person')) return sg ? 'il' : pl ? 'ils' : null;
  return null;
}
function build() {
  return new Promise(res => {
    const idx = {};
    const rl = readline.createInterface({ input: fs.createReadStream(SRC) });
    rl.on('line', l => {
      if (l.indexOf('"historic"') < 0) return;
      let d; try { d = JSON.parse(l); } catch (e) { return; }
      if (d.lang_code !== 'fr' || d.pos !== 'verb' || !d.forms) return;
      const o = {};
      d.forms.forEach(f => {
        const t = f.tags || [];
        if (f.source !== 'conjugation' || !t.includes('historic') || !t.includes('indicative') || t.includes('multiword-construction')) return;
        const p = person(t); if (p && !(p in o) && /^[a-zà-ÿœæ'’ -]+$/i.test(f.form)) o[p] = f.form;
      });
      if (Object.keys(o).length && !(d.word in idx)) idx[d.word] = o;
    });
    rl.on('close', () => { fs.writeFileSync(OUT, JSON.stringify(idx)); console.log(Object.keys(idx).length + ' verbs with a passé simple'); res(idx); });
  });
}
function load() { return JSON.parse(fs.readFileSync(OUT, 'utf8')); }
module.exports = { build, load, OUT };
if (require.main === module) build();
