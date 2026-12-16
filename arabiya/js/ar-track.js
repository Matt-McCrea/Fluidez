/* ============================================================================
 * AR TRACK: one app, two tracks (docs/levantine/PLAN.md, The phone app's role).
 *   lev  Ammani, the spoken Arabic of Amman: Today follows the Levantine desk (desk.lev.prog, data/packs-lev.js), Kalimāt from the
 *        Levantine lexicon, Afʿāl from its conjugator, ʿIbārāt with the Ammani column, Fuṣḥā and Maṣrī beside it. The default for
 *        every learner (Matthew, 15 Dec 2026: Ammani first for all, Standard progress or not).
 *   msa  Standard Arabic, the reading track: everything as it was, chosen in Settings. Standard progress stays exactly as it is.
 * The choice is kept in talaqa.prefs (track), made once on the first open after this file came, and changed in Settings (the page
 * reloads). Storage keys stay talaqa.: the track is in the item ids (w:lev:, p:lev:, g:afal:lev|, sp:<id>:amm), and the few
 * stores that hold one state for the whole app have an Ammani twin, talaqa.lev.<name> (ARTrack.key).
 * Loaded after the data files and before js/ar-items.js: in the Ammani track it puts the Ammani data where the games read it.
 * ========================================================================== */
window.ARTrack = (function () {
  var GC = window.ARCore;
  var NOTE = {
    lev: 'Spoken Arabic as people talk in Amman, with Latin letters beside the script. It follows the Levantine desk.',
    msa: 'Standard Arabic (Fuṣḥā) for reading and writing, the news and signs. It follows the Standard Arabic desk.'
  };
  var NAME = { lev: 'Ammani', msa: 'Standard' };
  function jget(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }
  /* Standard progress from before there were tracks: a word, phrase or sentence met, a place, a level test or a pack. */
  function hasStandard() {
    var s = jget('talaqa.srs'), p = jget('talaqa.profile'), h = jget('talaqa.hoy'), a = jget('talaqa.arcade'), sp = jget('talaqa.speak');
    if (s && typeof s === 'object' && Object.keys(s).some(function (k) { return k !== '__meta'; })) return true;
    if (p && (p.placed || p.band)) return true;
    if (h && typeof h === 'object' && ((h.items && Object.keys(h.items).length) || h.pos || h.place)) return true;
    if (a && a.welcomed) return true;
    return !!(sp && typeof sp === 'object' && Object.keys(sp).length);
  }
  function decide() {
    var t = GC.pref('track', null);
    if (t === 'lev' || t === 'msa') return t;
    t = 'lev';   // Ammani first for everyone; Standard progress is kept and comes back when the learner picks Standard
    GC.setPref('track', t);
    return t;
  }
  var TRACK = decide();
  function lev() { return TRACK === 'lev'; }
  function key(k) { return lev() ? String(k).replace(/^talaqa\./, 'talaqa.lev.') : k; }
  function set(t) {
    if (t !== 'lev' && t !== 'msa' || t === TRACK) return false;
    GC.setPref('track', t);
    try { location.reload(); } catch (e) {}
    return true;
  }

  /* ---- the Ammani verbs as sentences with a gap (the Afʿāl game's rows) ---- */
  var PRON = [['ana', 'أَنا', 'I'], ['inta', 'إِنْتَ', 'you (to a man)'], ['inti', 'إِنْتي', 'you (to a woman)'], ['huwwe', 'هُوِّ', 'he'], ['hiyye', 'هِيِّ', 'she'], ['iḥna', 'إِحْنا', 'we'], ['intu', 'إِنْتو', 'you (to two or more)'], ['humme', 'هُمِّ', 'they']];
  var BIDDI = ['بِدّي', 'بِدَّك', 'بِدِّك', 'بِدُّه', 'بِدّْها', 'بِدْنا', 'بِدّْكُم', 'بِدّْهُم'];
  var IMPQ = [['inta', 'يا خالِد، ___!', 'to a man'], ['inti', 'يا لينا، ___!', 'to a woman'], ['intu', 'يا جَماعة، ___!', 'to two or more']];
  var TENSE = { lpast: ['past', 'past'], lpres: ['pres', 'the b- present'], lsubj: ['subj', 'after biddi'], limp: ['imp', 'order'] };
  var WHY = {
    lpast: 'The past: -t I and you (to a man), -ti you (to a woman), -at she, -na we, -tu you all, -u they.',
    lpres: 'The b- present: ba- I, biti- you and she, bi- he, bini- we; -i for you (to a woman), -u for you all and they.',
    lsubj: 'After biddi the present has no b-: a- I, ti- you and she, yi- he, ni- we.',
    limp: 'An order: the bare present without its prefix; -i to a woman, -u to two or more.'
  };
  function strip(s) { return window.AR && window.AR.strip ? window.AR.strip(s) : String(s); }
  function verbRows(V) {
    var out = [];
    (V || []).forEach(function (v) {
      var gloss = String(v.en || '').replace(/^to /, '').split(/[,;]/)[0];
      Object.keys(TENSE).forEach(function (t) {
        var cells = (v.f && v.f[TENSE[t][0]]) || [], all = [];
        ['past', 'pres', 'subj', 'imp'].forEach(function (k) { ((v.f && v.f[k]) || []).forEach(function (c) { if (c) all.push(c); }); });
        cells.forEach(function (c, i) {
          if (!c) return;
          var p = t === 'limp' ? IMPQ[i] : PRON[i], q, cue;
          if (t === 'limp') { q = p[1]; cue = gloss + ' · order, ' + p[2]; }
          else { q = (t === 'lsubj' ? BIDDI[i] : p[1]) + ' ___'; cue = gloss + ' · ' + TENSE[t][1] + ', ' + p[2]; }
          // the wrong options: the same verb's other forms of this tense, then of the others; never one written the same
          var seen = {}, opts = [c[0]];
          seen[strip(c[0])] = 1;
          cells.concat(all).forEach(function (o) {
            if (!o || opts.length >= 4) return;
            var k = strip(o[0]);
            if (seen[k]) return;
            seen[k] = 1; opts.push(o[0]);
          });
          if (opts.length < 3) return;
          out.push({ k: 'afal', lv: 1, t: t, v: v.v, p: p[0], q: q, a: c[0], tr: c[1], o: opts, x: [], c: cue,
            e: v.tr + ', ' + v.prTr + ' (' + v.en + ')', w: WHY[t], b: v.b || 'A1', i: c[1] + '|' + v.tr });
        });
      });
    });
    return out;
  }

  /* ---- the Ammani data, where the games read it ---- */
  var rows = 0;
  if (lev()) {
    var W = window;
    rows = verbRows(W.AR_LEV_VERBS);
    W.AR_BANK = rows;
    W.AR_WORDS = W.AR_LEV_WORDS || [];
    W.AR_PHRASES = W.AR_LEV_PHRASES || [];
    W.AR_VERBS = W.AR_LEV_VERBS || [];
    W.AR_IRREGULAR = W.AR_LEV_IRREGULAR || {};
    W.AR_CARDS = W.AR_LEV_CARDS || {};
    W.AR_CONVOS = W.AR_LEV_CONVOS || [];    // the Ammani conversations: stretches of the desk's Hear dialogues (tools/lev/build-phone.js)
    var A = {}, k;                          // the letters keep their clips; the Ammani lines add theirs, keyed <line>|amm
    for (k in (W.AR_AUDIO || {})) A[k] = W.AR_AUDIO[k];
    for (k in (W.AR_LEV_AUDIO || {})) A[k] = W.AR_LEV_AUDIO[k];
    W.AR_AUDIO = A;
  }

  return { track: function () { return TRACK; }, lev: lev, key: key, set: set, NOTE: NOTE, NAME: NAME, hasStandard: hasStandard,
    verbRows: verbRows, rowCount: function () { return rows.length || 0; } };
})();
