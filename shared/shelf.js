/* ============================================================================
 * SHELF: the screens of the practice apps that are the same in all six: the home, the first open, the start bar of
 * a game, the list of all games, the settings, the level test, the weekly check's question, the word test.
 * An app's arcade file says what is in them. English is large, the language being learnt stands small beside it.
 * ========================================================================== */
window.Shelf = (function () {
  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  function clear(n) { while (n && n.firstChild) n.removeChild(n.firstChild); }
  function button(cls, text, fn) {
    var b = el('button', cls, text);
    b.type = 'button';
    if (fn) b.addEventListener('click', fn);
    return b;
  }
  function toTop() { try { if (typeof window.scrollTo === 'function') window.scrollTo(0, 0); } catch (e) {} }
  var LANG = 'en';
  function init(o) { if (o.lang) LANG = o.lang; watchFocus(); }
  /* A new screen: its title has the focus, so that it is read out, unless the screen has put it somewhere itself. */
  var watching = false;
  function watchFocus() {
    if (watching || typeof MutationObserver === 'undefined' || !document.getElementById) return;
    watching = true;
    function start() {
      var host = document.getElementById('stage-host'), first = true, t = null;
      if (!host) return;
      new MutationObserver(function () {
        if (first) { first = false; return; }              // the app has just opened
        clearTimeout(t);
        t = setTimeout(function () {
          var a = document.activeElement;
          if (a && a !== document.body && host.contains(a)) return;
          if (host.querySelector('.g-shell')) return;
          var h = host.querySelector('h2, .arc-brand, .hoy-top b, .g-over-eyebrow');
          if (!h) return;
          h.setAttribute('tabindex', '-1');
          try { h.focus({ preventScroll: true }); } catch (e) { /* none */ }
        }, 60);
      }).observe(host, { childList: true });
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
  }
  /* The foreign name, small: text, or a node the app has made. */
  function small(cls, f) {
    var s = el('span', cls);
    if (f == null || f === '') return null;
    if (typeof f === 'string') { s.setAttribute('lang', LANG); s.textContent = f; } else s.appendChild(f);
    return s;
  }
  /* A title: English, then its foreign name, small. */
  function title(node, en, f) {
    node.appendChild(el('span', 'bi-en', en));
    var b = f && f !== en ? small('bi-ga', f) : null;
    if (b) node.appendChild(b);
    return node;
  }
  function row(text, note, fn, cls) {
    var b = button('arc-row' + (cls ? ' ' + cls : ''), null, fn);
    b.appendChild(el('span', null, text));
    if (note) b.appendChild(el('small', null, note));
    return b;
  }

  /* A tile. t = { en, foreign, hue, bands: 'A1 to B1', above, note, soon, on, cls } */
  function tile(t) {
    var b = button('arc-tile' + (t.cls ? ' ' + t.cls : ''), null, t.soon ? null : t.on);
    if (t.hue) b.style.setProperty('--g', t.hue);
    if (t.soon) b.disabled = true;
    b.appendChild(el('span', 'arc-name', t.en));
    var f = t.foreign && t.foreign !== t.en ? small('arc-en', t.foreign) : null;
    if (f) b.appendChild(f);
    if (t.bands) {
      var bd = el('span', 'arc-bands' + (t.above ? ' above' : ''), t.above ? t.bands + ', above your level' : t.bands);
      bd.setAttribute('aria-label', 'Level ' + bd.textContent);
      b.appendChild(bd);
    }
    if (t.soon) b.appendChild(el('span', 'arc-soon', 'coming soon'));
    else if (t.note) b.appendChild(el('span', 'arc-pb-k', t.note));
    return b;
  }
  function tiles(cls, list) {
    var g = el('div', 'arc-grid ' + cls);
    list.forEach(function (t) { g.appendChild(t && t.nodeType === 1 || t.tagName ? t : tile(t)); });
    return g;
  }

  /* HOME. o = { brand (text or node), level, onLevel, above (node under the top bar), hoy (Hoy.card()), novice,
   * cards [nodes under Today], play { en, foreign, hue, text, note, soon, on }, main [tiles], games [tiles],
   * rows [nodes] }. Today comes first; for a learner at the very start it is the big card and Play the small one. */
  function home(o) {
    var wrap = el('div', 'arc');
    var top = el('div', 'arc-top');
    top.appendChild(o.brand && o.brand.appendChild ? o.brand : el('div', 'arc-brand', o.brand));
    var lv = button('arc-level', o.level + ' ▾', o.onLevel);
    lv.setAttribute('aria-label', 'Your level, ' + o.level + '. Change it');
    top.appendChild(lv);
    wrap.appendChild(top);
    if (o.above) wrap.appendChild(o.above);
    var lead = o.playFirst && o.play;                        // the app's own way in comes before Today (a new learner of letters)
    if (lead) wrap.appendChild(playCard(o.play));
    if (o.hoy) { if (o.novice && !lead) o.hoy.className += ' big'; wrap.appendChild(o.hoy); }
    (o.cards || []).forEach(function (c) { if (c) wrap.appendChild(c); });
    if (o.play && !lead) wrap.appendChild(playCard(o.play, o.novice && o.hoy));
    if (o.main) wrap.appendChild(tiles('arc-main', o.main));
    if (o.games && o.games.length) {
      wrap.appendChild(el('h3', 'arc-h', 'Games at your level'));
      wrap.appendChild(tiles('arc-games', o.games));
    }
    var rows = el('div', 'arc-rows');
    (o.rows || []).forEach(function (r) { if (r) rows.appendChild(r); });
    wrap.appendChild(rows);
    return wrap;
  }
  function playCard(p, isSmall) {
    var c = button('arc-jugar' + (isSmall ? ' small' : ''), null, p.soon ? null : p.on);
    if (p.hue) c.style.setProperty('--g', p.hue);
    if (p.soon) c.disabled = true;
    c.appendChild(title(el('span', 'arc-jugar-k'), p.en, p.foreign));
    c.appendChild(el('span', 'arc-jugar-t', p.text));
    c.appendChild(el('span', 'arc-jugar-s', p.soon ? 'coming soon' : p.note || ''));
    return c;
  }

  /* FIRST OPEN. o = { name, foreign ('Fáilte'), lead, isNew { text, on }, levels [[band, label, text]], on(band), test, extra } */
  function welcome(o) {
    var wrap = el('div', 'arc-stats arc-welcome');
    wrap.appendChild(el('div', 'arc-brand', o.name));
    wrap.appendChild(title(el('h2'), 'Welcome', o.foreign));
    wrap.appendChild(el('p', 'arc-sub', o.lead));
    if (o.extra) wrap.appendChild(o.extra);
    wrap.appendChild(el('div', 'arc-h', 'Where are you starting?'));
    var list = el('div', 'arc-picks');
    function pick(head, text, fn, cls) {
      var b = button('arc-pick' + (cls ? ' ' + cls : ''), null, fn);
      b.appendChild(el('b', null, head));
      b.appendChild(el('span', null, text));
      list.appendChild(b);
    }
    pick('I am new', o.isNew, function () { o.on('A1', true); }, 'new');
    (o.levels || []).forEach(function (x) { pick(x[0], x[1], function () { o.on(x[0], false); }); });
    if (o.test) pick('Not sure', 'Take a short test: up to ' + o.test.n + ' questions' + (o.test.note ? '. ' + o.test.note : ''), o.test.on);
    wrap.appendChild(list);
    wrap.appendChild(el('p', 'arc-sub arc-fine', 'You can change it any time.'));
    return wrap;
  }

  /* THE START BAR of a game: ten calm questions first and largest, the clock second. o = { calm, clock, best } */
  function start(o) {
    var bar = el('div', 'arc-start arc-modes'), btns = [];
    function mode(cls, t, note, fn) {
      var b = button('arc-mode' + cls, null, fn);
      b.appendChild(el('b', null, t));
      if (note) b.appendChild(el('span', null, note));
      bar.appendChild(b); btns.push(b);
    }
    mode(' on', 'Ten questions', 'no clock', o.calm);
    if (o.clock) mode('', 'Against the clock, 60 seconds', o.best ? 'your best: ' + o.best : null, o.clock);
    bar.buttons = btns;
    return bar;
  }

  /* A switch: on or off, at the end of its row. */
  function toggle(text, get, set) {
    var b = button('arc-row plain arc-switch', null, function () { set(!get()); paint(); }), k = el('i', 'arc-sw');
    b.setAttribute('role', 'switch');
    b.appendChild(el('span', null, text));
    var w = el('small', null, '');
    b.appendChild(w); b.appendChild(k);
    function paint() { var on = !!get(); b.setAttribute('aria-checked', on ? 'true' : 'false'); w.textContent = on ? 'on' : 'off'; }
    paint();
    return b;
  }
  /* SETTINGS. o = { top, rows [nodes], tones { get, set }, foot } */
  function settings(o) {
    var wrap = el('div', 'arc-stats arc-settings');
    wrap.appendChild(o.top);
    var rows = el('div', 'arc-rows');
    (o.rows || []).forEach(function (r) { if (r) rows.appendChild(r); });
    if (window.Voice && o.voice) rows.appendChild(toggle('Voice', function () { return !window.Voice.muted(); }, function (on) { window.Voice.setMuted(!on); }));
    if (o.tones) rows.appendChild(toggle('Game tones', function () { return !o.tones.silent(); }, function (on) { o.tones.setSilent(!on); }));
    wrap.appendChild(rows);
    if (o.foot) wrap.appendChild(el('div', 'arc-foot', o.foot));
    return wrap;
  }

  /* A prompt: the sentence with its gap in one piece, the cue that stands in brackets after it on a line of its own. */
  function promptNode(q, cls, foreign) {
    q = String(q || '').replace(/___+/g, '＿＿＿');
    var p = el('div', 'g-prompt ' + (cls || ''));
    if (foreign) p.setAttribute('lang', LANG);
    var m = /＿＿＿\s*\(([^()]*)\)/.exec(q), cue = '';
    if (window.UI && window.UI.cueOf) { var c = window.UI.cueOf(q); q = c.q; cue = c.cue; }
    else if (m) { cue = m[1]; q = q.slice(0, m.index) + '＿＿＿' + q.slice(m.index + m[0].length); }
    q.split('＿＿＿').forEach(function (part, i) {
      if (i) p.appendChild(el('span', 'g-gap', '＿＿＿'));
      if (part) p.appendChild(window.UI && window.UI.mixed ? window.UI.mixed(el('span'), part) : el('span', null, part));
    });
    if (cue) { var n = el('span', 'g-prompt-note g-cue', cue); n.setAttribute('lang', 'en'); p.appendChild(n); }
    if (q.length > 60) p.className += ' long';
    return p;
  }
  function bar(n, of) {
    var b = el('div', 'arc-bar'), f = el('i');
    f.style.setProperty('width', (of ? Math.min(100, Math.round(100 * n / of)) : 0) + '%');
    b.appendChild(f);
    return b;
  }
  function subLine(tense, peek) {
    if (!tense && !peek) return null;
    var sub = el('div', 'g-sub' + (tense ? ' shown' : ''));
    if (tense) sub.appendChild(el('span', 'g-sub-t', tense));
    if (peek) {
      var pb = button('g-peek', 'English', function () { pb.textContent = peek; });
      sub.appendChild(pb);
    }
    return sub;
  }
  function optionList(opts, answer, accept, optNode, onPick) {
    var box = el('div', 'g-options'), btns = [], locked = false;
    function finish(o, b) {
      if (locked) return;
      locked = true;
      var ok = o != null && (o === answer || (accept || []).indexOf(o) !== -1);
      btns.forEach(function (x) { x.disabled = true; if (x._val === answer) x.classList.add('right'); });
      if (b && !ok) b.classList.add('wrong');
      onPick(ok, o);
    }
    opts.forEach(function (o) {
      var b = button('g-opt');
      b._val = o;
      if (optNode) b.appendChild(optNode(o)); else { b.textContent = o; b.setAttribute('lang', LANG); }
      b.addEventListener('click', function () { finish(o, b); });
      btns.push(b); box.appendChild(b);
    });
    return { node: box, skip: function () { finish(null, null); } };
  }

  /* THE LEVEL TEST: three questions a band, easiest first, all tapped; it ends after two weak bands.
   * o = { screen(), top(), items [{ band, prompt, tense, peek, options, answer, accept, node, optNode }], bands, leave, done(level, right, asked) } */
  function placement(o) {
    var items = o.items, i = 0, right = {}, asked = {}, per = {};
    items.forEach(function (x) { per[x.band] = (per[x.band] || 0) + 1; });
    function over() {
      if (i >= items.length) return true;
      var done = o.bands.filter(function (b) { return per[b] && asked[b] === per[b]; }), n = done.length;
      return n >= 2 && (right[done[n - 1]] || 0) < 2 && (right[done[n - 2]] || 0) < 2;
    }
    function ask() {
      if (over()) { result(); return; }
      var it = items[i], h = o.screen();
      var wrap = el('div', 'arc-stats arc-place');
      var top = el('div', 'arc-stats-top');
      top.appendChild(title(el('h2'), 'Find your level', o.foreign));
      wrap.appendChild(top);
      wrap.appendChild(el('p', 'arc-sub', 'Question ' + (i + 1) + ' of up to ' + items.length));
      wrap.appendChild(bar(i, items.length));
      wrap.appendChild(it.node ? it.node : promptNode(it.prompt, 'arc-place-q', it.gap));
      var sub = subLine(it.tense, it.peek);
      if (sub) wrap.appendChild(sub);
      var list = optionList(it.options, it.answer, it.accept, it.optNode, function (ok) {
        asked[it.band] = (asked[it.band] || 0) + 1;
        if (ok) right[it.band] = (right[it.band] || 0) + 1;
        i++;
        setTimeout(ask, ok ? 450 : 1100);
      });
      wrap.appendChild(list.node);
      var dock = el('div', 'arc-dock');
      dock.appendChild(button('arc-wtbtn arc-wt-idk', "I don't know", list.skip));
      dock.appendChild(button('arc-link arc-skip', 'Leave the test and choose a level', o.leave));
      wrap.appendChild(dock);
      h.appendChild(wrap);
    }
    function result() {
      var lvl = o.bands[0];
      for (var k = 0; k < o.bands.length; k++) {
        var b = o.bands[k];
        if (asked[b] && (right[b] || 0) >= Math.min(2, asked[b])) lvl = b; else break;
      }
      var tot = 0, ok = 0;
      o.bands.forEach(function (x) { tot += asked[x] || 0; ok += right[x] || 0; });
      o.done(lvl, ok);
      var h = o.screen(), wrap = el('div', 'arc-stats');
      wrap.appendChild(title(el('h2'), 'Your level', o.foreign));
      wrap.appendChild(el('div', 'arc-place-band', lvl));
      wrap.appendChild(el('p', 'arc-sub', ok + ' of ' + tot + ' right. ' + (lvl === o.bands[0] ? 'You start at the beginning.'
        : 'You passed every level below ' + lvl + ' and did well at ' + lvl + '. Words and phrases of the levels below count as known: they come only if you miss them.') +
        ' You can change it any time.'));
      wrap.appendChild(button('arc-btn on', 'Start', o.start));
      h.appendChild(wrap);
    }
    ask();
  }

  /* THE WEEKLY CHECK, one question. o = { top, unit, foreign, at, of, step, steps, item { node | q, bad, peek, options, optNode }, answer(choice)
   * -> { right, answer, why, sentence, peek }, next, stop } */
  function checkQuestion(o) {
    var wrap = el('div', 'arc-stats arc-checkrun');
    wrap.appendChild(o.top);
    var pos = el('div', 'arc-check-pos');
    // o.hideUnit: the unit's name is the answer (a tense), so it waits until the question is answered
    if (o.hideUnit) pos.appendChild(el('span', null, 'Question ' + (o.step * o.of + o.at + 1) + ' of ' + o.steps * o.of));
    else pos.appendChild(title(el('b'), o.unit, o.foreign));
    if (!o.hideUnit) pos.appendChild(el('span', null, ' · ' + (o.at + 1) + ' of ' + o.of + (o.steps ? ' · topic ' + Math.min(o.steps, o.step + 1) + ' of ' + o.steps : '')));
    wrap.appendChild(pos);
    wrap.appendChild(bar(o.step + o.at / Math.max(1, o.of), o.steps));
    var it = o.item;
    wrap.appendChild(it.node || promptNode(it.q, 'arc-check-q', true));
    if (it.bad) wrap.appendChild(el('p', 'arc-sub', 'There is one mistake: “' + it.bad + '”. What should it be?'));
    var sub = it.peekOpen && it.peek ? subLine(it.peek, null) : subLine(null, it.peek);
    if (sub) wrap.appendChild(sub);
    var note = el('div', 'arc-check-note'), dock = el('div', 'arc-dock');
    note.setAttribute('role', 'status');
    var stopB = button('arc-wtbtn', 'Finish the check here', o.stop);
    var list = optionList(it.options, it.right, it.accept, it.optNode, function (ok, v) {
      var r = o.answer(v);
      if (!r) return;
      note.appendChild(el('span', null, r.right ? '✓ Right' : '✗ Not this time'));
      if (o.hideUnit) note.appendChild(title(el('div', 'arc-check-unit'), o.unit, o.foreign));
      var b = el('b');
      if (r.node) b.appendChild(r.node); else { b.setAttribute('lang', LANG); b.textContent = r.sentence || r.answer; }
      note.appendChild(b);
      if (r.peek) note.appendChild(el('div', null, r.peek));
      if (r.why) note.appendChild(window.UI && window.UI.rich ? window.UI.rich(el('div'), r.why) : el('div', null, r.why));
      clear(dock);
      var nx = button('arc-btn on arc-check-next', 'Next', o.next);
      dock.appendChild(nx);
      if (sub && sub.parentNode) sub.parentNode.removeChild(sub);
      try { nx.focus({ preventScroll: true }); } catch (e) {}
      try { if (note.scrollIntoView) note.scrollIntoView({ block: 'nearest' }); } catch (e) {}
    });
    wrap.appendChild(list.node);
    wrap.appendChild(note);
    dock.appendChild(stopB);
    wrap.appendChild(dock);
    return wrap;
  }

  /* What a check showed, in one line. res: { unit: 'dominado' | 'casi' | 'aprender' | 'sin' }, as far as it went. */
  function checkVerdict(res) {
    var got = 0, n = 0;
    Object.keys(res).forEach(function (k) { if (res[k] && res[k] !== 'sin') { n++; if (res[k] === 'dominado') got++; } });
    return !n ? 'Nothing was answered.' : got === n ? 'Got all of it: ' + n + (n === 1 ? ' topic.' : ' topics.') : 'Got ' + got + ' of ' + n + (n === 1 ? ' topic' : ' topics') + '. ' + (n - got) + ' to learn.';
  }
  /* The dots of the topic chips, explained. */
  function key() {
    var k = el('p', 'arc-key');
    [['dominado', 'got it'], ['casi', 'nearly'], ['aprender', 'to learn'], ['sin', 'not tried']].forEach(function (x) {
      var i = el('span', 'arc-key-i'); i.setAttribute('data-s', x[0]);
      i.appendChild(el('i', 'arc-tdot')); i.appendChild(document.createTextNode(x[1]));
      k.appendChild(i);
    });
    return k;
  }
  /* THE WORD TEST: endless, no clock, no score: one word at a time down the list, the English shown, the foreign word typed.
   * o = { screen(), hue, foreign, live() (the screen is still ours), start, GI, text(e), store { load, save }, voice, UI, done, fromStart, sfx } */
  function wordTest(o) {
    var GI = o.GI, st = o.store.load(), pos = st.pos == null ? o.start : st.pos, marked = st.marked || 0, session = 0, missed = 0, reach = Math.max(pos, st.reach || 0);
    var cur = null, locked = false, timer = null;
    function persist() { reach = Math.max(reach, pos); o.store.save({ pos: pos, marked: marked, reach: reach }); }
    var h = o.screen(), wrap = el('div', 'arc-stats arc-wt');
    if (o.hue) wrap.style.setProperty('--g', o.hue);
    var top = el('div', 'arc-stats-top'), fin = button('arc-back', 'Finish', finish);
    top.appendChild(fin);
    top.appendChild(title(el('h2'), 'Word test', o.foreign));
    wrap.appendChild(top);
    var count = el('p', 'arc-sub arc-wt-count'), rankEl = el('div', 'arc-wt-rank'), promptEl = el('div', 'arc-wt-prompt');
    var input = el('input', 'g-input arc-wt-input');
    input.type = 'text'; input.autocomplete = 'off'; input.autocapitalize = 'off'; input.spellcheck = false;
    input.setAttribute('autocorrect', 'off'); input.setAttribute('lang', LANG);
    if (o.dir) input.setAttribute('dir', o.dir);
    input.enterKeyHint = 'go'; input.setAttribute('aria-label', 'Your answer');
    var fb = el('div', 'arc-wt-fb');
    fb.setAttribute('role', 'status');
    var dock = el('div', 'arc-dock'), go = button('arc-btn on arc-wt-go', 'Check', check);
    var idk = button('arc-wtbtn arc-wt-idk', "I don't know", function () { miss(); });
    var nx = button('arc-btn on arc-wt-next', 'Next', next);
    [go, idk, nx].forEach(function (b) { b.addEventListener('mousedown', function (e) { if (e.preventDefault) e.preventDefault(); }); });
    wrap.appendChild(count); wrap.appendChild(rankEl); wrap.appendChild(promptEl); wrap.appendChild(input);
    if (o.UI && o.UI.accentBar) wrap.appendChild(o.UI.accentBar(function () { return input; }));
    wrap.appendChild(fb);
    if (o.fromStart) wrap.appendChild(button('arc-link', 'Start from the very first words (A1)', function () { clearTimeout(timer); pos = 0; next(); }));
    wrap.appendChild(dock);
    h.appendChild(wrap);
    /* Every word up to the furthest one reached, in piles that add up, where the app counts them (GI.wordTally). */
    function tally() {
      reach = Math.max(reach, pos);
      var t = GI.wordTally(reach);
      return 'First ' + num(t.of) + ' words: ' + num(t.known) + ' known · ' + num(t.learn) + ' not known' + (t.unasked ? ' · ' + num(t.unasked) + ' not asked' : '');
    }
    function toLearn() { return GI.wordCounts ? GI.wordCounts().learn : 0; }
    function paint() { count.textContent = GI.wordTally ? tally() : num(marked) + ' marked as known so far'; }
    function num(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' '); }
    function asking() { clear(dock); dock.appendChild(go); dock.appendChild(idk); }
    function waiting() { clear(dock); dock.appendChild(nx); }
    function next() {
      clearTimeout(timer);
      if (!o.live()) return;
      locked = false; clear(fb); fb.textContent = ''; fb.className = 'arc-wt-fb';
      input.value = ''; input.className = 'g-input arc-wt-input'; input.readOnly = false;
      var n = GI.wordTestNext(pos);
      paint();
      if (!n) { cur = null; promptEl.textContent = 'You have reached the end of the list.'; rankEl.textContent = ''; input.hidden = true; clear(dock); return; }
      cur = n; pos = n.pos;
      persist();
      rankEl.textContent = 'word ' + num(n.rank) + ' of ' + num(n.total);
      promptEl.textContent = n.e.en;
      asking();
      try { input.focus(); } catch (e) {}
    }
    function speak(auto) {
      var t = o.text(cur.e);
      if (o.speaker) { var b = o.speaker(cur.e); if (b) fb.appendChild(b); if (auto && o.say) o.say(cur.e); return; }
      if (!window.Voice) return;
      window.Voice.auto(t);
      if (fb.className.indexOf('bad') !== -1 || fb.className.indexOf('near') !== -1) fb.appendChild(window.Voice.button(t));
    }
    function right() {
      if (locked || !cur) return;
      locked = true;
      GI.wordTestRight(cur.e, input.value);
      marked++; session++; pos = cur.pos + 1;
      input.classList.add('right'); fb.appendChild(el('span', null, '✓ ' + o.text(cur.e))); fb.className = 'arc-wt-fb good';
      speak(true);
      o.sfx('good'); persist(); paint();
      timer = setTimeout(next, 450);
    }
    /* Nearly right (the accents): it counts, with the spelling shown, but the word is asked again another day. */
    function near() {
      if (locked || !cur) return;
      locked = true;
      GI.wordTestMiss(cur.e);
      pos = cur.pos + 1; paint();
      input.classList.add('right'); input.readOnly = true;
      fb.className = 'arc-wt-fb near';
      fb.appendChild(el('span', null, 'Nearly: ' + o.text(cur.e) + '. Mind the spelling. It comes again tomorrow.'));
      speak(true);
      o.sfx('near'); persist();
      waiting();
    }
    function miss() {
      if (locked || !cur) return;
      locked = true;
      GI.wordTestMiss(cur.e);
      missed++; pos = cur.pos + 1; paint();
      input.classList.add('wrong'); input.readOnly = true;
      fb.className = 'arc-wt-fb bad';
      fb.appendChild(el('span', null, o.text(cur.e)));
      speak(true);
      o.sfx('wrong'); persist();
      waiting();
    }
    function check() {
      if (locked || !cur) return;
      if (!String(input.value || '').trim()) return;
      var r = GI.wordTestGrade(cur.e, input.value);
      if (r === 'good') right(); else if (r === 'near') near(); else miss();
    }
    input.addEventListener('input', function () {
      if (locked || !cur) return;
      if (GI.wordTestGrade(cur.e, input.value) === 'good') right();
    });
    input.addEventListener('keydown', function (e) {
      if (e.key !== 'Enter') return;
      e.preventDefault();
      if (locked) { if (nx.parentNode) next(); return; }
      check();
    });
    function finish() {
      clearTimeout(timer); persist();
      h = o.screen();
      var sw = el('div', 'arc-stats');
      sw.appendChild(title(el('h2'), 'Word test', o.foreign));
      sw.appendChild(el('p', 'arc-wt-sum', session === 0 ? 'You did not mark any this time.'
        : 'You marked ' + num(session) + (session === 1 ? ' word' : ' words') + ' as known.'));
      sw.appendChild(el('p', 'arc-sub', GI.wordTally ? tally() + '.' : 'Altogether ' + num(marked) + ' in this test. The rest are in Words, to learn.'));
      if (missed) sw.appendChild(el('p', 'arc-sub', num(missed) + ' you did not know.'));
      if (o.learn && toLearn()) sw.appendChild(button('arc-btn on arc-wt-learn', 'Learn the ones you did not know (' + num(toLearn()) + ')', o.learn));
      sw.appendChild(button('arc-wtbtn', 'Back to Words', o.done));
      h.appendChild(sw);
    }
    next();
  }

  return { init: init, title: title, tile: tile, tiles: tiles, row: row, home: home, welcome: welcome, start: start, settings: settings,
    promptNode: promptNode, placement: placement, checkQuestion: checkQuestion, checkVerdict: checkVerdict, key: key, toggle: toggle, wordTest: wordTest, el: el, clear: clear, button: button, toTop: toTop };
})();
