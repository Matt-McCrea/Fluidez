#!/usr/bin/env node
/* test-hoy.js: the logic of shared/hoy.js and shared/backup.js, without a DOM.
 *   node tools/test-hoy.js */
'use strict';
const fs = require('fs'), path = require('path');
let checks = 0, failures = 0;
function ok(c, m) { checks++; if (!c) { failures++; console.error('  FAIL ' + m); } }
const store = {};
global.window = global;
global.localStorage = {
  getItem: k => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); }, removeItem: k => { delete store[k]; },
  get length() { return Object.keys(store).length; }, key: i => Object.keys(store)[i] || null
};
global.document = { head: null, getElementById: () => null };
const ev = f => (0, eval)(fs.readFileSync(path.join(__dirname, '..', 'shared', f), 'utf8'));
ev('hoy.js'); ev('backup.js');
const H = window.Hoy, T = H._t;

const item = (q, x) => ({ k: 'type', q, x });
const packs = { lang: 'xx', chapters: [
  { id: 'c1', band: 'A1', n: 1, title: 'One', lessons: [
    { id: 'l1', title: 'First', items: Array.from({ length: 12 }, (_, i) => item('q1-' + i, 'a1-' + i)) },
    { id: 'l2', title: 'Second', items: Array.from({ length: 12 }, (_, i) => Object.assign(item('q2-' + i, 'a2-' + i), i < 3 ? { t: ['hablar', 'preterito'] } : {})) }] },
  { id: 'c2', band: 'B1', n: 4, title: 'Four', lessons: [
    { id: 'l3', title: 'Third', items: [item('q3', 'a3')] },
    { id: 'l4', title: 'Fourth', items: [{ k: 'gap', q: 'Yo ___', x: 'voy', t: ['ir', 'futuro'] }] }] }] };
window.PRACTICE_PACKS = packs;
H.init({ ns: 'x.', lang: 'xx', check: (g, o) => (g === o.x ? 'good' : 'wrong') });
let loaded = false; H.load(v => { loaded = v; });
ok(loaded, 'valid packs did not load');
ok(JSON.stringify(T.parseCode('b1 4.3')) === JSON.stringify({ band: 'B1', n: 4, i: 3 }), 'code B1 4.3 not parsed');
ok(T.parseCode('nonsense') === null, 'a bad code parsed');

// position: nothing yet, then by hand, then the desk when it is newer
ok(H.position() === null, 'position without a desk or a pick');
T.setPosition(T.byId('l1'));
ok(H.position().id === 'l1', 'manual position');
store['desk.xx.prog'] = JSON.stringify({ lastLesson: { ch: 'c2', lesson: 'l3', band: 'B1', n: 4, i: 1, ts: Date.now() + 5000 } });
ok(H.position().id === 'l3', 'a newer desk position did not win');
store['desk.xx.prog'] = JSON.stringify({ lastLesson: { band: 'A1', n: 1, i: 2, ts: 1 } });
ok(H.position().id === 'l1', 'an older desk position beat the hand pick');
delete T.state().pos;
ok(H.position().id === 'l2', 'a position by band, chapter and lesson did not resolve');
ok(H.taughtTenses().join() === 'preterito', 'taught tenses up to the position: ' + H.taughtTenses());
store['desk.xx.prog'] = JSON.stringify({ lastLesson: { lesson: 'l4' } });
ok(H.taughtTenses().join() === 'preterito,futuro', 'taught tenses across chapters');
store['desk.xx.prog'] = JSON.stringify({ lastLesson: { lesson: 'l2' } });

// schedule: day 0, 1, 3, 8, then never
T.register(T.byId('l2'));
const L = T.state().lessons.l2, td = L.start;
ok(T.dueLessons().length === 1, 'a new lesson is not due on day 0');
const round = T.buildRound();
ok(round.length === 10, 'the round has ' + round.length + ' questions, wanted 10');
T.closeRound(round);
ok(T.dueLessons().length === 0 && L.steps === 1, 'day 0 done but the lesson is still due the same day');
const realNow = Date.now;
const at = d => { Date.now = () => realNow() + d * 864e5; };
at(1); ok(T.dueLessons().length === 1, 'not due on day 1'); T.closeRound(T.buildRound());
at(2); ok(T.dueLessons().length === 0, 'due on day 2, which is not a step');
at(3); ok(T.dueLessons().length === 1, 'not due on day 3'); T.closeRound(T.buildRound());
at(8); ok(T.dueLessons().length === 1, 'not due on day 8'); T.closeRound(T.buildRound());
at(20); ok(T.dueLessons().length === 0 && L.steps === 4, 'a lesson is still due after day 8');
ok(T.buildRound().length === 10, 'practise again gave no round');
Date.now = realNow;

// an item typed right on two different days is finished
const row = round[0], key = row.key;
T.record(key, 'good', false);
ok(!T.finished(key), 'a tap finished an item');
T.record(key, 'good', true); T.record(key, 'good', true);
ok(!T.finished(key), 'two typed answers on one day finished an item');
at(1); T.record(key, 'good', true); Date.now = realNow;
ok(T.finished(key), 'typed right on two days did not finish an item');
ok(T.buildRound().every((r, i, a) => !T.finished(r.key) || a.slice(0, i).every(x => T.finished(x.key))), 'finished items are not last in the round');

// options and judging
const o = T.optionsFor({ e: T.byId('l2'), it: item('q', 'a2-1'), key: 'z' });
ok(o && o.length === 4 && o.indexOf('a2-1') !== -1, 'tap options need four with the answer');
ok(T.judge({ it: item('q', 'a2-1') }, 'a2-1') === 'good' && T.judge({ it: item('q', 'a2-1') }, 'no') === 'wrong', 'judge');

// backup: per-card merge, learnt by date, unions
const B = window.Backup;
const local = { a: { last: 100, reps: 3, box: 2 }, b: { last: 50, reps: 2, learnt: true, learntAt: 60, due: 36500, box: 9 }, c: { last: 10, reps: 1 } };
const inc = { a: { last: 120, reps: 4, box: 3 }, b: { last: 55, reps: 3 }, d: { last: 5, reps: 1 }, c: { last: 5, reps: 9 } };
const m = B.mergeSrs(local, inc);
ok(m.a.box === 3, 'the later review did not win');
ok(m.b.learnt === true && m.b.last === 55, 'a learnt flag newer than the last review was lost');
ok(m.c.last === 10 && m.d, 'older incoming record won, or a new card was dropped');
const m2 = B.mergeSrs({ b: { last: 70, reps: 3 } }, { b: { last: 55, reps: 2, learnt: true, learntAt: 60 } });
ok(!m2.b.learnt, 'a wrong answer after learning did not clear the flag');
ok(JSON.parse(B.mergeValue('x.k', 'x.', '[1,2]', '[2,3]')).join() === '1,2,3', 'arrays are not unioned');
ok(JSON.parse(B.mergeValue('x.k', 'x.', '{"a":1,"l":[1]}', '{"a":2,"b":3,"l":[2]}')).b === 3, 'objects are not unioned');
ok(JSON.parse(B.mergeValue('x.k', 'x.', '{"a":1}', '{"a":2}')).a === 1, 'a scalar conflict did not keep local');
ok(B.mergeValue('x.k', 'x.', '"mine"', '"theirs"') === '"mine"', 'a scalar string did not keep local');
store['x.srs'] = JSON.stringify(local); store['y.other'] = '1';
const snap = B.snapshot('x.', 'App');
ok(snap.data['x.srs'] && !snap.data['y.other'], 'snapshot must hold exactly the ns keys');
ok(B.validate(JSON.stringify(snap), 'x.').ok && !B.validate(JSON.stringify(snap), 'z.').ok && !B.validate('{"a":1}', 'x.').ok && !B.validate('nope', 'x.').ok, 'validation');
const evil = { backup: 1, ns: 'x.', data: { 'y.stolen': '1', 'x.fine': '2' } };
ok(Object.keys(B.validate(JSON.stringify(evil), 'x.').data).join() === 'x.fine', 'a key outside the namespace was accepted');
console.log('\nChecks run: ' + checks);
if (failures) { console.error(failures + ' failure(s).'); process.exit(1); }
console.log('Hoy and Backup logic OK');
