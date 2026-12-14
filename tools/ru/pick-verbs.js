#!/usr/bin/env node
/* pick-verbs.js: the next aspect pairs by OpenRussian frequency (row order of vendor/verbs.csv) that verbs.txt does not hold yet,
 * written as tools/ru/src/verbs-b.txt (same line format: imperfective perfective | English). The English is the first senses of
 * OpenRussian and is hand-checked in the file afterwards; forms are never typed, build-verbs.js reads them from the data.
 *   node tools/ru/pick-verbs.js [count]      (default 150; prefixed verbs of motion are generated elsewhere) */
'use strict';
const fs = require('fs'), path = require('path');
const L = fs.readFileSync(path.join(__dirname, 'vendor/verbs.csv'), 'utf8').split('\n'), H = L[0].split('\t');
const rows = L.slice(1).filter(Boolean).map((l, i) => { const c = l.split('\t'), o = { rank: i }; H.forEach((k, j) => { o[k] = c[j] || ''; }); return o; });
const BY = {}; rows.forEach(r => { if (!BY[r.bare]) BY[r.bare] = r; });
const text = f => fs.readFileSync(path.join(__dirname, 'src', f), 'utf8').split('\n').filter(l => l && l[0] !== '#').join(' ');
const known = new Set(text('verbs.txt').split('|').join(' ').split(/\s+/));
const MOT = /^(при|у|в|вы|по|пере|про|под|от|до|за|об|с|раз|съ|вз|воз)?(ходить|идти|йти|ездить|ехать|езжать|носить|нести|водить|вести|возить|везти|бегать|бежать|летать|лететь|плавать|плыть|плывать)(ся)?$/;
const SKIP = new Set('жаловать спешивать видать разговаривать колоть означать судить находиться держаться считать считаться спадать проговаривать стрелять висеть хватать раздаваться'.split(' '));
const want = +process.argv[2] || 150, out = [], seen = new Set();
rows.forEach(r => {
  if (out.length >= want || known.has(r.bare) || seen.has(r.bare) || MOT.test(r.bare) || SKIP.has(r.bare) || r.aspect === 'both') return;
  const ps = r.partner.split(';').map(s => s.trim()).filter(s => BY[s] && !known.has(s) && !seen.has(s) && BY[s].partner.split(';').includes(r.bare) && BY[s].aspect !== r.aspect && !MOT.test(s));
  if (!ps.length) return;
  const q = BY[ps[0]], i = r.aspect === 'imperfective' ? r : q, p = i === r ? q : r;
  if (i.aspect !== 'imperfective' || p.aspect !== 'perfective') return;
  seen.add(i.bare); seen.add(p.bare);
  const en = (i.translations_en || p.translations_en).split(',').slice(0, 2).join(',').trim();
  out.push(i.bare + ' ' + p.bare + ' | ' + en + '   # rank ' + Math.min(i.rank, p.rank));
});
fs.writeFileSync(path.join(__dirname, 'src/verbs-b.txt'), '# Svobodno verbs, B1 and B2: next pairs by frequency (tools/ru/pick-verbs.js), English checked by hand.\n' + out.join('\n') + '\n');
console.log(out.length + ' pairs');
