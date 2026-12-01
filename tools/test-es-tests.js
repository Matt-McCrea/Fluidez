// Spanish desk unit tests (tools/desk/src/es/tests/*.txt) against the real grader and proofreader, and what stands in the built tests.
// Run: nice -n 15 node tools/test-es-tests.js   (after tools/desk/build-es.js)
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm'), R = path.join(__dirname, '..') + '/';
global.window = global; global.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
global.document = { createElement: () => ({ style: {}, appendChild() {}, addEventListener() {}, classList: { add() {}, remove() {} } }), addEventListener() {} };
global.Desk = { lang: null };
['data/verbs.js', 'data/vocab.js', 'data/idioms.js', 'data/connectors.js', 'data/word-rank.js', 'js/lib.bundle.js', 'js/engine.js', 'js/checker.js', 'desk/es/data/words.js', 'desk/es/data/dict-extra.js', 'desk/es/proof.js', 'desk/es/lang.js'].forEach(f => vm.runInThisContext(fs.readFileSync(R + f, 'utf8'), { filename: f }));
const L = window.ES_LANG, M = window.LIB.match, T = require('./desk/es-tests');
let fails = 0, items = 0, forms = 0; const bad = (...a) => { fails++; console.error('  FAIL ' + a.join(' | ')); };
const flag = {}; const proof = (id, s) => window.EsProof.proof(s).forEach(f => bad(id, 'proofreader', s.slice(f.start, f.end), f.msg, s));
Object.keys(T.TESTS).forEach(id => {
  const list = T.TESTS[id];
  if (list.filter(i => i.kind === 'type').length < 5 || list.length < 6) bad(id, 'fewer than six questions of its own');
  if (/^c1/.test(id)) ['rewrite', 'fix', 'text'].forEach(f => { if (!list.some(i => i.from === f)) bad(id, 'no ' + f); });
  list.forEach(it => {
    items++; const all = new Set([it.x].concat(...(it.alts || []).map(a => { if (T.size(a) > 48) bad(id, 'too many forms', a); return M.expandAccept(a); })));
    const start = Date.now();
    all.forEach(a => { forms++; if (!L.grade(a, it).ok) bad(id, 'answer refused', a); if (it.kind !== 'gap') proof(id, a); else proof(id, it.q.replace('___', a)); });
    if (it.bad && L.grade(it.bad, it).ok) bad(id, 'the mistake is accepted', it.bad);
    const m = it.from === 'rewrite' && /: ([^:]+?)(?: Start with [^:]+\.)?$/.exec(it.en); if (m && L.grade(m[1], it).ok) bad(id, 'the sentence to rewrite is accepted as it stands', m[1]);
    if (/[—–―‒]|(^|\s)-(\s|$)/.test(JSON.stringify(it))) bad(id, 'dash', it.x);
  });
});
fs.readdirSync(R + 'desk/es/data/ch/').filter(f => /^[abc]\d-\d\d\.js$/.test(f)).forEach(f => vm.runInNewContext(fs.readFileSync(R + 'desk/es/data/ch/' + f, 'utf8'), { window: {}, Desk: { chapter(c) {
  (T.TESTS[c.id] || [['']]).forEach(i => { if (!c.test.some(t => t.x === i.x && t.lesson === i.lesson)) bad(c.id, 'not in the built test', i.x); });
  (c.test || []).forEach(t => { if (/^Almost\b/.test(t.why || '')) bad(c.id, 'the reason says Almost to a right answer', t.why); });
  if (process.argv[2] === 'list') console.log(c.id, c.test.length, ['choose', 'gap', 'type', 'fix'].map(k => k + ' ' + c.test.filter(t => t.kind === k).length).join(', '));
} } }));
console.log(items + ' test questions, ' + forms + ' accepted forms, ' + fails + ' failures');
process.exit(fails ? 1 : 0);
