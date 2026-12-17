/* DESK dock: right pane with the word card, rules of this page and notes. Contract: docs/desktop/SPEC.md and REDESIGN.md */
(function () {
  'use strict';
  var D = window.Desk;
  var node, titleEl, results, rulesBox, notesBox, notesTa, notesStatus, tabBtn, closeBtn, curRef = '', seq = 0, saveTimer = 0, pending = null, back = null;

  function narrow() { return window.matchMedia && window.matchMedia('(max-width:1180px)').matches; }
  /* at middle widths the column is a sheet at the foot of the window. word: opened by a word, so only the word is in it. The page gets room under it for as long as it is open. */
  function open(on, word) {
    if (!node) return; on = on !== false; node.classList.toggle('open', on); node.classList.toggle('word', on && !!word); lift();
    if (!on && back && back.isConnected && node.contains(document.activeElement)) back.focus({ preventScroll: true }); told();
  }
  function lift() { document.documentElement.style.setProperty('--sheet', narrow() && node.classList.contains('open') ? node.offsetHeight + 'px' : '0px'); }
  function told() { if (tabBtn) tabBtn.setAttribute('aria-expanded', (narrow() ? node.classList.contains('open') : !document.body.classList.contains('nodock')) ? 'true' : 'false'); }
  D.dock.btn = function (b) { tabBtn = b; told(); }; D.dock.told = told;
  D.dock.toggle = function (b) {
    tabBtn = b; back = b;
    if (!narrow()) { document.body.classList.toggle('nodock'); told(); return; }
    var on = !node.classList.contains('open') || node.classList.contains('word'); if (on) { seq++; D.clear(results); syncTitle(); } open(on); if (on && notesTa) notesTa.focus({ preventScroll: true });
  };
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape' || e.defaultPrevented || !node || !narrow() || !node.classList.contains('open')) return;
    if (document.querySelector('.sresults:not([hidden])') && /search/.test((document.activeElement || {}).type || '')) return;
    var b = back; open(false); if (b && b.isConnected) b.focus({ preventScroll: true }); e.preventDefault();
  });
  function clean(html) { return String(html == null ? '' : html).replace(/<(?!\/?(i|b|em|strong|br|u|span)\b)[^>]*>/gi, ''); }
  function fmt(ts) { try { return new Date(ts).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' }); } catch (e) { return ''; } }
  function uid() { return 'n' + D.now().toString(36) + Math.random().toString(36).slice(2, 6); }

  /* ---- look-up ---- */
  function savedWord(x) { return D.get('words', []).some(function (w) { return w.x === x; }); }
  function drawResults(q, list) {
    D.clear(results);
    D.announce(!list || !list.length ? 'Nothing found for "' + q + '".' : list.slice(0, 3).map(function (r) { return [r.x + ':', r.en, r.info].filter(Boolean).join(' '); }).join('. '));
    if (!list || !list.length) { results.appendChild(D.el('p', 'muted small', 'Nothing found for "' + q + '".')); syncTitle(); lift(); return; }
    list.slice(0, 12).forEach(drawCard); closeAll(); syncTitle(); lift(); if (back && narrow()) inSight(back);
  }
  /* one Close for what was looked up, at the end of it; in the sheet the Close of the sheet does it */
  function closeAll() { if (narrow() || D.lang.dockTidy) return; var r = D.el('div', 'row'); r.style.marginTop = '8px'; r.appendChild(D.btn('Close', 'btn small ghost', function () { seq++; D.clear(results); syncTitle(); })); results.appendChild(r); }
  /* D.lang.dockTidy (Greek): the column always has its heading and its Close, and the header button one name */
  function syncTitle() { if (titleEl) titleEl.hidden = !D.lang.dockTidy && !(results && results.firstChild) && !(rulesBox && rulesBox.firstChild); }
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
    closeBtn = D.btn('Close', 'btn small ghost', function () { if (!back || !back.isConnected) back = tabBtn; if (!narrow()) { seq++; D.clear(results); syncTitle(); document.body.classList.add('nodock'); told(); if (back && back.isConnected) back.focus({ preventScroll: true }); return; } open(false); if (back) back.focus({ preventScroll: true }); }); top.appendChild(closeBtn); node.appendChild(top);
    closeBtn.style.marginInlineStart = 'auto'; results = D.el('div', 'found'); node.appendChild(results);
    rulesBox = D.el('div', 'dockrules'); node.appendChild(rulesBox);
    notesBox = D.el('div', 'docknotes'); node.appendChild(notesBox);
    function fit() { closeBtn.style.display = narrow() || D.lang.dockTidy ? '' : 'none'; if (!narrow()) node.classList.remove('open', 'word'); lift(); told(); }
    window.addEventListener('resize', fit); fit(); drawNotes();
  };
  D.dock.focus = function () { if (window.Desk && Desk.search && Desk.search.focus) Desk.search.focus(); };
  D.dock.card = function (entry) { if (!results || !entry) return; document.body.classList.remove('nodock'); D.clear(results); drawCard(entry); closeAll(); syncTitle(); if (narrow()) open(true, true); told(); };
  D.dock.show = function (q, from) { if (!results) return; back = from && from.focus ? from : null; if (back && !back.hasAttribute('tabindex')) back.tabIndex = -1; document.body.classList.remove('nodock'); if (narrow()) { open(true, true); inSight(from); } told(); lookup(q); };
  /* the sheet at the foot of the window must not cover the word that was clicked */
  function inSight(n) { if (!n || !n.getBoundingClientRect) return; var b = n.getBoundingClientRect().bottom, lim = window.innerHeight * 0.5; if (b > lim) window.scrollBy(0, b - lim + 20); }
  /* while an exercise has the focus the rules are folded away, so that the answer is not read off them; Show the rules opens them */
  var rulesBtn = null, rulesList = null;
  function fold(on) { if (!rulesBtn || rulesBtn.hidden === !on) return; rulesBtn.hidden = !on; rulesList.hidden = on; }
  function inSet(n) { return !!(n && n.closest && n.closest('#page .set') && !n.closest('.talkcard,.hearbox')); }
  document.addEventListener('focusin', function (e) { if (inSet(e.target)) fold(true); else if (node && !node.contains(e.target) && !(e.target.closest && e.target.closest('.accentbar'))) fold(false); });
  document.addEventListener('click', function (e) { if (inSet(e.target)) fold(true); else if (e.target.closest && e.target.closest('#page') && !inSet(document.activeElement)) fold(false); });
  D.dock.rules = function (list) {
    /* the rules wait behind the Notes button: the page keeps one width, and the column opens only when asked for */
    if (!rulesBox) return; D.clear(rulesBox); rulesBtn = rulesList = null; if (tabBtn) tabBtn.textContent = D.lang.dockTidy || list && list.length ? 'Rules and notes' : 'Notes'; if (!list || !list.length) { syncTitle(); return; }
    rulesBox.appendChild(D.el('h3', null, 'Rules for this page'));
    rulesBtn = D.btn('Show the rules', 'btn small', function () { fold(false); }); rulesBtn.hidden = true; rulesBox.appendChild(rulesBtn);
    var ul = D.el('ul', 'rules'); list.forEach(function (r) { ul.appendChild(D.html('li', null, clean(r))); }); rulesBox.appendChild(ul); rulesList = ul; syncTitle();
  };
  D.dock.flush = flush;
  D.dock.ref = function (r) { flush(); if (r && r !== curRef && results) { seq++; D.clear(results); syncTitle(); if (narrow()) open(false); } curRef = r || 'home'; if (notesBox) drawNotes(); };
})();
