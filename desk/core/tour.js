/* DESK tour: a short spotlight tour on first open. A dim layer, a lit cut-out round the real element, a card beside it.
   Opens once per desk ('toured' is stored when it is finished or skipped). Not under webdriver unless the address has tour=1. Settings can start it again. */
(function () {
  'use strict';
  var D = window.Desk, layer, hole, card, ttl, txt, count, bBack, bNext, bSkip, at = 0, steps = [], back = null, active = false, FOCUS = 'button';

  function mac() { return /Mac/.test(navigator.platform || '') && !/iPhone|iPad/.test(navigator.platform || ''); }
  function railLink(h) { return function () { return document.querySelector('#rail .nav a[href="' + h + '"]'); }; }
  function shown(n) { if (!n || !n.getClientRects().length) return null; var r = n.getBoundingClientRect(); return r.width > 2 && r.height > 2 ? n : null; }
  function build() {
    var L = D.lang, sk = mac() ? '\u2318K' : 'Ctrl K', hasVerbs = !!L.conj, chs = D.course().chapters || [], aud = D.course().audio || [];
    var lib = chs.filter(function (c) { return c.library; }), libOn = lib.length && lib.every(function (c) { return aud.indexOf(c.id) >= 0; }), bands = D.units().map(function (c) { return c.band; }).filter(function (b, i, a) { return a.indexOf(b) === i; });
    var rooms = (D.rooms || []).map(function (r) { return r.title; }).slice(0, 3), ex = rooms.length ? ' For example: ' + (rooms.length > 1 ? rooms.slice(0, -1).join(', ') + ' and ' + rooms[rooms.length - 1] : rooms[0]) + '.' : '';
    var s = [
      { title: 'Welcome to ' + D.brand(), text: 'This is a ' + L.name + ' course' + (bands.length > 1 ? ', from your first words up to ' + bands[bands.length - 1] : ' that starts from your first words') + '. Here is a quick walk round the menu.', next: 'Show me', skip: 'Skip' },
      { title: 'Home', text: 'Start here each day. Home shows your next step, and once you have begun, a Continue button takes you straight back to where you stopped.', el: railLink('#/') },
      { title: 'Lessons', text: 'Every unit and lesson in the course. They are all open, so you can work straight through, or skip ahead if you are looking for something in particular. Each unit has a few lessons, then reading, listening, translation and writing on the same theme, and a test.', el: railLink('#/lessons') },
      { title: 'Grammar', text: 'To review a tense or a grammar rule, look here. Each page explains it with examples. You can also search for any word, ' + (hasVerbs ? 'verb ' : '') + 'or rule in the box at the top, or press ' + sk + '.', el: railLink('#/grammar') }
    ];
    if (hasVerbs) s.push({ title: 'Verbs', text: 'Look up a verb to see it in every tense, with the letters that break the regular pattern marked. You can fill a table in to test yourself.', el: railLink('#/verbs') });
    s.push({ title: 'Reading', text: 'All the stories and texts from the units in one place' + (lib.length ? ', plus a shelf of extra reading' : '') + '. Open a piece and press Listen to hear it read aloud' + (lib.length && !libOn ? ' (the extra reading is for reading only)' : '') + '.', el: railLink('#/reading') });
    if (rooms.length) s.push({ title: 'Extra practice', text: 'Exercises outside the units, for when you want more work on one thing.' + ex, el: railLink('#/practice') });
    s.push({ title: 'My work', text: 'Everything you have written, the words you have saved, your notes and your mistakes, kept so you can go back over them.', el: railLink('#/mywork') });
    s.push({ title: 'Settings', text: 'Light or dark pages, the text size and a backup of your work. Your work is kept in this browser only, so save a backup file now and then.', el: railLink('#/settings') });
    if (L.practice) s.push({ title: 'Practise on your phone', text: L.practice.name + ' is the phone app for this course: short rounds on the same words and verbs, phrases and grammar. Open this page and scan the code with your phone.', el: function () { return document.querySelector('#rail a.practice'); } });
    s[s.length - 1].next = 'Let\u2019s start';
    return s;
  }
  function make() {
    layer = D.el('div', 'tourdim'); hole = D.el('div', 'tourhole'); card = D.el('div', 'tourcard'); layer.setAttribute('aria-hidden', 'true'); hole.hidden = true;
    card.setAttribute('role', 'dialog'); card.setAttribute('aria-modal', 'true'); card.setAttribute('aria-labelledby', 'tourttl'); card.setAttribute('aria-describedby', 'tourtxt'); card.lang = 'en'; card.dir = 'ltr'; card.tabIndex = -1;
    ttl = D.el('h2', 'tourttl'); ttl.id = 'tourttl'; txt = D.el('p', 'tourtxt'); txt.id = 'tourtxt'; txt.setAttribute('aria-live', 'polite'); count = D.el('p', 'tourcount');
    var row = D.el('div', 'tourbtns'); bBack = D.btn('Back', 'btn', function () { go(at - 1); }); bNext = D.btn('Next', 'btn primary', function () { go(at + 1); }); bSkip = D.btn('Skip tour', 'btn ghost tourskip', function () { finish(false); });
    row.appendChild(bBack); row.appendChild(bNext); row.appendChild(bSkip);
    card.appendChild(count); card.appendChild(ttl); card.appendChild(txt); card.appendChild(row);
    document.body.appendChild(layer); document.body.appendChild(hole); document.body.appendChild(card);
  }
  function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }
  function place() {
    if (!active) return; var st = steps[at], el = st.el ? shown(st.el()) : null, vw = document.documentElement.clientWidth, vh = window.innerHeight, cw = card.offsetWidth, ch = card.offsetHeight, m = 12, g = 16, pos = null;
    if (el) {
      var r = el.getBoundingClientRect(); if (r.bottom < 0 || r.top > vh || r.right < 0 || r.left > vw) el = null;
      else {
        var p = 6, H = { l: r.left - p, t: r.top - p, r: r.right + p, b: r.bottom + p }, order = st.pref === 'below' ? ['below', 'right', 'left', 'above'] : ['right', 'below', 'left', 'above'];
        order.some(function (o) {
          var x, y;
          if (o === 'right') { x = H.r + g; y = clamp((H.t + H.b) / 2 - ch / 2, m, vh - ch - m); if (x + cw > vw - m) return false; }
          else if (o === 'left') { x = H.l - g - cw; y = clamp((H.t + H.b) / 2 - ch / 2, m, vh - ch - m); if (x < m) return false; }
          else if (o === 'below') { y = H.b + g; x = clamp((H.l + H.r) / 2 - cw / 2, m, vw - cw - m); if (y + ch > vh - m) return false; }
          else { y = H.t - g - ch; x = clamp((H.l + H.r) / 2 - cw / 2, m, vw - cw - m); if (y < m) return false; }
          pos = { x: x, y: y }; return true;
        });
        if (pos) { hole.hidden = false; hole.style.left = H.l + 'px'; hole.style.top = H.t + 'px'; hole.style.width = (H.r - H.l) + 'px'; hole.style.height = (H.b - H.t) + 'px'; }
      }
    }
    if (!pos) { hole.hidden = true; pos = { x: Math.max(m, (vw - cw) / 2), y: Math.max(m, (vh - ch) / 2) }; }
    layer.classList.toggle('lit', !hole.hidden); card.style.left = pos.x + 'px'; card.style.top = pos.y + 'px'; card.classList.toggle('tourmid', hole.hidden);
  }
  function go(i) {
    if (i < 0) return; if (i >= steps.length) { finish(true); return; }
    at = i; var st = steps[i], el = st.el ? shown(st.el()) : null; if (el && el.scrollIntoView) { try { el.scrollIntoView({ block: 'nearest', inline: 'nearest' }); } catch (e) { /* the cut-out then falls back to the middle */ } }
    ttl.textContent = st.title; txt.textContent = st.text; count.textContent = i ? i + ' of ' + (steps.length - 1) : ''; count.hidden = !i;
    bBack.hidden = i < 2; bNext.textContent = st.next || 'Next'; bSkip.textContent = st.skip || 'Skip tour'; bSkip.hidden = i === steps.length - 1;
    card.classList.remove('in'); place(); void card.offsetWidth; card.classList.add('in'); bNext.focus({ preventScroll: true });
  }
  function onKey(e) {
    if (!active) return; var k = e.key;
    if ((e.metaKey || e.ctrlKey) && /^k$/i.test(k)) { e.preventDefault(); e.stopPropagation(); return; }
    if (k === 'Escape') { e.preventDefault(); e.stopPropagation(); finish(false); }
    else if (k === 'ArrowRight' || k === 'ArrowDown') { e.preventDefault(); e.stopPropagation(); go(at + 1); }
    else if (k === 'ArrowLeft' || k === 'ArrowUp') { e.preventDefault(); e.stopPropagation(); if (at > 1) go(at - 1); }
    else if (k === 'Enter') { if (document.activeElement && document.activeElement.tagName === 'BUTTON' && card.contains(document.activeElement)) return; e.preventDefault(); e.stopPropagation(); go(at + 1); }
    else if (k === 'Tab') {
      var b = [bBack, bNext, bSkip].filter(function (x) { return !x.hidden; }), i = b.indexOf(document.activeElement); e.preventDefault(); e.stopPropagation();
      b[(i + (e.shiftKey ? -1 : 1) + b.length) % b.length].focus();
    }
  }
  function onFocus(e) { if (active && !card.contains(e.target)) { e.stopPropagation(); bNext.focus(); } }
  function finish(done) {
    if (!active) return; active = false; D.set('toured', 1);
    document.removeEventListener('keydown', onKey, true); document.removeEventListener('focusin', onFocus, true); window.removeEventListener('resize', place); window.removeEventListener('scroll', place, true);
    [layer, hole, card].forEach(function (n) { if (n.parentNode) n.parentNode.removeChild(n); }); document.documentElement.classList.remove('touring');
    if (done) D.go('#/');
    if (back && back.isConnected) back.focus({ preventScroll: true }); back = null;
  }
  function start() {
    if (active) return; active = true; steps = build(); back = document.activeElement && document.activeElement !== document.body ? document.activeElement : null; make(); document.documentElement.classList.add('touring');
    document.addEventListener('keydown', onKey, true); document.addEventListener('focusin', onFocus, true); window.addEventListener('resize', place); window.addEventListener('scroll', place, true); go(0);
  }
  D.tour = { start: start, open: function () { return active; } };

  var start0 = D.start;
  D.start = function () {
    var r = start0.apply(D, arguments), forced = /(^|[?&#\/])tour=1\b/.test(location.search + location.hash);
    if (forced || !navigator.webdriver && !D.get('toured', 0)) setTimeout(start, 500);
    return r;
  };
})();
