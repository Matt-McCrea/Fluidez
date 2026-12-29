/* ============================================================================
 * ROUND: the one question round of the six practice apps (juegos, gaeilge, francais,
 * nederlands, russkiy, ellinika, arabiya). Each app's own gameround.js is a few lines that say
 * what differs: window.GameRound = Round.make({ ... }).
 *
 *   TWO SHAPES. Calm (cfg.count): N questions, no clock, scored by right answers and by
 *   nothing else. Against the clock (cfg.duration): sixty seconds, points, a record. Points,
 *   the run of right answers, records and the speed bonus exist only there.
 *   AFTER EVERY ANSWER of a calm round, right ones too, a panel shows the whole sentence, its
 *   English and the reason, and Next (full width, always at the bottom) goes on; so does Enter.
 *   Against the clock a right answer moves on by itself; a wrong one stops the clock and waits.
 *   THE COUNTER moves when the next question is drawn, not when this one is answered.
 *   EVERY ANSWER IS GRADED (srs.js): right can move an item up, a miss lapses it and goes to the
 *   error log. Out of time, or "I don't know", is not a lapse: the item is only due tomorrow.
 *   A CALM ROUND RELEARNS. A missed word or phrase comes back four questions later, tapped where it
 *   has options, outside the count; a missed sentence is followed, two questions later, by another
 *   of its topic. Slots for due and weak: GI.slotItem.
 *   IT EASES OFF. Round.cap says how hard the next question may be: it starts at the learner's level
 *   (or the game's lowest), never goes up after a miss, and after two misses in a row it goes down
 *   and gives something already seen in the round. Never more than one level under the learner's after one miss.
 *   A CORRECTION STOPS THE CLOCK, and so does a hidden page (3, 2, 1 on return).
 *
 * Round.make(A). A = { UI, GC (shuffle, bandIndex), GI, GS, SRS, lang, dir, field (the item's key for the
 * foreign text), pair [word and phrase kinds], mix, words, phrases (kinds), near, opts(cfg) -> what the app's
 * dealer also wants, script (apps with another alphabet; see russkiy/js/gameround.js, ellinika/js/gameround.js), keep (offer "Keep mine"),
 * topicLabel(topic), practise(topic, item), fbExtra(item, result) -> a node under the answer, or null }.
 * cfg (optional, besides the usual): againLabel, backLabel (the end screen's two buttons); onFinish may return a node
 * with .next { text, on }, which becomes the end screen's main button. item.optMean { option: words }: what a wrong
 * option picked means, said under the answer.
 * ========================================================================== */
window.Round = (function () {
  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  function clear(n) { while (n && n.firstChild) n.removeChild(n.firstChild); }
  // every screen starts at its top
  function toTop() { try { if (window.scrollY) window.scrollTo(0, 0); } catch (e) {} }

  /* The hardest band (an index) a round may deal next. flow = { run: rights in a row, miss: misses in a row,
   * band: the band of the last miss }, pb = the player's band, lo = the lowest band the pool has. */
  function cap(flow, pb, lo) {
    var base = Math.max(pb, lo || 0);
    if (!flow) return lo > pb ? lo : base + 1;
    if (flow.miss >= 2) return Math.max(lo || 0, base - 1);                     // one band down at most, never below the level less one
    if (flow.miss === 1) return Math.max(lo || 0, base - 1, Math.min(base, flow.band == null ? base : flow.band));
    return flow.run >= 3 ? base + 1 : base;
  }
  /* A learner at the very start: level A1 and no place on the course past its second unit. Play holds words,
   * phrases and the present for them, and Today is the big card. A hundred firm words also end it. */
  function novice(band, firmWords) {
    if (band !== 'A1') return false;
    var H = window.Hoy, p = H && H.placeInfo ? H.placeInfo() : null;
    if (p && (p.band !== 'A1' || p.n > 2)) return false;
    return !(firmWords >= 100);
  }

  /* Is this taught yet? from = 'A1 9.2' (unit, lesson) or 'A1 9'. The learner's place on the course decides inside its own band;
   * without a place, or in another band, the level does. */
  var ORDER = ['A1', 'A2', 'B1', 'B2', 'C1'];
  function past(from, band) {
    var m = /^([A-C][12])(?: (\d+)(?:\.(\d+))?)?$/.exec(from || '');
    if (!m) return true;
    var H = window.Hoy, p = H && H.placeInfo ? H.placeInfo() : null;
    var fb = ORDER.indexOf(m[1]), at = Math.max(ORDER.indexOf(band), 0);
    if (p && ORDER.indexOf(p.band) >= at) {
      var pb = ORDER.indexOf(p.band);
      if (pb !== fb) return pb > fb;
      return p.n > (+m[2] || 0) || (p.n === (+m[2] || 0) && p.i >= (+m[3] || 1));
    }
    return at >= fb;
  }
  /* How a round shares its sentences among the bands: d is the sentence's band less the learner's. */
  function bandShare(d) { return d === 0 ? 65 : d === 1 ? 15 : d > 1 ? 4 : d === -1 ? 16 : d === -2 ? 3 : 1; }
  /* One of several rows by level, as every draw shares them: the highest band up to pb that the rows have leads (bandShare),
   * shared among the rows of each band. bx(row) is the row's band as an index; w(row), when given, multiplies. */
  function byLevel(rows, pb, bx, rng, w) {
    if (!rows || !rows.length) return null;
    var lead = -1, nOf = {}, i;
    rows.forEach(function (r) { var b = bx(r); if (b <= pb && b > lead) lead = b; });
    if (lead === -1) lead = pb;
    rows.forEach(function (r) { var d = bx(r) - lead; nOf[d] = (nOf[d] || 0) + 1; });
    var ws = rows.map(function (r) { var d = bx(r) - lead; return bandShare(d) / nOf[d] * (w ? w(r) : 1); });
    var at = (rng || Math.random)() * ws.reduce(function (t, x) { return t + x; }, 0);
    for (i = 0; i < rows.length; i++) { at -= ws[i]; if (at < 0) return rows[i]; }
    return rows[rows.length - 1];
  }
  /* No topic (a tense, a tag) takes more than three questions in ten of a round, unless the learner chose what comes.
   * o = the deal's opts (o.grind is the round's state: what it has dealt of each topic). o.grind.wide = { key: share }: a topic
   * that is nearly all the bank has at the learner's level (Spanish C1: pluscuamperfecto de subjuntivo) may take that share. */
  function full(o, key) {
    var g = o && o.grind;
    if (!g || !g.topic || g.pick || !key) return false;
    var sh = g.wide && g.wide[key] > 0.3 ? g.wide[key] : 0.3;
    var lim = g.count ? Math.max(1, Math.floor(g.count * sh + 1e-9)) : Math.max(3, Math.floor((g.dealt || 0) * sh + 1e-9));
    return (g.topic[key] || 0) >= lim;
  }
  // the rows whose topic still has room (all of them when none has)
  function spread(rows, keyOf, o) {
    if (!o || !o.grind || o.grind.pick) return rows;
    var f = rows.filter(function (r) { return !full(o, keyOf(r)); });
    return f.length ? f : rows;
  }
  /* Three of ten places are kept for words (or phrases) never asked, whatever is waiting: the 3rd, 6th and 9th of a round of
   * their own, and in a mix the 2nd, 5th and 8th word (or phrase) of it. With more than twenty waiting two of ten, with more than forty one. st = the round's state of one list: asked, fresh. */
  function doneKey(q, a) { return String(q || '').replace(/_{3,}/g, '＿＿＿') + '|' + a; }
  function keepNew(st, mix, waiting) { return (st.fresh || 0) < (waiting > 40 ? Math.floor((st.asked + 5) / 10) : waiting > 20 ? Math.floor((st.asked + 2) / 5) : Math.floor((st.asked + (mix ? 2 : 1)) / 3)); }

  /* PHRASES. What a card asks for: its English without capitals, stops and bracket, and the bracket (the tag) by itself. Hello and hi,
   * goodbye and bye, thanks and thank you are one question. A question mark stays: "Hello?" is the telephone. */
  var ONE = [['hello', 'hi', 'hey', 'hi there', 'hey there', 'hello there'], ['goodbye', 'bye', 'bye bye'], ['thanks', 'thank you'],
    ['thank you very much', 'thanks very much', 'thanks so much', 'thanks a lot', 'many thanks', 'thank you so much'], ['pleased to meet you', 'nice to meet you'],
    ['fine thanks', 'fine thank you', 'im fine thanks', 'im fine thank you', 'im well thank you', 'im well thanks', 'well thanks'], ['how are you?', 'hows it going?', 'how are things?'],
    ['sorry', 'im sorry'], ['ok', 'okay']], ONEOF = {};
  ONE.forEach(function (g) { g.forEach(function (w) { ONEOF[w] = g[0]; }); });
  function ask(en) {
    var tag = [], t = String(en || '').toLowerCase().replace(/\(([^)]*)\)/g, function (_, x) { tag.push(x.trim()); return ' '; });
    t = t.replace(/[.,;:!…'’"“”¡¿]/g, '').replace(/\s+/g, ' ').replace(/ \?/g, '?').trim();
    return { k: ONEOF[t] || t, exact: t, tag: tag.join(', ') };
  }
  // would an answer to card b also answer card a? (a and b: what ask gave)
  function answers(a, b) {
    if (a.k !== b.k || b.tag === 'in reply') return false;
    return a.tag === b.tag || (!a.tag && a.exact === b.exact);
  }
  // two cards whose questions do not tell them apart: never one the wrong choice for the other
  function clash(e, o) {
    var a = e.ask || (e.ask = ask(e.en)), b = o.ask || (o.ask = ask(o.en));
    return a.k === b.k && (!a.tag || !b.tag || a.tag === b.tag);
  }
  /* Every text that answers a phrase card: its own, its alternatives, and those of every card that asks the same.
   * list = the cards (each with en), texts(card) -> its texts. */
  function alsoRight(e, list, texts) {
    var me = e.ask || (e.ask = ask(e.en)), out = texts(e).slice();
    list.forEach(function (o) {
      if (o === e || !answers(me, o.ask || (o.ask = ask(o.en)))) return;
      texts(o).forEach(function (t) { if (t && out.indexOf(t) === -1) out.push(t); });
    });
    return out;
  }

  /* The speaker, drawn in the colour of the text round it (no emoji). */
  function icon() {
    var NS = 'http://www.w3.org/2000/svg';
    if (!document.createElementNS) return document.createTextNode('');
    var s = document.createElementNS(NS, 'svg'), p = document.createElementNS(NS, 'path');
    s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('class', 'spk-i'); s.setAttribute('aria-hidden', 'true');
    p.setAttribute('d', 'M3 9v6h4l5 4V5L7 9H3zm12.5 3a4 4 0 0 0-2-3.5v7a4 4 0 0 0 2-3.5zm-2-8v2.1a6.2 6.2 0 0 1 0 11.8V20a8.2 8.2 0 0 0 0-16z');
    p.setAttribute('fill', 'currentColor');
    s.appendChild(p);
    return s;
  }

  /* The whole sentence, with the answer in its gap. [before, answer, after], or null when there is not one gap. */
  function whole(prompt, answer) {
    var parts = String(prompt || '').split('＿＿＿');
    if (parts.length !== 2) return null;
    var before = parts[0], after = parts[1].replace(/^\s*\([^()]*\)/, '').replace(/\s*\([^()]*\)\s*([.!?]?)\s*$/, '$1');
    before = before.replace(/^\s*\([^()]*\)\s*/, '');
    var a = String(answer);
    if (/^[\s¿¡"“«]*$/.test(before)) a = a.charAt(0).toUpperCase() + a.slice(1);
    else if (/[a-zà-ÿа-я]['’]\s*$/i.test(before)) before = before.replace(/\s+$/, '');
    if (/['’]$/.test(a)) after = after.replace(/^\s+/, '');          // l'eau, not l' eau
    return [before, a, after];
  }

  /* The item's note after a typed miss speaks of what was typed (panel r4), or it is not shown: the note names a word that was typed, or the word
   * typed is another form of the answer's word (same start, another end) that the note names, by the word or by its ending (-es), or a small word
   * for another one the note names; where the note names a letter (no extra t), that letter is what differs. Words left out: the note stands. */
  function noteFits(note, typed, answer) {
    var low = function (s) { return String(s || '').toLowerCase().normalize('NFC'); }, W = function (s) { return low(s).replace(/['’]/g, ' ').match(/[\p{L}\p{M}]+/gu) || []; };
    var t = W(typed), a = W(answer), n = W(note), N = low(note), ta = t.filter(function (w) { return a.indexOf(w) < 0; }), at = a.filter(function (w) { return t.indexOf(w) < 0; });
    if (!ta.length) return true;
    if (ta.some(function (w) { return n.indexOf(w) >= 0; })) return true;
    var ends = [], lets = [], m, re = /(?:^|[\s(])-(\p{L}+)/gu, rl = /\b(?:extra|double|one|single|no|the|with|without|an?)\s+([b-df-hj-np-tv-z])(?![\p{L}])/gu;
    while ((m = re.exec(N))) ends.push(m[1]); while ((m = rl.exec(N))) lets.push(m[1]);
    return ta.some(function (x) { return at.some(function (y) {
      var p = 0, s = 0; while (p < x.length && p < y.length && x[p] === y[p]) p++;
      while (s < x.length - p && s < y.length - p && x[x.length - 1 - s] === y[y.length - 1 - s]) s++;
      var dx = x.slice(p, x.length - s), dy = y.slice(p, y.length - s);
      if (lets.length) return lets.some(function (l) { return (dx + dy).indexOf(l) >= 0; });
      if (ends.length) return ends.some(function (e) { var ex = x.slice(-e.length) === e, ey = y.slice(-e.length) === e; return ex !== ey && (p >= 2 || x.length <= 4); });
      if (n.indexOf(y) < 0) return false;
      return x.length <= 3 && y.length <= 3 || p >= 3 && s <= 1 || p >= 2 && s === 0 && dx.length + dy.length >= 1 && Math.max(dx.length, dy.length) <= 3;
    }); });
  }

  function make(A) {
    var UI = A.UI, GC = A.GC, S = A.SRS, GS = A.GS, GI = A.GI, X = A.script || null;
    var F = A.field, hooks = { topicLabel: A.topicLabel, practise: A.practise };

    function isPair(item) { return A.pair.indexOf(item.kind) !== -1; }
    // text in the language being learnt
    function foreign(tag, cls, text) {
      var n = el(tag, cls, text);
      n.setAttribute('lang', A.lang);
      if (A.dir) n.setAttribute('dir', A.dir);
      return n;
    }
    function native(parent, text) {
      text = String(text).replace(/(^|\s)-(?=\S)/g, '$1\u2011');          // an ending never breaks after its hyphen
      if (X && UI.rich) UI.rich(parent, text); else parent.appendChild(document.createTextNode(text));
      return parent;
    }

    /* Answer windows in sudden death: generous at the start, tightening as the run gets long. */
    function suddenWindow(run) { return Math.max(4500, 14000 - run * 350); }

    function run(host, cfg) {
      if (cfg.endless) cfg.count = Infinity;                     // calm, and it never ends: only ✕ leaves it
      var rng = cfg.seed ? UI.seededRandom(cfg.seed) : Math.random;
      var rungCap = Math.min(GS.MAX_RUNG, cfg.maxRung || GS.ceilingRung());
      var rung = Math.min(rungCap, cfg.startRung || GS.startRung());
      var lives = cfg.lives || (cfg.sudden ? 1 : 0), livesLeft = lives;
      var counted = !!cfg.count, timed = !counted, noRec = !!(cfg.practice || cfg.noRecord || cfg.replay);
      var grindState = { asked: 0, newN: 0, used: {},            // what this round has dealt of words and phrases
        topic: {}, dealt: 0, count: cfg.count || 0,              // and of each topic (Round.full)
        pick: !!((cfg.tenses && cfg.tenses.length) || (cfg.topics && cfg.topics.length) || (cfg.tags && cfg.tags.length) || cfg.topic || cfg.deck || cfg.vf || cfg.irr || cfg.vfilter) };
      var perItemClock = !cfg.duration && !counted;
      var flow = { run: 0, miss: 0, band: null };                // how it is going: Round.cap
      var replay = cfg.replay ? cfg.replay.slice() : null;
      /* A calm round relearns what it misses. Not where the round has its own dealer. */
      var calm = counted && !lives && !cfg.draw && !replay, dealt = 0, again = [], follow = [], wrapped = 0;
      function copy(item) { var c = {}; Object.keys(item).forEach(function (k) { c[k] = item[k]; }); return c; }
      function queueAgain(item) {
        if (!calm || item.retry || !item.id) return;
        if (GI.isSentence && GI.isSentence(item)) { follow.push({ at: dealt + 1, item: item }); return; }
        var o = item.options, c = copy(item);
        c.retry = true;
        if (o && o.length > 1 && (c.play === 'type' || c.play === 'choose')) { c.play = 'choose'; c.options = GC.shuffle(o.slice()); }
        again.push({ at: dealt + 3, item: c });
      }
      function show(item) {
        current = item;
        dealt++;
        if (!item.retry) { doneKeys[doneKey(item.prompt, item.answer)] = 1; grindState.dealt++; var tk = item.tk || item.topic; if (tk) grindState.topic[tk] = (grindState.topic[tk] || 0) + 1; }
        resolved = false;
        itemStart = Date.now();
        itemWindow = perItemClock ? suddenWindow(runLen) : GS.limitFor(item) * 3;
        setBand(item.cefr);
        setCount();
        renderItem(item);
      }
      function askAgain() { show(again.shift().item); }

      var startedAt = Date.now();
      /* The round's own shape, sampled at every score change, so a record round can be raced by the next one. */
      var curve = [], ghost = !!(cfg.duration && (cfg.ghostAt || (!noRec && GS.hasGhost(cfg.key))));
      var ghostAt = cfg.ghostAt || function (ms) { return GS.ghostAt(cfg.key, ms); };
      var score = 0, shownScore = 0, combo = 0, bestCombo = 0, comboBefore = 0, rungBefore = rung;
      var seen = 0, asked = 0, right = 0, hardest = null, runLen = 0, bestRun = 0, misses = [], gotNew = [], goods = [], touched = {}, doneKeys = {}, usedPrompts = {};
      var before = A.known ? A.known(cfg) : [];                  // what was known when the round began: the end says what came
      var ended = false, paused = false, pausedAt = 0, recordHit = false;
      /* Why the clock is stopped: a correction, the app being hidden, the keyboard sheet. */
      var holds = { fb: false, vis: false, kbd: false };
      var endAt = cfg.duration ? Date.now() + cfg.duration : null;
      var itemStart = 0, itemWindow = 0, current = null, resolved = true;
      var raf = null, pendingContinue = null, lastTyped = '', lastPick = null;

      // ---- chrome ------------------------------------------------------------
      clear(host);
      var shell = el('div', 'g-shell');
      shell.dataset.state = 'play';
      shell.dataset.mode = counted ? 'calm' : 'clock';
      if (cfg.endless) shell.dataset.endless = '1';
      if (cfg.hue) shell.style.setProperty('--game', cfg.hue);      // the game's own colour

      var top = el('div', 'g-top');
      var exit = el('button', 'g-exit', '✕');
      exit.type = 'button';
      exit.setAttribute('aria-label', 'Leave the round');
      var name = el('span', 'g-name', cfg.title);
      var band = el('span', 'g-band'), comboPill = el('span', 'g-combo'), livesPill = el('span', 'g-lives');
      comboPill.hidden = true; livesPill.hidden = !lives; band.hidden = counted;
      var secsEl = el('span', 'g-secs');
      top.appendChild(exit); top.appendChild(name); top.appendChild(band); top.appendChild(comboPill); top.appendChild(livesPill);
      top.appendChild(el('span', 'g-spacer'));
      if (counted) top.appendChild(secsEl);
      shell.appendChild(top);

      var clock = el('div', 'g-clock'), clockFill = el('div', 'g-clock-fill');
      clock.appendChild(clockFill);
      shell.appendChild(clock);

      var line = el('div', 'g-scoreline'), scoreEl = el('span', 'g-score', '0'), pbEl = el('span', 'g-pb');
      line.appendChild(scoreEl); line.appendChild(pbEl); line.appendChild(el('span', 'g-spacer'));
      if (timed) { line.appendChild(secsEl); shell.appendChild(line); }

      var itemHost = el('div', 'g-item');
      /* The typed answer lives outside itemHost and outlives the question: an iPhone drops its keyboard when the
       * focused element is removed and does not bring it back. One input, created once, never detached. */
      var typeHost = el('div', 'g-type');
      var typeInput = el('input', 'g-input');
      typeInput.type = 'text';
      typeInput.autocomplete = 'off';
      typeInput.autocapitalize = 'off';
      typeInput.spellcheck = false;
      typeInput.enterKeyHint = 'go';
      typeInput.setAttribute('autocorrect', 'off');
      typeInput.setAttribute('lang', A.lang);
      if (A.dir) typeInput.setAttribute('dir', A.dir);
      typeInput.setAttribute('aria-label', 'Your answer, in ' + A.name);
      typeHost.appendChild(typeInput);
      if (UI.accentBar) typeHost.appendChild(UI.accentBar(function () { return typeInput; }));
      typeHost.hidden = true;

      var fbHost = el('div', 'g-feedback');
      var foot = el('div', 'g-foot');                           // Next, or Check: always at the bottom, full width
      var live = el('div', 'g-live');
      live.setAttribute('role', 'status');
      shell.appendChild(itemHost);
      shell.appendChild(typeHost);
      shell.appendChild(fbHost);
      shell.appendChild(foot);
      shell.appendChild(live);
      host.appendChild(shell);

      var checkBtn = el('button', 'g-check', "I don't know");
      checkBtn.type = 'button';
      keepKeyboard(checkBtn);
      checkBtn.addEventListener('click', submitTyped);
      function keepKeyboard(b) {
        b.addEventListener('mousedown', function (e) { if (document.activeElement === typeInput && e.preventDefault) e.preventDefault(); });
      }
      function paintCheck() { checkBtn.textContent = String(typeInput.value || '').trim() ? 'Check' : "I don't know"; }
      function submitTyped() {
        if (resolved || !current) return;
        var empty = !String(typeInput.value || '').trim();
        lastTyped = typeInput.value;
        var r = empty ? 'wrong' : GI.grade(current, typeInput.value);
        typeInput.classList.add(r === 'wrong' ? 'wrong' : 'right');
        resolve(r, false, empty);
      }
      /* Wired once, against `current`: the element is shared by every typed question in the round. */
      typeInput.addEventListener('input', function () {
        if (resolved || !current || current.play === 'build') return;
        lastTyped = typeInput.value;
        paintCheck();
        if (GI.grade(current, typeInput.value) === 'good') {
          typeInput.classList.add('right');
          resolve('good');
        }
      });
      typeInput.addEventListener('keydown', function (e) {
        if (e.key !== 'Enter' || resolved || !current) return;
        e.preventDefault();
        if (!String(typeInput.value || '').trim()) return;
        submitTyped();
      });

      /* On a phone the keyboard lies over the bottom of the page: the shell ends above it, so Check and Next do too. */
      var vv = window.visualViewport;
      function fit() {
        if (!vv) return;
        var kb = Math.max(0, window.innerHeight - vv.height);
        shell.style.setProperty('--kb', (kb > 90 ? Math.round(kb) : 0) + 'px');
      }
      if (vv && vv.addEventListener) { vv.addEventListener('resize', fit); fit(); }

      /* cfg.practice, cfg.noRecord: a round on a chosen set neither shows nor sets a record. */
      var pb = noRec ? 0 : cfg.pb != null ? cfg.pb : GS.pb(cfg.key);
      pbEl.textContent = noRec ? 'practice, no record' : pb ? (cfg.pbLabel || 'record') + ' ' + GS.fmt(pb) : '';
      if (perItemClock) secsEl.classList.add('g-run');
      function drawLives() {
        if (!lives) return;
        var t = '';
        for (var i = 0; i < lives; i++) t += i < livesLeft ? '●' : '○';
        livesPill.textContent = t;
        livesPill.dataset.low = livesLeft <= 1 ? '1' : '';
      }
      drawLives();

      exit.addEventListener('click', function () { stop(); if (cfg.onExit) cfg.onExit(); });

      // ---- the counter and the clock --------------------------------------------
      function setCount() {
        if (!counted) return;
        if (!current || !current.retry) asked = seen + 1;
        secsEl.textContent = current && current.retry ? 'Once more' : cfg.endless ? right + ' right' : Math.min(asked, cfg.count) + ' of ' + cfg.count;
        clockFill.style.transform = 'scaleX(' + (cfg.endless ? 0 : Math.min(1, seen / cfg.count)) + ')';
      }
      function now() { return paused ? pausedAt : Date.now(); }
      function remaining() {
        if (perItemClock) return Math.max(0, itemStart + itemWindow - now());
        return endAt ? Math.max(0, endAt - now()) : 0;
      }
      function total() { return perItemClock ? (itemWindow || 1) : (cfg.duration || 1); }
      function tick() {
        if (ended || counted) return;
        var left = remaining();
        clockFill.style.transform = 'scaleX(' + Math.max(0, Math.min(1, left / total())) + ')';
        if (perItemClock) {
          secsEl.textContent = runLen + ' ✓';
          clock.dataset.urgent = left < 3000 ? '1' : '';
        } else {
          secsEl.textContent = Math.ceil(left / 1000);
          clock.dataset.urgent = left <= 10000 ? '1' : '';
          shell.dataset.urgent = left <= 10000 ? '1' : '';
          if (ghost) {                                             // racing the record
            var g = ghostAt(cfg.duration - left);
            if (g != null) {
              var d = score - g;
              pbEl.textContent = (cfg.ghostName ? cfg.ghostName + ' ' : '') + (d >= 0 ? '▲ +' : '▼ ') + GS.fmt(Math.abs(d));
              pbEl.dataset.race = d >= 0 ? 'ahead' : 'behind';
            }
          }
        }
        if (left <= 0 && !paused) {
          if (perItemClock) { if (!resolved) resolve('wrong', true); }
          else { finish(); return; }
        }
        raf = requestAnimationFrame(tick);
      }
      function anyHold() { return holds.fb || holds.vis || holds.kbd; }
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
      /* Against the clock only: hidden, the clock stops; back again, a 3-2-1 over the question. */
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
      if (cfg.duration && !cfg.noAutoPause) document.addEventListener('visibilitychange', onVisibility);

      function stop() {
        ended = true;
        clearResume();
        document.removeEventListener('visibilitychange', onVisibility);
        if (vv && vv.removeEventListener) vv.removeEventListener('resize', fit);
        if (raf) cancelAnimationFrame(raf);
        if (window.Speak && window.Speak.stop) window.Speak.stop();
        document.removeEventListener('keydown', onKey);
      }

      // ---- points: only against the clock ------------------------------------------
      function tweenScore() {
        if (cfg.duration) curve.push({ t: cfg.duration - remaining(), s: score });
        var from = shownScore, to = score, t0 = Date.now(), dur = 420;
        (function step() {
          var p = Math.min(1, (Date.now() - t0) / dur);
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
      function setBand(b) { band.textContent = b || ''; band.dataset.band = b || ''; }
      function setCombo(n) {
        combo = n;
        bestCombo = Math.max(bestCombo, n);
        comboPill.hidden = counted || n < 2 || !!cfg.award;
        comboPill.textContent = '×' + (1 + Math.min(n, 10) * 0.1).toFixed(1);
        comboPill.dataset.hot = n >= 5 ? '1' : '';
      }

      // ---- the memory and the error log ------------------------------------------------
      function writeBack(item, result, unsure) {
        if (item.id) touched[item.id] = 1;
        if (result === 'good' && !item.retry) goods.push(item);
        if (result === 'good' || result === 'near') {
          if (item.id && S) {
            /* Looked at before enrol: a typed right answer on an item never met is permanently learnt (srs.js, rule
             * a); a tapped one never is. Seconds after the answer was shown, nothing is. */
            var fresh = !S.isEnrolled(item.id);
            S.enrol(item.id);
            S.grade(item.id, true, { typed: item.play === 'type' && result === 'good', fresh: fresh });
            if (fresh && isPair(item) && !item.retry) gotNew.push(item.answer);
          }
          if (!item.retry && !replay && window.ErrorLog && window.ErrorLog.credit) {
            window.ErrorLog.credit({ id: item.id || null, kind: item.kind, front: item.prompt || item[F] || '', back: item.answer });
          }
          return;
        }
        if (item.id && S) {
          S.enrol(item.id);
          item.before = JSON.stringify(S.state(item.id));            // Keep mine takes the lapse back
          S.grade(item.id, false, { unsure: !!unsure });
        }
        if (window.ErrorLog && !item.retry && !replay) {
          var rec = { id: item.id || null, front: item.prompt || item[F] || '', back: item.answer, kind: item.kind, source: 'game',
            topic: item.topic || null, reviewable: false, options: item.options || null, cefr: item.cefr || null };
          if (isPair(item) || item.kind === 'verb') { rec[F] = item[F] || item.answer; rec.en = item.en || item.prompt; }
          window.ErrorLog.record(rec);
        }
      }

      // ---- the loop ----------------------------------------------------------
      function keyOf(it) { return it.key || (it.prompt || '') + '|' + (it[F] || it.answer || '') + '|' + (it.variety || '') + (it.hear ? 'h' : ''); }
      function dealOpts() {
        var o = A.opts ? A.opts(cfg) : {};
        o.done = calm ? doneKeys : null; o.grind = grindState; o.count = cfg.count || 0; o.gkind = cfg.kind; o.flow = flow;
        return o;
      }
      function nextItem() {
        if (ended) return;
        if (counted && seen >= cfg.count && !again.length) { finish(); return; }
        clear(fbHost); clear(foot);
        live.textContent = '';
        lastTyped = ''; lastPick = null;
        shell.dataset.state = 'play';
        if (replay) {
          if (!replay.length) { finish(); return; }
          var rp = copy(replay.shift());
          delete rp.retry;
          if (rp.options) rp.options = GC.shuffle(rp.options.slice());
          show(rp);
          return;
        }
        // two misses in a row: something already seen in this round, when it is not the one just missed
        if (again.length && (again[0].at <= dealt || seen >= cfg.count || (flow.miss >= 2 && again[0].at < dealt + 3))) { askAgain(); return; }
        var revisit = null;
        /* Some questions are drawn from the learner's own misses: in a calm round the fifth and the tenth (in the mix
         * the tenth alone), against the clock one in four. Words and phrases deal their misses themselves. */
        function revisitNow() {
          if (!calm) return seen > 0 && seen % 4 === 3;
          return cfg.kind === A.mix ? seen % 10 === 9 : seen % 5 === 4;
        }
        var grinds = cfg.kind === A.words || cfg.kind === A.phrases;
        var fixed = cfg.deck || cfg.topic;
        var picked = (cfg.tenses && cfg.tenses.length) || (cfg.topics && cfg.topics.length) || (cfg.tags && cfg.tags.length);       // a topic chosen is what comes
        if (!picked && !fixed && !cfg.draw && !grinds && !cfg.vf && !cfg.irr && !(cfg.vfilter) && revisitNow() && GI.missDeck) {
          var deck = GI.missDeck(cfg.kind, 20, cfg.tile);
          for (var d = 0; d < 6 && deck.length; d++) {
            var cand = GI.deckItem(deck, rng, { tapFirst: cfg.tapFirst });
            if (cand && !usedPrompts[keyOf(cand)] && !full(dealOpts(), cand.tk || cand.topic)) { revisit = cand; break; }
          }
        }
        var item = revisit, fallback = null;
        if (!item && calm && !fixed && !grinds) {
          while (!item && follow.length && follow[0].at <= dealt) {
            var f = GI.followUp(follow.shift().item, rng, dealOpts());
            if (f && !usedPrompts[keyOf(f)]) item = f;
          }
          var sl = !item && GI.slotItem ? GI.slotItem(seen % 10 + 1, cfg.kind, rng, dealOpts()) : null;
          if (sl && !usedPrompts[keyOf(sl)]) item = sl;
        }
        for (var i = 0; !item && i < 8; i++) {
          var got = cfg.draw ? cfg.draw(rng)
                  : cfg.deck ? GI.deckItem(cfg.deck, rng, { tapFirst: cfg.tapFirst })
                  : cfg.topic && GI.weakItem ? GI.weakItem(cfg.topic, rung, rng)
                  : GI.next(cfg.kind, rung, rng, dealOpts());
          if (!got) continue;
          if (!calm || !doneKeys[doneKey(got.prompt, got.answer)]) fallback = got;       // a calm round never asks the same again outside the retry
          if (!usedPrompts[keyOf(got)]) { item = got; break; }
        }
        item = item || fallback;
        if (!item && cfg.endless && !again.length && seen > wrapped) {      // everything has been asked: round again
          wrapped = seen; usedPrompts = {}; doneKeys = {}; grindState.used = {};
          nextItem();
          return;
        }
        if (!item) { if (again.length) askAgain(); else finish(); return; }
        usedPrompts[keyOf(item)] = 1;
        show(item);
      }

      function resolve(result, timedOut, unsure) {
        if (resolved || ended || holds.vis) return;
        var item = current;
        resolved = true;
        /* A self-marked item (Speak, "say it"): the learner's own verdict. It scores nothing, never touches the memory or
         * the error log, and goes straight on; cfg.onResolve still hears of it. */
        if (item.self) {
          seen++;
          if (result !== 'wrong') right++;
          if (cfg.onResolve) cfg.onResolve(item, result);
          setTimeout(function () { if (!ended) nextItem(); }, 0);
          return;
        }
        var ms = Date.now() - itemStart;
        comboBefore = combo; rungBefore = rung;
        if (item.retry) {                    // the second try: graded, but no place in the count
          GS.sfx(result === 'wrong' ? 'wrong' : result, 0);
          writeBack(item, result, timedOut || unsure);
          showFeedback(item, result, timedOut, unsure, nextItem);
          return;
        }
        seen++;
        if (result === 'wrong') {
          GS.sfx('wrong');
          setCombo(0);
          misses.push(item);
          runLen = 0;
          flow.miss++; flow.run = 0; flow.band = item.cefr ? GC.bandIndex(item.cefr) : null;
          if (lives) { livesLeft--; drawLives(); }
        } else {
          right++;
          if (item.cefr && (!hardest || GC.bandIndex(item.cefr) > GC.bandIndex(hardest))) hardest = item.cefr;
          runLen++;
          bestRun = Math.max(bestRun, runLen);
          flow.run++; flow.miss = 0;
          if (counted && !cfg.award) GS.sfx(result, 0);
          else {
            var a = cfg.award ? cfg.award(item, result, ms, combo) : GS.award(item, result, ms, combo);
            score += a.points;
            if (result === 'good') setCombo(combo + 1);
            tweenScore();
            if (timed) pop('+' + GS.fmt(a.points) + (a.tags.length ? '  ' + a.tags.join(' ') : ''), result === 'near' ? 'near' : 'good');
            if (timed && !recordHit && pb && score > pb) {
              recordHit = true;
              shell.dataset.record = '1';
              pop(cfg.recordText || 'New record!', 'record');
              GS.sfx('record');
            } else GS.sfx(result, combo);
          }
        }
        writeBack(item, result, timedOut || unsure);
        if (result === 'wrong') queueAgain(item);
        if (window.Voice && window.Voice.afterAnswer) window.Voice.afterAnswer(item);
        if (X && item.say && X.api() && X.api().autoplay) X.api().autoplay(item.say.t, item.say.v);
        if (cfg.onResolve) cfg.onResolve(item, result);
        rung = GS.nextRung(rung, result, rungCap, item.play);
        if (flow.miss === 0 && flow.run < 3) rung = Math.min(rung, Math.max(rungBefore, GS.startRung()));
        showFeedback(item, result, timedOut, unsure, lives && livesLeft <= 0 && result === 'wrong' ? finish : nextItem);
      }

      /* What differs between the learner's line and the real one: the longest common run of words. */
      function alignWords(a, b) {
        var m = a.length, n = b.length, L = [], i, j;
        for (i = 0; i <= m; i++) { L.push([]); for (j = 0; j <= n; j++) L[i].push(0); }
        for (i = m - 1; i >= 0; i--) {
          for (j = n - 1; j >= 0; j--) L[i][j] = a[i].k === b[j].k ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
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
      function keyed(text) {
        return String(text || '').trim().split(/\s+/).filter(Boolean).map(function (word) {
          return { w: word, k: (GI.words ? GI.words(word)[0] : null) || word.toLowerCase() };
        });
      }
      function diffLine(cls, label, text, against) {
        var row = el('div', 'g-fb-line ' + cls);
        row.appendChild(el('span', 'g-fb-label', label));
        var body = foreign('span', 'g-fb-words');
        alignWords(keyed(text), keyed(against)).forEach(function (t, i) {
          if (i) body.appendChild(document.createTextNode(' '));
          var node = X ? X.node(t.w) : document.createTextNode(t.w);
          if (t.same) body.appendChild(node);
          else { var d = el('span', 'g-diff'); d.appendChild(node); body.appendChild(d); }
        });
        row.appendChild(body);
        return row;
      }
      function badgeEl(v) {
        var b = el('span', 'g-badge', (X && X.variety && X.variety[v]) || v);
        b.dataset.v = v;
        return b;
      }
      function othersEl(item) {
        var wrap = el('div', 'g-others');
        item.others.forEach(function (o) {
          var r = el('div', 'g-other');
          r.appendChild(badgeEl(o.v));
          r.appendChild(X ? X.node(o.text) : foreign('span', null, o.text));
          var sp = X && UI.speaker(o.text, o.v);
          if (sp) r.appendChild(sp);
          wrap.appendChild(r);
        });
        return wrap;
      }
      /* The answer, in its sentence when it has one. Returns { node, said } (said: for a screen reader). */
      function answerNode(item) {
        var isScript = X && !item.ansLatin && !item.latin;
        var head = item.kind === 'listen' && item[F] ? item[F] : item.reveal && item.play === 'build' ? item.reveal : item.answer;
        var span = el('div', 'g-fb-answer');
        var w = item.fixed ? null : (X ? item[X.pFlag] : !isPair(item)) ? whole(item.prompt, item.answer) : null;
        if (item.fixed) { head = item.fixed; w = null; }
        if (w) {
          var s = foreign('span', 'g-fb-sent');
          [w[0], w[1], w[2]].forEach(function (t, i) {
            if (!t) return;
            var n = X ? X.node(t) : document.createTextNode(t);
            if (i === 1) { var b = el('b', 'g-fb-key'); b.appendChild(n); s.appendChild(b); }
            else s.appendChild(n);
          });
          span.appendChild(s);
          head = w.join('');
        } else if (isScript) span.appendChild(X.node(head, 'big'));
        else if (item.ansLatin || item.latin) span.appendChild(el('span', 'g-fb-sent', head));
        else span.appendChild(foreign('span', 'g-fb-sent', head));
        var sp = null;
        if (X) sp = item.say && UI.speaker(item.say.t, item.say.v);
        else if (window.Voice && window.Voice.wants && window.Voice.wants(item) && (!A.voiceOnly || window.Voice.has(item.answer))) sp = window.Voice.button(item.answer);
        else if (window.Speak && item[F] && window.Speak.available && window.Speak.available()) sp = window.Speak.button(item[F]);
        if (sp) span.appendChild(sp);
        if (item.trAnswer) { span.appendChild(el('br')); span.appendChild(UI.tr(item.trAnswer)); }
        return { node: span, said: head };
      }
      function noteNode(text, cls) { return native(el('div', 'g-fb-note' + (cls ? ' ' + cls : '')), text); }

      /* Kept (Keep mine): the miss is taken back without a right: the record as it was, due tomorrow at the latest; out of the
       * round's misses, its relearning and the mistakes list. */
      function keepIt(item) {
        if (item.id && S && S.restore && item.before) {
          var rec = JSON.parse(item.before), td = S.today ? S.today() : null;
          if (rec && td != null && rec.due > td + 1) {
            if (rec.fs && rec.fs.due) rec.fs.due -= (rec.due - td - 1) * 864e5;
            rec.due = td + 1;
          }
          S.restore(item.id, rec);
        }
        var EL = window.ErrorLog;
        if (EL && EL.remove) EL.remove(EL.keyFor ? EL.keyFor({ id: item.id || null, kind: item.kind, front: item.prompt || item[F] || '', back: item.answer }) : item.id);
        again = again.filter(function (x) { return x.item.id !== item.id; });
        follow = follow.filter(function (x) { return x.item !== item; });
        misses = misses.filter(function (x) { return x !== item; });
        combo = comboBefore; rung = rungBefore;
        flow.miss = 0;
      }

      /* The panel after an answer. Against the clock a right answer needs none. */
      function showFeedback(item, result, timedOut, unsure, then) {
        shell.dataset.state = result;
        if (timed && result === 'good') { setTimeout(function () { if (!ended) then(); }, 170); return; }      // against the clock a right answer moves on, note or not

        pause();
        clear(fbHost); clear(foot);
        var typedIt = lastTyped && lastTyped.trim() && item.play === 'type';
        var builtIt = lastTyped && lastTyped.trim() && item.play === 'build';
        var box = el('div', 'g-correct' + (result === 'good' ? ' is-right' : ''));
        var verdict = result === 'good' ? 'Right' : result === 'near' ? A.near || 'Almost: check the spelling'
                    : timedOut ? 'Time is up' : unsure ? 'Here it is' : 'Not this time';
        box.appendChild(el('div', 'g-fb-verdict', (result === 'good' ? '✓ ' : result === 'near' ? '≈ ' : unsure ? '' : '✗ ') + verdict));
        if (item.hearText) box.appendChild(noteNode(item.hearText));
        var ans = answerNode(item);
        box.appendChild(ans.node);
        if (result !== 'good' && typedIt && !item.ansLatin) box.appendChild(diffLine('is-typed', 'you wrote', lastTyped, item.answer));
        if (result === 'wrong' && builtIt) box.appendChild(diffLine('is-typed', 'you built', lastTyped, item.reveal || item.answer));
        if (result === 'near' && X && X.slip && lastTyped) { var sl = X.slip(lastTyped, item.answer); if (sl) box.appendChild(noteNode(sl)); }
        var english = item.peek || (isPair(item) ? item.en || item.prompt : (item.en || (item.sub && !item.subIsTense ? item.sub : null)));
        if (item.kind === 'listen') english = item.gloss || english;
        if (english) box.appendChild(noteNode(english, 'g-fb-en'));
        var why = item.note || (item.reveal && item.reveal !== ans.said && item.play !== 'build' ? item.reveal : null);
        if (item.kind === 'listen' && item.note) why = item.note;
        /* a note that does not speak of what was typed is not shown: a plain answer line after a miss, nothing after a slip */
        var unfit = result !== 'good' && typedIt && why && why === item.note && !noteFits(item.note, lastTyped, item.answer);
        if (unfit) why = result === 'wrong' ? 'The answer is ' + String(item.answer).replace(/[.!?]+$/, '') + '.' : null;
        var whyEl = null;
        if (why) { whyEl = noteNode(why, 'g-fb-why'); box.appendChild(whyEl); }
        if (item.noteAlt && whyEl && !unfit) {
          var alt = el('button', 'g-peek', item.noteAltLabel || 'in English'), showing = 0, texts = [why, item.noteAlt];
          alt.type = 'button';
          alt.addEventListener('click', function () {
            showing = 1 - showing;
            clear(whyEl); native(whyEl, texts[showing]);
            alt.textContent = showing ? 'back' : (item.noteAltLabel || 'in English');
          });
          box.appendChild(alt);
        }
        if (item.others && item.others.length) box.appendChild(othersEl(item));
        /* item.optMean { option: what it means }: a wrong option picked is said in words */
        if (result === 'wrong' && lastPick != null && lastPick !== item.answer && item.optMean && item.optMean[lastPick]) box.appendChild(noteNode(item.optMean[lastPick], 'g-fb-picked'));
        /* A.fbExtra(item, result): the app's own node under the answer (a card to read), or null */
        if (A.fbExtra) { var fx = A.fbExtra(item, result); if (fx) box.appendChild(fx); }
        fbHost.appendChild(box);

        /* "Keep mine", the desk's rule: only on a typed phrase of two words or more that the app said no to, where nothing is known
         * to be wrong (no spelling slip, not a word of the list that means something else; GI.keepOk, where the app has one, also
         * wants every word one of the language). Kept is not marked: not right, not wrong, not among the misses, and it comes back
         * tomorrow. What was typed is never taken as right later on. */
        var nWords = function (t) { return String(t || '').trim().split(/\s+/).filter(Boolean).length; };
        if (A.keep && isPair(item) && typedIt && result === 'wrong' && !timedOut && !item.retry && item.prompt && nWords(item.answer) >= 2 && nWords(lastTyped) >= 2 &&
            !(GI.otherWord && GI.otherWord(item, lastTyped)) && (!GI.keepOk || GI.keepOk(item, lastTyped.trim()))) {
          var keepRow = el('div', 'g-keep');
          var mine = el('button', 'g-mine', 'Keep mine');
          mine.type = 'button';
          keepRow.appendChild(mine);
          keepRow.appendChild(el('div', 'g-keep-say', 'Keep your wording. It is not marked; it comes back tomorrow.'));
          mine.addEventListener('click', function () {
            keepIt(item);
            clear(box);
            box.appendChild(el('div', 'g-fb-verdict', 'Kept, not marked'));
            box.appendChild(foreign('div', 'g-fb-answer', lastTyped.trim()));
            box.appendChild(noteNode('One good version: ' + item.answer));
            box.appendChild(noteNode('It comes back tomorrow.'));
            if (live) live.textContent = 'Kept, not marked. One good version: ' + item.answer + '. It comes back tomorrow.';
            shell.dataset.state = 'near';
          });
          box.appendChild(keepRow);
        }

        var go = el('button', 'g-continue', 'Next');
        go.type = 'button';
        keepKeyboard(go);
        foot.appendChild(go);
        var t = timed && result !== 'wrong' ? setTimeout(done, result === 'near' ? 1800 : 2600) : null, gone = false;
        function done() {
          if (gone) return;
          gone = true;
          clearTimeout(t);
          if (ended) return;
          pendingContinue = null;
          resume();
          then();
        }
        go.addEventListener('click', done);
        var dot = function (s) { s = String(s); return s && !/[.!?…؟]$/.test(s) ? s + '. ' : s + ' '; };
        live.textContent = dot(verdict) + (result === 'good' ? '' : 'Answer: ') + dot(ans.said) + (english ? dot(english) : '') + (why || '');
        // the keyboard stays up in typed questions; everywhere else Next has the focus, so it is also read out
        if (typeHost.hidden) setTimeout(function () { if (!gone && !ended) { try { go.focus({ preventScroll: true }); } catch (e) { try { go.focus(); } catch (e2) {} } } }, 0);
        try { if (box.scrollIntoView) box.scrollIntoView({ block: 'nearest' }); } catch (e) {}
        /* Armed on the next tick: the Enter that gave the answer must not also dismiss it. */
        setTimeout(function () { if (!ended && !gone) pendingContinue = done; }, 0);
      }

      // ---- the ways of answering ---------------------------------------------
      function renderItem(item) {
        toTop();
        clear(itemHost); clear(foot);
        if (item.retry) itemHost.appendChild(el('div', 'g-sub shown g-once', 'Once more'));
        pendingContinue = null;
        if (item.kind === 'listen') return renderListen(item);
        if (item.play !== 'type' || item.find) hideTypeBox();
        if (item.find) return renderFix(item);
        if (item.play === 'choose') return renderChoose(item);
        if (item.play === 'build') return item.tiles ? renderTiles(item) : renderBuild(item);
        if (item.play === 'say') return renderSay(item);
        renderType(item);
      }
      // a question that is tapped has the focus, so that a screen reader reads it; a typed one leaves it in the box
      function ask(item, cls) {
        var p = promptEl(item, cls);
        p.setAttribute('tabindex', '-1');
        itemHost.appendChild(p);
        var sub = subEl(item);
        if (sub) itemHost.appendChild(sub);
        if (typeHost.hidden) { try { p.focus({ preventScroll: true }); } catch (e) { /* no focus in tests */ } }
        return p;
      }
      function listenButton(say) {
        var b = el('button', 'spk big');
        b.type = 'button';
        b.appendChild(icon());
        b.setAttribute('aria-label', 'Hear it');
        b.addEventListener('click', function () { if (X.api() && X.api().play) X.api().play(say.t, say.v); });
        return b;
      }
      /* A trailing bracket in the English ("the friend (f)") is a note of the data's, not something to write: it is
       * set apart. So is the cue that stands in brackets after a gap. A gap is one unit and never breaks in two. */
      function promptEl(item, cls) {
        var p = el('div', 'g-prompt' + (cls ? ' ' + cls : ''));
        var text = item.prompt || '';
        function gaps(str, draw) {
          str.split('＿＿＿').forEach(function (part, i) {
            if (i) p.appendChild(el('span', 'g-gap', '＿＿＿'));
            if (part) p.appendChild(draw(part));
          });
        }
        function speaker() { var s = X && item.promptSay && UI.speaker(item.promptSay.t, item.promptSay.v); if (s) p.appendChild(s); }
        if (text.length > 60) p.classList.add('long');
        if (item.hear) {
          p.classList.add('hear');
          p.appendChild(listenButton(item.promptSay));
          p.appendChild(el('span', 'g-prompt-note', item.hearLabel || 'Listen, then pick the word'));
          return p;
        }
        if (X && item[X.pFlag]) {
          p.classList.add(X.promptCls);
          p.setAttribute('lang', A.lang);
          if (A.dir) p.setAttribute('dir', A.dir);
          if (item.pBig) p.classList.add('ru-big');
          if (item.pItalic) p.classList.add('ru-italic');
          gaps(text, function (part) { return X.text(part, item.level, null); });
          speaker();
          return p;
        }
        if (item.pBig) {
          p.classList.add('big-prompt');
          p.appendChild(el('span', 'g-bigtext', text));
          if (item.pSub) p.appendChild(UI.tr(item.pSub, 'block'));
          speaker();
          return p;
        }
        if (!isPair(item) && text.indexOf('＿＿＿') !== -1) p.setAttribute('lang', A.lang);
        function words(part) { return X && UI.mixed ? UI.mixed(el('span'), part) : el('span', null, part); }
        var c = UI.cueOf ? UI.cueOf(text) : { q: text, cue: '' };
        var m = c.cue ? null : /^(.*?)\s*\(([^()]*)\)\s*([.!?]?)$/.exec(text);
        function note(t, k) { var n = el('span', 'g-prompt-note' + (k || ''), t); if (A.cueLang) n.setAttribute('lang', A.cueLang); p.appendChild(n); }
        if (c.cue) { gaps(c.q, words); note(c.cue, ' g-cue'); }
        else if (m && m[1].length > 3) { gaps(m[1] + m[3], words); note(m[2]); }
        else gaps(text, words);
        if (item.variety) p.appendChild(badgeEl(item.variety));
        if (item.pSub) p.appendChild(UI.tr(item.pSub, 'block'));
        speaker();
        return p;
      }
      /* The tense or the cue under a sentence, and its English: withheld (the sentence has to decide), one tap away. */
      function subEl(item) {
        if (!item.sub && !item.peek && !item.cue) return null;
        var box = el('div', 'g-sub' + (item.sub ? ' shown' : ''));
        if (item.sub) box.appendChild(native(el('span', 'g-sub-t'), item.sub));
        if (item.cue) box.appendChild(native(el('div', 'g-cue'), item.cue));
        if (item.peek && item.peek !== item.sub && item.easy) box.appendChild(native(el('div', 'g-sub-en'), item.peek));      // the very start: the English stands there
        else if (item.peek && item.peek !== item.sub) {
          var b = el('button', 'g-peek', 'English');
          b.type = 'button';
          b.addEventListener('click', function () { clear(b); native(b, item.peek); b.classList.add('shown'); });
          box.appendChild(b);
        }
        return box;
      }
      function optionButton(item, o) {
        var b = el('button', 'g-opt');
        b.type = 'button';
        b._val = o;
        if (X && item.optScript && item.optScript[o]) {
          b.classList.add('has-sp');
          b.appendChild(X.node(item.optScript[o], X.spCls));
          b.appendChild(el('span', 'sp-tr', o));
        } else if (X && item[X.oFlag]) {
          b.classList.add(X.optCls);
          if (item.optBig) b.classList.add('big');
          b.appendChild(X.text(o, item.level, item.helps && item.helps[o], item.optBig ? 'big' : null));
          if (item.optTr && item.optTr[o]) b.appendChild(UI.tr(item.optTr[o], 'block'));
        } else {
          b.textContent = o;
          if (!X && !item.optEn) b.setAttribute('lang', A.lang);
        }
        return b;
      }
      function optionList(item) {
        var opts = el('div', 'g-options');
        if (item.kind) opts.classList.add('k-' + item.kind);
        if (item.optBig) opts.classList.add('big');
        item.options.forEach(function (o) {
          var b = optionButton(item, o);
          b.addEventListener('click', function () {
            if (resolved) return;
            var ok = o === item.answer;
            lastPick = o;
            b.classList.add(ok ? 'right' : 'wrong');
            b.setAttribute('aria-label', (ok ? 'right: ' : 'you picked: ') + o);
            if (!ok) Array.prototype.forEach.call(opts.children, function (c) { if (c._val === item.answer) c.classList.add('right'); });
            resolve(ok ? 'good' : 'wrong');
          });
          opts.appendChild(b);
        });
        return opts;
      }
      function renderChoose(item) {
        ask(item);
        itemHost.appendChild(optionList(item));
        if ((item.hear || item.playPrompt) && item.promptSay && X && X.api() && X.api().play) X.api().play(item.promptSay.t, item.promptSay.v);
      }

      /* Find the mistake, then fix it. Every word of the sentence is a button. A tap on the wrong chunk opens the
       * replacements (or the typing box, once the item is known); a tap anywhere else is the miss. */
      function renderFix(item) {
        var words = item.prompt.split(/\s+/), at = item.find.at, n = item.find.bad.split(/\s+/).length, found = false;
        var q = el('div', 'g-fix-ask', 'Where is the mistake? Tap it.');
        var row = foreign('div', 'g-fix');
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
          row.appendChild(b);
          return b;
        });
        function mark(cls) { toks.forEach(function (b, i) { if (i >= at && i < at + n) b.classList.add(cls); }); }
        itemHost.appendChild(q);
        itemHost.appendChild(row);
        var sub = subEl(item);
        if (sub) itemHost.appendChild(sub);
        function step2() {
          mark('found');
          toks.forEach(function (b) { b.disabled = true; });
          q.textContent = 'Now put it right.';
          if (item.play === 'type') { showTypeBox(); return; }
          itemHost.appendChild(optionList(item));
        }
      }

      /* Speak, "say it": the English, then Listen shows the sound and the script, and the learner marks themselves. */
      function renderSay(item) {
        ask(item);
        itemHost.appendChild(el('div', 'g-sub', 'Say it out loud, then listen'));
        var box = el('div', 'g-say'), cardHost = el('div', 'g-say-slot');
        var listen = el('button', 'arc-btn on g-say-listen', 'Listen');
        listen.type = 'button';
        var marks = el('div', 'g-fb-actions g-say-marks');
        marks.hidden = true;
        var got = el('button', 'g-continue', 'Got it'), not = el('button', 'g-peek', 'Not yet');
        got.type = 'button'; not.type = 'button';
        got.addEventListener('click', function () { if (!resolved) resolve('good'); });
        not.addEventListener('click', function () { if (!resolved) resolve('wrong'); });
        marks.appendChild(not); marks.appendChild(got);
        listen.addEventListener('click', function () {
          if (item.say && X.api() && X.api().play) X.api().play(item.say.t, item.say.v);
          if (cardHost.firstChild) return;
          var card = el('div', 'g-say-card');
          card.appendChild(el('div', 'g-say-tr', item.trAnswer || ''));
          if (item[F]) card.appendChild(X.node(X.sayText(item), X.spCls));
          card.appendChild(el('div', 'g-say-en', item.en || item.prompt));
          cardHost.appendChild(card);
          marks.hidden = false;
        });
        box.appendChild(listen); box.appendChild(cardHost); box.appendChild(marks);
        itemHost.appendChild(box);
      }

      /* Listening (Juegos): the sentence is spoken, as often as you like. */
      function renderListen(item) {
        var wrap = el('div', 'g-listen'), speaker = el('button', 'g-speaker');
        speaker.type = 'button';
        speaker.appendChild(icon());
        speaker.setAttribute('aria-label', 'Hear it again');
        function say() { if (window.Speak) window.Speak.speak(item[F], { rate: item.rate }); }
        speaker.addEventListener('click', function () { if (!resolved) say(); });
        wrap.appendChild(speaker);
        wrap.appendChild(el('span', 'g-listen-hint', 'Tap to hear it again'));
        itemHost.appendChild(wrap);
        if (item.play === 'choose') { hideTypeBox(); item.optEn = true; itemHost.appendChild(optionList(item)); }
        else showTypeBox('Write what you hear');
        setTimeout(say, 120);
      }

      /* Resolves the moment it is right, no Enter. The listeners are on the shared input above. */
      function renderType(item) {
        typeHost.hidden = false;
        ask(item);
        showTypeBox();
        if (X && X.kbd) kbdGuide();
      }
      function showTypeBox(label) {
        typeInput.setAttribute('aria-label', label || 'Your answer, in ' + A.name);
        typeInput.value = '';
        typeInput.classList.remove('right', 'wrong');
        typeInput.disabled = false;
        typeHost.hidden = false;
        clear(foot);
        foot.appendChild(checkBtn);
        paintCheck();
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
      /* Once, before the first typed question ever: how to add the keyboard. */
      function kbdGuide() {
        var K = X.kbd, f = null;
        try { f = JSON.parse(localStorage.getItem(K.key)); } catch (e) {}
        if (f === 'done' || f === true || (f && f.done)) return;
        var td = S ? S.today() : 0;
        if (f && f.later != null && f.later >= td) return;
        if (shell.querySelector && shell.querySelector('.g-kbd')) return;
        var sheet = el('div', 'g-kbd');
        sheet.appendChild(el('b', null, K.title));
        sheet.appendChild(el('p', null, K.text));
        var row = el('div', 'g-fb-actions');
        function close(val) {
          try { localStorage.setItem(K.key, JSON.stringify(val)); } catch (e) {}
          if (sheet.parentNode) sheet.parentNode.removeChild(sheet);
          resume('kbd');
        }
        var done = el('button', 'g-continue', 'Done'), later = el('button', 'g-peek', 'Remind me later');
        done.type = 'button'; later.type = 'button';
        done.addEventListener('click', function () { close('done'); });
        later.addEventListener('click', function () { close({ later: td }); });
        row.appendChild(done); row.appendChild(later);
        sheet.appendChild(row);
        pause('kbd');
        shell.appendChild(sheet);
      }

      /* Words as chips, tapped in order. A used chip keeps its place, so the others never move under the thumb. */
      function renderBuild(item) {
        ask(item, 'build');
        var lineEl = el('div', 'g-build'), bank = el('div', 'g-bank'), latin = item.latin || !X;
        if (A.dir) { lineEl.setAttribute('dir', item.latin ? 'ltr' : A.dir); bank.setAttribute('dir', item.latin ? 'ltr' : A.dir); }
        if (!item.latin) { lineEl.setAttribute('lang', A.lang); bank.setAttribute('lang', A.lang); }
        var built = [];
        function chipNode(w, cls) {
          var c = el('button', cls);
          c.type = 'button';
          if (latin) c.textContent = w; else c.appendChild(X.text(w, item.level, null));
          c._word = w;
          return c;
        }
        var chips = GC.shuffle(item.words.slice()).map(function (w, idx) {
          var c = chipNode(w, 'g-chip');
          c.addEventListener('click', function () {
            if (resolved || built.indexOf(idx) !== -1) return;
            reserve();
            built.push(idx); draw();
            if (built.length === item.words.length) {
              var said = built.map(function (i) { return chips[i]._word; }).join(' ');
              var r = X && !item.latin ? GI.grade(item, said) : said === item.answer ? 'good' : 'wrong';
              lastTyped = said;                 // so the correction can show it
              lineEl.classList.add(r === 'wrong' ? 'wrong' : 'right');
              resolve(r === 'wrong' ? 'wrong' : 'good');
            }
          });
          bank.appendChild(c);
          return c;
        });
        function draw() {
          clear(lineEl);
          built.forEach(function (idx, pos) {
            var c = chipNode(chips[idx]._word, 'g-chip chosen');
            c.addEventListener('click', function () { if (resolved) return; built.splice(pos, 1); draw(); });
            lineEl.appendChild(c);
          });
          if (!built.length) lineEl.appendChild(el('span', 'g-build-hint', A.dir && !item.latin ? 'tap the words in order, from the right' : 'tap the words in order'));
          chips.forEach(function (c, idx) {
            var used = built.indexOf(idx) !== -1;
            c.classList.toggle('used', used);
            c.disabled = used;
          });
        }
        draw();
        itemHost.appendChild(lineEl);
        itemHost.appendChild(bank);
        /* The bank's height is what the full line will need: reserved, so the bank never slides down while you build. */
        var reserved = false;
        function reserve() {
          if (reserved) return;
          var h = bank.offsetHeight;
          if (!h) return;
          reserved = true;
          lineEl.style.minHeight = (h + 26) + 'px';
        }
        reserve();
        if (!reserved && window.requestAnimationFrame) requestAnimationFrame(reserve);
      }
      /* Letter tiles tapped in reading order. item.tiles: the word's letters and two decoys, item.target the row. */
      function renderTiles(item) {
        ask(item, 'build');
        var lineEl = el('div', 'g-tilerow'), bank = el('div', 'g-tilebank'), built = [];
        if (A.dir) { lineEl.setAttribute('dir', A.dir); bank.setAttribute('dir', A.dir); }
        var back = el('button', 'g-tile back', '⌫');
        back.type = 'button';
        back.setAttribute('aria-label', 'Take back the last letter');
        var tiles = item.tiles.map(function (ch, idx) {
          var c = el('button', 'g-tile');
          c.type = 'button';
          c._ch = ch;
          c.appendChild(X.node(ch, 'tile-ch'));
          c.addEventListener('click', function () {
            if (resolved || built.indexOf(idx) !== -1) return;
            built.push(idx); draw();
            if (built.length === item.target.length) {
              var said = built.map(function (i) { return tiles[i]._ch; }).join(''), ok = said === item.target;
              lastTyped = said;
              lineEl.classList.add(ok ? 'right' : 'wrong');
              resolve(ok ? 'good' : 'wrong');
            }
          });
          bank.appendChild(c);
          return c;
        });
        back.addEventListener('click', function () { if (resolved || !built.length) return; built.pop(); draw(); });
        bank.appendChild(back);
        function draw() {
          clear(lineEl);
          built.forEach(function (idx) { lineEl.appendChild(el('span', 'g-slot', null)).appendChild(X.node(tiles[idx]._ch, 'tile-ch')); });
          if (!built.length) lineEl.appendChild(el('span', 'g-build-hint', A.dir ? 'tap the letters in order, from the right' : 'tap the letters in order'));
          tiles.forEach(function (c, idx) {
            var used = built.indexOf(idx) !== -1;
            c.classList.toggle('used', used);
            c.disabled = used;
          });
          back.disabled = !built.length;
        }
        draw();
        itemHost.appendChild(lineEl);
        itemHost.appendChild(bank);
      }

      /* Enter is always the next thing you want, unless another button or field has the focus. */
      function onKey(e) {
        if (e.key !== 'Enter' || !pendingContinue) return;
        var at = document.activeElement;
        if (at && at !== typeInput && /^(BUTTON|A|INPUT|SELECT|TEXTAREA)$/.test(at.tagName || '')) return;
        if (e.preventDefault) e.preventDefault();
        var f = pendingContinue;
        pendingContinue = null;
        f();
      }
      document.addEventListener('keydown', onKey);

      // ---- the end -----------------------------------------------------------
      function list(title, items, cls) {
        if (!items.length) return null;
        var p = el('div', 'g-over-new' + (cls ? ' ' + cls : ''));
        p.appendChild(el('b', null, title));
        // words in a line, joined by commas; a sentence (a comma of its own, or four words) one to a line, with its stop
        var lines = items.some(function (t) { return /,/.test(t) || String(t).trim().split(/\s+/).length >= 4; });
        if (lines) items.forEach(function (t) { var d = foreign('div', 'g-over-line'); d.appendChild(X ? X.node(String(t)) : document.createTextNode(String(t))); p.appendChild(d); });
        else {
          var s = foreign('span', null);
          items.forEach(function (t, i) { t = String(t).replace(/\.$/, ''); if (i) s.appendChild(document.createTextNode(', ')); s.appendChild(X ? X.node(t) : document.createTextNode(t)); });
          p.appendChild(s);
        }
        return p;
      }
      function finish() {
        if (ended) return;
        stop();
        var res = noRec ? { isPb: false, pb: 0, prevPb: 0, gap: 0, todayBest: 0 } : GS.record(cfg.key, {
          score: counted ? right : score, combo: counted ? 0 : bestCombo, band: hardest, run: bestRun, seen: seen, right: right,
          ms: cfg.duration || (startedAt ? Date.now() - startedAt : 0), curve: curve
        });
        var rated = cfg.award || counted || noRec ? null : GS.rate(cfg.key, score);
        /* A round that answers to somebody else (a pack, a conversation) says so itself. */
        var said = cfg.onFinish && !replay ? cfg.onFinish({ score: score, seen: seen, right: right, curve: curve,
          ms: cfg.duration || (startedAt ? Date.now() - startedAt : 0) }) : null;

        clear(host);
        var over = el('div', 'g-over');
        over.dataset.pb = timed && res.isPb ? '1' : '';
        over.appendChild(el('div', 'g-over-eyebrow', cfg.title));
        if (counted) {
          var sc = el('div', 'g-over-score');
          sc.appendChild(el('span', null, right + ' of ' + seen));
          sc.appendChild(el('span', 'g-over-unit', ' right'));
          over.appendChild(said || sc);
        } else {
          over.appendChild(el('div', 'g-over-score', GS.fmt(score)));
          if (said) over.appendChild(said);
          else if (noRec) over.appendChild(el('div', 'g-over-verdict', 'Practice round, no record'));
          else if (res.isPb) over.appendChild(el('div', 'g-over-verdict pb', res.prevPb ? 'New record! ' + GS.fmt(res.gap) + ' more than before' : 'Your first record'));
          else if (res.pb) over.appendChild(el('div', 'g-over-verdict', GS.fmt(res.gap) + ' short of your record of ' + GS.fmt(res.pb)));
          if (rated) {
            var rEl = el('div', 'g-rating' + (rated.delta > 0 ? ' up' : rated.delta < 0 ? ' down' : ''));
            rEl.appendChild(el('b', null, GS.fmt(rated.after)));
            rEl.appendChild(el('span', 'g-rating-d', rated.first ? 'your starting rating' : rated.delta === 0 ? 'no change'
              : (rated.delta > 0 ? '▴ ' : '▾ ') + Math.abs(rated.delta)));
            over.appendChild(rEl);
          }
          var stats = el('div', 'g-over-stats');
          var stat = function (n, l) {
            var s2 = el('div', 'g-stat');
            s2.appendChild(el('b', null, n)); s2.appendChild(el('span', null, l));
            stats.appendChild(s2);
          };
          stat(right + ' of ' + seen, 'right');
          stat(String(bestRun), 'longest run right');
          if (!cfg.draw && hardest) stat(hardest, 'hardest level right');
          over.appendChild(stats);
        }

        var newOnes = gotNew.filter(function (t, i) { return gotNew.indexOf(t) === i; });
        var nw = list('New today: ', newOnes);
        if (nw) over.appendChild(nw);
        var did = [];
        goods.forEach(function (g) { var t = g.kind === 'listen' && g[F] ? g[F] : g.reveal && g.play === 'build' ? g.reveal : g.answer; if (!g.ansLatin && !g.optEn && did.indexOf(t) === -1 && newOnes.indexOf(t) === -1) did.push(t); });
        var okl = calm || replay ? list('Right: ', did, 'is-right') : null;
        if (okl) over.appendChild(okl);
        if (A.known && !replay) knownLines().forEach(function (t) { over.appendChild(el('p', 'g-over-cover', t)); });
        else if (A.cover && !replay) A.cover(cfg).forEach(function (t) { over.appendChild(el('p', 'g-over-cover', t)); });
        if (A.known && A.cover && !replay) A.cover(cfg, true).forEach(function (t) { over.appendChild(el('p', 'g-over-cover', t)); });
        var back1 = calm || replay ? comesBack() : null;
        if (back1) over.appendChild(el('p', 'g-over-cover g-over-back', back1));

        var acts = el('div', 'g-over-acts');
        var again1 = el('button', 'g-again', cfg.againLabel || (counted ? 'Ten more' : 'Play again'));
        again1.type = 'button';
        again1.addEventListener('click', function () { if (cfg.again) cfg.again(); else { var c2 = copy(cfg); delete c2.replay; if (cfg.replay) c2.count = cfg.baseCount || c2.count; run(host, c2); } });
        if (misses.length) {
          over.appendChild(el('h3', 'g-over-h', 'Look again at these'));
          var ml = el('div', 'g-misses');
          misses.forEach(function (m) {
            var r = el('div', 'g-miss');
            var w = !m.fixed && (X ? m[X.pFlag] : !isPair(m)) ? whole(m.prompt, m.answer) : null;
            var eng = m.peek || (isPair(m) ? m.en || m.prompt : m.en || null);
            var ma = el('div', 'g-miss-a');
            var full = m.fixed || (w ? w.join('') : m.reveal || m.answer);
            if (m.ansLatin || m.latin) ma.textContent = m.reveal || m.answer;
            else if (X) ma.appendChild(X.node(full));
            else { ma.setAttribute('lang', A.lang); if (w) { ma.appendChild(document.createTextNode(w[0])); ma.appendChild(el('b', null, w[1])); ma.appendChild(document.createTextNode(w[2])); } else ma.textContent = full; }
            if (!w && !eng && m.prompt) eng = m.prompt;
            r.appendChild(ma);
            if (eng) r.appendChild(native(el('div', 'g-miss-q'), eng));
            ml.appendChild(r);
          });
          over.appendChild(ml);
          if (!back1) over.appendChild(el('p', 'g-over-note',
            cfg.draw ? 'You can play these again now.'
            : cfg.kind === A.words || cfg.kind === A.phrases ? 'These come first in your next round.'
            : 'These come back in your next rounds.'));
          var re = el('button', 'g-again g-replay', 'Play these again');
          re.type = 'button';
          re.className += ' g-second';
          re.addEventListener('click', function () {
            var c2 = copy(cfg);
            c2.baseCount = cfg.baseCount || cfg.count; c2.replay = misses.slice(); c2.count = misses.length; c2.duration = null; c2.draw = null; c2.lives = 0; c2.sudden = false;
            run(host, c2);
          });
          acts.appendChild(re);
        }
        /* The same again is the big button, always, and it stays in reach at the foot of the screen however long the list above it.
         * Nine or ten right: one step further on (the app says which) comes second.
         * A round that answers to somebody else gives its own next step as said.next { text, on }, and that one leads. */
        var nx = said && said.next ? said.next : !replay && counted && right >= 9 && right >= seen - 1 && hooks.next ? hooks.next(cfg) : null, nextB = null;
        if (nx) {
          var lead = !!(said && said.next);
          nextB = el('button', 'g-again g-next' + (lead ? '' : ' g-second'), nx.text);
          nextB.type = 'button';
          nextB.addEventListener('click', nx.on);
          acts.insertBefore(nextB, acts.firstChild);
          if (lead) again1.className = 'g-again g-second';
        }
        if (nextB && lead) acts.appendChild(again1);
        else { again1.className = 'g-again g-main'; over.appendChild(again1); }

        var rem = weakSpot();
        if (rem) {
          var card = el('div', 'g-rematch');
          card.appendChild(el('p', 'g-rematch-text', rem.label + ': ' + rem.n + ' misses so far.'));
          var go = el('button', 'g-rematch-go', 'Ten questions on it');
          go.type = 'button';
          go.addEventListener('click', function () { hooks.practise(rem.topic, rem.item); });
          card.appendChild(go);
          over.appendChild(card);
        }
        var back = el('button', 'g-back', cfg.backLabel || 'Back');
        back.type = 'button';
        back.addEventListener('click', function () { if (cfg.onExit) cfg.onExit(); });
        acts.appendChild(back);
        over.appendChild(acts);

        host.appendChild(over);
        toTop();
        setTimeout(function () { try { var f = nextB && lead ? nextB : again1; f.focus({ preventScroll: true }); } catch (e) { /* no focus in tests */ } }, 30);
      }
      /* What is known now, of the kinds this round was about: [{ what: 'words', n }] before and after. */
      function knownLines() {
        var now = A.known(cfg), was = {}, out = [];
        before.forEach(function (k) { was[k.what] = k.n; });
        now.forEach(function (k) { k.more = k.n - (was[k.what] || 0); });
        var moved = now.filter(function (k) { return k.more > 0; });
        if (!moved.length) moved = now.slice().sort(function (x, y) { return y.n - x.n; }).slice(0, 1);
        moved.forEach(function (k) { if (k.n) out.push((k.n === 1 ? k.one || k.what : k.what) + ' known: ' + GS.fmt(k.n) + (k.more > 0 ? ', ' + k.more + ' more than before' : '')); });
        return out.map(function (t) { return t.charAt(0).toUpperCase() + t.slice(1); });
      }
      /* When what was asked in this round is asked again, and what is done with. */
      function comesBack() {
        if (!S || !S.state) return null;
        var td = S.today(), by = {}, done = 0, days = [];
        Object.keys(touched).forEach(function (id) {
          var c = S.state(id);
          if (!c || typeof c !== 'object') return;
          if (c.learnt) { done++; return; }
          var d = Math.max(1, (c.due == null ? td : c.due) - td);
          if (!by[d]) { by[d] = 0; days.push(d); }
          by[d]++;
        });
        if (!days.length && !done) return null;
        days.sort(function (x, y) { return x - y; });
        var bits = days.slice(0, 3).map(function (d) { return by[d] + (d === 1 ? ' tomorrow' : ' in ' + d + ' days'); }), later = 0;
        days.slice(3).forEach(function (d) { later += by[d]; });
        if (later) bits.push(later + ' later');
        return (bits.length ? 'They come back: ' + bits.join(', ') + '.' : '') + (done ? (bits.length ? ' ' : '') + 'Finished for good: ' + done + '.' : '');
      }
      /* A topic missed in this round that has been missed three times or more: offered as ten calm questions. */
      function weakSpot() {
        if (!window.ErrorLog || cfg.topic || cfg.draw || replay || !hooks.topicLabel || !hooks.practise) return null;
        var counts = {}, best = null;
        window.ErrorLog.list().forEach(function (e) { if (e.topic) counts[e.topic] = (counts[e.topic] || 0) + (e.count || 1); });
        misses.forEach(function (m) {
          if (!m.topic || (counts[m.topic] || 0) < 3 || !hooks.topicLabel(m.topic)) return;
          if (!best || counts[m.topic] > counts[best.topic]) best = { topic: m.topic, n: counts[m.topic], label: hooks.topicLabel(m.topic), item: m };
        });
        return best;
      }

      setBand(GS.bandForRung(rung));
      nextItem();
      tick();
    }

    A.says = hooks;
    return { run: run, hooks: function (h) { Object.keys(h).forEach(function (k) { hooks[k] = h[k]; }); }, adapter: A };
  }

  return { make: make, cap: cap, novice: novice, whole: whole, noteFits: noteFits, past: past, bandShare: bandShare, byLevel: byLevel, full: full, spread: spread, keepNew: keepNew, doneKey: doneKey, ask: ask, answers: answers, clash: clash, alsoRight: alsoRight, icon: icon };
})();
