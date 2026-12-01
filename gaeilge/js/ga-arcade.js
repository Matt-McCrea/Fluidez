/* ============================================================================
 * GA ARCADE: Líofa's whole application layer (ported from Fluidez js/arcade.js).
 *
 *   1. THE BOARD. A big Imir (the mix), a row of three (Briathra, Focail, Frásaí) and
 *      Conversations, then the grammar games under English headings by what they train
 *      (GROUPS), each with the bands it covers. Every game plays at every level. A tile whose
 *      bank is empty says "ag teacht" and is not tappable: a missing bank never crashes.
 *   2. THE SHEET: Go réidh (10 questions, no clock) or In aghaidh an chloig (60 s),
 *      and a tense / topic picker.
 *   3. DO DHUL CHUN CINN: progress panel, the word test (Triail focal), the weekly
 *      check, the cards (GA_CARDS) and a placement test on first open.
 *   4. A service worker of its own that looks for updates whenever the app returns.
 * Everything keeps to localStorage keys that start `liofa.`.
 * ========================================================================== */
(function () {
  var UI = window.UI, GS = window.GameScore, GI = window.GAItems, GC = window.GACore;
  var T = UI.t;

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
  var bi = UI.bi;                           // a title: English, with its Irish beside it
  function biEl(tag, cls, en, ga) { return bi(el(tag, cls), en, ga); }
  function biButton(cls, en, ga, fn) { var b = button(cls, null, fn); return bi(b, en, ga); }
  function num(n) { return String(Math.round(n || 0)).replace(/\B(?=(\d{3})+(?!\d))/g, ' '); }
  function button(cls, text, fn, label) {
    var b = el('button', cls, text);
    b.type = 'button';
    if (label) b.setAttribute('aria-label', label);
    if (fn) b.addEventListener('click', fn);
    return b;
  }
  function band() { return window.Profile ? window.Profile.current() : 'A1'; }
  function bandIx() { return GC.bandIndex(band()); }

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

  /* ---- what the arcade remembers (liofa.arcade) ------------------------------ */
  var AKEY = 'liofa.arcade';
  function loadArc() { try { return JSON.parse(localStorage.getItem(AKEY)) || {}; } catch (e) { return {}; } }
  function saveArc(o) { try { localStorage.setItem(AKEY, JSON.stringify(o)); } catch (e) {} }

  /* ---- the games --------------------------------------------------------------- */
  var GAMES = [
    { key: 'imir', kind: 'imir', hue: '#c9a24e', ga: 'Imir', en: 'Play', rule: 'A bit of everything: verbs, words, phrases and grammar' },
    { key: 'briathra', kind: 'briathra', hue: '#3fbf94', ga: 'Briathra', en: 'Verbs', rule: 'The right form of the verb, in a sentence' },
    { key: 'focail', kind: 'focail', hue: '#6f9bea', ga: 'Focail', en: 'Words', rule: 'The commonest words first' },
    { key: 'frasai', kind: 'frasai', hue: '#b394e0', ga: 'Frásaí', en: 'Phrases', rule: 'Everyday phrases, whole' },
    { key: 'seimhiu', kind: 'seimhiu', hue: '#e89a3c', ga: 'Séimhiú agus urú', en: 'Lenition and eclipsis', rule: 'The first letter changes: bh, mb, t-, h' },
    { key: 'forainm', kind: 'forainm', hue: '#ea7a60', ga: 'Forainmneacha', en: 'Prepositional pronouns', rule: 'agam, leis, uaim: a preposition and a pronoun in one' },
    { key: 'tais', kind: 'tais', hue: '#4cc2d0', ga: 'Tá nó Is', en: 'Tá or Is', rule: 'Which verb says "is": tá or is' },
    { key: 'freagair', kind: 'freagair', hue: '#e08fb0', ga: 'Freagair', en: 'Answer', rule: 'Answer the question the way Irish does: no yes or no' },
    { key: 'ceist', kind: 'ceist', hue: '#8fb84e', ga: 'Ceisteanna', en: 'Questions, time and dates', rule: 'Question words, the clock, days, dates and how long' },
    { key: 'rel', kind: 'rel', hue: '#5aa9e6', ga: 'A nó ar', en: 'Who, which, where', rule: 'Relatives: a with séimhiú, or a with urú and ar' },
    { key: 'goi', kind: 'goi', hue: '#e0b04c', ga: 'Go, gur, nach, nár', en: 'That: reported speech', rule: 'I think that, he said that, in every tense' },
    { key: 'ma', kind: 'ma', hue: '#d98a5b', ga: 'Má, dá, mura', en: 'If, if not, when', rule: 'Which word, which tense, and the other half' },
    { key: 'gin', kind: 'gin', hue: '#6fc08a', ga: 'An Ginideach', en: 'Of: the genitive', rule: 'Singular, plural, chains, and when it stays as it is' },
    { key: 'aid', kind: 'aid', hue: '#d67fa8', ga: 'Aidiachtaí', en: 'Adjectives', rule: 'Agreement, more and most, however good' },
    { key: 'uimh', kind: 'uimh', hue: '#b7b34f', ga: 'Uimhreacha', en: 'Numbers', rule: 'Things, people, years, adjectives, first and second, dates' },
    { key: 'adh', kind: 'adh', hue: '#8d9be8', ga: 'Á dhéanamh', en: 'Doing it', rule: 'do mo, do do, á, dár with the verbal noun' },
    { key: 'va', kind: 'va', hue: '#5fb8ad', ga: 'Déanta agam', en: 'Done', rule: 'The verbal adjective: I have done, had done, still to do' },
    { key: 'saor', kind: 'saor', hue: '#c98f5a', ga: 'Saorbhriathar', en: 'It is done', rule: 'The autonomous verb, nobody named, in every tense' },
    { key: 'cop', kind: 'cop', hue: '#e2725b', ga: 'An Chopail', en: 'Is, the whole table', rule: 'is, ba, gur, gurb, arbh, darb, más, murab' },
    { key: 'reamh', kind: 'reamh', hue: '#7fb0c9', ga: 'Réamhfhocail', en: 'Prepositions', rule: 'The right one after a verb, a noun or a feeling, and for time' },
    { key: 'treo', kind: 'treo', hue: '#a3c14a', ga: 'Treonna', en: 'Directions', rule: 'Up, down, in, out, over, the compass, and to a place' },
    { key: 'ceart', kind: 'ceart', hue: '#d4553a', ga: 'Ceartaigh', en: 'Find and fix', rule: 'One mistake in each sentence: tap it, then put it right' }
  ];
  /* The grammar games, by what they train. Inside a group the ones that start lowest come first. */
  var GROUPS = [
    { en: 'First letters and little words', ga: 'An chéad litir agus focail bheaga', games: ['seimhiu', 'forainm', 'reamh', 'treo'] },
    { en: 'Is and tá, questions and answers', ga: 'Is agus tá, ceisteanna agus freagraí', games: ['tais', 'freagair', 'ceist', 'cop'] },
    { en: 'Nouns, adjectives and numbers', ga: 'Ainmfhocail, aidiachtaí, uimhreacha', games: ['uimh', 'aid', 'gin'] },
    { en: 'More from your verbs', ga: 'Tuilleadh ó na briathra', games: ['va', 'adh', 'saor'] },
    { en: 'Joining sentences', ga: 'Abairtí a cheangal', games: ['goi', 'rel', 'ma'] },
    { en: 'Put it all together', ga: 'Gach rud le chéile', games: ['ceart'] }
  ];
  function gameByKey(k) { return GAMES.filter(function (g) { return g.key === k; })[0]; }
  function playable(g) { return GI.bankCount(g.kind) > 0; }

  /* ---- navigation ------------------------------------------------------------------
   * NAV is the pile of screens above the board, each with the function that draws it again, so
   * ← and the phone's back both go one screen down: from a card to the game's sheet it was opened
   * from, from the sheet to the board. A round, the word test and the tick lists are drawn ON a
   * screen (they are not in the pile): leaving one draws the screen under it again. */
  var VIEW = 'board', NAV = [];
  try { if ('scrollRestoration' in history) history.scrollRestoration = 'manual'; } catch (e) {}      // a screen starts at its top on the way back too
  var UPDATE_READY = false;                 // a new version has taken over; reload at the next board
  function pushView(v, draw) {
    VIEW = v;
    NAV.push({ v: v, draw: draw || null });
    try { history.pushState({ arc: v }, ''); } catch (e) {}
    toTop();
  }
  function redraw() {
    var top = NAV[NAV.length - 1];
    if (!top) { board(); return; }
    VIEW = top.v;
    if (top.draw) top.draw(); else board();
  }
  function popNav() { NAV.pop(); redraw(); }
  function goBack() {
    if (!NAV.length) { board(); return; }
    VIEW = NAV[NAV.length - 1].v;
    try { history.back(); } catch (e) { popNav(); }
  }
  if (typeof window.addEventListener === 'function') {
    window.addEventListener('popstate', function () {
      var top = NAV[NAV.length - 1], inner = top && VIEW !== top.v;
      if (VIEW === 'round') {
        // press the round's own ✕: the one path that stops its clock and files nothing
        var x = document.querySelector && document.querySelector('.g-exit');
        LEAVING = true;
        if (x) x.click();
        LEAVING = false;
      }
      if (inner) { try { history.pushState({ arc: top.v }, ''); } catch (e) {} redraw(); return; }
      popNav();
    });
  }
  var LEAVING = false;
  function leaveRound() { if (!LEAVING) redraw(); }
  function topBar(title, ga, onBack) {
    var top = el('div', 'arc-stats-top');
    top.appendChild(button('arc-back', '←', onBack || goBack, 'Back'));
    top.appendChild(biEl('h2', null, title, ga));
    return top;
  }

  /* ---- the board ------------------------------------------------------------------ */
  function board() {
    if (UPDATE_READY) { location.reload(); return; }
    VIEW = 'board'; NAV = [];
    var h = host();
    if (!h) return;
    // first open: the app says what it is and asks where you are starting
    if (window.Profile && !window.Profile.placed() && !loadArc().noPlace) { welcome(); return; }
    screen();
    autoMoveUp();
    var wrap = el('div', 'arc');

    var top = el('div', 'arc-top');
    top.appendChild(el('div', 'arc-brand', 'Líofa'));
    top.appendChild(button('arc-level', band() + ' ▾', function () { levelPicker(); }, 'Change level'));
    wrap.appendChild(top);
    var hc = hoyCard(); if (hc) wrap.appendChild(hc);

    // the one thing to do next, spotlit: a move up, else the weekly check
    var g0 = guideNode();
    if (g0) wrap.appendChild(g0);
    var ec = earlierCard(); if (ec) wrap.appendChild(ec);
    wrap.appendChild(imirCard(GAMES[0]));

    var withConvos = !!(window.GAConvo && window.GAConvo.all().length);
    var main = tileRow('arc-grid arc-row3' + (withConvos ? ' arc-main4' : ''), GAMES.slice(1, 4));
    if (withConvos) main.appendChild(convoTile());
    wrap.appendChild(main);
    GROUPS.forEach(function (gr) {
      var hd = el('h3', 'arc-grp');
      bi(hd, gr.en, gr.ga);
      wrap.appendChild(hd);
      wrap.appendChild(tileRow('arc-grid arc-row4 arc-grams' + (gr.games.length % 2 ? ' arc-odd' : ''), gr.games.map(gameByKey)));
    });
    wrap.appendChild(progressPanel());

    wrap.appendChild(el('div', 'arc-foot',
      'Verb forms: BuNaMo, Foras na Gaeilge (ODbL). Word order: Irish Word Frequency List, Michal Měchura (ODbL).'));
    if (window.Voice) wrap.appendChild(window.Voice.muteControl());
    var bl = backupLink(); if (bl) wrap.appendChild(bl);
    h.appendChild(wrap);
  }

  function tileRow(cls, games) {
    var grid = el('div', cls);
    games.forEach(function (g) {
      var mk = shelfStats(g), p = mk.p;
      var ok = playable(g);
      var tile = el('button', 'arc-tile');
      tile.type = 'button';
      tile.style.setProperty('--g', g.hue);
      if (!ok) tile.disabled = true;
      tile.appendChild(el('span', 'arc-name', g.en));
      tile.appendChild(el('span', 'arc-en', g.ga));
      var span = cls.indexOf('arc-grams') !== -1 ? GI.bandSpan(g.kind) : null;
      if (span) tile.appendChild(bandBadge(span));
      if (!ok) {
        tile.appendChild(el('span', 'arc-soon', 'coming soon'));
      } else {
        tile.appendChild(el('span', 'arc-pb' + (p.pb ? '' : ' none'), p.pb ? num(p.pb) : 'no record'));
        if (p.pb) tile.appendChild(el('span', 'arc-pb-k', mk.label ? 'record · ' + mk.label : 'record'));
        if (p.scores.length > 1) tile.appendChild(spark(p.scores, g.hue, 120, 20));
        tile.addEventListener('click', function () { sheet(g); });
        if (p.plays) {
          var data = button('arc-data', '≡', function (e) { e.stopPropagation(); stats(mk.g); }, 'Stats: ' + g.en);
          tile.appendChild(data);
        }
      }
      grid.appendChild(tile);
    });
    return grid;
  }

  /* The bands a game covers: "A2 to B2". Softer when the game starts above the learner's level
   * (it still plays). */
  function bandBadge(span) {
    var b = el('span', 'arc-bands', span[0] === span[1] ? span[0] : span[0] + ' to ' + span[1]);
    if (GC.bandIndex(span[0]) > bandIx()) b.className += ' above';
    b.setAttribute('aria-label', 'Level ' + b.textContent);
    return b;
  }

  /* ---- records per shape (one for each clock mode) ---------------------------------- */
  function modeKey(g, m) { return g.key + ':' + m; }
  function shelfStats(g) {
    var pc = GS.profileOf(modeKey(g, 'c')), pt = GS.profileOf(modeKey(g, 't'));
    var useT = !pc.plays && pt.plays;
    var p = useT ? pt : pc;
    p = Object.assign({}, p, { plays: pc.plays + pt.plays });
    var sg = { key: modeKey(g, useT ? 't' : 'c'), ga: g.ga, en: g.en, rule: g.rule, hue: g.hue };
    return { p: p, g: sg, label: p.pb ? (useT ? 'ten questions' : 'against the clock') : null };
  }

  function imirCard(g) {
    var mk = shelfStats(g), ok = playable(g);
    var c = el('button', 'arc-jugar');
    c.type = 'button';
    c.style.setProperty('--g', g.hue);
    if (!ok) c.disabled = true;
    c.appendChild(biEl('span', 'arc-jugar-k', g.en, g.ga));
    c.appendChild(el('span', 'arc-jugar-t', 'A bit of everything'));
    c.appendChild(el('span', 'arc-jugar-s', !ok ? 'coming soon'
      : mk.p.pb ? 'record ' + num(mk.p.pb) + ' · ' + mk.label : 'Verbs, words, phrases and grammar'));
    if (ok) c.addEventListener('click', function () { sheet(g); });
    return c;
  }

  /* ---- the sheet: which mode, and which tenses or topics ----------------------------- */
  function lastMode() { var a = loadArc(); return a.mode === 't' || a.mode === 'c' ? a.mode : 't'; }
  function chosen(key) { var a = loadArc(); return (a.sel && a.sel[key]) || []; }
  function saveChosen(key, ts) { var a = loadArc(); a.sel = a.sel || {}; a.sel[key] = ts; saveArc(a); }
  function chosenWordTheme() {
    var a = loadArc(), id = a.wtheme;
    if (!id) return '';
    return GI.grindThemes().some(function (t) { return t.id === id; }) ? id : '';
  }
  function saveWordTheme(id) { var a = loadArc(); a.wtheme = id || ''; saveArc(a); }
  /* The Frásaí sheet's topic focus (multi-select; empty means all topics). */
  function chosenFocus() { var f = loadArc().pfocus; return Array.isArray(f) ? f.slice() : []; }
  function saveFocus(f) { var a = loadArc(); a.pfocus = f; saveArc(a); }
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

  /* WHICH VERBS: the verbs tile only. { m: 'all' | 'irr' | 'reg', v: [verbs] } in the arcade store (so it is
   * in the backup). It narrows rounds started from this sheet, and nothing else: not Jouer,
   * Hoy, the weekly check, placement or the word test. */
  function loadVF() {
    var v = loadArc().vf || {};
    return { m: v.m === 'irr' || v.m === 'reg' ? v.m : 'all', v: Array.isArray(v.v) ? v.v.slice() : [] };
  }
  function saveVF(vf) { var a = loadArc(); a.vf = { m: vf.m, v: vf.v }; saveArc(a); }
  // the filter a round starts with (null for All), its verbs trimmed to those that have sentences now
  function activeVF(g) {
    if (g.kind !== 'briathra') return null;
    var vf = loadVF();
    if (vf.m === 'all') return null;
    var sel = chosen(g.key), out = { mode: vf.m };
    if (vf.m === 'irr') {
      var ok = GI.irregVerbs(sel).map(function (x) { return x.v; });
      out.verbs = vf.v.filter(function (v) { return ok.indexOf(v) !== -1; });
    }
    return out;
  }

  // units of this tile that have sentences: the picker offers these
  function unitsFor(g) {
    if (!window.GACheck) return [];
    return window.GACheck.UNITS.filter(function (u) {
      return u.k === g.kind && GI.bank(u.k).some(function (r) { return u.t == null || r.t === u.t; });
    }).filter(function (u, i, all) { return u.t != null || all.length === 1; });   // a whole-game unit is not a topic chip
  }
  var GENERAL = { tais: ['copail'], seimhiu: ['seimhiu', 'uru', 'prefix', 'dep'], freagair: ['freagair'], ceist: ['ceist', 'laethanta'],
    rel: ['rel'], goi: ['goi'], ma: ['ma'], gin: ['ginideach'], aid: ['aid'], uimh: ['uimhreacha'], adh: ['adh'], va: ['va'], saor: ['saor'],
    cop: ['cop'], reamh: ['reamh'], treo: ['treo'], ceart: ['ceart'] };
  function hasCard(k) { var c = window.GA_CARDS; return !!(c && k && c[k]); }

  function sheet(g, noPush) {
    if (noPush) VIEW = 'sheet'; else pushView('sheet', function () { sheet(g, true); });
    var h = screen();
    var wrap = el('div', 'arc-stats');
    wrap.style.setProperty('--g', g.hue);
    wrap.appendChild(topBar(g.en, g.ga));
    wrap.appendChild(el('p', 'arc-sub', g.rule));
    var gspan = GI.GAME_KINDS.indexOf(g.kind) !== -1 ? GI.bandSpan(g.kind) : null;
    if (gspan && GC.bandIndex(gspan[0]) > bandIx()) wrap.appendChild(el('p', 'arc-sub arc-above', 'Starts at ' + gspan[0] + ', above your level. You can play it all the same; read the card first.'));

    var units = unitsFor(g), vfPaint = null, modeBtns = [];
    if (units.length > 1) {
      wrap.appendChild(g.kind === 'briathra' ? biEl('div', 'arc-group', 'Tenses', 'Aimsirí') : biEl('div', 'arc-group', 'Topics', 'Ábhair'));
      var chips = el('div', 'arc-chips');
      var sel = chosen(g.key), byKey = {};
      var all = button('arc-chip', 'All of them');
      var paint = function () {
        all.classList.toggle('on', !sel.length);
        Object.keys(byKey).forEach(function (k) { byKey[k].classList.toggle('on', sel.indexOf(k) !== -1); });
        if (vfPaint) vfPaint();
      };
      all.addEventListener('click', function () { sel = []; saveChosen(g.key, sel); paint(); });
      chips.appendChild(all);
      units.forEach(function (u) {
        var key = u.t;
        var b = biButton('arc-chip', u.label.en, u.label.ga, function () {
          var i = sel.indexOf(key);
          if (i === -1) sel.push(key); else sel.splice(i, 1);
          saveChosen(g.key, sel); paint();
        });
        byKey[key] = b;
        if (hasCard(u.card)) {
          var cw = el('span', 'arc-chipwrap');
          cw.appendChild(b);
          cw.appendChild(button('arc-chipq', '?', function () { cardScreen(u.card, u); }, 'Card: ' + u.label.en));
          chips.appendChild(cw);
        } else chips.appendChild(b);
      });
      paint();
      wrap.appendChild(chips);
    } else if (units.length === 1 && hasCard(units[0].card)) {
      wrap.appendChild(button('arc-wtbtn', 'Read the card', function () { cardScreen(units[0].card, units[0]); }));
    }
    // the cards of the whole game, beside the one each topic has
    var general = (GENERAL[g.kind] || []).filter(hasCard);
    if (units.length > 1 && general.length) {
      wrap.appendChild(el('div', 'arc-group', general.length > 1 ? 'The whole of it: cards' : 'The whole of it: a card'));
      var gchips = el('div', 'arc-chips');
      general.forEach(function (k) {
        var gc = window.GA_CARDS[k];
        gchips.appendChild(biButton('arc-chip', gc.name.en, gc.name.ga, function () { cardScreen(k, null, false, g); }));
      });
      wrap.appendChild(gchips);
    }

    if (g.kind === 'briathra' && window.GA_IRREG) {
      wrap.appendChild(el('div', 'arc-group', 'Which verbs'));
      var vf = loadVF(), showAll = false;
      var mrow = el('div', 'arc-chips arc-vf-modes'), mby = {};
      [['all', 'All'],['irr', 'Irregular'],['reg', 'Regular']].forEach(function (m) {
        mby[m[0]] = button('arc-chip', m[1], function () { vf.m = m[0]; saveVF(vf); vfPaint(); });
        mrow.appendChild(mby[m[0]]);
      });
      wrap.appendChild(mrow);
      var vrow = el('div', 'arc-chips arc-vf-verbs'), vnote = el('p', 'arc-sub arc-vf-note');
      wrap.appendChild(vrow); wrap.appendChild(vnote);
      vfPaint = function () {
        var tn = chosen(g.key), avail = GI.irregVerbs(tn), names = avail.map(function (x) { return x.v; });
        // a verb that no longer has a sentence in the chosen tenses drops out of the choice
        var kept = vf.v.filter(function (v) { return names.indexOf(v) !== -1; });
        if (kept.length !== vf.v.length) { vf.v = kept; saveVF(vf); }
        Object.keys(mby).forEach(function (k) { mby[k].classList.toggle('on', vf.m === k); mby[k].setAttribute('aria-pressed', vf.m === k ? 'true' : 'false'); });
        clear(vrow);
        vrow.hidden = vf.m !== 'irr';
        if (vf.m === 'irr') {
          var shown = showAll ? avail : avail.slice(0, 12);
          // a chosen verb is always visible, even beyond the first twelve
          avail.slice(12).forEach(function (x) { if (!showAll && vf.v.indexOf(x.v) !== -1) shown.push(x); });
          shown.forEach(function (x) {
            var b = button('arc-chip arc-vchip' + (vf.v.indexOf(x.v) !== -1 ? ' on' : ''), null, function () {
              var i = vf.v.indexOf(x.v);
              if (i === -1) vf.v.push(x.v); else vf.v.splice(i, 1);
              saveVF(vf); vfPaint();
            });
            b.setAttribute('aria-pressed', vf.v.indexOf(x.v) !== -1 ? 'true' : 'false');
            b.appendChild(el('b', null, x.v));
            if (x.en) b.appendChild(el('span', 'arc-vchip-en', x.en));
            vrow.appendChild(b);
          });
          if (avail.length > 12) {
            vrow.appendChild(button('arc-chip arc-vchip-more', showAll ? 'show fewer' : 'show all (' + avail.length + ')', function () { showAll = !showAll; vfPaint(); }));
          }
        }
        var n = vf.m === 'all' ? null : GI.vfRows(tn, { mode: vf.m, verbs: vf.m === 'irr' ? vf.v : [] }).length;
        var none = n === 0;
        vnote.hidden = n === null;
        vnote.textContent = n === null ? '' : none
          ? 'No sentences for this choice. Pick other tenses or verbs, or choose All.'
          : n + (n === 1 ? ' sentence' : ' sentences') + ' available' + (vf.m === 'irr' && !vf.v.length ? ': all the irregular verbs' : '') + '. Practice round, no record.';
        modeBtns.forEach(function (b) { b.disabled = !!none; });
      };
    }

    if (g.key === 'frasai') {
      var pfocus = chosenFocus(), pcovLine = el('div', 'arc-progress-all');
      wrap.appendChild(el('div', 'arc-progress')).appendChild(pcovLine);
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
      var fthemes = Object.keys(GI.phraseList().byTheme)
        .sort(function (a, b) { return knownThemeLabel(a) < knownThemeLabel(b) ? -1 : knownThemeLabel(a) > knownThemeLabel(b) ? 1 : 0; });
      if (fthemes.length > 1) {
        wrap.appendChild(biEl('div', 'arc-group', 'Topics to focus on', 'Ábhair'));
        var fchips = el('div', 'arc-chips arc-focus-chips'), fby = {};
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
          fby[t] = biButton('arc-chip', t === 'mine' ? 'My phrases (' + mine.length + ')' : knownThemeLabel(t), t === 'mine' ? '' : GI.themeName(t, true).ga, function () {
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
      earlierRow(wrap, g);
    }

    if (g.key === 'focail') {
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
      earlierRow(wrap, g);
      wrap.appendChild(biButton('arc-wtbtn', 'Word test: type the words you know', 'Triail focal', function () { wordTest(g); }));
      wrap.appendChild(el('p', 'arc-sub arc-wtsub',
        'No clock. The ones you get right are never asked again.'));
      var themes = GI.grindThemes();
      if (themes.length) {
        wrap.appendChild(biEl('div', 'arc-group', 'Theme', 'Téama'));
        var tchips = el('div', 'arc-chips'), tby = {};
        var paintT = function () { Object.keys(tby).forEach(function (k) { tby[k].classList.toggle('on', k === (wt || '')); }); };
        var tchip = function (id, label, ga) {
          tby[id] = biButton('arc-chip', label, ga, function () { wt = id; saveWordTheme(id); paintT(); paintProgress(); });
          tchips.appendChild(tby[id]);
        };
        tchip('', 'Commonest at your level');
        themes.sort(function (a, b) { return a.label < b.label ? -1 : 1; }).forEach(function (t) { tchip(t.id, t.label, t.ga); });
        paintT();
        wrap.appendChild(tchips);
      }
    }

    var last = lastMode();
    var modes = el('div', 'arc-modes');
    var mode = function (m, ga, en, note) {
      var b = el('button', 'arc-mode' + (m === last ? ' on' : ''));
      b.type = 'button';
      b.appendChild(biEl('b', null, en, ga));
      b.appendChild(el('span', null, note));
      b.addEventListener('click', function () { startShelf(g, m); });
      modes.appendChild(b); modeBtns.push(b);
    };
    mode('t', 'Go réidh', 'Ten questions', 'no clock; speed only adds points');
    mode('c', 'In aghaidh an chloig', 'Against the clock', '60 seconds; the clock stops when you lock the phone');
    wrap.appendChild(modes);
    h.appendChild(wrap);
    if (vfPaint) vfPaint();
  }
  /* Conversations: the fourth tile on the top row. Every example conversation, with its voices. */
  var CONVO_HUE = '#ea7a60';
  function convoTile() {
    var C = window.GAConvo, all = C.all(), done = all.filter(function (c) { return C.passes(c.id) > 0; }).length;
    var tile = el('button', 'arc-tile arc-convo-tile');
    tile.type = 'button';
    tile.style.setProperty('--g', CONVO_HUE);
    tile.appendChild(el('span', 'arc-name', 'Conversations')); tile.appendChild(el('span', 'arc-en', 'Comhráite'));
    tile.appendChild(el('span', 'arc-pb' + (done ? '' : ' none'), done + ' of ' + all.length));
    tile.appendChild(el('span', 'arc-pb-k', 'passed'));
    tile.addEventListener('click', function () { convoScreen(); });
    return tile;
  }
  function convoScreen(noPush) {
    if (noPush) VIEW = 'convos'; else pushView('convos', function () { convoScreen(true); });
    var h = screen();
    var wrap = el('div', 'arc-stats');
    wrap.style.setProperty('--g', CONVO_HUE);
    wrap.appendChild(topBar('Conversations', 'Comhráite', goBack));
    wrap.appendChild(el('p', 'arc-sub', 'Example dialogues with voices. Listen to the conversation, then practise your part.'));
    var box = el('div', 'cv-sheet');
    window.GAConvo.section(box, [], function () { convoScreen(true); }, function (v) { VIEW = v === 'sheet' ? 'convo' : v; toTop(); });
    wrap.appendChild(box);
    h.appendChild(wrap);
  }

  function startShelf(g, m, extra) {
    var a = loadArc(); a.mode = m; saveArc(a);
    VIEW = 'round';                       // drawn on the sheet's entry: leaving it draws the sheet again
    var cfg = { key: modeKey(g, m), title: g.en, kind: g.kind, hue: g.hue, onExit: leaveRound };
    if (m === 't') { cfg.count = 10; cfg.duration = null; } else cfg.duration = 60000;
    var sel = chosen(g.key);
    if (sel.length) { if (g.kind === 'briathra') cfg.tenses = sel; else cfg.topics = sel; }
    var vfa = activeVF(g);
    if (vfa) { cfg.vf = vfa; cfg.practice = true; }           // Which verbs: a practice round, never a record
    if (g.key === 'focail') { var wth = chosenWordTheme(); if (wth) cfg.theme = wth; }
    if (g.key === 'frasai' && focusThemes(chosenFocus()).length) cfg.themes = focusThemes(chosenFocus());     // the Imir mix ignores the focus
    if (extra) Object.keys(extra).forEach(function (k) { cfg[k] = extra[k]; });
    window.GameRound.run(host(), cfg);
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
    if (u.t) { if (g.kind === 'briathra') cfg.tenses = [u.t]; else cfg.topics = [u.t]; }
    window.GameRound.run(host(), cfg);
  }

  /* ---- TRIAIL FOCAL: the word test --------------------------------------------------
   * Endless, no clock, no score: one word at a time down the frequency list, the
   * English shown, the Irish typed. Right = permanently learnt. "Níl a fhios agam"
   * or wrong = the answer for a moment and the word enrolled as new. */
  function wordTest(g) {
    var h = host();
    VIEW = 'wtest';
    var arc = loadArc(), wt = arc.wordTest || {};
    var pos = wt.pos == null ? GI.bandStart(band()) : wt.pos, marked = wt.marked || 0, session = 0;
    var cur = null, locked = false, timer = null, vbtn = null;
    var persist = function () { var a = loadArc(); a.wordTest = { pos: pos, marked: marked }; saveArc(a); };
    screen();
    var wrap = el('div', 'arc-stats arc-wt');
    wrap.style.setProperty('--g', g.hue);
    var top = el('div', 'arc-stats-top');
    var fin = button('arc-back', 'Finish');
    top.appendChild(fin);
    top.appendChild(biEl('h2', null, 'Word test', 'Triail focal'));
    wrap.appendChild(top);
    var count = el('p', 'arc-sub arc-wt-count');
    var rankEl = el('div', 'arc-wt-rank');
    var promptEl = el('div', 'arc-wt-prompt');
    var input = el('input', 'g-input arc-wt-input');
    input.type = 'text'; input.autocomplete = 'off'; input.autocapitalize = 'off'; input.spellcheck = false;
    input.enterKeyHint = 'go'; input.setAttribute('aria-label', 'Your answer');
    var fb = el('div', 'arc-wt-fb');
    var idk = biButton('arc-wtbtn arc-wt-idk', "I don't know", 'Níl a fhios agam');
    wrap.appendChild(count); wrap.appendChild(rankEl); wrap.appendChild(promptEl);
    wrap.appendChild(input);
    wrap.appendChild(UI.accentBar(function () { return input; }));
    wrap.appendChild(fb); wrap.appendChild(idk);
    if (bandIx() > 0) wrap.appendChild(button('arc-link', 'Start from the very first words (A1)', function () { clearTimeout(timer); pos = 0; next(); }));
    h.appendChild(wrap);

    var paintCount = function () { count.textContent = num(marked) + ' marked as known so far'; };
    var sfx = function (k) { try { if (GS && GS.sfx) GS.sfx(k); } catch (e) {} };
    function next() {
      clearTimeout(timer);
      if (VIEW !== 'wtest') return;                // left by the back gesture
      locked = false; fb.textContent = ''; fb.className = 'arc-wt-fb';
      if (vbtn && vbtn.parentNode) vbtn.parentNode.removeChild(vbtn);
      vbtn = null;
      input.value = ''; input.className = 'g-input arc-wt-input'; input.disabled = false;
      var n = GI.wordTestNext(pos);
      paintCount();
      if (!n) { cur = null; promptEl.textContent = 'You have reached the end of the list.'; rankEl.textContent = ''; input.hidden = true; idk.hidden = true; return; }
      cur = n; pos = n.pos;
      persist();
      rankEl.textContent = 'word ' + num(n.rank) + ' of ' + num(n.total);
      promptEl.textContent = n.e.en;
      try { input.focus(); } catch (e) {}
    }
    function right() {
      if (locked || !cur) return; locked = true;
      GI.wordTestRight(cur.e);
      marked++; session++; pos = cur.pos + 1;
      input.classList.add('right'); fb.textContent = '✓'; fb.className = 'arc-wt-fb good';
      if (window.Voice) window.Voice.auto(cur.e.ga);
      sfx('good'); persist(); paintCount();
      timer = setTimeout(next, 350);
    }
    function miss() {
      if (locked || !cur) return; locked = true;
      GI.wordTestMiss(cur.e);
      pos = cur.pos + 1;
      input.classList.add('wrong'); input.disabled = true;
      fb.textContent = cur.e.ga; fb.className = 'arc-wt-fb bad';
      if (window.Voice) { window.Voice.auto(cur.e.ga); vbtn = window.Voice.button(cur.e.ga); wrap.appendChild(vbtn); }
      sfx('wrong'); persist();
      timer = setTimeout(next, 1600);
      fb.onclick = function () { fb.onclick = null; next(); };
    }
    input.addEventListener('input', function () {
      if (locked || !cur) return;
      if (GI.wordTestGrade(cur.e, input.value) === 'good') right();
    });
    input.addEventListener('keydown', function (e) {
      if (e.key !== 'Enter' || locked || !cur) return;
      e.preventDefault();
      if (!input.value.trim()) return;
      if (GI.wordTestGrade(cur.e, input.value) === 'good') right(); else miss();
    });
    idk.addEventListener('click', miss);
    fin.addEventListener('click', function () {
      clearTimeout(timer); persist();
      screen();
      var sw = el('div', 'arc-stats arc-wt');
      sw.style.setProperty('--g', g.hue);
      sw.appendChild(biEl('h2', null, 'Word test', 'Triail focal'));
      sw.appendChild(el('p', 'arc-wt-sum', session === 0 ? 'You did not mark any this time.'
        : 'You marked ' + num(session) + (session === 1 ? ' word' : ' words') + ' as known.'));
      sw.appendChild(el('p', 'arc-sub', 'Altogether ' + num(marked) + '. The rest are in Words, to learn.'));
      sw.appendChild(button('arc-wtbtn', 'Back to Words', redraw));
      h.appendChild(sw);
    });
    next();
  }

  /* ---- DO DHUL CHUN CINN: the progress panel --------------------------------------------- */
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
    b.appendChild(biEl('span', null, u.label.en, u.label.ga));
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
    var C = window.GACheck;
    var pr = C.progress();
    var panel = el('section', 'arc-prog');
    panel.appendChild(biEl('div', 'arc-group', 'Your progress', 'Do dhul chun cinn'));

    var w = pr.words;
    var rw = el('button', 'arc-prow');
    rw.type = 'button';
    rw.appendChild(biEl('span', 'arc-prow-k', 'Words', 'Focail'));
    rw.appendChild(el('span', 'arc-prow-v', w.of ? GI.thousands(w.n) + ' of ' + GI.thousands(w.of) : 'coming soon'));
    rw.appendChild(bar(w.n, w.of, '#6f9bea'));
    rw.appendChild(el('span', 'arc-prow-s', w.of ? 'the ' + GI.thousands(w.of) + ' commonest words · by theme ›' : 'words are on the way'));
    rw.addEventListener('click', function () { wordsDetail(); });
    panel.appendChild(rw);

    var rv = el('div', 'arc-prow');
    rv.appendChild(biEl('span', 'arc-prow-k', 'Grammar', 'Gramadach'));
    rv.appendChild(el('span', 'arc-prow-v', pr.verbs + (pr.verbs === 1 ? ' verb known' : ' verbs known') + ' · tenses and grammar'));
    var chips = el('div', 'arc-tchips');
    C.ladderUnits().forEach(function (u) {
      if (!GI.bank(u.k).some(function (r) { return u.t == null || r.t === u.t; })) return;
      chips.appendChild(unitChip(u, pr.units[u.id], hasCard(u.card) ? function () { cardScreen(u.card, u); } : null));
    });
    rv.appendChild(chips);
    if (C.ladder().length) {
      var at = C.lastCheckAt();
      var sub = el('span', 'arc-prow-s', at ? 'last check ' + ago(at) + ' · ' : 'no check yet · ');
      sub.appendChild(button('arc-link', 'take the check', checkRun));
      sub.appendChild(el('span', null, ' · '));
      sub.appendChild(button('arc-link', 'what do I already know?', checkAll));   // optional: every band, stops at two wrong
      rv.appendChild(sub);
    }
    panel.appendChild(rv);

    var ph = pr.phrases;
    var rf = el('div', 'arc-prow');
    rf.appendChild(biEl('span', 'arc-prow-k', 'Phrases', 'Frásaí'));
    rf.appendChild(el('span', 'arc-prow-v', ph.of ? GI.thousands(ph.n) + ' of ' + GI.thousands(ph.of) : 'coming soon'));
    rf.appendChild(bar(ph.n, ph.of, '#b394e0'));
    panel.appendChild(rf);
    return panel;
  }
  function wordsDetail(noPush) {
    if (!noPush) pushView('words', function () { wordsDetail(true); });
    var h = screen();
    var G = GI.grindList(), wrap = el('div', 'arc-stats');
    wrap.appendChild(topBar('Words', 'Focail'));
    var cv = GI.coverage(null);
    wrap.appendChild(el('p', 'arc-sub', 'Words you have got right at least once count. ' + GI.thousands(G.list.length) + ' in all; ' + cv.text + '.'));
    wrap.appendChild(biEl('div', 'arc-group', 'By theme', 'De réir téama'));
    GI.grindThemes().sort(function (a, b) { return a.label < b.label ? -1 : 1; }).forEach(function (t) {
      var c = GI.coverage(t.id).theme;
      var r = el('div', 'arc-drow');
      r.appendChild(biEl('span', 'arc-drow-k', t.label, t.ga));
      r.appendChild(el('span', 'arc-drow-v', c.n + ' of ' + c.of));
      r.appendChild(bar(c.n, c.of, '#6f9bea'));
      wrap.appendChild(r);
    });
    h.appendChild(wrap);
  }

  /* ---- the weekly check ------------------------------------------------------------------- */
  /* ---- guiding the eye ----------------------------------------------------------
   * When there is one thing the learner should do next, the board says so
   * outright: that card on top with a "Do this now" badge and the reason under
   * it, and everything else greyed (still tappable: nothing is blocked). */
  function spot(node, label, why) {
    var w = el('div', 'arc-spot');
    w.appendChild(el('div', 'arc-spot-k', '👇 ' + label));
    w.appendChild(node);
    if (why) w.appendChild(el('p', 'arc-spot-why', why));
    return w;
  }
  function unitNames(us) {
    var n = us.map(function (u) { return u.en; });
    if (n.length > 3) return 'all ' + n.length + ' topics';
    return n.length < 2 ? n.join('') : n.slice(0, -1).join(', ') + ' and ' + n[n.length - 1];
  }
  /* The level moves up by itself (GACheck moveUp); the board then shows what is
   * new until the learner opens it. */
  function autoMoveUp() {
    var K = window.GACheck;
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
    if (window.GACheck && window.GACheck.hold) window.GACheck.hold(bd);
    var a = loadArc(); delete a.lvlUp; delete a.guideUnit; saveArc(a);
  }
  function levelUpCard(u) {
    var nu = u.unit ? window.GACheck.unitById(u.unit) : null;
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
      return spot(levelUpCard(u), 'Do this now',
        'Why: you have ' + window.GACheck.NEED + ' right answers in ' + (u.why && u.why.length ? unitNames(u.why) : 'your level') +
        ', so you move up to ' + u.to + '. You can change level whenever you like.');
    }
    if (window.GACheck && window.GACheck.due()) {
      var at = window.GACheck.lastCheckAt();
      return spot(checkCard(), 'Do this now',
        'Why: ' + (at ? 'it has been a week since your last check' : 'this is your first check') +
        '. It shows what to practise now, and moves you up a level if it is time.');
    }
    return null;
  }
  // for the Talk screen: settle any move up first, then the guided node (or null)
  function guideFor() { autoMoveUp(); return guideNode(); }

  function checkCard() {
    var c = el('div', 'arc-check');
    c.appendChild(biEl('span', 'arc-check-k', 'Weekly check', 'Seiceáil'));
    c.appendChild(el('b', null, 'Go over what your level covers'));
    c.appendChild(el('span', 'arc-check-s', 'Three sentences each, no clock. Two wrong and it stops there: that is the one to practise.'));
    var row = el('div', 'arc-check-row');
    row.appendChild(button('arc-btn on', 'Start the check', checkRun));
    row.appendChild(button('arc-btn', 'Later', function () { window.GACheck.snooze(); board(); }));
    c.appendChild(row);
    return c;
  }
  /* all === true is the optional run through every band ("what do I already
   * know?"); otherwise the weekly check, over your own level. A click handler
   * passes an event, which is not true. */
  function checkRun(all) {
    var s = window.GACheck.session(null, { all: all === true });
    pushView('check', function () { drawCheck(s); });
    drawCheck(s);
  }
  function checkAll() { checkRun(true); }
  function drawCheck(s) {
    if (s.done) { checkResults(s); return; }
    var h = screen();
    var wrap = el('div', 'arc-stats arc-checkrun');
    wrap.appendChild(topBar('Weekly check', 'Seiceáil'));
    var u = s.unit(), g = s.item();
    var pos = el('div', 'arc-check-pos');
    pos.appendChild(biEl('b', null, u.label.en, u.label.ga));
    pos.appendChild(el('span', null, ' · ' + (s.index() + 1) + ' of ' + s.count()));
    wrap.appendChild(pos);
    wrap.appendChild(bar(s.step() + s.index() / Math.max(1, s.count()), s.steps(), 'var(--accent)'));
    wrap.appendChild(UI.promptNode(g.q, 'arc-check-q'));
    if (g.bad) wrap.appendChild(el('p', 'arc-sub', 'There is one mistake: “' + g.bad + '”. What should it be?'));
    var sub = el('div', 'g-sub');
    if (g.e) {
      sub.appendChild(button('g-peek', 'English', function () { sub.textContent = g.e; sub.classList.add('shown'); }));
      wrap.appendChild(sub);
    }
    var opts = el('div', 'g-options'), btns = [];
    var note = el('div', 'arc-check-note');
    var more = button('arc-btn on arc-check-next', 'Next');
    more.hidden = true;
    GC.shuffle(g.o.slice()).forEach(function (o) {
      var b = button('g-opt', o, function () {
        var r = s.answer(o);
        if (!r) return;
        btns.forEach(function (x) { x.disabled = true; if (x.textContent === r.answer) x.classList.add('right'); });
        if (!r.right) b.classList.add('wrong');
        note.textContent = (r.right ? '' : 'It was “' + r.answer + '”. ') + (r.why || '');
        more.hidden = false;
      });
      btns.push(b);
      opts.appendChild(b);
    });
    wrap.appendChild(opts);
    wrap.appendChild(note);
    more.addEventListener('click', function () { s.next(); drawCheck(s); });
    wrap.appendChild(more);
    h.appendChild(wrap);
  }
  function checkResults(s) {
    var C = window.GACheck, h = screen();
    var wrap = el('div', 'arc-stats');
    wrap.appendChild(topBar('Your check', 'Do thoradh', goBack));
    wrap.appendChild(el('p', 'arc-sub', s.stopped
      ? 'We stopped there: two wrong, so that is the one to practise now.'
      : s.allRun ? 'You have been through everything.' : 'Everything at your level, done well.'));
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
    box.appendChild(biEl('span', 'arc-check-k', 'Your level', 'Do leibhéal'));
    var BI = window.GACheck.BANDS;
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
        box.textContent = ''; box.appendChild(el('b', null, 'You stay at ' + cur));
      });
      srow.appendChild(back);
      box.appendChild(srow);
    } else if (sug !== cur) {
      box.appendChild(el('b', null, 'From your answers you fit ' + sug));
      box.appendChild(el('span', 'arc-check-s', 'You are on ' + cur + ' now. Rounds follow your level.'));
      var row = el('div', 'arc-check-row');
      row.appendChild(button('arc-btn on', 'Change my level to ' + sug, function () {
        window.Profile.set(sug);
        box.textContent = '';
        box.appendChild(el('b', null, 'Level changed to ' + sug));
      }));
      row.appendChild(button('arc-btn', 'Keep ' + cur, function () { box.textContent = ''; box.appendChild(el('b', null, 'You stay on ' + cur)); }));
      box.appendChild(row);
    } else {
      box.appendChild(el('b', null, cur + ' fits you'));
    }
    wrap.appendChild(box);

    var nu = s.nextUnit;
    if (nu) {
      var nb = el('button', 'arc-mode on arc-next');
      nb.type = 'button';
      nb.appendChild(biEl('b', null, 'Next to learn: ' + nu.label.en, nu.label.ga));
      nb.appendChild(el('span', null, hasCard(nu.card) ? 'a short card, then ten questions' : 'ten questions to practise it'));
      nb.addEventListener('click', function () {
        var a = loadArc(); a.guideUnit = nu.id; saveArc(a);      // the card then points at its practice button
        if (hasCard(nu.card)) cardScreen(nu.card, nu); else practiceUnit(nu);
      });
      wrap.appendChild(spot(nb, 'Do this now', s.stopped
        ? 'Why: this is where you got two wrong. Practising it moves you forward most right now.'
        : 'Why: it is the next one you have not got yet.'));
    } else {
      wrap.appendChild(el('p', 'arc-sub', 'Nothing left to learn from what we tested.'));
    }
    wrap.appendChild(button('arc-btn', 'Back to the games', goBack));
    h.appendChild(wrap);
  }

  /* ---- the cards (GA_CARDS): the little pages ------------------------------------------------
   * { kind, topic, name:{ga,en}, when:[{ga,en}], how:{ga,en}, table:{head,rows},
   *   ex:[{ga,en}], tip:{ga,en} }. "*x*" inside English text marks Irish: italic. */
  function rich(parent, text) {
    var nl = String(text || '').split('\n');          // a second line is small print
    if (nl.length > 1) {
      rich(parent, nl[0]);
      parent.appendChild(el('small', 'arc-ct-sub', nl.slice(1).join(' ')));
      return parent;
    }
    String(text || '').split(/(\*[^*]+\*|\[[^\]]+\])/).forEach(function (part) {   // *Irish*, [what changed]
      if (!part) return;
      if (/^\*[^*]+\*$/.test(part)) parent.appendChild(el('i', 'arc-irish', part.slice(1, -1).replace(/^-/, '\u2011')));     // an ending never breaks after its hyphen
      else if (/^\[[^\]]+\]$/.test(part)) parent.appendChild(el('b', 'arc-ct-m', part.slice(1, -1)));
      else parent.appendChild(document.createTextNode ? document.createTextNode(part) : el('span', null, part));
    });
    return parent;
  }
  function cardLang() { return loadArc().cl === 'ga' ? 'ga' : 'en'; }       // English unless the learner asked for the Irish
  function pickL(o, lang) { return o ? (o[lang] || o.en || o.ga || '') : ''; }

  /* ---- tick the phrases you know ---------------------------------------------------
   * One list of every phrase, grouped by theme in band order. Ticking calls SRS.learn (the
   * phrase is never dealt again); unticking calls SRS.unlearn (the record goes, so it is new). */
  function knownThemeLabel(id) { return GI.prettyTheme(id, true); }
  /* opts.band: only that band's entries, with one tick for the whole list (marking an earlier level as
   * known). opts.words: the word list instead of the phrases. */
  function knownScreen(g, pick, opts) {
    opts = opts || {};
    VIEW = 'known';            // drawn on the sheet's history entry: back returns to the sheet
    var h = screen();
    var BANDS = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
    var what = opts.words ? 'words' : 'phrases', one = opts.words ? 'word' : 'phrase';
    var full = opts.words ? GI.grindList() : GI.phraseList(), S = window.SRS;
    var G = { list: full.list.filter(function (e) { return !opts.band || e.b === opts.band; }) };
    var nameOf = function (th) { return th ? GI.themeName(th, !opts.words) : { en: 'Other', ga: '' }; };

    var wrap = el('div', 'arc-stats arc-known');
    wrap.style.setProperty('--g', g.hue);
    wrap.appendChild(topBar(pick ? 'Choose your own phrases' : opts.band ? opts.band + ' ' + what : 'Phrases you know', pick ? 'Mo fhrásaí' : opts.words ? 'Focail ' + opts.band : 'Frásaí' + (opts.band ? ' ' + opts.band : ''), function () { redraw(); }));
    wrap.appendChild(el('p', 'arc-sub', pick ? 'Tick the phrases you want to learn. With the My phrases topic on, rounds ask only these.'
      : 'Tick any ' + one + ' you already know. Ticked ' + what + ' are never asked again. Untick one to bring it back as new.'));
    /* In pick mode a tick puts the phrase on the learner's own list instead of marking it known. */
    var mineSet = {};
    myPhrases().forEach(function (id) { mineSet[id] = 1; });
    function isOn(id) { return pick ? !!mineSet[id] : S.isLearnt(id); }
    function setMany(ids, on) { if (pick) ids.forEach(function (id) { setOn(id, on); }); else if (on) S.learnAll(ids); else S.unlearnAll(ids); }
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
    box.type = 'search'; box.placeholder = 'Search the ' + what; box.setAttribute('aria-label', 'Search the ' + what);
    var whole = null;
    if (opts.band && !pick) {
      var wl = el('label', 'arc-known-whole');
      whole = el('input'); whole.type = 'checkbox';
      wl.appendChild(whole); wl.appendChild(el('span', null, 'I know all the ' + opts.band + ' ' + what + ' (' + num(G.list.length) + ')'));
      whole.addEventListener('change', function () { setMany(G.list.map(function (e) { return e.id; }).filter(function (id) { return isOn(id) !== whole.checked; }), whole.checked); paint(); });
      wrap.appendChild(wl);
    }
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
      var nm = nameOf(gr.th); head.appendChild(biEl('h3', null, nm.en, nm.ga));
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
        txt.appendChild(el('span', 'arc-known-tx', e.ga));
        row.appendChild(cb); row.appendChild(txt);
        if (window.Voice && !opts.words) row.appendChild(window.Voice.button(e.ga));
        cb.addEventListener('change', function () {
          setOn(e.id, cb.checked);
          paint();
        });
        var it = { e: e, cb: cb, row: row, hay: (e.en + ' ' + e.ga).toLowerCase() };
        gr.items.push(it); all.push(it);
        gr.box.appendChild(row);
      });
      gr.tog.addEventListener('change', function () {
        setMany(gr.items.filter(function (it) { return !it.row.hidden && isOn(it.e.id) !== gr.tog.checked; }).map(function (it) { return it.e.id; }), gr.tog.checked);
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
      if (whole) whole.checked = G.list.every(function (e) { return isOn(e.id); });
    }
    box.addEventListener('input', paint);
    paint();
    h.appendChild(wrap);
  }

  /* Marking the earlier levels as known. earlierRow: buttons on the Words and Phrases sheets, one a band
   * below the learner's own, while it has anything left. earlierCard: the same offer on the board, once,
   * after a level above A1 was chosen or tested. */
  function earlierRow(wrap, g) {
    var rows = GI.earlierOf(g.key).filter(function (x) { return x.left; });
    if (!rows.length) return;
    wrap.appendChild(el('div', 'arc-group', 'Earlier levels'));
    var box = el('div', 'arc-chips arc-earlier'), what = g.key === 'focail' ? 'words' : 'phrases';
    rows.forEach(function (x) {
      box.appendChild(button('arc-chip', 'I know the ' + x.band + ' ' + what, function () { knownScreen(g, false, { band: x.band, words: g.key === 'focail' }); }));
    });
    wrap.appendChild(box);
  }
  function earlierCard() {
    var a = loadArc();
    if (!a.offerEarlier || bandIx() === 0) return null;
    var close = function () { var b = loadArc(); delete b.offerEarlier; saveArc(b); };
    var c = el('div', 'arc-check arc-offer');
    c.appendChild(el('b', null, 'You start at ' + band()));
    c.appendChild(el('span', 'arc-check-s', 'New words and phrases come first from ' + band() + ', with a few from before. Tell the app what you already know and it never asks it.'));
    var row = el('div', 'arc-check-row');
    [['focail', 'words'], ['frasai', 'phrases']].forEach(function (k) {
      GI.earlierOf(k[0]).filter(function (x) { return x.left; }).forEach(function (x) {
        row.appendChild(button('arc-btn', 'I know the ' + x.band + ' ' + k[1], function () {
          var g = gameByKey(k[0]);
          pushView('earlier', board);
          knownScreen(g, false, { band: x.band, words: k[0] === 'focail' });
        }));
      });
    });
    row.appendChild(button('arc-btn', 'Not now', function () { close(); board(); }));
    c.appendChild(row);
    return c;
  }

  function cardScreen(key, unit, noPush, game) {
    var c = window.GA_CARDS && window.GA_CARDS[key];
    if (noPush) VIEW = 'card'; else pushView('card', function () { cardScreen(key, unit, true, game); });
    var h = screen();
    var lang = cardLang();
    var wrap = el('div', 'arc-stats arc-tcard');
    wrap.style.setProperty('--g', '#c9a24e');
    var hasGa = !!(c && c.how && c.how.ga);          // the cards written in English only have no switch
    if (!hasGa) lang = 'en';
    var top = c ? topBar(pickL(c.name, lang), lang === 'en' ? c.name.ga : c.name.en) : topBar(key);
    if (hasGa) {
      top.appendChild(button('arc-lang', lang === 'ga' ? 'EN' : 'GA', function () {
        var a = loadArc(); a.cl = lang === 'ga' ? 'en' : 'ga'; saveArc(a); cardScreen(key, unit, true, game);
      }, lang === 'ga' ? 'Show in English' : 'Taispeáin as Gaeilge'));
    }
    wrap.appendChild(top);
    var L = function (ga, en) { return lang === 'ga' ? ga : en; };

    if (c) {
      if (c.when && c.when.length) {
        wrap.appendChild(el('div', 'arc-group', L('Cathain a úsáidtear é', 'When it is used')));
        var ul = el('ul', 'arc-when');
        c.when.forEach(function (w) { ul.appendChild(rich(el('li'), pickL(w, lang))); });
        wrap.appendChild(ul);
      }
      if (c.how) {
        wrap.appendChild(el('div', 'arc-group', L('Conas a dhéantar é', 'How it is formed')));
        wrap.appendChild(rich(el('p', 'arc-how'), pickL(c.how, lang)));
      }
      (c.tables || (c.table ? [c.table] : [])).forEach(function (t) {
        if (!t.rows || !t.rows.length) return;
        if (t.title) wrap.appendChild(el('div', 'arc-ct-title', pickL(t.title, lang)));
        var cols = Math.max((t.head || []).length, t.rows[0].length);
        var tb = el('div', 'arc-ctable');
        tb.style.setProperty('--cols', String(cols));
        (t.head || []).forEach(function (hd) { tb.appendChild(rich(el('span', 'arc-ct-h'), hd)); });
        t.rows.forEach(function (row) {
          row.forEach(function (cell, i) { tb.appendChild(rich(el(i === 0 ? 'b' : 'span', 'arc-ct-c'), cell)); });
        });
        wrap.appendChild(tb);
      });
      if (c.ex && c.ex.length) {
        wrap.appendChild(el('div', 'arc-group', L('Samplaí', 'Examples')));
        c.ex.forEach(function (ex) {
          var e = el('div', 'arc-ex');
          e.appendChild(rich(el('div', 'arc-ex-ga'), ex.ga));
          e.appendChild(rich(el('div', 'arc-ex-en'), ex.en));
          wrap.appendChild(e);
        });
      }
      if (c.tip) {
        wrap.appendChild(el('div', 'arc-group', L('Leid', 'Tip')));
        wrap.appendChild(rich(el('p', 'arc-how arc-tip'), pickL(c.tip, lang)));
      }
      if (c.irr && c.irr.length) {
        wrap.appendChild(el('div', 'arc-group', L('Briathra neamhrialta (tapáil ceann)', 'Irregular verbs (tap each)')));
        wrap.appendChild(irrTabs(c.irr, rich));
      }
    } else {
      wrap.appendChild(el('p', 'arc-sub', 'No card for this yet. Practise it all the same.'));
    }

    var u = unit || (!game && window.GACheck && window.GACheck.UNITS.filter(function (x) { return x.card === key; })[0]);
    if (u && playable({ kind: u.k })) {
      var btns = el('div', 'arc-modes');
      var pb = el('button', 'arc-mode on');
      pb.type = 'button';
      pb.appendChild(el('b', null, 'Practise: ' + u.label.en + ' · 10 questions'));
      pb.appendChild(el('span', null, 'no clock, just this'));
      pb.addEventListener('click', function () { practiceUnit(u); });
      btns.appendChild(loadArc().guideUnit === u.id ? spot(pb, 'Now, practise it', null) : pb);
      wrap.appendChild(btns);
    }
    h.appendChild(wrap);
  }

  /* ---- first open: who we are, and where you are starting ---------------------------------------- */
  var STARTS = [['A1', 'I am new to Irish'], ['A2', 'I know some everyday phrases'], ['B1', 'I can hold a simple conversation'], ['B2', 'I get by in most talk and reading']];
  function chooseLevel(b) {
    window.Profile.set(b); window.Profile.markPlaced();
    var a = loadArc();
    if (GC.bandIndex(b) > 0) a.offerEarlier = true; else delete a.offerEarlier;
    saveArc(a);
  }
  function welcome() {
    VIEW = 'welcome';
    var h = screen();
    var wrap = el('div', 'arc-stats arc-welcome');
    wrap.appendChild(el('div', 'arc-brand', 'Líofa'));
    wrap.appendChild(biEl('h2', null, 'Welcome', 'Fáilte'));
    wrap.appendChild(el('p', 'arc-sub', 'Learn and practise Irish with short games. Explanations are in English.'));
    wrap.appendChild(el('div', 'arc-group', 'Where are you starting?'));
    var list = el('div', 'arc-picks');
    STARTS.forEach(function (x) {
      var b = el('button', 'arc-pick');
      b.type = 'button';
      b.appendChild(el('b', null, x[0] + (x[0] === 'A1' ? ' · beginner' : '')));
      b.appendChild(el('span', null, x[1]));
      b.addEventListener('click', function () { chooseLevel(x[0]); board(); });
      list.appendChild(b);
    });
    wrap.appendChild(list);
    if (placementItems().length >= 6) wrap.appendChild(button('arc-wtbtn', 'Not sure? Take a short test', function () { placement(); }));
    wrap.appendChild(el('p', 'arc-sub arc-fine', 'You can change it any time.'));
    h.appendChild(wrap);
  }

  /* ---- the placement test ------------------------------------------------------------
   * About twelve questions, three a band from A1 to B2: two grammar or verb gaps
   * from different banks and one word, all tapped from four real Irish options,
   * with "Níl a fhios agam" so a guess is never forced. The level is the highest band
   * passed (two of three) with every band below it passed. */
  var PLACE_ITEMS = null;
  function placementItems() {
    try { return GI.placementItems(); } catch (e) { return []; }
  }
  function placement() {
    VIEW = 'place';
    var items = PLACE_ITEMS = placementItems();
    var i = 0, right = {}, asked = {}, stopped = false;
    function weakRun() {
      // two finished bands in a row under two right ends the test
      var per = {};
      items.forEach(function (x) { per[x.band] = (per[x.band] || 0) + 1; });
      var done = GC.BANDS.filter(function (b) { return per[b] && asked[b] === per[b]; });
      var n = done.length;
      return n >= 2 && (right[done[n - 1]] || 0) < 2 && (right[done[n - 2]] || 0) < 2;
    }
    function ask() {
      var h = screen();
      if (i >= items.length || stopped) { result(); return; }
      var it = items[i];
      var wrap = el('div', 'arc-stats arc-place');
      var top = el('div', 'arc-stats-top');
      top.appendChild(biEl('h2', null, 'Find your level', 'Do leibhéal'));
      wrap.appendChild(top);
      wrap.appendChild(el('p', 'arc-sub', 'Question ' + (i + 1) + ' of ' + items.length + '. Not sure? Tap “I don\'t know”: it is not a failure.'));
      wrap.appendChild(bar(i, items.length, 'var(--accent)'));
      wrap.appendChild(UI.promptNode(it.prompt, 'arc-place-q'));
      var sub = el('div', 'g-sub');
      if (it.peek) {
        sub.appendChild(button('g-peek', 'English', function () { sub.textContent = it.peek; sub.classList.add('shown'); }));
        wrap.appendChild(sub);
      }
      var opts = el('div', 'g-options'), btns = [], locked = false;
      var finish = function (ok, picked) {
        if (locked) return; locked = true;
        asked[it.band] = (asked[it.band] || 0) + 1;
        if (ok) right[it.band] = (right[it.band] || 0) + 1;
        btns.forEach(function (x) { x.disabled = true; if (x.textContent === it.answer) x.classList.add('right'); });
        if (picked && !ok) picked.classList.add('wrong');
        i++;
        if (weakRun()) stopped = true;
        setTimeout(ask, ok ? 450 : 1100);
      };
      it.options.forEach(function (o) {
        var b = button('g-opt', o, function () { finish(it.accept.indexOf(o) !== -1, b); });
        btns.push(b); opts.appendChild(b);
      });
      wrap.appendChild(opts);
      wrap.appendChild(biButton('arc-wtbtn arc-wt-idk', "I don't know", 'Níl a fhios agam', function () { finish(false, null); }));
      wrap.appendChild(button('arc-link arc-skip', 'Leave the test and choose a level', function () {
        if (window.Profile.placed()) { if (NAV.length) redraw(); else board(); } else welcome();
      }));
      h.appendChild(wrap);
    }
    function result() {
      var lvl = 'A1';
      for (var k = 0; k < GC.BANDS.length; k++) {
        var b = GC.BANDS[k];
        if (asked[b] && (right[b] || 0) >= Math.min(2, asked[b])) lvl = b; else break;
      }
      chooseLevel(lvl);
      var h = screen();
      var wrap = el('div', 'arc-stats');
      wrap.appendChild(biEl('h2', null, 'Your level', 'Do leibhéal'));
      wrap.appendChild(el('div', 'arc-place-band', lvl));
      var tot = 0, ok = 0;
      GC.BANDS.forEach(function (b) { tot += asked[b] || 0; ok += right[b] || 0; });
      wrap.appendChild(el('p', 'arc-sub', ok + ' of ' + tot + ' right. ' + (lvl === 'A1' ? 'You start at the beginning.' : 'You passed every level up to ' + lvl + '.') + ' Rounds follow this level. You can change it any time.'));
      wrap.appendChild(button('arc-btn on', 'Start playing', board));
      h.appendChild(wrap);
    }
    ask();
  }

  /* ---- the level ------------------------------------------------------------------------------------- */
  function levelPicker(noPush) {
    if (noPush !== true) pushView('level', function () { levelPicker(true); });
    var h = screen();
    var wrap = el('div', 'arc-stats');
    wrap.appendChild(topBar('Your level', 'Do leibhéal'));
    wrap.appendChild(el('p', 'arc-sub', 'New words, phrases and sentences come first from this level. Explanations are in English at every level, with the Irish beside the titles.'));
    var list = el('div', 'arc-picks');
    var cur = band();
    window.Profile.all().forEach(function (pr) {
      var b = el('button', 'arc-pick' + (pr.name === cur ? ' on' : ''));
      b.type = 'button';
      b.appendChild(el('b', null, pr.label));
      b.appendChild(el('span', null, pr.name === cur ? 'your level now' : ''));
      b.addEventListener('click', function () { if (pr.name !== cur) chooseLevel(pr.name); else window.Profile.markPlaced(); goBack(); });
      list.appendChild(b);
    });
    wrap.appendChild(list);
    if (placementItems().length >= 6) {
      wrap.appendChild(button('arc-wtbtn', 'Take the short test', function () { placement(); }));
    }
    h.appendChild(wrap);
  }

  /* ---- the numbers ----------------------------------------------------------------------------------------
   * Derived from the round history; anything with too little evidence shows "not yet". */
  function stats(g, noPush) {
    if (!noPush) pushView('stats', function () { stats(g, true); });
    var h = screen();
    var p = GS.profileOf(g.key);
    var wrap = el('div', 'arc-stats');
    wrap.appendChild(topBar(g.en, g.ga));
    wrap.appendChild(el('p', 'arc-sub', p.plays + (p.plays === 1 ? ' round' : ' rounds')));
    var figs = el('div', 'arc-figs');
    var fig = function (k, v, note, gold) {
      var f = el('div', 'arc-fig' + (gold ? ' gold' : ''));
      f.appendChild(el('div', 'arc-fig-k', k));
      f.appendChild(el('div', 'arc-fig-v' + (v == null ? ' dim' : ''), v == null ? 'not yet' : v));
      if (note) f.appendChild(el('div', 'arc-fig-n', note));
      figs.appendChild(f);
    };
    fig('Record', p.pb ? num(p.pb) : null, null, true);
    fig('Usual', p.typical ? num(p.typical) : null, 'median of the last ten');
    fig('Accuracy', p.accuracy == null ? null : Math.round(p.accuracy * 100) + '%',
        p.recentAccuracy == null || p.accuracy == null ? 'needs 20 answers' : 'last ten: ' + Math.round(p.recentAccuracy * 100) + '%');
    fig('Pace', p.perMin == null ? null : p.perMin.toFixed(1), p.perMin == null ? 'needs three rounds' : 'answers a minute');
    fig('Best run', p.bestRun || null, 'in a row');
    fig('Highest band', p.bestBand, 'the hardest you got right');
    wrap.appendChild(figs);
    if (p.scores.length > 1) {
      var chart = el('div', 'arc-chart');
      chart.appendChild(el('h3', null, 'Last ' + Math.min(20, p.scores.length) + ' rounds'));
      chart.appendChild(spark(p.scores, g.hue, 300, 110));
      wrap.appendChild(chart);
    } else {
      wrap.appendChild(el('p', 'arc-empty', 'Play a few times and this shows whether you are improving.'));
    }
    h.appendChild(wrap);
  }

  /* ---- never a blank screen ---------------------------------------------------------------------------------
   * A phone has no devtools: whatever goes wrong has to say so on the page. */
  var NEEDS = [
    ['GameScore', 'profileOf'], ['GameScore', 'ghostAt'], ['GAItems', 'next'], ['GameRound', 'run'],
    ['GACheck', 'session'], ['GA', 'check'], ['Profile', 'current']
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
    w.appendChild(el('div', 'arc-brand', 'Líofa'));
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
      // deleting the caches is not enough: the worker stays registered, so drop both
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
      if (window.Voice) window.Voice.init({ map: 'data/word-audio.js', global: 'GA_WORD_AUDIO', ns: 'liofa.', kinds: ['focail', 'frasai'] });
      board();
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
        voice: true, ns: 'liofa.', lang: 'ga', htmlLang: 'ga', label: 'Today', host: host,
        check: function (given, o) { return window.GA.check(given, [o.x].concat(o.alts || [])); },
        onOpen: function () { pushView('hoy', function () { window.Hoy.open(host()); }); }, onExit: goBack,
        top: function (t) { return topBar(t); }
      });
    }
    return window.Hoy.card();
  }
  function backupOpen() {
    pushView('backup', function () { board(); });
    window.Backup.open(host(), { ns: 'liofa.', name: 'Líofa', lang: 'en', top: function (t) { return topBar(t); } });
  }
  function backupLink() { return window.Backup ? button('bk-link', 'Backup', backupOpen) : null; }

  window.GAArcade = { hoyCard: hoyCard, backupLink: backupLink, board: board, placement: placement, knownScreen: knownScreen, cardScreen: cardScreen, checkRun: checkRun,
    wordTest: wordTest, sheet: sheet, GAMES: GAMES, levelPicker: levelPicker, guideNode: guideFor };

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
