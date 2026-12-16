/* ============================================================================
 * AR ITEMS: the item source for the round engine (js/gameround.js).
 *
 * Kinds: afal, harakat, jidhr, jumu, damair, mutabaqa (the GAP banks, one array
 * window.AR_BANK filtered by k), kalimat (the word grind over window.AR_WORDS),
 * ibarat (window.AR_PHRASES, in a chosen variety), imir (the mix). The rule that
 * runs through all of them: TAP FIRST, TYPE ONCE KNOWN. An item answered right
 * once (and not missed since) comes back typed; the English is the prompt or one
 * tap away and the Arabic is always what is asked for.
 *
 * Every item carries its Arabic fully vowelled, plus `level` (how much of that
 * the screen shows, from ARCore) and the clip it plays (`say`, `promptSay`).
 * Banks may be empty or missing: every function degrades to null / 0.
 *
 * The Ammani track (js/ar-track.js) puts its own data in the same globals; here its ids carry the track (w:lev:, p:lev:,
 * g:afal:lev|), its phrases are asked in amm (Ammani), msa or egy, its lines carry their Latin (tr), and what is typed is checked
 * by the Levantine desk's rules (js/lev-check.js): Arabic or Latin letters.
 * ========================================================================== */
window.ARItems = (function () {
  var AR = window.AR, GC = window.ARCore;
  var BANDS = GC.BANDS;
  var GAP_KINDS = ['afal', 'harakat', 'jidhr', 'jumu', 'damair', 'mutabaqa'];
  var GRAMMAR_KINDS = ['harakat', 'jidhr', 'jumu', 'damair', 'mutabaqa'];
  var LEV = !!(window.ARTrack && window.ARTrack.lev());
  var VARIETIES = LEV ? ['amm', 'msa', 'egy'] : ['msa', 'lev', 'egy'];
  var PRES = LEV ? 'lpres' : 'mudari';                // the present a learner starts with
  var RECENT_KEY = LEV ? 'talaqa.lev.recent' : 'talaqa.recent', RECENT_KEEP = 80;
  var WID = LEV ? 'w:lev:' : 'w:', PID = LEV ? 'p:lev:' : 'p:';
  function levGrade(input, x, alts, trs) {
    // without the checker (js/lev-check.js not loaded) a right answer in Arabic letters must still count, not every answer be wrong
    if (!window.LevCheck) return AR.check(input, [x].concat(alts || []));
    var r = window.LevCheck.grade(input, { x: x, alts: alts, tr: trs });
    return r && r.ok ? 'good' : 'wrong';
  }

  function rnd(rng) { return (rng || Math.random)(); }
  function pick(arr, rng) { return arr && arr.length ? arr[Math.floor(rnd(rng) * arr.length)] : null; }
  function shuffle(a, rng) { return GC.shuffle(a, rng); }
  function bandIx(b) { var i = BANDS.indexOf(b); return i < 0 ? 0 : i; }
  function playerBand() { return (window.Profile && window.Profile.current && window.Profile.current()) || 'A1'; }
  function stateOf(id) { return window.SRS && window.SRS.state ? window.SRS.state(id) : null; }
  function today() { return window.SRS && window.SRS.today ? window.SRS.today() : Math.floor(Date.now() / 864e5); }
  function thousands(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' '); }
  function same(a, b) { return AR.strip(a) === AR.strip(b); }

  /* KNOWN: learnt for good, or answered right and not missed since. NOT reps > 0:
   * the SRS counts every review in reps, wrong ones too. */
  function knownCard(c) {
    return !!(c && typeof c === 'object' && (c.learnt || (c.passed && !(c.consecMiss > 0))));
  }
  /* What the progress counts call known: right on a second day, or typed right at first sight, or the word test
   * (learnt). One right tap is not yet known. Records from before r1 was kept (js/srs.js) count as they did. */
  function firmCard(c) { return knownCard(c) && !!(c.learnt || c.r2 || c.r1 == null); }
  /* A level test that was passed credits the bands below (Profile.credit): their words and phrases count as known and are not
   * asked, unless they are missed somewhere. Nothing is written to the memory: learnt stays what was earned. */
  function creditIx() { return window.Profile && window.Profile.credit ? bandIx(window.Profile.credit()) : 0; }
  function credited(e, c) { return bandIx(e.b) < creditIx() && !(c && c.consecMiss > 0); }
  function knownEntry(e) { var c = stateOf(e.id); return firmCard(c) || credited(e, c); }
  // a learner at the very start (shared/round.js): Play and Verbs hold only the present for them
  function novice() {
    if (!window.Round || playerBand() !== 'A1') return false;
    var n = 0;
    wordList().list.forEach(function (e) { if (knownEntry(e)) n++; });
    return window.Round.novice('A1', n);
  }
  function capOf(opts, rows) {
    var lo = 9;
    rows.forEach(function (g) { lo = Math.min(lo, bandIx(g.b)); });
    if (lo === 9) lo = 0;
    return window.Round ? window.Round.cap(opts && opts.flow, bandIx(playerBand()), lo) : Math.max(lo, bandIx(playerBand())) + 1;
  }
  /* WHERE THE DESK TEACHES IT: a tense, or a whole game, is not dealt unasked (and the game does not stand on the home) before
   * the learner's place has reached it (Round.past). Chosen by hand it always is. VERB_FROM: the verbs of the very start. */
  var TENSE_FROM = { mudari: 'A1 5.1', la: 'A1 5.2', mustaqbal: 'A1 8.3', lan: 'A1 8.3', madi: 'A1 10.1', kana: 'A1 10.2', lam: 'A1 11.1', amr: 'A1 12.1', majhul: 'A2',
    lpres: 'A1 5.1', limp: 'A1 6.2', lsubj: 'A1 9.1', lpast: 'A1 10.1' };     // the Ammani tenses, where the Levantine desk teaches them
  var GAME_FROM = { harakat: 'A1 1.3', mutabaqa: 'A1 2.2', damair: 'A1 4.1', jidhr: 'A1 7.3', jumu: 'A1 9.1' };
  var VERB_FROM = { '': 'A1 5.1' };
  function reached(from) { return !window.Round || window.Round.past(from, playerBand()); }
  function taughtRow() {                         // one look at the place for each tense or game, not for each sentence
    var m = {};
    return function (g) { var f = (g.k === 'afal' ? TENSE_FROM[g.t] : GAME_FROM[g.k]) || ''; return f in m ? m[f] : (m[f] = reached(f)); };
  }
  function easyVerb(g) {
    if (g.t !== PRES || g.b !== 'A1' || !presentForms(g)) return false;
    if (VERB_FROM[g.v]) return reached(VERB_FROM[g.v]);
    return reached(VERB_FROM['']) && !isIrr(g);
  }
  /* At A1 the wrong forms of a verb in the present are the same verb's other forms of the present, not tenses never met. */
  var FORMS = null, FORMS_N = -1;
  function formsOf(v) {
    var all = bank('afal');
    if (!FORMS || FORMS_N !== all.length) {
      FORMS = {}; FORMS_N = all.length;
      all.forEach(function (r) { if (r.t === PRES) (FORMS[r.v] = FORMS[r.v] || []).push(r); });
    }
    return FORMS[v] || [];
  }
  function presentForms(g) {
    // a form that began its sentence has a capital there: here it has the case of this answer
    var low = function (t) { return String(t).charAt(0).toLowerCase() + String(t).slice(1); }, up = g.a !== low(g.a), like = function (t) { t = low(t); return up ? t.charAt(0).toUpperCase() + t.slice(1) : t; };
    var not = [g.a].concat(g.x || []).map(like), out = [];
    formsOf(g.v).forEach(function (r) {
      var f = like(r.a);
      if (not.indexOf(f) === -1 && out.indexOf(f) === -1 && (r.x || []).map(like).indexOf(like(g.a)) === -1) out.push(f);
    });
    return out.length >= 2 ? [g.a].concat(shuffle(out).slice(0, 3)) : null;
  }
  function answeredRight(id) { return id ? knownCard(stateOf(id)) : false; }

  // ---- the banks ---------------------------------------------------------------
  var BANK = null, BANK_N = -1, WL = null, WL_KEY = null, PL = null, PL_KEY = null;
  function bankIndex() {
    var all = window.AR_BANK || [];
    if (BANK && BANK_N === all.length) return BANK;
    BANK = { by: {}, byId: {} };
    all.forEach(function (g) {
      if (!g || !g.k || !g.q || !g.a || !g.o || g.o.length < 2) return;
      var id = gapId(g);
      BANK.byId[id] = g;
      (BANK.by[g.k] = BANK.by[g.k] || []).push(g);
    });
    BANK_N = all.length;
    return BANK;
  }
  /* Two items can share a sentence (a bare gap, "this is ..."): the later ones carry i, their
   * answer, so each has its own card and its own place in the recent list. */
  function gapKey(g) { return (g.lv ? 'lev|' : '') + (g.i ? g.q + '|' + g.i : g.q); }
  function gapId(g) { return 'g:' + g.k + ':' + gapKey(g); }
  function bank(kind) { return bankIndex().by[kind] || []; }

  function bankCount(kind) {
    if (kind === 'kalimat') return wordList().list.length;
    if (kind === 'ibarat') return phraseList().list.length;
    if (kind === 'huruf') return (window.AR_LETTERS || []).length;
    if (kind === 'imir') return GAP_KINDS.reduce(function (n, k) { return n + bank(k).length; }, 0) +
      wordList().list.length + phraseList().list.length;
    return bank(kind).length;
  }
  function reset() { BANK = null; BANK_N = -1; SPAN_N = -1; WL = null; PL = null; recentMem = null; }

  // ---- recent memory -----------------------------------------------------------
  var recentMem = null;
  function recent() {
    if (recentMem) return recentMem;
    try { var r = JSON.parse(localStorage.getItem(RECENT_KEY)); recentMem = Array.isArray(r) ? r : []; } catch (e) { recentMem = []; }
    return recentMem;
  }
  function remember(q) {
    var r = recent().slice();
    r.push(q);
    if (r.length > RECENT_KEEP) r.splice(0, r.length - RECENT_KEEP);
    recentMem = r;
    try { localStorage.setItem(RECENT_KEY, JSON.stringify(r)); } catch (e) {}
  }

  // ---- the gap items -------------------------------------------------------------
  /* Jumu words and Jidhr follow the word rule (their options are words); harakat items
   * always show every mark; the rest follow the sentence rule by band. */
  function gapLevel(g, id) {
    if (g.k === 'harakat' || g.t === 'majhul') return 'full';   // passive and active differ only by vowels
    if (g.k === 'jidhr' || (g.k === 'jumu' && g.q.indexOf('←') !== -1)) return GC.wordLevel(id);
    return GC.sentenceLevel(g.b || 'A1');
  }
  /* What plays after the answer: the whole sentence with the answer in it where
   * there is a clip for that, else the answer word. */
  function sayText(g) {
    var full = g.q.replace(/___+/, g.a), v = g.lv ? 'amm' : 'msa';
    return (window.AR && AR.has && AR.has(full, v)) ? full : g.a;
  }
  // where only the marks tell the choices apart, the answer is tapped: marks never count in what is typed
  function marksOnly(g) { return g.k === 'harakat' || g.o.some(function (o) { return o !== g.a && same(o, g.a); }); }
  function optionsOf(g) { return (g.k === 'afal' && g.t === PRES && playerBand() === 'A1' && presentForms(g)) || g.o; }
  // a verb of a level the test vouches for is typed from the first time (its infinitive stands in the sentence)
  function vouched(g) { return g.k === 'afal' && bandIx(g.b) < creditIx() && !((stateOf(gapId(g)) || {}).consecMiss > 0); }
  function gapItem(g, forceChoose) {
    var id = gapId(g);
    return { kind: g.k, play: (!forceChoose && !marksOnly(g) && (answeredRight(id) || vouched(g))) ? 'type' : 'choose', cefr: g.b || 'A1',
      topic: g.k + ':' + (g.t || ''), id: id, prompt: g.q.replace(/___+/g, '＿＿＿'), pAr: true,
      level: gapLevel(g, id), answer: g.a, accept: [g.a].concat(g.x || []),
      options: shuffle(optionsOf(g).slice()), optAr: true, cue: g.c || null,
      sub: null, peek: g.e || null, easy: novice() || (!g.c && answeredRight(id)), note: g.w || null, say: { t: sayText(g), v: g.lv ? 'amm' : 'msa' }, bonus: 20,
      lev: !!g.lv, acceptTr: g.tr ? [g.tr] : null, trAnswer: g.tr || null };
  }
  // opts.topics: t values to keep
  function gapPool(kind, opts) {
    var pool = bank(kind);
    var only = opts && opts.topics;
    if (only && only.length) {
      var f = pool.filter(function (g) { return only.indexOf(g.t) !== -1; });
      if (f.length) pool = f;
    } else {
      var at = pool.filter(kind === 'afal' && novice() ? easyVerb : taughtRow());
      if (at.length) pool = at;
      else if (kind === 'afal' && novice()) {                   // the Verbs tile opened before the first verb lesson: the present
        at = pool.filter(function (g) { return g.t === PRES && g.b === 'A1' && presentForms(g) && (VERB_FROM[g.v] || !isIrr(g)); });
        if (at.length) pool = at;
      }
    }
    if (opts && opts.irr) pool = pool.filter(function (g) { return irrMatch(g, opts.irr); });
    return pool;
  }
  /* The Verbs tile's "Which verbs" filter: opts.irr = { mode: 'irr' | 'reg', verbs: [past 3rd person forms] }.
   * Irregular (weak) is per verb AND tense (data/irregular.js, built by tools/ar/build-irregular.js). */
  function isIrr(g) { var l = (window.AR_IRREGULAR || {})[g.t]; return !!(l && l.indexOf(g.v) !== -1); }
  function irrMatch(g, irr) {
    var i = isIrr(g);
    if (irr.mode === 'reg') return !i;
    if (irr.mode === 'irr') return i && (!irr.verbs || !irr.verbs.length || irr.verbs.indexOf(g.v) !== -1);
    return true;
  }
  // in one round no sentence comes twice: what is left of a pool (a topic chosen goes up in level before it repeats, Round.cap)
  function unasked(pool, opts) {
    var d = opts && opts.done;
    return d ? pool.filter(function (g) { return !d[window.Round.doneKey(g.q, g.a)]; }) : pool;
  }
  // a sentence's topic, as its item names it (Round.full: no topic over three in ten of a round)
  function topicKey(g) { return g.k + ':' + (g.t || ''); }
  function full(opts, key) { return !!(window.Round && window.Round.full && window.Round.full(opts, key)); }
  function dealGap(kind, rng, opts) {
    var pool = gapPool(kind, opts);
    if (!pool.length) return null;
    pool = unasked(pool, opts);
    if (!pool.length) return null;
    var cap = capOf(opts, pool), pb = Math.min(cap, Math.max(bandIx(playerBand()), Math.min.apply(null, pool.map(function (g) { return bandIx(g.b); }))));
    var cands = pool.filter(function (g) { return bandIx(g.b) <= cap; });
    if (!cands.length) cands = pool;
    // learnt is permanent: never dealt again, unless that would leave nothing
    var live = cands.filter(function (g) { return !(window.SRS && window.SRS.isLearnt(gapId(g))); });
    if (live.length) cands = live;
    var rec = recent();
    var fresh = cands.filter(function (g) { return rec.indexOf(gapKey(g)) === -1; });
    if (!fresh.length) {                 // everything is recent: the one dealt longest ago
      fresh = [cands.slice().sort(function (a, b) { return rec.lastIndexOf(gapKey(a)) - rec.lastIndexOf(gapKey(b)); })[0]];
    }
    if (opts && opts.fresh) {           // a place kept for a sentence never asked, at the level
      var la = -1;
      fresh.forEach(function (g) { var i = bandIx(g.b); if (i <= pb && i > la) la = i; });
      var nw = fresh.filter(function (g) { var c = stateOf(gapId(g)); return (!c || !(c.reps > 0)) && bandIx(g.b) >= la; });
      if (nw.length) fresh = nw;
    }
    if (window.Round && window.Round.spread) fresh = window.Round.spread(fresh, topicKey, opts);
    var td = today();
    /* The player's own level leads whatever the size of the bank (after misses it is lower, Round.cap): 65% at the level, 15%
     * one band up, 16% one band below and next to nothing further down, shared among the sentences there. */
    var lead = -1;                                     // the highest level up to the learner's that there is something of
    fresh.forEach(function (g) { var i = bandIx(g.b); if (i <= pb && i > lead) lead = i; });
    if (lead === -1) lead = pb;
    var nOf = {}, side = function (g) { return bandIx(g.b) - lead; };
    fresh.forEach(function (g) { nOf[side(g)] = (nOf[side(g)] || 0) + 1; });
    var wOf = function (g) {
      var sd = side(g), w = (window.Round ? window.Round.bandShare(sd) : 20) / nOf[sd];
      if (tops && tops[g.t]) w /= 1 + tops[g.t];                     // the topics of a game take turns
      var st = stateOf(gapId(g));
      if (st && !st.learnt) { if (st.consecMiss > 0) w *= 4; else if (st.due <= td) w *= 3; }
      return w;
    };
    var tops = opts && opts.grind && !(opts.topics && opts.topics.length) && !(opts.tenses && opts.tenses.length) ? (opts.grind.tops = opts.grind.tops || {}) : null;
    var total = fresh.reduce(function (s, g) { return s + wOf(g); }, 0), at = rnd(rng) * total, g0 = fresh[0];
    for (var i = 0; i < fresh.length; i++) { at -= wOf(fresh[i]); if (at < 0) { g0 = fresh[i]; break; } }
    remember(gapKey(g0));
    if (tops) tops[g0.t] = (tops[g0.t] || 0) + 1;
    return gapItem(g0);
  }

  // ---- the calm round's slots ------------------------------------------------------
  /* Where a counted round does not draw at random (js/gameround.js asks with n = 1..10):
   * 3, 6 and 9: the most overdue sentence, typed if it is known; with more than twenty overdue 1, 5 and 10 too: six of ten at most.
   * 4 and 8: a sentence never asked, from the topic missed most often (by share) in the last two weeks; 2 and 7 one never asked
   * from any topic, by level. In the mix only 8, so that
   * words and phrases keep their share. Null when there is nothing of the kind: the round draws as always. */
  function gameOn(k) { return k === 'afal' || reached(GAME_FROM[k]); }
  // at the very start a mixed round has two verbs at the most, and none before the desk has had one
  function startVerbs(opts) { return ((opts && opts.grind && opts.grind.verbs) || 0) < 2 && bank('afal').some(easyVerb); }
  function slotItem(n, kind, rng, opts) {
    var mix = kind === 'imir';
    if (!mix && GAP_KINDS.indexOf(kind) === -1) return null;
    var start = mix && novice();
    if (start && !startVerbs(opts)) return null;
    var kinds = mix ? (start ? ['afal'] : GAP_KINDS.filter(gameOn)) : [kind], o = mix ? { flow: opts && opts.flow, done: opts && opts.done, grind: opts && opts.grind } : opts;
    if (mix && (n === 4 || n === 8)) return start || n === 4 ? null : weakItem(kinds, rng, o);
    /* four places of ten for a sentence never asked, at the level: 4 and 8 from the weakest topic, 2 and 7 from any */
    var freshO = Object.assign({}, opts, { fresh: 1 });
    if (!mix && (n === 4 || n === 8)) return weakItem(kinds, rng, o) || dealGap(kind, rng, freshO);
    if (!mix && (n === 2 || n === 7)) return dealGap(kind, rng, freshO);
    var always = n === 3 || n === 6 || n === 9;
    if (!always && mix) return null;
    var td = today(), due = [];
    kinds.forEach(function (k) {
      var rows = gapPool(k, o), cap = capOf(o, rows);
      rows.forEach(function (g) {
        var c = stateOf(gapId(g));
        if (bandIx(g.b) <= cap && c && !c.learnt && c.reps > 0 && c.due <= td && unasked([g], opts).length && !full(opts, topicKey(g))) due.push({ g: g, d: c.due });
      });
    });
    if (!due.length || (!always && due.length <= 20)) return null;
    due.sort(function (a, b) { return a.d - b.d; });
    var g0 = pick(due.filter(function (x) { return x.d === due[0].d; }), rng).g;
    remember(recentKey(g0));
    if (start && opts && opts.grind) opts.grind.verbs = (opts.grind.verbs || 0) + 1;
    return gapItem(g0);
  }
  function weakItem(kinds, rng, opts) {
    var log = [], S = window.SRS, n = {}, all = {}, best = null, td = today();
    try { log = JSON.parse(localStorage.getItem(S.reviewLogKey)) || []; } catch (e) { log = []; }
    if (!Array.isArray(log)) return null;
    log.forEach(function (x) {
      if (!x || !(x.day > td - 14) || String(x.id).indexOf('g:') !== 0) return;
      var g = bankIndex().byId[x.id];
      if (!g || kinds.indexOf(g.k) === -1) return;
      var t = g.k + ':' + (g.t || '');
      all[t] = (all[t] || 0) + 1;
      if (!x.ok) n[t] = (n[t] || 0) + 1;
    });
    // the topic with the highest share missed, of at least four answers: not the one asked most
    Object.keys(n).filter(function (t) { return n[t] >= 2 && all[t] >= 4 && !full(opts, t); })
      .sort(function (a, b) { return n[b] / all[b] - n[a] / all[a]; }).some(function (t) {
      best = topicRow(t.slice(0, t.indexOf(':')), t.slice(t.indexOf(':') + 1), null, true, rng, opts);
      return !!best;
    });
    return best ? gapItem(best) : null;
  }
  /* A sentence of one topic: never asked (fresh), or else any that is not learnt. */
  function topicRow(k, t, notId, freshOnly, rng, opts) {
    if (full(opts, k + ':' + t)) return null;
    var pool = gapPool(k, opts), cap = capOf(opts, pool), rec = recent(), lim = Math.min(cap, bandIx(playerBand())), la = -1;
    pool.forEach(function (g) { var i = bandIx(g.b); if (String(g.t || '') === t && i <= lim && i > la) la = i; });      // never asked means at the level
    var rows = pool.filter(function (g) {
      if (!unasked([g], opts).length) return false;
      if (String(g.t || '') !== t || bandIx(g.b) > cap || gapId(g) === notId || rec.indexOf(recentKey(g)) !== -1) return false;
      var c = stateOf(gapId(g));
      return freshOnly ? (!c || !(c.reps > 0)) && bandIx(g.b) >= la : !(c && c.learnt);
    });
    // by level, as every draw: the bank is bigger below, so an even pick would lean low
    var g0 = window.Round && window.Round.byLevel ? window.Round.byLevel(rows, Math.min(cap, bandIx(playerBand())), function (g) { return bandIx(g.b); }, rng) : pick(rows, rng);
    if (g0) remember(recentKey(g0));
    return g0;
  }
  /* After a missed sentence: another one of the same topic, which tests the rule and not the sentence. */
  function isSentence(item) { return !!(item && item.id && bankIndex().byId[item.id]); }
  function followUp(item, rng, opts) {
    if (opts && opts.gkind === 'imir' && novice()) return null;
    var g = item && item.id && bankIndex().byId[item.id];
    var r = g && (topicRow(g.k, String(g.t || ''), item.id, true, rng, opts) || topicRow(g.k, String(g.t || ''), item.id, false, rng, opts));
    return r ? gapItem(r) : null;
  }
  function recentKey(g) { return gapKey(g); }

  // ---- WORDS: the grind --------------------------------------------------------------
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
  function wordList() {
    var src = window.AR_WORDS || [];
    if (WL && WL_KEY === src && WL.n === src.length) return WL;
    var seen = {}, list = [];
    src.forEach(function (w) {
      if (!w || !w.ar || !w.en) return;
      var ar = String(w.ar).trim();
      if (!ar) return;
      if (seen[ar]) { seen[ar].en += '; ' + w.en; seen[ar].gl = glossSet(seen[ar].en); return; }   // a second meaning (pair; husband): the same card
      list.push(seen[ar] = { ar: ar, en: String(w.en), g: w.g || null, pl: w.pl || null, th: w.th || null, root: w.root || null,
        b: w.b || 'A1', r: w.r || 1e9, pos: w.pos || 'x', h: w.h || null, id: WID + ar, gl: glossSet(w.en), alt: w.alt || [],
        tr: w.tr || null, plTr: w.plTr || null, pr: w.pr || null, prTr: w.prTr || null });
    });
    list.sort(function (a, b) { return a.r - b.r; });
    var byTheme = {}, byEn = {};
    list.forEach(function (e, i) {
      e.rank = i;
      if (e.th) (byTheme[e.th] = byTheme[e.th] || []).push(e);
      (byEn[e.en.toLowerCase()] = byEn[e.en.toLowerCase()] || []).push(e);
    });
    WL = { list: list, byTheme: byTheme, byEn: byEn, n: src.length };
    WL_KEY = src;
    return WL;
  }
  function wordDistractors(e, G, rng) {
    var chosen = [];
    function ok(o) {
      // two forms that differ only in their vowels would look the same once faded
      if (o.ar === e.ar || same(o.ar, e.ar) || glossClash(e, o) || e.alt.indexOf(o.ar) !== -1 || (o.alt || []).indexOf(e.ar) !== -1) return false;
      for (var i = 0; i < chosen.length; i++) if (same(chosen[i].ar, o.ar) || glossClash(chosen[i], o)) return false;
      return true;
    }
    var th = e.th ? G.byTheme[e.th] : null;
    var stages = [
      function () { return th ? th.filter(function (o) { return o.b === e.b && o.pos === e.pos; }) : []; },
      function () { return th ? th.filter(function (o) { return o.b === e.b; }) : []; },
      function () { return G.list.filter(function (o) { return o.b === e.b && o.pos === e.pos; }); },
      function () { return th || []; },
      function () { return G.list.filter(function (o) { return o.pos === e.pos; }); },
      function () { return G.list; }
    ];
    for (var s = 0; s < stages.length && chosen.length < 3; s++) {
      var pool = shuffle(stages[s]().slice(), rng);
      for (var i = 0; i < pool.length && chosen.length < 3; i++) if (ok(pool[i])) chosen.push(pool[i]);
    }
    return chosen.length === 3 ? chosen : null;
  }

  /* grindPick deals from a ranked list ({ list, byTheme }): a card that is DUE,
   * a word MISSED recently, the next NEW one in rank order (capped per round),
   * a recently learnt one to fill, only then new ones beyond the cap. Learnt
   * entries are never dealt. G.bandCap holds new entries back more than a band
   * above the player's. `sub` keeps one state per list inside an Ilab round. */
  function grindPick(opts, rng, G, sub) {
    if (!G.list.length) return null;
    var st = (opts && opts.grind) || { asked: 0, newN: 0, used: {} };
    if (sub && opts && opts.grind) st = st[sub] = st[sub] || { asked: 0, newN: 0, used: {} };
    st.used = st.used || {}; st.asked = st.asked || 0; st.newN = st.newN || 0;
    var L = !sub && opts && opts.theme && G.byTheme[opts.theme] ? G.byTheme[opts.theme] : G.list;
    /* opts.themes (an array) is the phrase sheet's topic focus: the union of those themes, in rank order. */
    if (sub === 'ph' && opts && opts.gkind === 'ibarat' && opts.themes && opts.themes.length) {
      var tset = {};
      opts.themes.forEach(function (t) { tset[t] = 1; });
      L = G.list.filter(function (e) { return tset[e.th] || tset['id:' + e.id]; });
    }
    /* With the learner's own phrases in the focus the round keeps strictly to the schedule:
     * due, then missed, then up to four new, each once, and the round ends when those run out.
     * Never a phrase that is not due yet, and their own picks are dealt whatever their band. */
    var strict = !!(tset && opts.themes.some(function (t) { return String(t).indexOf('id:') === 0; }));
    var capIx = G.bandCap && !tset ? bandIx(playerBand()) + 1 : 9;                // a topic chosen by hand is dealt whatever its level
    var td = today();
    /* A new item a B1+ player gets right at first sight was already theirs: it
     * does not use up the round's allowance of new ones. */
    if (st.lastNew) {
      if (knownCard(stateOf(st.lastNew)) && bandIx(playerBand()) >= 2) st.newN = Math.max(0, st.newN - 1);
      st.lastNew = null;
    }
    /* NEW ONES come from the learner's own band; when it runs out, the bands above (as far as the list goes), and only
     * then those below, nearest first: a B2 learner is not asked "Hello". Inside
     * a band the order is the list's own (commonest first); above A1 the next one of a theme drawn at
     * random, so that a B1 learner is not given twelve countries in a row. */
    var pbx = bandIx(playerBand());
    /* Words (and phrases) of the desk's lessons reached so far are new before any others, the latest lesson first. */
    var taught = !strict && window.Hoy && window.Hoy.reached ? window.Hoy.reached() : null;
    for (var pass = 0; pass < 2; pass++) {
      var freshT = null;
      var due = [], missed = [], recentL = [], fresh = null, any = [], freshBy = [[], [], [], []];
      for (var i = 0; i < L.length; i++) {
        var e = L[i];
        if (st.used[e.id]) continue;
        var c = stateOf(e.id);
        if (c && c.learnt) continue;                   // permanently learnt: never dealt
        if (c && c.reps > 0 && !strict && !(opts && opts.theme) && credited(e, c)) continue;      // a level test vouches for it
        if (!c || (!(c.reps > 0) && (c.due == null ? 0 : c.due) > td)) {
          if (bandIx(e.b) > capIx && !(strict && tset['id:' + e.id])) continue;
          if (taught && taught[e.id] != null) { if (!freshT || taught[e.id] > taught[freshT.id]) freshT = e; }
          if (strict) { if (!fresh) fresh = e; }
          else { var fb = freshBy[bandIx(e.b)]; if (fb.length < 60) fb.push(e); }
          continue;
        }
        any.push(e);
        var d = c.due == null ? 0 : c.due;
        if (d <= td) due.push({ e: e, d: d });
        else if (c.consecMiss > 0) missed.push({ e: e, l: c.last || 0 });
        else if (c.reps > 0) recentL.push({ e: e, l: c.last || 0 });
      }
      if (!strict) fresh = freshT || pickFresh(freshBy, pbx, st, rng);
      var counted = opts && opts.count;
      var allowNew = counted && (opts.gkind === 'kalimat' || opts.gkind === 'ibarat') ? st.newN < 4 : st.newN * 3 <= st.asked;
      if (opts && opts.flow && opts.flow.miss >= 2 && (due.length || recentL.length)) allowNew = false;     // two misses: something met before
      var got = null, mode = null;
      var mixed = !(opts && (opts.gkind === 'kalimat' || opts.gkind === 'ibarat'));
      var keep = fresh && window.Round && window.Round.keepNew(st, mixed, due.length) && !(opts && opts.flow && opts.flow.miss >= 2);
      if (keep) {                                     // three of ten places are for new ones, whatever waits
        got = fresh; mode = 'new';
      } else if (due.length) {
        due.sort(function (a, b) { return a.d - b.d || a.e.rank - b.e.rank; });
        got = pick(due.filter(function (x) { return x.d === due[0].d; }).slice(0, 5), rng).e; mode = 'due';
      } else if (missed.length) {
        missed.sort(function (a, b) { return b.l - a.l; });
        got = missed[0].e; mode = 'missed';
      } else if (fresh && (strict ? st.newN < 4 : allowNew)) {
        got = fresh; mode = 'new';
      } else if (strict) {
        got = null;
      } else if (recentL.length) {
        recentL.sort(function (a, b) { return b.l - a.l; });
        got = pick(recentL.slice(0, 12), rng).e; mode = 'recent';
      } else if (fresh) {
        got = fresh; mode = 'new';
      } else if (any.length) {
        got = pick(any, rng); mode = 'again';
      }
      if (got) {
        st.used[got.id] = 1; st.asked++;
        if (mode === 'new') { st.newN++; st.fresh = (st.fresh || 0) + 1; st.lastNew = got.id; }
        return { e: got, mode: mode, G: G, st: st };
      }
      if (strict || (opts && opts.count && (tset || opts.theme))) return null;      // a small topic: the round ends, nothing comes twice
      st.used = {};                                   // the whole list has been dealt this round: start over
    }
    return null;
  }

  function firstOfATheme(l, rng) {
    var firsts = [], seen = {};
    l.forEach(function (e) { if (!seen[e.th]) { seen[e.th] = 1; firsts.push(e); } });
    return pick(firsts, rng);
  }
  function pickFresh(by, pb, st, rng) {
    var order = [pb], i;
    for (i = pb + 1; i < 4; i++) order.push(i);
    for (i = pb - 1; i >= 0; i--) order.push(i);
    for (i = 0; i < order.length; i++) {
      var l = by[order[i]];
      if (l.length) return order[i] === 0 ? l[0] : firstOfATheme(l, rng);
    }
    return null;
  }

  function wordNote(e) {
    var bits = [];
    if (e.g) bits.push(e.ar + ', ' + (e.g === 'f' ? 'feminine' : 'masculine'));
    if (e.pl) bits.push('plural ' + e.pl + (e.plTr ? ' (' + e.plTr + ')' : ''));
    if (e.pr) bits.push('present ' + e.pr + (e.prTr ? ' (' + e.prTr + ')' : ''));
    return bits.length ? bits.join(' · ') : null;
  }
  function helpMap(entries) {
    var m = {}, any = false;
    entries.forEach(function (e) { if (e && e.h) { m[e.ar] = e.h; any = true; } });
    return any ? m : null;
  }
  function trMap(texts) {
    var m = {}, by = LEV ? wordTr() : null;
    texts.forEach(function (t) { m[t] = by ? by[t] || '' : AR.translit(t); });
    return m;
  }
  // the Latin of each word of the list (the Ammani track: never computed from the marks)
  var WTR = null, WTR_N = -1;
  function wordTr() {
    var L = wordList().list;
    if (WTR && WTR_N === L.length) return WTR;
    WTR = {}; WTR_N = L.length;
    L.forEach(function (e) { if (e.tr) WTR[e.ar] = e.tr; });
    return WTR;
  }
  // what a word card accepts: its own form, its alternatives, and the words with the same English
  function wordAccept(e, G) {
    var acc = [e.ar].concat(e.alt), trs = e.tr ? [e.tr] : [];
    (G.byEn[e.en.toLowerCase()] || []).forEach(function (o) { if (o.ar !== e.ar) { acc.push(o.ar); if (o.tr) trs.push(o.tr); } });
    return { acc: acc, trs: trs };
  }
  function wordItem(rung, rng, opts) {
    var p = grindPick(opts, rng, wordList());
    if (!p) return null;
    var e = p.e, G = p.G;
    var short = e.ar.split(/\s+/).length <= 3;
    var level = GC.wordLevel(e.id);
    var V = LEV ? 'amm' : 'msa';
    var item = { kind: 'kalimat', cefr: e.b, bonus: 0, id: e.id, topic: null, note: wordNote(e), ar: e.ar,
      en: e.en, prompt: e.en, answer: e.ar, level: level, optAr: true, grind: p.mode, rank: e.rank + 1,
      firstSight: p.mode === 'new', say: { t: e.ar, v: V }, lev: LEV,
      trAnswer: LEV ? e.tr : (level !== 'bare' && GC.showTranslit(e.id, e.b)) ? AR.translit(e.ar) : null };
    var wrong = wordDistractors(e, G, rng);
    var known = answeredRight(e.id);
    if (wrong) {
      item.options = shuffle([e.ar].concat(wrong.map(function (o) { return o.ar; })), rng);
      item.helps = helpMap([e].concat(wrong));
      if (level !== 'bare' && GC.showTranslit(e.id, e.b)) item.optTr = trMap(item.options);
    }
    // one in five known words is heard instead of read: play it, pick the written word
    if (known && wrong && window.AR.has(e.ar, V) && rnd(rng) < 0.2) {
      item.play = 'choose'; item.hear = true; item.prompt = ''; item.promptSay = { t: e.ar, v: V };
      item.sub = null; item.optTr = null;
      return item;
    }
    if (short && known) {
      item.play = 'type';
      var wa = wordAccept(e, G);
      item.accept = wa.acc; item.acceptTr = wa.trs;
      return item;
    }
    if (!wrong) return null;
    item.play = 'choose';
    return item;
  }

  // ---- PHRASES ----------------------------------------------------------------------------
  function phraseWords(t) {
    return String(t).replace(/[.,;:!?؟،؛"“”«»]/g, '').replace(/\s+/g, ' ').trim().split(' ');
  }
  function textOf(p, v) { return (p[v] && String(p[v]).trim()) || p.msa; }
  /* The sound line of a phrase in a variety (build-phrases.js writes all three). A dialect line is
   * never computed: without one there is no sound line. */
  function trOf(p, v) {
    var own = p[v] && String(p[v]).trim(), t = p.tr && (p.tr[v] || (!own ? p.tr.msa : ''));
    return t || (own && v !== 'msa' ? '' : AR.sentence(textOf(p, v)));
  }
  function phraseList() {
    var src = window.AR_PHRASES || [];
    if (PL && PL_KEY === src && PL.n === src.length) return PL;
    var list = [], byTheme = {}, byEn = {}, seen = {};
    src.forEach(function (p) {
      if (!p || !p.msa || !p.en) return;
      var id = p.id || p.msa;
      if (seen[id]) return;
      seen[id] = 1;
      var e = { raw: p, pid: id, en: p.en, th: p.th || 'ibarat', b: p.b || 'A1', note: p.n || null,
        id: PID + id, rank: list.length, alt: p.alt || {} };
      list.push(e);
      (byTheme[e.th] = byTheme[e.th] || []).push(e);
      (byEn[e.en.toLowerCase()] = byEn[e.en.toLowerCase()] || []).push(e);
    });
    PL = { list: list, byTheme: byTheme, byEn: byEn, bandCap: true, n: src.length };
    PL_KEY = src;
    return PL;
  }
  function phraseAcceptTr(e, v) {
    var out = [];
    phraseList().list.forEach(function (o) { if (o === e || o.en.toLowerCase() === e.en.toLowerCase()) { var t = trOf(o.raw, v); if (t) out.push(t); } });
    return out;
  }
  /* Every phrase that answers this card: its own, its alternatives, and those of any card with the same English (Round.ask). */
  function phraseAccept(e, v) {
    var own = function (o) { return [textOf(o.raw, v)].concat((o.alt[v] || [])); };
    return window.Round ? window.Round.alsoRight(e, phraseList().list, own) : own(e);
  }
  function phraseDistractors(e, v, G, rng) {
    var mine = textOf(e.raw, v), chosen = [];
    var myAlt = phraseAccept(e, v);
    function ok(o) {
      var t = textOf(o.raw, v);
      if (window.Round && window.Round.clash(e, o)) return false;
      if (o === e || o.en.toLowerCase() === e.en.toLowerCase()) return false;
      for (var i = 0; i < myAlt.length; i++) if (same(myAlt[i], t)) return false;
      for (i = 0; i < chosen.length; i++) if (same(chosen[i].t, t) || chosen[i].o.en.toLowerCase() === o.en.toLowerCase()) return false;
      return true;
    }
    var th = G.byTheme[e.th] || [];
    var len = phraseWords(mine).length;
    var stages = [
      function () { return th.filter(function (o) { return o.b === e.b && Math.abs(phraseWords(textOf(o.raw, v)).length - len) <= 1; }); },
      function () { return th; },
      function () { return G.list.filter(function (o) { return Math.abs(phraseWords(textOf(o.raw, v)).length - len) <= 2; }); },
      function () { return G.list; }
    ];
    for (var s = 0; s < stages.length && chosen.length < 3; s++) {
      var pool = shuffle(stages[s]().slice(), rng);
      for (var i = 0; i < pool.length && chosen.length < 3; i++) if (ok(pool[i])) chosen.push({ o: pool[i], t: textOf(pool[i].raw, v) });
    }
    return chosen.length === 3 ? chosen.map(function (c) { return { t: c.t, tr: trOf(c.o.raw, v) }; }) : null;
  }
  /* The variety to ask: the chooser's pick, or all three in turn. */
  function varietyFor(opts, st, rng) {
    var pv = opts && opts.pv;
    if (VARIETIES.indexOf(pv) !== -1) return pv;
    var holder = st || {};
    holder.pvTurn = (holder.pvTurn || 0);
    var v = VARIETIES[holder.pvTurn % 3];
    holder.pvTurn++;
    return v;
  }
  /* Typed at five words or fewer, built from chips at six to eight, tapped
   * until it has been answered right once. */
  function phraseItem(rung, rng, opts) {
    var G = phraseList();
    if (!G.list.length) return null;
    var p = grindPick(opts, rng, G, 'ph');
    if (!p) return null;
    var e = p.e, known = answeredRight(e.id), raw = e.raw;
    var v = varietyFor(opts, p.st, rng);
    var text = textOf(raw, v), n = phraseWords(text).length;
    var others = [];
    VARIETIES.forEach(function (ov) {
      if (ov === v) return;
      var t = raw[ov] && String(raw[ov]).trim();
      if (!t || same(t, text)) return;
      others.push({ v: ov, text: t });
    });
    var talk = !!(opts && opts.talk);
    var item = { kind: 'ibarat', cefr: e.b, bonus: 0, id: e.id, topic: null, note: e.note, ar: text, en: e.en,
      prompt: e.en, answer: text, accept: phraseAccept(e, v), level: GC.sentenceLevel(e.b), optAr: true,
      grind: p.mode, firstSight: p.mode === 'new', rank: e.rank + 1, noteOnRight: !!e.note,
      variety: v, others: others, say: { t: text, v: v } };
    if (v === 'amm') {                // Ammani is typed in either script; its Latin is in the feedback whatever the level
      item.lev = true;
      item.acceptTr = phraseAcceptTr(e, v);
      item.trAnswer = trOf(raw, v);
    }
    /* Script fade: the sound sits under the Arabic until the phrase is known, then the Arabic stands alone. */
    var showTr = !known || talk;
    if (showTr) item.trAnswer = trOf(raw, v);
    if (showTr && item.note && window.ARSpeak && window.ARSpeak.roman) item.note = window.ARSpeak.roman(item.note);       // whoever needs the sound line needs it in the note
    if (talk) return talkPhrase(item, e, v, G, rng, known);
    if (known && n <= 5) {            // typed; its four options ride along, so a second try in the round is tapped
      item.play = 'type';
      var w5 = phraseDistractors(e, v, G, rng);
      if (w5) item.options = shuffle([text].concat(w5.map(function (w) { return w.t; })), rng);
      return item;
    }
    if (known && n <= 8) {
      item.play = 'build'; item.words = phraseWords(text); item.answer = item.words.join(' '); item.reveal = text;
      return item;
    }
    var wrong = phraseDistractors(e, v, G, rng);
    if (!wrong) return null;
    item.play = 'choose';
    item.options = shuffle([text].concat(wrong.map(function (w) { return w.t; })), rng);
    if (showTr) {
      item.optTr = {};
      item.optTr[text] = trOf(raw, v);
      wrong.forEach(function (w) { item.optTr[w.t] = w.tr; });
    }
    return item;
  }

  /* Talk mode: the sound leads and the script sits smaller above it, whether or not the phrase is known.
   * Tapped only (a pick, or the sound's words once known), never typed. */
  function talkPhrase(item, e, v, G, rng, known) {
    var raw = e.raw, tr = trOf(raw, v), words = tr.replace(/\s+/g, ' ').trim().split(' ');
    if (!tr) return null;                                   // no sound line: not for talk mode
    delete item.trAnswer; delete item.optAr;
    item.accept = [tr]; item.level = 'full'; item.ansLatin = true;
    if (known && words.length >= 2 && words.length <= 7) {
      item.play = 'build'; item.latin = true; item.words = words; item.answer = words.join(' '); item.reveal = tr;
      return item;
    }
    var wrong = phraseDistractors(e, v, G, rng);
    if (!wrong) return null;
    var seen = {}, opts = [{ t: item.ar, tr: tr }];
    seen[tr] = 1;
    wrong.forEach(function (w) { if (!seen[w.tr]) { seen[w.tr] = 1; opts.push(w); } });
    if (opts.length < 4) return null;
    item.play = 'choose'; item.answer = tr;
    item.options = shuffle(opts.map(function (o) { return o.tr; }), rng);
    item.optScript = {};
    opts.forEach(function (o) { item.optScript[o.tr] = o.t; });
    return item;
  }

  // ---- the mix --------------------------------------------------------------------------------
  /* A1: 35% verbs, 35% words, 10% phrases, 20% grammar; grammar grows to 40% at B2, shared among the games that have
   * sentences at the learner's level or below it. A game that only starts above the level is not dealt here.
   * An empty bank is skipped: the draw falls to the next kind in a random order. */
  var MIX_GRAMMAR = [20, 25, 35, 40];
  function grammarShares(pb) {
    var w = {}, total = 0;
    GRAMMAR_KINDS.forEach(function (k) {
      var at = false, below = false;
      bank(k).forEach(function (g) { var i = bandIx(g.b); if (i === pb) at = true; else if (i < pb) below = true; });
      w[k] = !gameOn(k) ? 0 : at ? 3 : below ? 1 : 0;
      total += w[k];
    });
    return GRAMMAR_KINDS.filter(function (k) { return w[k]; }).map(function (k) { return [k, w[k] / total]; });
  }
  function mixItem(rung, rng, opts) {
    var pb = bandIx(playerBand()), gram = MIX_GRAMMAR[pb] || 20, rest = (90 - gram) / 2;
    var table = [['afal', rest], ['kalimat', rest], ['ibarat', 10]];
    if (novice()) table = (startVerbs(opts) ? [['afal', 22]] : []).concat([['kalimat', 46], ['ibarat', 32]]);      // the very start: words, phrases, two verbs
    else grammarShares(pb).forEach(function (r) { table.push([r[0], r[1] * gram]); });
    var live = table.filter(function (r) { return bankCount(r[0]) > 0; });
    var order = [];
    while (live.length) {
      var total = live.reduce(function (n, r) { return n + r[1]; }, 0), x = rnd(rng) * total, i = 0;
      for (; i < live.length - 1; i++) { x -= live[i][1]; if (x <= 0) break; }
      order.push(live[i][0]);
      live.splice(i, 1);
    }
    for (var j = 0; j < order.length; j++) {
      var it = draw(order[j], rung, rng, opts);
      if (it && order[j] === 'afal' && opts && opts.grind) opts.grind.verbs = (opts.grind.verbs || 0) + 1;
      if (it) return it;
    }
    return null;
  }

  function draw(kind, rung, rng, opts) {
    switch (kind) {
      case 'kalimat': return wordItem(rung, rng, opts);
      case 'ibarat': return phraseItem(rung, rng, opts);
      case 'imir': return mixItem(rung, rng, opts);
      default:
        return GAP_KINDS.indexOf(kind) !== -1 ? dealGap(kind, rng, opts) : mixItem(rung, rng, opts);
    }
  }
  // Retry around the generators, which legitimately return null when a draw lands somewhere thin.
  function next(kind, rung, rng, opts) {
    for (var i = 0; i < 12; i++) {
      var it = draw(kind, rung, rng, opts);
      if (it) return it;
    }
    return null;
  }

  // ---- grading -----------------------------------------------------------------------------------
  /* 'good' | 'near' (a hamza seat, ta marbuta or alif maqsura slip) | 'wrong'. Vowel marks never count. */
  function grade(item, input) {
    if (item && item.lev) { var acc = item.accept || [item.answer]; return levGrade(input, acc[0], acc.slice(1), item.acceptTr || (item.trAnswer ? [item.trAnswer] : [])); }
    return AR.check(input, item.accept || [item.answer]);
  }
  // the words of a text without vowel marks, for the round's correction diff
  function words(s) { return AR.strip(s).split(' ').filter(Boolean); }

  // ---- your own misses, as a deck ------------------------------------------------------------------
  function missDeck(kind, max) {
    if (!window.ErrorLog) return [];
    var out = [], start = (kind === 'imir' || kind === 'afal') && novice();
    window.ErrorLog.list().forEach(function (e) {
      if (out.length >= (max || 20)) return;
      if (!e.id || e.id.indexOf('g:') !== 0) return;
      if (kind && kind !== 'imir' && kind !== 'mixed' && e.kind !== kind) return;
      var g = bankIndex().byId[e.id];
      if (!g || (start && !(g.k === 'afal' && g.t === PRES))) return;
      out.push({ id: e.id, ok: e.ok || 0 });
    });
    return out;
  }
  function deckItem(deck, rng) {
    var c = pick(deck, rng);
    var g = c && bankIndex().byId[c.id];
    return g ? gapItem(g, !(c.ok > 0)) : null;      // tapped the first time back, then typed
  }

  // ---- coverage, for the progress panel ---------------------------------------------------------------
  var MILESTONES = [100, 250, 500, 1000, 2000, 5000];
  function prettyTheme(id) {
    if (LEV && window.AR_LEV_THEMES && window.AR_LEV_THEMES[id]) return window.AR_LEV_THEMES[id];   // the desk's units, by name
    var s = String(id || '').replace(/[_-]+/g, ' ');
    return s.charAt(0).toUpperCase() + s.slice(1);
  }
  function coverage(theme) {
    var G = wordList(), L = G.list;
    var known = knownEntry, total = 0, met = 0;
    L.forEach(function (e) { var c = stateOf(e.id); if (c && c.reps > 0 && !known(e)) met++; });
    L.forEach(function (e) { if (known(e)) total++; });
    var M = L.length;
    for (var i = 0; i < MILESTONES.length; i++) if (MILESTONES[i] > total) { M = Math.min(MILESTONES[i], L.length); break; }
    var n = 0;
    for (var j = 0; j < M; j++) if (known(L[j])) n++;
    var out = { n: n, of: M, total: total, met: met, theme: null,
      text: M ? 'You know ' + thousands(n) + ' of the ' + thousands(M) + ' commonest words' : 'No words yet' };
    if (theme && G.byTheme[theme]) {
      var tn = 0;
      G.byTheme[theme].forEach(function (e) { if (known(e)) tn++; });
      out.theme = { id: theme, n: tn, of: G.byTheme[theme].length, label: prettyTheme(theme),
        text: tn + ' of ' + G.byTheme[theme].length + ' in ' + prettyTheme(theme) };
    }
    return out;
  }
  /* Of the learner's own phrases ('id:' entries in themes): how many a round could ask today
   * (due, missed or new, none learnt). Under ROUND_LOW the sheet and the end screen say so. */
  function mineReady(themes) {
    var ids = {}, n = 0, total = 0, td = today();
    (themes || []).forEach(function (t) { if (String(t).indexOf('id:') === 0) ids[String(t).slice(3)] = 1; });
    phraseList().list.forEach(function (e) {
      if (!ids[e.id]) return;
      total++;
      var c = stateOf(e.id);
      if (c && c.learnt) return;
      if (!c || !(c.reps > 0) || (c.due == null ? 0 : c.due) <= td || c.consecMiss > 0) n++;
    });
    return { ready: n, total: total, low: total > 0 && n < 10 };
  }
  function phraseCoverage(themes) {
    var G = phraseList(), L = G.list, n = 0, focus = !!(themes && themes.length);
    if (focus) L = L.filter(function (e) { return themes.indexOf(e.th) !== -1 || themes.indexOf('id:' + e.id) !== -1; });
    var of = L.length;
    L.forEach(function (e) { if (knownEntry(e)) n++; });
    return { n: n, of: of, text: of ? 'You know ' + thousands(n) + ' of ' + thousands(of) + (focus ? ' phrases in these topics' : ' phrases') : 'No phrases yet' };
  }
  /* Distinct verbs with an afal sentence known. */
  function verbsKnown() {
    var seen = {}, n = 0;
    bank('afal').forEach(function (g) {
      if (g.v && !seen[g.v] && firmCard(stateOf(gapId(g)))) { seen[g.v] = 1; n++; }
    });
    return n;
  }
  function gapCoverage(kind) {
    var all = bank(kind), n = 0;
    all.forEach(function (g) { if (firmCard(stateOf(gapId(g)))) n++; });
    return { n: n, of: all.length };
  }
  function grindThemes() {
    var G = wordList();
    return Object.keys(G.byTheme).map(function (id) { return { id: id, label: prettyTheme(id), count: G.byTheme[id].length }; });
  }
  function topicsOf(kind) {
    var seen = {}, out = [];
    bank(kind).forEach(function (g) { if (g.t && !seen[g.t]) { seen[g.t] = 1; out.push(g.t); } });
    return out;
  }
  /* THE LEVEL TEST: three questions a band, A1 to B2, the easiest first: one word and two sentences from different games, all
   * tapped. [{ band, kind, prompt (a word's English) | item (a sentence), peek, options, answer, accept }] */
  function placementItems(rng) {
    var out = [], G = wordList();
    BANDS.forEach(function (b) {
      var e = pick(G.list.filter(function (x) { return x.b === b; }).slice(0, b === 'A1' ? 60 : 9999), rng), wrong = e && wordDistractors(e, G, rng), used = {};
      if (wrong) out.push({ band: b, kind: 'word', prompt: e.en, options: shuffle([e.ar].concat(wrong.map(function (o) { return o.ar; })), rng), answer: e.ar, accept: [e.ar] });
      for (var n = 0; n < 8 && out.filter(function (x) { return x.band === b; }).length < 3; n++) {
        var k = pick(GAP_KINDS.filter(function (x) { return bank(x).some(function (g) { return g.b === b && !used[g.q] && (!used[x] || n > 3); }); }), rng);
        if (!k) continue;
        var g0 = pick(bank(k).filter(function (g) { return g.b === b && !used[g.q]; }), rng);
        used[g0.q] = 1; used[k] = 1;
        var it = gapItem(g0, true);
        out.push({ band: b, kind: k, item: it, peek: g0.e || null, options: it.options, answer: it.answer, accept: it.accept });
      }
    });
    return out;
  }
  // ---- the word test ---------------------------------------------------------------------
  /* Endless, down the frequency list. Right (typed) = permanently learnt; a miss or "I don't know" enrols the word as NEW for tomorrow. */
  function wordTestNext(pos) {
    var L = wordList().list;
    for (var i = Math.max(0, pos || 0); i < L.length; i++) if (!knownCard(stateOf(L[i].id))) return { e: L[i], pos: i, rank: i + 1, total: L.length };
    return null;
  }
  function bandStart(b) {
    var L = wordList().list;
    for (var i = 0; i < L.length; i++) if (L[i].b === b) return i;
    return 0;
  }
  function wordTestGrade(e, input) {
    var wa = wordAccept(e, wordList());
    if (LEV) return levGrade(input, wa.acc[0], wa.acc.slice(1), wa.trs);
    return AR.check(input, wa.acc);
  }
  function wordTestRight(e) { if (window.SRS) window.SRS.learn(e.id); }
  function wordTestMiss(e) { if (window.SRS) window.SRS.enrol(e.id, 1); }

  /* The games for the home: those with sentences at the learner's level whose grammar the desk has had, the ones missed lately first. */
  function levelGames(max) {
    var pb = bandIx(playerBand()), log = [], miss = {}, td = today(), rows = [];
    try { log = JSON.parse(localStorage.getItem(window.SRS.reviewLogKey)) || []; } catch (e) { log = []; }
    (Array.isArray(log) ? log : []).forEach(function (x) { if (x && !x.ok && x.day > td - 14) { var k = String(x.id).split(':')[1]; miss[k] = (miss[k] || 0) + 1; } });
    function fill(d, min) {
      GRAMMAR_KINDS.forEach(function (k) {
        if (rows.some(function (r) { return r.k === k; }) || !gameOn(k)) return;
        var n = bank(k).filter(function (g) { return bandIx(g.b) === pb - d; }).length;
        if (n >= min) rows.push({ k: k, n: n, m: miss[k] || 0, d: d });
      });
    }
    fill(0, 10);
    if (rows.length < 3) fill(1, 10);
    if (!rows.length) { fill(0, 1); fill(1, 1); }
    return rows.sort(function (a, b) { return a.d - b.d || b.m - a.m; }).slice(0, novice() ? Math.min(3, max) : max).map(function (r) { return r.k; });
  }
  /* What is known, of the kinds a round is about: for the end of the round and the home. */
  function knownCounts(kind) {
    var out = [];
    if (kind === 'kalimat' || kind === 'imir') out.push({ what: 'words', one: 'word', n: coverage(null).total });
    if (kind === 'ibarat' || kind === 'imir') out.push({ what: 'phrases', one: 'phrase', n: phraseCoverage(null).n });
    if (kind === 'afal' || kind === 'imir') out.push({ what: 'verbs', one: 'verb', n: verbsKnown() });
    if (GRAMMAR_KINDS.indexOf(kind) !== -1) out.push({ what: 'sentences of this game', one: 'sentence of this game', n: gapCoverage(kind).n });
    return out;
  }

  // the bands a game covers, for its badge: ['A2', 'B2'] (first and last)
  var SPAN = {}, SPAN_N = -1;
  function bandSpan(kind) {
    var all = window.AR_BANK || [];
    if (SPAN_N !== all.length) { SPAN = {}; SPAN_N = all.length; }
    if (SPAN[kind] !== undefined) return SPAN[kind];
    var lo = 9, hi = -1;
    bank(kind).forEach(function (g) { var i = bandIx(g.b); if (i < lo) lo = i; if (i > hi) hi = i; });
    return (SPAN[kind] = hi < 0 ? null : [BANDS[lo], BANDS[hi]]);
  }

  return {
    wordTestNext: wordTestNext, wordTestGrade: wordTestGrade, wordTestRight: wordTestRight, wordTestMiss: wordTestMiss, bandStart: bandStart,
    levelGames: levelGames, knownCounts: knownCounts, phraseAccept: phraseAccept, easyVerb: easyVerb, startVerbs: startVerbs,
    GAP_KINDS: GAP_KINDS, bandSpan: bandSpan, grammarShares: grammarShares, novice: novice, placementItems: placementItems, credited: credited, knownEntry: knownEntry, GRAMMAR_KINDS: GRAMMAR_KINDS, VARIETIES: VARIETIES,
    draw: draw, next: next, grade: grade, reset: reset, words: words, phraseWords: phraseWords,
    deckItem: deckItem, missDeck: missDeck, slotItem: slotItem, followUp: followUp, isSentence: isSentence, firmCard: firmCard, knownCard: knownCard, answeredRight: answeredRight,
    bankCount: bankCount, bank: bank, gapPool: gapPool, isIrr: isIrr, topicsOf: topicsOf, gapId: gapId,
    coverage: coverage, phraseCoverage: phraseCoverage, mineReady: mineReady, verbsKnown: verbsKnown, gapCoverage: gapCoverage,
    grindThemes: grindThemes, grindList: wordList, phraseList: phraseList, prettyTheme: prettyTheme, thousands: thousands,
    textOf: textOf, trOf: trOf, LEV: LEV, wordTr: wordTr
  };
})();
