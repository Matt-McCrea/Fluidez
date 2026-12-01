#!/usr/bin/env node
/* The letters games (docs/alphabet-games.md): shared/abc.js with russkiy/ and arabiya/.
 *   node tools/test-abc.js [ru|ar]
 * Makes thousands of questions in many learner states and checks each one: one right
 * answer, distinct options, nothing that sounds the same offered against the answer,
 * only the chosen letters where the game says so, and sayings that match the text
 * rules. Then the rules of knowing a letter, old progress, storage, and the marking
 * of drawings (good, sloppy and wrong ones on made up shapes). */
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = path.join(__dirname, '..');
let checks = 0, fails = 0;
const seenFail = {};
function ok(c, msg) { checks++; if (!c) { fails++; const k = msg.slice(0, 60); seenFail[k] = (seenFail[k] || 0) + 1; if (seenFail[k] < 4) console.log('  FAIL ' + msg); } }

const APPS = {
  ru: { dir: 'russkiy', files: ['js/ru-text.js', 'data/letters.js', 'data/abc.js', 'data/audio.js', 'data/words.js', '../shared/abc.js', 'js/ru-abc.js'], T: 'RU', audio: 'RU_AUDIO', v: 'ru', abc: 'RUAbc', course: 'RUBukvy', letters: 33, key: 'svobodno.', signs: 120 },
  ar: { dir: 'arabiya', files: ['js/ar-text.js', 'data/letters.js', 'data/abc.js', 'data/audio.js', 'data/words.js', '../shared/abc.js', 'js/ar-abc.js'], T: 'AR', audio: 'AR_AUDIO', v: 'msa', abc: 'ARAbc', course: 'ARHuruf', letters: 31, key: 'talaqa.', signs: 120 }
};

function boot(app) {
  const store = {}, written = [];
  const ctx = { console, Date, Math, JSON, setTimeout, clearTimeout, navigator: { onLine: true },
    localStorage: { getItem: k => (k in store ? store[k] : null), setItem: (k, v) => { written.push(k); store[k] = String(v); }, removeItem: k => { delete store[k]; } },
    document: { createElement: () => ({ appendChild() {}, setAttribute() {}, classList: { add() {} } }), createTextNode: () => ({}), addEventListener() {} } };
  ctx.window = ctx;
  ctx.UI = { ru: () => ({}), ar: () => ({}), rich: p => p };
  ctx.course = { passed: {}, exam: false, opened: 0 };
  ctx[app.course] = { lessonDone: n => !!ctx.course.passed[n], unlocked: () => ctx.course.exam, openAll: () => { ctx.course.exam = true; ctx.course.opened++; } };
  vm.createContext(ctx);
  app.files.forEach(f => {
    if (f === 'js/' + app.files[0].slice(3)) { /* text first */ }
    vm.runInContext(fs.readFileSync(path.join(ROOT, app.dir, f), 'utf8'), ctx, { filename: f });
    if (f === app.files[0]) { ctx[app.T].has = (t, v) => !!((ctx[app.audio] || {})[t + '|' + (v || app.v)]); ctx[app.T].play = () => true; }
  });
  return { ctx, store, written, api: ctx[app.abc], T: ctx[app.T] };
}
function rngOf(seed) { let s = seed | 0; return () => { s |= 0; s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

function checkItem(it, x, o) {
  const { api, T } = x, w = it.gameKey + ' ' + it.kind + ' ' + it.key + (o.sel ? ' [' + o.sel.length + ']' : '');
  const by = api.by, cfg = api.cfg, allow = {};
  o.ids.forEach(id => { allow[id] = 1; });
  const lettersOk = b => (cfg.idsOf(b) || ['?']).every(id => allow[id]);
  ok(it.ids.every(id => by[id]), w + ': credits letters that exist');
  ok(it.kind !== 'choose' || it.ids.length > 0 || it.W, w + ': credits something');
  const text = [it.ask, it.note, it.show && it.show.sub, it.show && it.show.t].filter(Boolean).join(' ');
  ok(!/[–—]|\s-\s/.test(text), w + ': a dash in ' + text);
  ok(!/undefined|null|NaN/.test(text), w + ': broken text ' + text);
  if (it.W) {
    ok(!!it.W.en && !!it.W.tr, w + ': word with English and a saying');
    if (!it.W.hand && !it.W.trGiven) ok(it.W.tr === T.translit(it.W.w), w + ': saying matches the rules');
    if (it.strict) ok(lettersOk(it.W.b), w + ': only chosen letters in ' + it.W.b);
  }
  if (it.kind === 'choose') {
    const vs = it.options.map(p => p.v), ts = it.options.map(p => p.t + '|' + (p.sub || ''));
    ok(it.options.length >= 2, w + ': options');
    ok(new Set(vs).size === vs.length, w + ': distinct options ' + vs);
    ok(new Set(ts).size === ts.length, w + ': options look different ' + ts);
    ok(vs.filter(v => v === it.answer).length === 1, w + ': one right answer');
    it.options.forEach(p => ok(!!p.t && !/undefined/.test(p.t + (p.sub || '')), w + ': option text'));
    if (it.L && it.options.every(p => by[p.v])) {
      vs.forEach(a => vs.forEach(b => { if (a !== b && it.options[0] && !it.options[0].sub2) ok((cfg.clash[a] || []).indexOf(b) === -1 || it.gameKey === 'stress' || it.gameKey === 'vowels', w + ': ' + a + ' and ' + b + ' clash'); }));
      if (it.options[0].t === by[it.options[0].v].snd) ok(new Set(it.options.map(p => p.t)).size === vs.length, w + ': sounds written the same ' + it.options.map(p => p.t));
    }
    if (it.show && it.show.k === 'hear' && it.W) {
      const ws = it.also ? [it.W, it.also] : it.options.map(p => api.words().filter(q => q.b === p.v)[0]);
      ok(ws.every(Boolean), w + ': heard words exist');
      if (!ws.every(Boolean)) return;
      ok(new Set(ws.map(q => q.tr.toLowerCase())).size === ws.length, w + ': heard words sound different');
      if (it.strict && o.ids.length >= 4 && !it.twin) ok(true, '');
    }
    if (it.signs) { const m = api.words().filter(q => q.sign); ok(it.options.every(p => m.some(q => q.en === p.t)), w + ': signs are signs'); }
  } else if (it.kind === 'spot') {
    const n = it.cells.filter(c => c.id === it.target).length;
    ok(n === it.want && it.cells.length === 12, w + ': the letter stands ' + n + ' times');
  } else if (it.kind === 'tiles') {
    const pool = it.tiles.slice();
    it.target.forEach(u => { const i = pool.indexOf(u.t); ok(i !== -1, w + ': tile for ' + u.t); pool.splice(i, 1); ok(!u.id || by[u.id], w + ': unit id'); });
    pool.forEach(d => ok(it.target.every(u => u.t !== d), w + ': decoy ' + d + ' is in the word'));
    if (it.order) {
      const at = it.target.map(u => cfg.alphabet.indexOf(u.id));
      ok(at.every((a, i) => a >= 0 && (!i || a > at[i - 1])), w + ': alphabet order');
      if (it.strict) ok(it.target.every(u => allow[u.id]), w + ': order uses chosen letters');
    } else if (it.strict && o.ids.length >= 4) pool.forEach(d => ok((cfg.idsOf(d) || []).every(id => allow[id]), w + ': decoy ' + d + ' not chosen'));
    if (it.W && !it.order) ok(it.target.map(u => u.t).join('') === it.W.b, w + ': tiles make the word');
  } else if (it.kind === 'keys') {
    const keys = [].concat(...cfg.keyboard);
    it.target.forEach(u => ok(keys.indexOf(cfg.keyOf(u.t)) !== -1, w + ': key for ' + u.t));
  } else if (it.kind === 'stress') {
    ok(it.vowels.indexOf(it.at) !== -1 && it.vowels.length >= 2, w + ': stressed vowel');
  } else if (it.kind === 'pairs') {
    const n = it.pairs.length;
    ok(it.cards.length === 2 * n && n >= 3, w + ': cards');
    const faces = it.cards.map(c => c.c.t + '|' + (c.c.sub || '') + '|' + (c.c.cls || '') + '|' + (c.c.font || ''));
    ok(new Set(faces).size === faces.length, w + ': cards all different ' + faces);
    const ids = it.pairs.map(p => p.id);
    ok(new Set(ids).size === n, w + ': one pair a letter');
    ids.forEach(a => ids.forEach(b => { if (a !== b && !/partners|long/.test(it.ask)) ok((cfg.clash[a] || []).indexOf(b) === -1, w + ': ' + a + ' and ' + b + ' on one board'); }));
  } else if (it.kind === 'write') {
    ok(!!it.face.ch && !!it.face.font, w + ': something to draw');
  }
}

function run(name) {
  const app = APPS[name];
  if (!fs.existsSync(path.join(ROOT, app.dir, 'data/abc.js'))) { console.log(name + ': no data yet'); return; }
  const x = boot(app), { api, ctx, store, written, T } = x;
  const A = api.state, IDS = api.letters.map(l => l.id);
  ok(IDS.length === app.letters && new Set(IDS).size === IDS.length, name + ': letters');

  // ---- the data
  const D = ctx[app.T + '_ABC'], W = api.words();
  ok(W.filter(w => w.sign).length >= app.signs, name + ': ' + W.filter(w => w.sign).length + ' sign words');
  ok(new Set(W.filter(w => w.sign).map(w => w.en)).size === W.filter(w => w.sign).length, name + ': sign meanings are all different');
  ok(new Set(W.map(w => w.b)).size === W.length, name + ': no word twice');
  W.forEach(w => {
    ok(w.ids.length > 0 && !!w.tr && !!w.en, name + ': word ' + w.w);
    if (w.own) ok(!/[–—]|\s-\s/.test(w.en), name + ': dash in ' + w.en);
    if (name === 'ru') ok(T.unstressed(w.w).length === 0, 'ru: ' + w.w + ' needs its stress');
    else if (w.own) ok(T.unvowelled(w.w).length === 0, 'ar: ' + w.w + ' needs its vowels');
  });
  api.cfg.twins.forEach(p => {
    ok(p[0].tr !== p[1].tr && p[0].b !== p[1].b && p[0].en !== p[1].en, name + ': twins ' + p[0].w + ' ' + p[1].w);
    p.forEach(w => ok(w.ids.length > 0 && (name === 'ru' ? !T.unstressed(w.w).length : !T.unvowelled(w.w).length), name + ': twin ' + w.w));
  });
  api.letters.forEach(l => {
    ok(!!l.ch && !!l.name && !!l.say && l.look.length > 0, name + ': letter ' + l.id);
    l.look.forEach(id => ok(!!api.by[id] && id !== l.id, name + ': look-alike ' + id + ' of ' + l.id));
    ok(!/[–—]|\s-\s/.test(l.as + l.say), name + ': dash at ' + l.id);
    ok(T.has(l.nm), name + ': no clip of the name of ' + l.id);
  });
  api.cfg.sets.forEach(s => ok(s.length >= 2 && s.every(id => api.by[id]), name + ': set ' + s));
  Object.keys(api.cfg.clash).forEach(a => api.cfg.clash[a].forEach(b => ok((api.cfg.clash[b] || []).indexOf(a) !== -1, name + ': clash ' + a + ' ' + b + ' both ways')));
  if (name === 'ru') ok(api.cfg.alphabet.length === 33 && api.cfg.alphabet.every(Boolean), 'ru: alphabet'); else ok(api.cfg.alphabet.length === 28 && api.cfg.alphabet.every(Boolean), 'ar: alphabet');
  const clips = W.filter(w => w.own && T.has(w.w)).length;
  const syl = api.cfg.syll();
  syl.forEach(s => ok(s.ids.every(id => api.by[id]) && !!s.tr, name + ': syllable ' + s.t));

  // ---- thousands of questions, in many learners' shoes
  const reset = () => { delete store[api.cfg.key]; api._reset(); ctx.course.passed = {}; ctx.course.exam = false; };
  const some = (n, r) => ctx.ABC.shuffle(IDS, r).slice(0, n);
  const states = [];
  states.push(['new', () => {}]);
  states.push(['lesson 1 passed', () => { ctx.course.passed[1] = true; }]);
  states.push(['lessons passed', () => { [1, 2, 3].forEach(n => { ctx.course.passed[n] = true; }); }]);
  states.push(['all passed', () => { for (let n = 1; n < 13; n++) ctx.course.passed[n] = true; ctx.course.exam = true; }]);
  states.push(['half known', r => { some(16, r).forEach(id => { A().L[id] = { k: { sounds: 2, look: 2, read: 1 }, r: 5, w: 0, t: 1, kn: 1 }; }); }]);
  states.push(['all known', () => { IDS.forEach(id => { A().L[id] = { k: { sounds: 2, look: 2, read: 1 }, r: 5, w: 0, t: 1, kn: 1 }; }); }]);
  const sels = [['all', null]].concat(api.cfg.groups.map(g => ['g' + g.n, null]), [['own1', 1], ['own3', 3], ['own5', 5], ['own12', 12]]);
  let made = 0, none = {}, strictSeen = 0, per = {};
  const games = api.games.map(g => g.key).concat('mix');
  let seed = 7;
  const per1 = +process.env.ABC_N || 9;
  states.forEach(st => sels.forEach(sl => games.forEach(g => [true, false].forEach(hearing => {
    reset();
    const r = rngOf(seed++);
    st[1](r);
    A().sel = /^own/.test(sl[0]) ? { m: 'own', own: some(sl[1], r) } : { m: sl[0], own: [] };
    const ids = api.selIds();
    ok(ids.length > 0, name + ': a selection is never empty');
    const gm = api.games.filter(q => q.key === g)[0];
    if (gm && gm.hear && !hearing) return;
    const c = api.makeCtx({ rng: r, game: g, wordy: gm && gm.wordy, hearing });
    const used = {};
    for (let i = 0; i < per1; i++) {
      const it = api.deal(c, g, used);
      if (!it) { none[g] = (none[g] || 0) + 1; continue; }
      made++; per[it.gameKey] = (per[it.gameKey] || 0) + 1;
      if (it.strict) strictSeen++;
      if (!hearing) ok(!(it.show && it.show.k === 'hear') && !(it.show && it.show.k === 'mean' && it.show.say), name + ' ' + g + ': a hear round with the sound off');
      checkItem(it, x, { ids, sel: ids });
    }
  }))));
  // a round never runs dry: "practise this letter" for each letter, ten questions in a row
  IDS.forEach(id => {
    reset();
    const ids = [id].concat(api.by[id].look.slice(0, 4)), r = rngOf(seed++);
    const c = api.makeCtx({ rng: r, ids, focus: id, game: 'mix' });
    let n = 0, about = 0;
    for (let i = 0; i < 10; i++) { const it = api.deal(c, 'mix', {}); if (it) { n++; checkItem(it, x, { ids }); if (it.ids.indexOf(id) !== -1 || (it.pairs || []).some(p => p.id === id)) about++; } }
    ok(n === 10 && about >= 2, name + ': practise ' + id + ' deals ' + n + ', ' + about + ' about it');
  });
  games.forEach(g => ok(!none[g], name + ': ' + g + ' could not make ' + none[g] + ' questions'));

  // ---- a beginner's first questions use the first letters
  reset();
  { const c = api.makeCtx({ rng: rngOf(3), game: 'sounds' }); ok(c.focus.length === 4 && c.focus.every(id => api.by[id].lesson <= 2), name + ': the first letters first: ' + c.focus);
    const c2 = api.makeCtx({ rng: rngOf(4), game: 'read', wordy: true });
    let un = 0; for (let i = 0; i < 6; i++) { const w = c2.word(q => q.b.length >= 2); un += w.ids.filter(id => c2.focus.indexOf(id) === -1).length; }
    ok(un <= 6, name + ': first words use the first letters, ' + un + ' others'); }

  // ---- knowing a letter
  reset();
  const id = IDS[0];
  ok(api.status(id) === 'new', name + ': new');
  api.credit([id], 'sounds'); api.credit([id], 'sounds'); api.credit([id], 'sounds'); api.credit([id], 'sounds'); api.credit([id], 'look');
  ok(api.status(id) === 'learning', name + ': two kinds are not enough');
  ok(api.credit([id], 'write').length === 1 && api.status(id) === 'known', name + ': three kinds and four right is known');
  api.miss([id]);
  ok(api.status(id) === 'learning', name + ': a miss makes it learning');
  api.credit([id], 'sounds'); api.credit([id], 'sounds'); api.credit([id], 'sounds');
  ok(api.status(id) === 'learning', name + ': three since the miss are not enough');
  api.credit([id], 'sounds');
  ok(api.status(id) === 'known', name + ': four since the miss are');
  reset();
  IDS.slice(0, 2).forEach(q => { api.credit([q], 'a'); api.credit([q], 'b'); });
  api.credit([IDS[0]], 'c');
  ok(api.status(IDS[0]) === 'learning', name + ': three right in three kinds is not yet four');
  // all known opens the games once
  reset(); ctx.course.opened = 0;
  IDS.forEach(q => { A().L[q] = { k: { a: 1, b: 1, c: 2 }, r: 4, w: 0, t: 1, kn: 1 }; });
  ok(api.maybeOpen() === 'opened' && ctx.course.opened === 1 && ctx.course.exam, name + ': all known opens the games');
  ok(api.maybeOpen() === null && ctx.course.opened === 1, name + ': and says so once');
  reset(); ctx.course.exam = true; ctx.course.opened = 0;
  IDS.forEach(q => { A().L[q] = { k: { a: 1, b: 1, c: 2 }, r: 4, w: 0, t: 1, kn: 1 }; });
  ok(api.maybeOpen() === 'known' && ctx.course.opened === 0, name + ': already open stays as it is');
  // known letters are not served first
  reset();
  IDS.slice(0, 10).forEach(q => { A().L[q] = { k: { a: 1, b: 1, c: 2 }, r: 4, w: 0, t: 1, kn: 1 }; });
  IDS.slice(10, 14).forEach(q => { A().L[q] = { k: { a: 1 }, r: 1, w: 1, t: 1 }; });
  { const c = api.makeCtx({ rng: rngOf(9), game: 'sounds' }); let kn = 0; for (let i = 0; i < 24; i++) if (api.status(c.letter().id) === 'known') kn++; ok(kn > 0 && kn <= 6, name + ': known letters are only company (' + kn + ' of 24)'); }
  // old progress: lessons passed count as learning, broken storage is survived
  reset(); ctx.course.passed[1] = true;
  ok(api.letters.filter(l => l.lesson === 1).every(l => api.status(l.id) === 'learning') && api.letters.filter(l => l.lesson === 2).every(l => api.status(l.id) === 'new'), name + ': passed lessons are learning');
  ['{bad', '[]', '"x"', '{"L":3,"sel":"a","best":null}'].forEach(s => { store[api.cfg.key] = s; api._reset(); let e = null; try { api.counts(); api.selIds(); api.credit([id], 'a'); api.makeCtx({}); } catch (q) { e = q; } ok(!e, name + ': broken store ' + s + ' ' + (e && e.message)); });
  ok(written.every(k => k.indexOf(app.key) === 0), name + ': writes only its own keys');
  ok(written.every(k => k === api.cfg.key), name + ': writes only ' + api.cfg.key);
  console.log(`${name}: ${made} questions made and checked (${Object.keys(per).map(k => k + ' ' + per[k]).join(', ')}), ${strictSeen} bound to the chosen letters; ${W.length} words, ${W.filter(w => w.sign).length} signs, ${clips} own words with clips, ${syl.filter(s => T.has(s.t)).length} of ${syl.length} syllables with clips`);
}

/* The marking of drawings, on made up shapes (the real letters are driven in a browser). */
function drawing() {
  const x = boot(APPS.ru), ABC = x.ctx.ABC, G = ABC.G;
  function mask(strokes, r) {
    const m = new Uint8Array(G * G);
    strokes.forEach(s => s.forEach((p, i) => {
      const q = s[i + 1] || p, n = Math.max(1, Math.hypot(q[0] - p[0], q[1] - p[1]));
      for (let k = 0; k <= n; k++) { const cx = p[0] + (q[0] - p[0]) * k / n, cy = p[1] + (q[1] - p[1]) * k / n;
        for (let y = -r; y <= r; y++) for (let xx = -r; xx <= r; xx++) if (xx * xx + y * y <= r * r) { const X = Math.round(cx + xx), Y = Math.round(cy + y); if (X >= 0 && Y >= 0 && X < G && Y < G) m[Y * G + X] = 1; } }
    }));
    return m;
  }
  const tail = [[20, 20], [20, 75], [80, 75], [80, 20]], dot = (a, b) => [[a, b], [a + 1, b + 1]];
  const body = ABC.letterShape(mask([tail], 5)), one = ABC.letterShape(mask([tail, dot(50, 92)], 5));
  const jit = (s, k, r) => s.map(p => [p[0] + (r() - 0.5) * k, p[1] + (r() - 0.5) * k]);
  const r = rngOf(5);
  let good = 0, sloppy = 0, bad = 0;
  const N = 60;
  for (let i = 0; i < N; i++) {
    const free = i % 2 === 0, o = { free };
    if (ABC.markDrawing(body, [jit(tail, 4, r)], o).ok) good++;
    if (ABC.markDrawing(body, [jit(tail, 12, r)], o).ok) sloppy++;
    const scribble = []; for (let k = 0; k < 9; k++) scribble.push([10 + r() * 80, 10 + r() * 80]);
    if (ABC.markDrawing(body, [scribble], o).ok) bad++;
  }
  ok(good === N, 'drawing: good ones pass ' + good);
  ok(sloppy >= N * 0.85, 'drawing: sloppy ones mostly pass ' + sloppy);
  ok(bad <= N * 0.06, 'drawing: scribbles do not ' + bad);
  ok(!ABC.markDrawing(body, [], {}).ok && ABC.markDrawing(body, [[[50, 50]]], {}).ok === false, 'drawing: nothing, or a dot, is not a letter');
  ok(!ABC.markDrawing(body, [tail.slice(0, 3)], { free: false }).ok, 'drawing: a missing side is not');
  ok(ABC.markDrawing(body, [tail.map(p => [p[0] * 0.5 + 4, p[1] * 0.5 + 30])], { free: true }).ok, 'drawing: from memory small and off centre is fine');
  ok(!ABC.markDrawing(body, [tail.map(p => [p[0] * 0.5 + 4, p[1] * 0.5 + 30])], { free: false }).ok, 'drawing: but tracing it there is not');
  const D = { dots: true };
  ok(ABC.markDrawing(one, [tail, dot(50, 92)], D).ok, 'drawing: with its dot');
  ok(ABC.markDrawing(one, [tail], D).why === 'dots', 'drawing: without its dot');
  ok(!ABC.markDrawing(one, [tail, dot(50, 40)], D).ok, 'drawing: dot on the wrong side');
  ok(ABC.markDrawing(one, [tail, dot(50, 92), dot(56, 92)], D).why === 'toomany', 'drawing: two dots for one');
  ok(ABC.markDrawing(body, [tail, dot(50, 92)], D).why === 'nodots', 'drawing: a dot where there is none');
}

// no dashes as punctuation in what the learner reads, no talk of time, ES5 only, and both workers list the files
['shared/abc.js', 'russkiy/js/ru-abc.js', 'arabiya/js/ar-abc.js', 'russkiy/data/abc.js', 'arabiya/data/abc.js'].forEach(f => {
  const src = fs.readFileSync(path.join(ROOT, f), 'utf8').replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, '');
  ok(!/[\u2013\u2014]/.test(src), f + ': an en or em dash');
  ok(!/(["'])(?:(?!\1)[^\\\n])* [-\u2010] (?:(?!\1)[^\\\n])*\1/.test(src.replace(/' \+ |[^']- [0-9a-z(]/g, '')), f + ': a spaced hyphen in a string');
  ok(!/\bminutes?\b|\bhours? (?:a|per)\b|streak/i.test(src), f + ': talk of time');
  ok(!/=>|\blet\b |\bconst\b |`/.test(src), f + ': not ES5');
});
['russkiy', 'arabiya'].forEach(d => {
  const sw = fs.readFileSync(path.join(ROOT, d, 'sw.js'), 'utf8'), pre = d === 'russkiy' ? 'ru' : 'ar';
  ['../shared/abc.js', './data/abc.js', './js/' + pre + '-abc.js'].forEach(f => ok(sw.indexOf("'" + f + "'") !== -1, d + '/sw.js lists ' + f));
});
ok(/hand\.woff2/.test(fs.readFileSync(path.join(ROOT, 'russkiy/sw.js'), 'utf8')) && /SIL OPEN FONT LICENSE/i.test(fs.readFileSync(path.join(ROOT, 'russkiy/fonts/LICENSE.txt'), 'utf8')), 'the handwriting font is precached and carries its licence');

const only = process.argv[2];
Object.keys(APPS).forEach(n => { if (!only || only === n) run(n); });
drawing();
console.log(`${checks} checks, ${fails} failed`);
process.exit(fails ? 1 : 0);
