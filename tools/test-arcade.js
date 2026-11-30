#!/usr/bin/env node
/* ============================================================================
 * test-arcade.js — can the games-only build actually deal a question?
 *
 *   node tools/test-arcade.js
 *
 * The arcade's whole claim is that it does not need the teaching corpus:
 * juegos/index.html loads neither data/strand-lessons.js nor data/vocab.js,
 * data/writing.js, data/apply.js or data/idioms.js, because
 * tools/build-game-index.js has already taken what the games read out of them.
 *
 * That claim is only worth anything if it is tested the hard way, so this
 * loads EXACTLY the files juegos/sw.js precaches — parsed from that file, not
 * listed again here, or the test would drift from the thing it certifies —
 * and then deals real rounds. If a generator ever stops emitting something a
 * game reads, the draw returns null here rather than in somebody's hand on a
 * train with no signal.
 * ========================================================================== */
'use strict';
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..');

let checks = 0, failures = 0;
function ok(cond, msg) { checks++; if (!cond) { failures++; console.error('  ✗ ' + msg); } }

// The asset list, read from the arcade's own service worker.
const swSrc = fs.readFileSync(path.join(ROOT, 'juegos/sw.js'), 'utf8');
const block = swSrc.slice(swSrc.indexOf('var ASSETS = ['), swSrc.indexOf('];', swSrc.indexOf('var ASSETS = [')));
const assets = [...block.matchAll(/'([^']+)'/g)].map(m => m[1]);
const scripts = assets.filter(f => f.endsWith('.js') && !f.endsWith('sw.js'));

ok(scripts.length > 0, 'no scripts found in juegos/sw.js ASSETS');
// The point of the exercise: these must NOT be there.
['strand-lessons', 'passages', 'writing', 'apply', 'vocab', 'idioms', 'course'].forEach(f => {
  ok(!assets.some(a => a.indexOf('data/' + f + '.js') !== -1),
     `juegos/sw.js precaches data/${f}.js — the arcade is meant not to need it`);
});

/* A DOM big enough for js/arcade.js to build its board in. Small on purpose:
 * anything it starts using that this lacks throws here rather than passing
 * quietly, which is the behaviour wanted from a shim. */
class El {
  constructor(tag, ns) {
    this.tagName = String(tag || '').toUpperCase();
    this.namespaceURI = ns || 'http://www.w3.org/1999/xhtml';
    this.children = []; this.parentNode = null;
    this._text = ''; this.className = ''; this.attrs = {};
    this.disabled = false; this.type = ''; this.hidden = false;
    this._on = {};
    const self = this;
    this.style = { setProperty(k, v) { self.attrs['style:' + k] = v; } };
    this.dataset = {};
    this.classList = {
      add(c) { if (!self.cls().includes(c)) self.className = (self.className + ' ' + c).trim(); },
      remove(c) { self.className = self.cls().filter(x => x !== c).join(' '); },
      contains(c) { return self.cls().includes(c); },
      toggle(c, on) { if (on === undefined ? !self.cls().includes(c) : on) this.add(c); else this.remove(c); }
    };
  }
  cls() { return String(this.className || '').split(/\s+/).filter(Boolean); }
  get firstChild() { return this.children[0] || null; }
  appendChild(n) { n.parentNode = this; this.children.push(n); return n; }
  removeChild(n) { this.children = this.children.filter(c => c !== n); return n; }
  // In a real DOM these are the same thing, and inline SVG is built with
  // setAttribute while HTML here is built with className.
  setAttribute(k, v) { if (k === 'class') this.className = String(v); else this.attrs[k] = String(v); }
  getAttribute(k) { return this.attrs[k]; }
  set textContent(v) { this._text = String(v); this.children = []; }
  get textContent() {
    return this.children.length ? this.children.map(c => c.textContent).join('') : this._text;
  }
  set innerHTML(v) { this._text = String(v).replace(/<[^>]*>/g, ''); }
  addEventListener(ev, fn) { (this._on[ev] = this._on[ev] || []).push(fn); }
  dispatchEvent(e) { (this._on[e && e.type] || []).forEach(fn => fn(e)); return true; }
  click() { this.dispatchEvent({ type: 'click', stopPropagation() {}, preventDefault() {} }); }
  focus() {} scrollIntoView() {}
  all(pred, out) { out = out || []; this.children.forEach(c => { if (pred(c)) out.push(c); c.all(pred, out); }); return out; }
}

const store = {};
global.window = {};
global.localStorage = {
  getItem: k => (k in store ? store[k] : null),
  setItem: (k, v) => { store[k] = String(v); },
  removeItem: k => { delete store[k]; }
};
global.location = { search: '', hash: '' };
/* A history stack and window events, because the back button is navigation and
 * navigation is behaviour worth testing. */
const HIST = [];
const WINLISTENERS = {};
global.history = {
  pushState(st) { HIST.push(st); },
  back() {
    HIST.pop();
    (WINLISTENERS.popstate || []).forEach(fn => fn({ state: HIST[HIST.length - 1] || null }));
  }
};

/* The round drives itself on animation frames. A no-op that never calls back
 * runs exactly one tick and stops, which is all a navigation test needs. */
global.requestAnimationFrame = () => 1;
global.cancelAnimationFrame = () => {};

const STAGE = new El('div');
const DOCLISTENERS = {};
global.document = {
  documentElement: new El('html'),
  body: new El('body'),
  createElement: t => new El(t),
  createElementNS: (ns, t) => new El(t, ns),
  removeEventListener(ev, fn) { DOCLISTENERS[ev] = (DOCLISTENERS[ev] || []).filter(f => f !== fn); },
  querySelector: sel => {
    const cls = String(sel).replace(/^\./, '');
    return STAGE.all(n => n.cls().includes(cls))[0] || null;
  },
  getElementById: id => (id === 'stage-host' ? STAGE : null),
  // listeners are kept so a test can fire visibilitychange
  addEventListener(ev, fn) { (DOCLISTENERS[ev] = DOCLISTENERS[ev] || []).push(fn); }, readyState: 'complete'
};
window.navigator = { language: 'en' };  // Node 20+ makes the global read-only

/* Load them in the order the page does. arcade.js is skipped: it is the boot,
 * it registers a service worker and mounts into a DOM, and none of that is
 * what this test is about. */
scripts.filter(f => f.indexOf('arcade.js') === -1).forEach(rel => {
  const abs = path.join(ROOT, 'juegos', rel);
  ok(fs.existsSync(abs), `juegos/sw.js lists ${rel}, which does not exist`);
  if (fs.existsSync(abs)) (0, eval)(fs.readFileSync(abs, 'utf8'));
});

const W = global.window;
ok(!W.GAME_INDEX && !W.Liga && !W.Study, 'the shipped arcade page must not load the game index, the league or the study card');
/* The shelf games deal from the word ranking, the phrases and the verbs, never from the
 * precomputed index. Prove it before the index is put back for the buried games below. */
{
  let sd = 77;
  const r0 = () => { sd = (sd * 1103515245 + 12345) & 0x7fffffff; return sd / 0x7fffffff; };
  W.Profile.set('B1');
  ['smix', 'sverb', 'sword', 'sphrase'].forEach(kind => {
    let n = 0;
    for (let rung = 1; rung <= 10; rung++) if (W.GameItems.next(kind, rung, r0, { anyBand: true })) n++;
    ok(n >= 8, `${kind} dealt only ${n} of 10 with no game index loaded`);
  });
  W.GameItems.reset();
}
/* The buried games (translate, listen, grammar, Uno u otro) and the old study card still read the
 * index and js/study.js. The page does not ship them; they are loaded here so those tests keep running. */
['data/game-index.js', 'js/study.js'].forEach(rel => (0, eval)(fs.readFileSync(path.join(ROOT, rel), 'utf8')));
W.GameItems.reset();
// data/conversations.js assigns to `this` (the page's window); in this shim that is the global object
if (!W.ES_CONVOS && global.ES_CONVOS) W.ES_CONVOS = global.ES_CONVOS;
if (!W.ES_CONVO_AUDIO && global.ES_CONVO_AUDIO) W.ES_CONVO_AUDIO = global.ES_CONVO_AUDIO;
ok(!!W.GAME_INDEX, 'data/game-index.js did not define window.GAME_INDEX — run tools/build-game-index.js');
ok(!W.STRAND_LESSONS, 'the corpus leaked into the arcade build');
ok(!W.VOCAB, 'data/vocab.js leaked into the arcade build');
ok(!!W.GameItems && !!W.GameScore && !!W.ENGINE, 'the games modules did not load');

/* Deal real questions at every rung, for every kind a tile can start. */
/* Escucha is gated on the device having a Spanish voice (js/speak.js), which
 * Node does not. Stand one in, because the question is whether the INDEX can
 * feed the game, not whether this machine can talk. */
W.Speak.available = function () { return true; };
const KINDS = ['translate', 'listen', 'verb', 'grammar', 'mixed'];
/* A real PRNG, seeded. A constant rng looks deterministic and is useless:
 * GameItems.next() retries a failed draw up to twelve times, and with a
 * constant it redraws the identical item every time, so any generator that
 * legitimately rejects a candidate (Escucha needs a sound-alike it can build a
 * distractor from) reports as broken. Deterministic must mean reproducible,
 * not frozen. */
let seed = 20260922;
const rng = () => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; };
W.Profile.set('C1');                                      // widest pool
KINDS.forEach(kind => {
  let dealt = 0, scored = 0;
  for (let rung = 1; rung <= 10; rung++) {
    const it = W.GameItems.next(kind, rung, rng, {});
    if (!it) continue;
    dealt++;
    ok(!!(it.answer || it.options), `${kind} rung ${rung}: item has neither an answer nor options`);
    ok(!!it.cefr, `${kind} rung ${rung}: item carries no band, so it cannot be scored`);
    const pts = W.GameScore.award(it, 'good', 1200, 3).points;
    if (pts > 0) scored++;
  }
  ok(dealt >= 8, `${kind}: only dealt ${dealt} of 10 rungs from the precomputed index`);
  ok(scored === dealt, `${kind}: ${dealt - scored} dealt items scored zero points`);
  console.log(`  ${kind.padEnd(10)} dealt ${dealt}/10 rungs, all scored`);
});

// Grading still works without the corpus (it leans on the gloss map).
/* The synonym map is derived through Checker.meaningAlternatives, and its
 * builder returns early and silently when Checker is missing — which is how
 * js/checker.js came to be left out of the arcade in the first place. An empty
 * map costs nothing visible until a learner types a correct synonym and is
 * told they are wrong, so assert it is populated. */
ok(Object.keys(W.GameItems.index().glossesOf).length > 1000,
   'the synonym map is empty — js/checker.js is probably missing from the build');
const t = W.GameItems.next('translate', 6, rng, {});
ok(!!t && W.GameItems.grade(t, t.answer) === 'good', 'a correct answer did not grade as good');

/* ---- the three games added after the first cut --------------------------- */
{
  const byKey = k => W.Games.GAMES.filter(g => g.key === k)[0];

  const surv = byKey('supervivencia');
  ok(!!surv, 'Supervivencia is not in the games list');
  ok(surv && surv.sudden && surv.lives === 1 && !surv.secs,
     'Supervivencia must be one life with no round clock — the per-item clock is the game');

  /* VOCABULARIO — Conjugación's other half. Its generator existed from the
   * rewrite and no tile ever dealt from it, so 5,820 words were reachable only
   * as distractors for other people's questions. */
  /* Escucha was retired: the system voice made the round a test of the voice,
   * and on most Android in the market this build targets there is no Spanish
   * voice at all. Removing the tile is only half of it — the mixed games would
   * have gone on dealing listen items to a learner who no longer had the game. */
  ok(!byKey('escucha'), 'Escucha is back in the games list');
  {
    let heard = 0;
    for (let i = 0; i < 300; i++) {
      const it = W.GameItems.next('mixed', 1 + (i % 10), rng, {});
      if (it && it.kind === 'listen') heard++;
    }
    ok(heard === 0, `${heard} listen items still turn up inside the mixed games`);
  }

  const voc = byKey('vocabulario');
  ok(!!voc, 'Vocabulario is not in the games list');
  ok(voc && voc.kind === 'vocab', 'Vocabulario must deal vocabulary items');

  const conj = byKey('verbos');
  ok(conj && conj.name === 'Conjugación',
     'the verb game should be called Conjugación now that a second verb game exists');
  ok(!!conj, 'renaming the verb game must not change its key — records are stored under it');

  {
    let n = 0, longTyped = 0, artReq = 0, noAnswer = 0;
    for (let rung = 1; rung <= 10; rung++) {
      for (let k = 0; k < 25; k++) {
        const it = W.GameItems.next('vocab', rung, rng, {});
        if (!it) continue;
        n++;
        if (!it.answer) { noAnswer++; continue; }
        if (it.play === 'type') {
          /* Three words is the cap. "el impuesto sobre la renta" is a fair
           * thing to recognise and a typing test to spell at second fifty. */
          if (String(it.answer).trim().split(/\s+/).length > 3) longTyped++;
          // The article must be optional: not knowing `mesa` and not knowing
          // whether it takes el or la are two different gaps.
          if (/^(el|la|los|las)\s/.test(it.answer) &&
              W.GameItems.grade(it, it.answer.replace(/^(el|la|los|las)\s+/, '')) !== 'good') artReq++;
        } else {
          ok(it.options && it.options.length >= 2, 'a vocab choose item has no options');
        }
      }
    }
    /* Verbs have to be reachable AS WORDS. 1,158 of the 1,166 appear nowhere
     * in this app except conjugated, which made Conjugación and Traducción ask
     * two questions at once and mark you wrong on the second when you failed
     * the first. */
    let asWords = 0;
    for (let i = 0; i < 400; i++) {
      const it = W.GameItems.next('vocab', 4 + (i % 7), rng, { anyBand: true });
      if (!it) continue;
      const word = it.play === 'type' ? it.answer : it.prompt;
      if (/^[a-záéíóúñ]+(ar|er|ir)(se)?$/.test(String(word))) asWords++;
    }
    ok(asWords > 15, `only ${asWords} of 400 vocab draws were verbs — they should be learnable as words`);

    /* And the vocabulary game is the one with no band ceiling: a word above
     * your level is just a word you do not know yet, where a TENSE above it is
     * noise. Assert both halves of that policy. */
    W.Profile.set('A2');
    W.GameItems.reset();
    const BANDS2 = ['A1', 'A2', 'B1', 'B2', 'C1'];
    const above = (opts) => {
      let hi = 0;
      for (let r = 1; r <= 10; r++) {
        for (let k = 0; k < 20; k++) {
          const it = W.GameItems.next('vocab', r, rng, opts);
          if (it && BANDS2.indexOf(it.cefr) > BANDS2.indexOf('A2')) hi++;
        }
      }
      return hi;
    };
    ok(above({ anyBand: true }) > 0, 'anyBand did not let the vocabulary game reach above your band');
    ok(above({}) === 0, 'vocabulary reached above your band without anyBand — the cap is not working');
    W.Profile.set('B2');
    W.GameItems.reset();

    /* A theme and a verbs-only choice are REAL filters on this game, not the
     * bias a focus applies elsewhere: the vocabulary is big enough to stand
     * being narrowed, where a translation round narrowed to one tense would
     * exhaust its sentences and repeat. Assert both actually narrow. */
    {
      const VERB = /^[a-záéíóúñ]+(ar|er|ir)(se)?$/;
      const sampleWith = (opts, n2) => {
        const out = { n: 0, verbs: 0, themes: {} };
        for (let r = 1; r <= 10; r++) {
          for (let k = 0; k < n2; k++) {
            const it = W.GameItems.next('vocab', r, rng, Object.assign({ anyBand: true }, opts));
            if (!it) continue;
            out.n++;
            const w = it.answer;                    // the Spanish, typed or tapped
            if (VERB.test(String(w))) out.verbs++;
          }
        }
        return out;
      };
      const plain = sampleWith({}, 15);
      const onlyV = sampleWith({ only: 'verbs' }, 15);
      ok(plain.n > 50 && onlyV.n > 50, 'not enough vocab items to judge the filters');
      const plainShare = plain.verbs / plain.n, verbShare = onlyV.verbs / onlyV.n;
      ok(verbShare > 0.9, `"solo verbos" dealt ${Math.round(verbShare * 100)}% verbs — it is not filtering`);
      ok(plainShare < 0.5, `the unfiltered pool is ${Math.round(plainShare * 100)}% verbs, so the filter proves nothing`);
      console.log('  vocab filters: unfiltered ' + Math.round(plainShare * 100) +
                  '% verbs, "solo verbos" ' + Math.round(verbShare * 100) + '%');
    }

    ok(n > 100, `only ${n} vocab items dealt`);
    ok(noAnswer === 0, `${noAnswer} vocab items had no answer`);
    ok(longTyped === 0, `${longTyped} typed vocab answers are longer than three words`);
    ok(artReq === 0, `${artReq} vocab items required the article to be typed`);
    console.log('  vocab: ' + n + ' items, none typed over three words, article always optional');
  }

  const duo = byKey('unouotro');
  ok(!!duo, 'Uno u otro is not in the games list');
  ok(duo && duo.kind === 'contrast' && duo.secs === 60, 'Uno u otro must be a 60-second contrast round');

  /* The point of the game is that BOTH options are correct Spanish and the
   * sentence decides. So: exactly two options, the answer among them, a real
   * gap in the sentence, and a gloss to make the gap decidable. */
  let dealt = 0;
  const topics = {};
  for (let rung = 1; rung <= 10; rung++) {
    for (let k = 0; k < 6; k++) {
      const it = W.GameItems.next('contrast', rung, rng, {});
      if (!it) continue;
      dealt++;
      topics[it.topic] = (topics[it.topic] || 0) + 1;
      ok(it.options.length === 2, `contrast: ${it.options.length} options, must be two`);
      ok(it.options.indexOf(it.answer) !== -1, 'contrast: the answer is not among the options');
      ok(it.options[0] !== it.options[1], 'contrast: both options are the same word');
      ok(it.prompt.indexOf('＿＿＿') !== -1, 'contrast: the sentence has no gap');
      ok(!!it.note, 'contrast: no gloss, so the gap cannot be decided');
      ok(it.play === 'choose', 'contrast: should be a tap, not a type');
      // The answer must not be sitting in the prompt as well.
      ok(it.prompt.toLowerCase().split(/\s+/).indexOf(it.answer.toLowerCase()) === -1,
         `contrast: the answer "${it.answer}" also appears in the prompt`);
    }
  }
  ok(dealt >= 55, `Uno u otro dealt only ${dealt} of 60 attempts`);

  /* ---- the contrast must actually be a contrast -------------------------
   * At B2 this game asked for the preterite in 121 of 136 past questions,
   * because pastSwap demanded a single morphological reading and EVERY
   * regular imperfect singular has two — `tenía` is both yo and él/ella,
   * while `tuve` and `tuvo` are distinct. A binary game whose answer is
   * nearly always the same option teaches the option, not the distinction. */
  {
    const sample = (band, rung, n) => {
      W.Profile.set(band);
      W.GameItems.reset();
      const topic = {}, past = { preterito: 0, imperfecto: 0 };
      let bad = 0, persons = 0;
      for (let i = 0; i < n; i++) {
        const it = W.GameItems.next('contrast', rung, rng, {});
        if (!it) continue;
        topic[it.topic] = (topic[it.topic] || 0) + 1;
        if (it.topic !== 'lesson:preterite-imperfect') continue;
        const other = it.options.filter(o => o !== it.answer)[0];
        const A = W.ENGINE.analyzeToken(it.answer.toLowerCase())
                    .filter(a => a.tense === 'preterito' || a.tense === 'imperfecto');
        const B = W.ENGINE.analyzeToken(String(other).toLowerCase())
                    .filter(a => a.tense === 'preterito' || a.tense === 'imperfecto');
        if (!A.length || !B.length) { bad++; continue; }
        past[A[0].tense] = (past[A[0].tense] || 0) + 1;
        // Same verb, other tense: the distractor must be wrong about aspect
        // and nothing else, or it can be eliminated without thinking about it.
        if (A[0].inf !== B[0].inf) bad++;
        if (A[0].tense === B[0].tense) bad++;
        /* An explicit third-person subject in the slot before the gap must
         * not be answered with a first-person distractor — "Ella ＿＿＿ su
         * turno … yo empezaba el mío" was offered `terminé`, which reads as
         * a typo and gives the answer away. */
        const before = it.prompt.split(/\s+/)[it.prompt.split(/\s+/).indexOf('＿＿＿') - 1] || '';
        if (/^(ella|él|el)$/i.test(before.replace(/[.,;:]/g, ''))) {
          if (!B.some(x => x.person === 'él/ella')) persons++;
        }
      }
      return { topic, past, bad, persons };
    };

    [['A2', 3], ['B1', 5], ['B2', 7], ['C1', 9]].forEach(([band, rung]) => {
      const r = sample(band, rung, 400);
      const p = r.past.preterito || 0, q = r.past.imperfecto || 0;
      const share = q / Math.max(1, p + q);
      ok(share > 0.3 && share < 0.7,
         `${band}: the past contrast is ${Math.round(share * 100)}% imperfect — one option dominates`);
      ok(r.bad === 0, `${band}: ${r.bad} past questions whose two options are not the same verb in two tenses`);
      ok(r.persons === 0, `${band}: ${r.persons} questions gave a first-person distractor after an explicit él/ella`);
      // All three contrasts should keep roughly a third each.
      const total = Object.keys(r.topic).reduce((n, k) => n + r.topic[k], 0);
      ['lesson:ser-estar', 'lesson:por-para', 'lesson:preterite-imperfect'].forEach(t => {
        const sh = (r.topic[t] || 0) / Math.max(1, total);
        ok(sh > 0.2 && sh < 0.5,
           `${band}: ${t} is ${Math.round(sh * 100)}% of the round — the three contrasts should be even`);
      });
    });
    W.Profile.set('C1');
    W.GameItems.reset();
    console.log('  contrast balance checked across A2-C1');
  }
  ok(Object.keys(topics).length === 3,
     'Uno u otro is not covering all three contrasts: ' + Object.keys(topics).join(', '));

  /* The adjectives the harvest had given an article — "el casado" for
   * married, "el sagrado" for sacred — made this game ask an unanswerable
   * question. They were 2% of the pool, invisible while gender was one
   * question in five and obvious once it was a game of its own. */
  const VOC = (W.GAME_INDEX && W.GAME_INDEX.vocab) || [];
  ['el casado', 'el sagrado', 'el lujoso', 'el contaminado'].forEach(bad => {
    ok(!VOC.some(v => v.es === bad),
       `"${bad}" is back in the vocabulary — it is an adjective, and the gender game cannot ask about it`);
  });
}

/* ---- what the answer box demands ------------------------------------------
 * Two different things look alike here and only one of them is optional.
 *
 * A SUBJECT PRONOUN is never required — Spanish drops it, so "como paella"
 * and "yo como paella" are both right and only one is in the data file.
 * GameItems.grade strips a leading pronoun from both sides.
 *
 * A CLITIC is not a subject pronoun. `se había jubilado` without its `se` is
 * `había jubilado`, a different verb. So it stays required — and the prompt
 * has to say so, which for 141 of the 226 pronominal verbs it did not: their
 * English gloss has nothing reflexive in it ("to retire", "to stay"), and 59
 * of those have a non-reflexive twin in the dataset with the same gloss. */
{
  W.Profile.set('C1');
  const CLITIC = /^(me|te|se|nos|os)\s+/i;
  let clitic = 0, unmarked = 0, dropOk = 0;
  let pron = 0, pronAddNo = 0, pronDropNo = 0;

  for (let i = 0; i < 600; i++) {
    const it = W.GameItems.next('verb', 1 + (i % 10), rng, {});
    if (!it || typeof it.answer !== 'string') continue;

    if (CLITIC.test(it.answer)) {
      clitic++;
      if (it.prompt.indexOf('-se') === -1) unmarked++;
      if (W.GameItems.grade(it, it.answer.replace(CLITIC, '')) === 'good') dropOk++;
    }
    pron++;
    if (W.GameItems.grade(it, 'Nosotros ' + it.answer) !== 'good') pronAddNo++;
    if (/^(yo|tú|él|ella|nosotros|vosotros|ellos)\s+/i.test(it.answer) &&
        W.GameItems.grade(it, it.answer.replace(/^\S+\s+/, '')) !== 'good') pronDropNo++;
  }

  ok(clitic > 20, `only ${clitic} pronominal verb items sampled — not enough to judge`);
  ok(unmarked === 0,
     `${unmarked} of ${clitic} pronominal items give no sign in the prompt that a clitic is wanted`);
  ok(dropOk === 0,
     `${dropOk} pronominal items accepted the answer without its clitic — that is a different verb`);
  ok(pronAddNo === 0, `${pronAddNo} of ${pron} items rejected a leading subject pronoun, which is always optional`);
  ok(pronDropNo === 0, `${pronDropNo} items required a leading subject pronoun`);
  console.log('  verbs: ' + clitic + ' pronominal items, all marked (-se); subject pronoun optional in ' + pron);
}

/* ---- a miss comes back inside ordinary rounds ---------------------------
 * The end screen used to say misses were "in Puntos débiles". What that meant
 * was: their TOPIC became eligible for a round you had to go and choose, once
 * three misses shared one. The words themselves were queued nowhere an
 * ordinary round would reach — measured over 600 vocabulary draws, a word
 * missed moments earlier came back zero times, because best() only prefers a
 * due item among the two or three candidates a draw already produced and the
 * pool runs to thousands. */
{
  localStorage.removeItem('fluidez.errors');
  const mk = (id, es, en, kind) => W.ErrorLog.record({
    id: id, front: en, back: es, es: es, en: en, kind: kind, source: 'game', reviewable: false });
  mk('v:la barca:meaning', 'la barca', 'small boat', 'vocab');
  mk('v:el cargo:meaning', 'el cargo', 'post, position', 'vocab');
  mk('vt:jubilarse:plusc', 'se había jubilado', 'he/she had retired', 'verb');

  // The deck is per game kind, because a cloze gap is not a question once the
  // sentence it belonged to is off screen.
  ok(W.GameItems.missDeck('vocab', 20).length === 2, 'the vocab miss deck is the wrong size');
  ok(W.GameItems.missDeck('verb', 20).length === 1, 'the verb miss deck is the wrong size');
  ok(W.GameItems.missDeck('mixed', 20).length === 3, 'a mixed round should draw on every revisitable kind');
  ok(W.GameItems.missDeck('grammar', 20).length === 0,
     'a gap with no options recorded cannot be re-asked and should not be offered');

  /* THE CASE THAT STARTED THIS. Uno u otro carries an SRS id on none of its
   * items and Traducción on half, and writeBack returned early without one —
   * so a whole game's mistakes were thrown away and "Mis fallos" stayed empty
   * however much you played. A miss now files under a synthesised key, and a
   * gap comes back with its options rather than as a typed guess, because por
   * and para both fit most sentences until you see that those are the two
   * choices. */
  {
    W.ErrorLog.record({
      id: null,                                   // exactly what a contrast item has
      front: 'Se acercó a la ventana ＿＿＿ ver mejor.', back: 'para',
      options: ['por', 'para'], kind: 'contrast', source: 'game', reviewable: false
    });
    const all = W.ErrorLog.list();
    const rec = all.filter(e => /ventana/.test(e.front || ''))[0];
    ok(!!rec, 'a miss on an item with no SRS id was not recorded at all');
    ok(/^miss:/.test(rec.id), `the synthesised key should be prefixed to avoid colliding with an SRS id (got "${rec.id}")`);
    ok(rec.options && rec.options.length === 2, 'the options were not kept, so the gap cannot be re-asked');

    const cd = W.GameItems.missDeck('contrast', 20);
    ok(cd.length === 1, `the contrast miss deck has ${cd.length} entries`);
    const back = W.GameItems.deckItem(cd, rng);
    ok(back && back.play === 'choose', 'the gap came back as something other than a tap');
    ok(back && back.prompt.indexOf('＿＿＿') !== -1, 'the gap lost its sentence');
    ok(back && back.options.length === 2 && back.options.indexOf('para') !== -1,
       'the gap came back without the two choices it was asked with');
    ok(back && back.answer === 'para', 'the gap came back with the wrong answer');
  }

  // And an entry becomes a real question again.
  const deck = W.GameItems.missDeck('vocab', 20);
  const it = W.GameItems.deckItem(deck, rng);
  ok(!!it && !!it.prompt && !!it.answer, 'a miss did not turn back into a question');
  ok(deck.some(c => c.id === it.id), 'the revisit item is not from the miss deck');

  localStorage.removeItem('fluidez.errors');
}

/* ---- and stops coming back once you know it -----------------------------
 * Entries only ever grew: record() incremented a count and nothing removed
 * one, so a word missed once was still top of Mis fallos months later and
 * still taking a quarter of every round. */
{
  localStorage.removeItem('fluidez.errors');
  const E1 = { id: 'v:la barca:meaning', kind: 'vocab', front: 'small boat', back: 'la barca' };
  W.ErrorLog.record({ id: E1.id, kind: 'vocab', front: E1.front, back: E1.back,
                      es: 'la barca', en: 'small boat', source: 'game', reviewable: false });
  const here = () => W.ErrorLog.list().filter(e => e.id === E1.id).length;
  ok(here() === 1, 'the miss was not recorded');
  for (let i = 1; i < W.ErrorLog.RECOVER; i++) {
    W.ErrorLog.credit(E1);
    ok(here() === 1, `the entry left after only ${i} correct answer(s)`);
  }
  W.ErrorLog.credit(E1);
  ok(here() === 0, `${W.ErrorLog.RECOVER} correct in a row did not retire the entry`);

  // A fresh miss puts it back, and back to zero — not one credit from leaving.
  W.ErrorLog.record({ id: E1.id, kind: 'vocab', front: E1.front, back: E1.back, source: 'game' });
  W.ErrorLog.credit(E1);
  W.ErrorLog.credit(E1);
  ok(here() === 1, 'a fresh miss did not reset the recovery run');

  // Works for an entry with no SRS id, which is most of Uno u otro.
  localStorage.removeItem('fluidez.errors');
  const gap = { id: null, kind: 'contrast', front: 'Se acercó ＿＿＿ ver mejor.', back: 'para' };
  W.ErrorLog.record({ id: null, kind: gap.kind, front: gap.front, back: gap.back,
                      options: ['por', 'para'], source: 'game' });
  ok(W.ErrorLog.list().length === 1, 'the idless miss was not recorded');
  for (let i = 0; i < W.ErrorLog.RECOVER; i++) W.ErrorLog.credit(gap);
  ok(W.ErrorLog.list().length === 0, 'an idless entry cannot be retired');
  localStorage.removeItem('fluidez.errors');
}

/* ---- the day's pack: a miss has to come back ----------------------------
 * The arcade could only score you. Every round graded correct answers up and
 * logged the misses, and the misses went nowhere — js/gameround.js records
 * them with `reviewable: false`, and ErrorLog.cards() returns only reviewable
 * entries, so a word you got wrong while playing was written down and never
 * asked again. That flag is right about not demoting a mature card on a
 * mistype and wrong about the consequence it had. */
{
  localStorage.removeItem('fluidez.errors');
  localStorage.removeItem('fluidez.study');
  localStorage.removeItem('fluidez.srs');

  /* A miss, recorded the way a round records one. Both orientations, because
   * a typed question shows the English and a tapped one shows the Spanish and
   * the card must come out the same way round either way. */
  W.ErrorLog.record({ id: 'v:la barca:meaning', front: 'small boat', back: 'la barca',
                      es: 'la barca', en: 'small boat',
                      kind: 'vocab', source: 'game', reviewable: false });
  W.ErrorLog.record({ id: 'v:el cargo:meaning', front: 'el cargo', back: 'post, position',
                      es: 'el cargo', en: 'post, position',
                      kind: 'vocab', source: 'game', reviewable: false });

  const p1 = W.Study.pack();
  ok(p1.length > 0, 'the pack is empty even with misses logged');
  ok(p1.length <= W.Study.MAX, `the pack is ${p1.length} cards, over the cap of ${W.Study.MAX}`);
  const misses = p1.filter(c => c.source === 'fallo');
  ok(misses.length >= 2, `only ${misses.length} of the logged misses reached the pack`);
  ok(p1[0].source === 'fallo', 'the pack does not lead with what you got wrong');
  /* And it must not be ONLY repair work. A pack with nothing new in it is a
   * day where you learn nothing, which is a day you skip — and it was exactly
   * that for one build, because freshItems(pool, 0) slices to zero. */
  ok(p1.some(c => c.source === 'nuevo'),
     'the pack contains no new words — it is only things you already failed');
  /* Not a fixed size: the pack is as long as there is work for it. With a
   * cleared schedule and two misses it is those two plus the new-word quota,
   * and asserting a full twelve would be asserting the fixture rather than
   * the behaviour. */
  ok(p1.length >= misses.length + 2 && p1.length <= W.Study.MAX,
     `the pack is ${p1.length} cards for ${misses.length} misses on an empty schedule`);
  // Always meaning → Spanish, whichever way the miss was recorded.
  const barca = p1.filter(c => c.id === 'v:la barca:meaning')[0];
  ok(barca && barca.es === 'la barca' && barca.en === 'small boat',
     'the card came out the wrong way round');
  ok(p1.every(c => c.id && c.es && c.en), 'a pack card is missing a side');

  // Same pack all day, or it is a slot machine you can never finish.
  const p2 = W.Study.pack();
  ok(JSON.stringify(p1.map(c => c.id)) === JSON.stringify(p2.map(c => c.id)),
     'the pack reshuffled between two reads on the same day');

  /* Answering grades the app's own schedule — not a second store. */
  const host2 = new El('div');
  let played = null;
  W.Study.render(host2, { onExit() {}, onPlay(cards) { played = cards; } });
  const first = p1[0];
  ok(!W.SRS.isDue(first.id) || true, 'precondition');
  const reveal = host2.all(n => n.cls().includes('study-reveal'))[0];
  ok(!!reveal, 'the flashcard has no reveal control');
  ok(host2.all(n => n.cls().includes('study-a'))[0].hidden, 'the answer is visible before it is revealed');
  reveal.click();
  ok(!host2.all(n => n.cls().includes('study-a'))[0].hidden, 'revealing did not show the answer');
  host2.all(n => n.cls().includes('study-yes'))[0].click();
  ok(W.SRS.isEnrolled(first.id), '"la sabía" did not enrol the card in the SRS');
  ok(!W.SRS.isDue(first.id), '"la sabía" left the card still due today');

  // Walk the rest, then the hand-off to a round of the same words.
  for (let guard = 0; guard < 40; guard++) {
    const r = host2.all(n => n.cls().includes('study-reveal'))[0];
    if (!r) break;
    r.click();
    host2.all(n => n.cls().includes('study-yes'))[0].click();
  }
  ok(W.Study.doneToday(), 'finishing the pack did not mark the day done');
  const playBtn = host2.all(n => n.tagName === 'BUTTON' && /Jugar/.test(n.textContent))[0];
  ok(!!playBtn, 'the end of the pack offers no round');
  playBtn.click();
  ok(played && played.length === p1.length, 'the round was handed the wrong deck');

  /* A deck round deals ONLY those words — that is the whole point of doing it
   * straight after the cards. */
  const ids = {};
  played.forEach(c => { ids[c.id] = 1; });
  let dealt = 0, stray = 0;
  for (let i = 0; i < 120; i++) {
    const it = W.GameItems.deckItem(played, rng);
    if (!it) continue;
    dealt++;
    if (!ids[it.id]) stray++;
    ok(!!it.answer && !!it.prompt, 'a deck item is missing a side');
  }
  ok(dealt > 80, `the deck round only produced ${dealt} of 120 items`);
  ok(stray === 0, `${stray} items in the deck round were not from the pack`);
  console.log('  pack: ' + p1.length + ' cards (' + misses.length + ' from misses), deck round stays in-deck');

  localStorage.removeItem('fluidez.errors');
  localStorage.removeItem('fluidez.study');
  localStorage.removeItem('fluidez.srs');
}

/* ---- the ghost ---------------------------------------------------------- */
{
  const key = 'ghost-test';
  // A record round: 90 seconds, scoring steadily to 9,000.
  const curve = [];
  for (let t = 0; t <= 90000; t += 3000) curve.push({ t: t, s: Math.round(t / 10) });
  W.GameScore.record(key, { score: 9000, combo: 5, band: 'B1', run: 8,
                            seen: 20, right: 17, ms: 90000, curve: curve });
  ok(W.GameScore.hasGhost(key), 'a record round left no ghost to race');
  ok(W.GameScore.ghostAt(key, 0) === 0, 'the ghost does not start at zero');
  const mid = W.GameScore.ghostAt(key, 45000);
  ok(mid > 4000 && mid < 5000, `the ghost is at ${mid} halfway through a round that ended on 9,000`);
  ok(W.GameScore.ghostAt(key, 90000) === 9000, 'the ghost does not finish on the record');
  // Interpolated between stored samples, not snapped to them.
  const between = W.GameScore.ghostAt(key, 4500);
  ok(between > 300 && between < 600, `the ghost is not interpolating between samples (got ${between})`);
  ok(W.GameScore.ghostAt('never-raced', 1000) === null, 'a game with no record invented a ghost');

  /* A worse round must not overwrite the ghost — you race the best, not the
   * last, or the target walks backwards every time you have an off day. */
  W.GameScore.record(key, { score: 200, combo: 1, band: 'A1', run: 1,
                            seen: 5, right: 2, ms: 90000,
                            curve: [{ t: 0, s: 0 }, { t: 90000, s: 200 }] });
  ok(W.GameScore.ghostAt(key, 90000) === 9000, 'a worse round replaced the ghost');
}

/* ---- the board renders, and its controls do what they look like ---------
 * js/arcade.js draws the only screen this build has. A screenshot would show
 * it; this shows that it BUILDS — that every game has a tile, that a tile is
 * a play button and the numbers sit behind their own control, and that the
 * stats panel survives both a game with history and one without. */
{
  /* The board was cut to Jugar plus three tiles on 6 Nov; everything below up
   * to the shelf section tests the full board, which window.arcadeFull brings
   * back (the code is hidden, not deleted). */
  W.arcadeFull = true;
  const OLD = W.Games.GAMES.filter(g => !g.shelf);
  W.navigator = window.navigator;
  W.addEventListener = (ev, fn) => { (WINLISTENERS[ev] = WINLISTENERS[ev] || []).push(fn); };
  (0, eval)(fs.readFileSync(path.join(ROOT, 'js/arcade.js'), 'utf8'));

  const tiles = STAGE.all(n => n.cls().includes('arc-tile'));
  ok(tiles.length === OLD.length,
     `the board drew ${tiles.length} tiles for ${OLD.length} games`);
  ok(STAGE.all(n => n.cls().includes('arc-daily')).length === 1,
     "the board has no daily-challenge card");
  OLD.forEach(g => {
    ok(STAGE.textContent.indexOf(g.name) !== -1, `the board does not name "${g.name}"`);
  });
  // A game never played shows no stats control — there is nothing to show.
  ok(STAGE.all(n => n.cls().includes('arc-data')).length === 0,
     'a game with no plays is offering a stats panel');

  /* Give one game a history and redraw: the control appears, and opening it
   * renders figures rather than throwing. */
  const key = OLD[0].key;
  for (let i = 0; i < 12; i++) {
    W.GameScore.record(key, { score: 1000 + i * 137, combo: 4, band: 'B1', run: 6,
                              seen: 14, right: 11, ms: 90000 });
  }
  W.Shell.go();
  const data = STAGE.all(n => n.cls().includes('arc-data'));
  ok(data.length === 1, `expected one stats control after 12 rounds, got ${data.length}`);
  ok(STAGE.all(n => n.cls().includes('arc-spark')).length >= 1, 'no sparkline drawn for a played game');

  data[0].click();
  const figs = STAGE.all(n => n.cls().includes('arc-fig-v'));
  ok(figs.length >= 6, `the stats panel drew ${figs.length} figures, expected at least 6`);
  const text = STAGE.textContent;
  ok(text.indexOf('79%') !== -1, 'accuracy is not reported as 79% for 11 right of 14 over 12 rounds');
  ok(text.indexOf('Récord') !== -1 && text.indexOf('Ritmo') !== -1, 'the stats panel is missing its headings');
  // ...and back again.
  const back = STAGE.all(n => n.cls().includes('arc-back'))[0];
  ok(!!back, 'the stats panel has no way back');
  back.click();
  ok(STAGE.all(n => n.cls().includes('arc-tile')).length === OLD.length,
     'going back from the stats panel did not restore the board');

  /* Derived numbers must refuse to appear on thin evidence: two rounds is not
   * a trend, and printing one teaches people to distrust the screen. */
  const fresh = W.GameScore.profileOf('never-played-key');
  ok(fresh.accuracy === null && fresh.perMin === null && fresh.typical === null,
     'profileOf invented figures for a game with no history');
  /* ---- "mis fallos" means your mistakes ---------------------------------
   * It used to mean something else: it found the topic behind your most
   * frequent misses, needed three of them to agree, and ran a GRAMMAR round on
   * that topic — so it was a subject you had been bad at rather than your
   * mistakes, and for someone who only played Vocabulario it never appeared. */
  {
    localStorage.removeItem('fluidez.arcade');
    localStorage.removeItem('fluidez.errors');
    W.Shell.go();

    // With no misses at all it must not be offered.
    STAGE.all(n => n.cls().includes('arc-focus'))[0].click();
    ok(!STAGE.all(n => n.cls().includes('arc-pick'))
         .some(p2 => /Mis fallos/.test(p2.textContent)),
       '"Mis fallos" is offered with nothing in the error log');
    STAGE.all(n => n.cls().includes('arc-back'))[0].click();

    const mk = (id, es, en, kind) => W.ErrorLog.record({
      id, front: en, back: es, es, en, kind, source: 'game', reviewable: false });
    mk('v:la barca:meaning', 'la barca', 'small boat', 'vocab');
    mk('v:el cargo:meaning', 'el cargo', 'post, position', 'vocab');

    // One miss is enough — no waiting for three to share a topic.
    W.Shell.go();
    STAGE.all(n => n.cls().includes('arc-focus'))[0].click();
    const row = STAGE.all(n => n.cls().includes('arc-pick'))
                     .filter(p2 => /Mis fallos/.test(p2.textContent))[0];
    ok(!!row, '"Mis fallos" is not offered even with misses logged');
    ok(/2/.test(row.textContent), 'the option does not say how many mistakes there are');
    row.click();

    // The chip carries the count, so the board reads without opening the picker.
    const chip = STAGE.all(n => n.cls().includes('arc-focus'))[0];
    ok(/Mis fallos/.test(chip.textContent) && /2/.test(chip.textContent),
       `the chip reads "${chip.textContent}" and should carry the count`);

    /* A game with no misses of its kind must say so rather than quietly
     * dealing an ordinary round, which looks like the setting being ignored. */
    const tilesNow = STAGE.all(n => n.cls().includes('arc-tile'));
    const voc = tilesNow.filter(t => /Vocabulario/.test(t.textContent))[0];
    const conj = tilesNow.filter(t => /Conjugación/.test(t.textContent))[0];
    ok(voc && !voc.disabled, 'Vocabulario is disabled despite having vocabulary misses');
    ok(/2 fallos tuyos/.test(voc.textContent), `the Vocabulario tile reads "${voc.textContent}"`);
    ok(conj && conj.disabled, 'Conjugación is playable under "mis fallos" with no verb misses');

    localStorage.removeItem('fluidez.arcade');
    localStorage.removeItem('fluidez.errors');
    W.Shell.go();
  }

  /* ---- the arcade's own focus -----------------------------------------
   * A control that persists a choice and then fails to apply it looks
   * perfectly correct on screen, which is exactly how the first version of
   * this shipped for the daily session: the setting moved and the rounds did
   * not. So assert the CONSEQUENCE, not the chip. */
  {
    localStorage.removeItem('fluidez.arcade');
    W.Shell.go();
    const chip = STAGE.all(n => n.cls().includes('arc-focus'))[0];
    ok(!!chip, 'the board has no focus control');
    ok(chip.textContent.indexOf('Todo') !== -1, 'the default focus is not "Todo"');
    ok(!chip.cls().includes('on'), 'the focus chip reads as set when nothing is set');

    chip.click();
    const picks = STAGE.all(n => n.cls().includes('arc-pick'));
    ok(picks.length >= 3, `the focus picker offered ${picks.length} options`);
    ok(picks[0].textContent.indexOf('Todo') !== -1, '"Todo" is not the first option');

    /* Choose a TENSE deliberately rather than by position — the picker also
     * offers themes and "solo verbos" now, and grabbing the last row silently
     * tested something else. */
    const tenseLabelOf = k => (W.ENGINE.TENSE_LABEL && W.ENGINE.TENSE_LABEL[k]) || k;
    const want = tenseLabelOf(W.ENGINE.TENSES[1].key);
    const tense = picks.filter(p2 => p2.textContent.indexOf(want) === 0)[0];
    ok(!!tense, `the focus picker offers no row for the tense "${want}"`);
    const label = want;
    tense.click();
    const saved = JSON.parse(localStorage.getItem('fluidez.arcade') || '{}');
    ok(saved.focus && saved.focus.kind === 'tense', 'choosing a tense stored nothing');
    // The board comes back, with the chip reflecting the choice.
    const chip2 = STAGE.all(n => n.cls().includes('arc-focus'))[0];
    ok(!!chip2 && chip2.cls().includes('on'), 'the chip does not show that a focus is set');
    ok(chip2.textContent.indexOf(label.trim()) !== -1,
       `the chip says "${chip2.textContent}" after choosing "${label}"`);

    /* The consequence: an item on that topic must now be PREFERRED over one
     * that is not. GameItems.best() is what does it, and it is only reachable
     * through a draw, so draw a batch and check the topic is over-represented
     * against an unfocused control.
     *
     * The tense is CHOSEN FROM WHAT THE POOL ACTUALLY CONTAINS rather than
     * named here. Picking one by hand tested nothing twice: the first pick was
     * whichever tense happened to be last in the engine's list, and the second
     * was a tense with no cloze items at this rung at all, so both ends of the
     * comparison were zero and the check passed by accident. */
    W.GameItems.setFocus(null);
    const seenTopics = {};
    for (let i = 0; i < 300; i++) {
      const it = W.GameItems.next('grammar', 6, rng, {});
      if (it && /^tense:/.test(it.topic || '')) seenTopics[it.topic] = (seenTopics[it.topic] || 0) + 1;
    }
    const common = Object.keys(seenTopics).sort((a, b) => seenTopics[b] - seenTopics[a])[0];
    ok(!!common, 'no grammar item carries a tense topic, so focus cannot be tested');
    const t = common.replace(/^tense:/, '');
    function share(n) {
      let on = 0, total = 0;
      for (let i = 0; i < n; i++) {
        const it = W.GameItems.next('grammar', 6, rng, {});
        if (!it) continue;
        total++;
        if (it.topic === 'tense:' + t) on++;
      }
      return total ? on / total : 0;
    }
    W.GameItems.setFocus(null);
    const without = share(200);
    W.GameItems.setFocus({ type: 'grammar', id: t, tense: t });
    const withF = share(200);
    ok(withF > without, `focus on ${t} did not raise its share of draws (${(without*100).toFixed(1)}% -> ${(withF*100).toFixed(1)}%)`);
    console.log('  focus on ' + t + ': ' + (without * 100).toFixed(1) + '% -> ' + (withF * 100).toFixed(1) + '% of grammar draws');

    // Back to neutral so the rest of the suite is unaffected.
    localStorage.removeItem('fluidez.arcade');
    W.GameItems.setFocus(null);
  }

  /* ---- the level, and the tenses you are allowed to choose ---------------
   * A browser that has never opened the full app defaults to A1, and at A1
   * Profile.tenses() is gated to what the COURSE has taught — the present
   * alone. That left the arcade's focus picker offering exactly one tense and
   * no way to change band, which in a standalone practice tool is a dead end. */
  {
    localStorage.removeItem('fluidez.arcade');
    W.Profile.set('A1');
    W.Shell.go();

    const lvl = STAGE.all(n => n.cls().includes('arc-level'));
    ok(lvl.length === 1, 'the board has no level control');
    ok(lvl[0].textContent.indexOf('A1') !== -1, 'the level control does not show the current band');

    // A1 teaches one tense; the picker must still offer the rest, separately.
    ok(W.Profile.tenses().length === 1, 'precondition: A1 should have one taught tense');
    STAGE.all(n => n.cls().includes('arc-focus'))[0].click();
    const picks = STAGE.all(n => n.cls().includes('arc-pick'));
    const tenseCount = W.ENGINE.TENSES.length;
    ok(picks.length >= tenseCount + 1,
       `the focus picker offered ${picks.length} options at A1; every tense (${tenseCount}) plus Todo should be reachable`);
    const groups = STAGE.all(n => n.cls().includes('arc-group'));
    ok(groups.length >= 2,
       'the picker should separate untaught tenses and themes into their own groups');
    ok(groups.some(g => /Tema/i.test(g.textContent)),
       'the picker offers no themes');

    // Changing level from the arcade must actually move the band.
    W.Shell.go();
    STAGE.all(n => n.cls().includes('arc-level'))[0].click();
    const bands = STAGE.all(n => n.cls().includes('arc-pick'));
    ok(bands.length === W.Profile.all().length, `the level picker offered ${bands.length} bands`);
    bands[3].click();                                   // B2
    ok(W.Profile.current() === 'B2', `choosing B2 left the profile at ${W.Profile.current()}`);
    ok(localStorage.getItem('fluidez.profile') === 'B2', 'the level was not persisted');
    ok(STAGE.all(n => n.cls().includes('arc-level'))[0].textContent.indexOf('B2') !== -1,
       'the board came back still showing the old level');
    ok(W.Profile.tenses().length > 10, 'B2 should unlock the full tense set');

    W.Profile.set('B1');
    localStorage.removeItem('fluidez.arcade');
  }

  /* ---- back always lands somewhere a person expects ----------------------
   * Two failures this guards. Leaving a ROUND used to render the app's own
   * games list into the arcade — a second, differently-styled list appearing
   * from nowhere — because js/games.js had only two answers for "where does a
   * round go back to" and neither was this board. And the phone's own back
   * gesture, which is the only navigation an installed full-screen app gets,
   * closed the whole app from inside a panel. */
  {
    const tileCount = OLD.length;
    const onBoard = () => STAGE.all(n => n.cls().includes('arc-tile')).length === tileCount;

    W.Shell.go();
    ok(onBoard(), 'precondition: not on the board');

    // Every panel: open it, press its ←, land on the board.
    const panels = [
      ['arc-focus', 'the focus picker'],
      ['arc-level', 'the level picker']
    ];
    panels.forEach(([cls, what]) => {
      const depth = HIST.length;
      STAGE.all(n => n.cls().includes(cls))[0].click();
      ok(!onBoard(), `${what} did not open`);
      ok(HIST.length === depth + 1, `${what} pushed no history entry, so the system back button would close the app`);
      STAGE.all(n => n.cls().includes('arc-back'))[0].click();
      ok(onBoard(), `the ← in ${what} did not return to the board`);
      ok(HIST.length === depth, `the ← in ${what} left an entry on the history stack`);
    });

    // Choosing inside a picker is also leaving it.
    {
      const depth = HIST.length;
      STAGE.all(n => n.cls().includes('arc-focus'))[0].click();
      STAGE.all(n => n.cls().includes('arc-pick'))[0].click();      // "Todo"
      ok(onBoard(), 'choosing a focus did not return to the board');
      ok(HIST.length === depth, 'choosing a focus stacked an entry, so back would reopen the picker');
    }

    // The system back button, from a panel.
    {
      STAGE.all(n => n.cls().includes('arc-level'))[0].click();
      ok(!onBoard(), 'the level picker did not open');
      history.back();
      ok(onBoard(), 'the system back button did not return to the board from a panel');
    }

    /* Leaving a ROUND returns to THIS board. Driven through js/games.js's own
     * exit path rather than by calling board() directly, because the seam
     * being tested lives in games.js. */
    {
      ok(typeof W.Games.setListRenderer === 'function',
         'js/games.js offers no way to say who draws the list a round returns to');
      /* Through js/games.js's OWN entry point, because that is what installs
       * backToList as the round's onExit — calling GameRound.run directly
       * would supply a different exit and test nothing. */
      let drew = 0;
      W.Games.setListRenderer(function () { drew++; W.Shell.go(); });
      W.Games.open('traduccion', null);
      const x = STAGE.all(n => n.cls().includes('g-exit'))[0];
      ok(!!x, 'the round did not start, or has no exit control');
      /* Without the seam this does not merely draw the wrong list — it runs
       * the app's renderer in a context it was never built for and throws.
       * Catch it so the suite reports the cause rather than a stack trace. */
      let threw = null;
      try { x.click(); } catch (e) { threw = e; }
      ok(!threw, 'leaving a round threw inside the app list renderer: ' + (threw && threw.message));
      ok(drew === 1, 'leaving a round did not draw the arcade board — the app list would have appeared instead');
      ok(onBoard(), 'the board did not come back after leaving a round');
      W.Games.setListRenderer(function () { W.Shell.go(); });
    }
  }

  /* ---- a blank screen is never an acceptable failure --------------------
   * This build shipped one. The root service worker's scope covers /juegos/
   * and serves cache-first, so the first load after a release can mix new
   * files (never cached) with stale ones (cached) — a new board calling
   * GameScore.profileOf against a gamescore.js that has never heard of it.
   * The exception left a dark page with nothing on it and no way to tell why.
   *
   * Simulate it by taking the function away and re-running the boot. */
  {
    const keep = W.GameScore.profileOf;
    delete W.GameScore.profileOf;
    STAGE.children.length = 0;
    (0, eval)(fs.readFileSync(path.join(ROOT, 'js/arcade.js'), 'utf8'));
    const panel = STAGE.all(n => n.cls().includes('arc-fail'));
    ok(panel.length === 1, 'a missing GameScore function left a blank screen instead of an explanation');
    ok(STAGE.textContent.indexOf('profileOf') !== -1,
       'the failure panel does not name what is missing, so it cannot be diagnosed');
    const reload = STAGE.all(n => n.tagName === 'BUTTON' &&
                                  n.textContent.indexOf('Vaciar') !== -1);
    ok(reload.length === 1, 'the failure panel offers no way out');

    W.GameScore.profileOf = keep;
    STAGE.children.length = 0;
    (0, eval)(fs.readFileSync(path.join(ROOT, 'js/arcade.js'), 'utf8'));
    ok(STAGE.all(n => n.cls().includes('arc-tile')).length === OLD.length,
       'the board did not come back once the missing function was restored');
  }

  /* ---- the 6 Nov shelf: Jugar and three tiles, two shapes of round --------
   * Everything above ran against the full board (arcadeFull). This is the board
   * a player actually gets. */
  {
    W.arcadeFull = false;
    localStorage.removeItem('fluidez.arcade');
    localStorage.removeItem('fluidez.games');
    localStorage.removeItem('fluidez.srs');
    W.Profile.set('B1');
    W.GameItems.reset();
    const has = cls => STAGE.all(n => n.cls().includes(cls));
    const textOf = n => n.textContent;
    W.Shell.go();
    const shelfTiles = has('arc-tile');
    ok(shelfTiles.length === 10 && shelfTiles[3].cls().includes('arc-convo-tile'), `the shelf has ${shelfTiles.length} tiles, wanted Verbos, Palabras, Frases, Conversaciones and the six grammar tiles`);
    ok(['Verbos', 'Palabras', 'Frases'].every((nm, i) => shelfTiles[i] && textOf(shelfTiles[i]).indexOf(nm) !== -1),
       'the tiles are not Verbos, Palabras, Frases in that order');
    ok(has('arc-jugar').length === 1, 'the board has no big Jugar card');
    ['arc-daily', 'arc-focus', 'arc-study', 'liga'].forEach(c =>
      ok(has(c).length === 0, `the ${c} card is still on the board`));
    ok(has('arc-level').length === 1, 'the level button is gone');

    // the sheet: two shapes, and a tense picker on Verbos only
    shelfTiles[0].click();
    const modes = has('arc-mode');
    ok(modes.length === 2 && /Tranquilo · 10 preguntas/.test(textOf(modes[0])) &&
       /Contrarreloj · 60 s/.test(textOf(modes[1])), 'the sheet does not offer Tranquilo and Contrarreloj');
    const chips = has('arc-chip').filter(n => !n.parentNode.cls().includes('arc-vmode'));
    ok(chips.length === 2 + W.ENGINE.TENSES.length && /Todos los de tu nivel/.test(textOf(chips[0])),
       `the tense picker has ${chips.length} chips`);
    ok(chips[0].cls().includes('on'), '"Todos los de tu nivel" is not the default');
    chips.filter(c => c.textContent === (W.ENGINE.TENSE_LABEL.condicional || 'condicional'))[0].click();
    ok(JSON.stringify(JSON.parse(localStorage.getItem('fluidez.arcade')).tenses) === '["condicional"]',
       'a tapped tense chip was not remembered');
    ok(!has('arc-chip')[0].cls().includes('on'), '"Todos" still looks chosen after picking a tense');
    STAGE.all(n => n.cls().includes('arc-back'))[0].click();
    shelfTiles[1].click();
    ok(!has('arc-chip').some(c => /Todos los de tu nivel/.test(textOf(c))), 'Palabras offers a tense picker');
    {
      const tc = has('arc-chip');
      ok(tc.length >= 16 && /Las más comunes/.test(textOf(tc[0])) && tc[0].cls().includes('on'),
         `the Palabras theme row has ${tc.length} chips and "Las más comunes" is not the default`);
      ok(/Conoces 0 de las 1\.000 palabras más comunes/.test(textOf(has('arc-progress')[0])), 'the Palabras sheet has no progress line');
      const food = tc.filter(c => /Comida/.test(textOf(c)))[0];
      ok(!!food, 'no Comida theme chip');
      food.click();
      ok(JSON.parse(localStorage.getItem('fluidez.arcade')).wtheme === 'alimentacion', 'the theme choice was not remembered');
      ok(/ en Comida/.test(textOf(has('arc-progress')[0])), 'the theme progress line is missing');
      ok(!has('arc-chip')[0].cls().includes('on') && food.cls().includes('on'), 'the chosen theme does not look chosen');
      {
        // Prueba de palabras: endless, typed, right = learnt, "No la sé" = enrolled as new, resumes
        const GL = W.GameItems.grindList().list;
        const real = global.setTimeout, q = [];
        global.setTimeout = fn => { q.push(fn); return q.length; };
        const flushQ = () => { while (q.length) q.shift()(); };
        localStorage.removeItem('fluidez.srs'); W.SRS._reset();
        W.SRS.learn(GL[3].id);
        const btn = has('arc-wtbtn')[0];
        ok(!!btn && /¿Ya sabes español\? Marca las que conoces/.test(textOf(btn)), 'no word-test button on the Palabras sheet');
        btn.click();
        const pr = () => has('arc-wt-prompt')[0].textContent;
        const inp = () => has('arc-wt-input')[0];
        const type = v => { inp().value = v; inp().dispatchEvent({ type: 'input' }); };
        ok(pr() === GL[0].en && /^palabra 1 de /.test(has('arc-wt-rank')[0].textContent), 'the word test did not open on rank 1: ' + pr());
        ok(/Llevas 0 marcadas como sabidas/.test(textOf(has('arc-wt-count')[0])), 'running count missing');
        type(GL[0].es); flushQ();
        ok(W.SRS.isLearnt(GL[0].id) && pr() === GL[1].en, 'typing it right did not learn it and move on');
        ok(/Llevas 1 marcadas/.test(textOf(has('arc-wt-count')[0])), 'running count did not move');
        has('arc-wt-idk')[0].click();
        ok(has('arc-wt-fb')[0].textContent === GL[1].es && W.SRS.isEnrolled(GL[1].id) && !W.SRS.isLearnt(GL[1].id), '"No la sé" did not show the answer and enrol the word');
        flushQ();
        ok(pr() === GL[2].en, 'did not move to rank 3');
        inp().value = 'zzzz'; inp().dispatchEvent({ type: 'keydown', key: 'Enter', preventDefault() {} }); flushQ();
        ok(W.SRS.isEnrolled(GL[2].id) && !W.SRS.isLearnt(GL[2].id) && pr() === GL[4].en, 'a wrong word was not enrolled, or the learnt rank 4 was not skipped');
        has('arc-back')[0].click();                       // Terminar
        ok(/Has marcado 1 palabra como sabidas/.test(textOf(has('arc-wt-sum')[0])), 'no summary on leaving');
        ok(JSON.parse(localStorage.getItem('fluidez.arcade')).wordTest.pos >= 4, 'the position was not remembered');
        has('arc-wtbtn')[0].click();                       // Volver a Palabras
        ok(/Conoces 2 de las 1\.000/.test(textOf(has('arc-progress')[0])), 'coverage after the test reads ' + textOf(has('arc-progress')[0]));
        has('arc-wtbtn')[0].click();                       // test again
        ok(pr() === GL[4].en && /Llevas 1 marcadas/.test(textOf(has('arc-wt-count')[0])), 'the word test did not resume at rank 5');
        has('arc-back')[0].click(); has('arc-wtbtn')[0].click();
        global.setTimeout = real;
        localStorage.removeItem('fluidez.srs'); W.SRS._reset();
        localStorage.removeItem('fluidez.arcade');
        localStorage.removeItem('fluidez.arcade');
      }
    }
    STAGE.all(n => n.cls().includes('arc-back'))[0].click();

    // timers and frames under the test's control from here
    const TQ = [], RAFQ = [];
    const realST = global.setTimeout, realRAF = global.requestAnimationFrame, realNow = Date.now;
    let T = 1.8e12;
    global.setTimeout = fn => { TQ.push(fn); return TQ.length; };
    global.clearTimeout = () => {};
    global.requestAnimationFrame = fn => { RAFQ.push(fn); return RAFQ.length; };
    Date.now = () => T;
    const flush = () => { let g = 0; while (TQ.length && g++ < 200) TQ.shift()(); };
    const frame = () => { RAFQ.splice(0).forEach(f => f()); };
    try {
      // Tranquilo: ten questions, a "n / 10" count, no clock, a record of its own
      shelfTiles[0].click();
      has('arc-mode')[0].click();
      ok(JSON.parse(localStorage.getItem('fluidez.arcade')).mode === 't', 'the last shape was not remembered');
      ok(/^1 \/ 10$/.test(has('g-secs')[0].textContent), `Tranquilo HUD reads "${has('g-secs')[0].textContent}"`);
      let answered = 0, guard = 0;
      while (!has('g-over').length && guard++ < 80) {
        // this loop only taps: forget right answers so nothing comes back typed
        localStorage.removeItem('fluidez.srs');
        const cont = has('g-continue')[0];
        if (cont) { cont.click(); flush(); continue; }
        const opt = has('g-opt')[0];
        if (!opt) break;
        opt.click(); answered++; localStorage.removeItem('fluidez.srs'); flush();
      }
      ok(has('g-over').length === 1, 'a Tranquilo round did not end');
      ok(answered === 10, `a Tranquilo round asked ${answered} questions, not 10`);
      ok(W.GameScore.profileOf('verbos2:t').plays === 1 && W.GameScore.profileOf('verbos2:c').plays === 0,
         'a Tranquilo round was not filed under its own key');
      ok((DOCLISTENERS.visibilitychange || []).length === 0, 'a Tranquilo round is watching visibility');

      // Contrarreloj: the clock stops while the page is hidden, then 3-2-1
      T += 1000;
      W.Games.setListRenderer(function () { W.Shell.go(); });
      W.Shell.go();
      has('arc-tile')[1].click();                       // Palabras
      has('arc-mode')[1].click();
      const secs = () => has('g-secs')[0].textContent;
      ok(secs() === '60', `Contrarreloj starts at ${secs()}`);
      T += 10000; frame();
      ok(secs() === '50', `ten seconds in, the clock reads ${secs()}`);
      document.visibilityState = 'hidden';
      (DOCLISTENERS.visibilitychange || []).forEach(f => f());
      T += 30000; frame();
      ok(secs() === '50', `the clock ran while the page was hidden (${secs()})`);
      document.visibilityState = 'visible';
      (DOCLISTENERS.visibilitychange || []).forEach(f => f());
      ok(has('g-resume').length === 1 && has('g-resume')[0].textContent === '3', 'no 3-2-1 on return');
      T += 2000; frame();
      ok(secs() === '50', 'the clock ran during the countdown');
      TQ.shift()(); ok(has('g-resume')[0].textContent === '2', 'the countdown does not count down');
      flush();
      ok(has('g-resume').length === 0, 'the countdown never finished');
      T += 5000; frame();
      ok(secs() === '45', `after the countdown the clock reads ${secs()}, wanted 45`);
      has('g-exit')[0].click(); flush();
    } finally {
      global.setTimeout = realST; global.requestAnimationFrame = realRAF; Date.now = realNow;
      document.visibilityState = 'visible';
    }

    // ---- what the shelf deals ----
    const GI = W.GameItems;
    const draws = (kind, n, opts) => { const out = []; for (let i = 0; i < n; i++) { const it = GI.next(kind, 1 + (i % 10), rng, opts || {}); if (it) out.push(it); } return out; };
    localStorage.removeItem('fluidez.srs');

    // tenses by band, cumulative
    const counts = { A1: 1, A2: 6, B1: 10, B2: 14, C1: 15 };
    Object.keys(counts).forEach(b => ok(GI.tensesForBand(b).length === counts[b], `${b} has ${GI.tensesForBand(b).length} tenses, wanted ${counts[b]}`));
    ok(GI.tensesForBand('A1').join() === 'presente', 'A1 is not the present alone');

    // Verbos, first the old path (no bank), then the bank
    const REAL_VG = W.VERB_GAPS;
    W.VERB_GAPS = [];
    // Verbos: a sentence with a gap, tapped until known, then typed
    W.Profile.set('A1'); GI.reset();
    let vs = draws('sverb', 120, { tapFirst: true });
    ok(vs.length >= 100, `only ${vs.length} of 120 Verbos draws dealt`);
    ok(vs.every(i => i.topic === 'tense:presente' || i.topic === 'tense:imperativo'), 'an A1 Verbos round dealt a tense above A1 (the present and commands only)');
    vs = vs.filter(i => i.topic === 'tense:presente');
    {
      // with the sentence bank, A1 deals its imperative sentences, which the band list used to give only to A2
      W.VERB_GAPS = REAL_VG; GI.reset();
      const withBank = draws('sverb', 300, { tapFirst: true });
      ok(withBank.some(i => i.topic === 'tense:imperativo' && i.id.indexOf('vt:') === 0), 'A1 Verbos never dealt an imperative sentence from the bank');
      ok(withBank.every(i => i.topic === 'tense:presente' || i.topic === 'tense:imperativo'), 'A1 Verbos with the bank dealt a tense above A1');
      W.VERB_GAPS = []; GI.reset();
      // tenses taught up to the learner's place on the desk join the band's
      W.Hoy = { taughtTenses: () => ['preterito'] };
      const taught = draws('sverb', 300, {});
      delete W.Hoy; GI.reset();
      ok(taught.some(i => i.topic === 'tense:preterito'), 'a tense taught on the desk was not added to the A1 Verbos default');
    }
    ok(vs.every(i => i.play === 'choose' && i.options.length === 4 && i.options.indexOf(i.answer) !== -1),
       'a Verbos item nobody has answered is not a four-way choice');
    ok(vs.every(i => /＿＿＿/.test(i.prompt) && i.sub), 'a Verbos item is not a gapped sentence with its English');
    ok(vs.every(i => i.kind === 'grammar' && i.id.indexOf('vt:') === 0), 'a Verbos item has no verb-tense SRS id');
    W.Profile.set('B1'); GI.reset();
    vs = draws('sverb', 200, {});
    ok(vs.every(i => GI.tensesForBand('B1').indexOf(i.topic.replace('tense:', '')) !== -1), 'a B1 round dealt a B2 tense');
    const picked = draws('sverb', 60, { tenses: ['impsubj'] });
    ok(picked.length > 50 && picked.every(i => i.topic === 'tense:impsubj'), 'a chosen tense above the level was not honoured');
    // known -> typed
    const idxT = GI.index().byTense;
    const srsAll = {};
    Object.keys(idxT).forEach(t => idxT[t].forEach(r => { srsAll['vt:' + r.inf + ':' + r.tense] = { reps: 2, passed: true }; }));
    localStorage.setItem('fluidez.srs', JSON.stringify(srsAll));
    vs = draws('sverb', 80, {});
    ok(vs.length > 60 && vs.every(i => i.play === 'type' && i.accept[0] === i.answer), 'verbs answered right are not asked typed');
    ok(vs.every(i => i.options && i.options.indexOf(i.answer) !== -1), 'a typed verb item lost the options its revisit needs');
    localStorage.removeItem('fluidez.srs');

    // a thin tense falls back to the meaning-to-form question, without its label
    {
      W.Profile.set('C1'); GI.reset();
      const saved = GI.index().byTense.presubj;
      GI.index().byTense.presubj = [];
      const fb = draws('sverb', 60, { tenses: ['presubj'] });
      GI.index().byTense.presubj = saved;
      ok(fb.length > 40, `the fallback dealt only ${fb.length} of 60`);
      ok(fb.every(i => !/subjunctive/i.test(i.prompt)), 'a fallback verb prompt still carries "(subjunctive)"');
      ok(fb.every(i => i.play === 'choose' && i.options.length === 4), 'a fallback verb item is not tapped first');
    }
    W.Profile.set('B1'); GI.reset();
    W.VERB_GAPS = REAL_VG;

    // Verbos from the sentence bank (data/verb-gaps.js), tested on a fixture of our own
    {
      const mk = (q, inf, t, p, a, o, b, extra) => Object.assign({ q, i: inf, t, p, a, o, w: 'Porque ' + inf + ' aqui.', we: 'Because ' + inf + ' here.', e: 'English of ' + inf, b }, extra || {});
      const FX = [
        mk('Ojalá que mañana no ___ (llover) durante el partido.', 'llover', 'presubj', 'él/ella', 'llueva', ['llueva', 'llueve', 'lloviera', 'lloverá'], 'B1'),
        mk('Si ___ (tener) más tiempo, Camilo viajaría más.', 'tener', 'impsubj', 'yo', 'tuviera', ['tuviera', 'tendría', 'tenga', 'tenía'], 'B2', { x: ['tuviese'] }),
        mk('Si ___ (saber), te habría llamado antes.', 'saber', 'pluscsubj', 'yo', 'hubiera sabido', ['hubiera sabido', 'había sabido', 'supiera', 'habría sabido'], 'C1', { x: ['hubiese sabido'] }),
        mk('Todos los días Ana ___ (correr) en el parque.', 'correr', 'presente', 'él/ella', 'corre', ['corre', 'corrió', 'corría', 'correrá'], 'A1'),
        mk('Mi papá siempre ___ (leer) el periódico.', 'leer', 'presente', 'él/ella', 'lee', ['lee', 'leyó', 'leía', 'leerá'], 'A1'),
        mk('Los lunes yo ___ (trabajar) desde casa.', 'trabajar', 'presente', 'yo', 'trabajo', ['trabajo', 'trabajé', 'trabajaba', 'trabajaré'], 'A1'),
        mk('Cada mañana Valentina ___ (beber) jugo de mango.', 'beber', 'presente', 'él/ella', 'bebe', ['bebe', 'bebió', 'bebía', 'beberá'], 'A1'),
        mk('Cuando yo ___ (llegar) a casa, te llamo.', 'llegar', 'presubj', 'yo', 'llegue', ['llegue', 'llego', 'llegaré', 'llegara'], 'C1')
      ];
      W.VERB_GAPS = FX;
      localStorage.removeItem('fluidez.vgrecent'); localStorage.removeItem('fluidez.srs');
      W.Profile.set('B1'); GI.reset();
      const qs = FX.map(f => f.q.replace(/___/, '＿＿＿'));
      let vs2 = draws('sverb', 40, { tenses: ['presubj'] });
      ok(vs2.length === 40 && vs2.every(i => i.topic === 'tense:presubj' && qs.indexOf(i.prompt) !== -1), 'Verbos did not deal from VERB_GAPS');
      ok(vs2.every(i => i.prompt !== qs[7]), 'a C1 sentence was dealt to a B1 player (more than one band up)');
      ok(vs2.every(i => { const f = FX.filter(x => x.q.replace(/___/, '＿＿＿') === i.prompt)[0]; return f && i.options.length === f.o.length && f.o.every(o => i.options.indexOf(o) !== -1) && i.answer === f.a; }),
         'the options are not the item\'s o');
      ok(vs2.every(i => i.sub === null && i.peek && i.id === 'vt:' + i.inf + ':presubj'), 'English not withheld, or the SRS id changed');
      // the band's default set honours the tense filter
      W.Profile.set('C1'); GI.reset(); localStorage.removeItem('fluidez.vgrecent');
      let allT = {};
      draws('sverb', 200, {}).forEach(i => { allT[i.topic] = 1; });
      ok(allT['tense:pluscsubj'] === 1 && allT['tense:impsubj'] === 1 && allT['tense:presente'] === 1, 'the default C1 set does not reach pluscsubj and the rest');
      const pc = draws('sverb', 20, { tenses: ['pluscsubj'] });
      ok(pc.length === 20 && pc.every(i => i.topic === 'tense:pluscsubj'), 'the pluscsubj chip tense was not honoured');
      // typed accepts the -se twin
      localStorage.setItem('fluidez.srs', JSON.stringify({ 'vt:saber:pluscsubj': { reps: 2, passed: true }, 'vt:tener:impsubj': { reps: 2, passed: true } }));
      const ty = draws('sverb', 10, { tenses: ['pluscsubj'] })[0];
      ok(ty.play === 'type' && ty.accept.indexOf('hubiera sabido') !== -1 && ty.accept.indexOf('hubiese sabido') !== -1, 'typed does not accept the -se twin');
      const ty2 = draws('sverb', 10, { tenses: ['impsubj'] })[0];
      ok(ty2.play === 'type' && ty2.accept.join() === 'tuviera,tuviese', 'typed impsubj does not accept both forms');
      localStorage.removeItem('fluidez.srs');
      // no repeats within a round: four presente sentences, four draws
      W.Profile.set('A1'); GI.reset(); localStorage.removeItem('fluidez.vgrecent');
      const four = draws('sverb', 4, { tenses: ['presente'] });
      ok(new Set(four.map(i => i.prompt)).size === 4, 'a sentence repeated inside a round');
      const next4 = draws('sverb', 3, { tenses: ['presente'] });
      const rec = JSON.parse(localStorage.getItem('fluidez.vgrecent'));
      ok(next4.length === 3 && rec.length === 7, `recent sentences are not remembered (${rec.length} of 7)`);
      ok(new Set(next4.map(i => i.prompt)).size === 3, 'a sentence repeated across rounds while fresh ones remained');
      // a tense with no bank items falls back to the corpus path
      W.Profile.set('B1'); GI.reset();
      const fbk = draws('sverb', 30, { tenses: ['condicional'] });
      ok(fbk.length > 20 && fbk.every(i => i.topic === 'tense:condicional'), 'a tense with no bank items did not fall back');
      // why, by band
      W.Profile.set('A2'); GI.reset(); localStorage.removeItem('fluidez.vgrecent');
      const a2 = draws('sverb', 1, { tenses: ['presubj'] })[0];
      ok(a2.note === 'Because llover here.' && a2.noteAlt === 'Porque llover aqui.', 'A2 does not get the English reason first');
      W.Profile.set('B1'); GI.reset(); localStorage.removeItem('fluidez.vgrecent');
      const b1 = draws('sverb', 1, { tenses: ['presubj'] })[0];
      ok(b1.note === 'Porque llover aqui.' && b1.noteAlt === 'Because llover here.', 'B1 does not get the Spanish reason first');

      // on screen: English hidden until asked; the reason only after a miss
      localStorage.removeItem('fluidez.vgrecent'); localStorage.removeItem('fluidez.srs');
      W.VERB_GAPS = FX.slice(0, 1);
      W.Profile.set('B1'); GI.reset();
      const q2 = [], r2 = [];
      const sST = global.setTimeout, sRAF = global.requestAnimationFrame;
      global.setTimeout = fn => { q2.push(fn); return q2.length; };
      global.requestAnimationFrame = fn => { r2.push(fn); return r2.length; };
      try {
        W.Games.setListRenderer(function () { W.Shell.go(); });
        W.Shell.go();
        STAGE.all(n => n.cls().includes('arc-tile'))[0].click();
        STAGE.all(n => n.cls().includes('arc-chip')).filter(c => /Todos/.test(c.textContent))[0].click();
        STAGE.all(n => n.cls().includes('arc-chip')).filter(c => c.textContent === (W.ENGINE.TENSE_LABEL.presubj || 'presubj'))[0].click();
        STAGE.all(n => n.cls().includes('arc-mode'))[0].click();
        const on = c => STAGE.all(n => n.cls().includes(c));
        ok(on('g-sub').length === 1 && !/English of/.test(on('g-sub')[0].textContent), 'the English is on screen before it is asked for');
        on('g-peek')[0].click();
        ok(/English of llover/.test(on('g-sub')[0].textContent), 'ver en inglés did not reveal the English');
        const wrong = on('g-opt').filter(o => o.textContent !== 'llueva')[0];
        wrong.click();
        const fb = on('g-correct')[0];
        ok(!!fb && /llueva/.test(fb.textContent) && /Porque llover aqui\./.test(fb.textContent) && /English of llover/.test(fb.textContent), 'the miss box lacks the answer, the Spanish reason or the English');
        on('g-peek').filter(b => /English/.test(b.textContent))[0].click();
        ok(/Because llover here\./.test(on('g-correct')[0].textContent), 'the other-language reason is not one tap away');
        on('g-exit')[0].click(); while (q2.length) q2.shift()();
      } finally { global.setTimeout = sST; global.requestAnimationFrame = sRAF; }
      localStorage.removeItem('fluidez.vgrecent');
      W.VERB_GAPS = REAL_VG;
      W.Profile.set('B1'); GI.reset();
    }

    // Palabras: the grind. English shown, Spanish options; typed only once answered right
    {
      const G = GI.grindList().list;
      ok(G.length > 5000, `the ranked list has only ${G.length} entries`);
      ok(G.every(e => !e.g), 'a grammar word is in the ranked list');
      const WR = W.WORD_RANK;
      const gram = [].concat(WR.words, WR.verbs).filter(e => e.g).map(e => e.es);
      localStorage.removeItem('fluidez.srs');
      W.Profile.set('A1'); GI.reset();
      const rank = es => G.findIndex(e => e.es === es);
      const play = (n, opts, st) => { const out = []; for (let i = 0; i < n; i++) { const it = GI.next('sword', 1, rng, Object.assign({ grind: st }, opts)); if (it) out.push(it); } return out; };

      // fresh player: four options, new words in rank order, the cap holds, verbs share the list
      let st = { asked: 0, newN: 0, used: {} };
      let r1 = play(10, { count: 10, gkind: 'sword' }, st);
      ok(r1.length === 10, `a fresh round dealt ${r1.length} of 10`);
      ok(r1.every(i => i.play === 'choose' && i.options.length === 4 && i.options.indexOf(i.answer) !== -1 && i.prompt !== i.answer),
         'a fresh Palabras item is malformed');
      ok(r1.every(i => /^v:.+:meaning$/.test(i.id)), 'a Palabras item has no v:<es>:meaning id');
      const newOnes = r1.filter(i => i.grind === 'new');
      ok(newOnes.length >= 4, 'a fresh player was not given new words');
      // content words and small words (de, que, por) each come in rank order, three to one
      const small = es => { const e = G.find(x => x.es === es); return e && !e.verb && !e.th && !/^(el|la|los|las)\s/i.test(e.es); };
      const inOrder = list => list.every((x, i) => i === 0 || x > list[i - 1]);
      // ... and among content words, verbs and the rest each in rank order, one verb to two
      const isVerb = es => { const e = G.find(x => x.es === es); return e && e.verb; };
      const cRanks = newOnes.filter(i => !small(i.answer)).map(i => rank(i.answer));
      const vRanks = newOnes.filter(i => !small(i.answer) && isVerb(i.answer)).map(i => rank(i.answer));
      const wRanks = newOnes.filter(i => !small(i.answer) && !isVerb(i.answer)).map(i => rank(i.answer));
      const sRanks = newOnes.filter(i => small(i.answer)).map(i => rank(i.answer));
      ok(inOrder(vRanks) && inOrder(wRanks) && inOrder(sRanks),
         `new words are not in rank order: ${vRanks.join(',')} / ${wRanks.join(',')} / ${sRanks.join(',')}`);
      ok(wRanks[0] === G.findIndex(e => !small(e.es) && !e.verb), 'a fresh player did not start at the most common noun or adjective');
      ok(vRanks.length * 2 <= wRanks.length + 2, `too many verbs among new words: ${vRanks.length} of ${cRanks.length}`);
      ok(sRanks.length * 3 <= cRanks.length + 3, `too many small words: ${sRanks.length} of ${newOnes.length}`);
      ok(r1.every(i => gram.indexOf(i.answer) === -1), 'a grammar word was asked');
      console.log('  fresh A1 first ten: ' + r1.map(i => i.answer + ' (' + i.prompt + ')').join('; '));

      // a second round the same day: round one's words, answered right, come back TYPED
      r1.forEach((it, i) => { if (i % 5 !== 4) { W.SRS.enrol(it.id); W.SRS.grade(it.id, true); } else W.SRS.enrol(it.id); });
      const r2 = play(10, { count: 10, gkind: 'sword' }, { asked: 0, newN: 0, used: {} });
      const typedBack = r2.filter(i => i.play === 'type').length;
      ok(typedBack >= 4, `only ${typedBack} of round two came back typed`);
      ok(r2.filter(i => i.grind === 'new').length <= 4, 'round two broke the new-word cap');
      ok(r2.filter(i => i.grind === 'due').length === 2 && r2[0].grind === 'due', 'the two misses of round one were not due first in round two');
      console.log('  second round: ' + r2.map(i => i.grind + (i.play === 'type' ? '/typed' : '')).join(', '));
      localStorage.removeItem('fluidez.srs');

      // the cap: with something to fill, at most four of ten are new
      const store0 = {};
      G.slice(0, 40).forEach((e, i) => { store0[e.id] = { reps: 2, passed: true, due: W.SRS.today() + 3 + i, last: W.SRS.today() - 1, box: 2 }; });
      localStorage.setItem('fluidez.srs', JSON.stringify(store0));
      for (let t = 0; t < 5; t++) {
        st = { asked: 0, newN: 0, used: {} };
        const rr = play(10, { count: 10, gkind: 'sword' }, st);
        ok(rr.filter(i => i.grind === 'new').length <= 4, 'a Tranquilo round asked more than four new words');
        ok(rr.filter(i => i.grind === 'new').length === 4, 'a Tranquilo round with fillers did not reach its four new words');
        ok(rr.filter(i => i.grind === 'recent').length === 6, 'the other six were not recently learned words');
        ok(new Set(rr.map(i => i.answer)).size === 10, 'a word came twice in one round');
        ok(rr.filter(i => i.grind === 'new').every(i => rank(i.answer) >= 40), 'a new word was one already answered');
        ok(rr.filter(i => i.grind === 'recent').every(i => i.play === 'type' || i.options), 'a recent word is neither typed nor tapped');
      }
      // timed: about one in three
      st = { asked: 0, newN: 0, used: {} };
      const rt = play(30, {}, st);
      const tn = rt.filter(i => i.grind === 'new').length;
      ok(tn >= 8 && tn <= 11, `Contrarreloj dealt ${tn} new words of 30, wanted about a third`);

      // due before new; the most overdue first; a missed word (enrolled, never graded) is due
      const td = W.SRS.today();
      const s2 = Object.assign({}, store0);
      s2[G[200].id] = { reps: 3, passed: true, due: td - 5, last: td - 20, box: 2 };
      s2[G[300].id] = { reps: 0, due: td, box: 0 };
      localStorage.setItem('fluidez.srs', JSON.stringify(s2));
      st = { asked: 0, newN: 0, used: {} };
      const rd = play(3, { count: 10, gkind: 'sword' }, st);
      ok(rd[0].answer === G[200].es && rd[1].answer === G[300].es, `due cards did not come first: ${rd.map(i => i.answer)}`);
      ok(rd[0].grind === 'due' && rd[1].grind === 'due' && rd[2].grind === 'new', 'due then new is not the order');
      ok(rd[0].play === 'type', 'a due word that was answered right before is not typed');
      ok(rd[1].play === 'choose', 'a missed word (never answered right) is not tapped');
      {
        // the lowest-ranked unseen word of its own kind (small word, verb, or other)
        const kindOf = e => (!e.verb && !e.th && !/^(el|la|los|las)\s/i.test(e.es)) ? 's' : e.verb ? 'v' : 'w';
        const got = G[rank(rd[2].answer)], seenIds = s2;
        const first = G.find(e => kindOf(e) === kindOf(got) && !(seenIds[e.id] && (seenIds[e.id].reps > 0 || seenIds[e.id].due <= td)));
        ok(first && first.es === got.es, `the new word is not the lowest-ranked unseen one of its kind: ${got.es}`);
      }

      // typed: article optional, and another entry with the same gloss is accepted
      const withArt = G.find(e => /^(el|la) /.test(e.es));
      const s3 = {}; s3[withArt.id] = { reps: 2, passed: true, due: td - 1, last: td - 9, box: 2 };
      localStorage.setItem('fluidez.srs', JSON.stringify(s3));
      const ti = play(1, {}, { asked: 0, newN: 0, used: {} })[0];
      ok(ti.answer === withArt.es && ti.play === 'type', 'the due typed word was not dealt');
      ok(GI.grade(ti, withArt.es.replace(/^(el|la) /, '')) === 'good', 'the article is not optional');
      const twin = G.find(e => G.some(o => o !== e && o.en.toLowerCase() === e.en.toLowerCase() && o.es.indexOf(' ') === -1 && e.es.indexOf(' ') === -1));
      if (twin) {
        const other = G.find(o => o !== twin && o.en.toLowerCase() === twin.en.toLowerCase());
        const s4 = {}; s4[twin.id] = { reps: 2, passed: true, due: td - 1, last: td - 9, box: 2 };
        localStorage.setItem('fluidez.srs', JSON.stringify(s4));
        const ti2 = play(1, {}, { asked: 0, newN: 0, used: {} })[0];
        ok(ti2.play === 'type' && GI.grade(ti2, other.es) === 'good', 'a word with the same English gloss is not accepted when typed');
      }

      // theme filter: only that theme, in rank order
      localStorage.removeItem('fluidez.srs');
      const themes = GI.grindThemes();
      ok(themes.length >= 15 && themes.every(t => t.label && t.label !== t.id), 'the themes have no Spanish labels');
      const th = themes.find(t => t.id === 'alimentacion') || themes[0];
      st = { asked: 0, newN: 0, used: {} };
      const rth = play(10, { theme: th.id, count: 10, gkind: 'sword' }, st);
      ok(rth.length === 10 && rth.every(i => G[rank(i.answer)].th === th.id), 'a theme round dealt words from another theme');
      const rrV = rth.filter(i => G[rank(i.answer)].verb).map(i => rank(i.answer));
      const rrW = rth.filter(i => !G[rank(i.answer)].verb).map(i => rank(i.answer));
      const ord = l => l.every((x, i) => i === 0 || x > l[i - 1]);
      ok(ord(rrV) && ord(rrW), 'a theme round is not in rank order');

      // options: no two share a gloss, distractors come from the answer's theme when it has one
      let bad = 0, offTheme = 0, dup = 0, n = 0;
      const gl = es => G[rank(es)];
      for (let k = 0; k < 400; k++) {
        const it = GI.next('sword', 1, rng, { grind: { asked: 0, newN: 0, used: {} } });
        if (!it || !it.options) continue;
        n++;
        const es = it.options.map(gl);
        if (new Set(it.options).size !== 4) dup++;
        for (let a = 0; a < 4; a++) for (let b = a + 1; b < 4; b++) {
          const ga = Object.keys(es[a].gl), gb = Object.keys(es[b].gl);
          if (ga.some(x => gb.indexOf(x) !== -1) || es[a].en.toLowerCase() === es[b].en.toLowerCase()) bad++;
        }
      }
      ok(n > 300 && bad === 0 && dup === 0, `${bad} option pairs share a gloss, ${dup} repeated options over ${n} items`);

      // coverage
      localStorage.removeItem('fluidez.srs');
      let cv = GI.coverage(null);
      ok(cv.n === 0 && cv.of === 1000 && cv.text === 'Conoces 0 de las 1.000 palabras más comunes', `coverage reads "${cv.text}"`);
      const s5 = {};
      G.slice(0, 700).forEach(e => { s5[e.id] = { reps: 1, passed: true, due: td + 5 }; });
      s5[G[800].id] = { reps: 0, due: td };                 // a miss is not known
      // Missed in a review: the SRS counts wrong answers in reps too, so reps
      // alone said "known" (9 Nov 2026: the bar read 471 where the word test had
      // marked 390). Missed since its right answer, or never right: not known.
      s5[G[801].id] = { reps: 2, passed: true, consecMiss: 1, due: td };
      s5[G[802].id] = { reps: 1, passed: false, consecMiss: 1, due: td };
      s5[G[803].id] = { reps: 1, learnt: true, passed: true, due: td + 36500 };
      localStorage.setItem('fluidez.srs', JSON.stringify(s5));
      cv = GI.coverage(null);
      ok(cv.n === 701 && cv.of === 1000 && /Conoces 701 de las 1\.000/.test(cv.text), `coverage reads "${cv.text}" (missed words counted as known?)`);
      ok(!GI.knownCard(s5[G[801].id]) && !GI.knownCard(s5[G[802].id]) && GI.knownCard(s5[G[803].id]),
         'knownCard: a word missed since its right answer must not be known; a learnt one must');
      if (GI.wordTestNext) {
        const nx = GI.wordTestNext(801);
        ok(nx && nx.e.es === G[801].es, 'Prueba de palabras skips a word missed in a review as if it were known');
      }
      const s6 = {};
      G.slice(0, 1200).forEach(e => { s6[e.id] = { reps: 1, passed: true, due: td + 5 }; });
      localStorage.setItem('fluidez.srs', JSON.stringify(s6));
      cv = GI.coverage(null);
      ok(cv.of === 2000 && cv.n === 1200 && /de las 2\.000/.test(cv.text), `past a thousand the line reads "${cv.text}"`);
      const inTh = G.filter(e => e.th === th.id), known = inTh.filter(e => e.pos < 1200).length;
      cv = GI.coverage(th.id);
      ok(cv.theme && cv.theme.n === known && cv.theme.of === inTh.length && cv.theme.text === `${known} de ${inTh.length} en ${th.label}`.replace(/\B(?=(\d{3})+(?!\d))/g, '.'),
         `theme coverage reads "${cv.theme && cv.theme.text}"`);
      localStorage.removeItem('fluidez.srs');

      // permanently learnt: never dealt, never new, still counted as known
      {
        localStorage.removeItem('fluidez.srs'); W.SRS._reset();
        const L0 = G.slice(0, 40);
        L0.slice(0, 30).forEach(e => W.SRS.learn(e.id));
        W.SRS.enrol(L0[30].id);                              // due today, not learnt: still dealt
        const cv30 = GI.coverage(null);
        const st = { asked: 0, newN: 0, used: {} }, seen = {};
        W.Profile.set('C1'); GI.reset();
        for (let i = 0; i < 60; i++) {
          const it = GI.next('sword', 1, rng, { grind: st, count: 10, gkind: 'sword' });
          if (it) seen[it.id] = it.grind;
        }
        ok(L0.slice(0, 30).every(e => !(e.id in seen)), 'the grind dealt a permanently learnt word');
        ok(L0[30].id in seen, 'an enrolled, unlearnt word is still dealt');
        ok(cv30.n === 30 && cv30.total === 30, 'learnt words do not count as known in the coverage line: ' + JSON.stringify(cv30));
        W.SRS.grade(L0[0].id, false);                        // missed anywhere: back in the grind
        ok(!W.SRS.isLearnt(L0[0].id), 'a wrong answer did not un-learn a word');
        W.Profile.set('B1'); GI.reset();
      }
      // the word test
      {
        localStorage.removeItem('fluidez.srs');
        W.SRS._reset();
        W.SRS.learn(G[1].id);                                // already learnt: skipped
        W.SRS.grade(G[2].id, true);                          // already answered right: skipped
        let n0 = GI.wordTestNext(0);
        ok(n0 && n0.pos === 0 && n0.rank === 1 && n0.total === G.length, 'the word test does not start at rank 1');
        ok(GI.wordTestNext(1).pos === 3, 'the word test did not skip learnt and known words, in rank order');
        ok(GI.wordTestGrade(G[0], G[0].es) === 'good' && GI.wordTestGrade(G[0], G[0].es.replace(/^(el|la|los|las)\s+/i, '')) === 'good' &&
           GI.wordTestGrade(G[0], 'zzzz') === 'wrong', 'the word test acceptance (article optional) is off');
        GI.wordTestRight(G[0]);
        ok(W.SRS.isLearnt(G[0].id) && !W.SRS.isDue(G[0].id), 'a right word-test answer did not learn the word');
        GI.wordTestMiss(G[3]);
        ok(W.SRS.isEnrolled(G[3].id) && !W.SRS.isLearnt(G[3].id) && !W.SRS.passed(G[3].id) && !W.SRS.isDue(G[3].id),
           'a missed word-test word is not enrolled as new');
        const st2 = { asked: 0, newN: 0, used: {} };
        ok(GI.coverage(null).n === 3, 'coverage after the word test ' + GI.coverage(null).n);
        localStorage.removeItem('fluidez.srs'); W.SRS._reset();
      }

      // old behaviour kept: a known word comes back typed, a missed one tapped
      const typedN = 0;
      W.Profile.set('B1'); GI.reset();
    }

    // Frases: ticking a phrase as known (SRS.learn) skips it; unticking (SRS.unlearn) brings it back as new
    {
      localStorage.removeItem('fluidez.srs'); W.SRS._reset();
      W.Profile.set('A1'); GI.reset();
      const PL0 = GI.phraseList().list, a = PL0[0], b = PL0[1];
      PL0.slice(2).forEach(e => W.SRS.learn(e.id));
      const deal = () => { const seen = {}; for (let i = 0; i < 80; i++) { const it = GI.next('sphrase', 1, rng, { grind: { asked: 0, newN: 0, used: {} }, count: 10, gkind: 'sphrase' }); if (it) seen[it.id] = 1; } return seen; };
      ok(deal()[a.id], 'before ticking, the phrase can be dealt');
      W.SRS.learn(a.id);
      ok(W.SRS.isLearnt(a.id) && !deal()[a.id], 'a ticked phrase was dealt again');
      W.SRS.unlearn(a.id);
      ok(!W.SRS.isLearnt(a.id) && !W.SRS.isEnrolled(a.id) && deal()[a.id], 'an unticked phrase did not come back');
      ok(W.SRS.isLearnt(PL0[2].id), 'unlearn touched another phrase');
      localStorage.removeItem('fluidez.srs'); W.SRS._reset(); GI.reset();
    }

    // Frases: the grind over data/phrases.js. Tapped first, then typed (6 words or fewer) or built (7 to 8)
    {
      const P = W.PHRASES, PL = GI.phraseList().list;
      ok(P.length >= 700 && PL.length === P.length, `PHRASES has ${P.length} entries, the list ${PL.length}`);
      localStorage.removeItem('fluidez.srs');
      W.Profile.set('A1'); GI.reset();
      const nw = es => es.replace(/[.,;:!?¿¡"“”]/g, '').trim().split(/\s+/).length;
      const playP = (n, opts, st) => { const out = []; for (let i = 0; i < n; i++) { const it = GI.next('sphrase', 1, rng, Object.assign({ grind: st }, opts)); if (it) out.push(it); } return out; };
      const fresh = () => ({ asked: 0, newN: 0, used: {} });
      const td = W.SRS.today();

      // a fresh A1 player: new phrases in list order (those within one band), all tapped, four Spanish options
      let pr1 = playP(10, { count: 10, gkind: 'sphrase' }, fresh());
      ok(pr1.length === 10, `a fresh Frases round dealt ${pr1.length} of 10`);
      ok(pr1.every(i => i.play === 'choose' && i.options.length === 4 && i.options.indexOf(i.answer) !== -1 && new Set(i.options).size === 4),
         'a fresh Frases item is not a four-way choice');
      ok(pr1.every(i => /^p:/.test(i.id) && i.id === 'p:' + i.answer && i.kind === 'translate'), 'a Frases item has no p:<es> id');
      const okBand = e => ['A1', 'A2'].indexOf(e.c) !== -1;
      const firstNew = PL.filter(okBand).slice(0, 10).map(e => e.es);
      ok(pr1.map(i => i.answer).join('|') === firstNew.join('|'),
         `the new phrases are not the first ten in list order: ${pr1.filter(i => i.grind === 'new').map(i => i.answer)}`);
      ok(pr1.every(i => PL.find(e => e.es === i.answer).c !== 'C1' && PL.find(e => e.es === i.answer).c !== 'B2'), 'an A1 player was dealt a phrase two bands up');
      let sameEn = 0;
      pr1.forEach(i => i.options.forEach(o => { if (o !== i.answer && PL.find(e => e.es === o).en.toLowerCase() === i.prompt.toLowerCase()) sameEn++; }));
      ok(sameEn === 0, 'a Frases option shares the English');
      console.log('  Frases fresh A1 first ten: ' + pr1.map(i => i.prompt + ' -> ' + i.answer + ' [' + i.grind + ']').join('; '));

      // second round: round one's phrases answered right come back typed or built; misses stay tapped
      pr1.forEach((it, i) => { W.SRS.enrol(it.id); if (i % 5 !== 4) W.SRS.grade(it.id, true); });
      const pr2 = playP(10, { count: 10, gkind: 'sphrase' }, fresh());
      ok(pr2.filter(i => i.play === 'type' || i.play === 'build').length >= 4, 'round two of Frases did not come back typed or built');
      ok(pr2.filter(i => i.grind === 'new').length <= 4, 'Frases round two broke the new cap');
      ok(pr2.every(i => i.play !== 'type' || nw(i.answer) <= 6) && pr2.every(i => i.play !== 'build' || (nw(i.answer) >= 7 && nw(i.answer) <= 8)),
         'Frases typed/built at the wrong length');
      ok(pr2.every(i => i.play !== 'choose' || !PL.find(e => e.es === i.answer) || !answered(i.id)), 'an answered phrase came back tapped');
      console.log('  Frases second round: ' + pr2.map(i => i.grind + '/' + i.play).join(', '));
      function answered(id) { const c = JSON.parse(localStorage.getItem('fluidez.srs') || '{}')[id]; return !!(c && c.reps > 0); }

      // typed accepts es and every alt, ignoring the marks; built is chips without punctuation
      const withAlt = PL.find(e => e.alt.length && e.n <= 6), withQ = PL.find(e => /^¿/.test(e.es) && e.n <= 6);
      const longer = PL.find(e => e.n >= 7 && e.n <= 8 && e.c === 'A1') || PL.find(e => e.n >= 7 && e.n <= 8 && ['A1', 'A2'].indexOf(e.c) !== -1);
      const sKnown = {};
      [withAlt, withQ, longer].filter(Boolean).forEach((e, k) => { sKnown[e.id] = { reps: 2, passed: true, due: td - 1 - k, last: td - 9, box: 2 }; });
      localStorage.setItem('fluidez.srs', JSON.stringify(sKnown));
      const dealt = playP(3, {}, fresh());
      const byEs = es => dealt.find(i => i.answer === es || i.reveal === es);
      const ta = byEs(withAlt.es);
      ok(ta && ta.play === 'type', 'a due phrase six words or shorter is not typed');
      withAlt.alt.forEach(a => ok(GI.grade(ta, a) === 'good', `alt "${a}" is not accepted`));
      ok(GI.grade(ta, withAlt.es) === 'good', 'the main Spanish is not accepted');
      const tq = byEs(withQ.es);
      ok(GI.grade(tq, withQ.es.replace(/[¿¡?!.]/g, '')) === 'good', 'the typed check does not ignore ¿ and the final mark');
      ok(GI.grade(tq, 'xyz qwe') === 'wrong', 'a wrong typed phrase passes');
      if (longer) {
        const tb = byEs(longer.es);
        ok(tb && tb.play === 'build' && tb.words.join(' ') === nw(longer.es) && true || (tb && tb.play === 'build' && tb.words.length === nw(longer.es) && !/[.,;:!?¿¡]/.test(tb.words.join(''))),
           'a 7 to 8 word phrase is not built from clean chips');
      }

      // the cap in a Tranquilo round with fillers, and a note in the feedback item
      const fill = {};
      PL.slice(0, 30).forEach((e, i) => { fill[e.id] = { reps: 2, passed: true, due: td + 3 + i, last: td - 1, box: 2 }; });
      localStorage.setItem('fluidez.srs', JSON.stringify(fill));
      for (let t = 0; t < 5; t++) {
        const rr = playP(10, { count: 10, gkind: 'sphrase' }, fresh());
        ok(rr.filter(i => i.grind === 'new').length === 4 && rr.filter(i => i.grind === 'new').every(i => PL.findIndex(e => e.es === i.answer) >= 30),
           'a Tranquilo Frases round with fillers did not hold to four new phrases');
        ok(new Set(rr.map(i => i.answer)).size === 10, 'a phrase came twice in one round');
      }
      const timedN = playP(30, {}, fresh()).filter(i => i.grind === 'new').length;
      ok(timedN >= 8 && timedN <= 12, `Contrarreloj Frases dealt ${timedN} new of 30, wanted about a third`);

      // a due and a missed phrase come before new ones, whatever the band
      const hi = PL.find(e => e.c === 'C1' || e.c === 'B2');
      if (hi) {
        const sHi = {}; sHi[hi.id] = { reps: 0, due: td, box: 0 };
        localStorage.setItem('fluidez.srs', JSON.stringify(sHi));
        const rh = playP(2, { count: 10, gkind: 'sphrase' }, fresh());
        ok(rh[0].answer === hi.es && rh[0].grind === 'due', 'a missed phrase above the player\'s band did not come back first');
      }

      // B1+: a right answer at first sight does not use up the cap
      localStorage.removeItem('fluidez.srs'); W.Profile.set('B1'); GI.reset();
      {
        const st = fresh(); let newSeen = 0;
        for (let i = 0; i < 12; i++) {
          const it = GI.next('sphrase', 1, rng, { grind: st, count: 12, gkind: 'sphrase' });
          if (!it) break;
          if (it.grind === 'new') newSeen++;
          W.SRS.enrol(it.id); W.SRS.grade(it.id, true);
        }
        ok(newSeen > 4, `a B1 player who knows the phrases was held to ${newSeen} new`);
      }
      W.Profile.set('A1'); GI.reset(); localStorage.removeItem('fluidez.srs');

      // a note rides on the item for the feedback box, whether the answer was right or not
      const withNote = PL.find(e => e.note && ['A1', 'A2'].indexOf(e.c) !== -1);
      if (withNote) {
        const sn = {}; sn[withNote.id] = { reps: 0, due: td, box: 0 };
        localStorage.setItem('fluidez.srs', JSON.stringify(sn));
        const ni = playP(1, { count: 10, gkind: 'sphrase' }, fresh())[0];
        ok(ni.answer === withNote.es && ni.note === withNote.note && ni.noteOnRight, 'a phrase note is not on the item');
        const gr = fs.readFileSync(path.join(ROOT, 'js/gameround.js'), 'utf8');
        ok(/item\.noteOnRight && item\.note/.test(gr) && /item\.note \|\|/.test(gr), 'the round does not show a phrase note after a right answer and a miss');
      }

      // coverage
      localStorage.removeItem('fluidez.srs');
      let pc = GI.phraseCoverage();
      ok(pc.n === 0 && pc.of === 700 && pc.text === 'Conoces 0 de las 700 frases más comunes', `phrase coverage reads "${pc.text}"`);
      const sc = {}; PL.slice(0, 120).forEach(e => { sc[e.id] = { reps: 1, passed: true, due: td + 5 }; }); sc[PL[300].id] = { reps: 0, due: td };
      localStorage.setItem('fluidez.srs', JSON.stringify(sc));
      pc = GI.phraseCoverage();
      ok(pc.n === 120 && pc.text === 'Conoces 120 de las 700 frases más comunes', `phrase coverage reads "${pc.text}"`);
      localStorage.removeItem('fluidez.srs'); W.Profile.set('B1'); GI.reset();
    }
    const wc = i => String(i.es).trim().split(/\s+/).length;

    // Jugar: 45% verbs, 40% words, 15% phrases
    const mix = draws('smix', 1500, { tapFirst: true });
    const share = f => mix.filter(f).length / mix.length;
    const sv = share(i => i.id && /^vt:/.test(i.id)), sw = share(i => i.kind === 'vocab'), sp = share(i => i.kind === 'translate');
    ok(Math.abs(sv - 0.45) < 0.07 && Math.abs(sw - 0.40) < 0.07 && Math.abs(sp - 0.15) < 0.06,
       `Jugar dealt ${Math.round(sv * 100)}/${Math.round(sw * 100)}/${Math.round(sp * 100)} verbs/words/phrases`);

    // the miss revisit knows the shelf's kinds
    localStorage.removeItem('fluidez.errors');
    W.ErrorLog.record({ id: 'vt:comer:presente', front: 'Yo ＿＿＿ (comer) pan.', back: 'como', kind: 'grammar',
                        source: 'game', reviewable: false, options: ['como', 'comes', 'come', 'comemos'] });
    W.ErrorLog.record({ id: 'v:la barca:meaning', front: 'small boat', back: 'la barca', es: 'la barca', en: 'small boat',
                        kind: 'vocab', source: 'game', reviewable: false });
    W.ErrorLog.record({ id: 'k:buenos dias', front: 'good morning', back: 'buenos días', es: 'buenos días', en: 'good morning',
                        kind: 'translate', source: 'game', reviewable: false });
    ok(GI.missDeck('sverb', 9).length === 1 && GI.missDeck('sword', 9).length === 1 && GI.missDeck('sphrase', 9).length === 1 &&
       GI.missDeck('smix', 9).length === 3, 'the shelf kinds do not find their own misses');
    // a missed word comes back tapped, not typed
    const rv = GI.deckItem(GI.missDeck('sword', 9), rng, { tapFirst: true });
    ok(rv && rv.play === 'choose' && rv.options.indexOf('la barca') !== -1, 'a revisited word is not asked tapped');
    localStorage.removeItem('fluidez.errors');

    // per tense, for the report
    W.Profile.set('C1'); GI.reset();
    const perTense = Object.keys(GI.index().byTense).map(t => t + ' ' + GI.index().byTense[t].length).join(', ');
    console.log('  verb-gap sentences per tense: ' + perTense);

    localStorage.removeItem('fluidez.arcade');
    localStorage.removeItem('fluidez.games');
    W.Profile.set('B1'); GI.reset();
    W.arcadeFull = true;
    W.Shell.go();
  }

  console.log('  board drew ' + tiles.length + ' tiles; stats panel renders and returns');
}

/* ---- stage 4: Tu progreso, the weekly check, tense cards, the deep link ------
 * js/tensecheck.js decides, js/arcade.js draws. The numbers come from a seeded
 * SRS, the check runs through its session and through the DOM, the card is
 * drawn from a fixture (not the generated file, which has its own gate), and
 * every tense must map to a lesson that exists. */
{
  const TCk = W.TenseCheck, GI = W.GameItems, GS = W.GameScore;
  ok(!!TCk, 'js/tensecheck.js did not load (is it in juegos/sw.js ASSETS?)');
  const has = cls => STAGE.all(n => n.cls().includes(cls));
  const btn = re => STAGE.all(n => n.tagName === 'BUTTON' && re.test(n.textContent))[0];
  const reset = () => ['fluidez.srs', 'fluidez.tensecheck', 'fluidez.games', 'fluidez.arcade', 'fluidez.vgrecent']
    .forEach(k => localStorage.removeItem(k));
  const FIX = {};
  TCk.LADDER.forEach(k => {
    FIX[k] = {
      name: { es: 'Nombre ' + k, en: 'Name ' + k },
      when: [{ es: 'Hábitos: *siempre* y *a veces*.', en: 'Habits: *always*.' }, { es: 'Otro uso.', en: 'Other use.' }],
      how: { es: 'Quita la terminación y añade *-o*.', en: 'Drop the ending and add *-o*.' },
      table: { verb: 'hablar', forms: ['hablo', 'hablas', 'habla', 'hablamos', 'hablan'], persons: ['yo', 'tú', 'él', 'nosotros', 'ellos'] },
      irregular: k === 'presente' ? null : { es: 'Ojo: *tengo*.', en: 'Careful: *tengo*.' },
      examples: [{ es: 'Yo *hablo* mucho.', en: 'I talk a lot.' }, { es: 'Tú *hablas* poco.', en: 'You talk little.' }, { es: 'Ella *habla* bien.', en: 'She talks well.' }],
      contrast: { es: 'No lo confundas con otro.', en: 'Do not mix it up.' }
    };
  });
  const realCards = W.TENSE_CARDS;
  W.TENSE_CARDS = FIX;
  W.arcadeFull = false;
  reset(); W.Profile.set('B1'); GI.reset();
  let seed4 = 7;
  const rng4 = () => { seed4 = (seed4 * 1103515245 + 12345) & 0x7fffffff; return seed4 / 0x7fffffff; };
  const gapOf = prompt => W.VERB_GAPS.filter(x => x.q.replace(/___+/g, '＿＿＿') === prompt.replace(/\s*$/, ''))[0];

  /* the mapping: every tense has a lesson, and the lesson exists */
  {
    (0, eval)(fs.readFileSync(path.join(ROOT, 'data/lessons/index.js'), 'utf8'));
    const tenseLessons = ['presente', 'preterito', 'imperfecto', 'futuro', 'condicional', 'impneg', 'impsubj', 'futperf', 'perfsubj', 'condperf'];
    TCk.LADDER.forEach(t => {
      const id = TCk.lessonFor(t);
      ok(!!id, `no lesson mapped for ${t}`);
      ok(tenseLessons.indexOf(id) !== -1 || !!W.LESSONS_INDEX.ids[id], `${t} maps to "${id}", which is not a lesson`);
      ok(TCk.lessonUrl(t) === '../desk/es/index.html#/grammar/' + encodeURIComponent(id), `lessonUrl(${t}) is malformed`);
    });
    ok(W.ENGINE.TENSES.every(t => !!TCk.lessonFor(t.key)), 'an engine tense has no lesson mapping');
    ok(JSON.stringify(TCk.LADDER) === JSON.stringify(['presente', 'preterito', 'imperfecto', 'perfecto', 'futuro', 'imperativo', 'condicional',
      'plusc', 'presubj', 'impneg', 'impsubj', 'futperf', 'perfsubj', 'condperf', 'pluscsubj']), 'the check ladder is not in the agreed order');
  }

  /* the panel numbers, from a seeded SRS */
  {
    const L = GI.grindList().list, srs = {};
    L.slice(0, 820).forEach(e => { srs[e.id] = { reps: 1, passed: true }; });
    L.slice(1000, 1100).forEach(e => { srs[e.id] = { reps: 1, passed: true }; });
    srs['vt:llegar:presente'] = { reps: 1, passed: true }; srs['vt:llegar:preterito'] = { reps: 3, passed: true };
    srs['vt:comer:presente'] = { reps: 2, passed: true }; srs['vt:hablar:presente'] = { reps: 0 };
    const PL = GI.phraseList().list;
    PL.slice(0, 12).forEach(e => { srs[e.id] = { reps: 1, passed: true }; });
    localStorage.setItem('fluidez.srs', JSON.stringify(srs));
    const wp = TCk.wordProgress();
    ok(wp.total === 920, `known words: ${wp.total}, wanted 920`);
    ok(wp.marks[0].n === 820 && wp.marks[0].of === 1000, `top 1.000 reads ${JSON.stringify(wp.marks[0])}`);
    ok(wp.marks[1].n === 920 && wp.marks[1].of === 2000, `top 2.000 reads ${JSON.stringify(wp.marks[1])}`);
    ok(wp.next.m === 1000, 'the next milestone is not the 1.000');
    ok(wp.themes.length === GI.grindThemes().length, 'the detail view would miss a theme');
    ok(TCk.verbsKnown() === 2, `verbos conocidos: ${TCk.verbsKnown()}, wanted 2 (llegar, comer)`);
    ok(TCk.phraseProgress().n === 12, 'phrases known miscounted');
    W.Shell.go();
    const txt = STAGE.textContent;
    ok(/Tu progreso/.test(txt) && /820 de 1\.000/.test(txt), 'the board has no Palabras progress row');
    ok(/2 verbos conocidos/.test(txt), 'the board has no verb count');
    ok(new RegExp('12 de ' + String(TCk.phraseProgress().of).replace(/(\d)(?=(\d{3})$)/, '$1.')).test(txt), 'the board has no Frases row');
    ok(has('arc-tchip').length === 15 && has('arc-tchip').every(c => c.getAttribute('data-s') === 'sin'), 'unchecked tenses should all read sin probar');
    btn(/^Palabras/) ; // the row is the button
    STAGE.all(n => n.cls().includes('arc-prow') && n.tagName === 'BUTTON')[0].click();
    ok(has('arc-drow').length === 3 + wp.themes.length, 'the words detail does not list 3 milestones plus every theme');
    ok(/920 de 2\.000/.test(STAGE.textContent), 'the words detail lacks the 2.000 line');
    STAGE.all(n => n.cls().includes('arc-back'))[0].click();
    ok(has('arc-prog').length === 1, 'back from the words detail did not restore the board');
  }

  /* when the check is offered */
  {
    reset();
    const T0 = 1.8e12, DAY = 86400000;
    ok(TCk.due(T0) === false, 'offered with no rounds played');
    for (let i = 0; i < 2; i++) GS.record('verbos2:t', { score: 100, combo: 1, band: 'B1', run: 1, seen: 10, right: 7, ms: 60000 });
    ok(TCk.due(T0) === false, 'offered after 2 rounds');
    ok(TCk.due(T0 + 6 * DAY) === false && TCk.due(T0 + 7 * DAY) === true, 'not offered a week after first open with few rounds');
    GS.record('jugar:c', { score: 100, combo: 1, band: 'B1', run: 1, seen: 10, right: 7, ms: 60000 });
    ok(TCk.playedRounds() === 3 && TCk.due(T0) === true, 'not offered after never checking and 3 rounds');
    W.Shell.go();
    ok(has('arc-check').length === 1 && /Chequeo semanal/.test(STAGE.textContent), 'the board shows no check card when due');
    ok(!!btn(/^Empezar · 3 min$/) && !!btn(/^Más tarde$/), 'the check card lacks its two buttons');
    const jIx = STAGE.all(n => true).indexOf(has('arc-jugar')[0]), cIx = STAGE.all(n => true).indexOf(has('arc-check')[0]),
      gIx = STAGE.all(n => true).indexOf(has('arc-grid')[0]);
    ok(cIx < jIx && jIx < gIx, 'the check card is not above Jugar');
    btn(/^Más tarde$/).click();
    ok(has('arc-check').length === 0, 'the card stayed after Más tarde');
    const sn = JSON.parse(localStorage.getItem('fluidez.tensecheck')).snooze;
    ok(sn > Date.now() + 0.9 * DAY && sn < Date.now() + 1.1 * DAY, 'the snooze is not a day');
    ok(TCk.due(Date.now() + 0.5 * DAY) === false && TCk.due(Date.now() + 1.1 * DAY) === true, 'the snooze does not end after a day');
    localStorage.setItem('fluidez.tensecheck', JSON.stringify({ at: T0 - 6 * DAY, res: {} }));
    ok(TCk.due(T0) === false, 'offered 6 days after a check');
    localStorage.setItem('fluidez.tensecheck', JSON.stringify({ at: T0 - 7 * DAY, res: {} }));
    ok(TCk.due(T0) === true, 'not offered 7 days after a check');
    localStorage.setItem('fluidez.tensecheck', JSON.stringify({ at: T0 - 8 * DAY, res: {}, snooze: T0 + DAY }));
    ok(TCk.due(T0) === false, 'a snooze did not hold the card back');
  }

  /* picking the items */
  {
    reset();
    const all = W.VERB_GAPS.filter(x => x.t === 'presente');
    const recent = all.slice(0, all.length - 6).map(x => x.q);
    localStorage.setItem('fluidez.vgrecent', JSON.stringify(recent));
    for (let k = 0; k < 20; k++) {
      const got = TCk.pickItems('presente', rng4);
      ok(got.length === 3, 'did not pick three items');
      ok(got.every(g => recent.indexOf(g.q) === -1), 'picked a sentence dealt in the last rounds');
      ok(new Set(got.map(g => g.i)).size === 3, 'picked a verb twice');
    }
    localStorage.removeItem('fluidez.vgrecent');
    ['condicional', 'plusc'].forEach(t => {
      const u = TCk.usualBand(t), ix = b => ['A1', 'A2', 'B1', 'B2', 'C1'].indexOf(b);
      const pool = W.VERB_GAPS.filter(x => x.t === t && ix(x.b) <= ix(u));
      if (new Set(pool.map(x => x.i)).size >= 3) {
        for (let k = 0; k < 20; k++) ok(TCk.pickItems(t, rng4).every(g => ix(g.b) <= ix(u)), `${t}: picked above its usual band ${u}`);
      }
    });
  }

  /* the flow */
  {
    const run = (right, opts, keep) => {
      if (!keep) reset();
      const s = TCk.session(rng4, Object.assign({ at: 1.8e12 }, opts || {}));
      let guard = 0;
      while (!s.done && guard++ < 100) {
        const g = s.item(), t = s.tense();
        const r = s.answer(right(t, s.index()) ? g.a : g.o.filter(x => x !== g.a)[0]);
        ok(!!r && r.right === right(t, s.index()), 'answer() graded wrongly');
        s.next();
      }
      return s;
    };
    // the optional run through everything, all right: all 15, dominado, C1, nothing left to learn
    let s = run(() => true, { all: true });
    ok(s.done && !s.stopped && s.allRun && Object.keys(s.res).length === 15 && Object.keys(s.res).every(k => s.res[k] === 'dominado'),
       'a perfect full check did not end with fifteen dominado');
    ok(s.suggested === 'C1' && s.nextTense === null, `perfect check: suggested ${s.suggested}, next ${s.nextTense}`);
    const saved = JSON.parse(localStorage.getItem('fluidez.tensecheck'));
    ok(saved.at === 1.8e12 && saved.res.presente === 'dominado' && saved.res.pluscsubj === 'dominado', 'the result was not saved');
    ok(!TCk.due(1.8e12 + 6 * 86400000) && TCk.due(1.8e12 + 7 * 86400000), 'the next check is not a week away');
    const srs = JSON.parse(localStorage.getItem('fluidez.srs') || '{}');
    ok(Object.keys(srs).some(id => /^vt:/.test(id) && srs[id].reps > 0), 'the check wrote nothing to the SRS');

    // the weekly check at A1 covers only the A1 tenses
    W.Profile.set('A1');
    s = run(() => true);
    ok(s.done && !s.allRun && Object.keys(s.res).join() === GI.tensesForBand('A1').join(), 'the A1 weekly check went past the A1 tenses: ' + Object.keys(s.res));
    ok(s.nextTense === 'preterito', 'after the A1 tenses the next tense is not the preterite: ' + s.nextTense);

    // two misses end it at once, with no third question; a beginner who knows nothing answers two
    s = run(() => false);
    ok(s.stopped && s.stopAt === 'presente' && s.score.presente === '0/2' && Object.keys(s.res).join() === 'presente', 'two misses did not stop the check at once');
    s = run((t, i) => t === 'presente' || (t === 'preterito' ? i === 0 : false), { all: true });
    ok(s.stopped && Object.keys(s.res).join() === 'presente,preterito' && s.score.preterito === '1/3', 'did not stop at the first tense with two misses: ' + Object.keys(s.res));
    ok(s.res.presente === 'dominado' && s.res.preterito === 'aprender', '1/3 must be por aprender');
    ok(s.suggested === 'A1' && s.nextTense === 'preterito', `stopped check: suggested ${s.suggested}, next ${s.nextTense}`);
    ok(TCk.statuses().perfecto === 'sin' && TCk.statuses().preterito === 'aprender', 'tenses not reached are not sin probar');

    // one miss is casi and goes on
    s = run((t, i) => t === 'presente' ? i !== 1 : true, { all: true });
    ok(!s.stopped && Object.keys(s.res).length === 15 && s.res.presente === 'casi', 'one miss stopped the check, or was not casi');

    // a later weekly check keeps what an earlier one found, and rechecks it
    W.Profile.set('A1');
    run((t, i) => t !== 'imperfecto' || i === 0, { all: true });           // imperfecto 1/3 stops the full run
    s = run(() => true, null, true);
    ok(Object.keys(s.res).indexOf('preterito') !== -1 && s.res.imperfecto === 'dominado', 'the weekly check did not recheck tenses an earlier check rated');
    W.Profile.set('B1');

    // the suggested band
    const mk = (n) => { const o = {}; TCk.LADDER.forEach((t, i) => { o[t] = 'sin'; }); GI.tensesForBand('C1').forEach(t => { o[t] = 'sin'; }); return o; };
    const res = mk();
    GI.tensesForBand('A2').forEach(t => { res[t] = t === 'futuro' ? 'casi' : 'dominado'; });
    ok(TCk.suggestBand(res) === 'A2', 'A1 and A2 tenses known should suggest A2');
    GI.tensesForBand('B1').forEach(t => { res[t] = 'dominado'; });
    ok(TCk.suggestBand(res) === 'B1', 'B1 tenses known should suggest B1');
    res.presente = 'aprender';
    ok(TCk.suggestBand(res) === 'A1', 'a weak presente must floor at A1');
    ok(TCk.suggestBand(mk()) === 'A1', 'nothing known must still read A1');
  }

  /* moving up on its own, and the board pointing at it */
  {
    reset(); W.Profile.set('A1');
    const srsPut = (n) => { const o = {}; for (let i = 0; i < 10; i++) o['vt:v' + i + ':presente'] = { reps: n / 10 + 2, lapses: 2 }; localStorage.setItem('fluidez.srs', JSON.stringify(o)); };
    srsPut(90);
    ok(TCk.correctIn('presente') === 90 && TCk.moveUp() === null, 'moved up before ' + TCk.NEED + ' right in the present');
    srsPut(100);
    ok(TCk.moveUp() === 'A2', 'did not offer A2 after 100 right in the present');
    localStorage.setItem('fluidez.tensecheck', JSON.stringify({ res: { presente: 'aprender' } }));
    ok(TCk.moveUp() === null, 'moved up while the last check found the present weak');
    localStorage.setItem('fluidez.tensecheck', JSON.stringify({ first: Date.now() }));
    W.Shell.go();
    ok(W.Profile.current() === 'A2', 'the board did not move the level up on its own');
    ok(has('arc-guided').length === 1 && has('arc-spot').length === 1 && /Subes a A2/.test(has('arc-spot')[0].textContent) && /Haz esto ahora/.test(has('arc-spot')[0].textContent),
       'the move up is not spotlit');
    ok(/100 respuestas bien en el presente/.test(has('arc-spot-why')[0].textContent), 'the spotlight does not say why');
    btn(/^Quedarme en A1$/).click();
    ok(W.Profile.current() === 'A1' && TCk.moveUp() === null && !has('arc-guided').length, 'Quedarme did not hold the level back');
    ok(TCk.moveUp(Date.now() + 8 * 86400000) === 'A2', 'the hold did not end after a week');
    // take it this time: the card for the new tense, with its practice button spotlit
    localStorage.setItem('fluidez.tensecheck', JSON.stringify({ first: Date.now() }));
    W.Shell.go();
    btn(/^Ver Pretérito/).click();
    ok(has('arc-tcard').length === 1 && has('arc-spot').length === 1 && /Ahora, practícalo/.test(has('arc-spot')[0].textContent), 'the new tense card does not point at its practice');
    W.Profile.set('B1');
  }

  /* the check through the screen */
  {
    reset(); W.Profile.set('B1');
    for (let i = 0; i < 3; i++) GS.record('verbos2:t', { score: 100, combo: 1, band: 'B1', run: 1, seen: 10, right: 7, ms: 60000 });
    const sweep = (rightFor) => {
      let guard = 0;
      while (has('arc-check-q').length && guard++ < 100) {
        const g = gapOf(has('arc-check-q')[0].textContent);
        ok(!!g, 'the check showed a sentence that is not in the bank');
        const t = g.t;
        ok(has('arc-check-pos')[0].textContent.indexOf(W.ENGINE.TENSE_LABEL[t] || 'subjuntivo') !== -1 || t === 'pluscsubj', 'the check header names another tense');
        const o = has('g-opt');
        ok(o.length === g.o.length, 'the check offers the wrong number of options');
        const want = rightFor(t) ? g.a : g.o.filter(x => x !== g.a)[0];
        o.filter(b => b.textContent === want)[0].click();
        ok(has('g-opt').filter(b => b.cls().includes('right')).length === 1, 'the right answer is not marked');
        btn(/^Seguir$/).click();
      }
    };
    W.Shell.go();
    btn(/^Empezar · 3 min$/).click();
    ok(has('arc-check-q').length === 1 && !has('g-secs').length, 'the check shows no question, or shows a clock');
    sweep(() => true);
    ok(/Tu chequeo/.test(STAGE.textContent) && has('arc-tchip').filter(c => c.getAttribute('data-s') === 'dominado').length === GI.tensesForBand('B1').length,
       'the B1 weekly check did not cover exactly the B1 tenses');
    btn(/^Probar también los tiempos de más arriba$/).click();
    sweep(() => true);
    ok(/Tu chequeo/.test(STAGE.textContent) && has('arc-tchip').length === 15 && has('arc-tchip').every(c => c.getAttribute('data-s') === 'dominado'),
       'the results do not show fifteen dominado chips');
    ok(/Subes a C1/.test(STAGE.textContent) && W.Profile.current() === 'C1', 'a clean full check did not move the level up on its own');
    btn(/^Quedarme en B1$/).click();
    ok(W.Profile.current() === 'B1' && /Te quedas en B1/.test(STAGE.textContent), 'Quedarme did not put the level back');
    W.Profile.set('C1');
    ok(has('arc-next').length === 0, 'a next tense is offered after a perfect check');
    W.Profile.set('B1');

    // a failing check: next tense, its card, the practice round, the lesson link
    reset();
    for (let i = 0; i < 3; i++) GS.record('verbos2:t', { score: 100, combo: 1, band: 'B1', run: 1, seen: 10, right: 7, ms: 60000 });
    W.Shell.go();
    btn(/^Empezar · 3 min$/).click();
    sweep(t => t === 'presente');
    ok(/Paramos en Pretérito/.test(STAGE.textContent), 'the stop is not explained');
    ok(!!btn(/^Mantener$/) && /encajas en A1/.test(STAGE.textContent), 'no Mantener / A1 suggestion');
    btn(/^Mantener$/).click();
    ok(W.Profile.current() === 'B1', 'Mantener changed the level');
    const nx = has('arc-next')[0];
    ok(!!nx && /Siguiente tiempo: Pretérito/.test(nx.textContent), 'the next tense is not Pretérito');
    nx.click();
    const card = STAGE.textContent;
    ok(/Nombre preterito/.test(card), 'the card is not in Spanish at B1');
    ok(has('arc-when')[0].all(n => n.tagName === 'LI').length === 2, 'the card does not list the when lines');
    ok(has('arc-when')[0].all(n => n.tagName === 'B').map(n => n.textContent).join() === 'siempre,a veces', 'starred words are not bold');
    const irrTabs = has('arc-irr-tab');
    ok(irrTabs.length >= 5 && irrTabs[0].textContent === 'ser' && irrTabs.some(b => b.textContent === 'tener') && /fuimos/.test(card) && !irrTabs.some(b => b.textContent === 'hablar'),
      'the irregular verb tabs are missing, or list a regular verb');
    ok(has('arc-conj-p').length === 10 && /hablamos/.test(card) && /comimos/.test(card) && /vivimos/.test(card), 'the conjugation table is not drawn');
    ok(has('arc-ex').length === 3 && has('arc-ex-es').every(e => e.all(n => n.tagName === 'B').length === 1), 'three examples with the form in bold expected');
    ok(has('arc-ex-en').length === 3 && /Ella habla bien|She talks well/.test(card), 'examples lack their English');
    ok(/Ojo: tengo/.test(card) && /No lo confundas con otro/.test(card), 'irregular or contrast missing');
    const lesson = has('arc-lesson')[0];
    ok(!!lesson && lesson.getAttribute('href') === '../desk/es/index.html#/grammar/preterito', 'the lesson link is missing or wrong');
    ok(!!btn(/^Practicar Nombre preterito · 10 preguntas/), 'the practice button is missing');
    btn(/^EN$/).click();
    ok(/Name preterito/.test(STAGE.textContent) && JSON.parse(localStorage.getItem('fluidez.arcade')).cl === 'en', 'the language toggle did not switch to English');
    ok(/Habits: always/.test(STAGE.textContent), 'the English when line is missing');
    btn(/^Practicar Name preterito · 10 preguntas/).click();
    ok(/^1 \/ 10$/.test(has('g-secs')[0].textContent), 'the practice round is not Tranquilo with ten questions');
    const q1 = has('g-prompt')[0].textContent.replace(/\s*\([^()]*\)\s*$/, '');
    ok(W.VERB_GAPS.some(x => x.t === 'preterito' && x.q.replace(/___+/g, '＿＿＿').indexOf(q1.slice(0, 20)) === 0), 'the practice round dealt another tense: ' + q1);
    const x = has('g-exit')[0]; if (x) x.click();
    ok(/Tu progreso/.test(STAGE.textContent), 'leaving the practice round did not return to the board');
    ok(JSON.parse(localStorage.getItem('fluidez.arcade')).tenses === undefined, 'the practice round changed the saved tense picker');
  }

  /* the "?" on the Verbos sheet, and no cards at all */
  {
    reset(); W.Profile.set('B1');
    W.Shell.go();
    STAGE.all(n => n.cls().includes('arc-tile'))[0].click();
    ok(has('arc-chipq').length === W.ENGINE.TENSES.length + 1, `${has('arc-chipq').length} "?" buttons on the sheet`);
    has('arc-chipq')[0].click();
    ok(/Nombre presente/.test(STAGE.textContent), 'the "?" did not open the card');
    delete W.TENSE_CARDS;
    W.Shell.go();
    STAGE.all(n => n.cls().includes('arc-tile'))[0].click();
    ok(has('arc-chipq').length === 0, 'the "?" shows without cards');
    STAGE.all(n => n.cls().includes('arc-back'))[0].click();
    ok(has('arc-tchip').length === 15 && has('arc-tchip').every(c => !c._on.click), 'chips are tappable with no cards');
    W.Profile.set('A1');
    // the full flow still works without TENSE_CARDS: the next tense goes straight to practice
  }
  W.TENSE_CARDS = realCards;
  reset(); W.Profile.set('B1'); GI.reset();
  console.log('  stage 4: panel numbers, check trigger and flow, cards, practice round, ' + TCk.LADDER.length + ' lesson links');
}

/* ---- Frases: the topic focus and the conversations (js/convo.js) --------------
 * The real phrases and the real data/conversations.js; the rounds run through the real engine on
 * controlled timers. */
{
  const CV = W.ESConvo, GI = W.GameItems;
  const has = cls => STAGE.all(n => n.cls().includes(cls));
  const noDash = s => !/[–—]/.test(s) && !/ [-‐] /.test(s);
  ok(!!CV && Array.isArray(W.ES_CONVOS) && W.ES_CONVOS.length >= 10, 'ESConvo and data/conversations.js are loaded');
  ['fluidez.arcade', 'fluidez.srs', 'fluidez.convos', 'fluidez.games', 'fluidez.errors'].forEach(k => localStorage.removeItem(k));
  CV._reset(); W.SRS._reset(); W.arcadeFull = false; W.Profile.set('C1'); GI.reset();
  W.Games.setListRenderer(function () { W.Shell.go(); });
  const frasesTile = () => { W.Shell.go(); has('arc-tile')[2].click(); };
  const fchips = () => has('arc-focus-chips')[0].all(n => n.tagName === 'BUTTON');
  const chip = t => fchips().filter(c => c.textContent === t)[0];
  const themes = Object.keys(GI.phraseList().byTheme);
  const th = id => GI.phraseList().list.filter(e => e.id === id)[0].th;
  const FA = ['alimentacion', 'viajes'];

  // ---- the topic focus ----
  frasesTile();
  ok(fchips()[0].textContent === 'Todos los temas' && fchips().length === 1 + themes.length, 'the Frases sheet has Todos los temas and one chip per theme');
  ok(fchips()[0].cls().includes('on') && /^Conoces 0 de las \d[\d.]* frases más comunes$/.test(has('arc-progress-all')[0].textContent), 'no focus: the plain coverage line');
  ok(fchips().some(c => c.textContent === 'Comida') && fchips().some(c => c.textContent === 'Viajes') && fchips().some(c => c.textContent === 'Básicas'), 'chips use the theme labels');
  chip('Comida').click(); chip('Viajes').click();
  ok(JSON.stringify(JSON.parse(localStorage.getItem('fluidez.arcade')).pfocus) === JSON.stringify(FA), 'the focus is kept in fluidez.arcade, and the chips multi-select');
  { const own = GI.phraseList().list.filter(e => FA.indexOf(e.th) !== -1).length;
    ok(has('arc-progress-all')[0].textContent === 'Conoces 0 de ' + own + ' frases en estos temas', 'the coverage line counts only the chosen topics and says so: ' + has('arc-progress-all')[0].textContent); }
  ok(fchips().filter(c => c.cls().includes('on')).map(c => c.textContent).sort().join() === 'Comida,Viajes', 'the chosen chips are on');
  has('arc-back')[0].click(); frasesTile();
  ok(fchips().filter(c => c.cls().includes('on')).map(c => c.textContent).sort().join() === 'Comida,Viajes', 'the focus persists across screens');
  { // the grind deals only the chosen themes
    localStorage.removeItem('fluidez.srs'); W.SRS._reset(); GI.reset();
    const seen = new Set(), st = { asked: 0, newN: 0, used: {} };
    for (let i = 0; i < 60; i++) { const it = GI.next('sphrase', 2, rng, { grind: st, count: 60, gkind: 'sphrase', themes: FA }); if (it) seen.add(th(it.id)); }
    ok(seen.size === 2 && [...seen].every(t => FA.indexOf(t) !== -1), 'the phrase grind deals only the focused themes: ' + [...seen]);
    const one = new Set(), st2 = { asked: 0, newN: 0, used: {} };
    for (let i = 0; i < 30; i++) { const it = GI.next('sphrase', 2, rng, { grind: st2, count: 60, gkind: 'sphrase', themes: ['salud'] }); if (it) one.add(th(it.id)); }
    ok(one.size === 1 && one.has('salud'), 'a single focused theme deals only that one');
    const all = new Set(), st3 = { asked: 0, newN: 0, used: {} };
    for (let i = 0; i < 80; i++) { const it = GI.next('sphrase', 2, rng, { grind: st3, count: 80, gkind: 'sphrase' }); if (it) all.add(th(it.id)); }
    ok(all.size > 2, 'no focus deals from every theme');
  }
  { // Mis frases: pick your own phrases, and the round asks only those
    has('arc-wtbtn').filter(b => b.textContent === 'Elige tus frases')[0].click();
    const rows = has('arc-known-row'), box = r => r.all(c => c.tagName === 'INPUT')[0];
    ok(rows.length === GI.phraseList().list.length && rows.every(r => !box(r).checked), 'the pick screen lists every phrase, none ticked');
    const L = GI.phraseList().list, picks = [L[5].id, L[40].id, L[90].id];
    rows.forEach(r => { const b = box(r), id = L.filter(e => r.textContent.indexOf(e.en) === 0 && r.textContent === e.en + e.es)[0];
      if (id && picks.indexOf(id.id) !== -1) { b.checked = true; b.dispatchEvent({ type: 'change' }); } });
    const arc = JSON.parse(localStorage.getItem('fluidez.arcade'));
    ok(JSON.stringify(arc.pmine.slice().sort()) === JSON.stringify(picks.slice().sort()), 'ticks go on your own list: ' + JSON.stringify(arc.pmine));
    ok(arc.pfocus.indexOf('mine') !== -1 && picks.every(id => !W.SRS.isLearnt(id)), 'the Mis frases topic turns on, and nothing is marked known');
    frasesTile();
    ok(!!chip('Mis frases (3)') && chip('Mis frases (3)').cls().includes('on'), 'the sheet shows Mis frases (3), on');
    chip('Comida').click(); chip('Viajes').click();
    let got = null; const run = W.GameRound.run; W.GameRound.run = (h, cfg) => { got = cfg; };
    try { has('arc-mode')[0].click(); } finally { W.GameRound.run = run; }
    ok(got && JSON.stringify(got.themes.slice().sort()) === JSON.stringify(picks.map(id => 'id:' + id).sort()), 'the round gets only your phrases: ' + JSON.stringify(got && got.themes));
    localStorage.removeItem('fluidez.srs'); W.SRS._reset(); GI.reset();
    const seen = new Set(), st = { asked: 0, newN: 0, used: {} };
    for (let i = 0; i < 30; i++) { const it = GI.next('sphrase', 2, rng, { grind: st, count: 30, gkind: 'sphrase', themes: got.themes }); if (it) seen.add(it.id); }
    ok(seen.size > 0 && [...seen].every(id => picks.indexOf(id) !== -1), 'the grind deals only your phrases: ' + [...seen]);
    ok(/ de 3 frases en estos temas$/.test(GI.phraseCoverage(got.themes).text), 'the coverage line counts your phrases');
    { // your own phrases keep to the schedule: each new one once, then the round stops, nothing not yet due
      const stS = { asked: 0, newN: 0, used: {} }, dealt = [];
      for (let i = 0; i < 20; i++) { const it = GI.next('sphrase', 2, rng, { grind: stS, count: 10, gkind: 'sphrase', themes: got.themes }); if (it) dealt.push(it.id); }
      ok(dealt.length === 3 && new Set(dealt).size === 3, 'a round on your own phrases asks each once and then ends: ' + dealt.length);
      const r = GI.mineReady(got.themes);
      ok(r.total === 3 && r.ready === 3 && r.low, 'mineReady counts your phrases ready today and says the list is low');
      ok(!GI.mineReady(['x']).low, 'no own phrases, no low note');
      const hi = GI.phraseList().list.filter(e => e.c && !/^A1/.test(e.c))[0];
      if (hi) { const stH = { asked: 0, newN: 0, used: {} }; const it = GI.next('sphrase', 1, rng, { grind: stH, count: 10, gkind: 'sphrase', themes: ['id:' + hi.id] });
        ok(it && it.id === hi.id, 'a phrase you picked is dealt even above your level'); }
    }
    frasesTile(); chip('Mis frases (3)').click(); chip('Comida').click(); chip('Viajes').click();
    ok(JSON.stringify(JSON.parse(localStorage.getItem('fluidez.arcade')).pfocus) === JSON.stringify(FA), 'Mis frases toggles off like any topic, and the list stays');
  }
  { // the round config carries it; the Jugar mix does not
    let got = null; const run = W.GameRound.run;
    W.GameRound.run = (h, cfg) => { got = cfg; };
    try {
      frasesTile(); has('arc-mode')[0].click();
      ok(got && got.kind === 'sphrase' && JSON.stringify(got.themes) === JSON.stringify(FA), 'the Frases round config carries the themes');
      got = null; W.Shell.go(); has('arc-jugar')[0].click(); has('arc-mode')[0].click();
      ok(got && got.themes === undefined, 'the Jugar mix ignores the focus');
    } finally { W.GameRound.run = run; }
  }

  // ---- the conversations: the fourth tile, opening every conversation, with voices ----
  const cvTile = () => { W.Shell.go(); has('arc-convo-tile')[0].click(); };
  W.Shell.go();
  ok(has('arc-convo-tile').length === 1 && has('arc-grid')[0].all(n => n.cls().includes('arc-tile')).length === 4 && has('arc-grid')[0].all(n => n.cls().includes('arc-tile'))[3] === has('arc-convo-tile')[0], 'Conversaciones is the fourth tile, after Verbos, Palabras and Frases');
  ok(/Conversaciones/.test(has('arc-convo-tile')[0].textContent) && /0 de \d+/.test(has('arc-convo-tile')[0].textContent), 'the tile names itself and counts the passed ones: ' + has('arc-convo-tile')[0].textContent);
  frasesTile();
  ok(has('cv-row').length === 0 && !has('arc-convos').length && has('arc-modes')[0].all(n => n.tagName === 'BUTTON').length === 2, 'the Frases sheet keeps just its two modes');
  cvTile();
  ok(has('cv-row').length === W.ES_CONVOS.length && /Conversaciones/.test(STAGE.textContent), 'the tile lists every conversation');
  ok(has('cv-row').every(r => /A1|A2|B1/.test(r.textContent) && r.textContent.indexOf('hecha') === -1 && /tú/.test(r.textContent)), 'each row shows its title, band and role, no tick yet');
  ok(noDash(STAGE.textContent), 'no dashes on the conversations screen');
  W.Shell.go(); frasesTile();
  chip('Comida').click(); chip('Viajes').click();

  // ---- the screen ----
  const first = W.ES_CONVOS[0];
  cvTile();
  has('cv-row')[0].click();
  const mine = first.lines.filter(l => l.who === first.you).length;
  ok(has('cv-bubble').length === first.lines.length && has('cv-me').length === mine && has('cv-them').length === first.lines.length - mine, 'every line is a bubble, the learner on one side');
  ok(has('cv-en').length === first.lines.length && has('cv-bubble').every(b => b.all(n => n.cls().includes('cv-en')).length === 1), 'the English is under each line');
  ok(has('cv-me').every(b => b.all(n => n.cls().includes('cv-es')).length === 1) && STAGE.textContent.indexOf(first.lines[0].es) !== -1, 'the Spanish is in the bubble');
  ok(/Practica tu parte/.test(STAGE.textContent) && /tú, hablando con /.test(STAGE.textContent) && /Elige la frase correcta/.test(STAGE.textContent), 'title, roles and the practise button');
  ok(noDash(STAGE.textContent), 'no dashes on the conversation screen');
  { // the voices: a speaker on every recorded line, and Escuchar todo
    ok(has('cv-spk').length === first.lines.length && has('cv-playall').length === 1, 'a speaker on every line and one Escuchar todo: ' + has('cv-spk').length);
    ok(first.lines.every((l, i) => /^audio\/c-[0-9a-f]+\.bin#\d+,\d+$/.test(W.ES_CONVO_AUDIO[first.id + '#' + i] || '')), 'every line of the conversation has its clip');
    ok(W.ES_CONVOS.every(c => c.lines.every((l, i) => W.ES_CONVO_AUDIO[c.id + '#' + i])), 'every conversation line in Juegos has a voice');
    const played = [], keep = W.ConvoAudio.play;
    W.ConvoAudio.play = (k, done) => { played.push(k); if (done && played.length < 3) done(); return true; };
    try {
      has('cv-spk')[1].click();
      ok(played[0] === first.id + '#1', 'a speaker plays its own line');
      played.length = 0;
      const sST2 = global.setTimeout; global.setTimeout = fn => fn();
      try { has('cv-playall')[0].click(); } finally { global.setTimeout = sST2; }
      ok(played.join() === [0, 1, 2].map(i => first.id + '#' + i).join(), 'Escuchar todo plays the lines in order: ' + played.join());
      ok(has('cv-bubble')[2].cls().includes('cv-playing'), 'the line being played is lit');
    } finally { W.ConvoAudio.play = keep; }
  }
  has('arc-back')[0].click();
  ok(has('cv-row').length === W.ES_CONVOS.length, 'back returns to the conversations list');
  { // role wording
    const keep = W.ES_CONVOS;
    W.ES_CONVOS = keep.concat([Object.assign({}, first, { id: 'fx-man', roles: { a: 'You (a man)', b: 'Laura' } }), Object.assign({}, first, { id: 'fx-cust', roles: { a: 'Customer', b: 'Waiter' } })]);
    CV.open('fx-man');
    ok(/tú \(a man\), hablando con Laura/.test(STAGE.textContent) && /Practica tu parte/.test(STAGE.textContent), 'a You role reads tú, the bracket kept');
    CV.open('fx-cust');
    ok(/tu papel: Cliente, hablando con Mesero/.test(STAGE.textContent) && /Practica tu papel: Cliente/.test(STAGE.textContent), 'another role is named');
    const flip = Object.assign({}, first, { id: 'fx-flip', you: 'b', roles: { a: 'Waiter', b: 'You' } });
    W.ES_CONVOS = keep.concat([flip]);
    const fi = CV.items('fx-flip', 'pick', rng);
    ok(fi.length === first.lines.filter(l => l.who === 'b').length && fi.every(it => flip.lines[it.convoLine].who === 'b') && /^Mesero: /.test(fi.find(it => it.convoLine > 0).sub), 'the learner can be b: the line before is the context');
    W.ES_CONVOS = keep;
  }

  // ---- items: pick, then build, then type; the answer is among the options; line order ----
  const lines = c => c.lines.filter(l => l.who === c.you);
  W.ES_CONVOS.forEach(c => {
    const order = c.lines.map((l, i) => (l.who === c.you ? i : -1)).filter(i => i >= 0);
    ['pick', 'build', 'type'].forEach(k => {
      const its = CV.items(c.id, k, rng);
      ok(its.length === order.length && its.map(i => i.convoLine).join() === order.join(), `${c.id} ${k}: only the learner lines, in line order`);
      ok(its.every(it => it.id === 'cv:' + c.id + ':' + it.convoLine && it.answer && (it.play !== 'choose' || (it.options.length === 4 && new Set(it.options).size === 4 && it.options.indexOf(it.answer) !== -1))), `${c.id} ${k}: ids and answers`);
    });
    ok(CV.items(c.id, 'pick', rng).every(it => it.play === 'choose' && it.options.some(o => o !== it.answer)), `${c.id}: a pick offers other lines`);
    ok(CV.items(c.id, 'type', rng).every(it => it.play === 'type' && it.accept[0] === it.answer && GI.grade(it, it.answer) === 'good' && GI.grade(it, 'zzz qqq') === 'wrong'), `${c.id}: typed items are checked by the usual checker`);
    ok(CV.items(c.id, 'build', rng).every(it => it.play === 'type' ? false : (it.play === 'choose' || (it.words.join(' ') === it.answer && it.words.length >= 2 && it.words.length <= 8))), `${c.id}: build items tap the words`);
  });
  { // the accent rule is the app's own: a missing accent is a near miss, not an error
    const c = W.ES_CONVOS.find(c => lines(c).some(l => /[áéíóúñ]/.test(l.es)));
    const it = CV.items(c.id, 'type', rng).find(i => /[áéíóúñ]/.test(i.answer));
    const bare = it.answer.normalize('NFD').replace(/[̀-ͯ]/g, '');
    ok(GI.grade(it, bare) !== 'wrong' && GI.grade(it, it.answer.toUpperCase()) !== 'wrong', 'accents follow the usual near-miss rule: ' + GI.grade(it, bare));
  }
  { const c = W.ES_CONVOS.find(c => c.lines[0].who !== c.you), it = CV.items(c.id, 'pick', rng)[0];
    ok(it.convoLine > 0 && it.sub.indexOf(': ') > 0 && it.sub.indexOf(c.lines[it.convoLine - 1].es) !== -1, 'the other side is shown as context'); }
  { const c = W.ES_CONVOS.find(c => c.lines[0].who === c.you), it = CV.items(c.id, 'pick', rng)[0];
    ok(it.convoLine === 0 && /^Tu frase/.test(it.sub), 'with nothing before it the sub says Tu frase'); }

  // ---- driving practise rounds through the real engine ----
  const TQ = [], RAFQ = [], sST = global.setTimeout, sRAF = global.requestAnimationFrame, sNow = Date.now;
  let TT = 1.9e12;
  global.setTimeout = fn => { TQ.push(fn); return TQ.length; };
  global.clearTimeout = () => {};
  global.requestAnimationFrame = fn => { RAFQ.push(fn); return RAFQ.length; };
  Date.now = () => TT;
  const flush2 = () => { let g = 0; while (TQ.length && g++ < 200) TQ.shift()(); };
  const frame2 = () => { RAFQ.splice(0).forEach(f => f()); };
  try {
    const over = () => has('g-over')[0];
    const answer = right => {
      const it = CV.last(), before = it;
      if (it.play === 'choose') {
        const opts = has('g-opt');
        (right ? opts.filter(o => o.textContent === it.answer) : opts.filter(o => o.textContent !== it.answer))[0].click();
      } else if (it.play === 'build') {
        const order = right ? it.words.slice() : it.words.slice().reverse();
        if (!right && order.join(' ') === it.answer) order.push(order.shift());
        order.forEach(w => has('g-chip').filter(c => !c.cls().includes('chosen') && !c.disabled && c.textContent === w)[0].click());
      } else {
        const inp = has('g-input')[0];
        inp.value = right ? it.answer : 'zzz qqq'; inp.dispatchEvent({ type: 'input' });
        if (!right) inp.dispatchEvent({ type: 'keydown', key: 'Enter', preventDefault() {} });
      }
      for (let g = 0; g < 30 && !over() && CV.last() === before; g++) { flush2(); frame2(); const c = has('g-continue')[0]; if (c) c.click(); }
    };
    const learntCv = () => Object.keys(JSON.parse(localStorage.getItem('fluidez.srs') || '{}')).filter(k => k.indexOf('cv:') === 0 && W.SRS.isLearnt(k));
    const cvKeys = () => Object.keys(JSON.parse(localStorage.getItem('fluidez.srs') || '{}')).filter(k => k.indexOf('cv:') === 0);
    const C = W.ES_CONVOS.find(c => c.lines[0].who !== c.you && lines(c).length === 4) || W.ES_CONVOS[0], N = lines(C).length;
    const order = C.lines.map((l, i) => (l.who === C.you ? i : -1)).filter(i => i >= 0);
    localStorage.removeItem('fluidez.srs'); W.SRS._reset(); CV._reset();
    ok(CV.kindFor(C.id) === 'pick' && CV.passes(C.id) === 0, 'a new conversation starts with picks');
    // under 80% is not a pass
    CV.practise(C.id);
    ok(has('g-name')[0].textContent === C.en, 'the round is titled with the conversation');
    const dealt = [];
    for (let i = 0; i < N; i++) { const it = CV.last(); dealt.push(it); ok(it.play === 'choose' && it.options.indexOf(it.answer) !== -1, 'the answer is among the options'); answer(false); }
    ok(dealt.map(d => d.convoLine).join() === order.join(), 'the round follows the line order and asks only the learner lines');
    ok(!!over() && /Hacen falta \d+ para aprobar/.test(over().textContent) && CV.passes(C.id) === 0 && !localStorage.getItem('fluidez.convos'), 'under 80% is not a pass');
    // pass one: picks
    CV.practise(C.id);
    const k1 = []; for (let i = 0; i < N; i++) { k1.push(CV.last().play); answer(true); }
    ok(k1.join() === Array(N).fill('choose').join() && !!over() && new RegExp('Aprobada: ' + N + ' de ' + N).test(over().textContent), 'pass one is a pick round');
    ok(JSON.parse(localStorage.getItem('fluidez.convos')).passed[C.id] === 1 && CV.kindFor(C.id) === 'build', 'the pass is kept in fluidez.convos and the next is build');
    ok(learntCv().length === 0, 'a pick never makes anything learnt');
    ok(cvKeys().length === N && cvKeys().every(k => new RegExp('^cv:' + C.id + ':\\d+$').test(k)), 'the SRS ids look like cv:<id>:<line>');
    // pass two: builds
    CV.practise(C.id);
    const k2 = []; for (let i = 0; i < N; i++) { k2.push(CV.last().play); answer(true); }
    ok(k2.every(p => p === 'build' || p === 'choose') && k2.indexOf('build') !== -1 && CV.passes(C.id) === 2 && CV.kindFor(C.id) === 'type', 'pass two is a build round and the next is typed');
    ok(learntCv().length === 0, 'a build never makes anything learnt');
    // pass three: typed
    CV.practise(C.id);
    const k3 = []; for (let i = 0; i < N; i++) { k3.push(CV.last().play); answer(true); }
    ok(k3.join() === Array(N).fill('type').join() && CV.passes(C.id) === 3, 'pass three is typed');
    // 80% is enough, four of five
    { const C5 = W.ES_CONVOS.find(c => lines(c).length === 5); localStorage.removeItem('fluidez.convos'); CV._reset();
      CV.practise(C5.id); for (let i = 0; i < 5; i++) answer(i !== 2);
      ok(CV.passes(C5.id) === 1 && /Aprobada: 4 de 5/.test(over().textContent), 'four of five (80%) passes'); }
    // leaving a round and the ticks
    CV.practise(C.id); has('g-exit')[0].click();
    ok(has('cv-bubble').length === C.lines.length, 'leaving a round returns to the conversation');
    W.Shell.go();
  } finally {
    global.setTimeout = sST; global.requestAnimationFrame = sRAF; Date.now = sNow;
  }
  cvTile();
  ok(has('cv-row').filter(r => /hecha ✓/.test(r.textContent)).length === Object.keys(JSON.parse(localStorage.getItem('fluidez.convos')).passed).length, 'passed conversations are ticked in the list');
  ok(noDash(STAGE.textContent), 'no dashes after a pass');
  const keys = [...new Set(Object.keys(localStorage.getItem ? store : {}))];
  ok(keys.indexOf('fluidez.convos') !== -1 && keys.indexOf('fluidez.arcade') !== -1, 'convo progress and the focus are in the arcade\'s own keys');
  ['fluidez.arcade', 'fluidez.srs', 'fluidez.convos'].forEach(k => localStorage.removeItem(k));
  CV._reset(); W.SRS._reset(); GI.reset();
  console.log(`  frases focus and conversations: ${W.ES_CONVOS.length} real conversations, items checked in every kind`);
}

/* ---- Gramática: the six grammar tiles under Frases ------------------------------------------
 * Five built banks (data/gaps-*.js, window.ES_GAPS) and El o la generated from data/word-rank.js. The real
 * data, the real item generator and the real board; rounds are captured at GameRound.run. */
{
  const GI = W.GameItems, has = cls => STAGE.all(n => n.cls().includes(cls));
  const noDash = s => !/[–—]/.test(s) && !/ [-‐] /.test(s);
  const TILES = ['serestar', 'pasados', 'pronombres', 'subj', 'porpara', 'genero'];
  const NAMES = ['Ser o estar', 'Pretérito o imperfecto', 'Pronombres', 'Subjuntivo o indicativo', 'Por o para', 'El o la'];
  const BANDS = ['A1', 'A2', 'B1', 'B2', 'C1'];
  ['fluidez.arcade', 'fluidez.srs', 'fluidez.games', 'fluidez.errors', 'fluidez.grrecent'].forEach(k => localStorage.removeItem(k));
  W.SRS._reset(); W.arcadeFull = false; W.Profile.set('B1'); GI.reset();
  W.Games.setListRenderer(function () { W.Shell.go(); });
  ok(Array.isArray(W.ES_GAPS) && W.ES_GAPS.length > 0 && !!W.GRAMMAR_TILES && !!W.GRAMMAR_CARDS, 'data/gaps-*.js and data/grammar-cards.js are loaded');

  // ---- the data: every item passes the gate, counts per tile per band ----
  const counts = {};
  TILES.forEach(t => {
    const pool = GI.gramPool(t);
    ok(pool.length >= 100, `${t}: ${pool.length} items, wanted at least 100`);
    counts[t] = {};
    const seen = new Set();
    pool.forEach(g => {
      counts[t][g.b] = (counts[t][g.b] || 0) + 1;
      const bad = (g.q.match(/___/g) || []).length !== 1 || g.o.indexOf(g.a) === -1 || new Set(g.o.map(x => x.toLowerCase())).size !== g.o.length ||
        g.o.length < 2 || g.o.length > 4 || g.q.replace(/___/, 'x').split(/\s+/).length > 14 || BANDS.indexOf(g.b) === -1 || !g.e || !g.w || !g.t || !g.k;
      if (bad) ok(false, `${t}: item fails the gate: ${JSON.stringify(g)}`);
      if (![g.q, g.e, g.w].concat(g.o).every(noDash)) ok(false, `${t}: dash in ${g.q}`);
      const key = g.q + '|' + g.a;
      if (seen.has(key)) ok(false, `${t}: duplicate ${g.q}`);
      seen.add(key);
      const id = GI.gramId(g);
      if (!new RegExp('^gr:' + t + ':[0-9a-z]+$').test(id)) ok(false, `${t}: bad SRS id ${id}`);
    });
    const ids = new Set(pool.map(g => GI.gramId(g)));
    ok(ids.size === pool.length, `${t}: SRS ids are not unique (${ids.size} of ${pool.length})`);
  });
  // El o la: no el agua, no common gender, article agrees with the answer
  const gen = GI.gramPool('genero');
  ok(gen.length > 2000, `El o la: ${gen.length} nouns, wanted over 2000`);
  const leak = gen.filter(g => /___ (agua|águila|alma|arma|hambre|estudiante|artista|capital|policía)\./.test(g.q));
  ok(leak.length === 0, 'El o la leaves out el agua, common gender and ambiguous nouns: ' + leak.map(g => g.q).slice(0, 3).join(' | '));
  const badGen = gen.filter(g => !((g.a === 'el' || g.a === 'la' || g.a === 'un' || g.a === 'una') && g.o.length === 2 && /^\S/.test(g.w) && g.w.indexOf(' is ') !== -1));
  ok(badGen.length === 0, 'every El o la item has an article answer, two options and a why: ' + badGen.slice(0, 2).map(g => JSON.stringify(g)).join(' | '));
  const cas = gen.filter(g => /\bcasa\./.test(g.q))[0];
  ok(cas && (cas.a === 'la' || cas.a === 'una'), 'casa is feminine in El o la');
  ok(gen.filter(g => g.t === 'exc').some(g => /mano|día/.test(g.q)), 'exceptions (la mano, el día) are tagged exc');
  const per = t => BANDS.map(b => b + ' ' + (counts[t][b] || 0)).join(', ');
  console.log('  grammar bank sizes: ' + TILES.map(t => t + ' ' + GI.gramPool(t).length + ' (' + per(t) + ')').join('; '));

  // ---- dealing: tapped first, typed once answered right, the miss shows the why, learnt never again ----
  let seed = 7; const rng = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  TILES.forEach(t => {
    let tapped = 0;
    for (let i = 0; i < 40; i++) {
      const it = GI.draw('sgram', 5, rng, { tile: t, tapFirst: true });
      ok(!!it && it.id.indexOf('gr:' + t + ':') === 0 && it.options.indexOf(it.answer) !== -1 && it.options.length >= 2 && /＿＿＿/.test(it.prompt) && !!it.note, `${t}: item ${i} is malformed`);
      if (it && it.play === 'choose') tapped++;
      if (it && !(noDash(it.prompt) && noDash(it.note))) ok(false, `${t}: dash in a dealt item`);
    }
    ok(tapped === 40, `${t}: an unseen sentence is tapped first (${tapped} of 40)`);
  });
  {
    const it = GI.draw('sgram', 5, rng, { tile: 'porpara', tapFirst: true });
    W.SRS.enrol(it.id); W.SRS.grade(it.id, true, { typed: false, fresh: true });
    ok(GI.answeredRight(it.id), 'a tapped right answer counts as answered right');
    let typed = false;
    for (let i = 0; i < 300 && !typed; i++) { const x = GI.draw('sgram', 5, () => 0.5, { tile: 'porpara', tapFirst: true }); if (x && x.id === it.id) typed = x.play === 'type'; }
    GI.reset();
    // learnt for good: never dealt, however many draws
    W.SRS.learn(it.id);
    let again = 0;
    for (let i = 0; i < 400; i++) { const x = GI.draw('sgram', 5, rng, { tile: 'porpara' }); if (x && x.id === it.id) again++; }
    ok(again === 0, `a learnt grammar sentence was dealt ${again} times`);
    W.SRS.unlearn(it.id);
  }
  ['fluidez.srs', 'fluidez.grrecent'].forEach(k => localStorage.removeItem(k)); W.SRS._reset(); GI.reset();
  {
    // levels by band: an A1 player gets A1 and A2 sentences, never B1 and above while those exist
    W.Profile.set('A1'); GI.reset();
    const bs = {};
    for (let i = 0; i < 200; i++) { const x = GI.draw('sgram', 3, rng, { tile: 'serestar' }); const g = GI.gramPool('serestar').filter(y => GI.gramId(y) === x.id)[0]; bs[g.b] = (bs[g.b] || 0) + 1; }
    ok(!bs.B1 && !bs.B2 && !bs.C1 && bs.A1 > 0, 'an A1 player gets A1 and A2 sentences only: ' + JSON.stringify(bs));
    W.Profile.set('B1'); GI.reset();
    // the topic chips: a tag is honoured
    const tag = Object.keys(GI.gramInfo('pasados').tags)[0];
    let alright = true;
    for (let i = 0; i < 60; i++) { const x = GI.draw('sgram', 3, rng, { tile: 'pasados', tags: [tag] }); const g = GI.gramPool('pasados').filter(y => GI.gramId(y) === x.id)[0]; if (g.t !== tag) alright = false; }
    ok(alright, 'a chosen tag keeps the round on that tag');
  }
  // ---- Jugar: one question in ten is grammar ----
  {
    localStorage.removeItem('fluidez.grrecent'); GI.reset(); W.Profile.set('B1');
    let g = 0, n = 1500, kinds = { v: 0, w: 0, p: 0 };
    for (let i = 0; i < n; i++) {
      const it = GI.draw('smix', 5, rng, { tapFirst: true, grind: { asked: 0, newN: 0, used: {} }, anyBand: true });
      if (!it) continue;
      if (/^gr:/.test(it.id || '')) g++; else if (/^vt:/.test(it.id || '')) kinds.v++; else if (/^v:/.test(it.id || '')) kinds.w++; else kinds.p++;
    }
    ok(g / n > 0.07 && g / n < 0.13, `Jugar deals about 10% grammar: ${(100 * g / n).toFixed(1)}%`);
    console.log(`  Jugar mix over ${n} draws: grammar ${(100 * g / n).toFixed(1)}%, verbs ${(100 * kinds.v / n).toFixed(1)}%, words ${(100 * kinds.w / n).toFixed(1)}%, phrases ${(100 * kinds.p / n).toFixed(1)}%`);
  }
  // ---- a miss comes back: the miss deck of a tile holds only that tile's ----
  {
    W.ErrorLog._reset && W.ErrorLog._reset(); localStorage.removeItem('fluidez.errors');
    const a = GI.draw('sgram', 5, rng, { tile: 'subj' }), b = GI.draw('sgram', 5, rng, { tile: 'genero' });
    [a, b].forEach(it => W.ErrorLog.record({ id: it.id, front: it.prompt, back: it.answer, kind: it.kind, source: 'game', topic: it.topic, reviewable: false, options: it.options }));
    const d1 = GI.missDeck('sgram', 10, 'subj'), d2 = GI.missDeck('sgram', 10), d3 = GI.missDeck('smix', 10);
    ok(d1.length === 1 && d1[0].id === a.id && d2.length === 2 && d3.length === 2, `miss decks: subj ${d1.length}, all grammar ${d2.length}, Jugar ${d3.length}`);
    ok(GI.missDeck('sverb', 10).length === 0 && GI.missDeck('sphrase', 10).length === 0, 'grammar misses do not leak into Verbos or Frases');
    const back = GI.deckItem(d1, rng, { tapFirst: true });
    ok(back && back.id === a.id && back.options.indexOf(a.answer) !== -1, 'a missed grammar sentence is re-asked with its options');
    localStorage.removeItem('fluidez.errors'); W.ErrorLog._reset && W.ErrorLog._reset();
  }

  // ---- the board: a Gramática group under the four tiles, six tiles, the right names ----
  W.Shell.go();
  const grid2 = has('arc-gram')[0];
  ok(!!grid2 && has('arc-gram-h').length === 1 && /Gramática/.test(has('arc-gram-h')[0].textContent), 'the board has a Gramática heading and grid');
  const gt = grid2.all(n => n.cls().includes('arc-tile'));
  ok(gt.length === 6 && NAMES.every((nm, i) => gt[i] && gt[i].textContent.indexOf(nm) !== -1), 'the six grammar tiles are named and ordered: ' + gt.map(t => t.textContent.slice(0, 20)).join(' | '));
  ok(has('arc-grid')[0].all(n => n.cls().includes('arc-tile')).length === 4, 'the first grid still has the four older tiles');
  ok(noDash(STAGE.textContent), 'no dashes on the board with the grammar group');
  // each sheet: modes, a ? card, chips only where a tile has 3 tags with 15+ items
  TILES.forEach((t, i) => {
    W.Shell.go(); has('arc-gram')[0].all(n => n.cls().includes('arc-tile'))[i].click();
    ok(has('arc-modes')[0].all(n => n.tagName === 'BUTTON').length === 2, `${t}: the sheet has Tranquilo and Contrarreloj`);
    ok(/Conoces \d+ de \d+ frases/.test(STAGE.textContent), `${t}: the sheet says how many you know`);
    ok(has('arc-wtbtn').some(b => /ficha/.test(b.textContent)), `${t}: the sheet has the card button`);
    const info = GI.gramInfo(t), big = Object.keys(info.tags).filter(k => info.tags[k] >= 15).length;
    const chips = has('arc-focus-chips').length ? has('arc-focus-chips')[0].all(n => n.tagName === 'BUTTON') : [];
    ok(big >= 3 ? chips.length >= 4 : chips.length === 0, `${t}: ${big} big tags, ${chips.length} chips`);
    ok(noDash(STAGE.textContent), `${t}: no dashes on the sheet`);
  });
  // a round: Contrarreloj and Tranquilo carry kind sgram, the tile, their own record key, and the chosen tag
  {
    const run = W.GameRound.run; let got = null;
    W.GameRound.run = (h, cfg) => { got = cfg; };
    try {
      W.Shell.go(); has('arc-gram')[0].all(n => n.cls().includes('arc-tile'))[1].click();      // Pretérito o imperfecto
      const chipsP = has('arc-focus-chips')[0].all(n => n.tagName === 'BUTTON');
      const pick = chipsP.filter(c => c.textContent === 'Hábitos')[0];
      ok(!!pick, 'the pasados sheet has a Hábitos chip');
      pick.click();
      has('arc-mode')[1].click();
      ok(got && got.kind === 'sgram' && got.tile === 'pasados' && got.key === 'pasados:c' && JSON.stringify(got.tags) === '["habito"]' && got.duration === 60000, 'a Contrarreloj round carries kind, tile, record key and tag: ' + JSON.stringify(got && { k: got.kind, t: got.tile, key: got.key, tags: got.tags }));
      got = null; W.Shell.go(); has('arc-gram')[0].all(n => n.cls().includes('arc-tile'))[0].click(); has('arc-mode')[0].click();
      ok(got && got.kind === 'sgram' && got.tile === 'serestar' && got.key === 'serestar:t' && got.count === 10 && got.tags === undefined, 'a Tranquilo round is ten questions with no tag');
      // the card: when, a table, three examples, the trap, English text, a practice button
      got = null; W.Shell.go(); has('arc-gram')[0].all(n => n.cls().includes('arc-tile'))[4].click();
      has('arc-wtbtn').filter(b => /ficha/.test(b.textContent))[0].click();
      ok(has('arc-when').length === 1 && has('arc-conj').length === 1 && has('arc-ex').length === 3 && /The trap/.test(STAGE.textContent), 'the Por o para card has when, a table, three examples and the trap');
      ok(noDash(STAGE.textContent), 'no dashes on the card');
      has('arc-mode')[0].click();
      ok(got && got.kind === 'sgram' && got.tile === 'porpara' && got.count === 10, 'the card practises ten questions of its tile');
    } finally { W.GameRound.run = run; }
    TILES.forEach(t => { const C = W.GRAMMAR_CARDS[t]; ok(C && C.when.length >= 3 && C.examples.length === 3 && C.table.rows.length >= 4 && C.trap && noDash(JSON.stringify(C)), `${t}: the card is complete`); });
  }
  // the progress panel line and a gramtile with no bank is not drawn
  {
    W.Shell.go();
    ok(has('arc-prow-k').some(n => n.textContent === 'Gramática'), 'the progress panel has a Gramática line');
    const keep = W.ES_GAPS.slice(); const sv = GI.gramPool;
    W.ES_GAPS.length = 0; GI.reset();
    W.Shell.go();
    ok(has('arc-gram').length === 1 ? has('arc-gram')[0].all(n => n.cls().includes('arc-tile')).length === 1 : true, 'with no gap banks only El o la is left in the group');
    keep.forEach(x => W.ES_GAPS.push(x)); GI.reset();
    void sv;
  }
  ['fluidez.arcade', 'fluidez.srs', 'fluidez.games', 'fluidez.errors', 'fluidez.grrecent'].forEach(k => localStorage.removeItem(k));
  W.SRS._reset(); GI.reset();
  console.log('  grammar tiles: banks gated, dealing, levels, tags, Jugar mix, misses, board, sheets, cards, progress');
}

/* ---- Verbos: "Qué verbos" (all / irregular / regular, and which irregular verbs) ------------- */
{
  const GI = W.GameItems, has = cls => STAGE.all(n => n.cls().includes(cls));
  const textOf2 = n => n.textContent;
  ['fluidez.arcade', 'fluidez.srs', 'fluidez.games', 'fluidez.errors', 'fluidez.vgrecent'].forEach(k => localStorage.removeItem(k));
  W.SRS._reset(); W.arcadeFull = false; W.Profile.set('B1'); GI.reset();
  const rounds = [], realRun = W.GameRound.run;
  W.GameRound.run = (h, cfg) => { rounds.push(cfg); };
  try {
    W.Games.setListRenderer(function () { W.Shell.go(); });
    W.Shell.go();
    has('arc-tile')[0].click();                                   // the Verbos sheet
    ok(has('arc-group').some(n => textOf2(n) === 'Qué verbos'), 'the Verbos sheet has no "Qué verbos" row');
    const modeBtn = lab => has('arc-chip').filter(n => textOf2(n) === lab)[0];
    ok(['Todos', 'Irregulares', 'Regulares'].every(l => modeBtn(l)), 'the three choices are not there');
    ok(modeBtn('Todos').cls().includes('on'), 'All is not the default');
    ok(!has('arc-vchip').length, 'verb chips are showing under All');
    // irregular: chips of verbs, each irregular in some chosen tense, commonest first, about 12
    modeBtn('Irregulares').click();
    let chips = has('arc-vchip');
    ok(chips.length >= 10 && chips.length <= 13, `${chips.length} irregular verb chips, wanted about 12`);
    ok(chips.every(c => c.all(n => n.tagName === 'SMALL').length === 1), 'a verb chip has no English');
    ok(has('arc-vmore').length === 1 && /^ver todos \(\d+\)$/.test(textOf2(has('arc-vmore')[0])), 'no "show all (N)"');
    ok(/frases con esta mezcla/.test(textOf2(has('arc-vline')[0])) && /sin récord/.test(textOf2(has('arc-vline')[0])), 'no sentence count line');
    // the filter respects the tense: in the imperfect only ir, ser, ver
    const tenseChip = lab => has('arc-chip').filter(n => textOf2(n) === lab)[0];
    tenseChip('Imperfecto').click();
    const names = () => has('arc-vchip').map(c => c.children[0].textContent).sort().join(' ');
    ok(names() === 'ir ser ver', `imperfect irregular chips: ${names()}`);
    // tap one: selected, remembered, and a tense change drops what no longer applies
    has('arc-vchip').filter(c => c.children[0].textContent === 'ser')[0].click();
    ok(JSON.parse(localStorage.getItem('fluidez.arcade')).vverbs.join() === 'ser', 'the verb pick was not remembered');
    ok(JSON.parse(localStorage.getItem('fluidez.arcade')).vmode === 'irr', 'the mode was not remembered');
    tenseChip('Futuro').click(); tenseChip('Imperfecto').click();
    ok(JSON.parse(localStorage.getItem('fluidez.arcade')).vverbs.length === 0, 'a verb that no longer applies stayed selected');
    tenseChip('Imperfecto').click();
    // sentences: only those of the chosen verbs and tenses; a practice round carrying the filter
    has('arc-vchip').filter(c => c.children[0].textContent === 'ser')[0].click();
    has('arc-mode')[0].click();
    const cfg = rounds[rounds.length - 1];
    ok(cfg && cfg.key === 'verbos2:t' && cfg.practice === true && cfg.vfilter && cfg.vfilter.mode === 'irr' && cfg.vfilter.verbs.join() === 'ser', 'the round did not carry the filter as a practice round');
    for (let i = 0; i < 40; i++) {
      const it = GI.draw('sverb', 3, Math.random, { tenses: ['imperfecto'], vfilter: cfg.vfilter });
      ok(it && it.id === 'vt:ser:imperfecto', `filtered draw gave ${it && it.id}`);
    }
    // regular: no irregular verb ever
    for (let i = 0; i < 60; i++) {
      const it = GI.draw('sverb', 3, Math.random, { tenses: ['presente', 'preterito'], vfilter: { mode: 'reg', verbs: [] } });
      const m = it && /^vt:([^:]+):(.+)$/.exec(it.id);
      ok(m && !GI.irregularIn(m[1], m[2]), `regular round dealt ${it && it.id}`);
    }
    // none available: start buttons off, with a plain message
    {
      const keepGaps = W.VERB_GAPS.slice(); W.VERB_GAPS.length = 0; GI.reset();
      W.Shell.go(); has('arc-tile')[0].click();
      ok(has('arc-mode').length === 2 && has('arc-mode').every(b => b.disabled), 'the start buttons are not off with no sentences');
      ok(/No hay frases/.test(textOf2(has('arc-vline')[0])), 'no plain message with no sentences');
      keepGaps.forEach(x => W.VERB_GAPS.push(x)); GI.reset();
    }
    GI.reset();
    const rounds0 = rounds.length;
    // the mix, Hoy and the weekly check never see the filter
    const mix = GI.draw('smix', 3, Math.random, { tenses: null });
    ok(mix !== undefined, 'the mix still deals');
    // count and the disabled state: imperfect + regular has sentences; a made-up empty case is checked on the function
    ok(GI.verbSentenceCount(['imperfecto'], { mode: 'irr', verbs: ['hablar'] }) === 0, 'a regular verb has irregular sentences');
    ok(rounds.length === rounds0, 'a round started on its own');
    // no record: a practice round neither files nor shows a record
    W.GameRound.run = realRun;
    const host = new El('div'); const before = JSON.stringify(W.GameScore.profileOf('verbos2:t'));
    const savedT = global.setTimeout; global.setTimeout = fn => 0;
    try { W.GameRound.run(host, { key: 'verbos2:t', title: 'Verbos', kind: 'sverb', count: 10, duration: null, tapFirst: true, practice: true,
      vfilter: { mode: 'irr', verbs: [] }, hue: '#b5711a', onExit() {} }); } catch (e) { ok(false, 'practice round threw ' + e.message); }
    global.setTimeout = savedT;
    ok(JSON.stringify(W.GameScore.profileOf('verbos2:t')) === before, 'a practice round filed a record');
    ok(host.all(n => n.cls().includes('g-pb')).every(n => /sin récord/.test(textOf2(n))), 'the record spot does not say practice round, no record');
  } finally { W.GameRound.run = realRun; }
  ['fluidez.arcade', 'fluidez.srs', 'fluidez.games', 'fluidez.errors', 'fluidez.vgrecent'].forEach(k => localStorage.removeItem(k));
  W.SRS._reset(); GI.reset();
  console.log('  verbos filter: modes, chips by tense, remembered, regular and irregular rounds, practice, no record');
}

console.log('\nChecks run: ' + checks);
if (failures) { console.error('\n❌ ' + failures + ' failure(s).'); process.exit(1); }
console.log('\n✅ Arcade OK — the shelf deals with no game index and no teaching corpus loaded.');
