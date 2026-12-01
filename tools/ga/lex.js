#!/usr/bin/env node
/* Index of every Irish form in BuNaMo, unmutated, with what it can be. Built once into vendor/lex.json.
 *   const lex = require('./lex').load();  lex.get('leabhar') -> [{l, p:'n', g, n:'s'|'p', c:'n'|'g', st, pr, df}, ...]
 * p: n noun, a adjective, v verb form, vn verbal noun, va verbal adjective, f function word */
'use strict';
const fs = require('fs'), path = require('path');
const V = path.join(__dirname, 'vendor'), B = path.join(V, 'BuNaMo'), OUT = path.join(V, 'lex.json');
const att = (s, k) => { const m = new RegExp(k + '="([^"]*)"').exec(s); return m ? m[1] : ''; };

function build() {
  const ix = new Map();
  const add = (w, e) => { if (!w) return; let a = ix.get(w); if (!a) ix.set(w, a = []); const k = JSON.stringify(e); if (!a.some(x => JSON.stringify(x) === k)) a.push(e); };
  for (const f of fs.readdirSync(B + '/noun')) {
    if (!/\.xml$/.test(f)) continue;
    const s = fs.readFileSync(B + '/noun/' + f, 'utf8'), head = /<noun[^>]*>/.exec(s)[0];
    const l = att(head, 'default'), pr = att(head, 'isProper') === '1' ? 1 : undefined, df = att(head, 'isDefinite') === '1' ? 1 : undefined, dc = +att(head, 'declension');
    for (const m of s.matchAll(/<(sgNom|sgGen|sgVoc|sgDat|plNom|plGen|plVoc|count)\b([^>]*)\/?>/g)) {
      const w = att(m[2], 'default'), g = att(m[2], 'gender'), st = att(m[2], 'strength');
      const t = { sgNom: ['s', 'n'], sgGen: ['s', 'g'], sgVoc: ['s', 'v'], sgDat: ['s', 'd'], plNom: ['p', 'n'], plGen: ['p', 'g'], plVoc: ['p', 'v'], count: ['c', 'n'] }[m[1]];
      const e = { l, p: 'n', n: t[0], c: t[1], d: dc }; if (g) e.g = g[0]; if (st) e.st = st[0]; if (pr) e.pr = 1; if (df) e.df = 1;
      add(w, e);
    }
  }
  for (const f of fs.readdirSync(B + '/adjective')) {
    if (!/\.xml$/.test(f)) continue;
    const s = fs.readFileSync(B + '/adjective/' + f, 'utf8'), head = /<adjective[^>]*>/.exec(s)[0], l = att(head, 'default'), pre = att(head, 'isPre') === '1' ? 1 : undefined;
    for (const m of s.matchAll(/<(sgNom|sgGenMasc|sgGenFem|sgVocMasc|sgVocFem|plNom|graded|abstractNoun)\b([^>]*)\/?>/g)) {
      const e = { l, p: m[1] === 'abstractNoun' ? 'an' : 'a', c: m[1] }; if (pre) e.pre = 1; add(att(m[2], 'default'), e);
    }
  }
  for (const f of fs.readdirSync(B + '/verb')) {
    if (!/\.xml$/.test(f)) continue;
    const s = fs.readFileSync(B + '/verb/' + f, 'utf8'), l = att(/<verb[^>]*>/.exec(s)[0], 'default');
    for (const m of s.matchAll(/<(verbalNoun|verbalAdjective)\b([^>]*)>/g)) add(att(m[2], 'default'), { l, p: m[1] === 'verbalNoun' ? 'vn' : 'va' });
    for (const m of s.matchAll(/<(tenseForm|moodForm)\b([^>]*)>/g)) add(att(m[2], 'default'), { l, p: 'v', t: att(m[2], 'tense') || att(m[2], 'mood'), dep: att(m[2], 'dependency')[0] || 'I', pn: att(m[2], 'person') });
  }
  for (const f of fs.readdirSync(B + '/preposition')) {
    if (!/\.xml$/.test(f)) continue;
    const s = fs.readFileSync(B + '/preposition/' + f, 'utf8'), l = att(s, 'default');
    for (const m of s.matchAll(/<(sg\w+|pl\w+)\b([^>]*)\/>/g)) add(att(m[2], 'default'), { l, p: 'pp', pn: m[1] });
  }
  fs.writeFileSync(OUT, JSON.stringify([...ix]));
  return ix;
}
let M = null;
function load() {
  if (M) return M;
  if (!fs.existsSync(OUT)) build();
  const ix = new Map(JSON.parse(fs.readFileSync(OUT, 'utf8')));
  M = { map: ix, get: w => ix.get(w) || [] };
  return M;
}
module.exports = { load, build };
if (require.main === module) { const ix = build(); console.log(ix.size + ' forms'); }
