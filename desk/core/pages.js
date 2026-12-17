/* DESK mywork: reading, story and texts, dictation, listening (part hear), speaking (part talk), translation, conversation, writing, and My work.
   Replaces reader.js, listen.js, translate.js, write.js and the notebook part of dock.js. Contract: docs/desktop/SPEC.md and REDESIGN.md */
(function () {
  'use strict';
  var DAY = 86400000, D = window.Desk;

  /* ---- small helpers ---- */
  function fmt(ts) { try { return new Date(ts).toLocaleDateString('en-GB', { day: 'numeric', month: 'long' }); } catch (e) { return ''; } }
  function fmtLong(ts) { try { return new Date(ts).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' }); } catch (e) { return ''; } }
  function fmtY(ts) { try { return new Date(ts).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }); } catch (e) { return ''; } }
  function count(t) { try { return D.lang.words(t).length; } catch (e) { return String(t).trim() ? String(t).trim().split(/\s+/).length : 0; } }
  function paras(text, into) { String(text).split(/\n+/).filter(function (s) { return s.trim(); }).forEach(function (l) { var p = D.el('p', 'tx'); p.appendChild(D.target(l)); into.appendChild(p); }); return into; }
  function uid() { return 'n' + D.now().toString(36) + Math.random().toString(36).slice(2, 6); }
  function getAns(k) { return D.get('ans', {})[k] || null; }
  function setAns(k, v) { D.update('ans', {}, function (a) { a[k] = v; }); }
  function fold(s) { try { return D.lang.fold(String(s || '')); } catch (e) { return String(s || '').toLowerCase(); } }
  function unitOf(c) { return D.unitName ? D.unitName(c) : c.band + ' · ' + c.n; }
  function levelOf(b) { return D.levelName ? D.levelName(b) : b; }
  /* true or false: always true first (Σωστό before Λάθος), whatever order the data has */
  function trueFirst(q) {
    var o = q && q.options; if (!o || o.length !== 2 || typeof q.answer !== 'number') return q;
    var t = D.tfOrder(o); if (!t || t[0] === 0) return q;
    return Object.assign({}, q, { options: [o[1], o[0]], optionsEn: q.optionsEn && q.optionsEn.length === 2 ? [q.optionsEn[1], q.optionsEn[0]] : q.optionsEn, optionsTr: q.optionsTr && q.optionsTr.length === 2 ? [q.optionsTr[1], q.optionsTr[0]] : q.optionsTr, answer: 1 - q.answer });
  }
  function flat(item) { var o = []; (item.paras || []).forEach(function (p) { p.forEach(function (s) { o.push(s); }); }); return o; }
  function wordsIn(item) { return flat(item).reduce(function (n, s) { return n + String(s.x).trim().split(/\s+/).length; }, 0); }

  /* a checklist line that offers "a form of X" must accept any form of X, not one person */
  (function () {
    var c0 = D.check;
    D.check = function (c, text) {
      if (c && c.type === 'verbForm' && c.person && /\ba form of\b/i.test(c.label || '')) c = Object.assign({}, c, { type: 'verbFormAny' });
      return c0(c, text);
    };
  })();
  function touch(key) { D.update('ans', {}, function (a) { a['ts/' + key] = D.now(); }); }
  var ENGLISH = /\b(from|who|what|where|when|why|how|the|to|is|are|you|and|have|has|with|for|of|it|we|they|she|his|her|my|your|in|on|at|was|were|will|would|that|this)\b/i;
  function isTargetText(x) {
    x = String(x || ''); if (!x.trim()) return false;
    if (D.lang.code === 'el') return /[\u0370-\u03FF\u1F00-\u1FFF]/.test(x);
    if (D.lang.code === 'ru' || D.lang.code === 'ar' || D.lang.code === 'lev') return /[\u0400-\u04FF\u0600-\u06FF]/.test(x);
    return !ENGLISH.test(x);
  }

  /* a textarea that grows with what is typed */
  function grow(ta) {
    function fit() { ta.style.height = 'auto'; ta.style.height = Math.max(ta.scrollHeight, 0) + 4 + 'px'; }
    ta.style.overflow = 'hidden'; ta.style.resize = 'none';
    ta.addEventListener('input', fit); setTimeout(fit, 0); ta.fit = fit; return ta;
  }
  function box(opts) { var t = D.input({ area: true, rows: 1, label: opts.label, value: opts.value, cls: 'grow' }); return grow(t); }

  /* header of a part page: the shared one when it exists */
  function markReading() {
    var r = document.getElementById('rail'); if (!r) return;
    [].forEach.call(r.querySelectorAll('.nav a'), function (a) { var h = a.getAttribute('href'); if (h === '#/lessons') a.classList.remove('on'); if (h === '#/reading') a.classList.add('on'); });
  }
  function head(host, c, part, it, title) {
    if (c.library) {
      markReading();
      var bar = D.el('div', 'stepbar'), left = D.el('div', 'kicker'), a = D.el('a', null, 'Reading'); a.href = '#/reading'; left.appendChild(a);
      left.appendChild(document.createTextNode(' · ' + levelOf(c.band) + ' · ' + c.title)); bar.appendChild(left); host.appendChild(bar);
      host.appendChild(D.nameNode(it.id, title || it.title || 'Text', part, 'h1')); var lt = D.teNode(it.id, it.title, 'te big'); if (lt) host.appendChild(lt); return;
    }
    if (D.stepHeader) { D.stepHeader(host, c, part, title ? Object.assign({}, it, { title: title }) : it); return; }
    host.appendChild(D.el('span', 'tag', unitOf(c)));
    host.appendChild(D.el('h1', null, title || it.title || 'Page'));
  }
  function foot(c, part, id, opts) {
    if (!c.library) return D.footer(c, part, id, opts);
    opts = opts || {}; var w = D.el('div'), f = D.el('div', 'pagefoot'), ask = D.el('div', 'askbox'); ask.setAttribute('aria-live', 'polite');
    function leave() { D.go('#/reading'); }
    var main = D.btn(D.isDone(c.id, part, id) ? 'Back to Reading' : 'I have finished this', 'btn primary', function () {
      D.clear(ask); if (D.isDone(c.id, part, id)) { leave(); return; }
      var st = opts.check ? opts.check() : null;
      if (st && st.left > 0) {
        var bx = D.el('div', 'panel'); bx.appendChild(D.el('b', null, st.left + ' ' + (st.left === 1 ? (st.one || 'answer is') : (st.what || 'answers are')) + ' not finished.')); bx.appendChild(D.el('p', 'muted', 'You can go on and come back. This text will show a half tick until then.'));
        var r = D.el('div', 'row'); r.appendChild(D.btn('Go on anyway', 'btn primary', function () { D.half(c.id, part, id); leave(); })); r.appendChild(D.btn('Stay here', 'btn', function () { D.clear(ask); D.firstOpen(); })); bx.appendChild(r); ask.appendChild(bx); return;
      }
      D.done(c.id, part, id); leave();
    });
    f.appendChild(main); f.appendChild(D.btn('Back to Reading', 'btn ghost', leave)); w.appendChild(f); w.appendChild(ask); return w;
  }

  /* closed "Who is who" list from DESK_COURSE.people */
  function people() {
    var P = (D.course() || {}).people; if (!P) return null;
    var list = Array.isArray(P) ? P : Object.keys(P).map(function (k) { var v = P[k]; return typeof v === 'string' ? { name: k, who: v } : Object.assign({ name: k }, v); });
    if (!list.length) return null;
    var d = D.el('details', 'panel who'), ul = D.el('ul'); d.appendChild(D.el('summary', null, 'Who is who'));
    list.forEach(function (p) {
      var li = D.el('li');
      if (typeof p === 'string') { li.textContent = p; }
      else { var nm = p.name || p.n || p.x || '', ds = p.who || p.role || p.en || p.d || p.about || p.desc || ''; li.appendChild(D.el('b', null, nm)); if (ds) li.appendChild(document.createTextNode(' ' + ds)); }
      ul.appendChild(li);
    });
    d.appendChild(ul); return d;
  }

  /* a hint that does not give the answer away */
  function toks(s) { return String(s || '').replace(/[.,;:!?¿¡…«»"“”()؟،]/g, ' ').trim().split(/\s+/).filter(Boolean); }
  function hint(given, x) {
    var a = toks(given), b = toks(x), f = fold;
    if (f(a.join(' ')) === f(b.join(' '))) return 'Only the accents or the punctuation are off. Look at each word.';
    if (a.length < b.length) return 'A small word is missing. The line has ' + b.length + ' words and you wrote ' + a.length + '.';
    if (a.length > b.length) return 'One word too many. The line has ' + b.length + ' words and you wrote ' + a.length + '.';
    for (var i = 0; i < b.length; i++) {
      if (f(a[i]) !== f(b[i])) {
        var p = 0, u = f(a[i]), v = f(b[i]); while (p < u.length && p < v.length && u[p] === v[p]) p++;
        return p >= 2 ? 'Check the ending of word ' + (i + 1) + '.' : 'Check word ' + (i + 1) + '.';
      }
    }
    return 'Look again at the order of the words.';
  }
  /* dictation: point at the part to listen to again, never count words */
  function dictHint(given, x) {
    var a = toks(given), b = toks(x), f = fold, i = 0;
    if (f(a.join(' ')) === f(b.join(' '))) return 'Only the accents or the punctuation are off. Look at each word.';
    while (i < a.length && i < b.length && f(a[i]) === f(b[i])) i++;
    if (i === 0) return 'Listen again to the beginning of the line.';
    return 'Listen again to the part after "' + a[i - 1] + '".';
  }
  function marks(h) { return (h.match(/<(ins|del)>/g) || []).length; }
  function bestAlt(given, x, alts) {
    var best = null, bn = 1e9;
    /* Russian typed in Latin letters is compared in Cyrillic with a line in Cyrillic, so that the marks do not mix the two (panel r4) */
    var cy = D.lang.latin && D.lang.latin.cyr && D.lang.latin.only(given) ? D.lang.latin.cyr(given) : '';
    [x].concat(alts || []).forEach(function (c) { var g = cy && /[\u0400-\u04ff]/.test(c) ? cy : given, h = D.diff(g, c), n = marks(h); if (n < bn) { bn = n; best = { x: c, html: h }; } });
    return best;
  }
  function insWords(html) { var o = [], re = /<ins>([^<]*)<\/ins>/g, m; while ((m = re.exec(html))) o.push(D.html('i', null, m[1]).textContent); return o; }

  /* ================= reading, story and texts ================= */
  var WORDHELP = 'Click any word for its meaning.', WORDKEYS = 'With the keyboard: Tab comes to the text, the arrow keys move from word to word, Enter looks the word up.';
  var PACE = { A1: 60, A2: 80, B1: 110, B2: 140, C1: 160 };

  function view(part) {
    return function (host, args) {
      var c = args.ch, it = args.item;
      if (!it) { host.appendChild(D.el('p', 'muted', 'Nothing here yet.')); return; }
      host.classList.add('wide');
      var ref = c.id + '/' + part + '/' + it.id, akey = 'rd/' + ref;
      head(host, c, part, it, it.title || (part === 'story' ? 'Story' : 'Text'));

      var sents = flat(it), spans = [], paras2 = [], hasEn = sents.some(function (s) { return s.en; });
      var reading = D.el('div', 'reading');
      var rd = D.readCtx(c, it, part);
      (it.paras || []).forEach(function (para, pi) {
        var blk = D.el('div', 'para'), p = null, last = null, en = [], gp = (Array.isArray(it.gaps) ? it.gaps : []).filter(function (g) { return g && g.para === pi + 1; }), verse = (it.verse || []).indexOf(pi) >= 0;
        if (verse) blk.classList.add('verse');   /* a poem (verse: paragraph indexes from 0): one line a line, left aligned */
        /* an exam text numbers its paragraphs; a gap is a blank at a point between sentences, not a sentence (not spoken, not counted, not in the sentence list) */
        function newP() {
          p = D.el('p'); blk.appendChild(p);
          if (it.exam && blk.querySelectorAll('p').length === 1) { var nm = D.el('span', 'pnum', String(pi + 1)); nm.setAttribute('aria-label', 'Paragraph ' + (pi + 1)); p.appendChild(nm); p.appendChild(document.createTextNode(' ')); }
        }
        function gapsAt(k) {
          gp.forEach(function (g) {
            if (g.at !== k) return;
            if (!p) newP();
            p.appendChild(D.el('span', 'gapmark', '[' + g.id + '] \u2026\u2026\u2026\u2026\u2026')); p.appendChild(document.createTextNode(' '));
          });
        }
        para.forEach(function (s, si) {
          gapsAt(si);
          if (!p || verse || (s.s || '') !== (last || '')) {
            newP();
            if (s.s && !/^(Narrator|Verteller|Narrateur|Narratrice|Narrador|Scéalaí|Рассказчик)/.test(s.s)) { p.appendChild(spk(s.s)); p.appendChild(document.createTextNode(' ')); }
            last = s.s || null;
          }
          var sp = D.el('span', 'sent'); sp.appendChild(D.target(s.x, { read: rd })); p.appendChild(sp); p.appendChild(document.createTextNode(' '));
          spans.push(sp); if (s.en) en.push(s);
        });
        gapsAt(para.length);
        if (en.length) {
          var d = enBlock(en); d.hidden = true;
          var entry = { d: d, b: null };
          entry.b = D.btn('Show English', 'btn small ghost', function () { setEn(entry, d.hidden); });
          paras2.push(entry); blk.appendChild(entry.b); blk.appendChild(d);
        }
        reading.appendChild(blk);
      });
      var allEn;
      function setEn(e, on) { e.d.hidden = !on; e.b.textContent = on ? 'Hide English' : 'Show English'; if (allEn) allEn.textContent = paras2.every(function (z) { return !z.d.hidden; }) ? 'Hide English' : 'Show English'; }

      /* tools */
      var tools = D.el('div', 'tools'), player = null, which = 0, hasAudio = sents.some(function (s) { return D.hasAudio(s.x); });
      var bListen = D.btn('Listen', 'btn', function () { play(1); }), bSlow = D.btn('Slow', 'btn', function () { play(0.8); });
      function mark(s) {
        spans.forEach(function (n) { n.classList.remove('on'); });
        if (where) { where.hidden = !s; if (s) where.textContent = 'Sentence ' + (sents.indexOf(s) + 1) + ' of ' + sents.length; }
        if (s) { var n = spans[sents.indexOf(s)]; if (n) { n.classList.add('on'); if (n.scrollIntoView) n.scrollIntoView({ block: 'nearest' }); } }
      }
      function playing(r) { which = r; bListen.textContent = r === 1 ? 'Stop' : 'Listen'; bSlow.textContent = r === 0.8 ? 'Stop' : 'Slow'; }
      function stopPlay() { if (player) { var p = player; player = null; p.stop(); } mark(null); playing(0); }
      function play(rate) {
        if (which === rate) { stopPlay(); return; }
        stopPlay(); playing(rate);
        var mine = D.playAll(sents, function (s) { mark(s); if (!s && player === mine) { player = null; playing(0); } }, rate);
        player = mine;
      }
      if (hasAudio) { tools.appendChild(bListen); tools.appendChild(bSlow); }
      var bMarks = D.marksSwitch(reading, rd); if (bMarks) tools.appendChild(bMarks);
      if (hasEn) { allEn = D.btn('Show English', 'btn', function () { var on = !paras2.every(function (e) { return !e.d.hidden; }); paras2.forEach(function (e) { setEn(e, on); }); }); tools.appendChild(allEn); }

      /* listen first: the text stays hidden until it is asked for. Only where every sentence of a story is voiced. */
      var voiced = part === 'story' && sents.length > 0 && sents.every(function (s) { return D.hasAudio(s.x); }), bFirst = null, hush = D.el('div', 'note'), where = D.el('p', 'muted'), clickHelp = D.el('p', 'muted small', WORDHELP); clickHelp.title = WORDKEYS; clickHelp.appendChild(D.el('span', 'sr', ' ' + WORDKEYS));
      function setFirst(on, keep) {
        stopPlay(); if (pacing) endPace(true);
        bFirst.setAttribute('aria-checked', on ? 'true' : 'false'); reading.hidden = on; hush.hidden = !on; clickHelp.hidden = on; bPace.hidden = on; if (on) paceBox.hidden = true; if (allEn) allEn.hidden = on; side.hidden = on; split.classList.toggle('one', on);
        if (keep) D.update('set', {}, function (o) { o.listenFirst = on; });
      }
      hush.hidden = true;
      if (voiced) {
        bFirst = D.btn('Listen first, text hidden', 'btn switch', function () { setFirst(bFirst.getAttribute('aria-checked') !== 'true', true); }); bFirst.setAttribute('role', 'switch'); bFirst.setAttribute('aria-checked', 'false');
        tools.insertBefore(bFirst, tools.firstChild); where.hidden = true;
        hush.appendChild(D.el('p', null, 'The text is hidden. Press Listen, then answer the questions below from what you heard.')); hush.appendChild(where);
        hush.appendChild(D.btn('Show the text', 'btn', function () { setFirst(false, false); bFirst.focus({ preventScroll: true }); }));
      }
      /* paced re-read, default speed by level */
      var units = null, timer = 0, pacing = false, paceBox = D.el('div', 'note'), note = D.el('p', 'muted small');
      var bPace = D.btn('Read at a pace', 'btn', function () { if (pacing) endPace(true); else paceBox.hidden = !paceBox.hidden; });
      tools.appendChild(bPace);
      bPace.title = 'Shows the text one word at a time, then hides it so you answer from what you read.';
      paceBox.hidden = true; paceBox.appendChild(D.el('p', null, 'The text appears word by word at the speed you choose, then disappears and the questions come up. Try to follow it without stopping.'));
      var sel = D.el('select', 'field'), dflt = PACE[c.band] || 110; sel.style.width = 'auto'; sel.setAttribute('aria-label', 'Words per minute');
      [60, 80, 90, 110, 120, 140, 160, 180, 220].forEach(function (n) { var o = D.el('option', null, n + ' words a minute'); o.value = n; if (n === dflt) o.selected = true; sel.appendChild(o); });
      var prow = D.el('div', 'row'); prow.appendChild(sel); prow.appendChild(D.btn('Start', 'btn primary', function () { startPace(+sel.value); })); paceBox.appendChild(prow);
      function prep() {
        if (units) return;
        var tw = document.createTreeWalker(reading, NodeFilter.SHOW_TEXT, null), list = [], n;
        while ((n = tw.nextNode())) { var par = n.parentNode; if (par.closest && (par.closest('.w') || par.closest('.spk') || par.closest('.para-en') || par.tagName === 'BUTTON')) continue; list.push(n); }
        list.forEach(function (t) { var s = D.el('span', 'pn'); t.parentNode.replaceChild(s, t); s.appendChild(t); });
        units = [].slice.call(reading.querySelectorAll('.w,.pn'));
      }
      function hideAll(on) { units.forEach(function (u) { u.style.visibility = on ? 'hidden' : ''; }); }
      function startPace(wpm) {
        stopPlay(); prep(); pacing = true; paceBox.hidden = true; note.textContent = ''; bPace.textContent = 'Stop'; qbox.style.display = 'none'; hideAll(true);
        var i = 0, ms = 60000 / wpm;
        (function step() {
          if (!pacing) return;
          while (i < units.length) { var u = units[i++]; u.style.visibility = ''; if (u.classList.contains('w')) { timer = setTimeout(step, ms); return; } }
          timer = setTimeout(function () { if (!pacing) return; pacing = false; hideAll(true); bPace.textContent = 'Read at a pace'; qbox.style.display = ''; note.textContent = ''; note.appendChild(document.createTextNode('The text is hidden. Answer from what you read. ')); note.appendChild(D.btn('Show the text again', 'btn small ghost', function () { hideAll(false); note.textContent = ''; })); }, Math.max(1500, ms * 2));
        })();
      }
      function endPace(restore) { clearTimeout(timer); pacing = false; bPace.textContent = 'Read at a pace'; qbox.style.display = ''; if (restore && units) hideAll(false); }

      /* questions, under the text */
      var qbox = D.el('div', 'qbox'), saved = getAns(akey) || {}, qs = it.questions || [];
      function keep(i, v) { saved[i] = v; setAns(akey, saved); }
      if (qs.length) qbox.appendChild(D.el('h2', null, 'Questions'));
      qs.forEach(function (q, i) {
        q = trueFirst(q);
        var bx = D.el('div', 'stack'); bx.style.marginBottom = '18px';
        var p = D.el('p', null, (i + 1) + '. '), qt = D.el('span', null, q.q); if (D.guess(q.q, true) === 'x') qt.lang = D.lang.bcp; p.appendChild(qt); p.style.marginBottom = '2px'; bx.appendChild(p);
        var fb = D.el('div', 'fb'); fb.setAttribute('aria-live', 'polite');
        var wrong = 0;
        if (q.options) {
          var opts = D.el('div', 'opts'), bs = [], lock; opts.setAttribute('role', 'group'); opts.setAttribute('aria-label', q.q);
          q.options.forEach(function (o, k) {
            var b = D.el('button', 'opt', o); b.type = 'button'; b.setAttribute('aria-pressed', 'false'); bs.push(b);
            b.addEventListener('click', function () {
              if (saved[i]) return;
              bs.forEach(function (z) { z.setAttribute('aria-pressed', 'false'); }); b.setAttribute('aria-pressed', 'true');
              if (k === q.answer) { b.classList.add('good'); fb.className = 'fb good'; fb.textContent = 'Right.'; D.errorClear(ref, q.q); keep(i, { ok: true }); lock(); }
              else { b.classList.add('bad'); b.disabled = true; fb.className = 'fb bad'; D.fbText(fb, 'Not that one. Try another.'); wrong++; D.error({ ref: ref, q: q.q, x: q.options[q.answer], given: o, rule: '' }); if (wrong === 1) opts.appendChild(D.btn('Show answer', 'btn small ghost', function () { bs[q.answer].classList.add('good'); fb.textContent = ''; keep(i, { ok: false, shown: true }); lock(); })); }
            });
          });
          lock = function () { bs.forEach(function (b) { b.disabled = true; }); var sh = opts.querySelector('.btn'); if (sh) sh.remove(); };
          (D.tfOrder(q.options) || bs.slice().sort(function (a, b) { return D.hash(q.q + a.textContent) < D.hash(q.q + b.textContent) ? -1 : 1; }).map(function (b) { return bs.indexOf(b); })).forEach(function (k) { opts.appendChild(bs[k]); });
          bx.appendChild(opts);
          D.qEn(q, p, bs);
          if (saved[i]) { bs[q.answer].classList.add('good'); lock(); if (saved[i].ok) { fb.className = 'fb good'; fb.textContent = 'Right.'; } }
        } else {
          D.qEn(q, p, null);
          var f = box({ label: 'Answer to question ' + (i + 1) }), r = D.el('div', 'row'), tries = 0, shown, acc = q.accept || [];
          f.dataset.exp = acc.join(' ');   /* what the answer is written in: a Greek adapter types Greek letters only where it is Greek */
          var keptLook = function () { f.value = saved[i].given || ''; f.readOnly = true; go.disabled = true; f.classList.remove('good', 'bad'); fb.className = 'fb'; fb.innerHTML = D.keptText(acc[0] || ''); if (shown) shown.remove(); };
          var go = D.btn('Check', 'btn small', function () {
            if (saved[i]) return; if (!f.value.trim()) { fb.className = 'fb'; fb.textContent = 'Write your answer first.'; return; }
            var g = D.grade(f.value, { x: acc[0], alts: acc.slice(1) }); if (!g.ok && !g.near && D.holds(f.value, acc)) g = { ok: true, near: false, whole: true };
            D.clear(fb);
            /* a slip of the accent (Greek): amber, the slip named, typed again */
            if (!g.ok && g.near) { tries++; f.classList.remove('good', 'bad'); f.classList.add('near'); fb.className = 'fb near'; fb.innerHTML = D.missHead('Almost.'); fb.appendChild(document.createTextNode(D.dot(g.note || 'Look at the accents.'))); D.error({ ref: ref, q: q.q, x: acc[0], given: f.value, rule: g.note || '' }); return; }
            if (g.ok) { f.classList.add('good'); f.classList.remove('bad'); fb.className = 'fb good'; fb.textContent = g.near ? D.nearText(g) : 'Right.'; if (g.whole) { fb.appendChild(document.createTextNode(' The short answer: ')); fb.appendChild(D.target(acc[0])); } D.errorClear(ref, q.q); keep(i, { ok: true, given: f.value }); f.readOnly = true; go.disabled = true; if (shown) shown.remove(); }
            else {
              tries++; f.classList.add('bad'); fb.className = 'fb bad';
              if (tries === 1) { var hq = D.hintFor(f.value, acc); D.fbText(fb, ['Not quite.', toks(f.value).length < 2 && !/accent|spelling|ends|verb/.test(hq) ? '' : D.missSay(hq), 'Look at the text again.'].filter(Boolean).join(' ')); }
              else { var b = bestAlt(f.value, acc[0], acc.slice(1)); fb.innerHTML = D.missHead('Not quite.'); fb.appendChild(D.html('span', 'fixline', b.html)); }
              D.error({ ref: ref, q: q.q, x: acc[0], given: f.value, rule: '' });
              /* Keep mine only where nothing is known to be wrong (D.keepOk); a kept answer stays among the mistakes */
              var mayKeep = D.keepOk(f.value, acc);
              if (tries >= 2 && mayKeep) D.keepMine(fb, function () { keep(i, { ok: false, kept: true, given: f.value }); keptLook(); });
              if (tries === 2 && !shown) { shown = D.btn('Show answers', 'btn small ghost', function () { fb.className = 'fb'; fb.textContent = ''; fb.appendChild(D.target(acc[0])); keep(i, { ok: false, shown: true }); f.readOnly = true; go.disabled = true; shown.remove(); if (f.value.trim() && mayKeep) D.keepMine(fb, function () { keep(i, { ok: false, kept: true, given: f.value }); keptLook(); }); }); r.appendChild(shown); }
            }
          });
          f.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); go.click(); } });
          bx.appendChild(f); r.insertBefore(go, r.firstChild); bx.appendChild(r);
          if (saved[i]) { f.readOnly = true; go.disabled = true; if (saved[i].ok) { f.value = saved[i].given || ''; f.classList.add('good'); fb.className = 'fb good'; fb.textContent = 'Right.'; } else if (saved[i].kept) keptLook(); else { fb.appendChild(D.target(acc[0] || '')); } if (f.fit) setTimeout(f.fit, 0); }
        }
        bx.appendChild(fb); qbox.appendChild(bx);
      });

      /* beside the text: words first, then notes, then who is who */
      var side = D.el('div', 'stick'); side.style.position = 'static'; side.style.maxHeight = 'none'; side.style.overflow = 'visible';
      /* closed at first: every word of the text can be clicked, and an open list beside the text answers its questions */
      if (it.gloss && it.gloss.length) {
        var gd = D.el('details', 'glosslist'); gd.appendChild(D.el('summary', null, 'Words in this text, ' + it.gloss.length));
        var ul = D.el('ul', 'words2');
        it.gloss.forEach(function (g) { var li = D.el('li'); li.appendChild(D.target(g.x)); li.appendChild(D.el('span', 'muted', g.en)); ul.appendChild(li); });
        gd.appendChild(ul); side.appendChild(gd);
      }
      var nt = it.notes || '';
      if (nt && nt.length) {
        side.appendChild(D.el('h2', null, 'Notes'));
        (Array.isArray(nt) ? nt : [nt]).forEach(function (t) { side.appendChild(D.el('p', null, t)); });
      }
      var left = D.el('div');
      left.appendChild(clickHelp); left.appendChild(hush);
      left.appendChild(reading); left.appendChild(note); left.appendChild(qbox);
      if (typeof it.recap === 'string' && it.recap) {
        var rc = D.el('details', 'panel recap'); rc.open = !D.isDone(c.id, part, it.id); rc.appendChild(D.el('summary', null, 'The story so far')); rc.appendChild(D.el('p', null, it.recap));
        if ((it.cast || []).length) { rc.appendChild(D.el('h3', null, 'Who is who')); var cl = D.el('ul', 'castlist'); it.cast.forEach(function (x) { var li = D.el('li'); li.appendChild(D.el('b', null, x[0])); li.appendChild(document.createTextNode(': ' + x[1])); cl.appendChild(li); }); rc.appendChild(cl); }
        host.appendChild(rc);
      }
      if (part === 'story' && !(it.cast || []).length) { var pp = people(); if (pp) host.appendChild(pp); }
      host.appendChild(tools); host.appendChild(paceBox);
      var split = D.el('div', 'split'); split.appendChild(left); split.appendChild(side); host.appendChild(split); if (voiced && (it.listenFirst || D.setting('listenFirst')) && !D.isDone(c.id, part, it.id)) setFirst(true, false);
      host.appendChild(foot(c, part, it.id, { check: function () { return { left: qs.filter(function (q, i) { return !saved[i]; }).length, one: 'question is', what: 'questions are', word: 'not answered' }; } }));
    };
  }
  D.screen('part:story', view('story'));
  D.screen('part:texts', view('texts'));

  /* ---- reading page: level and topic chips, stories apart from texts ---- */
  var TOPIC_WORDS = [
    ['Food & eating', /food|eat|meal|restaurant|caf[eé]|cook|order|breakfast|dinner|lunch|drink|bar\b/i], ['Shopping', /shop|buy|market|price|store|pay/i],
    ['Work & employment', /work|job|office|career|boss|interview/i], ['Travel & transport', /travel|trip|journey|transport|bus\b|flight|holiday|direction|where things|moving/i],
    ['Health', /health|doctor|ill\b|sick|pain|hospital|medic/i], ['Body & appearance', /body|appearance|describe|look like|clothes/i],
    ['Housing', /home|house|flat|rent|room|neighbour|barrio/i], ['Education', /school|study|learn|class|education|universit/i],
    ['Leisure', /leisure|free time|hobby|sport|music|film|plans|weekend|party|holiday/i], ['Relationships', /family|friend|relationship|love|marri|people and things|meet someone/i],
    ['Media & information', /news|media|information|internet|phone|message|writing|letter/i], ['Services', /service|bank|post|repair|getting things done|complain|favour|nicely/i],
    ['Geography & nature', /weather|nature|geograph|city|country|place/i], ['Character & feeling', /feel|mood|character|emotion|opinion|like\b/i],
    ['Politics & society', /politic|society|law|vote|government|argu/i], ['Economy & industry', /econom|industr|business|money/i],
    ['Science & technology', /science|technolog|computer/i], ['Arts', /art\b|arts|paint|theatre|book|literat/i], ['Religion & philosophy', /religio|philosoph|belief/i], ['Personal identity', /identity|yourself|who you are|name|age\b/i]
  ];
  var UNITS_TOPIC = 'From the units';
  function readState() { try { return JSON.parse(sessionStorage.getItem(D.key('readf')) || 'null') || {}; } catch (e) { return {}; } }
  function saveState(o) { try { sessionStorage.setItem(D.key('readf'), JSON.stringify(o)); } catch (e) { /* none */ } }
  D.screen('reading', function (host) {
    host.classList.add('wide'); markReading();
    host.appendChild(D.el('h1', null, 'Reading'));
    host.appendChild(D.el('p', 'muted', 'The stories are one serial: read them in order. Texts stand alone: read what interests you.'));
    var chapters = D.course().chapters || [], q = '', texts = 60, saved = readState();
    var libTopics = {}, entries = [], bands = [];
    chapters.forEach(function (c) {
      if (bands.indexOf(c.band) < 0) bands.push(c.band);
      if (c.library) { libTopics[c.band] = libTopics[c.band] || []; if (libTopics[c.band].indexOf(c.title) < 0) libTopics[c.band].push(c.title); }
    });
    function topicOfUnit(c) {
      var t = c.title || '', hit = null; TOPIC_WORDS.some(function (tw) { if (tw[1].test(t) && (libTopics[c.band] || []).indexOf(tw[0]) >= 0) { hit = tw[0]; return true; } return false; });
      return hit || UNITS_TOPIC;
    }
    chapters.forEach(function (c) {
      var tp = c.library ? c.title : topicOfUnit(c);
      (c.storyIndex || []).forEach(function (e) { entries.push({ part: 'story', c: c, e: e, topic: tp }); });
      (c.textIndex || []).forEach(function (e) { entries.push({ part: 'texts', c: c, e: e, topic: tp }); });
    });
    var start = D.setting('startBand'); if (!start) { try { var ns = D.nextStep(); start = ns && ns.c && ns.c.band; } catch (e) { start = ''; } }
    var level = saved.level != null ? saved.level : (start && bands.indexOf(start) >= 0 ? start : ''), topic = saved.topic || '';
    q = saved.q || '';
    var lvBar = D.el('div', 'chipsbar'), tpBar = D.el('div', 'chipsbar'), body = D.el('div');
    var sb = D.el('input', 'field'); sb.type = 'search'; sb.placeholder = 'Search a title or topic'; sb.setAttribute('aria-label', 'Search a title or topic'); sb.style.maxWidth = '420px'; sb.style.margin = '12px 0'; sb.value = saved.qraw || '';
    var t = 0; sb.addEventListener('input', function () { clearTimeout(t); t = setTimeout(function () { q = fold(sb.value.trim()); texts = 60; draw(); }, 120); });
    if (sb.value) q = fold(sb.value.trim());
    host.appendChild(lvBar); host.appendChild(tpBar); host.appendChild(sb); host.appendChild(body);
    function remember() { saveState({ level: level, topic: topic, qraw: sb.value }); }
    function chip(bar, label, on, fn, title) { var b = D.btn(label, 'chip2', fn); b.setAttribute('aria-pressed', on ? 'true' : 'false'); if (title) b.title = title; bar.appendChild(b); }
    function topicsFor() {
      var out = [], seen = {};
      (level ? [level] : bands).forEach(function (b) { (libTopics[b] || []).forEach(function (n) { if (!seen[n]) { seen[n] = 1; out.push(n); } }); });
      out.sort();
      if (entries.some(function (x) { return x.topic === UNITS_TOPIC && (!level || x.c.band === level); })) out.push(UNITS_TOPIC);
      return out;
    }
    function chips() {
      D.clear(lvBar); D.clear(tpBar);
      chip(lvBar, 'All levels', !level, function () { level = ''; texts = 60; draw(); });
      bands.forEach(function (b) { chip(lvBar, levelOf(b), level === b, function () { level = b; texts = 60; draw(); }, levelOf(b)); });
      var tps = topicsFor();
      if (topic && tps.indexOf(topic) < 0) topic = '';
      chip(tpBar, 'All topics', !topic, function () { topic = ''; texts = 60; draw(); });
      tps.forEach(function (n) { chip(tpBar, n, topic === n, function () { topic = n; texts = 60; draw(); }); });
    }
    function match(x) {
      if (level && x.c.band !== level) return false;
      if (topic && (x.part === 'story' || x.topic !== topic)) return false;
      if (!q) return true;
      var hay = fold(x.e.title + ' ' + D.titleEn(x.e.id, x.e.title) + ' ' + x.c.title + ' ' + x.topic);
      return q.split(/\s+/).every(function (w) { return hay.indexOf(w) >= 0; });
    }
    function row(x) {
      var r = D.el('li', 'partrow readrow'), k = x.c.id + '/' + x.part + '/' + x.e.id, p = D.get('prog', {}), mark = p.done && p.done[k] ? 'done' : p.half && p.half[k] ? 'half' : '';
      var tk = D.el('span', mark === 'done' ? 'tick' : mark === 'half' ? 'halftick' : 'notick', mark === 'done' ? '✓' : mark === 'half' ? '◐' : ''); tk.setAttribute('aria-label', mark === 'done' ? 'Read' : mark === 'half' ? 'Started' : ''); r.appendChild(tk);
      var a = D.nameNode(x.e.id, x.e.title, x.part, 'a'), te = D.teNode(x.e.id, x.e.title, 'te'); a.href = '#/ch/' + x.c.id + '/' + x.part + '/' + encodeURIComponent(x.e.id); if (mark === 'done') a.className = 'done'; var tw = D.el('span'); tw.appendChild(a); r.appendChild(tw); r.appendChild(te || D.el('span')); if (nextPart && x.part === 'story' && x.c.id === nextPart.c.id && x.e.id === nextPart.e.id) { tw.appendChild(document.createTextNode(' ')); tw.appendChild(D.el('span', 'nexttag', 'next')); }
      var sub = levelOf(x.c.band) + ' \u00B7 ' + (x.part === 'story' || x.c.library ? '' : 'from ') + x.c.title;
      r.appendChild(D.el('span', 'muted small rsub', sub + (x.e.w ? ' \u00B7 ' + x.e.w + ' words' : '')));
      return r;
    }
    var nextPart = D.storyDue();
    function draw() {
      chips(); D.clear(body); remember();
      var st = entries.filter(function (x) { return x.part === 'story' && match(x); }), tx = entries.filter(function (x) { return x.part === 'texts' && match(x); });
      if (st.length) {
        body.appendChild(D.el('h2', null, 'Stories')); body.appendChild(D.el('p', 'muted small', 'The serial, in order.'));
        var ul = D.el('ol', 'steps'); st.forEach(function (x) { ul.appendChild(row(x)); }); body.appendChild(ul);
      }
      if (tx.length) {
        body.appendChild(D.el('h2', null, 'Texts')); body.appendChild(D.el('p', 'muted small', tx.length + (tx.length === 1 ? ' text' : ' texts') + '. Separate pieces, in any order.'));
        var ul2 = D.el('ul', 'steps'); tx.slice(0, texts).forEach(function (x) { ul2.appendChild(row(x)); }); body.appendChild(ul2);
        if (tx.length > texts) body.appendChild(D.btn('Show more texts', 'btn', function () { texts += 60; draw(); }));
      }
      if (!st.length && !tx.length) body.appendChild(D.el('p', 'muted', 'Nothing matches. Try another level or topic.'));
    }
    draw();
  });
  D.screen('library', function () { location.replace('#/reading'); });

  /* ================= listening: follow, then dictation ================= */
  D.screen('part:listen', function (host, args) {
    var c = args.ch, it = args.item;
    if (!it) { host.appendChild(D.el('p', 'muted', 'Nothing here yet.')); return; }
    var lines = it.lines || [], ref = c.id + '/listen/' + it.id, key = 'ls/' + ref, storyName = String(it.title || '').replace(/^Dictation:\s*/i, '');
    (function () {
      var sm = (c.story || []).filter(function (z) { return z.title === storyName || (storyName && fold(z.title) === fold(storyName)); })[0];
      if (!sm) return;
      var have = {}; flat(sm).forEach(function (z) { have[fold(z.x)] = 1; });
      var keep = lines.filter(function (l) { return have[fold(l.x)]; });
      if (keep.length >= 3) lines = keep;
    })();
    var st = D.get('ans', {})[key] || { i: 0, got: [], mode: null };
    function save() { D.update('ans', {}, function (a) { a[key] = st; }); }
    var hasAny = lines.some(function (l) { return D.hasAudio(l.x); });
    var memory = !hasAny && st.mode === 'memory';
    var stopFollow = function () { };
    function stopAll() { stopFollow(); D.stopAudio(); }

    head(host, c, 'listen', it, /^Dictation:/i.test(it.title || '') ? 'Dictation from the story \u201C' + storyName + '\u201D' : (it.title || 'Dictation'));
    var card1 = D.el('div', 'set'), card2 = D.el('div', 'set'), foot2 = D.el('div');

    if (!hasAny && !memory) {
      card1.appendChild(D.el('h3', null, 'No recordings for this exercise'));
      card1.appendChild(D.el('p', null, 'There is no audio for these sentences yet, so there is nothing to listen to. You can still practise the same sentences by reading, covering and writing from memory.'));
      card1.appendChild(D.btn('Read, cover, write from memory', 'btn primary', function () { st.mode = 'memory'; save(); D.reroute(); }));
      host.appendChild(card1); host.appendChild(foot(c, 'listen', it.id)); return;
    }

    /* 1: listen and follow */
    if (hasAny) {
      card1.appendChild(D.el('h3', null, '1. Listen and follow'));
      card1.appendChild(D.el('p', 'muted', 'Listen once or twice and follow the sense. The text is hidden until you want it. Then write it down line by line.'));
      var player = null, cur = 0, status = D.el('span', 'muted small'), shownText = false, lineEls = [];
      status.setAttribute('aria-live', 'polite');
      var bAll = D.btn('Play it all', 'btn', function () { run(1); }), bSl = D.btn('Slow', 'btn', function () { run(0.8); });
      var bTxt = D.btn('Show the text', 'btn', function () { shownText = !shownText; textBox.hidden = !shownText; bTxt.textContent = shownText ? 'Hide the text' : 'Show the text'; });
      var textBox = D.el('div', 'reading'); textBox.hidden = true;
      var bEnT = D.btn('Show English', 'btn small', function () { var on = textBox.classList.toggle('withen'); ens.forEach(function (e) { e.hidden = !on; }); bEnT.textContent = on ? 'Hide English' : 'Show English'; }), ens = [];
      lines.forEach(function (l) { var p = D.el('p', 'sent'); p.appendChild(D.target(l.x)); if (l.en) { var e = D.el('span', 'muted small', l.en); e.className = 'muted small dicten'; e.hidden = true; ens.push(e); p.appendChild(e); } lineEls.push(p); textBox.appendChild(p); });
      if (ens.length) textBox.appendChild(bEnT);
      function setLabels() { bAll.textContent = cur === 1 ? 'Stop' : 'Play it all'; bSl.textContent = cur === 0.8 ? 'Stop' : 'Slow'; if (!cur) { status.textContent = ''; lineEls.forEach(function (p) { p.classList.remove('on'); }); } }
      function stop() { var p = player; player = null; cur = 0; if (p) p.stop(); setLabels(); }
      stopFollow = stop;
      function run(rate) {
        if (cur === rate) { stop(); return; }
        stop(); cur = rate; setLabels();
        var mine = D.playAll(lines, function (s) {
          if (s) { var k = lines.indexOf(s); status.textContent = 'Line ' + (k + 1) + ' of ' + lines.length; lineEls.forEach(function (p, z) { p.classList.toggle('on', z === k); }); }
          else if (player === mine) { player = null; cur = 0; setLabels(); }
        }, rate);
        player = mine;
      }
      var r1 = D.el('div', 'row'); r1.appendChild(bAll); r1.appendChild(bSl); r1.appendChild(bTxt); r1.appendChild(status);
      card1.appendChild(r1); card1.appendChild(textBox); host.appendChild(card1);
    }

    /* Russian or Arabic written in Latin letters is compared with the line as it sounds */
    function latin(v, line) { return /^(ru|ar|lev)$/.test(D.lang.code) && /[a-z]/i.test(v) && !/[\u0400-\u04FF\u0620-\u064A]/.test(v); }
    function model(v, line) { return latin(v, line) && line.tr ? line.tr : line.x; }
    /* every word that was said has to be there: a pronoun that could be left out in a sentence of one's own cannot be left out here */
    function heard(g, v, line) { if (!g.ok || D.lang.dir === 'rtl' || /[A-Za-z]/.test(v) && /[^\u0000-\u024F]/.test(line.x)) return g; var n = toks(v).length; return [line.x].concat(line.alts || []).some(function (x) { return toks(x).length === n || fold(toks(x).join('')) === fold(toks(v).join('')); }) ? g : { ok: false, near: false, note: '' }; }
    /* 2: dictation, line by line */
    host.appendChild(card2); host.appendChild(foot2);
    var timer = 0;
    function draw() {
      clearTimeout(timer); D.clear(card2); D.clear(foot2);
      var i = st.i, n = lines.length;
      if (i >= n) return finish();
      var line = lines[i], got = st.got[i];
      card2.appendChild(D.el('h3', null, (hasAny ? '2. Dictation: ' : '') + 'Line ' + (i + 1) + ' of ' + n));
      if (D.sound && D.sound.typeNote) card2.appendChild(D.el('p', 'muted small', D.sound.typeNote));
      var bar = D.el('div', 'bar'), bi = D.el('i'); bi.style.width = Math.round(i / n * 100) + '%'; bar.appendChild(bi); bar.style.marginBottom = '14px'; card2.appendChild(bar);
      var tools = D.el('div', 'tools');
      if (memory) {
        var show = D.el('div', 'reading'); show.style.minHeight = '2.6em'; show.setAttribute('aria-live', 'polite');
        var bShow = D.btn('Show the sentence for a few seconds', 'btn', function () {
          D.clear(show); show.appendChild(D.target(line.x)); bShow.disabled = true;
          timer = setTimeout(function () { D.clear(show); bShow.disabled = false; bShow.textContent = 'Show it again'; }, 4500);
        });
        tools.appendChild(bShow); card2.appendChild(tools); card2.appendChild(show);
      } else {
        var ok = D.hasAudio(line.x);
        var bPlay = D.btn('Play', 'btn', function () { stopFollow(); bPlay.textContent = 'Replay'; D.say(line); }), bSlow = D.btn('Slow', 'btn', function () { stopFollow(); D.say(line, 0.8); });
        bPlay.disabled = bSlow.disabled = !ok; tools.appendChild(bPlay); tools.appendChild(bSlow);
        if (!ok) tools.appendChild(D.el('span', 'muted small', 'No recording for this line.'));
        card2.appendChild(tools);
      }
      var f = box({ label: 'Write line ' + (i + 1), value: got ? got.given : '' }), fb = D.el('div', 'fb'), en = D.el('div', 'muted');
      fb.setAttribute('aria-live', 'polite'); card2.appendChild(f); card2.appendChild(fb);
      f.addEventListener('input', stopAll);
      f.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); check(true); } });
      var row = D.el('div', 'row'); row.style.marginTop = '10px';
      var bCheck = D.btn('Check', 'btn primary', function () { check(true); }), bEn = D.btn('Show English', 'btn', function () { en.hidden = !en.hidden; bEn.textContent = en.hidden ? 'Show English' : 'Hide English'; });
      var bNext = D.btn(i === n - 1 ? 'Finish' : 'Next line', 'btn', function () { stopAll(); if (!st.got[i]) { st.got[i] = { given: f.value, ok: false, skipped: true }; } st.i = i + 1; save(); draw(); });
      var bPrev = D.btn('Previous', 'btn ghost', function () { stopAll(); st.i = i - 1; save(); draw(); });
      if (i > 0) row.appendChild(bPrev);
      var bAns = D.btn('Show answer', 'btn', function () { showAns(true); });
      row.appendChild(bCheck); row.appendChild(bAns);
      if (line.en) { en.textContent = line.en; en.hidden = true; row.appendChild(bEn); }
      row.appendChild(bNext); card2.appendChild(row); if (line.en) card2.appendChild(en);
      function check(bump) {
        if (!f.value.trim()) { fb.className = 'fb'; fb.textContent = 'Write what you heard first.'; return; }
        var g = heard(D.grade(f.value, { x: line.x, alts: line.alts, tr: line.tr, dict: 1 }), f.value, line), prev = st.got[i] || {}, tries = prev.tries || 0;
        if (bump && !g.ok) tries++;
        else if (!g.ok && !tries) tries = 1;
        var rec = { given: f.value, ok: g.ok, err: !!prev.err, tries: tries };
        if (!g.ok && !rec.err) { rec.err = true; D.error({ ref: ref, q: 'Dictation, line ' + (i + 1), x: line.x, given: f.value, rule: '' }); }
        if (g.ok && rec.err) { D.errorClear(ref, 'Dictation, line ' + (i + 1)); rec.err = false; }
        st.got[i] = rec; save();
        f.classList.toggle('good', g.ok); f.classList.toggle('bad', !g.ok && !g.near); f.classList.toggle('near', !g.ok && !!g.near); D.clear(fb);
        fb.className = 'fb ' + (g.ok ? 'good' : g.near ? 'near' : 'bad');
        if (g.ok) { fb.textContent = g.near ? D.nearText(g) : 'Right.'; }
        else if (g.near) { fb.innerHTML = D.missHead('Almost.'); fb.appendChild(document.createTextNode(D.dot(g.note || 'Look at the accents.'))); }
        else if (tries <= 1) { D.fbText(fb, 'Not quite. ' + (latin(f.value, line) && g.note || dictHint(f.value, model(f.value, line)))); }
        else {
          D.fbText(fb, 'Not quite. Your line, with what is missing underlined and what is extra crossed out:');
          var b2 = bestAlt(f.value, model(f.value, line)); fb.appendChild(D.html('span', 'fixline', b2.html)); if (g.note) fb.appendChild(D.el('div', 'small', g.note));
        }
        if (g.ok || tries > 1) { if (line.en) { en.hidden = false; bEn.textContent = 'Hide English'; } if (line.tr) fb.appendChild(D.el('div', 'tr', line.tr)); }
      }
      function showAns(keep) {
        var prev = st.got[i] || {};
        if (keep) { if (prev.err) D.errorClear(ref, 'Dictation, line ' + (i + 1)); st.got[i] = { given: f.value, ok: false, shown: true, err: false, tries: prev.tries || 0 }; save(); }
        stopAll(); f.readOnly = true; f.classList.remove('good', 'bad'); D.clear(fb); fb.className = 'fb';
        fb.appendChild(D.el('div', 'small muted', 'What you wrote, with what is missing underlined and what is extra crossed out:'));
        fb.appendChild(D.html('div', 'fixline', D.diff(f.value, model(f.value, line))));
        var an = D.el('div'); an.appendChild(D.el('span', 'small muted', 'Answer: ')); an.appendChild(D.target(line.x)); fb.appendChild(an);
        if (line.tr) fb.appendChild(D.el('div', 'tr', line.tr));
        if (line.en) { en.hidden = false; bEn.textContent = 'Hide English'; }
        bCheck.disabled = true; bAns.disabled = true;
      }
      if (got && got.shown) showAns(false);
      else if (got && got.given && !got.skipped) check(false);
      f.focus();
    }
    function finish() {
      var right = st.got.filter(function (g) { return g && g.ok; }).length;
      card2.appendChild(D.el('h3', null, 'All lines done'));
      card2.appendChild(D.el('p', null, right + ' of ' + lines.length + ' lines were right when you last checked them. The whole text is below.'));
      var rd = D.el('div', 'reading');
      lines.forEach(function (l) { var p = D.el('p'); p.appendChild(D.target(l.x)); var s = D.sayBtn(l.x); if (s) p.appendChild(s); if (l.en) p.appendChild(D.el('span', 'muted small', '  ' + l.en)); rd.appendChild(p); });
      card2.appendChild(rd);
      var row = D.el('div', 'row'); row.appendChild(D.btn('Go through it again', 'btn', function () { st.i = 0; st.got = []; save(); draw(); })); card2.appendChild(row);
      foot2.appendChild(foot(c, 'listen', it.id, { check: function () { return { left: lines.filter(function (l, k) { var g = st.got[k]; return !(g && (g.ok || g.shown)); }).length, what: 'lines', one: 'line is' }; } }));
    }
    draw();
  });

  /* ================= listening: hear it, answer, then read what was said ================= */
  var HEARKIND = { news: 'News', report: 'A report', talk: 'A talk', interview: 'An interview', conversation: 'A conversation', discussion: 'A discussion', message: 'A message', messages: 'Messages', paper: 'A listening paper', dialect: 'Spoken dialect' };
  D.screen('part:hear', function (host, args) {
    var c = args.ch, it = args.item;
    if (!it) { host.appendChild(D.el('p', 'muted', 'Nothing here yet.')); return; }
    var sents = flat(it), ref = c.id + '/hear/' + it.id, key = 'hr/' + ref, st = getAns(key) || {};
    var heard = sents.filter(function (s) { return D.hasAudio(s.x); }), hasAudio = heard.length > 0, qs = it.questions || [];
    function save() { setAns(key, st); }
    head(host, c, 'hear', it, it.title || 'Listening');

    var rows = [], chips = [], player = null, rate = 0, at = -1;
    var about = [HEARKIND[it.kind] || '', it.speakersNote ? String(it.speakersNote).replace(/[.\s]+$/, '') : ''].filter(Boolean).map(function (x) { return x.charAt(0).toUpperCase() + x.slice(1); }).join('. ');
    if (about) host.appendChild(D.el('p', 'muted', D.dot(about)));
    if (hasAudio) host.appendChild(D.el('p', 'lead', it.twice && !st.open && !st.checked ? 'Read the questions first. You can hear this twice, as in an exam. When you have checked your answers you can listen again, slowly or line by line.' : it.once && !st.open && !st.checked ? 'Read the questions first. You hear this once, as in an exam. When you have checked your answers you can listen again, slowly or line by line.' : 'Listen and answer the questions. Play it again whenever you like.'));

    /* the player: all of it, slowly, or from any line. A piece marked once is heard once, whole; the rest opens when the answers have been checked. */
    /* a piece marked once is heard once, whole; one marked twice, twice (the Greek exam plays everything twice). */
    function nHeard() { return it.twice ? (st.plays || 0) : st.heard ? 1 : 0; }
    function spent() { return nHeard() >= (it.twice ? 2 : 1); }
    function once() { return !!(it.once || it.twice) && hasAudio && qs.length > 0 && !st.checked && !st.open; }
    var box = D.el('div', 'set hearbox');
    if (hasAudio) {
      var status = D.el('span', 'muted small'), bPlay = D.btn('Play', 'btn primary', function () { play(1); }), bSlow = D.btn('Slow', 'btn', function () { play(0.8); }), bGo = D.btn('', 'btn', function () { play(1, at); }), bTxt = D.btn('Show the text', 'btn', function () { st.text = !st.text; save(); text(); labels(); }), r1 = D.el('div', 'row');
      status.setAttribute('aria-live', 'off'); bGo.hidden = true;
      r1.appendChild(bPlay); r1.appendChild(bSlow); r1.appendChild(bGo); if (qs.length) r1.appendChild(bTxt); r1.appendChild(status); box.appendChild(r1);
      if (heard.length > 1) {
        box.appendChild(D.el('p', 'muted small hearhelp', 'Press a number to hear it from that line on.'));
        var strip = D.el('div', 'hearlines'); strip.setAttribute('role', 'group'); strip.setAttribute('aria-label', 'Lines');
        sents.forEach(function (s, i) {
          var b = D.btn(String(i + 1), 'chip', function () { play(rate || 1, i, true); }), ok = heard.indexOf(s) >= 0;
          b.setAttribute('aria-label', 'Play from line ' + (i + 1) + (s.s ? ', ' + speakerName(s.s) : '')); if (s.s) b.title = speakerName(s.s); if (!ok) { b.disabled = true; b.title = 'No recording'; }
          chips.push(b); strip.appendChild(b);
        });
        box.appendChild(strip);
      }
      var onceNote = D.el('p', 'muted hearhelp'), extras = [bSlow].concat([].slice.call(box.querySelectorAll('.hearhelp,.hearlines'))); onceNote.setAttribute('aria-live', 'polite'); box.appendChild(onceNote);
      if (heard.length < sents.length) box.appendChild(D.el('p', 'muted small hearhelp', (sents.length - heard.length) + (sents.length - heard.length === 1 ? ' line has' : ' lines have') + ' no recording yet. You can read ' + (sents.length - heard.length === 1 ? 'it' : 'them') + ' in what was said.'));
    } else {
      box.appendChild(D.el('h3', null, 'No recording yet'));
      box.appendChild(D.el('p', null, 'There is no recording of this yet. You can read it instead and answer the same questions.'));
      if (!st.open) { var bRead = D.btn('Read it', 'btn primary', function () { st.open = true; save(); bRead.remove(); draw(); }); box.appendChild(bRead); }
    }
    host.appendChild(box);
    function labels() {
      var o = once(); extras.forEach(function (e) { e.hidden = o; });
      bPlay.hidden = o && (spent() || !rate && at >= 0); bPlay.textContent = rate === 1 ? (o ? 'Pause' : 'Stop') : o ? (it.twice && nHeard() ? 'Play it once more' : 'Play it') : (it.once || it.twice) && nHeard() ? 'Listen again' : 'Play'; bSlow.textContent = rate === 0.8 ? 'Stop' : 'Slow';
      onceNote.textContent = o && spent() ? 'You have heard it' + (it.twice ? ' twice' : '') + '. Answer what you can, then press Check. After that you can listen again.' : o && it.twice && nHeard() ? 'That was the first time. You can hear it once more.' : '';
      onceNote.hidden = !onceNote.textContent;
      bTxt.hidden = !!st.open; bTxt.textContent = st.text ? 'Hide the text' : 'Show the text'; bGo.hidden = !!rate || at < (o ? 0 : 1) || o && spent(); bGo.textContent = 'Go on from line ' + (at + 1);
      status.textContent = rate ? 'Line ' + (at + 1) + ' of ' + sents.length + (sents[at] && sents[at].s ? ', ' + speakerName(sents[at].s) : '') : '';
      chips.forEach(function (b, i) { b.setAttribute('aria-pressed', rate && i === at ? 'true' : 'false'); });
      rows.forEach(function (r, i) { r.classList.toggle('on', !!rate && i === at); });
    }
    function stop() { var p = player; player = null; rate = 0; if (p) p.stop(); labels(); }
    function play(r, from, again) {
      if (rate === r && !again) { stop(); return; }
      stop(); rate = r; if (from == null) at = -1;
      var mine = D.playAll(sents.slice(from || 0), function (s) {
        if (player && player !== mine) return;
        if (s) { at = sents.indexOf(s); labels(); }
        else if (mine && player === mine) { player = null; rate = 0; if (at === sents.indexOf(heard[heard.length - 1])) { at = -1; if (it.twice) { if ((st.plays || 0) < 2 && !st.checked && !st.open) { st.plays = (st.plays || 0) + 1; save(); } } else if (it.once && !st.heard) { st.heard = D.now(); save(); } } labels(); }
      }, r);
      player = mine; labels();
    }

    /* questions, worked as one set */
    var inst = null, body = D.el('div'); host.appendChild(body);
    var rd = D.readCtx(c, it, 'hear');
    function transcript() {
      var sec = D.el('section', 'heartext'), h2; h2 = D.el('h2', null, hasAudio ? 'What was said' : 'The text'); h2.tabIndex = -1; sec.appendChild(h2);
      var hasEn = sents.some(function (s) { return s.en; }), ens = [], allEn = null, left = D.el('div');
      function setEn(e, on) { e.d.hidden = !on; e.b.textContent = on ? 'Hide English' : 'Show English'; e.b.setAttribute('aria-expanded', on ? 'true' : 'false'); if (allEn) allEn.textContent = ens.every(function (z) { return !z.d.hidden; }) ? 'Hide English' : 'Show English'; }
      if (hasEn) { var t = D.el('div', 'tools'); allEn = D.btn('Show English', 'btn', function () { var on = !ens.every(function (e) { return !e.d.hidden; }); ens.forEach(function (e) { setEn(e, on); }); }); t.appendChild(allEn); left.appendChild(t); }
      left.appendChild(D.el('p', 'muted small', WORDHELP));
      rows = [];
      (it.paras || []).forEach(function (para) {
        var blk = D.el('div', 'para reading'), last = null, en = [];
        para.forEach(function (s) {
          var p = D.el('p', 'sent hearline'); if (s.s && s.s !== last) p.appendChild(spk(s.s)); last = s.s || null;
          p.appendChild(D.target(s.x, { read: rd })); var b = D.sayBtn(s.x); if (b) { b.addEventListener('click', function () { if (player) stop(); }, true); p.appendChild(document.createTextNode(' ')); p.appendChild(b); }
          if (s.tr) p.appendChild(D.el('div', 'tr', s.tr));
          rows.push(p); blk.appendChild(p); if (s.en) en.push(s);
        });
        if (en.length) { var d = enBlock(en), e = { d: d, b: null }; d.hidden = true; e.b = D.btn('Show English', 'btn small ghost', function () { setEn(e, d.hidden); }); e.b.setAttribute('aria-expanded', 'false'); ens.push(e); blk.appendChild(e.b); blk.appendChild(d); }
        left.appendChild(blk);
      });
      if ((it.gloss || []).length) {
        var h = D.el('h3', null, 'Words in this text'), ul = D.el('ul', 'words2'); left.appendChild(h);
        it.gloss.forEach(function (g) { var li = D.el('li'); li.appendChild(D.target(g.x)); li.appendChild(document.createTextNode(' ' + g.en)); ul.appendChild(li); });
        left.appendChild(ul);
      }
      var mk = D.marksSwitch(left, rd); if (mk) { var tl = left.querySelector('.tools'); if (!tl) { tl = D.el('div', 'tools'); left.insertBefore(tl, left.firstChild); } tl.appendChild(mk); }
      sec.appendChild(left);
      return sec;
    }
    /* the text for someone who cannot hear it, or wants to read along: the answers stay open */
    var tbox = null;
    function text() { D.clear(tbox); rows = []; if (st.open || st.text || !qs.length) tbox.appendChild(transcript()); }
    function draw() {
      D.clear(body); rows = []; inst = null;
      var reading = !hasAudio && st.open;
      if (reading) body.appendChild(transcript());
      if (!hasAudio && !reading) return;
      tbox = D.el('div');
      if (qs.length) {
        inst = D.setInst(c, { kind: 'hear', title: 'Questions', items: qs.map(function (q) { return Object.assign({ again: hasAudio ? 'Listen again.' : 'Look at the text again.' }, q); }) }, ref, hasAudio ? {
          plainErr: true, shown: !!st.open, showLabel: 'Show what was said', onCheck: function () { if ((it.once || it.twice) && !st.checked) { st.checked = D.now(); save(); labels(); } }, words: ['All the questions are done.', 'Listen again, then put the marked answers right.', 'Show what was said to see the answers.'],
          onShow: function () { st.open = true; save(); labels(); D.clear(tbox); tbox.appendChild(transcript()); tbox.querySelector('h2').focus({ preventScroll: true }); tbox.firstChild.scrollIntoView({ block: 'start' }); }
        } : { plainErr: true });
        body.appendChild(inst.node);
      }
      body.appendChild(tbox);
      if (hasAudio) text();
    }
    draw(); if (hasAudio) labels();
    host.appendChild(foot(c, 'hear', it.id, { check: function () { return { left: !qs.length ? 0 : inst ? inst.tally().left : qs.length, one: 'question is', what: 'questions are' }; } }));
  });

  /* ================= speaking: one prompt at a time, out loud. Recordings live in this page only. ================= */
  D.screen('part:talk', function (host, args) {
    var c = args.ch, it = args.item;
    if (!it) { host.appendChild(D.el('p', 'muted', 'Nothing here yet.')); return; }
    var ps = it.prompts || [], ref = c.id + '/talk/' + it.id, key = 'tk/' + ref, st = getAns(key) || {}, all = ps.map(function (p, i) { return i; });
    st.said = st.said || {};
    if (!Array.isArray(st.order) || st.order.slice().sort(function (a, b) { return a - b; }).join() !== all.join()) st.order = all.slice();
    function save() { D.update('ans', {}, function (a) { a[key] = st; a['ts/' + key] = D.now(); }); }
    function open() { return st.order.filter(function (i) { return !st.said[i]; }); }
    var canRec = !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia && window.MediaRecorder), micWord = '';
    head(host, c, 'talk', it, it.title || 'Speaking');
    if (it.brief) host.appendChild(D.el('p', 'lead', it.brief));
    host.appendChild(D.el('p', 'muted', 'Say it out loud, then hear a model. Yours can be different. ' + (canRec ? 'If you record yourself, the recording stays on this page: it is not saved or sent anywhere.' : 'This browser cannot record.')));
    var card = D.el('section', 'set talkcard'), mine = {}, urls = [], run = null, me = null, turn = 0, stopModel = function () { };
    card.setAttribute('aria-label', 'Speaking'); host.appendChild(card);

    /* sound: one thing at a time */
    function hush() { stopModel(); stopMine(); D.stopAudio(); }
    function stopMine() { if (me) { var a = me; me = null; a.pause(); a.over(); } }
    function dropStream(s) { if (s) s.getTracks().forEach(function (t) { t.stop(); }); }
    function stopRec() { if (run && run.rec && run.rec.state !== 'inactive') run.rec.stop(); else if (run) { run.dead = true; run = null; } }
    function leave() { window.removeEventListener('hashchange', leave); window.removeEventListener('pagehide', leave); if (run) { run.dead = true; if (run.rec && run.rec.state !== 'inactive') run.rec.stop(); dropStream(run.stream); run = null; } hush(); urls.forEach(function (u) { URL.revokeObjectURL(u); }); }
    window.addEventListener('hashchange', leave); window.addEventListener('pagehide', leave);

    function draw(focus) {
      var my = ++turn; D.clear(card); hush(); if (run) stopRec();
      var left = open(), n = ps.length;
      if (!left.length) return finish(focus);
      var i = left[0], p = ps[i], ask = p.role === 'ask', done = n - left.length;
      card.appendChild(D.el('h3', null, (done + 1) + ' of ' + n)); if (ft) ftMain(false);
      var bar = D.el('div', 'bar'), bi = D.el('i'); bi.style.width = Math.round(done / n * 100) + '%'; bar.appendChild(bi); bar.style.marginBottom = '16px'; card.appendChild(bar);

      /* the prompt */
      var first = null, tools = D.el('div', 'row');
      if (ask) { card.appendChild(D.el('p', 'talkask', p.en)); }
      else {
        var heard = D.hasAudio(p.x), tx = D.el('div', 'reading talkq'), en = D.el('p', 'muted', p.en || '');
        tx.appendChild(D.target(p.x)); if (p.tr) tx.appendChild(D.el('div', 'tr', p.tr)); en.hidden = true;
        if (heard) {
          first = D.btn('Hear it', 'btn', function () { if (run) stopRec(); hush(); D.say(p); }); tools.appendChild(first);
          tools.appendChild(D.btn('Slow', 'btn', function () { if (run) stopRec(); hush(); D.say(p, 0.8); }));
          tx.hidden = true; var bT = D.btn('Show it', 'btn', function () { tx.hidden = !tx.hidden; bT.textContent = tx.hidden ? 'Show it' : 'Hide it'; }); tools.appendChild(bT);
        } else { var sb = D.sayBtn(p.x); if (sb) tx.insertBefore(sb, tx.children[1] || null); }
        if (p.en) { var bE = D.btn('Show English', 'btn', function () { en.hidden = !en.hidden; bE.textContent = en.hidden ? 'Show English' : 'Hide English'; }); tools.appendChild(bE); }
        if (!heard) card.appendChild(tx); card.appendChild(tools); if (heard) card.appendChild(tx);
        if (p.en) card.appendChild(en);
      }

      /* hints: short phrases */
      if ((p.hints || []).length) {
        var hb = D.el('div', 'talkhints'), ul = D.el('div', 'talkphrases'); ul.setAttribute('role', 'list'); hb.hidden = true; hb.appendChild(D.el('b', 'small', 'Phrases you can use'));
        p.hints.forEach(function (h) { var li = D.el('div'); li.setAttribute('role', 'listitem'); li.appendChild(D.target(h)); ul.appendChild(li); }); hb.appendChild(ul);
        var bH = D.btn('Show hints', 'btn', function () { hb.hidden = !hb.hidden; bH.textContent = hb.hidden ? 'Show hints' : 'Hide hints'; });
        tools.appendChild(bH); if (!tools.parentNode) card.appendChild(tools); card.appendChild(hb);
      }

      /* your voice */
      card.appendChild(D.el('h4', null, ask ? 'Say it out loud' : 'Your answer'));
      var vr = D.el('div', 'row'), note = D.el('div', 'fb'); note.setAttribute('aria-live', 'polite');
      if (canRec) {
        var bRec = D.btn(mine[i] ? 'Record again' : 'Record', 'btn', function () { record(i, my); }), bMine = D.btn('Play mine', 'btn', function () { playMine(i); });
        bMine.disabled = !mine[i]; vr.appendChild(bRec); vr.appendChild(bMine); if (!first) first = bRec;
        ui = { rec: bRec, mine: bMine, note: note }; if (micWord) note.textContent = micWord;
      } else ui = null;
      card.appendChild(vr); card.appendChild(note);

      /* the model: heard first, then read */
      var mb = D.el('div'); card.appendChild(mb); model(mb, p.model, 'Hear a model', 'See a model', function () {
        if ((p.model2 || []).length) model(mb, p.model2, 'Hear another way', 'See another way');
      });
      function model(into, list, hearIt, seeIt, then) {
        list = list || []; if (!list.length) return;
        var wrap = D.el('div', 'talkmodel'), row = then ? vr : D.el('div', 'row'), text = D.el('div', 'model'), snd = list.some(function (s) { return D.hasAudio(s.x); }), pl = null, opened = false;
        text.hidden = true;
        list.forEach(function (s) {
          var l = D.el('div', 'talkline'); l.appendChild(D.target(s.x)); var b = D.sayBtn(s.x); if (b) { b.addEventListener('click', function () { if (run) stopRec(); hush(); }, true); l.appendChild(document.createTextNode(' ')); l.appendChild(b); }
          if (s.tr) l.appendChild(D.el('div', 'tr', s.tr)); if (s.en) l.appendChild(D.el('div', 'muted small', s.en)); text.appendChild(l);
        });
        var bText = D.btn('Show the text', 'btn', function () { text.hidden = !text.hidden; bText.textContent = text.hidden ? 'Show the text' : 'Hide the text'; });
        function reveal() { if (opened) return; opened = true; row.appendChild(bText); if (then) then(); }
        var bM = D.btn(snd ? hearIt : seeIt, 'btn', function () {
          if (!snd) { bM.remove(); reveal(); bText.click(); return; }
          if (pl) { stopIt(); return; }
          if (run) stopRec(); hush(); bM.textContent = 'Stop'; stopModel = stopIt; reveal();
          var now = D.playAll(list, function (s) { if (!s && pl === now && now) ended(); }); pl = now;
        });
        function ended() { pl = null; bM.textContent = hearIt; }
        function stopIt() { if (!pl) return; var q = pl; ended(); q.stop(); }
        row.appendChild(bM); if (row !== vr) wrap.appendChild(row); wrap.appendChild(text); into.appendChild(wrap);
      }

      /* then: said it, or again later */
      var end = D.el('div', 'row talkend');
      end.appendChild(D.btn('I said it', 'btn primary', function () { st.said[i] = D.now(); save(); draw(true); }));
      end.appendChild(D.btn('Again later', 'btn', function () {
        if (left.length < 2) { D.toast('This is the last one.'); return; }
        st.order = st.order.filter(function (k) { return k !== i; }).concat(i); save(); draw(true);
      }));
      if (left.length > 1) end.appendChild(D.btn('Shuffle', 'btn ghost', function () {
        var a = st.order.slice(), z, k, t; for (z = a.length - 1; z > 0; z--) { k = Math.floor(Math.random() * (z + 1)); t = a[z]; a[z] = a[k]; a[k] = t; }
        var nx = a.filter(function (q) { return !st.said[q]; }); if (nx[0] === i) { a.splice(a.indexOf(i), 1); a.push(i); }
        st.order = a; save(); draw(true);
      }));
      card.appendChild(end);
      if (focus && first) first.focus();
    }
    var ui = null;
    function say(text, bad) { if (ui) { ui.note.className = 'fb' + (bad ? ' bad' : ''); ui.note.textContent = text; } }
    function record(i, my) {
      if (run && run.rec) { stopRec(); return; }
      if (run) return;
      hush(); var r = run = { i: i, chunks: [], rec: null, stream: null, dead: false }; ui.rec.disabled = true; say('');
      navigator.mediaDevices.getUserMedia({ audio: true }).then(function (stream) {
        if (r.dead || my !== turn || !card.isConnected) { dropStream(stream); if (run === r) run = null; return; }
        micWord = ''; r.stream = stream; r.rec = new MediaRecorder(stream);
        r.rec.ondataavailable = function (e) { if (e.data && e.data.size) r.chunks.push(e.data); };
        r.rec.onstop = function () {
          dropStream(stream); if (run === r) run = null;
          if (r.dead) return;
          if (r.chunks.length) { if (mine[i]) URL.revokeObjectURL(mine[i]); mine[i] = URL.createObjectURL(new Blob(r.chunks, { type: r.rec.mimeType || r.chunks[0].type })); urls.push(mine[i]); }
          if (my !== turn || !ui) return;
          ui.rec.textContent = mine[i] ? 'Record again' : 'Record'; ui.rec.classList.remove('rec'); ui.mine.disabled = !mine[i]; say(mine[i] ? 'Recorded.' : 'Nothing was recorded. Try again.');
        };
        r.rec.start(); ui.rec.disabled = false; ui.rec.textContent = 'Stop recording'; ui.rec.classList.add('rec'); ui.mine.disabled = true; ui.rec.focus(); say('Recording.');
      }).catch(function (e) {
        dropStream(r.stream); if (run === r) run = null; if (my !== turn || !ui) return;
        ui.rec.disabled = false; ui.rec.textContent = mine[i] ? 'Record again' : 'Record'; ui.rec.classList.remove('rec');
        micWord = /NotAllowed|Security|Permission/.test(e && e.name || '') ? 'The microphone is not allowed on this page, so nothing was recorded. Say your answer out loud and hear the model: the rest works without it.'
          : /NotFound|Devices/.test(e && e.name || '') ? 'No microphone was found, so nothing was recorded. Say your answer out loud and hear the model: the rest works without it.'
          : 'The recording did not start. Say your answer out loud and hear the model: the rest works without it.';
        say(micWord);
      });
    }
    function playMine(i) {
      if (me) { stopMine(); return; } if (!mine[i]) return;
      hush(); var a = new Audio(mine[i]), b = ui.mine; a.over = function () { b.textContent = 'Play mine'; };
      a.onended = function () { if (me === a) me = null; a.over(); }; a.onerror = function () { if (me === a) me = null; a.over(); say('That recording did not play. Record it again.', true); };
      me = a; b.textContent = 'Stop'; var pr = a.play(); if (pr && pr.catch) pr.catch(function () { if (me === a) { me = null; a.over(); } });
    }
    function finish(focus) {
      ui = null; if (ft) ftMain(true); card.appendChild(D.el('h3', null, 'All said'));
      card.appendChild(D.el('p', null, 'You have said every one. Go through them again whenever you like.'));
      ps.forEach(function (p) {
        var d = D.el('details', 'entry'), sm = D.el('summary'); if (p.role === 'ask') sm.textContent = p.en; else sm.appendChild(D.target(p.x, { plain: true })); d.appendChild(sm);
        if (p.role !== 'ask' && p.en) d.appendChild(D.el('div', 'muted small', p.en));
        [p.model, p.model2].forEach(function (m) { if (!(m || []).length) return; var t = D.el('div', 'model'); m.forEach(function (s) { var l = D.el('div', 'talkline'); l.appendChild(D.target(s.x)); var b = D.sayBtn(s.x); if (b) { l.appendChild(document.createTextNode(' ')); l.appendChild(b); } if (s.en) l.appendChild(D.el('div', 'muted small', s.en)); t.appendChild(l); }); d.appendChild(t); });
        card.appendChild(d);
      });
      var row = D.el('div', 'row talkend'), b = D.btn('Go through them again', 'btn', function () { st.said = {}; st.order = all.slice(); save(); draw(true); }); row.appendChild(b); card.appendChild(row); if (focus) b.focus();
    }
    /* one filled button on the page: I said it, until everything is said */
    var ft = foot(c, 'talk', it.id, { check: function () { return { left: open().length, one: 'prompt is', what: 'prompts are' }; } }), mainB = ft.querySelector('.pagefoot .btn');
    function ftMain(on) { if (mainB) mainB.classList.toggle('primary', on); }
    draw();
    host.appendChild(ft);
  });

  /* ================= translation ================= */
  function sentences(t) { return (String(t).match(/[^.!?؟…]+[.!?؟…]*["')»”]*/g) || []).map(function (s) { return s.trim(); }).filter(Boolean); }

  D.screen('part:translate', function (host, args) {
    var c = args.ch, it = args.item;
    if (!it) { host.appendChild(D.el('p', 'muted', 'Nothing here yet.')); return; }
    host.classList.add('wide');
    head(host, c, 'translate', it, it.title || (it.back ? 'There and back' : 'Translation'));
    var after = it.after || (D.lang.opensAfter || {})[it.id];
    if (after && !D.isDone(after.split('-').slice(0, 2).join('-'), 'lesson', after) && !D.get('opened', {})[it.id]) { gate(host, it, after); return; }
    if (it.back) back(host, c, it); else workshop(host, c, it);
  });
  /* a page that needs letters a later lesson teaches: it waits for that lesson (Greek a1-01 There and back waits for Letters 2) */
  function gate(host, it, after) {
    var ch = after.split('-').slice(0, 2).join('-'), cc = (D.course().chapters || []).filter(function (x) { return x.id === ch; })[0], ls = cc && (cc.lessons || []).filter(function (l) { return l.id === after; })[0];
    var name = ls ? (ls.title || 'that lesson') : 'that lesson', box = D.el('div', 'note');
    box.appendChild(D.el('p', null, 'This uses letters that ' + name + ' teaches. It opens when you have done that lesson.'));
    var r = D.el('div', 'row'), a = D.el('a', 'btn primary', 'Go to ' + name); a.href = '#/ch/' + ch + '/lesson/' + after; r.appendChild(a);
    r.appendChild(D.btn('Open it now', 'btn', function () { D.update('opened', {}, function (o) { o[it.id] = 1; }); D.reroute(); })); box.appendChild(r); host.appendChild(box);
  }

  /* 3 to 6 key words of the paragraph, from the lessons of this unit, when they occur */
  function keyWords(c, text) {
    var ft = ' ' + fold(text).replace(/[.,;:!?\u00bf\u00a1\u2026\u00ab\u00bb"()]/g, ' ').replace(/\s+/g, ' ') + ' ', words = ft.trim().split(' '), out = [], seen = {};
    (c.lessons || []).forEach(function (L) {
      (L.words || []).forEach(function (w) {
        var x = String(w.x || '').replace(/\s*\([^)]*\)\s*/g, ' ').replace(/^(el|la|los|las|un|una|the)\s+/i, '').trim(), k = fold(x);
        if (!k || seen[k] || k.length < 3) return;
        var hit = false;
        if (/\s/.test(k)) hit = ft.indexOf(' ' + k + ' ') >= 0;
        else if (/(ar|er|ir)$/.test(k) && k.length > 5) { var stem = k.slice(0, -2); hit = words.some(function (t) { return t.indexOf(stem) === 0 && t.length <= k.length + 3; }); }
        else hit = words.indexOf(k) >= 0;
        if (hit) { seen[k] = 1; out.push({ x: w.x, en: w.en }); }
      });
    });
    out.sort(function (a, b) { return String(b.x).length - String(a.x).length; });
    return out.length >= 3 ? out.slice(0, 6) : [];
  }

  /* paragraph workshop: done only when every line is right, shown, or kept as it was written (st.self: not marked) */
  function workshop(host, c, it) {
    var lines = it.lines || [], ref = c.id + '/translate/' + it.id, key = 'tr/' + ref;
    var st = D.get('ans', {})[key] || {}; st.given = st.given || []; st.shown = st.shown || []; st.ok = st.ok || []; st.self = st.self || []; st.tries = st.tries || [];
    function save() { D.update('ans', {}, function (a) { a[key] = st; a['ts/' + key] = D.now(); }); }
    var name = (D.lang && D.lang.name) || 'the language';
    host.appendChild(D.el('p', null, 'Write each English line in ' + name + ', then check them all. A wrong line gets a hint first. More than one wording can be right.'));
    if (it.intro && !/check (them|the lines|all|everything)/i.test(it.intro)) host.appendChild(D.el('p', 'muted', it.intro));
    var kw = keyWords(c, lines.map(function (l) { return l.x; }).join(' '));
    if (kw.length) {
      var kb = D.el('div', 'note helpwords'), kl = D.el('ul'); kb.appendChild(D.el('b', 'small', 'Words that may help'));
      kw.forEach(function (w) { var li = D.el('li'); li.appendChild(D.target(w.x)); li.appendChild(D.el('span', 'muted', w.en || '')); kl.appendChild(li); }); kb.appendChild(kl);
      host.appendChild(kb);
    }
    var fields = [], fbs = [], enEls = [], form = D.el('div', 'stack');
    function settled(i) { return !!(st.ok[i] || st.shown[i] || st.self[i]); }
    lines.forEach(function (l, i) {
      var bx = D.el('div', 'trow'), enl = D.el('div', 'sent ten', l.en), lab = D.el('label'), f = box({ label: 'Line ' + (i + 1) + ' in ' + name + ': ' + l.en, value: st.given[i] || '' }), fb = D.fbFor(f);
      lab.appendChild(f); lab.style.display = 'block';
      f.addEventListener('focus', function () { enEls.forEach(function (m, k) { m.classList.toggle('on', k === i && !settled(k)); }); });
      f.addEventListener('input', function () { st.given[i] = f.value; save(); });
      f.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) { e.preventDefault(); checkAll(); }
        else if (e.key === 'Enter') { e.preventDefault(); (fields[i + 1] || f).focus(); }
      });
      enEls.push(enl); fields.push(f); fbs.push(fb); var rt = D.el('div'); rt.appendChild(lab); rt.appendChild(fb); bx.appendChild(enl); bx.appendChild(rt); form.appendChild(bx);
    });
    host.appendChild(form);
    var row = D.el('div', 'row'), msg = D.el('div', 'fb'); msg.setAttribute('role', 'status'); row.style.margin = '14px 0 4px';
    var bCheck = D.btn('Check all', 'btn primary', checkAll), bShow = D.btn('Show answers', 'btn', function () { lines.forEach(function (l, i) { if (!settled(i)) showLine(i); }); save(); status(); });
    bShow.hidden = true; row.appendChild(bCheck); row.appendChild(bShow); host.appendChild(row); host.appendChild(msg);
    function showLine(i) {
      st.shown[i] = true; enEls[i].classList.remove('on'); var l = lines[i], fb = fbs[i]; fields[i].readOnly = true; fields[i].classList.remove('bad');
      D.clear(fb); fb.className = 'fb'; fb.appendChild(D.el('span', 'small muted', 'One good version: ')); fb.appendChild(D.target(l.x)); if (l.tr) fb.appendChild(D.el('div', 'tr', l.tr));
      if (fields[i].value.trim() && (st.tries[i] || 0) >= 2 && D.keepOk(fields[i].value, [l.x].concat(l.alts || []))) D.keepMine(fb, function () { keepLine(i); });
    }
    function l0(i) { return D.lang.strip ? D.lang.strip(lines[i].x) : lines[i].x; }
    function keepLine(i) { enEls[i].classList.remove('on'); st.self[i] = true; st.shown[i] = false; fields[i].readOnly = true; fields[i].classList.remove('good', 'bad'); fbs[i].className = 'fb'; fbs[i].innerHTML = D.keptText(l0(i)); save(); status(); }
    function missLine(i, l, v) {
      var fb = fbs[i], n = st.tries[i] = (st.tries[i] || 0) + 1, f = fields[i], note = D.grade(v, { x: l.x, alts: l.alts, tr: l.tr, en: l.en }).note, OPEN = /^(Not the |The model )/, km = D.knownMistake && D.knownMistake(v, [l.x].concat(l.alts || [])), h = km && km.say || (note && !OPEN.test(note) ? note : D.hintFor(v, [l.x].concat(l.alts || [])) || note), open = OPEN.test(h);
      f.classList.add('bad'); f.classList.remove('good'); fb.className = 'fb bad'; D.clear(fb);
      if (n === 1) { D.fbText(fb, ['Not quite.', D.missSay(h)].filter(Boolean).join(' ')); return; }
      /* a mistake the unit names keeps its reason on the second try too */
      if (km && km.say) fb.appendChild(D.el('div', null, 'Not quite. ' + D.dot(km.say)));
      var b = bestAlt(v, l.x, l.alts); fb.appendChild(D.el('span', 'small muted', 'Crossed out is yours, underlined is in the model:')); fb.appendChild(D.html('span', 'fixline', b.html));
      var act = D.el('div', 'row'), good = D.el('div', 'small'); good.hidden = true; good.appendChild(D.el('span', 'muted', 'One good version: ')); good.appendChild(D.target(l.x)); if (l.tr) good.appendChild(D.el('div', 'tr', l.tr));
      act.appendChild(D.btn('Compare with one good version', 'btn small', function () { good.hidden = !good.hidden; }));
      if (!open || !D.keepOk(v, [l.x].concat(l.alts || []))) { fb.appendChild(act); fb.appendChild(good); return; }
      D.keepMine(act, function () { keepLine(i); });
      fb.appendChild(act); fb.appendChild(good);
    }
    function checkAll() { D.whenReady(checkAll1); }
    function checkAll1() {
      var any = false;
      lines.forEach(function (l, i) {
        var f = fields[i], fb = fbs[i], v = f.value; if (settled(i)) return;
        if (!v.trim()) { fb.className = 'fb'; fb.textContent = ''; f.classList.remove('good', 'bad'); return; }
        any = true; var g = D.grade(v, { x: l.x, alts: l.alts, tr: l.tr, en: l.en });
        if (g.ok) { st.ok[i] = true; D.errorClear(ref, l.en); enEls[i].classList.remove('on'); f.classList.add('good'); f.classList.remove('bad', 'near'); D.clear(fb); fb.className = 'fb good'; fb.textContent = g.near ? D.nearText(g) : 'Right.'; }
        else if (g.near) { st.tries[i] = (st.tries[i] || 0) + 1; f.classList.remove('good', 'bad'); f.classList.add('near'); D.clear(fb); fb.className = 'fb near'; fb.innerHTML = D.missHead('Almost.'); fb.appendChild(document.createTextNode(D.dot(g.note || 'Look at the accents.'))); }
        else {
          missLine(i, l, v); if (st.tries[i] <= 2) D.error({ ref: ref, q: l.en, x: bestAlt(v, l.x, l.alts).x, given: v, rule: l.why || '', kind: 'type', item: { en: l.en, x: l.x, alts: l.alts || [], tr: l.tr, why: l.why || '' } });
        }
      });
      if (any) bShow.hidden = false; save(); status(); if (!any) msg.textContent = 'Write a line first.';
    }
    function status() {
      var left = lines.filter(function (l, i) { return !settled(i); }).length;
      var bad = []; lines.forEach(function (l, i) { var b = !settled(i) && (fields[i].classList.contains('bad') || fields[i].classList.contains('near')); if (b) bad.push(i + 1); D.tie(fbs[i], b, !!fbs[i].firstChild); });
      bCheck.hidden = !left; if (!left) bShow.hidden = true;
      msg.className = 'fb' + (left ? '' : ' good'); msg.textContent = left ? left + (left === 1 ? ' line' : ' lines') + ' still to get right.' + (bad.length ? ' Look at line' + (bad.length > 1 ? 's ' : ' ') + bad.join(', ') + '.' : '') : 'This paragraph is finished.';
    }
    lines.forEach(function (l, i) {
      if (st.ok[i]) { fields[i].classList.add('good'); fbs[i].className = 'fb good'; fbs[i].textContent = 'Right.'; }
      else if (st.self[i]) { keepLine(i); }
      else if (st.shown[i]) showLine(i);
      else if ((st.tries[i] || 0) > 0 && fields[i].value.trim()) { var n0 = st.tries[i]; st.tries[i] = n0 - 1; missLine(i, l, fields[i].value); }
    });
    if (st.ok.some(Boolean) || st.shown.some(Boolean) || st.self.some(Boolean) || st.tries.some(Boolean)) { bShow.hidden = false; status(); }
    host.appendChild(foot(c, 'translate', it.id, { check: function () { return { left: lines.filter(function (l, i) { return !settled(i); }).length, what: 'lines' }; } }));
  }

  /* there and back (unchanged in behaviour) */
  function back(host, c, it) {
    var sents = it.sents || [], ref = c.id + '/translate/' + it.id, vw = D.el('div');
    function rec() { return D.get('back', []).filter(function (r) { return r.id === it.id && r.ch === c.id; })[0] || null; }
    function change(fn) {
      D.update('back', [], function (a) {
        var r = a.filter(function (z) { return z.id === it.id && z.ch === c.id; })[0];
        if (!r) { r = { id: it.id, ch: c.id, en: '', ts: D.now(), due: 0, tries: [], done: false }; a.unshift(r); }
        fn(r);
      });
    }
    var L = (D.lang && D.lang.name) || 'the language';
    function targetPane() {
      var p = D.el('div', 'reading'), last = null;
      sents.forEach(function (s) {
        if (s.s && s.s !== last) { var sp = spk(s.s); sp.style.display = 'block'; sp.style.marginTop = '6px'; p.appendChild(sp); }
        last = s.s || last; var ln = D.el('div'); ln.style.margin = '0 0 4px'; ln.appendChild(D.target(s.x)); p.appendChild(ln);
      });
      return p;
    }
    function listenBtn(into) {
      if (!sents.some(function (s) { return D.hasAudio(s.x); })) return;
      var pl = null, b = D.btn('Listen', 'btn small', function () { if (pl) { var p = pl; pl = null; p.stop(); b.textContent = 'Listen'; return; } b.textContent = 'Stop'; var mine = D.playAll(sents, function (s) { if (!s && pl === mine) { pl = null; b.textContent = 'Listen'; } }); pl = mine; });
      into.appendChild(b);
    }
    function draw(forceStep2) {
      D.clear(vw); var r = rec();
      if (!r) return step1();
      if (r.done) return result(r, null);
      if (D.day(r.due) > D.day() && !forceStep2) return waiting(r);
      step2(r);
    }
    function step1() {
      vw.appendChild(D.el('p', 'lead', 'Read the text, then write what it says in English. In two days you will see only your English and write the text back in ' + L + '.'));
      var split = D.el('div', 'split'), left = D.el('div'), right = D.el('div', 'stick');
      left.appendChild(D.el('h2', null, 'Read this')); left.firstChild.style.marginTop = '0'; var tools = D.el('div', 'tools'); listenBtn(tools); left.appendChild(tools); left.appendChild(targetPane());
      right.appendChild(D.el('h2', null, 'Your English')); right.firstChild.style.marginTop = '0';
      var ta = D.el('textarea', 'field'); ta.rows = 9; ta.setAttribute('aria-label', 'Your English'); ta.lang = 'en'; right.appendChild(ta);
      var r2 = D.el('div', 'row'); r2.style.marginTop = '12px';
      r2.appendChild(D.btn('Save and come back in 2 days', 'btn primary', function () {
        if (!ta.value.trim()) { D.toast('Write your English first.'); return; }
        change(function (r) { r.en = ta.value.trim(); r.ts = D.now(); r.due = D.now() + 2 * DAY; r.tries = []; r.done = false; }); D.half(c.id, 'translate', it.id); draw();
      }));
      right.appendChild(r2); split.appendChild(left); split.appendChild(right); vw.appendChild(split);
    }
    function waiting(r) {
      var n = r.tries.length;
      vw.appendChild(D.el('h2', null, 'Waiting until ' + fmt(r.due)));
      vw.appendChild(D.el('p', null, 'Come back on ' + fmt(r.due) + ' to write ' + (n ? 'it once more' : 'the text back') + ' from your English. Leaving it for a while is the point.'));
      vw.appendChild(D.el('h3', null, 'Your English'));
      var q = D.el('p', 'reading', r.en); q.style.whiteSpace = 'pre-wrap'; vw.appendChild(q);
      if (n) { vw.appendChild(D.el('h3', null, 'Your last try')); vw.appendChild(compare(r.tries[n - 1].text).node); }
      vw.appendChild(D.btn('Do it now anyway', 'btn', function () { draw(true); }));
    }
    function step2(r) {
      var n = r.tries.length;
      vw.appendChild(D.el('p', 'lead', n ? 'One more go. Write the text again from your English.' : 'Here is only your English. Write the text in ' + L + '.'));
      var split = D.el('div', 'split'), left = D.el('div'), right = D.el('div', 'stick');
      left.appendChild(D.el('h2', null, 'Your English')); left.firstChild.style.marginTop = '0'; var q = D.el('p', 'reading', r.en); q.style.whiteSpace = 'pre-wrap'; left.appendChild(q);
      right.appendChild(D.el('h2', null, 'In ' + L)); right.firstChild.style.marginTop = '0';
      var ta = D.input({ area: true, rows: 9, label: 'The text in ' + L }); right.appendChild(ta);
      var r2 = D.el('div', 'row'); r2.style.marginTop = '12px';
      r2.appendChild(D.btn('Check', 'btn primary', function () { if (!ta.value.trim()) { D.toast('Write something first.'); return; } finishTry(r, ta.value.trim()); }));
      right.appendChild(r2); split.appendChild(left); split.appendChild(right); vw.appendChild(split);
    }
    function compare(given) {
      /* both sides are cut into sentences alike; a piece without an end mark goes with the one after it */
      var own = [], gs = sentences(given); sents.forEach(function (s) { var l = sentences(s.x); if (l.length < 2) own.push({ x: s.x, en: s.en }); else l.forEach(function (x) { own.push({ x: x, en: '' }); }); });
      own = own.reduce(function (a, s) { var p = a[a.length - 1]; if (p && !/[.!?\u061F\u2026]["'\u201D\u00BB)]*$/.test(p.x)) { p.x += ' ' + s.x; p.en = ''; } else a.push(s); return a; }, []);
      var node = D.el('div'), allOk, errs = [];
      var hd = D.el('div', 'exs'); hd.style.display = 'grid'; hd.style.gridTemplateColumns = '1fr 1fr'; hd.style.gap = '18px';
      function rowOf(orig, mine) { var a = D.el('div'), b = D.el('div'); a.appendChild(orig); b.appendChild(mine); hd.appendChild(a); hd.appendChild(b); }
      hd.appendChild(D.el('b', 'small muted', 'The text')); hd.appendChild(D.el('b', 'small muted', 'What you wrote'));
      if (gs.length === own.length) {
        allOk = true;
        own.forEach(function (s, i) {
          var g = D.grade(gs[i], { x: s.x }), m = D.html('div', null, D.diff(gs[i], s.x)); m.style.padding = '6px 0';
          if (!g.ok) { allOk = false; errs.push({ q: s.en || '', x: s.x, given: gs[i] }); if (g.near) m.appendChild(D.el('div', 'fb near', D.dot('Almost. ' + (g.note || '')))); }
          else if (g.near) m.appendChild(D.el('div', 'fb', D.nearText(g)));
          var o = D.el('div'); o.style.padding = '6px 0'; o.appendChild(D.target(s.x)); rowOf(o, m);
        });
      } else {
        var whole = sents.map(function (s) { return s.x; }).join(' '), g2 = D.grade(given, { x: whole }); allOk = g2.ok;
        if (!allOk) errs.push({ q: '', x: whole, given: given });
        var o2 = D.el('div'); o2.appendChild(D.target(whole)); rowOf(o2, D.html('div', null, D.diff(given, whole)));
        node.appendChild(D.el('p', 'muted small', 'You wrote ' + gs.length + ' sentences and the text has ' + own.length + ', so the whole text is compared at once.'));
      }
      node.appendChild(hd); node.appendChild(D.html('p', 'muted small', 'In your version, <ins>green</ins> is missing and <del>red</del> is extra.'));
      return { node: node, ok: allOk, errs: errs };
    }
    function finishTry(r, text) {
      var res = compare(text), n = r.tries.length + 1, fin = res.ok || n >= 2;
      D.update('errs', [], function (a) { var k = a.filter(function (z) { return z.ref !== ref; }); return k.length === a.length ? undefined : k; }); if (!fin) res.errs.forEach(function (e) { D.error({ ref: ref, q: 'There and back: ' + e.q, x: e.x, given: e.given, rule: '' }); });
      var due = D.now() + 7 * DAY;
      change(function (z) { z.tries.push({ ts: D.now(), text: text }); z.done = fin; if (!fin) z.due = due; });
      if (fin) D.done(c.id, 'translate', it.id); else D.half(c.id, 'translate', it.id);
      D.clear(vw); result(rec(), { res: res, fin: fin, due: due });
    }
    function result(r, fresh) {
      var res = fresh ? fresh.res : compare(r.tries[r.tries.length - 1] ? r.tries[r.tries.length - 1].text : ''), fin = fresh ? fresh.fin : true;
      vw.appendChild(D.el('h2', null, res.ok ? 'That matches the text' : 'Compare with the text'));
      vw.appendChild(res.node);
      var p = D.el('p', fin ? 'fb good' : 'fb', fin ? 'This one is finished. It will not come back.' : 'Look at what differed, then try once more after ' + fmt(fresh ? fresh.due : r.due) + '. You can also do it sooner.');
      p.style.marginTop = '14px'; vw.appendChild(p);
      if (!fin) vw.appendChild(D.btn('Try once more now', 'btn', function () { D.clear(vw); step2(rec()); }));
    }
    host.appendChild(vw); draw();
    host.appendChild(foot(c, 'translate', it.id, { check: function () { var r = rec(); return { left: r && r.done ? 0 : 1, one: 'there and back is', what: 'there and backs are' }; } }));
  }

  /* ================= writing ================= */
  function recFind(id) { return D.get('writing', []).filter(function (r) { return r.id === id; })[0] || null; }
  function recChange(id, make, fn) {
    D.update('writing', [], function (a) {
      var r = a.filter(function (z) { return z.id === id; })[0];
      if (!r) { r = make(); a.unshift(r); }
      fn(r);
    });
  }

  /* a speaker with no name is Man or Woman on the page */
  function speakerName(n) { var m = /^(Fear|Bean|Homme|Femme|Man|Vrouw|Hombre|Mujer|Мужчина|Женщина)( \d+)?$/.exec(String(n || '').trim()); return m ? ({ Fear: 'Man', Homme: 'Man', Hombre: 'Man', 'Мужчина': 'Man', Man: 'Man' }[m[1]] || 'Woman') + (m[2] || '') : n; }
  function spk(n) { var t = speakerName(n), raw = t === n; if (D.lang.capSpeaker && t) t = t.charAt(0).toUpperCase() + t.slice(1); var e = D.el('span', 'spk', t); if (raw && D.guess(t) === 'x') { e.lang = D.lang.bcp; e.dir = D.lang.dir; } return e; }
  /* English of a paragraph: running text, or one line per sentence when people are talking, the name only when the speaker changes */
  function enBlock(list) {
    var d = D.el('div', 'para-en'); if (!list.some(function (s) { return s.s && !/^(Narrator|Verteller|Narrateur|Narratrice|Narrador|Scéalaí|Рассказчик)/.test(s.s); })) { d.textContent = list.map(function (s) { return s.en; }).join(' '); return d; }
    var last = null; list.forEach(function (s) { var l = D.el('div', 'enline'); if (s.s && s.s !== last && !/^(Narrator|Verteller|Narrateur|Narratrice|Narrador|Scéalaí|Рассказчик)/.test(s.s)) { l.appendChild(D.el('b', null, speakerName(s.s) + ': ')); } last = s.s || null; l.appendChild(document.createTextNode(s.en)); d.appendChild(l); }); return d;
  }
  /* what the proofreader looks at, said plainly: finding nothing is no verdict */
  function proofLine() { return 'The check looks only at ' + (D.lang.proofNote || 'a few common mistakes') + '. It misses many mistakes, so read your text through yourself as well.'; }
  /* editor: text area, word count, autosave, proofreader, checklist.
     Checklist items are never ticked on an empty page. o: {value, checks, rows, save(text)} */
  function editor(o) {
    var main = D.el('div', 'stack'), side = D.el('div');
    var ta = D.input({ area: true, rows: o.rows || 14, cls: 'editor', label: 'Your writing', value: o.value || '' });
    var meta = D.el('div', 'row between'), cnt = D.el('span', 'muted small'), saved = D.el('span', 'muted small'); saved.setAttribute('aria-live', 'polite');
    meta.appendChild(cnt); meta.appendChild(saved);
    var lim = ''; (o.checks || []).forEach(function (c) { if (c.type === 'minWords') lim = ' (at least ' + c.n + ')'; else if (c.type === 'maxWords') lim = lim ? lim.replace(')', ', at most ' + c.n + ')') : ' (at most ' + c.n + ')'; });
    function wc() { var n = count(ta.value); return n + (n === 1 ? ' word' : ' words') + lim; }
    var flagsBox = D.el('div'), hidden = false, dismissed = {}, turn = 0, saveT = 0, proofT = 0, checks = o.checks || [], lis = [], pass = [];
    main.appendChild(ta); main.appendChild(meta); main.appendChild(flagsBox);
    if (checks.length) {
      side.appendChild(D.el('h3', null, 'Checklist')); var ul = D.el('ul', 'checks');
      checks.forEach(function (c) { var li = D.el('li'); li.appendChild(D.el('span', null, c.label || c.type)); var d = D.el('span', 'muted small'); d.style.marginInlineStart = '8px'; li.appendChild(d); lis.push(li); ul.appendChild(li); });
      side.appendChild(ul);
    }
    function refreshChecks() {
      var t = ta.value, empty = !t.trim();
      checks.forEach(function (c, i) {
        var r; if (empty) r = { pass: false, detail: '' }; else { try { r = D.check(c, t); } catch (e) { r = { pass: false, detail: '' }; } }
        pass[i] = !!r.pass; lis[i].classList.toggle('ok', !!r.pass); lis[i].lastChild.textContent = r.detail || '';
      });
    }
    function shownFlags(list) { var t = ta.value; return (list || []).filter(function (f) { return !dismissed[f.msg + '|' + t.slice(f.start, f.end)]; }); }
    function draw(list, opts) {
      D.clear(flagsBox); var t = ta.value, shown = shownFlags(list);
      if (!t.trim()) return;
      if (hidden) { flagsBox.appendChild(D.btn('Show suggestions', 'btn small ghost', function () { hidden = false; draw(list, opts); })); return; }
      if (!shown.length && !opts) return;
      var h = D.el('div', 'row between'); h.appendChild(D.el('b', 'small', 'Proofreading')); h.appendChild(D.btn('Hide', 'btn small ghost', function () { hidden = true; draw(list, opts); }));
      flagsBox.appendChild(h);
      shown.forEach(function (f) {
        var snip = t.slice(f.start, f.end), d = D.el('div', 'flag row between'), b = D.btn('', 'btn small ghost', function () { ta.focus(); ta.setSelectionRange(Math.min(f.start, ta.value.length), Math.min(f.end, ta.value.length)); });
        b.style.textAlign = 'start'; b.appendChild(D.el('b', null, '"' + snip + '" ')); b.appendChild(document.createTextNode(f.msg));
        d.appendChild(b); d.appendChild(D.btn('Dismiss', 'btn small ghost', function () { dismissed[f.msg + '|' + snip] = true; draw(list, opts); }));
        flagsBox.appendChild(d);
      });
    }
    function runProof() {
      if (!D.lang.proof) return Promise.resolve([]);
      var r; try { r = D.lang.proof(ta.value); } catch (e) { r = []; }
      return Promise.resolve(r).then(function (l) { return l || []; }, function () { return []; });
    }
    function proof() { var my = ++turn; runProof().then(function (l) { if (my === turn) draw(l); }); }
    ta.addEventListener('input', function () {
      cnt.textContent = wc(); refreshChecks(); saved.textContent = '';
      clearTimeout(saveT); saveT = setTimeout(function () { if (o.save) o.save(ta.value); saved.textContent = 'Saved'; }, 500);
      clearTimeout(proofT); D.clear(flagsBox); proofT = setTimeout(function () { if (count(ta.value) >= 4 && !/[\p{L}\p{N}]$/u.test(ta.value)) proof(); }, 800);
    });
    cnt.textContent = wc(); refreshChecks(); if (count(ta.value) >= 4) proof();
    return {
      main: main, side: side, ta: ta,
      stop: function () { clearTimeout(saveT); clearTimeout(proofT); ++turn; },
      flush: function () { clearTimeout(saveT); if (o.save) o.save(ta.value); saved.textContent = 'Saved'; },
      unticked: function () { refreshChecks(); return checks.filter(function (c, i) { return !pass[i]; }).map(function (c) { return c.label || c.type; }); },
      flags: function () { ++turn; var t = ta.value; return runProof().then(function (l) { draw(l); return shownFlags(l).map(function (f) { return { snip: t.slice(f.start, f.end), msg: f.msg, start: f.start, end: f.end }; }); }); }
    };
  }

  /* before Finish: proofread again, list flags and unticked items, and ask */
  function finishFlow(ed, panel, doFinish, btn, label, anyway) {
    ed.flush();
    ed.flags().then(function (fl) {
      var un = ed.unticked(); D.clear(panel);
      if (!fl.length && !un.length) { doFinish(0); return; }
      panel.className = 'panel'; btn.textContent = anyway || 'Finish anyway'; btn.dataset.armed = '1'; panel.appendChild(D.el('h3', null, anyway ? 'Before you keep it' : 'Before you finish'));
      if (fl.length) {
        panel.appendChild(D.el('p', 'small', 'The proofreader would look again at:'));
        var ul = D.el('ul'); fl.forEach(function (f) { var li = D.el('li'); li.appendChild(D.el('b', null, '"' + f.snip + '" ')); li.appendChild(document.createTextNode(f.msg)); ul.appendChild(li); }); panel.appendChild(ul);
      }
      if (un.length) {
        panel.appendChild(D.el('p', 'small', un.length + (un.length === 1 ? ' checklist item is' : ' checklist items are') + ' not ticked yet:'));
        var ul2 = D.el('ul'); un.forEach(function (u) { ul2.appendChild(D.el('li', null, u)); }); panel.appendChild(ul2);
      }
      var row = D.el('div', 'row');
      row.appendChild(D.btn('Keep writing', 'btn primary', function () { D.clear(panel); panel.className = ''; btn.textContent = label; delete btn.dataset.armed; ed.ta.focus(); }));
      panel.appendChild(row);
    });
  }

  D.screen('part:write', function (host, args) {
    var c = args.ch, it = args.item;
    if (!it) { host.appendChild(D.el('p', 'muted', 'Nothing here yet.')); return; }
    host.classList.add('wide');
    var id = c.id + '/' + it.id, vw = D.el('div');
    function make() { return { id: id, item: it.id, task: it.title || it.prompt, ch: c.id, versions: [], again: null, done: false }; }
    var pt = it.title && it.prompt && String(it.prompt).indexOf(String(it.title).replace(/[.…]+$/, '')) !== 0 ? it.title : 'Writing';
    head(host, c, 'write', it, pt);
    host.appendChild(vw);
    var allChecks = [];
    if (it.minWords) allChecks.push({ type: 'minWords', n: it.minWords, label: 'At least ' + it.minWords + ' words' });
    if (it.maxWords) allChecks.push({ type: 'maxWords', n: it.maxWords, label: 'No more than ' + it.maxWords + ' words' });
    allChecks = allChecks.concat((it.checks || []).filter(function (k) { return !(k.type === 'minWords' && it.minWords || k.type === 'maxWords' && it.maxWords); }));
    function draw() {
      D.clear(vw); var r = recFind(id);
      if (r && r.versions.length && r.draft == null) return finished(r);
      edit(r);
    }
    function edit(r) {
      var rewrite = !!(r && r.versions.length);
      vw.appendChild(D.el('p', 'lead', it.prompt));
      var ed = editor({
        value: r && r.draft != null ? r.draft : '', checks: allChecks, rows: it.essay ? 15 : 12,
        save: function (t) { recChange(id, make, function (z) { z.draft = t; z.ts = D.now(); }); }
      });
      var split = D.el('div', 'split'), side = D.el('div', 'stick');
      if (it.plan && it.plan.length) { side.appendChild(D.el('h3', null, 'Plan')); var ol = D.el('ol'); ol.style.paddingLeft = '20px'; it.plan.forEach(function (p) { ol.appendChild(D.el('li', null, p)); }); side.appendChild(ol); }
      side.appendChild(ed.side);
      var pp = people(); if (pp) side.appendChild(pp);
      if (rewrite) { var dt = D.el('details'); dt.appendChild(D.el('summary', null, 'Your last version')); var last = r.versions[r.versions.length - 1].text; dt.appendChild(paras(last, D.el('div'))); side.appendChild(dt); }
      var panel = D.el('div'), row = D.el('div', 'row'); row.style.marginTop = '14px';
      function doFinish(unticked) {
        var t = ed.ta.value.trim();
        recChange(id, make, function (z) {
          var first = !z.versions.length; z.versions.push({ ts: D.now(), text: t }); z.draft = null;
          if (first) { z.again = D.now() + 3 * DAY; z.done = false; } else { z.again = null; z.done = true; }
          z.unticked = unticked || 0;
        });
        if (unticked) D.half(c.id, 'write', it.id); else D.done(c.id, 'write', it.id);
        draw(); window.scrollTo(0, 0);
      }
      var fin = D.btn('', 'btn primary', function () {
        if (!ed.ta.value.trim()) { D.toast('Write something first.'); return; }
        if (fin.dataset.armed) { ed.flush(); D.clear(panel); panel.className = ''; doFinish(ed.unticked().length); return; }
        finishFlow(ed, panel, doFinish, fin, flab);
      });
      var flab = rewrite ? 'Finish the rewrite' : 'Finish'; fin.textContent = flab; row.appendChild(fin);
      var left = D.el('div'); left.appendChild(ed.main); left.appendChild(panel); left.appendChild(row);
      split.appendChild(left); split.appendChild(side); vw.appendChild(split);
    }
    function finished(r) {
      var latest = r.versions[r.versions.length - 1];
      vw.appendChild(D.el('p', 'lead', it.prompt));
      var g = D.el('div', 'split');
      var a = D.el('div'); a.appendChild(D.el('h2', null, r.versions.length > 1 ? 'Your rewrite' : 'Your draft')); a.firstChild.style.marginTop = '0';
      var da = D.el('div', 'reading'), pf = D.el('div'); pf.style.marginTop = '10px';
      var ltxt = String(latest.text), lines = [], pos = 0; ltxt.split(/(\n+)/).forEach(function (seg) { if (/^\n+$/.test(seg) || !seg.trim()) { pos += seg.length; return; } lines.push({ t: seg, at: pos }); pos += seg.length; });
      var pnodes = lines.map(function (l) { var p = D.el('p', 'tx'); p.lang = D.lang.bcp; p.dir = D.lang.dir; p.textContent = l.t; da.appendChild(p); return p; });
      a.appendChild(da); a.appendChild(pf);
      (function () {
        if (!D.lang.proof) return;
        var r0; try { r0 = D.lang.proof(ltxt); } catch (e) { r0 = []; }
        Promise.resolve(r0).then(function (fl) {
          fl = (fl || []).slice().sort(function (x, y) { return x.start - y.start; });
          lines.forEach(function (l, k) {
            var end = l.at + l.t.length, mine = fl.filter(function (f) { return f.start >= l.at && f.start < end; }), cur = 0, p = pnodes[k]; if (!mine.length) return;
            D.clear(p);
            mine.forEach(function (f) {
              var s0 = Math.max(f.start - l.at, cur), e0 = Math.min(f.end - l.at, l.t.length); if (e0 <= s0) return;
              if (s0 > cur) p.appendChild(document.createTextNode(l.t.slice(cur, s0)));
              var u = D.el('span', 'flagged', l.t.slice(s0, e0)); u.title = f.msg; u.style.textDecoration = 'underline wavy'; u.style.textDecorationColor = 'var(--bad)'; u.style.textUnderlineOffset = '3px'; p.appendChild(u); cur = e0;
            });
            if (cur < l.t.length) p.appendChild(document.createTextNode(l.t.slice(cur)));
          });
          pf.appendChild(D.el('h3', null, 'Proofreading'));
          if (!fl.length) { pf.appendChild(D.el('p', 'muted small', 'Nothing was flagged. ' + proofLine())); return; }
          var ul = D.el('ul'); fl.forEach(function (f) { var li = D.el('li'); li.appendChild(D.el('b', null, '\u201C' + ltxt.slice(f.start, f.end) + '\u201D ')); li.appendChild(document.createTextNode(f.msg)); ul.appendChild(li); }); pf.appendChild(ul); pf.appendChild(D.el('p', 'muted small', proofLine()));
        });
      })();
      var b = D.el('div'); b.appendChild(D.el('h2', null, 'A model to compare with')); b.firstChild.style.marginTop = '0';
      var mb = D.el('div', 'reading'); paras(it.model || '', mb); b.appendChild(mb);
      b.appendChild(D.el('p', 'muted small', 'Yours does not need to match. Look for words and patterns worth borrowing.'));
      g.appendChild(a); g.appendChild(b); vw.appendChild(g);
      var bx = D.el('div', 'note');
      if (r.again && !r.done) { bx.appendChild(D.el('p', null, 'Write it again on ' + fmt(r.again) + ' without looking at the model, and see what stayed with you. It will wait for you in My work.')); bx.appendChild(D.btn('Rewrite now', 'btn', function () { recChange(id, make, function (z) { z.draft = ''; }); draw(); })); }
      else bx.appendChild(D.el('p', null, 'You wrote it twice. This one is finished.'));
      vw.appendChild(bx);
      var row = D.el('div', 'row'); row.appendChild(D.btn('Edit this draft', 'btn ghost', function () { recChange(id, make, function (z) { z.draft = latest.text; }); draw(); })); vw.appendChild(row);
      if (r.versions.length > 1) { var dt = D.el('details'); dt.appendChild(D.el('summary', null, 'Earlier versions')); r.versions.slice(0, -1).forEach(function (v) { dt.appendChild(D.el('h3', null, fmt(v.ts))); dt.appendChild(paras(v.text, D.el('div'))); }); vw.appendChild(dt); }
      vw.appendChild(foot(c, 'write', it.id, { check: function () { var n = (recFind(id) || {}).unticked || 0; return { left: n, one: 'checklist item is', what: 'checklist items are' }; } }));
    }
    draw();
  });

  /* ================= conversation ================= */
  D.screen('part:scene', function (host, args) {
    var c = args.ch, it = args.item;
    if (!it) { host.appendChild(D.el('p', 'muted', 'Nothing here yet.')); return; }
    var turns = it.turns || [], ref = c.id + '/scene/' + it.id, key = 'sc/' + ref;
    var hist = D.get('ans', {})[key] || [];
    function save() { D.update('ans', {}, function (a) { a[key] = hist; a['ts/' + key] = D.now(); }); }
    head(host, c, 'scene', it, it.title || 'Conversation');
    if (it.brief) host.appendChild(D.el('p', 'lead', it.brief));
    var pp = people(); if (pp) host.appendChild(pp);
    var chat = D.el('div'), comp = D.el('div'), drawn = 0, started = false;
    chat.setAttribute('role', 'log'); chat.setAttribute('aria-live', 'polite'); host.appendChild(chat); host.appendChild(comp);
    /* some lines (those with a recording) say who speaks: the name is not put before them again */
    function startsWith(x, who) { var m = /^\s*([^:.!?]{1,30}):\s/.exec(String(x || '')); return !!m && (fold(m[1]) === fold(who) || fold(m[1]).split(' ')[0] === fold(who).split(' ')[0]); }
    function npc(t) {
      var b = D.el('div', 'bubble'), r = D.el('div', 'row');
      var who = t.s != null ? speakerName(t.s) : '', line = String(t.npc || ''), m = /^\s*([^:.!?]{1,30}):\s+/.exec(line);
      if (m && !who) { var P = (D.course() || {}).people || {}, nm = Array.isArray(P) ? P.map(function (p) { return p.name || ''; }) : Object.keys(P); if (nm.some(function (n) { return fold(n) === fold(m[1]) || fold(n).split(' ')[0] === fold(m[1]); })) who = m[1]; }
      if (m && who && startsWith(line, who)) line = line.slice(m[0].length);
      if (who) { var sp = D.el('b', 'bname', who); if (D.guess(who) === 'x') sp.lang = D.lang.bcp; b.appendChild(sp); }
      r.appendChild(D.target(line)); var s = D.sayBtn(t.npc); if (s) r.appendChild(s);
      b.appendChild(r);
      if (t.tr) b.appendChild(D.el('div', 'tr', t.tr));
      if (t.npcEn) { var en = D.el('div', 'muted small', t.npcEn); en.hidden = true; var tg = D.btn('Show the English', 'btn small ghost', function () { en.hidden = !en.hidden; tg.textContent = en.hidden ? 'Show the English' : 'Hide the English'; tg.setAttribute('aria-expanded', en.hidden ? 'false' : 'true'); }); tg.setAttribute('aria-expanded', 'false'); b.appendChild(tg); b.appendChild(en); }
      return b;
    }
    /* the learner's own name (D.lang.nameAnchor: the words a name follows, Με λένε ...): where the models give a name there, the reply's name, in any letters, stands in it */
    function ownName(t, v) {
      var A = D.lang.nameAnchor, acc = t && t.accept || [], re = /[\p{L}\p{M}]+/gu; if (!A || !v || !acc.length) return t;
      function after(x) { var m, prev = null; re.lastIndex = 0; while ((m = re.exec(x))) { if (prev && A.test(fold(prev[0]))) return m; prev = m; } return null; }
      var slot = acc.map(function (a) { var m = after(a); return m && /^\p{Lu}/u.test(m[0]) ? { at: m.index, end: m.index + m[0].length } : null; });
      var m2 = slot.some(Boolean) ? after(v) : null; if (!m2) return t;
      var rest = String(v).slice(m2.index), cut = rest.search(/[.!?;,\u00b7\u037e]/), name = (cut < 0 ? rest : rest.slice(0, cut)).trim(); if (!name) return t;
      return Object.assign({}, t, { accept: acc.map(function (a, i) { var z = slot[i]; return z ? a.slice(0, z.at) + name + a.slice(z.end) : a; }) });
    }
    /* under each reply that is not one of the models: a good version, with what differs, so that a mistake the talk goes past is still seen */
    function me(h, t) {
      t = ownName(t, h.given);
      var b = D.el('div', 'bubble me'); b.lang = D.lang.bcp; b.dir = D.lang.dir; b.textContent = h.given || '(no reply)';
      if (h.fix) { var fx = D.el('div', 'small'); fx.appendChild(document.createTextNode('Mind the accents: ')); fx.appendChild(D.target(h.fix, { plain: true })); b.appendChild(fx); }
      var acc = t && t.accept || [];
      var Lt = D.lang.latin, said = '';
      /* what is known to be wrong in it, from the same checks as the reply: the note is shown under the good version */
      var r0 = {}; if (h.given && t && !same(h.given, acc)) { try { r0 = accepted(t, h.given); said = r0.note || ''; } catch (e) { said = ''; } }
      var noteDiv = function () { if (said) { var nd = D.el('div', 'small'); nd.lang = 'en'; nd.dir = 'ltr'; nd.textContent = D.dot(said); b.appendChild(nd); } };
      if (acc.length && Lt && h.given && Lt.only(h.given)) {
        var bx = Lt.best(h.given, acc);
        /* the reply in the letters of the language only where it is that model word for word; else the model is a good version, not the reply (panel r4) */
        if (bx) { var lv = D.el('div', 'goodver'), own = !Lt.match || Lt.match(h.given, { x: bx }); lv.lang = 'en'; lv.dir = 'ltr'; lv.appendChild(D.el('span', 'small muted', own ? 'In ' + D.lang.name + ' letters: ' : 'A good version: ')); lv.appendChild(D.target(bx)); b.appendChild(lv); }
        noteDiv(); if (r0.wait) r0.wait.then(function (n) { if (!n) return; said = n; noteDiv(); });
      } else if (acc.length && !same(h.given, acc)) {
        /* never "another good version": the closest model, with what differs from the reply marked, and what is known to be wrong under it */
        var best = bestAlt(h.given || '', acc[0], acc.slice(1)), gv = D.el('div', 'goodver'), many = !h.given || marks(best.html) > toks(best.x).length; gv.lang = 'en'; gv.dir = 'ltr';
        gv.appendChild(D.el('span', 'small muted', 'The model says: ')); if (many) gv.appendChild(D.target(best.x)); else gv.appendChild(D.html('span', 'tx', best.html)); b.appendChild(gv);
        noteDiv();
        if (r0.wait) r0.wait.then(function (n) { if (!n) return; said = n; noteDiv(); });
      }
      if (!h.ok && !h.shown) b.appendChild(D.el('div', 'muted small', 'You went on from here without a matching reply.')); else if (!h.ok) b.appendChild(D.el('div', 'muted small', 'You went on after seeing replies that would work.')); return b;
    }
    function same(v, acc) { return acc.some(function (a) { return fold(toks(v).join(' ')) === fold(toks(a).join(' ')); }); }
    var STOP = /^(a|al|el|la|los|las|un|una|unos|unas|de|del|y|e|o|u|en|que|me|te|se|le|lo|les|nos|mi|tu|su|mis|tus|sus|por|con|para|es|no|si|yo|tú|tu|usted|ella|él|con)$/;
    function contentWords(x) { return toks(x).filter(function (w) { return fold(w).length > 2 && !STOP.test(w.toLowerCase()) && !(D.lang.closed && D.lang.closed(w)); }); }
    /* does it say what one of the replies says? half of the words that carry the meaning where a list says what is needed; two thirds where there is none, and all where the reply has two */
    function covers(given, acc, listed) {
      var g = toks(given).map(fold);
      return acc.some(function (a) {
        var cw = contentWords(a); if (!cw.length) return false;
        var hit = cw.filter(function (w) { var k = fold(w), st = k.length > 5 ? k.slice(0, k.length - 2) : k; return g.some(function (t) { return t === k || (st.length >= 4 && t.indexOf(st) === 0); }); }).length;
        return hit >= (listed ? cw.length * 0.5 : cw.length <= 2 ? cw.length : cw.length * 2 / 3);
      });
    }
    /* a number the turn asks for (twenty-five) has to be in the reply */
    var NUMEN = /\b(?:two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|(?:thir|four|fif|six|seven|eigh|nine)teen|twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety|hundred)\b/i, NUM = { fr: /^(deux|trois|quatre|cinq|six|sept|huit|neuf|dix|onze|douze|treize|quatorze|quinze|seize|vingt|trente|quarante|cinquante|soixante|cent)/, nl: /(twee|drie|vier|vijf|zes|zeven|acht|negen|tien|elf|twaalf|twintig|dertig|veertig|honderd)/, es: /^(dos|tres|cuatro|cinco|seis|siete|ocho|nueve|diez|once|doce|trece|catorce|quince|dieci|veint|treinta|cuarenta|cincuenta|sesenta|setenta|ochenta|noventa|cien)/ }[D.lang.code];
    function numberMissing(t, given) {
      if (!NUM || !NUMEN.test(t.intent) || /\d/.test(given) || !(t.accept || []).length) return false;
      var sets = t.accept.map(function (a) { return toks(a).map(fold).filter(function (w) { return NUM.test(w); }); }), g = toks(given).map(fold);
      return sets.every(function (l) { return l.length; }) && !sets.some(function (l) { return l.every(function (w) { return g.indexOf(w) >= 0; }); });
    }
    function accentFixes(given, acc) {
      if (/^(ru|ar|lev)$/.test(D.lang.code)) return [];   /* stress and vowel marks are not written by people */
      var seen = {}, out = [], pool = {};
      acc.forEach(function (a) { toks(a).forEach(function (w) { var k = fold(w); (pool[k] = pool[k] || {})[w.toLowerCase()] = w; }); });
      toks(given).forEach(function (g) {
        var cand = pool[fold(g)]; if (!cand || cand[g.toLowerCase()]) return;
        var right = cand[Object.keys(cand)[0]]; if (!seen[g]) { seen[g] = 1; out.push(g + ' \u2192 ' + right); }
      });
      return out;
    }
    function accepted(t, given, spelt) {
      /* a name spelt with the letter names the course teaches (double vé, a, elle; dee, oo, ij) is the letters themselves (Desk.lang.letterNames) */
      if (!spelt && D.lang.letterNames) {
        var LN = D.lang.letterNames, tk = [], m, re = /[\p{L}\p{M}]+/gu; while ((m = re.exec(given))) tk.push({ w: m[0].toLowerCase(), a: m.index, b: m.index + m[0].length });
        var out = '', at = 0, k = 0, runs = 0;
        while (k < tk.length) {
          var run = [], j = k; while (j < tk.length) { var two = j + 1 < tk.length && LN[tk[j].w + ' ' + tk[j + 1].w], one = LN[tk[j].w] || (tk[j].w.length === 1 ? tk[j].w.toUpperCase() : ''); if (two) { run.push([two, tk[j].a, tk[j + 1].b]); j += 2; } else if (one) { run.push([one, tk[j].a, tk[j].b]); j++; } else break; }
          if (run.length >= 3 && run.some(function (z, q) { return given.slice(z[1], z[2]).length > 1; })) { out += given.slice(at, run[0][1]) + run.map(function (z) { return z[0]; }).join(', '); at = run[run.length - 1][2]; runs++; k = j; } else k = Math.max(j, k + 1);
        }
        if (runs) { var sp = out + given.slice(at), r2 = accepted(t, sp, true); if (r2.ok) return r2; }
      }
      var acc = t.accept || [], i, gr, fx = accentFixes(given, acc);
      /* the forms of the person you are (Arabic: a woman's jadīda, not jadīd), before any likeness to a model */
      var self = D.lang.selfCheck && D.lang.selfCheck(given, acc); if (self) return { ok: false, missing: [], note: self };
      for (i = 0; i < acc.length; i++) { gr = D.grade(given, { x: acc[i] }); if (gr.ok) return { ok: true, fix: fx.join(', ') }; if (fold(toks(given).join(' ')) === fold(toks(acc[i]).join(' ')) && !hardRe(given).test(gr.note || '')) return { ok: true, fix: fx.join(', ') }; }
      var req = t.require || [], bad = req.filter(function (q) { return !D.check(q, given).pass; });
      if (bad.length) return { ok: false, missing: bad };
      /* what is said has to be what a model says where it is nearly a model: a "not" left out, my for your, a small word put before another word, a word of English. Arabic مَا that opens a question (مَا سِعْرُ ...؟) asks, it is no "not" */
      var code = D.lang.code, says = function (label) { return { ok: false, missing: [{ label: label }] }; };
      var NEG = { es: /^(no|ni|nunca|jamas|tampoco|sin)$/, fr: /^(pas|jamais|rien|personne|aucun|aucune|non|sans|ni|plus|guère)$/, nl: /^(niet|geen|nooit|niemand|niets|niks|nergens|nee|zonder)$/, ga: /^(ní|níl|níor|nár|gan|cha|chan|nílim|nílimid|níltear|níorbh)$/, ru: /^(не|нет|ни|нельзя|никогда|никто|ничего|без)$/, ar: /^(لا|ليس|ليست|لست|ليسوا|ما|لم|لن|بلا|بدون|غير|مش|مو)$/ }[code];
      var plain = function (w) { return /^(ga|ar)$/.test(code) ? fold(w) : fold(w).normalize('NFD').replace(code === 'ru' ? /\u0301/g : /[\u0300-\u036f]/g, '').normalize('NFC'); };
      var ELID = { j: 'je', n: 'ne', m: 'me', t: 'te', s: 'se', d: 'de', l: 'le', qu: 'que', c: 'ce' }, clausesOf = function (x, whole) { var out = []; (String(x).match(/[^.?!\u2026\u061f]+[.?!\u2026\u061f]*/g) || []).forEach(function (s) { var q = /[?\u061f]/.test(s); s.split(/[.?!\u00bf\u00a1;:,\u2026\u061f\u060c]+/).forEach(function (c) { c = toks(!whole && (code === 'fr' || code === 'ga') ? c.replace(/['\u2019]/g, ' ') : c).map(plain).map(function (w) { return code === 'fr' && !whole && ELID[w] || w; }); if (q) c.q = 1; out.push(c); }); }); return out.filter(function (c) { return c.length; }); };
      var G = clausesOf(given), A = []; acc.forEach(function (a) { A = A.concat(clausesOf(a)); });
      var inOrder = function (a, b) { var k = 0, n = 0; b.forEach(function (w) { for (var j = k; j < a.length; j++) if (a[j] === w) { k = j + 1; n++; return; } }); return n; };
      if (NEG && acc.length) {
        var neg = function (c) { return function (w) { return NEG.test(w) && !(code === 'fr' && /^(plus|personne|rien|jamais)$/.test(w) && c.indexOf('ne') < 0) && !(code === 'ar' && c.q && w === 'ما' && c[0] === w); }; }, turned = G.some(function (g) {
          if (g.length < 2 || g.some(neg(g))) return false;
          return A.some(function (a) {
            if (!a.some(neg(a))) return false; var b = a.filter(function (w) { return !neg(a)(w) && !(code === 'fr' && w === 'ne'); }), n = inOrder(g, b); if (b.length < 2 || n < Math.min(3, b.length) || n * 4 < b.length * 3) return false;
            return n * 4 >= g.length * 3 && !A.some(function (z) { return !z.some(neg(z)) && inOrder(g, z) >= n; });
          });
        });
        if (turned) return says('a word for not');
      }
      var POSS = { es: [/^(mi|mis)$/, /^(tu|tus)$/], fr: [/^(mon|ma|mes)$/, /^(ton|ta|tes|votre|vos)$/], nl: [/^mijn$/, /^(jouw|uw)$/], ga: [/^mo$/, /^do$/], ru: [/^(мой|моя|мое|мои|мою|моей|моего|моих)$/, /^(твой|твоя|твое|твои|твою|твоей|твоего|твоих|ваш|ваша|ваше|ваши)$/] }[code];
      if (POSS && acc.length) {
        var side = function (w) { return POSS[0].test(w) ? 0 : POSS[1].test(w) ? 1 : -1; }, has = function (sd, noun) { return A.some(function (a) { return a.some(function (w, j) { return (sd < 0 || side(w) === sd) && side(w) >= 0 && a[j + 1] === noun; }); }); };
        if (G.some(function (g) { return g.some(function (w, j) { var sd = side(w), noun = g[j + 1]; return sd >= 0 && noun && !has(sd, noun) && has(1 - sd, noun) && !A.some(function (a) { return a.some(function (z, q) { return z === noun && !(q && side(a[q - 1]) >= 0); }); }); }); })) return says('whose it is (check the word for my or your)');
      }
      /* two words of a model the other way round: la hago, est il, ken ik after nee. In Spanish only where one of them is a small word that has its place */
      var SMALLGA = /^(an|na|ag|ar|as|chuig|de|do|faoi|i|in|le|ó|roimh|thar|trí|mo|a|bhur|go)$/, SMALLES = /^(el|la|los|las|un|una|unos|unas|de|del|al|a|en|con|por|para|sin|mi|mis|tu|tus|su|sus|que|me|te|se|lo|le|les|nos)$/;
      var G2 = clausesOf(given, 1), A2 = []; acc.forEach(function (a) { A2 = A2.concat(clausesOf(a, 1)); });
      if (/^(es|fr|nl|ga)$/.test(code) && acc.length && G2.some(function (g) {
        var A = A2; if (A.some(function (a) { return a.join(' ') === g.join(' '); })) return false;
        for (var j = 0; j + 1 < g.length; j++) { if (g[j] === g[j + 1] || code === 'es' && !SMALLES.test(g[j]) && !SMALLES.test(g[j + 1]) || code === 'ga' && j > 0 && !SMALLGA.test(g[j]) && !SMALLGA.test(g[j + 1])) continue; var h = g.slice(); h[j] = g[j + 1]; h[j + 1] = g[j]; if (A.some(function (a) { return a.join(' ') === h.join(' '); })) return true; }
        return false;
      })) return says('the words in their right order');
      if (D.isEn && /^(ru|ar|lev)$/.test(code)) { var lat = toks(given).filter(function (w) { return /^[a-z]+$/i.test(w) && D.isEn(w.toLowerCase()) && (code === 'ru' || !/^(man|in|an|ana|la|ma|min|ya|fi|hal|wa|bi|li|al|kam|ila|hiya|huwa|is|am|be|do|so|on|or|as|he|me|we)$/i.test(w)); })[0]; if (lat) return says('\u201C' + lat + '\u201D in ' + D.lang.name); }
      if (D.isEn && !/^(ru|ar|lev)$/.test(code)) {
        var seen = acc.concat(t.npc || '', t.intent && D.lang.code ? (String(t.intent).match(/\p{Lu}\p{L}+/gu) || []) : []).join(' '), own = toks(seen).map(plain), en = toks(given).filter(function (w) { return own.indexOf(plain(w)) < 0 && D.isEn(w.toLowerCase()) && !(D.lang.known && D.lang.known(w)) && !(D.inCourse && D.inCourse(w)); })[0];
        if (en) return says('\u201C' + en + '\u201D in ' + D.lang.name);
      }
      if (numberMissing(t, given)) return { ok: false, missing: [], thin: true };
      if (acc.length && !(t.free && req.length) && !covers(given, acc, req.length)) return { ok: false, missing: [], thin: true };
      if (!acc.length && !req.length) return { ok: false, missing: [] };
      var fw = formWrong(given); if (fw.hard) return { ok: false, missing: [], note: fw.note };
      return { ok: true, fix: fx.join(', '), note: fw.note || '', wait: fw.wait || null };
      /* what a grader says that names a mistake of form, in the letters of the reply */
      function hardRe(v) {
        var lat = !!(D.lang.latin && D.lang.latin.only(v)), W = /\b(?:is|are) wrong\b|Who is meant here/.source;   /* any note that names a fault: the lesson's Watch out, the wrong person */
        return new RegExp({ ru: 'another form of the word|For more than one|For one thing|says who|' + (lat ? '' : 'check the pronoun|check how it ends|') + W, ar: 'is to a man|is he, |is this for a man|for a woman or a feminine|feminine: it ends|says who\\b|' + W }[D.lang.code] || W);
      }
      /* a reply that says the right thing with a known wrong form: a Watch out line of the unit, the writing check, or what the grader says of it beside
       * the nearest model, whole and clause by clause (another form of the word, the pronoun, -ka to a man). Such a note refuses it; a softer one is shown under it */
      function formWrong(v, deep) {
        var lat = !!(D.lang.latin && D.lang.latin.only(v)), cy = lat && !deep && D.lang.latin.cyr && D.lang.latin.cyr(v);
        /* Russian in Latin letters: the same checks on the Russian words it stands for */
        if (cy && cy !== v && !D.lang.latin.only(cy)) { var c2 = formWrong(cy, true); if (c2.hard) return c2; }
        /* the person named by the grader: not where one or more is the choice (agam, againn), nor in thanks and greetings (go raibh maith agat, agaibh) */
        /* Arabic: nor where the word whose person is named stands in a model as it is (أُسَاعِدُهُ beside نُسَاعِدُهُ: I and we are both right there) */
        var MW = {}; acc.forEach(function (a) { toks(a).forEach(function (w) { MW[fold(w)] = 1; }); });
        var HR = hardRe(v), HARD = { test: function (n) { var q; return HR.test(n) && !(/Who is meant here/.test(n) && (/“[^”]*(?:\bus\b|more than one)[^”]*”\. Who/.test(n) || /go raibh (?:míle )?maith ag|slán ag|dia (?:duit|daoibh)/i.test(v))) && !(code === 'ar' && /says who\b/.test(n) && (q = /“([^”]+)”/.exec(n)) && MW[fold(q[1])]); } }, SOFT = /^(?:Not the model|The model|Not the word|Something is missing|The words are right|Look again|Right)/;
        var wo = D.watchOut && D.watchOut(v, acc); if (wo) return { hard: true, note: wo };
        /* the writing check: a flag the models do not have. The Irish one answers later: then the reply waits for it */
        var P = D.lang.proof, wait = null, flagOf = function (pa, ms) { pa = Array.isArray(pa) ? pa.filter(function (f) { return f.id !== 'spelling'; }) : pa; if (!Array.isArray(pa) || !pa.length) return '';   /* a word the course does not have is no fault of form in a free reply */ var least = ms.reduce(function (m, r) { return Math.min(m, Array.isArray(r) ? r.length : 0); }, Infinity); return !ms.length || pa.length > least ? '\u201C' + v.slice(pa[0].start, pa[0].end) + '\u201D: ' + pa[0].msg : ''; };
        try { var pa = P && P(v); if (pa && typeof pa.then === 'function') wait = Promise.all([pa].concat(acc.map(function (a) { return P(a); }))).then(function (rs) { return deep ? '' : flagOf(rs[0], rs.slice(1)); }, function () { return ''; }); else { var pf = flagOf(pa, acc.map(function (a) { return P(a); })); if (pf) return code === 'es' ? { note: pf } : { hard: true, note: pf }; }   /* the Spanish one flags some right replies: shown, not refused */ } catch (e) { /* nothing is said */ }
        if (!acc.length) return { wait: wait };
        var it = function (x, o) { return { x: x, alts: o || [], en: t.intent, whole: true }; }, grade = function (g, x, o) { var r = D.grade(g, it(x, o)); return r.ok ? null : String(r.note || ''); };
        var parts = function (x) { return String(x).split(/[.?!;؟…]+/).map(function (c) { return c.trim(); }).filter(function (c) { return toks(c).length; }); };
        var near = function (a, b) { var f = toks(b).map(fold); return toks(a).filter(function (w) { return f.indexOf(fold(w)) >= 0; }).length; };
        var hard = '', soft = '', k, n;
        n = grade(v, acc[0], acc.slice(1)); if (n === null) return { wait: wait }; if (HARD.test(n)) hard = n;
        if (hard) return { hard: true, note: hard };
        var M = []; acc.forEach(function (a) { M = M.concat(parts(a)); });
        parts(v).forEach(function (g) {
          if (hard) return; var al = M.filter(function (m) { return toks(m).length === toks(g).length; }); if (!al.length || grade(g, al[0], al.slice(1)) === null) return;
          al.sort(function (a, b) { return near(g, b) - near(g, a); }); var z = grade(g, al[0], al.slice(1));
          if (z && HARD.test(z)) hard = z; else if (z && !soft && !lat && !SOFT.test(z) && near(g, al[0]) >= toks(g).length - 1) soft = z;
        });
        /* the hint of the typed lines, clause by clause against the model clauses of about its length: a fault it names in one word (the verb form, the ending, the article, the pronoun) refuses it */
        /* only where the clause is a model clause with one word in another form: one word changed, all else the same */
        var NAMED = /check the verb form|Check the form of the verb|check the article|\b(?:is|are) wrong\b/, one = function (g, m) { var a = toks(g).map(fold), b = toks(m).map(fold); return a.length === b.length && a.filter(function (w, i) { return w !== b[i]; }).length === 1; };
        if (!hard && D.hintFor && !lat) parts(v).forEach(function (g) {
          if (hard) return; var nt = toks(g).length, al = M.filter(function (m) { return one(g, m); });
          if (nt < 2 || !al.length || M.some(function (m) { return fold(toks(m).join(' ')) === fold(toks(g).join(' ')); })) return;
          var h = ''; try { h = D.hintFor(g, al) || ''; } catch (e) { h = ''; } if (NAMED.test(h)) hard = h;
        });
        return hard ? { hard: true, note: hard } : { note: soft, wait: wait };
      }
    }
    /* a word of the reply that is in no list: not a name, not in the models or the line before, and not mixed in from another alphabet */
    function oddWord(t, given) {
      if (!D.known || !/^(es|fr|nl|ru|ar|lev)$/.test(D.lang.code)) return ''; var own = {}; (t.accept || []).concat(t.npc || '').forEach(function (a) { toks(a).forEach(function (w) { own[fold(w)] = 1; }); });
      /* Russian and Arabic: a Latin word in a reply in the letters of the language (как tima, هٰذِهِ lady) */
      if (/^(ru|ar|lev)$/.test(D.lang.code)) { var SC = D.lang.code === 'ru' ? /[\u0400-\u04ff]/ : /[\u0600-\u06ff]/;
        return SC.test(given) ? toks(given).filter(function (w) { return !own[fold(w)] && w.length > 2 && /^[a-z]+$/.test(w); })[0] || '' : ''; }
      var ODD = { es: /w|sh|th|ck|ee|oo|[bcdfghjklmnpqrstvwxzñ]{4}|^[^aeiouyáéíóúü]+$/i, fr: /w|sh|th|ck|ee|oo|[bcdfghjklmnpqrstvwxzç]{4}|^[^aeiouyàâéèêëîïôûùü]+$/i, nl: /q|x|c[^h]|th|sh|[bcdfghjklmnpqrstvwxz]{5}|^[^aeiouy]+$/i }[D.lang.code];
      return toks(given).filter(function (w) { if (!ODD.test(w) && !D.isEn(w)) return false; var parts = w.split(/['\u2019-]/).filter(function (z) { return z.length > 2; }); return /^\p{Ll}/u.test(w) && w.length > 2 && !own[fold(w)] && !D.known(w) && !D.known(w.toLowerCase()) && parts.some(function (z) { return !own[fold(z)] && !D.known(z); }) && String(t.intent || '').toLowerCase().indexOf(w.toLowerCase()) < 0; })[0] || '';
    }
    function hintFor(t) {
      var acc = t.accept || [], req = t.require || [];
      req = req.filter(function (q) { return q.type !== 'verbOk'; }); if (req.length && req[0].label) return 'Your reply needs: ' + req.map(function (q) { return q.label || q.type; }).join('; ').replace(/[.]+$/, '') + '.';
      if (acc.length) { var cw = contentWords(acc[0]); if (cw.length) return 'Words to work with: ' + cw.slice(0, 3).join(', ') + '.'; }
      return 'Read what the other person said again, then do what the line above asks.';
    }
    function draw() {
      /* only what is new is added, so that only that is read out */
      if (!drawn || drawn > hist.length * 2 + 1) { D.clear(chat); drawn = 0; }
      D.clear(comp);
      while (drawn < hist.length * 2) { chat.appendChild(drawn % 2 ? me(hist[(drawn - 1) / 2], turns[(drawn - 1) / 2]) : npc(turns[drawn / 2])); drawn++; }
      var i2 = hist.length;
      if (i2 >= turns.length) {
        comp.appendChild(D.el('p', 'muted', 'That is the end of the conversation.'));
        var rr = D.el('div', 'row'); rr.appendChild(D.btn('Have it again', 'btn', function () { hist = []; drawn = 0; save(); draw(); })); comp.appendChild(rr); comp.appendChild(foot(c, 'scene', it.id, { check: function () { return { left: hist.filter(function (h) { return !h.ok && !h.shown; }).length, one: 'reply is', what: 'replies are' }; } })); return;
      }
      var t = turns[i2]; if (drawn === i2 * 2) { chat.appendChild(npc(t)); drawn++; }
      var bx = D.el('div', 'stack compose'), miss = 0, asked = '', shownEx = false, hintBox = D.el('div'); bx.style.marginTop = '12px';
      bx.appendChild(D.el('p', 'yourturn', 'Your turn: ' + t.intent));
      var f = box({ label: 'Your reply. ' + t.intent }), fb = D.el('div', 'fb'), ex = D.el('div'); fb.setAttribute('aria-live', 'polite');
      var row = D.el('div', 'row');
      var send = D.btn('Reply', 'btn primary', function () { D.whenReady(reply); });
      function reply() {
        var v = f.value.trim(); if (!v) { fb.className = 'fb'; fb.textContent = 'Write your reply first.'; f.focus(); return; } var r = accepted(ownName(t, v), v);
        /* the writing check that answers later (Irish): the reply waits for it */
        if (r.ok && r.wait) { send.disabled = true; r.wait.then(function (n) { send.disabled = false; if (f.value.trim() !== v) return; var r2 = n ? { ok: false, missing: [], note: n } : r; r2.wait = null; answer(v, r2); }); return; }
        answer(v, r);
      }
      function answer(v, r) {
        var odd = r.ok && oddWord(t, v); if (odd && asked !== odd) { asked = odd; D.clear(fb); fb.className = 'fb'; fb.textContent = '\u201C' + odd + '\u201D is not in the word list here. Check the spelling, or use another word. If it is right, press Reply again.'; f.focus(); return; }
        if (r.ok) { D.errorClear(ref + '#' + (i2 + 1), t.intent); hist.push({ given: v, ok: true, fix: r.fix || '' }); save(); draw(); return; }
        miss++; D.clear(fb); D.clear(ex); fb.className = 'fb bad';
        if (r.missing && r.missing.length) {
          D.fbText(fb, 'Not quite. Still needed:');
          /* a need that another one says in full is said once (say no, say no, not yes) */
          var lab = function (m) { return String(m.label || m.type || '').toLowerCase(); }, need = r.missing.filter(function (m, k) { return !r.missing.some(function (o, j) { return j !== k && lab(o) !== lab(m) && lab(o).indexOf(lab(m)) === 0 || j < k && lab(o) === lab(m); }); });
          var ul = D.el('ul'); need.forEach(function (m) { ul.appendChild(D.el('li', null, m.type === 'verbOk' ? 'the verb in another form: ' + m.label : m.label || m.type)); }); fb.appendChild(ul);
        } else if (r.note) { fb.textContent = 'Not quite. ' + D.dot(r.note);
        } else {
          var acc = t.accept || [], b = acc.length ? bestAlt(v, acc[0], acc.slice(1)) : null, w = b ? insWords(b.html).map(function (z) { return z.replace(/[.,;:!?\u00bf\u00a1]/g, ''); }).filter(Boolean).slice(0, 3) : [];
          fb.textContent = 'Not quite. ' + (w.length ? (w.length > 1 ? 'Words of a good reply that are not there: ' : 'A word of a good reply that is not there: ') + w.join(', ') + '. ' : '') + 'Read what to say again: ' + D.dot(t.intent);
        }
        D.error({ ref: ref + '#' + (i2 + 1), q: t.intent, x: (t.accept || [])[0] || '', given: v, rule: '', kind: (t.accept || []).length ? 'type' : '', item: { en: t.intent, x: (t.accept || [])[0] || '', alts: (t.accept || []).slice(1) } });
        if (!row.querySelector('.hintbtn')) { var hb = D.btn('A hint', 'btn hintbtn', function () { D.clear(hintBox); hintBox.className = 'fb'; hintBox.textContent = hintFor(t); hb.disabled = true; }); row.appendChild(hb); }
        if (miss >= 2 && (t.accept || []).length) { shownEx = true; ex.appendChild(D.el('p', 'small muted', 'Replies that would work:')); var ul2 = D.el('ul'); t.accept.slice(0, 4).forEach(function (a) { var li = D.el('li'); li.appendChild(D.target(a)); ul2.appendChild(li); }); ex.appendChild(ul2); }
        if (!row.querySelector('.go')) { var go = D.btn('Carry on anyway', 'btn go', function () { hist.push({ given: f.value.trim(), ok: false, shown: shownEx }); save(); draw(); }); row.appendChild(go); }
      }
      f.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); send.click(); } });
      row.appendChild(send); bx.appendChild(f); bx.appendChild(row); bx.appendChild(fb); bx.appendChild(hintBox); bx.appendChild(ex); comp.appendChild(bx);
      if (hist.length && started) f.focus(); started = true;
    }
    draw();
  });

  /* ================= My work ================= */
  function refInfo(ref) {
    var base = String(ref || '').replace(/#\d+$/, '').replace(/^ch\//, '').split('/'), c = D.courseChapter(base[0]);
    if (!c) {
      if (base[0] === 'practice' && base[1]) { var rm = (D.rooms || []).concat(D.courseRooms ? D.courseRooms() : []).filter(function (r) { return r.id === base[1]; })[0]; if (rm) return { label: 'Extra practice, ' + rm.title, href: '#/practice/' + encodeURIComponent(rm.id), name: rm.title, level: '' }; }
      if (base[0] === 'grammar' && base[1]) {
        var gp = null; ((window.DESK_GRAMMAR || {}).groups || []).forEach(function (g) { (g.pages || []).forEach(function (pg) { if (pg.id === base[1]) gp = pg; }); });
        return gp ? { label: 'Grammar, ' + gp.title, href: '#/grammar/' + base[1], name: gp.title, level: '' } : { label: 'Grammar', href: '#/grammar', name: 'Grammar', level: '' };
      }
      var top = { reading: 'Reading', verbs: 'Verbs', lessons: 'Lessons', mywork: 'My work', grammar: 'Grammar', home: 'Home' }[base[0]];
      return top ? { label: top, href: base[0] === 'home' ? '#/' : '#/' + base[0], name: top, level: '' } : null;
    }
    var name = null, href = '#/ch/' + c.id, part = base[1], pn = (D.PARTS || []).filter(function (p) { return p[0] === part; })[0], l, id = base[2];
    if (pn) {
      name = D.partName(part, c); href += '/' + part + (id ? '/' + encodeURIComponent(id) : '');
      if (id) {
        if (part === 'lesson') { l = (c.lessons || []).filter(function (z) { return z.id === id; })[0]; if (l) name = l.title; }
        else {
          var stp = D.steps(c.id).filter(function (z) { return z.part === part && z.id === id; })[0], ix = (part === 'story' ? c.storyIndex : part === 'texts' ? c.textIndex : []) || [], te = ix.filter(function (z) { return z.id === id; })[0];
          if (stp) name = stp.title; else if (te) name = te.title;
        }
      }
    } else if (part) {
      l = (c.lessons || []).filter(function (z) { return z.id === part; })[0];
      if (l) { name = l.title; href += '/lesson/' + encodeURIComponent(l.id); }
    }
    if (c.library) return { label: 'Reading, ' + (name || c.title), href: href, name: name || c.title, level: levelOf(c.band) };
    return { label: unitOf(c) + ', ' + (name || c.title), href: href, name: name || c.title, level: levelOf(c.band), unit: unitOf(c) };
  }
  function refLink(ref) {
    var i = refInfo(ref); if (!i) return D.el('span');
    var a = D.el('a', 'small muted', i.label); a.href = i.href; return a;
  }
  function has(q, a) { if (!q) return true; return a.some(function (s) { return fold(s).indexOf(q) >= 0; }); }

  var TABS = [['writing', 'Writing'], ['words', 'Saved words'], ['notes', 'Notes'], ['mistakes', 'Mistakes']];
  D.screen('mywork', function (host, args) {
    var tab = (args && args.id) || 'writing'; if (!TABS.some(function (t) { return t[0] === tab; })) tab = 'writing';
    if (D.dock && D.dock.flush) D.dock.flush();
    host.appendChild(D.el('h1', null, 'My work'));
    var bar = D.el('div', 'tabsbar'); bar.setAttribute('role', 'tablist');
    TABS.forEach(function (t) { var b = D.btn(t[1], null, function () { D.go('#/mywork/' + t[0]); }); b.setAttribute('role', 'tab'); b.setAttribute('aria-selected', t[0] === tab ? 'true' : 'false'); bar.appendChild(b); });
    host.appendChild(bar);
    var body = D.el('div'); body.style.marginTop = '14px'; host.appendChild(body);
    ({ writing: tabWriting, words: tabWords, notes: tabNotes, mistakes: tabMistakes })[tab](body);
  });
  D.screen('write', function () { location.replace('#/mywork/writing'); });
  D.screen('notes', function () { location.replace('#/mywork/notes'); });

  function searchBox(label, onInput) {
    var i = D.el('input', 'field'); i.type = 'search'; i.placeholder = label; i.setAttribute('aria-label', label); i.style.maxWidth = '420px'; i.style.margin = '0 0 14px';
    var t = 0; i.addEventListener('input', function () { clearTimeout(t); t = setTimeout(function () { onInput(fold(i.value.trim())); }, 120); }); return i;
  }

  /* writing: what is due, a journal, then everything written: tasks, journal, translations, there and back, conversations, own words */
  function lastTs(r) { return r.versions.length ? r.versions[r.versions.length - 1].ts : (r.ts || 0); }
  function versionsText(r) {
    var n = r.versions.length;
    if (!n) return r.draft ? 'a draft, not finished' : 'nothing written';
    return n + (n === 1 ? ' version' : ' versions') + (r.draft ? ', and a draft in progress' : '');
  }
  var WKINDS = [['', 'Everything'], ['task', 'Writing tasks'], ['journal', 'Journal'], ['translation', 'Translations'], ['back', 'There and back'], ['scene', 'Conversations'], ['own', 'In your own words']];
  function stepHref(ch, part, id) { return '#/ch/' + ch + '/' + part + '/' + encodeURIComponent(id); }
  function stepTitle(ch, part, id) { var i = refInfo(ch + '/' + part + '/' + id); return i ? i.name : 'Untitled'; }
  function tabWriting(body) {
    var kindSel = '', own = [], ownLoaded = false;
    function collect() {
      var out = [], ans = D.get('ans', {}), now = D.now();
      D.get('writing', []).forEach(function (r) {
        if (!(r.versions.length || r.draft)) return;
        var j = !r.ch, due = r.again && !r.done ? r.again : 0;
        out.push({ kind: j ? 'journal' : 'task', title: r.task || (j ? 'Journal entry' : 'Writing'), ts: lastTs(r), href: r.ch && r.item ? stepHref(r.ch, 'write', r.item) : null, where: r.ch ? (refInfo(r.ch + '/write/' + r.item) || {}).label : '',
          status: versionsText(r) + (due ? (D.day(due) <= D.day(now) ? ', rewrite ready' : ', rewrite on ' + fmt(due)) : ''), due: due && D.day(due) <= D.day(now) ? 'Write it again' : '', dueAt: due,
          texts: r.versions.slice().reverse().map(function (v, i) { return { h: (i === 0 ? 'Latest, ' : '') + fmt(v.ts), t: v.text }; }).concat(r.draft ? [{ h: r.versions.length ? 'Draft in progress' : 'Draft, not finished', t: r.draft }] : []), del: function () { D.update('writing', [], function (z) { var k = z.map(function (q) { return q.id; }).indexOf(r.id); if (k >= 0) z.splice(k, 1); }); } });
      });
      Object.keys(ans).forEach(function (k) {
        var m = k.match(/^tr\/([^/]+)\/translate\/(.+)$/), st = ans[k];
        if (m && st && st.given && st.given.some(function (g) { return g && g.trim(); })) {
          var nd = 0; (st.given || []).forEach(function (g, i) { if (st.ok && st.ok[i] || st.shown && st.shown[i] || st.self && st.self[i]) nd++; });
          out.push({ kind: 'translation', title: stepTitle(m[1], 'translate', m[2]), ts: ans['ts/' + k] || 0, href: stepHref(m[1], 'translate', m[2]), where: (refInfo(m[1] + '/translate/' + m[2]) || {}).label, status: nd + ' of ' + st.given.filter(function (g) { return g && g.trim(); }).length + ' lines finished', texts: [{ h: 'Your lines', t: st.given.filter(Boolean).join('\n') }], del: function () { D.update('ans', {}, function (a) { delete a[k]; delete a['ts/' + k]; }); } });
        }
        var sm = k.match(/^sc\/([^/]+)\/scene\/(.+)$/);
        if (sm && Array.isArray(st) && st.length) {
          out.push({ kind: 'scene', title: stepTitle(sm[1], 'scene', sm[2]), ts: ans['ts/' + k] || 0, href: stepHref(sm[1], 'scene', sm[2]), where: (refInfo(sm[1] + '/scene/' + sm[2]) || {}).label, status: st.length + (st.length === 1 ? ' reply' : ' replies'), texts: [{ h: 'Your replies', t: st.map(function (h) { return h.given; }).filter(Boolean).join('\n') }], del: function () { D.update('ans', {}, function (a) { delete a[k]; delete a['ts/' + k]; }); } });
        }
      });
      D.get('back', []).forEach(function (r) {
        var waiting = !r.done && D.day(r.due) > D.day(now), tr = r.tries && r.tries.length ? r.tries[r.tries.length - 1] : null;
        out.push({ kind: 'back', title: stepTitle(r.ch, 'translate', r.id), ts: tr ? tr.ts : r.ts, href: stepHref(r.ch, 'translate', r.id), where: (refInfo(r.ch + '/translate/' + r.id) || {}).label,
          status: r.done ? 'finished' : waiting ? 'waiting until ' + fmt(r.due) : 'ready to write back', due: !r.done && !waiting ? 'Write it back' : '', dueAt: r.done ? 0 : r.due,
          texts: [{ h: 'Your English', t: r.en }].concat(tr ? [{ h: 'Your last try', t: tr.text }] : []), del: function () { D.update('back', [], function (z) { var k = z.indexOf(r); z.some(function (q, i) { if (q.id === r.id && q.ch === r.ch) { z.splice(i, 1); return true; } return false; }); }); } });
      });
      return out.concat(own);
    }
    function loadOwn() {
      var ans = D.get('ans', {}), chs = {};
      Object.keys(ans).forEach(function (k) { var m = k.match(/^([^/]+)\/([^/]+)\/([ar]?\d+)$/); if (m && Array.isArray(ans[k]) && D.courseChapter(m[1]) && ans[k].some(function (z) { return z && typeof z.a === 'string' && z.a.trim(); })) chs[m[1]] = 1; });
      var ids = Object.keys(chs); if (!ids.length) { ownLoaded = true; return; }
      Promise.all(ids.map(function (id) { return D.loadChapter(id).catch(function () { return null; }); })).then(function (list) {
        list.forEach(function (c) {
          if (!c) return;
          (c.lessons || []).forEach(function (L) {
            (L.sets || []).forEach(function (set, i) {
              var k = D.setKey(c, L, set, i), a = ans[k]; if (set.kind !== 'personal' || !Array.isArray(a)) return;
              var rows = (set.items || []).map(function (it, j) { return a[j] && a[j].a && String(a[j].a).trim() ? { h: it.prompt, t: a[j].a } : null; }).filter(Boolean); if (!rows.length) return;
              own.push({ kind: 'own', title: L.title, ts: 0, href: '#/ch/' + c.id + '/lesson/' + encodeURIComponent(L.id), where: (refInfo(c.id + '/lesson/' + L.id) || {}).label, status: rows.length + (rows.length === 1 ? ' answer' : ' answers'), texts: rows, del: function () { D.update('ans', {}, function (z) { if (Array.isArray(z[k])) z[k] = z[k].map(function (q) { return q && q.a != null ? Object.assign({}, q, { a: '', s: '', t: 0 }) : q; }); }); own = own.filter(function (o) { return o.title !== L.title || o.where !== (refInfo(c.id + '/lesson/' + L.id) || {}).label; }); } });
            });
          });
        });
        ownLoaded = true; drawList();
      });
    }
    var top = D.el('div'), listBox = D.el('div');
    body.appendChild(top); body.appendChild(listBox);
    function drawTop() {
      D.clear(top); var all = collect(), now = D.now();
      var due = all.filter(function (x) { return x.dueAt && D.day(x.dueAt) <= D.day(now); }), soon = all.filter(function (x) { return x.dueAt && D.day(x.dueAt) > D.day(now); });
      if (due.length) {
        top.appendChild(D.el('h2', null, 'Ready to come back to'));
        due.forEach(function (x) { var d = D.el('div', 'continue'); d.appendChild(D.el('div', null, x.title + (x.where ? ' (' + x.where + ')' : ''))); if (x.href) { var a = D.el('a', 'btn primary', x.due || 'Open'); a.href = x.href; d.appendChild(a); } top.appendChild(d); });
      }
      if (soon.length) {
        top.appendChild(D.el('h2', null, 'Later'));
        soon.forEach(function (x) { var d = D.el('div', 'continue'); d.appendChild(D.el('div', 'muted', x.title + ': waiting until ' + fmt(x.dueAt))); if (x.href) { var a = D.el('a', 'btn small', 'Open'); a.href = x.href; d.appendChild(a); } top.appendChild(d); });
      }
      top.appendChild(D.el('h2', null, 'Write what you like'));
      top.appendChild(D.el('p', 'muted small', 'A journal entry in ' + D.lang.name + ', on anything.' + (D.lang.proof ? ' The proofreader looks at it when you press Keep this entry. ' + proofLine() : '')));
      var jd = D.get('ans', {}).journal || '';
      var ed = editor({ value: jd, rows: 9, save: function (t) { D.update('ans', {}, function (a) { a.journal = t; }); } });
      top.appendChild(ed.main);
      var jr = D.el('div', 'row'), jp = D.el('div'); jr.style.marginTop = '10px'; top.appendChild(jp);
      var jb = D.btn('Keep this entry', 'btn primary', function () {
        if (!ed.ta.value.trim()) { D.toast('Write something first.'); return; }
        if (jb.dataset.armed) { keepIt(); return; }
        finishFlow(ed, jp, keepIt, jb, 'Keep this entry', 'Keep it as it is');
      });
      jr.appendChild(jb);
      function keepIt(clean) {
        var t = ed.ta.value.trim(); ed.stop();
        D.update('writing', [], function (a) { a.unshift({ id: 'journal/' + D.now(), item: null, task: 'Journal entry', ch: null, versions: [{ ts: D.now(), text: t }], again: null, done: true }); });
        D.update('ans', {}, function (a) { a.journal = ''; }); D.clear(body); tabWriting(body); D.toast(clean === 0 ? 'Kept, in the list below. Nothing was flagged.' : 'Kept, in the list below.');
      }
      top.appendChild(jr);
    }
    function drawList() {
      D.clear(listBox); listBox.appendChild(D.el('h2', null, 'Everything written'));
      var bar = D.el('div', 'chipsbar'); WKINDS.forEach(function (k) { var b = D.btn(k[1], 'chip2', function () { kindSel = k[0]; drawList(); }); b.setAttribute('aria-pressed', kindSel === k[0] ? 'true' : 'false'); bar.appendChild(b); }); listBox.appendChild(bar);
      var rs = collect().filter(function (x) { return !kindSel || x.kind === kindSel; });
      if (!rs.length) { listBox.appendChild(D.el('p', 'muted', kindSel ? 'Nothing here yet.' : 'Nothing yet. Writing tasks, translations, conversations and your journal entries will collect here.')); return; }
      rs.sort(function (a, b) { return (b.ts || 0) - (a.ts || 0); }).forEach(function (x) {
        var d = D.el('details', 'entry'), sm = D.el('summary'), kl = WKINDS.filter(function (k) { return k[0] === x.kind; })[0][1];
        sm.appendChild(D.el('b', null, x.title)); sm.appendChild(D.el('span', 'muted small', '  ' + kl + (x.ts ? ', ' + fmt(x.ts) : '') + ', ' + x.status)); d.appendChild(sm);
        if (x.where) d.appendChild(D.el('div', 'muted small', x.where));
        if (x.kind === 'journal' && D.lang.proof && x.texts[0]) d.addEventListener('toggle', function () { if (!d.open || d.dataset.p) return; d.dataset.p = '1'; var txt = x.texts[0].t, r0; try { r0 = D.lang.proof(txt); } catch (e) { r0 = []; } Promise.resolve(r0).then(function (fl) { var pb = D.el('div', 'small'); (fl || []).forEach(function (f) { var l = D.el('div', 'flag'); l.appendChild(D.el('b', null, '\u201C' + txt.slice(f.start, f.end) + '\u201D ')); l.appendChild(document.createTextNode(f.msg)); pb.appendChild(l); }); pb.appendChild(D.el('p', 'muted', ((fl || []).length ? '' : 'Nothing was flagged. ') + proofLine())); d.insertBefore(pb, d.lastChild); }); });
        x.texts.forEach(function (tt) { if (tt.h) d.appendChild(D.el('h3', null, tt.h)); d.appendChild(paras(tt.t || '', D.el('div', 'reading'))); });
        var row = D.el('div', 'row'); if (x.href) { var a = D.el('a', 'btn small', x.kind === 'own' ? 'Open the lesson' : 'Open'); a.href = x.href; row.appendChild(a); }
        row.appendChild(D.btn('Delete', 'btn small ghost', function () { x.del(); drawTop(); drawList(); })); d.appendChild(row); listBox.appendChild(d);
      });
    }
    drawTop(); drawList(); loadOwn();
  }

  function tabWords(body) {
    var q = '', list = D.el('div');
    body.appendChild(searchBox('Search saved words', function (v) { q = v; draw(); })); body.appendChild(list);
    function draw() {
      D.clear(list);
      var all = D.get('words', []), ws = all.filter(function (w) { return has(q, [w.x, w.en]); });
      var bar = D.el('div', 'row'); bar.style.marginBottom = '10px';
      bar.appendChild(D.btn('Copy as a list', 'btn small', function () {
        var txt = ws.map(function (w) { return w.x + (w.en ? ' (' + w.en + ')' : ''); }).join('\n');
        function ok() { D.toast('Copied ' + ws.length + ' words.'); }
        if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(ok, function () { D.toast('Could not copy.'); });
        else { var t = D.el('textarea'); t.value = txt; document.body.appendChild(t); t.select(); try { document.execCommand('copy'); ok(); } catch (e) { D.toast('Could not copy.'); } t.remove(); }
      }));
      var a = D.el('a', 'btn small', 'Practise on your phone'); a.href = '#/phone'; bar.appendChild(a);
      bar.appendChild(D.el('span', 'muted small', ws.length + (ws.length === 1 ? ' word' : ' words')));
      list.appendChild(bar); if (ws.length && D.lang.practice && D.lang.practice.name) list.appendChild(D.el('p', 'small muted', 'In this browser, saved words also come up in the words game of ' + D.lang.practice.name + '.'));
      if (!ws.length) { list.appendChild(D.el('p', 'muted', q ? 'No saved words match.' : 'No saved words yet. Click a word in any text and choose "Save word".')); return; }
      ws.forEach(function (w) {
        var r = D.el('div', 'entry row between'), l = D.el('div', 'row'), b = D.el('b'); b.appendChild(D.target(w.x, { plain: true })); l.appendChild(b);
        var s = D.sayBtn(w.x); if (s) l.appendChild(s); if (w.en) l.appendChild(D.el('span', null, w.en)); r.appendChild(l);
        var rt = D.el('div', 'row'); if (w.ref) rt.appendChild(refLink(w.ref));
        rt.appendChild(D.btn('Delete', 'btn small ghost', function () { D.update('words', [], function (a2) { var i = a2.indexOf(a2.filter(function (z) { return z.x === w.x && z.ts === w.ts; })[0]); if (i >= 0) a2.splice(i, 1); }); draw(); }));
        r.appendChild(rt); list.appendChild(r);
      });
    }
    draw();
  }

  function tabNotes(body) {
    var q = '', list = D.el('div');
    body.appendChild(searchBox('Search notes', function (v) { q = v; draw(); })); body.appendChild(list);
    function draw() {
      D.clear(list);
      var ns = D.get('notes', []).filter(function (n) { return has(q, [n.text, n.ref]); });
      if (!ns.length) { list.appendChild(D.el('p', 'muted', q ? 'No notes match.' : 'No notes yet. Anything you write in the notes box beside a page is kept here.')); return; }
      ns.forEach(function (n) {
        var b = D.el('div', 'entry'), h = D.el('div', 'row between'); h.appendChild(refLink(n.ref)); h.appendChild(D.el('span', 'muted small', fmtY(n.ts)));
        var p = D.el('p', null, n.text); p.style.whiteSpace = 'pre-wrap'; b.appendChild(h); b.appendChild(p);
        b.appendChild(D.btn('Delete', 'btn small ghost', function () { D.update('notes', [], function (a) { var i = a.map(function (z) { return z.id; }).indexOf(n.id); if (i >= 0) a.splice(i, 1); }); draw(); }));
        list.appendChild(b);
      });
    }
    draw();
  }

  /* mistakes: one entry per question, newest first; practised in their original form where the item was kept */
  function tabMistakes(body) {
    var q = '', list = D.el('div'), work = D.el('div');
    body.appendChild(searchBox('Search mistakes', function (v) { q = v; draw(); })); body.appendChild(work); body.appendChild(list);
    function entries() {
      var seen = {}, out = [];
      D.get('errs', []).forEach(function (e, i) {
        var k = (e.ref || '') + '|' + (e.q || '') + (String(e.ref || '').indexOf('#') < 0 ? '|' + (e.x || '') : '');
        if (seen[k]) { seen[k].n++; return; }
        var info = refInfo(e.ref); seen[k] = Object.assign({ _i: i, n: 1, info: info }, e); out.push(seen[k]);
      });
      return out.filter(function (e) { return has(q, [e.q, e.x, e.given, e.rule, (e.info || {}).label, (e.info || {}).level]); });
    }
    function plan(es) {
      var sets = {}, order = [];
      es.forEach(function (e) { var q = D.review.askable(e); if (!q) return; if (!sets[q.kind]) { sets[q.kind] = []; order.push(q.kind); } sets[q.kind].push(q.item); });
      return order.map(function (k) { return { kind: k, title: '', help: '', items: sets[k] }; });
    }
    /* the oldest first, twelve at a time */
    function practise(all, from) {
      var es = all.filter(D.review.askable).sort(function (a, b) { return a.ts - b.ts; }), at = from || 0, now = es.slice(at, at + 12), groups = plan(now);
      if (!groups.length) { D.toast('There is nothing here that can be asked again as a set.'); return; }
      D.update('ans', {}, function (a) { Object.keys(a).forEach(function (k) { if (k.indexOf('mw/mistakes') === 0) delete a[k]; }); });
      D.clear(work);
      var pnl = D.el('div', 'panel'), total = now.length, h = D.el('h2', null, 'Practise these'); h.tabIndex = -1;
      pnl.appendChild(h);
      pnl.appendChild(D.el('p', 'muted small', total + (total === 1 ? ' question' : ' questions') + ' from your mistakes, asked the way they were asked in the lesson.'));
      groups.forEach(function (g) { pnl.appendChild(D.setView({ id: 'mywork' }, g, 'mw/mistakes/' + g.kind)); });
      var row = D.el('div', 'row'), more = es.length - at - 12;
      if (more > 0) row.appendChild(D.btn(more >= 12 ? 'Next twelve' : 'Next ' + more, 'btn primary', function () { practise(all, at + 12); }));
      row.appendChild(D.btn('Close', 'btn ghost', function () { D.clear(work); draw(); })); pnl.appendChild(row);
      work.appendChild(pnl); window.scrollTo(0, 0); h.focus({ preventScroll: true });
    }
    function shownAs(x) { var en = x && D.guess(x) === 'en'; return en ? D.el('span', null, x) : D.target(x, { plain: true }); }
    function draw() {
      D.clear(list);
      var errs = entries();
      if (!errs.length) { list.appendChild(D.el('p', 'muted', q ? 'No mistakes match.' : 'No mistakes recorded. Wrong answers collect here, one for each question.')); return; }
      var top = D.el('div', 'row'); top.style.marginBottom = '12px';
      top.appendChild(D.btn('Practise these', 'btn primary', function () { practise(errs); }));
      top.appendChild(D.el('span', 'muted small', errs.length + (errs.length === 1 ? ' mistake' : ' mistakes') + ', newest first. Practise takes the oldest twelve.'));
      list.appendChild(top);
      errs.forEach(function (e) {
        var r = D.el('div', 'entry mistake'), i = e.info;
        r.style.cssText = 'border:1px solid var(--line);border-radius:8px;padding:12px 16px;margin:0 0 14px;background:var(--paper)';
        var h = D.el('div', 'row between'), t = D.el('div', 'small');
        if (i) { t.appendChild(D.el('b', null, (i.level ? i.level + ' · ' : '') + i.name)); if (i.unit) t.appendChild(D.el('span', 'muted', ', ' + i.unit)); } else t.appendChild(D.el('b', null, 'Earlier mistake'));
        h.appendChild(t); h.appendChild(D.el('span', 'muted small', fmtY(e.ts) + (e.n > 1 ? ', missed ' + e.n + ' times' : ''))); r.appendChild(h);
        if (e.q) { var qq = D.el('div', 'muted small', e.q); qq.style.margin = '4px 0'; r.appendChild(qq); }
        var g1 = D.el('div'); g1.appendChild(D.el('span', 'small muted', 'My answer: ')); g1.appendChild(shownAs(e.given || '(blank)')); r.appendChild(g1);
        var g2 = D.el('div'); g2.appendChild(D.el('span', 'small muted', 'Right answer: ')); g2.appendChild(shownAs(e.x || '')); var sy = isTargetText(e.x) ? D.sayBtn(e.x || '') : null; if (sy) g2.appendChild(sy); r.appendChild(g2);
        if (e.rule) r.appendChild(D.el('div', 'muted small', e.rule));
        if (e.fixed) { var fx = D.el('div', 'small', 'Put right in the lesson. It will be asked again.'); fx.style.color = 'var(--good)'; r.appendChild(fx); }
        var f = D.el('div', 'row'); f.style.marginTop = '8px';
        if (i && i.href) { var a = D.el('a', 'btn small ghost', 'Open'); a.href = i.href; f.appendChild(a); }
        if (D.review.askable(e)) f.appendChild(D.btn('Practise this', 'btn small', function () { practise([e]); }));
        f.appendChild(D.btn('Delete', 'btn small ghost', function () { D.update('errs', [], function (a3) { for (var k = a3.length - 1; k >= 0; k--) { var z = a3[k]; if ((z.ref || '') === (e.ref || '') && (z.q || '') === (e.q || '') && (String(e.ref || '').indexOf('#') >= 0 || z.x === e.x)) a3.splice(k, 1); } }); draw(); }));
        r.appendChild(f); list.appendChild(r);
      });
    }
    draw();
  }
})();
