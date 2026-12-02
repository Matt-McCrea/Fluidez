#!/usr/bin/env node
/* test-deal.js: what real rounds deal, in the six phone apps, driven without a screen.
 *   node tools/test-deal.js [es|ga|fr|nl|ru|ar ...] [--show]
 * A learner at each level plays ten calm rounds of Verbs, one a day, about three in four right, the misses spread
 * evenly. Asserted: the learner's own level leads the round (the highest level the bank has up to theirs), little
 * comes from two levels below, no tense takes more than three of ten in a round, at most six of ten were asked
 * before and due, a missed word or phrase comes back as its own game asks it, and two misses in a row lower the level by one band. */
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = path.join(__dirname, '..'), DAY = 864e5;
let checks = 0, fails = 0;
function ok(c, m) { checks++; if (!c) { fails++; if (fails < 60) console.error('  FAIL ' + m); } }
const APPS = {
  es: { dir: 'juegos', items: 'GameItems', verbs: 'sverb', words: 'sword', phrases: 'sphrase', levels: ['A2', 'B1', 'B2', 'C1'] },
  ga: { dir: 'gaeilge', items: 'GAItems', verbs: 'briathra', words: 'focail', levels: ['A2', 'B1', 'B2'] },
  fr: { dir: 'francais', items: 'FRItems', verbs: 'vb', words: 'mots', levels: ['A2', 'B1', 'B2'] },
  nl: { dir: 'nederlands', items: 'NLItems', verbs: 'ww', words: 'woorden', levels: ['A2', 'B1', 'B2'] },
  ru: { dir: 'russkiy', items: 'RUItems', verbs: 'glagoly', words: 'slova', levels: ['A2', 'B1', 'B2'] },
  ar: { dir: 'arabiya', items: 'ARItems', verbs: 'afal', words: 'kalimat', levels: ['A2', 'B1'] }
};
const BANDS = ['A1', 'A2', 'B1', 'B2', 'C1'];
const args = process.argv.slice(2), show = args.indexOf('--show') !== -1;
const want = args.filter(a => APPS[a]);
const langs = want.length ? want : Object.keys(APPS);

function rngOf(n) { let s = n | 0; return () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
class El {
  constructor(t) { this.tagName = t; this.children = []; this.className = ''; this._on = {}; this.style = { setProperty() {} }; this.dataset = {}; this._t = ''; this.value = ''; this.attrs = {}; this.classList = { add() {}, remove() {}, toggle() {}, contains() { return false; } }; }
  get firstChild() { return this.children[0] || null; }
  appendChild(n) { n.parentNode = this; this.children.push(n); return n; }
  removeChild(n) { this.children = this.children.filter(c => c !== n); return n; }
  setAttribute(k, v) { this.attrs[k] = v; } getAttribute(k) { return this.attrs[k]; } removeAttribute() {}
  set textContent(v) { this._t = String(v); this.children = []; } get textContent() { return this.children.length ? this.children.map(c => c.textContent).join('') : this._t; }
  set innerHTML(v) { this._t = String(v); this.children = []; }
  addEventListener(e, f) { (this._on[e] = this._on[e] || []).push(f); } removeEventListener() {}
  fire(e, o) { (this._on[e] || []).forEach(f => f(Object.assign({ type: e, preventDefault() {}, stopPropagation() {} }, o))); }
  click() { if (!this.disabled) this.fire('click'); }
  focus() {} blur() {} setSelectionRange() {} querySelector() { return null; } querySelectorAll() { return []; }
  all(p, out) { out = out || []; this.children.forEach(c => { if (p(c)) out.push(c); c.all && c.all(p, out); }); return out; }
}
/* one app's page: its own scripts in its own order, a clock we move, timers we run */
function world(lang, seed) {
  const A = APPS[lang], clock = { t: new Date(2026, 11, 7, 10).getTime() }, store = {}, q = [];
  class D2 extends Date { constructor(...a) { if (a.length) super(...a); else super(clock.t); } static now() { return clock.t; } }
  const M = {}; Object.getOwnPropertyNames(Math).forEach(k => { M[k] = Math[k]; }); M.random = rngOf(seed);
  const doc = { documentElement: new El('html'), body: new El('body'), head: null, visibilityState: 'visible', createElement: t => new El(t), createElementNS: (n, t) => new El(t),
    createTextNode: s => { const n = new El('#'); n._t = String(s); return n; }, addEventListener() {}, removeEventListener() {}, getElementById: () => new El('div'), querySelector: () => null, querySelectorAll: () => [] };
  const sb = { Date: D2, Math: M, console, document: doc, location: { search: '', hash: '', pathname: '/' }, navigator: { language: 'en', userAgent: '' }, setTimeout: f => { q.push(f); return q.length; }, clearTimeout() {}, setInterval() {}, clearInterval() {},
    requestAnimationFrame: () => 0, cancelAnimationFrame() {}, addEventListener() {}, removeEventListener() {}, matchMedia: () => ({ matches: false, addEventListener() {} }),
    localStorage: { getItem: k => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); }, removeItem: k => { delete store[k]; }, get length() { return Object.keys(store).length; }, key: i => Object.keys(store)[i] } };
  sb.window = sb; sb.self = sb; sb.globalThis = sb; vm.createContext(sb);
  const load = f => vm.runInContext(fs.readFileSync(f, 'utf8'), sb, { filename: f });
  const html = fs.readFileSync(path.join(ROOT, A.dir, 'index.html'), 'utf8');
  [...html.matchAll(/<script[^>]*src="([^"]+)"/g)].map(m => m[1]).filter(s => !/arcade|convo|audio|speak|voice|backup|perf|tensecheck|-check|-abc|shared\/abc|huruf|bukvy|lib\.bundle|cards|data\/abc/.test(s))
    .forEach(s => { try { load(path.join(ROOT, A.dir, s)); } catch (e) { if (/gameround|items|srs|hoy|round/.test(s)) throw e; } });
  ['RU', 'AR'].forEach(k => { if (sb[k] && !sb[k].has) sb[k].has = () => false; });
  return { sb, store, clock, A, S: sb.SRS, GI: sb[A.items], flush() { let n = 0; while (q.length && n++ < 500) q.shift()(); }, next(d) { clock.t += (d || 1) * DAY; } };
}

function player(w, seed) {
  const { sb } = w, r = rngOf(seed);
  let cur = null; const lim = sb.GameScore.limitFor; sb.GameScore.limitFor = it => { cur = it; return lim(it); };
  const host = new El('div');
  function answer(it, good) {
    if (it.find) { host.all(x => x.className.indexOf('g-tok') === 0)[it.find.at].click(); if (!host.all(x => x.className.indexOf('g-opt') === 0 && x.tagName === 'button').length && it.play !== 'type') return; }
    if (it.play === 'choose') {
      const bs = host.all(x => /^g-opt( |$)/.test(x.className)), txt = o => String(o && o.text != null ? o.text : o), ans = it.options.map(txt).indexOf(txt(it.answer));
      bs[good ? ans : (ans + 1) % bs.length].click(); return;
    }
    if (it.play === 'build') { const chips = host.all(x => /^g-chip/.test(x.className) && x.parentNode.className === 'g-bank'); const ws = good ? it.words : it.words.slice().reverse(); const used = []; ws.forEach(x => { const c = chips.filter(b => b.textContent === x && used.indexOf(b) < 0)[0]; if (c) { used.push(c); c.click(); } }); return; }
    const inp = host.all(x => x.tagName === 'input')[0]; inp.value = good ? it.answer : 'zzzz'; inp.fire('input'); inp.fire('keydown', { key: 'Enter' });
  }
  /* one round: [{ it, good, old }] of the counted questions; p = share right */
  return function round(kind, p, extra) {
    host.children = []; let over = false, guard = 0; const seq = [];
    sb.GameRound.run(host, Object.assign({ key: kind + ':t', title: kind, kind, hue: '#000', count: 10, duration: null, tapFirst: true, onExit() {}, onFinish() { over = true; return null; } }, extra || {}));
    while (!over && guard++ < 120) {
      const it = cur; if (!it) break; cur = null;
      const st = it.id ? w.S.state(it.id) : null, good = it.retry ? true : r() < p;
      if (!it.retry) seq.push({ it, good, old: !!(st && st.reps > 0 && !st.learnt && st.due <= w.S.today()) });
      answer(it, good);
      w.flush();
      if (!over && !cur) { const go = host.all(x => x.className === 'g-continue')[0]; if (go) { go.click(); w.flush(); } }
    }
    ok(over, w.A.dir + ' ' + kind + ': the round did not end');
    return seq;
  };
}

const topicOf = it => it.tk || it.topic || '';
langs.forEach(lang => {
  const A = APPS[lang];
  A.levels.forEach((lv, li) => {
    const w = world(lang, 11 + li), { sb, GI } = w, n = lang + ' ' + lv + ': ';
    sb.Profile.set(lv);
    const round = player(w, 21 + li);
    const by = [0, 0, 0, 0, 0], tops = []; let all = 0, oldMax = 0, worstTop = '';
    for (let d = 0; d < 10; d++) {
      const seq = round(A.verbs, 0.74);
      const t = {};
      seq.forEach(x => { all++; by[BANDS.indexOf(x.it.cefr)]++; const k = topicOf(x.it); t[k] = (t[k] || 0) + 1; });
      const mx = Math.max(...Object.values(t));
      tops.push(mx); if (mx > 3) worstTop = JSON.stringify(t);
      if (d >= 3) oldMax = Math.max(oldMax, seq.filter(x => x.old).length);
      w.next(d < 5 ? 1 : 7);           // a week apart at the end: much is due
    }
    // the bank's own top: a learner above it is dealt the top
    const pb = Math.min(BANDS.indexOf(lv), Math.max(...GI.bank ? GI.bank(A.verbs).map(g => BANDS.indexOf(g.b)) : [4]));
    const share = b => by[b] / all, at = share(pb), low = by.slice(0, Math.max(0, pb - 1)).reduce((a, b) => a + b, 0) / all;
    if (show) console.log(n + BANDS.map((b, i) => b + ' ' + Math.round(share(i) * 100)).join(' ') + ', most of one tense in a round ' + Math.max(...tops) + ', old at most ' + oldMax);
    // Spanish C1: the bank's C1 sentences are nearly all pluscuamperfecto de subjuntivo, and a tense has three of ten
    ok(at >= (lang === 'es' && lv === 'C1' ? 0.35 : 0.5), n + 'the level leads with ' + Math.round(at * 100) + '% of ' + all + ': ' + by);
    ok(low <= 0.15, n + Math.round(low * 100) + '% two levels below or more: ' + by);
    ok(Math.max(...tops) <= 3, n + 'a tense took more than three of ten: ' + worstTop);
    ok(oldMax <= 6, n + oldMax + ' of ten were due ones');
  });
});

/* two misses in a row lower the level one band, never more (shared/round.js) */
{
  const c = {}; c.window = c; c.document = {}; vm.createContext(c); vm.runInContext(fs.readFileSync(path.join(ROOT, 'shared/round.js'), 'utf8'), c);
  const R = c.Round;
  ok(R.cap({ run: 0, miss: 2, band: 0 }, 2, 0) === 1 && R.cap({ run: 0, miss: 6, band: 0 }, 3, 0) === 2, 'misses in a row take the level down more than one band');
  const rows = [{ b: 0 }, { b: 0 }, { b: 0 }, { b: 0 }, { b: 1 }, { b: 1 }, { b: 2 }], r = rngOf(4), got = [0, 0, 0];
  for (let i = 0; i < 3000; i++) got[R.byLevel(rows, 2, x => x.b, r).b]++;
  ok(got[2] > 1700 && got[0] < 150, 'a pick by level leans to the bigger bank below: ' + got);
  const o = { grind: { topic: { a: 3, b: 2 }, count: 10, pick: false } };
  ok(R.full(o, 'a') && !R.full(o, 'b') && !R.full({ grind: { topic: { a: 3 }, count: 10, pick: true } }, 'a'), 'a topic over three of ten, unless chosen');
}

/* Juegos: a missed word or phrase comes back as Palabras and Frases ask it */
if (langs.indexOf('es') !== -1) {
  const w = world('es', 5), { sb, GI } = w, r = rngOf(9);
  sb.Profile.set('A1');
  const PL = GI.phraseList().list, WL = GI.grindList().list;
  const ph = PL.filter(e => e.n >= 4)[0], ph2 = PL.filter(e => e.alt && e.alt.length && e.n <= 6)[0], wd = WL[5];
  const deck = [{ id: ph.id, es: ph.es, en: ph.en, cefr: 'B1' }];
  const it = GI.deckItem(deck, r, { tapFirst: true });
  ok(it && it.play === 'choose' && it.options.every(o => PL.some(e => e.es === o)), 'es: a missed phrase is tapped among phrases: ' + JSON.stringify(it && it.options));
  ok(it && it.cefr === ph.c, 'es: a missed phrase keeps its own level: ' + (it && it.cefr) + ' for ' + ph.c);
  const s = {}; s[ph2.id] = { reps: 1, box: 1, due: 0, r1: 1, last: 0, consecCorrect: 1, passed: true }; sb.localStorage.setItem('fluidez.srs', JSON.stringify(s));
  const it2 = GI.deckItem([{ id: ph2.id, es: ph2.es, en: ph2.en, cefr: 'B1' }], r, {});
  ok(it2 && it2.play === 'type' && ph2.alt.every(a => it2.accept.indexOf(a) !== -1) && it2.options && it2.options.length === 4, 'es: a missed phrase typed takes what Frases takes, and has its options: ' + JSON.stringify(it2 && [it2.play, it2.accept]));
  const it3 = GI.deckItem([{ id: wd.id, es: wd.es, en: wd.en, cefr: 'B1' }], r, { tapFirst: true });
  ok(it3 && it3.cefr === wd.c && it3.options && it3.options.every(o => WL.some(e => e.es === o)), 'es: a missed word comes back as a word of the list');
  // the commonest words are for beginners
  ok(WL.slice(0, 250).every(e => e.c === 'A1') && WL.slice(250, 800).every(e => e.c === 'A1' || e.c === 'A2'), 'es: a word of the first 800 above A2');
}

console.log('\nChecks run: ' + checks);
if (fails) { console.error(fails + ' failure(s).'); process.exit(1); }
console.log('Deal OK');
