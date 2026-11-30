/* DESK mywork: reading, story and texts, listening and dictation, translation, conversation, writing, and My work.
   Replaces reader.js, listen.js, translate.js, write.js and the notebook part of dock.js. Contract: docs/desktop/SPEC.md and REDESIGN.md */
(function () {
  'use strict';
  var DAY = 86400000, D = window.Desk;

  /* ---- small helpers ---- */
  function fmt(ts) { try { return new Date(ts).toLocaleDateString(undefined, { day: 'numeric', month: 'long' }); } catch (e) { return ''; } }
  function fmtLong(ts) { try { return new Date(ts).toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long' }); } catch (e) { return ''; } }
  function fmtY(ts) { try { return new Date(ts).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' }); } catch (e) { return ''; } }
  function count(t) { try { return D.lang.words(t).length; } catch (e) { return String(t).trim() ? String(t).trim().split(/\s+/).length : 0; } }
  function paras(text, into) { String(text).split(/\n+/).filter(function (s) { return s.trim(); }).forEach(function (l) { var p = D.el('p', 'tx'); p.appendChild(D.target(l)); into.appendChild(p); }); return into; }
  function uid() { return 'n' + D.now().toString(36) + Math.random().toString(36).slice(2, 6); }
  function getAns(k) { return D.get('ans', {})[k] || null; }
  function setAns(k, v) { D.update('ans', {}, function (a) { a[k] = v; }); }
  function fold(s) { try { return D.lang.fold(String(s || '')); } catch (e) { return String(s || '').toLowerCase(); } }
  function unitOf(c) { return D.unitName ? D.unitName(c) : c.band + ' · ' + c.n; }
  function levelOf(b) { return D.levelName ? D.levelName(b) : b; }
  function flat(item) { var o = []; (item.paras || []).forEach(function (p) { p.forEach(function (s) { o.push(s); }); }); return o; }
  function wordsIn(item) { return flat(item).reduce(function (n, s) { return n + String(s.x).trim().split(/\s+/).length; }, 0); }

  /* a textarea that grows with what is typed */
  function grow(ta) {
    function fit() { ta.style.height = 'auto'; ta.style.height = Math.max(ta.scrollHeight, 0) + 4 + 'px'; }
    ta.style.overflow = 'hidden'; ta.style.resize = 'none';
    ta.addEventListener('input', fit); setTimeout(fit, 0); ta.fit = fit; return ta;
  }
  function box(opts) { var t = D.input({ area: true, rows: 1, label: opts.label, value: opts.value, cls: 'grow' }); return grow(t); }

  /* header of a part page: the shared one when it exists */
  function head(host, c, part, it, title) {
    if (D.stepHeader) { D.stepHeader(host, c, part, title ? Object.assign({}, it, { title: title }) : it); return; }
    host.appendChild(D.el('span', 'tag', unitOf(c)));
    host.appendChild(D.el('h1', null, title || it.title || 'Page'));
  }
  function foot(c, part, id, opts) { return D.footer(c, part, id, opts); }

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
  function marks(h) { return (h.match(/<(ins|del)>/g) || []).length; }
  function bestAlt(given, x, alts) {
    var best = null, bn = 1e9;
    [x].concat(alts || []).forEach(function (c) { var h = D.diff(given, c), n = marks(h); if (n < bn) { bn = n; best = { x: c, html: h }; } });
    return best;
  }
  function insWords(html) { var o = [], re = /<ins>([^<]*)<\/ins>/g, m; while ((m = re.exec(html))) o.push(D.html('i', null, m[1]).textContent); return o; }

  /* ================= reading, story and texts ================= */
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
      (it.paras || []).forEach(function (para) {
        var blk = D.el('div', 'para'), p = null, last = null, en = [];
        para.forEach(function (s) {
          if (!p || (s.s || '') !== (last || '')) {
            p = D.el('p'); blk.appendChild(p);
            if (s.s && !/^(Narrator|Verteller|Narrateur|Narratrice|Narrador|Scéalaí|Рассказчик)/.test(s.s)) { p.appendChild(D.el('span', 'spk', s.s)); p.appendChild(document.createTextNode(' ')); }
            last = s.s || null;
          }
          var sp = D.el('span', 'sent'); sp.appendChild(D.target(s.x)); p.appendChild(sp); p.appendChild(document.createTextNode(' '));
          spans.push(sp); if (s.en) en.push((s.s ? s.s + ': ' : '') + s.en);
        });
        if (en.length) {
          var d = D.el('div', 'para-en', en.join(' ')); d.hidden = true;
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
      else if (D.sayBtn && sents.length) { /* the shared voice chain may still speak a sentence at a time */ tools.appendChild(D.el('span', 'muted small', 'Tap the sound button by a word or sentence to hear it, where there is one.')); }
      else tools.appendChild(D.el('span', 'muted small', 'There is no recording for this text yet.'));
      if (hasEn) { allEn = D.btn('Show English', 'btn', function () { var on = !paras2.every(function (e) { return !e.d.hidden; }); paras2.forEach(function (e) { setEn(e, on); }); }); tools.appendChild(allEn); }

      /* paced re-read, default speed by level */
      var units = null, timer = 0, pacing = false, paceBox = D.el('div', 'note'), note = D.el('p', 'muted small');
      var bPace = D.btn('Read at a pace', 'btn', function () { if (pacing) endPace(true); else paceBox.hidden = !paceBox.hidden; });
      tools.appendChild(bPace);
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
        var bx = D.el('div', 'stack'); bx.style.marginBottom = '18px';
        var p = D.el('p', null, (i + 1) + '. ' + q.q); p.style.marginBottom = '2px'; bx.appendChild(p);
        var fb = D.el('div', 'fb'); fb.setAttribute('aria-live', 'polite');
        var wrong = 0;
        if (q.options) {
          var opts = D.el('div', 'opts'), bs = [], lock;
          q.options.forEach(function (o, k) {
            var b = D.el('button', 'opt', o); b.type = 'button'; b.setAttribute('aria-pressed', 'false'); bs.push(b);
            b.addEventListener('click', function () {
              if (saved[i]) return;
              bs.forEach(function (z) { z.setAttribute('aria-pressed', 'false'); }); b.setAttribute('aria-pressed', 'true');
              if (k === q.answer) { b.classList.add('good'); fb.className = 'fb good'; fb.textContent = 'Right.'; keep(i, { ok: true }); lock(); }
              else { b.classList.add('bad'); b.disabled = true; fb.className = 'fb bad'; fb.textContent = 'Not that one. Try another.'; wrong++; D.error({ ref: ref, q: q.q, x: q.options[q.answer], given: o, rule: '' }); if (wrong === 1) opts.appendChild(D.btn('Show answer', 'btn small ghost', function () { bs[q.answer].classList.add('good'); fb.textContent = ''; keep(i, { ok: false, shown: true }); lock(); })); }
            });
          });
          lock = function () { bs.forEach(function (b) { b.disabled = true; }); var sh = opts.querySelector('.btn'); if (sh) sh.remove(); };
          bs.slice().sort(function (a, b) { return D.hash(q.q + a.textContent) < D.hash(q.q + b.textContent) ? -1 : 1; }).forEach(function (b) { opts.appendChild(b); });
          bx.appendChild(opts);
          if (saved[i]) { bs[q.answer].classList.add('good'); lock(); if (saved[i].ok) { fb.className = 'fb good'; fb.textContent = 'Right.'; } }
        } else {
          var f = box({ label: 'Answer to question ' + (i + 1) }), r = D.el('div', 'row'), tries = 0, shown, acc = q.accept || [];
          var go = D.btn('Check', 'btn small', function () {
            if (saved[i] || !f.value.trim()) return;
            var g = D.grade(f.value, { x: acc[0], alts: acc.slice(1) });
            D.clear(fb);
            if (g.ok) { f.classList.add('good'); f.classList.remove('bad'); fb.className = 'fb good'; fb.textContent = g.near ? (g.note || 'Right, but mind the accents.') : 'Right.'; keep(i, { ok: true, given: f.value }); f.readOnly = true; go.disabled = true; if (shown) shown.remove(); }
            else {
              tries++; f.classList.add('bad'); fb.className = 'fb bad';
              if (tries === 1) fb.textContent = 'Not quite. ' + hint(f.value, acc[0]) + ' Look at the text again.';
              else { var b = bestAlt(f.value, acc[0], acc.slice(1)); fb.appendChild(D.html('span', null, b.html)); }
              D.error({ ref: ref, q: q.q, x: acc[0], given: f.value, rule: '' });
              if (tries === 2 && !shown) { shown = D.btn('Show answers', 'btn small ghost', function () { fb.className = 'fb'; fb.textContent = ''; fb.appendChild(D.target(acc[0])); keep(i, { ok: false, shown: true }); f.readOnly = true; go.disabled = true; shown.remove(); }); r.appendChild(shown); }
            }
          });
          f.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); go.click(); } });
          bx.appendChild(f); r.insertBefore(go, r.firstChild); bx.appendChild(r);
          if (saved[i]) { f.readOnly = true; go.disabled = true; if (saved[i].ok) { f.value = saved[i].given || ''; f.classList.add('good'); fb.className = 'fb good'; fb.textContent = 'Right.'; } else { fb.appendChild(D.target(acc[0] || '')); } if (f.fit) setTimeout(f.fit, 0); }
        }
        bx.appendChild(fb); qbox.appendChild(bx);
      });

      /* beside the text: words first, then notes, then who is who */
      var side = D.el('div', 'stick');
      if (it.gloss && it.gloss.length) {
        side.appendChild(D.el('h2', null, 'Words in this text'));
        var ul = D.el('ul', 'words2');
        it.gloss.forEach(function (g) { var li = D.el('li'); li.appendChild(D.target(g.x)); li.appendChild(document.createTextNode(' ' + g.en)); ul.appendChild(li); });
        side.appendChild(ul);
      }
      var nt = it.notes || (typeof it.recap === 'string' ? it.recap : '');
      if (nt && nt.length) {
        side.appendChild(D.el('h2', null, 'Notes'));
        (Array.isArray(nt) ? nt : [nt]).forEach(function (t) { side.appendChild(D.el('p', null, t)); });
      }
      if (part === 'story') { var pp = people(); if (pp) side.appendChild(pp); }

      var left = D.el('div');
      left.appendChild(D.el('p', 'muted small', 'Click any word for its meaning.'));
      left.appendChild(reading); left.appendChild(note); left.appendChild(qbox);
      host.appendChild(tools); host.appendChild(paceBox);
      var split = D.el('div', 'split'); split.appendChild(left); split.appendChild(side); host.appendChild(split);
      host.appendChild(foot(c, part, it.id, { check: function () { return { left: qs.filter(function (q, i) { return !saved[i]; }).length, what: 'questions' }; } }));
    };
  }
  D.screen('part:story', view('story'));
  D.screen('part:texts', view('texts'));

  /* ---- reading page: level and topic chips, stories apart from texts ---- */
  D.screen('reading', function (host) {
    host.classList.add('wide');
    host.appendChild(D.el('h1', null, 'Reading'));
    host.appendChild(D.el('p', 'muted', 'Stories are the serial, read in order. Texts are separate pieces on one theme: read what interests you.'));
    var chapters = D.course().chapters || [], level = '', topic = '', q = '', texts = 60;
    var entries = [], bands = [];
    chapters.forEach(function (c) {
      if (bands.indexOf(c.band) < 0) bands.push(c.band);
      (c.storyIndex || []).forEach(function (e) { entries.push({ part: 'story', c: c, e: e }); });
      (c.textIndex || []).forEach(function (e) { entries.push({ part: 'texts', c: c, e: e }); });
    });
    var lvBar = D.el('div', 'chipsbar'), tpBar = D.el('div', 'chipsbar'), body = D.el('div');
    var sb = D.el('input', 'field'); sb.type = 'search'; sb.placeholder = 'Search a title or topic'; sb.setAttribute('aria-label', 'Search a title or topic'); sb.style.maxWidth = '420px'; sb.style.margin = '12px 0';
    var t = 0; sb.addEventListener('input', function () { clearTimeout(t); t = setTimeout(function () { q = fold(sb.value.trim()); texts = 60; draw(); }, 120); });
    host.appendChild(lvBar); host.appendChild(tpBar); host.appendChild(sb); host.appendChild(body);
    function chip(bar, label, on, fn, title) { var b = D.btn(label, 'chip2', fn); b.setAttribute('aria-pressed', on ? 'true' : 'false'); if (title) b.title = title; bar.appendChild(b); }
    function topicsFor() {
      var seen = {}, out = [];
      chapters.forEach(function (c) {
        if (level ? c.band !== level : !c.library) return;
        if (!(c.textIndex || []).length && !(c.storyIndex || []).length) return;
        if (!seen[c.title]) { seen[c.title] = 1; out.push(c.title); }
      });
      return out;
    }
    function chips() {
      D.clear(lvBar); D.clear(tpBar);
      chip(lvBar, 'All levels', !level, function () { level = ''; topic = ''; texts = 60; draw(); });
      bands.forEach(function (b) { chip(lvBar, b, level === b, function () { level = b; topic = ''; texts = 60; draw(); }, levelOf(b)); });
      var tps = topicsFor();
      if (topic && tps.indexOf(topic) < 0) topic = '';
      chip(tpBar, 'All topics', !topic, function () { topic = ''; texts = 60; draw(); });
      tps.forEach(function (n) { chip(tpBar, n, topic === n, function () { topic = n; texts = 60; draw(); }); });
    }
    function match(x) {
      if (level && x.c.band !== level) return false;
      if (topic && x.c.title !== topic) return false;
      if (!q) return true;
      var hay = fold(x.e.title + ' ' + x.c.title);
      return q.split(/\s+/).every(function (w) { return hay.indexOf(w) >= 0; });
    }
    function row(x) {
      var r = D.el('li', 'partrow'), done = D.isDone(x.c.id, x.part, x.e.id);
      var a = D.el('a', done ? 'done' : '', x.e.title); a.href = '#/ch/' + x.c.id + '/' + x.part + '/' + encodeURIComponent(x.e.id); r.appendChild(a);
      r.appendChild(D.el('span', 'muted small', '  ' + x.c.band + ', ' + x.c.title + (x.e.w ? ', ' + x.e.w + ' words' : '')));
      if (done) { var tk = D.el('span', 'tick', ' ✓'); tk.setAttribute('aria-label', 'Read'); r.appendChild(tk); }
      return r;
    }
    function draw() {
      chips(); D.clear(body);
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
    var lines = it.lines || [], ref = c.id + '/listen/' + it.id, key = 'ls/' + ref;
    var st = D.get('ans', {})[key] || { i: 0, got: [], mode: null };
    function save() { D.update('ans', {}, function (a) { a[key] = st; }); }
    var hasAny = lines.some(function (l) { return D.hasAudio(l.x); });
    var memory = !hasAny && st.mode === 'memory';
    var stopFollow = function () { };
    function stopAll() { stopFollow(); D.stopAudio(); }

    head(host, c, 'listen', it, it.title || 'Dictation');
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
      lines.forEach(function (l) { var p = D.el('p', 'sent'); p.appendChild(D.target(l.x)); if (l.en) p.appendChild(D.el('span', 'muted small', '  ' + l.en)); lineEls.push(p); textBox.appendChild(p); });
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

    /* 2: dictation, line by line */
    host.appendChild(card2); host.appendChild(foot2);
    var timer = 0;
    function draw() {
      clearTimeout(timer); D.clear(card2); D.clear(foot2);
      var i = st.i, n = lines.length;
      if (i >= n) return finish();
      var line = lines[i], got = st.got[i];
      card2.appendChild(D.el('h3', null, (hasAny ? '2. Dictation: ' : '') + 'Line ' + (i + 1) + ' of ' + n));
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
      row.appendChild(bCheck);
      if (line.en) { en.textContent = line.en; en.hidden = true; row.appendChild(bEn); }
      row.appendChild(bNext); card2.appendChild(row); if (line.en) card2.appendChild(en);
      function check(bump) {
        if (!f.value.trim()) { fb.className = 'fb'; fb.textContent = 'Write what you heard first.'; return; }
        var g = D.grade(f.value, { x: line.x, tr: line.tr }), prev = st.got[i] || {}, tries = prev.tries || 0;
        if (bump && !g.ok) tries++;
        else if (!g.ok && !tries) tries = 1;
        var rec = { given: f.value, ok: g.ok, err: !!prev.err, tries: tries };
        if (!g.ok && !rec.err) { rec.err = true; D.error({ ref: ref, q: 'Dictation, line ' + (i + 1), x: line.x, given: f.value, rule: '' }); }
        st.got[i] = rec; save();
        f.classList.toggle('good', g.ok); f.classList.toggle('bad', !g.ok); D.clear(fb);
        fb.className = 'fb ' + (g.ok ? 'good' : 'bad');
        if (g.ok) { fb.textContent = g.near ? ('Right. ' + (g.note || 'Mind the accents.')) : 'Right.'; }
        else if (tries <= 1) { fb.textContent = 'Not quite. ' + hint(f.value, line.x) + ' Listen again and have another go.'; }
        else {
          fb.appendChild(document.createTextNode('Not quite. In your line, green is missing and red is extra: '));
          var b2 = bestAlt(f.value, line.x); fb.appendChild(D.html('span', null, b2.html)); if (g.note) fb.appendChild(D.el('div', 'small', g.note));
        }
        if (g.ok || tries > 1) { if (line.en) { en.hidden = false; bEn.textContent = 'Hide English'; } if (line.tr) fb.appendChild(D.el('div', 'tr', line.tr)); }
      }
      if (got && got.given && !got.skipped) check(false);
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
      foot2.appendChild(foot(c, 'listen', it.id));
    }
    draw();
  });

  /* ================= translation ================= */
  function sentences(t) { return (String(t).match(/[^.!?؟…]+[.!?؟…]*["')»”]*/g) || []).map(function (s) { return s.trim(); }).filter(Boolean); }

  D.screen('part:translate', function (host, args) {
    var c = args.ch, it = args.item;
    if (!it) { host.appendChild(D.el('p', 'muted', 'Nothing here yet.')); return; }
    host.classList.add('wide');
    head(host, c, 'translate', it, it.title || (it.back ? 'There and back' : 'Translation'));
    if (it.back) back(host, c, it); else workshop(host, c, it);
  });

  /* paragraph workshop: done only when every line is right, shown, or accepted as "mine means the same" */
  function workshop(host, c, it) {
    var lines = it.lines || [], ref = c.id + '/translate/' + it.id, key = 'tr/' + ref;
    var st = D.get('ans', {})[key] || {}; st.given = st.given || []; st.shown = st.shown || []; st.ok = st.ok || []; st.self = st.self || []; st.tries = st.tries || [];
    function save() { D.update('ans', {}, function (a) { a[key] = st; }); }
    var name = (D.lang && D.lang.name) || 'the language';
    host.appendChild(D.el('p', 'lead', 'Write each English line in ' + name + '. Check gives a hint first, then the corrections.'));
    if (it.intro) host.appendChild(D.el('p', 'muted', it.intro));
    var fields = [], fbs = [], enEls = [], form = D.el('div', 'stack');
    function settled(i) { return !!(st.ok[i] || st.shown[i] || st.self[i]); }
    lines.forEach(function (l, i) {
      var bx = D.el('div', 'trow'), enl = D.el('div', 'reading sent', l.en), lab = D.el('label'), f = box({ label: 'Line ' + (i + 1) + ' in ' + name, value: st.given[i] || '' }), fb = D.el('div', 'fb');
      fb.setAttribute('aria-live', 'polite'); lab.appendChild(f); lab.style.display = 'block';
      f.addEventListener('focus', function () { enEls.forEach(function (m, k) { m.classList.toggle('on', k === i); }); });
      f.addEventListener('input', function () { st.given[i] = f.value; save(); });
      f.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) { e.preventDefault(); checkAll(); }
        else if (e.key === 'Enter') { e.preventDefault(); (fields[i + 1] || f).focus(); }
      });
      enEls.push(enl); fields.push(f); fbs.push(fb); var rt = D.el('div'); rt.appendChild(lab); rt.appendChild(fb); bx.appendChild(enl); bx.appendChild(rt); form.appendChild(bx);
    });
    host.appendChild(form);
    var row = D.el('div', 'row'), msg = D.el('div', 'fb'); msg.setAttribute('aria-live', 'polite'); row.style.margin = '14px 0 4px';
    var bCheck = D.btn('Check all', 'btn primary', checkAll), bShow = D.btn('Show answers', 'btn', function () { lines.forEach(function (l, i) { if (!settled(i)) showLine(i); }); save(); status(); });
    bShow.hidden = true; row.appendChild(bCheck); row.appendChild(bShow); host.appendChild(row); host.appendChild(msg);
    function showLine(i) {
      st.shown[i] = true; var l = lines[i], fb = fbs[i]; fields[i].readOnly = true; fields[i].classList.remove('bad');
      D.clear(fb); fb.className = 'fb'; fb.appendChild(D.el('span', 'small muted', 'Answer: ')); fb.appendChild(D.target(l.x)); if (l.tr) fb.appendChild(D.el('div', 'tr', l.tr));
    }
    function accept(i) { st.self[i] = true; fields[i].readOnly = true; fields[i].classList.remove('bad'); fields[i].classList.add('good'); D.clear(fbs[i]); fbs[i].className = 'fb good'; fbs[i].textContent = 'Counted as right. You decided yours means the same.'; save(); status(); }
    function missLine(i, l, v) {
      var fb = fbs[i], n = st.tries[i] = (st.tries[i] || 0) + 1, f = fields[i];
      f.classList.add('bad'); f.classList.remove('good'); fb.className = 'fb bad'; D.clear(fb);
      if (n === 1) { fb.textContent = 'Not quite. ' + hint(v, l.x); return; }
      var b = bestAlt(v, l.x, l.alts); fb.appendChild(D.html('span', null, b.html));
      var act = D.el('div', 'row'), good = D.el('div', 'small'); good.hidden = true; good.appendChild(D.el('span', 'muted', 'One good version: ')); good.appendChild(D.target(l.x)); if (l.tr) good.appendChild(D.el('div', 'tr', l.tr));
      act.appendChild(D.btn('Compare with one good version', 'btn small', function () { good.hidden = !good.hidden; }));
      act.appendChild(D.btn('Mine means the same', 'btn small', function () { accept(i); }));
      fb.appendChild(act); fb.appendChild(good);
    }
    function checkAll() {
      var any = false;
      lines.forEach(function (l, i) {
        var f = fields[i], fb = fbs[i], v = f.value; if (settled(i)) return;
        if (!v.trim()) { fb.className = 'fb'; fb.textContent = ''; f.classList.remove('good', 'bad'); return; }
        any = true; var g = D.grade(v, { x: l.x, alts: l.alts, tr: l.tr });
        if (g.ok) { st.ok[i] = true; f.classList.add('good'); f.classList.remove('bad'); D.clear(fb); fb.className = 'fb good'; fb.textContent = g.near ? (g.note || 'Right, but mind the accents.') : 'Right.'; }
        else {
          missLine(i, l, v); if (st.tries[i] <= 2) D.error({ ref: ref, q: l.en, x: bestAlt(v, l.x, l.alts).x, given: v, rule: l.why || '' });
        }
      });
      if (any) bShow.hidden = false; save(); status();
    }
    function status() {
      var left = lines.filter(function (l, i) { return !settled(i); }).length;
      msg.className = 'fb' + (left ? '' : ' good'); msg.textContent = left ? left + (left === 1 ? ' line' : ' lines') + ' still to get right.' : 'This paragraph is finished.';
    }
    lines.forEach(function (l, i) {
      if (st.ok[i]) { fields[i].classList.add('good'); fbs[i].className = 'fb good'; fbs[i].textContent = 'Right.'; }
      else if (st.self[i]) { accept(i); }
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
    function targetPane() { var p = D.el('p', 'reading'); sents.forEach(function (s) { p.appendChild(D.target(s.x)); p.appendChild(document.createTextNode(' ')); }); return p; }
    function listenBtn(into) {
      if (!sents.some(function (s) { return D.hasAudio(s.x); })) return;
      var pl = null, b = D.btn('Listen', 'btn small', function () { if (pl) { var p = pl; pl = null; p.stop(); b.textContent = 'Listen'; return; } b.textContent = 'Stop'; var mine = D.playAll(sents, function (s) { if (!s && pl === mine) { pl = null; b.textContent = 'Listen'; } }); pl = mine; });
      into.appendChild(b);
    }
    function draw(forceStep2) {
      D.clear(vw); var r = rec();
      if (!r) return step1();
      if (r.done) return result(r, null);
      if (r.due > D.now() && !forceStep2) return waiting(r);
      step2(r);
    }
    function step1() {
      vw.appendChild(D.el('p', 'lead', 'Read the text, then write what it says in English. In two days you will see only your English and write the text back in the language.'));
      var split = D.el('div', 'split'), left = D.el('div'), right = D.el('div', 'stick');
      left.appendChild(D.el('h2', null, 'Read this')); left.firstChild.style.marginTop = '0'; var tools = D.el('div', 'tools'); listenBtn(tools); left.appendChild(tools); left.appendChild(targetPane());
      right.appendChild(D.el('h2', null, 'Your English')); right.firstChild.style.marginTop = '0';
      var ta = D.el('textarea', 'field'); ta.rows = 9; ta.setAttribute('aria-label', 'Your English'); ta.lang = 'en'; right.appendChild(ta);
      var r2 = D.el('div', 'row'); r2.style.marginTop = '12px';
      r2.appendChild(D.btn('Save and come back in 2 days', 'btn primary', function () {
        if (!ta.value.trim()) { D.toast('Write your English first.'); return; }
        change(function (r) { r.en = ta.value.trim(); r.ts = D.now(); r.due = D.now() + 2 * DAY; r.tries = []; r.done = false; }); draw();
      }));
      right.appendChild(r2); split.appendChild(left); split.appendChild(right); vw.appendChild(split);
    }
    function waiting(r) {
      var n = r.tries.length;
      vw.appendChild(D.el('h2', null, 'Saved'));
      vw.appendChild(D.el('p', null, 'Come back on ' + fmtLong(r.due) + ' to write ' + (n ? 'it once more' : 'the text back') + ' from your English. Leaving it for a while is the point.'));
      vw.appendChild(D.el('h3', null, 'Your English'));
      var q = D.el('p', 'reading', r.en); q.style.whiteSpace = 'pre-wrap'; vw.appendChild(q);
      if (n) { vw.appendChild(D.el('h3', null, 'Your last try')); vw.appendChild(compare(r.tries[n - 1].text).node); }
      vw.appendChild(D.btn('Do it now anyway', 'btn', function () { draw(true); }));
    }
    function step2(r) {
      var n = r.tries.length;
      vw.appendChild(D.el('p', 'lead', n ? 'One more go. Write the text again from your English.' : 'Here is only your English. Write the text in the language.'));
      var split = D.el('div', 'split'), left = D.el('div'), right = D.el('div', 'stick');
      left.appendChild(D.el('h2', null, 'Your English')); left.firstChild.style.marginTop = '0'; var q = D.el('p', 'reading', r.en); q.style.whiteSpace = 'pre-wrap'; left.appendChild(q);
      right.appendChild(D.el('h2', null, 'In the language')); right.firstChild.style.marginTop = '0';
      var ta = D.input({ area: true, rows: 9, label: 'The text in the language' }); right.appendChild(ta);
      var r2 = D.el('div', 'row'); r2.style.marginTop = '12px';
      r2.appendChild(D.btn('Check', 'btn primary', function () { if (!ta.value.trim()) { D.toast('Write something first.'); return; } finishTry(r, ta.value.trim()); }));
      right.appendChild(r2); split.appendChild(left); split.appendChild(right); vw.appendChild(split);
    }
    function compare(given) {
      var gs = sentences(given), node = D.el('div'), allOk, errs = [];
      var hd = D.el('div', 'exs'); hd.style.display = 'grid'; hd.style.gridTemplateColumns = '1fr 1fr'; hd.style.gap = '18px';
      function rowOf(orig, mine) { var a = D.el('div'), b = D.el('div'); a.appendChild(orig); b.appendChild(mine); hd.appendChild(a); hd.appendChild(b); }
      hd.appendChild(D.el('b', 'small muted', 'The text')); hd.appendChild(D.el('b', 'small muted', 'What you wrote'));
      if (gs.length === sents.length) {
        allOk = true;
        sents.forEach(function (s, i) {
          var g = D.grade(gs[i], { x: s.x }), m = D.html('div', null, D.diff(gs[i], s.x)); m.style.padding = '6px 0';
          if (!g.ok) { allOk = false; errs.push({ q: s.en || '', x: s.x, given: gs[i] }); }
          else if (g.near) m.appendChild(D.el('div', 'fb', g.note || 'Right, mind the accents.'));
          var o = D.el('div'); o.style.padding = '6px 0'; o.appendChild(D.target(s.x)); rowOf(o, m);
        });
      } else {
        var whole = sents.map(function (s) { return s.x; }).join(' '), g2 = D.grade(given, { x: whole }); allOk = g2.ok;
        if (!allOk) errs.push({ q: '', x: whole, given: given });
        var o2 = D.el('div'); o2.appendChild(D.target(whole)); rowOf(o2, D.html('div', null, D.diff(given, whole)));
        node.appendChild(D.el('p', 'muted small', 'You wrote ' + gs.length + ' sentences and the text has ' + sents.length + ', so the whole text is compared at once.'));
      }
      node.appendChild(hd); node.appendChild(D.html('p', 'muted small', 'In your version, <ins>green</ins> is missing and <del>red</del> is extra.'));
      return { node: node, ok: allOk, errs: errs };
    }
    function finishTry(r, text) {
      var res = compare(text), n = r.tries.length + 1, fin = res.ok || n >= 2;
      res.errs.forEach(function (e) { D.error({ ref: ref, q: 'There and back: ' + e.q, x: e.x, given: e.given, rule: '' }); });
      var due = D.now() + 7 * DAY;
      change(function (z) { z.tries.push({ ts: D.now(), text: text }); z.done = fin; if (!fin) z.due = due; });
      if (fin) D.done(c.id, 'translate', it.id);
      D.clear(vw); result(rec(), { res: res, fin: fin, due: due });
    }
    function result(r, fresh) {
      var res = fresh ? fresh.res : compare(r.tries[r.tries.length - 1] ? r.tries[r.tries.length - 1].text : ''), fin = fresh ? fresh.fin : true;
      vw.appendChild(D.el('h2', null, res.ok ? 'That matches the text' : 'Compare with the text'));
      vw.appendChild(res.node);
      var p = D.el('p', fin ? 'fb good' : 'fb', fin ? 'This one is finished. It will not come back.' : 'Look at what differed, then try once more after ' + fmtLong(fresh ? fresh.due : r.due) + '. You can also do it sooner.');
      p.style.marginTop = '14px'; vw.appendChild(p);
      if (!fin) vw.appendChild(D.btn('Try once more now', 'btn', function () { D.clear(vw); step2(rec()); }));
    }
    host.appendChild(vw); draw();
    var f = D.el('div', 'pagefoot'); f.appendChild(D.btn('Next', 'btn primary', function () { D.go(D.nextHash(c, 'translate', it.id)); })); f.appendChild(D.btn('Back to the unit', 'btn ghost', function () { D.go('#/ch/' + c.id); })); host.appendChild(f);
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

  /* editor: text area, word count, autosave, proofreader, checklist.
     Checklist items are never ticked on an empty page. o: {value, checks, rows, save(text)} */
  function editor(o) {
    var main = D.el('div', 'stack'), side = D.el('div');
    var ta = D.input({ area: true, rows: o.rows || 14, cls: 'editor', label: 'Your writing', value: o.value || '' });
    var meta = D.el('div', 'row between'), cnt = D.el('span', 'muted small'), saved = D.el('span', 'muted small'); saved.setAttribute('aria-live', 'polite');
    meta.appendChild(cnt); meta.appendChild(saved);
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
    function draw(list) {
      D.clear(flagsBox); var t = ta.value, shown = shownFlags(list);
      if (!t.trim()) return;
      if (hidden) { flagsBox.appendChild(D.btn('Show suggestions', 'btn small ghost', function () { hidden = false; draw(list); })); return; }
      var h = D.el('div', 'row between'); h.appendChild(D.el('b', 'small', shown.length ? 'Look again' : 'Nothing stands out')); h.appendChild(D.btn('Hide', 'btn small ghost', function () { hidden = true; draw(list); }));
      flagsBox.appendChild(h);
      shown.forEach(function (f) {
        var snip = t.slice(f.start, f.end), d = D.el('div', 'flag row between'), b = D.btn('', 'btn small ghost', function () { ta.focus(); ta.setSelectionRange(Math.min(f.start, ta.value.length), Math.min(f.end, ta.value.length)); });
        b.style.textAlign = 'start'; b.appendChild(D.el('b', null, '"' + snip + '" ')); b.appendChild(document.createTextNode(f.msg));
        d.appendChild(b); d.appendChild(D.btn('Dismiss', 'btn small ghost', function () { dismissed[f.msg + '|' + snip] = true; draw(list); }));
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
      cnt.textContent = count(ta.value) + ' words'; refreshChecks(); saved.textContent = '';
      clearTimeout(saveT); saveT = setTimeout(function () { if (o.save) o.save(ta.value); saved.textContent = 'Saved'; }, 500);
      clearTimeout(proofT); proofT = setTimeout(proof, 800);
    });
    cnt.textContent = count(ta.value) + ' words'; refreshChecks(); if (ta.value) proof();
    return {
      main: main, side: side, ta: ta,
      flush: function () { clearTimeout(saveT); if (o.save) o.save(ta.value); saved.textContent = 'Saved'; },
      unticked: function () { refreshChecks(); return checks.filter(function (c, i) { return !pass[i]; }).map(function (c) { return c.label || c.type; }); },
      flags: function () { ++turn; var t = ta.value; return runProof().then(function (l) { draw(l); return shownFlags(l).map(function (f) { return { snip: t.slice(f.start, f.end), msg: f.msg, start: f.start, end: f.end }; }); }); }
    };
  }

  /* before Finish: proofread again, list flags and unticked items, and ask */
  function finishFlow(ed, panel, doFinish) {
    ed.flush();
    ed.flags().then(function (fl) {
      var un = ed.unticked(); D.clear(panel);
      if (!fl.length && !un.length) { doFinish(); return; }
      panel.className = 'panel'; panel.appendChild(D.el('h3', null, 'Before you finish'));
      if (fl.length) {
        panel.appendChild(D.el('p', 'small', 'The proofreader would look again at:'));
        var ul = D.el('ul'); fl.forEach(function (f) { var li = D.el('li'); li.appendChild(D.el('b', null, '"' + f.snip + '" ')); li.appendChild(document.createTextNode(f.msg)); ul.appendChild(li); }); panel.appendChild(ul);
      }
      if (un.length) {
        panel.appendChild(D.el('p', 'small', un.length + (un.length === 1 ? ' checklist item is' : ' checklist items are') + ' not ticked yet:'));
        var ul2 = D.el('ul'); un.forEach(function (u) { ul2.appendChild(D.el('li', null, u)); }); panel.appendChild(ul2);
      }
      var row = D.el('div', 'row');
      row.appendChild(D.btn('Keep writing', 'btn primary', function () { D.clear(panel); panel.className = ''; ed.ta.focus(); }));
      row.appendChild(D.btn('Finish anyway', 'btn', function () { D.clear(panel); panel.className = ''; doFinish(); }));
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
    allChecks = allChecks.concat(it.checks || []);
    function draw() {
      D.clear(vw); var r = recFind(id);
      if (r && r.versions.length && r.draft == null) return finished(r);
      edit(r);
    }
    function edit(r) {
      var rewrite = !!(r && r.versions.length);
      vw.appendChild(D.el('p', 'lead', it.prompt));
      var ed = editor({
        value: r && r.draft != null ? r.draft : '', checks: allChecks, rows: it.essay ? 20 : 13,
        save: function (t) { recChange(id, make, function (z) { z.draft = t; z.ts = D.now(); }); }
      });
      var split = D.el('div', 'split'), side = D.el('div', 'stick');
      if (it.plan && it.plan.length) { side.appendChild(D.el('h3', null, 'Plan')); var ol = D.el('ol'); ol.style.paddingLeft = '20px'; it.plan.forEach(function (p) { ol.appendChild(D.el('li', null, p)); }); side.appendChild(ol); }
      side.appendChild(ed.side);
      var pp = people(); if (pp) side.appendChild(pp);
      if (rewrite) { var dt = D.el('details'); dt.appendChild(D.el('summary', null, 'Your last version')); var last = r.versions[r.versions.length - 1].text; dt.appendChild(paras(last, D.el('div'))); side.appendChild(dt); }
      var panel = D.el('div'), row = D.el('div', 'row'); row.style.marginTop = '14px';
      function doFinish() {
        var t = ed.ta.value.trim();
        recChange(id, make, function (z) {
          var first = !z.versions.length; z.versions.push({ ts: D.now(), text: t }); z.draft = null;
          if (first) { z.again = D.now() + 3 * DAY; z.done = false; } else { z.again = null; z.done = true; }
        });
        D.done(c.id, 'write', it.id); draw(); window.scrollTo(0, 0);
      }
      row.appendChild(D.btn(rewrite ? 'Finish the rewrite' : 'Finish', 'btn primary', function () {
        if (!ed.ta.value.trim()) { D.toast('Write something first.'); return; }
        finishFlow(ed, panel, doFinish);
      }));
      var left = D.el('div'); left.appendChild(ed.main); left.appendChild(panel); left.appendChild(row);
      split.appendChild(left); split.appendChild(side); vw.appendChild(split);
    }
    function finished(r) {
      var latest = r.versions[r.versions.length - 1];
      vw.appendChild(D.el('p', 'lead', it.prompt));
      var g = D.el('div', 'split');
      var a = D.el('div'); a.appendChild(D.el('h2', null, r.versions.length > 1 ? 'Your rewrite' : 'Your draft')); a.firstChild.style.marginTop = '0';
      var da = D.el('div', 'reading'); String(latest.text).split(/\n+/).forEach(function (l) { if (l.trim()) { var p = D.el('p', 'tx', l); p.lang = D.lang.bcp; p.dir = D.lang.dir; da.appendChild(p); } }); a.appendChild(da);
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
      vw.appendChild(foot(c, 'write', it.id));
    }
    draw();
  });

  /* ================= conversation ================= */
  D.screen('part:scene', function (host, args) {
    var c = args.ch, it = args.item;
    if (!it) { host.appendChild(D.el('p', 'muted', 'Nothing here yet.')); return; }
    var turns = it.turns || [], ref = c.id + '/scene/' + it.id, key = 'sc/' + ref;
    var hist = D.get('ans', {})[key] || [];
    function save() { D.update('ans', {}, function (a) { a[key] = hist; }); }
    head(host, c, 'scene', it, it.title || 'Conversation');
    if (it.brief) host.appendChild(D.el('p', 'lead', it.brief));
    var pp = people(); if (pp) host.appendChild(pp);
    var chat = D.el('div'), comp = D.el('div');
    chat.setAttribute('aria-live', 'polite'); host.appendChild(chat); host.appendChild(comp);
    function npc(t) {
      var b = D.el('div', 'bubble'), r = D.el('div', 'row'); r.appendChild(D.target(t.npc)); var s = D.sayBtn(t.npc); if (s) r.appendChild(s);
      b.appendChild(r);
      if (t.tr) b.appendChild(D.el('div', 'tr', t.tr));
      if (t.npcEn) { var en = D.el('div', 'muted small', t.npcEn); en.hidden = true; var tg = D.btn('English', 'btn small ghost', function () { en.hidden = !en.hidden; }); b.appendChild(tg); b.appendChild(en); }
      return b;
    }
    function me(h) { var b = D.el('div', 'bubble me'); b.lang = D.lang.bcp; b.dir = D.lang.dir; b.textContent = h.given || '(no reply)'; if (!h.ok) b.appendChild(D.el('div', 'muted small', 'You went on from here without a matching reply.')); return b; }
    function accepted(t, given) {
      var acc = t.accept || [];
      if (acc.some(function (a) { return D.grade(given, { x: a }).ok; })) return { ok: true };
      var req = t.require || [];
      if (req.length) { var bad = req.filter(function (q) { return !D.check(q, given).pass; }); if (!bad.length) return { ok: true }; return { ok: false, missing: bad }; }
      return { ok: false, missing: [] };
    }
    function draw() {
      D.clear(chat); D.clear(comp);
      for (var i = 0; i < hist.length; i++) { chat.appendChild(npc(turns[i])); chat.appendChild(me(hist[i])); }
      var i2 = hist.length;
      if (i2 >= turns.length) {
        comp.appendChild(D.el('p', 'muted', 'That is the end of the conversation.'));
        var rr = D.el('div', 'row'); rr.appendChild(D.btn('Have it again', 'btn', function () { hist = []; save(); draw(); })); comp.appendChild(rr); comp.appendChild(foot(c, 'scene', it.id)); return;
      }
      var t = turns[i2]; chat.appendChild(npc(t));
      var bx = D.el('div', 'stack'), miss = 0; bx.style.marginTop = '12px';
      bx.appendChild(D.el('p', 'muted', 'Your turn: ' + t.intent));
      var f = box({ label: 'Your reply' }), fb = D.el('div', 'fb'), ex = D.el('div'); fb.setAttribute('aria-live', 'polite');
      var row = D.el('div', 'row');
      var send = D.btn('Reply', 'btn primary', function () {
        var v = f.value.trim(); if (!v) return; var r = accepted(t, v);
        if (r.ok) { hist.push({ given: v, ok: true }); save(); draw(); return; }
        miss++; D.clear(fb); D.clear(ex); fb.className = 'fb bad';
        if (r.missing && r.missing.length) {
          fb.textContent = 'Not quite yet. Your reply is missing:';
          var ul = D.el('ul'); r.missing.forEach(function (m) { ul.appendChild(D.el('li', null, m.label || m.type)); }); fb.appendChild(ul);
        } else {
          var acc = t.accept || [], b = acc.length ? bestAlt(v, acc[0], acc.slice(1)) : null, w = b ? insWords(b.html).slice(0, 3) : [];
          fb.textContent = 'Not quite yet. ' + (w.length ? 'A word that is missing: ' + w.join(', ') + '.' : 'Look again at the words you used.') + ' The reply should: ' + t.intent + '.';
        }
        D.error({ ref: ref, q: t.intent, x: (t.accept || [])[0] || '', given: v, rule: '' });
        if (miss >= 2 && (t.accept || []).length) { ex.appendChild(D.el('p', 'small muted', 'Replies that would work:')); var ul2 = D.el('ul'); t.accept.slice(0, 4).forEach(function (a) { var li = D.el('li'); li.appendChild(D.target(a)); ul2.appendChild(li); }); ex.appendChild(ul2); }
        if (!row.querySelector('.go')) { var go = D.btn('Carry on anyway', 'btn go', function () { hist.push({ given: f.value.trim(), ok: false }); save(); draw(); }); row.appendChild(go); }
      });
      f.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); send.click(); } });
      row.appendChild(send); bx.appendChild(f); bx.appendChild(row); bx.appendChild(fb); bx.appendChild(ex); comp.appendChild(bx);
      f.focus();
    }
    draw();
  });

  /* ================= My work ================= */
  function refInfo(ref) {
    var base = String(ref || '').replace(/#\d+$/, '').split('/'), c = D.courseChapter(base[0]); if (!c) return null;
    var name = null, href = '#/ch/' + c.id, part = base[1], pn = (D.PARTS || []).filter(function (p) { return p[0] === part; })[0], l;
    if (pn) {
      name = pn[1]; href += '/' + part + (base[2] ? '/' + encodeURIComponent(base[2]) : '');
      if (part === 'lesson' && base[2]) { l = (c.lessons || []).filter(function (z) { return z.id === base[2]; })[0]; if (l) name = l.title; }
    } else if (part) {
      l = (c.lessons || []).filter(function (z) { return z.id === part; })[0];
      if (l) { name = l.title; href += '/lesson/' + encodeURIComponent(l.id); }
    }
    return { label: unitOf(c) + (name ? ', ' + name : ', ' + c.title), href: href };
  }
  function refLink(ref) {
    var i = refInfo(ref), a = D.el('a', 'small muted', i ? i.label : ref); a.href = i ? i.href : '#/' + ref; return a;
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

  /* writing: ready to rewrite, a journal, everything written */
  function lastTs(r) { return r.versions.length ? r.versions[r.versions.length - 1].ts : (r.ts || 0); }
  function versionsText(r) {
    var n = r.versions.length;
    if (!n) return r.draft ? 'a draft, not finished' : 'nothing written';
    return n + (n === 1 ? ' version' : ' versions') + (r.draft ? ', and a draft in progress' : '');
  }
  function tabWriting(body) {
    function link(r) { return r.ch && r.item ? '#/ch/' + r.ch + '/write/' + encodeURIComponent(r.item) : null; }
    function draw() {
      D.clear(body); var all = D.get('writing', []), now = D.now();
      var due = all.filter(function (r) { return r.again && !r.done && r.again <= now; });
      if (due.length) {
        body.appendChild(D.el('h2', null, 'Ready to rewrite'));
        due.forEach(function (r) { var d = D.el('div', 'continue'), l = link(r); d.appendChild(D.el('div', null, r.task)); if (l) { var a = D.el('a', 'btn primary', 'Rewrite it'); a.href = l; d.appendChild(a); } body.appendChild(d); });
      }
      body.appendChild(D.el('h2', null, 'Write what you like'));
      body.appendChild(D.el('p', 'muted small', 'A journal entry in the language, on anything. The proofreader points at things to look at again, and your entry is kept.'));
      var jd = D.get('ans', {}).journal || '';
      var ed = editor({ value: jd, rows: 9, save: function (t) { D.update('ans', {}, function (a) { a.journal = t; }); } });
      body.appendChild(ed.main);
      var jr = D.el('div', 'row'); jr.style.marginTop = '10px';
      jr.appendChild(D.btn('Keep this entry', 'btn primary', function () {
        var t = ed.ta.value.trim(); if (!t) { D.toast('Write something first.'); return; }
        D.update('writing', [], function (a) { a.unshift({ id: 'journal/' + D.now(), item: null, task: 'Journal entry', ch: null, versions: [{ ts: D.now(), text: t }], again: null, done: true }); });
        D.update('ans', {}, function (a) { a.journal = ''; }); draw();
      }));
      body.appendChild(jr);
      body.appendChild(D.el('h2', null, 'Everything written'));
      var rs = all.filter(function (r) { return r.versions.length || r.draft; });
      if (!rs.length) body.appendChild(D.el('p', 'muted', 'Nothing yet. Writing tasks in the units and your journal entries will collect here.'));
      rs.sort(function (a, b) { return lastTs(b) - lastTs(a); }).forEach(function (r) {
        var d = D.el('details', 'entry'), s = D.el('summary'); s.appendChild(D.el('b', null, r.task || 'Writing')); s.appendChild(D.el('span', 'muted small', '  ' + fmt(lastTs(r)) + ', ' + versionsText(r) + (r.again && !r.done ? ', rewrite ' + (r.again <= now ? 'ready' : 'on ' + fmt(r.again)) : '')));
        d.appendChild(s);
        r.versions.slice().reverse().forEach(function (v, i) { d.appendChild(D.el('h3', null, (i === 0 ? 'Latest, ' : '') + fmt(v.ts))); d.appendChild(paras(v.text, D.el('div', 'reading'))); });
        if (r.draft) { d.appendChild(D.el('h3', null, r.versions.length ? 'Draft in progress' : 'Draft, not finished')); d.appendChild(paras(r.draft, D.el('div', 'reading'))); }
        var row = D.el('div', 'row'), l = link(r); if (l) { var a = D.el('a', 'btn small', 'Open the task'); a.href = l; row.appendChild(a); }
        row.appendChild(D.btn('Delete', 'btn small ghost', function () { D.update('writing', [], function (z) { var k = z.map(function (q) { return q.id; }).indexOf(r.id); if (k >= 0) z.splice(k, 1); }); draw(); }));
        d.appendChild(row); body.appendChild(d);
      });
    }
    draw();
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
      list.appendChild(bar);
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

  /* mistakes: by lesson, with my answer and the right one; "Practise these" asks up to 12 again */
  function tabMistakes(body) {
    var q = '', list = D.el('div'), work = D.el('div');
    body.appendChild(searchBox('Search mistakes', function (v) { q = v; draw(); })); body.appendChild(work); body.appendChild(list);
    function practisable(es) {
      var seen = {}, out = [];
      es.forEach(function (e) {
        if (!e.x || !e.q || /^(Dictation|There and back)/.test(e.q) || typeof e.x !== 'string') return;
        var k = e.q + '|' + e.x; if (seen[k] || out.length >= 12) return; seen[k] = 1;
        out.push({ en: e.q, x: e.x, why: e.rule || '' });
      });
      return out;
    }
    function practise(es) {
      var items = practisable(es);
      if (!items.length) { D.toast('There is nothing here that can be asked again as a set.'); return; }
      var key = 'mw/mistakes'; D.update('ans', {}, function (a) { delete a[key]; });
      D.clear(work);
      var pnl = D.el('div', 'panel'); pnl.appendChild(D.el('h2', null, 'Practise these'));
      pnl.appendChild(D.el('p', 'muted small', items.length + (items.length === 1 ? ' line' : ' lines') + ' from your mistakes. Type the answer for each.'));
      pnl.appendChild(D.setView({ id: 'mywork' }, { kind: 'type', title: '', help: '', items: items }, key));
      pnl.appendChild(D.btn('Close', 'btn ghost', function () { D.clear(work); }));
      work.appendChild(pnl); window.scrollTo(0, 0);
    }
    function draw() {
      D.clear(list);
      var errs = D.get('errs', []).map(function (e, i) { return Object.assign({ _i: i }, e); }).filter(function (e) { return has(q, [e.q, e.x, e.given, e.rule, (refInfo(e.ref) || {}).label]); });
      if (!errs.length) { list.appendChild(D.el('p', 'muted', q ? 'No mistakes match.' : 'No mistakes recorded. Wrong answers collect here, by lesson.')); return; }
      var top = D.el('div', 'row'); top.style.marginBottom = '12px';
      top.appendChild(D.btn('Practise these', 'btn primary', function () { practise(errs); }));
      top.appendChild(D.el('span', 'muted small', errs.length + (errs.length === 1 ? ' mistake' : ' mistakes') + ', newest first'));
      list.appendChild(top);
      var groups = {}, order = [];
      errs.forEach(function (e) { var i = refInfo(e.ref), g = i ? i.label : 'Other'; if (!groups[g]) { groups[g] = { es: [], href: i && i.href }; order.push(g); } groups[g].es.push(e); });
      order.forEach(function (g) {
        var gr = groups[g], h = D.el('div', 'row between'); h.style.marginTop = '18px';
        var t = D.el('h3', null, g + ' (' + gr.es.length + ')'); t.style.margin = '0'; h.appendChild(t);
        var hb = D.el('div', 'row'); if (gr.href) { var a = D.el('a', 'btn small ghost', 'Open'); a.href = gr.href; hb.appendChild(a); }
        hb.appendChild(D.btn('Practise these', 'btn small', function () { practise(gr.es); })); h.appendChild(hb); list.appendChild(h);
        gr.es.forEach(function (e) {
          var r = D.el('div', 'entry');
          if (e.q) r.appendChild(D.el('div', 'muted small', e.q));
          var g1 = D.el('div'); g1.appendChild(D.el('span', 'small muted', 'My answer: ')); g1.appendChild(D.target(e.given || '(blank)', { plain: true })); r.appendChild(g1);
          var g2 = D.el('div'); g2.appendChild(D.el('span', 'small muted', 'Right answer: ')); g2.appendChild(D.target(e.x || '', { plain: true })); var s = D.sayBtn(e.x || ''); if (s) g2.appendChild(s); r.appendChild(g2);
          if (e.rule) r.appendChild(D.el('div', 'muted small', e.rule));
          var f = D.el('div', 'row between'); f.appendChild(D.el('span', 'muted small', fmtY(e.ts)));
          f.appendChild(D.btn('Delete', 'btn small ghost', function () { D.update('errs', [], function (a3) { var k = a3.findIndex(function (z) { return z.ts === e.ts && z.given === e.given && z.x === e.x; }); if (k >= 0) a3.splice(k, 1); }); draw(); }));
          r.appendChild(f); list.appendChild(r);
        });
      });
    }
    draw();
  }
})();
