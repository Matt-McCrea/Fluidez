/* ============================================================================
 * JUEGOS — the games section: five to fifteen minutes, against your last score.
 *
 * This file used to hold five games, each with its own setup screen, its own
 * round loop and a "score" that counted correct answers — so the number you
 * were chasing said nothing about your Spanish, and the default mode had no
 * score, no clock and no end at all. The games were good practice and nobody
 * would ever have chosen to play one twice.
 *
 * What is here now is a REGISTRY and a landing page. The three things a game
 * needs — what a point is worth (js/gamescore.js), where the questions come
 * from (js/gameitems.js) and how a round plays (js/gameround.js) — are shared,
 * so adding a game is an entry in a list rather than another loop to maintain.
 *
 * Tapping a tile STARTS THE GAME. No submode, no verb scope, no difficulty, no
 * mode toggle: the ladder handles difficulty by watching you answer, and the
 * only choice left before playing is which game. Every tile carries its own
 * personal best, because the whole motivation — "let's see if I can beat
 * 8,420" — has to be visible at the moment you are deciding whether to play.
 *
 * Emparejar keeps a loop of its own at the foot of this file: a board that
 * empties is not a sequence of items, and the shared round engine would have
 * had to grow a second shape to hold it.
 * ========================================================================== */
window.Games = (function () {
  var UI = window.UI, E = window.ENGINE, GS = window.GameScore, GI = window.GameItems;

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  function clear(n) { while (n && n.firstChild) n.removeChild(n.firstChild); }

  var exitAll = null;
  /* Games is a tab now (js/shell.js), so the LIST lives in a tab panel while a
   * ROUND still takes the whole screen — nobody wants a tab bar under a running
   * clock. `inTab` is which of those two worlds we are in: set when the tab
   * mounts the list, cleared when something opens the list as an overlay. */
  var inTab = false;
  function host() { return document.getElementById('stage-host'); }
  function roundHost() {
    if (window.Shell) window.Shell.openOverlay(false);
    return host();
  }
  /* WHO DRAWS THE LIST A ROUND COMES BACK TO.
   *
   * Every exit — the ✕, the end screen, a timed-out round — lands here, and it
   * used to have exactly two answers: the tab, or this file's own list. The
   * arcade build (juegos/) has neither. It has a different board, so leaving a
   * round there rendered the APP's list into the arcade: a second, unstyled
   * games list appearing out of nowhere, with none of the board's state.
   *
   * One seam rather than a branch: whoever owns the list says so once, and the
   * app says nothing and behaves exactly as before. */
  var listFn = null;
  function setListRenderer(fn) { listFn = fn || null; }

  function backToList() {
    if (listFn) { listFn(); return; }
    if (inTab && window.Shell) { window.Shell.closeOverlay(); window.Shell.go('jugar'); return; }
    render(host(), exitAll);
  }

  /* One accent per game. Colour is what makes the Games page feel like a
   * shelf of different things rather than one list repeated six times, and it
   * follows you into the round, so you always know what you are playing. */
  /* CLOCKS. Sixty seconds was set when every game was a tap. A typed or built
   * answer costs six to ten seconds all in — read the English, retrieve the
   * Spanish, type it — so a minute was six to ten items: not enough to build
   * a combo, recover from one miss, or feel a run at all.
   *
   * So the clock now follows the cost of the interaction rather than being
   * the same everywhere. Traducción doubles to two minutes. Escucha and
   * Verbos go to ninety — both type, but a verb form is one short word and
   * Escucha spends part of each item listening. Gramática (ninety) and
   * Emparejar (sixty) do NOT move: they are tapping, they already run twenty
   * items or more, and making them longer would pad them rather than open
   * them up. */
  var GAMES = [
    { key: 'traduccion', name: 'Traducción', rule: 'inglés → español', icon: '✍️',
      hue: '#1d7f8c', secs: 120, kind: 'translate',
      blurb: 'Escribe el español. Las frases se alargan según aciertas.' },
    /* ESCUCHA IS GONE, and its slot is where Vocabulario sits. The game was
     * built on window.speechSynthesis because it is the only thing that works
     * offline, and the system voice is poor enough that the round taught the
     * voice rather than the Spanish. It is also the one game that simply does
     * not exist on a device with no Spanish voice installed, which is most
     * Android sold in the market this build is for.
     *
     * The code is all still here — js/speak.js, the listen generator, the
     * renderer in js/gameround.js. To bring it back: restore this entry and
     * set LISTEN_WEIGHT in js/gameitems.js back to 2. */

    /* VOCABULARIO. The generator for this existed since the games were
     * rewritten and nothing ever dealt from it: GameItems had a `vocab` kind
     * and no tile asked for one, so 5,820 words plus 1,166 verbs sat in the
     * index reachable only as distractors for other questions.
     *
     * Conjugación's other half — the same jump from meaning to Spanish,
     * stopping before the verb is conjugated. Typed when the answer is three
     * words or fewer, tapped when it is longer, and the article is optional
     * either way: not knowing `mesa` and not knowing whether it takes el or la
     * are two different gaps and only one is being asked about.
     *
     * The only game with no band ceiling, and the only one that should have
     * none. Elsewhere the cap protects you from a question you cannot yet
     * answer; there is no such question here, because a word above your level
     * is just a word you do not know yet. */
    { key: 'vocabulario', name: 'Vocabulario', rule: 'la palabra, sin conjugar', icon: '📖',
      hue: '#6f8f2a', secs: 90, kind: 'vocab', maxRung: 10, anyBand: true,
      blurb: 'De la palabra inglesa a la española, verbos incluidos. Todos los niveles.' },
    /* Called Verbos until there was a second game made of verbs. The name has
     * to say which half of the problem it is: this one is the FORM, and the
     * key stays `verbos` so nobody's record is orphaned by a rename. */
    { key: 'verbos', name: 'Conjugación', rule: '“he ate” → comió', icon: '⚡',
      hue: '#b5711a', secs: 90, kind: 'verb',
      blurb: 'Del significado a la forma, sin etiquetas gramaticales.' },

    /* VOCABULARIO. The generator for this has existed since the games were
     * rewritten and nothing ever dealt from it: GameItems had a `vocab` kind
     * and no tile asked for one, so 5,820 words sat in the index reachable
     * only as distractors for other questions.
     *
     * It is Conjugación's other half — the same jump from meaning to Spanish,
     * stopping before the verb is conjugated. Typed when the answer is three
     * words or fewer and tapped when it is longer, and the article is optional
     * either way, because knowing `mesa` and not knowing whether it takes el
     * or la are two different gaps and only one of them is being asked about. */
    { key: 'gramatica', name: 'Gramática', rule: '¿cuál va aquí?', icon: '🎯',
      hue: '#2f7fb8', secs: 90, kind: 'grammar',
      blurb: 'Ser o estar, por o para, indicativo o subjuntivo. Noventa segundos.' },
    /* Three minutes AND three lives, not instant death. A single mistake
     * ending a long run reads as unfair and people stop; the third one reads
     * as earned. The clock is what stops you banking a good run and walking
     * away — which is most of what makes a three-minute chess game hard to
     * put down.
     *
     * Not red, however much this game wants to be: --game colours the focused
     * input and the clock, and red already means "you got that wrong"
     * everywhere else in the round. */
    { key: 'racha', name: 'Racha', rule: '3 vidas, 3 minutos', icon: '🔥',
      hue: '#a8306e', secs: 180, lives: 3, kind: 'mixed',
      blurb: 'Cualquier cosa, sin avisar. Tres vidas y el reloj corriendo.' },
    { key: 'emparejar', name: 'Emparejar', rule: 'vacía el tablero', icon: '🃏',
      hue: '#2f8f5b', secs: 60, custom: true,
      blurb: 'Empareja las columnas. Cada tablero es más grande que el anterior.' },

    /* SUPERVIVENCIA. No clock at all: one life, and each ITEM carries the
     * clock instead, on a window that tightens as you climb (suddenWindow in
     * js/gameround.js). The round engine has supported this since it was
     * written and nothing ever used it — a timed sprint asks "how much can you
     * do in ninety seconds", which is a different question from "how far can
     * you get", and only the second one has no ceiling.
     *
     * Mixed, because a survival run that could be beaten by being good at one
     * thing is a survival run you beat by waiting for that thing. */
    { key: 'supervivencia', name: 'Supervivencia', rule: 'una vida, sin reloj', icon: '💀',
      hue: '#c0392b', kind: 'mixed', sudden: true, lives: 1,
      blurb: 'Cada pregunta con su propio reloj, y cada una más rápida. ¿Hasta dónde llegas?' },

    /* UNO U OTRO. Two buttons, but the interesting kind.
     *
     * This slot was noun gender first, and gender is dull for a reason worth
     * recording: el/la is ARBITRARY. There is nothing to work out, no rule
     * that repays attention, and getting one wrong teaches you exactly one
     * word. The binaries worth sixty seconds are the ones where both options
     * are correct Spanish and the SENTENCE decides — ser or estar, por or
     * para, pretérito or imperfecto. Those are what a B2 learner still gets
     * wrong, and each one you get right is a rule paying off.
     *
     * Every question is a real authored sentence with one word removed, and
     * the alternative is conjugated by the engine rather than stored, so the
     * wrong answer is wrong in THAT sentence rather than wrong in general —
     * which is the whole distinction being taught. */
    { key: 'unouotro', name: 'Uno u otro', rule: 'ser o estar, por o para', icon: '⚔️',
      hue: '#3f8f7a', secs: 60, kind: 'contrast', deck: true,
      blurb: 'Una frase, una palabra fuera, dos candidatas. Las dos son español correcto.' },

    /* RELÁMPAGO. Exposure only: it draws from cards the learner already owns,
     * reads fluidez.srs and never writes it, and records nothing but its own
     * best under `relampago`. A wrong answer costs more than a pass, so
     * guessing loses to knowing. */
    { key: 'relampago', name: 'Relámpago', rule: 'lo que ya sabes, en 60 s', icon: '⚡',
      hue: '#d19a1a', secs: 60, custom: true, owned: true,
      blurb: 'Sesenta segundos con las palabras y formas que ya dominas.' },

    /* THE JUEGOS SHELF (6 Nov 2026; see docs/juegos-refocus.md). Four games
     * for the arcade board, which hides everything above this line. They are
     * not rounds of their own so much as ways of dealing from the same index:
     * `kind` names a generator in js/gameitems.js, and the arcade starts each
     * one in two shapes, Tranquilo (ten questions, no clock) and Contrarreloj
     * (sixty seconds) under the keys `<key>:t` and `<key>:c`, so a record in
     * one shape is never compared with the other.
     *
     * New keys, deliberately: `verbos` already holds Conjugación's records,
     * and a sentence game is not that game. tapFirst is the rule for every
     * one of them: four Spanish options until an item has been answered
     * right once, typed afterwards. */
    { key: 'jugar', name: 'Jugar', rule: 'verbos, palabras y frases', icon: '▶', shelf: true,
      hue: '#1f9d78', secs: 60, kind: 'smix', tapFirst: true, anyBand: true, maxRung: 10,
      blurb: 'Un poco de todo: casi la mitad verbos, y lo que fallaste vuelve.' },
    { key: 'verbos2', name: 'Verbos', rule: 'el verbo, en su frase', icon: '⚡', shelf: true,
      hue: '#b5711a', secs: 60, kind: 'sverb', tapFirst: true,
      blurb: 'Una frase con el verbo en blanco. Escribe o toca la forma.' },
    { key: 'palabras', name: 'Palabras', rule: 'del inglés al español', icon: '📖', shelf: true,
      hue: '#6f8f2a', secs: 60, kind: 'sword', tapFirst: true, anyBand: true, maxRung: 10,
      blurb: 'Las palabras, una a una. Las que ya sabes se escriben.' },
    { key: 'frases', name: 'Frases', rule: 'frases cortas', icon: '💬', shelf: true,
      hue: '#1d7f8c', secs: 60, kind: 'sphrase', tapFirst: true,
      blurb: 'Frases cortas del inglés al español.' }
  ].concat(gramGames());
  /* The Gramática group: six tiles under Frases (js/arcade.js draws them as their own grid). Their names,
   * rules and blurbs are data/grammar-cards.js (GRAMMAR_TILES); kind 'sgram' deals from the tile's bank. */
  function gramGames() {
    var T = window.GRAMMAR_TILES || {};
    return ['serestar', 'pasados', 'pronombres', 'subj', 'porpara', 'genero'].filter(function (k) { return T[k]; }).map(function (k) {
      return { key: k, name: T[k].name, rule: T[k].rule, icon: T[k].icon, shelf: true, gram: true, tile: k,
        hue: '#0f4fbf', secs: 60, kind: 'sgram', tapFirst: true, blurb: T[k].blurb };
    });
  }
  function byKey(k) { return GAMES.filter(function (g) { return g.key === k; })[0]; }

  function playable(g) {
    // the Juegos shelf's four games live on the arcade board only (js/arcade.js
    // has its own playable()); the app's list, recommendation and home card
    // never offer them
    if (g.shelf) return false;
    if (!g.needsVoice) return true;
    if (GS.silent()) return false;                  // "can't listen right now"
    return !!(window.Speak && window.Speak.available());
  }
  // Can this device speak at all? Separate from the preference — there is no
  // point offering to turn audio back on where there was never any.
  function hasVoice() { return !!(window.Speak && window.Speak.available()); }

  function start(g, extra, classic) {
    var h = roundHost();
    clear(h);
    if (g.deck && !classic) return runUno(h, g);
    if (g.owned) return runRelampago(h, g);
    if (g.custom) return runEmparejar(h, g);
    var cfg = {
      key: g.key, title: g.name, kind: g.kind,
      duration: g.secs ? g.secs * 1000 : null,
      lives: g.lives || 0, hue: g.hue,
      sudden: !!g.sudden,
      maxRung: g.maxRung || 0,
      anyBand: !!g.anyBand,
      tapFirst: !!g.tapFirst,
      tile: g.tile || null,
      silent: GS.silent() || !hasVoice(),
      onExit: backToList
    };
    if (extra) Object.keys(extra).forEach(function (k) { cfg[k] = extra[k]; });
    window.GameRound.run(h, cfg);
  }

  // ---- what to put at the top ---------------------------------------------
  /* One recommendation, not six. In order: a game you very nearly beat last
   * time (the only genuinely motivating reason to open one), then a game you
   * have never played, then the one you have played least. It says nothing at
   * all when it has nothing true to say. */
  function recommend() {
    var open = GAMES.filter(playable).filter(function (g) { return !g.owned && !g.deck; });
    var close = null, closest = 0;
    open.forEach(function (g) {
      var n = GS.nearMissScore(g.key);
      if (n > 0.88 && n < 1 && n > closest) { closest = n; close = g; }
    });
    if (close) {
      var st = GS.stats(close.key);
      var last = st.history.length ? st.history[st.history.length - 1].s : 0;
      return { game: close, why: 'Tu última partida se quedó a ' + GS.fmt(st.pb - last) + ' del récord' };
    }
    var fresh = open.filter(function (g) { return !GS.stats(g.key).plays; });
    if (fresh.length) return { game: fresh[0], why: 'Todavía no lo has probado' };
    var least = open.slice().sort(function (a, b) { return GS.stats(a.key).plays - GS.stats(b.key).plays; })[0];
    return least ? { game: least, why: 'Hace tiempo que no juegas a este' } : null;
  }

  /* A topic the learner keeps getting wrong, if there is one. Four misses is
   * the threshold js/suggest.js already uses before it offers a deep dive —
   * one bad day should not trigger anything, and nothing here is a scold. */
  function weakSpot() {
    if (!window.ErrorLog) return null;
    var byTopic = {};
    window.ErrorLog.list().forEach(function (e) {
      if (!e.topic) return;
      byTopic[e.topic] = (byTopic[e.topic] || 0) + (e.count || 1);
    });
    var best = null;
    Object.keys(byTopic).forEach(function (t) {
      if (byTopic[t] >= 4 && (!best || byTopic[t] > byTopic[best])) best = t;
    });
    if (!best) return null;
    return { topic: best, n: byTopic[best], label: topicLabel(best) };
  }
  function topicLabel(topic) {
    var m = /^tense:(.+)$/.exec(topic);
    if (m) return (E.TENSE_LABEL && E.TENSE_LABEL[m[1]]) || m[1];
    var l = /^lesson:(.+)$/.exec(topic);
    if (!l) return topic;
    var found = (window.ALL_LESSONS || window.GRAMMAR_LESSONS || []).filter(function (x) { return x.id === l[1]; })[0];
    return found ? found.title : l[1];
  }

  // ---- the landing page ----------------------------------------------------
  /* Mounted by the Jugar tab. No `back`: the tab bar is already on screen. */
  function renderTab(h) { inTab = true; render(h, null); }

  function render(h, back) {
    if (back) inTab = false;
    exitAll = back;
    clear(h);
    h.style.removeProperty('--game');

    var page = el('div', 'g-page');

    var head = el('div', 'g-page-head');
    var titles = el('div');
    titles.appendChild(el('h1', null, 'Juegos'));
    titles.appendChild(el('p', 'g-page-sub', 'Cinco minutos. A ver si superas tu marca.'));
    head.appendChild(titles);
    /* Only when this is an overlay. In its own tab the tab bar is the way
     * out, and a ✕ that dumps you on Inicio is a worse one. */
    if (back) {
      var out = el('button', 'g-exit', '✕');
      out.type = 'button';
      out.setAttribute('aria-label', 'Salir');
      out.addEventListener('click', function () { back(); });
      head.appendChild(out);
    }
    page.appendChild(head);

    /* The rating sits above everything because it is the only number here
     * that every single round moves. */
    var rt = el('div', 'g-rating-bar');
    rt.appendChild(el('b', null, GS.fmt(GS.rating())));
    rt.appendChild(el('span', null, 'tu nivel · sube y baja con cada partida'));
    page.appendChild(rt);

    // ---- today's challenge ----
    page.appendChild(dailyCard());

    // ---- one recommendation ----
    var rec = recommend();
    if (rec) {
      page.appendChild(el('h2', 'g-h', 'Sigue así'));
      page.appendChild(recRow(rec));
    }

    // ---- the shelf ----
    page.appendChild(el('h2', 'g-h', 'Todos los juegos'));
    var grid = el('div', 'g-grid');
    var ownedN = null;
    GAMES.forEach(function (g) {
      if (!playable(g)) return;
      var t = tile(g);
      if (g.owned) {
        ownedN = GI.owned().count;
        if (ownedN < GI.OWN_MIN) {
          t.disabled = true;
          t.classList.add('g-tile-off');
          t.title = 'Vuelve cuando domines veinte palabras y formas';
          t.appendChild(el('div', 'g-tile-note', 'Vuelve cuando domines veinte palabras y formas'));
        }
      }
      grid.appendChild(t);
    });
    page.appendChild(grid);

    // ---- your own weak spot ----
    var weak = weakSpot();
    if (weak) page.appendChild(weakCard(weak));

    // ---- the quiet line at the foot ----
    var wk = GS.weekSummary();
    if (wk.plays) {
      var bits = [wk.plays + (wk.plays === 1 ? ' partida' : ' partidas')];
      if (wk.records) bits.push(wk.records + (wk.records === 1 ? ' récord' : ' récords'));
      if (wk.bestRun) bits.push('mejor racha ' + wk.bestRun);
      page.appendChild(el('p', 'g-week', 'Esta semana · ' + bits.join(' · ')));
    }

    h.appendChild(page);
  }

  function dailyCard() {
    var key = GS.dailyKey();
    var card = el('div', 'g-daily');
    var top = el('div', 'g-daily-top');
    top.appendChild(el('span', 'g-daily-label', 'Reto de hoy'));
    top.appendChild(el('span', 'g-daily-date', GS.dailyLabel()));
    card.appendChild(top);
    card.appendChild(el('p', 'g-daily-rule', GS.silent()
      ? 'Mixto · 90 segundos · sin nada que escuchar'
      : 'Mixto · 90 segundos · el mismo reto para todos hoy'));

    /* The audio switch lives here because this is where it is wanted: the
     * daily challenge is the round somebody plays on a train. It is a
     * preference, so it also hides Escucha and keeps spoken items out of
     * Racha — and it says so, rather than quietly changing three screens. */
    if (hasVoice()) {
      var mute = el('button', 'g-mute' + (GS.silent() ? ' on' : ''),
        GS.silent() ? '🔇 Sin audio: tocar para volver a activarlo'
                    : '🔇 No puedo escuchar ahora');
      mute.type = 'button';
      mute.addEventListener('click', function () {
        GS.setSilent(!GS.silent());
        if (inTab && window.Shell) window.Shell.refresh('jugar');
        else render(host(), exitAll);
      });
      card.appendChild(mute);
    }

    var best = GS.todayBest(key), pb = GS.pb(key), streak = GS.dailyStreak();
    var nums = el('div', 'g-daily-nums');
    function n(v, l) {
      var b = el('div', 'g-dn');
      b.appendChild(el('b', null, v));
      b.appendChild(el('span', null, l));
      nums.appendChild(b);
    }
    n(best ? GS.fmt(best) : '0', 'tu mejor de hoy');
    if (pb) n(GS.fmt(pb), 'récord');
    if (streak > 1) n(String(streak), 'días seguidos');
    card.appendChild(nums);

    var go = el('button', 'g-daily-go', best ? 'Volver a intentarlo' : 'Jugar');
    go.type = 'button';
    go.addEventListener('click', startDaily);
    card.appendChild(go);
    return card;
  }

  /* A round somebody else configured. js/liga.js brings its own dealer,
   * scoring and end line, and needs only the full-screen host and the same
   * way back as every other round. */
  function openRound(cfg) {
    var h = roundHost();
    clear(h);
    if (!cfg.onExit) cfg.onExit = backToList;
    window.GameRound.run(h, cfg);
  }

  function startDaily() {
    var h = roundHost();
    clear(h);
    window.GameRound.run(h, {
      key: GS.dailyKey(), title: 'Reto de hoy', kind: 'mixed', duration: 120000,
      hue: 'var(--accent)', seed: GS.dailySeed(),
      silent: GS.silent() || !hasVoice(), onExit: backToList
    });
  }

  /* Open one game straight from somewhere else in the app — the home screen
   * does this, so its chips are one tap from playing rather than one tap from
   * a menu. "Back" from inside still means the Games list. */
  /* `extra` is merged into the round's config — how the arcade passes a focus
   * that a game can act on rather than merely lean towards (see js/arcade.js:
   * a theme or a verbs-only restriction on Vocabulario). */
  function open(key, back, extra) {
    exitAll = back || function () { window.Shell.closeOverlay(); window.Shell.go('inicio'); };
    window.Shell.openOverlay(false);
    if (key === GS.dailyKey()) return startDaily();
    var g = byKey(key);
    if (g) start(g, extra); else render(host(), exitAll);
  }

  /* ===========================================================================
   * The Inicio card.
   *
   * Games sit directly under the day's session now, which is the best slot on
   * the home screen, so the entry has to earn it: a flat row saying "Review
   * that plays like a game" says nothing that would make anybody tap it.
   *
   * This says something TRUE instead — how close today's challenge is to your
   * best, or which record you nearly beat last time — and carries three games
   * with their own records, each one tap from playing. The claim it is making
   * is the whole point of the section: there is a number here you are trying
   * to beat.
   * ========================================================================= */
  function homeLine() {
    var key = GS.dailyKey(), todayBest = GS.todayBest(key), best = GS.pb(key);
    if (!todayBest) return '90 segundos · el mismo reto para todos hoy';
    if (best && todayBest < best) return 'Hoy ' + GS.fmt(todayBest) + ' · te faltan ' + GS.fmt(best - todayBest) + ' para tu récord';
    return 'Hoy ' + GS.fmt(todayBest) + ' · tu mejor marca';
  }

  function homeCard(back) {
    var open3 = GAMES.filter(playable);
    // the one you nearly beat first, then whatever you play most
    var rec = recommend();
    var rest = open3.filter(function (g) { return !rec || g.key !== rec.game.key; });
    /* Rotate the other two by the day, so the shelf is not the same two games
     * for ever. Three chips over six games means somebody who opens the app
     * on three days has been shown all of them — you cannot find a favourite
     * among games you were never offered. */
    var off = GS.today() % Math.max(1, rest.length);
    rest = rest.slice(off).concat(rest.slice(0, off));
    var show = (rec ? [rec.game] : []).concat(rest).slice(0, 3);

    var card = el('div', 'home-games');

    var head = el('div', 'hg-head');
    head.appendChild(el('span', 'hg-eyebrow', 'Juegos'));
    var all = el('button', 'hg-all', 'Todos ›');
    all.type = 'button';
    all.addEventListener('click', function () { window.Shell.go('jugar'); });
    head.appendChild(all);
    card.appendChild(head);

    var row = el('div', 'hg-daily');
    var text = el('div', 'hg-daily-text');
    text.appendChild(el('b', null, 'Reto de hoy'));
    text.appendChild(el('span', null, homeLine()));
    row.appendChild(text);
    var go = el('button', 'hg-go', GS.todayBest(GS.dailyKey()) ? 'Otra vez' : 'Jugar');
    go.type = 'button';
    go.addEventListener('click', function () { open(GS.dailyKey(), back); });
    row.appendChild(go);
    card.appendChild(row);

    var chips = el('div', 'hg-chips');
    show.forEach(function (g) {
      var st = GS.stats(g.key);
      var c = el('button', 'hg-chip');
      c.type = 'button';
      c.style.setProperty('--game', g.hue);
      c.appendChild(el('span', 'hg-chip-ico', g.icon));
      var mid = el('span', 'hg-chip-mid');
      mid.appendChild(el('b', null, g.name));
      mid.appendChild(el('span', 'hg-chip-pb',
        st.pb ? GS.fmt(st.pb)
              : (g.lives ? g.lives + (g.lives === 1 ? ' vida' : ' vidas') : g.secs + ' s')));
      c.appendChild(mid);
      c.addEventListener('click', function () { open(g.key, back); });
      chips.appendChild(c);
    });
    card.appendChild(chips);
    return card;
  }

  function recRow(rec) {
    var g = rec.game;
    var row = el('button', 'g-rec');
    row.type = 'button';
    row.style.setProperty('--game', g.hue);
    row.appendChild(el('span', 'g-rec-ico', g.icon));
    var mid = el('span', 'g-rec-mid');
    mid.appendChild(el('b', null, g.name));
    mid.appendChild(el('span', 'g-rec-why', rec.why));
    row.appendChild(mid);
    var pb = GS.pb(g.key);
    row.appendChild(el('span', 'g-rec-pb', pb ? 'PB ' + GS.fmt(pb) : g.secs + ' s'));
    row.addEventListener('click', function () { start(g); });
    return row;
  }

  function tile(g) {
    var st = GS.stats(g.key);
    var t = el('button', 'g-tile');
    t.type = 'button';
    t.style.setProperty('--game', g.hue);

    var head = el('div', 'g-tile-head');
    head.appendChild(el('span', 'g-tile-ico', g.icon));
    head.appendChild(el('span', 'g-tile-len',
      g.lives ? (g.secs ? Math.round(g.secs / 60) + ' min · ' : '') + g.lives + (g.lives === 1 ? ' vida' : ' vidas') : (g.secs || 60) + ' s'));
    t.appendChild(head);

    t.appendChild(el('div', 'g-tile-name', g.name));
    t.appendChild(el('div', 'g-tile-rule', g.rule));
    if (g.owned) t.querySelector('.g-tile-rule').textContent = g.blurb;

    var foot = el('div', 'g-tile-foot');
    if (st.pb) {
      foot.appendChild(el('b', null, GS.fmt(st.pb)));
      if (st.bestBand) foot.appendChild(el('span', 'g-tile-band', st.bestBand));
    } else {
      foot.appendChild(el('span', 'g-tile-none', 'sin récord'));
    }
    var todayB = GS.todayBest(g.key);
    if (todayB && todayB < st.pb) foot.appendChild(el('span', 'g-tile-today', 'hoy ' + GS.fmt(todayB)));
    t.appendChild(foot);

    t.title = g.blurb;
    t.addEventListener('click', function () { start(g); });
    return t;
  }

  /* A sixty-second round built from one topic. Reached from the games list
   * and, more usefully, from the end screen of the round that just exposed it. */
  function openWeak(topic, label) {
    if (!exitAll) exitAll = function () { window.Shell.closeOverlay(); window.Shell.go('inicio'); };
    window.Shell.openOverlay(false);
    var h = host();
    clear(h);
    window.GameRound.run(h, {
      key: 'debiles', title: label || 'Puntos débiles', kind: 'grammar', topic: topic,
      duration: 90000, hue: '#b5711a',
      silent: GS.silent() || !hasVoice(), onExit: backToList
    });
  }

  /* ---- the drill a tense lesson has just earned --------------------------
   * A lesson teaches a tense, shows its endings table, and then the learner
   * closes the app. The forms are never harder than in the ten minutes after
   * they are taught, and never more worth drilling. This is the same Verbos
   * game, locked to that one tense, offered at the moment the lesson ends —
   * which for a course that teaches a new tense every few days means it comes
   * round on exactly the cadence it should.
   *
   * Returns null when the lesson taught no tense, so the caller can append it
   * unconditionally and get nothing the rest of the time. */
  function openTense(tense, label, back) {
    if (!exitAll) exitAll = back || function () { window.Shell.closeOverlay(); window.Shell.go('inicio'); };
    window.Shell.openOverlay(false);
    var h = host();
    clear(h);
    var g = byKey('verbos');
    window.GameRound.run(h, {
      key: 'verbos', title: label || 'Conjugación', kind: 'verb', duration: 90000,
      hue: g ? g.hue : '#b5711a', lockTense: tense,
      silent: GS.silent() || !hasVoice(),
      onExit: back || backToList
    });
  }

  function tenseCard(lesson, back) {
    var tense = lesson && lesson.tense;
    if (!tense || !window.ENGINE || !window.ENGINE.TENSE_LABEL[tense]) return null;
    var label = window.ENGINE.TENSE_LABEL[tense];
    var card = el('div', 'g-tensecard');
    card.appendChild(el('span', 'g-tensecard-label', 'Ahora con el reloj'));
    card.appendChild(el('p', 'g-tensecard-text',
      'Acabas de aprender el ' + label.toLowerCase() + '. Sesenta segundos produciéndolo.'));
    var go = el('button', 'g-tensecard-go', 'Practicar ' + label);
    go.type = 'button';
    go.addEventListener('click', function () { openTense(tense, label, back); });
    card.appendChild(go);
    return card;
  }

  /* ---- spaced retrieval of the tenses ------------------------------------
   * A tense is taught once and then only ever met by accident. This comes
   * round every third day and asks the learner to USE one or two of the
   * tenses they have been taught — a meaning to render as a form, and real
   * sentences with the verb missing. Nothing in it asks what a tense is
   * called or how it is built: that is the lesson's job and it is already
   * done. This is retrieval.
   *
   * It grows with the learner: one tense while they only have one, then
   * pairs, then three at a time, rotating so no tense is the one that never
   * comes up. Returns null on the days it is not due, so Inicio appends it
   * unconditionally and gets nothing most of the time.
   */
  var TENSE_EVERY = 3;                 // days

  function tenseCheck() {
    var E2 = window.ENGINE;
    if (!E2) return null;
    var taught = (window.Profile ? window.Profile.tenses() : ['presente'])
      .filter(function (t) { return t !== 'impneg' && E2.TENSE_LABEL[t]; });
    /* only tenses the learner's course days have taught */
    try {
      var prog0 = JSON.parse(localStorage.getItem('fluidez.progress')) || {};
      var band0 = (window.Profile && window.Profile.current && window.Profile.current()) || 'A1';
      var di0 = ((window.Curriculum && window.Curriculum.startOf) ? window.Curriculum.startOf(band0) : 0) + (prog0.beginnerDay || 0);
      var LS0 = window.LIB && window.LIB.search;
      if (window.Known && LS0 && LS0.taughtTenses) {
        var met = LS0.taughtTenses(Array.from(window.Known.taughtBy(di0)));
        /* the present is not offered before the learner has had the first days of it */
        if (met.indexOf('presente') < 0 && (prog0.beginnerDay || 0) >= 3) met.push('presente');
        taught = taught.filter(function (t) { return met.indexOf(t) !== -1; });
      }
    } catch (e) {}
    if (!taught.length) return null;
    var day = GS.today(), last = GS.lastTenseCheck();
    if (last != null && day - last < TENSE_EVERY) return null;

    var n = taught.length;

    /* One, two, then three — so a learner with several tenses meets them
     * singly AND together rather than only ever in a jumble.
     *
     * This cycled on `day % 3`, and never once fired: the check appears when
     * day - last >= 3, so taking it when offered puts every check on a day
     * divisible by three, day % 3 is always 0, and `want` was always 1. It
     * counts ROUNDS TAKEN now, which is what "cycling" meant.
     *
     * And the batch grows with how much you know. Checking one tense at a
     * time out of seventeen is why a B2 learner met each one twice a year;
     * with the pool that large, three to five at a time is the honest size of
     * a "mixed challenge" and still leaves five or six items per tense in a
     * two-minute round. */
    var base = [1, 2, 3][(GS.tenseRound ? GS.tenseRound() : 0) % 3];
    var want = Math.min(n, 5, base + Math.floor(n / 8));

    /* WHICH tenses used to be `day % n` — a blind rotation. That is fine with
     * four tenses and quietly terrible with seventeen: the check runs every
     * three days, so the more Spanish you know the rarer each tense gets. A
     * given tense came round about every 6 days at A2, 12 at B1 and 51 at B2,
     * which is exactly backwards — the moment you have the most tenses to
     * keep apart is the moment each one gets the least practice.
     *
     * So pick by need instead. The error log has recorded a `tense:<key>`
     * topic on every miss all along and nothing was reading it. A tense you
     * keep getting wrong, or have not been asked about in weeks, comes first.
     * Never asked at all sorts to the top, which is what you want right after
     * a lesson has taught one. */
    var missed = {};
    if (window.ErrorLog) {
      window.ErrorLog.cards().forEach(function (c) {
        var m = /^tense:(.+)$/.exec(c.topic || '');
        if (m) missed[m[1]] = (missed[m[1]] || 0) + 1;
      });
    }
    var scored = taught.map(function (t) {
      var seen = GS.tenseSeen ? GS.tenseSeen(t) : null;
      var rest = seen == null ? 999 : (day - seen);        // never asked = most overdue
      return { t: t, score: (missed[t] || 0) * 3 + Math.min(rest, 60) };
    }).sort(function (a, b) { return b.score - a.score; });

    var picked = scored.slice(0, want).map(function (x) { return x.t; });

    var names = picked.map(function (t) { return E2.TENSE_LABEL[t].toLowerCase(); });
    var title = picked.length === 1 ? 'Repaso rápido: el ' + names[0]
              : picked.length === 2 ? 'Reto mixto: ' + names[0] + ' + ' + names[1]
              : 'Reto mixto: tres tiempos';
    var sub = picked.length === 1
      ? 'Dos minutos usando el ' + names[0] + ', sin teoría.'
      : 'Dos minutos cambiando entre ' + names.slice(0, -1).join(', ') + ' y ' + names[names.length - 1] + '.';
    return { tenses: picked, title: title, sub: sub };
  }

  function startTenseCheck(check, back) {
    GS.markTenseCheck(check.tenses);
    if (!exitAll) exitAll = back || function () { window.Shell.closeOverlay(); window.Shell.go('inicio'); };
    window.Shell.openOverlay(false);
    var h = host();
    clear(h);
    window.GameRound.run(h, {
      key: 'tiempos', title: check.title, kind: 'tense', duration: 120000,
      hue: '#2f7fb8', tenses: check.tenses,
      silent: GS.silent() || !hasVoice(),
      onExit: back || backToList
    });
  }

  function tenseCheckCard(back) {
    var check = tenseCheck();
    if (!check) return null;
    var card = el('div', 'g-tensecheck');
    card.appendChild(el('span', 'g-tc-label', 'Repaso de tiempos'));
    card.appendChild(el('div', 'g-tc-title', check.title));
    card.appendChild(el('p', 'g-tc-sub', check.sub));

    /* The decline sits BESIDE the offer, not in the card's top-right corner.
     * That corner is where the daily-challenge card puts its date, so
     * anything in it reads as metadata — "Repaso de tiempos … Hoy no" scanned
     * as the card contradicting its own heading rather than as a button.
     *
     * "Ahora no" instead of "Hoy no" because tapping it does not mean "ask
     * tomorrow": it resets the same few-day cycle that playing would, and the
     * label should not promise otherwise. */
    var row = el('div', 'g-tc-row');
    var go = el('button', 'g-tc-go', '2 minutos →');
    go.type = 'button';
    go.addEventListener('click', function () { startTenseCheck(check, back); });
    row.appendChild(go);

    var later = el('button', 'g-tc-later', 'Ahora no');
    later.type = 'button';
    later.title = 'Vuelve dentro de unos días';
    later.addEventListener('click', function () {
      GS.markTenseCheck();
      if (window.Shell) window.Shell.refresh('inicio');
    });
    row.appendChild(later);
    card.appendChild(row);
    return card;
  }

  function weakCard(weak) {
    var card = el('div', 'g-weak');
    card.appendChild(el('span', 'g-weak-label', 'Se te resiste'));
    card.appendChild(el('p', 'g-weak-text', weak.label + ': ' + weak.n + ' fallos.'));
    var go = el('button', 'g-weak-go', '60 segundos con eso');
    go.type = 'button';
    go.addEventListener('click', function () { openWeak(weak.topic, weak.label); });
    card.appendChild(go);
    return card;
  }

  // ===========================================================================
  // EMPAREJAR — the one game whose round is a board, not a queue.
  //
  // Kept from the old section because it is the only one that already had game
  // feel, and rebuilt around three things it was missing: boards that GROW
  // (six cards, then eight, then ten, with rarer words each time), a combo on
  // consecutive first-try matches, and a bonus for clearing a board fast — so
  // the last pair on a board is worth hurrying for. Matched pairs now collapse
  // out of the grid instead of sitting there at 35% opacity, so the board
  // visibly empties under you.
  //
  // The verb board keeps the old generator's insight: hold the PERSON fixed
  // and vary the TENSE, because when the tense does not vary the English side
  // is just a subject pronoun and the puzzle is pronoun elimination.
  // ===========================================================================
  var BOARD_SIZES = [6, 6, 8, 8, 10];

  /* The level filter goes on BEFORE the size check. It used to come after,
   * so an A1 learner's third board climbed to A2, found every word filtered
   * out, and the round ended thirty seconds early with no explanation. Now a
   * board that cannot climb stays at the highest band that can fill it. */
  function vocabBoard(rung, n) {
    var idx = GI.index(), bi = GS.bandIndex(GS.bandForRung(rung)), band, pool = [];
    function allowed(w) { return !window.Profile || window.Profile.wordAllowed(w); }
    for (; bi >= 0; bi--) {
      band = GS.BANDS[bi];
      pool = (idx.vocab[band] || []).filter(allowed);
      if (pool.length >= n * 2) break;
    }
    if (pool.length < n) return null;
    var picked = E.shuffle(pool.slice()).slice(0, n);
    return picked.map(function (w) {
      return { id: 'v:' + w.es + ':meaning', a: w.es, b: w.en, cefr: w.cefr || band };
    });
  }
  function verbBoard(rung, n) {
    var band = GS.bandForRung(rung);
    var tenses = (window.Profile ? window.Profile.tenses() : ['presente'])
      .filter(function (t) { return t !== 'imperativo' && t !== 'impneg'; });
    if (tenses.length < 2) return null;
    var verbs = E.shuffle((window.Profile ? window.Profile.conjugableVerbs() : (window.VERBS || [])).slice());
    if (verbs.length < 3) verbs = (window.VERBS || []).slice(0, 20);
    var out = [], vi = 0, guard = 0;
    while (out.length < n && guard++ < n * 8) {
      var v = verbs[vi++ % verbs.length];
      if (!v) break;
      var person = [0, 1, 2, 3, 5][Math.floor(Math.random() * 5)];   // fixed for this verb, never vosotros (index 4)
      E.shuffle(tenses.slice()).slice(0, 3).forEach(function (tk) {
        if (out.length >= n) return;
        if (window.Profile && !window.Profile.verbOkAt(v.inf, tk)) return;
        var form = E.conjugate(v, tk)[person];
        if (!form || out.some(function (o) { return o.a === form; })) return;
        out.push({ id: 'vt:' + v.inf + ':' + tk, a: form, b: GI.conjPrompt(v, tk, person), cefr: band });
      });
    }
    return out.length >= 4 ? out : null;
  }

  function runEmparejar(h, g) {
    var DURATION = g.secs * 1000;
    var rungCap = GS.ceilingRung();
    var rung = 1, boards = 0, pairsDone = 0, combo = 0, bestCombo = 0, score = 0, shownScore = 0;
    var misses = [], ended = false, endAt = Date.now() + DURATION, raf = null, recordHit = false;
    var pb = GS.pb(g.key);

    clear(h);
    var shell = el('div', 'g-shell');
    shell.dataset.state = 'play';
    shell.style.setProperty('--game', g.hue);

    var top = el('div', 'g-top');
    top.appendChild(el('span', 'g-name', g.name));
    var band = el('span', 'g-band');
    var comboPill = el('span', 'g-combo');
    comboPill.hidden = true;
    var exit = el('button', 'g-exit', '✕');
    exit.type = 'button';
    exit.setAttribute('aria-label', 'Salir');
    exit.addEventListener('click', function () { stop(); backToList(); });
    top.appendChild(band); top.appendChild(comboPill); top.appendChild(el('span', 'g-spacer')); top.appendChild(exit);
    shell.appendChild(top);

    var clock = el('div', 'g-clock');
    var fill = el('div', 'g-clock-fill');
    clock.appendChild(fill);
    shell.appendChild(clock);

    var line = el('div', 'g-scoreline');
    var scoreEl = el('span', 'g-score', '0');
    var pbEl = el('span', 'g-pb', pb ? 'PB ' + GS.fmt(pb) : '');
    var secsEl = el('span', 'g-secs');
    line.appendChild(scoreEl); line.appendChild(pbEl); line.appendChild(el('span', 'g-spacer')); line.appendChild(secsEl);
    shell.appendChild(line);

    var columns = el('div', 'g-match');
    shell.appendChild(columns);
    h.appendChild(shell);

    function stop() { ended = true; if (raf) cancelAnimationFrame(raf); }
    function tick() {
      if (ended) return;
      var left = Math.max(0, endAt - Date.now());
      fill.style.transform = 'scaleX(' + (left / DURATION) + ')';
      secsEl.textContent = Math.ceil(left / 1000);
      clock.dataset.urgent = left <= 10000 ? '1' : '';
      shell.dataset.urgent = left <= 10000 ? '1' : '';
      if (left <= 0) { finish(); return; }
      raf = requestAnimationFrame(tick);
    }
    function tween() {
      var from = shownScore, to = score, t0 = Date.now();
      (function step() {
        var p = Math.min(1, (Date.now() - t0) / 380);
        shownScore = Math.round(from + (to - from) * (1 - Math.pow(1 - p, 3)));
        scoreEl.textContent = GS.fmt(shownScore);
        if (p < 1) requestAnimationFrame(step);
      })();
    }
    function pop(text, cls) {
      var p = el('span', 'g-pop' + (cls ? ' ' + cls : ''), text);
      line.appendChild(p);
      setTimeout(function () { if (p.parentNode) p.parentNode.removeChild(p); }, 900);
    }
    function setCombo(n) {
      combo = n; bestCombo = Math.max(bestCombo, n);
      comboPill.hidden = n < 2;
      comboPill.textContent = '×' + (1 + Math.min(n, 10) * 0.1).toFixed(1);
      comboPill.dataset.hot = n >= 5 ? '1' : '';
      if (n >= 2) { comboPill.classList.remove('beat'); void comboPill.offsetWidth; comboPill.classList.add('beat'); }
    }

    var open, matched, attempts, found, els, pairs, boardStart, dealtBand = 'A1';
    function deal() {
      if (ended) return;
      var n = BOARD_SIZES[Math.min(BOARD_SIZES.length - 1, boards)];
      // boards alternate content once there is more than one tense to vary
      var wantVerbs = boards >= 2 && boards % 2 === 0;
      pairs = (wantVerbs && verbBoard(rung, n)) || vocabBoard(rung, n);
      if (!pairs || !pairs.length) { finish(); return; }
      // the band the board was actually dealt from, which can sit below the rung
      var dealt = (pairs[0] && pairs[0].cefr) || GS.bandForRung(rung);
      dealtBand = dealt;
      band.textContent = dealt;
      band.dataset.band = dealt;
      open = []; matched = {}; attempts = {}; found = 0; els = {};
      boardStart = Date.now();
      clear(columns);
      var left = el('div', 'g-match-col'), right = el('div', 'g-match-col');
      columns.appendChild(left); columns.appendChild(right);
      var ls = [], rs = [];
      pairs.forEach(function (p, i) {
        ls.push({ uid: i + 'a', pair: i, text: p.a, item: p });
        rs.push({ uid: i + 'b', pair: i, text: p.b, item: p });
      });
      E.shuffle(ls).forEach(function (c) { add(c, left); });
      E.shuffle(rs).forEach(function (c) { add(c, right); });
      function add(c, col) {
        var b = el('button', 'g-card', c.text);
        b.type = 'button';
        b.addEventListener('click', function () { tap(c, b); });
        els[c.uid] = b;
        col.appendChild(b);
      }
    }

    function tap(c, node) {
      if (ended || matched[c.pair] || node.classList.contains('open') || open.length === 2) return;
      node.classList.add('open');
      open.push(c);
      if (open.length < 2) return;
      if (open[0].pair === open[1].pair) {
        matched[c.pair] = true; found++;
        var firstTry = !(attempts[c.pair] > 0);
        var ms = Date.now() - boardStart;
        var a = GS.award({ cefr: c.item.cefr || 'A1', play: 'choose', bonus: 0, limitMs: 9000 },
                         'good', firstTry ? Math.min(ms, 4000) : 9000, combo);
        score += a.points; pairsDone++;
        if (firstTry) setCombo(combo + 1); else setCombo(0);
        GS.sfx('good', combo);
        tween();
        pop('+' + GS.fmt(a.points), 'good');
        if (!recordHit && pb && score > pb) { recordHit = true; shell.dataset.record = '1'; pop('¡RÉCORD!', 'record'); }
        if (window.SRS && c.item.id) { window.SRS.enrol(c.item.id); window.SRS.grade(c.item.id, firstTry); }
        open.forEach(function (o) { els[o.uid].classList.add('gone'); });
        open = [];
        if (found === pairs.length) {
          // clearing fast is worth hurrying the last pair for
          var elapsed = Date.now() - boardStart;
          if (elapsed < 8000) {
            var bonus = Math.round(120 * (1 - elapsed / 8000) * pairs.length / 6);
            score += bonus; tween(); pop('+' + GS.fmt(bonus) + ' tablero', 'good');
          }
          setTimeout(function () { GS.sfx('board'); }, 120);
          boards++;
          rung = Math.min(rungCap, rung + 1);
          setTimeout(deal, 340);
        }
      } else {
        attempts[open[0].pair] = (attempts[open[0].pair] || 0) + 1;
        attempts[open[1].pair] = (attempts[open[1].pair] || 0) + 1;
        setCombo(0);
        GS.sfx('wrong');
        if (misses.length < 6 && open[0].item) misses.push({ prompt: open[0].item.a, answer: open[0].item.b });
        var two = open.slice();
        two.forEach(function (o) { els[o.uid].classList.add('miss'); });
        open = [];
        setTimeout(function () {
          two.forEach(function (o) { els[o.uid].classList.remove('open', 'miss'); });
        }, 420);
      }
    }

    function finish() {
      if (ended) return;
      stop();
      var res = GS.record(g.key, { score: score, combo: bestCombo, band: dealtBand, run: pairsDone });
      clear(h);
      var over = el('div', 'g-over');
      over.dataset.pb = res.isPb ? '1' : '';
      over.appendChild(el('div', 'g-over-eyebrow', g.name));
      over.appendChild(el('div', 'g-over-score', GS.fmt(score)));
      if (res.isPb) over.appendChild(el('div', 'g-over-verdict pb', res.prevPb ? '¡Récord! ' + GS.fmt(res.gap) + ' más que antes' : 'Tu primer récord'));
      else if (res.pb) over.appendChild(el('div', 'g-over-verdict', 'Te faltaron ' + GS.fmt(res.gap) + ' para tu récord de ' + GS.fmt(res.pb)));
      var again = el('button', 'g-again', 'Otra vez');
      again.type = 'button';
      again.addEventListener('click', function () { runEmparejar(h, g); });
      over.appendChild(again);
      var stats = el('div', 'g-over-stats');
      function stat(n, l) { var s = el('div', 'g-stat'); s.appendChild(el('b', null, n)); s.appendChild(el('span', null, l)); stats.appendChild(s); }
      stat(String(pairsDone), 'parejas');
      stat(String(boards + 1), 'tableros');
      stat('×' + (1 + Math.min(bestCombo, 10) * 0.1).toFixed(1), 'mejor combo');
      stat(dealtBand, 'llegaste a');
      over.appendChild(stats);
      var back = el('button', 'g-back', '← Juegos');
      back.type = 'button';
      back.addEventListener('click', backToList);
      over.appendChild(back);
      h.appendChild(over);
      setTimeout(function () { again.focus(); }, 30);
    }

    deal();
    tick();
  }


  /* ===========================================================================
   * RELÁMPAGO. Sixty seconds on cards the learner already owns.
   *
   * No FSRS, no SRS, no seen-list: the only thing written is the best score
   * through GameScore. Right +2, pass 0, wrong -3 with the total floored at 0,
   * so tapping blind loses to knowing and a pass is the cheap way out.
   * ========================================================================= */

  function runRelampago(h, g) {
    var pool = GI.owned();
    clear(h);
    if (pool.count < GI.OWN_MIN) {
      var off = el('div', 'g-over');
      off.appendChild(el('div', 'g-over-eyebrow', g.name));
      off.appendChild(el('p', 'g-over-verdict', 'Vuelve cuando domines veinte palabras y formas'));
      var bk = el('button', 'g-back', '← Juegos');
      bk.type = 'button';
      bk.addEventListener('click', backToList);
      off.appendChild(bk);
      h.appendChild(off);
      return;
    }
    var DURATION = g.secs * 1000;
    var rights = 0, passes = 0, wrongs = 0, score = 0, streak = 0, bestStreak = 0;
    var used = {}, item = null, locked = false, ended = false, timer = null, advance = null;
    var endAt = Date.now() + DURATION;

    var shell = el('div', 'g-shell g-rl');
    shell.dataset.state = 'play';
    shell.style.setProperty('--game', g.hue);
    var top = el('div', 'g-top');
    top.appendChild(el('span', 'g-name', g.name));
    var secsEl = el('span', 'g-secs', '60');
    var scoreEl = el('span', 'g-score', '0');
    var exit = el('button', 'g-exit', '✕');
    exit.type = 'button';
    exit.setAttribute('aria-label', 'Salir');
    exit.addEventListener('click', function () { stop(); backToList(); });
    top.appendChild(el('span', 'g-spacer'));
    top.appendChild(exit);
    shell.appendChild(top);

    var clock = el('div', 'g-clock');
    var fill = el('div', 'g-clock-fill');
    clock.appendChild(fill);
    shell.appendChild(clock);
    var line = el('div', 'g-scoreline');
    line.appendChild(scoreEl);
    line.appendChild(secsEl);
    shell.appendChild(line);

    var promptEl = el('div', 'g-prompt');
    var hintEl = el('div', 'g-rl-hint');
    var optsEl = el('div', 'g-options');
    var typeEl = el('input', 'g-rl-type');
    typeEl.type = 'text';
    typeEl.autocomplete = 'off'; typeEl.autocapitalize = 'off'; typeEl.spellcheck = false;
    typeEl.placeholder = 'o escríbelo';
    var passBtn = el('button', 'g-rl-pass', 'Paso');
    passBtn.type = 'button';
    shell.appendChild(promptEl); shell.appendChild(hintEl); shell.appendChild(optsEl);
    shell.appendChild(typeEl); shell.appendChild(passBtn);
    h.appendChild(shell);

    function stop() {
      ended = true;
      if (timer) clearInterval(timer);
      if (advance) clearTimeout(advance);
      document.removeEventListener('keydown', onKey);
    }
    function onKey(e) {
      if (e.key === 'Enter' && document.activeElement === typeEl && typeEl.value.trim()) {
        e.preventDefault();
        resolve(typeEl.value.trim().toLowerCase() === item.answer.toLowerCase() ? 'right' : 'wrong', null);
      }
    }
    document.addEventListener('keydown', onKey);

    function tick() {
      var left = Math.max(0, endAt - Date.now());
      secsEl.textContent = String(Math.ceil(left / 1000));
      fill.style.transform = 'scaleX(' + (left / DURATION) + ')';
      clock.dataset.urgent = left <= 10000 ? '1' : '';
      if (left <= 0) finish();
    }

    function deal() {
      if (ended) return;
      item = GI.relampagoItem(pool, used);
      if (!item) { used = {}; item = GI.relampagoItem(pool, used); }
      if (!item) return finish();
      locked = false;
      promptEl.textContent = item.prompt;
      hintEl.textContent = item.hint || '';
      clear(optsEl);
      item.options.forEach(function (o) {
        var b = el('button', 'g-opt', o);
        b.type = 'button';
        b.addEventListener('click', function () { resolve(o === item.answer ? 'right' : 'wrong', b); });
        optsEl.appendChild(b);
      });
      typeEl.hidden = !item.typeable;
      typeEl.value = '';
      passBtn.disabled = false;
      if (item.typeable && window.matchMedia && !window.matchMedia('(pointer: coarse)').matches) typeEl.focus();
    }

    function resolve(result, btn) {
      if (locked || ended) return;
      locked = true;
      var kids = optsEl.children, i;
      for (i = 0; i < kids.length; i++) {
        kids[i].disabled = true;
        if (kids[i].textContent === item.answer && result !== 'right') kids[i].classList.add('right');
      }
      if (result === 'right') {
        rights++; score += 2; streak++; bestStreak = Math.max(bestStreak, streak);
        if (btn) btn.classList.add('right');
        GS.sfx('good', streak);
      } else if (result === 'wrong') {
        wrongs++; score = Math.max(0, score - 3); streak = 0;
        if (btn) btn.classList.add('wrong');
        GS.sfx('wrong');
      } else {
        passes++; streak = 0;
      }
      scoreEl.textContent = String(score);
      advance = setTimeout(deal, result === 'right' ? 220 : 800);
    }
    passBtn.addEventListener('click', function () { resolve('pass', null); });

    function finish() {
      if (ended) return;
      stop();
      var res = GS.record(g.key, { score: score, combo: bestStreak, run: bestStreak, band: 'A1',
                                   seen: rights + passes + wrongs, right: rights, ms: DURATION });
      var best = res.isPb && score > 0;
      var clean = wrongs === 0 && rights >= 5;
      var text, cheer = '';
      if (best) { text = '¡Récord! ' + score + '.'; }
      else if (clean) { text = 'Ronda perfecta.'; cheer = '¡Bien!'; }
      else if (rights === 0) text = 'Ninguna esta vez.';
      else text = rights + (rights === 1 ? ' acierto' : ' aciertos') + ' en sesenta segundos.';
      clear(h);
      var over = el('div', 'g-over');
      over.dataset.pb = best ? '1' : '';
      over.appendChild(el('div', 'g-over-eyebrow', g.name));
      over.appendChild(el('div', 'g-over-score', String(score)));
      over.appendChild(el('div', 'g-over-verdict' + (best ? ' pb' : ''), text + (cheer ? ' ' + cheer : '')));
      var again = el('button', 'g-again', 'Otra vez');
      again.type = 'button';
      again.addEventListener('click', function () { runRelampago(h, g); });
      over.appendChild(again);
      var stats = el('div', 'g-over-stats');
      function stat(n, l) { var x = el('div', 'g-stat'); x.appendChild(el('b', null, n)); x.appendChild(el('span', null, l)); stats.appendChild(x); }
      stat(String(rights), 'bien');
      stat(String(passes), 'pasadas');
      stat(String(wrongs), 'mal');
      stat(g.secs + ' s', 'tiempo');
      over.appendChild(stats);
      var back = el('button', 'g-back', '← Juegos');
      back.type = 'button';
      back.addEventListener('click', backToList);
      over.appendChild(back);
      h.appendChild(over);
      setTimeout(function () { again.focus(); }, 30);
    }

    deal();
    timer = setInterval(tick, 200);
    tick();
  }

  /* =========================================================================
   * UNO U OTRO. One contrast per deck, chosen by the learner from those whose
   * every side they have met. Ten items balanced across the sides; an 8 second
   * clock only where the answer is decided by a local cue (decides local or
   * synonym), none where it turns on discourse or meaning. A wrong answer shows
   * its reason in one line and waits for a tap. Score is rights, the best is
   * kept per deck under uno:<contrastId>. Nothing is graded into the review
   * schedule: this game never calls SRS.grade. If the contrast store cannot be
   * loaded the old authored ser/estar and por/para round plays instead.
   * ========================================================================= */
  var UNO_N = 10, UNO_MS = 8000;

  function unoKnown() {
    try {
      var prog = JSON.parse(localStorage.getItem('fluidez.progress')) || {};
      var band = (window.Profile && window.Profile.current && window.Profile.current()) || 'A1';
      var di = ((window.Curriculum && window.Curriculum.startOf) ? window.Curriculum.startOf(band) : 0) + (prog.beginnerDay || 0);
      return window.Known && window.Known.forLearner ? window.Known.forLearner(prog, di) : new Set();
    } catch (e) { return new Set(); }
  }

  function runUno(h, g) {
    var C = window.Contrasts;
    if (!C || !C.load) return start(g, null, true);
    clear(h);
    var wait = el('div', 'g-over');
    wait.appendChild(el('p', 'g-over-verdict', 'Un momento'));
    h.appendChild(wait);
    C.load(function (ok) {
      if (!ok) return start(g, null, true);
      unoChooser(h, g, unoKnown());
    });
  }

  function unoChooser(h, g, known) {
    clear(h);
    var decks = GI.contrastDecks(known);
    var page = el('div', 'g-over g-uno-pick');
    page.style.setProperty('--game', g.hue);
    page.appendChild(el('div', 'g-over-eyebrow', g.name));
    if (decks.length < 1) {
      page.appendChild(el('p', 'g-over-verdict', 'Vuelve cuando hayas visto los dos lados de un contraste'));
    } else {
      page.appendChild(el('p', 'g-over-verdict', 'Elige un contraste'));
      var list = el('div', 'g-uno-decks');
      decks.forEach(function (d) {
        var b = el('button', 'g-uno-deck');
        b.type = 'button';
        b.appendChild(el('span', 'g-uno-deck-name', d.short));
        var best = GS.pb('uno:' + d.id);
        b.appendChild(el('span', 'g-uno-deck-meta',
          d.count + ' frases' + (d.timed ? ', con reloj' : '') + (best ? ', récord ' + best : '')));
        b.addEventListener('click', function () { unoRound(h, g, known, d); });
        list.appendChild(b);
      });
      page.appendChild(list);
    }
    var bk = el('button', 'g-back', '← Juegos');
    bk.type = 'button';
    bk.addEventListener('click', backToList);
    page.appendChild(bk);
    h.appendChild(page);
  }

  function unoRound(h, g, known, deck) {
    clear(h);
    var items = GI.contrastRound(deck.id, UNO_N, Math.random, {}, known);
    if (!items.length) return unoChooser(h, g, known);
    var idx = -1, rights = 0, run = 0, locked = false, ended = false, timer = null, endAt = 0, item = null;

    var shell = el('div', 'g-shell g-uno');
    shell.dataset.state = 'play';
    shell.style.setProperty('--game', g.hue);
    var top = el('div', 'g-top');
    top.appendChild(el('span', 'g-name', deck.short));
    var scoreEl = el('span', 'g-score', '0');
    var exit = el('button', 'g-exit', '✕');
    exit.type = 'button';
    exit.setAttribute('aria-label', 'Salir');
    exit.addEventListener('click', function () { stop(); unoChooser(h, g, known); });
    top.appendChild(el('span', 'g-spacer'));
    top.appendChild(scoreEl);
    top.appendChild(exit);
    shell.appendChild(top);

    var clock = null, fill = null;
    if (deck.timed) {
      clock = el('div', 'g-clock');
      fill = el('div', 'g-clock-fill');
      clock.appendChild(fill);
      shell.appendChild(clock);
    }
    var countEl = el('div', 'g-rl-hint');
    var promptEl = el('div', 'g-prompt');
    var hintEl = el('div', 'g-rl-hint');
    var optsEl = el('div', 'g-options');
    var whyEl = el('div', 'g-uno-why');
    var nextBtn = el('button', 'g-again g-uno-next', 'Siguiente');
    nextBtn.type = 'button';
    nextBtn.hidden = true;
    [countEl, promptEl, hintEl, optsEl, whyEl, nextBtn].forEach(function (n) { shell.appendChild(n); });
    h.appendChild(shell);

    function stop() {
      ended = true;
      if (timer) clearInterval(timer);
      timer = null;
    }
    function tick() {
      if (!deck.timed || locked || ended) return;
      var left = Math.max(0, endAt - Date.now());
      fill.style.transform = 'scaleX(' + (left / UNO_MS) + ')';
      clock.dataset.urgent = left <= 3000 ? '1' : '';
      if (left <= 0) resolve(-1, null);
    }
    function deal() {
      idx++;
      if (idx >= items.length) return finish();
      item = items[idx];
      locked = false;
      countEl.textContent = (idx + 1) + ' de ' + items.length;
      promptEl.textContent = item.es;
      hintEl.textContent = item.en || '';
      whyEl.textContent = '';
      nextBtn.hidden = true;
      clear(optsEl);
      item.options.forEach(function (o, i) {
        var b = el('button', 'g-opt', o);
        b.type = 'button';
        b.addEventListener('click', function () { resolve(i, b); });
        optsEl.appendChild(b);
      });
      if (deck.timed) { endAt = Date.now() + UNO_MS; tick(); }
    }
    function resolve(i, btn) {
      if (locked || ended) return;
      locked = true;
      var good = i >= 0 && (i === item.answer || item.both);
      var kids = optsEl.children, k;
      for (k = 0; k < kids.length; k++) {
        kids[k].disabled = true;
        if ((k === item.answer || item.both) && !(good && k === i)) kids[k].classList.add('right');
      }
      if (btn) btn.classList.add(good ? 'right' : 'wrong');
      if (good) rights++;
      run = good ? run + 1 : 0;
      GS.sfx(good ? 'good' : 'wrong', run);
      scoreEl.textContent = String(rights);
      if (good && !item.both) {
        setTimeout(function () { if (!ended) deal(); }, 450);
        return;
      }
      whyEl.textContent = (item.both ? 'Aquí valen las dos. ' : (i < 0 ? 'Se acabó el tiempo. ' : '')) + item.why;
      nextBtn.hidden = false;
      nextBtn.textContent = idx + 1 >= items.length ? 'Terminar' : 'Siguiente';
      nextBtn.focus();
    }
    nextBtn.addEventListener('click', function () { if (locked && !ended) deal(); });

    function finish() {
      if (ended) return;
      stop();
      var res = GS.record('uno:' + deck.id, { score: rights, combo: 0, run: 0, band: 'A1',
                                              seen: items.length, right: rights, ms: 0 });
      var best = res.isPb && rights > 0 && res.prevPb > 0;
      var text;
      if (best) text = '¡Récord en ' + deck.short + ': ' + rights + '!';
      else if (rights === items.length) text = 'Mazo perfecto.';
      else text = rights + ' de ' + items.length + ' en ' + deck.short + '.';
      clear(h);
      var over = el('div', 'g-over');
      over.style.setProperty('--game', g.hue);
      over.dataset.pb = best ? '1' : '';
      over.appendChild(el('div', 'g-over-eyebrow', g.name));
      over.appendChild(el('div', 'g-over-score', String(rights)));
      over.appendChild(el('div', 'g-over-verdict' + (best ? ' pb' : ''), text));
      var again = el('button', 'g-again', 'Otra vez');
      again.type = 'button';
      again.addEventListener('click', function () { unoRound(h, g, known, deck); });
      over.appendChild(again);
      var back = el('button', 'g-back', '← Otro contraste');
      back.type = 'button';
      back.addEventListener('click', function () { unoChooser(h, g, known); });
      over.appendChild(back);
      h.appendChild(over);
      setTimeout(function () { again.focus(); }, 30);
    }

    deal();
    if (deck.timed) timer = setInterval(tick, 200);
  }

  return { render: render, renderTab: renderTab, open: open, openRound: openRound,
           openWeak: openWeak, openTense: openTense,
           setListRenderer: setListRenderer,
           recommend: recommend,
           homeCard: homeCard, tenseCard: tenseCard, tenseCheckCard: tenseCheckCard,
           topicLabel: topicLabel, GAMES: GAMES };
})();
