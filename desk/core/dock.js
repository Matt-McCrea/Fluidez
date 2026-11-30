/* DESK dock: look-up, rules, notes for this page; notebook and grammar index screens. Contract: docs/desktop/SPEC.md */
(function () {
  'use strict';
  var D = window.Desk;
  var node, input, results, rulesBox, notesBox, notesTa, notesStatus, tabBtn, closeBtn, curRef = '', seq = 0, saveTimer = 0, pending = null;

  function narrow() { return window.matchMedia && window.matchMedia('(max-width:1180px)').matches; }
  function open(on) { if (!node) return; node.classList.toggle('open', on !== false); }
  function clean(html) { return String(html == null ? '' : html).replace(/<(?!\/?(i|b|em|strong|br|u|span)\b)[^>]*>/gi, ''); }
  function fmt(ts) { try { return new Date(ts).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' }); } catch (e) { return ''; } }
  function uid() { return 'n' + D.now().toString(36) + Math.random().toString(36).slice(2, 6); }

  /* ---- look-up ---- */
  function savedWord(x) { return D.get('words', []).some(function (w) { return w.x === x; }); }
  function drawResults(q, list) {
    D.clear(results);
    if (!list || !list.length) { results.appendChild(D.el('p', 'muted small', 'Nothing found for "' + q + '".')); return; }
    list.slice(0, 12).forEach(function (r) {
      var e = D.el('div', 'entry'), h = D.el('div', 'row');
      h.appendChild(D.html('b', null, '')); h.firstChild.appendChild(D.target(r.x, { plain: true }));
      var s = D.sayBtn(r.x); if (s) h.appendChild(s);
      e.appendChild(h);
      if (r.en) e.appendChild(D.el('div', null, r.en));
      if (r.info) e.appendChild(D.el('div', 'muted small', r.info));
      if (r.table && r.table.rows) {
        var wrap = D.el('div', 'tablewrap'), t = D.el('table', 't'), hd = r.table.head || [];
        if (hd.length) { var tr = D.el('tr'); hd.forEach(function (c) { tr.appendChild(D.el('th', null, c)); }); var th = D.el('thead'); th.appendChild(tr); t.appendChild(th); }
        var tb = D.el('tbody'); r.table.rows.forEach(function (row) { var tr2 = D.el('tr'); row.forEach(function (c) { var td = D.el('td'); td.lang = D.lang.bcp; td.dir = D.lang.dir; td.textContent = c; tr2.appendChild(td); }); tb.appendChild(tr2); });
        t.appendChild(tb); wrap.appendChild(t); e.appendChild(wrap);
      }
      var sv = D.btn(savedWord(r.x) ? 'Saved' : 'Save to notebook', 'btn small', function () {
        if (savedWord(r.x)) return;
        D.update('words', [], function (a) { a.unshift({ x: r.x, en: r.en || '', ts: D.now(), ref: curRef }); });
        sv.textContent = 'Saved'; sv.disabled = true; D.toast('Saved to your notebook.');
      });
      if (savedWord(r.x)) sv.disabled = true;
      var act = D.el('div', 'row'); act.style.marginTop = '6px'; act.appendChild(sv); e.appendChild(act);
      results.appendChild(e);
    });
  }
  function lookup(q) {
    q = String(q || '').trim(); var my = ++seq;
    if (!q) { D.clear(results); return; }
    var r; try { r = D.lang.lookup ? D.lang.lookup(q) : []; } catch (e) { r = []; }
    Promise.resolve(r).then(function (list) { if (my === seq) drawResults(q, list); }, function () { if (my === seq) { D.clear(results); results.appendChild(D.el('p', 'muted small', 'The look-up could not run just now.')); } });
  }

  /* ---- notes for this page ---- */
  function flush() {
    if (!pending) return; clearTimeout(saveTimer); var p = pending; pending = null;
    D.update('notes', [], function (a) {
      var i = -1; a.forEach(function (n, k) { if (n.ref === p.ref) i = k; });
      if (!p.text.trim()) { if (i >= 0) a.splice(i, 1); return; }
      if (i >= 0) { a[i].text = p.text; a[i].ts = D.now(); } else a.unshift({ id: uid(), ts: D.now(), ref: p.ref, text: p.text });
    });
    if (notesStatus) notesStatus.textContent = 'Saved';
  }
  function drawNotes() {
    D.clear(notesBox); notesBox.appendChild(D.el('h3', null, 'Notes for this page'));
    var mine = D.get('notes', []).filter(function (n) { return n.ref === curRef; })[0];
    notesTa = D.el('textarea', 'field'); notesTa.rows = 5; notesTa.setAttribute('aria-label', 'Notes for this page'); notesTa.value = mine ? mine.text : '';
    notesStatus = D.el('div', 'muted small'); notesStatus.setAttribute('aria-live', 'polite');
    var myRef = curRef;
    notesTa.addEventListener('input', function () { pending = { ref: myRef, text: notesTa.value }; notesStatus.textContent = ''; clearTimeout(saveTimer); saveTimer = setTimeout(flush, 600); });
    notesTa.addEventListener('blur', flush);
    notesBox.appendChild(notesTa); notesBox.appendChild(notesStatus);
  }

  D.dock.mount = function (n) {
    node = n; D.clear(node);
    var top = D.el('div', 'row between'); top.appendChild(D.el('b', null, 'Look up'));
    closeBtn = D.btn('Close', 'btn small ghost', function () { open(false); }); top.appendChild(closeBtn); node.appendChild(top);
    input = D.el('input', 'field'); input.type = 'search'; input.placeholder = 'A word or phrase'; input.setAttribute('aria-label', 'Look up a word'); input.autocomplete = 'off'; input.style.marginTop = '8px';
    var t = 0; input.addEventListener('input', function () { clearTimeout(t); t = setTimeout(function () { lookup(input.value); }, 300); });
    input.addEventListener('keydown', function (e) { if (e.key === 'Enter') { clearTimeout(t); lookup(input.value); } if (e.key === 'Escape') input.blur(); });
    node.appendChild(input);
    results = D.el('div'); results.setAttribute('aria-live', 'polite'); node.appendChild(results);
    rulesBox = D.el('div'); node.appendChild(rulesBox);
    notesBox = D.el('div'); node.appendChild(notesBox);
    tabBtn = D.btn('Look up and notes', 'btn primary docktab', function () { open(!node.classList.contains('open')); });
    document.body.appendChild(tabBtn);
    function fit() { closeBtn.style.display = narrow() ? '' : 'none'; if (!narrow()) node.classList.remove('open'); }
    window.addEventListener('resize', fit); fit(); drawNotes();
  };
  D.dock.focus = function () { if (!input) return; if (narrow()) open(true); input.focus(); input.select(); };
  D.dock.show = function (q) { if (!input) return; input.value = q; if (narrow()) open(true); lookup(q); };
  D.dock.rules = function (list) {
    if (!rulesBox) return; D.clear(rulesBox); if (!list || !list.length) return;
    rulesBox.appendChild(D.el('h3', null, 'Rules for this page'));
    var ul = D.el('ul', 'rules'); list.forEach(function (r) { ul.appendChild(D.html('li', null, clean(r))); }); rulesBox.appendChild(ul);
  };
  D.dock.ref = function (r) { flush(); curRef = r || 'home'; if (notesBox) drawNotes(); };

  /* ---- shared screen bits ---- */
  function searchBox(label, onInput) {
    var i = D.el('input', 'field'); i.type = 'search'; i.placeholder = label; i.setAttribute('aria-label', label); i.style.maxWidth = '420px';
    var t = 0; i.addEventListener('input', function () { clearTimeout(t); t = setTimeout(function () { onInput(i.value.trim().toLowerCase()); }, 120); }); return i;
  }
  function has(q, a) { if (!q) return true; return a.some(function (s) { return String(s || '').toLowerCase().indexOf(q) >= 0; }); }
  function refLink(ref) { var a = D.el('a', 'small muted', ref); a.href = '#/' + ref; return a; }

  /* ---- notebook ---- */
  D.screen('notes', function (host) {
    flush();
    var tab = 'notes', q = '';
    host.appendChild(D.el('h1', null, 'Notebook'));
    var tabs = D.el('div', 'tabs'); tabs.setAttribute('role', 'tablist'); var body = D.el('div');
    var names = [['notes', 'My notes'], ['words', 'Saved words'], ['errs', 'Mistakes']], btns = {};
    names.forEach(function (n) { var b = D.btn(n[1], null, function () { tab = n[0]; draw(); }); b.setAttribute('role', 'tab'); btns[n[0]] = b; tabs.appendChild(b); });
    var sb = searchBox('Search this tab', function (v) { q = v; draw(); }); sb.style.margin = '14px 0';
    host.appendChild(tabs); host.appendChild(sb); host.appendChild(body);
    function empty(t) { body.appendChild(D.el('p', 'muted', t)); }
    function draw() {
      names.forEach(function (n) { btns[n[0]].setAttribute('aria-selected', n[0] === tab ? 'true' : 'false'); });
      D.clear(body);
      if (tab === 'notes') {
        var ns = D.get('notes', []).filter(function (n) { return has(q, [n.text, n.ref]); });
        if (!ns.length) return empty(q ? 'No notes match.' : 'No notes yet. Anything you write in the notes box on a page is kept here.');
        ns.forEach(function (n) {
          var b = D.el('div', 'entry'), h = D.el('div', 'row between'); h.appendChild(refLink(n.ref)); h.appendChild(D.el('span', 'muted small', fmt(n.ts)));
          var p = D.el('p', null, n.text); p.style.whiteSpace = 'pre-wrap'; b.appendChild(h); b.appendChild(p);
          b.appendChild(D.btn('Delete', 'btn small ghost', function () { D.update('notes', [], function (a) { a.splice(a.map(function (z) { return z.id; }).indexOf(n.id), 1); }); draw(); }));
          body.appendChild(b);
        });
      } else if (tab === 'words') {
        var all = D.get('words', []), ws = all.filter(function (w) { return has(q, [w.x, w.en]); });
        var bar = D.el('div', 'row'); bar.style.marginBottom = '10px';
        bar.appendChild(D.btn('Copy as a list', 'btn small', function () {
          var txt = ws.map(function (w) { return w.x + (w.en ? ' (' + w.en + ')' : ''); }).join('\n');
          function ok() { D.toast('Copied ' + ws.length + ' words.'); }
          if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(ok, function () { D.toast('Could not copy.'); });
          else { var t = D.el('textarea'); t.value = txt; document.body.appendChild(t); t.select(); try { document.execCommand('copy'); ok(); } catch (e) { D.toast('Could not copy.'); } t.remove(); }
        }));
        if (D.lang.practice) { var a = D.el('a', 'btn small', 'Practise in ' + D.lang.practice.name); a.href = D.lang.practice.url; bar.appendChild(a); }
        bar.appendChild(D.el('span', 'muted small', ws.length + (ws.length === 1 ? ' word' : ' words')));
        body.appendChild(bar);
        if (!ws.length) return empty(q ? 'No saved words match.' : 'No saved words yet. Look a word up and choose "Save to notebook".');
        ws.forEach(function (w) {
          var r = D.el('div', 'entry row between'), l = D.el('div', 'row'); var b = D.el('b'); b.appendChild(D.target(w.x, { plain: true })); l.appendChild(b);
          var s = D.sayBtn(w.x); if (s) l.appendChild(s); if (w.en) l.appendChild(D.el('span', null, w.en)); r.appendChild(l);
          var rt = D.el('div', 'row'); if (w.ref) rt.appendChild(refLink(w.ref));
          rt.appendChild(D.btn('Delete', 'btn small ghost', function () { D.update('words', [], function (a2) { var i = a2.indexOf(a2.filter(function (z) { return z.x === w.x && z.ts === w.ts; })[0]); if (i >= 0) a2.splice(i, 1); }); draw(); }));
          r.appendChild(rt); body.appendChild(r);
        });
      } else {
        var errs = D.get('errs', []).map(function (e, i) { e._i = i; return e; }).filter(function (e) { return has(q, [e.q, e.x, e.given, e.rule, e.ref]); });
        if (!errs.length) return empty(q ? 'No mistakes match.' : 'No mistakes recorded. Wrong answers collect here, grouped by the rule behind them.');
        var groups = {}, order = [];
        errs.forEach(function (e) { var g = e.rule || 'Other'; if (!groups[g]) { groups[g] = []; order.push(g); } groups[g].push(e); });
        order.sort(function (a, b) { return groups[b].length - groups[a].length; });
        order.forEach(function (g) {
          body.appendChild(D.el('h3', null, g + ' (' + groups[g].length + ')'));
          groups[g].forEach(function (e) {
            var r = D.el('div', 'entry');
            if (e.q) r.appendChild(D.el('div', 'muted small', e.q));
            var line = D.el('div'); line.lang = D.lang.bcp; line.dir = D.lang.dir;
            if (e.given && e.x) line.innerHTML = D.diff(e.given, e.x); else line.textContent = e.x || e.given || '';
            r.appendChild(line);
            var f = D.el('div', 'row between'); if (e.ref) f.appendChild(refLink(e.ref)); else f.appendChild(D.el('span'));
            var rm = D.btn('Delete', 'btn small ghost', function () { D.update('errs', [], function (a3) { a3.splice(e._i, 1); }); draw(); });
            f.appendChild(rm); r.appendChild(f); body.appendChild(r);
          });
        });
      }
    }
    draw();
  });

  /* ---- grammar index ---- */
  D.screen('grammar', function (host, args) {
    var course = D.course().chapters || [], want = args && args.id;
    if (want) {
      var al = window.DESK_ALIASES && window.DESK_ALIASES[want]; if (al) want = al.split('/').slice(1).join('/');
      var hit = null; course.forEach(function (c) { (c.lessons || []).forEach(function (l) { if (!hit && l.id === want) hit = c; }); });
      if (hit) { location.replace('#/ch/' + hit.id + '/lesson/' + encodeURIComponent(want)); return; }
    }
    host.appendChild(D.el('h1', null, 'Grammar'));
    host.appendChild(D.el('p', 'muted', want ? 'There is no lesson called "' + want + '". Every lesson in the course is listed here.' : 'Every lesson in the course, by level and chapter.'));
    var q = '', body = D.el('div');
    var sb = searchBox('Search lessons', function (v) { q = v; draw(); }); host.appendChild(sb); host.appendChild(body);
    function draw() {
      D.clear(body); var band = null, shown = 0;
      course.forEach(function (c) {
        var ls = (c.lessons || []).filter(function (l) { return has(q, [l.title, l.id, c.title]); }); if (!ls.length) return;
        shown++;
        if (c.band !== band) { band = c.band; body.appendChild(D.el('h2', null, band)); }
        var r = D.el('div', 'partrow'), h = D.el('div'); h.appendChild(D.el('span', 'tag', c.band + ' · ' + c.n)); h.appendChild(D.el('div', null, c.title)); r.appendChild(h);
        var ul = D.el('ul'); ls.forEach(function (l) { var li = D.el('li'), a = D.el('a', D.isDone(c.id, 'lesson', l.id) ? 'done' : '', l.title); a.href = '#/ch/' + c.id + '/lesson/' + encodeURIComponent(l.id); li.appendChild(a); ul.appendChild(li); });
        r.appendChild(ul); body.appendChild(r);
      });
      if (!shown) body.appendChild(D.el('p', 'muted', 'No lessons match.'));
    }
    draw();
  });
})();
