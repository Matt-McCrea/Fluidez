/* ============================================================================
 * NL CHECK: the logic behind the progress panel and the weekly check (ported from
 * Fluidez js/tensecheck.js). No DOM here: nl-arcade.js draws, this decides.
 *
 *   PROGRESS  how much the shared SRS says you know.
 *   CHECK     once a week: three tapped sentences per UNIT (a verb tense or a
 *             grammar topic), easiest first, no clock and no score, to the end or as far
 *             as the learner likes; then it offers the next card to read.
 *   UNITS     the ladder: ww tenses and the grammar topics of the banks.
 *
 * Storage: vlot.check = { at, res: { unit: status }, snooze }. Answers go to the
 * SRS as ordinary taps.
 * ========================================================================== */
window.NLCheck = (function () {
  var KEY = 'vlot.check';
  var DAY = 86400000;
  var BANDS = window.NLCore.BANDS;
  var STATUS_LABEL = { dominado: 'got it', casi: 'nearly', aprender: 'to learn', sin: 'not tried' };

  /* unit id -> { k: bank kind, t: topic filter or null for the whole kind, card: NL_CARDS key,
   * label: {nl, en} }. The order here is the order of the ladder inside a band. */
  var UNITS = [
    { id: 'ott', k: 'ww', t: 'ott', card: 'ott', label: { nl: 'Tegenwoordige tijd', en: 'Present' } },
    { id: 'ovt', k: 'ww', t: 'ovt', card: 'ovt', label: { nl: 'Verleden tijd', en: 'Simple past' } },
    { id: 'vtt', k: 'ww', t: 'vtt', card: 'vtt', label: { nl: 'Voltooide tijd', en: 'Perfect' } },
    { id: 'hz', k: 'ww', t: 'hz', card: 'hz', label: { nl: 'Hebben of zijn', en: 'Have or be' } },
    { id: 'toek', k: 'ww', t: 'toek', card: 'toek', label: { nl: 'Toekomende tijd', en: 'Future' } },
    { id: 'cond', k: 'ww', t: 'cond', card: 'cond', label: { nl: 'Voorwaardelijke wijs', en: 'Would' } },
    { id: 'imp', k: 'ww', t: 'imp', card: 'imp', label: { nl: 'Gebiedende wijs', en: 'Imperative' } },
    { id: 'dehet:art', k: 'dehet', t: 'art', card: 'dehet', label: { nl: 'De of het', en: 'de or het' } },
    { id: 'dehet:dem', k: 'dehet', t: 'dem', card: 'dehet', label: { nl: 'Deze, dit, die, dat', en: 'this and that' } },
    { id: 'dehet:adj', k: 'dehet', t: 'adj', card: 'adj', label: { nl: 'Het grote huis', en: 'Adjective endings' } },
    { id: 'dehet:rel', k: 'dehet', t: 'rel', card: 'dehet', label: { nl: 'Die of dat', en: 'Relative die or dat' } },
    { id: 'dehet:bez', k: 'dehet', t: 'bez', card: 'pron', label: { nl: 'Mijn, zijn, haar, hun', en: 'Possessives' } },
    { id: 'volg:inv', k: 'volg', t: 'inv', card: 'volgorde', label: { nl: 'Werkwoord op plaats twee', en: 'Verb second' } },
    { id: 'volg:bijzin', k: 'volg', t: 'bijzin', card: 'bijzin', label: { nl: 'Werkwoord achteraan', en: 'Verb last (dat, omdat)' } },
    { id: 'volg:scheid', k: 'volg', t: 'scheid', card: 'scheid', label: { nl: 'Scheidbare werkwoorden', en: 'Separable verbs' } },
    { id: 'volg:vraag', k: 'volg', t: 'vraag', card: 'volgorde', label: { nl: 'Vragen', en: 'Questions' } },
    { id: 'volg:te', k: 'volg', t: 'te', card: 'te', label: { nl: 'Te en om te', en: 'te and om te' } },
    { id: 'volg:cluster', k: 'volg', t: 'cluster', card: 'bijzin', label: { nl: 'Werkwoordgroepen', en: 'Verb groups' } },
    { id: 'geen:geen', k: 'geen', t: 'geen', card: 'geen', label: { nl: 'Geen', en: 'geen before a noun' } },
    { id: 'geen:niet', k: 'geen', t: 'niet', card: 'geen', label: { nl: 'Niet', en: 'niet' } },
    { id: 'geen:pos', k: 'geen', t: 'pos', card: 'geen', label: { nl: 'Waar staat niet?', en: 'Where niet goes' } },
    { id: 'geen:neg', k: 'geen', t: 'neg', card: 'geen', label: { nl: 'Nooit, niemand, niets', en: 'Never, nobody, nothing' } },
    { id: 'geen:meer', k: 'geen', t: 'meer', card: 'geen', label: { nl: 'Niet meer, nog niet', en: 'No more, not yet' } },
    { id: 'mv:pl', k: 'mv', t: 'pl', card: 'mv', label: { nl: 'Meervoud', en: 'Plurals' } },
    { id: 'mv:dim', k: 'mv', t: 'dim', card: 'dim', label: { nl: 'Verkleinwoorden', en: 'Diminutives (-je)' } },
    { id: 'mv:dimpl', k: 'mv', t: 'dimpl', card: 'dim', label: { nl: 'Verkleinwoord, meervoud', en: 'Diminutive plurals' } },
    { id: 'er:ref', k: 'er', t: 'ref', card: 'ref', label: { nl: 'Hij, het, ze', en: 'it and they for things' } },
    { id: 'er:dd', k: 'er', t: 'dd', card: 'ref', label: { nl: 'Die of dat', en: 'that one: die or dat' } },
    { id: 'er:pers', k: 'er', t: 'pers', card: 'pron', label: { nl: 'Hem, haar, hen, hun', en: 'him, her, them' } },
    { id: 'er:ons', k: 'er', t: 'ons', card: 'pron', label: { nl: 'Ons of onze', en: 'our: ons or onze' } },
    { id: 'er:er', k: 'er', t: 'er', card: 'er', label: { nl: 'Het woordje er', en: 'The little word er' } },
    { id: 'er:prep', k: 'er', t: 'prep', card: 'er', label: { nl: 'Ermee, erover, erop', en: 'er plus a preposition' } },
    { id: 'verg:comp', k: 'verg', t: 'comp', card: 'verg', label: { nl: 'Groter dan', en: 'Bigger than' } },
    { id: 'verg:dan', k: 'verg', t: 'dan', card: 'verg', label: { nl: 'Dan of als', en: 'than or as' } },
    { id: 'verg:sup', k: 'verg', t: 'sup', card: 'verg', label: { nl: 'Het grootst', en: 'The biggest' } },
    { id: 'verg:irr', k: 'verg', t: 'irr', card: 'verg', label: { nl: 'Beter, meer, liever', en: 'better, more, rather' } }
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
  function GI() { return window.NLItems; }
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

  var GAME_KEYS = ['speel', 'ww', 'woorden', 'zinnen', 'dehet', 'volg', 'geen', 'mv', 'er', 'verg'];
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
    try { var r = JSON.parse(localStorage.getItem('vlot.recent')); return Array.isArray(r) ? r : []; } catch (e) { return []; }
  }
  /* Three items for a unit: at or below its usual band first, none dealt lately,
   * different verbs for ww. Short of that it widens rather than testing with fewer. */
  function pickItems(u, rng, n) {
    rng = rng || Math.random; n = n || 3;
    var all = unitRows(u);
    if (!all.length) return [];
    var recent = recentQs(), ub = Math.max(unitBand(u), playerIx());
    function shuffle(a) { return window.NLCore.shuffle(a, rng); }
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
      return { right: ok, answer: g.a, why: g.w || null, whyNl: g.wn || null, peek: g.e || null };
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
   * item, and a unit's items are graded under NLItems.gapId(row)) and the last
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
