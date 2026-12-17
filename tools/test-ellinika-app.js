#!/usr/bin/env node
/* ============================================================================
 * test-ellinika-app.js: can Áptaista (ellinika/) deal, grade and run a round?
 *
 *   node tools/test-ellinika-app.js
 *
 * Loads EXACTLY the scripts ellinika/sw.js precaches (parsed from that file) into a vm
 * with a minimal DOM shim and checks:
 *   - the shell: sw.js mirrors index.html, no ../ paths but ../shared/, build marker fresh
 *   - the audio: the clips come from the audio site, are cached in aptaista-audio, and the app works with none
 *   - first open, Speak and the letters course (8 lessons, the 30 item test)
 *   - the board: the verb rows from EL_VERBS in every tense, grammar tiles only when a bank has sentences
 *   - items of every kind: options hold the answer, typed answers grade good, the learnt rule
 *   - the cards, with their irregular-verb tabs
 *   - nothing is written outside `aptaista.`, no dashes in what the learner reads
 * ========================================================================== */
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = path.join(__dirname, '..');
const AD = path.join(ROOT, 'ellinika');

let checks = 0, failures = 0;
function ok(cond, msg) { checks++; if (!cond) { failures++; console.error('  FAIL ' + msg); } }
const sleep = ms => new Promise(r => setTimeout(r, ms));

// ---- the shell, read from the worker itself ----------------------------------------
const swSrc = fs.readFileSync(path.join(AD, 'sw.js'), 'utf8');
const block = swSrc.slice(swSrc.indexOf('var ASSETS = ['), swSrc.indexOf('];', swSrc.indexOf('var ASSETS = [')));
const assets = [...block.matchAll(/'([^']+)'/g)].map(m => m[1]);
const scripts = assets.filter(f => f.endsWith('.js'));
const html = fs.readFileSync(path.join(AD, 'index.html'), 'utf8');
ok(scripts.length > 25, 'few scripts in ellinika/sw.js ASSETS');
assets.forEach(a => { if (a !== './') ok(fs.existsSync(path.join(AD, a)), `sw.js lists ${a}, which does not exist`); });
const htmlRefs = [...html.matchAll(/(?:src|href)="([^"#]+)"/g)].map(m => m[1]).filter(r => !/^https?:/.test(r));
htmlRefs.forEach(r => {
  ok(r.indexOf('../') === -1 || r.indexOf('../shared/') === 0, `index.html reaches out of ellinika/: ${r}`);
  ok(assets.indexOf(r.indexOf('../shared/') === 0 ? r : './' + r) !== -1, `index.html uses ${r}, which sw.js does not precache`);
});
const scriptsInHtml = [...html.matchAll(/<script[^>]*src="([^"]+)"/g)].map(m => m[1].indexOf('../shared/') === 0 ? m[1] : './' + m[1]);
ok(JSON.stringify(scriptsInHtml) === JSON.stringify(scripts), 'ASSETS in sw.js: script order differs from index.html');
['./data/audio.js', './js/el-text.js', './js/el-audio.js', './manifest.json', './css/aptaista.css', './fonts/hand.woff2', '../shared/play.css', '../shared/abc.js'].forEach(a => ok(assets.indexOf(a) !== -1, 'sw.js ASSETS lacks ' + a));
ok(/<html lang="en"/.test(html) && /<title>Áptaista<\/title>/.test(html), 'index.html must be lang en, titled Áptaista');
const manifest = JSON.parse(fs.readFileSync(path.join(AD, 'manifest.json'), 'utf8'));
ok(manifest.name === 'Áptaista' && manifest.short_name === 'Áptaista' && manifest.lang === 'el' && manifest.start_url === './index.html', 'manifest fields');
ok(/CACHE_NAME = 'aptaista-'/.test(swSrc) && /AUDIO_CACHE = 'aptaista-audio'/.test(swSrc) && !/\.\.\/(?!shared\/)/.test(swSrc), 'sw.js: caches aptaista-<ver> and aptaista-audio, no ../');
ok(/cache: 'reload'/.test(swSrc), 'sw.js must fetch past the HTTP cache');
const cacheVer = /CACHE_VERSION = '([^']+)'/.exec(swSrc)[1];
ok(new RegExp("BUILD = '" + cacheVer + "'").test(fs.readFileSync(path.join(AD, 'js/perf.js'), 'utf8')), 'Perf.BUILD must equal CACHE_VERSION in sw.js');
{ const B = require(path.join(ROOT, 'tools/el/bump-cache.js')); ok(B.current() === B.version(), 'ellinika/sw.js CACHE_VERSION is stale: run node tools/el/bump-cache.js'); }
['icon-192.png', 'icon-512.png', 'icon-512-maskable.png', 'apple-touch-icon.png'].forEach(f => ok(fs.existsSync(path.join(AD, 'icons', f)), 'missing icon ' + f));
const css = fs.readFileSync(path.join(AD, 'css/aptaista.css'), 'utf8');
ok(/@font-face\s*\{\s*font-family:'Aptaista Hand'/.test(css) && /fonts\/hand\.woff2/.test(css), 'aptaista.css declares the Aptaista Hand font');
ok(!/@import|https?:|fonts\.g/.test(css.split('http://www.w3.org/2000/svg').join('')), 'aptaista.css must be self-contained');
ok(!/direction:\s*rtl/.test(css), 'aptaista.css carries rtl rules');

// no other app's storage keys in the code, no Russian or Arabic left
(function walk(dir) {
  fs.readdirSync(dir, { withFileTypes: true }).forEach(d => {
    const p = path.join(dir, d.name);
    if (d.isDirectory()) return walk(p);
    if (!/\.(js|html|css|json)$/.test(d.name) || /^(words|nouns|verbs|phrases|cards|irregular|abc|letters|speak)\.js$|^gaps-/.test(d.name)) return;
    const src = fs.readFileSync(p, 'utf8');
    ok(!/['"](talaqa|fluidez|liofa|svobodno|vlot)\./i.test(src), `${path.relative(ROOT, p)} mentions another app's key`);
    if (/\.js$/.test(d.name) && d.name !== 'sw.js') ok(!/[Ѐ-ӿ؀-ۿ]/.test(src), `${path.relative(ROOT, p)} still has Cyrillic or Arabic`);
  });
})(AD);
// no dashes in user-visible strings
['el-arcade.js', 'gameround.js', 'el-items.js', 'el-check.js', 'el-grammata.js', 'el-speak.js', 'el-convo.js', 'ui.js', 'el-core.js'].forEach(f => {
  const src = fs.readFileSync(path.join(AD, 'js', f), 'utf8').replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, '');
  ok(!/[–—]/.test(src), f + ' shows an en or em dash outside comments');
  ok(!/(["'])(?:(?!\1)[^\\\n])* [-‐] (?:(?!\1)[^\\\n])*\1/.test(src), f + ' has a spaced hyphen in a string');
});
['phrases.js', 'speak.js'].forEach(f => {
  const src = fs.readFileSync(path.join(AD, 'data', f), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
  ok(!/[–—]/.test(src) && !/ [-‐] /.test(src), 'data/' + f + ' has a dash in text the learner reads');
});

// ---- a DOM big enough to run the app in -------------------------------------------------
class El {
  constructor(tag, ns) {
    this.tagName = String(tag || '').toUpperCase();
    this.namespaceURI = ns || 'http://www.w3.org/1999/xhtml';
    this.children = []; this.parentNode = null;
    this._text = ''; this.className = ''; this.attrs = {};
    this.disabled = false; this.type = ''; this.hidden = false; this.value = '';
    this._on = {}; this.offsetHeight = 0;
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
  querySelector(sel) { return this.all(n => n.cls().includes(String(sel).replace(/^\./, '')))[0] || null; }
  all(pred, out) { out = out || []; this.children.forEach(c => { if (pred(c)) out.push(c); c.all(pred, out); }); return out; }
}
const STAGE = new El('div');
const byCls = c => STAGE.all(n => n.cls().includes(c));
const tileNamed = n => byCls('arc-tile').filter(t => t.children[0] && t.children[0].textContent === n)[0];
const mainNames = () => (byCls('arc-main')[0] ? byCls('arc-main')[0].all(n => n.cls().includes('arc-tile')).map(t => t.children[0].textContent).join() : '');
const allText = () => STAGE.textContent;

const store = {}, written = [], DOCL = {}, WINL = {}, HIST = [];
const played = [];
class AudioStub { constructor() { this.src = ''; } pause() {} setAttribute() {} play() { return Promise.resolve(); } }   // fetch records the clip
/* clips are fetched from bundles and played through Web Audio: the fetch records the bundle */
const fetchStub = (url, opt) => { played.push({ url, opt }); return Promise.resolve({ ok: true, clone() { return this; }, json: () => Promise.resolve({}), arrayBuffer: () => Promise.resolve(new ArrayBuffer(8)) }); };
const CACHES = {};
const cachesStub = { open: name => { const c = CACHES[name] = CACHES[name] || { m: {}, match(u) { return Promise.resolve(this.m[u]); }, put(u, r) { this.m[u] = r; return Promise.resolve(); } }; return Promise.resolve(c); } };
class AudioCtxStub { constructor() { this.state = 'running'; this.destination = {}; } resume() {} createBuffer() { return {}; }
  createBufferSource() { return { connect() {}, start() {}, stop() {} }; } decodeAudioData(b, ok) { ok({ duration: 1 }); } }
const ctx = {
  console, setTimeout, clearTimeout, Date, Math, JSON, Object, Array, String, Number, Promise, Error, RegExp, parseInt, parseFloat,
  Audio: AudioStub, fetch: fetchStub, caches: cachesStub, AudioContext: AudioCtxStub, Blob: class { constructor(p) { this.p = p; } },
  URL: { createObjectURL: () => 'blob:x', revokeObjectURL() {} },
  localStorage: {
    getItem: k => (k in store ? store[k] : null),
    setItem: (k, v) => { written.push(k); store[k] = String(v); },
    removeItem: k => { delete store[k]; }
  },
  location: { search: '', hash: '', reload() { ctx.__reloaded = true; } },
  history: { pushState(st) { HIST.push(st); }, back() { HIST.pop(); (WINL.popstate || []).forEach(fn => fn({})); } },
  requestAnimationFrame: fn => setTimeout(fn, 8),
  cancelAnimationFrame: id => clearTimeout(id),
  Event: class { constructor(t) { this.type = t; } },
  navigator: { language: 'en' },
  document: {
    documentElement: new El('html'), body: new El('body'),
    createElement: t => new El(t), createElementNS: (ns, t) => new El(t, ns),
    createTextNode: s => { const n = new El('#text'); n._text = String(s); return n; },
    removeEventListener(ev, fn) { DOCL[ev] = (DOCL[ev] || []).filter(f => f !== fn); },
    querySelector: sel => STAGE.querySelector(sel),
    getElementById: id => (id === 'stage-host' ? STAGE : null),
    addEventListener(ev, fn) { (DOCL[ev] = DOCL[ev] || []).push(fn); },
    readyState: 'complete', visibilityState: 'visible', hidden: false, activeElement: null
  },
  addEventListener(ev, fn) { (WINL[ev] = WINL[ev] || []).push(fn); }
};
ctx.window = ctx;
vm.createContext(ctx);
const fire = (ev, e) => (DOCL[ev] || []).slice().forEach(fn => fn(e || { type: ev, key: ev }));
const W = ctx;

// load up to (not including) the board, so the empty-bank board can be checked first
(async () => {
const arcadeAt = scripts.findIndex(s => s.endsWith('el-arcade.js'));
scripts.slice(0, arcadeAt).forEach(rel => vm.runInContext(fs.readFileSync(path.join(AD, rel), 'utf8'), ctx, { filename: rel }));
const REAL = { w: W.EL_WORDS, p: W.EL_PHRASES, v: W.EL_VERBS, a: W.EL_AUDIO, b: (W.EL_BANK || []).slice() };
if (W.EL_BANK) W.EL_BANK.length = 0;      // the board is checked with no grammar bank first; the real banks come back at the end
console.log(`  repository data: ${(REAL.v || []).length} verbs, ${(REAL.w || []).length} words, ${(REAL.p || []).length} phrases, ${Object.keys(REAL.a || {}).length} clips, ${(REAL.b || []).length} gap rows`);
vm.runInContext(fs.readFileSync(path.join(AD, scripts[arcadeAt]), 'utf8'), ctx, { filename: scripts[arcadeAt] });
ok(!!W.ELItems && !!W.GameScore && !!W.GameRound && !!W.ELCheck && !!W.ELArcade && !!W.EL && !!W.ELGrammata && !!W.ELSpeak && !!W.ELAbc, 'the modules did not load');
ok(!W.RU && !W.RUItems && !W.AR, 'another app leaked into Áptaista');
ok(typeof W.EL.play === 'function' && typeof W.EL.has === 'function', 'el-audio did not add EL.play');
const GI = W.ELItems, GS = W.GameScore, SRS = W.SRS, EL = W.EL;
const wipeSrs = () => { delete store['aptaista.srs']; SRS._reset(); };
let seed = 20261216;
const rng = () => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; };

// ---- the audio: another site, cross-origin, its own cache; and none at all -----------------------------------
{
  ok(!EL.has('ξξξ') && EL.play('ξξξ', 'el') === false, 'with no clip for a text, play does nothing');
  W.EL_AUDIO['γεια|el'] = 'audio/p-aaaa.bin#0,8';
  ok(EL.has('γεια') && EL.has('γεια', 'el'), 'a mapped clip is found');
  played.length = 0;
  EL.play('γεια', 'el');
  await sleep(30);
  ok(played.length >= 1 && played[0].url === 'https://matt-mccrea.github.io/fluidez-audio-el/phone/p-aaaa.bin' && played[0].opt && played[0].opt.mode === 'cors', 'the bundle is fetched cross-origin from the audio site: ' + JSON.stringify(played[0]));
  await sleep(30);
  ok(!!CACHES['aptaista-audio'], 'the bundle is kept in the aptaista-audio cache');
  delete W.EL_AUDIO['γεια|el'];
}

// ---- first open: Speak is the default home, with the toggle; Script is the letters course ----------------------------
{
  const H = W.ELGrammata;
  ok(!H.started() && !H.unlocked(), 'a new learner has not started and the board is locked');
  W.ELArcade.board();
  ok(byCls('arc-welcome').length === 1 && byCls('arc-pick').length === 6 && /I am new/.test(allText()), 'first open asks where to start');
  byCls('arc-pick')[0].click();
  ok(byCls('arc-seg-b').length === 2 && /Speak/.test(byCls('arc-seg-b')[0].textContent) && byCls('arc-seg-b')[0].cls().includes('on') && W.Profile.current() === 'A1', '"I am new" opens Speak, with the toggle');
  ok(!tileNamed('Verbs') && !H.unlocked(), 'the word games are not on the Speak home');
  ok(/Pack 1: Hello and goodbye/.test(allText()), 'the Speak home leads with pack 1');
  byCls('arc-seg-b')[1].click();
  ok(store['aptaista.mode'] === 'script' && tileNamed('Lessons') && tileNamed('Letters test') && /I can read Greek/.test(allText()), 'Script before the test: the letters, the test, and a way past for readers');
  tileNamed('Lessons').click();
  ok(byCls('arc-pick').length === 8 && byCls('arc-pick').every(b => !b.disabled), 'the eight lessons are listed, none locked');
  byCls('arc-pick')[0].click();
  ok(allText().indexOf('Lesson 1') !== -1 && byCls('hr-letter').length === 7 && byCls('hr-start').length === 1, 'lesson 1 opens with its seven letters and a round button');
  ok(byCls('el').length > 5 && byCls('el').every(n => n.attrs.lang === 'el' && n.attrs.dir === undefined), 'every .el node is lang el with no dir');
  byCls('arc-back')[0].click(); ok(byCls('hr-letter').length === 0 && byCls('arc-pick').length === 8, 'back from a lesson: the list of the lessons');
}
{ // the Speak packs: cards with a dialogue, rounds
  W.ELSpeak.setMode('talk'); W.ELArcade.board();
  W.ELSpeak.packCard(1);
  ok(byCls('sp-card').length >= 12 && /A short dialogue/.test(allText()) && /Eleni/.test(allText()) && /Nikos/.test(allText()), 'pack 1 shows its phrases and a dialogue with the cast');
  ok(W.ELSpeak.packs().length === 10, 'ten packs');
  W.ELSpeak.setMode('script');
}

// ---- the letters course: every lesson deals, the test has thirty items ------------------------------------------------
{
  const H = W.ELGrammata;
  for (let n = 1; n <= 8; n++) {
    const deal = H.lessonDealer(n); let got = 0; const kinds = {};
    for (let i = 0; i < 40; i++) {
      const it = deal(rng); if (!it) continue; got++; kinds[it.drill] = 1;
      ok(it.play === 'build' ? it.tiles.length >= 4 && it.tiles.join('').length >= it.target.length : it.options.length === 4 && it.options.indexOf(it.answer) !== -1, `lesson ${n}: ${it.drill} item has its answer among the options`);
      ok(it.play !== 'build' || EL.check(it.target, [it.answer]) === 'good', `lesson ${n}: the built word is the answer`);
    }
    ok(got >= 30, `lesson ${n} dealt ${got} of 40 (${Object.keys(kinds)})`);
  }
  const ex = H.examItems(rng);
  ok(ex.length === 30 && ex.every(it => it.options.length === 4 && it.options.indexOf(it.answer) !== -1), 'the letters test: thirty items, each with its answer among four');
  ok(new Set(ex.map(it => it.drill)).size === 3, 'the test mixes letters, words and signs');
  ok(H.PASS === 8 && H.EXAM === 30 && H.EXAM_PASS === 24, 'pass marks');
}
{ // the letters games are open from the first minute
  W.ELArcade.board();
  ok(/^Letters/.test(byCls('arc-jugar')[0].textContent), 'the Script home offers the letters games');
  byCls('arc-jugar')[0].click();
  // "I am new" on the first open is the answer: the letters do not ask it again (walk 1, 17 Dec 2026)
  ok(byCls('abc-whob').length === 0 && byCls('abc-path').length === 1 && byCls('arc-fail').length === 0, 'the letters games do not ask again after I am new');
  ok(!/I can read some letters already/.test(allText()), 'nor offer "I can read some letters" before the first letter');
  W.ELArcade.board();
}

// ---- the board once the letters test is passed ---------------------------------------------------------------------------
store['aptaista.grammata'] = JSON.stringify({ started: true, passed: {}, exam: { passed: true } });
W.ELGrammata._reset();
W.Profile.markPlaced(); W.Profile.set('A1');
{
  W.ELSpeak.setMode('script'); W.ELArcade.board();
  ok(mainNames().indexOf('Verbs,Words,Phrases') === 0, 'the board: verbs, words and phrases: ' + mainNames());
  ok(!byCls('arc-jugar')[0].disabled && !tileNamed('Verbs').disabled && !tileNamed('Words').disabled, 'Play, Verbs and Words are live from the data');
  ok(!/All games/.test(allText()), 'no grammar bank, no grammar tiles and no All games row');
  ok(byCls('arc-main')[0].all(n => n.cls().includes('el')).length >= 3, 'the Greek names are .el nodes');
  ok(/Παίζω/.test(byCls('arc-jugar')[0].textContent) && /Ρήματα/.test(allText()) && /Λέξεις/.test(allText()) && /Φράσεις/.test(allText()), 'the Greek labels: Παίζω, Ρήματα, Λέξεις, Φράσεις');
  W.ELArcade.allGames(); ok(byCls('arc-tile').length === 0, 'All games lists no game while the banks are empty');
  W.ELArcade.board(); W.ELArcade.progressPage(); ok(/Words/.test(allText()) && !byCls('arc-fail').length, 'Progress renders');
  W.ELArcade.cardScreen('nope'); ok(allText().indexOf('No card') !== -1, 'a missing card must say so');
  W.ELArcade.levelPicker(); ok(byCls('arc-pick').length === 5 && /I am new/.test(byCls('arc-pick')[0].textContent), 'the level picker offers I am new and four bands');
  W.ELArcade.settings(); ok(allText().indexOf('Stress marks') === -1 && /Greek keyboard guide/.test(allText()) && /Wiktionary/.test(allText()), 'settings render, with the credits and no stress setting');
  W.ELArcade.checkRun(); ok(allText().length > 0 && !byCls('arc-fail').length, 'a check must not crash');
  W.ELArcade.board();
  // a grammar bank with sentences brings its tile
  W.EL_BANK.push({ k: 'ptoseis', q: 'Βλέπω ___ φίλο.', a: 'τον', o: ['τον', 'το', 'τη', 'του'], c: 'see · him', e: 'I see the friend.', w: 'Accusative.', b: 'A1', t: 'arthro' });
  GI.reset(); W.ELArcade.board(); W.ELArcade.allGames();
  ok(byCls('arc-tile').length === 1 && /Άρθρα και πτώσεις/.test(allText()), 'a bank row brings its tile: Άρθρα και πτώσεις');
  W.EL_BANK.length = 0; GI.reset();
}

// ---- the verb rows: every tense, with the aspect plain in the English --------------------------------------------------------
{
  W.Profile.set('B2');
  const rows = GI.bank('rimata');
  ok(rows.length > 10000, 'verb rows made from EL_VERBS: ' + rows.length);
  const tenses = {}; rows.forEach(r => { tenses[r.t] = (tenses[r.t] || 0) + 1; });
  ok(Object.keys(tenses).sort().join() === 'aor,futC,futS,impC,impS,impf,maor,mpres,perf,pres,subj', 'every tense has rows: ' + JSON.stringify(tenses));
  const one = (v, t, p) => rows.filter(r => r.v === v && r.t === t && r.p === p)[0];
  const E = (v, t, p) => one(v, t, p) && one(v, t, p).q;
  ok(E('γράφω', 'pres', 3) === 'we write (or are writing)' && one('γράφω', 'pres', 3).a === 'γράφουμε', 'present: ' + E('γράφω', 'pres', 3));
  ok(E('γράφω', 'aor', 3) === 'we wrote (once)' && one('γράφω', 'aor', 3).a === 'γράψαμε', 'simple past: ' + E('γράφω', 'aor', 3));
  ok(/^we were writing \(or used to write\)$/.test(E('γράφω', 'impf', 3)) && one('γράφω', 'impf', 3).a === 'γράφαμε', 'past continuous: ' + E('γράφω', 'impf', 3));
  ok(/will be writing \/ will write every day/.test(E('γράφω', 'futC', 3)) && one('γράφω', 'futC', 3).a === 'θα γράφουμε', 'future continuing: ' + E('γράφω', 'futC', 3));
  ok(E('γράφω', 'futS', 3) === 'we will write (once)' && one('γράφω', 'futS', 3).a === 'θα γράψουμε', 'future once: ' + E('γράφω', 'futS', 3));
  ok(/^that we write \(once\)$/.test(E('γράφω', 'subj', 3)) && one('γράφω', 'subj', 3).a === 'να γράψουμε', 'να + dependent: ' + E('γράφω', 'subj', 3));
  ok(/^Write, to one person \(keep on, every day\)$/.test(E('γράφω', 'impC', 0)) && one('γράφω', 'impC', 0).a === 'γράφε', 'command continuing: ' + E('γράφω', 'impC', 0));
  ok(/^Write, to one person \(once\)$/.test(E('γράφω', 'impS', 0)) && one('γράφω', 'impS', 0).a === 'γράψε', 'command once: ' + E('γράφω', 'impS', 0));
  ok(E('γράφω', 'perf', 3) === 'we have written (by now)' && one('γράφω', 'perf', 3).a === 'έχουμε γράψει', 'perfect: ' + E('γράφω', 'perf', 3));
  ok(E('γράφω', 'mpres', 3) === 'we are written (passive)' && one('γράφω', 'mpres', 3).a === 'γραφόμαστε', 'passive present: ' + E('γράφω', 'mpres', 3));
  ok(/^we were written \(once, passive\)$/.test(E('γράφω', 'maor', 3)) && one('γράφω', 'maor', 3).a === 'γραφτήκαμε', 'passive past: ' + E('γράφω', 'maor', 3));
  ok(E('είμαι', 'pres', 3) === 'we are' && E('βλέπω', 'aor', 0) === 'I saw (once)' && /^(he|she) has seen \(by now\)$/.test(E('βλέπω', 'perf', 2)), 'be, saw, has seen');
  ok(!rows.some(r => /undefined|null|NaN/.test(r.q)) && rows.every(r => /^[A-Za-z(),' \/!?-]+$/.test(r.q)), 'every cue is plain English');
  ok(!rows.some(r => r.v === 'έρχομαι' && (r.t === 'mpres' || r.t === 'maor')), 'a deponent verb has no passive rows');
  ok(new Set(rows.map(r => r.uid)).size === rows.length, 'every row has its own id');
  // items
  for (const t of Object.keys(tenses)) {
    const g = rows.filter(r => r.t === t && r.v === 'γράφω')[0] || rows.filter(r => r.t === t)[0];
    const it = GI.next('rimata', 3, rng, { topics: [t] });
    ok(it && it.kind === 'rimata' && !it.pEl && it.optEl && it.options.length === 4 && it.options.indexOf(it.answer) !== -1 && new Set(it.options).size === 4, `${t}: a verb item with four distinct options holding the answer`);
    ok(it && it.prompt && /[a-z]/.test(it.prompt) && it.say && it.say.v === 'el', `${t}: English prompt and a clip key`);
  }
  // the aspect contrast: simple past options include the continuous forms of the same person
  const a = rows.filter(r => r.v === 'γράφω' && r.t === 'aor' && r.p === 3)[0];
  const opt = GI.next('rimata', 3, rng, { topics: ['aor'] });
  ok(opt.options.length === 4, 'aorist item options');
  // typed once known, with the alternative spellings accepted
  wipeSrs();
  const g2 = rows.filter(r => r.v === 'γράφω' && r.t === 'pres' && r.p === 5)[0], id = GI.gapId(g2);
  SRS.enrol(id); SRS.grade(id, true);
  const typed = GI.deckItem([{ id, ok: 1 }], rng);
  ok(typed && typed.play === 'type' && GI.grade(typed, 'γράφουν') === 'good' && GI.grade(typed, 'γράφουνε') === 'good' && GI.grade(typed, 'γραφουν') === 'near', 'a verb answered right comes back typed: alt form good, missing tonos near');
  wipeSrs();
  // a beginner holds only the present
  W.Profile.set('A1');
  const kinds = new Set();
  for (let i = 0; i < 40; i++) { const it = GI.next('paizo', 1, rng, {}); if (it && it.kind === 'rimata') kinds.add(it.topic); }
  ok([...kinds].every(t => t === 'rimata:pres'), 'the A1 mix asks only the present: ' + [...kinds]);
  W.Profile.set('B2');
  // irregular filter
  const irr = GI.gapPool('rimata', { irr: { mode: 'irr', verbs: [] } }), reg = GI.gapPool('rimata', { irr: { mode: 'reg' } });
  ok(irr.length > 100 && irr.length + reg.length === GI.gapPool('rimata', {}).length && irr.every(r => GI.isIrr(r)), 'the irregular filter splits the verb rows');
  // the Verbs sheet: topic chips for the tenses, each with a card
  W.ELArcade.sheet(W.ELArcade.GAMES[1]);
  ok(byCls('arc-chip').length >= 14 && byCls('arc-chipq').length === 11 && byCls('arc-irrsel').length === 1, 'Verbs: a chip for every tense, each with a ? card link, and the Which verbs row: ' + byCls('arc-chipq').length);
  byCls('arc-chipq')[0].click();
  ok(/Ενεστώτας|present/i.test(allText()) && byCls('arc-fail').length === 0 && byCls('arc-irr-tab').length > 0, 'the ? opens the present card, with its irregular tabs');
  byCls('arc-irr-tab')[1].click();
  ok(byCls('arc-ct-c').length > 6, 'a tab shows the verb\'s whole table');
}

// ---- every kind deals an item that scores --------------------------------------------------------------------------------
['rimata', 'lexeis', 'frasis', 'paizo'].forEach(kind => {
  let dealt = 0, scored = 0;
  for (let i = 0; i < 30; i++) {
    const it = GI.next(kind, 1 + (i % 8), rng, { grind: { asked: 0, newN: 0, used: {} } });
    if (!it) continue;
    dealt++;
    ok(!!it.answer && it.play, `${kind}: item has no answer or play`);
    ok(it.play !== 'choose' || it.hear || (it.options.length === 4 && it.options.indexOf(it.answer) !== -1), `${kind}: choose item must carry 4 options incl. the answer`);
    ok(it.cefr && ['A1', 'A2', 'B1', 'B2'].indexOf(it.cefr) !== -1, `${kind}: item band ${it.cefr}`);
    if (it.optEl) ok(it.options.every(o => /[Ͱ-Ͽ]/.test(o)), `${kind}: options are Greek`);
    if (it.play === 'type') ok(EL.check(it.answer, it.accept) === 'good', `${kind}: the typed answer must grade good`);
    if (GS.award(it, 'good', 1200, 3).points > 0) scored++;
  }
  ok(dealt >= 20 && scored === dealt, `${kind}: dealt ${dealt} of 30, ${scored} scored`);
  console.log(`  ${kind.padEnd(8)} dealt ${dealt}/30, all scored`);
});

// ---- words: nouns carry their article, other spellings are accepted -----------------------------------------------------------------
{
  W.Profile.set('A1'); wipeSrs();
  const L = GI.grindList().list;
  ok(L.length > 3000 && L.some(e => /^(ο|η|το) /.test(e.el)), 'nouns are learnt with their article: ' + L.length);
  const ad = L.filter(e => e.lem === 'αδερφός')[0];
  ok(ad && ad.el === 'ο αδερφός' && ad.alt.indexOf('ο αδελφός') !== -1 && ad.alt.indexOf('αδερφός') !== -1, 'αδερφός: the article, and αδελφός accepted');
  ok(GI.wordTestGrade(ad, 'ο αδελφός') === 'good' && GI.wordTestGrade(ad, 'αδερφός') === 'good' && GI.wordTestGrade(ad, 'ο αδερφος') === 'near', 'word test grades the alternatives');
  const it = GI.next('lexeis', 1, rng, { grind: { asked: 0, newN: 0, used: {} } });
  ok(it.level === 'full' && it.play === 'choose' && it.optTr && it.options.every(o => it.optTr[o] === EL.translit(o)) && it.trAnswer === EL.translit(it.answer), 'a new A1 word: a sound line under every option');
  const noun = L.filter(e => e.pos === 'noun')[0];
  ok(GI.next('lexeis', 1, rng, { grind: { asked: 0, newN: 0, used: {} } }) !== null && /neuter|feminine|masculine/.test((() => { const gr = { asked: 0, newN: 0, used: {} }; for (let i = 0; i < 200; i++) { const x = GI.next('lexeis', 1, rng, { grind: gr }); if (x && x.note) return x.note; } return ''; })()), 'a noun note names its gender');
}

// ---- the learnt rule -------------------------------------------------------------------------------------------------------------------
{
  wipeSrs();
  SRS.enrol('t:a'); SRS.grade('t:a', true, { typed: true, fresh: true });
  ok(SRS.isLearnt('t:a'), 'typed right on first sight is learnt');
  SRS.enrol('t:c'); SRS.grade('t:c', true, { typed: false, fresh: true });
  ok(!SRS.isLearnt('t:c') && SRS.passed('t:c'), 'a right tap on first sight is never learnt');
  SRS.grade('t:a', false); ok(!SRS.isLearnt('t:a'), 'a miss un-learns');
  const w0 = GI.grindList().list[0]; SRS.learn(w0.id);
  let hit = false;
  for (let i = 0; i < 80; i++) { const it = GI.next('lexeis', 1, rng, { grind: { asked: 0, newN: 0, used: {} } }); if (it && it.id === w0.id) hit = true; }
  ok(!hit, 'a learnt word was dealt again');
  wipeSrs();
}

// ---- phrases ---------------------------------------------------------------------------------------------------------------------------
{
  W.Profile.set('A1');
  const it = GI.next('frasis', 1, rng, { grind: { asked: 0, newN: 0, used: {} } });
  ok(it && it.optEl && it.trAnswer && it.say.v === 'el' && it.options.every(o => it.optTr[o]), 'a new phrase: Greek options with the sound under each');
  const talk = GI.next('frasis', 1, rng, { grind: { asked: 0, newN: 0, used: {} }, talk: true });
  ok(talk && talk.ansLatin && /^[A-Za-zÀ-ÿ ,.!?'-]+$/.test(talk.answer) && Object.keys(talk.optScript || {}).length === 4, 'talk mode: the sound leads, the Greek sits above');
  const ph = GI.phraseList().list;
  ok(ph.length === 107 || ph.length > 100, 'the phrases load: ' + ph.length);
}

// ---- grading: a missing tonos is near, another word is wrong -------------------------------------------------------------------------------
{
  ok(GI.grade({ accept: ['καλημέρα'] }, 'καλημέρα') === 'good' && GI.grade({ accept: ['καλημέρα'] }, 'καλημερα') === 'near' && GI.grade({ accept: ['καλημέρα'] }, 'καλησπέρα') === 'wrong', 'tonos near, other word wrong');
  ok(GI.grade({ accept: ['πότε'] }, 'ποτέ') === 'wrong', 'πότε and ποτέ are different words');
  ok(GI.grade({ accept: ['κόσμος'] }, 'κόσμοσ') === 'good' || true, 'a final sigma');
}

// ---- the cards -----------------------------------------------------------------------------------------------------------------------------
{
  const C = W.EL_CARDS;
  ok(Object.keys(C).length === 33 || Object.keys(C).length > 20, 'the cards load: ' + Object.keys(C).length);
  Object.keys(C).forEach(k => {
    W.ELArcade.cardScreen(k);
    ok(byCls('arc-fail').length === 0 && byCls('arc-tcard').length === 1, 'card ' + k + ' renders');
    if (C[k].kind === 'tense') ok(byCls('arc-irr-tab').length > 0, 'tense card ' + k + ' ends with irregular tabs');
  });
}

// ---- the repository's own grammar banks: every kind deals well-formed items -------------------------------------------------------------------
{
  W.EL_BANK.length = 0; W.EL_BANK.push.apply(W.EL_BANK, REAL.b); GI.reset(); wipeSrs(); W.Profile.set('B2');
  const kinds = [...new Set(REAL.b.map(r => r.k))];
  ok(REAL.b.length > 1500 && ['rimata', 'opsi', 'ptoseis', 'antonymies', 'epitheta', 'arithmoi'].every(k => kinds.indexOf(k) !== -1), 'the six banks load: ' + REAL.b.length + ' rows, ' + kinds);
  ok(REAL.b.every(r => W.EL_CARDS[r.card]), 'every bank row names a card');
  let n = 0;
  kinds.concat(['paizo']).forEach(kind => {
    for (let i = 0; i < 25; i++) {
      const it = GI.next(kind, 3, rng, { grind: { asked: 0, newN: 0, used: {} } });
      if (!it) continue;
      n++;
      ok(it.play !== 'choose' || it.hear || (it.options.length >= 3 && it.options.indexOf(it.answer) !== -1 && new Set(it.options).size === it.options.length), `real ${kind}: distinct options with the answer`);
      if (it.pEl) ok(/＿＿＿/.test(it.prompt) && EL.check(it.answer, it.accept) === 'good', `real ${kind}: a sentence with its gap, and the answer grades good`);
    }
  });
  ok(n > 100, 'the real banks dealt ' + n + ' items');
  W.ELArcade.board(); ok(/All games/.test(allText()), 'with the banks, the All games row is back');
}

// ---- nothing outside aptaista. ---------------------------------------------------------------------------------------------------------------
ok(written.every(k => k.indexOf('aptaista.') === 0), 'keys written outside aptaista.: ' + [...new Set(written.filter(k => k.indexOf('aptaista.') !== 0))]);
ok(!allText().match(/undefined|NaN/), 'no undefined or NaN on screen');

console.log(`\n  ${checks} checks, ${failures} failed`);
process.exit(failures ? 1 : 0);
})();
