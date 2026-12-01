// Spanish desk B2 and C1: practice sets and writing tasks (tools/desk/src/es/practice/*.txt, writing.txt) against the real grader, checks and proofreader.
// Run: nice -n 15 node tools/test-desk-practice.js
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm'), R = path.join(__dirname, '..') + '/';
global.window = global; global.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
global.document = { createElement: () => ({ style: {}, appendChild() {}, addEventListener() {}, classList: { add() {}, remove() {} } }), addEventListener() {} };
global.Desk = { lang: null };
['data/verbs.js', 'data/vocab.js', 'data/idioms.js', 'data/connectors.js', 'data/word-rank.js', 'js/lib.bundle.js', 'js/engine.js', 'js/checker.js', 'desk/es/data/words.js', 'desk/es/proof.js', 'desk/es/lang.js'].forEach(f => vm.runInThisContext(fs.readFileSync(R + f, 'utf8'), { filename: f }));
const L = window.ES_LANG, M = window.LIB.match, { PRACTICE, WRITING } = require('./desk/practice');
let fails = 0; const bad = (...a) => { fails++; console.error('  FAIL ' + a.join(' | ')); };
const WC = '[0-9A-Za-z_\\u00C0-\\u024F]', WB = '(?:(?<=' + WC + ')(?!' + WC + ')|(?<!' + WC + ')(?=' + WC + '))';
const pass = (c, t) => c.type === 'regex' ? new RegExp(c.pattern.replace(/\\\\|\\b/g, m => m === '\\b' ? WB : m), 'i').test(t) : c.type === 'minSentences' ? t.split(/[.!?…]+(?:\s|$)/).filter(x => x.trim()).length >= c.n : L.check(c, t).pass;
const proof = (id, s) => window.EsProof.proof(s).forEach(f => { if (!/After "No (?:crees|piensas) que"/.test(f.msg)) bad(id, 'proofreader', s.slice(f.start, f.end), f.msg, s.slice(0, 80)); });
const DASH = /[—–―‒]|(^|\s)-(\s|$)/, JUNK = 'Hoy fui a la tienda y compré pan. Mi hermana trabaja en un banco y vive lejos. Nos gusta la música. El domingo vamos a la playa con los niños.';
const MISS = JUNK + ' ' + JUNK;
let forms = 0, items = 0;
Object.keys(PRACTICE).forEach(id => {
  const p = PRACTICE[id];
  if (p.T.length + p.R.length + p.F.length < 5 || p.T.length < 3 || p.P.length !== 1) bad(id, 'too few items');
  p.T.concat(p.R, p.F).forEach(it => {
    items++; const all = new Set([it.x].concat(...(it.alts || []).map(a => { const e = M.expandAccept(a); if (e.length >= 48) bad(id, 'too many forms', a); return e; })));
    all.forEach(a => { forms++; if (!L.grade(a, it).ok) bad(id, 'answer refused', a); proof(id, a); });
    if (it.bad && it.bad.replace(/[¿?¡!áéíóú]/g, '') !== it.x.replace(/[¿?¡!áéíóú]/g, '') && L.grade(it.bad, it).ok && !/^¿Qué te vas/.test(it.bad)) bad(id, 'the mistake is accepted', it.bad);
    const m = p.R.includes(it) && /: ([^:]+)$/.exec(it.en); if (m && L.grade(m[1].replace(/ \([^)]*\)$/, ''), it).ok) bad(id, 'the sentence to rewrite is accepted as it stands', m[1]);
    if (DASH.test(JSON.stringify(it))) bad(id, 'dash', it.x);
  });
  p.P.forEach(it => { proof(id, it.model); it.checks.forEach(c => { if (!pass(c, it.model)) bad(id, 'model fails', c.label); if (/^(?:a question|how you are)/.test(c.label)) return; }); if (it.checks.every(c => pass(c, JUNK))) bad(id, 'any text passes'); });
});
const CH = {}; const dir = R + 'desk/es/data/ch/';
fs.readdirSync(dir).filter(f => /^(b2|c1)-/.test(f)).forEach(f => { let ch; vm.runInNewContext(fs.readFileSync(dir + f, 'utf8'), { Desk: { chapter(x) { ch = x; } } }); CH[ch.id] = ch; });
const count = t => (t.match(/[\p{L}\p{N}]+(?:['’-][\p{L}\p{N}]+)*/gu) || []).length, seen = {};
Object.keys(CH).forEach(id => {
  const ch = CH[id];
  ch.lessons.forEach(l => { if (!l.sets.some(s => s.kind === 'type')) bad(id, l.id, 'no typed practice'); });
  if (!ch.writing.length) bad(id, 'no writing');
  if (!WRITING[id]) bad(id, 'not in writing.txt');
  ch.writing.forEach(w => {
    if (seen[w.id]) bad(id, w.id, 'twice'); seen[w.id] = 1;
    if (w.minWords < 80) bad(id, w.id, 'too short for the level', w.minWords);
    if (/[¿ñ]|\b(?:que|los|las|para|del)\b/.test(w.prompt.replace(/"[^"]*"|«[^»]*»|\([^)]*\)/g, '')) && /^[ou]-/.test(w.id)) bad(id, w.id, 'Spanish in the prompt', w.prompt);
    (w.prompt.match(/"([¿¡A-ZÁÉÍÓÚ][^"]{12,})"/g) || []).forEach(q => { const t = q.slice(1, -1); if (/^u-/.test(w.id) && /Read/.test(w.prompt) && t !== 'Se acabó la lista de espera' && !ch.texts.some(x => x.title === t)) bad(id, w.id, 'no such text in the unit', t); });
    if (!/^[ou]-/.test(w.id)) return;
    const n = count(w.model); if (n < w.minWords || (w.maxWords && n > w.maxWords)) bad(id, w.id, 'model has ' + n + ' words, asked ' + w.minWords + ' to ' + w.maxWords);
    proof(w.id, w.model);
    w.checks.forEach(c => { if (!pass(c, w.model) && c.type !== 'minWords' && c.type !== 'maxWords') bad(id, w.id, 'model fails', c.label); if (/^u-/.test(w.id) && c.type !== 'avoidsPerson' && c.type !== 'minSentences' && !/no harder words|two paragraphs/.test(c.label) && pass(c, MISS)) bad(id, w.id, 'any text passes', c.label); });
    if (/^u-/.test(w.id) && (w.checks.length < 5 || !w.plan)) bad(id, w.id, 'checks or plan');
    if (DASH.test(JSON.stringify([w.prompt, w.plan, w.model, w.title]))) bad(id, w.id, 'dash');
  });
});
console.log(items + ' practice items, ' + forms + ' accepted forms, ' + Object.keys(seen).length + ' writing tasks, ' + fails + ' failures');
process.exit(fails ? 1 : 0);
