/* DESK dock: right pane with the word card, rules of this page and notes. Contract: docs/desktop/SPEC.md and REDESIGN.md */
(function () {
  'use strict';
  var D = window.Desk;
  var node, titleEl, results, rulesBox, notesBox, notesTa, notesStatus, tabBtn, closeBtn, curRef = '', seq = 0, saveTimer = 0, pending = null;

  function narrow() { return window.matchMedia && window.matchMedia('(max-width:1180px)').matches; }
  function open(on) { if (!node) return; node.classList.toggle('open', on !== false); }
  function clean(html) { return String(html == null ? '' : html).replace(/<(?!\/?(i|b|em|strong|br|u|span)\b)[^>]*>/gi, ''); }
  function fmt(ts) { try { return new Date(ts).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' }); } catch (e) { return ''; } }
  function uid() { return 'n' + D.now().toString(36) + Math.random().toString(36).slice(2, 6); }

  /* ---- look-up ---- */
  function savedWord(x) { return D.get('words', []).some(function (w) { return w.x === x; }); }
  function drawResults(q, list) {
    D.clear(results);
    if (!list || !list.length) { results.appendChild(D.el('p', 'muted small', 'Nothing found for "' + q + '".')); syncTitle(); return; }
    list.slice(0, 12).forEach(drawCard); syncTitle();
  }
  function syncTitle() { if (titleEl) titleEl.hidden = !(results && results.firstChild) && !(rulesBox && rulesBox.firstChild); }
  function drawCard(r) {
    {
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
      var sv = D.btn(savedWord(r.x) ? 'Saved' : 'Save word', 'btn small', function () {
        if (savedWord(r.x)) return;
        D.update('words', [], function (a) { a.unshift({ x: r.x, en: r.en || '', ts: D.now(), ref: curRef }); });
        sv.textContent = 'Saved'; sv.disabled = true; D.toast('Saved to My work.');
      });
      if (savedWord(r.x)) sv.disabled = true;
      var act = D.el('div', 'row'); act.style.marginTop = '6px'; act.appendChild(sv);
      act.appendChild(D.btn('Close', 'btn small ghost', function () { seq++; D.clear(results); syncTitle(); if (narrow() && !rulesBox.firstChild) open(false); }));
      e.appendChild(act);
      results.appendChild(e);
    }
  }
  function lookup(q) {
    q = String(q || '').trim(); var my = ++seq;
    if (!q) { D.clear(results); syncTitle(); return; }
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
    var top = D.el('div', 'row between'); titleEl = D.el('b', null, 'Word, rules and notes'); titleEl.hidden = true; top.appendChild(titleEl);
    closeBtn = D.btn('Close', 'btn small ghost', function () { open(false); }); top.appendChild(closeBtn); node.appendChild(top);
    results = D.el('div'); results.setAttribute('aria-live', 'polite'); node.appendChild(results);
    rulesBox = D.el('div'); node.appendChild(rulesBox);
    notesBox = D.el('div'); node.appendChild(notesBox);
    tabBtn = D.btn('Word and notes', 'btn primary docktab', function () { open(!node.classList.contains('open')); });
    document.body.appendChild(tabBtn);
    function fit() { closeBtn.style.display = narrow() ? '' : 'none'; if (!narrow()) node.classList.remove('open'); }
    window.addEventListener('resize', fit); fit(); drawNotes();
  };
  D.dock.focus = function () { if (window.Desk && Desk.search && Desk.search.focus) Desk.search.focus(); };
  D.dock.card = function (entry) { if (!results || !entry) return; document.body.classList.remove('nodock'); if (narrow()) open(true); D.clear(results); drawCard(entry); syncTitle(); };
  D.dock.show = function (q) { if (!results) return; document.body.classList.remove('nodock'); if (narrow()) open(true); lookup(q); };
  D.dock.rules = function (list) {
    if (!rulesBox) return; D.clear(rulesBox); if (!list || !list.length) { syncTitle(); return; }
    rulesBox.appendChild(D.el('h3', null, 'Rules for this page'));
    var ul = D.el('ul', 'rules'); list.forEach(function (r) { ul.appendChild(D.html('li', null, clean(r))); }); rulesBox.appendChild(ul); syncTitle();
  };
  D.dock.flush = flush;
  D.dock.ref = function (r) { flush(); if (r && r !== curRef && results) { seq++; D.clear(results); syncTitle(); } curRef = r || 'home'; if (notesBox) drawNotes(); };
})();
