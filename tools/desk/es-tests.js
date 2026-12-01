'use strict';
// Spanish unit tests: the questions written for the test alone (src/es/tests/<level>.txt), and what a test may hold.
// build-es.js calls place(chapter, gaps of a lesson, most questions) when the lessons are complete.
const fs = require('fs'), path = require('path'), D = path.join(__dirname, 'src/es/tests/');
const KIND = { T: 'type', R: 'type', F: 'fix', G: 'gap' };

// a pattern stands for at most 64 sentences for the grader: longer ones are written as several, the first choice taken apart
const SAFE = 40;
function size(p) { let n = 1, i = 0; const read = c => { let sum = 1, all = 0; while (i < p.length) { const k = p[i++]; if (k === c) return all + sum; if (k === '(') sum *= read(')') + 1; else if (k === '[') sum *= read(']'); else if (k === '|') { all += sum; sum = 1; } } return all + sum; }; n = read(''); return n; }
function split(p) {
  if (size(p) <= SAFE) return [p];
  const at = p.search(/[[(]/), open = p[at]; let d = 0, j = at; for (; j < p.length; j++) { if (/[[(]/.test(p[j])) d++; else if (/[\])]/.test(p[j]) && --d === 0) break; }
  const body = p.slice(at + 1, j), parts = []; let cur = '', dd = 0; for (const k of body) { if (/[[(]/.test(k)) dd++; if (/[\])]/.test(k)) dd--; if (k === '|' && !dd) { parts.push(cur); cur = ''; } else cur += k; } parts.push(cur); if (open === '(') parts.push('');
  return [].concat(...parts.map(x => split((p.slice(0, at) + x + p.slice(j + 1)).replace(/ {2,}/g, ' ').replace(/ ([,.;:!?])/g, '$1').trim())));
}
function parse(text, file) {
  const out = {}; let id = null;
  text.split('\n').forEach((line, n) => {
    line = line.trim(); if (!line || /^\/\//.test(line)) return; const at = file + ' line ' + (n + 1) + ': ';
    const h = /^# (\S+)$/.exec(line); if (h) { if (out[h[1]]) throw new Error(at + h[1] + ' twice'); id = h[1]; out[id] = []; return; }
    const m = /^([TRFG]) (\S+) \| (.+?) => (.+)$/.exec(line); if (!m || !id) throw new Error(at + line);
    let right = m[4], note = ''; if (/[FG]/.test(m[1])) { const j = right.lastIndexOf(' | '); if (j < 0) throw new Error(at + 'needs a reason or the English'); note = right.slice(j + 3).trim(); right = right.slice(0, j); }
    const a = right.split(' / ').map(x => x.trim()); if (a.some(x => !x) || /[[\]|()]/.test(a[0])) throw new Error(at + 'answer: ' + line);
    a.forEach(x => { if (/\([^()]*\|/.test(x.replace(/\[[^[\]]*\]/g, ''))) throw new Error(at + 'a choice needs square brackets: ' + x); });
    const it = { kind: KIND[m[1]], lesson: m[2] }, alts = [...new Set([].concat(...a.slice(1).map(split)))].filter(x => x !== a[0]);
    if (m[1] === 'F') it.bad = m[3]; else if (m[1] === 'G') { it.q = m[3]; if (!/___/.test(it.q)) throw new Error(at + 'no gap'); } else it.en = m[3];
    it.x = a[0]; if (alts.length) it.alts = alts;
    if (m[1] === 'F') it.why = note; if (m[1] === 'G') it.en = note;
    if (m[1] === 'R') { it.label = 'Rewrite: ' + it.en; it.from = 'rewrite'; } if (m[1] === 'F') it.from = 'fix'; if (m[1] === 'G') it.from = 'text';   // the level check of C1 draws on these
    out[id].push(it);
  });
  return out;
}
const TESTS = {}; ['a1', 'a2', 'b1', 'b2', 'c1'].forEach(b => Object.assign(TESTS, parse(fs.readFileSync(D + b + '.txt', 'utf8'), 'tests/' + b + '.txt')));

const { sense, made, seen, tells } = require('./test-items');
const used = {};
function place(out, gapsOf, most) {
  const asked = new Set(); out.lessons.forEach(l => (l.sets || []).forEach(s => s.items.forEach(i => { if (i && (i.x || i.q)) asked.add(sense(s.kind, i)); })));
  const own = TESTS[out.id] || []; used[out.id] = 1;
  own.forEach(i => { if (!out.lessons.some(l => l.id === i.lesson)) throw new Error('tests: ' + out.id + ' has no lesson ' + i.lesson); if (asked.has(sense(i.kind, i))) throw new Error('tests: asked in a lesson already: ' + out.id + ' ' + i.x); });
  const list = own.slice(), ok = i => !asked.has(sense(i.kind || 'choose', i)) && !list.some(o => tells(o, i));
  [].concat(...out.lessons.map(l => gapsOf(l.id).map(i => Object.assign({ kind: 'gap' }, i, { lesson: l.id })))).concat(out.test.filter(i => i.kind !== 'gap')).forEach(i => { if (ok(i)) list.push(i); });
  // too many: multiple choice goes first, from the lesson with most questions
  const of = id => list.filter(i => i.lesson === id);
  while (list.length > most) { const c = list.filter(i => own.indexOf(i) < 0 && (i.kind === 'choose' ? 0 : 1) === (list.some(x => x.kind === 'choose') && list.filter(x => x.kind === 'choose').length > 3 ? 0 : 1)); if (!c.length) break; c.sort((a, b) => of(b.lesson).length - of(a.lesson).length); list.splice(list.lastIndexOf(c[0]), 1); }
  // too few, or hardly any multiple choice: the last pick of a lesson that has plenty is asked in the test instead
  const no = {};
  for (;;) {
    const ch = list.filter(i => i.kind === 'choose').length; if (list.length >= 18 && ch >= 3) break; if (list.length >= most) break;
    const c = out.lessons.filter(l => !no[l.id] && l.sets.filter(s => s.kind === 'choose').reduce((n, s) => n + s.items.length, 0) >= 5 && l.sets.some(s => s.kind === 'choose' && s.items.length >= 4)).sort((a, b) => of(a.id).length - of(b.id).length)[0]; if (!c) break; no[c.id] = 1;
    const s = c.sets.filter(x => x.kind === 'choose').sort((a, b) => b.items.length - a.items.length)[0], times = i => out.lessons.reduce((n, l) => n + l.sets.reduce((m, y) => m + y.items.filter(z => z && (z.x || z.q) && sense(y.kind, z) === sense('choose', i)).length, 0), 0), j = s.items.map((x, k) => k).reverse().find(k => times(s.items[k]) === 1 && !list.some(o => tells(o, Object.assign({ kind: 'choose' }, s.items[k])))); if (j == null) continue;
    list.push(Object.assign({}, s.items[j], { kind: 'choose', lesson: c.id })); c.sets = c.sets.map(x => x === s ? Object.assign({}, s, { items: s.items.filter((y, k) => k !== j) }) : x);
  }
  const order = {}; out.lessons.forEach((l, k) => { order[l.id] = k; });
  const K = { choose: 0, gap: 1, type: 2, fix: 3 }; out.test = list.map((i, k) => [i, k]).sort((a, b) => (K[a[0].kind] == null ? 2 : K[a[0].kind]) - (K[b[0].kind] == null ? 2 : K[b[0].kind]) || order[a[0].lesson] - order[b[0].lesson] || a[1] - b[1]).map(x => x[0]);
}
function done() { const no = Object.keys(TESTS).filter(id => !used[id]); if (no.length) throw new Error('tests for no unit: ' + no.join(', ')); }
module.exports = { place, done, TESTS, sense, made, seen, tells, split, size };
