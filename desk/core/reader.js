/* DESK reader: story, texts and the library. Contract: docs/desktop/SPEC.md */
(function () {
  'use strict';
  var D = window.Desk;

  function getAns(k) { return D.get('ans', {})[k] || null; }
  function setAns(k, v) { D.update('ans', {}, function (a) { a[k] = v; }); }
  function flat(item) { var o = []; (item.paras || []).forEach(function (p) { p.forEach(function (s) { o.push(s); }); }); return o; }
  function words(item) { return flat(item).reduce(function (n, s) { return n + String(s.x).trim().split(/\s+/).length; }, 0); }

  function view(part) {
    return function (host, args) {
      var c = args.ch, it = args.item;
      if (!it) { host.appendChild(D.el('p', 'muted', 'Nothing here yet.')); return; }
      host.classList.add('wide');
      var ref = c.id + '/' + part + '/' + it.id, akey = 'rd/' + ref;
      host.appendChild(D.el('span', 'tag', c.band + ' · ' + c.n));
      host.appendChild(D.el('h1', null, it.title || (part === 'story' ? 'Story' : 'Text')));

      var sents = flat(it), spans = [], paras = [], hasEn = sents.some(function (s) { return s.en; });
      var reading = D.el('div', 'reading');
      (it.paras || []).forEach(function (para) {
        var block = D.el('div', 'para'), p = null, last = null, en = [];
        para.forEach(function (s) {
          if (!p || (s.s || '') !== (last || '')) {
            p = D.el('p'); block.appendChild(p);
            if (s.s && !/^(Narrator|Verteller|Narrateur|Narratrice|Narrador|Scéalaí|Рассказчик)/.test(s.s)) { var l = D.el('span', 'spk', s.s); p.appendChild(l); p.appendChild(document.createTextNode(' ')); }
            last = s.s || null;
          }
          var sp = D.el('span', 'sent'); sp.appendChild(D.target(s.x)); p.appendChild(sp); p.appendChild(document.createTextNode(' '));
          spans.push(sp); if (s.en) en.push((s.s ? s.s + ': ' : '') + s.en);
        });
        if (en.length) {
          var d = D.el('div', 'para-en', en.join(' ')); d.hidden = true;
          var b = D.btn('Show English', 'btn small ghost', function () { setEn(entry, d.hidden); });
          var entry = { d: d, b: b }; paras.push(entry); block.appendChild(b); block.appendChild(d);
        }
        reading.appendChild(block);
      });
      function setEn(e, on) { e.d.hidden = !on; e.b.textContent = on ? 'Hide English' : 'Show English'; syncAll(); }
      var allEn;
      function syncAll() { if (allEn) allEn.textContent = paras.every(function (e) { return !e.d.hidden; }) ? 'Hide English' : 'Show English'; }

      /* tools */
      var tools = D.el('div', 'tools'), player = null, which = 0, hasAudio = sents.some(function (s) { return D.hasAudio(s.x); });
      var bListen = D.btn('Listen', 'btn', function () { play(1, bListen); }), bSlow = D.btn('Slow', 'btn', function () { play(0.8, bSlow); });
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
      if (hasAudio) { tools.appendChild(bListen); tools.appendChild(bSlow); } else tools.appendChild(D.el('span', 'muted small', 'There is no recording for this text yet.'));
      if (hasEn) { allEn = D.btn('Show English', 'btn', function () { var on = !paras.every(function (e) { return !e.d.hidden; }); paras.forEach(function (e) { setEn(e, on); }); }); tools.appendChild(allEn); }

      /* paced re-read */
      var units = null, timer = 0, pacing = false, paceBox = D.el('div', 'note'), note = D.el('p', 'muted small');
      var bPace = D.btn('Read at a pace', 'btn', function () { if (pacing) endPace(true); else paceBox.hidden = !paceBox.hidden; });
      tools.appendChild(bPace);
      paceBox.hidden = true; paceBox.appendChild(D.el('p', null, 'The text appears word by word at the speed you choose, then disappears and the questions come up. Try to follow it without stopping.'));
      var sel = D.el('select', 'field'); sel.style.width = 'auto'; sel.setAttribute('aria-label', 'Words per minute');
      [60, 90, 120, 150, 180, 220].forEach(function (n) { var o = D.el('option', null, n + ' words a minute'); o.value = n; if (n === 120) o.selected = true; sel.appendChild(o); });
      var row = D.el('div', 'row'); row.appendChild(sel); row.appendChild(D.btn('Start', 'btn primary', function () { startPace(+sel.value); })); paceBox.appendChild(row);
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

      /* questions */
      var qbox = D.el('div'), saved = getAns(akey) || {}, qs = it.questions || [];
      function keep(i, v) { saved[i] = v; setAns(akey, saved); }
      if (qs.length) qbox.appendChild(D.el('h2', null, 'Questions'));
      qs.forEach(function (q, i) {
        var box = D.el('div', 'stack'); box.style.marginBottom = '18px';
        var p = D.el('p', null, (i + 1) + '. ' + q.q); p.style.marginBottom = '2px'; box.appendChild(p);
        var fb = D.el('div', 'fb'); fb.setAttribute('aria-live', 'polite');
        var wrong = 0;
        if (q.options) {
          var opts = D.el('div', 'opts'), bs = [];
          q.options.forEach(function (o, k) {
            var b = D.el('button', 'opt', o); b.type = 'button'; bs.push(b);
            b.addEventListener('click', function () {
              if (saved[i]) return;
              if (k === q.answer) { b.classList.add('good'); fb.className = 'fb good'; fb.textContent = 'Right.'; keep(i, { ok: true }); lock(); }
              else { b.classList.add('bad'); b.disabled = true; fb.className = 'fb bad'; fb.textContent = 'Not that one. Try another.'; wrong++; D.error({ ref: ref, q: q.q, x: q.options[q.answer], given: o, rule: '' }); if (wrong === 1) opts.appendChild(D.btn('Show answer', 'btn small ghost', function () { bs[q.answer].classList.add('good'); fb.textContent = ''; keep(i, { ok: false, shown: true }); lock(); })); }
            });
          });
          bs.slice().sort(function (a, b) { var h = D.hash; return h(q.q + a.textContent) < h(q.q + b.textContent) ? -1 : 1; }).forEach(function (b) { opts.appendChild(b); });
          function lock() { bs.forEach(function (b) { b.disabled = true; }); var sh = opts.querySelector('.btn'); if (sh) sh.remove(); }
          box.appendChild(opts);
          if (saved[i]) { bs[q.answer].classList.add('good'); lock(); if (saved[i].ok) { fb.className = 'fb good'; fb.textContent = 'Right.'; } }
        } else {
          var f = D.input({ label: 'Answer to question ' + (i + 1) }), r = D.el('div', 'row'), tried = false, shown;
          var go = D.btn('Check', 'btn small', function () {
            if (saved[i] || !f.value.trim()) return;
            var acc = q.accept || [], g = D.grade(f.value, { x: acc[0], alts: acc.slice(1) });
            if (g.ok) { f.classList.add('good'); f.classList.remove('bad'); fb.className = 'fb good'; fb.textContent = g.near ? (g.note || 'Right, but mind the accents.') : 'Right.'; keep(i, { ok: true, given: f.value }); f.readOnly = true; go.disabled = true; if (shown) shown.remove(); }
            else {
              f.classList.add('bad'); fb.className = 'fb bad'; fb.textContent = 'Not quite. Look at the text again.'; D.error({ ref: ref, q: q.q, x: acc[0], given: f.value, rule: '' });
              if (!tried) { tried = true; shown = D.btn('Show answer', 'btn small ghost', function () { fb.className = 'fb'; fb.textContent = ''; fb.appendChild(D.target(acc[0])); keep(i, { ok: false, shown: true }); f.readOnly = true; go.disabled = true; shown.remove(); }); r.appendChild(shown); }
            }
          });
          f.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); go.click(); } });
          box.appendChild(f); r.insertBefore(go, r.firstChild); box.appendChild(r);
          if (saved[i]) { f.readOnly = true; go.disabled = true; if (saved[i].ok) { f.value = saved[i].given || ''; f.classList.add('good'); fb.className = 'fb good'; fb.textContent = 'Right.'; } else { fb.appendChild(D.target((q.accept || [''])[0])); } }
        }
        box.appendChild(fb); qbox.appendChild(box);
      });

      /* glossary and recap */
      var side = D.el('div', 'stick');
      side.appendChild(note); side.appendChild(qbox);
      if (it.gloss && it.gloss.length) {
        side.appendChild(D.el('h2', null, 'Words in this text'));
        var ul = D.el('ul'); ul.style.paddingLeft = '18px';
        it.gloss.forEach(function (g) { var li = D.el('li'); li.appendChild(D.target(g.x)); li.appendChild(document.createTextNode(' ' + g.en)); ul.appendChild(li); });
        side.appendChild(ul);
      }
      if (typeof it.recap === 'string' && it.recap) { side.appendChild(D.el('h2', null, 'Recap')); side.appendChild(D.el('p', null, it.recap)); }

      host.appendChild(tools); host.appendChild(paceBox);
      var split = D.el('div', 'split'); split.appendChild(reading); split.appendChild(side); host.appendChild(split);
      host.appendChild(D.footer(c, part, it.id));
    };
  }
  D.screen('part:story', view('story'));
  D.screen('part:texts', view('texts'));

  /* ---- library ---- */
  D.screen('library', function (host) {
    host.classList.add('wide');
    host.appendChild(D.el('h1', null, 'Library'));
    host.appendChild(D.el('p', 'muted', 'Every story and text in the course. Pick one to read it.'));
    var chapters = D.course().chapters || [], idx = {}, q = '', body = D.el('div'), loadNote = D.el('div', 'row');
    function fromIndex(c) {
      if (!c.storyIndex && !c.textIndex) return null;
      return (c.storyIndex || []).map(function (e) { return { part: 'story', id: e.id, title: e.title, w: e.w }; }).concat((c.textIndex || []).map(function (e) { return { part: 'texts', id: e.id, title: e.title, w: e.w }; }));
    }
    function fromChapter(ch) {
      return (ch.story || []).map(function (e) { return { part: 'story', id: e.id, title: e.title, w: words(e) }; }).concat((ch.texts || []).map(function (e) { return { part: 'texts', id: e.id, title: e.title, w: words(e) }; }));
    }
    chapters.forEach(function (c) { var e = fromIndex(c); if (e) idx[c.id] = e; });
    var filter = D.el('input', 'field'); filter.type = 'search'; filter.placeholder = 'Filter by title'; filter.setAttribute('aria-label', 'Filter stories and texts'); filter.style.maxWidth = '420px';
    var t = 0; filter.addEventListener('input', function () { clearTimeout(t); t = setTimeout(function () { q = filter.value.trim().toLowerCase(); draw(); }, 120); });
    host.appendChild(filter); host.appendChild(loadNote); host.appendChild(body);
    function loadOne(c) { return D.loadChapter(c.id).then(function (ch) { idx[c.id] = fromChapter(ch); }); }
    function draw() {
      D.clear(body); var band = null, unknown = 0, shown = 0;
      chapters.forEach(function (c) {
        var es = idx[c.id];
        if (!es) { unknown++; if (q) return; }
        var list = (es || []).filter(function (e) { return !q || (e.title || '').toLowerCase().indexOf(q) >= 0 || (c.title || '').toLowerCase().indexOf(q) >= 0; });
        if (es && !list.length) return;
        if (es && !es.length) return;
        shown++;
        if (c.band + (c.library ? 'x' : '') !== band) { band = c.band + (c.library ? 'x' : ''); body.appendChild(D.el('h2', null, c.library ? c.band + ': more to read' : c.band)); }
        var r = D.el('div', 'partrow'), h = D.el('div'); h.appendChild(D.el('span', 'tag', c.library ? c.band + ' more reading' : c.band + ' · ' + c.n)); h.appendChild(D.el('div', null, c.title)); r.appendChild(h);
        if (!es) { var b = D.btn('Show stories and texts', 'btn small', function () { b.disabled = true; b.textContent = 'Loading'; loadOne(c).then(draw, function () { b.disabled = false; b.textContent = 'Could not load. Try again'; }); }); r.appendChild(b); }
        else {
          var ul = D.el('ul');
          list.forEach(function (e) {
            var li = D.el('li'), a = D.el('a', D.isDone(c.id, e.part, e.id) ? 'done' : '', (e.part === 'story' ? 'Story: ' : 'Text: ') + e.title);
            a.href = '#/ch/' + c.id + '/' + e.part + '/' + encodeURIComponent(e.id); li.appendChild(a);
            if (e.w) li.appendChild(D.el('span', 'muted small', '  ' + e.w + ' words')); ul.appendChild(li);
          });
          r.appendChild(ul);
        }
        body.appendChild(r);
      });
      D.clear(loadNote);
      if (unknown) {
        loadNote.style.margin = '12px 0';
        loadNote.appendChild(D.el('span', 'muted small', unknown + (unknown === 1 ? ' chapter is' : ' chapters are') + ' not listed until opened.'));
        var lb = D.btn('Load them all', 'btn small', function () {
          lb.disabled = true; var todo = chapters.filter(function (c) { return !idx[c.id]; }), i = 0;
          (function next() { if (i >= todo.length) { draw(); return; } lb.textContent = 'Loading ' + (i + 1) + ' of ' + todo.length; loadOne(todo[i++]).then(next, next); })();
        });
        loadNote.appendChild(lb);
      }
      if (!shown && !unknown) body.appendChild(D.el('p', 'muted', q ? 'Nothing matches.' : 'No stories or texts yet.'));
    }
    draw();
  });
})();
