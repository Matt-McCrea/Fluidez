#!/usr/bin/env node
/* test-memory.js: the memory of the six phone apps, driven without a screen.
 *   node tools/test-memory.js [es|ga|fr|nl|ru|ar ...]
 * 1  js/srs.js of each app: same-day rights, early rights, misses, timeouts, learnt, old records, every item ends.
 * 2  shared/hoy.js on the real packs for 60 days: never asked under 5% at a lesson and two rounds a day, misses back the
 *    next day, nothing finished asked again, and every question ends; of the questions asked first 60% or more what
 *    the lessons teach (not words), every lesson taken in asked within three rounds, no answer standing in another
 *    question of its round; a whole unit taken in at once, one round on days 0, 1, 3 and 8: every lesson asked; at a lesson and four rounds a day for 120 days most are
 *    finished; late right answers get credit while the queue is long, a choice takes three days; the card shows no number above 30.
 * 3  the packs: at most 12 questions, at most 4 words, the rest what the lesson teaches; no choice that asks for English;
 *    one question one card (no word or line given by two lessons).
 * 4  js/gameround.js and the items of each app for 60 days of real rounds: relearning, slots, nothing learnt dealt.
 * 5  desk/core: the review is offered whenever questions of lessons are due, and a full list of mistakes keeps what waits. */
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = path.join(__dirname, '..'), DAY = 864e5;
let checks = 0, fails = 0;
function ok(c, m) { checks++; if (!c) { fails++; if (fails < 60) console.error('  FAIL ' + m); } }
const APPS = {
  es: { dir: 'juegos', js: 'js', items: 'GameItems', packs: 'data', ns: 'fluidez.', words: 'sword', gap: 'sgram', mix: 'smix', verbs: 'sverb' },
  ga: { dir: 'gaeilge', items: 'GAItems', packs: 'gaeilge/data', ns: 'liofa.', words: 'focail', gap: 'seimhiu', mix: 'imir', verbs: 'briathra' },
  fr: { dir: 'francais', items: 'FRItems', packs: 'francais/data', ns: 'couramment.', words: 'mots', mix: 'jouer', verbs: 'vb' },
  nl: { dir: 'nederlands', items: 'NLItems', packs: 'nederlands/data', ns: 'vlot.', words: 'woorden', mix: 'speel', verbs: 'ww' },
  ru: { dir: 'russkiy', items: 'RUItems', packs: 'russkiy/data', ns: 'svobodno.', words: 'slova', mix: 'igrat', verbs: 'glagoly' },
  ar: { dir: 'arabiya', items: 'ARItems', packs: 'arabiya/data', ns: 'talaqa.', words: 'kalimat', mix: 'imir', verbs: 'afal' }
};
const want = process.argv.slice(2).filter(a => APPS[a]);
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
function world(lang, opt) {
  const A = APPS[lang], clock = { t: new Date(2026, 11, 7, 10).getTime() }, store = (opt && opt.store) || {}, q = [];
  class D2 extends Date { constructor(...a) { if (a.length) super(...a); else super(clock.t); } static now() { return clock.t; } }
  const rnd = rngOf(opt && opt.seed || 7), M = {}; Object.getOwnPropertyNames(Math).forEach(k => { M[k] = Math[k]; }); M.random = rnd;
  const doc = { documentElement: new El('html'), body: new El('body'), head: null, visibilityState: 'visible', createElement: t => new El(t), createElementNS: (n, t) => new El(t),
    createTextNode: s => { const n = new El('#'); n._t = String(s); return n; }, addEventListener() {}, removeEventListener() {}, getElementById: () => new El('div'), querySelector: () => null, querySelectorAll: () => [] };
  const sb = { Date: D2, Math: M, console, document: doc, location: { search: '', hash: '', pathname: '/' }, navigator: { language: 'en', userAgent: '' }, setTimeout: f => { q.push(f); return q.length; }, clearTimeout() {}, setInterval() {}, clearInterval() {},
    requestAnimationFrame: () => 0, cancelAnimationFrame() {}, addEventListener() {}, removeEventListener() {}, matchMedia: () => ({ matches: false, addEventListener() {} }),
    localStorage: { getItem: k => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); }, removeItem: k => { delete store[k]; }, get length() { return Object.keys(store).length; }, key: i => Object.keys(store)[i] } };
  sb.window = sb; sb.self = sb; sb.globalThis = sb; vm.createContext(sb);
  const load = f => vm.runInContext(fs.readFileSync(f, 'utf8'), sb, { filename: f });
  if (opt && opt.srsOnly) load(path.join(ROOT, (A.js || A.dir + '/js') + '/srs.js'));
  else {
    const html = fs.readFileSync(path.join(ROOT, A.dir, 'index.html'), 'utf8');
    // the progress checks are left out, but not js/lev-check.js: it judges every typed answer of Ṭalāqa's Ammani track
    [...html.matchAll(/<script[^>]*src="([^"]+)"/g)].map(m => m[1]).filter(s => !/arcade|convo|audio|speak|voice|backup|perf|tensecheck|(?<!lev)-check|-abc|shared\/abc|huruf|bukvy|lib\.bundle|cards|data\/abc/.test(s))
      .forEach(s => { try { load(path.join(ROOT, A.dir, s)); } catch (e) { if (/gameround|items|srs|hoy/.test(s)) throw e; } });
    ['RU', 'AR'].forEach(k => { if (sb[k] && !sb[k].has) sb[k].has = () => false; });      // the audio scripts are not loaded
  }
  return { sb, store, clock, A, S: sb.SRS, GI: sb[A.items], rnd, flush() { let n = 0; while (q.length && n++ < 500) q.shift()(); }, next(d) { clock.t += (d || 1) * DAY; } };
}

/* ---- 1. the scheduler ------------------------------------------------------ */
langs.forEach(lang => {
  const w = world(lang, { srsOnly: true }), S = w.S, st = id => S.state(id), n = lang + ': ';
  const t = () => S.today();
  S.enrol('a'); for (let i = 0; i < 10; i++) S.grade('a', true, { fresh: false });
  ok(st('a').box === 1 && st('a').due === t() + 1, n + 'ten rights in one sitting moved it to box ' + st('a').box + ', ' + (st('a').due - t()) + ' days');
  let gaps = [];
  for (let i = 0; i < 6; i++) { const g = st('a').due - t(); gaps.push(g); w.next(g); S.grade('a', true); }
  ok(gaps.join() === '1,2,4,8,16,32', n + 'waited for rights climb: ' + gaps);
  const due = st('a').due, box = st('a').box; w.next(5); S.grade('a', true);
  ok(st('a').due === due && st('a').box === box, n + 'an early right moved it');
  w.next(1); S.grade('a', false);
  ok(st('a').box === box - 3 && st('a').due === t() + 1 && st('a').lapses === 1 && st('a').consecMiss === 1, n + 'a miss on box ' + box + ': ' + JSON.stringify(st('a')));
  S.grade('a', true); ok(st('a').due === t() + 1 && st('a').box === box - 3, n + 'a miss then a right the same day is not due tomorrow');
  S.grade('a', false); S.grade('a', false); ok(st('a').box === box - 3 && st('a').due === t() + 1, n + 'more misses on one day cost more boxes');
  const w2 = world(lang, { srsOnly: true }), S2 = w2.S;
  S2.enrol('b'); S2.grade('b', true); w2.next(1); S2.grade('b', true); const b0 = S2.state('b').box; w2.next(2); S2.grade('b', false, { unsure: true });
  ok(S2.state('b').lapses === 0 && S2.state('b').due === S2.today() + 1 && S2.state('b').box === Math.max(0, b0 - 3), n + 'a timeout is due tomorrow without a lapse');
  // known on the board: r1, r2
  S2.enrol('c'); S2.grade('c', true); ok(S2.state('c').r1 === S2.today() && !S2.state('c').r2, n + 'first right day');
  S2.grade('c', true); ok(!S2.state('c').r2, n + 'the same day again is not a second day'); w2.next(1); S2.grade('c', true); ok(S2.state('c').r2 === 1, n + 'second right day');
  // learnt: typed first sight, 180 days, un-learnt by a miss; an old record keeps everything
  S2.grade('d', true, { typed: true }); ok(S2.isLearnt('d'), n + 'typed right at first sight'); S2.grade('d', false); ok(!S2.isLearnt('d') && S2.state('d').due === S2.today() + 1, n + 'a learnt item missed');
  const old = { box: 7, due: S2.today() + 3, reps: 8, lapses: 0, consecCorrect: 8, consecMiss: 0, leech: false, passed: true, last: S2.today() - 61 };
  const w3 = world(lang, { srsOnly: true, store: { [APPS[lang].ns + 'srs']: JSON.stringify({ o: old, l: Object.assign({}, old, { learnt: true, learntAt: 9 }), z: { box: 0, due: 1 }, lee: { box: 0, due: 5, reps: 9, lapses: 7, leech: true, last: 2 } }) } });
  ok(w3.S.isLearnt('l') && !w3.S.isDue('l'), n + 'old learnt record'); ok(w3.S.state('o').box === 7 && w3.S.state('o').due === old.due && w3.S.state('o').last === old.last, n + 'old record kept');
  w3.next(3); w3.S.grade('o', true); ok(w3.S.state('o').box === 8 && w3.S.state('o').r2 === 1, n + 'an old right record counts as known on its next right'); w3.S.grade('z', true); ok(w3.S.state('z').due === w3.S.today() + 1, n + 'a bare old record');
  // late credit: a right answer after a wait longer than the next steps earns them; on time, and after a miss, nothing changes
  const w5 = world(lang, { srsOnly: true }), S5 = w5.S; S5.enrol('f'); S5.grade('f', true, { fresh: false }); w5.next(1); S5.grade('f', true); w5.next(21); S5.grade('f', true);
  ok(S5.state('f').box === 5 && S5.state('f').due === S5.today() + 16, n + 'right after 21 days on the 2 day step: ' + JSON.stringify(S5.state('f')));
  w5.next(300); S5.grade('f', false); ok(S5.state('f').box === 2 && S5.state('f').due === S5.today() + 1, n + 'a late miss'); w5.next(1); S5.grade('f', true); ok(S5.state('f').box === 3, n + 'a right on time after a miss: box ' + S5.state('f').box);
  S5.enrol('g'); w5.next(40); S5.grade('g', true, { fresh: false }); ok(S5.state('g').box === 1, n + 'a first answer long after it was enrolled earned the wait');
  if (lang === 'es') {   // without the bundle the migration runs once: a leech's day is not pushed at every load
    const d1 = JSON.parse(w3.store['fluidez.srs']).lee.due, w4 = world('es', { srsOnly: true, store: w3.store }); w4.clock.t = w3.clock.t + 60 * DAY;
    w4.S.state('lee'); ok(JSON.parse(w3.store['fluidez.srs']).lee.due === d1 && w4.S.isDue('lee'), 'es: a leech never comes due in Juegos'); ok(JSON.parse(w3.store['fluidez.srs']).o.r2 === 1, 'es: r2 survives a load');
  }
  // every item ends: always right on its day, and one right nine times in ten
  const ends = (p, seed) => { const x = world(lang, { srsOnly: true }), r = rngOf(seed); let d = 0; x.S.enrol('e'); while (!x.S.isLearnt('e') && d < 20000) { const g = Math.max(0, x.S.state('e').due - x.S.today()); d += g; x.next(g); x.S.grade('e', r() < p); } return d; };
  ok(ends(1, 1) < 500, n + 'always right, learnt after ' + ends(1, 1) + ' days');
  const ds = [1, 2, 3, 4, 5, 6, 7, 8, 9].map(i => ends(0.9, i)).sort((a, b) => a - b); ok(ds[8] < 20000, n + 'nine in ten right never ends: ' + ds);
});

/* ---- 2. Today, 60 days ------------------------------------------------------ */
/* Ṭalāqa's Ammani track has its own packs (data/packs-lev.js, PRACTICE_PACKS_LEV, Hoy lang lev): sections 2 and 3 run them beside packs.js */
const PACKSETS = lang => lang === 'ar' ? [['packs.js', 'PRACTICE_PACKS', '', 'ar'], ['packs-lev.js', 'PRACTICE_PACKS_LEV', ' lev', 'lev']] : [['packs.js', 'PRACTICE_PACKS', '', lang]];
function today60(lang, perDay, rounds, p, seed, len, ps) {
  ps = ps || PACKSETS(lang)[0];
  let now = new Date(2026, 11, 7, 10).getTime(); const store = {}, r = rngOf(seed);
  class D2 extends Date { constructor(...a) { if (a.length) super(...a); else super(now); } static now() { return now; } }
  const M = {}; Object.getOwnPropertyNames(Math).forEach(k => { M[k] = Math[k]; }); M.random = rngOf(seed + 1);
  const c = { Date: D2, Math: M, console, addEventListener() {}, localStorage: { getItem: k => k in store ? store[k] : null, setItem: (k, v) => { store[k] = String(v); } } };
  c.window = c; vm.createContext(c);
  vm.runInContext(fs.readFileSync(path.join(ROOT, APPS[lang].packs, ps[0]), 'utf8'), c);
  vm.runInContext(fs.readFileSync(path.join(ROOT, 'shared/hoy.js'), 'utf8'), c);
  const H = c.Hoy.init({ ns: 'x.', lang: ps[3], packsVar: ps[1], check: () => 'good' }); H.load(() => {}); const T = H._t;
  const all = []; c[ps[1]].chapters.forEach(ch => ch.lessons.forEach(l => { if (l.items.length) all.push(l.id); }));
  const asked = {}; const firstOn = {}, second = [], regAt = {}, firstRound = {}; let nRound = 0, firstN = 0, firstS = 0, clashes = 0; let idx = 0, missNext = 0, missN = 0, finAsked = 0, moved = 0, due0 = {}, days = 0, left = 1;
  const day = () => Math.floor((now - new Date(now).getTimezoneOffset() * 60000) / DAY);
  const play = () => {
    const rows = T.buildRound(), t = day(), back = [];
    rows.forEach((row, i) => rows.slice(i + 1).forEach(o => { if (T.clash(row, o)) { clashes++; if (clashes < 3) console.error('   clash', JSON.stringify([row.it.q, row.it.x || row.it.a, o.it.q, o.it.x || o.it.a])); } }));
    nRound++;
    rows.forEach(row => {
      if (!asked[row.key]) { firstN++; if (!row.it.v) firstS++; }
      if (firstRound[row.e.id] == null) firstRound[row.e.id] = nRound;
      const rec0 = T.state().items[row.key], typed = T.isTyped(row, T.optionsFor(row)), good = r() < p;
      if (T.finished(row.key)) finAsked++;
      if (rec0 && rec0.last === t && good) { const d = rec0.due; T.answered(row, 'good', typed); if (T.state().items[row.key].due !== d) moved++; }
      else T.answered(row, good ? 'good' : 'wrong', typed);
      asked[row.key] = (asked[row.key] || 0) + 1;
      if (firstOn[row.key] == null) firstOn[row.key] = t; else if (firstOn[row.key] >= 0 && t > firstOn[row.key]) { second.push(t - firstOn[row.key]); firstOn[row.key] = -1; }
      if (due0[row.key] === t) { missNext++; delete due0[row.key]; }
      if (!good) { if (T.state().items[row.key].due !== t + 1) moved++; back.push(row); due0[row.key] = t + 1; missN++; }
    });
    back.forEach(row => { const d = T.state().items[row.key].due; T.answered(row, 'good', false, true); if (T.state().items[row.key].due !== d) moved++; });
    return rows.length;
  };
  const doDay = n => { for (let k = 0; k < n; k++) { const w = T.waiting(); if (k && !w.n) break; if (!play()) break; } };
  for (; days < (len || 60); days++) {
    for (let k = 0; k < perDay && idx < all.length; k++) { T.setPosition(T.byId(all[idx++])); if (perDay === 1 || k === perDay - 1) T.takeIn(H.position()); }
    Object.keys(T.state().lessons).forEach(id => { if (regAt[id] == null) regAt[id] = nRound + 1; });
    doDay(rounds); now += DAY;
  }
  let tot = 0, never = 0; const items = () => { const o = []; Object.keys(T.state().lessons).forEach(id => { const e = T.byId(id); e && e.lesson.items.forEach(it => o.push(T.itemKey(e, it))); }); return [...new Set(o)]; };
  items().forEach(k => { tot++; if (!asked[k]) never++; });
  if (len) { const l = items(); second.sort((a, b) => a - b); return { fin: l.filter(k => T.finished(k)).length / l.length, wait: T.waiting().n, second: second[second.length >> 1] }; }
  let extra = 0; while (left && extra < 1500) { doDay(rounds); now += DAY; extra++; left = items().filter(k => !T.finished(k)).length; }
  const slow = Object.keys(regAt).filter(id => T.byId(id).lesson.items.length && regAt[id] + 2 < nRound && !(firstRound[id] <= regAt[id] + 2));
  return { slow, share: firstS / firstN, clashes, lessons: Object.keys(T.state().lessons).length, tot, never: never / tot, missOk: missNext / Math.max(1, missN), finAsked, moved, left, extra };
}
langs.forEach(lang => PACKSETS(lang).forEach(ps => {
  [[1, 2], [3, 12]].forEach(([perDay, rounds]) => {
    if (perDay * 60 > 200 && lang === 'es' && perDay === 1) return;
    const o = today60(lang, perDay, rounds, 0.8, 11, 0, ps), n = `${lang}${ps[2]}, ${perDay} lessons and up to ${rounds} rounds a day: `;
    console.log(n + `${o.lessons} lessons, ${o.tot} questions, never asked ${(100 * o.never).toFixed(1)}%, misses asked the next day ${(100 * o.missOk).toFixed(0)}%, all finished ${o.extra} days after the last`);
    ok(o.never < 0.05, n + 'never asked ' + o.never); ok(o.missOk > 0.97, n + 'misses not asked the next day ' + o.missOk);
    ok(!o.finAsked, n + 'finished questions asked: ' + o.finAsked);
    console.log(n + `asked first: ${(100 * o.share).toFixed(0)}% what the lessons teach, lessons not asked within three rounds ${o.slow.length}`);
    ok(o.share >= 0.6, n + 'of the questions asked first, what the lessons teach: ' + o.share); ok(!o.slow.length, n + 'lessons not asked within three rounds of being taken in: ' + o.slow.slice(0, 5));
    ok(!o.clashes, n + 'questions whose answer stands in another of the round: ' + o.clashes); ok(!o.moved, n + 'days that should not move moved: ' + o.moved); ok(o.left === 0, n + 'questions that never end: ' + o.left);
  });
}));

langs.forEach(lang => {      // one lesson and four rounds a day for 120 days, 80%: the queue does not only grow
  if (lang !== 'es' && lang !== 'ga') return;
  const ds = [3, 4, 5].map(seed => today60(lang, 1, 4, 0.8, seed, 120)), m = f => ds.reduce((a, x) => a + f(x), 0) / 3, n = lang + ', one lesson and four rounds a day, 120 days: ';
  console.log(n + `finished ${(100 * m(x => x.fin)).toFixed(0)}%, waiting ${m(x => x.wait).toFixed(0)}, second asking after ${m(x => x.second).toFixed(1)} days`);
  ok(m(x => x.fin) > 0.6, n + 'finished ' + m(x => x.fin)); ok(m(x => x.second) <= 10, n + 'second asking after ' + m(x => x.second)); ok(m(x => x.wait) < 350, n + 'waiting ' + m(x => x.wait));
});

/* a whole unit taken in at once (the desk done, then the phone opened from the last lesson's code): one round on days 0, 1, 3, 8 */
langs.forEach(lang => PACKSETS(lang).forEach(ps => {
  let now = new Date(2026, 11, 7, 10).getTime(); const store = {}, r = rngOf(17);
  class D2 extends Date { constructor(...a) { if (a.length) super(...a); else super(now); } static now() { return now; } }
  const M = {}; Object.getOwnPropertyNames(Math).forEach(k => { M[k] = Math[k]; }); M.random = rngOf(18);
  const c = { Date: D2, Math: M, console, addEventListener() {}, localStorage: { getItem: k => k in store ? store[k] : null, setItem: (k, v) => { store[k] = String(v); } } };
  c.window = c; vm.createContext(c);
  vm.runInContext(fs.readFileSync(path.join(ROOT, APPS[lang].packs, ps[0]), 'utf8'), c); vm.runInContext(fs.readFileSync(path.join(ROOT, 'shared/hoy.js'), 'utf8'), c);
  let units = 0, missed = [], qs = 0, sq = 0; const start = now;
  c[ps[1]].chapters.forEach((ch, ci) => {
    const H = c.Hoy.init({ ns: 'u' + ci + '.', lang: ps[3], packsVar: ps[1], check: () => 'good' }); H.load(() => {}); const T = H._t, seen = {}; now = start;
    const last = ch.lessons[ch.lessons.length - 1]; T.setPosition(T.byId(last.id)); T.takeIn(H.position()); units++;
    [0, 1, 2, 5].forEach(d => { now += d * DAY; T.buildRound().forEach(row => { qs++; if (!row.it.v) sq++; seen[row.e.id] = 1; T.answered(row, r() < 0.8 ? 'good' : 'wrong', T.isTyped(row, T.optionsFor(row))); }); });
    ch.lessons.forEach(l => { if (l.items.length && !seen[l.id]) missed.push(l.id); });
  });
  const nm = lang + ps[2];
  console.log(`${nm}, a unit at once, ${units} units, rounds on days 0, 1, 3, 8: ${(100 * sq / qs).toFixed(0)}% what the lessons teach, lessons never asked ${missed.length}`);
  ok(!missed.length, nm + ': a unit at once, lessons not asked in four rounds: ' + missed.slice(0, 6)); ok(sq / qs >= 0.6, nm + ': a unit at once, what the lessons teach ' + sq / qs);
}));

/* ---- 3. the packs ----------------------------------------------------------- */
langs.forEach(lang => PACKSETS(lang).forEach(ps => {
  const c = {}; c.window = c; vm.createContext(c); vm.runInContext(fs.readFileSync(path.join(ROOT, APPS[lang].packs, ps[0]), 'utf8'), c);
  const L = lang + ps[2], once = {}, bareW = t => String(t).normalize('NFC').toLowerCase().replace(/[\u0300\u0301]/g, '').replace(/\s*\([^)]*\)/g, '').replace(/[.…!?¿¡]/g, '').replace(/^(el|la|los|las|un|una|le|les|l'|une|de|het|een|an|na)\s+/, '').trim();
  c[ps[1]].chapters.forEach(ch => ch.lessons.forEach(l => {
    ok(l.items.length <= 12, L + ' ' + l.id + ': ' + l.items.length + ' questions');
    ok(l.items.filter(i => i.v).length <= 4, L + ' ' + l.id + ': more than four words');
    ok(l.items.length < 8 || l.items.filter(i => !i.v).length >= l.items.length / 2, L + ' ' + l.id + ': more words than what the lesson teaches');
    ok(!l.items[0] || !l.items[0].v, L + ' ' + l.id + ': a word first');
    l.items.forEach(i => { const k = i.k === 'type' && String(i.x).split(/\s+/).length <= 3 && !/:/.test(i.q) ? 'w:' + bareW(i.x) : i.k + ':' + i.q + '|' + (i.x || i.a); ok(!once[k] || once[k] === l.id, L + ' ' + l.id + ': given by ' + once[k] + ' too: ' + k); once[k] = once[k] || l.id; });
    l.items.forEach(i => {
      const a = String(i.x || i.a);
      if (i.k === 'choose') ok((lang !== 'ru' || /[а-яё]/i.test(a)) && (lang !== 'ar' || /[ء-ي]/.test(a)) && !/(?<!\p{L})(the|you|she|they|because|someone|doesn't|isn't|don't)(?!\p{L})/iu.test(a), L + ' ' + l.id + ': a choice asks for English: ' + i.q + ' => ' + a);
      ok(!/\((m|f|n|pl)\)/.test(a), L + ' ' + l.id + ': a noun with its tail: ' + a);
    });
  }));
  if (lang === 'es' || lang === 'ga') ok(c.PRACTICE_PACKS.chapters.some(ch => ch.lessons.some(l => (l.w || []).length)), lang + ': no words of lessons');
}));

/* ---- 4. real rounds, 60 days -------------------------------------------------- */
/* Ṭalāqa has two tracks (js/ar-track.js): Ammani, the default, and Standard, chosen in Settings (talaqa.prefs track 'msa') */
langs.flatMap(lang => lang === 'ar' ? [[lang, 'lev'], [lang, 'msa']] : [[lang, '']]).forEach(([lang, track]) => {
  const w = world(lang, { seed: 5, store: track === 'msa' ? { 'talaqa.prefs': JSON.stringify({ track: 'msa' }) } : {} }), { sb, A, GI, S } = w, r = rngOf(3), n = lang + (track ? ' ' + track : '') + ': ';
  if (sb.Profile && sb.Profile.set) sb.Profile.set('A1');
  let cur = null; const lim = sb.GameScore.limitFor; sb.GameScore.limitFor = it => { cur = it; return lim(it); };
  const host = new El('div');
  const stat = { asked: 0, retry: 0, misses: 0, learntDealt: 0, late: [], moved: 0, missLater: 0, follow: 0, sentMiss: 0 };
  function round(kind, count, p, extra) {
    host.children = []; let over = false, guard = 0, main = 0, seq = [];
    sb.GameRound.run(host, Object.assign({ key: kind + ':t', title: kind, kind, hue: '#000', count, duration: null, tapFirst: true, onExit() {}, onFinish() { over = true; return null; } }, extra || {}));
    while (!over && guard++ < 120) {
      const it = cur; if (!it) break; cur = null;
      const st0 = it.id ? JSON.parse(JSON.stringify(S.state(it.id) || null)) : null, td = S.today();
      if (st0 && st0.learnt) stat.learntDealt++;
      if (!it.retry) { main++; stat.asked++; if (st0 && st0.reps > 0 && st0.due <= td) stat.late.push(td - st0.due); } else { stat.retry++; ok(it.play !== 'type' || !it.options, n + 'a word comes back typed in the round'); }
      const good = it.retry ? true : r() < p;
      seq.push({ it, good });
      answer(it, good);
      const st1 = it.id ? S.state(it.id) : null;
      if (it.id && st1) {
        if (!good) { stat.misses++; if (GI.isSentence(it)) stat.sentMiss++; if (!(st1.due === td + 1 || (st1.leech && st1.due === td + 3))) { stat.missLater++; if (stat.missLater < 4) console.error('  ', JSON.stringify([it.id, st0, st1])); } }
        else if (st0 && st0.reps > 0 && st0.last === td && !st1.learnt && st1.due !== Math.max(st0.due, td + 1)) stat.moved++;
      }
      w.flush();
      if (!over && !cur) { const go = host.all(x => x.className === 'g-continue')[0]; if (go) { go.click(); w.flush(); } }
    }
    ok(over, n + kind + ': the round did not end'); ok(main <= count, n + kind + ': ' + main + ' counted questions of ' + count);
    return seq;
  }
  function answer(it, good) {
    if (it.find) { host.all(x => x.className.indexOf('g-tok') === 0)[it.find.at].click(); if (!host.all(x => x.className.indexOf('g-opt') === 0 && x.tagName === 'button').length && it.play !== 'type') return; }
    if (it.play === 'choose') {
      const bs = host.all(x => /^g-opt( |$)/.test(x.className)), txt = o => String(o && o.text != null ? o.text : o), ans = it.options.map(txt).indexOf(txt(it.answer));
      const i = good ? ans : (ans + 1) % bs.length; if (!bs[i]) throw new Error(lang + ' no option ' + it.kind + ' ' + it.prompt); bs[i].click(); return;
    }
    if (it.play === 'build') { const chips = host.all(x => /^g-chip/.test(x.className) && x.parentNode.className === 'g-bank'); const ws = good ? it.words : it.words.slice().reverse(); const used = []; ws.forEach(x => { const c = chips.filter(b => b.textContent === x && used.indexOf(b) < 0)[0]; if (c) { used.push(c); c.click(); } }); if (!good && it.words.join() === ws.join()) throw new Error('palindrome'); return; }
    const inp = host.all(x => x.tagName === 'input')[0]; inp.value = good ? it.answer : 'zzzz'; inp.fire('input'); inp.fire('keydown', { key: 'Enter' });
  }
  // relearning inside one round: the word four questions later, outside the count
  { const seq = round(A.words, 10, 0.5), mi = seq.findIndex(x => !x.good), id = seq[mi].it.id, back = seq.findIndex((x, i) => i > mi && x.it.retry && x.it.id === id);
    ok(back > mi && (back === mi + 4 || back >= 10 || back > mi + 4), n + 'a missed word did not come back: ' + mi + ' ' + back);
    ok(seq.filter(x => x.it.retry).length === seq.filter(x => !x.good).length, n + 'not every miss came back once'); }
  for (let d = 0; d < 60; d++) {
    round(A.words, 10, 0.8); round(A.words, 10, 0.8);
    round(A.verbs, 10, 0.8); round(A.gap || A.verbs, 10, 0.8, lang === 'es' ? { tile: 'serestar' } : {});
    if (d % 3 === 0) round(A.mix, 10, 0.8);
    w.next();
  }
  ok(stat.learntDealt === 0, n + 'learnt items dealt: ' + stat.learntDealt); ok(stat.moved === 0, n + 'same-day rights that moved a day: ' + stat.moved);
  ok(stat.missLater === 0, n + 'misses not due the next day: ' + stat.missLater);
  const l = stat.late.sort((a, b) => a - b), med = l[l.length >> 1], s = JSON.parse(w.store[A.ns + 'srs']);
  const over = Object.keys(s).filter(k => s[k] && !s[k].learnt && s[k].reps > 0 && s[k].due < S.today() - 14 && !/^[vpw]:/.test(k)).length;
  console.log(`${n}60 days, ${stat.asked} questions, ${stat.retry} once more, ${stat.misses} misses, due ones served ${l.length}, median ${med} days late, sentences over 14 days late ${over}`);
  ok(med <= 3, n + 'due items served a median of ' + med + ' days late'); ok(l.length > stat.asked * 0.25, n + 'few due items served: ' + l.length);
});

/* ---- 5. the desk's review ------------------------------------------------------ */
(async () => {
  const store = {}, c = { console, setTimeout, Promise, Intl, TextEncoder, TextDecoder, location: { hash: '#/' }, addEventListener() {}, NodeFilter: { SHOW_TEXT: 4 }, localStorage: { getItem: k => k in store ? store[k] : null, setItem: (k, v) => { store[k] = String(v); }, removeItem: k => { delete store[k]; } },
    document: { addEventListener() {}, createElement: t => new El(t), createTextNode: x => { const n = new El('#'); n._t = String(x); return n; }, getElementById: () => null, documentElement: { style: {}, dataset: {} }, body: {} } };
  c.window = c; vm.createContext(c); ['core', 'tag', 'lesson', 'review', 'home'].forEach(f => vm.runInContext(fs.readFileSync(path.join(ROOT, 'desk/core/' + f + '.js'), 'utf8'), c, { filename: f }));
  const D = c.Desk; let T = Date.UTC(2026, 11, 1, 12); D.now = () => T;
  D.lang = { code: 'ga', bcp: 'ga-IE', dir: 'ltr', name: 'Irish', fold: x => String(x).toLowerCase(), words: t => [...String(t).matchAll(/[\p{L}']+/gu)].map(m => ({ w: m[0] })) };
  c.DESK_COURSE = { chapters: [{ id: 'u1', band: 'A1', n: 1, title: 'x', lessons: [{ id: 'l1', title: 'x' }, { id: 'l2', title: 'y' }], counts: {}, steps: [] }] };
  const CH = { id: 'u1', lessons: ['l1', 'l2'].map(id => ({ id, sets: [{ kind: 'type', items: [1, 2, 3].map(i => ({ en: 'q' + i + id, x: 'a' + i })) }] })), test: [] };
  D.loaded = () => [CH]; D.loadChapter = () => Promise.resolve(CH);
  /* a page of the review, as far as the store sees it: nothing found is kept as 'rv/none' by the screen */
  const page = async () => { const its = await D.review.build(); D.update('ans', {}, a => { if (its.length) { delete a['rv/none']; a['rv/asked'] = { d: D.day(), k: Object.assign({}, (a['rv/asked'] || {}).d === D.day() ? a['rv/asked'].k : {}) }; its.forEach(q => { a['rv/asked'].k[q.k] = 1; }); } else a['rv/none'] = { d: D.day() }; }); its.forEach(q => D.reviewed(q.rk, true)); return its.length; };
  ok(!D.review.lessonsDue(), 'desk: a review before any lesson'); D.done('u1', 'lesson', 'l1'); ok(!D.review.lessonsDue(), 'desk: a lesson of today asked today');
  T += DAY; ok(D.review.lessonsDue() && !D.review.mistakes().length, 'desk: no review the day after for a learner without mistakes');
  ok(await page() === 3 && await page() === 0 && !D.review.lessonsDue(), 'desk: still offered when the day is done');
  T += DAY; ok(await page() === 0 && !D.review.lessonsDue(), 'desk: offered with nothing to ask'); T += DAY; ok(!D.review.lessonsDue(), 'desk: offered between one day and seven');
  T += 4 * DAY; ok(D.review.lessonsDue() && await page() === 3, 'desk: not offered at seven days'); ok(await page() === 0, 'desk: right at two reviews'); T += 40 * DAY; ok(await page() === 0 && !D.review.lessonsDue(), 'desk: asked for ever');
  D.done('u1', 'lesson', 'l2'); T += DAY; ok(D.review.lessonsDue(), 'desk: a new lesson is not offered after a day');
  const rv = fs.readFileSync(path.join(ROOT, 'desk/core/review.js'), 'utf8'), hm = fs.readFileSync(path.join(ROOT, 'desk/core/home.js'), 'utf8');
  ok(/if \(items\.length\) delete a\['rv\/none'\]; else a\['rv\/none'\] = \{ d: D\.day\(\) \}/.test(rv), 'desk: the page does not keep that nothing was found'); ok(/review\.lessonsDue\(\)/.test(hm), 'desk: Home does not ask whether lessons are due');
  /* a full list: what still waits stays, the newest put right goes first */
  const E = (i, fixed) => Object.assign({ ref: 'u1/l/0#' + i, q: 'q' + i, x: 'a', kind: 'type', item: { en: 'q' + i, x: 'a' }, ts: 1e6 - i }, fixed ? { fixed: 1 } : {});
  let a = D.capErrors(Array.from({ length: 450 }, (_, i) => E(i, i % 4 === 0))); ok(a.length === 400 && a.filter(e => !e.fixed).length === 337 && a.some(e => e.q === 'q448') && !a.some(e => e.q === 'q0'), 'desk: a full list drops what waits: ' + a.length);
  a = D.capErrors(Array.from({ length: 700 }, (_, i) => E(i))); ok(a.length === 700, 'desk: mistakes that wait are dropped under 800'); ok(D.capErrors(Array.from({ length: 900 }, (_, i) => E(i))).length === 800, 'desk: no limit');
  D.set('errs', Array.from({ length: 400 }, (_, i) => E(i, i === 0))); D.error({ ref: 'n', q: 'new', x: 'b', kind: 'type', item: { en: 'new', x: 'b' } }); a = D.get('errs', []); ok(a.length === 400 && a[0].q === 'new' && a.some(e => e.q === 'q399') && !a.some(e => e.q === 'q0'), 'desk: a new mistake on a full list');
console.log('\nChecks run: ' + checks);
if (fails) { console.error(fails + ' failure(s).'); process.exit(1); }
console.log('Memory OK');
})().catch(e => { console.error(e); process.exit(1); });
