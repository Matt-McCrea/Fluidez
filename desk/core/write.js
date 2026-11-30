/* DESK write: editor with checklist and proofreader, rewrites, scenes, "my writing". Contract: docs/desktop/SPEC.md */
(function () {
  'use strict';
  var DAY = 86400000, D = window.Desk;
  function fmt(ts) { try { return new Date(ts).toLocaleDateString(undefined, { day: 'numeric', month: 'long' }); } catch (e) { return ''; } }
  function count(t) { try { return D.lang.words(t).length; } catch (e) { return String(t).trim() ? String(t).trim().split(/\s+/).length : 0; } }
  function paras(text, into) { String(text).split(/\n+/).filter(function (s) { return s.trim(); }).forEach(function (l) { var p = D.el('p', 'tx'); p.appendChild(D.target(l)); into.appendChild(p); }); return into; }

  /* writing records: {id, item, task, ch, versions:[{ts,text}], again, done, draft} */
  function recFind(id) { return D.get('writing', []).filter(function (r) { return r.id === id; })[0] || null; }
  function recChange(id, make, fn) {
    D.update('writing', [], function (a) {
      var r = a.filter(function (z) { return z.id === id; })[0];
      if (!r) { r = make(); a.unshift(r); }
      fn(r);
    });
  }

  /* editor: text area, word count, autosave, proofreader. o: {value, checks, rows, save(text)} */
  function editor(o) {
    var main = D.el('div', 'stack'), side = D.el('div');
    var ta = D.input({ area: true, rows: o.rows || 14, cls: 'editor', label: 'Your writing', value: o.value || '' });
    var meta = D.el('div', 'row between'), cnt = D.el('span', 'muted small'), saved = D.el('span', 'muted small'); saved.setAttribute('aria-live', 'polite');
    meta.appendChild(cnt); meta.appendChild(saved);
    var flagsBox = D.el('div'), hidden = false, dismissed = {}, turn = 0, saveT = 0, proofT = 0, checks = o.checks || [], lis = [];
    main.appendChild(ta); main.appendChild(meta); main.appendChild(flagsBox);
    if (checks.length) {
      side.appendChild(D.el('h3', null, 'Checklist')); var ul = D.el('ul', 'checks');
      checks.forEach(function (c) { var li = D.el('li'); li.appendChild(D.el('span', null, c.label || c.type)); var d = D.el('span', 'muted small'); d.style.marginInlineStart = '8px'; li.appendChild(d); lis.push(li); ul.appendChild(li); });
      side.appendChild(ul);
    }
    function refreshChecks() {
      var t = ta.value;
      checks.forEach(function (c, i) { var r; try { r = D.check(c, t); } catch (e) { r = { pass: false, detail: '' }; } lis[i].classList.toggle('ok', !!r.pass); lis[i].lastChild.textContent = r.detail || ''; });
    }
    function draw(list) {
      D.clear(flagsBox); var t = ta.value, shown = list.filter(function (f) { return !dismissed[f.msg + '|' + t.slice(f.start, f.end)]; });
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
    function proof() {
      var my = ++turn; if (!D.lang.proof) return;
      var r; try { r = D.lang.proof(ta.value); } catch (e) { r = []; }
      Promise.resolve(r).then(function (l) { if (my === turn) draw(l || []); }, function () {});
    }
    ta.addEventListener('input', function () {
      cnt.textContent = count(ta.value) + ' words'; refreshChecks(); saved.textContent = '';
      clearTimeout(saveT); saveT = setTimeout(function () { if (o.save) o.save(ta.value); saved.textContent = 'Saved'; }, 500);
      clearTimeout(proofT); proofT = setTimeout(proof, 800);
    });
    cnt.textContent = count(ta.value) + ' words'; refreshChecks(); if (ta.value) proof();
    return { main: main, side: side, ta: ta, flush: function () { clearTimeout(saveT); if (o.save) o.save(ta.value); saved.textContent = 'Saved'; } };
  }

  /* ---- writing task ---- */
  D.screen('part:write', function (host, args) {
    var c = args.ch, it = args.item;
    if (!it) { host.appendChild(D.el('p', 'muted', 'Nothing here yet.')); return; }
    host.classList.add('wide');
    var id = c.id + '/' + it.id, view = D.el('div');
    function make() { return { id: id, item: it.id, task: it.title || it.prompt, ch: c.id, versions: [], again: null, done: false }; }
    host.appendChild(D.el('span', 'tag', c.band + ' · ' + c.n));
    host.appendChild(D.el('h1', null, it.title || 'Writing'));
    host.appendChild(view);
    var allChecks = [];
    if (it.minWords) allChecks.push({ type: 'minWords', n: it.minWords, label: 'At least ' + it.minWords + ' words' });
    if (it.maxWords) allChecks.push({ type: 'maxWords', n: it.maxWords, label: 'No more than ' + it.maxWords + ' words' });
    allChecks = allChecks.concat(it.checks || []);
    function draw() {
      D.clear(view); var r = recFind(id);
      if (r && r.versions.length && r.draft == null) return finished(r);
      edit(r);
    }
    function edit(r) {
      var rewrite = !!(r && r.versions.length);
      view.appendChild(D.el('p', 'lead', it.prompt));
      var ed = editor({
        value: r && r.draft != null ? r.draft : '', checks: allChecks, rows: it.essay ? 20 : 13,
        save: function (t) { recChange(id, make, function (z) { z.draft = t; z.ts = D.now(); }); }
      });
      var split = D.el('div', 'split'), side = D.el('div', 'stick');
      if (it.plan && it.plan.length) { side.appendChild(D.el('h3', null, 'Plan')); var ol = D.el('ol'); ol.style.paddingLeft = '20px'; it.plan.forEach(function (p) { ol.appendChild(D.el('li', null, p)); }); side.appendChild(ol); }
      side.appendChild(ed.side);
      if (rewrite) { var dt = D.el('details'); dt.appendChild(D.el('summary', null, 'Your last version')); var last = r.versions[r.versions.length - 1].text; dt.appendChild(paras(last, D.el('div'))); side.appendChild(dt); }
      var row = D.el('div', 'row'); row.style.marginTop = '14px';
      row.appendChild(D.btn(rewrite ? 'Finish the rewrite' : 'Finish', 'btn primary', function () {
        var t = ed.ta.value.trim(); if (!t) { D.toast('Write something first.'); return; }
        ed.flush();
        recChange(id, make, function (z) {
          var first = !z.versions.length; z.versions.push({ ts: D.now(), text: t }); z.draft = null;
          if (first) { z.again = D.now() + 3 * DAY; z.done = false; } else { z.again = null; z.done = true; }
        });
        D.done(c.id, 'write', it.id); draw(); window.scrollTo(0, 0);
      }));
      var left = D.el('div'); left.appendChild(ed.main); left.appendChild(row);
      split.appendChild(left); split.appendChild(side); view.appendChild(split);
    }
    function finished(r) {
      var latest = r.versions[r.versions.length - 1];
      view.appendChild(D.el('p', 'lead', it.prompt));
      var g = D.el('div', 'split');
      var a = D.el('div'); a.appendChild(D.el('h2', null, r.versions.length > 1 ? 'Your rewrite' : 'Your draft')); a.firstChild.style.marginTop = '0';
      var da = D.el('div', 'reading'); String(latest.text).split(/\n+/).forEach(function (l) { if (l.trim()) { var p = D.el('p', 'tx', l); p.lang = D.lang.bcp; p.dir = D.lang.dir; da.appendChild(p); } }); a.appendChild(da);
      var b = D.el('div'); b.appendChild(D.el('h2', null, 'A model to compare with')); b.firstChild.style.marginTop = '0';
      var mb = D.el('div', 'reading'); paras(it.model || '', mb); b.appendChild(mb);
      b.appendChild(D.el('p', 'muted small', 'Yours does not need to match. Look for words and patterns worth borrowing.'));
      g.appendChild(a); g.appendChild(b); view.appendChild(g);
      var box = D.el('div', 'note');
      if (r.again && !r.done) { box.appendChild(D.el('p', null, 'Write it again on ' + fmt(r.again) + ' without looking at the model, and see what stayed with you. It will wait for you in My writing.')); box.appendChild(D.btn('Rewrite now', 'btn', function () { recChange(id, make, function (z) { z.draft = ''; }); draw(); })); }
      else box.appendChild(D.el('p', null, 'You wrote it twice. This one is finished.'));
      view.appendChild(box);
      var row = D.el('div', 'row'); row.appendChild(D.btn('Edit this draft', 'btn ghost', function () { recChange(id, make, function (z) { z.draft = latest.text; }); draw(); })); view.appendChild(row);
      if (r.versions.length > 1) { var dt = D.el('details'); dt.appendChild(D.el('summary', null, 'Earlier versions')); r.versions.slice(0, -1).forEach(function (v) { dt.appendChild(D.el('h3', null, fmt(v.ts))); dt.appendChild(paras(v.text, D.el('div'))); }); view.appendChild(dt); }
      view.appendChild(D.footer(c, 'write', it.id));
    }
    draw();
  });

  /* ---- scene ---- */
  D.screen('part:scene', function (host, args) {
    var c = args.ch, it = args.item;
    if (!it) { host.appendChild(D.el('p', 'muted', 'Nothing here yet.')); return; }
    var turns = it.turns || [], ref = c.id + '/scene/' + it.id, key = 'sc/' + ref;
    var hist = D.get('ans', {})[key] || [];
    function save() { D.update('ans', {}, function (a) { a[key] = hist; }); }
    host.appendChild(D.el('span', 'tag', c.band + ' · ' + c.n));
    host.appendChild(D.el('h1', null, it.title || 'Conversation'));
    if (it.brief) host.appendChild(D.el('p', 'lead', it.brief));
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
        var rr = D.el('div', 'row'); rr.appendChild(D.btn('Have it again', 'btn', function () { hist = []; save(); draw(); })); comp.appendChild(rr); comp.appendChild(D.footer(c, 'scene', it.id)); return;
      }
      var t = turns[i2]; chat.appendChild(npc(t));
      var box = D.el('div', 'stack'); box.style.marginTop = '12px';
      box.appendChild(D.el('p', 'muted', 'Your turn: ' + t.intent));
      var f = D.input({ label: 'Your reply' }), fb = D.el('div', 'fb'), ex = D.el('div'); fb.setAttribute('aria-live', 'polite');
      var row = D.el('div', 'row');
      var send = D.btn('Reply', 'btn primary', function () {
        var v = f.value.trim(); if (!v) return; var r = accepted(t, v);
        if (r.ok) { hist.push({ given: v, ok: true }); save(); draw(); f.focus(); return; }
        D.clear(fb); D.clear(ex); fb.className = 'fb bad';
        fb.textContent = 'That does not quite do it yet. What the reply needs: ' + t.intent + '.';
        if (r.missing && r.missing.length) { var ul = D.el('ul'); r.missing.forEach(function (m) { ul.appendChild(D.el('li', null, m.label || m.type)); }); fb.appendChild(ul); }
        D.error({ ref: ref, q: t.intent, x: (t.accept || [])[0] || '', given: v, rule: '' });
        if ((t.accept || []).length) { ex.appendChild(D.el('p', 'small muted', 'Replies that would work:')); var ul2 = D.el('ul'); t.accept.slice(0, 4).forEach(function (a) { var li = D.el('li'); li.appendChild(D.target(a)); ul2.appendChild(li); }); ex.appendChild(ul2); }
        if (!row.querySelector('.go')) { var go = D.btn('Carry on anyway', 'btn go', function () { hist.push({ given: f.value.trim(), ok: false }); save(); draw(); }); row.appendChild(go); }
      });
      f.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); send.click(); } });
      row.appendChild(send); box.appendChild(f); box.appendChild(row); box.appendChild(fb); box.appendChild(ex); comp.appendChild(box);
    }
    draw();
  });

  /* ---- my writing ---- */
  D.screen('write', function (host) {
    host.appendChild(D.el('h1', null, 'My writing'));
    host.appendChild(D.el('p', 'muted', 'Everything you have written, in order, with the versions kept. Nothing here is scored.'));
    var body = D.el('div'); host.appendChild(body);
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
      if (!rs.length) body.appendChild(D.el('p', 'muted', 'Nothing yet. Writing tasks in the chapters and your journal entries will collect here.'));
      rs.sort(function (a, b) { return lastTs(b) - lastTs(a); }).forEach(function (r) {
        var d = D.el('details', 'entry'), s = D.el('summary'); s.appendChild(D.el('b', null, r.task || 'Writing')); s.appendChild(D.el('span', 'muted small', '  ' + fmt(lastTs(r)) + ', ' + r.versions.length + (r.versions.length === 1 ? ' version' : ' versions') + (r.again && !r.done ? ', rewrite ' + (r.again <= D.now() ? 'ready' : 'on ' + fmt(r.again)) : '')));
        d.appendChild(s);
        r.versions.slice().reverse().forEach(function (v, i) { d.appendChild(D.el('h3', null, (i === 0 ? 'Latest, ' : '') + fmt(v.ts))); d.appendChild(paras(v.text, D.el('div', 'reading'))); });
        if (r.draft) { d.appendChild(D.el('h3', null, 'Unfinished draft')); d.appendChild(paras(r.draft, D.el('div', 'reading'))); }
        var row = D.el('div', 'row'), l = link(r); if (l) { var a = D.el('a', 'btn small', 'Open the task'); a.href = l; row.appendChild(a); }
        row.appendChild(D.btn('Delete', 'btn small ghost', function () { D.update('writing', [], function (z) { var k = z.map(function (q) { return q.id; }).indexOf(r.id); if (k >= 0) z.splice(k, 1); }); draw(); }));
        d.appendChild(row); body.appendChild(d);
      });
    }
    function lastTs(r) { return r.versions.length ? r.versions[r.versions.length - 1].ts : (r.ts || 0); }
    draw();
  });
})();
