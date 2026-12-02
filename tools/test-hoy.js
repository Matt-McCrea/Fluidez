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

// taking lessons in: at the first place the earlier lessons of the unit, later every lesson since the last place
ok(T.state().place === undefined, 'a place before any was taken in');
delete store['desk.xx.prog'];
T.setPosition(T.byId('l2')); T.takeIn(H.position());
ok(Object.keys(T.state().lessons).sort().join() === 'l1,l2', 'the first place did not take in the unit: ' + Object.keys(T.state().lessons));
T.setPosition(T.byId('l4')); T.takeIn(H.position());
ok(Object.keys(T.state().lessons).sort().join() === 'l1,l2,l3,l4', 'a later place did not take in the lessons between');
delete T.state().lessons.l3; delete T.state().lessons.l4; T.setPosition(T.byId('l2')); T.takeIn(H.position());
ok(!T.state().lessons.l4, 'a place further back took in later lessons');

// each question has its own schedule: 1, 4, 12 days, then typed right for good
const realNow = Date.now, at = d => { Date.now = () => realNow() + d * 864e5; };
T.state().items = {};
const w0 = T.waiting();
ok(w0.fresh.length === 24 && w0.due.length === 0, 'fresh ' + w0.fresh.length + ' due ' + w0.due.length);
const round = T.buildRound();
ok(round.length === 10 && new Set(round.map(r => r.key)).size === 10, 'a round is ten different questions');
ok(new Set(round.map(r => r.e.id)).size === 2, 'new questions come from the oldest and the newest lesson');
const row = round[0], key = row.key, R = () => T.state().items[key], day = () => Math.floor((Date.now() - new Date().getTimezoneOffset() * 60000) / 864e5), d0 = day();
T.record(key, 'good', false);
ok(R().due === d0 + 1 && R().st === 1 && !T.finished(key), 'right once: again in a day');
T.record(key, 'good', true);
ok(R().due === d0 + 1 && R().st === 1, 'a second right on the same day moved it');
ok(T.isTyped(row, ['a']), 'right once, then typed');
at(1); T.record(key, 'good', true); ok(R().due === d0 + 5, 'then in four');
at(2); T.record(key, 'good', true); ok(R().due === d0 + 5 && R().st === 2, 'an early right moved it');
at(5); T.record(key, 'good', true); ok(R().due === d0 + 17 && !T.finished(key), 'then in twelve');
at(17); T.record(key, 'good', true); ok(T.finished(key), 'typed right after the twelve: finished');
at(60); ok(T.buildRound(99).every(r => r.key !== key), 'a finished question was asked again');
Date.now = realNow;
const k2 = round[1].key, R2 = () => T.state().items[k2];
T.record(k2, 'good', false); at(1); T.record(k2, 'good', true);
at(5); T.record(k2, 'wrong', true);
ok(R2().due === d0 + 6 && R2().st === 1 && R2().m, 'a miss: due tomorrow, a step back');
T.record(k2, 'good', false, { retry: true }); ok(R2().due === d0 + 6 && R2().m, 'the second try changed the schedule');
at(6); ok(T.buildRound()[0] && T.waiting().due[0].key === k2, 'a miss is not first the next day');
Date.now = realNow;
// typed right at first sight, six months, and the near miss
const k3 = round[2].key; T.record(k3, 'good', true); ok(T.finished(k3), 'typed right at first sight is finished');
const k4 = round[3].key; T.record(k4, 'good', false); at(200); T.record(k4, 'good', false); ok(T.finished(k4), 'right after six months is finished'); Date.now = realNow;
const k5 = round[4].key; T.record(k5, 'good', false); at(1); T.record(k5, 'near', true); ok(T.state().items[k5].st === 1 && T.state().items[k5].due === d0 + 2, 'a near miss keeps its step and is due tomorrow'); Date.now = realNow;
// a choice is never typed, and right on three days, 1 and 4 apart, it is finished
const ch = { e: T.byId('l2'), it: { k: 'choose', q: 'c', a: 'x', o: ['x', 'y'] }, key: 'l2|choice' };
T.answered(ch, 'good', false); ok(!T.isTyped(ch, true) && !T.finished(ch.key), 'a choice came back typed');
at(1); T.answered(ch, 'good', false); ok(!T.finished(ch.key) && T.state().items[ch.key].due === d0 + 5, 'a choice right on two days is finished');
at(5); T.answered(ch, 'good', false); ok(T.finished(ch.key), 'a choice right on three days is not finished'); Date.now = realNow;
// late: while more than sixty are due a right answer earns every step its wait was long enough for; with a short queue only the next
const late = n => { const was = T.state().items; T.state().items = {}; window.PRACTICE_PACKS.chapters[1].lessons[0].items = Array.from({ length: n }, (_, i) => item('z' + i, 'y' + i)); T.setPacks(null); T.setPacks(window.PRACTICE_PACKS); T.register(T.byId('l3')); const ks = T.waiting().fresh.filter(r => r.e.id === 'l3').map(r => r.key); ks.forEach(k => T.record(k, 'good', false)); return [ks, () => { T.state().items = was; window.PRACTICE_PACKS.chapters[1].lessons[0].items = [item('q3', 'a3')]; T.setPacks(window.PRACTICE_PACKS); delete T.state().lessons.l3; Date.now = realNow; }]; };
{ let [ks, end] = late(70); at(7); T.record(ks[0], 'good', true); ok(T.state().items[ks[0]].st === 3, 'late by 7 days, long queue: step ' + T.state().items[ks[0]].st); at(30); T.record(ks[1], 'good', true); ok(T.finished(ks[1]), 'typed right after 30 days, long queue'); T.record(ks[2], 'wrong', true); ok(T.state().items[ks[2]].st === 0 && T.state().items[ks[2]].due === d0 + 31, 'a late miss'); end();
  [ks, end] = late(20); at(30); T.record(ks[0], 'good', true); ok(T.state().items[ks[0]].st === 2 && !T.finished(ks[0]), 'a late right with a short queue'); end(); }
ok([1, 30, 31, 957].map(T.dueLine).join('|') === '1 question to go over|30 questions to go over|Questions to go over|Questions to go over', 'how many wait: ' + [1, 30, 31, 957].map(T.dueLine).join('|'));
// a word answered here goes into the Words game
const enrolled = []; window.SRS = { enrol: (id, d) => enrolled.push(id + '+' + d) };
T.answered({ e: T.byId('l2'), it: { k: 'type', q: 'w', x: 'focal', i: 'w:focal' }, key: 'l2|w' }, 'wrong', false);
ok(enrolled.join() === 'w:focal+1', 'a word did not enter Words: ' + enrolled);
// the desk in the same browser: ticked lessons, not those ticked as known; saved words
window.SRS = { enrol: (id, d) => enrolled.push(id) };
window.GAItems = { grindList: () => ({ list: [{ ga: 'an gairdín', id: 'w:gairdín' }] }) };
const fresh0 = (o, words) => { Object.keys(store).forEach(k => delete store[k]); if (o) store['desk.xx.prog'] = JSON.stringify(o); if (words) store['desk.xx.words'] = JSON.stringify(words); window.PRACTICE_PACKS = packs; H.init({ ns: 'x.', lang: 'xx', check: () => 'good' }); H.load(() => {}); };
const t0 = Date.now() - 5e6;
fresh0({ done: { 'c1/lesson/l1': t0, 'c1/lesson/l2': t0 + 4, 'c2/lesson/l4': t0 + 9e5 }, lastLesson: { lesson: 'l4', ts: t0 } }, [{ x: 'Gairdín', en: 'garden', ts: 5 }]);
T.takeIn(H.position());
ok(Object.keys(T.state().lessons).sort().join() === 'l3,l4', 'lessons ticked all at once were taken in: ' + Object.keys(T.state().lessons));
ok(enrolled.indexOf('w:gairdín') > 0, 'a word saved on the desk did not enter Words');
const n0 = enrolled.length; T.takeIn(H.position()); ok(enrolled.length === n0, 'saved words are taken once');
fresh0({ done: { 'c1/lesson/l1': t0, 'c1/lesson/l2': t0 + 9e5 }, knew: { 'c1/lesson/l1': 1 }, lastLesson: { lesson: 'l2', ts: t0 } });
T.takeIn(H.position()); ok(Object.keys(T.state().lessons).join() === 'l2', 'the mark for known lessons was not read: ' + Object.keys(T.state().lessons));
delete window.GAItems; delete window.SRS;
// words of the lessons reached
packs.chapters[0].lessons[0].w = ['w:a']; packs.chapters[0].lessons[1].w = ['w:b']; packs.chapters[1].lessons[1].w = ['w:z'];
T.setPacks(packs); const rch = H.reached();
ok(rch['w:b'] > rch['w:a'] && rch['w:z'] === undefined, 'reached words: ' + JSON.stringify(rch));

// a store from before 1 Dec 2026 is read without loss, also half of it
const oldItems = {}; const K = (id, i) => T.itemKey(T.byId(id), T.byId(id).lesson.items[i]);
fresh0();
oldItems[K('l1', 0)] = { tap: 1, tr: [d0 - 9, d0 - 2], miss: 0 };          // finished
oldItems[K('l1', 1)] = { tap: 2, tr: [d0 - 1], miss: 0 };                  // typed right once
oldItems[K('l1', 2)] = { tap: 1, tr: [], miss: 0 };                        // tapped right
oldItems[K('l1', 3)] = { tap: 0, tr: [], miss: 2 };                        // only missed
oldItems[K('l1', 4)] = { st: 2, due: d0 + 3, last: d0 - 1 };               // new shape
oldItems[K('l1', 5)] = null;
store['x.hoy'] = JSON.stringify({ pos: { lesson: 'l1', at: 5 }, lessons: { l1: { start: d0 - 9, steps: 4, last: d0 - 1 }, gone: { start: 1, steps: 1, last: 1 } }, items: oldItems });
H.init({ ns: 'x.', lang: 'xx', check: () => 'good' }); window.PRACTICE_PACKS = packs; H.load(() => {});
T.takeIn(H.position());
const I = i => T.state().items[K('l1', i)];
ok(T.finished(K('l1', 0)), 'migration: a finished question is not finished any more');
ok(I(1).st === 2 && I(1).due >= d0 + 3 && I(1).last === d0 - 1, 'migration: typed once ' + JSON.stringify(I(1)));
ok(I(2).st === 1 && I(2).due >= d0 && I(2).due < d0 + 10, 'migration: tapped');
ok(I(3).st === 0 && I(3).m && I(3).due === d0, 'migration: missed');
ok(I(4).st === 2 && I(4).due === d0 + 3, 'migration: a new record changed');
ok(I(5) === undefined && T.state().lessons.l1.start === d0 - 9 && T.state().lessons.gone, 'migration: lessons');
ok(T.waiting().fresh.length === 7, 'migration: a lesson closed by the old schedule does not ask what it never asked: ' + T.waiting().fresh.length);
ok(T.buildRound(99).every(r => r.key !== K('l1', 0)), 'migration: a finished question was asked');
const snapJson = JSON.stringify(T.state().items); T.state(); H.init({ ns: 'x.', lang: 'xx', check: () => 'good' }); window.PRACTICE_PACKS = packs; H.load(() => {}); T.takeIn(H.position());
ok(JSON.stringify(T.state().items) === snapJson, 'migration is not stable on a second load');
H.init({ ns: 'x.', lang: 'xx', check: (g, o) => (g === o.x ? 'good' : 'wrong') }); H.load(() => {});

// new questions: one from each lesson in turn, the least asked first, the newest of equals; one question, one card
(() => {
  const E = (id, pos) => ({ id, pos }), rows = [];
  ['a', 'b', 'c', 'd', 'e'].forEach((id, p) => { for (let i = 0; i < 3; i++) rows.push({ e: E(id, p), key: id + i, it: item('q' + id + i, 'x' + id + i) }); });
  ok(T.pickNew(rows, 5).map(r => r.e.id).join('') === 'edcba', 'new questions not one from each lesson, newest first: ' + T.pickNew(rows, 5).map(r => r.e.id).join(''));
  ok(T.pickNew(rows, 5, { e: 2, d: 1 }).map(r => r.e.id).join('') === 'cbadc', 'the least asked lesson not first: ' + T.pickNew(rows, 5, { e: 2, d: 1 }).map(r => r.e.id).join(''));
  ok(T.pickNew(rows.slice(0, 3), 3).length === 3, 'one lesson alone does not fill the round');
  const row = (k, q, x) => ({ e: E('z', 0), key: q, it: { k, q, x } });
  ok(T.clash(row('type', 'Where do you live?', '¿Dónde vives?'), row('gap', '¿Dónde ___ tú?', 'vives')), 'a gap whose line is the answer of another was not seen');
  ok(T.clash(row('type', 'the university', 'la universidad'), row('type', 'The university is big.', 'La universidad es grande.')), 'a word in a sentence of the round was not seen');
  ok(!T.clash(row('gap', 'Es ___ ti.', 'para'), row('gap', 'Salgo ___ Cali.', 'para')), 'two gaps for one small word are not a clash');
  // a question now given by an earlier lesson takes the learner's record from the lesson that gave it before
  const keep = T.state().items, kOld = 'l2|old', it0 = packs.chapters[0].lessons[0].items[11];
  T.state().items = { [kOld]: { st: 3, due: 1, last: 1, fin: 1 } }; it0.d = [kOld]; T.register(T.byId('l1'));
  ok(T.finished(T.itemKey(T.byId('l1'), it0)) === false && T.waiting() && T.finished(T.itemKey(T.byId('l1'), it0)), 'a finished question that moved lesson is asked again');
  delete it0.d; T.state().items = keep;
})();

// options and judging
const o = T.optionsFor({ e: T.byId('l2'), it: item('q', 'a2-1'), key: 'z' });
ok(o && o.length === 4 && o.indexOf('a2-1') !== -1, 'tap options need four with the answer');
ok(T.judge({ it: item('q', 'a2-1') }, 'a2-1') === 'good' && T.judge({ it: item('q', 'a2-1') }, 'no') === 'wrong', 'judge');

// what the checker would take is never a wrong choice; a line of three words is put in order; a gap has the other forms of its word
(() => {
  const L = { id: 'lo', title: 'x', items: [item('to happen', 'pasar'), item('to occur', 'Pasar!'), item('to go', 'ir'), item('to come', 'venir'), item('to see', 'ver'),
    { k: 'gap', q: 'Le chat est ___.\nThe cat is black.', x: 'noir' }, item('Make it plural: Le petit chat est noir.', 'Les petits chats sont noirs.'), item('a black door', 'une porte noire')] };
  const C = { id: 'co', band: 'A1', n: 1, lessons: [L] }, E = { id: 'lo', ch: 'co', chapter: C, lesson: L };
  for (let i = 0; i < 30; i++) {
    const r = T.optionsFor({ e: E, it: L.items[0], key: 'k' });
    ok(r && r.indexOf('Pasar!') === -1 && r.indexOf('pasar') !== -1, 'an option that is the answer with other marks: ' + r);
    const g = T.optionsFor({ e: E, it: L.items[5], key: 'k' });
    ok(g && g.indexOf('noire') !== -1 && g.indexOf('noirs') !== -1, 'a gap without the other forms of its word: ' + g);
  }
  ok(T.chipsOf(L.items[6]).join(' ') === 'Les petits chats sont noirs' && !T.chipsOf(L.items[0]) && !T.chipsOf(L.items[5]), 'a line of three words or more is put in order, a word is not');
})();
// options of the answer's kind (play-phone r4 m1, m2): no option twice by its stress mark, no letter among words, a question only
// among questions, a one-word gap without ¿ ? !, a sentence among sentences
(() => {
  const g = (q, x) => ({ k: 'gap', q, x });
  const L = { id: 'lk', items: [g('Вчера́ я ___ до́ма. (быть, a man)', 'был'), g('Вчера́ она́ ___ до́ма. (быть)', 'была́'), g('Вчера́ мы ___ до́ма. (быть)', 'бы́ли'),
    g('Вчера́ ___ хо́лодно. (быть)', 'бы́ло'), g('Оно́ ___ там. (быть)', 'было'), g('ко___ (cat)', 'т'), g('___ос (nose)', 'н'), g('фо́то на стен___ (the ending)', 'е́'), g('Ча́йник ___ столе́. (on)', 'на'),
    g('Ключ ___ шкафу́. (in)', 'в'), g('Я ___ дом. (see)', 'ви́жу'), item('Are you coming?', '¿Vienes?'), item('Where is it?', '¿Dónde está?'), item('Is it cold?', '¿Hace frío?'),
    item('Who is it?', '¿Quién es?'), item('to want', 'querer'), item('to see', 'ver'), item('to go', 'ir'), item('The juice is two dinars.', 'El jugo cuesta dos.'), item('eleven', 'once'),
    item('The door is old.', 'La puerta es vieja.'), item('The house is new.', 'La casa es nueva.'), item('fifteen', 'quince'), item('It is cold.', 'Hace frío.')] };
  const C = { id: 'ck', band: 'A1', n: 1, lessons: [L] }, E = { id: 'lk', ch: 'ck', chapter: C, lesson: L }, at = x => L.items.filter(i => i.x === x)[0];
  const strip = v => v.normalize('NFD').replace(/\u0301/g, '');
  for (let i = 0; i < 20; i++) {
    const a = T.optionsFor({ e: E, it: at('был'), key: 'k' }) || [];
    ok(new Set(a.map(strip)).size === a.length, 'an option twice by its stress mark: ' + a);
    const b = T.optionsFor({ e: E, it: at('на'), key: 'k' }) || [];
    ok(!b.some(v => /^(т|н|е́)$/.test(v)), 'a letter among prepositions: ' + b);
    const c = T.optionsFor({ e: E, it: at('т'), key: 'k' }) || [];
    ok(c.every(v => v.length <= 2), 'a word among letters: ' + c);
    const d = T.optionsFor({ e: E, it: at('¿Vienes?'), key: 'k' });
    ok(!d || d.every(v => /\?/.test(v)), 'a question among words: ' + d);
    const f = T.optionsFor({ e: E, it: at('querer'), key: 'k' });
    ok(!f || f.every(v => !/[ .?]/.test(v)), 'a word among sentences: ' + f);
    const h = T.optionsFor({ e: E, it: at('El jugo cuesta dos.'), key: 'k' });
    ok(!h || h.every(v => /\s/.test(v)), 'a sentence among words: ' + h);
  }
})();
// Irish: a gap cued by its word offers only that word's forms; with too few it is typed
(() => {
  (0, eval)(fs.readFileSync(path.join(__dirname, '..', 'gaeilge', 'js', 'ga-text.js'), 'utf8'));
  window.GA_WORDS = [{ ga: 'cnoc', gs: 'cnoic', pl: 'cnoic' }];
  H.init({ ns: 'g.', lang: 'ga', check: (g, o2) => (g === o2.x ? 'good' : 'wrong') }); H.load(() => {});
  const L = { id: 'lg', items: [{ k: 'gap', q: 'bun an ___ (cnoc)', x: 'chnoic' }, { k: 'gap', q: 'Ceapaim go ___ sí Gaeilge.', x: 'dtuigeann' }, { k: 'type', q: 'I believe', x: 'creidim' }, { k: 'type', q: 'I think', x: 'sílim' }, { k: 'gap', q: 'Tá sé ___ (leabhar)', x: 'leabhar' }] }, C = { id: 'cg', lessons: [L] }, E = { id: 'lg', chapter: C, lesson: L };
  for (let i = 0; i < 10; i++) { const o2 = T.optionsFor({ e: E, it: L.items[0], key: 'g' }); ok(o2 && o2.length === 4 && o2.indexOf('chnoic') >= 0 && o2.every(x => /^(c|ch|gc)no[ic]/.test(x)), 'Irish gap options not forms of its word: ' + o2); }
  ok(T.optionsFor({ e: E, it: L.items[4], key: 'g' }) === null, 'an Irish gap whose word has too few forms is not typed');
  delete window.GA; delete window.GA_WORDS;
  H.init({ ns: 'x.', lang: 'xx', check: (g, o2) => (g === o2.x ? 'good' : 'wrong') }); H.load(() => {});
})();
// codes as they are written anywhere
['A1-1.2', '#A1-1.2', 'A11.2', 'a1 1.2', 'A1 1-2'].forEach(c => ok(JSON.stringify(T.parseCode(c)) === JSON.stringify({ band: 'A1', n: 1, i: 2 }), 'code ' + c));
// someone new: before the first lesson, nothing to go over; the words of lesson 1 are the first
(() => {
  const keep = {}; Object.keys(store).forEach(k => { keep[k] = store[k]; });
  Object.keys(store).filter(k => /^(x\.hoy|desk\.)/.test(k)).forEach(k => { delete store[k]; });
  H.init({ ns: 'x.', lang: 'xx', check: (g, o2) => (g === o2.x ? 'good' : 'wrong') }); H.load(() => {});
  H.startAtFirst(() => {});
  ok(H.isNew() && H.position() === null && H.placeInfo().n === 0, 'a new learner has a place already');
  ok(T.waiting().n === 0, 'a new learner has something to go over');
  T.setPosition(T.byId('l1'));
  ok(!H.isNew() && H.placeInfo().i === 1, 'after lesson 1 the learner is still new');
  Object.keys(keep).forEach(k => { store[k] = keep[k]; });
  H.init({ ns: 'x.', lang: 'xx', check: (g, o2) => (g === o2.x ? 'good' : 'wrong') }); H.load(() => {});
})();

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
