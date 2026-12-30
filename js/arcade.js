/* ============================================================================
 * ARCADE: Juegos' whole application layer (juegos/index.html), the Spanish practice app.
 *
 *   1. THE HOME, short: Today, the weekly check when it is time, Play, the four main tiles, the grammar games at the
 *      learner's level, and the pages All games, Progress and Settings. The screens all six practice apps share are
 *      in shared/shelf.js, the round is shared/round.js (juegos/round.js says what differs here).
 *   2. THE SHEET: ten calm questions first, or 60 seconds against the clock, and a tense / topic picker.
 *   3. PROGRESS: the panel, the word test, the weekly check (js/tensecheck.js), the tense and grammar cards; on first
 *      open a welcome and, for those who want it, a level test.
 *   4. A service worker of its own that looks for updates whenever the app returns.
 *
 * English is large, the Spanish stands small beside it. Level and memory (fluidez.profile, fluidez.srs) are the ones
 * the classic app uses; everything of this app's own is in fluidez.arcade.
 * ========================================================================== */
(function () {
  var UI = window.UI, GS = window.GameScore, G = window.Games, GI = window.GameItems, SH = window.Shelf;
  SH.init({ lang: 'es' });

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  function clear(n) { while (n && n.firstChild) n.removeChild(n.firstChild); }
  function host() { return document.getElementById('stage-host'); }
  function toTop() { try { if (typeof window.scrollTo === 'function') window.scrollTo(0, 0); } catch (e) {} }
  function screen() { var h = host(); clear(h); toTop(); return h; }
  var bi = SH.title;                        // a title: English, with its Spanish beside it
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
  var BANDS = ['A1', 'A2', 'B1', 'B2', 'C1'];
  function bandIx(b) { var i = BANDS.indexOf(b || band()); return i < 0 ? 0 : i; }

  /* ---- sparkline: the last twenty scores, as a shape ---- */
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

  /* ---- what the arcade remembers (fluidez.arcade) ---- */
  var AKEY = 'fluidez.arcade';
  function loadArc() { try { return JSON.parse(localStorage.getItem(AKEY)) || {}; } catch (e) { return {}; } }
  function saveArc(o) { try { localStorage.setItem(AKEY, JSON.stringify(o)); } catch (e) {} }

  /* ---- the games: js/games.js has the kinds and the colours, the names are here ---- */
  var NAMES = {
    jugar: ['Play', 'Jugar', 'A bit of everything: verbs, words, phrases and grammar'],
    verbos2: ['Verbs', 'Verbos', 'The right form of the verb, in a sentence'],
    palabras: ['Words', 'Palabras', 'The commonest words first'],
    frases: ['Phrases', 'Frases', 'Everyday phrases, whole'],
    serestar: ['Ser or estar', 'Ser o estar', 'Which verb says "is": ser, estar or hay'],
    pasados: ['Preterite or imperfect', 'Pretérito o imperfecto', 'Two past tenses: what happened, and how things were'],
    pronombres: ['Pronouns', 'Pronombres', 'lo, la, le, se, me: which one fits'],
    subj: ['Subjunctive or indicative', 'Subjuntivo o indicativo', 'vengo or venga: what the first verb asks for'],
    porpara: ['Por or para', 'Por o para', 'Which one, for a reason, a goal, a place, a time'],
    genero: ['El or la', 'El o la', 'Masculine or feminine: el or la, un or una']
  };
  var TAGS = {
    adj: 'With adjectives', participio: 'With participles', lugar: 'Place', evento: 'Events', hay: 'Hay or está', tener: 'Tener or estar', identidad: 'Who and what it is',
    cualidad: 'What it is like', estado: 'How it is now', hora: 'Time and date', puntual: 'One finished event', habito: 'Habits', descripcion: 'Descriptions', edadhora: 'Age and time',
    interrupcion: 'One action cuts into another', duracion: 'How long', cambio: 'Where the meaning changes', antes: 'Before and now', perf: 'Perfect and more', lole: 'Lo, la, le', directo: 'Lo, la (direct)',
    indirecto: 'Le, les (indirect)', selo: 'Se lo', reflexivo: 'Reflexives', cuerpo: 'Parts of the body', gustar: 'Gustar and the like', prep: 'After a preposition', mandatos: 'Commands',
    posicion: 'Where it goes', impersonal: 'Impersonal', tiempo: 'Cuando and mientras', deseo: 'Wishes and permission', relativa: 'What I am looking for', si: 'Si (if)', pasado: 'Past',
    opinion: 'Opinion', emocion: 'Feelings', orden: 'Orders', finalidad: 'Para que', aunque: 'Aunque', duda: 'Doubt and certainty', general: 'Por or para', porinf: 'With an infinitive', paraque: 'Para que',
    porque: 'Para or porque', meta: 'Goal', persona: 'For whom', plazo: 'Deadline', intercambio: 'Exchange and price', motivo: 'Reason', o: 'Ending in o', a: 'Ending in a', suf: 'ción, dad, aje, or',
    exc: 'Exceptions', otras: 'Other endings'
  };
  var TAGS_OF = { pronombres: { impersonal: 'Se, nobody named' }, subj: { impersonal: 'Es importante que' }, porpara: { duracion: 'Duration', lugar: 'Place', opinion: 'Opinion' }, pasados: { cambio: 'Where the meaning changes' } };
  var GAMES = G ? G.GAMES.filter(function (g) { return g.shelf && NAMES[g.key]; }).map(function (g) {
    var n = NAMES[g.key], c = Object.assign({}, g);
    c.en = n[0]; c.es = n[1]; c.rule = n[2];
    return c;
  }) : [];
  var GROUPS = [
    { en: 'Verbs', es: 'Verbos', games: ['serestar', 'pasados', 'subj'] },
    { en: 'Little words', es: 'Palabras pequeñas', games: ['pronombres', 'porpara', 'genero'] }
  ];
  function gameByKey(k) { return GAMES.filter(function (g) { return g.key === k; })[0]; }
  function playable(g) {
    if (!g) return false;
    if (g.gram) return !!(GI.gramHas && GI.gramHas(g.tile));
    if (g.key === 'palabras') return GI.grindList().list.length > 0;
    return true;
  }
  function spanOf(g) { return g.gram && GI.tileSpan ? GI.tileSpan(g.tile) : null; }

  /* The Verbs bank's one tense the engine has no entry for (hubiera + participle). */
  function verbosTenses() {
    var keys = window.ENGINE.TENSES.map(function (t) { return t.key; });
    var i = keys.indexOf('perfsubj');
    keys.splice(i === -1 ? keys.length : i + 1, 0, 'pluscsubj');
    return keys;
  }
  var ES_LABEL = { pluscsubj: 'Pluscuamperfecto de subjuntivo' };
  function tenseEs(k) { return ES_LABEL[k] || (window.ENGINE && window.ENGINE.TENSE_LABEL && window.ENGINE.TENSE_LABEL[k]) || k; }
  function tenseEn(k) { var c = cards(); return (c && c[k] && c[k].name.en) || tenseEs(k); }
  function themeOf(id) {
    if (id === 'basicas') return { en: 'Basics', es: 'Básicas' };
    var t = (window.THEMES || []).filter(function (x) { return x.id === id; })[0];
    return t ? { en: t.en || t.es, es: t.short || t.es } : { en: id, es: '' };
  }
  function themeLabel(id) { return themeOf(id).en; }
  function wordsText(theme) {
    var c = GI.coverage(theme || null);
    return c.theme ? num(c.theme.n) + ' of ' + num(c.theme.of) + ' in ' + themeLabel(c.theme.id) : 'You know ' + num(c.n) + ' of the ' + num(c.of) + ' commonest words';
  }
  function phrasesText(themes) {
    var c = GI.phraseCoverage(themes);
    return themes && themes.length ? (c.of ? 'You know ' + num(c.n) + ' of ' + num(c.of) + ' phrases in these topics' : 'No phrases in these topics yet')
      : 'You know ' + num(c.n) + ' of the ' + num(c.of) + ' commonest phrases';
  }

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
  function topBar(title, es, onBack) {
    var top = el('div', 'arc-stats-top');
    top.appendChild(button('arc-back', '←', onBack || goBack, 'Back'));
    top.appendChild(biEl('h2', null, title, es));
    return top;
  }

  /* ---- home ------------------------------------------------------------------ */
  function placed() {
    if (loadArc().placed) return true;
    // someone who already plays is not asked again
    try {
      var s = JSON.parse(localStorage.getItem('fluidez.srs')) || {};
      return Object.keys(s).some(function (k) { return s[k] && s[k].reps > 0; });
    } catch (e) { return false; }
  }
  function board() {
    if (UPDATE_READY) { location.reload(); return; }
    VIEW = 'board'; NAV = [];
    var h = host();
    if (!h) return;
    if (!G) { fail('The games did not load', 'js/games.js is missing.'); return; }
    if (!placed()) { welcome(); return; }
    screen();
    autoMoveUp();
    var nov = GI.novice(), play = gameByKey('jugar');
    var mine = GI.levelGames(5).map(gameOfTile).filter(Boolean);
    var main = ['verbos2', 'palabras', 'frases'].map(function (k) { return tileOf(gameByKey(k)); });
    if (window.ESConvo && window.ESConvo.all().length) main.push(convoTile());
    var card = hoyCard(), hoy = loadArc().noHoy ? null : card;      // closed with its ✕; Settings brings it back
    h.appendChild(SH.home({
      brand: 'Juegos', level: band(), onLevel: function () { levelPicker(); },
      hoy: hoy, novice: nov, cards: [guideNode(), nov ? null : SH.row('Top 1 000 words', 'no end, just play', openTop, 'arc-toprow')],
      play: { en: 'Play', foreign: 'Jugar', hue: play.hue, on: function () { sheet(play); },
        text: nov ? startLine() : 'A bit of everything', note: nov ? '' : 'Verbs, words, phrases and grammar' },
      main: main,
      games: mine.map(function (g) { return tileOf(g, true); }),
      rows: [SH.row('All games', GAMES.filter(function (g) { return g.gram && playable(g); }).length + ' grammar games', function () { allGames(); }),
        SH.row('Progress', knownLine(), function () { progressPage(); }),
        SH.row('Settings', 'voice, tones, backup', function () { settings(); })]
    }));
    if (hoy) {
      var box = el('div', 'arc-hoybox');
      hoy.parentNode.insertBefore(box, hoy);
      box.appendChild(hoy);
      box.appendChild(button('arc-hoyx', '✕', function () { showHoy(false); board(); }, 'Close Today. Settings brings it back'));
    }
  }
  function showHoy(on) { var a = loadArc(); if (on) delete a.noHoy; else a.noHoy = true; saveArc(a); }
  function gameOfTile(t) { return GAMES.filter(function (g) { return g.gram && g.tile === t; })[0]; }
  // what Play holds for a learner at the very start
  function startLine() { return GI.startVerbs() ? 'Words, phrases and first verbs' : 'Words and phrases'; }
  // the fullest of what is known: words, phrases or verbs
  function knownLine() {
    var l = GI.knownCounts('smix').sort(function (a, b) { return b.n - a.n; })[0];
    return l && l.n ? num(l.n) + ' ' + (l.n === 1 ? l.one : l.what) + ' known' : '';
  }
  /* After a round of nine or ten right: one step further on. The next tense, the next game of the level, phrases after words. */
  function nextAfter(cfg) {
    var g = null, t = null, games = GI.levelGames(8), i = cfg.kind === 'sgram' ? games.indexOf(cfg.tile) : -1;
    if (cfg.theme || cfg.themes || cfg.vfilter || cfg.tags || cfg.only) return null;
    if (cfg.kind === 'sverb') {
      var one = cfg.tenses || [], all = GI.verbosTenses ? GI.verbosTenses([]) : [];
      if (one.length === 1) t = all[all.indexOf(one[0]) + 1] || null;
      if (one.length && !t) return null;
      g = t ? null : gameOfTile(games[0]) || gameByKey('palabras');
    } else if (cfg.kind === 'sword') g = gameByKey('frases');
    else if (cfg.kind === 'sphrase') g = gameByKey('jugar');
    else if (cfg.kind === 'smix') g = gameByKey('palabras');
    else if (i !== -1) g = gameOfTile(games[i + 1]) || gameByKey('jugar');
    if (t) return { text: 'Next: ' + tenseEn(t), on: function () { practise(gameByKey('verbos2'), { tenses: [t] }); } };
    if (!g || !playable(g)) return null;
    return { text: 'Next: ' + g.en, on: function () {
      var entry = { v: 'sheet', draw: function () { sheet(g, true); } };
      if (NAV.length && NAV[NAV.length - 1].v === 'sheet') NAV[NAV.length - 1] = entry; else pushView(entry.v, entry.draw);
      startShelf(g, 't');
    } };
  }
  function tileOf(g, badge) {
    var sp = badge ? spanOf(g) : null;
    return { en: g.en, foreign: g.es, hue: g.hue, soon: !playable(g), on: function () { sheet(g); },
      bands: sp ? (sp[0] === sp[1] ? sp[0] : sp[0] + ' to ' + sp[1]) : null, above: !!(sp && bandIx(sp[0]) > bandIx()) };
  }
  function allGames(noPush) {
    if (noPush) VIEW = 'all'; else pushView('all', function () { allGames(true); });
    var h = screen(), wrap = el('div', 'arc-stats');
    wrap.appendChild(topBar('All games', 'Todos los juegos'));
    wrap.appendChild(el('p', 'arc-sub', 'Every game plays at every level. The tag says what it covers.'));
    GROUPS.forEach(function (gr) {
      wrap.appendChild(bi(el('h3', 'arc-grp'), gr.en, gr.es));
      wrap.appendChild(SH.tiles('arc-games', gr.games.map(gameByKey).filter(playable).map(function (g) { return tileOf(g, true); })));
    });
    h.appendChild(wrap);
  }
  function progressPage(noPush) {
    if (noPush) VIEW = 'progress'; else pushView('progress', function () { progressPage(true); });
    var h = screen(), wrap = el('div', 'arc-stats');
    wrap.appendChild(topBar('Progress', 'Tu progreso'));
    if (window.TenseCheck) wrap.appendChild(progressPanel());
    h.appendChild(wrap);
  }
  function settings(noPush) {
    if (noPush) VIEW = 'settings'; else pushView('settings', function () { settings(true); });
    var h = screen();
    h.appendChild(SH.settings({ top: topBar('Settings', 'Ajustes'), voice: true, tones: GS,
      rows: [SH.row('Your level', band(), function () { levelPicker(); }),
        window.Hoy ? SH.toggle('Today on the home screen', function () { return !loadArc().noHoy; }, showHoy) : null, window.Backup ? SH.row('Backup', '', backupOpen) : null],
      foot: 'Word order: FrequencyWords (OpenSubtitles 2018), CC BY-SA 4.0.' }));
  }

  function modeKey(g, m) { return g.key + ':' + m; }
  function chosenTenses() {
    var a = loadArc(), ts = a.tenses;
    if (!ts || !ts.length || !window.ENGINE) return [];
    var known = verbosTenses();
    return ts.filter(function (t) { return known.indexOf(t) !== -1; });
  }
  function saveTenses(ts) { var a = loadArc(); a.tenses = ts; saveArc(a); }
  function chosenVerbMode() { var m = loadArc().vmode; return m === 'irr' || m === 'reg' ? m : 'all'; }
  function chosenVerbs() { var v = loadArc().vverbs; return Array.isArray(v) ? v.slice() : []; }
  function saveVerbPick(mode, verbs) { var a = loadArc(); a.vmode = mode; a.vverbs = verbs; saveArc(a); }
  function verbFilter() {
    var m = chosenVerbMode();
    return m === 'all' ? null : { mode: m, verbs: m === 'irr' ? chosenVerbs() : [] };
  }
  function chosenWordTheme() {
    var a = loadArc(), id = a.wtheme;
    if (!id || !window.GameItems || !window.GameItems.grindThemes) return '';
    return window.GameItems.grindThemes().some(function (t) { return t.id === id; }) ? id : '';
  }
  function saveWordTheme(id) { var a = loadArc(); a.wtheme = id || ''; saveArc(a); }
  function chosenFocus() { var f = loadArc().pfocus; return Array.isArray(f) ? f.slice() : []; }
  function saveFocus(f) { var a = loadArc(); a.pfocus = f; saveArc(a); }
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
  /* THE SHEET: which tenses or topics, and which round. */
  function sheet(g, noPush) {
    if (noPush) VIEW = 'sheet'; else pushView('sheet', function () { sheet(g, true); });
    var h = screen();
    var wrap = el('div', 'arc-stats');
    wrap.style.setProperty('--g', g.hue);
    wrap.appendChild(topBar(g.en, g.es));
    wrap.appendChild(el('p', 'arc-sub', g.rule));
    if ((g.key === 'jugar' || g.key === 'verbos2') && GI.novice()) wrap.appendChild(el('p', 'arc-sub', g.key === 'jugar'
      ? 'For now: ' + startLine().toLowerCase() + '. The rest comes in when you are past Unit 2, or at a higher level.'
      : 'For now: the present. Choose a tense below to practise another one.'));
    var gsp = spanOf(g);
    if (gsp && bandIx(gsp[0]) > bandIx()) wrap.appendChild(el('p', 'arc-sub arc-above', 'Starts at ' + gsp[0] + ', above your level. You can play it all the same; read the card first.'));

    var refreshVerbs = function () {}, modeBtns = [];
    if (g.key === 'verbos2' && window.ENGINE && window.ENGINE.TENSES) {
      wrap.appendChild(biEl('div', 'arc-group', 'Tenses', 'Tiempos'));
      var chips = el('div', 'arc-chips');
      var sel = chosenTenses();
      var all = el('button', 'arc-chip', 'All of your level');
      all.type = 'button';
      var byKey = {};
      function paint() {
        all.classList.toggle('on', !sel.length);
        Object.keys(byKey).forEach(function (k) { byKey[k].classList.toggle('on', sel.indexOf(k) !== -1); });
      }
      all.addEventListener('click', function () { sel = []; saveTenses(sel); paint(); refreshVerbs(); });
      chips.appendChild(all);
      verbosTenses().forEach(function (tkey) {
        var b = biButton('arc-chip', tenseEn(tkey), tenseEs(tkey));
        b.addEventListener('click', function () {
          var i = sel.indexOf(tkey);
          if (i === -1) sel.push(tkey); else sel.splice(i, 1);
          saveTenses(sel); paint(); refreshVerbs();
        });
        byKey[tkey] = b;
        if (hasCard(tkey)) {
          var cw = el('span', 'arc-chipwrap');
          var q = el('button', 'arc-chipq', '?');
          q.type = 'button';
          q.setAttribute('aria-label', 'Card: ' + tenseEn(tkey));
          q.addEventListener('click', function () { tenseCard(tkey); });
          cw.appendChild(b); cw.appendChild(q);
          chips.appendChild(cw);
        } else chips.appendChild(b);
      });
      paint();
      wrap.appendChild(chips);

      if (window.GameItems && window.GameItems.irregularVerbList) {
        wrap.appendChild(biEl('div', 'arc-group', 'Which verbs', 'Qué verbos'));
        var vm = el('div', 'arc-chips arc-vmode'), vmode = chosenVerbMode(), vpick = chosenVerbs(), vall = false, vby = {};
        var vbox = el('div', 'arc-vverbs'), vline = el('p', 'arc-vline');
        [['all', 'All'], ['irr', 'Irregular'], ['reg', 'Regular']].forEach(function (m) {
          var b = el('button', 'arc-chip', m[1]); b.type = 'button';
          b.addEventListener('click', function () { vmode = m[0]; saveVerbPick(vmode, vpick); refreshVerbs(); });
          vby[m[0]] = b; vm.appendChild(b);
        });
        wrap.appendChild(vm); wrap.appendChild(vbox); wrap.appendChild(vline);
        refreshVerbs = function () {
          var GI = window.GameItems, ts = chosenTenses();
          Object.keys(vby).forEach(function (k) { vby[k].classList.toggle('on', k === vmode); vby[k].setAttribute('aria-pressed', k === vmode ? 'true' : 'false'); });
          clear(vbox);
          var list = vmode === 'irr' ? GI.irregularVerbList(ts) : [];
          if (vmode === 'irr') {
            var have = {}; list.forEach(function (x) { have[x.inf] = 1; });
            var kept = vpick.filter(function (v) { return have[v]; });
            if (kept.length !== vpick.length) { vpick = kept; saveVerbPick(vmode, vpick); }
            var shown = vall ? list : list.slice(0, 12);
            vpick.forEach(function (v) { if (!shown.some(function (x) { return x.inf === v; })) shown = shown.concat(list.filter(function (x) { return x.inf === v; })); });
            var row = el('div', 'arc-chips arc-vchips');
            shown.forEach(function (x) {
              var c = el('button', 'arc-chip arc-vchip' + (vpick.indexOf(x.inf) !== -1 ? ' on' : ''));
              c.type = 'button'; c.setAttribute('aria-pressed', vpick.indexOf(x.inf) !== -1 ? 'true' : 'false');
              c.appendChild(el('b', null, x.inf)); if (x.en) c.appendChild(el('small', null, x.en));
              c.addEventListener('click', function () {
                var i = vpick.indexOf(x.inf);
                if (i === -1) vpick.push(x.inf); else vpick.splice(i, 1);
                saveVerbPick(vmode, vpick); refreshVerbs();
              });
              row.appendChild(c);
            });
            if (list.length > 12) {
              var more = el('button', 'arc-chip arc-vmore', vall ? 'show fewer' : 'show all (' + list.length + ')');
              more.type = 'button';
              more.addEventListener('click', function () { vall = !vall; refreshVerbs(); });
              row.appendChild(more);
            }
            vbox.appendChild(row);
          }
          var n = GI.verbSentenceCount(ts, vmode === 'all' ? null : { mode: vmode, verbs: vmode === 'irr' ? vpick : [] });
          vline.textContent = vmode === 'all' ? ''
            : n ? n + (n === 1 ? ' sentence' : ' sentences') + ' available. Practice round, no record.'
                : 'No sentences for this choice. Pick other tenses or verbs, or choose All.';
          modeBtns.forEach(function (b) { b.disabled = vmode !== 'all' && !n; });
        };
      }
    }

    if (g.key === 'frases' && window.GameItems && window.GameItems.phraseCoverage) {
      var pfocus = chosenFocus(), pcovLine = el('div', 'arc-progress-all');
      wrap.appendChild(el('div', 'arc-progress', null)).appendChild(pcovLine);
      /* Under a round's worth of your own phrases ready today, the sheet says so and offers more. */
      var lowBox = el('div', 'arc-mine-low'), lowTxt = el('p', 'arc-sub');
      var lb = el('button', 'arc-wtbtn', 'Add phrases'); lb.type = 'button'; lb.addEventListener('click', function () { knownScreen(g, true); });
      lowBox.appendChild(lowTxt); lowBox.appendChild(lb); wrap.appendChild(lowBox);
      var paintLow = function () {
        var r = pfocus.indexOf('mine') !== -1 && window.GameItems.mineReady ? window.GameItems.mineReady(focusThemes(pfocus)) : null;
        lowBox.hidden = !(r && r.low);
        if (r && r.low) lowTxt.textContent = (r.ready ? 'Only ' + r.ready + ' of your phrases ' + (r.ready === 1 ? 'is' : 'are') + ' ready to practise today. Add more to keep your rounds full.' : 'Your phrases are all done for today. They come back when they are due.');
      };
      function paintCov() { paintLow(); pcovLine.textContent = phrasesText(focusThemes(pfocus)); }
      paintCov();
      var fthemes = Object.keys(window.GameItems.phraseList().byTheme)
        .sort(function (a, b) { return themeLabel(a) < themeLabel(b) ? -1 : themeLabel(a) > themeLabel(b) ? 1 : 0; });
      if (fthemes.length > 1) {
        wrap.appendChild(biEl('div', 'arc-group', 'Topics to focus on', 'Temas'));
        var fchips = el('div', 'arc-chips arc-focus-chips'), fby = {};
        var fall = el('button', 'arc-chip', 'All topics');
        fall.type = 'button';
        function paintF() {
          fall.classList.toggle('on', !pfocus.length);
          Object.keys(fby).forEach(function (k) { fby[k].classList.toggle('on', pfocus.indexOf(k) !== -1); });
        }
        fall.addEventListener('click', function () { pfocus = []; saveFocus(pfocus); paintF(); paintCov(); });
        fchips.appendChild(fall);
        var mine = myPhrases();
        if (mine.length) fthemes.unshift('mine');
        fthemes.forEach(function (t) {
          var fb = biButton('arc-chip', t === 'mine' ? 'My phrases (' + mine.length + ')' : themeLabel(t), t === 'mine' ? '' : themeOf(t).es);
          fb.addEventListener('click', function () {
            var i = pfocus.indexOf(t);
            if (i === -1) pfocus.push(t); else pfocus.splice(i, 1);
            saveFocus(pfocus); paintF(); paintCov();
          });
          fby[t] = fb;
          fchips.appendChild(fb);
        });
        paintF();
        wrap.appendChild(fchips);
      }
      var kb = el('button', 'arc-wtbtn', 'Tick the phrases you know');
      kb.type = 'button';
      kb.addEventListener('click', function () { knownScreen(g); });
      var mb = el('button', 'arc-wtbtn', 'Choose your own phrases');
      mb.type = 'button';
      mb.addEventListener('click', function () { knownScreen(g, true); });
      wrap.appendChild(mb);
      wrap.appendChild(kb);
    }

    if (g.key === 'palabras' && window.GameItems && window.GameItems.coverage) {
      var GI2 = window.GameItems, wt = chosenWordTheme();
      var prog = el('div', 'arc-progress');
      function paintProgress() {
        clear(prog);
        var cv = GI2.coverage(wt || null);
        prog.appendChild(el('div', 'arc-progress-all', wordsText(null)));
        if (cv.theme) prog.appendChild(el('div', 'arc-progress-theme', wordsText(cv.theme.id)));
        var wc = GI2.wordCounts();
        prog.appendChild(el('div', 'arc-progress-theme arc-wc', 'Seen so far: ' + num(wc.known) + ' answered right · ' + num(wc.learn) + ' not known yet'));
      }
      paintProgress();
      wrap.appendChild(prog);
      var nl = GI2.wordCounts().learn;
      wrap.appendChild(button('arc-wtbtn arc-topbtn', 'Top 1 000 words, without end', function () { topRound(g); }));
      if (nl) wrap.appendChild(button('arc-wtbtn arc-learnbtn', 'Learn the words you did not know: ' + num(nl) + (nl > 10 ? ', ten at a time' : ''), function () { learnRound(g); }));
      wrap.appendChild(biButton('arc-wtbtn', 'Word test: type the words you know', 'Prueba de palabras', function () { wordTest(g); }));
      wrap.appendChild(el('p', 'arc-sub arc-wtsub', 'No clock. The ones you get right are never asked again.'));
      wrap.appendChild(biEl('div', 'arc-group', 'Theme', 'Tema'));
      var tchips = el('div', 'arc-chips'), tby = {};
      function paintT() {
        Object.keys(tby).forEach(function (k) { tby[k].classList.toggle('on', k === (wt || '')); });
      }
      function tchip(id, label, es) {
        var b = biButton('arc-chip', label, es, function () { wt = id; saveWordTheme(id); paintT(); paintProgress(); });
        tby[id] = b;
        tchips.appendChild(b);
      }
      tchip('', bandIx() >= 2 ? 'Commonest first' : 'Commonest at your level');
      GI2.grindThemes().map(function (t) { return { id: t.id, n: themeOf(t.id) }; }).sort(function (a, b) { return a.n.en < b.n.en ? -1 : 1; })
        .forEach(function (t) { tchip(t.id, t.n.en, t.n.es); });
      paintT();
      wrap.appendChild(tchips);
    }

    if (g.gram && window.GameItems && window.GameItems.gramInfo) gramSheet(g, wrap);

    var plays = GS.profileOf(modeKey(g, 't')).plays + GS.profileOf(modeKey(g, 'c')).plays;
    if (plays) wrap.appendChild(button('arc-wtbtn', 'Your rounds', function () { stats(g); }));
    var best = GS.pb(modeKey(g, 'c'));
    var start = SH.start({ calm: function () { startShelf(g, 't'); }, clock: function () { startShelf(g, 'c'); }, best: best ? num(best) : '' });
    modeBtns = start.buttons;
    wrap.appendChild(start);
    refreshVerbs();
    h.appendChild(wrap);
  }
  /* Conversations: the fourth main tile. Every example conversation, with its voices. */
  var CONVO_HUE = '#e07a3f';
  function convoTile() {
    var CV = window.ESConvo, all = CV.all(), done = all.filter(function (c) { return CV.passes(c.id) > 0; }).length;
    return { en: 'Conversations', foreign: 'Conversaciones', hue: CONVO_HUE, cls: 'arc-convo-tile', on: function () { convoScreen(); },
      note: done ? done + ' of ' + all.length + ' passed' : null };
  }
  function convoScreen(noPush) {
    if (noPush) VIEW = 'convos'; else pushView('convos', function () { convoScreen(true); });
    var h = screen();
    var wrap = el('div', 'arc-stats');
    wrap.style.setProperty('--g', CONVO_HUE);
    wrap.appendChild(topBar('Conversations', 'Conversaciones', goBack));
    wrap.appendChild(el('p', 'arc-sub', 'Example dialogues with voices. Listen to the conversation, then practise your part.'));
    var box = el('div', 'cv-sheet');
    window.ESConvo.section(box, [], function () { convoScreen(true); }, function (v) { VIEW = v === 'sheet' ? 'convo' : v; toTop(); });
    wrap.appendChild(box);
    h.appendChild(wrap);
  }

  function roundCfg(g, extra) {
    var cfg = { key: modeKey(g, 't'), title: g.en, kind: g.kind, hue: g.hue, maxRung: g.maxRung || 0, anyBand: !!g.anyBand, tapFirst: !!g.tapFirst,
      tile: g.tile || null, silent: true, count: 10, duration: null, onExit: leaveRound };
    if (extra) Object.keys(extra).forEach(function (k) { cfg[k] = extra[k]; });
    return cfg;
  }
  function startShelf(g, m) {
    VIEW = 'round';                       // drawn on the sheet's entry: leaving it draws the sheet again
    var extra = m === 't' ? {} : { key: modeKey(g, 'c'), count: 0, duration: 60000 };
    if (g.key === 'verbos2') {
      var ts = chosenTenses(); if (ts.length) extra.tenses = ts;
      var vf = verbFilter(); if (vf) { extra.vfilter = vf; extra.practice = true; }   // a practice round: no record set or beaten
    }
    if (g.key === 'palabras') { var wth = chosenWordTheme(); if (wth) extra.theme = wth; }
    if (g.key === 'frases' && focusThemes(chosenFocus()).length) extra.themes = focusThemes(chosenFocus());     // the mix ignores the focus
    if (g.gram) { var gt = chosenGramTags(g.key); if (gt.length) extra.tags = gt; }
    window.GameRound.run(host(), roundCfg(g, extra));
  }
  /* The commonest thousand, one after another with no end: ✕ leaves, and every answer is already kept. */
  function topRound(g) {
    VIEW = 'round';
    window.GameRound.run(host(), roundCfg(g, { title: 'Top 1 000', only: 'top', endless: true }));
  }
  // the board's tile and the phone's shortcut (#top) go straight in; leaving lands on the Words sheet
  function openTop() {
    var g = gameByKey('palabras');
    pushView('sheet', function () { sheet(g, true); });
    topRound(g);
  }
  // the words seen and not known, ten at a time; each leaves the pile when it is answered right
  function learnRound(g) {
    var n = GI.wordCounts().learn;
    if (!n) { redraw(); return; }
    VIEW = 'round';
    window.GameRound.run(host(), roundCfg(g, { title: 'Words to learn', only: 'learn', count: Math.min(10, n), againLabel: 'Next batch', again: function () { learnRound(g); } }));
  }
  // ten untimed questions from a card: the round goes back to the game's sheet
  function practise(g, extra) {
    var under = false;
    while (NAV.length && NAV[NAV.length - 1].v === 'card') { NAV.pop(); under = true; }
    if (!NAV.length || NAV[NAV.length - 1].v !== 'sheet') {
      var entry = { v: 'sheet', draw: function () { sheet(g, true); } };
      if (under) NAV.push(entry); else pushView(entry.v, entry.draw);
    }
    VIEW = 'round';
    window.GameRound.run(host(), roundCfg(g, extra));
  }
  function practiceTense(k) {
    var a = loadArc(); if (a.guideTense === k) { delete a.guideTense; saveArc(a); }
    practise(gameByKey('verbos2'), { tenses: [k] });
  }
  function practiceGram(tile) { var g = gameByKey(tile); if (g) practise(g); }
  // what a miss is about, for the end screen's "ten questions on it"
  function topicLabel(t) {
    var m = /^tense:(.+)$/.exec(t), g = /^gr:(.+)$/.exec(t);
    if (m) return verbosTenses().indexOf(m[1]) === -1 ? null : 'Verbs, ' + tenseEn(m[1]);
    return g && gameByKey(g[1]) ? gameByKey(g[1]).en : null;
  }
  function practiseTopic(t) {
    var m = /^tense:(.+)$/.exec(t);
    if (m) practiceTense(m[1]); else practiceGram(String(t).replace(/^gr:/, ''));
  }

  /* THE WORD TEST. The position is kept in fluidez.arcade (wordTest). The screen is shared/shelf.js's. */
  function wordTest(g) {
    VIEW = 'wtest';
    SH.wordTest({ screen: screen, hue: g.hue, foreign: 'Prueba de palabras', live: function () { return VIEW === 'wtest'; },
      GI: GI, UI: UI, start: GI.bandStart(band()), fromStart: bandIx() > 0, text: function (e) { return e.es; },
      store: { load: function () { return loadArc().wordTest || {}; }, save: function (o) { var a = loadArc(); a.wordTest = o; saveArc(a); } },
      sfx: function (k) { try { GS.sfx(k); } catch (e) {} }, done: redraw, learn: function () { learnRound(g); } });
  }

  /* ---- PROGRESS, THE WEEKLY CHECK, THE TENSE CARDS: the logic is js/tensecheck.js ---- */
  var TC = function () { return window.TenseCheck; };
  var STATUS_TEXT = { dominado: 'got it', casi: 'nearly', aprender: 'to learn', sin: 'not tried' };
  function cards() { return window.TENSE_CARDS || null; }
  function hasCard(k) { var c = cards(); return !!(c && c[k]); }
  function cardLang() { return loadArc().cl === 'es' ? 'es' : 'en'; }       // English unless the learner asked for the Spanish
  function bar(n, of, hue) {
    var b = el('div', 'arc-bar');
    var f = el('i');
    f.style.setProperty('width', (of ? Math.min(100, Math.round(100 * n / of)) : 0) + '%');
    if (hue) f.style.setProperty('background', hue);
    b.appendChild(f);
    return b;
  }
  function rich(parent, text) {
    String(text || '').split(/(\*[^*]+\*)/).forEach(function (part) {
      if (!part) return;
      if (/^\*[^*]+\*$/.test(part)) parent.appendChild(el('b', null, part.slice(1, -1)));
      else parent.appendChild(document.createTextNode ? document.createTextNode(part) : el('span', null, part));
    });
    return parent;
  }
  function tenseChip(k, status, onTap) {
    var b = el('button', 'arc-tchip');
    b.type = 'button';
    b.setAttribute('data-s', status);
    b.appendChild(el('i', 'arc-tdot'));
    b.appendChild(biEl('span', null, tenseEn(k), tenseEs(k)));
    b.setAttribute('aria-label', tenseEn(k) + ', ' + STATUS_TEXT[status]);
    if (onTap) b.addEventListener('click', onTap);
    return b;
  }
  function ago(ms) {
    if (!ms) return null;
    var d = Math.floor((Date.now() - ms) / 86400000);
    return d <= 0 ? 'today' : d === 1 ? 'yesterday' : d + ' days ago';
  }

  function progressPanel() {
    var T = TC(), pr = T.progress(), panel = el('section', 'arc-prog'), w = pr.words, nx = w.next, cv = GI.coverage(null);
    var rw = el('button', 'arc-prow');
    rw.type = 'button';
    rw.appendChild(biEl('span', 'arc-prow-k', 'Words', 'Palabras'));
    rw.appendChild(el('span', 'arc-prow-v', num(nx.n) + ' of ' + num(nx.of)));
    rw.appendChild(bar(nx.n, nx.of, '#6f8f2a'));
    rw.appendChild(el('span', 'arc-prow-s', 'the ' + num(nx.m) + ' commonest' + (cv.met ? ' · ' + num(cv.met) + ' more met' : '') + ' · by theme ›'));
    rw.addEventListener('click', function () { wordsDetail(); });
    panel.appendChild(rw);

    var rv = el('div', 'arc-prow');
    rv.appendChild(biEl('span', 'arc-prow-k', 'Verbs', 'Verbos'));
    rv.appendChild(el('span', 'arc-prow-v', pr.verbs + (pr.verbs === 1 ? ' verb known' : ' verbs known')));
    var chips = el('div', 'arc-tchips');
    T.LADDER.forEach(function (k) { chips.appendChild(tenseChip(k, pr.tenses[k], hasCard(k) ? function () { tenseCard(k); } : null)); });
    rv.appendChild(SH.key());
    rv.appendChild(chips);
    var at = T.lastCheckAt(), sub = el('span', 'arc-prow-s', at ? 'last check ' + ago(at) + ' · ' : 'no check yet · ');
    sub.appendChild(button('arc-link', 'take the check', checkRun));
    sub.appendChild(el('span', null, ' · '));
    sub.appendChild(button('arc-link', 'what do I already know?', checkAll));   // optional: up the whole ladder
    rv.appendChild(sub);
    panel.appendChild(rv);

    var ph = pr.phrases, rf = el('div', 'arc-prow');
    rf.appendChild(biEl('span', 'arc-prow-k', 'Phrases', 'Frases'));
    rf.appendChild(el('span', 'arc-prow-v', num(ph.n) + ' of ' + num(ph.of)));
    rf.appendChild(bar(ph.n, ph.of, '#1d7f8c'));
    panel.appendChild(rf);
    var gk = GI.gramKnown ? GI.gramKnown() : null;
    if (gk && gk.of) {
      var rg = el('div', 'arc-prow');
      rg.appendChild(biEl('span', 'arc-prow-k', 'Grammar', 'Gramática'));
      rg.appendChild(el('span', 'arc-prow-v', num(gk.n) + ' of ' + num(gk.of)));
      rg.appendChild(bar(gk.n, gk.of, '#0f4fbf'));
      rg.appendChild(el('span', 'arc-prow-s', 'grammar sentences known: typed right, or right on two days'));
      panel.appendChild(rg);
    }
    return panel;
  }
  function wordsDetail(noPush) {
    if (!noPush) pushView('words', function () { wordsDetail(true); });
    var h = screen(), w = TC().wordProgress(), cv = GI.coverage(null), wrap = el('div', 'arc-stats');
    wrap.appendChild(topBar('Words', 'Palabras'));
    wrap.appendChild(el('p', 'arc-sub', 'A word counts as known when you have typed it right, or got it right on two different days. Until then it is met: ' + num(cv.met || 0) + ' met. ' + num(GI.grindList().list.length) + ' in all.'));
    wrap.appendChild(el('div', 'arc-group', 'The commonest'));
    function line(label, es, n, of) {
      var r = el('div', 'arc-drow');
      r.appendChild(biEl('span', 'arc-drow-k', label, es));
      r.appendChild(el('span', 'arc-drow-v', num(n) + ' of ' + num(of)));
      r.appendChild(bar(n, of, '#6f8f2a'));
      wrap.appendChild(r);
    }
    w.marks.forEach(function (m) { line('The first ' + num(m.m), '', m.n, m.of); });
    wrap.appendChild(biEl('div', 'arc-group', 'By theme', 'Por tema'));
    w.themes.slice().sort(function (a, b) { var x = themeLabel(a.id), y = themeLabel(b.id); return x < y ? -1 : x > y ? 1 : 0; })
      .forEach(function (t) { line(themeLabel(t.id), themeOf(t.id).es, t.n, t.of); });
    h.appendChild(wrap);
  }

  // a card with the reason for it under it
  function spot(node, label, why) {
    var w = el('div', 'arc-say');
    w.appendChild(node);
    if (why) w.appendChild(el('p', 'arc-spot-why', why));
    return w;
  }
  function tenseNames(ks) {
    var n = ks.map(function (k) { return tenseEn(k); });
    return n.length < 2 ? n.join('') : n.slice(0, -1).join(', ') + ' and ' + n[n.length - 1];
  }
  /* The level moves up by itself (js/tensecheck.js moveUp); the board then shows what is new until the learner opens it. */
  function autoMoveUp() {
    var T = TC();
    if (!T || !T.moveUp || !window.Profile) return;
    var up = T.moveUp();
    if (!up) return;
    var from = window.Profile.current();
    window.Profile.set(up);
    document.documentElement.setAttribute('data-level', up);
    var a = loadArc();
    a.lvlUp = { from: from, to: up, why: T.newTensesOf(from), tense: T.newTensesOf(up)[0] || null };
    saveArc(a);
  }
  function stayAt(band) {
    if (window.Profile) window.Profile.set(band);
    document.documentElement.setAttribute('data-level', band);
    if (TC() && TC().hold) TC().hold(band);
    var a = loadArc(); delete a.lvlUp; delete a.guideTense; saveArc(a);
  }
  function levelUpCard(u) {
    var c = el('div', 'arc-check arc-up');
    c.appendChild(el('span', 'arc-check-k', 'You move up to ' + u.to));
    c.appendChild(el('b', null, u.tense ? 'New: ' + tenseEn(u.tense) : 'Level ' + u.to));
    c.appendChild(el('span', 'arc-check-s', u.tense
      ? 'Start with its card: when it is used and how it is formed. Then ten questions.'
      : 'Your rounds now follow the new level.'));
    var row = el('div', 'arc-check-row');
    var go = el('button', 'arc-btn on', u.tense ? 'See ' + tenseEn(u.tense) : 'Got it');
    go.type = 'button';
    go.addEventListener('click', function () {
      var a = loadArc(); delete a.lvlUp; if (u.tense) a.guideTense = u.tense; saveArc(a);
      if (u.tense && hasCard(u.tense)) tenseCard(u.tense);
      else if (u.tense) practiceTense(u.tense);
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
      return spot(levelUpCard(u), null, 'Why: you have ' + TC().NEED + ' right answers in ' + (u.why && u.why.length ? tenseNames(u.why) : 'your level') +
        ', so you move up to ' + u.to + '. You can change level whenever you like.');
    }
    return window.TenseCheck && window.TenseCheck.due() ? checkCard() : null;
  }
  function checkCard() {
    var c = el('div', 'arc-check');
    c.appendChild(biEl('span', 'arc-check-k', 'Weekly check', 'Chequeo semanal'));
    c.appendChild(el('b', null, 'Go over the tenses of your level'));
    c.appendChild(el('span', 'arc-check-s', 'Three sentences on each tense, no clock. Stop when you like: it then says what to practise.'));
    var row = el('div', 'arc-check-row');
    row.appendChild(button('arc-btn on', 'Start the check', checkRun));
    row.appendChild(button('arc-btn', 'Later', function () { TC().snooze(); board(); }));
    c.appendChild(row);
    return c;
  }
  /* all === true is the optional run up the whole ladder; otherwise the tenses of your level. */
  function checkRun(all) {
    var s = TC().session(null, { all: all === true });
    pushView('check', function () { drawCheck(s); });
    drawCheck(s);
  }
  function checkAll() { checkRun(true); }
  function drawCheck(s) {
    if (s.done) { checkResults(s); return; }
    var h = screen(), t = s.tense(), g = s.item(), w = window.Round.whole(g.q.replace(/___+/g, '＿＿＿'), g.a);
    h.appendChild(SH.checkQuestion({ top: topBar('Weekly check', 'Chequeo semanal'), unit: tenseEn(t), foreign: tenseEs(t), hideUnit: true, at: s.index(), of: s.count(), step: s.step(), steps: s.steps(),
      item: { q: g.q, peek: g.e, peekOpen: !!g.s, options: window.ENGINE ? window.ENGINE.shuffle(g.o.slice()) : g.o.slice(), right: g.a, accept: g.x },
      answer: function (v) { var r = s.answer(v); if (r) { r.sentence = w ? w.join('') : r.answer; r.why = r.whyEn || r.why; r.peek = g.e; } return r; },
      next: function () { s.next(); drawCheck(s); }, stop: function () { s.stop(); drawCheck(s); } }));
  }
  function checkResults(s) {
    var T = TC(), h = screen();
    var wrap = el('div', 'arc-stats');
    wrap.appendChild(topBar('Your check', 'Tu chequeo', goBack));
    var res = {};
    T.LADDER.forEach(function (k) { res[k] = s.res[k] || 'sin'; });
    wrap.appendChild(el('p', 'arc-sub', s.stopped
      ? 'You stopped here. This is what it shows so far.'
      : s.allRun ? 'You have been through every tense.' : 'You have been through the tenses of your level.'));
    wrap.appendChild(el('p', 'arc-check-sum', SH.checkVerdict(res)));
    if (!s.stopped && !s.allRun) {
      var up = el('button', 'arc-btn', 'Try the ones above your level too');
      up.type = 'button';
      up.addEventListener('click', checkAll);
      wrap.appendChild(up);
    }
    var chips = el('div', 'arc-tchips');
    T.LADDER.forEach(function (k) {
      var c = tenseChip(k, res[k], hasCard(k) ? function () { tenseCard(k); } : null);
      if (s.score[k]) c.appendChild(el('em', null, s.score[k]));
      chips.appendChild(c);
    });
    wrap.appendChild(chips);

    var cur = window.Profile ? window.Profile.current() : 'A1';
    var sug = s.suggested;
    var box = el('div', 'arc-check arc-check-lvl');
    var BI = ['A1', 'A2', 'B1', 'B2', 'C1'];
    if (BI.indexOf(sug) > BI.indexOf(cur)) {
      // up: done for them, with the way back right there
      if (window.Profile) window.Profile.set(sug);
      document.documentElement.setAttribute('data-level', sug);
      var la = loadArc(); delete la.lvlUp; saveArc(la);
      box.appendChild(el('span', 'arc-check-k', 'Your level'));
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
      box.appendChild(el('span', 'arc-check-k', 'Your level'));
      box.appendChild(el('b', null, 'From your answers you fit ' + sug));
      box.appendChild(el('span', 'arc-check-s', 'You are on ' + cur + ' now. Rounds follow your level.'));
      var row = el('div', 'arc-check-row');
      var chg = el('button', 'arc-btn on', 'Change my level to ' + sug);
      chg.type = 'button';
      chg.addEventListener('click', function () {
        if (window.Profile) window.Profile.set(sug);
        document.documentElement.setAttribute('data-level', sug);
        box.textContent = '';
        box.appendChild(el('b', null, 'Level changed to ' + sug));
      });
      var keep = el('button', 'arc-btn', 'Keep ' + cur);
      keep.type = 'button';
      keep.addEventListener('click', function () { box.textContent = ''; box.appendChild(el('b', null, 'You stay at ' + cur)); });
      row.appendChild(chg); row.appendChild(keep);
      box.appendChild(row);
    } else {
      box.appendChild(el('span', 'arc-check-k', 'Your level'));
      box.appendChild(el('b', null, cur + ' fits you'));
    }
    wrap.appendChild(box);

    var nt = s.nextTense;
    if (nt) {
      var nb = el('button', 'arc-mode on arc-next');
      nb.type = 'button';
      nb.style.setProperty('--g', '#b5711a');
      nb.appendChild(el('b', null, 'Next to learn: ' + tenseEn(nt)));
      nb.appendChild(el('span', null, hasCard(nt) ? 'a short card, then ten questions' : 'ten questions to practise it'));
      nb.addEventListener('click', function () {
        var a = loadArc(); a.guideTense = nt; saveArc(a);      // the card then points at its practice button
        if (hasCard(nt)) tenseCard(nt); else practiceTense(nt);
      });
      wrap.appendChild(spot(nb, null, 'Why: it is the first one you have not got yet.'));
    } else {
      wrap.appendChild(el('p', 'arc-sub', 'Nothing left to learn from what we tested.'));
    }
    var done = el('button', 'arc-btn', 'Back to the games');
    done.type = 'button';
    done.addEventListener('click', goBack);
    wrap.appendChild(done);
    h.appendChild(wrap);
  }

  /* ---- the grammar tiles: topic chips, and the card ---- */
  function chosenGramTags(tile) {
    var t = loadArc().gtags, a = t && t[tile];
    return Array.isArray(a) ? a.slice() : [];
  }
  function saveGramTags(tile, a) { var o = loadArc(); o.gtags = o.gtags || {}; o.gtags[tile] = a; saveArc(o); }
  function gramTagLabel(tile, t) { return (TAGS_OF[tile] && TAGS_OF[tile][t]) || TAGS[t] || t; }
  function gramTagEs(tile, t) { var T = window.GRAMMAR_TILES && window.GRAMMAR_TILES[tile]; return (T && T.tags && T.tags[t]) || ''; }
  function gramSheet(g, wrap) {
    var GI = window.GameItems, info = GI.gramInfo(g.tile), band = window.Profile ? window.Profile.current() : 'A1';
    var order = ['A1', 'A2', 'B1', 'B2', 'C1'], bi = Math.max(0, order.indexOf(band));
    var here = 0;
    order.forEach(function (b, i) { if (i <= bi + 1) here += info.bands[b] || 0; });
    wrap.appendChild(el('div', 'arc-progress')).appendChild(el('div', 'arc-progress-all',
      'You know ' + num(info.n) + ' of ' + num(info.of) + ' sentences · ' + num(here || info.of) + ' at your level (' + band + ') and the next'));
    if (window.GRAMMAR_CARDS && window.GRAMMAR_CARDS[g.tile]) {
      var cb = el('button', 'arc-wtbtn', 'Read the card');
      cb.type = 'button';
      cb.addEventListener('click', function () { grammarCard(g.tile); });
      wrap.appendChild(cb);
    }
    var tags = Object.keys(info.tags), big = tags.filter(function (t) { return info.tags[t] >= 15; });
    if (big.length >= 3) {
      wrap.appendChild(biEl('div', 'arc-group', 'Topics', 'Temas'));
      var chips = el('div', 'arc-chips arc-focus-chips'), by = {}, sel = chosenGramTags(g.tile);
      sel = sel.filter(function (t) { return tags.indexOf(t) !== -1; });
      var all = el('button', 'arc-chip', 'All of them');
      all.type = 'button';
      var paint = function () {
        all.classList.toggle('on', !sel.length);
        Object.keys(by).forEach(function (k) { by[k].classList.toggle('on', sel.indexOf(k) !== -1); });
      };
      all.addEventListener('click', function () { sel = []; saveGramTags(g.tile, sel); paint(); });
      chips.appendChild(all);
      tags.filter(function (t) { return info.tags[t] >= 5; })
        .sort(function (a, b) { return info.tags[b] - info.tags[a]; }).forEach(function (t) {
          var b = biButton('arc-chip', gramTagLabel(g.tile, t), gramTagEs(g.tile, t));
          b.addEventListener('click', function () {
            var i = sel.indexOf(t);
            if (i === -1) sel.push(t); else sel.splice(i, 1);
            saveGramTags(g.tile, sel); paint();
          });
          by[t] = b; chips.appendChild(b);
        });
      paint();
      wrap.appendChild(chips);
    }
  }
  function grammarCard(tile, noPush) {
    var C = window.GRAMMAR_CARDS && window.GRAMMAR_CARDS[tile];
    if (!C) return;
    if (noPush) VIEW = 'card'; else pushView('card', function () { grammarCard(tile, true); });
    var h = screen();
    var wrap = el('div', 'arc-stats arc-tcard');
    wrap.style.setProperty('--g', '#0f4fbf');
    wrap.appendChild(topBar(C.name.en, C.name.es));
    wrap.appendChild(el('div', 'arc-group', 'When it is used'));
    var ul = el('ul', 'arc-when');
    C.when.forEach(function (w) { ul.appendChild(rich(el('li'), w)); });
    wrap.appendChild(ul);
    if (C.table) {
      var box = el('div', 'arc-conj-wrap'), tb = el('table', 'arc-conj'), hd = el('tr');
      C.table.head.forEach(function (x) { hd.appendChild(el('th', null, x)); });
      var thead = el('thead'); thead.appendChild(hd); tb.appendChild(thead);
      var tbody = el('tbody');
      C.table.rows.forEach(function (r) {
        var tr = el('tr');
        r.forEach(function (c, i) { var td = el('td', i === 0 ? 'arc-conj-p' : 'arc-conj-c'); rich(td, c); tr.appendChild(td); });
        tbody.appendChild(tr);
      });
      tb.appendChild(tbody); box.appendChild(tb); wrap.appendChild(box);
    }
    wrap.appendChild(el('div', 'arc-group', 'Examples'));
    C.examples.forEach(function (ex) {
      var e = el('div', 'arc-ex');
      e.appendChild(rich(el('div', 'arc-ex-es'), ex.es));
      e.appendChild(el('div', 'arc-ex-en', ex.en));
      wrap.appendChild(e);
    });
    if (C.trap) {
      wrap.appendChild(el('div', 'arc-group', 'The trap'));
      wrap.appendChild(rich(el('p', 'arc-how'), C.trap));
    }
    var btns = el('div', 'arc-modes');
    var pb = el('button', 'arc-mode on');
    pb.type = 'button';
    pb.appendChild(el('b', null, 'Practise: ten questions'));
    pb.appendChild(el('span', null, 'no clock'));
    pb.addEventListener('click', function () { practiceGram(tile); });
    btns.appendChild(pb);
    wrap.appendChild(btns);
    h.appendChild(wrap);
  }
  /* The endings, as a real table: hablar, comer and vivir side by side, the
   * ending (or haber, in a compound tense) picked out, so the pattern is the
   * first thing on the card and not a list in a sentence. The forms come from
   * the engine; vosotros is left out (the app is Latin American). Falls back to
   * the card's own one verb column when the engine cannot conjugate a tense. */
  function conjCols(k, t) {
    var E = window.ENGINE, out = [];
    if (!E) return null;
    try {
      var ps = E.personsFor(k), keep = [];
      ps.forEach(function (p, i) { if (p !== 'vosotros') keep.push(i); });
      ['hablar', 'comer', 'vivir'].forEach(function (inf) {
        var v = E.verbByInf(inf), f = E.conjugate(v, k);
        out.push({ inf: inf, forms: keep.map(function (i) { return f[i]; }) });
      });
    } catch (e) {
      // a compound tense the engine lacks: keep the card's haber, swap the participle
      var two = t.forms.every(function (x) { return /^\S+ \S+$/.test(x); });
      if (!two || !E.participle) return null;
      out = ['hablar', 'comer', 'vivir'].map(function (inf) {
        var p = E.participle(E.verbByInf(inf));
        return { inf: inf, forms: t.forms.map(function (x) { return x.split(' ')[0] + ' ' + p; }) };
      });
    }
    return out[0].forms.length === t.persons.length ? out : null;
  }
  function conjCell(k, inf, form, i) {
    var td = el('td');
    var E = window.ENGINE, words = String(form).split(' ');
    if (words.length > 1 && words[0] !== 'no') {            // haber + participle: haber is the part to learn
      td.className = 'arc-conj-c';                          // may wrap: haber above the participle
      td.appendChild(el('b', null, words[0]));
      td.appendChild(el('span', null, ' ' + words.slice(1).join(' ')));
      return td;
    }
    var pre = words.length > 1 ? words.slice(0, -1).join(' ') + ' ' : '', w = words[words.length - 1];
    var cut = -1, all = E && E.END && E.END[k] && E.END[k].all;
    if (all) cut = w.length - (all[i < 4 ? i : i + 1] || '').length;   // futuro, condicional: the whole infinitive stays
    else {
      var stem = inf.slice(0, -2), plain = E && E.deaccent ? E.deaccent(w) : w;
      if (plain.indexOf(stem) === 0) cut = stem.length;
    }
    if (cut <= 0 || cut >= w.length) { td.appendChild(el('span', null, form)); return td; }
    td.appendChild(el('span', null, pre + w.slice(0, cut)));
    td.appendChild(el('b', null, w.slice(cut)));
    return td;
  }
  function conjTable(k, t) {
    var cols = conjCols(k, t) || [{ inf: t.verb, forms: t.forms }];
    var box = el('div', 'arc-conj-wrap');
    var tb = el('table', 'arc-conj'), hd = el('tr');
    hd.appendChild(el('th'));
    cols.forEach(function (c) { hd.appendChild(el('th', null, c.inf)); });
    var th = el('thead'); th.appendChild(hd); tb.appendChild(th);
    var body = el('tbody');
    t.persons.forEach(function (p, i) {
      var r = el('tr');
      r.appendChild(el('td', 'arc-conj-p', String(p).replace(/\//g, '/\u200b')));   // él/ella/usted may wrap
      cols.forEach(function (c) { r.appendChild(conjCell(k, c.inf, c.forms[i], i)); });
      body.appendChild(r);
    });
    tb.appendChild(body);
    box.appendChild(tb);
    return box;
  }
  /* Irregular verbs at the card's foot, as in the main app's lessons
   * (js/lessons.js irregularsFor): the common verbs the ENGINE says are really
   * irregular in this tense, one tab each, the whole table under the tab. A
   * compound tense the engine lacks keeps the card's haber and swaps in each
   * irregular participle. vosotros is left out, as everywhere in Juegos. */
  var IRR_CANDIDATES = ['ser', 'estar', 'ir', 'haber', 'tener', 'hacer', 'poder',
    'querer', 'decir', 'venir', 'poner', 'saber', 'salir', 'dar', 'ver',
    'conocer', 'pedir', 'dormir', 'volver', 'pensar', 'jugar'];
  var NO_COMMAND = { haber: 1, poder: 1, querer: 1 };
  function irregularsFor(k, t) {
    var E = window.ENGINE, out = [];
    if (!E || !t) return out;
    var cmd = k === 'imperativo' || k === 'impneg';
    IRR_CANDIDATES.forEach(function (inf) {
      if (out.length >= 10 || (cmd && NO_COMMAND[inf])) return;
      var v = E.verbByInf(inf); if (!v) return;
      var twin = { inf: v.inf, en: v.en, type: v.type }, forms, plain;
      try {
        var ps = E.personsFor(k);
        forms = E.conjugate(v, k); plain = E.conjugate(twin, k);
        forms = forms.filter(function (f, i) { return ps[i] !== 'vosotros'; });
        plain = plain.filter(function (f, i) { return ps[i] !== 'vosotros'; });
      } catch (e) {
        var two = (t.forms || []).every(function (x) { return /^\S+ \S+$/.test(x); });
        if (!two || !E.participle) return;
        var p = E.participle(v), q = E.participle(twin);
        forms = t.forms.map(function (x) { return x.split(' ')[0] + ' ' + p; });
        plain = t.forms.map(function (x) { return x.split(' ')[0] + ' ' + q; });
      }
      if (forms.join('|') === plain.join('|')) return;
      var persons = forms.length === t.persons.length ? t.persons
        : E.personsFor(k).filter(function (x) { return x !== 'vosotros'; });
      if (persons.length !== forms.length) return;
      out.push({ inf: inf, persons: persons, forms: forms });
    });
    return out;
  }
  function irrTabs(list) {
    var box = el('div', 'arc-irr'), bar = el('div', 'arc-irr-bar'), body = el('div', 'arc-irr-body');
    function show(i) {
      Array.prototype.forEach.call(bar.children, function (b, j) {
        b.classList.toggle('on', j === i); b.setAttribute('aria-pressed', j === i ? 'true' : 'false');
      });
      clear(body);
      var it = list[i], w = el('div', 'arc-conj-wrap'), tb = el('table', 'arc-conj'), tbody = el('tbody');
      var hd = el('tr'); hd.appendChild(el('th')); hd.appendChild(el('th', null, it.inf));
      var th = el('thead'); th.appendChild(hd); tb.appendChild(th);
      it.persons.forEach(function (p, j) {
        var r = el('tr');
        r.appendChild(el('td', 'arc-conj-p', String(p).replace(/\//g, '/\u200b')));
        r.appendChild(el('td', null, it.forms[j]));
        tbody.appendChild(r);
      });
      tb.appendChild(tbody); w.appendChild(tb); body.appendChild(w);
    }
    list.forEach(function (it, i) {
      var b = el('button', 'arc-irr-tab', it.inf); b.type = 'button';
      b.addEventListener('click', function () { show(i); });
      bar.appendChild(b);
    });
    box.appendChild(bar); box.appendChild(body);
    show(0);
    return box;
  }
  function tenseCard(k, noPush) {
    var C = cards(), c = C && C[k];
    if (noPush) VIEW = 'card'; else pushView('card', function () { tenseCard(k, true); });
    var h = screen();
    var lang = cardLang();
    var wrap = el('div', 'arc-stats arc-tcard');
    wrap.style.setProperty('--g', '#b5711a');
    var top = lang === 'es' ? topBar(tenseEs(k), tenseEn(k)) : topBar(tenseEn(k), tenseEs(k));
    if (c) {
      var tg = el('button', 'arc-lang', lang === 'es' ? 'EN' : 'ES');
      tg.type = 'button';
      tg.setAttribute('aria-label', lang === 'es' ? 'Show in English' : 'Ver en español');
      tg.addEventListener('click', function () {
        var a = loadArc(); a.cl = lang === 'es' ? 'en' : 'es'; saveArc(a); tenseCard(k, true);
      });
      top.appendChild(tg);
    }
    wrap.appendChild(top);

    if (c) {
      wrap.appendChild(el('div', 'arc-group', lang === 'es' ? 'Cuándo se usa' : 'When it is used'));
      var ul = el('ul', 'arc-when');
      c.when.forEach(function (w) { ul.appendChild(rich(el('li'), w[lang])); });
      wrap.appendChild(ul);

      wrap.appendChild(el('div', 'arc-group', lang === 'es' ? 'Cómo se forma' : 'How it is formed'));
      wrap.appendChild(rich(el('p', 'arc-how'), c.how[lang]));
      wrap.appendChild(conjTable(k, c.table));
      if (c.irregular && c.irregular[lang]) {
        wrap.appendChild(el('div', 'arc-group', lang === 'es' ? 'Ojo con' : 'Watch out'));
        wrap.appendChild(rich(el('p', 'arc-how'), c.irregular[lang]));
      }
      wrap.appendChild(el('div', 'arc-group', lang === 'es' ? 'Ejemplos' : 'Examples'));
      c.examples.forEach(function (ex) {
        var e = el('div', 'arc-ex');
        e.appendChild(rich(el('div', 'arc-ex-es'), ex.es));
        e.appendChild(el('div', 'arc-ex-en', ex.en));
        wrap.appendChild(e);
      });
      if (c.contrast && c.contrast[lang]) {
        wrap.appendChild(el('div', 'arc-group', lang === 'es' ? 'No lo confundas' : 'Do not mix it up'));
        wrap.appendChild(rich(el('p', 'arc-how'), c.contrast[lang]));
      }
      var irr = irregularsFor(k, c.table);
      if (irr.length) {
        wrap.appendChild(el('div', 'arc-group', lang === 'es' ? 'Verbos irregulares en este tiempo (toca cada uno)' : 'Irregular verbs in this tense (tap each)'));
        wrap.appendChild(irrTabs(irr));
      }
    } else {
      wrap.appendChild(el('p', 'arc-sub', 'No card for this yet. Practise it all the same.'));
    }

    var btns = el('div', 'arc-modes');
    var pb = el('button', 'arc-mode on');
    pb.type = 'button';
    pb.appendChild(el('b', null, 'Practise: ' + tenseEn(k) + ' · 10 questions'));
    pb.appendChild(el('span', null, 'no clock, just this'));
    pb.addEventListener('click', function () { practiceTense(k); });
    btns.appendChild(pb);
    var url = TC().lessonUrl(k);
    if (url) {
      var a = el('a', 'arc-mode arc-lesson');
      a.setAttribute('href', url);
      a.appendChild(el('b', null, 'Read the full lesson on the desk'));
      a.appendChild(el('span', null, 'opens the desktop course'));
      btns.appendChild(a);
    }
    wrap.appendChild(btns);
    h.appendChild(wrap);
  }

  /* ---- tick the phrases you know: ticking calls SRS.learn, unticking SRS.unlearn ---- */
  function knownScreen(g, pick) {
    VIEW = 'known';            // keeps the sheet's history entry: back returns to the sheet
    var h = screen();
    var BANDS = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
    var G = window.GameItems.phraseList(), S = window.SRS;

    var wrap = el('div', 'arc-stats arc-known');
    wrap.style.setProperty('--g', g.hue);
    wrap.appendChild(topBar(pick ? 'Choose your own phrases' : 'Phrases you know', pick ? 'Elige tus frases' : 'Frases que conoces', function () { redraw(); }));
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
      gr.ix = Math.min(gr.ix, Math.max(0, BANDS.indexOf(e.c)));
    });
    order.forEach(function (gr, i) { gr.first = i; });
    order.sort(function (a, b) { return a.ix - b.ix || a.first - b.first; });
    var all = [];
    var list = el('div', 'arc-known-list');
    order.forEach(function (gr) {
      gr.rows.sort(function (a, b) { return BANDS.indexOf(a.c) - BANDS.indexOf(b.c); });
      gr.box = el('section', 'arc-known-group');
      var head = el('div', 'arc-known-head');
      var nm = themeOf(gr.th); head.appendChild(biEl('h3', null, nm.en, nm.es));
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
        var ft = el('span', 'arc-known-tx', e.es);
        ft.setAttribute('lang', 'es');
        txt.appendChild(ft);
        row.appendChild(cb); row.appendChild(txt);
        if (window.Voice) row.appendChild(window.Voice.button(e.es));
        cb.addEventListener('change', function () {
          setOn(e.id, cb.checked);
          paint();
        });
        var it = { e: e, cb: cb, row: row, hay: (e.en + ' ' + e.es).toLowerCase() };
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

  /* ---- first open, and the level ---- */
  var STARTS = [['A1', 'I know a little: words and a few phrases'], ['A2', 'I know some everyday phrases'], ['B1', 'I can hold a simple conversation'], ['B2', 'I get by in most talk and reading'], ['C1', 'I speak it well']];
  function mark() { var a = loadArc(); a.placed = true; saveArc(a); }
  function setCredit(b) { try { localStorage.setItem('fluidez.credit', b); } catch (e) {} }
  function credit() { try { return localStorage.getItem('fluidez.credit') || 'A1'; } catch (e) { return 'A1'; } }
  function chooseLevel(b, tested) {
    window.Profile.set(b);
    document.documentElement.setAttribute('data-level', b);
    mark();
    // a test vouches for the bands below; a lower level chosen by hand takes some of that back
    if (tested || bandIx(b) < bandIx(credit())) setCredit(b);
  }
  function welcome() {
    VIEW = 'welcome';
    var h = screen(), n = placementItems().length;
    h.appendChild(SH.welcome({ name: 'Juegos', foreign: 'Bienvenida', lead: 'Practise Spanish with short games. Explanations are in English.',
      isNew: 'Start at the beginning: the first lesson, words and phrases', levels: STARTS,
      on: function (b, isNew) { chooseLevel(b); board(); if (isNew && window.Hoy) window.Hoy.startAtFirst(function () { if (VIEW === 'board') board(); }); },
      test: n >= 6 ? { n: n, on: function () { placement(); } } : null }));
  }
  function placementItems() {
    try { return GI.placementItems(); } catch (e) { return []; }
  }
  function placement() {
    VIEW = 'place';
    var items = placementItems().map(function (x) { x.gap = x.kind === 'gap'; return x; });
    SH.placement({ screen: screen, items: items, bands: BANDS, foreign: 'Tu nivel', start: board,
      leave: function () { if (placed()) { if (NAV.length) redraw(); else board(); } else welcome(); },
      done: function (lvl, ok) { chooseLevel(lvl, ok > 0); } });
  }
  function levelPicker(noPush) {
    if (noPush !== true) pushView('level', function () { levelPicker(true); });
    var h = screen();
    var wrap = el('div', 'arc-stats');
    wrap.appendChild(topBar('Your level', 'Tu nivel'));
    wrap.appendChild(el('p', 'arc-sub', 'New words, phrases and sentences come first from this level; from B1 the Words game simply goes down the list, commonest first. Explanations are in English at every level, with the Spanish beside the titles.'));
    var list = el('div', 'arc-picks');
    var cur = band();
    window.Profile.all().forEach(function (pr) {
      var b = el('button', 'arc-pick' + (pr.name === cur ? ' on' : ''));
      b.type = 'button';
      b.appendChild(el('b', null, pr.label));
      b.appendChild(el('span', null, pr.name === cur ? 'your level now' : ''));
      b.addEventListener('click', function () { if (pr.name !== cur) chooseLevel(pr.name); else mark(); goBack(); });
      list.appendChild(b);
    });
    wrap.appendChild(list);
    if (placementItems().length >= 6) {
      wrap.appendChild(button('arc-wtbtn', 'Take the short test', function () { placement(); }));
    }
    h.appendChild(wrap);
  }

  /* ---- your rounds of one game ---- */
  function stats(g, noPush) {
    if (!noPush) pushView('stats', function () { stats(g, true); });
    var h = screen(), pt = GS.profileOf(modeKey(g, 't')), pc = GS.profileOf(modeKey(g, 'c'));
    var wrap = el('div', 'arc-stats');
    wrap.appendChild(topBar(g.en, g.ga));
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

  /* ---- the shell games.js expects ---------------------------------------- */
  window.Shell = {
    openOverlay: function () {},      // the round already owns the whole screen
    closeOverlay: function () {},
    go: function () { board(); },     // 'jugar' and 'inicio' are both the board
    refresh: function () {}           // no other surface to keep in step
  };

  /* ---- never a blank screen ---------------------------------------------------------------------------------
   * A phone has no devtools: whatever goes wrong has to say so on the page. */
  var NEEDS = [
    ['GameScore', 'profileOf'], ['GameScore', 'ghostAt'], ['GameItems', 'placementItems'], ['GameRound', 'run'], ['GameRound', 'hooks'],
    ['Games', 'GAMES'], ['TenseCheck', 'answered'], ['Profile', 'current'], ['Shelf', 'home'], ['Round', 'make'], ['Hoy', 'fromLink']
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
    w.appendChild(el('div', 'arc-brand', 'Juegos'));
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
      if (window.Profile && window.Profile.current) document.documentElement.setAttribute('data-level', window.Profile.current());
      if (GI.setFocus) GI.setFocus(null);
      if (G && G.setListRenderer) G.setListRenderer(board);
      if (window.Voice) window.Voice.init({ map: '../data/word-audio.js', global: 'ES_WORD_AUDIO', ns: 'fluidez' + '.', kinds: ['vocab', 'translate'] });
      window.GameRound.hooks({ topicLabel: topicLabel, practise: practiseTopic, next: nextAfter, words: wordsText, phrases: phrasesText });
      if (!fromLink()) board();
    } catch (e) {
      fail('Something went wrong opening the app', (e && e.message ? e.message : String(e)) + '. Press Clear and reload.');
    }
  }

  /* ---- Today (the desk's practice round) and Backup: both live in ../shared/ ---- */
  var HOY_INIT = false;
  function hoyCard() {
    if (!window.Hoy) return null;
    if (!HOY_INIT) {
      HOY_INIT = true;
      window.Hoy.init({
        voice: true, ns: 'fluidez' + '.', lang: 'es', htmlLang: 'es', foreign: 'Hoy', host: host, packsUrl: '../data/packs.js',
        check: function (given, o) { return GI.grade({ answer: o.x, accept: [o.x].concat(o.alts || []), exact: true }, given); },
        level: band,
        onOpen: function () { pushView('hoy', function () { window.Hoy.open(host()); }); }, onExit: goBack,
        top: function (t) { return topBar(t); }
      });
    }
    return window.Hoy.card();
  }
  /* The desk's link and QR code end in the place, #A1-1.1: the app opens on Today there. */
  function topLink() {
    if (typeof location === 'undefined' || location.hash !== '#top') return false;
    try { history.replaceState(history.state, '', location.pathname + location.search); } catch (e) {}
    if (!placed()) return false;                   // the first open asks for the level
    if (VIEW === 'round') { var x = document.querySelector('.g-exit'); LEAVING = true; if (x) x.click(); LEAVING = false; }
    board();
    openTop();
    return true;
  }
  function fromLink() {
    hoyCard();
    window.addEventListener('hashchange', topLink);
    if (topLink()) return true;
    return window.Hoy.fromLink(function (at) {
      if (!placed()) chooseLevel(BANDS.indexOf(at.band) === -1 ? 'A1' : at.band);
      board();
      pushView('hoy', function () { window.Hoy.open(host()); });
      window.Hoy.open(host());
    }, board);
  }
  function backupOpen() {
    pushView('backup', function () { settings(true); });
    window.Backup.open(host(), { ns: 'fluidez' + '.', name: 'Juegos', lang: 'en', top: function (t) { return topBar(t); } });
  }

  window.JuegosArcade = { board: board, settings: settings, allGames: allGames, progressPage: progressPage, welcome: welcome, placement: placement, knownScreen: knownScreen,
    cardScreen: tenseCard, grammarCard: grammarCard, checkRun: checkRun, wordTest: wordTest, sheet: sheet, GAMES: GAMES, levelPicker: levelPicker };

  /* Play along with whatever else is on (music, a podcast) instead of stopping it. This has the last word over shared/voice.js and
   * js/convo-audio.js, which ask for 'playback' and load first. The price: the iPhone's silent mode now mutes the voice too. */
  try { if (navigator.audioSession) navigator.audioSession.type = 'ambient'; } catch (e) {}

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();

  /* UPDATES. The worker installs a new version in the background and takes
   * over (skipWaiting, clients.claim), but the page on screen kept running the
   * old code until it was reloaded, and a home-screen app on a phone resumes
   * from memory rather than reloading, so it could stay old for days. Now: look
   * for a new version every time the app comes back to the front, and when one
   * has taken over, reload: at once on the board, or the next time the board is
   * drawn if a round or a test is on screen (never in the middle of one). */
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
