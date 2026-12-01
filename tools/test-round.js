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

// how hard the next question may be
const A1 = 0, A2 = 1, B2 = 3;
ok(R.cap({ run: 0, miss: 0 }, A1, 0) === 0, 'a round starts at the level, not above it');
ok(R.cap({ run: 3, miss: 0 }, A1, 0) === 1, 'three right in a row open the next level');
[0, 1, 2, 3].forEach(pb => [1, 2, 3].forEach(miss => [0, 1, 2, 3].forEach(band =>
  ok(R.cap({ run: 0, miss, band }, pb, 0) <= Math.max(0, Math.min(pb, band)), `never up after a miss: level ${pb}, missed at ${band}, ${miss} in a row`))));
ok(R.cap({ run: 0, miss: 2, band: A2 }, B2, 0) === 0 && R.cap({ run: 0, miss: 2, band: B2 }, B2, 0) === 2, 'two misses in a row ease off');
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
