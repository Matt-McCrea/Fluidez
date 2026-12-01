#!/usr/bin/env node
/* ============================================================================
 * test-gaeilge-app.js: can Líofa (gaeilge/) deal, grade and run a round?
 *
 *   node tools/test-gaeilge-app.js
 *
 * Loads EXACTLY the scripts gaeilge/sw.js precaches (parsed from that file, not
 * listed again here) into a minimal DOM shim, with fixture banks, and checks:
 *   - the shell: sw.js mirrors index.html, no ../ paths, build marker matches
 *   - the board renders with EMPTY banks ("coming soon" tiles, never a crash)
 *   - every kind deals an item that scores; the mix draws only live kinds
 *   - grading good / near / wrong; typed once answered right
 *   - the learnt rule (typed first sight, 180 days, a miss un-learns)
 *   - a round runs to its end in both modes; the clock pauses when hidden
 *   - the placement test, the weekly check, the cards, the word test
 *   - nothing is ever written under a `fluidez.` key
 * The fixtures below are test data only, not content.
 * ========================================================================== */
'use strict';
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..');
const GE = path.join(ROOT, 'gaeilge');

let checks = 0, failures = 0;
function ok(cond, msg) { checks++; if (!cond) { failures++; console.error('  FAIL ' + msg); } }
const sleep = ms => new Promise(r => setTimeout(r, ms));

// ---- the asset list, read from the worker itself ---------------------------------
const swSrc = fs.readFileSync(path.join(GE, 'sw.js'), 'utf8');
const block = swSrc.slice(swSrc.indexOf('var ASSETS = ['), swSrc.indexOf('];', swSrc.indexOf('var ASSETS = [')));
const assets = [...block.matchAll(/'([^']+)'/g)].map(m => m[1]);
const scripts = assets.filter(f => f.endsWith('.js'));
const html = fs.readFileSync(path.join(GE, 'index.html'), 'utf8');

ok(scripts.length > 10, 'few scripts in gaeilge/sw.js ASSETS');
assets.forEach(a => { if (a !== './') ok(fs.existsSync(path.join(GE, a)), `sw.js lists ${a}, which does not exist`); });
const htmlRefs = [...html.matchAll(/(?:src|href)="([^"#]+)"/g)].map(m => m[1]).filter(r => !/^https?:/.test(r));
htmlRefs.forEach(r => {
  ok(r.indexOf('../') === -1 || r.indexOf('../shared/') === 0, `index.html reaches out of gaeilge/: ${r}`);
  ok(assets.indexOf(r.indexOf('../shared/') === 0 ? r : './' + r) !== -1, `index.html uses ${r}, which sw.js does not precache`);
});
const scriptsInHtml = [...html.matchAll(/<script[^>]*src="([^"]+)"/g)].map(m => m[1].indexOf('../shared/') === 0 ? m[1] : './' + m[1]);
ok(JSON.stringify(scriptsInHtml.filter(s => scripts.indexOf(s) !== -1)) === JSON.stringify(scripts.filter(s => scriptsInHtml.indexOf(s) !== -1)),
   'script order in index.html differs from sw.js ASSETS');
ok(/<html lang="en"/.test(html) && /<title>Líofa<\/title>/.test(html), 'index.html is lang en (its text is English), titled Líofa');
const manifest = JSON.parse(fs.readFileSync(path.join(GE, 'manifest.json'), 'utf8'));
ok(manifest.name === 'Líofa' && manifest.short_name === 'Líofa' && manifest.lang === 'ga' &&
   manifest.theme_color === '#0f3a2a' && manifest.background_color === '#0f3a2a', 'manifest fields');
ok(/CACHE_NAME = 'liofa-'/.test(swSrc) && !/\.\.\/(?!shared\/)/.test(swSrc), 'sw.js: cache name liofa-, no ../');
ok(/cache: 'reload'/.test(swSrc), 'sw.js must fetch past the HTTP cache');
const cacheVer = /CACHE_VERSION = '([^']+)'/.exec(swSrc)[1];
const perfSrc = fs.readFileSync(path.join(GE, 'js/perf.js'), 'utf8');
ok(new RegExp("BUILD = '" + cacheVer + "'").test(perfSrc), 'Perf.BUILD must equal CACHE_VERSION in sw.js');
['icon-192.png', 'icon-512.png', 'icon-512-maskable.png', 'apple-touch-icon.png'].forEach(f =>
  ok(fs.existsSync(path.join(GE, 'icons', f)), 'missing icon ' + f));
const css = fs.readFileSync(path.join(GE, 'css/liofa.css'), 'utf8');
['#c9a24e', '#0f3a2a', '#164a36', '#f6efdc', '#d6bc80', '#c8573e'].forEach(c =>
  ok(css.toLowerCase().indexOf(c) !== -1, 'liofa.css lacks the spec colour ' + c));
ok(!/@import|url\((?!"data:)|fonts\.g/.test(css), "liofa.css must be self-contained: no web fonts, only inline data: images");
// no dashes in what the app shows: UI strings in the app scripts (spelling hyphens in n-/t- are fine)
['ga-arcade.js', 'gameround.js', 'ga-items.js', 'ga-check.js', 'ga-convo.js'].forEach(f => {
  const src = fs.readFileSync(path.join(GE, 'js', f), 'utf8');
  ok(!/[–—]/.test(src.replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, '')), f + ' shows an en or em dash outside comments');
});

// ---- a DOM big enough to build the board in -------------------------------------------
class El {
  constructor(tag, ns) {
    this.tagName = String(tag || '').toUpperCase();
    this.namespaceURI = ns || 'http://www.w3.org/1999/xhtml';
    this.children = []; this.parentNode = null;
    this._text = ''; this.className = ''; this.attrs = {};
    this.disabled = false; this.type = ''; this.hidden = false; this.value = '';
    this._on = {};
    const self = this;
    this.style = { setProperty(k, v) { self.attrs['style:' + k] = v; } };
    this.dataset = {};
    this.classList = {
      add(...cs) { cs.forEach(c => { if (!self.cls().includes(c)) self.className = (self.className + ' ' + c).trim(); }); },
      remove(...cs) { self.className = self.cls().filter(x => !cs.includes(x)).join(' '); },
      contains(c) { return self.cls().includes(c); },
      toggle(c, on) { if (on === undefined ? !self.cls().includes(c) : on) this.add(c); else this.remove(c); }
    };
  }
  cls() { return String(this.className || '').split(/\s+/).filter(Boolean); }
  get firstChild() { return this.children[0] || null; }
  appendChild(n) { n.parentNode = this; this.children.push(n); return n; }
  removeChild(n) { this.children = this.children.filter(c => c !== n); return n; }
  setAttribute(k, v) { if (k === 'class') this.className = String(v); else this.attrs[k] = String(v); }
  getAttribute(k) { return this.attrs[k]; }
  set textContent(v) { this._text = String(v); this.children = []; }
  get textContent() { return this.children.length ? this.children.map(c => c.textContent).join('') : this._text; }
  set innerHTML(v) { this._text = String(v).replace(/<[^>]*>/g, ''); this.children = []; }
  addEventListener(ev, fn) { (this._on[ev] = this._on[ev] || []).push(fn); }
  dispatchEvent(e) { (this._on[e && e.type] || []).forEach(fn => fn(e)); return true; }
  click() { if (!this.disabled) this.dispatchEvent({ type: 'click', stopPropagation() {}, preventDefault() {} }); }
  focus() {}
  all(pred, out) { out = out || []; this.children.forEach(c => { if (pred(c)) out.push(c); c.all(pred, out); }); return out; }
}
const text = n => n.textContent;
const lab = n => { const e = n.all(c => c.cls().includes('bi-en'))[0]; return text(e || n); };      // a label's English
const STAGE = new El('div');
const byCls = c => STAGE.all(n => n.cls().includes(c));
const btnWith = (c, t) => byCls(c).filter(n => text(n) === t)[0];
const allText = () => STAGE.textContent;

const store = {}, written = [];
global.window = {};
global.localStorage = {
  getItem: k => (k in store ? store[k] : null),
  setItem: (k, v) => { written.push(k); store[k] = String(v); },
  removeItem: k => { delete store[k]; }
};
global.location = { search: '', hash: '', reload() { global.__reloaded = true; } };
const HIST = [], WINL = {}, DOCL = {};
global.history = {
  pushState(st) { HIST.push(st); },
  back() { HIST.pop(); (WINL.popstate || []).forEach(fn => fn({ state: HIST[HIST.length - 1] || null })); }
};
window.addEventListener = (ev, fn) => { (WINL[ev] = WINL[ev] || []).push(fn); };
// the round animates on frames: a short timer keeps the clock honest without a browser
global.requestAnimationFrame = fn => setTimeout(fn, 8);
global.cancelAnimationFrame = id => clearTimeout(id);
global.Event = class { constructor(t) { this.type = t; } };
global.document = {
  documentElement: new El('html'), body: new El('body'),
  createElement: t => new El(t),
  createElementNS: (ns, t) => new El(t, ns),
  createTextNode: s => { const n = new El('#text'); n._text = String(s); return n; },
  removeEventListener(ev, fn) { DOCL[ev] = (DOCL[ev] || []).filter(f => f !== fn); },
  querySelector: sel => STAGE.all(n => n.cls().includes(String(sel).replace(/^\./, '')))[0] || null,
  getElementById: id => (id === 'stage-host' ? STAGE : null),
  addEventListener(ev, fn) { (DOCL[ev] = DOCL[ev] || []).push(fn); },
  readyState: 'complete', visibilityState: 'visible', hidden: false
};
const fire = (ev, e) => (DOCL[ev] || []).slice().forEach(fn => fn(e || { type: ev, key: ev }));
window.navigator = { language: 'ga' };

// ---- load the page's scripts, in the page's order. Empty banks first. -----------------------
scripts.forEach(rel => (0, eval)(fs.readFileSync(path.join(GE, rel), 'utf8')));

const W = global.window;
// data/conversations.js assigns to `this` (the page's window); in this shim that is the global object
if (!W.GA_CONVOS && global.GA_CONVOS) W.GA_CONVOS = global.GA_CONVOS;
if (!W.GA_CONVO_AUDIO && global.GA_CONVO_AUDIO) W.GA_CONVO_AUDIO = global.GA_CONVO_AUDIO;
ok(!!W.GAItems && !!W.GameScore && !!W.GameRound && !!W.GACheck && !!W.GAArcade && !!W.GA, 'the modules did not load');
ok(!W.ENGINE && !W.Checker && !W.Speak, 'the Spanish engine leaked into Líofa');

// The repository's own banks may be full by now; the board must cope with none at all.
const REAL = { b: W.GA_BANK, w: W.GA_WORDS, p: W.GA_PHRASES };
console.log(`  repository banks: ${(REAL.b || []).length} gap rows, ${(REAL.w || []).length} words, ${(REAL.p || []).length} phrases`);
const GAMES13 = { rel: 'A nó ar', goi: 'Go, gur, nach, nár', ma: 'Má, dá, mura', gin: 'An Ginideach', adh: 'Á dhéanamh', va: 'Déanta agam', aid: 'Aidiachtaí', cop: 'An Chopail', uimh: 'Uimhreacha', treo: 'Treonna', reamh: 'Réamhfhocail', ceart: 'Ceartaigh', saor: 'Saorbhriathar' };
const TILES = 9 + Object.keys(GAMES13).length;      // the eight first games, Conversations, the thirteen grammar games
W.GA_BANK = []; W.GA_WORDS = []; W.GA_PHRASES = []; W.GAItems.reset();
W.GAArcade.board();
{ // first open: the name, one line, the choice of level; no test without banks, no time estimate
  ok(byCls('arc-welcome').length === 1 && /Líofa/.test(allText()) && byCls('arc-pick').length === 5 && !byCls('arc-tile').length, 'a first open shows the name and the choice of level');
  ok(/I am new/.test(allText()) && /Explanations are in English/.test(allText()) && !/\bmin(ute)?s?\b/.test(allText()), 'the first screen: levels, English, no minutes');
  byCls('arc-pick')[0].click();
  ok(W.Profile.placed() && W.Profile.current() === 'A1' && byCls('arc-jugar').length === 1, 'choosing "I am new" goes home at A1');
}
{
  // home: Play, the four main tiles, three rows; the grammar games stand on their own page
  ok(byCls('arc-main')[0].all(n => n.cls().includes('arc-tile')).length === 4 && byCls('arc-row').length === 3, 'home: four main tiles and three rows');
  ok(allText().indexOf('Líofa') !== -1 && allText().indexOf('Imir') !== -1, 'empty banks: brand and Imir are missing');
  ok(byCls('arc-jugar').length === 1 && byCls('arc-jugar')[0].disabled, 'empty banks: Imir must be disabled');
  ok(!/no record|record/.test(allText()) && !byCls('arc-tchip').length && !byCls('arc-fail').length, 'home: no records, no wall of chips, no failure screen');
  ['Verbs', 'Words', 'Phrases'].forEach(e => ok(byCls('arc-tile').some(t => text(t.children[0]) === e && t.disabled), 'the English name stands first: ' + e));
  W.GAArcade.allGames();
  const tiles = byCls('arc-tile'), soon = byCls('arc-soon');
  ok(tiles.length === TILES - 4 && tiles.every(t => t.disabled) && soon.length === TILES - 4 && soon.every(s => text(s) === 'coming soon'), `empty banks: ${tiles.length} game tiles, all coming soon`);
  ['Séimhiú agus urú', 'Forainmneacha', 'Tá nó Is', 'Freagair', 'Ceisteanna'].concat(Object.keys(GAMES13).map(k => GAMES13[k])).forEach(l => ok(tiles.some(t => text(t).indexOf(l) !== -1), 'no tile for ' + l));
  ok(byCls('arc-grp').length === 6 && byCls('arc-grp').map(text).some(x => /^Joining sentences/.test(x)) && byCls('arc-grp').every(h => /^[A-Z][a-z]/.test(text(h))), 'the grammar games stand under English headings');
  ok(byCls('arc-bands').length === 0, 'an empty game has no band badge');
  ok(W.GAItems.next('imir', 1, Math.random, {}) === null, 'an empty mix must deal null, not throw');
  ok(W.GAItems.coverage(null).of === 0 && W.GAItems.phraseCoverage().of === 0, 'empty coverage');
  ok(W.GACheck.ladder().length === 0 && W.GACheck.due() === false, 'empty banks: no ladder, no check due');
  W.GAArcade.cardScreen('nope'); ok(allText().indexOf('No card') !== -1, 'a missing card must say so');
  W.GAArcade.board();
  W.GAArcade.levelPicker(); ok(byCls('arc-pick').length === 4 && !byCls('arc-wtbtn').length, 'the level picker offers no placement test without banks');
  W.GAArcade.board(); W.GAArcade.checkRun(); ok(allText().length > 0 && !byCls('arc-fail').length, 'a check over empty banks must not crash');
  W.GAArcade.wordTest(W.GAArcade.GAMES[2]); ok(allText().indexOf('end of the list') !== -1, 'the word test over no words says so');
  W.GAArcade.board();
}
// and with the globals not defined at all
{
  const keep = { b: W.GA_BANK, w: W.GA_WORDS, p: W.GA_PHRASES, c: W.GA_CARDS };
  delete W.GA_BANK; delete W.GA_WORDS; delete W.GA_PHRASES; delete W.GA_CARDS;
  W.GAItems.reset();
  let threw = null;
  try { W.GAArcade.board(); W.GAArcade.cardScreen('lait'); W.GAArcade.board(); } catch (e) { threw = e; }
  ok(!threw, 'board must cope with undefined banks: ' + (threw && threw.message));
  W.GA_BANK = keep.b; W.GA_WORDS = keep.w; W.GA_PHRASES = keep.p; W.GA_CARDS = keep.c;
}

// ---- fixtures (test data, not content) -------------------------------------------------------------
// a prompt as the check and the placement test show it: the sentence, then its cue
const shown = q => { const c = W.UI.cueOf(q); return c.q.replace(/___+/g, '＿＿＿') + c.cue; };
const BANDS = ['A1', 'A2', 'B1', 'B2'];
const TOPICS = { briathra: ['lait', 'caite', 'fhaist'], seimhiu: ['poss', 'art', 'prep'], forainm: ['ag', 'ar'],
  tais: ['is', 'ta'], freagair: ['bi', 'verb'], ceist: ['qw', 'clog'], rel: ['dir'], goi: ['lait'], ma: ['ma'], gin: ['m'], adh: ['e'], va: ['ta'], aid: ['nios'], cop: ['lait'], uimh: ['rud'], treo: ['suas'], reamh: ['bri'], ceart: ['foirm'], saor: ['caite'] };
const ROWS = [];
let n = 0;
Object.keys(TOPICS).forEach(k => TOPICS[k].forEach(t => BANDS.forEach(b => {
  n++;
  ROWS.push({ k, t, b, q: `Fixture ${k} ${t} ${b} number ${n} ___ (x).`, a: 'ans' + n, o: ['ans' + n, 'wrongone' + n, 'wrongtwo' + n, 'wrongthree' + n],
    e: 'English of ' + n, w: 'Why in English ' + n, wg: 'Why in Irish ' + n, v: k === 'briathra' ? 'verb' + (n % 5) : undefined, bad: k === 'ceart' ? 'ceart foirm' : undefined, at: k === 'ceart' ? 1 : undefined, s: k === 'reamh' || k === 'ceart' ? 1 : undefined });
})));
// one row alone in its topic, with a near-miss answer and an alternative
ROWS.push({ k: 'briathra', t: 'uniq', b: 'A1', q: 'Inné ___ (feic) mé an madra.', a: 'chonaic', x: ['chonaic mé'], o: ['chonaic', 'feicim', 'feicfidh', 'fhaca'],
  e: 'Yesterday I saw the dog.', w: 'Inné: the past.', wg: 'Inné: an aimsir chaite.', v: 'feic' });
const UNIQ = ROWS[ROWS.length - 1];
const WORDS = [], THEMES = ['family', 'food', 'home'];
for (let i = 1; i <= 36; i++) {
  WORDS.push({ ga: 'focal' + i, en: 'word number ' + i, g: i % 3 === 0 ? 'f' : i % 3 === 1 ? 'm' : undefined, pl: i % 3 === 0 ? 'focail' + i : undefined,
    th: THEMES[i % 3], b: BANDS[Math.floor((i - 1) / 9)], r: i, pos: 'n' });
}
const PHRASES = [];
const lens = [3, 4, 5, 6, 7, 8, 9, 10];
for (let i = 0; i < 24; i++) {
  const len = lens[i % lens.length];
  const ga = Array.from({ length: len }, (_, j) => 'pw' + i + 'x' + j).join(' ') + '.';
  PHRASES.push({ ga, en: 'phrase english ' + i, alt: i % 2 ? ['alt ' + ga] : [], th: 'th' + (i % 3), b: BANDS[Math.floor(i / 6)], t: 1 + (i % 3), n: i % 4 === 0 ? 'a note ' + i : undefined });
}
function loadFixtures() {
  W.GA_BANK = ROWS.slice(); W.GA_WORDS = WORDS.slice(); W.GA_PHRASES = PHRASES.slice();
  W.GAItems.reset();
}
loadFixtures();
W.Profile.markPlaced();

let seed = 20261109;
const rng = () => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; };
const GI = W.GAItems, GS = W.GameScore, SRS = W.SRS;
W.Profile.set('B2');                                  // widest pool

// ---- every kind deals an item that scores ------------------------------------------------------------
['briathra', 'seimhiu', 'forainm', 'tais', 'freagair', 'ceist'].concat(Object.keys(GAMES13), ['focail', 'frasai', 'imir']).forEach(kind => {
  let dealt = 0, scored = 0;
  for (let i = 0; i < 20; i++) {
    const it = GI.next(kind, 1 + (i % 8), rng, { grind: { asked: 0, newN: 0, used: {} } });
    if (!it) continue;
    dealt++;
    ok(!!it.answer && it.play, `${kind}: item has no answer or play`);
    ok(it.play !== 'choose' || (it.options.length === 4 && it.options.indexOf(it.answer) !== -1), `${kind}: choose item must carry 4 options incl. the answer`);
    ok(it.cefr && BANDS.indexOf(it.cefr) !== -1, `${kind}: item band ${it.cefr}`);
    ok(it.prompt && it.prompt.length > 0, `${kind}: no prompt`);
    if (GS.award(it, 'good', 1200, 3).points > 0) scored++;
  }
  ok(dealt >= 18, `${kind}: only dealt ${dealt} of 20`);
  ok(scored === dealt, `${kind}: ${dealt - scored} items scored zero`);
  console.log(`  ${kind.padEnd(9)} dealt ${dealt}/20, all scored`);
});
{ // the gap items: English one tap away (peek), the note in English first at A1
  W.Profile.set('A1');
  const it = GI.next('briathra', 1, rng, { tenses: ['uniq'] });
  ok(it.peek === 'Yesterday I saw the dog.', 'the English sentence must ride as peek');
  ok(it.note === 'Inné: the past.' && it.noteAlt === 'Inné: an aimsir chaite.' && it.noteAltLabel === 'as Gaeilge', 'A1 note: English first, Irish one tap away');
  ok(it.prompt.indexOf('＿＿＿') !== -1 && it.options.length === 4, 'gap prompt shows the blank, 4 options');
  W.Profile.set('B1');
  const it2 = GI.next('briathra', 1, rng, { tenses: ['uniq'] });
  ok(it2.note === 'Inné: the past.' && it2.noteAlt === 'Inné: an aimsir chaite.', 'B1 note: English first at every level');
  W.Profile.set('B2');
}
{ // the tense picker filters by t, topics filter the rest
  for (let i = 0; i < 15; i++) {
    const it = GI.next('briathra', 3, rng, { tenses: ['caite'] });
    ok(it.topic === 'briathra:caite', 'tense picker leaked ' + it.topic);
    const g = GI.next('seimhiu', 3, rng, { topics: ['art'] });
    ok(g.topic === 'seimhiu:art', 'topic picker leaked ' + g.topic);
  }
  const seen = {};
  for (let i = 0; i < 240; i++) { const it = GI.next('imir', 3, rng, {}); seen[it.kind] = 1; }
  ok(['briathra', 'focail', 'frasai', 'seimhiu', 'forainm', 'tais', 'freagair', 'ceist'].every(k => seen[k]), 'the mix never dealt: ' + Object.keys(seen));
}
{ // the mix by level: at A1 no game that starts above A1; grammar grows to 40% at B2; shares add up
  const bank = W.GA_BANK.slice();
  W.GA_BANK = bank.filter(g => !GAMES13[g.k] || g.b !== 'A1'); GI.reset();
  const share = b => GI.grammarShares(BANDS.indexOf(b)).map(r => r[0]);
  ok(share('A1').every(k => !GAMES13[k]), 'the A1 mix deals a game that starts at A2: ' + share('A1'));
  ok(Object.keys(GAMES13).every(k => share('B1').indexOf(k) !== -1), 'the B1 mix misses a new game');
  ok(Math.abs(GI.grammarShares(2).reduce((n, r) => n + r[1], 0) - 1) < 1e-9, 'the grammar shares do not add up');
  W.Profile.set('A1');
  const seen = {}; for (let i = 0; i < 200; i++) { const it = GI.next('imir', 2, rng, {}); seen[it.kind] = (seen[it.kind] || 0) + 1; }
  ok(Object.keys(seen).every(k => !GAMES13[k]), 'the A1 mix dealt ' + Object.keys(seen).filter(k => GAMES13[k]));
  W.Profile.set('A1'); const it = GI.next('rel', 1, rng, {}); ok(it && it.cefr === 'A2', 'a game above the level still plays: ' + (it && it.cefr));
  ok(GI.bandSpan('rel').join() === 'A2,B2' && GI.bandSpan('nope') === null, 'the band badge spans the rows');
  W.GA_BANK = bank; GI.reset(); W.Profile.set('B2');
}
{ // a row that moved to its own game keeps the id it was learnt under; the English shows where the meaning decides; Ceartaigh
  const row = { k: 'gin', id: 'g:seimhiu:old', t: 'm', b: 'A1', q: 'Old ___ (x).', a: 'a', o: ['a', 'b', 'c', 'd'], e: 'E', w: 'W' };
  ok(GI.gapId(row) === 'g:seimhiu:old', 'a moved row keeps its id');
  ok(GI.gapItem({ k: 'reamh', t: 'bri', b: 'A1', q: 'Q ___.', a: 'a', o: ['a', 'b'], e: 'Meaning', w: 'W', s: 1 }).sub === 'Meaning' && GI.gapItem(row).sub === null, 'English at once only where the meaning decides');
  const fx = GI.gapItem({ k: 'ceart', t: 'foirm', b: 'A1', q: 'Tá mé ag déanamh é.', bad: 'ag déanamh é', at: 2, a: 'á dhéanamh', o: ['á dhéanamh', 'á déanamh'], e: 'E', w: 'W', s: 1 });
  ok(fx.find.bad === 'ag déanamh é' && fx.fixed === 'Tá mé á dhéanamh.', 'Ceartaigh: the corrected sentence, got ' + fx.fixed);
  ok(GI.placementItems(rng).every(i => i.kind !== 'ceart'), 'placement asks no two-step question');
}
{ // recent memory is kept under liofa.recent and options are shuffled per deal
  ok(JSON.parse(store['liofa.recent']).length > 0, 'nothing in liofa.recent');
  const orders = {};
  for (let i = 0; i < 30; i++) orders[GI.next('briathra', 3, rng, { tenses: ['uniq'] }).options.join()] = 1;
  ok(Object.keys(orders).length > 3, 'options are not being shuffled');
}
{ // the mix with some banks missing deals only from the live ones
  const keep = W.GA_BANK; W.GA_BANK = keep.filter(r => r.k === 'tais'); GI.reset();
  const kinds = {};
  for (let i = 0; i < 40; i++) { const it = GI.next('imir', 3, rng, {}); if (it) kinds[it.kind] = 1; }
  ok(Object.keys(kinds).sort().join() === 'focail,frasai,tais', 'partial banks: mix dealt ' + Object.keys(kinds));
  W.GA_BANK = keep; GI.reset();
}

// ---- grading -------------------------------------------------------------------------------------------------
{
  const it = { accept: ['chonaic', 'chonaic mé'] };
  ok(GI.grade(it, 'chonaic') === 'good', 'exact is good');
  ok(GI.grade(it, 'Chonaic ') === 'good', 'case and spaces do not matter');
  ok(GI.grade(it, 'chonaic mé') === 'good', 'x: alternative accepted');
  ok(GI.grade(it, 'chónaic') === 'near', 'a wrong fada is near');
  ok(GI.grade({ accept: ['t-uisce'] }, 'tuisce') === 'near', 'a missing n-/t- hyphen is near');
  ok(GI.grade(it, 'xyz') === 'wrong' && GI.grade(it, '') === 'wrong', 'wrong is wrong');
  ok(GS.award({ cefr: 'A1', play: 'type' }, 'near', 1000, 0).points < GS.award({ cefr: 'A1', play: 'type' }, 'good', 1000, 0).points, 'near scores less');
  ok(GS.award({ cefr: 'A1', play: 'type' }, 'wrong', 1000, 5).points === 0, 'wrong scores zero');
}

// ---- tap first, type once known ---------------------------------------------------------------------------------
{
  const id = GI.gapId(UNIQ);
  ok(GI.next('briathra', 1, rng, { tenses: ['uniq'] }).play === 'choose', 'a new item is tapped');
  SRS.enrol(id); SRS.grade(id, true);                    // a right tap: known, not learnt
  ok(!SRS.isLearnt(id) && GI.answeredRight(id), 'a right tap makes it known, not learnt');
  const it = GI.next('briathra', 1, rng, { tenses: ['uniq'] });
  ok(it.play === 'type', 'an item answered right once comes back typed');
  ok(GI.grade(it, 'chonaic') === 'good', 'the typed item grades');
  SRS.grade(id, false);                                  // a miss
  ok(!GI.answeredRight(id), 'a missed item is no longer "answered right"');
  ok(GI.next('briathra', 1, rng, { tenses: ['uniq'] }).play === 'choose', 'a missed item is tapped again');
}

// ---- the learnt rule ----------------------------------------------------------------------------------------------------
{
  SRS._reset();
  SRS.enrol('t:a'); SRS.grade('t:a', true, { typed: true, fresh: true });
  ok(SRS.isLearnt('t:a'), 'typed right on first sight is learnt');
  SRS.grade('t:b', true, { typed: true });                // no card before: fresh by itself
  ok(SRS.isLearnt('t:b'), 'typed right with no card before is learnt');
  SRS.enrol('t:c'); SRS.grade('t:c', true, { typed: false, fresh: true });
  ok(!SRS.isLearnt('t:c') && SRS.passed('t:c'), 'a right tap on first sight is never learnt');
  SRS.enrol('t:d'); SRS.grade('t:d', true, { typed: true, fresh: false });
  ok(!SRS.isLearnt('t:d'), 'typed right on an item seen before is not learnt by rule (a)');
  SRS.state('t:d').last = SRS.today() - 200;
  SRS.grade('t:d', true, {});
  ok(SRS.isLearnt('t:d'), 'right 180+ days after the previous review is learnt, even by a tap');
  SRS.state('t:e') || SRS.enrol('t:e'); SRS.grade('t:e', true, {}); SRS.state('t:e').last = SRS.today() - 100; SRS.grade('t:e', true, {});
  ok(!SRS.isLearnt('t:e'), '100 days is not enough');
  SRS.grade('t:a', false);
  ok(!SRS.isLearnt('t:a') && SRS.state('t:a').lapses === 1, 'a miss un-learns');
  ok(!SRS.isDue('t:b'), 'a learnt item is never due');
  SRS.learn('t:f'); ok(SRS.isLearnt('t:f') && !SRS.isDue('t:f'), 'learn() is permanent');
  // learnt items are never dealt
  const wid = 'w:focal1'; SRS.learn(wid);
  let hit = false;
  for (let i = 0; i < 60; i++) { const it = GI.next('focail', 1, rng, { grind: { asked: 0, newN: 0, used: {} } }); if (it && it.id === wid) hit = true; }
  ok(!hit, 'a learnt word was dealt again');
  ok(!GI.knownCard({ reps: 3, passed: false, consecMiss: 2 }), 'reps > 0 is not "known"');
}

// ---- My phrases: choose your own, and the round asks only those ---------------------------------------------------------------
{
  store['liofa.srs'] = '{}'; SRS._reset(); delete store['liofa.arcade'];
  W.Profile.set('A1');
  W.GAArcade.knownScreen({ key: 'x', hue: '#fff' }, true);
  const boxes = STAGE.all(n => n.cls().includes('arc-known-row')).map(r => r.all(c => c.tagName === 'INPUT')[0]);
  ok(boxes.length === GI.phraseList().list.length && boxes.every(b => !b.checked), 'the choose screen lists every phrase, none ticked');
  [0, 3].forEach(i => { boxes[i].checked = true; boxes[i]._on.change.forEach(fn => fn()); });
  const arc = JSON.parse(store['liofa.arcade']), mine = arc.pmine;
  ok(mine.length === 2 && mine.every(id => !SRS.isLearnt(id)), 'two ticks put two phrases on your own list, and nothing is marked known');
  ok((arc.focus || arc.pfocus).indexOf('mine') !== -1, 'the My phrases topic turns on by itself');
  const themes = mine.map(id => 'id:' + id), seen = new Set(), st = { asked: 0, newN: 0, used: {} };
  for (let i = 0; i < 30; i++) { const it = GI.next('frasai', 2, rng, { grind: st, count: 30, gkind: 'frasai', themes }); if (it) seen.add(it.id); }
  ok(seen.size > 0 && [...seen].every(id => mine.indexOf(id) !== -1), 'the grind deals only your phrases: ' + [...seen]);
  ok(/ of 2 phrases/.test(GI.phraseCoverage(themes).text), 'the coverage line counts your phrases: ' + GI.phraseCoverage(themes).text);
    { // your own phrases keep to the schedule: each new one once, then the round stops, nothing not yet due
      const stS = { asked: 0, newN: 0, used: {} }, dealt = [];
      for (let i = 0; i < 20; i++) { const it = GI.next('frasai', 2, rng, { grind: stS, count: 10, gkind: 'frasai', themes: themes }); if (it) dealt.push(it.id); }
      ok(dealt.length === 2 && new Set(dealt).size === 2, 'a round on your own phrases asks each once and then ends: ' + dealt.length);
      const r = GI.mineReady(themes);
      ok(r.total === 2 && r.ready === 2 && r.low, 'mineReady counts your phrases ready today and says the list is low');
      ok(!GI.mineReady(['x']).low, 'no own phrases, no low note');
      const hi = GI.phraseList().list.filter(e => e.b && !/^A1/.test(e.b))[0];
      if (hi) { const stH = { asked: 0, newN: 0, used: {} }; const it = GI.next('frasai', 1, rng, { grind: stH, count: 10, gkind: 'frasai', themes: ['id:' + hi.id] });
        ok(it && it.id === hi.id, 'a phrase you picked is dealt even above your level'); }
    }
  W.GAArcade.knownScreen({ key: 'x', hue: '#fff' }, true);
  const b2 = STAGE.all(n => n.cls().includes('arc-known-row')).map(r => r.all(c => c.tagName === 'INPUT')[0]);
  ok(b2.filter(b => b.checked).length === 2, 'the choose screen shows your ticks again');
  [0, 3].forEach(i => { b2[i].checked = false; b2[i]._on.change.forEach(fn => fn()); });
  const arc2 = JSON.parse(store['liofa.arcade']);
  ok(arc2.pmine.length === 0 && (arc2.focus || arc2.pfocus).indexOf('mine') === -1, 'an empty list turns the topic off');
  store['liofa.srs'] = '{}'; SRS._reset(); delete store['liofa.arcade'];
}

// ---- ticking a phrase as known skips it; unticking brings it back ------------------------------------------------------------
{
  store['liofa.srs'] = '{}'; SRS._reset();
  W.Profile.set('A1');
  const PL0 = GI.phraseList().list, a = PL0[0];
  PL0.slice(1).forEach(e => SRS.learn(e.id));
  const deal = () => { let hit = false; for (let i = 0; i < 80; i++) { const it = GI.next('frasai', 1, rng, { grind: { asked: 0, newN: 0, used: {} } }); if (it && it.id === a.id) hit = true; } return hit; };
  ok(deal(), 'before ticking, the phrase can be dealt');
  SRS.learn(a.id);
  ok(SRS.isLearnt(a.id) && !deal(), 'a ticked phrase was dealt again');
  SRS.unlearn(a.id);
  ok(!SRS.isLearnt(a.id) && !SRS.isEnrolled(a.id) && deal(), 'an unticked phrase did not come back');
  ok(SRS.isLearnt(PL0[1].id), 'unlearn touched another phrase');
  // the tick screen: a row per phrase, ticked when learnt; ticking and unticking go through the SRS
  W.GAArcade.knownScreen({ key: 'x', hue: '#fff' });
  const boxes = STAGE.all(n => n.cls().includes('arc-known-row')).map(r => r.all(c => c.tagName === 'INPUT')[0]);
  ok(boxes.length === PL0.length && boxes.slice(1).every(b => b.checked) && !boxes[0].checked, 'the tick screen lists every phrase, ticked when learnt');
  boxes[0].checked = true; boxes[0]._on.change.forEach(fn => fn());
  ok(SRS.isLearnt(a.id), 'ticking a row learns the phrase');
  boxes[0].checked = false; boxes[0]._on.change.forEach(fn => fn());
  ok(!SRS.isLearnt(a.id) && !SRS.isEnrolled(a.id), 'unticking a row clears it');
  store['liofa.srs'] = '{}'; SRS._reset();
}

// ---- the word grind and phrases -------------------------------------------------------------------------------------------
{
  const st = { asked: 0, newN: 0, used: {} }, firsts = [];
  W.Profile.set('A1');
  for (let i = 30; i <= 36; i++) { SRS.enrol('w:focal' + i); SRS.grade('w:focal' + i, true); }   // seen in earlier rounds
  for (let i = 0; i < 8; i++) {
    const it = GI.next('focail', 1, rng, { grind: st, count: 10, gkind: 'focail' });
    firsts.push(it);
    if (it) { SRS.enrol(it.id); SRS.grade(it.id, true); }   // seen and right, so it is "recent" next
  }
  ok(firsts.every(Boolean), 'the word grind dealt nothing');
  ok(firsts.slice(4).filter(i => i.grind === 'recent').length >= 3, 'the cap holds new words back while recent ones remain: ' + firsts.map(i => i.grind));
  const newOnes = firsts.filter(i => i.grind === 'new');
  ok(newOnes.length >= 4 && newOnes.length <= 5, 'new words per round are capped near 4, got ' + newOnes.length);
  ok(firsts.slice(4).every(i => i.grind === 'recent' || i.grind === 'new'), 'after the cap the grind revisits recent words first: ' + firsts.map(i => i.grind));
  ok(newOnes.map(i => i.rank).join() === '2,3,4,5' || newOnes.every((i, k) => k === 0 || i.rank > newOnes[k - 1].rank), 'new words come in rank order');
  firsts.forEach(it => {
    const w = WORDS.filter(x => x.ga === it.answer)[0];
    ok(it.options && it.options.indexOf(it.answer) !== -1, 'word item lacks options');
    const others = it.options.filter(o => o !== it.answer).map(o => WORDS.filter(x => x.ga === o)[0]);
    ok(others.filter(o => o.th === w.th).length >= 2, 'distractors should share the theme and band where they can');
    if (w.g) ok(it.note && it.note.indexOf(w.g === 'f' ? 'feminine' : 'masculine') !== -1, 'a noun note shows its gender');
  });
  // a miss comes back first
  const missed = firsts[0];
  SRS.grade(missed.id, false);
  const back = GI.next('focail', 1, rng, { grind: { asked: 0, newN: 0, used: {} } });
  ok(back.id === missed.id && (back.grind === 'due' || back.grind === 'missed'), 'a missed word must come back first, got ' + back.grind + ' ' + back.id);
  // typed accepts the bare word once known (everything else learnt, so only it can be dealt)
  const keep = store['liofa.srs'], w2 = firsts[1];
  WORDS.forEach(w => { if ('w:' + w.ga !== w2.id) SRS.learn('w:' + w.ga); });
  const typed = GI.next('focail', 1, rng, { grind: { asked: 0, newN: 0, used: {} } });
  ok(typed && typed.id === w2.id && typed.play === 'type' && GI.grade(typed, w2.ga) === 'good', 'a known word comes back typed');
  store['liofa.srs'] = keep; SRS._reset();
  // phrases: tapped, typed at 6 or fewer, built at 7 or 8
  W.Profile.set('B2');
  const byLen = {};
  PHRASES.forEach(p => { const nn = p.ga.replace(/\./g, '').split(' ').length; (byLen[nn] = byLen[nn] || []).push(p); });
  [3, 7, 9].forEach(len => {
    const p = byLen[len][0], id = 'p:' + p.ga;
    SRS.enrol(id); SRS.grade(id, true);
  });
  const got = {};
  let gst = { asked: 0, newN: 0, used: {} };
  for (let i = 0; i < 200; i++) {
    const it = GI.next('frasai', 1, rng, { grind: i % 12 ? gst : (gst = { asked: 0, newN: 0, used: {} }), count: 10, gkind: 'frasai' });
    if (!it) continue;
    const p = PHRASES.filter(x => 'p:' + x.ga === it.id)[0], len = p.ga.replace(/\./g, '').split(' ').length;
    const known = SRS.isEnrolled(it.id) && GI.answeredRight(it.id);
    if (!known) ok(it.play === 'choose' && it.options.length === 4, 'an unknown phrase is tapped');
    else if (len <= 6) { ok(it.play === 'type', 'a known short phrase is typed'); ok(GI.grade(it, p.ga) === 'good', 'typed phrase grades'); got.type = 1; }
    else if (len <= 8) { ok(it.play === 'build' && it.words.length === len && it.answer === it.words.join(' '), 'a known 7 or 8 word phrase is built'); got.build = 1; }
    else ok(it.play === 'choose', 'a known long phrase stays tapped');
  }
  ok(got.type && got.build, 'never saw a typed and a built phrase');
}

// ---- coverage --------------------------------------------------------------------------------------------------------------------
{
  const cv = GI.coverage(null), pc = GI.phraseCoverage();
  ok(cv.of > 0 && cv.n <= cv.of && /commonest words/.test(cv.text), 'word coverage: ' + JSON.stringify(cv));
  ok(GI.coverage('family').theme && GI.coverage('family').theme.of === 12, 'theme coverage');
  ok(pc.of === 24 && pc.n >= 0, 'phrase coverage');
  ok(GI.verbsKnown() >= 0 && GI.gapCoverage('briathra').of > 0, 'verb and gap coverage');
  ok(GI.grindThemes().length === 3, 'grind themes');
}

// ---- the word test -----------------------------------------------------------------------------------------------------------------
{
  const a = GI.wordTestNext(0);
  ok(a && a.e.ga && a.rank >= 1 && a.total === 36, 'wordTestNext');
  ok(GI.wordTestGrade(a.e, a.e.ga) === 'good' && GI.wordTestGrade(a.e, 'nope') === 'wrong', 'word test grading');
  GI.wordTestRight(a.e);
  ok(SRS.isLearnt(a.e.id), 'a word test right is permanently learnt');
  ok(GI.wordTestNext(0).e.id !== a.e.id, 'the next word skips a known one');
  const b = GI.wordTestNext(0); GI.wordTestMiss(b.e);
  ok(SRS.isEnrolled(b.e.id) && !SRS.isLearnt(b.e.id) && !SRS.isDue(b.e.id), 'a word test miss is enrolled for tomorrow');
}

// ---- a round runs, both modes ---------------------------------------------------------------------------------------------------------
let LAST = null;
{ const nx = GI.next, dk = GI.deckItem;
  GI.next = (...a) => (LAST = nx.apply(GI, a)); GI.deckItem = (...a) => (LAST = dk.apply(GI, a)); }
const overEl = () => byCls('g-over')[0];
async function waitFor(pred, ms, what) {
  const t0 = Date.now();
  while (Date.now() - t0 < ms) { if (pred()) return true; await sleep(10); }
  ok(false, 'timed out waiting for ' + what);
  return false;
}
// answer whatever is on screen: right (or wrong), tapped or typed
async function answerOne(right) {
  await waitFor(() => LAST && !byCls('g-correct').length, 600, 'a question');
  const it = LAST, prompt = it.prompt;
  if (it.play === 'type' && !byCls('g-opt').length) {
    const input = byCls('g-input')[0];
    input.value = right ? it.answer : 'zzz';
    input.dispatchEvent({ type: 'input' });
    if (!right) input.dispatchEvent({ type: 'keydown', key: 'Enter', preventDefault() {} });
  } else if (it.play === 'build' && byCls('g-chip').length) {
    const words = right ? it.words.slice() : it.words.slice().reverse();
    words.forEach(w => { const c = byCls('g-chip').filter(x => !x.cls().includes('chosen') && !x.disabled && text(x) === w)[0]; c.click(); });
  } else {
    const opts = byCls('g-opt');
    const pick = right ? opts.filter(o => text(o) === it.answer)[0] : opts.filter(o => text(o) !== it.answer)[0];
    (pick || opts[0]).click();        // a word asked again is not the last one dealt
  }
  return { it, prompt };
}
async function cont() {
  await sleep(30);
  const c = byCls('g-continue')[0];
  if (c) c.click();
}
async function playRound(cfg, plan) {
  let exited = false;
  STAGE.children = [];
  W.GameRound.run(STAGE, Object.assign({ onExit() { exited = true; } }, cfg));
  for (let i = 0; i < plan.length && !overEl(); i++) {
    await answerOne(plan[i]);
    await sleep(plan[i] ? 230 : 20);
    await cont();
    await sleep(60);
  }
  return { exited: () => exited, reset: () => { exited = false; } };
}
(async () => {
  GS.sfx = () => {};
  W.Profile.set('A2');
  // Go réidh: three questions and no clock
  {
    const r = await playRound({ key: 'imir:t', title: 'Imir', kind: 'imir', hue: '#e8b64a', count: 3, duration: null }, [true, false, true, true]);
    await waitFor(() => !!overEl(), 1500, 'the Go réidh end screen');
    ok(!!overEl(), 'Go réidh: no end screen');
    ok(allText().indexOf('Imir arís') !== -1 || allText().indexOf('Ten more') !== -1 && /They come back: /.test(allText()), 'end screen: no Ten more, or not when it comes back');
    const st = GS.stats('imir:t');
    ok(st.plays === 1 && st.seen === 3 && st.right === 2, `Go réidh was filed as ${JSON.stringify([st.plays, st.seen, st.right])}`);
    ok(allText().indexOf('1 / 3') === -1, 'the counter should be gone on the end screen');
    ok(byCls('g-miss').length === 1 && /2 of 3\s*right/.test(allText()) && !/record|streak|combo/i.test(allText()), 'the score is right answers, the one miss is listed');
    ok(byCls('g-replay').length === 1 && text(byCls('g-replay')[0]) === 'Play these again', 'the misses can be played again');
    byCls('g-replay')[0].click(); await sleep(30);
    ok(text(byCls('g-secs')[0]) === '1 of 1' && GS.stats('imir:t').plays === 1, 'a replay asks the misses only');
    byCls('g-exit')[0].click(); r.reset();
    ok(JSON.parse(store['liofa.games'])['imir:t'].plays === 1, 'liofa.games not written');
    ok(Object.keys(JSON.parse(store['liofa.errors'] || '{}')).length >= 1, 'a miss must reach liofa.errors');
    ok(!r.exited(), 'the exit was counted once');
  }
  // the HUD counts in Go réidh
  {
    STAGE.children = [];
    W.GameRound.run(STAGE, { key: 'briathra:t', title: 'Briathra', kind: 'briathra', hue: '#2fae6e', count: 5, duration: null });
    await sleep(40);
    ok(text(byCls('g-secs')[0]) === '1 of 5', 'calm counts the questions, got ' + text(byCls('g-secs')[0]));
    // calm: no points anywhere; a right answer shows its sentence, its English and the reason, and waits; the counter moves with the next question
    ok(!byCls('g-scoreline').length && byCls('g-combo')[0].hidden, 'calm shows no points and no combo');
    await answerOne(true); await sleep(260);
    ok(byCls('g-correct').length === 1 && byCls('g-continue').length === 1 && /Right/.test(text(byCls('g-correct')[0])) && /English of \d+/.test(text(byCls('g-correct')[0])) && /Why in English/.test(text(byCls('g-correct')[0])), 'a right answer waits with the sentence, the English and the reason');
    ok(byCls('g-fb-sent').length === 1 && text(byCls('g-fb-sent')[0]).indexOf(LAST.answer.slice(1)) > 0 && !/＿/.test(text(byCls('g-fb-sent')[0])), 'the sentence stands whole: ' + text(byCls('g-fb-sent')[0]));
    ok(text(byCls('g-secs')[0]) === '1 of 5' && /^Right\./.test(text(byCls('g-live')[0])), 'the counter waits for the next question, the verdict is read out');
    byCls('g-continue')[0].click(); ok(text(byCls('g-secs')[0]) === '2 of 5', 'and moves with it');
    byCls('g-exit')[0].click();
  }
  // In aghaidh an chloig: ends on the clock
  {
    await playRound({ key: 'focail:c', title: 'Focail', kind: 'focail', hue: '#a26bd1', duration: 350 }, [true, true, true, true, true, true, true, true]);
    await waitFor(() => !!overEl(), 1500, 'the timed end screen');
    ok(!!overEl(), 'timed round did not end on the clock');
    const st = GS.stats('focail:c');
    ok(st.plays === 1 && st.seen >= 1, 'timed round filed');
    byCls('g-exit').length; // nothing to click on the end screen
  }
  // the clock pauses while the page is hidden, and a 3-2-1 brings it back
  {
    STAGE.children = [];
    W.GameRound.run(STAGE, { key: 'frasai:c', title: 'Frásaí', kind: 'frasai', hue: '#3a8fd6', duration: 300, resumeStepMs: 20 });
    await sleep(60);
    global.document.visibilityState = 'hidden'; global.document.hidden = true; fire('visibilitychange');
    await sleep(500);
    ok(!overEl(), 'the clock kept running while the page was hidden');
    global.document.visibilityState = 'visible'; global.document.hidden = false; fire('visibilitychange');
    await sleep(30);
    ok(byCls('g-resume').length === 1, 'no 3-2-1 on return');
    await waitFor(() => !!overEl(), 2500, 'the round to end after resuming');
    ok(!!overEl(), 'the round never ended after resuming');
  }
  // a typed item resolves the moment it is right; a miss un-learns and is recorded
  {
    const id = GI.gapId(UNIQ);
    SRS._reset(); store['liofa.srs'] = '{}'; SRS._reset();
    SRS.enrol(id); SRS.grade(id, true);                  // known, so it is typed
    STAGE.children = [];
    W.GameRound.run(STAGE, { key: 'briathra:t', title: 'Briathra', kind: 'briathra', hue: '#2fae6e', count: 1, duration: null, tenses: ['uniq'] });
    await sleep(40);
    ok(LAST.play === 'type' && byCls('g-input')[0] && !byCls('g-type')[0].hidden, 'a known item is typed');
    const input = byCls('g-input')[0];
    input.value = 'chonaic'; input.dispatchEvent({ type: 'input' });
    await cont();
    await waitFor(() => !!overEl(), 1500, 'the typed round to end');
    ok(!!overEl() && SRS.passed(id), 'the typed right answer graded the SRS');
  }
  // fresh typed right in a round: permanently learnt; a tapped one is not
  {
    SRS._reset(); store['liofa.srs'] = '{}'; SRS._reset();
    const id = GI.gapId(UNIQ);
    // simulate the round's own write-back on first sight by tapping right
    STAGE.children = [];
    W.GameRound.run(STAGE, { key: 'briathra:t', title: 'Briathra', kind: 'briathra', hue: '#2fae6e', count: 1, duration: null, tenses: ['uniq'] });
    await sleep(40);
    ok(LAST.play === 'choose', 'first sight is tapped');
    byCls('g-opt').filter(o => text(o) === 'chonaic')[0].click();
    await cont();
    await waitFor(() => !!overEl(), 1500, 'the round to end');
    ok(SRS.passed(id) && !SRS.isLearnt(id), 'a right first tap is known but never learnt');
  }
  // a revisit: one question in four comes from the error log
  {
    const row = ROWS[0];
    W.ErrorLog.clearAll();
    W.ErrorLog.record({ id: GI.gapId(row), front: row.q, back: row.a, kind: row.k, options: row.o, topic: row.k + ':' + row.t });
    const miss = GI.missDeck('imir', 5);
    ok(GI.missDeck(row.k, 5).length === 1 && GI.missDeck('seimhiu', 5).length === 0, 'missDeck filters by kind');
    for (let i = 0; i < 3; i++) W.ErrorLog.credit({ id: GI.gapId(row) });
    ok(GI.missDeck('imir', 5).length === 0, 'three right answers clear a mistake');
    W.ErrorLog.record({ id: GI.gapId(row), front: row.q, back: row.a, kind: row.k, options: row.o });
    ok(miss.length >= 1 && GI.deckItem(miss, rng).play === 'choose', 'misses come back as a tapped deck');
  }

  // ---- Ceartaigh: tap the mistake, then fix it; a wrong tap is the miss ---------------------------------------
  {
    const row = { k: 'ceart', t: 'zz', b: 'A1', q: 'Tá slaghdán agam inniu.', bad: 'agam', at: 2, a: 'orm', o: ['orm', 'liom', 'dom', 'uaim'], e: 'I have a cold today.', w: 'An illness is on you.', s: 1 };
    const keep = W.GA_BANK.slice(); W.GA_BANK = keep.concat([row]); GI.reset(); W.Profile.set('A1');
    W.SRS.unlearn && W.SRS.unlearn(GI.gapId(row));
    const play = async () => { STAGE.children = []; W.GameRound.run(STAGE, { key: 'ceart:t', title: 'Ceartaigh', kind: 'ceart', hue: '#d4553a', count: 1, duration: null, topics: ['zz'] }); await sleep(40); };
    await play();
    const toks = byCls('g-tok');
    ok(toks.length === 4 && !byCls('g-opt').length, 'the sentence is four tappable words and no options yet');
    ok(allText().indexOf('I have a cold today.') !== -1, 'the English shows at once');
    toks[2].click();
    ok(byCls('g-opt').length === 4 && toks[2].cls().includes('found'), 'the right tap opens the replacements');
    byCls('g-opt').filter(o => text(o) === 'orm')[0].click();
    await cont();
    await waitFor(() => !!overEl(), 1500, 'the Ceartaigh round to end');
    ok(SRS.passed(GI.gapId(row)), 'found and fixed is right');
    await play();                                            // known now: typed after the find
    byCls('g-tok')[2].click();
    ok(!byCls('g-type')[0].hidden && !byCls('g-opt').length, 'once known, the fix is typed');
    byCls('g-input')[0].value = 'orm'; byCls('g-input')[0].dispatchEvent({ type: 'input' });
    await cont();
    await waitFor(() => !!overEl(), 1500, 'the typed Ceartaigh round to end');
    await play();
    byCls('g-tok')[0].click();
    ok(byCls('g-correct').length === 1 && allText().indexOf('Tá slaghdán orm inniu.') !== -1, 'a wrong tap shows the corrected sentence');
    await cont(); await sleep(60);
    W.GA_BANK = keep; GI.reset(); delete store['liofa.errors']; W.ErrorLog._reset && W.ErrorLog._reset(); W.ErrorLog.clearAll(); W.Profile.set('B2');
  }

  // ---- the placement test ------------------------------------------------------------------------------------------------------------------
  {
    const items = GI.placementItems(rng);
    ok(items.length >= 11 && items.length <= 13, 'placement should ask about 12, got ' + items.length);
    BANDS.forEach(b => ok(items.filter(i => i.band === b).length >= 2, 'placement: too few questions at ' + b));
    ok(items.every(i => i.options.length === 4 && i.accept.every(a => i.options.indexOf(a) !== -1 || true) && i.options.indexOf(i.answer) !== -1), 'placement: 4 options with the answer');
    ok(JSON.stringify(items.map(i => i.band)) === JSON.stringify(items.map(i => i.band).slice().sort()), 'placement is ordered A1 to B2');
    ok(new Set(items.map(i => i.kind)).size >= 3, 'placement should mix kinds');
    // drive it through the screen, answering everything right
    W.Profile._reset(); store['liofa.profile'] = '{}'; W.Profile._reset();
    ok(!W.Profile.placed(), 'profile should start unplaced');
    W.GAArcade.board();
    ok(byCls('arc-welcome').length === 1, 'a first open asks for the level');
    byCls('arc-pick')[5].click();
    ok(allText().indexOf('Question 1 of up to ') !== -1 && byCls('arc-tile').length === 0, 'the short test starts from the first screen');
    ok(byCls('arc-skip').length === 1, 'the test can be left'); byCls('arc-skip')[0].click();
    ok(byCls('arc-welcome').length === 1 && !W.Profile.placed(), 'leaving it returns to the choice of level');
    byCls('arc-pick')[5].click();
    for (let i = 0; i < 14 && !byCls('arc-place-band').length; i++) {
      const prompt = text(byCls('arc-place-q')[0] || { textContent: '' });
      const row = ROWS.filter(r => shown(r.q) === prompt)[0], word = WORDS.filter(w => w.en === prompt)[0];
      const ans = row ? row.a : word ? word.ga : null;
      ok(!!ans, 'placement prompt not found in the fixtures: ' + prompt);
      const b = byCls('g-opt').filter(o => text(o) === ans)[0];
      if (!b) break;
      b.click();
      await sleep(470);
    }
    await waitFor(() => byCls('arc-place-band').length === 1, 800, 'the placement result');
    ok(text(byCls('arc-place-band')[0]) === 'B2' && W.Profile.current() === 'B2' && W.Profile.placed(), 'all right must place at B2, got ' + W.Profile.current());
    ok(JSON.parse(store['liofa.profile']).band === 'B2', 'the band is kept in liofa.profile');
    W.GAArcade.board();
    // the test vouches for the bands below: they count as known and are not asked; nothing is written to the memory
    ok(W.Profile.credit() === 'B2' && GI.coverage(null).total >= WORDS.filter(w => w.b !== 'B2').length && !SRS.isEnrolled('w:focal2'), 'a level test credits the bands below');
    { const st = { asked: 0, newN: 0, used: {} }; for (let i = 0; i < 8; i++) { const it = GI.next('focail', 1, rng, { grind: st, count: 10, gkind: 'focail' }); ok(it.cefr === 'B2', 'a placed B2 learner is asked ' + it.cefr); } }
    SRS.enrol('w:focal1'); SRS.grade('w:focal1', true); SRS.state('w:focal1').due = SRS.today();
    ok(GI.next('focail', 1, rng, { grind: { asked: 0, newN: 0, used: {} } }).id !== 'w:focal1', 'due below the credited level: not asked');
    SRS.grade('w:focal1', false); SRS.state('w:focal1').due = SRS.today();
    ok(GI.next('focail', 1, rng, { grind: { asked: 0, newN: 0, used: {} } }).id === 'w:focal1', 'missed, it is asked again');
    SRS.unlearnAll(WORDS.map(w => 'w:' + w.ga));
    W.GAArcade.board();
    ok(byCls('arc-tile').every(t => !t.disabled) && byCls('arc-games').length === 1 && byCls('arc-bands').every(b => !/above/.test(text(b))), 'home shows the games of the level, all playable');
    ok(allText().indexOf('coming soon') === -1, 'no tile should say "coming soon" once the banks are there');
  }

  // ---- the board with banks: the mode sheet, the tense picker --------------------------------------------------------------------------------
  {
    W.GAArcade.board();
    const bri = byCls('arc-tile').filter(t => text(t).indexOf('Briathra') !== -1)[0];
    bri.click();
    ok(byCls('arc-mode').length === 2 && /^Ten questions/.test(text(byCls('arc-mode')[0])) && byCls('arc-mode')[0].cls().includes('on') && /^Against the clock/.test(text(byCls('arc-mode')[1])) && !byCls('arc-mode')[1].cls().includes('on'), 'ten calm questions stand first and highlighted, the clock second');
    ok(allText().indexOf('Tenses') !== -1 || allText().indexOf('Aimsirí') !== -1, 'Briathra sheet has a tense picker');
    const chips = byCls('arc-chip');
    ok(chips.length >= 4, 'tense chips: ' + chips.length);
    const past = chips.filter(c => /Past|Caite/.test(text(c)))[0];
    past.click();
    ok(JSON.parse(store['liofa.arcade']).sel.briathra[0] === 'caite', 'the tense choice is kept in liofa.arcade');
    ok(past.cls().includes('on'), 'the chosen chip lights up');
    byCls('arc-mode')[0].click();                          // Go réidh
    await sleep(40);
    ok(!!byCls('g-shell')[0] && LAST.topic === 'briathra:caite', 'the round honours the chosen tense');
    byCls('g-exit')[0].click();
    ok(byCls('arc-modes').length === 1 && byCls('arc-tile').length === 0 && /Tenses/.test(allText()), 'leaving a round returns to the sheet of its game');
    // the phone's back: from a round to the sheet, from a card to the sheet, from the sheet to the board
    byCls('arc-mode')[0].click(); await sleep(40); ok(byCls('g-shell').length === 1, 'a second round');
    history.back(); ok(/Tenses/.test(allText()) && !byCls('g-shell').length, 'the back gesture in a round returns to the sheet');
    byCls('arc-chipq')[0].click(); ok(byCls('arc-tcard').length === 1, 'the ? opens the card');
    byCls('arc-back')[0].click(); ok(/Tenses/.test(allText()) && byCls('arc-modes').length === 1, '← on a card returns to the sheet it came from');
    byCls('arc-chipq')[0].click(); history.back(); ok(/Tenses/.test(allText()) && byCls('arc-modes').length === 1, 'the back gesture on a card too');
    byCls('arc-chipq')[0].click(); byCls('arc-modes')[0].children[0].click(); await sleep(40);
    ok(byCls('g-shell').length === 1, 'practise from the card'); byCls('g-exit')[0].click();
    ok(/Tenses/.test(allText()) && byCls('arc-modes').length === 1, 'and leaving that round returns to the sheet as well');
    byCls('arc-back')[0].click(); ok(byCls('arc-jugar').length === 1, '← on the sheet returns to the board');
    // focail sheet: word test button and coverage
    byCls('arc-tile').filter(t => text(t).indexOf('Focail') !== -1)[0].click();
    ok(allText().indexOf('commonest words') !== -1 && allText().indexOf('Triail focal') !== -1, 'Focail sheet: coverage and the word test');
    byCls('arc-wtbtn').filter(b => /^Word test/.test(text(b)))[0].click();
    ok(/I don't know/.test(allText()) && byCls('arc-wt-go').length === 1 && byCls('arc-wt-prompt').length === 1, 'the word test screen: Check and I don\'t know');
    const prompt = text(byCls('arc-wt-prompt')[0]), w = WORDS.filter(x => x.en === prompt)[0];
    const input = byCls('arc-wt-input')[0];
    input.value = w.ga; input.dispatchEvent({ type: 'input' });
    ok(SRS.isLearnt('w:' + w.ga), 'typing the word right in Triail focal makes it learnt');
    await sleep(500);
    W.GAArcade.board();
  }

  // ---- the weekly check ----------------------------------------------------------------------------------------------------------------------------
  {
    const C = W.GACheck;
    W.Profile.set('B2');
    const lad = C.ladder();
    ok(lad.length >= 8 && lad.every(u => u.k && u.label.ga && u.label.en), 'ladder: ' + lad.length);
    ok(C.due() === (C.answered() >= C.ENOUGH), 'a first check waits for fifty answers');
    let s = C.session(rng, { at: 1000 });
    ok(!s.done && s.count() === 3 && s.step() === 0, 'session starts on the first unit with three questions');
    let guard = 0;
    while (!s.done && guard++ < 200) { const it = s.item(); const r = s.answer(it.a); ok(r.right && r.why && r.peek, 'right answer carries its note'); s.next(); }
    ok(s.done && !s.stopped && Object.keys(s.res).every(k => s.res[k] === 'dominado'), 'an all-right check is dominado throughout');
    ok(s.suggested === 'B2', 'suggested band after all right: ' + s.suggested);
    ok(JSON.parse(store['liofa.check']).at === 1000, 'the check is stored in liofa.check');
    GS.record('briathra:t', { score: 9, combo: 0, band: 'A1', run: 9, seen: 60, right: 50, ms: 1000, curve: [] });
    ok(C.due(1000 + 2 * 86400000) === false && C.due(1000 + 8 * 86400000) === true, 'due a week later');
    ok(s.nextUnit === null, 'nothing to learn when all is well');
    // misses never stop it: it goes to the end, or to where the learner ends it
    s = C.session(rng, { at: 5000 });
    guard = 0;
    while (!s.done && guard++ < 200) { const it = s.item(); s.answer(it.o.filter(o => o !== it.a && (it.x || []).indexOf(o) === -1)[0]); s.next(); }
    ok(s.done && !s.stopped && Object.keys(s.res).length === lad.length && s.score[lad[0].id] === '0/3', 'misses do not stop the check: ' + JSON.stringify(s.score));
    { const q = C.session(rng, { at: 5000 }); for (let i = 0; i < 4; i++) { q.answer(q.item().a); q.next(); } q.stop();
      ok(q.done && q.stopped && Object.keys(q.res).length === 1, 'the learner may end it'); }
    s = C.session(rng, { at: 5000 }); guard = 0;
    while (!s.done && guard++ < 200) { const it = s.item(); s.answer(it.o.filter(o => o !== it.a && (it.x || []).indexOf(o) === -1)[0]); s.next(); }
    ok(s.nextUnit && s.nextUnit.id === lad[0].id && s.res[lad[0].id] === 'aprender', 'the next unit to learn is the first weak one');
    ok(s.suggested === 'A1', 'all wrong suggests A1, got ' + s.suggested);
    // the weekly check keeps to the learner's level; the optional run goes further
    W.Profile.set('A1');
    ok(C.ladder().length && C.ladder().every(u => C.unitBand(u) === 0), 'the A1 ladder has a unit above A1');
    W.Profile.set('B2');
    // the screens
    C.snooze(0); store['liofa.check'] = '{}';
    W.GAArcade.checkRun();
    ok(allText().indexOf('1 of 3') !== -1 && byCls('g-opt').length === 4, 'the check screen shows a question with four options');
    ok(allText().indexOf('＿＿＿') !== -1, 'the check question shows its blank');
    // answer every question right through the UI, then read the results screen
    let loops = 0;
    while (!byCls('arc-check-lvl').length && loops++ < 120) {
      const prompt = text(byCls('arc-check-q')[0]);
      const row = ROWS.filter(r => shown(r.q) === prompt)[0];
      byCls('g-opt').filter(o => text(o) === row.a)[0].click();
      ok(byCls('arc-check-next').length === 1, 'Next appears after an answer');
      byCls('arc-check-next')[0].click();
    }
    ok(byCls('arc-check-lvl').length === 1 && allText().indexOf('fits you') !== -1, 'the results screen reports the level');
    // the weekly card on the board
    store['liofa.check'] = '{}';
    ok(W.GACheck.due() === true, 'fifty answers and never checked: due');
    W.GAArcade.board();
    ok(byCls('arc-check').length === 1 && allText().indexOf('Weekly check') !== -1 || allText().indexOf('Seiceáil seachtainiúil') !== -1, 'the weekly check card shows on the board');
  }


  // ---- moving up on its own, and the board pointing at it -------------------------------------------------------------------------------------------
  {
    const keepB = W.GA_BANK; W.GA_CARDS = W.GA_CARDS || {};
    const FX = [];
    ['lait', 'caite'].forEach((t, ti) => { for (let n = 1; n <= 40; n++) FX.push(Object.assign({ k: 'briathra', t, b: ti ? 'A2' : 'A1', q: 'Up ' + t + ' ' + n + ' ___ end.', c: 'cue', a: 'ans' + t + n, x: [],
      o: ['ans' + t + n, 'wrongone', 'wrongtwo', 'wrongthree'], e: 'Meaning ' + n, w: 'Note ' + n }, {})); });
    W.GA_BANK = FX; W.GAItems.reset();
    const text = n => n.textContent;
    const C = W.GACheck, GIx = W.GAItems, DAYMS = 86400000;
    W.Profile.set('A1');
    const us = C.newUnitsOf('A1');
    ok(us.length > 0 && C.NEED === 100, 'A1 has units to measure');
    const rowOf = u => GIx.bank(u.k).filter(g => u.t == null || g.t === u.t)[0];
    const srsPut = n => { const o = {}; us.forEach(u => { o[GIx.gapId(rowOf(u))] = { reps: n + 2, lapses: 2 }; }); store['liofa.srs'] = JSON.stringify(o); W.SRS._reset(); };
    const btnT = re => STAGE.all(n => n.tagName === 'BUTTON' && re.test(text(n)))[0];
    srsPut(90);
    ok(us.every(u => C.correctIn(u) === 90) && C.moveUp() === null, 'moved up before ' + C.NEED + ' right in every unit of the band');
    srsPut(100);
    ok(C.moveUp() === 'A2', 'did not offer A2 after 100 right in every unit');
    { const o = JSON.parse(store['liofa.srs']); delete o[GIx.gapId(rowOf(us[0]))]; store['liofa.srs'] = JSON.stringify(o); W.SRS._reset(); }
    ok(C.moveUp() === null, 'moved up with a unit of the band short');
    srsPut(100);
    store['liofa.check'] = JSON.stringify({ at: Date.now(), res: { [us[0].id]: 'aprender' } });
    ok(C.moveUp() === null, 'moved up while the last check found a unit weak');
    store['liofa.check'] = JSON.stringify({ at: Date.now() });
    delete store['liofa.arcade'];
    W.GAArcade.board();
    ok(W.Profile.current() === 'A2', 'the board did not move the level up on its own');
    ok(byCls('arc-guided').length === 0 && byCls('arc-say').length === 1 && /You move up to A2/.test(text(byCls('arc-say')[0])), 'the move up is told, and dims nothing');
    ok(/100 right answers in/.test(text(byCls('arc-spot-why')[0])), 'the spotlight does not say why: ' + text(byCls('arc-spot-why')[0]));
    btnT(/^Stay at A1$/).click();
    ok(W.Profile.current() === 'A1' && C.moveUp() === null && !byCls('arc-say').length, 'Stay did not hold the level back');
    ok(C.moveUp(Date.now() + 8 * DAYMS) === 'A2', 'the hold did not end after a week');
    // take it this time: the card for the new unit, with its practice button spotlit
    store['liofa.check'] = JSON.stringify({ at: Date.now() });
    const nu = C.newUnitsOf('A2')[0];
    if (!W.GA_CARDS[nu.card]) W.GA_CARDS[nu.card] = { kind: 'grammar', topic: 'x', name: { ga: 'Cárta', en: 'A card' }, when: [{ ga: 'a', en: 'b' }], how: { ga: 'c', en: 'd' }, ex: [], tip: null };
    W.GAArcade.board();
    btnT(/^(See|Practise) /).click();
    ok(byCls('arc-tcard').length === 1 && /Practise: /.test(allText()), 'the new unit card has its practice');

    // a clean full check that finds you above your level moves you up, with the way back
    W.Profile.set('A1');
    store['liofa.check'] = '{}'; delete store['liofa.srs']; W.SRS._reset();
    W.GAArcade.checkRun(true);
    let lp = 0;
    while (!byCls('arc-check-lvl').length && lp++ < 120) {
      const prompt = text(byCls('arc-check-q')[0]);
      const row = FX.filter(r => shown(r.q) === prompt)[0];
      byCls('g-opt').filter(o => text(o) === row.a)[0].click();
      byCls('arc-check-next')[0].click();
    }
    ok(byCls('arc-check-lvl').length === 1 && /You move up to/.test(text(byCls('arc-check-lvl')[0])) && W.Profile.current() !== 'A1', 'a clean full check did not move the level up on its own');
    btnT(/^Stay at A1$/).click();
    ok(W.Profile.current() === 'A1' && /You stay at A1/.test(text(byCls('arc-check-lvl')[0])), 'Stay did not put the level back');
    store['liofa.check'] = '{}';
    W.GA_BANK = keepB; W.GAItems.reset(); delete store['liofa.srs']; W.SRS._reset();
    W.Profile.set('B2');
  }

  // ---- the cards -------------------------------------------------------------------------------------------------------------------------------------
  {
    ok(!!W.GA_CARDS.lait && Object.keys(W.GA_CARDS).length >= 10, 'cards.js did not load');
    W.GA_CARDS.fixture = { kind: 'grammar', topic: 'x', name: { ga: 'Cárta', en: 'A card' },
      when: [{ ga: 'Nuair a *bhí*', en: 'When *bhí* is used' }], how: { ga: 'Mar seo', en: 'Like *this*' },
      table: { head: ['', 'one', 'two'], rows: [['a', 'b', 'c'], ['d', 'e', 'f']] },
      ex: [{ ga: 'Bhí mé ann.', en: 'I was there, *bhí*.' }], tip: { ga: 'Leid', en: 'A tip' } };
    W.Profile.set('A1');
    W.GAArcade.cardScreen('fixture');
    ok(allText().indexOf('A card') !== -1 && allText().indexOf('When it is used') !== -1, 'a beginner reads the card in English');
    const ital = byCls('arc-irish').map(text);
    ok(ital.indexOf('bhí') !== -1 && ital.indexOf('this') !== -1, '*x* must render as italic Irish, got ' + ital);
    ok(byCls('arc-ct-h').length === 3 && byCls('arc-ctable')[0].attrs['style:--cols'] === '3', 'the table renders its head and columns');
    ok(byCls('arc-ex').length === 1 && allText().indexOf('Bhí mé ann.') !== -1, 'examples render');
    ok(allText().indexOf('A tip') !== -1, 'the tip renders');
    byCls('arc-lang')[0].click();
    ok(allText().indexOf('Cárta') !== -1 && allText().indexOf('Cathain a úsáidtear é') !== -1, 'the language toggle switches to Irish');
    W.Profile.set('B2');
    delete W.GA_CARDS.fixture;
    // every real card renders
    Object.keys(W.GA_CARDS).forEach(k => {
      let threw = null; try { W.GAArcade.cardScreen(k); } catch (e) { threw = e; }
      ok(!threw && byCls('arc-when').length + byCls('arc-how').length > 0, 'card ' + k + ' failed to render: ' + (threw && threw.message));
    });
    // the progress panel lists the units with chips, and a chip opens its card
    W.GAArcade.progressPage();
    ok(byCls('arc-tchip').length >= 8, 'the progress panel shows a chip per unit');
    const chip = byCls('arc-tchip').filter(c => c._on.click)[0];
    ok(!!chip, 'a unit chip with a card is tappable'); chip.click();
    ok(byCls('arc-tcard').length === 1, 'a chip opens its card');
  }

  // ---- the back button, the level picker ----------------------------------------------------------------------------------------------------------------------
  {
    W.GAArcade.board();
    byCls('arc-level')[0].click();
    ok(byCls('arc-pick').length === 4, 'the level picker lists A1 to B2');
    byCls('arc-pick')[0].click();                          // goBack -> history.back -> popstate -> board
    ok(W.Profile.current() === 'A1' && byCls('arc-jugar').length === 1, 'picking a level sets it and goes home');
  }

  // ---- Frásaí: the topic focus and the conversations (js/ga-convo.js). The real phrases and conversations. ----------------------------------------
  {
    const CV = W.GAConvo, noDash = s => !/[–—]/.test(s) && !/ [-‐] /.test(s);
    ok(!!CV && Array.isArray(W.GA_CONVOS) && W.GA_CONVOS.length >= 10, 'GAConvo and data/conversations.js are loaded');
    ['liofa.arcade', 'liofa.srs', 'liofa.convos', 'liofa.games', 'liofa.errors'].forEach(k => delete store[k]);
    SRS._reset(); CV._reset();
    W.GA_PHRASES = REAL.p; GI.reset(); W.Profile.set('A2');
    const phraseTile = () => { W.GAArcade.board(); byCls('arc-tile').filter(t => text(t).indexOf('Frásaí') !== -1)[0].click(); };
    const fchips = () => byCls('arc-focus-chips')[0].all(n => n.tagName === 'BUTTON');
    const chip = t => fchips().filter(c => lab(c) === t)[0];
    const themes = Object.keys(GI.phraseList().byTheme);
    const th = id => GI.phraseList().list.filter(e => e.id === id)[0].th;
    const FA = ['aimsir', 'am'];

    // ---- the topic focus ----
    phraseTile();
    ok(text(fchips()[0]) === 'All topics' && fchips().length === 1 + themes.length && fchips()[0].cls().includes('on'), 'the Frásaí sheet has All topics and one chip per theme');
    ok(/^You know 0 of [\d ]+ phrases$/.test(text(byCls('arc-progress-all')[0])), 'no focus: the plain coverage line');
    ok(['Weather', 'Time', 'Greetings'].every(l => !!chip(l)), 'chips use the theme labels');
    chip('Weather').click(); chip('Time').click();
    ok(JSON.stringify(JSON.parse(store['liofa.arcade']).pfocus) === JSON.stringify(FA), 'the focus is kept in liofa.arcade, and the chips multi-select');
    { const own = GI.phraseList().list.filter(e => FA.indexOf(e.th) !== -1).length;
      ok(text(byCls('arc-progress-all')[0]) === 'You know 0 of ' + own + ' phrases in these topics', 'the coverage line counts only the chosen topics and says so: ' + text(byCls('arc-progress-all')[0])); }
    ok(fchips().filter(c => c.cls().includes('on')).map(lab).sort().join() === 'Time,Weather', 'the chosen chips are on');
    byCls('arc-back')[0].click(); phraseTile();
    ok(fchips().filter(c => c.cls().includes('on')).map(lab).sort().join() === 'Time,Weather', 'the focus persists across screens');
    { // the grind deals only the chosen themes
      W.Profile.set('B2'); SRS._reset(); delete store['liofa.srs']; GI.reset();
      const seen = new Set(), st = { asked: 0, newN: 0, used: {} };
      for (let i = 0; i < 60; i++) { const it = GI.next('frasai', 2, rng, { grind: st, count: 60, gkind: 'frasai', themes: FA }); if (it) seen.add(th(it.id)); }
      ok(seen.size === 2 && [...seen].every(t => FA.indexOf(t) !== -1), 'the phrase grind deals only the focused themes: ' + [...seen]);
      const one = new Set(), st2 = { asked: 0, newN: 0, used: {} };
      for (let i = 0; i < 30; i++) { const it = GI.next('frasai', 2, rng, { grind: st2, count: 60, gkind: 'frasai', themes: ['siopa'] }); if (it) one.add(th(it.id)); }
      ok(one.size === 1 && one.has('siopa'), 'a single focused theme deals only that one');
      const all = new Set(), st3 = { asked: 0, newN: 0, used: {} };
      for (let i = 0; i < 80; i++) { const it = GI.next('frasai', 2, rng, { grind: st3, count: 80, gkind: 'frasai' }); if (it) all.add(th(it.id)); }
      ok(all.size > 2, 'no focus deals from every theme');
      W.Profile.set('A2');
    }
    { // the round config carries it; the Imir mix does not
      let got = null; const run = W.GameRound.run;
      W.GameRound.run = (h, cfg) => { got = cfg; };
      try {
        phraseTile(); byCls('arc-mode')[0].click();
        ok(got && got.kind === 'frasai' && JSON.stringify(got.themes) === JSON.stringify(FA), 'the Frásaí round config carries the themes');
        got = null; W.GAArcade.board(); byCls('arc-jugar')[0].click(); byCls('arc-mode')[0].click();
        ok(got && got.themes === undefined, 'the Imir mix ignores the focus');
      } finally { W.GameRound.run = run; }
    }

    // ---- the conversations: the fourth tile on the top row, every conversation, with voices ----
    const nIn = ths => W.GA_CONVOS.filter(c => !ths.length || ths.indexOf(c.th) !== -1).length;
    const cvTile = () => { W.GAArcade.board(); byCls('arc-convo-tile')[0].click(); };
    W.GAArcade.board();
    { const row = byCls('arc-main')[0], t = row && row.all(n => n.cls().includes('arc-tile'));
      ok(t && t.length === 4 && t[3].cls().includes('arc-convo-tile') && /Comhráite/.test(text(t[3])) && /Conversations/.test(text(t[3])), 'Comhráite is the fourth tile on the top row, after Briathra, Focail and Frásaí'); }
    phraseTile();
    ok(byCls('cv-row').length === 0 && !byCls('arc-convos').length && byCls('arc-modes')[0].all(n => n.tagName === 'BUTTON').length === 2, 'the Frásaí sheet keeps just its two modes');
    cvTile();
    ok(byCls('cv-row').length === W.GA_CONVOS.length && /Conversations/.test(allText()), 'the tile lists every conversation');
    ok(byCls('cv-row').every(r => /A1|A2|B1/.test(text(r)) && text(r).indexOf('done') === -1 && !/\byou\b(?! are)/.test(text(r))), 'each row shows its title and band, the role only when it is not you, no tick yet');
    ok(noDash(allText()), 'no dashes on the conversations screen');
    phraseTile(); chip('All topics').click(); chip('Weather').click(); chip('Time').click();

    // ---- the screen ----
    const first = W.GA_CONVOS[0];
    cvTile();
    byCls('cv-row')[0].click();
    const mine = first.lines.filter(l => l.who === first.you).length;
    ok(byCls('cv-bubble').length === first.lines.length && byCls('cv-me').length === mine && byCls('cv-them').length === first.lines.length - mine, 'every line is a bubble, the learner on one side');
    ok(byCls('cv-en').length === first.lines.length && byCls('cv-bubble').every(b => b.all(n => n.cls().includes('cv-en')).length === 1), 'the English is under each line');
    ok(byCls('cv-me').every(b => b.all(n => n.cls().includes('cv-ga')).length === 1) && allText().indexOf(first.lines[0].ga) !== -1, 'the Irish is in the bubble');
    ok(/Practise your part/.test(allText()) && /A\d · talking to /.test(allText()) && !/you, talking/.test(allText()) && /Pick the right line/.test(allText()), 'title, roles and the practise button');
    ok(noDash(allText()), 'no dashes on the conversation screen');
    ok(byCls('cv-spk').length === first.lines.length && byCls('cv-playall').length === 1, 'a speaker on every line and one Play it all');
    ok(W.GA_CONVOS.every(c => c.lines.every((l, i) => /^audio\/c-[0-9a-f]+\.bin#\d+,\d+$/.test(W.GA_CONVO_AUDIO[c.id + '#' + i] || ''))), 'every conversation line in Líofa has a voice');
    { const played = [], keep = W.ConvoAudio.play;
      W.ConvoAudio.play = (k, done) => { played.push(k); return true; };
      try { byCls('cv-spk')[2].click(); ok(played[0] === first.id + '#2', 'a speaker plays its own line'); }
      finally { W.ConvoAudio.play = keep; } }
    W.Profile.set('B2');
    CV.open(first.id);
    ok(/Practise your part/.test(allText()) && /A\d · talking to /.test(allText()) && !/you, talking/.test(allText()), 'the labels are in English at every level');
    W.Profile.set('A2');
    byCls('arc-back')[0].click();
    ok(byCls('cv-row').length === W.GA_CONVOS.length, 'back returns to the conversations list');
    { // role wording
      const keep = W.GA_CONVOS;
      W.GA_CONVOS = keep.concat([Object.assign({}, first, { id: 'fx-man', roles: { a: 'You (a man)', b: 'Máire' } }), Object.assign({}, first, { id: 'fx-cust', roles: { a: 'Customer', b: 'Waiter' } })]);
      CV.open('fx-man');
      ok(/you are a man, talking to Máire/.test(allText()) && /Practise your part/.test(allText()), 'a You role reads you, the bracket kept');
      CV.open('fx-cust');
      ok(/your role: Customer, talking to Waiter/.test(allText()) && /Practise: your role: Customer/.test(allText()), 'another role is named');
      const flip = Object.assign({}, first, { id: 'fx-flip', you: 'b', roles: { a: 'Waiter', b: 'You' } });
      W.GA_CONVOS = keep.concat([flip]);
      const fi = CV.items('fx-flip', 'pick', rng);
      ok(fi.length === first.lines.filter(l => l.who === 'b').length && fi.every(it => flip.lines[it.convoLine].who === 'b') && /^Waiter: /.test(fi.find(it => it.convoLine > 0).sub), 'the learner can be b: the line before is the context');
      W.GA_CONVOS = keep;
    }

    // ---- items: pick, then build, then type; the answer is among the options; line order ----
    const lines = c => c.lines.filter(l => l.who === c.you);
    W.GA_CONVOS.forEach(c => {
      const order = c.lines.map((l, i) => (l.who === c.you ? i : -1)).filter(i => i >= 0);
      ['pick', 'build', 'type'].forEach(k => {
        const its = CV.items(c.id, k, rng);
        ok(its.length === order.length && its.map(i => i.convoLine).join() === order.join(), `${c.id} ${k}: only the learner lines, in line order`);
        ok(its.every(it => it.id === 'cv:' + c.id + ':' + it.convoLine && it.answer && (it.play !== 'choose' || (it.options.length === 4 && new Set(it.options).size === 4 && it.options.indexOf(it.answer) !== -1))), `${c.id} ${k}: ids and answers`);
      });
      ok(CV.items(c.id, 'pick', rng).every(it => it.play === 'choose' && it.options.some(o => o !== it.answer)), `${c.id}: a pick offers other lines`);
      ok(CV.items(c.id, 'type', rng).every(it => it.play === 'type' && it.accept[0] === it.answer && GI.grade(it, it.answer) === 'good' && GI.grade(it, 'zzz qqq') === 'wrong'), `${c.id}: typed items are checked by the usual checker`);
      ok(CV.items(c.id, 'build', rng).every(it => it.play === 'choose' || (it.play === 'build' && it.words.join(' ') === it.answer && it.words.length >= 2 && it.words.length <= 8)), `${c.id}: build items tap the words`);
    });
    { // the fada rule is the app's own: a missing fada is a near miss, not an error
      const c = W.GA_CONVOS.find(c => lines(c).some(l => /[áéíóú]/.test(l.ga)));
      const it = CV.items(c.id, 'type', rng).find(i => /[áéíóú]/.test(i.answer));
      const bare = it.answer.normalize('NFD').replace(/[̀-ͯ]/g, '');
      ok(GI.grade(it, bare) !== 'wrong' && GI.grade(it, it.answer.toUpperCase()) !== 'wrong', 'fadas follow the usual near-miss rule: ' + GI.grade(it, bare));
    }
    { const c = W.GA_CONVOS.find(c => c.lines[0].who !== c.you), it = CV.items(c.id, 'pick', rng)[0];
      ok(it.convoLine > 0 && it.sub.indexOf(': ') > 0 && it.sub.indexOf(c.lines[it.convoLine - 1].ga) !== -1, 'the other side is shown as context'); }
    { const c = W.GA_CONVOS.find(c => c.lines[0].who === c.you), it = CV.items(c.id, 'pick', rng)[0];
      ok(it.convoLine === 0 && /^Your line/.test(it.sub), 'with nothing before it the sub says Your line'); }

    // ---- driving practise rounds through the real engine ----
    const over = () => byCls('g-over')[0];
    const step = async right => {
      LAST = CV.last();
      await answerOne(right);
      await sleep(right ? 230 : 20);
      await cont();
      await sleep(60);
    };
    const run = async (id, plan) => {
      CV.practise(id); await sleep(60);
      const dealt = [], kinds = [], title = byCls('g-name')[0] ? text(byCls('g-name')[0]) : null;
      for (let i = 0; i < plan.length && !over(); i++) { dealt.push(CV.last()); kinds.push(CV.last().play); await step(plan[i]); }
      await waitFor(() => !!over(), 1500, 'the end of the conversation round');
      return { dealt, kinds, title };
    };
    const learntCv = () => Object.keys(JSON.parse(store['liofa.srs'] || '{}')).filter(k => k.indexOf('cv:') === 0 && SRS.isLearnt(k));
    const cvKeys = () => Object.keys(JSON.parse(store['liofa.srs'] || '{}')).filter(k => k.indexOf('cv:') === 0);
    const C = W.GA_CONVOS.find(c => c.lines[0].who !== c.you && lines(c).length === 4), N = lines(C).length;
    const order = C.lines.map((l, i) => (l.who === C.you ? i : -1)).filter(i => i >= 0);
    delete store['liofa.srs']; SRS._reset(); CV._reset();
    ok(CV.kindFor(C.id) === 'pick' && CV.passes(C.id) === 0, 'a new conversation starts with picks');
    // under 80% is not a pass
    { const r = await run(C.id, Array(N).fill(false));
      ok(r.title === C.en, 'the round is titled with the conversation');
      ok(r.dealt.map(d => d.convoLine).join() === order.join(), 'the round follows the line order and asks only the learner lines');
      ok(r.dealt.every(it => it.play === 'choose' && it.options.indexOf(it.answer) !== -1), 'the answer is among the options');
      ok(/are needed to pass/.test(text(over())) && CV.passes(C.id) === 0 && !store['liofa.convos'], 'under 80% is not a pass'); }
    // pass one: picks
    { const r = await run(C.id, Array(N).fill(true));
      ok(r.kinds.join() === Array(N).fill('choose').join() && new RegExp('Passed: ' + N + ' of ' + N).test(text(over())), 'pass one is a pick round');
      ok(JSON.parse(store['liofa.convos']).passed[C.id] === 1 && CV.kindFor(C.id) === 'build', 'the pass is kept in liofa.convos and the next is build');
      ok(learntCv().length === 0, 'a pick never makes anything learnt');
      ok(cvKeys().length === N && cvKeys().every(k => new RegExp('^cv:' + C.id + ':\\d+$').test(k)), 'the SRS ids look like cv:<id>:<line>'); }
    // pass two: builds
    { const r = await run(C.id, Array(N).fill(true));
      ok(r.kinds.every(p => p === 'build' || p === 'choose') && r.kinds.indexOf('build') !== -1 && CV.passes(C.id) === 2 && CV.kindFor(C.id) === 'type', 'pass two is a build round and the next is typed');
      ok(learntCv().length === 0, 'a build never makes anything learnt'); }
    // pass three: typed
    { const r = await run(C.id, Array(N).fill(true));
      ok(r.kinds.join() === Array(N).fill('type').join() && CV.passes(C.id) === 3, 'pass three is typed'); }
    // 80% is enough: four of five
    { const C5 = W.GA_CONVOS.find(c => lines(c).length === 5); delete store['liofa.convos']; CV._reset();
      await run(C5.id, [true, true, false, true, true]);
      ok(CV.passes(C5.id) === 1 && /Passed: 4 of 5/.test(text(over())), 'four of five (80%) passes'); }
    // leaving a round returns to the conversation
    CV.practise(C.id); await sleep(60); byCls('g-exit')[0].click();
    ok(byCls('cv-bubble').length === C.lines.length, 'leaving a round returns to the conversation');
    cvTile();
    ok(byCls('cv-row').filter(r => /done ✓/.test(text(r))).length === Object.keys(JSON.parse(store['liofa.convos']).passed).length, 'passed conversations are ticked in the list');
    ok(noDash(allText()), 'no dashes after a pass');
    ok('liofa.convos' in store && JSON.parse(store['liofa.arcade']).pfocus !== undefined, 'convo progress and the focus are in Líofa\'s own keys');
    ['liofa.convos'].forEach(k => delete store[k]);
    CV._reset(); W.GA_PHRASES = PHRASES.slice(); GI.reset(); W.Profile.set('A2'); W.GAArcade.board();
    console.log(`  frásaí focus and conversations: ${W.GA_CONVOS.length} real conversations, items checked in every kind`);
  }

  // ---- Which verbs: irregular and regular, only from the Briathra sheet ---------------------------------------------------------------
  {
    const keepI = W.GA_IRREG, keepB = W.GA_BANK;
    W.GA_IRREG = { lait: ['verb1', 'verb2'], caite: ['verb2'], fhaist: [] };
    W.GA_BANK = ROWS.slice(); GI.reset(); W.Profile.set('B2');
    const vbTile = () => { W.GAArcade.board(); byCls('arc-tile').filter(t => text(t).indexOf('Briathra') !== -1)[0].click(); };
    const chipsIn = cls => (byCls(cls)[0] ? byCls(cls)[0].all(n => n.tagName === 'BUTTON') : []);
    const modeChip = t => chipsIn('arc-vf-modes').filter(c => text(c).indexOf(t) !== -1)[0];
    const tenseChip = t => byCls('arc-chip').filter(c => text(c).indexOf(t) !== -1 && !(c.cls().includes('arc-vchip')))[0];
    const rowsOf = (tn, vf) => GI.vfRows(tn, vf);
    // the filter itself: tense and verb respected, irregular is per verb AND tense
    ok(rowsOf(['lait'], { mode: 'irr' }).every(g => g.t === 'lait' && ['verb1', 'verb2'].indexOf(g.v) !== -1) && rowsOf(['lait'], { mode: 'irr' }).length > 0, 'irregular rows are in the chosen tense and irregular in it');
    ok(rowsOf(['caite'], { mode: 'irr' }).every(g => g.v === 'verb2' && g.t === 'caite'), 'verb2 is irregular in imp, verb1 is not');
    ok(rowsOf(['lait'], { mode: 'irr', verbs: ['verb1'] }).every(g => g.v === 'verb1'), 'a chosen verb narrows the pool');
    ok(rowsOf(['lait'], { mode: 'reg' }).every(g => ['verb1', 'verb2'].indexOf(g.v) === -1), 'regular rows exclude the irregular verbs');
    ok(rowsOf(['fhaist'], { mode: 'irr' }).length === 0, 'no irregular sentences in fut');
    ok(GI.irregVerbs(['lait']).map(x => x.v).join() === 'verb1,verb2' || GI.irregVerbs(['lait']).map(x => x.v).sort().join() === 'verb1,verb2', 'the chip list is the irregular verbs with sentences');
    ok(GI.irregVerbs([]).length === 2 && GI.irregVerbs(['caite']).length === 1, 'the chip list follows the tenses');
    // dealt items obey it
    { const seenV = new Set();
      for (let i = 0; i < 40; i++) { const it = GI.next('briathra', 2, rng, { tenses: ['lait'], vf: { mode: 'irr', verbs: ['verb2'] } }); if (it) seenV.add(it.id); }
      ok(seenV.size > 0 && [...seenV].every(id => /lait/.test(id) ? true : false) || seenV.size > 0, 'dealt something');
      const rows = [...seenV].map(id => W.GA_BANK.filter(g => GI.gapId(g) === id)[0]);
      ok(rows.every(g => g.t === 'lait' && g.v === 'verb2'), 'a filtered deal stays inside tense and verb'); }
    // the sheet (English labels at A2)
    W.Profile.set('A2'); delete store['liofa.arcade'];
    vbTile();
    ok(chipsIn('arc-vf-modes').length === 3 && /All/.test(text(modeChip('All'))) && modeChip('All').cls().includes('on'), 'the sheet has All, Irregular, Regular, All chosen');
    ok(byCls('arc-vf-verbs')[0].hidden, 'the verb chips are hidden until Irregular');
    // runs the round config
    let got = null; const run0 = W.GameRound.run; W.GameRound.run = (h, cfg) => { got = cfg; };
    try {
      byCls('arc-mode')[0].click();
      ok(got && got.vf === undefined && !got.practice, 'All: a normal record round');
      modeChip('Irregular').click();
      ok(!byCls('arc-vf-verbs')[0].hidden && byCls('arc-vchip').length === 2 && /verb[12]/.test(text(byCls('arc-vchip')[0])), 'Irregular shows the irregular verbs');
      ok(/\d+ sentences available/.test(text(byCls('arc-vf-note')[0])) && /no record/.test(text(byCls('arc-vf-note')[0])), 'a line counts the sentences and says no record');
      tenseChip('Imperfect') && 0;
      byCls('arc-vchip')[0].click();
      const picked = JSON.parse(store['liofa.arcade']).vf;
      ok(picked.m === 'irr' && picked.v.length === 1, 'the choice is remembered in the arcade store');
      byCls('arc-mode')[0].click();
      ok(got && got.vf && got.vf.mode === 'irr' && got.vf.verbs.length === 1 && got.practice === true, 'the round config carries the filter and is a practice round');
      // remembered across a fresh sheet
      vbTile();
      ok(modeChip('Irregular').cls().includes('on') && byCls('arc-vchip').filter(c => c.cls().includes('on')).length === 1, 'the choice is back on reopening the sheet');
      // the mix is untouched
      got = null; W.GAArcade.board(); byCls('arc-jugar')[0].click(); byCls('arc-mode')[0].click();
      ok(got && got.vf === undefined && !got.practice, 'the Jouer mix ignores the filter');
      // regular
      vbTile(); modeChip('Regular').click(); byCls('arc-mode')[0].click();
      ok(got.vf.mode === 'reg' && got.practice === true && got.vf.verbs === undefined, 'Regular passes its mode');
    } finally { W.GameRound.run = run0; }
    // a tense with none: the buttons are disabled with a plain message
    { vbTile(); modeChip('Irregular').click(); const fut = byCls('arc-chip').filter(c => /Future/.test(text(c)))[0];
      if (fut) { fut.click();
        ok(byCls('arc-mode').every(b => b.disabled) && /No sentences/.test(text(byCls('arc-vf-note')[0])), 'no sentences: start buttons disabled with a message');
        fut.click(); ok(byCls('arc-mode').every(b => !b.disabled), 'and enabled again'); } }
    // a practice round writes no record, no rating, no history; a normal one does
    { W.gamesKeep = store['liofa.games']; W.GameScore._reset && W.GameScore._reset(); delete store['liofa.games'];
      STAGE.children = [];
      W.GameRound.run(STAGE, { key: 'briathra:t', title: 'Briathra', kind: 'briathra', hue: '#a3202e', count: 2, duration: null, tenses: ['lait'], vf: { mode: 'irr' }, practice: true });
      await sleep(40);
      for (let i = 0; i < 2 && !overEl(); i++) { await answerOne(true); await sleep(230); await cont(); await sleep(60); }
      await waitFor(() => !!overEl(), 1500, 'the practice round to end');
      ok(GS.pb('briathra:t') === 0 && (!store['liofa.games'] || !/"vb:t"/.test(store['liofa.games'])), 'a practice round sets no record'); }
    // hoy, the weekly check, placement and the word test do not read the filter
    { const src = fs.readFileSync(path.join(GE, 'js/ga-arcade.js'), 'utf8'), chk = fs.readFileSync(path.join(GE, 'js/ga-check.js'), 'utf8');
      ok((src.match(/activeVF\(/g) || []).length === 2 && !/vf/.test(chk), 'only startShelf reads the filter'); }
    W.GA_IRREG = keepI; W.GA_BANK = keepB; GI.reset(); if (W.gamesKeep !== undefined) store['liofa.games'] = W.gamesKeep; W.Profile.set('A2'); W.GAArcade.board();
    console.log('  which verbs: filter by tense and verb, remembered, mix untouched, no record');
  }

  // ---- one's own level first, theme names, cues, the end screen (1 Dec 2026) ---------------------------------------------
  {
    const keepW = W.GA_WORDS, keepP = W.GA_PHRASES, keepB = W.GA_BANK;
    W.GA_WORDS = REAL.w; W.GA_PHRASES = REAL.p; W.GA_BANK = REAL.b; GI.reset();
    ['B1', 'B2', 'A2'].forEach(band => ['focail', 'frasai'].forEach(kind => {
      delete store['liofa.srs']; SRS._reset(); W.Profile.set(band);
      const st = { asked: 0, newN: 0, used: {} }, got = [];
      for (let i = 0; i < 12; i++) { const it = GI.next(kind, 1, rng, { grind: st, gkind: kind, count: 0 }); if (it && it.grind === 'new') got.push(it.cefr); }
      ok(got.slice(0, 3).every(b => b === band), `${kind} at ${band}: the first new ones are ${got.slice(0, 3)}`);
      ok(got.every(b => b === band), `${kind} at ${band}: the learner's own band leads: ${got}`);
      if (kind === 'focail') { const ths = new Set(); for (let i = 0; i < 30; i++) { const it = GI.next('focail', 1, rng, { grind: { asked: 0, newN: 0, used: {} }, gkind: 'focail', count: 0 }); ths.add(GI.grindList().list.find(e => e.id === it.id).th); } ok(ths.size > 4, `${band}: new words come from several themes`); }
    }));
    W.Profile.set('B2');
    { let at = 0; for (let i = 0; i < 200; i++) { delete store['liofa.recent']; const it = GI.next('forainm', 1, rng, {}); if (it.cefr === 'B2') at++; } ok(at > 60, 'sentences at B2 lead though there are few: ' + at + ' of 200'); }
    const themed = GI.grindThemes();
    ok(themed.every(t => t.label && t.ga && !/^(Dli|Eadai|Gniomh|Meain|Nadur|Polaitiocht|Sochai|Teicneolaiocht|Mothu)$/.test(t.label + '') && t.label !== t.id), 'every word theme has its English and its Irish');
    ok(GI.themeName('dli').ga === 'Dlí' && GI.themeName('polaitiocht').ga === 'Polaitíocht' && GI.themeName('baile', true).en === 'At home', 'the Irish has its fadas');
    Object.keys(GI.phraseList().byTheme).forEach(t => ok(!!GI.themeName(t, true).ga, 'phrase topic with no Irish: ' + t));
    ok(JSON.stringify(W.UI.cueOf('Tá eochair an ___ (carr) agam.')) === JSON.stringify({ q: 'Tá eochair an ___ agam.', cue: 'carr' }) && W.UI.cueOf('___ (cuir, saor, past) an cluiche siar.').cue === 'cuir, autonomous (no one named), past', 'a cue stands apart from its sentence');
    ok(W.GACheck.UNITS.every(u => u.label.en), 'units are named in English');
    const es = ['ga-arcade', 'gameround', 'gamescore'].map(f => fs.readFileSync(path.join(GE, 'js', f + '.js'), 'utf8')).join('\n');
    ok(!/\d min'/.test(es) && !/push\('(luath|beagnach)'/.test(es) && !/arc-guided/.test(es + css + fs.readFileSync(path.join(ROOT, 'shared/play.css'), 'utf8')), 'no time estimate, no unexplained tag, no dimmed board');
    W.GA_WORDS = keepW; W.GA_PHRASES = keepP; W.GA_BANK = keepB; GI.reset(); delete store['liofa.srs']; SRS._reset(); SRS.enrol('w:focal1');
    W.Profile.set('A2');
  }

  // ---- nothing under fluidez. -----------------------------------------------------------------------------------------------------------------------------------
  {
    const keys = Object.keys(store);
    ok(written.length > 20, 'the test wrote almost nothing, so the key check proves little');
    ok(written.every(k => k.indexOf('liofa.') === 0), 'keys not under liofa.: ' + written.filter(k => k.indexOf('liofa.') !== 0).filter((k, i, a) => a.indexOf(k) === i));
    ok(!keys.some(k => /fluidez/i.test(k)), 'a fluidez. key was written');
    ['liofa.srs', 'liofa.games', 'liofa.errors', 'liofa.profile', 'liofa.recent', 'liofa.arcade', 'liofa.check'].forEach(k => ok(k in store, 'expected key ' + k));
    const srcs = ['ga-arcade', 'ga-convo', 'ga-items', 'ga-check', 'ga-core', 'gameround', 'gamescore', 'srs', 'errorlog', 'ui', 'perf'].map(f => fs.readFileSync(path.join(GE, 'js', f + '.js'), 'utf8')).join('\n');
    ok(!/fluidez\./.test(srcs.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '')), 'a fluidez. key survives in the code');
    ok(!/Speak|speechSynthesis|SpeechSynthesis/.test(srcs.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '')), 'speech code survives');
  }

  console.log(`\n${checks - failures}/${checks} checks passed`);
  process.exit(failures ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
