/* ============================================================================
 * FR CHECK: the logic behind the progress panel and the weekly check (ported from
 * Fluidez js/tensecheck.js). No DOM here: fr-arcade.js draws, this decides.
 *
 *   PROGRESS  how much the shared SRS says you know.
 *   CHECK     once a week: three tapped sentences per UNIT (a verb tense or a
 *             grammar topic), easiest first, no clock and no score, to the end or as far
 *             as the learner likes; then it offers the next card to read.
 *   UNITS     the ladder: vb tenses and the grammar topics of the banks.
 *
 * Storage: couramment.check = { at, res: { unit: status }, snooze }. Answers go to the
 * SRS as ordinary taps.
 * ========================================================================== */
window.FRCheck = (function () {
  var KEY = 'couramment.check';
  var DAY = 86400000;
  var BANDS = window.FRCore.BANDS;
  var STATUS_LABEL = { dominado: 'got it', casi: 'nearly', aprender: 'to learn', sin: 'not tried' };

  /* unit id -> { k: bank kind, t: topic filter or null for the whole kind, card: FR_CARDS key,
   * label: {fr, en} }. The order here is the order of the ladder inside a band. */
  var UNITS = [
    { id: 'pres', k: 'vb', t: 'pres', card: 'pres', label: { fr: 'Présent', en: 'Present' } },
    { id: 'imp', k: 'vb', t: 'imp', card: 'imp', label: { fr: 'Imparfait', en: 'Imperfect' } },
    { id: 'pc', k: 'vb', t: 'pc', card: 'pc', label: { fr: 'Passé composé', en: 'Perfect' } },
    { id: 'ae', k: 'vb', t: 'ae', card: 'ae', label: { fr: 'Avoir ou être', en: 'Have or be' } },
    { id: 'fp', k: 'vb', t: 'fp', card: 'fp', label: { fr: 'Futur proche', en: 'Going to' } },
    { id: 'fut', k: 'vb', t: 'fut', card: 'fut', label: { fr: 'Futur', en: 'Future' } },
    { id: 'cond', k: 'vb', t: 'cond', card: 'cond', label: { fr: 'Conditionnel', en: 'Would' } },
    { id: 'imper', k: 'vb', t: 'imper', card: 'imper', label: { fr: 'Impératif', en: 'Imperative' } },
    { id: 'pqp', k: 'vb', t: 'pqp', card: 'pqp', label: { fr: 'Plus-que-parfait', en: 'Pluperfect' } },
    { id: 'subj', k: 'vb', t: 'subj', card: 'subj', label: { fr: 'Subjonctif', en: 'Subjunctive' } },
    { id: 'genre:art', k: 'genre', t: 'art', card: 'genre', label: { fr: 'Le, la, les, un, une', en: 'the and a' } },
    { id: 'genre:part', k: 'genre', t: 'part', card: 'partitif', label: { fr: 'Du, de la, des', en: 'some' } },
    { id: 'genre:contr', k: 'genre', t: 'contr', card: 'partitif', label: { fr: 'Au, aux, du, des', en: 'à and de with le' } },
    { id: 'genre:adj', k: 'genre', t: 'adj', card: 'adj', label: { fr: 'Accord de l\'adjectif', en: 'Adjective agreement' } },
    { id: 'genre:dem', k: 'genre', t: 'dem', card: 'genre', label: { fr: 'Ce, cet, cette, ces', en: 'this and that' } },
    { id: 'genre:poss', k: 'genre', t: 'poss', card: 'genre', label: { fr: 'Mon, ma, mes', en: 'my, your, his' } },
    { id: 'pron:cod', k: 'pron', t: 'cod', card: 'pronoms', label: { fr: 'Le, la, les, l\'', en: 'Direct object pronouns' } },
    { id: 'pron:coi', k: 'pron', t: 'coi', card: 'pronoms', label: { fr: 'Lui, leur', en: 'Indirect object pronouns' } },
    { id: 'pron:y', k: 'pron', t: 'y', card: 'y-en', label: { fr: 'Y', en: 'y: there' } },
    { id: 'pron:en', k: 'pron', t: 'en', card: 'y-en', label: { fr: 'En', en: 'en: of it, some' } },
    { id: 'pron:ordre', k: 'pron', t: 'ordre', card: 'pronoms', label: { fr: 'L\'ordre des pronoms', en: 'Pronoun order' } },
    { id: 'pron:ton', k: 'pron', t: 'ton', card: 'pronoms', label: { fr: 'Moi, toi, lui, eux', en: 'Stressed pronouns' } },
    { id: 'pron:rel', k: 'pron', t: 'rel', card: 'pronoms', label: { fr: 'Qui, que, dont, où', en: 'Relative pronouns' } },
    { id: 'neg:pas', k: 'neg', t: 'pas', card: 'negation', label: { fr: 'Ne ... pas', en: 'ne ... pas' } },
    { id: 'neg:pasde', k: 'neg', t: 'pasde', card: 'negation', label: { fr: 'Pas de', en: 'pas de after a negative' } },
    { id: 'neg:autres', k: 'neg', t: 'autres', card: 'negation', label: { fr: 'Jamais, plus, rien, personne', en: 'Never, no more, nothing, nobody' } },
    { id: 'neg:que', k: 'neg', t: 'que', card: 'negation', label: { fr: 'Ne ... que', en: 'only' } },
    { id: 'prep:lieu', k: 'prep', t: 'lieu', card: 'prepositions', label: { fr: 'À, en, au, chez', en: 'Places' } },
    { id: 'prep:verbe', k: 'prep', t: 'verbe', card: 'prepositions', label: { fr: 'Verbes + à ou de', en: 'Verbs with à or de' } },
    { id: 'prep:temps', k: 'prep', t: 'temps', card: 'prepositions', label: { fr: 'Depuis, pendant, il y a', en: 'Time' } },
    { id: 'prep:moyen', k: 'prep', t: 'moyen', card: 'prepositions', label: { fr: 'En voiture, à pied', en: 'How you travel' } },
    { id: 'ques:esk', k: 'ques', t: 'esk', card: 'questions', label: { fr: 'Est-ce que, qu\'est-ce que', en: 'Asking with est-ce que' } },
    { id: 'ques:inv', k: 'ques', t: 'inv', card: 'questions', label: { fr: 'Parlez-vous ?', en: 'Asking by inversion' } },
    { id: 'ques:quel', k: 'ques', t: 'quel', card: 'questions', label: { fr: 'Quel, quelle, lequel', en: 'Which and what' } },
    { id: 'ques:mots', k: 'ques', t: 'mots', card: 'questions', label: { fr: 'Où, quand, comment, qui', en: 'Question words' } },
    { id: 'ques:relatif', k: 'ques', t: 'relatif', card: 'questions', label: { fr: 'Qui, que, dont, où', en: 'Joining with who, which, whose' } },
    { id: 'comp:degre', k: 'comp', t: 'degre', card: 'comparer', label: { fr: 'Plus, moins, aussi, autant', en: 'More, less, as much' } },
    { id: 'comp:accord', k: 'comp', t: 'accord', card: 'comparer', label: { fr: 'Plus grand, plus grande', en: 'Agreeing after plus' } },
    { id: 'comp:bon', k: 'comp', t: 'bon', card: 'comparer', label: { fr: 'Meilleur ou mieux', en: 'Better' } },
    { id: 'comp:sup', k: 'comp', t: 'sup', card: 'comparer', label: { fr: 'Le plus, la plus, le moins', en: 'The most, the least' } }
  ];
  function ladderUnits() { return UNITS; }
  function unitById(id) { return UNITS.filter(function (u) { return u.id === id; })[0] || null; }
  // a card key for any (kind, topic) pair, for the "read the card" link on a practice round
  function cardFor(kind, t) {
    for (var i = 0; i < UNITS.length; i++) if (UNITS[i].k === kind && (UNITS[i].t === t || t == null)) return UNITS[i].card;
    return null;
  }

  function now() { return Date.now(); }
  function load() { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } }
  function save(o) { try { localStorage.setItem(KEY, JSON.stringify(o)); } catch (e) {} }
  function GI() { return window.FRItems; }
  function bandIx(b) { var i = BANDS.indexOf(b); return i < 0 ? 0 : i; }
  function playerIx() { return bandIx(window.Profile ? window.Profile.current() : 'A1'); }

  function unitRows(u) {
    return GI().bank(u.k).filter(function (g) { return u.t == null || g.t === u.t; });
  }
  function unitBand(u) {
    var rows = unitRows(u), best = null;
    rows.forEach(function (g) { var i = bandIx(g.b); if (best === null || i < best) best = i; });
    return best === null ? 0 : best;
  }

  /* The ladder for this learner: units with at least three sentences, easiest band
   * first (stable inside a band), and none above the learner's band.
   * opts.all keeps every band. */
  function ladder(opts) {
    var cap = playerIx();
    var out = UNITS.filter(function (u) { return unitRows(u).length >= 3; })
      .map(function (u, i) { return { u: u, b: unitBand(u), i: i }; })
      .filter(function (x) { return (opts && opts.all) || x.b <= cap; });
    out.sort(function (a, b) { return a.b - b.b || a.i - b.i; });
    return out.map(function (x) { return x.u; });
  }

  // ---- progress ---------------------------------------------------------------
  function statuses() {
    var r = load().res || {}, out = {};
    UNITS.forEach(function (u) { out[u.id] = r[u.id] || 'sin'; });
    return out;
  }
  function lastCheckAt() { return load().at || 0; }
  function progress() {
    return { words: GI().coverage(null), phrases: GI().phraseCoverage(), verbs: GI().verbsKnown(), units: statuses() };
  }

  var GAME_KEYS = ['jouer', 'vb', 'mots', 'phrases', 'genre', 'pron', 'neg', 'prep', 'ques', 'comp'];
  function playedRounds() {
    var GS = window.GameScore, n = 0;
    if (!GS || !GS.stats) return 0;
    GAME_KEYS.forEach(function (k) {
      [k, k + ':t', k + ':c'].forEach(function (key) { try { n += (GS.stats(key).plays || 0); } catch (e) {} });
    });
    return n;
  }
  /* How many questions have been answered in the games: the check waits for fifty. */
  var ENOUGH = 50;
  function answered() {
    var GS = window.GameScore, n = 0;
    if (!GS || !GS.stats) return 0;
    GAME_KEYS.forEach(function (k) {
      [k, k + ':t', k + ':c'].forEach(function (key) { try { n += (GS.stats(key).seen || 0); } catch (e) {} });
    });
    return n;
  }
  /* Fifty answers in the games, and 7+ days since the last check (or never checked); "Later"
   * holds it back a day. `at` lets a test pass the clock. */
  function due(at) {
    var t = at == null ? now() : at, s = load();
    if (!ladder().length) return false;
    if (s.snooze && t < s.snooze) return false;
    if (answered() < ENOUGH) return false;
    return !s.at || t - s.at >= 7 * DAY;
  }
  function snooze(at) { var s = load(); s.snooze = (at == null ? now() : at) + DAY; save(s); }

  // ---- grading a unit ------------------------------------------------------------
  function statusOf(right, n) {
    var miss = n - right;
    return miss <= 0 ? 'dominado' : miss === 1 ? 'casi' : 'aprender';
  }
  function recentQs() {
    try { var r = JSON.parse(localStorage.getItem('couramment.recent')); return Array.isArray(r) ? r : []; } catch (e) { return []; }
  }
  /* Three items for a unit: at or below its usual band first, none dealt lately,
   * different verbs for vb. Short of that it widens rather than testing with fewer. */
  function pickItems(u, rng, n) {
    rng = rng || Math.random; n = n || 3;
    var all = unitRows(u);
    if (!all.length) return [];
    var recent = recentQs(), ub = Math.max(unitBand(u), playerIx());
    function shuffle(a) { return window.FRCore.shuffle(a, rng); }
    var tiers = [
      all.filter(function (x) { return bandIx(x.b) <= ub && recent.indexOf(x.q) === -1; }),
      all.filter(function (x) { return recent.indexOf(x.q) === -1; }),
      all
    ];
    var out = [], seen = {};
    function key(x) { return x.v || x.q; }
    tiers.forEach(function (tier) {
      shuffle(tier).forEach(function (x) {
        if (out.length >= n || seen[key(x)] || out.indexOf(x) !== -1) return;
        seen[key(x)] = 1; out.push(x);
      });
    });
    tiers.forEach(function (tier) {
      shuffle(tier).forEach(function (x) { if (out.length < n && out.indexOf(x) === -1) out.push(x); });
    });
    return out;
  }
  function gradeSrs(g, right) {
    var S = window.SRS, id = GI().gapId(g);
    if (!S) return;
    try { S.enrol(id); if (right) S.grade(id, true); } catch (e) {}
  }

  /* ---- the session ------------------------------------------------------------------
   * s.item() is the current bank row, s.answer(choice) grades it, s.next() moves
   * on; when a unit's items are done its status is recorded, and the run ends at
   * the end of the ladder, or where the learner stops it. */
  function session(rng, opts) {
    opts = opts || {};
    // the learner's own level by default; opts.all is the optional run through everything
    var lad = opts.ladder || ladder(opts.all ? { all: true } : null);
    var s = { res: {}, score: {}, done: false, stopped: false, allRun: !!opts.all }, ti = -1, items = [], ii = 0, right = 0, answered = null;

    function startUnit() {
      while (++ti < lad.length) {
        items = pickItems(lad[ti], rng, 3);
        if (items.length) { ii = 0; right = 0; return true; }
      }
      return false;
    }
    function finish() {
      s.done = true; s.at = opts.at == null ? now() : opts.at;
      var st = load();
      // units this run did not reach keep what an earlier check found
      var old = st.res || {};
      st.at = s.at; st.res = {};
      UNITS.forEach(function (u) { var v = s.res[u.id] || old[u.id]; if (v) st.res[u.id] = v; });
      s.all = st.res;
      st.snooze = 0;
      save(st);
      s.suggested = suggestBand(st.res);          // over every band, so untried units above hold it back
      s.nextUnit = nextUnit(st.res, ladder({ all: true }));   // may point past the learner's band
    }
    s.unit = function () { return lad[ti] || null; };
    s.index = function () { return ii; };
    s.count = function () { return items.length; };
    s.step = function () { return ti; };
    s.steps = function () { return lad.length; };
    s.item = function () { return s.done ? null : items[ii] || null; };
    s.answer = function (choice) {
      var g = items[ii];
      if (!g || answered !== null) return null;
      var ok = String(choice) === g.a || (g.x || []).indexOf(String(choice)) !== -1;
      answered = ok;
      if (ok) right++;
      gradeSrs(g, ok);
      return { right: ok, answer: g.a, why: g.w || null, whyFr: g.wf || null, peek: g.e || null };
    };
    s.next = function () {
      if (s.done || answered === null) return s.done;
      answered = null; ii++;
      if (ii < items.length) return false;
      closeUnit();
      if (!startUnit()) { finish(); return true; }
      return false;
    };
    function closeUnit() {
      var u = lad[ti], n = ii;
      if (!u || !n) return;
      s.res[u.id] = statusOf(right, n); s.score[u.id] = right + '/' + n;
    }
    /* The learner ends the check when they like: what was answered counts, a unit with at least two answers too. */
    s.stop = function () {
      if (s.done) return;
      if (answered !== null) { answered = null; ii++; }
      if (ii >= 2) closeUnit();
      s.stopped = true; s.stopAt = lad[ti] ? lad[ti].id : null;
      finish();
    };
    if (!startUnit()) finish();
    return s;
  }

  /* ---- moving up on its own ----------------------------------------------------
   * A learner moves up a band once every unit with sentences at their band has
   * NEED right answers on those sentences (rounds and checks alike: the SRS keeps reps and lapses per
   * item, and a unit's items are graded under FRItems.gapId(row)) and the last
   * check did not find one of them weak. "Stay" holds them for a week. */
  var NEED = 100;
  function srsStore() {
    var k = window.SRS && window.SRS.KEY;
    try { return (k && JSON.parse(localStorage.getItem(k))) || {}; } catch (e) { return {}; }
  }
  /* Right answers in a unit, counting only its rows at band index bi (all rows
   * when bi is null). Units spread over every band, so a level is measured on
   * its own sentences, not on a unit's easiest ones. */
  function rowsAt(u, bi) {
    return unitRows(u).filter(function (g) { return bi == null || bandIx(g.b) === bi; });
  }
  function correctIn(u, bi) {
    var s = srsStore(), n = 0;
    rowsAt(u, bi).forEach(function (g) {
      var c = s[GI().gapId(g)];
      if (c) n += Math.max(0, (c.reps || 0) - (c.lapses || 0));
    });
    return n;
  }
  /* The units a band is measured on: those with three or more rows at it. */
  function newUnitsOf(band) {
    var i = BANDS.indexOf(band);
    return i < 0 ? [] : UNITS.filter(function (u) { return rowsAt(u, i).length >= 3; });
  }
  /* What a unit needs at a band: NEED, or three right per row when it has few. */
  function needFor(u, bi) { return Math.min(NEED, 3 * rowsAt(u, bi).length); }
  /* The band to move up to now, or null. `at` lets a test pass the clock. */
  function moveUp(at) {
    var t = at == null ? now() : at;
    var cur = window.Profile ? window.Profile.current() : 'A1', i = BANDS.indexOf(cur);
    if (i < 0 || i >= BANDS.length - 1 || !GI()) return null;
    var st = load();
    if (st.hold && st.hold.band === cur && t < st.hold.until) return null;
    var res = st.res || {}, us = newUnitsOf(cur);
    if (!us.length) return null;                       // nothing to measure: never move up on it
    var ok = us.every(function (u) { return correctIn(u, i) >= needFor(u, i) && res[u.id] !== 'aprender'; });
    return ok ? BANDS[i + 1] : null;
  }
  function hold(band, at) {
    var st = load(); st.hold = { band: band, until: (at == null ? now() : at) + 7 * DAY }; save(st);
  }

  /* The highest band whose units (cumulative, those on the ladder) are all dominado or casi. */
  function suggestBand(res, lad) {
    lad = lad || ladder({ all: true });
    var best = 'A1';
    for (var i = 0; i < BANDS.length; i++) {
      var ok = lad.every(function (u) {
        return unitBand(u) > i || res[u.id] === 'dominado' || res[u.id] === 'casi';
      });
      if (!ok) break;
      best = BANDS[i];
    }
    return best;
  }
  /* The first unit to learn: por aprender, else (after a stop) not tried. */
  function nextUnit(res, lad) {
    lad = lad || ladder();
    var i;
    for (i = 0; i < lad.length; i++) if (res[lad[i].id] === 'aprender') return lad[i];
    for (i = 0; i < lad.length; i++) if (!res[lad[i].id] || res[lad[i].id] === 'sin') return lad[i];
    return null;
  }

  return {
    KEY: KEY, UNITS: UNITS, BANDS: BANDS, STATUS_LABEL: STATUS_LABEL, GAME_KEYS: GAME_KEYS,
    ladderUnits: ladderUnits, unitById: unitById, cardFor: cardFor, ladder: ladder, unitBand: unitBand,
    progress: progress, statuses: statuses, lastCheckAt: lastCheckAt, playedRounds: playedRounds, answered: answered, ENOUGH: ENOUGH,
    due: due, snooze: snooze, statusOf: statusOf, pickItems: pickItems, session: session,
    suggestBand: suggestBand, nextUnit: nextUnit,
    NEED: NEED, correctIn: correctIn, newUnitsOf: newUnitsOf, moveUp: moveUp, hold: hold, needFor: needFor
  };
})();
