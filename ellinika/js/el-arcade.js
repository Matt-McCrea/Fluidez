/* ============================================================================
 * EL ARCADE: Áptaista's whole application layer (ported from arabiya/js/ar-arcade.js).
 *
 *   0. FIRST OPEN. Until the exit test is passed the home is stage 0 (el-grammata.js).
 *   1. THE BOARD. A big Παίζω (the mix), a row of three (Ρήματα, Λέξεις, Φράσεις),
 *      the grammar row (Άρθρα και πτώσεις, Όψη, Αντωνυμίες, Επίθετα, Αριθμοί: each only
 *      once its bank file has sentences) and small Γράμματα and Μιλάω tiles. Each label
 *      is Greek, with its English under it. A tile whose bank is empty says "coming
 *      soon" and is not tappable; a grammar tile with no bank is not shown at all.
 *   2. THE SHEET: calm (10 questions, no clock) or against the clock (60 s), and a
 *      topic picker.
 *   3. PROGRESS, the weekly check, the cards (EL_CARDS), settings.
 *   4. A service worker of its own that looks for updates whenever the app returns.
 * Everything keeps to localStorage keys that start `aptaista.`.
 * ========================================================================== */
(function () {
  var UI = window.UI, GS = window.GameScore, GI = window.ELItems, GC = window.ELCore, SH = window.Shelf;
  SH.init({ lang: 'el' });

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  function clear(n) { while (n && n.firstChild) n.removeChild(n.firstChild); }

  /* Irregular verbs at a card's foot, as in the main Fluidez lessons: one tab per
   * verb, the tapped verb's whole table below. Built by the card builder from
   * verbs.js, so it matches what the drills accept. */
  function ctable(t, rich) {
    var cols = Math.max((t.head || []).length, t.rows[0].length);
    var tb = el('div', 'arc-ctable');
    tb.style.setProperty('--cols', String(cols));
    if ((t.head || []).some(Boolean)) t.head.forEach(function (hd) { tb.appendChild(rich(el('span', 'arc-ct-h'), hd)); });
    t.rows.forEach(function (row) {
      row.forEach(function (cell, i) { tb.appendChild(rich(el(i === 0 ? 'b' : 'span', 'arc-ct-c'), cell)); });
    });
    return tb;
  }
  function irrTabs(list, rich) {
    var box = el('div', 'arc-irr'), bar = el('div', 'arc-irr-bar'), body = el('div', 'arc-irr-body');
    function show(i) {
      Array.prototype.forEach.call(bar.children, function (b, j) {
        b.classList.toggle('on', j === i); b.setAttribute('aria-pressed', j === i ? 'true' : 'false');
      });
      clear(body);
      if (list[i].en) body.appendChild(el('p', 'arc-irr-en', list[i].en));
      body.appendChild(ctable(list[i], rich));
    }
    list.forEach(function (it, i) {
      var b = el('button', 'arc-irr-tab'); b.type = 'button';
      rich(b, it.v);
      b.addEventListener('click', function () { show(i); });
      bar.appendChild(b);
    });
    box.appendChild(bar); box.appendChild(body);
    show(0);
    return box;
  }
  function host() { return document.getElementById('stage-host'); }
  // every screen starts at its top
  function toTop() { try { if (typeof window.scrollTo === 'function') window.scrollTo(0, 0); } catch (e) {} }
  function screen() { var h = host(); clear(h); toTop(); return h; }
  function native(text) { return UI.gr(text); }
  function num(n) { return String(Math.round(n || 0)).replace(/\B(?=(\d{3})+(?!\d))/g, ' '); }
  function button(cls, text, fn, label) {
    var b = el('button', cls, text);
    b.type = 'button';
    if (label) b.setAttribute('aria-label', label);
    if (fn) b.addEventListener('click', fn);
    return b;
  }
  function bandIx() { return GC.bandIndex(band()); }
  function band() { return window.Profile ? window.Profile.current() : 'A1'; }
  /* The level as chosen: "New" for someone who chose I am new and is still at A1. */
  function isNewbie() { return !!loadArc().newbie && band() === 'A1'; }
  function levelName() { return isNewbie() ? 'New' : band(); }

  /* ---- sparkline: the last twenty scores, as a shape ------------------------ */
  function spark(scores, hue, w, h) {
    var NS = 'http://www.w3.org/2000/svg';
    var svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('viewBox', '0 0 ' + w + ' ' + h);
    svg.setAttribute('class', 'arc-spark');
    svg.setAttribute('aria-hidden', 'true');
    var pts = (scores || []).slice(-20);
    if (pts.length < 2) return svg;
    var max = Math.max.apply(null, pts), min = Math.min.apply(null, pts);
    var span = Math.max(1, max - min), pad = 2;
    var xy = pts.map(function (s, i) {
      return [pad + (w - pad * 2) * (i / (pts.length - 1)), pad + (h - pad * 2) * (1 - (s - min) / span)];
    });
    var d = xy.map(function (p, i) { return (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1); }).join(' ');
    var path = document.createElementNS(NS, 'path');
    path.setAttribute('d', d); path.setAttribute('fill', 'none'); path.setAttribute('stroke', hue);
    path.setAttribute('stroke-width', '2'); path.setAttribute('stroke-linecap', 'round');
    path.setAttribute('stroke-linejoin', 'round'); path.setAttribute('opacity', '.85');
    svg.appendChild(path);
    var last = xy[xy.length - 1];
    var dot = document.createElementNS(NS, 'circle');
    dot.setAttribute('cx', last[0].toFixed(1)); dot.setAttribute('cy', last[1].toFixed(1));
    dot.setAttribute('r', '2.6'); dot.setAttribute('fill', hue);
    svg.appendChild(dot);
    return svg;
  }

  /* ---- what the arcade remembers (aptaista.arcade) ------------------------------ */
  var AKEY = 'aptaista.arcade';
  function loadArc() { try { return JSON.parse(localStorage.getItem(AKEY)) || {}; } catch (e) { return {}; } }
  function saveArc(o) { try { localStorage.setItem(AKEY, JSON.stringify(o)); } catch (e) {} }

  /* ---- the games --------------------------------------------------------------- */
  var GAMES = [
    { key: 'paizo', kind: 'paizo', hue: '#a8432a', el: 'Παίζω', tr: 'Pézo', en: 'Play', rule: 'A bit of everything: verbs, words, phrases and grammar' },
    { key: 'rimata', kind: 'rimata', hue: '#2f5d8a', el: 'Ρήματα', tr: 'Rímata', en: 'Verbs', rule: 'The right form of the verb: tense, aspect and person',
      cards: [{ key: 'pres-ao', label: 'Verbs in -άω and -ώ' }, { key: 'pres-eis', label: 'Verbs in -ώ with -είς' }, { key: 'eimai-echo', label: 'είμαι and έχω: to be and to have' }, { key: 'aor-irr', label: 'Irregular simple pasts' }] },
    { key: 'lexeis', kind: 'lexeis', hue: '#3f6b3a', el: 'Λέξεις', tr: 'Léksis', en: 'Words', rule: 'The commonest words first' },
    { key: 'frasis', kind: 'frasis', hue: '#8a5f0e', el: 'Φράσεις', tr: 'Frásis', en: 'Phrases', rule: 'Everyday phrases, whole',
      cards: [{ key: 'esy-eseis', label: 'εσύ and εσείς' }, { key: 'aresei', label: 'Liking: μου αρέσει' }, { key: 'den-min', label: 'δεν and μην: not' }, { key: 'erotiseis', label: 'Question words' }] },
    { key: 'ptoseis', kind: 'ptoseis', hue: '#1f6b66', el: 'Άρθρα και πτώσεις', tr: 'Árthra ke ptósis', en: 'Articles and cases', rule: 'The article and the ending a noun takes after a preposition or verb',
      cards: [{ key: 'genos', label: 'The gender of a noun, from its ending' }, { key: 'aitiatiki', label: 'σε + the article: στον, στην, στο' }, { key: 'geniki', label: 'The genitive: of, belonging to' }, { key: 'klitiki', label: 'Talking to someone: the vocative' }, { key: 'plural', label: 'The plural' }, { key: 'tonos', label: 'Where the accent moves' }] },
    { key: 'opsi', kind: 'opsi', hue: '#6a4a8a', el: 'Όψη', tr: 'Ópsi', en: 'Aspect', rule: 'Which form fits: going on, or done once' },
    { key: 'antonymies', kind: 'antonymies', hue: '#7a3a2a', el: 'Αντωνυμίες', tr: 'Andonimíes', en: 'Pronouns', rule: 'The little words for him, her, it and them, and where they stand',
      cards: [{ key: 'dyo', label: 'Two little words together: μου το' }, { key: 'ktitika', label: 'My, your, his: μου, σου, του' }, { key: 'dynates', label: 'Strong forms: εμένα, εσένα' }] },
    { key: 'epitheta', kind: 'epitheta', hue: '#4a5a2e', el: 'Επίθετα', tr: 'Epítheta', en: 'Adjectives', rule: 'Adjectives take the gender, number and case of their noun',
      cards: [{ key: 'sygkrisi', label: 'More and most: comparing' }] },
    { key: 'arithmoi', kind: 'arithmoi', hue: '#7a5a14', el: 'Αριθμοί', tr: 'Arithmí', en: 'Numbers', rule: 'Numbers, and the form of the word after them',
      cards: [{ key: 'ora', label: 'Telling the time' }] },
    { key: 'grammata', kind: 'grammata', hue: '#2f5d8a', el: 'Γράμματα', tr: 'Ghrámata', en: 'Letters', rule: 'The Greek letters, and the accent' }
  ];
  function playable(g) { return GI.bankCount(g.kind) > 0; }

  /* ---- navigation: every back goes to the board, and the phone's back counts ------- */
  var VIEW = 'board', NAV = [];              // the screens above the board, each with the function that draws it again (or none)
  var ABC_HIST = 0;                         // the letters games' entries in the history: 0, 1 the hub, 2 a letter's page
  var UPDATE_READY = false, LEAVING = false; // a new version has taken over; reload at the next board
  function pushView(v, draw) {
    VIEW = v;
    NAV.push({ v: v, draw: draw || null });
    try { history.pushState({ arc: v }, ''); } catch (e) {}
    toTop();
  }
  function redraw() {
    var top = NAV[NAV.length - 1];
    if (!top || !top.draw) { board(); return; }
    VIEW = top.v;
    top.draw();
  }
  function goBack() {
    if (VIEW === 'board') { board(); return; }
    try { history.back(); } catch (e) { NAV.pop(); redraw(); }
  }
  // leaving a round draws the screen it was started from
  function leaveRound() { if (!LEAVING) redraw(); }
  if (typeof window.addEventListener === 'function') {
    window.addEventListener('popstate', function () {
      var top = NAV[NAV.length - 1], x = VIEW === 'round' && document.querySelector && document.querySelector('.g-exit');
      if (x) {
        if (ABC_HIST) { ABC_HIST--; NAV.pop(); x.click(); return; }
        LEAVING = true; x.click(); LEAVING = false;
        if (top && top.draw) { try { history.pushState({ arc: top.v }, ''); } catch (e) {} redraw(); } else { NAV.pop(); if (!top) board(); }
        return;
      }
      NAV.pop();
      if (VIEW === 'abc2' && window.ELAbc) { ABC_HIST = 1; VIEW = 'abc'; window.ELAbc.hub(); return; }
      redraw();
    });
  }
  function topBar(title, sub, onBack) {
    var top = el('div', 'arc-stats-top');
    top.appendChild(button('arc-back', '←', onBack || goBack, 'Back'));
    top.appendChild(SH.title(el('h2'), title, sub ? native(sub) : null));
    return top;
  }

  /* ---- the board ------------------------------------------------------------------ */
  function unlocked() { return !window.ELGrammata || window.ELGrammata.unlocked(); }
  function started() { return window.Profile.placed() || (window.ELGrammata && window.ELGrammata.started && window.ELGrammata.started()) || !!loadArc().welcomed; }
  function brand() {
    var b = el('div', 'arc-brand');
    b.appendChild(UI.gr('Άπταιστα', 'arc-brand-el'));
    b.appendChild(el('span', null, ' Áptaista'));
    return b;
  }
  function board() {
    if (UPDATE_READY) { location.reload(); return; }
    VIEW = 'board'; NAV = [];
    ABC_HIST = 0;
    var h = host();
    if (!h) return;
    if (!started()) { welcome(); return; }
    var SK = window.ELSpeak, talk = SK && SK.mode() === 'talk', open = unlocked();
    screen();
    autoMoveUp();
    var o = { brand: brand(), level: levelName(), onLevel: function () { levelPicker(); }, above: SK ? SK.modeToggle() : null,
      hoy: hoyCard(), novice: GI.novice() || !open, cards: [guideNode()], rows: [] };
    if (talk) talkHome(o); else if (open) scriptHome(o); else lettersHome(o);
    /* Without a lesson done on the desk, Today is only the way to the full course on a computer: it comes after
     * everything the phone itself starts with, never first. */
    if (o.hoy && !deskStarted()) { o.rows.unshift(o.hoy); o.hoy = null; }
    o.rows.push(SH.row('Settings', 'level, sound, keyboard, backup', function () { settings(); }));
    h.appendChild(SH.home(o));
  }
  // the speaking side: the next pack, then packs, conversations, phrases and the letters
  function talkHome(o) {
    var SK = window.ELSpeak, all = SK.packs(), next = all.filter(function (k) { return !SK.packDone(k.n); })[0] || all[0];
    var passed = all.filter(function (k) { return SK.packDone(k.n); }).length, CV = window.ELConvo;
    o.play = { en: 'Speak', foreign: native('Μιλάω'), hue: SK.HUE, soon: !next, on: function () { lastIs('talk'); pushView('card', function () { SK.packCard(next.n); }); SK.packCard(next.n); },
      text: next ? 'Pack ' + next.n + ': ' + next.en : 'The packs are not here yet', note: next ? 'The phrases with their sound, then ten questions' : '' };
    // who plays the letters sees the letters first
    if (loadArc().last === 'letters' && window.ELAbc) {
      var lt = lettersTile();
      o.main = [{ en: 'Speak', hue: SK.HUE, note: next ? 'Pack ' + next.n + ': ' + next.en : null, soon: !next, on: o.play.on }];
      o.play = { en: 'Letters', foreign: lt.foreign, hue: lt.hue, on: lt.on, text: 'A few letters at a time, in short games', note: lt.note || '' };
    }
    o.main = (o.main || []).concat([{ en: 'Packs', hue: SK.HUE, note: all.length ? passed + ' of ' + all.length + ' passed' : null, soon: !all.length, on: function () { packsPage(); } }]);
    if (CV && CV.all().length) o.main.push(convoTile());
    if ((window.EL_PHRASES || []).length) o.main.push({ en: 'Phrases', foreign: native(gameByKey('frasis').el), hue: gameByKey('frasis').hue, note: 'led by the sound', on: function () { practisePhrases(); } });
    if (window.ELAbc && o.play.en !== 'Letters') o.main.push(lettersTile());
    if (unlocked()) o.rows.push(SH.row('Progress', knownLine(), function () { progressPage(); }));
  }
  // the written side, once the letters are known: the games
  function scriptHome(o) {
    var mine = GI.levelGames(5).map(gameOfKind);
    o.play = { en: 'Play', foreign: native(GAMES[0].el), hue: GAMES[0].hue, soon: !playable(GAMES[0]), on: function () { sheet(GAMES[0]); },
      text: GI.novice() ? startLine() : 'A bit of everything', note: GI.novice() ? '' : 'Verbs, words, phrases and grammar' };
    o.main = GAMES.slice(1, 4).map(function (g) { return tileOf(g); });
    if (window.ELConvo && window.ELConvo.all().length) o.main.push(convoTile());
    o.games = mine.map(function (g) { return tileOf(g, true); }).concat([lettersTile()]);
    var gg = grammarGames();
    if (gg.length) o.rows.push(SH.row('All games', gg.length + (gg.length === 1 ? ' grammar game' : ' grammar games'), function () { allGames(); }));
    o.rows.push(SH.row('Progress', knownLine(), function () { progressPage(); }));
  }
  // the written side before that: the letters, by games or by lessons, and a way past for those who read them
  function lettersHome(o) {
    var B = window.ELGrammata;
    o.play = { en: 'Letters', foreign: native('Γράμματα'), hue: gameByKey('grammata').hue, on: function () { if (window.ELAbc) window.ELAbc.open(); },
      text: 'A few letters at a time, in short games', note: window.ELAbc && window.ELAbc.line ? window.ELAbc.line() : '' };
    // every letter met: the way on
    if (window.ELAbc && window.ELAbc.metAll && window.ELAbc.metAll()) {
      o.play = { en: 'You have met every letter', foreign: null, hue: gameByKey('grammata').hue, on: function () { pushView('exam'); B.examIntro(); }, text: 'Take the letters test', note: 'Or open the word games at once: the last line below' };
    }
    o.main = [lettersTile(), { en: 'Lessons', hue: gameByKey('grammata').hue, note: 'the same letters on cards', on: function () { pushView('grammata', function () { B.path(); }); B.path(); } },
      { en: 'Letters test', hue: gameByKey('grammata').hue, note: 'ready for the word games?', on: function () { pushView('exam'); B.examIntro(); } }];
    if (o.play.en === 'Letters') o.main.shift();               // it is the big one
    o.rows.push(SH.row('I can read Greek: open the word games', '', function () { readsIt(); }));
  }
  /* A lesson done on the desk, or a place on it set by hand. */
  function deskStarted() {
    function jget(k) { try { return JSON.parse(localStorage.getItem(k)) || null; } catch (e) { return null; } }
    var d = jget('desk.el.prog'), h = jget('aptaista.hoy');
    return !!((d && d.lastLesson) || (h && h.pos));
  }
  /* Anything done here on the phone: a pack passed, or a letter met. */
  function phoneStarted() {
    var SK = window.ELSpeak, A = window.ELAbc;
    if (SK && SK.packs().some(function (k) { return SK.packDone(k.n); })) return true;
    if (A && A.counts) { var c = A.counts(); if (c && (c.met || c.known || c.learning)) return true; }
    return unlocked();
  }
  /* Today's line for someone with no lesson done on the desk. */
  function todayNewLine(first) {
    if (phoneStarted()) return 'The full course, on a computer, when you want more than practice';
    return 'The full course, on a computer. It starts with ' + first.title;
  }
  function readsIt() { window.ELGrammata.openAll(); if (window.ELSpeak) window.ELSpeak.setMode('script'); board(); }
  function lastIs(k) { var a = loadArc(); a.last = k; saveArc(a); }
  function lettersKnown() { return unlocked(); }
  function lettersTile() {
    var g = gameByKey('grammata');
    return { en: 'Letters', foreign: native(g.el), hue: g.hue, note: window.ELAbc && window.ELAbc.line ? window.ELAbc.line() : null,
      on: function () { lastIs('letters'); if (window.ELAbc) window.ELAbc.open(); else { pushView('grammata', function () { window.ELGrammata.path(); }); window.ELGrammata.path(); } } };
  }
  function packsPage(noPush) {
    if (noPush) VIEW = 'packs'; else pushView('packs', function () { packsPage(true); });
    var h = screen(), wrap = el('div', 'arc-stats');
    wrap.appendChild(topBar('Packs'));
    wrap.appendChild(el('p', 'arc-sub', 'Short packs of everyday phrases, easiest first. Every pack is open.'));
    window.ELSpeak.section(wrap, false, true);
    h.appendChild(wrap);
  }
  function gameOfKind(kind) { return GAMES.filter(function (g) { return g.kind === kind; })[0]; }
  // what Play holds for a learner at the very start
  function startLine() { return GI.startVerbs() ? 'Words, phrases and first verbs' : 'Words and phrases'; }
  // the fullest of what is known: words, phrases or verbs
  function knownLine() {
    var l = GI.knownCounts('paizo').sort(function (a, b) { return b.n - a.n; })[0];
    return l && l.n ? num(l.n) + ' ' + (l.n === 1 ? l.one : l.what) + ' known' : '';
  }
  /* After a round of nine or ten right: one step further on. The next tense, the next game of the level, phrases after words. */
  function nextAfter(cfg) {
    var to = null, u = null, games = GI.levelGames(8), i = games.indexOf(cfg.kind);
    if (cfg.theme || cfg.themes || cfg.vf || cfg.irr) return null;
    if (cfg.kind === 'rimata') {
      var one = (cfg.tenses || cfg.topics || []), units = unitsFor(gameOfKind('rimata')), at = -1;
      units.forEach(function (x, n) { if (one.length === 1 && x.t === one[0]) at = n; });
      u = at !== -1 ? units[at + 1] : null;
      if (!u && one.length) return null;
      to = u ? null : games[0] || 'lexeis';
    } else if (cfg.kind === 'lexeis') to = 'frasis';
    else if (cfg.kind === 'frasis') to = 'paizo';
    else if (cfg.kind === 'paizo') to = 'lexeis';
    else if (i !== -1) to = games[i + 1] || 'paizo';
    if (u) return { text: 'Next: ' + u.label.en, on: function () { practiceUnit(u); } };
    var g = to && gameOfKind(to);
    if (!g || !playable(g)) return null;
    return { text: 'Next: ' + g.en, on: function () {
      var entry = { v: 'sheet', draw: function () { sheet(g, true); } };
      if (NAV.length && NAV[NAV.length - 1].v === 'sheet') NAV[NAV.length - 1] = entry; else pushView(entry.v, entry.draw);
      startShelf(g, 't');
    } };
  }
  /* The grammar games: only those whose bank file has sentences, so a game not written yet is not on the board. */
  function grammarGames() { return GAMES.slice(4).filter(function (g) { return g.kind !== 'grammata' && playable(g); }); }
  function gameByKey(k) { return GAMES.filter(function (g) { return g.key === k; })[0]; }
  function tileOf(g, badge) {
    var sp = badge ? GI.bandSpan(g.kind) : null;
    return { en: g.en, foreign: native(g.el), hue: g.hue, soon: !playable(g), on: function () { sheet(g); },
      bands: sp ? (sp[0] === sp[1] ? sp[0] : sp[0] + ' to ' + sp[1]) : null, above: !!(sp && GC.bandIndex(sp[0]) > bandIx()) };
  }
  function allGames(noPush) {
    if (noPush) VIEW = 'all'; else pushView('all', function () { allGames(true); });
    var h = screen(), wrap = el('div', 'arc-stats');
    wrap.appendChild(topBar('All games'));
    wrap.appendChild(el('p', 'arc-sub', 'Every game plays at every level. The tag says what it covers.'));
    wrap.appendChild(SH.tiles('arc-games', grammarGames().map(function (g) { return tileOf(g, true); })));
    h.appendChild(wrap);
  }
  function progressPage(noPush) {
    if (noPush) VIEW = 'progress'; else pushView('progress', function () { progressPage(true); });
    var h = screen(), wrap = el('div', 'arc-stats');
    wrap.appendChild(topBar('Progress'));
    wrap.appendChild(progressPanel());
    h.appendChild(wrap);
  }

  /* ---- first open, the level test, the level ---- */
  var STARTS = [['A1', 'I know a little: words and a few phrases'], ['A2', 'I know some everyday phrases and read Greek letters'], ['B1', 'I can hold a simple conversation'], ['B2', 'I get by in most talk and reading']];
  function chooseLevel(b, tested, isNew) {
    var P = window.Profile, a = loadArc();
    P.set(b); P.markPlaced();
    a.welcomed = true;
    if (isNew) a.newbie = true; else delete a.newbie;
    saveArc(a);
    // a test vouches for the bands below; a lower level chosen by hand takes some of that back
    if (tested) P.setCredit(b);
    else if (GC.bandIndex(b) < GC.bandIndex(P.credit())) P.setCredit(b);
    if (GC.bandIndex(b) > 0 && !unlocked()) window.ELGrammata.openAll();      // past A1 the letters are known
  }
  function placementItems() { try { return GI.placementItems(); } catch (e) { return []; } }
  function welcome() {
    VIEW = 'welcome';
    var h = screen(), n = placementItems().length;
    h.appendChild(SH.welcome({ name: 'Áptaista', foreign: native('Καλώς ήρθατε'), lead: 'Practise Greek with short games. Speak is for speaking, with the sound written in Latin letters. Script is for the letters, and then the word and grammar games. You can change between them at any time.',
      isNew: 'Start at the beginning: first phrases by sound, and the letters a few at a time', levels: STARTS,
      on: function (b, isNew) {
        chooseLevel(b, false, isNew);
        // the letters do not ask again what the learner has just said
        if (isNew && window.ELAbc && window.ELAbc.state) { var st = window.ELAbc.state(); if (!st.who) { st.who = 'new'; window.ELAbc.save(); } }
        if (!isNew && GC.bandIndex(b) > 0 && window.ELSpeak) window.ELSpeak.setMode('script'); board(); if (isNew && window.Hoy) window.Hoy.startAtFirst(function () { if (VIEW === 'board') board(); }); },
      test: n >= 6 ? { n: n, note: 'It is in Greek letters. If you cannot read them, choose I am new', on: function () { placement(); } } : null }));
  }
  /* Three questions a band, the easiest first, in Greek letters (shared/shelf.js). */
  function placement() {
    VIEW = 'place';
    var items = placementItems().map(function (x) {
      if (x.item) {
        x.node = el('div', 'g-prompt is-el arc-place-q');
        x.node.setAttribute('lang', 'el');
        x.item.prompt.split('＿＿＿').forEach(function (part, i) {
          if (i) x.node.appendChild(el('span', 'g-gap', '＿＿＿'));
          if (part) x.node.appendChild(UI.grText(part, 'full', null));
        });
        x.tense = x.item.cue || null;
      }
      x.optNode = function (o) { return UI.grText(o, 'full', null); };
      return x;
    });
    SH.placement({ screen: screen, items: items, bands: GC.BANDS, foreign: null,
      start: function () { if (window.ELSpeak && unlocked()) window.ELSpeak.setMode('script'); board(); },
      leave: function () { if (started()) { if (NAV.length) redraw(); else board(); } else welcome(); },
      done: function (lvl, ok) { chooseLevel(lvl, ok > 0); } });
  }



  /* ---- records per shape (one for each clock mode) ---------------------------------- */
  function modeKey(g, m) { return g.key + ':' + m; }


  /* ---- the sheet: which mode, and which topics ----------------------------------------- */
  function chosen(key) { var a = loadArc(); return (a.sel && a.sel[key]) || []; }
  function saveChosen(key, ts) { var a = loadArc(); a.sel = a.sel || {}; a.sel[key] = ts; saveArc(a); }
  function chosenWordTheme() {
    var a = loadArc(), id = a.wtheme;
    if (!id) return '';
    return GI.grindThemes().some(function (t) { return t.id === id; }) ? id : '';
  }
  function saveWordTheme(id) { var a = loadArc(); a.wtheme = id || ''; saveArc(a); }
  function unitsFor(g) {
    if (!window.ELCheck) return [];
    return window.ELCheck.UNITS.filter(function (u) {
      return u.k === g.kind && GI.bank(u.k).some(function (r) { return u.t == null || r.t === u.t; });
    });
  }
  function hasCard(k) { var c = window.EL_CARDS; return !!(c && k && c[k]); }
  function unitLabel(u) { return SH.title(el('span'), u.label.en, native(u.label.el)); }

  /* ---- the Verbs tile's "Which verbs" row: all, irregular or regular --------------------- */
  function irrPref() {
    var v = loadArc().irr || {};
    return { mode: v.mode === 'irr' || v.mode === 'reg' ? v.mode : 'all', verbs: Array.isArray(v.verbs) ? v.verbs.slice() : [] };
  }
  function saveIrr(p) { var a = loadArc(); a.irr = { mode: p.mode, verbs: p.verbs }; saveArc(a); }
  /* The filter a round starts with, or null when every verb is wanted. Only the Verbs tile asks. */
  function irrFilter(g) {
    if (g.key !== 'rimata') return null;
    var p = irrPref();
    return p.mode === 'all' ? null : { mode: p.mode, verbs: p.mode === 'irr' ? p.verbs : [] };
  }
  function verbEn(inf) {
    var v = (window.EL_VERBS || []).filter(function (x) { return x.inf === inf; })[0];
    return v ? String(v.en).split(/[,;]/)[0] : '';
  }
  function verbRank(inf) {
    var v = (window.EL_VERBS || []).filter(function (x) { return x.inf === inf; })[0];
    return v ? v.rank : 1e9;
  }
  /* Irregular verbs with sentences in the chosen tenses (any tense when none is chosen), commonest first. */
  function irrVerbList(topics) {
    var seen = {}, out = [];
    GI.gapPool('rimata', { topics: topics }).forEach(function (r) {
      if (GI.isIrr(r) && !seen[r.v]) { seen[r.v] = 1; out.push(r.v); }
    });
    return out.sort(function (a, b) { return verbRank(a) - verbRank(b); });
  }
  /* Builds the row into wrap. refresh() re-reads the tense chips; onCount(n) says how many sentences a round could ask. */
  function irrSection(wrap, g, onCount) {
    var box = el('div', 'arc-irrsel');
    var modes = el('div', 'arc-chips'), verbsBox = el('div', 'arc-chips arc-vchips'), count = el('p', 'arc-sub arc-irrcount');
    var pref = irrPref(), showAll = false, mby = {};
    var LABEL = [['all', 'All'], ['irr', 'Irregular and changing'], ['reg', 'Regular']];
    function paint() {
      var topics = chosen(g.key), list = irrVerbList(topics);
      var keep = pref.verbs.filter(function (v) { return list.indexOf(v) !== -1; });
      if (keep.length !== pref.verbs.length) { pref.verbs = keep; saveIrr(pref); }
      Object.keys(mby).forEach(function (k) { mby[k].classList.toggle('on', k === pref.mode); mby[k].setAttribute('aria-pressed', k === pref.mode ? 'true' : 'false'); });
      clear(verbsBox);
      verbsBox.hidden = pref.mode !== 'irr';
      if (pref.mode === 'irr') {
        var shown = showAll ? list : list.slice(0, 12);
        pref.verbs.forEach(function (v) { if (shown.indexOf(v) === -1) shown.push(v); });
        shown.forEach(function (v) {
          var b = button('arc-chip arc-vchip' + (pref.verbs.indexOf(v) !== -1 ? ' on' : ''), null, function () {
            var i = pref.verbs.indexOf(v);
            if (i === -1) pref.verbs.push(v); else pref.verbs.splice(i, 1);
            saveIrr(pref); paint();
          });
          b.setAttribute('aria-pressed', pref.verbs.indexOf(v) !== -1 ? 'true' : 'false');
          b.appendChild(UI.gr(v, 'arc-vchip-el'));
          b.appendChild(el('span', 'arc-vchip-en', verbEn(v)));
          verbsBox.appendChild(b);
        });
        if (list.length > 12) {
          verbsBox.appendChild(button('arc-chip arc-vchip-more', showAll ? 'Show fewer' : 'Show all (' + list.length + ')', function () { showAll = !showAll; paint(); }));
        }
      }
      var n = GI.gapPool('rimata', { topics: topics, irr: irrFilter(g) || undefined }).length;
      var f = irrFilter(g);
      count.textContent = !n ? 'No sentences match these choices. Choose other tenses or verbs.'
        : n + (n === 1 ? ' sentence' : ' sentences') + (f ? ' to practise. Practice round, no record.' : '');
      count.classList.toggle('none', !n);
      onCount(n);
    }
    LABEL.forEach(function (m) {
      mby[m[0]] = button('arc-chip', m[1], function () { pref.mode = m[0]; saveIrr(pref); paint(); });
      modes.appendChild(mby[m[0]]);
    });
    box.appendChild(el('div', 'arc-group', 'Which verbs'));
    box.appendChild(modes);
    box.appendChild(verbsBox);
    box.appendChild(count);
    wrap.appendChild(box);
    return paint;
  }

  function sheet(g, noPush) {
    if (g.key === 'grammata') { lettersTile().on(); return; }
    if (noPush) VIEW = 'sheet'; else pushView('sheet', function () { sheet(g, true); });
    var h = screen();
    var wrap = el('div', 'arc-stats');
    wrap.style.setProperty('--g', g.hue);
    wrap.appendChild(topBar(g.en, g.el));
    wrap.appendChild(el('p', 'arc-sub', g.rule));
    if (g.kind === 'paizo' && GI.novice()) wrap.appendChild(el('p', 'arc-sub', 'For now: ' + startLine().toLowerCase() + '. The rest comes in when you are past Unit 2, or at a higher level.'));
    var gspan = GI.GRAMMAR_KINDS.indexOf(g.kind) !== -1 ? GI.bandSpan(g.kind) : null;
    if (gspan && GC.bandIndex(gspan[0]) > bandIx()) wrap.appendChild(el('p', 'arc-sub arc-above', 'Starts at ' + gspan[0] + ', above your level. You can play it all the same; read the card first.'));

    var units = unitsFor(g), onTense = null, startBtns = [], irrOpen = true;
    if (units.length > 1) {
      wrap.appendChild(el('div', 'arc-group', 'Topics'));
      var chips = el('div', 'arc-chips');
      var sel = chosen(g.key), byKey = {};
      var all = button('arc-chip', 'All of them');
      var paint = function () {
        all.classList.toggle('on', !sel.length);
        Object.keys(byKey).forEach(function (k) { byKey[k].classList.toggle('on', sel.indexOf(k) !== -1); });
        if (onTense) onTense();
      };
      all.addEventListener('click', function () { sel = []; saveChosen(g.key, sel); paint(); });
      chips.appendChild(all);
      units.forEach(function (u) {
        var key = u.t;
        var b = button('arc-chip', null, function () {
          var i = sel.indexOf(key);
          if (i === -1) sel.push(key); else sel.splice(i, 1);
          saveChosen(g.key, sel); paint();
        });
        b.appendChild(unitLabel(u));
        byKey[key] = b;
        if (hasCard(u.card)) {
          var cw = el('span', 'arc-chipwrap');
          cw.appendChild(b);
          cw.appendChild(button('arc-chipq', '?', function () { cardScreen(u.card, u); }, 'Card: ' + u.label.en));
          chips.appendChild(cw);
        } else chips.appendChild(b);
      });
      wrap.appendChild(chips);
      if (g.key === 'rimata' && window.EL_IRREGULAR) {
        onTense = irrSection(wrap, g, function (n) {
          irrOpen = n > 0;
          startBtns.forEach(function (b) { b.disabled = !irrOpen; });
        });
      }
      paint();
    } else if (units.length === 1 && hasCard(units[0].card)) {
      wrap.appendChild(button('arc-wtbtn', 'Read the card', function () { cardScreen(units[0].card, units[0]); }));
    }

    if (g.cards && g.cards.length) {
      g.cards.forEach(function (c) {
        if (hasCard(c.key)) wrap.appendChild(button('arc-wtbtn', 'Card: ' + c.label, function () { cardScreen(c.key); }));
      });
    }

    if (g.key === 'frasis') {
      var pfocus = chosenFocus(), pcov = el('div', 'arc-progress'), pcovLine = el('div', 'arc-progress-all');
      pcov.appendChild(pcovLine);
      wrap.appendChild(pcov);
      /* Under a round's worth of your own phrases ready today, the sheet says so and offers more. */
      var lowBox = el('div', 'arc-mine-low'), lowTxt = el('p', 'arc-sub');
      var lb = button('arc-wtbtn', 'Add phrases', function () { knownScreen(g, true); });
      lowBox.appendChild(lowTxt); lowBox.appendChild(lb); wrap.appendChild(lowBox);
      var paintLow = function () {
        var r = pfocus.indexOf('mine') !== -1 && GI.mineReady ? GI.mineReady(focusThemes(pfocus)) : null;
        lowBox.hidden = !(r && r.low);
        if (r && r.low) lowTxt.textContent = 'Only ' + r.ready + ' of your phrases ' + (r.ready === 1 ? 'is' : 'are') + ' ready to practise today. Add more to keep your rounds full.';
      };
      var paintCov = function () { paintLow(); pcovLine.textContent = GI.phraseCoverage(focusThemes(pfocus)).text; };
      paintCov();
      var fthemes = Object.keys(GI.phraseList().byTheme);
      if (fthemes.length > 1) {
        wrap.appendChild(el('div', 'arc-group', 'Topics to focus on'));
        var fchips = el('div', 'arc-chips arc-focus'), fby = {};
        var fall = button('arc-chip', 'All topics');
        var paintF = function () {
          fall.classList.toggle('on', !pfocus.length);
          Object.keys(fby).forEach(function (k) { fby[k].classList.toggle('on', pfocus.indexOf(k) !== -1); });
        };
        fall.addEventListener('click', function () { pfocus = []; saveFocus(pfocus); paintF(); paintCov(); });
        fchips.appendChild(fall);
        var mine = myPhrases();
        if (mine.length) fthemes.unshift('mine');
        fthemes.forEach(function (t) {
          fby[t] = button('arc-chip', t === 'mine' ? 'My phrases (' + mine.length + ')' : knownThemeLabel(t), function () {
            var i = pfocus.indexOf(t);
            if (i === -1) pfocus.push(t); else pfocus.splice(i, 1);
            saveFocus(pfocus); paintF(); paintCov();
          });
          fchips.appendChild(fby[t]);
        });
        paintF();
        wrap.appendChild(fchips);
      }
      wrap.appendChild(button('arc-wtbtn', 'Choose your own phrases', function () { knownScreen(g, true); }));
      wrap.appendChild(button('arc-wtbtn', 'Tick the phrases you know', function () { knownScreen(g); }));
    }

    if (g.key === 'lexeis') {
      var wt = chosenWordTheme();
      var prog = el('div', 'arc-progress');
      var paintProgress = function () {
        clear(prog);
        var cv = GI.coverage(wt || null);
        prog.appendChild(el('div', 'arc-progress-all', cv.text));
        if (cv.theme) prog.appendChild(el('div', 'arc-progress-theme', cv.theme.text));
      };
      paintProgress();
      wrap.appendChild(prog);
      wrap.appendChild(button('arc-wtbtn', 'Word test: type the words you know', function () { wordTest(g); }));
      wrap.appendChild(el('p', 'arc-sub arc-wtsub', 'No clock. The ones you get right are never asked again.'));
      var themes = GI.grindThemes();
      if (themes.length) {
        wrap.appendChild(el('div', 'arc-group', 'Theme'));
        var tchips = el('div', 'arc-chips'), tby = {};
        var paintT = function () { Object.keys(tby).forEach(function (k) { tby[k].classList.toggle('on', k === (wt || '')); }); };
        var tchip = function (id, label) {
          tby[id] = button('arc-chip', label, function () { wt = id; saveWordTheme(id); paintT(); paintProgress(); });
          tchips.appendChild(tby[id]);
        };
        tchip('', 'Commonest at your level');
        themes.sort(function (a, b) { return a.label < b.label ? -1 : 1; }).forEach(function (t) { tchip(t.id, t.label); });
        paintT();
        wrap.appendChild(tchips);
      }
    }

    var plays = GS.profileOf(modeKey(g, 't')).plays + GS.profileOf(modeKey(g, 'c')).plays;
    if (plays) wrap.appendChild(button('arc-wtbtn', 'Your rounds', function () { stats(g); }));
    var best = GS.pb(modeKey(g, 'c'));
    var start = SH.start({ calm: function () { startShelf(g, 't'); }, clock: function () { startShelf(g, 'c'); }, best: best ? num(best) : '' });
    start.buttons.forEach(function (b) { b.disabled = !irrOpen; startBtns.push(b); });
    wrap.appendChild(start);
    h.appendChild(wrap);
  }
  /* Conversations: the fourth tile on the top row. Every example conversation, with its voices. */
  var CONVO_HUE = '#6a4a8a';
  function convoTile() {
    var C = window.ELConvo, all = C.all(), done = all.filter(function (c) { return C.passes(c.id) > 0; }).length;
    return { en: 'Conversations', foreign: native('Διάλογοι'), hue: CONVO_HUE, cls: 'arc-convo-tile', on: function () { convoScreen(); },
      note: done ? done + ' of ' + all.length + ' passed' : null };
  }
  function convoScreen(noPush) {
    if (noPush) VIEW = 'convos'; else pushView('convos', function () { convoScreen(true); });
    var h = screen();
    var wrap = el('div', 'arc-stats');
    wrap.style.setProperty('--g', CONVO_HUE);
    wrap.appendChild(topBar('Conversations', 'Διάλογοι'));
    wrap.appendChild(el('p', 'arc-sub', 'Example dialogues with voices. Listen to the conversation, then practise your part.'));
    var box = el('div', 'cv-sheet');
    window.ELConvo.section(box, [], function () { convoScreen(true); }, function (v) { VIEW = v === 'sheet' ? 'convo' : v; toTop(); });
    wrap.appendChild(box);
    h.appendChild(wrap);
  }

  function chosenFocus() { var f = loadArc().focus; return Array.isArray(f) ? f.slice() : []; }
  function saveFocus(f) { var a = loadArc(); a.focus = f; saveArc(a); }
  /* My phrases: the learner's own list of phrase ids. As a topic it is 'mine' in the focus,
   * and it reaches the round as 'id:<phrase id>' entries in the themes array. */
  function myPhrases() { var m = loadArc().pmine; return Array.isArray(m) ? m.slice() : []; }
  function saveMine(m) { var a = loadArc(); a.pmine = m; saveArc(a); }
  function focusThemes(f) {
    var out = [];
    (f || []).forEach(function (t) {
      if (t === 'mine') myPhrases().forEach(function (id) { out.push('id:' + id); });
      else out.push(t);
    });
    return out;
  }
  function startShelf(g, m, extra) {
    VIEW = 'round';                       // the sheet owns the history entry; a round shares it
    var cfg = { key: modeKey(g, m), title: g.en, kind: g.kind, hue: g.hue, onExit: leaveRound };
    if (m === 't') { cfg.count = 10; cfg.duration = null; } else cfg.duration = 60000;
    var sel = chosen(g.key);
    if (sel.length) cfg.topics = sel;
    var irf = irrFilter(g);
    if (irf) { cfg.irr = irf; cfg.noRecord = true; }       // practice round: never sets or beats the tile's record
    if (g.key === 'lexeis') { var wth = chosenWordTheme(); if (wth) cfg.theme = wth; }
    if (g.key === 'frasis' && focusThemes(chosenFocus()).length) cfg.themes = focusThemes(chosenFocus());     // the Play mix ignores the focus
    if (extra) Object.keys(extra).forEach(function (k) { cfg[k] = extra[k]; });
    window.GameRound.run(host(), cfg);
  }
  /* Talk mode's phrase practice: ten phrases led by the sound, from the topics in focus. */
  function practisePhrases() {
    var g = GAMES.filter(function (x) { return x.key === 'frasis'; })[0];
    if (g) startShelf(g, 't', { talk: true });
  }
  /* The word test (shared/shelf.js): right = learnt for good; nearly, wrong or "I don't know" = new for tomorrow. */
  function wordTest(g) {
    VIEW = 'wtest';
    SH.wordTest({ screen: screen, hue: g.hue, foreign: null, dir: null, live: function () { return VIEW === 'wtest'; },
      GI: GI, UI: UI, start: GI.bandStart(band()), fromStart: bandIx() > 0, text: function (e) { return e.el; },
      speaker: function (e) { return UI.speaker(e.el, 'el'); }, say: function (e) { if (window.EL.autoplay) window.EL.autoplay(e.el, 'el'); },
      store: { load: function () { return loadArc().wordTest || {}; }, save: function (o) { var a = loadArc(); a.wordTest = o; saveArc(a); } },
      sfx: function (k) { try { GS.sfx(k); } catch (e) {} }, done: redraw });
  }
  // ten untimed questions on one unit (from a card or a check result)
  function practiceUnit(u) {
    var ga = loadArc(); if (ga.guideUnit === u.id) { delete ga.guideUnit; saveArc(ga); }
    var g = GAMES.filter(function (x) { return x.kind === u.k; })[0];
    if (!g) return;
    // the round goes back to the game's sheet, so a card under it gives its place to the sheet
    var under = false;
    while (NAV.length && NAV[NAV.length - 1].v === 'card') { NAV.pop(); under = true; }
    if (!NAV.length || NAV[NAV.length - 1].v !== 'sheet') {
      var entry = { v: 'sheet', draw: function () { sheet(g, true); } };
      if (under) NAV.push(entry); else pushView(entry.v, entry.draw);
    }
    VIEW = 'round';
    var cfg = { key: modeKey(g, 't'), title: g.en, kind: g.kind, hue: g.hue, onExit: leaveRound, count: 10, duration: null };
    if (u.t) cfg.topics = [u.t];
    window.GameRound.run(host(), cfg);
  }

  /* ---- the progress panel --------------------------------------------------------------- */
  var STATUS_TEXT = { dominado: 'got it', casi: 'nearly', aprender: 'to learn', sin: 'not tried' };
  function bar(n, of, hue) {
    var b = el('div', 'arc-bar');
    var f = el('i');
    f.style.setProperty('width', (of ? Math.min(100, Math.round(100 * n / of)) : 0) + '%');
    if (hue) f.style.setProperty('background', hue);
    b.appendChild(f);
    return b;
  }
  function unitChip(u, status, onTap) {
    var b = el('button', 'arc-tchip');
    b.type = 'button';
    b.setAttribute('data-s', status);
    b.appendChild(el('i', 'arc-tdot'));
    b.appendChild(unitLabel(u));
    b.setAttribute('aria-label', u.label.en + ', ' + STATUS_TEXT[status]);
    if (onTap) b.addEventListener('click', onTap);
    return b;
  }
  function ago(ms) {
    if (!ms) return null;
    var d = Math.floor((Date.now() - ms) / 86400000);
    return d <= 0 ? 'today' : d === 1 ? 'yesterday' : d + ' days ago';
  }
  function progressPanel() {
    var C = window.ELCheck;
    var pr = C.progress();
    var panel = el('section', 'arc-prog');

    var w = pr.words;
    var rw = el('button', 'arc-prow');
    rw.type = 'button';
    rw.appendChild(el('span', 'arc-prow-k', 'Words'));
    rw.appendChild(el('span', 'arc-prow-v', w.of ? GI.thousands(w.n) + ' of ' + GI.thousands(w.of) : 'coming soon'));
    rw.appendChild(bar(w.n, w.of, '#3f6b3a'));
    rw.appendChild(el('span', 'arc-prow-s', w.of ? 'the ' + GI.thousands(w.of) + ' commonest words' + (w.met ? ' · ' + GI.thousands(w.met) + ' more met' : '') + ' · by theme ›' : 'words are on the way'));
    rw.addEventListener('click', function () { wordsDetail(); });
    panel.appendChild(rw);

    var rv = el('div', 'arc-prow');
    rv.appendChild(el('span', 'arc-prow-k', 'Grammar'));
    rv.appendChild(el('span', 'arc-prow-v', pr.verbs + (pr.verbs === 1 ? ' verb known' : ' verbs known') + ' · tenses and grammar'));
    var chips = el('div', 'arc-tchips');
    C.UNITS.forEach(function (u) {
      if (!GI.bank(u.k).some(function (r) { return u.t == null || r.t === u.t; })) return;
      chips.appendChild(unitChip(u, pr.units[u.id], hasCard(u.card) ? function () { cardScreen(u.card, u); } : null));
    });
    rv.appendChild(SH.key());
    rv.appendChild(chips);
    if (C.ladder().length) {
      var at = C.lastCheckAt();
      var sub = el('span', 'arc-prow-s', at ? 'last check ' + ago(at) + ' · ' : 'no check yet · ');
      sub.appendChild(button('arc-link', 'take the check', checkRun));
      sub.appendChild(el('span', null, ' · '));
      sub.appendChild(button('arc-link', 'what do I already know?', checkAll));   // optional: every band
      rv.appendChild(sub);
    }
    panel.appendChild(rv);

    var ph = pr.phrases;
    var rf = el('div', 'arc-prow');
    rf.appendChild(el('span', 'arc-prow-k', 'Phrases'));
    rf.appendChild(el('span', 'arc-prow-v', ph.of ? GI.thousands(ph.n) + ' of ' + GI.thousands(ph.of) : 'coming soon'));
    rf.appendChild(bar(ph.n, ph.of, '#8a5f0e'));
    panel.appendChild(rf);
    return panel;
  }
  function wordsDetail(noPush) {
    if (!noPush) pushView('words', function () { wordsDetail(true); });
    var h = screen();
    var G = GI.grindList(), wrap = el('div', 'arc-stats');
    wrap.appendChild(topBar('Words'));
    var cv = GI.coverage(null);
    wrap.appendChild(el('p', 'arc-sub', 'A word counts as known when you have typed it right, or got it right on two different days. Until then it is met: ' + GI.thousands(cv.met || 0) + ' met. ' + GI.thousands(G.list.length) + ' in all; ' + cv.text + '.'));
    wrap.appendChild(el('div', 'arc-group', 'By theme'));
    GI.grindThemes().sort(function (a, b) { return a.label < b.label ? -1 : 1; }).forEach(function (t) {
      var c = GI.coverage(t.id).theme;
      var r = el('div', 'arc-drow');
      r.appendChild(el('span', 'arc-drow-k', t.label));
      r.appendChild(el('span', 'arc-drow-v', c.n + ' of ' + c.of));
      r.appendChild(bar(c.n, c.of, '#3f6b3a'));
      wrap.appendChild(r);
    });
    h.appendChild(wrap);
  }

  /* ---- the weekly check ------------------------------------------------------------------- */
  // a card with the reason for it under it
  function spot(node, label, why) {
    var w = el('div', 'arc-say');
    w.appendChild(node);
    if (why) w.appendChild(el('p', 'arc-spot-why', why));
    return w;
  }
  function unitNames(us) {
    var n = us.map(function (u) { return u.en; });
    if (n.length > 3) return 'all ' + n.length + ' topics';
    return n.length < 2 ? n.join('') : n.slice(0, -1).join(', ') + ' and ' + n[n.length - 1];
  }
  /* The level moves up by itself (ELCheck moveUp); the board then shows what is
   * new until the learner opens it. */
  function autoMoveUp() {
    var K = window.ELCheck;
    if (!K || !K.moveUp || !window.Profile) return;
    var up = K.moveUp();
    if (!up) return;
    var from = window.Profile.current();
    window.Profile.set(up);
    var nu = K.newUnitsOf(up)[0] || null;
    var a = loadArc();
    a.lvlUp = { from: from, to: up, why: K.newUnitsOf(from).map(function (u) { return { en: u.label.en }; }),
                unit: nu ? nu.id : null, unitEn: nu ? nu.label.en : null };
    saveArc(a);
  }
  function stayAt(bd) {
    if (window.Profile) window.Profile.set(bd);
    if (window.ELCheck && window.ELCheck.hold) window.ELCheck.hold(bd);
    var a = loadArc(); delete a.lvlUp; delete a.guideUnit; saveArc(a);
  }
  function levelUpCard(u) {
    var nu = u.unit ? window.ELCheck.unitById(u.unit) : null;
    var c = el('div', 'arc-check arc-up');
    c.appendChild(el('span', 'arc-check-k', '🎉 You move up to ' + u.to));
    c.appendChild(el('b', null, nu ? 'New: ' + nu.label.en : 'Level ' + u.to));
    c.appendChild(el('span', 'arc-check-s', nu
      ? (hasCard(nu.card) ? 'Start with its card: when it is used and how it is formed. Then ten questions.' : 'Ten questions to practise it.')
      : 'Your rounds now follow the new level.'));
    var row = el('div', 'arc-check-row');
    var go = el('button', 'arc-btn on', nu ? (hasCard(nu.card) ? 'See ' + nu.label.en : 'Practise ' + nu.label.en) : 'Got it');
    go.type = 'button';
    go.addEventListener('click', function () {
      var a = loadArc(); delete a.lvlUp; if (nu) a.guideUnit = nu.id; saveArc(a);
      if (nu && hasCard(nu.card)) cardScreen(nu.card, nu);
      else if (nu) practiceUnit(nu);
      else board();
    });
    var stay = el('button', 'arc-btn', 'Stay at ' + u.from);
    stay.type = 'button';
    stay.addEventListener('click', function () { stayAt(u.from); board(); });
    row.appendChild(go); row.appendChild(stay);
    c.appendChild(row);
    return c;
  }
  function guideNode() {
    var a = loadArc();
    if (a.lvlUp) {
      var u = a.lvlUp;
      return spot(levelUpCard(u), null,
        'Why: you have ' + window.ELCheck.NEED + ' right answers in ' + (u.why && u.why.length ? unitNames(u.why) : 'your level') +
        ', so you move up to ' + u.to + '. You can change level whenever you like.');
    }
    if (window.ELCheck && window.ELCheck.due()) {
      return checkCard();
    }
    return null;
  }
  // for the Speak screen: settle any move up first, then the guided node (or null)
  function guideFor() { autoMoveUp(); return guideNode(); }

  function checkCard() {
    var c = el('div', 'arc-check');
    c.appendChild(el('span', 'arc-check-k', 'Weekly check'));
    c.appendChild(el('b', null, 'Go over what your level covers'));
    c.appendChild(el('span', 'arc-check-s', 'Three sentences on each tense and topic, no clock. Stop when you like: it then says what to practise.'));
    var row = el('div', 'arc-check-row');
    row.appendChild(button('arc-btn on', 'Start the check', checkRun));
    row.appendChild(button('arc-btn', 'Later', function () { window.ELCheck.snooze(); board(); }));
    c.appendChild(row);
    return c;
  }
  /* all === true is the optional run through every band ("what do I already
   * know?"); otherwise the weekly check, over your own level. A click handler
   * passes an event, which is not true. */
  function checkRun(all) {
    var s = window.ELCheck.session(null, { all: all === true });
    pushView('check', function () { drawCheck(s); });
    drawCheck(s);
  }
  function checkAll() { checkRun(true); }
  function gapLevelFor(g) {
    return GC.sentenceLevel(g.b || 'A1');
  }
  function drawCheck(s) {
    if (s.done) { checkResults(s); return; }
    var h = screen(), u = s.unit(), g = s.item(), lvl = gapLevelFor(g);
    function sentence(text, cls) {
      var q = el('div', cls);
      q.setAttribute('lang', 'el');
      text.split('＿＿＿').forEach(function (part, i) {
        if (i) q.appendChild(el('span', 'g-gap', '＿＿＿'));
        if (part) q.appendChild(UI.grText(part, lvl, null));
      });
      return q;
    }
    var q = g.lz ? el('div', 'g-prompt arc-check-q', g.q) : sentence(g.q.replace(/___+/g, '＿＿＿'), 'g-prompt is-el arc-check-q'), w = window.Round.whole(g.q.replace(/___+/g, '＿＿＿'), g.a);
    if (g.c) { var wrapQ = el('div'); wrapQ.appendChild(q); wrapQ.appendChild(el('div', 'g-cue', g.c)); q = wrapQ; }
    h.appendChild(SH.checkQuestion({ top: topBar('Weekly check'), unit: u.label.en, foreign: null, at: s.index(), of: s.count(), step: s.step(), steps: s.steps(),
      item: { node: q, peek: g.e, options: GC.shuffle(GI.optionsFor(g).slice()), right: g.a, accept: g.x, optNode: function (o) { return UI.grText(o, lvl, null); } },
      answer: function (v) {
        var r = s.answer(v);
        if (!r) return null;
        r.node = UI.gr(w ? w.join('') : r.answer);
        if (window.EL && EL.autoplay) EL.autoplay(r.answer, 'el');
        return r;
      },
      next: function () { s.next(); drawCheck(s); }, stop: function () { s.stop(); drawCheck(s); } }));
  }
  function checkResults(s) {
    var C = window.ELCheck, h = host(); clear(h);
    var wrap = el('div', 'arc-stats');
    wrap.appendChild(topBar('Your check', null, goBack));
    wrap.appendChild(el('p', 'arc-sub', s.stopped
      ? 'You stopped here. This is what it shows so far.'
      : s.allRun ? 'You have been through everything.' : 'You have been through your level.'));
    wrap.appendChild(el('p', 'arc-check-sum', SH.checkVerdict(s.res)));
    if (!s.stopped && !s.allRun) wrap.appendChild(button('arc-btn', 'Try the ones above your level too', checkAll));
    var chips = el('div', 'arc-tchips');
    C.ladder().forEach(function (u) {
      var st = s.res[u.id] || 'sin';
      var c = unitChip(u, st, hasCard(u.card) ? function () { cardScreen(u.card, u); } : null);
      if (s.score[u.id]) c.appendChild(el('em', null, s.score[u.id]));
      chips.appendChild(c);
    });
    wrap.appendChild(chips);

    var cur = band(), sug = s.suggested;
    var box = el('div', 'arc-check arc-check-lvl');
    box.appendChild(el('span', 'arc-check-k', 'Your level'));
    var BI = window.ELCheck.BANDS;
    if (BI.indexOf(sug) > BI.indexOf(cur)) {
      // up: done for them, with the way back right there
      if (window.Profile) window.Profile.set(sug);
      var la = loadArc(); delete la.lvlUp; saveArc(la);
      box.appendChild(el('span', 'arc-check-k', '🎉 Your level'));
      box.appendChild(el('b', null, 'You move up to ' + sug));
      box.appendChild(el('span', 'arc-check-s', 'From your answers, ' + cur + ' is too easy for you. Your rounds now follow ' + sug + '.'));
      var srow = el('div', 'arc-check-row');
      var back = el('button', 'arc-btn', 'Stay at ' + cur);
      back.type = 'button';
      back.addEventListener('click', function () {
        stayAt(cur);
        clear(box); box.appendChild(el('b', null, 'You stay at ' + cur));
      });
      srow.appendChild(back);
      box.appendChild(srow);
    } else if (sug !== cur) {
      box.appendChild(el('b', null, 'From your answers you fit ' + sug));
      box.appendChild(el('span', 'arc-check-s', 'You are on ' + cur + ' now. Rounds follow your level.'));
      var row = el('div', 'arc-check-row');
      row.appendChild(button('arc-btn on', 'Change my level to ' + sug, function () {
        window.Profile.set(sug);
        clear(box);
        box.appendChild(el('b', null, 'Level changed to ' + sug));
      }));
      row.appendChild(button('arc-btn', 'Keep ' + cur, function () { clear(box); box.appendChild(el('b', null, 'You stay on ' + cur)); }));
      box.appendChild(row);
    } else {
      box.appendChild(el('b', null, cur + ' fits you'));
    }
    wrap.appendChild(box);

    var nu = s.nextUnit;
    if (nu) {
      var nb = el('button', 'arc-mode on arc-next');
      nb.type = 'button';
      nb.appendChild(el('b', null, 'Next to learn: ' + nu.label.en));
      nb.appendChild(el('span', null, hasCard(nu.card) ? 'a short card, then ten questions' : 'ten questions to practise it'));
      nb.addEventListener('click', function () {
        var a = loadArc(); a.guideUnit = nu.id; saveArc(a);      // the card then points at its practice button
        if (hasCard(nu.card)) cardScreen(nu.card, nu); else practiceUnit(nu);
      });
      wrap.appendChild(spot(nb, null, 'Why: it is the first one you have not got yet.'));
    } else {
      wrap.appendChild(el('p', 'arc-sub', 'Nothing left to learn from what we tested.'));
    }
    wrap.appendChild(button('arc-btn', 'Back to the games', goBack));
    h.appendChild(wrap);
  }

  /* ---- the cards (EL_CARDS): the little pages ------------------------------------------------
   * { kind, name:{el,en}, when:[{en}], how:{en}, table:{head,rows}, ex:[{el,en}], tip:{en} }.
   * "*x*" inside English text marks Greek. English explains; Russian is the example. */
  function en(o) { return o ? (o.en || o.el || '') : ''; }
  /* ---- tick the phrases you know ---------------------------------------------------
   * One list of every phrase, grouped by theme in band order. Ticking calls SRS.learn (the
   * phrase is never dealt again); unticking calls SRS.unlearn (the record goes, so it is new). */
  var KNOWN_THEMES = { greet: 'Greetings', intro: 'Introductions', ask: 'Asking questions', shop: 'Shopping', food: 'Food', time: 'Time', feel: 'Feelings', help: 'Asking for help', social: 'Socialising', travel: 'Travel', home: 'At home', work: 'Work', health: 'Health', weather: 'Weather', city: 'Around town', plans: 'Plans and stories', opinion: 'Opinions' };
  function knownThemeLabel(id) { return KNOWN_THEMES[id] || GI.prettyTheme(id); }
  function knownScreen(g, pick) {
    VIEW = 'known';            // keeps the sheet's history entry: back returns to the sheet
    var h = screen();
    var BANDS = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
    var G = GI.phraseList(), S = window.SRS;
    function textOf(e) { return String(e.raw.el || '').trim(); }
    var wrap = el('div', 'arc-stats arc-known');
    wrap.style.setProperty('--g', g.hue);
    wrap.appendChild(topBar(pick ? 'Choose your own phrases' : 'Phrases you know', null, function () { redraw(); }));
    wrap.appendChild(el('p', 'arc-sub', pick ? 'Tick the phrases you want to learn. With the My phrases topic on, rounds ask only these.'
      : 'Tick any phrase you already know. Ticked phrases are never asked again. Untick one to bring it back as new.'));
    /* In pick mode a tick puts the phrase on the learner's own list instead of marking it known. */
    var mineSet = {};
    myPhrases().forEach(function (id) { mineSet[id] = 1; });
    function isOn(id) { return pick ? !!mineSet[id] : S.isLearnt(id); }
    function setOn(id, on) {
      if (!pick) { if (on) S.learn(id); else S.unlearn(id); return; }
      if (on) mineSet[id] = 1; else delete mineSet[id];
      var ids = G.list.filter(function (e) { return mineSet[e.id]; }).map(function (e) { return e.id; });
      saveMine(ids);
      var f = chosenFocus(), i = f.indexOf('mine');
      if (ids.length && i === -1) f.push('mine');
      if (!ids.length && i !== -1) f.splice(i, 1);
      saveFocus(f);
    }
    var box = el('input', 'arc-wt-input arc-known-search');
    box.type = 'search'; box.placeholder = 'Search the phrases'; box.setAttribute('aria-label', 'Search the phrases');
    wrap.appendChild(box);
    var groups = {}, order = [];
    G.list.forEach(function (e) {
      var gr = groups[e.th];
      if (!gr) { gr = groups[e.th] = { th: e.th, rows: [], ix: 9 }; order.push(gr); }
      gr.rows.push(e);
      gr.ix = Math.min(gr.ix, Math.max(0, BANDS.indexOf(e.b)));
    });
    order.forEach(function (gr, i) { gr.first = i; });
    order.sort(function (a, b) { return a.ix - b.ix || a.first - b.first; });
    var all = [];
    var list = el('div', 'arc-known-list');
    order.forEach(function (gr) {
      gr.rows.sort(function (a, b) { return BANDS.indexOf(a.b) - BANDS.indexOf(b.b); });
      gr.box = el('section', 'arc-known-group');
      var head = el('div', 'arc-known-head');
      head.appendChild(el('h3', null, knownThemeLabel(gr.th)));
      var tl = el('label', 'arc-known-all');
      gr.tog = el('input'); gr.tog.type = 'checkbox';
      tl.appendChild(gr.tog); tl.appendChild(el('span', null, pick ? 'All of these' : 'I know all of these'));
      head.appendChild(tl);
      gr.box.appendChild(head);
      gr.items = [];
      gr.rows.forEach(function (e) {
        var row = el('label', 'arc-known-row');
        var cb = el('input'); cb.type = 'checkbox';
        var txt = el('span', 'arc-known-txt');
        txt.appendChild(el('span', 'arc-known-en', e.en));
        var tx = textOf(e), tw = el('span', 'arc-known-tx');
        tw.appendChild(UI.gr(tx));
        tw.appendChild(UI.tr(GI.trOf(e.raw), 'block'));
        txt.appendChild(tw);
        row.appendChild(cb); row.appendChild(txt);
        cb.addEventListener('change', function () {
          setOn(e.id, cb.checked);
          paint();
        });
        var it = { e: e, cb: cb, row: row, hay: (e.en + ' ' + EL.strip(textOf(e)) + ' ' + textOf(e) + ' ' + GI.trOf(e.raw)).toLowerCase() };
        gr.items.push(it); all.push(it);
        gr.box.appendChild(row);
      });
      gr.tog.addEventListener('change', function () {
        gr.items.forEach(function (it) {
          if (it.row.hidden) return;
          var on = isOn(it.e.id);
          if (gr.tog.checked !== on) setOn(it.e.id, gr.tog.checked);
        });
        paint();
      });
      list.appendChild(gr.box);
    });
    wrap.appendChild(list);
    function paint() {
      var q = (box.value || '').trim().toLowerCase();
      order.forEach(function (gr) {
        var shown = 0, ticked = 0;
        gr.items.forEach(function (it) {
          it.cb.checked = isOn(it.e.id);
          it.row.hidden = !!q && it.hay.indexOf(q) === -1;
          if (!it.row.hidden) { shown++; if (it.cb.checked) ticked++; }
        });
        gr.box.hidden = shown === 0;
        gr.tog.checked = shown > 0 && ticked === shown;
      });
    }
    box.addEventListener('input', paint);
    paint();
    h.appendChild(wrap);
  }

  /* A card's pages, into wrap: when it is used, how it is formed, the table, examples, the tip, irregular verbs. */
  function cardBody(c, wrap) {
    if (c.when && c.when.length) {
      wrap.appendChild(el('div', 'arc-group', 'When it is used'));
      var ul = el('ul', 'arc-when');
      c.when.forEach(function (w) { ul.appendChild(UI.rich(el('li'), en(w))); });
      wrap.appendChild(ul);
    }
    if (c.how) {
      wrap.appendChild(el('div', 'arc-group', 'How it is formed'));
      wrap.appendChild(UI.rich(el('p', 'arc-how'), en(c.how)));
    }
    if (c.table && c.table.rows && c.table.rows.length) {
      var cols = Math.max((c.table.head || []).length, c.table.rows[0].length);
      var tb = el('div', 'arc-ctable');
      tb.style.setProperty('--cols', String(cols));
      (c.table.head || []).forEach(function (hd) { tb.appendChild(UI.rich(el('span', 'arc-ct-h'), hd)); });
      c.table.rows.forEach(function (row) {
        row.forEach(function (cell, i) { tb.appendChild(UI.rich(el(i === 0 ? 'b' : 'span', 'arc-ct-c'), cell)); });
      });
      wrap.appendChild(tb);
    }
    if (c.ex && c.ex.length) {
      wrap.appendChild(el('div', 'arc-group', 'Examples'));
      c.ex.forEach(function (ex) {
        var e = el('div', 'arc-ex');
        var line = el('div', 'arc-ex-el');
        line.appendChild(UI.gr(ex.el, 'big'));
        var sp = UI.speaker(ex.el, 'el');
        if (sp) line.appendChild(sp);
        e.appendChild(line);
        e.appendChild(UI.tr(EL.translit(ex.el), 'block'));
        e.appendChild(UI.rich(el('div', 'arc-ex-en'), ex.en));
        wrap.appendChild(e);
      });
    }
    if (c.tip) {
      wrap.appendChild(el('div', 'arc-group', 'Tip'));
      wrap.appendChild(UI.rich(el('p', 'arc-how arc-tip'), en(c.tip)));
    }
    if (c.irr && c.irr.length) {
      wrap.appendChild(el('div', 'arc-group', 'Irregular verbs (tap each)'));
      wrap.appendChild(irrTabs(c.irr, UI.rich));
    }
  }
  /* A question's own card over the round, without leaving it (the feedback's "Card: ..." button). */
  function cardOver(key) {
    var c = window.EL_CARDS && window.EL_CARDS[key];
    if (!c) return;
    var ov = el('div', 'arc-over'), wrap = el('div', 'arc-stats arc-tcard');
    wrap.style.setProperty('--g', '#2f5d8a');
    function close() { if (ov.parentNode) ov.parentNode.removeChild(ov); document.removeEventListener('keydown', esc, true); }
    function esc(e) { if (e.key === 'Escape') { e.stopPropagation(); close(); } }
    var top = el('div', 'arc-stats-top');
    top.appendChild(button('arc-back', '←', close, 'Back to the question'));
    top.appendChild(SH.title(el('h2'), en(c.name), c.name && c.name.el ? native(c.name.el) : null));
    wrap.appendChild(top);
    cardBody(c, wrap);
    wrap.appendChild(button('arc-btn on arc-over-back', 'Back to the question', close));
    ov.appendChild(wrap);
    ov.setAttribute('role', 'dialog');
    ov.setAttribute('aria-label', en(c.name));
    document.body.appendChild(ov);
    document.addEventListener('keydown', esc, true);
    try { ov.scrollTop = 0; ov.querySelector('.arc-back').focus({ preventScroll: true }); } catch (e) {}
  }
  /* The button under a missed question that opens its own card, or null. */
  function cardButton(item) {
    var key = item && item.card;
    if (!hasCard(key)) return null;
    var b = button('g-peek g-cardlink', 'Card: ' + en(window.EL_CARDS[key].name), function () { cardOver(key); });
    return b;
  }
  function cardScreen(key, unit, noPush) {
    var c = window.EL_CARDS && window.EL_CARDS[key];
    if (noPush) VIEW = 'card'; else pushView('card', function () { cardScreen(key, unit, true); });
    var h = screen();
    var wrap = el('div', 'arc-stats arc-tcard');
    wrap.style.setProperty('--g', '#2f5d8a');
    var top = topBar(c ? en(c.name) : key, c && c.name ? c.name.el : null);
    wrap.appendChild(top);

    if (c) cardBody(c, wrap);
    else {
      wrap.appendChild(el('p', 'arc-sub', 'No card for this yet. Practise it all the same.'));
    }

    var u = unit || (window.ELCheck && window.ELCheck.UNITS.filter(function (x) { return x.card === key; })[0]);
    if (u && playable({ kind: u.k })) {
      var btns = el('div', 'arc-modes');
      var pb = el('button', 'arc-mode on');
      pb.type = 'button';
      pb.appendChild(el('b', null, 'Practise: ' + u.label.en + ' · 10 questions'));
      pb.appendChild(el('span', null, 'no clock, just this'));
      pb.addEventListener('click', function () { practiceUnit(u); });
      btns.appendChild(pb);
      wrap.appendChild(btns);
    }
    h.appendChild(wrap);
  }

  /* ---- the level and the settings --------------------------------------------------------------- */
  function levelPicker(noPush) {
    if (noPush !== true) pushView('level', function () { levelPicker(true); });
    var h = screen();
    var wrap = el('div', 'arc-stats');
    wrap.appendChild(topBar('Your level', null));
    wrap.appendChild(el('p', 'arc-sub', 'New words, phrases and sentences come first from this level. Explanations are in English at every level, with the Greek beside the titles.'));
    var list = el('div', 'arc-picks');
    var cur = band(), nb = isNewbie();
    var nw = el('button', 'arc-pick' + (nb ? ' on' : ''));
    nw.type = 'button';
    nw.appendChild(el('b', null, 'I am new'));
    nw.appendChild(el('span', null, nb ? 'your level now' : 'A1, from the very beginning'));
    nw.addEventListener('click', function () { if (!nb) chooseLevel('A1', false, true); else window.Profile.markPlaced(); goBack(); });
    list.appendChild(nw);
    window.Profile.all().forEach(function (pr) {
      var on = pr.name === cur && !nb;
      var b = el('button', 'arc-pick' + (on ? ' on' : ''));
      b.type = 'button';
      b.appendChild(el('b', null, pr.label));
      b.appendChild(el('span', null, on ? 'your level now' : ''));
      b.addEventListener('click', function () { if (!on) chooseLevel(pr.name); else window.Profile.markPlaced(); goBack(); });
      list.appendChild(b);
    });
    wrap.appendChild(list);
    if (placementItems().length >= 6) {
      wrap.appendChild(button('arc-wtbtn', 'Take the short test', function () { placement(); }));
    }
    h.appendChild(wrap);
  }
  function settings(noPush) {
    if (noPush) VIEW = 'settings'; else pushView('settings', function () { settings(true); });
    var h = screen();
    var wrap = el('div', 'arc-stats');
    wrap.appendChild(topBar('Settings'));
    var rows = el('div', 'arc-rows');
    rows.appendChild(SH.row('Your level', isNewbie() ? 'New (A1)' : band(), function () { levelPicker(); }));
    if (window.Backup) rows.appendChild(SH.row('Backup', '', backupOpen));
    wrap.appendChild(rows);
    wrap.appendChild(el('div', 'arc-group', 'Sound'));
    var snd = el('div', 'arc-rows');          // switches, as in the other apps
    snd.appendChild(SH.toggle('Play the answer after each question', function () { return GC.autoplay(); }, function (on) { GC.setPref('autoplay', on); }));
    snd.appendChild(SH.toggle('Game tones', function () { return !GS.silent(); }, function (on) { GS.setSilent(!on); }));
    wrap.appendChild(snd);
    wrap.appendChild(el('div', 'arc-group', 'Keyboard'));
    wrap.appendChild(button('arc-chip', 'Show the Greek keyboard guide again', function () {
      try { localStorage.removeItem('aptaista.kbd'); } catch (e) {}
    }));
    wrap.appendChild(el('div', 'arc-foot', 'Words and forms: English Wiktionary via kaikki.org, and the FrequencyWords el_50k list (both CC BY-SA 4.0).'));
    h.appendChild(wrap);
  }

  /* ---- the numbers ----------------------------------------------------------------------------------
   * Derived from the round history; anything with too little evidence shows "not yet". */
  function stats(g, noPush) {
    if (!noPush) pushView('stats', function () { stats(g, true); });
    var h = screen(), pt = GS.profileOf(modeKey(g, 't')), pc = GS.profileOf(modeKey(g, 'c'));
    var wrap = el('div', 'arc-stats');
    wrap.appendChild(topBar(g.en, g.el));
    function figs(list) {
      var box = el('div', 'arc-figs');
      list.forEach(function (x) {
        var f = el('div', 'arc-fig');
        f.appendChild(el('div', 'arc-fig-k', x[0]));
        f.appendChild(el('div', 'arc-fig-v' + (x[1] == null ? ' dim' : ''), x[1] == null ? 'not yet' : x[1]));
        if (x[2]) f.appendChild(el('div', 'arc-fig-n', x[2]));
        box.appendChild(f);
      });
      wrap.appendChild(box);
    }
    function pct(x) { return x == null ? null : Math.round(x * 100) + '%'; }
    wrap.appendChild(el('div', 'arc-h', 'Ten questions'));
    figs([['Rounds', String(pt.plays)], ['Right', pct(pt.accuracy), pt.accuracy == null ? 'needs 20 answers' : 'last ten rounds: ' + (pct(pt.recentAccuracy) || pct(pt.accuracy))]]);
    if (pc.plays) {
      wrap.appendChild(el('div', 'arc-h', 'Against the clock'));
      figs([['Rounds', String(pc.plays)], ['Record', pc.pb ? num(pc.pb) : null], ['Right', pct(pc.accuracy), pc.accuracy == null ? 'needs 20 answers' : null],
        ['Longest run right', pc.bestRun ? String(pc.bestRun) : null]]);
      if (pc.scores.length > 1) {
        var chart = el('div', 'arc-chart');
        chart.appendChild(el('h3', null, 'Last ' + Math.min(20, pc.scores.length) + ' rounds'));
        chart.appendChild(spark(pc.scores, g.hue, 300, 110));
        wrap.appendChild(chart);
      }
    }
    h.appendChild(wrap);
  }

  /* ---- never a blank screen ---------------------------------------------------------------------------------
   * A phone has no devtools: whatever goes wrong has to say so on the page. */
  var NEEDS = [
    ['GameScore', 'profileOf'], ['GameScore', 'ghostAt'], ['ELItems', 'next'], ['GameRound', 'run'],
    ['ELCheck', 'session'], ['EL', 'check'], ['EL', 'play'], ['Profile', 'credit'], ['Shelf', 'home'], ['Round', 'make'], ['Hoy', 'fromLink'], ['ELGrammata', 'path']
  ];
  function missingParts() {
    return NEEDS.filter(function (n) {
      var mod = window[n[0]];
      return !mod || typeof mod[n[1]] === 'undefined';
    }).map(function (n) { return n[0] + '.' + n[1]; });
  }
  function fail(title, detail) {
    var h = host();
    if (!h) { document.body.appendChild(el('pre', null, title + '\n' + detail)); return; }
    clear(h);
    var w = el('div', 'arc');
    w.appendChild(el('div', 'arc-brand', 'Áptaista'));
    var box = el('div', 'arc-fail');
    box.appendChild(el('b', null, title));
    box.appendChild(el('p', null, detail));
    var marks = [];
    if (window.Perf && window.Perf.BUILD) marks.push('build ' + window.Perf.BUILD);
    if (navigator.serviceWorker && navigator.serviceWorker.controller) {
      marks.push('sw ' + navigator.serviceWorker.controller.scriptURL.replace(/^.*\//, ''));
    } else marks.push('no service worker');
    box.appendChild(el('code', 'arc-fail-build', marks.join('  ·  ')));
    var b = button('arc-back', 'Clear and reload');
    b.addEventListener('click', function () {
      b.disabled = true;
      b.textContent = 'Clearing…';
      var reload = function () { location.reload(); };
      var unreg = (navigator.serviceWorker && navigator.serviceWorker.getRegistrations)
        ? navigator.serviceWorker.getRegistrations().then(function (rs) {
            return Promise.all(rs.map(function (r) { return r.unregister(); }));
          })
        : Promise.resolve();
      unreg.then(function () {
        if (!window.caches || !caches.keys) return null;
        return caches.keys().then(function (names) { return Promise.all(names.map(function (n) { return caches.delete(n); })); });
      }).then(reload, reload);
    });
    box.appendChild(b);
    w.appendChild(box);
    h.appendChild(w);
  }

  function boot() {
    try {
      var missing = missingParts();
      if (missing.length) {
        fail('Mixed versions',
             'The browser served old files from its cache next to new ones. Missing: ' + missing.join(', ') +
             '. Press Clear and reload to start again.');
        return;
      }
      window.ELGrammata.init({
        board: board, push: pushView, back: goBack,
        round: function () { VIEW = 'round'; }
      });
      if (window.ELAbc) window.ELAbc.init({
        push: function (v) { pushView(v); ABC_HIST = 1; },
        at: function (v) { if (!ABC_HIST) { pushView(v); ABC_HIST = 1; } VIEW = ABC_HIST === 2 ? 'abc' : v; },
        sub: function () { if (ABC_HIST !== 2) { pushView('abc2'); ABC_HIST = 2; } VIEW = 'abc2'; },
        back: goBack, leave: goBack,
        round: function () { VIEW = 'round'; },
        exam: function () { pushView('exam'); window.ELGrammata.examIntro(); },
        games: function () { if (window.ELSpeak) window.ELSpeak.setMode('script'); board(); },
        course: function () {
          if (!window.ELGrammata.unlocked()) { if (window.ELSpeak) window.ELSpeak.setMode('script'); board(); return; }
          pushView('grammata', function () { window.ELGrammata.path(); }); window.ELGrammata.path();
        }
      });
      if (window.ELSpeak && window.ELSpeak.init) window.ELSpeak.init({ board: board, push: pushView, back: goBack, round: function () { VIEW = 'round'; }, leave: function () { redraw(); } });
      window.GameRound.hooks({ topicLabel: topicLabel, practise: practiseTopic, next: nextAfter });
      if (!fromLink()) board();
    } catch (e) {
      fail('Something went wrong opening the app', (e && e.message ? e.message : String(e)) + '. Press Clear and reload.');
    }
  }

  /* ---- Hoy (the desk's practice round) and Backup: both live in ../shared/ ---- */
  var HOY_INIT = false;
  function hoyCard() {
    if (!window.Hoy) return null;
    if (!HOY_INIT) {
      HOY_INIT = true;
      window.Hoy.init({
        ns: 'aptaista.', lang: 'el', htmlLang: 'el', foreign: 'Σήμερα', host: host,
        check: function (given, o) { return window.EL.check(given, [o.x].concat(o.alts || [])); },
        level: band, tr: function (t) { return lettersKnown() ? null : window.EL.translit(t); }, speaker: function (t) { return UI.speaker(t, 'el'); },
        onOpen: function () { pushView('hoy', function () { window.Hoy.open(host()); }); }, onExit: goBack,
        top: function (t) { return topBar(t); },
        newLine: todayNewLine,
        strings: { deskAt: 'The full course is on a computer, at:', newLead: 'Do its lessons there, then practise them here. Lesson 1 starts with these words.' }
      });
    }
    return window.Hoy.card();
  }
  /* The desk's link and QR code end in the place, #A1-1.1: the app opens on Today there. */
  function fromLink() {
    hoyCard();
    return window.Hoy.fromLink(function (at) {
      if (!window.Profile.placed()) { chooseLevel(GC.BANDS.indexOf(at.band) === -1 ? 'A1' : at.band); }
      board();
      pushView('hoy', function () { window.Hoy.open(host()); });
      window.Hoy.open(host());
    }, board);
  }
  // a topic of the games ('briathra:caite') as the weekly check names it
  function unitOfTopic(t) {
    var k = String(t || '').split(':')[0], x = String(t || '').slice(k.length + 1);
    return window.ELCheck.UNITS.filter(function (u) { return u.k === k && u.t === x; })[0] || window.ELCheck.UNITS.filter(function (u) { return u.k === k && u.t == null; })[0] || null;
  }
  function topicLabel(t) {
    var u = unitOfTopic(t), g = u && GAMES.filter(function (x) { return x.kind === u.k; })[0];
    return !u ? null : u.t && g ? g.en + ', ' + u.label.en : u.label.en;
  }
  function practiseTopic(t) { var u = unitOfTopic(t); if (u) practiceUnit(u); }
  function backupOpen() {
    pushView('backup', function () { settings(true); });
    window.Backup.open(host(), { ns: 'aptaista.', name: 'Áptaista', lang: 'en', top: function (t) { return topBar(t); } });
  }

  window.ELArcade = { hoyCard: hoyCard, checkCard: checkCard, welcome: welcome, placement: placement, allGames: allGames, progressPage: progressPage, packsPage: packsPage, readsIt: readsIt, guideNode: guideFor, practisePhrases: practisePhrases, themeLabels: knownThemeLabel, board: board, knownScreen: knownScreen, cardScreen: cardScreen, cardButton: cardButton, checkRun: checkRun, sheet: sheet,
    GAMES: GAMES, levelPicker: levelPicker, settings: settings, startShelf: startShelf };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();

  /* UPDATES. The worker installs a new version in the background and takes over,
   * but a home-screen app resumes from memory and could stay old for days. So: look
   * for a new version every time the app comes back to the front, and when one has
   * taken over, reload at once on the board, or the next time the board is drawn
   * if a round or a test is on screen (never in the middle of one). */
  if ('serviceWorker' in navigator) {
    var hadController = !!navigator.serviceWorker.controller;
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('./sw.js').then(function (reg) {
        document.addEventListener('visibilitychange', function () {
          if (document.visibilityState === 'visible') { try { reg.update(); } catch (e) {} }
        });
      }).catch(function () {});
    });
    navigator.serviceWorker.addEventListener('controllerchange', function () {
      if (!hadController) { hadController = true; return; }   // the first install: already current
      UPDATE_READY = true;
      if (VIEW === 'board') location.reload();
    });
  }
})();
