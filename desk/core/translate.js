/* DESK translate: paragraph workshop and there and back. Contract: docs/desktop/SPEC.md */
(function () {
  'use strict';
  var DAY = 86400000, D = window.Desk;

  function fmt(ts) { try { return new Date(ts).toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long' }); } catch (e) { return ''; } }
  function marks(h) { return (h.match(/<(ins|del)>/g) || []).length; }
  function bestAlt(given, line) {
    var cands = [line.x].concat(line.alts || []), best = null, bn = 1e9;
    cands.forEach(function (x) { var h = D.diff(given, x), n = marks(h); if (n < bn) { bn = n; best = { x: x, html: h }; } });
    return best;
  }
  function sentences(t) { return (String(t).match(/[^.!?؟…]+[.!?؟…]*["')»”]*/g) || []).map(function (s) { return s.trim(); }).filter(Boolean); }

  D.screen('part:translate', function (host, args) {
    var c = args.ch, it = args.item;
    if (!it) { host.appendChild(D.el('p', 'muted', 'Nothing here yet.')); return; }
    host.classList.add('wide');
    host.appendChild(D.el('span', 'tag', c.band + ' · ' + c.n));
    host.appendChild(D.el('h1', null, it.title || (it.back ? 'There and back' : 'Translation')));
    if (it.back) back(host, c, it); else workshop(host, c, it);
  });

  /* ---- paragraph workshop ---- */
  function workshop(host, c, it) {
    var lines = it.lines || [], ref = c.id + '/translate/' + it.id, key = 'tr/' + ref;
    var st = D.get('ans', {})[key] || { given: [], shown: [], ok: [] };
    function save() { D.update('ans', {}, function (a) { a[key] = st; }); }
    if (it.intro) host.appendChild(D.el('p', 'lead', it.intro));
    var split = D.el('div'), left = D.el('div'), right = D.el('div'), marksEl = [];
    var fields = [], fbs = [], tried = [], wrongLogged = [], form = D.el('div', 'stack');
    lines.forEach(function (l, i) {
      var box = D.el('div', 'trow'), enl = D.el('div', 'reading sent', l.en), lab = D.el('label'), f = D.input({ label: 'Line ' + (i + 1) + ' in the language', value: st.given[i] || '' }), fb = D.el('div', 'fb');
      fb.setAttribute('aria-live', 'polite'); lab.appendChild(f); lab.style.display = 'block';
      f.addEventListener('focus', function () { marksEl.forEach(function (m, k) { m.classList.toggle('on', k === i); }); });
      f.addEventListener('input', function () { st.given[i] = f.value; save(); });
      f.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) { e.preventDefault(); checkAll(); }
        else if (e.key === 'Enter') { e.preventDefault(); (fields[i + 1] || f).focus(); }
      });
      marksEl.push(enl); fields.push(f); fbs.push(fb); var rt = D.el('div'); rt.appendChild(lab); rt.appendChild(fb); box.appendChild(enl); box.appendChild(rt); form.appendChild(box);
      if (st.shown[i]) showLine(i);
    });
    right.appendChild(form);
    var row = D.el('div', 'row'), msg = D.el('div', 'fb'); msg.setAttribute('aria-live', 'polite'); row.style.margin = '14px 0 4px';
    var bCheck = D.btn('Check all', 'btn primary', checkAll), bShow = D.btn('Show answers', 'btn', function () { lines.forEach(function (l, i) { if (!st.ok[i]) showLine(i); }); save(); status(); });
    bShow.hidden = true; row.appendChild(bCheck); row.appendChild(bShow); right.appendChild(row); right.appendChild(msg);
    function showLine(i) {
      st.shown[i] = true; var l = lines[i], fb = fbs[i]; fields[i].readOnly = true; fields[i].classList.remove('bad');
      D.clear(fb); fb.className = 'fb'; fb.appendChild(D.el('span', 'small muted', 'Answer: ')); fb.appendChild(D.target(l.x)); if (l.tr) fb.appendChild(D.el('div', 'tr', l.tr));
    }
    function checkAll() {
      var any = false;
      lines.forEach(function (l, i) {
        var f = fields[i], fb = fbs[i], v = f.value; if (st.shown[i] || st.ok[i]) return;
        if (!v.trim()) { fb.className = 'fb'; fb.textContent = ''; f.classList.remove('good', 'bad'); return; }
        any = true; var g = D.grade(v, { x: l.x, alts: l.alts, tr: l.tr });
        D.clear(fb);
        if (g.ok) { st.ok[i] = true; f.classList.add('good'); f.classList.remove('bad'); fb.className = 'fb good'; fb.textContent = g.near ? (g.note || 'Right, but mind the accents.') : 'Right.'; f.readOnly = false; }
        else {
          f.classList.add('bad'); f.classList.remove('good'); fb.className = 'fb bad'; var b = bestAlt(v, l); fb.appendChild(D.html('span', null, b.html));
          if (tried[i] !== v) { D.error({ ref: ref, q: l.en, x: b.x, given: v, rule: l.why || '' }); } tried[i] = v;
        }
      });
      if (any) bShow.hidden = false; save(); status();
    }
    function status() {
      var left = lines.filter(function (l, i) { return !st.ok[i] && !st.shown[i]; }).length;
      msg.className = 'fb' + (left ? '' : ' good'); msg.textContent = left ? left + (left === 1 ? ' line' : ' lines') + ' still to get right.' : 'This paragraph is finished.';
    }
    if (st.ok.some(Boolean)) lines.forEach(function (l, i) { if (st.ok[i]) { fields[i].classList.add('good'); fbs[i].className = 'fb good'; fbs[i].textContent = 'Right.'; } });
    if (st.ok.some(Boolean) || st.shown.some(Boolean)) { bShow.hidden = false; status(); }
    split.appendChild(left); split.appendChild(right); host.appendChild(split); host.appendChild(D.footer(c, 'translate', it.id));
  }

  /* ---- there and back ---- */
  function back(host, c, it) {
    var sents = it.sents || [], ref = c.id + '/translate/' + it.id, view = D.el('div');
    function rec() { return D.get('back', []).filter(function (r) { return r.id === it.id && r.ch === c.id; })[0] || null; }
    function change(fn) {
      D.update('back', [], function (a) {
        var r = a.filter(function (z) { return z.id === it.id && z.ch === c.id; })[0];
        if (!r) { r = { id: it.id, ch: c.id, en: '', ts: D.now(), due: 0, tries: [], done: false }; a.unshift(r); }
        fn(r);
      });
    }
    function targetPane() {
      var p = D.el('p', 'reading'); sents.forEach(function (s, i) { p.appendChild(D.target(s.x)); p.appendChild(document.createTextNode(' ')); });
      return p;
    }
    function listenBtn(into) {
      if (!sents.some(function (s) { return D.hasAudio(s.x); })) return;
      var pl = null, b = D.btn('Listen', 'btn small', function () { if (pl) { var p = pl; pl = null; p.stop(); b.textContent = 'Listen'; return; } b.textContent = 'Stop'; var mine = D.playAll(sents, function (s) { if (!s && pl === mine) { pl = null; b.textContent = 'Listen'; } }); pl = mine; });
      into.appendChild(b);
    }
    function draw(forceStep2, justTried) {
      D.clear(view); var r = rec();
      if (!r) return step1();
      if (r.done) return result(r, null);
      if (r.due > D.now() && !forceStep2) return waiting(r);
      step2(r);
    }
    function step1() {
      view.appendChild(D.el('p', 'lead', 'Read the text, then write what it says in English. In two days you will see only your English and write the text back in the language.'));
      var split = D.el('div', 'split'), left = D.el('div'), right = D.el('div', 'stick');
      left.appendChild(D.el('h2', null, 'Read this')); left.firstChild.style.marginTop = '0'; var tools = D.el('div', 'tools'); listenBtn(tools); left.appendChild(tools); left.appendChild(targetPane());
      right.appendChild(D.el('h2', null, 'Your English')); right.firstChild.style.marginTop = '0';
      var ta = D.el('textarea', 'field'); ta.rows = 9; ta.setAttribute('aria-label', 'Your English'); ta.lang = 'en'; right.appendChild(ta);
      var row = D.el('div', 'row'); row.style.marginTop = '12px';
      row.appendChild(D.btn('Save and come back in 2 days', 'btn primary', function () {
        if (!ta.value.trim()) { D.toast('Write your English first.'); return; }
        change(function (r) { r.en = ta.value.trim(); r.ts = D.now(); r.due = D.now() + 2 * DAY; r.tries = []; r.done = false; }); draw();
      }));
      right.appendChild(row); split.appendChild(left); split.appendChild(right); view.appendChild(split);
    }
    function waiting(r) {
      var n = r.tries.length;
      view.appendChild(D.el('h2', null, 'Saved'));
      view.appendChild(D.el('p', null, 'Come back on ' + fmt(r.due) + ' to write ' + (n ? 'it once more' : 'the text back') + ' from your English. Leaving it for a while is the point.'));
      view.appendChild(D.el('h3', null, 'Your English'));
      var q = D.el('p', 'reading', r.en); q.style.whiteSpace = 'pre-wrap'; view.appendChild(q);
      if (n) { view.appendChild(D.el('h3', null, 'Your last try')); view.appendChild(compare(r.tries[n - 1].text).node); }
      view.appendChild(D.btn('Do it now anyway', 'btn', function () { draw(true); }));
    }
    function step2(r) {
      var n = r.tries.length;
      view.appendChild(D.el('p', 'lead', n ? 'One more go. Write the text again from your English.' : 'Here is only your English. Write the text in the language.'));
      var split = D.el('div', 'split'), left = D.el('div'), right = D.el('div', 'stick');
      left.appendChild(D.el('h2', null, 'Your English')); left.firstChild.style.marginTop = '0'; var q = D.el('p', 'reading', r.en); q.style.whiteSpace = 'pre-wrap'; left.appendChild(q);
      right.appendChild(D.el('h2', null, 'In the language')); right.firstChild.style.marginTop = '0';
      var ta = D.input({ area: true, rows: 9, label: 'The text in the language' }); right.appendChild(ta);
      var row = D.el('div', 'row'); row.style.marginTop = '12px';
      row.appendChild(D.btn('Check', 'btn primary', function () { if (!ta.value.trim()) { D.toast('Write something first.'); return; } finishTry(r, ta.value.trim()); }));
      right.appendChild(row); split.appendChild(left); split.appendChild(right); view.appendChild(split);
    }
    /* align sentence to sentence; if the counts differ diff the whole */
    function compare(given) {
      var gs = sentences(given), node = D.el('div'), allOk, errs = [];
      var head = D.el('div', 'exs'); head.style.display = 'grid'; head.style.gridTemplateColumns = '1fr 1fr'; head.style.gap = '18px';
      function rowOf(orig, mine, ok) {
        var a = D.el('div'), b = D.el('div'); a.appendChild(orig); b.appendChild(mine); head.appendChild(a); head.appendChild(b);
      }
      head.appendChild(D.el('b', 'small muted', 'The text')); head.appendChild(D.el('b', 'small muted', 'What you wrote'));
      if (gs.length === sents.length) {
        allOk = true;
        sents.forEach(function (s, i) {
          var g = D.grade(gs[i], { x: s.x }), m = D.html('div', null, D.diff(gs[i], s.x)); m.style.padding = '6px 0';
          if (!g.ok) { allOk = false; errs.push({ q: s.en || '', x: s.x, given: gs[i] }); }
          else if (g.near) m.appendChild(D.el('div', 'fb', g.note || 'Right, mind the accents.'));
          var o = D.el('div'); o.style.padding = '6px 0'; o.appendChild(D.target(s.x)); rowOf(o, m, g.ok);
        });
      } else {
        var whole = sents.map(function (s) { return s.x; }).join(' '), g2 = D.grade(given, { x: whole }); allOk = g2.ok;
        if (!allOk) errs.push({ q: '', x: whole, given: given });
        var o2 = D.el('div'); o2.appendChild(D.target(whole)); rowOf(o2, D.html('div', null, D.diff(given, whole)), g2.ok);
        node.appendChild(D.el('p', 'muted small', 'You wrote ' + gs.length + ' sentences and the text has ' + sents.length + ', so the whole text is compared at once.'));
      }
      node.appendChild(head); node.appendChild(D.html('p', 'muted small', 'In your version, <ins>green</ins> is missing and <del>red</del> is extra.'));
      return { node: node, ok: allOk, errs: errs };
    }
    function finishTry(r, text) {
      var res = compare(text), n = r.tries.length + 1, fin = res.ok || n >= 2;
      res.errs.forEach(function (e) { D.error({ ref: ref, q: 'There and back: ' + e.q, x: e.x, given: e.given, rule: '' }); });
      var due = D.now() + 7 * DAY;
      change(function (z) { z.tries.push({ ts: D.now(), text: text }); z.done = fin; if (!fin) z.due = due; });
      if (fin) D.done(c.id, 'translate', it.id);
      D.clear(view); result(rec(), { res: res, fin: fin, due: due });
    }
    function result(r, fresh) {
      var res = fresh ? fresh.res : compare(r.tries[r.tries.length - 1] ? r.tries[r.tries.length - 1].text : ''), fin = fresh ? fresh.fin : true;
      view.appendChild(D.el('h2', null, res.ok ? 'That matches the text' : 'Compare with the text'));
      view.appendChild(res.node);
      var p = D.el('p', fin ? 'fb good' : 'fb', fin ? 'This one is finished. It will not come back.' : 'Look at what differed, then try once more after ' + fmt(fresh ? fresh.due : r.due) + '. You can also do it sooner.');
      p.style.marginTop = '14px'; view.appendChild(p);
      if (!fin) view.appendChild(D.btn('Try once more now', 'btn', function () { D.clear(view); step2(rec()); }));
    }
    host.appendChild(view); draw();
    var f = D.el('div', 'pagefoot'); f.appendChild(D.btn('Next', 'btn primary', function () { D.go(D.nextHash(c, 'translate', it.id)); })); f.appendChild(D.btn('Back to the chapter', 'btn ghost', function () { D.go('#/ch/' + c.id); })); host.appendChild(f);
  }
})();
