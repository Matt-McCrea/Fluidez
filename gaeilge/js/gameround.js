/* ============================================================================
 * GAME ROUND: one universal round, so every game feels the same to play.
 * Ported from Fluidez js/gameround.js (no speech, no rematch, no "that counts too").
 *
 * Shared by every game: the HUD, the clock, the combo, the three ways of
 * answering (choose / type / build), the score that counts up, and the end screen.
 *
 *   THE CLOCK PAUSES ON A CORRECTION, and while the page is hidden (a 3-2-1 on return).
 *   A TYPED ANSWER RESOLVES THE MOMENT IT IS RIGHT, no Enter.
 *   A MISS NEVER LAPSES THE SRS: right grades up (and can make an item
 *   permanently learnt, js/srs.js), a miss goes to the error log and un-learns.
 *   GO RÉIDH (cfg.count) is N questions with no clock; the speed bonus still scores.
 * ========================================================================== */
window.GameRound = (function () {
  var UI = window.UI, GC = window.GACore, S = window.SRS, GS = window.GameScore, GI = window.GAItems;

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  function clear(n) { while (n && n.firstChild) n.removeChild(n.firstChild); }
  // every screen starts at its top
  function toTop() { try { if (window.scrollY) window.scrollTo(0, 0); } catch (e) {} }

  /* Answer windows in sudden-death: generous at the start, tightening as the
   * run gets long, so a run ends because it got hard rather than because it
   * ran out of questions. */
  function suddenWindow(run) { return Math.max(4500, 14000 - run * 350); }

  function run(host, cfg) {
    var rng = cfg.seed ? UI.seededRandom(cfg.seed) : Math.random;
    var rungCap = Math.min(GS.MAX_RUNG, cfg.maxRung || GS.ceilingRung());
    var rung = Math.min(rungCap, cfg.startRung || GS.startRung());

    /* Lives, not instant death. One mistake ending a forty-item run reads as
     * unfair; the third one reads as earned — which is the difference between
     * closing the app and pressing Otra vez. `lives: 0` means unlimited (a
     * plain timed sprint); a game with lives and no clock is pure sudden
     * death, where each ITEM carries the clock instead. */
    var lives = cfg.lives || (cfg.sudden ? 1 : 0);
    var livesLeft = lives;
    /* TRANQUILO. cfg.count is a round of N questions with no clock at all: it
     * ends when the Nth is answered, the HUD shows "3 / 10" where the seconds
     * were, and the bar fills as you go. Speed still adds bonus points (that is
     * the scoring formula and it needs no clock), it just never ends anything.
     * Without a duration the engine used to mean sudden death; a count is
     * neither that nor a sprint, so it is named explicitly. */
    var counted = !!cfg.count;
    // the word and phrase grinds: what this round has already dealt and how many were new
    var grindState = { asked: 0, newN: 0, used: {} };
    var perItemClock = !cfg.duration && !counted;

    var startedAt = Date.now();
    /* The round's own shape, sampled at every score change, so a record round
       can be raced by the next one. Only timed rounds carry a ghost: in sudden
       death the thing you are chasing is how FAR you got, and there is no
       shared clock to line two runs up against. */
    var curve = [], ghost = !!(cfg.duration && !cfg.practice && (cfg.ghostAt || GS.hasGhost(cfg.key)));
    /* Whose round the ghost is. Your own record by default; js/liga.js passes
     * a friend's curve, and names them, because "▼ 12" against an unnamed
     * opponent is a number and "Ana ▼ 12" is a race. */
    var ghostAt = cfg.ghostAt || function (ms) { return GS.ghostAt(cfg.key, ms); };
    var score = 0, shownScore = 0, combo = 0, bestCombo = 0, bestRung = rung;
    var comboBefore = 0, rungBefore = rung;
    var seen = 0, right = 0, hardest = null, runLen = 0, bestRun = 0, misses = [], usedPrompts = {};
    var ended = false, paused = false, pausedAt = 0, recordHit = false;
    /* WHY THE CLOCK IS STOPPED. Two things can hold it: the correction screen
     * ('fb') and the app being hidden ('vis': the phone locked, another app in
     * front). It restarts only when neither does, so coming back to the app
     * mid-correction cannot start a clock under a screen that is waiting for
     * you to read it. */
    var holds = { fb: false, vis: false };
    var endAt = cfg.duration ? Date.now() + cfg.duration : null;
    var itemStart = 0, itemWindow = 0, current = null, resolved = true;
    var raf = null, pendingContinue = null, lastTyped = '';

    // ---- chrome ------------------------------------------------------------
    clear(host);
    var shell = el('div', 'g-shell');
    shell.dataset.state = 'play';
    // the game's own colour, which follows it from the tile into the round
    if (cfg.hue) shell.style.setProperty('--game', cfg.hue);

    var top = el('div', 'g-top');
    var name = el('span', 'g-name', cfg.title);
    var band = el('span', 'g-band');
    var comboPill = el('span', 'g-combo');
    comboPill.hidden = true;
    var livesPill = el('span', 'g-lives');
    livesPill.hidden = !lives;
    var exit = el('button', 'g-exit', '✕');
    exit.type = 'button';
    exit.setAttribute('aria-label', 'Leave the round');
    top.appendChild(name); top.appendChild(band); top.appendChild(comboPill);
    top.appendChild(livesPill);
    top.appendChild(el('span', 'g-spacer')); top.appendChild(exit);
    shell.appendChild(top);

    var clock = el('div', 'g-clock');
    var clockFill = el('div', 'g-clock-fill');
    clock.appendChild(clockFill);
    shell.appendChild(clock);

    var line = el('div', 'g-scoreline');
    var scoreEl = el('span', 'g-score', '0');
    var pbEl = el('span', 'g-pb');
    var secsEl = el('span', 'g-secs');
    line.appendChild(scoreEl); line.appendChild(pbEl); line.appendChild(el('span', 'g-spacer')); line.appendChild(secsEl);
    shell.appendChild(line);

    var itemHost = el('div', 'g-item');
    /* The typed answer lives OUTSIDE itemHost, and outlives the question.
     *
     * renderItem() clears itemHost between questions, which used to destroy
     * the input and build a new one. Two things went wrong with that. The
     * caret was gone, so every question needed a tap. And on iOS the software
     * keyboard drops when a focused element is removed and will not come back
     * from a programmatic focus() — that only raises the keyboard inside a
     * user gesture, and the move to the next question is driven by a timer.
     * So in a sixty-second round you were tapping the box, waiting for the
     * keyboard, and typing, over and over.
     *
     * One input, created once, never detached, never blurred: the keyboard
     * stays up and the caret stays in it for the whole round. */
    var typeHost = el('div', 'g-type');
    var typeInput = el('input', 'g-input');
    typeInput.type = 'text';
    typeInput.autocomplete = 'off';
    typeInput.autocapitalize = 'off';
    typeInput.spellcheck = false;
    typeInput.enterKeyHint = 'go';
    typeInput.setAttribute('aria-label', 'Your answer');
    typeHost.appendChild(typeInput);
    typeHost.appendChild(UI.accentBar(function () { return typeInput; }));
    typeHost.hidden = true;

    var fbHost = el('div', 'g-feedback');
    shell.appendChild(itemHost);
    shell.appendChild(typeHost);
    shell.appendChild(fbHost);
    host.appendChild(shell);

    /* Wired once, against `current` rather than a captured item — the element
     * is shared by every typed question in the round. */
    typeInput.addEventListener('input', function () {
      if (resolved || !current || current.play === 'build') return;
      lastTyped = typeInput.value;
      if (GI.grade(current, typeInput.value) === 'good') {
        typeInput.classList.add('right');
        resolve('good');
      }
    });
    typeInput.addEventListener('keydown', function (e) {
      if (e.key !== 'Enter' || resolved || !current) return;
      e.preventDefault();
      lastTyped = typeInput.value;
      var r = GI.grade(current, typeInput.value);
      typeInput.classList.add(r === 'wrong' ? 'wrong' : 'right');
      resolve(r);
    });

    /* cfg.practice: a round with a "Which verbs" filter. It is not a record round: nothing is
     * written to the tile's record, rating or history, and no record is chased. */
    var pb = cfg.practice ? 0 : cfg.pb != null ? cfg.pb : GS.pb(cfg.key);
    pbEl.textContent = cfg.practice ? UI.t('babhta cleachtaidh, gan taifead', 'practice round, no record') : pb ? (cfg.pbLabel || 'PB') + ' ' + GS.fmt(pb) : '';
    if (perItemClock) { secsEl.classList.add('g-run'); }
    function drawLives() {
      if (!lives) return;
      var t = '';
      for (var i = 0; i < lives; i++) t += i < livesLeft ? '●' : '○';
      livesPill.textContent = t;
      livesPill.dataset.low = livesLeft <= 1 ? '1' : '';
    }
    drawLives();

    exit.addEventListener('click', function () { stop(); if (cfg.onExit) cfg.onExit(); });

    // ---- clock -------------------------------------------------------------
    function remaining() {
      if (perItemClock) return Math.max(0, itemStart + itemWindow - now());
      return endAt ? Math.max(0, endAt - now()) : 0;
    }
    function now() { return paused ? pausedAt : Date.now(); }
    function total() { return perItemClock ? (itemWindow || 1) : (cfg.duration || 1); }

    function tick() {
      if (ended) return;
      var left = remaining();
      var frac = Math.max(0, Math.min(1, left / total()));
      clockFill.style.transform = 'scaleX(' + frac + ')';
      var secs = Math.ceil(left / 1000);
      if (counted) {
        secsEl.textContent = Math.min(seen + 1, cfg.count) + ' / ' + cfg.count;
        clockFill.style.transform = 'scaleX(' + Math.min(1, seen / cfg.count) + ')';
        raf = requestAnimationFrame(tick);
        return;
      }
      if (perItemClock) {
        secsEl.textContent = runLen + ' ✓';
        clock.dataset.urgent = left < 3000 ? '1' : '';
      } else {
        secsEl.textContent = secs;
        clock.dataset.urgent = left <= 10000 ? '1' : '';
        shell.dataset.urgent = left <= 10000 ? '1' : '';
        /* Racing the record, in the slot that used to hold its total. "PB
         * 8 420" is information you can do nothing with at second forty; "+340"
         * is the whole game. */
        if (ghost) {
          var g = ghostAt(cfg.duration - left);
          if (g != null) {
            var d = score - g;
            pbEl.textContent = (cfg.ghostName ? cfg.ghostName + ' ' : '') +
                               (d >= 0 ? '▲ +' : '▼ ') + GS.fmt(Math.abs(d));
            pbEl.dataset.race = d >= 0 ? 'ahead' : 'behind';
          }
        }
      }
      if (left <= 0 && !paused) {
        if (perItemClock) { if (!resolved) timeOut(); }
        else { finish(); return; }
      }
      raf = requestAnimationFrame(tick);
    }
    function anyHold() { return holds.fb || holds.vis; }
    function pause(why) {
      if (ended) return;
      var was = anyHold();
      holds[why || 'fb'] = true;
      if (!was) { pausedAt = Date.now(); paused = true; }
    }
    function resume(why) {
      why = why || 'fb';
      if (!holds[why]) return;
      holds[why] = false;
      if (anyHold() || !paused) return;
      var slept = Date.now() - pausedAt;
      if (endAt) endAt += slept;
      itemStart += slept;
      paused = false;
    }

    /* PAUSE ON HIDE (Contrarreloj only; a Tranquilo round has no clock to
     * protect). A phone in a pocket locks itself, and a sixty-second round
     * that kept running through that was a round lost to the lock screen.
     * When the page is hidden the clock stops; when it comes back there is a
     * 3-2-1 over the question rather than an instant restart, because the
     * first second back is spent finding the screen again. */
    var resumeBox = null, resumeTimers = [];
    function clearResume() {
      resumeTimers.forEach(clearTimeout); resumeTimers = [];
      if (resumeBox && resumeBox.parentNode) resumeBox.parentNode.removeChild(resumeBox);
      resumeBox = null;
    }
    function isHidden() { return document.visibilityState === 'hidden' || document.hidden === true; }
    function onVisibility() {
      if (ended) return;
      if (isHidden()) { clearResume(); pause('vis'); return; }
      if (!holds.vis || resumeBox) return;
      resumeBox = el('div', 'g-resume');
      shell.appendChild(resumeBox);
      var step = cfg.resumeStepMs || 700, n = 3;
      (function count() {
        if (ended || !resumeBox) return;
        resumeBox.textContent = n > 0 ? String(n) : '';
        if (n === 0) { clearResume(); resume('vis'); return; }
        n--;
        resumeTimers.push(setTimeout(count, step));
      })();
    }
    var watchVisibility = !!cfg.duration && !cfg.noAutoPause;
    if (watchVisibility) document.addEventListener('visibilitychange', onVisibility);

    function stop() {
      ended = true;
      clearResume();
      document.removeEventListener('visibilitychange', onVisibility);
      if (raf) cancelAnimationFrame(raf);
      document.removeEventListener('keydown', onKey);
    }

    // ---- score -------------------------------------------------------------
    function tweenScore() {
      if (cfg.duration) curve.push({ t: cfg.duration - remaining(), s: score });
      var from = shownScore, to = score, t0 = Date.now(), dur = 420;
      (function step() {
        var p = Math.min(1, (Date.now() - t0) / dur);
        var eased = 1 - Math.pow(1 - p, 3);
        shownScore = Math.round(from + (to - from) * eased);
        scoreEl.textContent = GS.fmt(shownScore);
        if (p < 1) requestAnimationFrame(step);
      })();
    }
    function pop(text, cls) {
      var p = el('span', 'g-pop' + (cls ? ' ' + cls : ''), text);
      line.appendChild(p);
      setTimeout(function () { if (p.parentNode) p.parentNode.removeChild(p); }, 900);
    }
    function setBand(b) {
      band.textContent = b;
      band.dataset.band = b;
    }
    function setCombo(n) {
      combo = n;
      bestCombo = Math.max(bestCombo, n);
      // a round with its own scoring (cfg.award) has no multiplier to show
      comboPill.hidden = n < 2 || !!cfg.award;
      comboPill.textContent = '×' + (1 + Math.min(n, 10) * 0.1).toFixed(1);
      comboPill.dataset.hot = n >= 5 ? '1' : '';
      if (n >= 2) { comboPill.classList.remove('beat'); void comboPill.offsetWidth; comboPill.classList.add('beat'); }
    }

    // ---- SRS: credit generously, never punish ------------------------------
    function writeBack(item, result) {
      /* AN ITEM WITHOUT AN SRS ID IS STILL A MISTAKE. This returned early on
       * one, which is correct for the SRS — the id IS the scheduling key and
       * there is nothing to schedule without it — and was silently wrong for
       * the error log, which only needs something stable to file the entry
       * under. Measured over 300 draws each: Uno u otro carries an id on 0% of
       * its items and Traducción on 49%, so a whole game's mistakes were
       * being thrown away and half of another's, and "Mis fallos" could stay
       * empty however much you played. */
      if (result === 'good' || result === 'near') {
        if (item.id && S) {
          /* the card must be looked at BEFORE enrol: a typed right answer on an item the player has never met is
           * permanently learnt (js/srs.js, rule a); a tapped one never is */
          var fresh = !S.isEnrolled(item.id);
          S.enrol(item.id);
          S.grade(item.id, true, { typed: item.play === 'type', fresh: fresh });
        }
        // Getting it right is how a mistake stops being one. Same shape as the
        // record below, so ErrorLog files both under the same key.
        if (window.ErrorLog && window.ErrorLog.credit) {
          window.ErrorLog.credit({ id: item.id || null, kind: item.kind,
                                   front: item.prompt || item.ga || '', back: item.answer });
        }
        return;
      }
      if (item.id && S) {
        S.enrol(item.id);                      // eligible sooner, but not lapsed
        if (S.isLearnt && S.isLearnt(item.id)) S.grade(item.id, false);   // a learnt item missed anywhere loses the flag
      }
      if (window.ErrorLog) {
        /* ga/en as well as front/back where the two sides really are an Irish word
         * or phrase and its English; a gap falls back to front/back (the gapped
         * sentence, then the word that fills it). The prompt is always the meaning
         * and the answer the Irish. `topic` and `options` ride along so the miss
         * can be re-asked as the same choice. */
        var pair = item.kind === 'focail' || item.kind === 'frasai';
        var rec = {
          id: item.id || null,
          front: item.prompt || item.ga || '', back: item.answer,
          kind: item.kind, source: 'game', topic: item.topic || null,
          options: item.options || null, cefr: item.cefr || null
        };
        if (pair) { rec.ga = item.ga || item.answer; rec.en = item.en || item.prompt; }
        window.ErrorLog.record(rec);
      }
    }

    // ---- the loop ----------------------------------------------------------
    function nextItem() {
      if (ended) return;
      if (counted && seen >= cfg.count) { finish(); return; }
      clear(fbHost);
      lastTyped = '';
      shell.dataset.state = 'play';
      /* Redraw a few times to avoid repeating an item inside one round —
       * but take a repeat over stalling: the pools are large, and a round that
       * ends early because the draw was unlucky is worse than seeing a word
       * twice in ninety seconds. */
      /* ONE IN FOUR IS SOMETHING YOU GOT WRONG.
       *
       * The end screen used to promise that misses were "in Puntos débiles",
       * and what that meant in practice was: the TOPIC became eligible for a
       * round you had to go and choose, once three misses shared it. The words
       * themselves were not queued anywhere a normal round would reach.
       *
       * So a quarter of the items are now drawn from your own error log
       * instead of the pool. A quarter rather than all of them because a round
       * that is only your mistakes is a punishment and you stop opening it;
       * this way the miss comes back while the game is still a game. Never in
       * a deck round (that already IS a fixed list) and never twice in one
       * round. */
      var revisit = null;
      /* Not in Palabras or Frases: their grind already deals a missed item
       * first, tapped, and this would ask it a second time, typed. */
      var grinds = cfg.kind === 'focail' || cfg.kind === 'frasai';
      if (!cfg.deck && !cfg.draw && !grinds && !cfg.vf && seen > 0 && seen % 4 === 3 && GI.missDeck) {
        /* Checked AFTER building the item, not before: usedPrompts is keyed by
         * keyOf(), which is the prompt as it ends up on screen, and a deck
         * entry does not know yet whether it will be asked typed or tapped. */
        var deck = GI.missDeck(cfg.kind, 20);
        for (var d = 0; d < 6 && deck.length; d++) {
          var cand = GI.deckItem(deck, rng);
          if (cand && !usedPrompts[keyOf(cand)]) { revisit = cand; break; }
        }
      }

      var item = null, fallback = null;
      if (revisit) { item = revisit; }
      for (var i = 0; !item && i < 8; i++) {
        /* cfg.draw: the round's own dealer. js/liga.js deals from fixed
         * steps rather than the ladder, and must deal the SAME sentences to
         * everyone on a seed — so no error-log revisits either (above). */
        var got = cfg.draw ? cfg.draw(rng)
                : cfg.deck ? GI.deckItem(cfg.deck, rng)
                            : GI.next(cfg.kind, rung, rng,
                                { tenses: cfg.tenses, topics: cfg.topics, vf: cfg.vf, theme: cfg.theme, themes: cfg.themes,
                                  grind: grindState, count: cfg.count || 0, gkind: cfg.kind });
        if (!got) continue;
        fallback = got;
        if (!usedPrompts[keyOf(got)]) { item = got; break; }
      }
      item = item || fallback;
      if (!item) { finish(); return; }
      usedPrompts[keyOf(item)] = 1;
      current = item;
      resolved = false;
      setBand(item.cefr);
      itemStart = Date.now();
      itemWindow = perItemClock ? suddenWindow(runLen) : GS.limitFor(item) * 3;
      renderItem(item);
    }
    function keyOf(it) { return (it.prompt || '') + '|' + (it.ga || it.answer || ''); }

    function timeOut() { if (!resolved) resolve('wrong', true); }

    function resolve(result, timedOut) {
      if (resolved || ended || holds.vis) return;
      resolved = true;
      var ms = Date.now() - itemStart;
      var item = current;
      // what the run looked like before this answer, so "eso también vale"
      // can put it back rather than trying to unpick the arithmetic
      comboBefore = combo;
      rungBefore = rung;
      seen++;
      var a = cfg.award ? cfg.award(item, result, ms, combo) : GS.award(item, result, ms, combo);

      if (result === 'wrong') {
        GS.sfx('wrong');
        setCombo(0);
        misses.push(item);
        runLen = 0;
        if (lives) { livesLeft--; drawLives(); }
      } else {
        right++;
        if (item.cefr && (!hardest || GC.bandIndex(item.cefr) > GC.bandIndex(hardest))) hardest = item.cefr;   // the level the end screen reports
        runLen++;
        bestRun = Math.max(bestRun, runLen);
        score += a.points;
        if (result === 'good') setCombo(combo + 1);
        tweenScore();
        pop('+' + GS.fmt(a.points) + (a.tags.length ? '  ' + a.tags.join(' ') : ''), result === 'near' ? 'near' : 'good');
        if (!recordHit && pb && score > pb) {
          recordHit = true;
          shell.dataset.record = '1';
          pop(cfg.recordText || UI.t('Taifead nua!', 'New record!'), 'record');
          GS.sfx('record');
        } else {
          GS.sfx(result, combo);
        }
      }
      writeBack(item, result);
      if (window.Voice) window.Voice.afterAnswer(item);
      if (cfg.onResolve) cfg.onResolve(item, result);
      rung = GS.nextRung(rung, result, rungCap, item && item.play);
      bestRung = Math.max(bestRung, rung);

      if (lives && livesLeft <= 0 && result === 'wrong') { showFeedback(item, result, timedOut, finish); return; }
      /* The Nth answer ends a counted round, after its correction has been
       * read: nextItem() is where the count is checked. */
      showFeedback(item, result, timedOut, nextItem);
    }

    /* "Wrong", followed by the right answer, is a verdict. What the learner
     * needs is the DIFFERENCE — which word they actually got wrong — and they
     * should not have to find it by eye at second 50 of a sprint.
     *
     * Longest-common-subsequence over the two word lists, so an inserted or
     * missing word lines up the rest rather than marking everything after it.
     * Sentences here are at most fourteen words, so the table is tiny. */
    function alignWords(a, b) {
      var m = a.length, n = b.length, L = [], i, j;
      for (i = 0; i <= m; i++) { L.push([]); for (j = 0; j <= n; j++) L[i].push(0); }
      for (i = m - 1; i >= 0; i--) {
        for (j = n - 1; j >= 0; j--) {
          L[i][j] = a[i].k === b[j].k ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
        }
      }
      var out = []; i = 0; j = 0;
      while (i < m && j < n) {
        if (a[i].k === b[j].k) { out.push({ w: a[i].w, same: true }); i++; j++; }
        else if (L[i + 1][j] >= L[i][j + 1]) { out.push({ w: a[i].w, same: false }); i++; }
        else j++;
      }
      while (i < m) { out.push({ w: a[i].w, same: false }); i++; }
      return out;
    }
    // display form, plus the normalised key the comparison runs on
    function keyed(text) {
      return String(text || '').trim().split(/\s+/).filter(Boolean).map(function (word) {
        return { w: word, k: (GI.words(word)[0] || word.toLowerCase()) };
      });
    }
    function diffLine(cls, label, text, against) {
      var row = el('div', 'g-fb-line ' + cls);
      row.appendChild(el('span', 'g-fb-label', label));
      var body = el('span', 'g-fb-words');
      alignWords(keyed(text), keyed(against)).forEach(function (t, i) {
        if (i) body.appendChild(document.createTextNode(' '));
        body.appendChild(t.same ? document.createTextNode(t.w) : el('span', 'g-diff', t.w));
      });
      row.appendChild(body);
      return row;
    }

    /* How long the answer stays on screen. A correct answer barely interrupts;
     * a wrong one holds long enough to read the right answer and no longer,
     * with the clock stopped throughout and Enter to move on early. */
    function showFeedback(item, result, timedOut, then) {
      shell.dataset.state = result;
      if (result === 'good' && item.noteOnRight && item.note) {
        /* A phrase with a note (Frases) shows it after a right answer too: one small
         * line, the clock paused, and it moves on by itself or on Seguir. */
        pause();
        clear(fbHost);
        var nbox = el('div', 'g-correct is-right');
        nbox.appendChild(el('span', 'g-fb-note', item.note));
        fbHost.appendChild(nbox);
        var nrow = el('div', 'g-fb-actions'), ngo = el('button', 'g-continue', UI.t('Lean ar aghaidh →', 'Next →'));
        ngo.type = 'button';
        nrow.appendChild(ngo);
        fbHost.appendChild(nrow);
        var nt = setTimeout(ndone, 2600);
        function ndone() { clearTimeout(nt); if (ended) return; resume(); then(); }
        ngo.addEventListener('click', ndone);
        setTimeout(function () { if (!ended) pendingContinue = ndone; }, 0);
        return;
      }
      if (result === 'good') { setTimeout(function () { if (!ended) then(); }, 170); return; }

      pause();
      clear(fbHost);
      var box = el('div', 'g-correct');
      var headline = item.reveal && item.play === 'build' ? item.reveal : item.answer;
      var label = result === 'near' ? UI.t('beagnach', 'almost: check fadas and hyphens')
                : timedOut ? UI.t('Tá an t-am istigh', 'time is up') : UI.t('Freagra', 'answer');
      var typedIt = lastTyped && lastTyped.trim() && item.play === 'type';

      // the row the answer lives on
      var answerRow;
      if (typedIt) {
        // both lines, each marked against the other
        answerRow = diffLine('is-answer', label, headline, lastTyped);
        box.appendChild(answerRow);
        box.appendChild(diffLine('is-typed', UI.t('Do fhreagra', 'you'), lastTyped, headline));
      } else {
        answerRow = el('div', 'g-fb-line is-answer');
        answerRow.appendChild(el('span', 'g-fb-label', label));
        answerRow.appendChild(el('span', 'g-fb-answer', headline));
        box.appendChild(answerRow);
      }
      if (window.Voice && window.Voice.wants(item)) answerRow.appendChild(window.Voice.button(item.answer));
      var why = item.note || (item.reveal && item.reveal !== item.answer ? item.reveal : null);
      var whyEl = null;
      if (why) { whyEl = el('span', 'g-fb-note', why); box.appendChild(whyEl); }
      if (item.noteAlt && whyEl) {
        var alt = el('button', 'g-peek', item.noteAltLabel || 'in English');
        alt.type = 'button';
        var showing = 0, texts = [why, item.noteAlt];
        alt.addEventListener('click', function () {
          showing = 1 - showing;
          whyEl.textContent = texts[showing];
          alt.textContent = showing ? UI.t('ar ais', 'back') : (item.noteAltLabel || 'in English');
        });
        box.appendChild(alt);
      }
      if (item.fixed) box.appendChild(el('span', 'g-fb-note g-fb-fixed', item.fixed));
      if (item.peek) box.appendChild(el('span', 'g-fb-note g-fb-en', item.peek));
      fbHost.appendChild(box);

      var row2 = el('div', 'g-fb-actions');

      var go = el('button', 'g-continue', UI.t('Lean ar aghaidh →', 'Next →'));
      go.type = 'button';
      go.addEventListener('click', done);
      row2.appendChild(go);
      fbHost.appendChild(row2);
      // on a short phone the reason and Next are under the options: bring them up
      try { if (row2.scrollIntoView) row2.scrollIntoView({ block: 'nearest' }); } catch (e) {}
      /* A near miss moves on by itself: you got the item, the correction is
       * one accent, and there is nothing to decide.
       *
       * A WRONG answer waits. It used to auto-advance after 2.4 seconds,
       * which was already tight for reading the diff between your line and
       * the real one, and became impossible once that screen carried a
       * decision — you cannot read a correction, judge whether your own
       * Irish was defensible and tap "eso también vale" in two seconds.
       *
       * Waiting costs nothing: the round clock is paused for this screen
       * (pause() above), so the time is not coming out of your sixty seconds.
       * Enter still moves on, and so does Seguir. */
      var t = result === 'near' ? setTimeout(done, 1500) : null;
      function done() {
        if (t) clearTimeout(t);
        if (ended) return;
        resume();
        then();
      }
      /* Armed on the NEXT tick, never this one. A typed answer is submitted
       * with Enter, that keypress bubbles to the document, and arming
       * synchronously would let the same press dismiss the correction it just
       * produced — the right answer would flash past unread every time. */
      setTimeout(function () { if (!ended) pendingContinue = done; }, 0);
    }

    // ---- the four ways of answering ----------------------------------------
    function renderItem(item) {
      toTop();
      clear(itemHost);
      pendingContinue = null;
      /* Only a typed question shows the box. The listening round types its
       * answer too, so it keeps it; choosing and building do not. */
      hideTypeBox();
      if (item.find) return renderFix(item);
      if (item.play === 'choose') return renderChoose(item);
      if (item.play === 'build') return renderBuild(item);
      showTypeBox();
      return renderType(item);
    }

    /* A trailing bracket in the English is a disambiguator the data file
     * carries — "the friend (f)", "I don't know Granada (I've never been)" —
     * not part of what you are being asked to write. Setting it quietly aside
     * keeps the help without making it look like more to translate. */
    function promptEl(item, cls) {
      var p = el('div', 'g-prompt' + (cls ? ' ' + cls : ''));
      var text = item.prompt || '';
      var c = UI.cueOf(text), m = c.cue ? null : /^(.*?)\s*\(([^()]*)\)\s*([.!?]?)$/.exec(text);
      /* The blank is one unit: left to itself the browser breaks a run of
       * full-width underscores across two lines ("__ / ____"). */
      function addText(str) {
        str.split('＿＿＿').forEach(function (part, i) {
          if (i) p.appendChild(el('span', 'g-gap', '＿＿＿'));
          if (part) p.appendChild(el('span', null, part));
        });
      }
      if (c.cue) {
        addText(c.q);
        p.appendChild(el('span', 'g-prompt-note g-cue', c.cue));
      } else if (m && m[1].length > 3) {
        addText(m[1] + m[3]);
        p.appendChild(el('span', 'g-prompt-note', m[2]));
      } else {
        addText(text);
      }
      if (text.length > 60) p.classList.add('long');
      return p;
    }

    /* The English under a Irish sentence (Verbos): small, and only when the
     * item carries one. */
    function subEl(item) {
      if (item.sub) return el('div', 'g-sub shown', item.sub);
      if (!item.peek) return null;
      /* The English is withheld (the Irish has to decide the answer) and
       * one tap away. */
      var box = el('div', 'g-sub');
      var b = el('button', 'g-peek', 'English');
      b.type = 'button';
      b.addEventListener('click', function () { box.textContent = item.peek; box.classList.add('shown'); });
      box.appendChild(b);
      return box;
    }

    function renderChoose(item) {
      itemHost.appendChild(promptEl(item));
      var sub = subEl(item);
      if (sub) itemHost.appendChild(sub);
      itemHost.appendChild(optionList(item));
    }
    function optionList(item) {
      var opts = el('div', 'g-options');
      item.options.forEach(function (o) {
        var b = el('button', 'g-opt', o);
        b.type = 'button';
        b.addEventListener('click', function () {
          if (resolved) return;
          var ok = o === item.answer;
          b.classList.add(ok ? 'right' : 'wrong');
          if (!ok) Array.prototype.forEach.call(opts.children, function (c) {
            if (c.textContent === item.answer) c.classList.add('right');
          });
          resolve(ok ? 'good' : 'wrong');
        });
        opts.appendChild(b);
      });
      return opts;
    }

    /* CEARTAIGH: find the mistake, then fix it. Every word of the sentence is a button. A tap on
     * the wrong chunk opens the four replacements (or the typing box, once the item is known);
     * a tap anywhere else is the miss. */
    function renderFix(item) {
      var words = item.prompt.split(/\s+/), at = item.find.at, n = item.find.bad.split(/\s+/).length, found = false;
      var ask = el('div', 'g-fix-ask', UI.t('Cá bhfuil an botún? Tapáil é.', 'Where is the mistake? Tap it.'));
      var line = el('div', 'g-fix');
      var toks = words.map(function (w, i) {
        var b = el('button', 'g-tok', w);
        b.type = 'button';
        b.addEventListener('click', function () {
          if (resolved || found || holds.vis) return;
          if (i >= at && i < at + n) { found = true; step2(); return; }
          b.classList.add('wrong');
          mark('right');
          resolve('wrong');
        });
        line.appendChild(b);
        return b;
      });
      function mark(cls) { toks.forEach(function (b, i) { if (i >= at && i < at + n) b.classList.add(cls); }); }
      itemHost.appendChild(ask);
      itemHost.appendChild(line);
      var sub = subEl(item);
      if (sub) itemHost.appendChild(sub);
      function step2() {
        mark('found');
        toks.forEach(function (b) { b.disabled = true; });
        ask.textContent = UI.t('Ceartaigh é.', 'Now put it right.');
        if (item.play === 'type') { showTypeBox(); return; }
        itemHost.appendChild(optionList(item));
      }
    }

    /* Resolves the instant it is right — no Enter, no submit button. The
     * listeners are on the shared input above; this only has to present it. */
    function renderType(item) {
      itemHost.appendChild(promptEl(item));
      var sub = subEl(item);
      if (sub) itemHost.appendChild(sub);
      showTypeBox();
    }

    /* Reset and reveal the shared input without ever detaching it. focus() is
     * called for the desktop case and for the first question of a round; on a
     * phone the element has not been blurred, so the keyboard never went away
     * and there is nothing to re-raise. */
    function showTypeBox(label) {
      typeInput.setAttribute('aria-label', label || 'Your answer');
      typeInput.value = '';
      typeInput.classList.remove('right', 'wrong');
      typeInput.disabled = false;
      typeHost.hidden = false;
      if (document.activeElement !== typeInput) {
        try { typeInput.focus({ preventScroll: true }); } catch (e) { typeInput.focus(); }
      }
    }
    function hideTypeBox() {
      if (typeHost.hidden) return;
      typeInput.value = '';
      typeInput.classList.remove('right', 'wrong');
      typeHost.hidden = true;
    }

    function renderBuild(item) {
      itemHost.appendChild(promptEl(item, 'build'));
      var lineEl = el('div', 'g-build');
      var bank = el('div', 'g-bank');
      /* The bank is shuffled ONCE and every chip keeps its slot for the whole
       * question: a used word greys out where it stands rather than leaving a
       * hole that the rest close up, so your thumb never chases a word that
       * moved. `built` holds bank indices, not words, so two copies of "la"
       * are two different chips. */
      var built = [];
      var chips = GC.shuffle(item.words.slice()).map(function (w, idx) {
        var c = el('button', 'g-chip', w);
        c.type = 'button';
        c.addEventListener('click', function () {
          if (resolved || built.indexOf(idx) !== -1) return;
          reserve();
          built.push(idx); draw();
          if (built.length === item.words.length) {
            var said = built.map(function (i) { return chips[i].textContent; }).join(' ');
            var ok = said === item.answer;
            lastTyped = said;                 // so the correction can show it
            lineEl.classList.add(ok ? 'right' : 'wrong');
            resolve(ok ? 'good' : 'wrong');
          }
        });
        bank.appendChild(c);
        return c;
      });
      function draw() {
        clear(lineEl);
        built.forEach(function (idx, pos) {
          var c = el('button', 'g-chip chosen', chips[idx].textContent);
          c.type = 'button';
          c.addEventListener('click', function () { if (resolved) return; built.splice(pos, 1); draw(); });
          lineEl.appendChild(c);
        });
        if (!built.length) lineEl.appendChild(el('span', 'g-build-hint', UI.t('Tapáil na focail in ord', 'tap the words in order')));
        chips.forEach(function (c, idx) {
          var used = built.indexOf(idx) !== -1;
          c.classList.toggle('used', used);
          c.disabled = used;
        });
      }
      draw();
      itemHost.appendChild(lineEl);
      itemHost.appendChild(bank);
      /* The answer line holds the same chips as the bank, so the bank's height
       * is what the line will need when full. Reserving it means the line never
       * grows and the bank never slides down as you build. The line is 30px
       * narrower than the bank (padding and border), so one spare row covers a
       * different wrap. Measured again on the first tap and on the next frame,
       * because the question can be drawn while it is still hidden, where the
       * bank measures 0 and nothing would be reserved. */
      var reserved = false;
      function reserve() {
        if (reserved) return;
        var bankH = bank.offsetHeight;
        if (!bankH) return;
        reserved = true;
        lineEl.style.minHeight = (bankH + 26 + 47) + 'px';   // + padding and border, + a spare row
      }
      reserve();
      if (!reserved && window.requestAnimationFrame) requestAnimationFrame(reserve);
    }

    // ---- Enter is always the next thing you want ---------------------------
    function onKey(e) {
      if (e.key !== 'Enter') return;
      if (pendingContinue) { e.preventDefault(); var f = pendingContinue; pendingContinue = null; f(); }
    }
    document.addEventListener('keydown', onKey);

    // ---- the end -----------------------------------------------------------
    function finish() {
      if (ended) return;
      stop();
      /* Everything the round already knew and used to throw away: how many
       * items were dealt, how many were right, and how long it actually ran
       * (the clock, or the wall time for a sudden-death round with no clock). */
      var res = cfg.practice ? { isPb: false, pb: 0, prevPb: 0, gap: 0, todayBest: 0 } : GS.record(cfg.key, {
        score: score, combo: bestCombo, band: hardest, run: bestRun,
        seen: seen, right: right,
        ms: cfg.duration || (startedAt ? Date.now() - startedAt : 0),
        curve: curve
      });
      // a Go réidh round has no clock, so it is not rated
      var rated = cfg.award || counted || cfg.practice ? null : GS.rate(cfg.key, score);
      /* A round that answers to somebody else says so here, in place of the
       * personal-best line: js/liga.js files the round and returns where it
       * leaves you in the week. */
      var said = cfg.onFinish ? cfg.onFinish({
        score: score, seen: seen, right: right, curve: curve,
        ms: cfg.duration || (startedAt ? Date.now() - startedAt : 0)
      }) : null;

      clear(host);
      var over = el('div', 'g-over');
      over.dataset.pb = res.isPb ? '1' : '';

      over.appendChild(el('div', 'g-over-eyebrow', cfg.title));
      var big = el('div', 'g-over-score', GS.fmt(score));
      over.appendChild(big);

      if (said) {
        over.appendChild(said);
      } else if (cfg.practice) {
        over.appendChild(el('div', 'g-over-verdict', UI.t('Babhta cleachtaidh, gan taifead', 'Practice round, no record')));
      } else if (res.isPb) {
        over.appendChild(el('div', 'g-over-verdict pb',
          res.prevPb ? UI.t('Taifead nua! ', 'New record! ') + GS.fmt(res.gap) + UI.t(' níos mó', ' more than before') : UI.t('Do chéad taifead', 'Your first record')));
      } else if (res.pb) {
        over.appendChild(el('div', 'g-over-verdict',
          GS.fmt(res.gap) + ' short of your record of ' + GS.fmt(res.pb)));
      }

      /* The rating moves on every round, which is the point of having one:
       * a personal best is silent unless you beat it, and most rounds do not. */
      if (rated) {
        var rEl = el('div', 'g-rating' + (rated.delta > 0 ? ' up' : rated.delta < 0 ? ' down' : ''));
        rEl.appendChild(el('b', null, GS.fmt(rated.after)));
        rEl.appendChild(el('span', 'g-rating-d',
          rated.first ? 'your starting rating'
            : rated.delta === 0 ? 'no change'
            : (rated.delta > 0 ? '▴ ' : '▾ ') + Math.abs(rated.delta)));
        over.appendChild(rEl);
      }

      if ((cfg.kind === 'focail' || cfg.kind === 'imir') && GI.coverage && GI.bankCount('focail')) {
        var cov = GI.coverage(cfg.theme);
        var covEl = el('div', 'g-over-cover');
        covEl.appendChild(el('div', 'g-over-cover-all', cov.text));
        if (cov.theme) covEl.appendChild(el('div', 'g-over-cover-theme', cov.theme.text));
        over.appendChild(covEl);
      }

      if (cfg.kind === 'frasai' && GI.phraseCoverage) {
        var pcov = el('div', 'g-over-cover');
        pcov.appendChild(el('div', 'g-over-cover-all', GI.phraseCoverage(cfg.themes).text));
        var r = GI.mineReady ? GI.mineReady(cfg.themes) : null;   // your own phrases are running low
        if (r && r.low) pcov.appendChild(el('div', 'g-over-cover-all g-over-low', 'Only ' + r.ready + ' of your phrases ' + (r.ready === 1 ? 'is' : 'are') + ' ready to practise today. Add more to keep your rounds full.'));
        over.appendChild(pcov);
      }

      var again = el('button', 'g-again', cfg.againLabel || UI.t('Imir arís', 'Play again'));
      again.type = 'button';
      again.addEventListener('click', function () { if (cfg.again) cfg.again(); else run(host, cfg); });
      over.appendChild(again);

      var stats = el('div', 'g-over-stats');
      function stat(n, l) {
        var s2 = el('div', 'g-stat');
        s2.appendChild(el('b', null, n));
        s2.appendChild(el('span', null, l));
        stats.appendChild(s2);
      }
      stat(seen ? Math.round(100 * right / seen) + '%' : '0%', UI.t('cruinneas', 'accuracy'));
      if (lives) stat(String(bestRun), 'best run');
      // A round with its own scoring has no multiplier, and one with its own
      // dealer has no ladder to have climbed (js/liga.js has both).
      if (!cfg.award) stat(String(bestCombo), 'best streak');
      // the level of the hardest question answered right, and nothing when none was
      if (!cfg.draw && hardest) stat(hardest, 'hardest level right');
      if (!cfg.practice) stat(String(res.todayBest ? GS.fmt(res.todayBest) : '0'), 'best today');
      over.appendChild(stats);

      if (misses.length) {
        over.appendChild(el('h3', 'g-over-h', UI.t('Le hathbhreithniú', 'To review')));
        var list = el('div', 'g-misses');
        misses.slice(0, 4).forEach(function (m) {
          var r = el('div', 'g-miss');
          r.appendChild(el('span', 'g-miss-q', m.prompt || m.ga || ''));
          r.appendChild(el('span', 'g-miss-a', m.answer));
          list.appendChild(r);
        });
        over.appendChild(list);
        /* Says what actually happens now. It used to claim these were "in
         * Puntos débiles", which was true only of their topic, only once three
         * misses shared one, and only in a round you had to go and pick. */
        // Palabras and Frases deal a miss first in the next round (their grind); the rest revisit one in four
        over.appendChild(el('p', 'g-over-note',
          cfg.kind === 'focail' || cfg.kind === 'frasai'
            ? 'These come first in your next round.'
            : cfg.vf ? 'These come back in your other rounds.'
            : 'These come back: one question in four is one you missed.'));
      }

      var back = el('button', 'g-back', '← ' + UI.t('Ar ais', 'Back'));
      back.type = 'button';
      back.addEventListener('click', function () { if (cfg.onExit) cfg.onExit(); });
      over.appendChild(back);

      host.appendChild(over);
      toTop();
      setTimeout(function () { try { again.focus({ preventScroll: true }); } catch (e) { again.focus(); } }, 30);
    }

    setBand(GS.bandForRung(rung));
    nextItem();
    tick();
  }

  return { run: run };
})();
