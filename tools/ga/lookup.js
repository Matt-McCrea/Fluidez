#!/usr/bin/env node
/* node tools/ga/lookup.js leabhar ceannaigh mór      everything BuNaMo knows, compactly
 * node tools/ga/lookup.js --attest "ag brath ar" ["..."]  counts and examples in the corpora (case ignored) */
'use strict';
const fs = require('fs'), path = require('path'), lex = require('./lex').load(), GA = require('../../gaeilge/js/ga-text.js');
const C = path.join(__dirname, 'vendor', 'corpora');
const a = process.argv.slice(2);
if (a[0] === '--attest') {
  a.slice(1).forEach(q => {
    const re = new RegExp('(^|[^\\p{L}\'-])' + q.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/\s+/g, '\\s+') + '(?=$|[^\\p{L}\'-])', 'iu'); const ex = []; const n = {};
    ['tat.txt', 'udt.txt', 'wiki.txt'].forEach(f => { n[f] = 0; if (!fs.existsSync(C + '/' + f)) return; fs.readFileSync(C + '/' + f, 'utf8').split('\n').forEach(l => { if (re.test(l)) { n[f]++; if (ex.length < 5 && l.length < 220) ex.push(l); } }); });
    console.log('"' + q + '": Tatoeba ' + n['tat.txt'] + ', treebank ' + n['udt.txt'] + ', Wikipedia ' + n['wiki.txt']); ex.forEach(e => console.log('   ' + e));
  });
} else a.forEach(w => {
  const bs = [w].concat([GA.demutate(w)]).filter((x, i, q) => q.indexOf(x) === i); const lem = new Map();
  bs.forEach(b => lex.get(b).forEach(x => lem.set(x.l + '|' + (x.p === 'vn' || x.p === 'va' ? 'v' : x.p === 'an' ? 'a' : x.p), x)));
  if (!lem.size) console.log(w + ': not in BuNaMo');
  for (const key of lem.keys()) {
    const [l, p] = key.split('|'), f = []; for (const [form, as] of lex.map) as.forEach(x => { if (x.l === l && ((x.p === 'vn' || x.p === 'va' ? 'v' : x.p === 'an' ? 'a' : x.p) === p)) f.push([form, x]); });
    if (p === 'n') { const g = q => f.filter(([, x]) => x.n === q[0] && x.c === q[1]).map(([y, x]) => y + (x.st ? ' (' + x.st + ')' : '')).join(', ') || '-', s = f.find(([, x]) => x.n === 's'); console.log(l + ': noun ' + (s && s[1].g) + ' decl ' + (s && s[1].d) + '; gen ' + g('sg') + '; pl ' + g('pn') + '; gen pl ' + g('pg') + (g('sd') !== '-' ? '; dat ' + g('sd') : '')); }
    else if (p === 'a') console.log(l + ': adj ' + f.map(([y, x]) => (x.c || 'abstract') + ' ' + y).join('; '));
    else if (p === 'v') { const t = {}; f.forEach(([y, x]) => { const k = x.p === 'v' ? x.t + (x.dep === 'D' ? ' dep' : '') : x.p; (t[k] = t[k] || []).push((x.pn && x.pn !== 'Base' ? x.pn + ' ' : '') + y); }); console.log(l + ': verb'); Object.keys(t).forEach(k => { if (/ dep$/.test(k) && JSON.stringify(t[k]) === JSON.stringify(t[k.replace(/ dep$/, '')])) return; console.log('   ' + k + ': ' + t[k].join(', ')); }); }
    else console.log(l + ': ' + p + ' ' + f.map(([y, x]) => x.pn + ' ' + y).join(', '));
  }
});
