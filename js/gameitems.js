/* ============================================================================
 * GAME ITEMS — where the questions come from.
 *
 * The old generators built their pools eagerly and whole: mcqMeaningItems()
 * made an item for all 5,822 vocabulary words, each one filtering and
 * shuffling the full English list to find three distractors (656 ms of
 * blocking work on every "Empezar"), and mcqConjItems() materialised 89,782
 * objects that the round then copied and shuffled again. Meanwhile ¿Cuál va
 * aquí? drew por/para from a pool of TWO.
 *
 * So: nothing is built whole. draw(kind, rung) SAMPLES from a light index of
 * what exists, and the index is built once, on the first game, from data the
 * app already ships. What that unlocks:
 *
 *   translate  6,155 CEFR-tagged ES↔EN pairs (strand examples, exponents and
 *              contrasts), 145 authored translation tasks, 83 idioms. No game
 *              read any of it before.
 *   listen     the same pairs, spoken by js/speak.js — the app's first ear
 *              practice of any kind.
 *   grammar    ~3,000 questions: 1,606 strand MCQ probes, 794 cloze probes,
 *              674 APPLY cloze items given engine-generated distractors,
 *              2,305 gendered nouns, and the five hand-written concept pairs.
 *   verb       generated on demand from 1,166 verbs × the tenses this learner
 *              has been taught, never stored.
 *
 * Two things make an item worth answering rather than eliminating:
 *   DISTRACTORS come from the same CEFR band and, where possible, the same
 *   PCIC theme — "la mesa" is not tested by offering "to legislate". Verb
 *   distractors are other real forms of the SAME verb, so a wrong option is
 *   always Spanish somebody might actually say.
 *   DIFFICULTY is the content's own: a `rung` (1-10) maps to a CEFR band, and
 *   the generators pay a `bonus` for what the band does not capture — sentence
 *   length, irregularity, how hard the tense is.
 *
 * Every item that corresponds to something the SRS already schedules carries
 * that id (v:<es>:meaning, vt:<inf>:<tense>), so a game round is a real review.
 * ========================================================================== */
window.GameItems = (function () {
  var E = window.ENGINE, S = window.SRS;
  var BANDS = ['A1', 'A2', 'B1', 'B2', 'C1'];

  /* Spanish has words that are also Object.prototype members — "el
   * constructor" is in data/vocab.js — so a bare `map[word]` lookup can come
   * back with a function instead of undefined. Every word-keyed map here goes
   * through these two. */
  var hasOwn = Object.prototype.hasOwnProperty;
  function own(map, k) { return hasOwn.call(map, k) ? map[k] : undefined; }

  function rnd(rng) { return (rng || Math.random)(); }
  function pick(arr, rng) { return arr && arr.length ? arr[Math.floor(rnd(rng) * arr.length)] : null; }
  function bandOf(rung) { return window.GameScore.bandForRung(rung); }
  function bandIdx(b) { var i = BANDS.indexOf(b); return i === -1 ? 0 : i; }

  /* Content gets thin at the edges of a band, so a draw walks outwards from
   * the band it wanted rather than returning nothing: B2 first, then B1, then
   * C1, then A2… A game must never stall because one bucket was empty. */
  function nearBands(band) {
    var i = bandIdx(band), out = [BANDS[i]];
    for (var d = 1; d < BANDS.length; d++) {
      if (BANDS[i - d]) out.push(BANDS[i - d]);
      if (BANDS[i + d]) out.push(BANDS[i + d]);
    }
    return out;
  }
  function fromBands(buckets, band, rng) {
    var order = nearBands(band);
    for (var i = 0; i < order.length; i++) {
      var b = buckets[order[i]];
      if (b && b.length) return { item: pick(b, rng), cefr: order[i] };
    }
    return null;
  }

  // The syllabus `level` (1-9) that content files are tagged with, mapped onto
  // the CEFR bands the score is denominated in (see LEVELS in data/taxonomy.js).
  var LEVEL_BAND = { 1: 'A1', 2: 'A2', 3: 'A2', 4: 'B1', 5: 'B1', 6: 'B2', 7: 'B2', 8: 'C1', 9: 'C1', 10: 'C1' };
  function bandForLevel(n) { return LEVEL_BAND[n || 1] || 'B1'; }

  // ---- the index -----------------------------------------------------------
  var IDX = null;

  function emptyBuckets() { return { A1: [], A2: [], B1: [], B2: [], C1: [] }; }

  /* Is this Spanish string usable as something to TYPE, or to say out loud?
   *
   * This was a blacklist of the marks lesson data uses as furniture, and a
   * blacklist is the wrong shape: the corpus is 800 hand-written lessons and
   * it kept containing something the list had not thought of. Two that got
   * through and reached real rounds:
   *
   *   "Vive en Madrid. ↓"   the intonation lessons mark rising and falling
   *                         voice with arrows, so the answer to "He lives in
   *                         Madrid" contained a character nobody can type.
   *   "*La María es profesora."   a contrast table's asterisk means "this is
   *                         WRONG Spanish". Thirty-six of those were being
   *                         served as the correct answer and read aloud by the
   *                         listening game.
   *
   * So: a whitelist. Spanish letters, digits, spaces and the punctuation a
   * sentence actually uses. Anything else means the string is carrying
   * teaching notation rather than a sentence, and it is not for us.
   */
  var TYPEABLE = /^[A-Za-zÁÉÍÓÚÜÑáéíóúüñ0-9 .,;:!?¿¡'’%-]+$/;

  /* Loose enough that "I'm going to the bank." and "I am going to the bank"
   * are the same prompt, strict enough not to collapse different sentences. */
  function enKey(en) {
    return String(en || '').toLowerCase()
      .replace(/\bi['’]m\b/g, 'i am').replace(/\bdon['’]t\b/g, 'do not')
      .replace(/\bit['’]s\b/g, 'it is').replace(/\byou['’]re\b/g, 'you are')
      .replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim();
  }

  /* Everything the corpus accepts for this item's English, plus, in the classic app, anything the learner has argued
   * for (js/accepted.js). Juegos (window.Round) has "Keep mine" instead: kept is never taken as right. */
  function altsFor(en) {
    var out = [];
    var k = enKey(en);
    if (!k) return out;
    var corpus = own(index().byEnglish, k);
    if (corpus) out = out.concat(corpus);
    if (window.Accepted && !window.Round) out = out.concat(window.Accepted.forEnglish(k));
    return out;
  }

  function cleanPair(es, en) {
    if (!es || !en) return null;
    es = String(es).trim();
    en = String(en).trim();
    if (!TYPEABLE.test(es)) return null;
    if (/^\*/.test(es)) return null;                    // marked as wrong Spanish
    if (/[_＿<>\n]/.test(en)) return null;               // the English is read, not typed
    if (/[.!?].+[.!?]/.test(es.replace(/\.\.\./g, ''))) return null;   // more than one sentence
    var n = es.split(/\s+/).length;
    if (n < 1 || n > 14) return null;
    return { es: es, en: en, n: n };
  }

  function buildIndex() {
    var idx = {
      pairs: emptyBuckets(),          // { es, en, n, note }
      vocab: emptyBuckets(),          // VOCAB rows
      byTheme: {},                    // theme -> band -> rows, for real distractors
      grammar: emptyBuckets(),        // pre-shaped grammar questions
      gender: emptyBuckets(),
      words: {},                      // every single-word form VOCAB knows, for
                                      // checking that a distractor is a real word
      glossesOf: {},                  // spanish word -> the english meanings it has
      byTense: {},                    // tense key -> APPLY cloze items using it
      /* normalised English -> every Spanish the corpus pairs with it.
       *
       * The app teaches ¿Qué tal?, ¿Cómo estás? and ¿Cómo está usted? as
       * translations of "How are you?" and then, in a game, marked two of the
       * three wrong depending on which one it happened to draw. Measured over
       * 2,912 sampled prompts, 43 had more than one valid Spanish in the
       * app's own data, and 84% of the cross-checks came back "wrong". This
       * is the app disagreeing with itself, and it needs no judgement to fix:
       * if the corpus says both are translations of that English, both are
       * accepted. */
      byEnglish: {}
    };

    // --- translation / listening pairs ---
    /* DEDUPED. The same Spanish/English pair reaches this from more than one
     * source — a lesson example that is also a keyword phrase, an exponent
     * repeated across two lessons of the same function — and 1,798 of 10,530
     * were duplicates. A duplicate is not harmless: draws are uniform over the
     * bucket, so a sentence present twice is dealt twice as often as one
     * present once, and the corpus quietly reweights itself towards whatever
     * happens to be repeated.
     *
     * The first occurrence wins its BAND (the earliest source is the most
     * specific), but a later duplicate can still upgrade it: an `id` makes the
     * item schedulable by the SRS, a higher `bonus` records that somebody
     * authored it deliberately, and a note is worth having if the incumbent
     * has none. Dropping those on the floor would have cost the game its
     * review credit for every phrase that happened to appear in a lesson too. */
    var pairSeen = {};
    function addPair(band, es, en, note, bonus, id) {
      var p = cleanPair(es, en);
      if (!p) return;
      var key = p.es + '\u0000' + p.en;
      var prev = own(pairSeen, key);
      if (prev) {
        if (!prev.id && id) prev.id = id;
        if (!prev.note && note) prev.note = note;
        if ((bonus || 0) > prev.bonus) prev.bonus = bonus || 0;
        return;
      }
      p.note = note || null;
      p.bonus = bonus || 0;
      p.id = id || null;            // set where the item is one the SRS can schedule
      pairSeen[key] = p;
      idx.pairs[band].push(p);
    }
    /* The two corpus walks are FUNCTIONS rather than statements because the
     * arcade skips them: tools/build-game-index.js runs them once at build
     * time and ships the result as data/game-index.js, so a games-only build
     * needs neither data/strand-lessons.js (3.4 MB) nor data/writing.js nor
     * data/apply.js. There is still exactly one implementation — the generator
     * calls this file rather than reimplementing it, which is the only way the
     * precomputed index cannot drift from the live one. */
    function walkCorpusPairs() {
    (window.STRAND_LESSONS || []).forEach(function (l) {
      var band = BANDS.indexOf(l.cefr) === -1 ? 'B1' : l.cefr;
      (l.examples || []).forEach(function (x) { addPair(band, x.es, x.en); });
      (l.exponents || []).forEach(function (x) { addPair(band, x.es, x.en, x.note); });
      (l.contrasts || []).forEach(function (x) { addPair(band, x.es, x.en, x.note); });
    });
    (window.WRITING_TASKS || []).forEach(function (t) {
      if (t.type !== 'translate' || !t.models || !t.models[0]) return;
      var en = (t.prompt || '').replace(/^\s*Translate:\s*/i, '').replace(/^[“"']|[”"']$/g, '').trim();
      // authored against machine-checkable constraints — worth more than a gloss
      addPair(bandForLevel(t.level), t.models[0], en, t.hint, 25);
    });
    (window.IDIOMS || []).forEach(function (x) {
      // an idiom is never an A1 item however short it is — you cannot derive it
      addPair('B1', x.es, x.en, x.lit ? 'lit. ' + x.lit : null, 40);
    });
    /* The keyword tables — the Spanish each lesson is built out of, hand
     * curated and glossed. Worth a bonus over an example sentence for the
     * same reason a writing model is: somebody chose these on purpose as the
     * words that lesson runs on. They carry an id, so missing one in a game
     * schedules it for review (js/phrases.js). */
    (window.Phrases ? window.Phrases.all() : []).forEach(function (ph) {
      addPair(ph.band, ph.es, ph.en, ph.note, 20, ph.id);
    });
    }

    /* --- vocabulary, bucketed by band and by PCIC theme ---
     * The arcade ships a lean copy inside GAME_INDEX (four fields per row)
     * rather than data/vocab.js, which carries a PCIC id and collocations the
     * games never read. Same rows, same order, 366 KB lighter. */
    var VOC = (window.GAME_INDEX && window.GAME_INDEX.vocab) || window.VOCAB || [];
    VOC.forEach(function (wd) {
      if (!wd.es || !wd.en) return;
      var band = BANDS.indexOf(wd.cefr) === -1 ? 'A1' : wd.cefr;
      idx.vocab[band].push(wd);
      var th = wd.theme || wd.cat || 'otros';
      if (!idx.byTheme[th]) idx.byTheme[th] = emptyBuckets();
      idx.byTheme[th][band].push(wd);
      // gender: the article is carried on the word, so the question is free
      var m = /^(el|la|los|las)\s+(.+)$/i.exec(wd.es);
      if (m) idx.gender[band].push({ art: m[1].toLowerCase(), bare: m[2], en: wd.en, es: wd.es });
      wd.es.toLowerCase().split(/\s+/).forEach(function (tok) { if (tok.length > 1) idx.words[tok] = 1; });
    });

    // --- grammar questions, from four sources, all pre-shaped ---
    function walkCorpusGrammar() {
    (window.STRAND_LESSONS || []).forEach(function (l) {
      var band = BANDS.indexOf(l.cefr) === -1 ? 'B1' : l.cefr;
      (l.probes || []).forEach(function (p) {
        if (p.kind === 'mcq' && p.options && p.options.length > 1 && p.answer != null) {
          idx.grammar[band].push({ src: 'probe-mcq', id: p.id, q: p.q,
            options: p.options.slice(), answer: p.options[p.answer], topic: 'lesson:' + l.id });
        } else if (p.kind === 'cloze' && p.text && p.accept && p.accept.length) {
          /* Only clozes that carry a cue. In its own lesson, "Hoy os voy a ___
           * de mi ciudad." is fair — the text just taught `hablar de`. Dealt
           * cold in a game, under a clock, with no lesson around it, there is
           * nothing in the sentence that picks `hablar` over `contar` or
           * `informar`, and the learner is being asked to read the author's
           * mind. The convention across the corpus is a bracketed hint, and
           * 665 of the 794 clozes have one — more than enough. */
          if (!/\([^)]*\)/.test(p.text)) return;
          idx.grammar[band].push({ src: 'probe-cloze', id: p.id, q: p.text,
            accept: p.accept.slice(), answer: p.accept[0], topic: 'lesson:' + l.id });
        }
      });
    });
    (window.APPLY_ITEMS || []).forEach(function (it) {
      if (it.type !== 'cloze' || !it.inf || !it.tense) return;
      var row = { src: 'apply', q: it.text, inf: it.inf,
        tense: it.tense, person: it.person, en: it.en, topic: 'tense:' + it.tense,
        cefr: bandForLevel(it.level) };
      idx.grammar[row.cefr].push(row);
    });
    (window.CONCEPT_LESSONS || []).forEach(function (l) {
      var opts = l.id === 'ser-estar' ? ['ser', 'estar']
               : l.id === 'por-para' ? ['por', 'para']
               : l.id === 'preterite-imperfect' ? ['preterito', 'imperfecto'] : null;
      if (!opts) return;
      (l.recall || []).forEach(function (r) {
        idx.grammar.A2.push({ src: 'concept', id: r.id, q: r.front, options: opts,
          answer: r.back, topic: 'lesson:' + l.id });
      });
    });
    }

    /* --- verbs, as WORDS ---------------------------------------------------
     * 1,158 of the 1,166 verbs appear nowhere in this app except conjugated.
     * That makes Conjugación and Traducción ask two questions at once — do you
     * know `jubilarse`, and can you put it in the pluperfect — and marks you
     * wrong on the second when you failed the first. A verb you have never met
     * is not a conjugation problem.
     *
     * data/verbs.js is ordered by frequency, so its index IS the difficulty
     * signal, and RUNG_VERBS above already encodes where the bands fall; the
     * same thresholds are reused here rather than a second opinion about which
     * verbs are hard. Theme 'verbos' keeps their distractors other verbs,
     * which is what makes the four-way version a real question. */
    (window.VERBS || []).forEach(function (v, i) {
      if (!v.inf || !v.en) return;
      var band = i < 60 ? 'A1' : i < 150 ? 'A2' : i < 350 ? 'B1' : i < 700 ? 'B2' : 'C1';
      var row = { es: v.inf, en: v.en, cefr: band, cat: 'verbos', theme: 'verbos', isVerb: true };
      idx.vocab[band].push(row);
      if (!idx.byTheme.verbos) idx.byTheme.verbos = emptyBuckets();
      idx.byTheme.verbos[band].push(row);
      idx.words[v.inf.toLowerCase()] = 1;
    });

    /* ---- synonyms, derived rather than authored ---------------------------
     * enviar and mandar are both "to send", and a game that accepts only the
     * one its data file happened to store is marking correct Spanish wrong.
     * Checker.meaningAlternatives already splits a gloss into the answers it
     * licenses ("to send / to order" -> to send, send, to order, order), so
     * two entries sharing one of those are synonyms and nothing has to be
     * written down. It is deliberately narrow: empezar "to begin" and comenzar
     * "to start" do not share a gloss and are not paired here. Better to miss
     * a synonym than to invent one.
     *
     * A parenthetical is a discriminator, not part of the meaning — "the
     * friend (m)" and "the friend (f)" reduce to the same gloss and are the
     * one pair we must NOT treat as interchangeable — so entries are only
     * paired when their brackets agree. */
    var C = window.Checker;
    function bracket(en) { var m = /\(([^)]*)\)/.exec(en || ''); return m ? m[1].toLowerCase() : ''; }
    /* Indexed BY THE SPANISH WORD, not by the gloss: comparing two words then
     * intersects two short lists, where a gloss-keyed map would have to be
     * scanned. This runs on every keystroke of every typed answer. */
    function addGloss(es, en) {
      if (!es || !en || !C) return;
      var key = es.toLowerCase(), br = bracket(en);
      var list = own(idx.glossesOf, key);
      if (!list) list = idx.glossesOf[key] = [];
      C.meaningAlternatives(en).forEach(function (g) {
        var gk = String(g).toLowerCase().trim();
        if (!gk || gk.length < 3) return;
        gk = gk + '|' + br;                      // the bracket is part of the key
        if (list.indexOf(gk) === -1) list.push(gk);
      });
    }
    (window.VERBS || []).forEach(function (v) { addGloss(v.inf, v.en); });
    VOC.forEach(function (wd) {
      addGloss(wd.es, wd.en);
      var bare = wd.es.replace(/^(el|la|los|las)\s+/i, '');
      if (bare !== wd.es) addGloss(bare, wd.en);
    });

    /* Precomputed if it shipped, walked if it did not. The arcade build ships
     * it; the full app does not, because it already carries the corpus for the
     * lessons themselves and a second copy would cost more than the walk. */
    if (window.GAME_INDEX && window.GAME_INDEX.pairs && window.GAME_INDEX.grammar) {
      idx.pairs = window.GAME_INDEX.pairs;
      idx.grammar = window.GAME_INDEX.grammar;
    } else {
      walkCorpusPairs();
      walkCorpusGrammar();
    }

    /* ---- derived from the above, never shipped ---------------------------
     * Both of these used to be filled inline as the corpus was walked, which
     * meant the precomputed path would have silently arrived with neither.
     * They are one cheap pass each over data already in memory, so building
     * them here costs nothing and removes them from the shipped file. */
    idx.pairs && BANDS.forEach(function (b) {
      (idx.pairs[b] || []).forEach(function (p) {
        var k = enKey(p.en);
        if (!k) return;
        var list = own(idx.byEnglish, k) || (idx.byEnglish[k] = []);
        if (list.indexOf(p.es) === -1) list.push(p.es);
      });
    });
    BANDS.forEach(function (b) {
      (idx.grammar[b] || []).forEach(function (row) {
        if (row.src !== 'apply' || !row.tense) return;
        (idx.byTense[row.tense] = idx.byTense[row.tense] || []).push(row);
      });
    });

    IDX = idx;
    return idx;
  }
  function index() { return IDX || buildIndex(); }
  function reset() { IDX = null; GRIND = null; PGRIND = null; GR = null; GR_N = -1; GEN = null; grMem = null; }

  // ---- what the round should lean towards ----------------------------------
  // Games are not a separate silo: given a few equally good candidates, take
  // the one that is overdue for review, or the one that matches what the
  // learner is studying today. Never ALL of them — a mixed game that stops
  // being mixed stops being a game.
  var focus = null;
  function setFocus(f) { focus = f || null; }

  function matchesFocus(item) {
    if (!focus || !item) return false;
    if (focus.type === 'grammar' && item.topic) return item.topic === 'tense:' + focus.id || item.topic === 'lesson:' + focus.id;
    if (focus.type === 'verbs' && item.inf) return (focus.verbs || []).indexOf(item.inf) !== -1;
    return false;
  }
  function best(cands) {
    var due = null, foc = null;
    for (var i = 0; i < cands.length; i++) {
      var c = cands[i];
      if (!c) continue;
      if (!due && c.id && S && S.isDue(c.id)) due = c;
      if (!foc && matchesFocus(c)) foc = c;
    }
    return due || foc || cands.filter(Boolean)[0] || null;
  }

  // ---- grading -------------------------------------------------------------
  var PRONOUNS = /^(yo|tú|tu|él|ella|usted|nosotros|nosotras|vosotros|vosotras|ellos|ellas|ustedes)\s+/i;

  /* Spanish drops the subject pronoun freely, so "Como paella" and "Yo como
   * paella" are both right and only one of them is in the data file. Accept
   * either direction: strip a leading pronoun from the expected answer AND
   * from what was typed. Everything else — case, spacing, punctuation, and
   * the accents-only near miss — Checker.checkExact already knows. */
  function acceptFor(item) {
    var list = (item.accept || [item.answer]).slice();
    if (item.prompt && (item.kind === 'translate' || item.kind === 'listen')) {
      altsFor(item.prompt).forEach(function (a) { if (list.indexOf(a) === -1) list.push(a); });
    }
    list.slice().forEach(function (a) {
      var bare = String(a).replace(PRONOUNS, '');
      if (bare !== a) list.push(bare);
    });
    return list;
  }
  // Are these two Spanish words two ways of saying the same thing? Lemmas
  // first, then conjugated forms: "mandó" and "envió" are synonyms because
  // mandar and enviar are, in the same tense and person.
  function sameLemma(a, b) {
    if (a === b) return false;
    var g = index().glossesOf, ga = own(g, a), gb = own(g, b);
    if (!ga || !gb) return false;
    for (var i = 0; i < ga.length; i++) if (gb.indexOf(ga[i]) !== -1) return true;
    return false;
  }
  var _synCache = {};
  function areSynonyms(a, b) {
    if (a === b) return false;
    var ck = a + '|' + b;
    var cached = own(_synCache, ck);
    if (cached != null) return cached;
    var out = sameLemma(a, b);
    if (!out) {
      var xa = E.analyzeToken(a), xb = E.analyzeToken(b);
      for (var i = 0; i < xa.length && !out; i++) {
        for (var j = 0; j < xb.length && !out; j++) {
          if (xa[i].tense === xb[j].tense && xa[i].person === xb[j].person &&
              sameLemma(xa[i].inf, xb[j].inf)) out = true;
        }
      }
    }
    _synCache[ck] = out;
    return out;
  }

  /* Punctuation, capitals and the dashes and ellipses lesson data uses to set
   * dialogue are not what any of these games are testing. Checker.checkExact
   * already forgives the common marks; this adds the ones it does not know
   * about, and gives the synonym comparison a clean token list to work on. */
  function words(s) {
    return String(s).toLowerCase()
      .replace(/[.,;:!?¿¡"“”'’—–…()]/g, ' ')
      .replace(/\s+/g, ' ').trim().split(' ').filter(Boolean);
  }

  /* One or two words swapped for words that mean the same thing is a correct
   * translation, not a wrong one: "te mando un mensaje" for "te envío un
   * mensaje". Capped at two so a sentence cannot be rebuilt out of synonyms
   * into something nobody would say. */
  function synonymPass(input, list) {
    var a = words(input);
    if (!a.length) return false;
    for (var k = 0; k < list.length; k++) {
      var b = words(list[k]);
      if (b.length !== a.length) continue;
      var diffs = [];
      for (var i = 0; i < a.length; i++) {
        if (a[i] !== b[i] && E.deaccent(a[i]) !== E.deaccent(b[i])) diffs.push(i);
      }
      if (!diffs.length || diffs.length > 2) continue;
      var all = true;
      for (var d = 0; d < diffs.length && all; d++) {
        if (!areSynonyms(a[diffs[d]], b[diffs[d]])) all = false;
      }
      if (all) return true;
    }
    return false;
  }

  function grade(item, input) {
    var C = window.Checker;
    var list = acceptFor(item);
    var r = C.checkExact(input, list);
    if (r.pass) return 'good';
    var stripped = String(input).replace(PRONOUNS, '');
    if (stripped !== input && C.checkExact(stripped, list).pass) return 'good';
    // the marks Checker does not strip (dialogue dashes, ellipses, brackets)
    for (var i = 0; i < list.length; i++) {
      if (words(input).join(' ') === words(list[i]).join(' ')) return 'good';
    }
    if (!item.exact && synonymPass(input, list)) return 'good';
    /* Near-miss detection over the same tolerant tokens, so an accents-only
     * slip behind a mark Checker does not strip still reads as "casi" rather
     * than as a flat no. */
    if (!r.near) {
      var typed = E.deaccent(words(input).join(' '));
      for (var j = 0; j < list.length; j++) {
        if (typed && typed === E.deaccent(words(list[j]).join(' '))) return 'near';
      }
    }
    return r.near ? 'near' : 'wrong';
  }

  // ---- translation ---------------------------------------------------------
  // Short items are TYPED, which is real production. Long ones arrive as
  // scrambled chips to build, for two reasons: typing fourteen words against a
  // clock measures typing, and a long sentence has several right translations
  // where a fixed set of chips has exactly one right order.
  var BUILD_FROM = 6;

  /* HOW LONG A BUILT SENTENCE MAY BE, by rung. Measured on 5 Nov: from B1 up
   * 85% of Traducción was chips, averaging eight words at EVERY rung, so a
   * B1+ round was wall-to-wall scrambles of the same length and a sentence
   * cost ten to fifteen seconds — three typed items' worth — however well you
   * were doing. "Las frases se alargan según aciertas" was not true. Now the
   * ceiling climbs with the run, and about half the items at the top are short
   * typed ones, so the pace alternates instead of grinding. */
  function buildMax(rung) { return rung <= 5 ? 7 : Math.min(14, rung + 2); }

  function translateItem(rung, rng) {
    var idx = index(), band = bandOf(rung);
    var want = rung >= 6 && rnd(rng) < 0.55;              // long enough to build
    var maxN = buildMax(rung);
    function shaped() {
      var got = fromBands(idx.pairs, band, rng);
      if (!got) return null;
      var p = got.item;
      var longish = p.n >= BUILD_FROM;
      if (longish && p.n > maxN) return null;               // not this long yet
      if (want !== longish && rnd(rng) < 0.75) return null;  // mostly honour the shape
      return { p: p, cefr: got.cefr, build: longish };
    }
    var got = null;
    for (var i = 0; i < 10 && !got; i++) got = shaped();
    if (!got) { var g = fromBands(idx.pairs, band, rng); if (!g) return null; got = { p: g.item, cefr: g.cefr, build: g.item.n >= BUILD_FROM }; }

    return pairItem(got.p, got.cefr, got.build);
  }

  /* One sentence pair as a question: typed, or built from chips. The caller
   * decides which, because the line between them is a policy (translateItem
   * draws it at six words, Frases at six typed and eight built). */
  function pairItem(p, cefr, build) {
    var bonus = (p.bonus || 0) + Math.max(0, p.n - 3) * 10;
    var base = { kind: 'translate', cefr: cefr, bonus: bonus, es: p.es,
                 prompt: p.en, answer: p.es, note: p.note, topic: null, id: p.id || null };
    if (!build) { base.play = 'type'; base.accept = [p.es]; return base; }

    /* Chips carry no punctuation at all. A chip reading "noticia," asks the
     * learner to reproduce comma placement, which is not what this item is
     * testing, and it gives away where the clause breaks. */
    base.play = 'build';
    base.words = p.es.replace(/[.,;:!?¿¡"“”]/g, '').replace(/\s+/g, ' ').trim().split(' ');
    base.answer = base.words.join(' ');
    base.reveal = p.es;
    return base;
  }

  // ---- listening -----------------------------------------------------------
  // Difficulty is length, band AND SPEED: 0.85 at the bottom, 1.15 at the top —
  // "slow and clear" through "natural" to "faster than you would like".
  function listenRate(rung) { return Math.round((0.82 + 0.035 * rung) * 100) / 100; }

  /* Distractors for "which of these did you hear" have to be near-identical
   * or the question is free — and they also have to be AUDIBLY different, or
   * the question is unanswerable. That rules out the diacritic pairs a reader
   * would reach for first: el/él, mi/mí, si/sí, de/dé and the rest are
   * monosyllables whose accent is purely orthographic, pronounced identically,
   * so "which did you hear" has no honest answer.
   *
   * What IS audible: a different form of the same verb (llegó / llegaba /
   * llegan), a number change (casa / casas), and the accent that moves the
   * stress on a polysyllable (hablo / habló). The first is preferred because
   * it is always a real Spanish word; the last is only accepted when the
   * engine recognises the result as one. */
  function verbSwap(bare, rng) {
    var list = E.analyzeToken(bare.toLowerCase()).filter(function (a) { return a.accentExact; });
    if (!list.length) return null;
    var a = list[0], v = E.verbByInf(a.inf);
    if (!v) return null;
    var alts = [];
    function add(f) { if (f && f.toLowerCase() !== bare.toLowerCase() && alts.indexOf(f) === -1) alts.push(f); }
    E.conjugate(v, a.tense).forEach(function (f, i) { if (notVos(a.tense, i)) add(f); });
    ['presente', 'preterito', 'imperfecto', 'futuro'].forEach(function (tk) {
      if (tk === a.tense) return;
      var pj = E.personsFor(tk).indexOf(a.person);
      if (pj >= 0) add(E.conjugate(v, tk)[pj]);
    });
    return pick(alts, rng);
  }

  /* The engine's person index 4 is vosotros; it is never dealt as a question or an option. */
  function notVos(tk, i) { return E.personsFor(tk)[i] !== 'vosotros'; }
  function isWord(w) {
    var lw = w.toLowerCase();
    return !!own(index().words, lw) || E.analyzeToken(lw).length > 0;
  }
  function soundAlike(bare, rng) {
    var swapped = verbSwap(bare, rng);
    if (swapped) return swapped;
    // a number change is audible — but only when the result is a word Spanish
    // actually has, or the option can be eliminated on sight without listening
    var last = bare.charAt(bare.length - 1);
    var num = last === 's' && bare.length >= 4 ? bare.slice(0, -1)
            : /[aeiouáéíóú]/.test(last) && bare.length >= 4 ? bare + 's' : null;
    if (num && isWord(num)) return num;
    return null;
  }
  /* Two spellings that differ ONLY in their accents are not a listening
   * question. Some are outright homophones (el/él, mi/mí); the rest are a
   * stress contrast (hablo/habló) that a browser's synthesiser renders
   * unreliably at best — so the item comes back "wrong" with nothing the
   * learner could have done differently, which is the least useful thing a
   * game can say. Whatever generated the variant, this is the gate it has to
   * pass. */
  function audiblyDifferent(a, b) {
    return E.deaccent(String(a).toLowerCase()) !== E.deaccent(String(b).toLowerCase());
  }
  function perturb(es, rng) {
    var words = es.split(/\s+/), order = [];
    for (var i = 0; i < words.length; i++) order.push(i);
    order.sort(function () { return rnd(rng) - 0.5; });
    for (var k = 0; k < order.length; k++) {
      var at = order[k], w = words[at];
      var bare = w.replace(/[.,;:!?¿¡"“”]/g, '');
      if (bare.length < 3) continue;
      var alt = soundAlike(bare, rng);
      if (!alt || !audiblyDifferent(alt, bare)) continue;
      if (/^[A-ZÁÉÍÓÚÑ]/.test(bare)) alt = alt.charAt(0).toUpperCase() + alt.slice(1);
      var out = words.slice();
      out[at] = w.replace(bare, alt);
      return out.join(' ');
    }
    return null;
  }

  function listenItem(rung, rng) {
    var idx = index(), band = bandOf(rung);
    var got = fromBands(idx.pairs, band, rng);
    if (!got) return null;
    var p = got.item;
    var bonus = (p.bonus || 0) + Math.max(0, p.n - 3) * 10;
    // `es` is what was said and `gloss` what it means. A listening correction
    // has to show both — the answer alone ("wrong", then one English line) tells
    // the learner nothing about what they failed to hear.
    var item = { kind: 'listen', cefr: got.cefr, bonus: bonus, es: p.es, gloss: p.en,
                 prompt: null, rate: listenRate(rung), note: p.note, id: null, topic: null };

    if (rung <= 4) {
      // hear it, choose what it means
      var wrong = [];
      for (var i = 0; i < 24 && wrong.length < 3; i++) {
        var o = fromBands(idx.pairs, got.cefr, rng);
        if (o && o.item.en !== p.en && wrong.indexOf(o.item.en) === -1 &&
            Math.abs(o.item.n - p.n) <= 3) wrong.push(o.item.en);
      }
      if (wrong.length < 3) return null;
      item.play = 'choose';
      item.answer = p.en;
      item.options = E.shuffle([p.en].concat(wrong));
      item.reveal = p.es;
      return item;
    }
    if (rung <= 7) {
      // hear it, choose WHICH SPANISH it was — minimal pairs, the thing
      // written practice can never test
      var alts = [], guard = 0;
      while (alts.length < 3 && guard++ < 24) {
        var v = perturb(p.es, rng);
        if (v && audiblyDifferent(v, p.es) && alts.indexOf(v) === -1) alts.push(v);
      }
      if (alts.length < 3) return null;
      item.play = 'choose';
      item.answer = p.es;
      item.options = E.shuffle([p.es].concat(alts));
      item.bonus += 30;
      item.reveal = p.en;
      return item;
    }
    // hear it, write it
    if (p.n > 9) return null;
    item.play = 'type';
    item.answer = p.es;
    item.accept = [p.es];
    item.bonus += 50;
    item.reveal = p.en;
    return item;
  }

  // ---- verbs ---------------------------------------------------------------
  // data/verbs.js is ordered by frequency, so a slice of it IS a frequency
  // band: the commonest sixty at the bottom of the ladder, the long tail at
  // the top. Nothing is materialised — one verb, one tense, one person.
  var RUNG_VERBS = [60, 60, 150, 150, 350, 350, 700, 700, 4000, 4000];
  var RUNG_TENSES = [
    ['presente'], ['presente'],
    ['presente', 'preterito', 'imperfecto'], ['preterito', 'imperfecto'],
    ['preterito', 'imperfecto', 'futuro', 'condicional'], ['futuro', 'condicional', 'perfecto'],
    ['perfecto', 'plusc', 'presubj'], ['presubj', 'imperativo', 'plusc'],
    ['impsubj', 'presubj', 'futperf', 'condperf'], ['impsubj', 'perfsubj', 'condperf', 'futperf']
  ];
  var TENSE_BONUS = { presente: 0, preterito: 40, imperfecto: 35, futuro: 30, condicional: 35,
    perfecto: 45, plusc: 70, futperf: 90, condperf: 90, presubj: 90, impsubj: 110,
    perfsubj: 120, imperativo: 60, impneg: 70 };

  /* The English side of a Verbos question — and, for a pronominal verb, the
   * fact that it IS one.
   *
   * 226 of the 1,166 verbs are reflexive, and 141 of those carry an English
   * gloss with nothing reflexive in it: jubilarse is "to retire", quedarse is
   * "to stay". Fifty-nine of them have a non-reflexive twin in the same
   * dataset with the same gloss — quedar is also "to stay" — so "he/she had
   * retired" was asking for `se había jubilado` while giving the learner no
   * way to know the `se` was wanted. Typing the form without it is then marked
   * wrong for a decision they were never shown.
   *
   * The clitic genuinely is required — `había jubilado` is a different verb,
   * jubilar, which is what a company does to you — so the answer stays as it
   * is and the PROMPT is what changes. Marked `(-se)`, the way a dictionary
   * marks it, rather than "(reflexive)": this game's whole proposition is
   * "del significado a la forma, sin etiquetas gramaticales", and a grammar
   * label in the prompt would be the one place it broke its own rule. */
  function conjPrompt(v, tk, i) {
    var p = E.enPhrase(v, tk, i);
    var out = p.text + (p.marker ? ' (' + p.marker + ')' : '');
    if (/se$/.test(v.inf || '') && out.indexOf('-se') === -1) out += ' (-se)';
    return out;
  }

  function verbItem(rung, rng, opts) {
    var all = (window.Profile ? window.Profile.conjugableVerbs() : (window.VERBS || []));
    /* At A1 conjugableVerbs() is "verbs the curriculum has actually taught",
     * which on day one is none at all — correct for a lesson, fatal for a game
     * that has to deal a question. Fall back to the frequency head of
     * data/verbs.js, which is what those first days teach anyway; verbOkAt()
     * still keeps unheralded stem changes away from an A1 learner. */
    if (all.length < 8) all = (window.VERBS || []).slice(0, 20);
    if (!all.length) return null;
    var pool = all.slice(0, Math.min(all.length, RUNG_VERBS[Math.min(9, rung - 1)]));
    var allowed = window.Profile ? window.Profile.tenses() : E.TENSES.map(function (t) { return t.key; });
    var wanted = RUNG_TENSES[Math.min(9, rung - 1)].filter(function (t) { return allowed.indexOf(t) !== -1; });
    /* A learner whose course has only taught the present gets exactly that,
     * and the ladder climbs through RARITY and IRREGULARITY instead — there
     * still has to be somewhere to go at rung 8. */
    if (!wanted.length) wanted = [allowed[0] || 'presente'];
    /* A lesson that has just taught a tense can hand you a round of nothing
     * but that tense — which is the practice that lesson was for, and the
     * moment it is worth most. The ladder then climbs through verb rarity and
     * irregularity instead, so there is still somewhere to go. */
    if (opts && opts.tense) wanted = [opts.tense];

    var cands = [];
    for (var i = 0; i < 8 && cands.length < 3; i++) {
      var v = pick(pool, rng), tk = pick(wanted, rng);
      if (!v || !tk) continue;
      if (window.Profile && !window.Profile.verbOkAt(v.inf, tk)) continue;
      var persons = E.personsFor(tk);
      var pi = Math.floor(rnd(rng) * persons.length);
      if (!notVos(tk, pi)) continue;
      var form = E.conjugate(v, tk)[pi];
      if (!form) continue;
      // the ladder should get harder, so lean on irregulars near the top
      var irr = E.isIrregularIn(v, tk);
      if (rung >= 7 && !irr && rnd(rng) < 0.6) continue;
      if (rung <= 2 && irr && rnd(rng) < 0.5) continue;
      cands.push({
        kind: 'verb', play: 'type', id: 'vt:' + v.inf + ':' + tk, inf: v.inf,
        cefr: bandOf(rung), topic: 'tense:' + tk,
        bonus: (TENSE_BONUS[tk] || 0) + (irr ? (v.forms ? 60 : 30) : 0),
        prompt: conjPrompt(v, tk, pi), answer: form, accept: [form],
        note: v.inf + ' · ' + (E.TENSE_LABEL[tk] || tk)
      });
    }
    return best(cands);
  }

  // ---- grammar -------------------------------------------------------------
  /* An APPLY cloze becomes a four-way choice whose wrong options are OTHER
   * REAL FORMS of the same verb — other persons of this tense and the same
   * person in other tenses. Every option is Spanish somebody says; only one of
   * them is what this sentence means. */
  /* `samePerson` (Verbos): the wrong options are the SAME person in other
   * tenses, never another person in the same tense. A sentence with no
   * subject — "＿＿＿ (pasar) por la puerta, por favor" — is right with pase,
   * pasa and pasen alike, so offering other persons made a fair answer wrong.
   * Choosing the tense is the skill being drilled; the person is given by the
   * sentence. Other persons fill in only when the sentence names its subject. */
  var NAMED_SUBJECT = /(^|[\s¿¡,])(yo|tú|él|ella|usted|nosotros|nosotras|ellos|ellas|ustedes)\s/i;
  var DISTRACTOR_TENSES = ['presente', 'preterito', 'imperfecto', 'futuro', 'condicional', 'presubj', 'perfecto'];
  function applyOptions(it, rng, tensePool, samePerson) {
    var v = E.verbByInf(it.inf);
    if (!v) return null;
    var persons = E.personsFor(it.tense);
    var pi = persons.indexOf(it.person);
    if (pi < 0 || it.person === 'vosotros') return null;
    var right = E.conjugate(v, it.tense)[pi];
    if (!right) return null;
    var others = [], allowed = tensePool || (window.Profile ? window.Profile.tenses() : []);
    E.shuffle((allowed.length ? allowed : ['presente', 'preterito', 'imperfecto', 'futuro', 'presubj'])
      .filter(function (t) { return t !== it.tense; })).forEach(function (tk) {
      if (others.length >= (samePerson ? 3 : 2)) return;
      var pj = E.personsFor(tk).indexOf(it.person);
      var f = pj >= 0 ? E.conjugate(v, tk)[pj] : null;
      if (f && f !== right && others.indexOf(f) === -1) others.push(f);
    });
    if (samePerson) {
      // a narrow level (A1 is the present alone) still needs wrong tenses to choose between
      E.shuffle(DISTRACTOR_TENSES.slice()).forEach(function (tk) {
        if (others.length >= 3 || tk === it.tense) return;
        var pj = E.personsFor(tk).indexOf(it.person);
        var f = pj >= 0 ? E.conjugate(v, tk)[pj] : null;
        if (f && f !== right && others.indexOf(f) === -1) others.push(f);
      });
    }
    var named = NAMED_SUBJECT.test(' ' + String(it.text || it.q || ''));
    E.shuffle(persons.map(function (_, i) { return i; })).forEach(function (i) {
      if (others.length >= 3 || !notVos(it.tense, i) || (samePerson && !named)) return;
      var f = E.conjugate(v, it.tense)[i];
      if (f && f !== right && others.indexOf(f) === -1) others.push(f);
    });
    if (others.length < 2) return null;
    return { right: right, options: E.shuffle([right].concat(others)) };
  }

  /* Noun gender: drillable for ever, and every learner of Spanish gets it
   * wrong for years. Lifted out of grammarItem (which still deals one in five)
   * so El/La can be a game of its own — the same question at a completely
   * different tempo. A two-button answer is sub-second, which is a different
   * kind of round from one where you type a sentence, and the score already
   * says so: PLAY_FACTOR pays `choose` 0.6 of `type`. */
  function genderItem(rung, rng) {
    var idx = index(), band = bandOf(rung);
    var g = fromBands(idx.gender, band, rng);
    if (!g) return null;
    var plural = /os?$/.test(g.item.art) && /^(los|las)$/.test(g.item.art);
    return { kind: 'gender', play: 'choose', cefr: g.cefr, bonus: 0,
      id: 'v:' + g.item.es + ':gender', topic: 'lesson:gender-articles',
      prompt: g.item.bare + '  —  ' + g.item.en, answer: g.item.art,
      options: plural ? ['el', 'la', 'los', 'las'] : ['el', 'la'],
      note: g.item.es };
  }

  /* ==== UNO U OTRO — the binary choices Spanish actually turns on ==========
   *
   * The first attempt at a two-button game was noun gender, and it was dull
   * for a reason worth writing down: el/la is arbitrary. There is nothing to
   * work out, no rule that repays attention, and being told you were wrong
   * teaches you one word. The interesting binaries in Spanish are the ones
   * where BOTH options are correct Spanish and the sentence decides which —
   * ser or estar, por or para, preterite or imperfect. Those are the choices
   * a learner keeps getting wrong at B2, and each one you get right is a rule
   * paying off rather than a fact recalled.
   *
   * Every question is a REAL AUTHORED SENTENCE from the corpus with one word
   * taken out, so the wrong option is wrong in that sentence rather than wrong
   * in general — which is the entire distinction being taught. The counterpart
   * is conjugated by the engine, never stored, so it cannot drift: blank
   * `estaba` and the alternative is `era`, in the same tense and person.
   *
   * Built lazily on first use from idx.pairs, which both the app and the
   * precomputed arcade index already hold. Costs one pass over 8,732 pairs.
   * ====================================================================== */
  var SER_ESTAR = /^(soy|eres|es|somos|sois|son|era|eras|éramos|erais|eran|fui|fuiste|fue|fuimos|fuisteis|fueron|estoy|estás|está|estamos|estáis|están|estaba|estabas|estábamos|estabais|estaban|estuve|estuviste|estuvo|estuvimos|estuvieron)$/i;
  // Cheap prefilter before the analyser: a past-tense Spanish verb almost
  // always ends one of these ways, and analyzeToken on every token of every
  // pair would be 90,000 calls for the handful that qualify.
  var PAST_LOOK = /(ó|é|aba|abas|ábamos|aban|ía|ías|íamos|ían|aron|ieron|iste|imos)$/i;

  /* Enough is enough: a band with 400 candidates of a kind will not deal the
   * same question twice in a sixty-second round, and scanning the remaining
   * pairs to find the 401st costs the learner a visible pause before the
   * first question. Measured: 150 ms uncapped, 97 ms at 400. Most of what is
   * left is the morphological analysis the past-tense contrast needs, which is
   * the price of not storing an answer key.
   * The scan still runs in band order, so what is kept is not a biased slice
   * of one source — pairs are bucketed by band, not by where they came from. */
  var CONTRAST_CAP = 400;
  var CIDX = null;
  function contrastIndex() {
    if (CIDX) return CIDX;
    var idx = index();
    /* Two past buckets, not one. Even with the ambiguity bug fixed the corpus
     * leans narrative and therefore preterite; drawing from a single pool
     * would still let "always pick the preterite" score well, which is the
     * one thing a contrast game must not reward. Keeping them apart lets the
     * draw alternate. */
    CIDX = { 'ser-estar': emptyBuckets(), 'por-para': emptyBuckets(),
             'pasado-pret': emptyBuckets(), 'pasado-imp': emptyBuckets() };
    BANDS.forEach(function (band) {
      var full = function () {
        return CIDX['ser-estar'][band].length >= CONTRAST_CAP &&
               CIDX['por-para'][band].length >= CONTRAST_CAP &&
               CIDX['pasado-pret'][band].length >= CONTRAST_CAP &&
               CIDX['pasado-imp'][band].length >= CONTRAST_CAP;
      };
      (idx.pairs[band] || []).forEach(function (p) {
        if (full()) return;
        var toks = String(p.es).split(/\s+/);
        if (toks.length < 3 || toks.length > 16) return;       // readable at speed
        for (var i = 1; i < toks.length; i++) {                // never token 0:
          var raw = toks[i];                                   // a capital gives it away
          var w = raw.replace(/[.,;:!?¿¡"“”()]/g, '');
          if (!w || /^[A-ZÁÉÍÓÚÑ]/.test(w)) continue;
          var low = w.toLowerCase();

          if (SER_ESTAR.test(low) && countWord(toks, low) === 1) {
            if (CIDX['ser-estar'][band].length < CONTRAST_CAP) {
              CIDX['ser-estar'][band].push({ es: p.es, en: p.en, at: i, word: w });
              return;
            }
            continue;
          }
          if ((low === 'por' || low === 'para') &&
              countWord(toks, 'por') + countWord(toks, 'para') === 1) {
            if (CIDX['por-para'][band].length < CONTRAST_CAP) {
              CIDX['por-para'][band].push({ es: p.es, en: p.en, at: i, word: w });
              return;
            }
            continue;
          }
          if (PAST_LOOK.test(low) && countWord(toks, low) === 1) {
            var sw = pastSwap(low, toks, i);
            if (sw) {
              var bucket = sw.tense === 'preterito' ? 'pasado-pret' : 'pasado-imp';
              if (CIDX[bucket][band].length < CONTRAST_CAP) {
                CIDX[bucket][band].push({ es: p.es, en: p.en, at: i, word: w });
                return;
              }
            }
            continue;
          }
        }
      });
    });
    return CIDX;
  }
  function countWord(toks, low) {
    var n = 0;
    for (var i = 0; i < toks.length; i++) {
      if (toks[i].replace(/[.,;:!?¿¡"“”()]/g, '').toLowerCase() === low) n++;
    }
    return n;
  }

  /* The same verb in the OTHER past tense, or null when the token is not a
   * past form we can swap safely.
   *
   * THE AMBIGUITY THAT MATTERS IS TENSE, NOT PERSON. This first demanded a
   * single analysis, which sounds careful and quietly threw away almost every
   * imperfect in the corpus: every regular imperfect singular is spelled the
   * same for `yo` and `él/ella` — `tenía` is both — so it always analysed
   * twice and was always rejected, while `tuve` and `tuvo` are distinct and
   * always passed. Measured at B2 before the fix: 121 preterite questions to
   * 15 imperfect, which teaches "pick the preterite" rather than the contrast.
   *
   * So: every reading must agree on the TENSE (two tenses really would make
   * the wrong option right), and the verb must be one we can conjugate. Where
   * readings differ only in person the counterpart differs too — tenía gives
   * tuve for yo and tuvo for él/ella — and the SUBJECT SLOT is the tiebreak:
   * a `yo` in the two tokens before the verb picks the first person, anything
   * else takes the narrative third. Scanning the whole sentence for `yo` was
   * the first attempt and it read across clause boundaries: "Ella ＿＿＿ su
   * turno; mientras tanto, yo empezaba el mío" was offered `terminé`, wrong in
   * person as well as tense, which lets the answer be found without thinking
   * about aspect at all. The answer is unaffected either way; this only keeps
   * the distractor wrong about exactly one thing. */
  /* The engine conjugates a reflexive verb WITH its clitic — mudarse in the
   * imperfect is "se mudaba" — and the sentence being blanked already has the
   * `se` in it: "La familia se ＿＿＿ al campo". Offering the full form as an
   * option produced "se se mudaba", which is not Spanish and gives the answer
   * away by being obviously broken. The gap holds ONE token, so the
   * counterpart has to be one token too: keep the verb, drop the clitic the
   * sentence already supplies. */
  function bareForm(f) {
    return f ? String(f).trim().split(/\s+/).pop() : null;
  }

  function pastSwap(low, toks, at) {
    var an = (E.analyzeToken(low) || []).filter(function (a) {
      return a.tense === 'preterito' || a.tense === 'imperfecto';
    });
    if (!an.length) return null;
    var tense = an[0].tense;
    for (var k = 1; k < an.length; k++) if (an[k].tense !== tense) return null;

    var a = null;
    if (an.length > 1) {
      var yo = false;
      if (toks && typeof at === 'number') {
        for (var t = Math.max(0, at - 2); t < at; t++) {
          if (toks[t].replace(/[.,;:!?¿¡"“”()]/g, '').toLowerCase() === 'yo') { yo = true; break; }
        }
      }
      a = an.filter(function (x) { return x.person === (yo ? 'yo' : 'él/ella'); })[0] || an[0];
    } else {
      a = an[0];
    }
    if (a.inf === 'ser' || a.inf === 'estar' || a.inf === 'ir') return null;  // their own game
    var v = E.verbByInf(a.inf);
    if (!v) return null;
    var other = tense === 'preterito' ? 'imperfecto' : 'preterito';
    var i = E.personsFor(tense).indexOf(a.person);
    if (i < 0) return null;
    var form = bareForm(E.conjugate(v, other)[i]);
    if (!form || form.toLowerCase() === low) return null;
    return { form: form, tense: tense };
  }

  function serEstarSwap(low) {
    var an = (E.analyzeToken(low) || []).filter(function (a) {
      return a.inf === 'ser' || a.inf === 'estar';
    });
    if (!an.length) return null;
    var a = an[0];
    var other = E.verbByInf(a.inf === 'ser' ? 'estar' : 'ser');
    var i = E.personsFor(a.tense).indexOf(a.person);
    if (!other || i < 0) return null;
    var form = bareForm(E.conjugate(other, a.tense)[i]);
    return (form && form.toLowerCase() !== low) ? form : null;
  }

  var CONTRAST_META = {
    'ser-estar':   { topic: 'lesson:ser-estar', bonus: 55 },
    'por-para':    { topic: 'lesson:por-para',  bonus: 40 },
    'pasado-pret': { topic: 'lesson:preterite-imperfect', bonus: 60 },
    'pasado-imp':  { topic: 'lesson:preterite-imperfect', bonus: 60 }
  };

  function contrastItem(rung, rng) {
    var ci = contrastIndex(), band = bandOf(rung);
    // Try the kinds in a shuffled order so no one contrast dominates a round.
    /* Three contrasts, evenly. The past split lives INSIDE its own draw rather
     * than as two entries here — putting both buckets in the shuffle balanced
     * preterite against imperfect and quietly gave the past contrast half of
     * every round, which is the same kind of skew one layer up. */
    var kinds = E.shuffle(['ser-estar', 'por-para', 'pasado'], rng);
    for (var k = 0; k < kinds.length; k++) {
      var kind = kinds[k];
      var order = kind !== 'pasado' ? [kind]
        : (rnd(rng) < 0.5 ? ['pasado-imp', 'pasado-pret'] : ['pasado-pret', 'pasado-imp']);
      var got = null;
      for (var b = 0; b < order.length && !got; b++) {
        got = fromBands(ci[order[b]], band, rng);
        if (got) kind = order[b];
      }
      if (!got) continue;
      var row = got.item;
      var low = row.word.toLowerCase();
      var toks0 = row.es.split(/\s+/);
      var sw2 = kind.indexOf('pasado') === 0 ? pastSwap(low, toks0, row.at) : null;
      var alt = kind === 'ser-estar' ? serEstarSwap(low)
              : kind === 'por-para'  ? (low === 'por' ? 'para' : 'por')
              : (sw2 && sw2.form);
      if (!alt) continue;
      var toks = row.es.split(/\s+/);
      var shown = toks.slice();
      shown[row.at] = shown[row.at].replace(row.word, '＿＿＿');
      var meta = CONTRAST_META[kind];
      return {
        kind: 'contrast', play: 'choose', cefr: got.cefr, bonus: meta.bonus,
        topic: meta.topic, id: null,
        prompt: shown.join(' '),
        answer: row.word,
        options: E.shuffle([row.word, alt], rng),
        note: row.en
      };
    }
    return null;
  }

  /* A round dealt from a FIXED list — the pack you just studied (js/study.js).
   * Not a draw from the index: the point is to use these twelve words while
   * they are still warm, so the deck is the pool and the ladder has nothing to
   * climb. Distractors still come from the index, because a four-way question
   * whose wrong answers were all in the pack you just read is a memory test of
   * the last ninety seconds rather than of the words. */
  /* A missed sentence that came back right once: the same one, typed. Null when it cannot be typed or is not known. */
  function typedAgain(c) {
    var id = String(c.id || ''), g = null, it = null;
    if (/^gr:/.test(id)) {
      g = grPool(id.split(':')[1]).filter(function (x) { return grIdOf(x) === id; })[0];
      it = g ? grItem(g) : null;
    } else if (/^vt:/.test(id)) {
      g = (window.VERB_GAPS || []).filter(function (x) { return x.q.replace(/___+/g, '＿＿＿') === c.prompt && x.a === c.answer; })[0];
      it = g ? vgItem(g) : null;
    }
    return it && it.play === 'type' ? it : null;
  }
  /* A missed sentence, built from its row in the bank like any other: tapped the first time back, then typed as always.
   * Null when the bank has it no longer. */
  function bankAgain(c) {
    var id = String(c.id || ''), g = null, it = null;
    if (/^gr:/.test(id)) { g = grById(id); return g ? grItem(g, !(c.ok > 0)) : null; }
    g = (window.VERB_GAPS || []).filter(function (x) { return x.a === c.answer && 'vt:' + x.i + ':' + x.t === id && x.q.replace(/___+/g, '＿＿＿') === c.prompt; })[0];
    it = g ? vgItem(g) : null;
    if (it && !(c.ok > 0)) it.play = 'choose';
    return it;
  }
  function deckItem(deck, rng, opts) {
    if (!deck || !deck.length) return null;
    var c = pick(deck, rng);
    if (!c) return null;
    /* A gap comes back exactly as it was asked, options and all. Rebuilding it
     * as anything else changes the question. */
    if (c.options && c.options.length > 1 && c.prompt && c.answer) {
      if (window.Round && /^(gr|vt):/.test(String(c.id || ''))) return bankAgain(c);            // Juegos: the bank's own row, with its English, its reason and its level
      var again = c.ok > 0 ? typedAgain(c) : null;      // tapped the first time back, then typed
      if (again) return again;
      return { kind: 'contrast', play: 'choose', cefr: c.cefr || 'B1', bonus: 30,
               id: c.id, topic: c.topic || null, prompt: c.prompt, answer: c.answer,
               options: E.shuffle(c.options.slice(), rng), note: null };
    }
    if (!c.es || !c.en) return null;
    /* Juegos: a missed word or phrase of the lists comes back as its own game asks it, with its level, its options and
     * every answer that game takes. */
    var id = String(c.id || ''), G = null, e = null;
    if (window.Round && /^v:/.test(id)) { G = grindList(); e = G.byId[id]; if (e) return wordOf(e, G, rng, 'missed'); }
    if (window.Round && /^p:/.test(id)) { G = phraseList(); e = G.byId[id]; if (e) return phraseOf(e, G, rng, 'missed'); }
    var typed = TYPEABLE.test(c.es) && c.es.trim().split(/\s+/).length <= 3;
    // a missed word has not been answered right yet, so the shelf asks it tapped
    if (typed && opts && opts.tapFirst && c.id && !answeredRight(c.id) && /^v:/.test(c.id)) typed = false;
    var base = { kind: 'vocab', cefr: c.cefr || 'B1', bonus: 0, id: c.id,
                 topic: null, es: c.es, en: c.en, note: null };
    if (typed) {
      base.play = 'type'; base.prompt = c.en; base.answer = c.es;
      base.accept = [c.es, c.es.replace(/^(el|la|los|las)\s+/i, '')];
      return base;
    }
    /* Too long to type, so a missed SENTENCE comes back as chips, the way a
     * long Traducción item is asked; a long word or phrase as four Spanish
     * options. Either way the English is shown and the Spanish is the answer:
     * a miss asked back the other way round is a different, easier question. */
    var words = c.es.replace(/[.,;:!?¿¡"“”]/g, '').replace(/\s+/g, ' ').trim().split(' ');
    base.prompt = c.en;
    if (words.length >= 4 && words.length <= 14 && /[.!?]$/.test(c.es.trim())) {
      base.play = 'build'; base.words = words; base.answer = words.join(' '); base.reveal = c.es;
      return base;
    }
    var idx = index(), wrong = [];
    for (var i = 0; i < 24 && wrong.length < 3; i++) {
      var got = fromBands(idx.vocab, base.cefr, rng);
      var o = got && got.item;
      if (o && o.es && o.es !== c.es && wrong.indexOf(o.es) === -1) wrong.push(o.es);
    }
    if (wrong.length < 3) return null;
    base.play = 'choose'; base.answer = c.es;
    base.options = E.shuffle([c.es].concat(wrong), rng);
    return base;
  }

  /* YOUR OWN MISSES, as a deck a round can deal from.
   *
   * Missing something used to change almost nothing about what you were dealt
   * next. best() prefers an item the SRS says is due, but only among the two
   * or three candidates a draw already produced, and the pools run to
   * thousands — measured over 600 vocabulary draws, a word missed moments
   * earlier came back zero times.
   *
   * Whether a miss can be re-asked is a PROPERTY of the entry, not of its
   * kind. This began as a list — vocab, verb, translate — on the reasoning
   * that a cloze is a gap in a sentence no longer on screen. That is wrong
   * about cloze and contrast items: their prompt IS the whole sentence, gap
   * and all, so they are self-contained in a way a vocabulary card is not.
   * What they need is their OPTIONS, because "the missing word" typed into an
   * empty box is a different question — por and para both fit most gaps until
   * you see that those are the two choices.
   *
   * So there are two shapes of revisitable miss:
   *   a WORD  — es and en both known, asked meaning → Spanish either way round
   *   a GAP   — a prompt, an answer and the options it was tapped from */
  /* The shelf's four kinds are not item kinds, so what each one may revisit is
   * spelled out. Verbos takes verb-in-a-sentence gaps (their SRS id is
   * vt:<inf>:<tense>, whatever kind they were filed under once replayed) and
   * form questions; Palabras takes words; Frases takes sentences. */
  function missWants(kind, e, tile) {
    var id = String(e.id || '');
    if (kind === 'sgram') return /^gr:/.test(id) && (!tile || id.indexOf('gr:' + tile + ':') === 0);
    if (kind === 'sverb') return /^vt:/.test(id) && (e.kind === 'grammar' || e.kind === 'verb' || e.kind === 'contrast');
    if (kind === 'sword') return e.kind === 'vocab' && /^v:/.test(id);
    if (kind === 'sphrase') return e.kind === 'translate';
    if (kind === 'smix') return /^gr:/.test(id) || (/^vt:/.test(id) && e.kind !== 'vocab') || e.kind === 'vocab' || e.kind === 'translate';
    return kind === e.kind;
  }
  function missDeck(kind, max, tile) {
    if (!window.ErrorLog) return [];
    var out = [];
    window.ErrorLog.list().forEach(function (e) {
      if (out.length >= (max || 20)) return;
      if (!e.id) return;
      if (window.SRS && window.SRS.isLearnt && window.SRS.isLearnt(e.id)) return;      // marked known since it was missed
      if (kind && kind !== 'mixed' && !missWants(kind, e, tile)) return;
      if (window.Round && (kind === 'smix' || kind === 'sverb') && /^(gr|vt):/.test(e.id) && novice()) return;       // the very start: nothing from before
      if (e.es && e.en) {
        out.push({ id: e.id, es: String(e.es), en: String(e.en), cefr: e.cefr || 'B1' });
      } else if (e.front && e.back && e.options && e.options.length > 1) {
        out.push({ id: e.id, prompt: String(e.front), answer: String(e.back), ok: e.ok || 0,
                   options: e.options.slice(), cefr: e.cefr || 'B1', topic: e.topic || null });
      }
    });
    return out;
  }

  function grammarItem(rung, rng) {
    var idx = index(), band = bandOf(rung);
    var cands = [];
    for (var i = 0; i < 5 && cands.length < 3; i++) {
      // one question in five is noun gender, which is drillable for ever and
      // which every learner of Spanish gets wrong for years
      if (rnd(rng) < 0.2) {
        var g = genderItem(rung, rng);
        if (g) { cands.push(g); continue; }
      }
      var got = fromBands(idx.grammar, band, rng);
      if (!got) continue;
      var q = got.item, base = { kind: 'grammar', cefr: got.cefr, bonus: 20, topic: q.topic || null, id: q.id || null };
      if (q.src === 'probe-mcq' || q.src === 'concept') {
        base.play = 'choose'; base.prompt = q.q; base.answer = q.answer;
        base.options = E.shuffle(q.options.slice());
        if (q.src === 'concept') base.bonus = 10;
        cands.push(base);
      } else if (q.src === 'probe-cloze') {
        base.play = 'type'; base.prompt = q.q.replace(/___+/g, '＿＿＿');
        base.answer = q.answer; base.accept = q.accept; base.bonus = 40;
        cands.push(base);
      } else if (q.src === 'apply') {
        var o = applyOptions(q, rng);
        if (!o) continue;
        base.play = 'choose'; base.inf = q.inf;
        base.prompt = q.q.replace(/___+/g, '＿＿＿');
        base.answer = o.right; base.options = o.options; base.note = q.en || null;
        base.bonus = 20 + (TENSE_BONUS[q.tense] || 0) / 2;
        base.id = 'vt:' + q.inf + ':' + q.tense;
        cands.push(base);
      }
    }
    return best(cands);
  }

  // ---- vocabulary ----------------------------------------------------------
  /* Distractors from the SAME THEME and the same band. Three words for parts
   * of a kitchen are a real question; "la sartén / hello / quarterly / to
   * legislate" is a reading-speed test. Where the word carries collocations,
   * the prompt shows it in one — knowing Spanish is using it, not glossing it. */
  function vocabItem(rung, rng, opts) {
    var idx = index(), band = bandOf(rung);
    /* A REAL filter, not the usual bias. Everywhere else a focus only tips the
     * choice between equally good candidates, because narrowing a translation
     * round to one tense would exhaust the sentences and start repeating. The
     * vocabulary is big enough to stand being narrowed: 1,166 verbs on their
     * own, and every theme with dozens of words per band. */
    var pool = idx.vocab;
    if (opts && opts.only === 'verbs') pool = idx.byTheme.verbos || pool;
    else if (opts && opts.theme && idx.byTheme[opts.theme]) pool = idx.byTheme[opts.theme];
    var got = fromBands(pool, band, rng);
    if (!got) return null;
    var wd = got.item;
    /* `anyBand` lifts Profile.wordAllowed's ceiling, and only the vocabulary
     * game sets it. Words have no prerequisites: meeting `desempeñar` above
     * your band costs nothing, because you either know it or you now do. A
     * TENSE you have never met is the opposite — there is nothing to recover
     * from a wrong guess — so the cap stays everywhere else. */
    if (window.Profile && !(opts && opts.anyBand) && !window.Profile.wordAllowed(wd)) return null;
    var theme = wd.theme || wd.cat || 'otros';
    var siblings = (idx.byTheme[theme] && idx.byTheme[theme][got.cefr]) || [];
    var pool = siblings.length >= 6 ? siblings : idx.vocab[got.cefr];

    /* Only ask for a word to be TYPED when it is actually typeable. A gloss
     * that lists both genders ("el/la mártir") has no single right spelling,
     * and anything carrying notation is not a word. Those still make perfectly
     * good four-way questions, so they fall back to choosing rather than
     * being dropped. */
    /* Type it only if it is short enough to type under a clock. 553 of the
     * 5,820 entries are four words or more — "el impuesto sobre la renta" is a
     * real term and a fair thing to RECOGNISE, but asking for it letter by
     * letter at second fifty is a typing test rather than a vocabulary one.
     * Those still make good four-way questions, so they fall through to
     * choosing rather than being dropped. */
    var short = wd.es.trim().split(/\s+/).length <= 3;
    var typed = short && (rung >= 5 || rnd(rng) < 0.35) && TYPEABLE.test(wd.es) && !/^\*/.test(wd.es);
    /* TAP FIRST, TYPE ONCE KNOWN (the Juegos shelf). A word you have never
     * answered right is shown as four Spanish options; once the SRS has a right
     * answer for it, it comes back typed. The ladder's own coin flip no longer
     * decides, because for a commuter with one thumb the cost of a typed word
     * you do not know yet is a keyboard and a guess. */
    if (opts && opts.tapFirst) {
      typed = short && TYPEABLE.test(wd.es) && !/^\*/.test(wd.es) && answeredRight('v:' + wd.es + ':meaning');
    }
    var item = { kind: 'vocab', cefr: got.cefr, bonus: 0, id: 'v:' + wd.es + ':meaning',
                 topic: null, note: (wd.collocations && wd.collocations[0]) || null };
    if (typed) {
      item.play = 'type'; item.prompt = wd.en; item.answer = wd.es;
      item.accept = [wd.es, wd.es.replace(/^(el|la|los|las)\s+/i, '')];
      item.es = wd.es;
      return item;
    }
    var wrong = [];
    for (var i = 0; i < 20 && wrong.length < 3; i++) {
      var o = pick(pool, rng);
      if (o && o.es !== wd.es && o.en !== wd.en && wrong.indexOf(o.es) === -1) wrong.push(o.es);
    }
    if (wrong.length < 3) return null;
    // English shown, Spanish chosen: the same direction as the typed question
    item.play = 'choose';
    item.prompt = wd.en; item.answer = wd.es; item.es = wd.es;
    item.options = E.shuffle([wd.es].concat(wrong));
    return item;
  }

  /* ---- spaced retrieval of the tenses already taught -----------------------
   * Not another grammar lesson: nothing here asks what a tense is called or
   * how it is formed. Half the items are a meaning to render as a form ("she
   * would have said" -> habría dicho), which is translation; the other half
   * are a real sentence with the verb missing and the infinitive given, which
   * is the tense doing its job in context. Between them that is the whole
   * skill — knowing which form the meaning needs, and producing it. */
  function tenseItem(rung, rng, opts) {
    var tenses = (opts && opts.tenses) || [];
    if (!tenses.length) return null;
    var tk = pick(tenses, rng);
    var wantCloze = rnd(rng) < 0.5;

    if (wantCloze) {
      var pool = own(index().byTense, tk) || [];
      for (var i = 0; i < 6 && pool.length; i++) {
        var q = pick(pool, rng);
        var o = applyOptions(q, rng);
        if (!o) continue;
        return { kind: 'grammar', play: 'choose', cefr: q.cefr, inf: q.inf,
          topic: 'tense:' + q.tense, id: 'vt:' + q.inf + ':' + q.tense,
          prompt: q.q.replace(/___+/g, '＿＿＿'), answer: o.right, options: o.options,
          note: q.en || null, bonus: 20 + (TENSE_BONUS[q.tense] || 0) / 2 };
      }
    }
    return verbItem(rung, rng, { tense: tk });
  }

  /* ===========================================================================
   * THE JUEGOS SHELF: Verbos, Palabras, Frases, and Jugar, which mixes them.
   *
   * Four generators, each answering one commuter question. They share one rule
   * about HOW a question is asked: TAP FIRST, TYPE ONCE KNOWN. An item whose SRS
   * card has been answered right at least once comes back typed; anything else
   * is four Spanish options. Always the English (or a sentence) in front and
   * the Spanish behind it, never the other way round.
   * ========================================================================= */
  function answeredRight(id) {
    if (!id) return false;
    return knownCard(srsStore()[id]);
  }
  /* KNOWN: learnt for good, or answered right and not missed since. NOT
   * `reps > 0`: the SRS counts every review in reps, wrong ones too, so a word
   * missed in a review used to count as known, inflate the progress bar and be
   * skipped by Prueba de palabras as already known (found 9 Nov 2026). */
  function knownCard(c) {
    return !!(c && typeof c === 'object' && (c.learnt || (c.passed && !(c.consecMiss > 0))));
  }
  /* What the progress counts call known: right on a second day, or typed right at first sight, or the word test
   * (learnt). One right tap is not yet known. Records from before r1 was kept (js/srs.js) count as they did. */
  function firmCard(c) { return knownCard(c) && !!(c.learnt || c.r2 || c.r1 == null); }
  /* A level test that was passed credits the bands below (fluidez.credit, written by js/arcade.js): their words and phrases count
   * as known and are not asked, unless they are missed somewhere. Nothing is written to the memory. */
  function creditIx() { try { return Math.max(0, bandIx(localStorage.getItem('fluidez.credit') || 'A1')); } catch (e) { return 0; } }
  function credited(e, c) { return bandIx(e.c) < creditIx() && !(c && c.consecMiss > 0); }
  function knownEntry(e, store) { var c = store[e.id]; return firmCard(c) || credited(e, c); }
  // a learner at the very start (shared/round.js): Play and Verbs hold only the present for them
  function novice() {
    if (!window.Round || playerBand() !== 'A1') return false;
    var n = 0, store = srsStore();
    grindList().list.forEach(function (e) { if (firmCard(store[e.id])) n++; });
    return window.Round.novice('A1', n);
  }
  /* WHERE THE DESK TEACHES IT: a grammar tile, or a group of its sentences, is not dealt unasked (and does not stand on the home)
   * before the learner's place has reached it (Round.past). Chosen by hand it always is. The classic app has no place. */
  var TENSE_FROM = { presente: 'A1 1.3', preterito: 'A1 5.1', imperfecto: 'A1 5.2', perfecto: 'A1 8.1', imperativo: 'A1 12.5', futuro: 'A2 11.1', condicional: 'A2 11.3',
    presubj: 'A2 12.1', impneg: 'A2 12.3', plusc: 'B1 3.1', impsubj: 'B1 5.1', condperf: 'B1 5.2', perfsubj: 'B1 5.3', pluscsubj: 'B2 3.1', futperf: 'B2 3.2' };
  var GAME_FROM = { serestar: 'A1 1.5', genero: 'A1 3.1', pronombres: 'A1 6.2', pasados: 'A2 3.1', porpara: 'A2 5.2', subj: 'A2 12.1' };
  var TAG_FROM = { serestar: { hay: 'A1 4.4', participio: 'A2 2.3', evento: 'A1 15.1', tener: 'A1 11.3', hora: 'A1 7.1' }, pronombres: { lole: 'A1 10.3', directo: 'A1 10.3', indirecto: 'A1 10.3', selo: 'A2 6.3', mandatos: 'A2 7.1', reflexivo: 'A1 7.3', cuerpo: 'A2 6.4', prep: 'A2 6.2', impersonal: 'A2 8' },
    genero: { exc: 'A1 16.2' } };
  var VERB_FROM = { ser: 'A1 1.5', estar: 'A1 1.5', tener: 'A1 1.6', ir: 'A1 4.7' };
  function reached(from) { return !window.Round || window.Round.past(from, playerBand()); }
  function gameOn(tile) { return reached(GAME_FROM[tile]); }
  // the sentences of a tile whose groups the desk has had (all of them when that would leave nothing)
  function taughtOf(tile, pool) {
    var T = TAG_FROM[tile], m = {}, f = !T || !window.Round ? pool : pool.filter(function (g) {
      if (!T[g.t]) return true;
      return g.t in m ? m[g.t] : (m[g.t] = reached(T[g.t]));
    });
    return f.length ? f : pool;
  }
  /* At A1 the wrong forms of a verb in the present are the same verb's other forms of the present, not tenses never met.
   * Not where the English says "you" and the sentence does not say which. */
  function presentForms(g) {
    var base = /(arse|erse|irse)$/.test(g.i) ? g.i.slice(0, -2) : g.i, v = E.verbByInf(base), forms = v && E.conjugate(v, 'presente'), not = [g.a].concat(g.x || []), out = [];
    if (!forms || forms.indexOf(g.a) === -1) return null;
    var vague = /\byou\b/i.test(g.e || '') && !/(^|[^a-záéíóúñ])(tú|usted|ustedes)([^a-záéíóúñ]|$)/i.test(g.q);
    if (vague) return null;
    forms.forEach(function (f, i) { if (f && notVos('presente', i) && not.indexOf(f) === -1 && out.indexOf(f) === -1) out.push(f); });
    return out.length >= 2 ? [g.a].concat(E.shuffle(out).slice(0, 3)) : null;
  }
  // the verbs of the very start: regular ones, ser, estar, tener and ir, as the desk reaches them
  function easyVerb(g, any) {
    if (g.t !== 'presente' || g.b !== 'A1' || !presentForms(g)) return false;
    var from = VERB_FROM[g.i] || (/se$/.test(g.i) ? 'A1 7.3' : irregularIn(g.i, 'presente') ? null : 'A1 1.3');
    return any ? !!(VERB_FROM[g.i] || !irregularIn(g.i, 'presente')) : !!from && reached(from);
  }
  // at the very start a mixed round has two verbs at the most, and none before the desk has had one
  function startVerbs(opts) { return ((opts && opts.grind && opts.grind.verbs) || 0) < 2 && vgFor('presente').some(function (g) { return easyVerb(g); }); }
  // a verb of a level the test vouches for is typed from the first time (its infinitive stands in the sentence)
  function vouched(g, id) { return !!window.Round && bandIx(g.b) < creditIx() && !((srsStore()[id] || {}).consecMiss > 0); }

  /* The hardest band a round may deal now (Round.cap); the classic app has no such round and keeps one band up. */
  function capOf(opts, rows) {
    var lo = 9;
    rows.forEach(function (g) { lo = Math.min(lo, bandIx(g.b)); });
    if (lo === 9) lo = 0;
    return window.Round ? window.Round.cap(opts && opts.flow, bandIx(playerBand()), lo) : bandIx(playerBand()) + 1;
  }

  /* Which tenses are "yours", cumulative by band. Not Profile.tenses(), which
   * is what the COURSE has taught and is the present alone for a fresh A1
   * install; this is a practice shelf, and a band is a promise about what a
   * player at that band is expected to handle. */
  var BAND_TENSES = {
    A1: ['presente'],
    A2: ['preterito', 'imperfecto', 'perfecto', 'futuro', 'imperativo'],
    B1: ['condicional', 'presubj', 'plusc', 'impneg'],
    B2: ['impsubj', 'futperf', 'condperf', 'perfsubj'],
    // not an engine tense: haber's imperfect subjunctive plus the participle; the sentence bank (data/verb-gaps.js) is its only source
    C1: ['pluscsubj']
  };
  function tensesForBand(band) {
    var out = [];
    for (var i = 0; i < BANDS.length; i++) {
      (BAND_TENSES[BANDS[i]] || []).forEach(function (t) { out.push(t); });
      if (BANDS[i] === band) break;
    }
    return out;
  }
  function playerBand() { return (window.Profile && window.Profile.current && window.Profile.current()) || 'A1'; }

  function gapWords(q) { return String(q).replace(/_+/g, 'x').trim().split(/\s+/).length; }

  /* A SENTENCE WITH THE VERB LEFT OUT. The infinitive sits in brackets inside
   * the sentence (the corpus's own convention), the English rides under it in
   * `sub`, and the answer is the conjugated form. Wrong options are the same
   * person in other tenses (see applyOptions): all real Spanish, only one of
   * them what this sentence means. Ten words or fewer is preferred; a tense with fewer
   * than three such sentences borrows from its longer ones before it gives up. */
  function verbGapItem(tk, rng, tensePool) {
    var pool = own(index().byTense, tk) || [];
    if (pool.length < 3) return null;
    var short = pool.filter(function (r) { return gapWords(r.q) <= 10; });
    var from = short.length >= 3 ? short : pool;
    for (var i = 0; i < 8; i++) {
      var q = pick(from, rng);
      var o = applyOptions(q, rng, tensePool, true);
      if (!o) continue;
      var prompt = q.q.replace(/___+/g, '＿＿＿');
      if (prompt.indexOf('(') === -1) prompt += ' (' + q.inf + ')';
      var id = 'vt:' + q.inf + ':' + q.tense;
      return { kind: 'grammar', play: answeredRight(id) ? 'type' : 'choose', cefr: q.cefr, inf: q.inf,
        topic: 'tense:' + q.tense, id: id, prompt: prompt, answer: o.right, accept: [o.right],
        // kept on typed items too: a miss is revisited as a tap, and the error
        // log stores the options with it
        // no note: the English is already on screen under the sentence
        options: o.options, sub: q.en || null, note: null,
        bonus: 20 + (TENSE_BONUS[q.tense] || 0) / 2 };
    }
    return null;
  }

  /* A tense with next to no sentences still has to be playable (a player can
   * choose any tense, including one the corpus covers thinly). It falls back to
   * the meaning-to-form question, minus the grammar label that question
   * normally carries: this game says "(subjunctive)" nowhere. */
  function verbFormItem(tk, rung, rng) {
    var it = verbItem(rung, rng, { tense: tk });
    if (!it) return null;
    it.prompt = it.prompt.replace(/\s*\(subjunctive\)/, '');
    var v = E.verbByInf(it.inf);
    var forms = v ? E.conjugate(v, tk) : null;
    var pi = forms ? forms.indexOf(it.answer) : -1;
    var opts = pi >= 0 ? formOptions(v, tk, pi, it.answer) : null;
    if (opts) {
      it.options = opts;
      it.play = answeredRight(it.id) ? 'type' : 'choose';
    }
    return it;
  }

  /* ---- VERB GAPS: THE SENTENCE BANK ---------------------------------------
   * data/verb-gaps.js (tools/build-verb-gaps.js) is what Verbos deals from:
   * sentences whose trigger alone decides the form, with the wrong options
   * already chosen. The English is NOT on screen (the Spanish must decide);
   * it is one tap away (item.hint) and in the correction. A miss explains
   * itself in the language of the player's band: Spanish from B1, English
   * below, the other one tap away (note / noteAlt). */
  var VG_KEY = 'fluidez.vgrecent', VG_KEEP = 60, vgMem = null;
  function vgRecent() {
    try { var r = JSON.parse(localStorage.getItem(VG_KEY)); vgMem = Array.isArray(r) ? r : []; } catch (e) {}
    return vgMem || (vgMem = []);
  }
  function vgRemember(q) {
    var r = vgRecent().slice();
    r.push(q);
    vgMem = r;
    if (r.length > VG_KEEP) r.splice(0, r.length - VG_KEEP);
    try { localStorage.setItem(VG_KEY, JSON.stringify(r)); } catch (e) {}
  }
  function vgFor(tk) {
    return (window.VERB_GAPS || []).filter(function (x) { return x.t === tk; });
  }
  function bandIx(b) { var i = BANDS.indexOf(b); return i < 0 ? 0 : i; }

  // in one round no sentence comes twice: what is left of a pool
  function unasked(pool, opts) {
    var d = opts && opts.done;
    return d ? pool.filter(function (g) { return !d[window.Round.doneKey(g.q, g.a)]; }) : pool;
  }
  // the highest level up to pb that these rows have something of: it leads, where the learner's own is empty
  function leadOf(rows, pb) {
    var lead = -1;
    rows.forEach(function (x) { var i = bandIx(x.b); if (i <= pb && i > lead) lead = i; });
    return lead === -1 ? pb : lead;
  }
  // Round.full: no topic (a tense, a tag of a tile) over three in ten of a round; Round.byLevel: one row by level
  function full(opts, key) { return !!(window.Round && window.Round.full && window.Round.full(opts, key)); }
  /* In Verbos, a tense that is nearly all the bank has at the learner's level (C1: the pluscuamperfecto de subjuntivo, 150 of
   * 175 rows) may take half a round: held to three of ten, it would leave the other places to tenses that end at B1. */
  var wideMemo = {};
  function widen(opts) {
    var g = opts && opts.grind;
    if (!g || g.wide || opts.gkind !== 'sverb') return;
    var band = playerBand();
    if (!wideMemo[band]) {
      var n = {}, all = 0, w = {};
      (window.VERB_GAPS || []).forEach(function (x) { if (x.b === band) { n[x.t] = (n[x.t] || 0) + 1; all++; } });
      Object.keys(n).forEach(function (t) { if (all >= 20 && n[t] >= all * 0.6) w['tense:' + t] = 0.5; });
      wideMemo[band] = w;
    }
    g.wide = wideMemo[band];
  }
  function tdy() { return window.SRS && window.SRS.today ? window.SRS.today() : Math.floor(Date.now() / 864e5); }
  function neverAsked(id) { var c = srsStore()[id]; return !c || typeof c !== 'object' || !(c.reps > 0); }
  function bankItem(tk, rng, pred, opts) {
    var all = unasked(pred ? vgFor(tk).filter(pred) : vgFor(tk), opts), cap = capOf(opts, all), pb = Math.min(cap, bandIx(playerBand()));
    var cands = all.filter(function (x) { return bandIx(x.b) <= cap; });
    if (!cands.length) cands = all;
    if (!cands.length) return null;
    // learnt is permanent: never dealt again, unless that would leave nothing
    var store = srsStore(), live = cands.filter(function (x) { var c = store['vt:' + x.i + ':' + x.t]; return !(c && c.learnt); });
    if (live.length) cands = live;
    var recent = vgRecent();
    var fresh = cands.filter(function (x) { return recent.indexOf(x.q) === -1; });
    if (!fresh.length) {                      // everything is recent: take the one dealt longest ago
      fresh = [cands.slice().sort(function (a, b) { return recent.lastIndexOf(a.q) - recent.lastIndexOf(b.q); })[0]];
    }
    if (opts && opts.fresh) {                 // a place kept for one never asked, at the level
      var la = leadOf(fresh, pb), nw = fresh.filter(function (x) { return neverAsked('vt:' + x.i + ':' + x.t) && bandIx(x.b) >= la; });
      if (!nw.length) nw = fresh.filter(function (x) { return neverAsked('vt:' + x.i + ':' + x.t); });
      if (!nw.length) nw = fresh.filter(function (x) { var c = store['vt:' + x.i + ':' + x.t]; return !(c && c.reps > 0 && c.due <= tdy()); });      // at least not a due one
      if (nw.length) fresh = nw;
    }
    // the player's band leads, whatever the size of the bank: Round.bandShare, shared among the sentences there
    var nOf = {};
    if (window.Round) pb = leadOf(fresh, pb);
    fresh.forEach(function (x) { var d = bandIx(x.b) - pb; nOf[d] = (nOf[d] || 0) + 1; });
    var wOf = function (x) { var d = bandIx(x.b) - pb; return window.Round ? window.Round.bandShare(d) / nOf[d] : d === 0 ? 4 : d > 0 ? 2 : 1; };
    var total = fresh.reduce(function (s, x) { return s + wOf(x); }, 0), at = rnd(rng) * total, g = fresh[0];
    for (var i = 0; i < fresh.length; i++) { at -= wOf(fresh[i]); if (at < 0) { g = fresh[i]; break; } }
    vgRemember(g.q);
    return vgItem(g);
  }
  function vgItem(g) {
    var pb = bandIx(playerBand());
    var id = 'vt:' + g.i + ':' + g.t;
    var es = g.w || null, en = g.we || null, inEs = pb >= 2 && !window.Round;      // Juegos: English first, at every level
    var start = !!window.Round && pb === 0, forms = start && g.t === 'presente' ? presentForms(g) : null;
    return { kind: 'grammar', play: answeredRight(id) || vouched(g, id) ? 'type' : 'choose', cefr: g.b, inf: g.i,
      topic: 'tense:' + g.t, id: id, prompt: g.q.replace(/___+/g, '＿＿＿'), answer: g.a,
      accept: [g.a].concat(g.x || []), options: E.shuffle(forms || g.o.slice()),
      sub: g.s ? g.e || null : null, peek: g.e || null, easy: start && novice(),      // g.s: no word fixes the tense, so the English shows at once
      note: inEs ? es : en, noteAlt: inEs ? en : es, noteAltLabel: inEs ? 'in English' : 'en español',
      bonus: 20 + (TENSE_BONUS[g.t] || 0) / 2 };
  }

  /* ---- WHICH VERBS (Verbos sheet) -------------------------------------------
   * irregularIn(inf, tense): is this verb irregular IN THIS TENSE? The rule, in
   * one place: conjugate the verb as the engine really has it, and again as a
   * plain regular verb of the same ending (no stem change, no special forms); if
   * any form differs, it is irregular there. The engine's regular rule already
   * does the pure spelling changes (busqué, llegué, cojo, leyó), so those are
   * NOT irregular; stem changers (pienso, duermo), new stems (tendré, hice) and
   * special forms (soy, fui) are. Compound tenses (haber + participle) differ
   * only in the participle: hecho, dicho, abierto count, leído and creído do not.
   * The imperfect subjunctive hangs on the preterite, the commands on the
   * present subjunctive and the tú form. Pluscuamperfecto de subjuntivo is
   * compound. Reflexives are judged by their base verb. Judgement calls:
   * -zco verbs (conozco, parezco, traduzco: a vowel before -cer or -cir) count as
   * irregular in the present and present subjunctive, where the engine treats them as a rule, because every learner meets them as irregular; and
   * pure stress marks (envío, continúo) never count. */
  var ZCO = /[aeiou](cer|cir)$/, ZCO_NOT = /^(hacer|cocer|mecer|decir)$|(hacer|decir)$/;
  var IRR_NO = 'enviar continuar actuar guiar reunir graduar situar evaluar efectuar';
  var IRR_COMPOUND = { perfecto: 1, plusc: 1, futperf: 1, condperf: 1, perfsubj: 1, pluscsubj: 1 };
  var irrMemo = {};
  function irregularIn(inf, tk) {
    var key = inf + '|' + tk;
    if (irrMemo.hasOwnProperty(key)) return irrMemo[key];
    var r = false, b = /(arse|erse|irse)$/.test(inf) ? inf.slice(0, -2) : inf;
    var v = E.verbByInf(b);
    if (v && (' ' + IRR_NO + ' ').indexOf(' ' + b + ' ') === -1) {
      var tkk = tk === 'impsubj' ? 'preterito' : tk;
      if (IRR_COMPOUND[tk]) r = E.participle(v) !== E.participle({ inf: v.inf });
      else if (tk === 'imperativo' || tk === 'impneg') r = !!v.tuCmd && tk === 'imperativo' || irregularIn(b, 'presubj');
      else {
        var plain = E.conjugate({ inf: v.inf, en: v.en, type: v.type }, tkk).join('|');
        r = plain !== E.conjugate(v, tkk).join('|');
        if (!r && (tkk === 'presente' || tkk === 'presubj') && ZCO.test(b) && !ZCO_NOT.test(b)) r = true;
      }
    }
    return (irrMemo[key] = r);
  }
  /* The tenses a Verbos round draws from: the chosen ones, else the band's plus what the course has taught. */
  // the tenses of a round when none is chosen: the level's, without those the learner's place has not come to
  function ownTenses() {
    var out = novice() ? ['presente'] : tensesForBand(playerBand()).filter(function (t) { return reached(TENSE_FROM[t]); });
    return out.length ? out : ['presente'];
  }
  function verbosTensesFor(chosen) {
    var base = ownTenses();
    var taught = window.Hoy && window.Hoy.taughtTenses ? window.Hoy.taughtTenses() : null;
    (taught || []).forEach(function (t) {
      var real = vgFor(t).length || E.TENSES.some(function (x) { return x.key === t; });
      if (real && base.indexOf(t) === -1) base.push(t);
    });
    var t = chosen && chosen.length ? chosen : base;
    return t.filter(function (x) { return vgFor(x).length; });
  }
  /* A Verbos filter {mode:'irr'|'reg', verbs:[inf]} becomes a test on a sentence row. */
  function verbPred(f) {
    if (!f || (f.mode !== 'irr' && f.mode !== 'reg')) return null;
    var set = null;
    if (f.mode === 'irr' && f.verbs && f.verbs.length) { set = {}; f.verbs.forEach(function (v) { set[v] = 1; }); }
    return function (x) {
      if (set && !set[x.i]) return false;
      var irr = irregularIn(x.i, x.t);
      return f.mode === 'irr' ? irr : !irr;
    };
  }
  /* The irregular verbs with sentences in these tenses, commonest first (by the word ranking, else by sentences). */
  function irregularVerbList(chosen) {
    var tenses = verbosTensesFor(chosen), count = {}, en = {};
    tenses.forEach(function (t) {
      vgFor(t).forEach(function (x) { if (irregularIn(x.i, t)) { count[x.i] = (count[x.i] || 0) + 1; } });
    });
    var rank = {};
    ((window.WORD_RANK && window.WORD_RANK.verbs) || []).forEach(function (w) { if (w && w.es && !rank[w.es]) { rank[w.es] = w.r || 9999; en[w.es] = w.en; } });
    return Object.keys(count).map(function (i) {
      var v = E.verbByInf(/(arse|erse|irse)$/.test(i) ? i.slice(0, -2) : i);
      return { inf: i, n: count[i], r: rank[i] || 99999, en: (en[i] || (v && v.en) || '').replace(/^to /, '').split(/[;,]/)[0] };
    }).sort(function (a, b) { return a.r - b.r || b.n - a.n; });
  }
  function verbSentenceCount(chosen, f) {
    var p = verbPred(f), n = 0;
    verbosTensesFor(chosen).forEach(function (t) { vgFor(t).forEach(function (x) { if (!p || p(x)) n++; }); });
    return n;
  }
  /* Filtered round: deal only sentences that pass, from a tense picked among those that have any. */
  function filteredVerbItem(opts, rng) {
    var p = verbPred(opts.vfilter), tenses = verbosTensesFor(opts.tenses).filter(function (t) { return vgFor(t).some(p); });
    if (!tenses.length) return null;
    return bankItem(pick(tenses, rng), rng, p, opts);
  }

  function sverbItem(rung, rng, opts) {
    if (opts && opts.vfilter && verbPred(opts.vfilter)) return filteredVerbItem(opts, rng);
    var base = ownTenses();
    /* Verbos' default tenses are the band's (for a learner at the very start the present alone), plus the tenses the
     * course has taught up to the learner's place (shared/hoy.js reads that from the desk, when there is one). */
    var taught = window.Hoy && window.Hoy.taughtTenses ? window.Hoy.taughtTenses() : null;
    (taught || []).forEach(function (t) {
      var real = vgFor(t).length || E.TENSES.some(function (x) { return x.key === t; });
      if (real && base.indexOf(t) === -1) base.push(t);
    });
    var chosen = opts && opts.tenses && opts.tenses.length ? opts.tenses : null;
    var tenses = (chosen || base).filter(function (t) { return t !== 'pluscsubj' || vgFor(t).length; });
    if (!tenses.length) tenses = base.filter(function (t) { return t !== 'pluscsubj'; });
    // the engine cannot conjugate pluscsubj, so the old path never sees it
    var tensePool = base.concat((chosen || []).filter(function (t) { return base.indexOf(t) === -1; }))
      .filter(function (t) { return t !== 'pluscsubj'; });
    // the very start: easy verbs, and where the desk has had none yet (the Verbs tile) the easy ones all the same
    var easy = !chosen && novice() ? easyVerb : null;
    if (easy && !vgFor('presente').some(function (g) { return easyVerb(g); })) easy = function (g) { return easyVerb(g, true); };
    // a tense that has sentences at the learner's level comes more often than one that has only easier ones
    widen(opts);
    var pbx = bandIx(playerBand()), rec = vgRecent(), tw = !chosen && window.Round ? tenses.map(function (t) {
      var d = pbx - leadOf(vgFor(t).filter(function (x) { return rec.indexOf(x.q) === -1; }), pbx);      // what it has left that was not just dealt
      return d === 0 ? (opts && opts.grind && opts.grind.wide && opts.grind.wide['tense:' + t] ? 24 : 8) : d === 1 ? 3 : 1;      // the level's own tense, where it is nearly all the level has, three times as often
    }) : null;
    var room = tenses.filter(function (t) { return !full(opts, 'tense:' + t); });
    if (room.length && room.length < tenses.length) {           // a tense that has had three of ten waits
      if (tw) tw = tw.filter(function (_, k) { return room.indexOf(tenses[k]) !== -1; });
      tenses = room;
    }
    if (tw) {                                 // the level below before two below: a tense whose rows end two levels down waits while a nearer one has room
      var near = tenses.filter(function (_, k) { return tw[k] >= 3; });
      if (near.length && near.length < tenses.length) { tw = tw.filter(function (x) { return x >= 3; }); tenses = near; }
    }
    if (opts && opts.fresh) {                 // a place for one never asked: the tenses that have one at the level
      var fr = tenses.filter(function (t) {
        var rows = vgFor(t), la = leadOf(rows, pbx);
        return rows.some(function (x) { var b = bandIx(x.b); return b >= la && b <= pbx && neverAsked('vt:' + x.i + ':' + x.t); });
      });
      if (fr.length && fr.length < tenses.length) {
        if (tw) tw = tw.filter(function (_, k) { return fr.indexOf(tenses[k]) !== -1; });
        tenses = fr;
      }
    }
    function pickTense() {
      if (!tw) return pick(tenses, rng);
      var sum = tw.reduce(function (a, b) { return a + b; }, 0), at = rnd(rng) * sum, k = 0;
      for (; k < tw.length - 1; k++) { at -= tw[k]; if (at < 0) break; }
      return tenses[k];
    }
    for (var i = 0; i < 6; i++) {
      var tk = pickTense();
      var it = bankItem(tk, rng, easy ? function (g) { return easy(g); } : null, opts) || (tk === 'pluscsubj' ? null : verbGapItem(tk, rng, tensePool) || verbFormItem(tk, rung, rng));
      if (it) return it;
    }
    return null;
  }

  function legacyPhraseItem(rung, rng) {
    var idx = index(), band = bandOf(rung);
    for (var i = 0; i < 18; i++) {
      var got = fromBands(idx.pairs, band, rng);
      if (!got) continue;
      var p = got.item;
      if (p.n > 8 || p.n < 2) continue;             // too long to build on a phone; one word is Palabras
      return pairItem(p, got.cefr, p.n > 6);         // typed at six words or fewer
    }
    return null;
  }

  /* ---- PALABRAS: THE GRIND -------------------------------------------------
   * One ranked list (data/word-rank.js): words and verbs-as-words merged by real
   * frequency, about three words to a verb, grammar words (g: 1) left out. Each
   * question is, in this order: a card that is DUE (the SRS says so; a word
   * missed this week is enrolled and due too), a word missed recently that is not
   * due yet, the next NEW word in rank order (capped per round), a recently
   * learned word to fill, and only then new words beyond the cap.
   *
   * KNOWN. A card counts as known when knownCard() says so (learnt, or right and
   * not missed since), the same test that makes it come back typed. A word answered right on its first sight,
   * tapped, is graded good by the round (gameround writeBack) exactly like any
   * other right answer, so it is known at once and is typed next time. At B1 and
   * above that is also how a strong player moves through the easy words: a right
   * first answer graduates it, nothing else is asked of them.
   *
   * IDS are the main app's: v:<es>:meaning, verbs included. */
  var MILESTONES = [1000, 2000, 3000, 5000];
  var GRIND = null;
  function glossSet(en) {
    var out = {};
    String(en || '').toLowerCase().replace(/\([^)]*\)/g, ' ').split(/[;,\/]|\bor\b/).forEach(function (p) {
      p = p.replace(/^\s*(to|the|a|an)\s+/, '').replace(/\s+/g, ' ').trim();
      if (p) out[p] = 1;
    });
    return out;
  }
  function glossClash(a, b) {
    for (var k in a.gl) if (b.gl[k]) return true;
    return a.en.toLowerCase() === b.en.toLowerCase();
  }
  function bareEs(es) { return es.replace(/^(el|la|los|las)\s+/i, ''); }
  function grindList() {
    if (GRIND) return GRIND;
    var WR = window.WORD_RANK, seen = {}, list = [];
    function add(e, verb) {
      // g: a grammar word the English cannot single out; sp: the Spain word for something taught the LatAm way
      if (!e || !e.es || !e.en || e.g || e.sp) return;
      var es = String(e.es).trim();
      if (!es || seen[es] || es.toLowerCase() === String(e.en).trim().toLowerCase()) return;
      seen[es] = 1;
      /* A reflexive spin-off (hacerse, pasarse) sits right behind its base in
       * the verb ranking, which put "to become (by effort)" ahead of every
       * common noun. It waits until well after the base instead. */
      var refl = verb && /se$/.test(es) && baseVerbs[es.slice(0, -2)];
      list.push({ es: es, en: String(e.en), th: e.th || null, c: e.c || 'A1', r: e.r || 0, verb: verb,
                  key: verb ? (e.r || 0) * (refl ? 12 : 3) : (e.r || 0), id: 'v:' + es + ':meaning', gl: glossSet(e.en) });
    }
    var baseVerbs = {};
    if (WR) (WR.verbs || []).forEach(function (v) { if (v && v.es && !/se$/.test(v.es)) baseVerbs[v.es] = 1; });
    if (WR) { (WR.verbs || []).forEach(function (v) { add(v, true); }); (WR.words || []).forEach(function (w) { add(w, false); }); }
    list.sort(function (a, b) { return a.key - b.key || (a.verb === b.verb ? 0 : a.verb ? -1 : 1); });
    var byTheme = {}, byEn = {};
    list.forEach(function (e, i) {
      e.pos = i; e.shape = e.verb ? 'v' : wordShape(e);
      // the commonest words are for beginners whatever a lesson labels them: the first 250 at most A1, up to 800 at most A2
      var top = i < 250 ? 0 : i < 800 ? 1 : 9;
      if (bandIx(e.c) > top) e.c = BANDS[top];
      if (e.th) (byTheme[e.th] = byTheme[e.th] || []).push(e);
      (byEn[e.en.toLowerCase()] = byEn[e.en.toLowerCase()] || []).push(e);
    });
    var byId = {};
    list.forEach(function (e) { byId[e.id] = e; });
    GRIND = { list: list, byTheme: byTheme, byEn: byEn, byId: byId };
    return GRIND;
  }
  function grindDistractors(e, G, rng) {
    var chosen = [];
    function ok(o) {
      if (o.es === e.es || bareEs(o.es) === bareEs(e.es) || glossClash(e, o)) return false;
      for (var i = 0; i < chosen.length; i++) if (glossClash(chosen[i], o) || chosen[i].es === o.es) return false;
      return true;
    }
    var th = e.th ? G.byTheme[e.th] : null;
    function near(o, d) { return Math.abs(o.pos - e.pos) <= d; }
    /* options of the answer's own kind first (wordShape: a noun among nouns, an adverb among adverbs), of its theme and
     * near its rank where it can; another kind only where the list has too few of its own */
    var kin = { n: 'n0', n0: 'n' }[e.shape];
    var stages = [
      function () { return th ? th.filter(function (o) { return near(o, 300) && o.shape === e.shape; }) : []; },
      function () { return G.list.filter(function (o) { return near(o, 300) && o.shape === e.shape; }); },
      function () { return G.list.filter(function (o) { return near(o, 1000) && o.shape === e.shape; }); },
      function () { return G.list.filter(function (o) { return o.shape === e.shape; }); },
      function () { return kin ? G.list.filter(function (o) { return near(o, 1000) && o.shape === kin; }) : []; },
      function () { return th ? th.filter(function (o) { return near(o, 300); }) : []; },
      function () { return G.list; }
    ];
    for (var s = 0; s < stages.length && chosen.length < 3; s++) {
      var pool = E.shuffle(stages[s]().slice(), rng);
      for (var i = 0; i < pool.length && chosen.length < 3; i++) if (ok(pool[i])) chosen.push(pool[i]);
    }
    return chosen.length === 3 ? chosen : null;
  }
  function isSmall(e) { return !e.verb && !e.th && !/^(el|la|los|las)\s/i.test(e.es); }
  /* grindPick deals from any ranked list shaped like grindList() ({ list, byTheme };
   * entries carry es, id, pos, c). Palabras uses the word list; Frases passes the
   * phrase list and a `sub` key, so a Jugar round keeps one grind state per list.
   * G.bandCap holds back NEW entries more than a band above the player's. */
  function grindPick(opts, rng, G, sub) {
    G = G || grindList();
    if (!G.list.length) return null;
    var st = (opts && opts.grind) || { asked: 0, newN: 0, used: {} };
    if (sub) { if (opts && opts.grind) st = st[sub] = st[sub] || { asked: 0, newN: 0, used: {} }; }
    st.used = st.used || {}; st.asked = st.asked || 0; st.newN = st.newN || 0;
    st.small = st.small || 0; st.content = st.content || 0; st.verbs = st.verbs || 0;
    /* PURE: strictly the commonest first, whatever band a word is labelled. The Words game from B1 up, and the Top 1,000.
     * Below B1 (and for the words in Play) new words still come from the learner's own band first. */
    var top = !sub && opts && opts.only === 'top';
    var pure = !sub && !!opts && (top || (opts.gkind === 'sword' && bandIx(playerBand()) >= 2));
    var L = top ? topWords() : !sub && opts && opts.theme && G.byTheme[opts.theme] ? G.byTheme[opts.theme] : G.list;
    /* opts.themes (an array) is the Frases sheet's topic focus: the union of those themes, in rank order. */
    if (sub === 'ph' && opts && opts.gkind === 'sphrase' && opts.themes && opts.themes.length) {
      var tset = {};
      opts.themes.forEach(function (t) { tset[t] = 1; });
      L = G.list.filter(function (e) { return tset[e.th] || tset['id:' + e.id]; });
    }
    /* With the learner's own phrases in the focus the round keeps strictly to the schedule:
     * due, then missed, then up to four new, each once, and the round ends when those run out.
     * Never a phrase that is not due yet, and their own picks are dealt whatever their band. */
    var strict = !!(tset && opts.themes.some(function (t) { return String(t).indexOf('id:') === 0; }));
    var capIx = G.bandCap && !tset ? bandIx(playerBand()) + 1 : 9;                // a topic chosen by hand is dealt whatever its level
    var store = srsStore(), td = window.SRS && window.SRS.today ? window.SRS.today() : Math.floor(Date.now() / 864e5);
    /* A new word a B1+ player gets right at first sight was already theirs:
     * it does not use up the round's allowance of new words, so somebody who
     * knows the basics moves through them at their own speed instead of being
     * held to four a round and re-asked the rest. Below B1 a right first tap
     * may be a guess, and it counts. */
    if (st.lastNew) {
      var ln = store[st.lastNew];
      if (knownCard(ln) && /^(B1|B2|C1)$/.test(playerBand())) st.newN = Math.max(0, st.newN - 1);
      st.lastNew = null;
    }
    /* Words (and phrases) of the desk's lessons reached so far are new before any others, the latest lesson first. */
    var taught = !strict && window.Hoy && window.Hoy.reached ? window.Hoy.reached() : null;
    for (var pass = 0; pass < 2; pass++) {
      var freshT = null, freshP = null;
      var due = [], missed = [], recent = [], fresh = null, freshBy = [{}, {}, {}, {}, {}], any = [];
      for (var i = 0; i < L.length; i++) {
        var e = L[i];
        if (st.used[e.es]) continue;
        var c = store[e.id];
        if (c && c.learnt) continue;                   // permanently learnt: never dealt, due, missed, recent or new
        if (c && c.reps > 0 && !strict && !(opts && opts.theme) && credited(e, c)) continue;      // a level test vouches for it
        if (!c || typeof c !== 'object' || (!(c.reps > 0) && (c.due == null ? 0 : c.due) > td)) {
          /* SMALL words (no article, not a verb, no theme: de, que, por, ya,
           * así) are the top of any frequency list, and ten of them in a row
           * is a grammar lesson, not a vocabulary payoff. New words come three
           * content words to one small word, each list in rank order. */
          if (!freshP) freshP = e;
          if (bandIx(e.c) > capIx && !(strict && tset['id:' + e.id])) continue;
          if (taught && taught[e.id] != null) { if (!freshT || taught[e.id] > taught[freshT.id]) freshT = e; }
          // above B1 the first thousand are not new any more, whatever their label: they come last
          var fb = freshBy[!sub && e.pos < 1000 && bandIx(playerBand()) >= 3 ? 0 : bandIx(e.c)], fk = isSmall(e) ? 'small' : e.verb ? 'verb' : 'word';
          if (!fb[fk]) fb[fk] = e;
          if (!fb.first) fb.first = e;
          continue;                                    // no break: due cards further down still count
        }
        any.push(e);
        var d = c.due == null ? 0 : c.due;
        if (d <= td) due.push({ e: e, d: d });
        else if (c.consecMiss > 0) missed.push({ e: e, l: c.last || 0 });
        else if (c.reps > 0) recent.push({ e: e, l: c.last || 0 });
      }
      /* and among content words, one verb to two nouns or adjectives: the
       * verbs' summed forms put twenty of them ahead of the first noun */
      /* New ones come from the learner's own band; when it runs out from the bands above, and only then from those below,
       * nearest first: a C1 learner is not asked "Hi, how's it going?". */
      var pbx = bandIx(playerBand()), bandOrder = [pbx], bx;
      for (bx = pbx + 1; bx < 5; bx++) bandOrder.push(bx);
      for (bx = pbx - 1; bx >= 0; bx--) bandOrder.push(bx);
      for (bx = 0; bx < 5 && !fresh; bx++) {
        var fo = freshBy[bandOrder[bx]];
        if (!fo.first) continue;
        if (strict) { fresh = fo.first; break; }
        var freshContent = fo.verb && (!fo.word || st.verbs * 2 < st.content - st.verbs) ? fo.verb : (fo.word || fo.verb);
        fresh = fo.small && (!freshContent || st.small * 3 < st.content) ? fo.small : (freshContent || fo.small);
      }
      if (freshT) fresh = freshT;
      if (pure) fresh = freshP;
      var counted = opts && opts.count;
      var allowNew = counted && (opts.gkind === 'sword' || opts.gkind === 'sphrase') ? st.newN < 4 : st.newN * 3 <= st.asked;
      if (pure) allowNew = true;                      // on down the list: a word just answered right is not asked again to fill the round
      if (opts && opts.flow && opts.flow.miss >= 2 && (due.length || (recent.length && !pure))) allowNew = false;     // two misses: something met before
      var got = null, mode = null, mixed = !(opts && (opts.gkind === 'sword' || opts.gkind === 'sphrase'));
      var keep = fresh && window.Round && window.Round.keepNew(st, mixed, due.length) && !(opts && opts.flow && opts.flow.miss >= 2);
      if (keep) {                                     // three of ten places are for new ones, whatever waits
        got = fresh; mode = 'new';
      } else if (due.length) {
        due.sort(function (a, b) { return a.d - b.d || a.e.pos - b.e.pos; });
        got = pick(due.filter(function (x) { return x.d === due[0].d; }).slice(0, 5), rng).e; mode = 'due';
      } else if (missed.length) {
        missed.sort(function (a, b) { return b.l - a.l; });
        got = missed[0].e; mode = 'missed';
      } else if (fresh && (strict ? st.newN < 4 : allowNew)) {
        got = fresh; mode = 'new';
      } else if (strict) {
        got = null;
      } else if (recent.length) {
        recent.sort(function (a, b) { return b.l - a.l; });
        got = pick(recent.slice(0, 12), rng).e; mode = 'recent';
      } else if (fresh) {
        got = fresh; mode = 'new';
      } else if (any.length) {
        got = pick(any, rng); mode = 'again';
      }
      if (got) {
        st.used[got.es] = 1; st.asked++;
        if (mode === 'new') {
          st.newN++; st.fresh = (st.fresh || 0) + 1; st.lastNew = got.id;
          if (isSmall(got)) st.small++; else { st.content++; if (got.verb) st.verbs++; }
        }
        return { e: got, mode: mode, G: G };
      }
      if (strict || (opts && opts.count && (tset || opts.theme))) return null;      // a small topic: the round ends, nothing comes twice
      st.used = {};                                   // the whole list has been dealt this round: start over
    }
    return null;
  }

  /* The words of the Top 1,000: when every one of them is learnt for good, the next thousand joins them. */
  function topWords() {
    var L = grindList().list, store = srsStore();
    for (var n = 1000; n < L.length; n += 1000) {
      if (L.slice(0, n).some(function (e) { return !(store[e.id] && store[e.id].learnt); })) return L.slice(0, n);
    }
    return L;
  }
  /* Seen (in the word test or a round) and not known: "I don't know", wrong, or missed since. Commonest first. */
  function wordsToLearn() {
    var store = srsStore();
    return grindList().list.filter(function (e) { var c = store[e.id]; return !!c && typeof c === 'object' && !knownCard(c); });
  }
  // every word answered right, and every word seen and not known: the two counts shown side by side
  function wordCounts() {
    var store = srsStore(), n = 0;
    grindList().list.forEach(function (e) { if (knownCard(store[e.id])) n++; });
    return { known: n, learn: wordsToLearn().length };
  }
  /* The first n words of the list, each in one pile, so the three add up to n: known (answered right in the test or a game, or
   * passed over because a word with the same English was), not known (seen and missed), not asked (before where the test began). */
  function wordTally(n) {
    var G = grindList(), store = srsStore(), out = { of: Math.min(n, G.list.length), known: 0, learn: 0, unasked: 0 };
    G.list.slice(0, n).forEach(function (e) {
      var c = store[e.id];
      if (knownCard(c)) out.known++;
      else if (c && typeof c === 'object') out.learn++;
      else if (G.byEn[e.en.toLowerCase()].some(function (o) { return o !== e && knownCard(store[o.id]); })) out.known++;
      else out.unasked++;
    });
    return out;
  }
  function swordItem(rung, rng, opts) {
    if (opts && opts.only === 'learn') {              // a batch of those: each once, and the round ends when they run out
      var st = opts.grind || {}, u = st.used = st.used || {}, e = wordsToLearn().filter(function (x) { return !u[x.es]; })[0];
      if (!e) return null;
      u[e.es] = 1;
      return wordOf(e, grindList(), rng, 'missed');
    }
    var p = grindPick(opts, rng);
    return p ? wordOf(p.e, p.G, rng, p.mode) : null;
  }
  // a word of the list as Palabras asks it: tapped until answered right once, then typed when short
  function wordOf(e, G, rng, mode) {
    var p = { mode: mode };
    var short = e.es.split(/\s+/).length <= 3 && TYPEABLE.test(e.es) && !/^\*/.test(e.es);
    var item = { kind: 'vocab', cefr: e.c, bonus: 0, id: e.id, topic: null, note: null, es: e.es,
                 prompt: e.en, answer: e.es, grind: p.mode, rank: e.pos + 1, firstSight: p.mode === 'new' };
    var wrong = grindDistractors(e, G, rng);
    if (wrong) item.options = E.shuffle([e.es].concat(wrong.map(function (o) { return o.es; })), rng);
    if (short && answeredRight(e.id)) {
      item.play = 'type';
      var acc = [e.es, bareEs(e.es)];
      (G.byEn[e.en.toLowerCase()] || []).forEach(function (o) {
        if (o.es !== e.es) { acc.push(o.es); acc.push(bareEs(o.es)); }
      });
      item.accept = acc.filter(function (a, i) { return acc.indexOf(a) === i; });
      return item;
    }
    if (!wrong) return null;
    item.play = 'choose';
    return item;
  }

  /* ---- FRASES --------------------------------------------------------------
   * data/phrases.js (tools/build-phrases.js), dealt by the same grind as Palabras
   * (due, missed, new in list order, the new-per-round cap, the B1+ free pass).
   * English shown, Spanish asked: tapped (four Spanish phrases of the same theme
   * and tier) until it has been answered right once, then typed at six words or
   * fewer and built from chips at seven or eight. SRS ids are p:<es>. */
  var PGRIND = null;
  function phraseWords(es) { return es.replace(/[.,;:!?¿¡"“”]/g, '').replace(/\s+/g, ' ').trim().split(' '); }
  function phraseList() {
    if (PGRIND) return PGRIND;
    var list = [], byTheme = {}, byEn = {};
    (window.PHRASES || []).forEach(function (p, i) {
      if (!p || !p.es || !p.en) return;
      var e = { es: p.es, en: p.en, alt: p.alt || [], th: p.th || 'frases', c: p.b || 'A1', tier: p.t || 1, note: p.n || null,
                id: 'p:' + p.es, pos: list.length, verb: false, n: phraseWords(p.es).length };
      list.push(e);
      (byTheme[e.th] = byTheme[e.th] || []).push(e);
      (byEn[e.en.toLowerCase()] = byEn[e.en.toLowerCase()] || []).push(e);
    });
    var byId = {};
    list.forEach(function (e) { byId[e.id] = e; });
    PGRIND = { list: list, byTheme: byTheme, byEn: byEn, byId: byId, bandCap: true };
    return PGRIND;
  }
  /* Every phrase that answers this card: its own, its alternatives, and those of any card with the same English (Round.ask). */
  function phraseAccept(e) {
    var own = [e.es].concat(e.alt);
    return window.Round ? window.Round.alsoRight(e, phraseList().list, function (o) { return [o.es].concat(o.alt); }) : own;
  }
  function phraseDistractors(e, G, rng) {
    var chosen = [], fold = function (t) { return words(t).join(' '); }, mine = phraseAccept(e).map(fold);
    function ok(o) {
      if (window.Round && window.Round.clash(e, o)) return false;
      if ([o.es].concat(o.alt).some(function (t) { return mine.indexOf(fold(t)) !== -1; })) return false;
      if (o.es === e.es || o.en.toLowerCase() === e.en.toLowerCase() || e.alt.indexOf(o.es) !== -1) return false;
      for (var i = 0; i < chosen.length; i++) if (chosen[i].es === o.es || chosen[i].en.toLowerCase() === o.en.toLowerCase()) return false;
      return true;
    }
    var th = G.byTheme[e.th] || [];
    var stages = [
      function () { return th.filter(function (o) { return o.c === e.c && o.tier === e.tier; }); },
      function () { return th.filter(function (o) { return o.c === e.c; }); },
      function () { return G.list.filter(function (o) { return o.c === e.c && Math.abs(o.n - e.n) <= 2; }); },
      function () { return th; },
      function () { return G.list; }
    ];
    for (var s = 0; s < stages.length && chosen.length < 3; s++) {
      var pool = E.shuffle(stages[s]().slice(), rng);
      for (var i = 0; i < pool.length && chosen.length < 3; i++) if (ok(pool[i])) chosen.push(pool[i]);
    }
    return chosen.length === 3 ? chosen : null;
  }
  function sphraseItem(rung, rng, opts) {
    var G = phraseList();
    if (!G.list.length) return legacyPhraseItem(rung, rng);
    var p = grindPick(opts, rng, G, 'ph');
    return p ? phraseOf(p.e, G, rng, p.mode) : null;
  }
  // a phrase of the list as Frases asks it; its four options ride along when it is typed, for a second try tapped
  function phraseOf(e, G, rng, mode) {
    var p = { mode: mode }, known = answeredRight(e.id);
    var item = pairItem({ es: e.es, en: e.en, n: e.n, note: e.note, id: e.id, bonus: 0 }, e.c, known && e.n >= 7 && e.n <= 8);
    item.grind = p.mode; item.firstSight = p.mode === 'new'; item.rank = e.pos + 1; item.noteOnRight = !!e.note;
    var wrong = phraseDistractors(e, G, rng);
    if (known && e.n <= 6) {
      item.play = 'type'; item.accept = phraseAccept(e);
      if (wrong) item.options = E.shuffle([e.es].concat(wrong.map(function (o) { return o.es; })), rng);
      return item;
    }
    if (known && e.n <= 8) return item;                       // built from chips
    if (!wrong) return null;
    item.play = 'choose'; delete item.words; delete item.reveal; item.answer = e.es;
    item.options = E.shuffle([e.es].concat(wrong.map(function (o) { return o.es; })), rng);
    return item;
  }
  /* Of the learner's own phrases ('id:' entries in themes): how many a round could ask today
   * (due, missed or new, none learnt). Under ROUND_LOW the sheet and the end screen say so. */
  /* "Keep mine" (shared/round.js) where nothing is known to be wrong, as on the desk: two words or more, every word one of the
   * answer's or of the language's (the word and phrase lists, the verb sentences), and not a word of the list that means something else. */
  var KEEP_W = null;
  function keepWordsOf(t, into) { String(t || '').toLowerCase().split(/[^a-záéíóúüñ]+/).forEach(function (w) { if (w) into[w] = 1; }); return into; }
  function keepOk(item, said) {
    var w = keepWordsOf(said, {}), ws = Object.keys(w);
    if (String(said || '').trim().split(/\s+/).length < 2 || otherWord(item, said)) return false;
    if (!KEEP_W) {
      KEEP_W = {};
      grindList().list.forEach(function (e) { keepWordsOf(e.es, KEEP_W); });
      phraseList().list.forEach(function (e) { keepWordsOf(e.es, KEEP_W); (e.alt || []).forEach(function (a) { keepWordsOf(a, KEEP_W); }); });
      (window.VERB_GAPS || []).forEach(function (g) { keepWordsOf(String(g.q).replace(/\([^)]*\)/g, ' '), KEEP_W); keepWordsOf(g.a, KEEP_W); });
    }
    var own = {};
    (item.accept || [item.answer]).concat(acceptFor(item)).forEach(function (a) { keepWordsOf(a, own); });
    return ws.length > 0 && ws.every(function (x) { return own[x] || KEEP_W[x]; });
  }
  /* "Keep mine" is not offered for a word of the list that means something else (hola for empezamos, cosa for el arma). */
  function otherWord(item, said) {
    var t = bareEs(String(said || '').trim().toLowerCase()), gl = glossSet(item.en || item.prompt), hit = false, same = false;
    if (!t || /\s/.test(t)) return false;
    grindList().list.forEach(function (e) {
      if (bareEs(e.es).toLowerCase() !== t) return;
      hit = true;
      if (Object.keys(e.gl).some(function (g) { return gl[g]; })) same = true;
    });
    return hit && !same;
  }
  function mineReady(themes) {
    var ids = {}, n = 0, total = 0, td = window.SRS && window.SRS.today ? window.SRS.today() : Math.floor(Date.now() / 864e5);
    (themes || []).forEach(function (t) { if (String(t).indexOf('id:') === 0) ids[String(t).slice(3)] = 1; });
    phraseList().list.forEach(function (e) {
      if (!ids[e.id]) return;
      total++;
      var c = srsStore()[e.id];
      if (c && c.learnt) return;
      if (!c || !(c.reps > 0) || (c.due == null ? 0 : c.due) <= td || c.consecMiss > 0) n++;
    });
    return { ready: n, total: total, low: total > 0 && n < 10 };
  }
  function phraseCoverage(themes) {
    var G = phraseList(), store = srsStore(), of = Math.floor(G.list.length / 100) * 100 || G.list.length, n = 0;
    if (themes && themes.length) {
      var L = G.list.filter(function (e) { return themes.indexOf(e.th) !== -1 || themes.indexOf('id:' + e.id) !== -1; });
      L.forEach(function (e) { if (knownEntry(e, store)) n++; });
      return { n: n, of: L.length, text: L.length ? 'Conoces ' + thousands(n) + ' de ' + thousands(L.length) + ' frases en estos temas' : 'Aún no hay frases en estos temas' };
    }
    G.list.forEach(function (e) { if (knownEntry(e, store)) n++; });
    n = Math.min(n, of);
    return { n: n, of: of, text: 'Conoces ' + thousands(n) + ' de las ' + thousands(of) + ' frases más comunes' };
  }

  /* How much of the most common Spanish this player has answered right at least
   * once. N is counted inside the first milestone above the TOTAL known, so it
   * reads "Conoces 742 de las 1.000 palabras más comunes" and moves on to 2.000
   * once the first thousand is behind them. With a theme: that theme alone. */
  function thousands(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.'); }
  function themeShort(id) {
    var t = (window.THEMES || []).filter(function (x) { return x.id === id; })[0];
    return t ? (t.short || t.es || id) : id;
  }
  function coverage(theme) {
    var G = grindList(), store = srsStore(), L = G.list;
    function known(e) { return knownEntry(e, store); }
    var total = 0, met = 0;
    L.forEach(function (e) { if (known(e)) total++; else if (store[e.id] && store[e.id].reps > 0) met++; });
    var M = L.length;
    for (var i = 0; i < MILESTONES.length; i++) if (MILESTONES[i] > total) { M = Math.min(MILESTONES[i], L.length); break; }
    var n = 0;
    for (var j = 0; j < M; j++) if (known(L[j])) n++;
    var out = { n: n, of: M, total: total, met: met, theme: null,
                text: 'Conoces ' + thousands(n) + ' de las ' + thousands(M) + ' palabras más comunes' };
    if (theme && G.byTheme[theme]) {
      var tn = 0;
      G.byTheme[theme].forEach(function (e) { if (known(e)) tn++; });
      out.theme = { id: theme, n: tn, of: G.byTheme[theme].length, label: themeShort(theme),
                    text: thousands(tn) + ' de ' + thousands(G.byTheme[theme].length) + ' en ' + themeShort(theme) };
    }
    return out;
  }
  /* ---- PRUEBA DE PALABRAS ---------------------------------------------------
   * An endless test down the frequency-ranked list: the player types each
   * word's Spanish, and every right one is PERMANENTLY LEARNT at once (typed,
   * first sight, so rule (a) of js/srs.js by definition). wordTestNext(pos)
   * returns the first entry at or after rank index `pos` that the player has
   * not already answered right or learnt; wordTestGrade is the same acceptance
   * as Palabras typed answers (article optional, an accent slip is right);
   * wordTestMiss enrols the word as NEW (first asked tomorrow, so the grind
   * deals it as a new word) and learns nothing. */
  function wordTestNext(pos) {
    var G = grindList(), store = srsStore();
    for (var i = Math.max(0, pos || 0); i < G.list.length; i++) {
      var e = G.list[i], c = store[e.id];
      if (knownCard(c)) continue;                       // a word missed before is asked again
      if (G.byEn[e.en.toLowerCase()].some(function (o) { return o !== e && knownCard(store[o.id]); })) continue;      // the same English again (dentro, adentro): already answered
      return { e: e, pos: i, rank: i + 1, total: G.list.length };
    }
    return null;
  }
  function wordTestAccept(e) {
    var G = grindList(), acc = [e.es, bareEs(e.es)];
    (G.byEn[e.en.toLowerCase()] || []).forEach(function (o) {
      if (o.es !== e.es) { acc.push(o.es); acc.push(bareEs(o.es)); }
    });
    return acc.filter(function (a, i) { return acc.indexOf(a) === i; });
  }
  function wordTestGrade(e, input) {
    return grade({ kind: 'vocab', answer: e.es, accept: wordTestAccept(e) }, input);      // 'near' (an accent) is not yet known
  }
  /* Right: learnt for good, and off the mistakes list. said = what was typed: where that is another word with the same
   * English, that one is learnt too. */
  function wordTestRight(e, said) {
    var t = bareEs(String(said || '').trim()).toLowerCase();
    (grindList().byEn[String(e.en).toLowerCase()] || []).concat([e]).forEach(function (o) {
      if (o.id !== e.id && bareEs(o.es).toLowerCase() !== t) return;
      if (window.SRS) window.SRS.learn(o.id);
      if (window.ErrorLog && window.ErrorLog.remove) window.ErrorLog.remove(o.id);
    });
  }
  function wordTestMiss(e) { if (window.SRS) window.SRS.enrol(e.id, 1); }
  /* The grammar tiles for the home: those with sentences at the learner's level whose grammar the desk has had, the ones missed lately first. */
  function levelGames(max) {
    var pb = bandIx(playerBand()), log = [], miss = {}, td = window.SRS && window.SRS.today ? window.SRS.today() : 0, rows = [];
    try { log = JSON.parse(localStorage.getItem(window.SRS.reviewLogKey)) || []; } catch (e) { log = []; }
    (Array.isArray(log) ? log : []).forEach(function (x) { if (x && !x.ok && x.day > td - 14 && /^gr:/.test(x.id)) { var k = String(x.id).split(':')[1]; miss[k] = (miss[k] || 0) + 1; } });
    function fill(d, min) {
      GR_TILES.forEach(function (k) {
        if (rows.some(function (r) { return r.k === k; }) || !gameOn(k)) return;
        var n = grPool(k).filter(function (g) { return bandIx(g.b) === pb - d; }).length;
        if (n >= min) rows.push({ k: k, n: n, m: miss[k] || 0, d: d });
      });
    }
    fill(0, 10);
    if (rows.length < 3) fill(1, 10);
    if (!rows.length) { fill(0, 1); fill(1, 1); }
    return rows.sort(function (a, b) { return a.d - b.d || b.m - a.m; }).slice(0, novice() ? Math.min(3, max) : max).map(function (r) { return r.k; });
  }
  function verbsKnown() {
    var store = srsStore(), seen = {}, n = 0;
    Object.keys(store).forEach(function (id) { var m = /^vt:([^:]+):/.exec(id); if (m && !seen[m[1]] && firmCard(store[id])) { seen[m[1]] = 1; n++; } });
    return n;
  }
  /* What is known, of the kinds a round is about: for the end of the round and the home. */
  function knownCounts(kind, tile) {
    var out = [];
    if (kind === 'sword' || kind === 'smix') out.push({ what: 'words', one: 'word', n: coverage(null).total });
    if (kind === 'sphrase' || kind === 'smix') out.push({ what: 'phrases', one: 'phrase', n: phraseCoverage(null).n });
    if (kind === 'sverb' || kind === 'smix') out.push({ what: 'verbs', one: 'verb', n: verbsKnown() });
    if (kind === 'sgram') out.push({ what: 'sentences of this game', one: 'sentence of this game', n: tile ? gramInfo(tile).n : gramKnown().n });
    return out;
  }
  // where the word test starts for a learner at a band: the first word of that band
  function bandStart(b) {
    var L = grindList().list;
    for (var i = 0; i < L.length; i++) if (L[i].c === b) return i;
    return 0;
  }
  // the bands a grammar tile covers: ['A1', 'C1'] (first and last)
  function tileSpan(tile) {
    var lo = 9, hi = -1;
    grPool(tile).forEach(function (g) { var i = bandIx(g.b); lo = Math.min(lo, i); hi = Math.max(hi, i); });
    return hi < 0 ? null : [BANDS[lo], BANDS[hi]];
  }
  /* THE LEVEL TEST (Juegos): three questions a band, A1 to C1, the easiest first: one word, one verb and one grammar sentence,
   * all tapped. [{ band, kind, prompt, gap, peek, options, answer, accept }] */
  function placementItems(rng) {
    var out = [], G = grindList();
    BANDS.forEach(function (b) {
      var e = pick(G.list.filter(function (x) { return x.c === b && !isSmall(x); }).slice(0, b === 'A1' ? 60 : 9999), rng), wrong = e && grindDistractors(e, G, rng);
      if (wrong) out.push({ band: b, kind: 'vocab', prompt: e.en, options: E.shuffle([e.es].concat(wrong.map(function (o) { return o.es; })), rng), answer: e.es, accept: [e.es] });
      function add(g) {
        if (g) out.push({ band: b, kind: 'gap', gap: true, prompt: g.q.replace(/___+/g, '＿＿＿'), peek: g.e || null, options: E.shuffle(g.o.slice(), rng), answer: g.a, accept: [g.a].concat(g.x || []) });
      }
      var mine = tensesForBand(b);
      add(pick((window.VERB_GAPS || []).filter(function (x) { return x.b === b && mine.indexOf(x.t) !== -1; }), rng));
      var tiles = GR_TILES.filter(function (t) { return t !== 'genero' && grPool(t).some(function (x) { return x.b === b; }); }), t = pick(tiles, rng);
      add(t && pick(grPool(t).filter(function (x) { return x.b === b; }), rng));
    });
    return out;
  }
  function grindThemes() {
    var G = grindList();
    return Object.keys(G.byTheme).map(function (id) { return { id: id, label: themeShort(id), count: G.byTheme[id].length }; });
  }

  /* ---- GRAMÁTICA: THE SIX GRAMMAR TILES ---------------------------------------
   * Five banks of gap sentences (data/gaps-<tile>.js, tools/es/build-gaps.js: window.ES_GAPS, each
   * item { k, q, a, o, e, w, b, t, x?, s? }) and a sixth, El o la, generated here from the article
   * nouns of data/word-rank.js. One question is a sentence with ___ and two to four words to choose
   * from (typed once it has been answered right, like Verbos). The miss shows `w`, one plain English
   * line. SRS ids are gr:<tile>:<hash of the sentence>, so a sentence is one card for good; learnt is
   * permanent, as everywhere. `s` marks a gap that has another answer elsewhere in the bank: the
   * English then sits under the sentence, because it is what decides. A level is a band: the
   * player's own band first, one up half as likely, below it a little less. Jugar deals one
   * question in ten from here (smixItem). */
  var GR_TILES = ['serestar', 'pasados', 'pronombres', 'subj', 'porpara', 'genero'];
  var GR_KEY = 'fluidez.grrecent', GR_KEEP = 60, grMem = null, GR = null, GR_N = -1, GEN = null;
  function grHash(s) {
    var h = 5381;
    s = String(s);
    for (var i = 0; i < s.length; i++) h = ((h * 33) ^ s.charCodeAt(i)) >>> 0;
    return h.toString(36);
  }
  function grIdOf(g) { return g._id || (g._id = 'gr:' + g.k + ':' + grHash(g.s ? g.q + '|' + g.a : g.q)); }
  function grRecent() {
    try { var r = JSON.parse(localStorage.getItem(GR_KEY)); grMem = Array.isArray(r) ? r : []; } catch (e) {}
    return grMem || (grMem = []);
  }
  function grRemember(id) {
    var r = grRecent().slice();
    r.push(id);
    if (r.length > GR_KEEP) r.splice(0, r.length - GR_KEEP);
    grMem = r;
    try { localStorage.setItem(GR_KEY, JSON.stringify(r)); } catch (e) {}
  }
  function grBank() {
    var all = window.ES_GAPS || [];
    if (GR && GR_N === all.length) return GR;
    GR = {};
    all.forEach(function (g) {
      if (!g || !g.k || !g.q || !g.a || !g.o || g.o.length < 2) return;
      (GR[g.k] = GR[g.k] || []).push(g);
    });
    GR_N = all.length;
    return GR;
  }

  /* El o la, from the article nouns of the ranked list. Left out: common gender (el and la both
   * listed for the word, or a word in -ista), feminine nouns that take el (el agua), words whose
   * meaning changes with the article (el capital, la capital) and anything that is not one
   * plain singular noun. The tag says what the ending predicts, and 'exc' where it is wrong. */
  var EL_FEM = 'agua águila alma arma hambre hacha área aula ala ave asma alba ansia aura ancla álgebra hada habla hampa haya harpa ánima asta águilas'.split(' ');
  var GEN_AMBIG = 'capital policía cura orden frente cometa pendiente guía corte radio margen mañana editorial final moral cólera vocal pie tema parte coma lente'.split(' ');
  var GEN_COMMON = 'joven colega testigo intérprete líder mártir cónyuge atleta astronauta cineasta poeta profeta pirata monarca patriarca rival guardia fiscal bebé modelo piloto'.split(' ');
  var GEN_ENTE_OK = 'gente mente fuente puente diente ambiente accidente incidente serpiente corriente oriente occidente continente'.split(' ');
  var GEN_SUF_F = /(ción|sión|xión|dad|tad|tud|umbre|ie|itis)$/, GEN_SUF_M = /(aje|or|án|ambre)$/;
  /* where the ending is wrong, only the well known exceptions are dealt (el día, la mano, el problema, la flor); any other mismatch is probably common gender and is left out */
  var GEN_EXC = 'día mapa planeta tranvía pijama problema tema sistema idioma programa poema clima drama diploma esquema síntoma telegrama lema dilema fantasma trauma mano foto moto flor labor coliflor pie'.split(' ');
  function genGloss(en) {
    var g = String(en || '').split(/[;,\/]/)[0].replace(/\([^)]*\)/g, '').replace(/^\s*(the|a|an)\s+/i, '').replace(/\s+/g, ' ').trim();
    return g && !/^to\s/.test(g) && g.length <= 26 ? g : null;
  }
  function genEntries() {
    if (GEN) return GEN;
    GEN = [];
    var WR = window.WORD_RANK, arts = {}, rows = [];
    if (!WR || !WR.words) return GEN;
    WR.words.forEach(function (w) {
      var m = /^(el|la)\s+([^\s\/\[\]*()]+)$/.exec(String(w.es || '').trim());
      if (!m || w.g || w.sp) return;
      (arts[m[2]] = arts[m[2]] || {})[m[1]] = 1;
      rows.push({ art: m[1], n: m[2], w: w });
    });
    var seen = {};
    rows.forEach(function (r) {
      var n = r.n;
      if (seen[n] || (arts[n].el && arts[n].la)) return;
      if (/ista$/.test(n) || GEN_COMMON.indexOf(n) !== -1 || (/(ante|ente)$/.test(n) && GEN_ENTE_OK.indexOf(n) === -1) || GEN_AMBIG.indexOf(n) !== -1 || (r.art === 'el' && EL_FEM.indexOf(n) !== -1)) return;
      var gl = genGloss(r.w.en);
      if (!gl) return;
      if (r.art !== (GEN_SUF_F.test(n) ? 'la' : GEN_SUF_M.test(n) ? 'el' : /o$/.test(n) ? 'el' : /a$/.test(n) ? 'la' : r.art) && GEN_EXC.indexOf(n) === -1) return;
      seen[n] = 1;
      var h = parseInt(grHash(n), 36), frame = h % 4, def = frame < 2, art = r.art;
      var pred = GEN_SUF_F.test(n) ? 'la' : GEN_SUF_M.test(n) ? 'el' : /o$/.test(n) ? 'el' : /a$/.test(n) ? 'la' : null;
      var tag = !pred ? 'otras' : pred !== art ? 'exc' : GEN_SUF_F.test(n) || GEN_SUF_M.test(n) ? 'suf' : /o$/.test(n) ? 'o' : 'a';
      var q = [ 'Hablamos sobre ___ ' + n + '.', 'Me interesa ___ ' + n + '.', 'Aquí hay ___ ' + n + '.', 'Necesito ___ ' + n + '.' ][frame];
      var un = art === 'el' ? 'un' : 'una', anEn = /^[aeiou]/i.test(gl) ? 'an ' : 'a ';
      var cap = n.charAt(0).toUpperCase() + n.slice(1);
      var why = cap + ' is ' + (art === 'el' ? 'masculine' : 'feminine') + ', so ' + (def ? art : un) + '.' +
        (tag === 'exc' ? ' It is an exception: the ending suggests ' + (pred === 'el' ? 'masculine' : 'feminine') + '.' :
         tag === 'suf' ? ' Nouns ending in -' + (GEN_SUF_F.exec(n) || GEN_SUF_M.exec(n))[1] + ' are usually ' + (art === 'el' ? 'masculine' : 'feminine') + '.' :
         tag === 'o' ? ' Most nouns in -o are masculine.' : tag === 'a' ? ' Most nouns in -a are feminine.' : '');
      GEN.push({ k: 'genero', q: q, a: def ? art : un, o: def ? ['el', 'la'] : ['un', 'una'], e: (def ? 'the ' : anEn) + gl,
                 w: why, b: r.w.c || 'A1', t: tag, r: r.w.r || 0 });
    });
    GEN.sort(function (a, b) { return a.r - b.r; });
    return GEN;
  }
  function grPool(tile) { return tile === 'genero' ? genEntries() : (grBank()[tile] || []); }
  function grHas(tile) { return grPool(tile).length > 0; }
  function grAvailable(tile) {
    var pb = bandIx(playerBand());
    return grPool(tile).some(function (g) { return bandIx(g.b) <= pb + 1; });
  }
  function grItem(g, forceChoose) {
    var id = grIdOf(g), short = g.a.length <= 22 && g.a.split(/\s+/).length <= 3;
    return { kind: 'grammar', play: (!forceChoose && short && answeredRight(id)) ? 'type' : 'choose', cefr: g.b || 'A1',
      topic: 'gr:' + g.k, id: id, prompt: g.q.replace(/___+/g, '＿＿＿'), answer: g.a,
      accept: [g.a].concat(g.x || []), options: E.shuffle(g.o.slice()),
      sub: g.s ? g.e : null, peek: g.s ? null : g.e || null, easy: novice(), note: g.w || null, noteAlt: null,
      bonus: 20, tile: g.k, tk: g.k + ':' + g.t };
  }
  /* opts.tags: the sheet's topic chips (t values to keep; ignored when none of them has an item). */
  function grammarTileItem(tile, rng, opts) {
    var pool = grPool(tile);
    if (!pool.length) return null;
    var only = opts && opts.tags;
    if (only && only.length) {
      var f = pool.filter(function (g) { return only.indexOf(g.t) !== -1; });
      if (f.length) pool = f;
    } else pool = taughtOf(tile, pool);
    pool = unasked(pool, opts);
    if (!pool.length) return null;
    var cap = capOf(opts, pool), pb = Math.min(cap, bandIx(playerBand()));
    var cands = pool.filter(function (g) { return bandIx(g.b) <= cap; });
    if (!cands.length) cands = pool;
    var store = srsStore(), td = window.SRS && window.SRS.today ? window.SRS.today() : Math.floor(Date.now() / 864e5);
    // learnt is permanent: never dealt again, unless that would leave nothing
    var live = cands.filter(function (g) { var c = store[grIdOf(g)]; return !(c && c.learnt); });
    if (live.length) cands = live;
    var rec = grRecent();
    var fresh = cands.filter(function (g) { return rec.indexOf(grIdOf(g)) === -1; });
    if (!fresh.length) {
      fresh = [cands.slice().sort(function (a, b) { return rec.lastIndexOf(grIdOf(a)) - rec.lastIndexOf(grIdOf(b)); })[0]];
    }
    if (opts && opts.fresh) {
      var la = leadOf(fresh, pb), nw = fresh.filter(function (g) { return neverAsked(grIdOf(g)) && bandIx(g.b) >= la; });
      if (nw.length) fresh = nw;
    }
    if (window.Round && window.Round.spread) fresh = window.Round.spread(fresh, function (g) { return g.k + ':' + g.t; }, opts);
    var tops = opts && opts.grind && !(only && only.length) ? (opts.grind.tops = opts.grind.tops || {}) : null;
    /* the player's band leads (Round.bandShare, shared among the sentences there); a miss or a due card first of all */
    var nOf = {};
    if (window.Round) pb = leadOf(fresh, pb);
    fresh.forEach(function (x) { var d = bandIx(x.b) - pb; nOf[d] = (nOf[d] || 0) + 1; });
    var wOf = function (g) {
      var d = bandIx(g.b) - pb, w = window.Round ? window.Round.bandShare(d) / nOf[d] : d === 0 ? 4 : d > 0 ? 2 : 1, c = store[grIdOf(g)];
      if (tops && tops[g.t]) w /= 1 + tops[g.t];                     // the topics of a tile take turns
      if (c && typeof c === 'object' && !c.learnt) { if (c.consecMiss > 0) w *= 4; else if ((c.due == null ? 0 : c.due) <= td && c.reps > 0) w *= 3; }
      return w;
    };
    var total = fresh.reduce(function (s, g) { return s + wOf(g); }, 0), at = rnd(rng) * total, g0 = fresh[0];
    for (var i = 0; i < fresh.length; i++) { at -= wOf(fresh[i]); if (at < 0) { g0 = fresh[i]; break; } }
    if (tops) tops[g0.t] = (tops[g0.t] || 0) + 1;
    grRemember(grIdOf(g0));
    return grItem(g0);
  }
  /* ---- the calm round's slots (js/gameround.js asks with n = 1..10) ----------------------------
   * 3, 6 and 9: the most overdue sentence or verb, typed if it is known; with more than twenty overdue 1, 5 and 10
   * too: six of ten at most. 4 and 8: a sentence never asked, from the topic missed most often (by share) in the last
   * two weeks; 2 and 7 one never asked from any topic, by level. In Jugar only 8, so
   * that words and phrases keep their share. Null when there is nothing of the kind: the round draws as always. */
  function slotItem(n, kind, rng, opts) {
    var mix = kind === 'smix', verbs = mix || kind === 'sverb', gram = mix || kind === 'sgram';
    if (!verbs && !gram) return null;
    widen(opts);
    var o = mix ? { flow: opts && opts.flow, tenses: novice() ? ['presente'] : null, done: opts && opts.done, grind: opts && opts.grind } : opts || {};
    if (o.vfilter && verbPred(o.vfilter)) return null;
    var start = (mix || kind === 'sverb') && novice(), tiles = gram && !start ? (o.tile ? [o.tile] : GR_TILES.filter(gameOn)) : [];
    if (start && mix && !startVerbs(opts)) return null;
    if (start && !(o.tenses && o.tenses.length)) o = Object.assign({}, o, { tenses: ['presente'] });
    if (mix && (n === 4 || n === 8)) return start || n === 4 ? null : weakSlot(verbs, tiles, rng, o);
    /* four places of ten for a sentence never asked, at the level: 4 and 8 from the weakest topic, 2 and 7 from any */
    var freshO = Object.assign({}, o, { fresh: 1, grind: opts && opts.grind });
    function freshOne() { return kind === 'sverb' ? sverbItem(1, rng, freshO) : o.tile ? grammarTileItem(o.tile, rng, freshO) : gramRound(rng, freshO); }
    if (!mix && (n === 4 || n === 8)) return weakSlot(verbs, tiles, rng, o) || freshOne();
    if (!mix && (n === 2 || n === 7)) return freshOne();
    var always = n === 3 || n === 6 || n === 9;
    if (!always && mix) return null;
    var store = srsStore(), td = window.SRS && window.SRS.today ? window.SRS.today() : Math.floor(Date.now() / 864e5), due = [];
    function isDue(c) { return c && typeof c === 'object' && !c.learnt && c.reps > 0 && c.due <= td; }
    tiles.forEach(function (t) {
      unasked(tagged(t, o), opts).forEach(function (g) { var c = store[grIdOf(g)]; if (isDue(c) && bandIx(g.b) <= capOf(o, grPool(t)) && !full(opts, g.k + ':' + g.t)) due.push({ d: c.due, g: g }); });
    });
    if (verbs) unasked(window.VERB_GAPS || [], opts).forEach(function (g) {
      if (o.tenses && o.tenses.length && o.tenses.indexOf(g.t) === -1) return;
      if (start && !easyVerb(g)) return;
      var c = store['vt:' + g.i + ':' + g.t];
      if (isDue(c) && !full(opts, 'tense:' + g.t)) due.push({ d: c.due, g: g, v: 1 });
    });
    if (!due.length || (!always && due.length <= 20)) return null;
    due.sort(function (a, b) { return a.d - b.d; });
    var x = pick(due.filter(function (y) { return y.d === due[0].d; }), rng);
    if (x.v) { if (start && mix && opts && opts.grind) opts.grind.verbs = (opts.grind.verbs || 0) + 1; vgRemember(x.g.q); return vgItem(x.g); }
    grRemember(grIdOf(x.g));
    return grItem(x.g);
  }
  function tagged(tile, o) {
    var pool = grPool(tile), f = o && o.tags && o.tags.length ? pool.filter(function (g) { return o.tags.indexOf(g.t) !== -1; }) : taughtOf(tile, pool);
    return f.length ? f : pool;
  }
  function grById(id) { return grPool(String(id).split(':')[1]).filter(function (g) { return grIdOf(g) === id; })[0] || null; }
  function weakSlot(verbs, tiles, rng, o) {
    var log = [], n = {}, all = {}, got = null, td = window.SRS && window.SRS.today ? window.SRS.today() : Math.floor(Date.now() / 864e5);
    try { log = JSON.parse(localStorage.getItem(window.SRS.reviewLogKey)) || []; } catch (e) { log = []; }
    if (!Array.isArray(log)) return null;
    log.forEach(function (x) {
      if (!x || !(x.day > td - 14)) return;
      var m = /^vt:[^:]+:([^:]+)$/.exec(x.id), t = null;
      if (m && verbs && !(o.tenses && o.tenses.length && o.tenses.indexOf(m[1]) === -1)) t = 'v:' + m[1];
      else if (/^gr:/.test(x.id) && tiles.indexOf(String(x.id).split(':')[1]) !== -1) { var g = grById(x.id); if (g) t = g.k + ':' + g.t; }
      if (t) { all[t] = (all[t] || 0) + 1; if (!x.ok) n[t] = (n[t] || 0) + 1; }
    });
    // the topic with the highest share missed, of at least four answers: not the one asked most, nor one whose sentences end two levels below
    Object.keys(n).filter(function (t) { return n[t] >= 2 && all[t] >= 4 && !farBelow(t, o); })
      .sort(function (a, b) { return n[b] / all[b] - n[a] / all[a]; }).some(function (t) {
      got = ofTopic(t, null, true, rng, o);
      return !!got;
    });
    return got;
  }
  // a topic whose sentences end two levels or more below the learner's (a C1 learner's present): not for a weak slot
  function farBelow(t, o) {
    var k = t.slice(0, t.indexOf(':')), tag = t.slice(k.length + 1), pb = bandIx(playerBand());
    var rows = k === 'v' ? vgFor(tag) : tagged(k, o).filter(function (g) { return String(g.t) === tag; });
    return !!rows.length && pb - leadOf(rows, pb) >= 2;
  }
  /* A sentence of one topic ('v:' + tense, or tile + ':' + tag): never asked (fresh), or else any that is not learnt. */
  function ofTopic(t, notId, freshOnly, rng, o) {
    var k = t.slice(0, t.indexOf(':')), tag = t.slice(k.length + 1), store = srsStore(), pb = capOf(o, k === 'v' ? vgFor(tag) : tagged(k, o)) - 1;
    if (full(o, k === 'v' ? 'tense:' + tag : t)) return null;
    // by level, as every draw: the bank is bigger below, so an even pick would lean low
    var lead = Math.min(pb + 1, bandIx(playerBand())), bx = function (g) { return bandIx(g.b); };
    var la = leadOf(k === 'v' ? vgFor(tag) : tagged(k, o).filter(function (g) { return String(g.t) === tag; }), lead);      // never asked means at the level
    function one(rows) { return window.Round && window.Round.byLevel ? window.Round.byLevel(rows, lead, bx, rng) : pick(rows, rng); }
    function fits(c, g) { return freshOnly ? (!c || !(c.reps > 0)) && bandIx(g.b) >= la : !(c && c.learnt); }
    if (k === 'v') {
      var start = tag === 'presente' && novice(), rec = vgRecent(), rows = unasked(vgFor(tag), o).filter(function (g) {
        if (start && !easyVerb(g, true)) return false;
        var id = 'vt:' + g.i + ':' + g.t;
        return bandIx(g.b) <= pb + 1 && id !== notId && rec.indexOf(g.q) === -1 && fits(store[id], g);
      });
      var v = one(rows);
      if (v) vgRemember(v.q);
      return v ? vgItem(v) : null;
    }
    var seen = grRecent(), g0 = one(unasked(tagged(k, o), o).filter(function (g) {
      var id = grIdOf(g);
      return String(g.t) === tag && bandIx(g.b) <= pb + 1 && id !== notId && seen.indexOf(id) === -1 && fits(store[id], g);
    }));
    if (g0) grRemember(grIdOf(g0));
    return g0 ? grItem(g0) : null;
  }
  /* After a missed sentence: another one of the same topic, which tests the rule and not the sentence. */
  function topicKey(item) {
    var id = String((item && item.id) || ''), m = /^vt:[^:]+:([^:]+)$/.exec(id), g;
    if (m) return vgFor(m[1]).length ? 'v:' + m[1] : null;
    g = /^gr:/.test(id) ? grById(id) : null;
    return g ? g.k + ':' + g.t : null;
  }
  function isSentence(item) { return !!topicKey(item); }
  function followUp(item, rng, opts) {
    var t = topicKey(item), o = opts || {};
    if (!t || (o.vfilter && verbPred(o.vfilter)) || (o.gkind === 'smix' && novice())) return null;
    return ofTopic(t, item.id, true, rng, o) || ofTopic(t, item.id, false, rng, o);
  }

  /* Of one tile: how many sentences, by band and by tag (the sheet's chips), and how many are known. */
  function gramInfo(tile) {
    var pool = grPool(tile), store = srsStore(), by = {}, tags = {}, bands = {}, n = 0;
    pool.forEach(function (g) {
      tags[g.t] = (tags[g.t] || 0) + 1; bands[g.b] = (bands[g.b] || 0) + 1;
      if (firmCard(store[grIdOf(g)])) n++;
    });
    void by;
    return { tile: tile, of: pool.length, n: n, tags: tags, bands: bands };
  }
  function gramKnown() {
    var n = 0, of = 0;
    GR_TILES.forEach(function (t) { var i = gramInfo(t); n += i.n; of += i.of; });
    return { n: n, of: of };
  }
  function gramRound(rng, opts) {
    var tiles = GR_TILES.filter(function (t) { return grAvailable(t) && gameOn(t); });
    for (var i = 0; tiles.length && i < 4; i++) {
      var best = tiles.filter(function (t) { var pb0 = bandIx(playerBand()); return leadOf(grPool(t), pb0) === pb0; });
      var it = grammarTileItem(pick(best.length && rnd(rng) < 0.8 ? best : tiles, rng), rng, opts && opts.noTags ? { flow: opts.flow, done: opts.done } : opts);
      if (it) return it;
    }
    return null;
  }

  /* Jugar: forty parts verbs, thirty-five words, fifteen phrases, ten grammar (where a grammar bank has
   * something at the player's level; otherwise the ten go to the other three in proportion). */
  function smixItem(rung, rng, opts) {
    var r = rnd(rng), gram = !novice() && GR_TILES.some(function (t) { return grAvailable(t) && gameOn(t); });
    if (gram && r < 0.10) {
      var gi = gramRound(rng, { noTags: true, flow: opts && opts.flow });
      if (gi) return gi;
    }
    r = gram ? (r < 0.10 ? rnd(rng) : (r - 0.10) / 0.90) : r;
    var order = r < 0.444 ? ['sverb', 'sword', 'sphrase']
              : r < 0.833 ? ['sword', 'sverb', 'sphrase'] : ['sphrase', 'sword', 'sverb'];
    if (novice()) {                                           // the very start: words, phrases, two verbs
      order = rnd(rng) < 0.6 ? ['sword', 'sphrase'] : ['sphrase', 'sword'];
      if (startVerbs(opts)) { if (rnd(rng) < 0.22) order.unshift('sverb'); else order.push('sverb'); }
    }
    for (var i = 0; i < order.length; i++) {
      var it = draw(order[i], rung, rng, opts);
      if (it && order[i] === 'sverb' && opts && opts.grind) opts.grind.verbs = (opts.grind.verbs || 0) + 1;
      if (it) return it;
    }
    return null;
  }

  // ---- the mix -------------------------------------------------------------
  // Racha and the daily challenge draw from everything. The weights shift up
  // the ladder: recognition early, production and the ear later, because that
  // is also the order those skills become possible.
  /* Zero since Escucha was retired (js/games.js). Removing the tile and
   * leaving this at 2 would have taken the game away and kept the robot voice,
   * turning up unannounced in one Racha question in six. Set it back to 2 to
   * restore listening everywhere at once. */
  var LISTEN_WEIGHT = 0;

  function mixedItem(rung, rng, opts) {
    var canHear = window.Speak && window.Speak.available() && !(opts && opts.silent);
    var hear = canHear ? LISTEN_WEIGHT : 0;
    var table = rung <= 3
      ? [['vocab', 3], ['grammar', 3], ['translate', 2], ['verb', 1], ['listen', hear]]
      : [['translate', 3], ['grammar', 3], ['verb', 2], ['vocab', 1], ['listen', hear]];
    var total = table.reduce(function (n, r) { return n + r[1]; }, 0);
    for (var attempt = 0; attempt < 6; attempt++) {
      var r = rnd(rng) * total, kind = table[0][0];
      for (var i = 0; i < table.length; i++) { r -= table[i][1]; if (r <= 0) { kind = table[i][0]; break; } }
      var it = draw(kind, rung, rng, opts);
      if (it) return it;
    }
    return draw('grammar', rung, rng, opts) || draw('vocab', rung, rng, opts);
  }

  /* A round built only from what this learner keeps getting wrong. The error
   * log records a `topic` per miss ("tense:presubj", "lesson:por-para"); this
   * draws items carrying that topic, and falls back to the mix when the topic
   * has nothing generable behind it. */
  function weakItem(topic, rung, rng) {
    for (var i = 0; i < 14; i++) {
      var it = /^tense:/.test(topic) ? (rnd(rng) < 0.5 ? verbItem(rung, rng) : grammarItem(rung, rng))
                                     : grammarItem(rung, rng);
      if (it && it.topic === topic) return it;
    }
    return mixedItem(rung, rng);
  }

  function draw(kind, rung, rng, opts) {
    rung = Math.max(1, Math.min(window.GameScore.MAX_RUNG, rung || 1));
    switch (kind) {
      case 'translate': return translateItem(rung, rng);
      case 'listen':    return listenItem(rung, rng);
      case 'verb':      return verbItem(rung, rng, opts);
      case 'grammar':   return grammarItem(rung, rng);
      case 'contrast':  return contrastItem(rung, rng);
      case 'vocab':     return vocabItem(rung, rng, opts);
      case 'tense':     return tenseItem(rung, rng, opts);
      case 'sverb':     return sverbItem(rung, rng, opts);
      case 'sword':     return swordItem(rung, rng, opts);
      case 'sphrase':   return sphraseItem(rung, rng, opts);
      case 'sgram':     return opts && opts.tile ? grammarTileItem(opts.tile, rng, opts) : gramRound(rng, opts);
      case 'smix':      return smixItem(rung, rng, opts);
      case 'mixed':     return mixedItem(rung, rng, opts);
      default:          return mixedItem(rung, rng, opts);
    }
  }

  /* Retry around the generators, which legitimately return null when a draw
   * lands somewhere thin (no near-identical variants for this sentence, no
   * theme-mates for this word). The round asks for an item and gets one. */
  function next(kind, rung, rng, opts) {
    for (var i = 0; i < 12; i++) {
      var it = draw(kind, rung, rng, opts);
      if (it) return it;
      rung = Math.max(1, rung - 1);
    }
    return null;
  }


  /* ===========================================================================
   * RELAMPAGO: things the learner already owns.
   *
   * A speed round is exposure only. It reads fluidez.srs and never writes it,
   * and it never calls SRS.grade or marks anything seen. A card is OWNED when
   * it has at least one right answer and a stability over seven days, or when
   * FSRS puts its retrievability above 0.9 right now. Two kinds of card
   * resolve to something the round can ask: vt:<inf>:<tense> (a verb in a
   * tense, the person is picked per question) and v:<es>:meaning (a word).
   * ========================================================================= */
  var OWN_MIN = 20;
  function srsStore() {
    try { return JSON.parse(localStorage.getItem('fluidez.srs')) || {}; } catch (e) { return {}; }
  }
  function ownedCard(c, now) {
    if (!c || typeof c !== 'object' || !(c.reps > 0)) return false;
    var F = window.LIB && window.LIB.fsrs, fs = c.fs;
    if (c.passed && fs && fs.stability > 7) return true;
    if (F && fs && F.retrievability) {
      try { return F.retrievability(fs, now) > 0.9; } catch (e) {}
    }
    return false;
  }
  /* A word's kind for its options, from its Spanish and the first sense of its English (the list has no part of speech):
   * n a noun with its article, n0 one without, adv, adj, prep, num, cal (days and months), fn (pronouns, question and joining words), phr. */
  var ADV_EN = /^(here|there|over here|over there|underneath|under|below|above|beneath|inside|outside|indoors|outdoors|behind|in front|nearby|near|far|far away|away|up|upstairs|down|downstairs|neither|not either|on top|now|right now|right away|straight away|then|today|tonight|tomorrow|yesterday|always|never|already|still|yet|soon|later|early|late|again|also|too|very|quite|rather|almost|nearly|enough|only|just|maybe|perhaps|well|badly|together|instead|anyway|ago|once|twice|everywhere|somewhere|nowhere|anywhere|ahead|back|forward|so|thus|therefore|however|sometimes|often|seldom|rarely|usually|really|of course|certainly|surely|indeed|at least|at once|immediately|suddenly|slowly|quickly|fast|less|more|most|a lot|a little|much|completely|absolutely|exactly|totally|afterwards|after|before|meanwhile|besides|even|of course)\b/;
  var FN_EN = /^(i|you|he|she|it|we|they|me|him|her|us|them|mine|yours|his|hers|ours|theirs|this|that|these|those|this one|that one|someone|somebody|something|nothing|nobody|no one|everyone|everybody|everything|all|each|every|any|some|which|who|whom|what|whose|where|when|how|why|how much|how many|and|or|but|nor|if|whether|because|although|though|unless|while|than|as|like|yes|no|not|there is|there are|with you|with me|yourself|myself|itself|oneself)\b/;
  var NUM_EN = /^(zero|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|(thir|four|fif|six|seven|eigh|nine)teen|(twen|thir|for|fif|six|seven|eigh|nine)ty(-\w+)?|a hundred|one hundred|\w+ hundred|hundred|a thousand|thousand|a million|million|\d)\b/;
  var ADJ_EN = /(al|ic|ous|ful|ive|able|ible|less|ent|ant|ish|ese|an|ed|ing|ary|ory|y|ar|ate)$|^(blue|grey|gray|brown|green|red|black|white|pink|purple|orange|young|old|new|big|small|good|bad|free|faithful|true|fat|thin|tall|short|long|deaf|blind|mute|calm|clean|clear|cool|warm|hot|cold|wet|dry|rich|poor|sad|glad|safe|sick|strong|weak|wise|wild|whole|main|minor|major|common|modern|human|same|other|own|last|next|full|fair|firm|fresh|kind|real|right|wrong|sure|loose|tight|vast|rude|brave|smart|proud)$/;
  function wordShape(e) {
    var es = String(e.es), e1 = String(e.en || '').toLowerCase().replace(/\([^)]*\)/g, '').split(/[,;]/)[0].trim();
    if (/^(el|la|los|las|un|una)[\s\/]/i.test(es)) return 'n';
    if (/\(question\)|\(conjunction\)|\(relative\)/.test(String(e.en)) || FN_EN.test(e1) && !/^(that|this) (is|was)\b/.test(e1)) return /mente$/.test(es) ? 'adv' : 'fn';
    if (NUM_EN.test(e1) || /^\d/.test(es)) return 'num';
    if (/^(monday|tuesday|wednesday|thursday|friday|saturday|sunday|january|february|march|april|may|june|july|august|september|october|november|december)$/.test(e1)) return 'cal';
    if (/mente$/.test(es) || ADV_EN.test(e1)) return 'adv';
    if (/\s/.test(es)) return 'phr';
    if (/^(to|by|for|with|without|from|of|in|on|at|about|against|between|among|during|since|until|through|towards?|across|along|according to|despite|except|behind|after)$/.test(e1)) return 'prep';
    if (!/\s/.test(e1) && ADJ_EN.test(e1) || /o$/.test(es) || /(a|os|as)$/.test(es) && !/(ión|dad|ma|ía)$/.test(es) && !e.th) return 'adj';
    return 'n0';
  }
  function wordKind(es) {
    if (/^(el|la|los|las|un|una)\s/i.test(es)) return 'n';
    if (/^[^\s]+(ar|er|ir)(se)?$/i.test(es)) return 'v';
    return 'o';
  }
  function owned() {
    var store = srsStore(), now = Date.now(), out = { verbs: [], words: [] };
    var byEs = null;
    Object.keys(store).forEach(function (id) {
      if (!ownedCard(store[id], now)) return;
      var m = /^vt:([^:]+):([^:]+)$/.exec(id);
      if (m) {
        var v = E.verbByInf(m[1]);
        if (v && E.personsFor(m[2]).length && E.conjugate(v, m[2])) out.verbs.push({ v: v, tense: m[2] });
        return;
      }
      m = /^v:(.+):meaning$/.exec(id);
      if (!m) return;
      if (!byEs) {
        byEs = {};
        var vb = index().vocab;
        BANDS.forEach(function (b) { (vb[b] || []).forEach(function (w) { if (w && w.es && w.en && !byEs[w.es]) byEs[w.es] = w; }); });
      }
      var wd = byEs[m[1]];
      if (wd && !/[\[\]*()\/]/.test(wd.es)) out.words.push({ es: wd.es, en: wd.en, kind: wordKind(wd.es) });
    });
    out.count = out.verbs.length + out.words.length;
    return out;
  }
  function formOptions(v, tk, pi, right) {
    var others = [];
    function add(f) { if (f && f !== right && others.indexOf(f) === -1) others.push(f); }
    var persons = E.personsFor(tk), forms = E.conjugate(v, tk);
    E.shuffle(persons.map(function (_, i) { return i; })).forEach(function (i) { if (i !== pi && others.length < 2 && notVos(tk, i)) add(forms[i]); });
    var allowed = window.Profile ? window.Profile.tenses() : [];
    E.shuffle((allowed.length ? allowed : ['presente', 'preterito', 'imperfecto', 'futuro'])).forEach(function (t) {
      if (t === tk || others.length >= 3) return;
      var ps = E.personsFor(t), pj = ps.indexOf(persons[pi]);
      add(pj >= 0 ? (E.conjugate(v, t) || [])[pj] : null);
    });
    E.shuffle(persons.map(function (_, i) { return i; })).forEach(function (i) { if (others.length < 3 && notVos(tk, i)) add(forms[i]); });
    return others.length >= 3 ? E.shuffle([right].concat(others.slice(0, 3))) : null;
  }
  /* One question from an owned() pool; `used` is the round's own list of keys
   * so nothing repeats. Returns null when nothing more can be dealt. */
  function relampagoItem(pool, used, rng) {
    for (var tries = 0; tries < 40; tries++) {
      var wantVerb = pool.verbs.length && (!pool.words.length || rnd(rng) < 0.5);
      if (wantVerb) {
        var o = pick(pool.verbs, rng), persons = E.personsFor(o.tense);
        var pi = Math.floor(rnd(rng) * persons.length), right = E.conjugate(o.v, o.tense)[pi];
        if (persons[pi] === 'vosotros') continue;
        var key = 'f:' + o.v.inf + ':' + o.tense + ':' + pi;
        if (!right || used[key]) continue;
        var opts = formOptions(o.v, o.tense, pi, right);
        if (!opts) continue;
        used[key] = 1;
        return { kind: 'form', key: key, prompt: conjPrompt(o.v, o.tense, pi), hint: o.v.inf,
                 answer: right, options: opts, typeable: true };
      }
      if (!pool.words.length) continue;
      var w = pick(pool.words, rng), wkey = 'w:' + w.es;
      if (used[wkey]) continue;
      var same = pool.words.filter(function (x) { return x.es !== w.es && x.kind === w.kind; });
      if (same.length < 3) same = pool.words.filter(function (x) { return x.es !== w.es; });
      var wrong = [];
      E.shuffle(same.slice()).forEach(function (x) { if (wrong.length < 3 && wrong.indexOf(x.es) === -1) wrong.push(x.es); });
      if (wrong.length < 3) continue;
      used[wkey] = 1;
      return { kind: 'word', key: wkey, prompt: w.en, hint: null, answer: w.es,
               options: E.shuffle([w.es].concat(wrong)), typeable: false };
    }
    return null;
  }

  /* ---- UNO U OTRO, from the contrast store --------------------------------
   * One contrast per deck: the learner picks which, from those whose every
   * side they have met (Contrasts.mixable). Items come from window.CONTRAST_ITEMS
   * and are dealt balanced across the sides, lowest rung first, never twice in
   * a round. Nothing here touches the review schedule.
   *
   * BOTH-RIGHT. The data has no field for an item where either option is fine,
   * so the `why` is read: it must say, in so many words, that both options (or
   * either one) work. The looser reading ("both" anywhere) caught eight items
   * and seven of them were false positives ("Both halves stay true"), so the
   * pattern asks for the verb of acceptance. Today it catches none: the one near miss ("either is
   * fine", on da igual) is about the speaker's preference, not the options. */
  var BOTH_RE = /\b(both|ambas|ambos) (of them |options |forms |versions |ways )?(work|works|are fine|are correct|are right|are possible|are acceptable|fit|fits|sound|sounds|are good|son correctas?|son v[aá]lidas?|sirven|valen)\b|\beither (option|form|word|choice|answer) (works|is fine|is right|is correct)\b|\b(also|too) works\b/i;
  function bothRight(it) {
    return !!(it && it.options && it.options.length === 2 && BOTH_RE.test(String(it.why || '')));
  }
  function unoClean(s) { return String(s || '').replace(/\s*[–—]\s*/g, ', ').replace(/\s+-\s+/g, ', '); }
  function unoShort(title) {
    var t = String(title || '').replace(/\?+\s*$/, '');
    var i = t.indexOf(':');
    if (i !== -1 && t.length - i - 1 <= 40 && t.length - i - 1 > 3) t = t.slice(i + 1).trim();
    return t.replace(/\s+vs\.?\s+/gi, ' or ');
  }
  function unoItems(c) {
    var all = window.CONTRAST_ITEMS || [], out = [];
    for (var i = 0; i < all.length; i++) {
      var it = all[i];
      if ((it.x === c.id || it.x === c.node) && it.d != null && it.options && it.options.length >= 2) out.push(it);
    }
    return out;
  }
  function contrastDecks(known) {
    var C = window.Contrasts;
    if (!C || !C.ready || !C.ready() || !known) return [];
    return C.mixable(known).map(function (c) {
      var n = unoItems(c).length;
      return { id: c.id, label: c.title, short: unoShort(c.title), count: n, decides: c.decides,
               timed: c.decides === 'local' || c.decides === 'synonym' };
    }).filter(function (d) { return d.count > 0; });
  }
  function gapped(it) {
    var g = it.gap;
    if (!g || g.length < 2) return it.es;
    return it.es.slice(0, g[0]) + '___' + it.es.slice(g[1]);
  }
  /* known is optional: given, it also drops items whose g: and x: requires the
   * learner has not met. `used` maps item ids and sentences already dealt. */
  function contrastRound(contrastId, n, rng, used, known) {
    var C = (window.CONTRASTS || []).filter(function (c) { return c.id === contrastId; })[0];
    if (!C) return [];
    used = used || {};
    var pool = unoItems(C).filter(function (it) {
      if (known && !(it.r || []).every(function (id) { return !/^[gx]:/.test(id) || known.has(id); })) return false;
      return !used[it.id] && !used['es:' + it.es];
    });
    var queues = {}, order = [];
    E.shuffle(pool.slice()).forEach(function (it) {
      if (!queues[it.side]) { queues[it.side] = []; order.push(it.side); }
      queues[it.side].push(it);
    });
    order.forEach(function (s) { queues[s].sort(function (a, b) { return a.rung - b.rung; }); });   // stable: ties stay shuffled
    order = E.shuffle(order.slice());
    var out = [], guard = 0;
    while (out.length < n && guard++ < 4000) {
      var progressed = false;
      for (var k = 0; k < order.length && out.length < n; k++) {
        var q = queues[order[k]], it = null;
        while (q.length && !it) { var c = q.shift(); if (!used[c.id] && !used['es:' + c.es]) it = c; }
        if (!it) continue;
        used[it.id] = 1; used['es:' + it.es] = 1;
        var right = it.options[it.answer], opts = E.shuffle(it.options.slice());
        out.push({ id: it.id, es: gapped(it), full: it.es, en: it.en, options: opts,
                   answer: opts.indexOf(right), answerText: right, why: unoClean(it.why),
                   both: bothRight(it), decides: C.decides, side: it.side, rung: it.rung });
        progressed = true;
      }
      if (!progressed) break;
    }
    return out;
  }
  function bothRightCount() {
    return (window.CONTRAST_ITEMS || []).filter(bothRight).length;
  }

  return {
    otherWord: otherWord, keepOk: keepOk, levelGames: levelGames, verbosTenses: verbosTensesFor, knownCounts: knownCounts, phraseAccept: phraseAccept, easyVerb: easyVerb, startVerbs: startVerbs, verbsKnown: verbsKnown,
    draw: draw, next: next, grade: grade, reset: reset, index: index, words: words,
    setFocus: setFocus, weakItem: weakItem, deckItem: deckItem, missDeck: missDeck,
    conjPrompt: conjPrompt, knownCard: knownCard,
    answeredRight: answeredRight, tensesForBand: tensesForBand,
    listenRate: listenRate, bandForLevel: bandForLevel,
    enKey: enKey, altsFor: altsFor,
    irregularIn: irregularIn, irregularVerbList: irregularVerbList, verbSentenceCount: verbSentenceCount,
    wordsToLearn: wordsToLearn, wordCounts: wordCounts, wordTally: wordTally,
    coverage: coverage, phraseCoverage: phraseCoverage, mineReady: mineReady, phraseList: phraseList, grindThemes: grindThemes, grindList: grindList, novice: novice, credited: credited, bandStart: bandStart, tileSpan: tileSpan, placementItems: placementItems, wordTestNext: wordTestNext, wordTestGrade: wordTestGrade, wordTestRight: wordTestRight, wordTestMiss: wordTestMiss, owned: owned, relampagoItem: relampagoItem, OWN_MIN: OWN_MIN,
    gramTiles: GR_TILES, gramHas: grHas, gramAvailable: grAvailable, gramInfo: gramInfo, gramKnown: gramKnown, gramPool: grPool, gramId: grIdOf, slotItem: slotItem, followUp: followUp, isSentence: isSentence, firmCard: firmCard,
    contrastDecks: contrastDecks, contrastRound: contrastRound, bothRight: bothRight, bothRightCount: bothRightCount
  };
})();
