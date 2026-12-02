#!/usr/bin/env node
/* ============================================================================
 * test-round.js: the rules of the one round and of the shared screens (shared/round.js, shared/shelf.js, shared/hoy.js).
 *   node tools/test-round.js
 * The apps' own tests (tools/test-*-app.js, tools/test-arcade.js) drive whole rounds; here are the rules by themselves.
 * ========================================================================== */
'use strict';
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..');
let checks = 0, failures = 0;
function ok(c, m) { checks++; if (!c) { failures++; console.error('  FAIL ' + m); } }
const read = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
global.window = {}; global.document = {};
(0, eval)(read('shared/round.js'));
const R = window.Round;

// the note after a typed miss speaks of what was typed, or it is not shown (panel r4 learner-four M3)
[['With tu the verb ends in -es: tu t\'appelles.', 'apelles', 'appelles', false], ['With tu the verb ends in -es: tu t\'appelles.', 'appelle', 'appelles', true],
 ['Heet has no extra t.', 'heeten', 'heet', false], ['Heet has no extra t.', 'heett', 'heet', true], ['Ik goes with ben.', 'Ik heet Clare', 'Ik ben Clare.', false],
 ['Ik goes with ben.', 'Ik bent Clare', 'Ik ben Clare.', true], ['Ik goes with ben.', 'Ik Clare', 'Ik ben Clare.', true], ['Not sont: ils ont.', 'sont', 'ont', true]]
  .forEach(([n, t, a, w]) => ok(R.noteFits(n, t, a) === w, 'note "' + n + '" after "' + t + '" for "' + a + '" shown: ' + !w + ', should be ' + w));

// how hard the next question may be
const A1 = 0, A2 = 1, B2 = 3;
ok(R.cap({ run: 0, miss: 0 }, A1, 0) === 0, 'a round starts at the level, not above it');
ok(R.cap({ run: 3, miss: 0 }, A1, 0) === 1, 'three right in a row open the next level');
[0, 1, 2, 3].forEach(pb => [1, 2, 3].forEach(miss => [0, 1, 2, 3].forEach(band => {
  const c = R.cap({ run: 0, miss, band }, pb, 0), floor = Math.max(0, pb - 1);
  ok(c <= Math.max(floor, Math.min(pb, band)), `never up after a miss: level ${pb}, missed at ${band}, ${miss} in a row`);
  ok(c >= floor, `one slip on an easy sentence does not hold the round there: level ${pb}, missed at ${band}, ${miss} in a row`);
})));
ok(R.cap({ run: 0, miss: 2, band: A2 }, B2, 0) === 2 && R.cap({ run: 0, miss: 5, band: A1 }, B2, 0) === 2, 'misses in a row ease off one band, never more');

// places kept for new words, whatever waits
(() => {
  const st = { asked: 0, fresh: 0 }, at = [];
  for (let i = 1; i <= 10; i++) { if (R.keepNew(st, false)) { st.fresh++; at.push(i); } st.asked++; }
  ok(at.join() === '3,6,9', 'three of ten places are for new words: ' + at.join());
})();
// a place on the course: what is taught by there
global.window.Hoy = { placeInfo: () => ({ band: 'A1', n: 4, i: 2 }) };
ok(R.past('A1 4.2', 'A1') && R.past('A1 3', 'A1') && !R.past('A1 4.3', 'A1') && !R.past('A1 9.1', 'A1') && !R.past('A2', 'A1'), 'the place decides inside its band');
ok(R.past('A1 9.1', 'A2') && R.past('A2', 'A2') && !R.past('B1', 'A2'), 'above the place the level decides');
global.window.Hoy = { placeInfo: () => ({ band: 'A1', n: 0, i: 0 }) };
ok(!R.past('A1 1.1', 'A1'), 'before the first lesson nothing is taught');
global.window.Hoy = null;
// phrases: one question, one set of answers
const card = (en, x, alt) => ({ en, x, alt: alt || [] }), texts = o => [o.x].concat(o.alt);
const P = [card('Hello!', 'Hallo!'), card('Hi!', 'Hoi!'), card('How are you?', 'Hoe gaat het?'), card('How are you? (polite)', 'Hoe gaat het met u?'), card('Hello?', 'Met Jan.'), card('Goodbye.', 'Tot ziens.'), card('Bye!', 'Doei!'), card('Hello (in reply).', 'Dag.')];
ok(R.alsoRight(P[0], P, texts).join() === 'Hallo!,Hoi!', 'hello takes hi, not the telephone and not the reply: ' + R.alsoRight(P[0], P, texts));
ok(R.alsoRight(P[2], P, texts).length === 2 && R.alsoRight(P[3], P, texts).length === 1, 'a plain question takes the polite answer, a polite one only its own');
ok(R.alsoRight(P[5], P, texts).indexOf('Doei!') !== -1, 'goodbye takes bye');
ok(R.clash(P[0], P[1]) && R.clash(P[2], P[3]) && !R.clash(P[0], P[4]) && !R.clash(P[0], P[5]), 'cards with one question are never each other\'s wrong choice');
ok(R.whole('Je voudrais ＿＿＿ eau.', "de l'").join('') === "Je voudrais de l'eau.", "no space after an apostrophe");
// every bank: a question stands once, or a bracket tells two apart
[['data/phrases.js', 'PHRASES'], ['francais/data/phrases.js', 'FR_PHRASES'], ['nederlands/data/phrases.js', 'NL_PHRASES'], ['gaeilge/data/phrases.js', 'GA_PHRASES']].forEach(([f, key]) => {
  (0, eval)(read(f));
  const seen = {}, two = [];
  global.window[key].forEach(p => { const a = R.ask(p.en), k = a.exact + '|' + a.tag; if (seen[k]) two.push(p.en); seen[k] = 1; });
  ok(!two.length, f + ': two cards ask the same: ' + two.join('; '));
  ok(!global.window[key].some(p => /in the English/.test(p.n || '')), f + ': a note to the author');
});
ok(R.cap({ run: 0, miss: 0 }, A1, A2) === A2 && R.cap({ run: 0, miss: 3, band: A2 }, A1, A2) === A2, 'a game above the level starts at its lowest');

// the very start
window.Hoy = { placeInfo: () => null };
ok(R.novice('A1', 0) && !R.novice('A2', 0) && !R.novice('A1', 100), 'A1 with no place is the very start, until a hundred words are known');
window.Hoy = { placeInfo: () => ({ band: 'A1', n: 2, i: 3 }) }; ok(R.novice('A1', 0), 'Unit 2 is the very start');
window.Hoy = { placeInfo: () => ({ band: 'A1', n: 3, i: 1 }) }; ok(!R.novice('A1', 0), 'Unit 3 is not');
window.Hoy = { placeInfo: () => ({ band: 'B1', n: 1, i: 1 }) }; ok(!R.novice('A1', 0), 'a place at B1 is not');

// the whole sentence
const w = (p, a) => { const x = R.whole(p, a); return x && x.join(''); };
ok(w('Nosotros ＿＿＿ (comer) pan.', 'comemos') === 'Nosotros comemos pan.', 'the cue goes, the answer stands in its place');
ok(w('＿＿＿ (bí, past) sé anseo.', 'bhí') === 'Bhí sé anseo.', 'a capital at the start');
ok(w("J' ＿＿＿ (avoir) faim.", 'ai') === "J'ai faim.", 'an elision closes up');
ok(w('¿＿＿＿ (tener) hambre?', 'tienes') === '¿Tienes hambre?', 'a capital after ¿');
ok(w('no gap', 'x') === null && w('＿＿＿ a ＿＿＿', 'x') === null, 'no sentence when there is not one gap');

// one engine for the six apps
['gaeilge', 'francais', 'nederlands', 'russkiy', 'arabiya'].forEach(a => {
  ok(/window\.Round\.make\(/.test(read(a + '/js/gameround.js')) && read(a + '/js/gameround.js').split('\n').length < 60, a + ' has no round of its own');
  const html = read(a + '/index.html'), sw = read(a + '/sw.js');
  ok(/<html lang="en"/.test(html), a + ': the page is in English');
  ['play.css', 'round.js', 'shelf.js'].forEach(f => ok(html.indexOf('../shared/' + f) !== -1 && sw.indexOf("'../shared/" + f + "'") !== -1, a + ' loads and caches shared/' + f));
  ok(html.lastIndexOf('rel="stylesheet"') === html.indexOf('rel="stylesheet" href="../shared/play.css"'), a + ': shared/play.css is the last sheet');
});
ok(/window\.Round\.make\(/.test(read('juegos/round.js')) && read('juegos/index.html').indexOf('gameround.js"') === -1, 'juegos runs the shared round');
// what a calm round must not show, and no app may bring back: streaks, combos and speed points outside the clock
const src = read('shared/round.js').replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '');
ok(!/streak|best combo|Best streak/i.test(src), 'no streak words in the round');
['js/arcade.js', 'gaeilge/js/ga-arcade.js', 'francais/js/fr-arcade.js', 'nederlands/js/nl-arcade.js', 'russkiy/js/ru-arcade.js', 'arabiya/js/ar-arcade.js', 'shared/shelf.js', 'shared/hoy.js'].forEach(f => {
  const s = read(f).replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '');
  ok(!/arc-guided|no record'|speed only adds|stops there/i.test(s), f + ': the home is not dimmed, the check has no stop rule, calm pays no speed');
  ok(!/[–—]/.test(s), f + ': no dashes');
});
ok(!/[¿¡]|Haz esto/.test(read('js/arcade.js').replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '')), 'juegos speaks English');

// Today: the place out of a link, and the place kept for a start without the packs
(0, eval)(read('shared/hoy.js').replace("if (typeof window !== 'undefined' && window.addEventListener)", 'if (false)'));
const store = {};
global.localStorage = { getItem: k => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); }, removeItem: k => { delete store[k]; } };
global.location = { hash: '#A1-2.1', pathname: '/x/', search: '' };
global.history = { state: null, replaceState() { global.location.hash = ''; } };
document.createElement = () => ({ style: {}, appendChild() {}, setAttribute() {}, classList: { add() {} } });
const H = window.Hoy;
H.init({ ns: 'zz.', lang: 'zz', host: () => null, check: () => 'good' });
const les = (id, n) => ({ id, title: id, items: [{ k: 'type', q: 'q' + id, x: 'a' }] });
window.PRACTICE_PACKS = { chapters: [{ id: 'c1', band: 'A1', n: 1, title: 'One', lessons: [les('l1'), les('l2')] }, { id: 'c2', band: 'A1', n: 2, title: 'Two', lessons: [les('l3')] }] };
ok(H.placeInfo() === null, 'no place at first');
let on = null; ok(H.fromLink(e => { on = e; }, () => {}) === true && on && on.id === 'l3' && location.hash === '', 'a link with #A1-2.1 sets the place and clears the address');
ok(H.position().id === 'l3' && H.placeInfo().n === 2, 'the place is Unit 2');
ok(H.fromLink(() => {}, () => {}) === false, 'no link, nothing to do');
ok(JSON.parse(store['zz.hoy']).pi.n === 2, 'the unit is kept for the next start');

console.log(`${checks - failures}/${checks} checks passed`);
process.exit(failures ? 1 : 0);
