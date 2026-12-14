#!/usr/bin/env node
/* node tools/ru/stress.js tools/desk/src/ru/ch13.json [more files]   check every stress mark in a chapter file (or any JSON) against the local data
 *   ERROR  a mark that no source gives for that word (the gate checks that a mark is there, not where)
 *   FIX    an unmarked word of two or more vowels (no ё) whose stress is the same in every source; --write puts the mark into the file
 *   LOOK   a homograph or a word with two stresses on record (до́ма, дома́; за́мок, замо́к; пла́чу, плачу́), a marked word the data does not have, an unmarked word with two stresses or none on record, a mark on a one-vowel word
 * The sources are those of tools/ru/lookup.js (phone app data, OpenRussian, Wiktionary). The не́ было rule: не́ before был, была, было, были is right.
 * Exit 1 if there is an ERROR. Run the gate, then this, then the second reader. */
'use strict';
const fs = require('fs'), F = require('./lib-forms');
const args = process.argv.slice(2), write = args.includes('--write'), files = args.filter(x => !x.startsWith('--'));
if (!files.length) { console.error('usage: node tools/ru/stress.js file.json ... [--write]'); process.exit(2); }
const TOK = /[Ѐ-ӿ́]+/g;
const NEBYL = /^(был|была|было|были)$/;
function strings(o, p, out) {
  if (typeof o === 'string') out.push([p, o]); else if (Array.isArray(o)) o.forEach((v, i) => strings(v, p + '[' + i + ']', out));
  else if (o && typeof o === 'object') Object.keys(o).forEach(k => { if (!/^(en|tr|optionsEn|pattern|flags|checks)$/.test(k)) strings(o[k], p + '.' + k, out); });
  return out;
}
(async () => {
  const idx = await F.load(); let errors = 0;
  for (const file of files) {
    const raw = fs.readFileSync(file, 'utf8'), data = JSON.parse(raw), seen = new Map(), fixes = new Map();
    strings(data, '', []).forEach(([where, s]) => {
      const text = s.replace(/<[^>]+>/g, ' ').normalize('NFC'); let m;
      const toks = []; while ((m = TOK.exec(text))) toks.push(/[A-Za-z\u00C0-\u024F]/.test(text[m.index - 1] || '') ? '' : m[0]); TOK.lastIndex = 0;
      toks.forEach((t, i) => {
        const bare = F.strip(t); if (!t) return; if (!/[Ѐ-ӿ]/.test(bare)) return;
        const n = F.vowels(bare), marked = t.indexOf('́') >= 0, key = t.toLowerCase();
        if (seen.has(key)) return;
        const c = F.candidates(idx, bare), pos = new Set([...c.keys()].map(F.at)), list = [...c.keys()].join(' ');
        let kind = '', msg = '';
        if (n <= 1) {
          if (marked && !(bare === 'не' && NEBYL.test(F.strip(toks[i + 1] || '')))) { kind = 'LOOK'; msg = 'mark on a word of one vowel'; }
        } else if (/ё/.test(bare)) {
          if (marked) { kind = 'LOOK'; msg = 'mark on a word with ё'; }
        } else if (marked) {
          if (!c.size) { kind = 'LOOK'; msg = 'not in the data'; }
          else if (!pos.has(t.normalize('NFC').indexOf('́') - 1)) { kind = 'ERROR'; msg = 'no source has this stress; the data has ' + list; }
          else if (pos.size > 1) { kind = 'LOOK'; msg = 'two stresses on record (' + list + '): right for this sentence?'; }
        } else {
          if (pos.size === 1) { kind = 'FIX'; msg = 'add the mark: ' + list; fixes.set(bare, [...c.keys()][0]); }
          else if (pos.size > 1) { kind = 'LOOK'; msg = 'unmarked, two stresses on record: ' + list; }
          else { kind = 'LOOK'; msg = 'unmarked and not in the data'; }
        }
        if (kind) seen.set(key, [kind, t, msg, where]);
      });
    });
    const by = { ERROR: [], FIX: [], LOOK: [] }; seen.forEach(v => by[v[0]].push(v));
    console.log(file + ': ' + by.ERROR.length + ' ERROR, ' + by.FIX.length + ' FIX, ' + by.LOOK.length + ' LOOK');
    ['ERROR', 'FIX', 'LOOK'].forEach(k => by[k].forEach(v => console.log('  ' + k + ' ' + v[1] + ': ' + v[2] + '  (' + v[3] + ')')));
    errors += by.ERROR.length;
    if (write && fixes.size) {
      let out = raw, done = 0;
      fixes.forEach((marked, bare) => {
        const re = new RegExp('(?<![\\u0400-\\u04FF\\u0301])' + bare.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '(?![\\u0400-\\u04FF\\u0301])', 'giu'), k = marked.indexOf('́');
        out = out.replace(re, w => { done++; return w.slice(0, k) + '́' + w.slice(k); });
      });
      fs.writeFileSync(file, out); console.log('  wrote ' + done + ' marks into ' + file);
    }
  }
  process.exit(errors ? 1 : 0);
})();
