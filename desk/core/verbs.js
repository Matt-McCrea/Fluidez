/* DESK verbs: look a verb up by infinitive, any form or English, and see every tense on one page.
 * Needs Desk.lang.conj = { list():[{inf,en}], find(q):[{inf,en,form?}], tables(inf):[{id,name,te,rows:[[person, form, irregularHtml?]]}] }.
 * Routes: #/verbs, #/verbs/<inf>. */
(function () {
  'use strict';
  var D = window.Desk;
  var VOS = /^vosotros/i;

  function tgt(text, cls) { var s = D.el('span', cls || 'tx', text); s.lang = D.lang.bcp; s.dir = D.lang.dir; return s; }
  function ready() { return D.lang && D.lang.ready ? D.lang.ready().catch(function () {}) : Promise.resolve(); }
  function vosOn() { return !!(D.setting && D.setting('vosotros')); }
  function dot(a) { return a; }

  /* he dicho, estoy comiendo, se me olvidó: when the whole is no form of a verb, the last word is looked up */
  function find(C, q) { var h = C.find(q) || [], ws = q.split(/\s+/); if (h.length || ws.length < 2 || /^to /i.test(q)) return h; return (C.find(ws[ws.length - 1]) || []).filter(function (r) { return r.form || r.inf === ws[ws.length - 1]; }); }
  function tr(x) { return D.lang.code === 'ar' && window.AR && window.AR.translit ? window.AR.translit(x) : ''; }
  /* what was typed is a form of the verb only as it was typed, accents and all; else the form it is close to is shown */
  function nfc(x) { return String(x).normalize('NFC').toLowerCase().replace(/[.!?\u00a1\u00bf]/g, '').trim(); }
  function bare(x) { return nfc(x).normalize('NFD').replace(/[\u0300-\u0302\u0308]/g, ''); }
  function formNote(C, r) {
    var is = ' ("' + r.form + '" is a form of this verb)'; if (/^(ru|ar|lev)$/.test(D.lang.code)) return is;
    var q = nfc(r.form), all = [r.inf]; try { C.tables(r.inf).forEach(function (t) { t.rows.forEach(function (w) { all = all.concat(String(w[1]).split(/\s*[,\/]\s*/)); }); }); } catch (e) { return is; }
    if (all.some(function (x) { return (' ' + nfc(x) + ' ').indexOf(' ' + q + ' ') >= 0 || D.lang.verbForms && D.lang.verbForms(x).some(function (z) { return nfc(z) === q; }); })) return is;
    var near = all.map(function (x) { return nfc(x).split(' ').filter(function (w) { return bare(w) === bare(q); })[0]; }).filter(Boolean)[0];
    return near ? ' (closest form: ' + near + (D.addedAccent(q, near) ? ', no accent' : '') + ')' : q.indexOf(' ') > 0 ? is : '';
  }
  /* ---- search and list ---- */
  function home(host, C) {
    host.appendChild(D.el('h1', null, 'Verbs'));
    host.appendChild(D.el('p', 'lead muted', 'Type a verb, any form of it, or the English meaning. Every tense is on one page.'));
    var inp = D.input ? D.input({ label: 'Search a verb' }) : D.el('input', 'field'); inp.type = 'search'; inp.placeholder = 'For example: ' + ((C.list()[0] || {}).inf || '') + ', or to sleep';
    inp.lang = 'en'; inp.dir = 'ltr';
    var bar = D.el('div', 'filterbar'); bar.appendChild(inp); host.appendChild(bar);
    var out = D.el('div', 'vresults'); host.appendChild(out);
    var all = false;
    function list(items, note) {
      var ul = D.el('ul', 'vlist');
      items.forEach(function (r) {
        var li = D.el('li'), a = D.el('a', 'vitem'); a.href = '#/verbs/' + encodeURIComponent(r.inf); a.appendChild(tgt(r.inf, 'tx big')); a.appendChild(document.createTextNode(' ')); a.appendChild(D.el('span', 'muted', r.en || ''));
        if (r.form && note) a.appendChild(D.el('span', 'small muted vform', formNote(C, r)));
        li.appendChild(a); ul.appendChild(li);
      });
      return ul;
    }
    function draw() {
      D.clear(out); var q = inp.value.trim();
      if (q) {
        var hits = find(C, q); if (!hits.length) { out.appendChild(D.el('p', 'muted', 'No verb found for "' + q + '". ' + (D.lang.verbHint || 'Try the infinitive, or the English meaning.'))); return; }
        out.appendChild(list(hits, true)); return;
      }
      var l = C.list(); out.appendChild(D.el('h2', null, 'Common verbs'));
      out.appendChild(list(all ? l : l.slice(0, 60)));
      if (!all && l.length > 60) out.appendChild(D.btn('Show all ' + l.length + ' verbs', 'btn', function () { all = true; draw(); }));
    }
    inp.addEventListener('input', draw);
    inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') { var h = inp.value.trim() && find(C, inp.value.trim())[0]; if (h) D.go('#/verbs/' + encodeURIComponent(h.inf)); } });
    draw();
  }

  /* ---- one tense ---- */
  function tense(t, verb) {
    var sec = D.el('section', 'vtense'), head = D.el('div', 'vthead'), under = D.el('div', 'vtfoot'), h = D.el('h3', null, t.name);
    if (t.te) { h.appendChild(document.createTextNode(' ')); h.appendChild(tgt(t.te, 'tx te small muted')); }
    head.appendChild(h);
    if (t.id !== 'nonfinite' && D.gram) { var gp = D.gram.forTense(t); if (gp) { var a = D.el('a', 'small', 'About this tense'); a.href = '#/grammar/' + encodeURIComponent(gp.id); under.appendChild(a); } }
    sec.appendChild(head);
    var rows = t.rows.filter(function (r) { return vosOn() || !VOS.test(r[0]); }), hidden = rows.length < t.rows.length, mode = 'show', cells = [];
    var wrap = D.el('div', 'tablewrap'), tb = D.el('table', 't vtab'), tbody = D.el('tbody');
    rows.forEach(function (r) {
      var tr = D.el('tr'), th = D.el('th', null, r[0]); th.scope = 'row'; var td = D.el('td'); td.className = 'tx'; td.lang = D.lang.bcp; td.dir = D.lang.dir;
      tr.appendChild(th); tr.appendChild(td); tbody.appendChild(tr); cells.push({ td: td, r: r });
    });
    tb.appendChild(tbody); wrap.appendChild(tb); sec.appendChild(wrap); sec.appendChild(under);
    function draw() {
      cells.forEach(function (c) {
        D.clear(c.td);
        if (mode === 'fill') { var i = D.input ? D.input({ label: c.r[0] }) : D.el('input', 'field'); i.classList.add('cell'); c.input = i; c.fb = D.el('span', 'fb small'); c.td.appendChild(i); c.td.appendChild(c.fb); }
        else {
          c.input = null; var sp = D.el('span'); if (c.r[2]) sp.innerHTML = c.r[2]; else sp.textContent = c.r[1]; c.td.appendChild(sp); var lt = tr(c.r[1]); if (lt) { var ls = D.el('span', 'tr', ' ' + lt); ls.lang = 'ar-Latn'; ls.dir = 'ltr'; c.td.appendChild(ls); }
          var s = D.sayBtn && D.sayBtn(c.r[1]); if (s) { c.td.appendChild(document.createTextNode(' ')); c.td.appendChild(s); }
        }
      });
      tools.hidden = mode !== 'fill'; fillBtn.textContent = mode === 'fill' ? 'Read it' : 'Fill it in';
    }
    var tools = D.el('span', 'vtools'), fillBtn = D.btn('Fill it in', 'btn small ghost', function () { mode = mode === 'fill' ? 'show' : 'fill'; draw(); });
    tools.appendChild(D.btn('Check', 'btn small primary', function () {
      cells.forEach(function (c) {
        if (!c.input) return; var v = c.input.value; if (!v.trim()) { c.input.className = 'field cell'; c.fb.textContent = ''; return; }
        var g = D.grade(v, { x: c.r[1] }); if (g.near && D.addedAccent(v, c.r[1])) g = { ok: false, extra: ' Not quite: no accent here.' }; var k = g.ok ? 'good' : g.near ? 'near' : 'bad'; c.input.className = 'field cell ' + k; c.fb.className = 'fb small ' + k; c.fb.textContent = g.ok ? (g.near ? ' ' + g.note : ' Right.') : g.extra || (g.near ? ' ' + D.dot('Almost. ' + (g.note || '')) : ' Not quite.');
      });
    }));
    tools.appendChild(D.btn('Show answers', 'btn small ghost', function () { cells.forEach(function (c) { if (!c.input) return; c.input.value = c.r[1]; c.input.className = 'field cell'; c.fb.textContent = ''; }); }));
    if (t.id !== 'nonfinite' && !t.ro && rows.length) { under.insertBefore(fillBtn, under.firstChild); under.insertBefore(tools, fillBtn.nextSibling); }
    draw(); return sec;
  }

  function one(host, C, inf) {
    var back = D.el('a', 'small', 'All verbs'); back.href = '#/verbs'; host.appendChild(back);
    var tables = C.tables(inf), meta = C.list().filter(function (v) { return v.inf === inf; })[0] || (C.find(inf)[0]) || {};
    if (!tables.length) { host.appendChild(D.el('h1', null, 'Verbs')); host.appendChild(D.el('p', 'muted', 'There is no verb "' + inf + '" in this list.')); var l = D.el('a', null, 'Search verbs'); l.href = '#/verbs'; host.appendChild(l); return; }
    var h = D.el('h1'); h.appendChild(tgt(inf, 'tx')); var sb = D.sayBtn && D.sayBtn(inf); if (sb) { h.appendChild(document.createTextNode(' ')); h.appendChild(sb); } host.appendChild(h);
    if (meta.en) host.appendChild(D.el('p', 'lead', meta.en));
    var grid = D.el('div', 'vgrid'); tables.forEach(function (t) { grid.appendChild(tense(t, inf)); }); host.appendChild(grid);
    if (tables.some(function (t) { return t.rows.some(function (r) { return r[2]; }); })) host.appendChild(D.el('p', 'small muted', 'Highlighted letters break the regular pattern. A form with nothing marked is regular.'));
    if (D.dock && D.dock.ref) D.dock.ref('verbs/' + inf);
  }

  D.screen('verbs', function (host, args) {
    var C = D.lang && D.lang.conj, inf = args && args.id, at = location.hash; host.classList.add('wide');
    if (!C) { host.appendChild(D.el('h1', null, 'Verbs')); host.appendChild(D.el('p', 'muted', 'The verb tables are not ready for this language yet.')); return; }
    host.appendChild(D.el('p', 'muted', 'Opening the verbs'));
    Promise.all([ready(), D.gram ? D.gram.load() : null]).then(function () {
      if (location.hash !== at) return; D.clear(host);
      if (inf) one(host, C, inf); else home(host, C);
    });
  });
})();
