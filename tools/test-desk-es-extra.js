// Spanish desk: long speaking prompts, B2 and C1 speaking pages, gap texts and extra conversations (tools/desk/es-extra.js), with the page's own code.
// Run: nice -n 15 node tools/test-desk-es-extra.js   (no build needed)
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm'), R = path.join(__dirname, '..') + '/';
global.window = global; global.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
global.document = { createElement: () => ({ style: {}, appendChild() {}, addEventListener() {}, classList: { add() {}, remove() {} } }), addEventListener() {} };
global.Desk = { lang: null };
['data/verbs.js', 'data/vocab.js', 'data/idioms.js', 'data/connectors.js', 'data/word-rank.js', 'js/lib.bundle.js', 'js/engine.js', 'js/checker.js', 'desk/es/data/words.js', 'desk/es/proof.js', 'desk/es/lang.js'].forEach(f => vm.runInThisContext(fs.readFileSync(R + f, 'utf8'), { filename: f }));
const D = global.Desk; D.lang = window.ES_LANG; D.grade = D.grade || D.lang.grade; D.check = D.check || D.lang.check;
const { TALK, TEXTS, SCENES } = require('./desk/es-extra');
let fails = 0, n = 0; const bad = (...a) => { fails++; console.log('  FAIL ' + a.join(' | ')); };
const DASH = /[—–―‒]|(^|\s)-(\s|$)/, wc = s => s.split(/\s+/).filter(Boolean).length;
const proof = (id, s) => window.EsProof.proof(s.replace(/Yo que tú,? /g, 'Yo ').replace(/morral/g, 'bolso')).forEach(f => bad(id, 'proofreader', s.slice(f.start, f.end), f.msg, s.slice(0, 70)));
// speaking
const ORDER = ['a1', 'a2', 'b1', 'b2', 'c1'], UN = { a2: 16, b1: 15, b2: 23, c1: 26 };
Object.keys(UN).forEach(b => { for (let i = 1; i <= UN[b]; i++) { const u = b + '-' + String(i).padStart(2, '0'); if (!TALK[u]) bad(u, 'no speaking'); if (/b2|c1/.test(b) && !TEXTS[u]) bad(u, 'no gap text'); } });
Object.keys(TALK).forEach(u => {
  const t = TALK[u], up = /^(b2|c1)/.test(u), last = t.prompts[t.prompts.length - 1], len = wc(last.model.map(s => s.x).join(' '));
  if (up !== !!t.title) bad(u, 'title'); if (DASH.test(JSON.stringify(t))) bad(u, 'dash');
  if (last.role !== 'ask' || len < 70 || len > 135) bad(u, 'the long model has ' + len + ' words');
  if (up && t.prompts.length < 4) bad(u, 'too few prompts');
  t.prompts.forEach(p => { if (!p.model.length) bad(u, 'no model', p.en); if (/\bminutes?\b/.test(p.en) || /[¿ñ]/.test(p.en)) bad(u, 'prompt', p.en); p.model.forEach(s => { proof(u, s.x); if (!up && !s.en) bad(u, 'no English', s.x); }); (p.hints || []).forEach(h => { if (wc(h) > 7) bad(u, 'long hint', h); }); if ((p.hints || []).length < 2) bad(u, 'hints', p.en); });
});
// gap texts
Object.keys(TEXTS).forEach(u => {
  const t = TEXTS[u]; if (t.items.length !== 8) bad(u, t.items.length + ' gaps'); const full = t.items.map(i => i.q.replace('___', i.x)).join(' '); if (wc(full) < 65 || wc(full) > 115) bad(u, wc(full) + ' words'); if (DASH.test(JSON.stringify(t))) bad(u, 'dash');
  if (/\(/.test(t.items.map(i => i.q).join(''))) bad(u, 'a bracket chooses the word');
  t.items.forEach(i => [i.x].concat(i.alts || []).forEach(a => { n++; if (wc(a) > 3) bad(u, 'long answer', a); if (!D.grade(a, { x: i.x, alts: i.alts, en: i.en }).ok) bad(u, 'answer refused', a); proof(u, i.q.replace('___', a)); }));
  if (new Set(t.items.map(i => i.x.toLowerCase())).size < 7) bad(u, 'the same word more than once');
});
// conversations: the page's own accepted(), as in test-es-scenes.js
const pg = fs.readFileSync(R + 'desk/core/pages.js', 'utf8');
const fn = name => { const a = pg.search(new RegExp('\\n\\s*function ' + name + '\\(')); if (a < 0) throw new Error('pages.js has no ' + name); const open = pg.indexOf('{', a); let d = 0, i = open; for (; i < pg.length; i++) { if (pg[i] === '{') d++; else if (pg[i] === '}' && !--d) break; } return pg.slice(a, i + 1); };
const from = pg.indexOf('var STOP = ', pg.indexOf("D.screen('part:scene'")), acc = fn('accepted'), to = pg.indexOf(acc.trim(), from) + acc.trim().length; if (from < 0 || to < from) throw new Error('pages.js: the conversation code has moved');
const run = new Function('D', fn('fold') + fn('toks') + '\n' + pg.slice(from, to) + '\nreturn accepted;')(D);
Object.keys(SCENES).forEach(u => SCENES[u].forEach(s => {
  if (!s.brief || s.turns.length < 4 || DASH.test(JSON.stringify(s))) bad(s.id, 'shape');
  s.turns.forEach((t, k) => {
    const at = s.id + ' turn ' + (k + 1), free = Object.assign({}, t, { accept: [] });
    if (!t.intent || !t.accept.length || t.y.length < 3 || t.n.length < 2 || !t.require.length) bad(at, 'incomplete');
    proof(at, t.npc); t.accept.concat(t.y).forEach(y => { n++; proof(at, y); const r = run(free, y); if (!r.ok) bad(at, 'REFUSED', y, (r.missing || []).map(m => m.label).join('; ')); });
    t.n.forEach(y => { n++; if (run(t, y).ok) bad(at, 'ACCEPTED wrong reply', y); });
  });
}));
// the lessons that are only in the desk (tools/desk/src/es/new): every answer and alternative is accepted, the models pass their checks, one right option, no option twice
const ND = R + 'tools/desk/src/es/new/', M = window.LIB.match;
fs.readdirSync(ND).forEach(f => JSON.parse(fs.readFileSync(ND + f, 'utf8')).lessons.forEach(o => {
  const l = o.lesson, spoken = []; l.blocks.forEach(b => { if (b.t === 'ex') b.items.forEach(i => spoken.push(i.x)); });
  spoken.forEach(x => proof(l.id, x.replace(/^[^:¿¡.]{2,14}: /, '')));
  const typed = i => [i.x].concat(...(i.alts || []).map(x => M.expandAccept(x))).forEach(x => { n++; if (!D.grade(x, i).ok) bad(l.id, 'answer refused', x); proof(l.id, x); });
  const pick = i => { if (new Set(i.options).size < 3) bad(l.id, 'options', i.q); };
  l.sets.forEach(s => s.items.forEach(i => {
    if (s.kind === 'type') typed(i); if (s.kind === 'choose') pick(i);
    if (s.kind === 'order' && i.chips.join(' ').toLowerCase() !== i.x.replace(/[¿?¡!.,]/g, '').toLowerCase()) bad(l.id, 'chips', i.x);
    if (s.kind === 'personal') { proof(l.id, i.model); i.checks.forEach(c => { if (!D.check(c, i.model).pass) bad(l.id, 'model fails', c.label); }); }
  }));
  o.test.forEach(i => { if (i.kind === 'type') typed(i); else pick(i); });
  if (DASH.test(JSON.stringify(o))) bad(l.id, 'dash');
}));
// C1 vocabulary units: a bracket after the English may say who is spoken to, never which Spanish word to use
const { PRACTICE } = require('./desk/practice'), txt = fs.readFileSync(R + 'tools/desk/src/es/practice/c1.txt', 'utf8');
txt.slice(txt.indexOf('# nt-temperatura-c1')).split('\n').forEach(l => { const m = /^T (.*?) => /.exec(l), b = m && m[1].match(/\(([^)]*)\)/g); (b || []).forEach(x => { if (!/^\((?:to a (?:(?:male|female) )?friend|to a waiter|polite|formal|informal|news|Colombia|a (?:wo)?man (?:speaking|writing)|about a woman|a shop, after a hard year|a person with talent)\)$/.test(x)) bad('practice c1', 'the bracket gives the word', l.slice(0, 80)); }); });
if (!Object.keys(PRACTICE).length) bad('no practice');
console.log(Object.keys(TALK).length + ' speaking pages, ' + Object.keys(TEXTS).length + ' gap texts, ' + Object.keys(SCENES).length + ' units with conversations, ' + n + ' answers, ' + fails + ' failures');
process.exit(fails ? 1 : 0);
