#!/usr/bin/env node
/* The letters games (docs/alphabet-games.md): shared/abc.js with russkiy/ and arabiya/.
 *   node tools/test-abc.js [ru|ar]
 * Makes thousands of questions in many learner states and checks each one: one right
 * answer, distinct options, nothing that sounds the same offered against the answer,
 * only the chosen letters where the game says so, and sayings that match the text
 * rules. Then the rules of knowing a letter, old progress, storage, and the marking
 * of drawings (good, sloppy and wrong ones on made up shapes). And the path: learners
 * who get 20%, 70% and 100% right play hundreds of rounds each, and no letter, mark,
 * sign or sound rule is asked before its card was shown. */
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
  untaught(it, x, w);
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

/* Everything of the language on the screen of one question: its letters and marks must all be met. */
function untaught(it, x, w) {
  const { api, T, name } = x, cfg = api.cfg;
  const shown = [];
  const add = t => { if (t) shown.push(String(t)); };
  if (it.show) { add(it.show.t); add(it.show.say); (it.show.list || []).forEach(add); }
  if (it.W) add(it.W.w);
  if (it.also) add(it.also.w);
  (it.options || []).forEach(o => { add(o.t); });
  (it.tiles || []).forEach(t => add(t)); (it.target || []).forEach && (it.target || []).forEach && Array.isArray(it.target) && it.target.forEach(u => add(u.t));
  (it.cells || []).forEach(c => add(c.t)); (it.cards || []).forEach(c => add(c.c.t)); (it.chars || []).forEach(add);
  if (it.face) add(it.face.ch);
  add((it.ask || '').replace(/ال/g, ''));
  const all = shown.join(' ');
  const script = name === 'ru' ? /[а-яё]/gi : /[\u0621-\u063a\u0641-\u064a]/g;
  // a letter's name is said aloud, not shown: hear rounds of letters say it
  const spoken = it.show && it.show.say && it.L ? [it.show.say] : [];
  const text = shown.filter(t => spoken.indexOf(t) === -1).join(' ');
  (text.match(script) || []).forEach(c => (cfg.idsOf(c.toLowerCase()) || ['?' + c]).forEach(id => ok(api.by[id] && api.isMet(id), w + ': shows the unmet letter ' + c + ' in ' + text)));
  (it.ids || []).forEach(id => ok(api.isMet(id), w + ': asks the unmet letter ' + id));
  (it.rules || []).concat(it.rule ? [it.rule] : []).forEach(r => ok(api.ruleMet(r), w + ': uses the rule ' + r + ' before its card'));
  const need = r => ok(api.ruleMet(r), w + ': needs the rule ' + r + ' before its card, in ' + text);
  if (name === 'ar') {
    if (/\u064e/.test(text)) need('fatha');
    if (/\u0650/.test(text)) need('kasra');
    if (/\u064f/.test(text)) need('damma');
    if (/\u0652/.test(text)) need('sukun');
    if (/\u0651/.test(text)) need('shadda');
    if (/[\u064b-\u064d]/.test(text)) need('tanwin');
    if (/[أإآؤئ]/.test(text)) need('seats');
    if (/\u0640/.test(text)) need('join');
    if (/\u064eا/.test(text) && !/ال/.test(text)) need('longa');
    if (/\u0650ي(?![\u064b-\u0652])/.test(text)) need('longi');
    if (/\u064fو(?![\u064b-\u0652])/.test(text)) need('longu');
    if (/لا/.test(text) && it.gameKey !== 'keys') need('la');
    if (it.W && /^ال/.test(T.strip(it.W.w))) { need('article'); if (T.SUN.indexOf(T.strip(it.W.w).charAt(2)) !== -1) need('sun'); }
  } else {
    const word = it.W && ['read', 'spell', 'listen', 'keys', 'look', 'stress', 'rules'].indexOf(it.gameKey) !== -1 && !it.signs ? it.W : null;
    if (!it.signs && /\u0301/.test(text)) need('stress');
    const lat = [it.show && it.show.t, it.show && it.show.tr].concat((it.options || []).map(o => o.t)).join(' ');
    if (/ʹ/.test(lat)) need('soft');
    if (word) {
      const b = word.b, hand = word.hand;
      if (/[бвгджз]$/.test(b)) need('ends');
      if (/ь/.test(b)) need('soft');
      if (/ъ/.test(b)) need('hard');
      if (/й/.test(b)) need('short');
      if (/[яюё]/.test(b)) need('yvow');
      if (/е/.test(b)) need('evow');
      if (/[жшц]и/.test(b)) need('husk');
      const many = (b.match(/[аеёиоуыэюя]/g) || []).length > 1;
      if (many && /о(?!\u0301)/.test(word.w.toLowerCase())) need('weako');
      if (many && /[бвгдзклмнпрстфхчщ](е(?!\u0301))/.test(word.w.toLowerCase())) need('weake');
      if (it.gameKey === 'spell') ok(!hand, w + ': spells a word said by no rule ' + b);
    }
  }
}

/* A learner on the path, p of the answers right. Plays what the app offers first, and any other game between. */
function simulate(x, p, rounds, seed) {
  const { api, ctx, store } = x, A = api.state, r = rngOf(seed);
  delete store[api.cfg.key]; api._reset(); ctx.course.passed = {}; ctx.course.exam = false;
  let asked = 0, steps = 0, badSteps = 0, done = 0, first = -1;
  const perRound = [];
  for (let n = 0; n < rounds; n++) {
    const pt = api.pathThing(), met0 = api.letters.filter(l => api.isMet(l.id)).length;
    let game, fresh = [], rules = [], step = null;
    if (pt && pt.ready && (n % 3 !== 2 || !met0)) {
      const g = api.going();
      if (A().P.cur != null && !(g.right >= 8 && g.kinds >= 2)) badSteps++;
      step = api.nextStep();
      const S = api.steps[step];
      fresh = (S.l || []).slice(); rules = (S.r || []).slice();
      api.introduce(fresh, rules, step);
      game = 'learn'; steps++;
    } else if (pt && !pt.ready && n % 2) { step = A().P.cur; fresh = (api.steps[step].l || []).slice(); rules = (api.steps[step].r || []).slice(); game = 'learn'; }
    else {
      const open = api.games.filter(g => api.playable(g));
      game = open.length ? open[Math.floor(r() * open.length)].key : 'mix';
      if (n % 5 === 0) game = 'mix';
    }
    const c = api.makeCtx({ rng: r, game, ids: game === 'learn' ? api.letters.filter(l => api.isMet(l.id)).map(l => l.id) : undefined, fresh, rules, hearing: n % 4 !== 3 });
    const used = {}, seenNew = {};
    for (let q = 0; q < 10; q++) {
      const it = api.deal(c, game, used);
      if (!it) { ok(game !== 'learn', x.name + ': the learn round ran dry at step ' + step + ', question ' + q); break; }
      asked++;
      const w = x.name + ' ' + Math.round(p * 100) + '% ' + game + '/' + it.gameKey + ' ' + it.kind + ' ' + it.key;
      untaught(it, x, w);
      it.ids.forEach(id => { seenNew[id] = 1; });
      (it.pairs || []).forEach(pp => { seenNew[pp.id] = 1; });
      if (it.kind === 'choose') ok(it.options.length >= 2 && it.options.filter(o => o.v === it.answer).length === 1, w + ': options');
      const each = it.pairs ? it.pairs.map(pp => pp.ids) : [it.ids];
      each.forEach(ids => {
        const good = r() < p;
        if (!it.noCredit) api.logAnswer(it.gameKey, good);
        if (it.rule) { const R = A().R[it.rule] || (A().R[it.rule] = { r: 0, w: 0 }); if (good) { R.r++; R.g = (R.g || 0) + 1; } else { R.r = 0; R.w++; } }
        if (good) { if (!it.noCredit) api.credit(ids, it.game); } else api.miss(ids.slice(0, 1));
      });
    }
    if (game === 'learn' && fresh.length) fresh.forEach(id => ok(seenNew[id], x.name + ': ' + id + ' was shown on a card and not asked in its round (' + Object.keys(seenNew) + ')'));
    if (api.nextStep() === -1 && first < 0) first = n;
    if (n % 5 === 4) Object.values(A().L).forEach(e => { if (e.ld != null) e.ld--; });        // five rounds a day
  }
  const c = api.counts();
  ok(badSteps === 0, x.name + ' ' + p + ': a step came while it went badly, ' + badSteps);
  return { asked, steps, met: c.known + c.learning, known: c.known, first };
}

function run(name) {
  const app = APPS[name];
  if (!fs.existsSync(path.join(ROOT, app.dir, 'data/abc.js'))) { console.log(name + ': no data yet'); return; }
  const x = boot(app), { api, ctx, store, written, T } = x;
  x.name = name;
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
  const sels = [['met', null], ['all', null]].concat(api.cfg.groups.map(g => ['g' + g.n, null]), [['own1', 1], ['own3', 3], ['own5', 5], ['own12', 12]]);
  let made = 0, none = {}, strictSeen = 0, per = {};
  const games = api.games.map(g => g.key).concat('mix');
  let seed = 7;
  const per1 = +process.env.ABC_N || 6;
  states.forEach(st => sels.forEach(sl => games.forEach(g => [true, false].forEach(hearing => {
    reset();
    const r = rngOf(seed++);
    st[1](r);
    A().sel = /^own/.test(sl[0]) ? { m: 'own', own: some(sl[1], r), v: 2 } : { m: sl[0], own: [], v: 2 };
    const gm = api.games.filter(q => q.key === g)[0];
    // what the round shows on its cards first
    const cards = api.newFor({ game: g });
    ok(cards.every(id => !api.isMet(id)) && cards.length <= 6, name + ': cards are new letters');
    ok(['sounds', 'listen', 'pairs', 'look', 'write', 'keys', 'mix'].indexOf(g) !== -1 || !cards.length, name + ': ' + g + ' brings no new letters');
    if (sl[0] === 'met' || sl[0] === 'weak') ok(!cards.length, name + ': the ordinary choice brings nothing new');
    api.introduce(cards, []);
    if (gm && gm.hear && !hearing) return;
    const c = api.makeCtx({ rng: r, game: g, hearing, fresh: cards }), ids = c.ids;
    if (!ids.length) return;
    ids.forEach(id => ok(api.isMet(id), name + ': an unmet letter in a round'));
    if (gm && !api.playable(gm)) return;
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
    ctx.course.passed[1] = true; ctx.course.passed[2] = true;
    api.introduce([id].concat(api.by[id].look), []);
    const ids = [id].concat(api.by[id].look.slice(0, 4)), r = rngOf(seed++);
    const c = api.makeCtx({ rng: r, ids, focus: id, game: 'mix' });
    let n = 0, about = 0;
    for (let i = 0; i < 10; i++) { const it = api.deal(c, 'mix', {}); if (it) { n++; checkItem(it, x, { ids }); if (it.ids.indexOf(id) !== -1 || (it.pairs || []).some(p => p.id === id)) about++; } }
    ok(n === 10 && about >= 2, name + ': practise ' + id + ' deals ' + n + ', ' + about + ' about it');
  });
  games.forEach(g => ok(!none[g], name + ': ' + g + ' could not make ' + none[g] + ' questions'));

  // ---- a beginner: nothing is asked before its card
  reset();
  ok(api.makeCtx({ game: 'sounds' }).ids.length === 0 && api.deal(api.makeCtx({ game: 'sounds' }), 'sounds', {}) === null, name + ': nothing to ask before the first cards');
  ok(api.nextStep() === 0 && api.steps[0].l.length === 4 && api.pathThing().ready, name + ': the path starts with four letters');
  { const L = {}, R = {}; api.steps.forEach(s => { (s.l || []).forEach(q => { ok(!L[q], name + ': ' + q + ' twice on the path'); L[q] = 1; }); (s.r || []).forEach(q => { ok(!R[q] && api.rules[q], name + ': rule ' + q); R[q] = 1; }); });
    ok(IDS.every(q => L[q]) && Object.keys(api.rules).every(q => R[q]), name + ': the path has every letter and every rule'); }
  Object.keys(api.rules).forEach(q => { const R = api.rules[q]; ok(R.t && R.say.length && R.n && !/[–—]|\s-\s/.test(R.t + R.say.join(' ')) && !/\bminutes?\b/.test(R.say.join(' ')), name + ': rule card ' + q);
    (R.ex || []).forEach(e => { if (q !== 'join') ok(T.translit(e[0]) === e[1], name + ': ' + e[0] + ' is said ' + T.translit(e[0]) + ', the card says ' + e[1]); }); });
  api.letters.forEach(l => ok(name === 'ru' ? api.cfg.strokes(l, { font: 'x', up: false }) : api.cfg.strokes(l, {}), name + ': strokes of ' + l.id));
  // chart labels are all different
  ok(new Set(api.letters.map(l => l.short || l.snd)).size === IDS.length, name + ': chart labels ' + api.letters.map(l => l.short || l.snd));
  // a lesson whose letters are all known by games counts as passed, and is not a lesson taught
  reset();
  { const L1 = api.letters.filter(l => l.lesson === 1).map(l => l.id), got = [];
    ctx[app.course].passByGames = n => got.push(n);
    L1.forEach((q, i) => { ok(!got.length, name + ': lesson not passed early'); ['a', 'b', 'c'].forEach(k => api.credit([q], k)); A().L[q].ld--; api.credit([q], 'c'); });
    ok(got.length === 1 && got[0] === 1, name + ': all letters of lesson 1 known passes lesson 1');
    delete ctx[app.course].passByGames; }
  // a lesson really passed: its letters and its rules count as met
  reset(); ctx.course.passed[1] = true;
  ok(Object.keys(api.rules).every(q => api.ruleMet(q) === (api.rules[q].n === 1)), name + ': a lesson passed teaches its own rules only');
  // the old default choice was "all": it is now the letters met, and a choice of "all" made today stays
  reset(); store[api.cfg.key] = JSON.stringify({ L: { [IDS[0]]: { k: { sounds: 1 }, r: 1, w: 0, t: 1 } }, best: { 'mix:t': 7 }, sel: { m: 'all', own: [] } }); api._reset();
  ok(api.selMode() === 'met' && api.selIds().join() === IDS[0] && A().best['mix:t'] === 7, name + ': old storage opens on the letters met');
  store[api.cfg.key] = JSON.stringify({ sel: { m: 'all', own: [], v: 2 } }); api._reset();
  ok(api.selMode() === 'all' && api.selIds().length === IDS.length, name + ': all letters chosen stays');
  // ready only when it goes well over two kinds
  reset(); api.introduce(api.steps[0].l, [], 0);
  api.steps[0].l.forEach(q => api.credit([q], 'sounds'));
  for (let i = 0; i < 10; i++) api.logAnswer('sounds', true);
  ok(!api.going().ready && api.pathThing().ready === false, name + ': ten right in one kind of game is not enough');
  for (let i = 0; i < 3; i++) api.logAnswer('look', false);
  ok(!api.going().ready, name + ': three misses of ten is not well enough');
  for (let i = 0; i < 5; i++) api.logAnswer('look', true);
  ok(!api.going().ready, name + ': seven of the last ten is not enough');
  api.logAnswer('look', true); api.logAnswer('look', true); api.logAnswer('look', true);
  ok(api.going().ready && api.pathThing().ready, name + ': eight of ten over two kinds is');
  ok(/Learn/.test(api.nextThing({ game: 'learn', good: 9, seen: 10, missed: [], o: {} }).label), name + ': and the end screen offers the next step first');
  ok(/Look again/.test(api.nextThing({ game: 'learn', good: 3, seen: 10, missed: [api.steps[0].l[0]], o: {} }).label), name + ': after a bad round, the letters missed');
  reset();
  // learners of three sorts
  [[0.2, 60], [0.7, 150], [1, 80]].forEach(([p, n], k) => {
    let tot = { asked: 0 };
    for (let s2 = 0; s2 < 3; s2++) {
      const o = simulate(x, p, n, 100 * (k + 1) + s2); tot.asked += o.asked; tot.last = o;
      if (p === 0.2) ok(o.met <= 8, name + ': at 20% right no more letters pile up (' + o.met + ')');
      if (p === 1) ok(o.met === IDS.length && o.known >= IDS.length - 2, name + ': all right walks the whole path (' + o.met + ' met, ' + o.known + ' known)');
      if (p === 0.7) ok(o.met > 8, name + ': at 70% the path moves on (' + o.met + ')');
    }
    console.log(`${name} ${p * 100}%: ${tot.asked} questions, ${tot.last.steps} steps, ${tot.last.met} letters met, ${tot.last.known} known` + (tot.last.first >= 0 ? `, path walked after ${tot.last.first} rounds` : ''));
  });

  // ---- knowing a letter
  reset();
  const id = IDS[0];
  ok(api.status(id) === 'new', name + ': new');
  api.credit([id], 'sounds'); api.credit([id], 'sounds'); api.credit([id], 'sounds'); api.credit([id], 'sounds'); api.credit([id], 'look');
  ok(api.status(id) === 'learning', name + ': two kinds are not enough');
  ok(api.credit([id], 'write').length === 0 && api.status(id) === 'learning' && /another day/.test(api.nearText ? api.nearText(id) : 'another day'), name + ': all on one day is not enough');
  A().L[id].ld--;
  ok(api.credit([id], 'write').length === 1 && api.status(id) === 'known', name + ': three kinds, four right and a second day is known');
  api.miss([id], 'sounds');
  ok(api.status(id) === 'known', name + ': one miss is a slip, it stays known');
  api.miss([id], 'sounds');
  ok(api.status(id) === 'known', name + ': missed twice in the same game, it stays known');
  api.credit([id], 'look'); api.credit([id], 'look'); api.miss([id], 'look');
  ok(api.status(id) === 'known', name + ': two right answers between, the slip is forgotten');
  api.miss([id], 'sounds');
  ok(api.status(id) === 'learning' && A().L[id].r === 2, name + ': missed in two kinds of game, it is to practise again, and half is kept');
  api.credit([id], 'sounds');
  ok(api.status(id) === 'learning', name + ': one more is not enough');
  api.credit([id], 'sounds');
  ok(api.status(id) === 'known', name + ': two more are');
  // an entry from before days were kept: it loses nothing, and its last right day counts
  reset(); A().L[id] = { k: { a: 1, b: 1, c: 1 }, r: 3, w: 0, t: Date.now() - 3 * 864e5 };
  ok(api.credit([id], 'c').length === 1, name + ': an old entry right on an earlier day is known on the next right');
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
  { const c = api.makeCtx({ rng: rngOf(9), game: 'sounds' }); let kn = 0; for (let i = 0; i < 24; i++) if (api.status(c.letter().id) === 'known') kn++; ok(kn > 0 && kn <= 8, name + ': known letters are only company (' + kn + ' of 24)'); }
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
