/* ============================================================================
 * GA CORE: the few shared helpers the copied Fluidez modules used to take from
 * the Spanish ENGINE, Checker and Profile. Also the learner's band
 * (`liofa.profile`). No speech, no network.
 * ========================================================================== */
window.GACore = (function () {
  var BANDS = ['A1', 'A2', 'B1', 'B2'];

  function shuffle(a, rng) {
    rng = rng || Math.random;
    a = a.slice();
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(rng() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }
  // lower case, fada gone: for comparing, never for showing
  function deaccent(s) {
    return String(s == null ? '' : s).toLowerCase().replace(/[áéíóú]/g, function (c) {
      return { 'á': 'a', 'é': 'e', 'í': 'i', 'ó': 'o', 'ú': 'u' }[c];
    });
  }
  function bandIndex(b) { var i = BANDS.indexOf(b); return i < 0 ? 0 : i; }

  return { BANDS: BANDS, shuffle: shuffle, deaccent: deaccent, bandIndex: bandIndex };
})();

window.Profile = (function () {
  var KEY = 'liofa.profile';
  var BANDS = window.GACore.BANDS;
  var EN = { A1: 'beginner', A2: 'elementary', B1: 'intermediate', B2: 'upper intermediate' };
  var LABEL = { A1: 'A1 · ' + EN.A1, A2: 'A2 · ' + EN.A2, B1: 'B1 · ' + EN.B1, B2: 'B2 · ' + EN.B2 };
  var mem = null;

  function load() {
    if (mem) return mem;
    try { mem = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { mem = {}; }
    return mem;
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(mem || {})); } catch (e) {} }

  function current() { var b = load().band; return BANDS.indexOf(b) === -1 ? 'A1' : b; }
  function set(b) {
    if (BANDS.indexOf(b) === -1) return;
    load().band = b; save();
  }
  function placed() { return !!load().placed; }
  function markPlaced() { load().placed = true; save(); }
  /* The level a test found: the bands below it count as known (the app's items file). A level chosen by hand credits nothing. */
  function credit() { var b = load().credit; return BANDS.indexOf(b) === -1 ? BANDS[0] : b; }
  function setCredit(b) { load().credit = BANDS.indexOf(b) === -1 ? undefined : b; save(); }
  function all() { return BANDS.map(function (b) { return { name: b, label: LABEL[b], en: EN[b] }; }); }
  function params() { return { cefr: current() }; }
  /* One rule for the app's own words, at every level: English first (the Irish stands beside it where it is
   * a title). term() and UI.t() keep both so that a label always has its Irish in the source. */
  function term(ga, en) { return en; }
  function _reset() { mem = null; }

  return { current: current, set: set, placed: placed, markPlaced: markPlaced, credit: credit, setCredit: setCredit, all: all,
    params: params, term: term, _reset: _reset };
})();
