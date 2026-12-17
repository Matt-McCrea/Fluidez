/* DESK extra practice (was the workbench): the shared screen and small helpers for the rooms.
 * Each desk/<lang>/rooms.js sets Desk.rooms = [{ id, title, blurb, render(host) }]. */
(function () {
  'use strict';
  var D = window.Desk, R = D.R = {};

  R.shuffle = function (a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; };
  R.pick = function (a) { return a[Math.floor(Math.random() * a.length)]; };
  R.ready = function () { return D.lang && D.lang.ready ? D.lang.ready() : Promise.resolve(); };
  R.chaptersLoaded = function () { return Promise.all(D.course().chapters.map(function (c) { return D.loadChapter(c.id).catch(function () { return null; }); })).then(function (l) { return l.filter(Boolean); }); };
  R.strip = function (s) { return String(s || '').normalize('NFC').replace(/́/g, ''); };

  /* the part of a form that differs from a base form, marked */
  R.hl = function (form, base) {
    form = String(form || ''); base = String(base || '');
    if (form === base) return D.esc(form);
    var a = 0; while (a < form.length && a < base.length && form[a] === base[a]) a++;
    var b = 0; while (b < form.length - a && b < base.length - a && form[form.length - 1 - b] === base[base.length - 1 - b]) b++;
    return D.esc(form.slice(0, a)) + '<mark class="hl">' + D.esc(form.slice(a, form.length - b)) + '</mark>' + D.esc(form.slice(form.length - b));
  };

  R.el = function (tag, cls, text) { return D.el(tag, cls, text); };
  R.section = function (host, title, lead) { var s = D.el('section', 'room'); if (title) s.appendChild(D.el('h2', null, title)); if (lead) s.appendChild(D.el('p', 'muted', lead)); host.appendChild(s); return s; };
  R.seg = function (opts, value, fn) {
    var row = D.el('div', 'seg'), btns = [];
    opts.forEach(function (o) { var b = D.btn(o[1], 'opt'); b.setAttribute('aria-pressed', o[0] === value ? 'true' : 'false'); b.addEventListener('click', function () { btns.forEach(function (x) { x.setAttribute('aria-pressed', 'false'); }); b.setAttribute('aria-pressed', 'true'); fn(o[0]); }); btns.push(b); row.appendChild(b); });
    return row;
  };
  R.select = function (label, opts, value, fn) {
    var w = D.el('label', 'sel'), s = document.createElement('select'); w.appendChild(D.el('span', 'small muted', label));
    opts.forEach(function (o) { var x = document.createElement('option'); x.value = o[0]; x.textContent = o[1]; if (o[0] === value) x.selected = true; s.appendChild(x); });
    s.addEventListener('change', function () { fn(s.value); }); w.appendChild(s); return w;
  };

  /* A table of cells. Each cell: a string (shown), or { x: answer, html: shown html, fill: true } for a cell the learner can fill.
   * spec: { head: [..], rows: [{ label, cells: [...] }], dir }. Returns { node, mode(m), check(), reveal() }. */
  R.table = function (spec) {
    var node = D.el('div', 'rtab'), t = document.createElement('table'), inputs = [], mode = 'show';
    t.className = 't rt';
    if (spec.head) { var hr = document.createElement('tr'); spec.head.forEach(function (h) { hr.appendChild(D.el('th', null, h)); }); t.appendChild(hr); }
    var cells = [];
    spec.rows.forEach(function (r) {
      var ri = 0, tr = document.createElement('tr'); if (r.label != null) tr.appendChild(D.el('th', 'rl', r.label));
      r.cells.forEach(function (c) {
        var td = document.createElement('td'), o = typeof c === 'string' ? { html: D.esc(c), x: c } : c; td.lang = D.lang.bcp; td.dir = D.lang.dir; td.className = 'tx';
        var rec = { td: td, o: o, input: null, fb: null, lab: [r.label, spec.head && spec.head[(r.label != null ? 1 : 0) + ri++]].filter(Boolean).join(', ') }; cells.push(rec); tr.appendChild(td);
      });
      t.appendChild(tr);
    });
    node.appendChild(t);
    function draw() {
      cells.forEach(function (c) {
        D.clear(c.td); c.input = null;
        if (c.o.fill && mode === 'fill') { var i = D.input({ label: 'Your answer' + (c.lab ? ': ' + c.lab : '') }); i.classList.add('cell'); c.input = i; c.td.appendChild(i); c.fb = D.el('div', 'fb small'); c.td.appendChild(c.fb); }
        else { var s = D.el('span'); s.innerHTML = c.o.html != null ? c.o.html : D.esc(c.o.x); c.td.appendChild(s); }
      });
    }
    function check() {
      cells.forEach(function (c) {
        if (!c.input) return; var v = c.input.value;
        if (!v.trim()) { c.input.className = 'field cell'; c.fb.textContent = ''; return; }
        var g = D.grade(v, { x: c.o.x, alts: c.o.alts }); if (g.near && !c.o.alts && D.addedAccent(v, c.o.x)) g = { ok: false };
        var k = g.ok ? 'good' : g.near ? 'near' : 'bad'; c.input.className = 'field cell ' + k; c.fb.className = 'fb small ' + k;
        c.fb.textContent = g.ok ? (g.near ? g.note : 'Right.') : g.near ? D.dot('Almost. ' + (g.note || '')) : 'Not quite.';
      });
    }
    function reveal() {
      cells.forEach(function (c) { if (!c.input) return; c.input.value = c.o.x; c.input.className = 'field cell'; c.fb.className = 'fb small'; c.fb.textContent = ''; });
    }
    draw();
    return { node: node, mode: function (m) { mode = m; draw(); }, check: check, reveal: reveal, fillable: function () { return cells.some(function (c) { return c.o.fill; }); } };
  };
  /* show / fill switch with Check and Show answers, bound to a table object */
  R.tableTools = function (tb) {
    var row = D.el('div', 'row tools'), chk = D.btn('Check', 'btn primary', function () { tb.check(); }), rev = D.btn('Show answers', 'btn ghost', function () { tb.reveal(); });
    var seg = R.seg([['show', 'Read it'], ['fill', 'Fill it in']], 'show', function (m) { tb.mode(m); chk.hidden = rev.hidden = m !== 'fill'; });
    chk.hidden = rev.hidden = true; row.appendChild(seg); row.appendChild(chk); row.appendChild(rev); return row;
  };


  /* ---- marking a typed text to the letter ---- */
  R.bareWord = function (w) { return String(w || '').normalize('NFD').replace(/[̀-ͯ]/g, '').normalize('NFC').toLowerCase().replace(/[’‘`´ʼ]/g, "'").replace(/œ/g, 'oe'); };
  R.sameWord = function (a, b) { return String(a).normalize('NFC').toLowerCase().replace(/[’‘`´ʼ]/g, "'") === String(b).normalize('NFC').toLowerCase().replace(/[’‘`´ʼ]/g, "'"); };
  function dist(a, b) {
    var m = a.length, n = b.length, d = [], i, j; for (i = 0; i <= m; i++) { d[i] = [i]; } for (j = 1; j <= n; j++) d[0][j] = j;
    for (i = 1; i <= m; i++) for (j = 1; j <= n; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    return d[m][n];
  }
  /* tokens: { t: ok | slip | miss | extra, e: expected word, g: given word } */
  R.align = function (given, expected, bare) {
    bare = bare || R.bareWord;
    var G = given.map(bare), E = expected.map(bare), n = G.length, m = E.length, t = [], i, j, out = [];
    for (i = 0; i <= n; i++) { t[i] = []; for (j = 0; j <= m; j++) t[i][j] = 0; }
    for (i = n - 1; i >= 0; i--) for (j = m - 1; j >= 0; j--) t[i][j] = G[i] === E[j] ? t[i + 1][j + 1] + 1 : Math.max(t[i + 1][j], t[i][j + 1]);
    var gi = 0, ej = 0, gapG = [], gapE = [];
    function flush() {
      var a = 0, b = 0;
      while (a < gapG.length || b < gapE.length) {
        if (a < gapG.length && b < gapE.length && dist(bare(gapG[a]), bare(gapE[b])) <= Math.max(2, Math.ceil(gapE[b].length / 2))) { out.push({ t: 'slip', e: gapE[b], g: gapG[a] }); a++; b++; }
        else if (b < gapE.length && (gapE.length - b >= gapG.length - a)) out.push({ t: 'miss', e: gapE[b++] });
        else if (a < gapG.length) out.push({ t: 'extra', g: gapG[a++] });
        else out.push({ t: 'miss', e: gapE[b++] });
      }
      gapG = []; gapE = [];
    }
    while (gi < n || ej < m) {
      if (gi < n && ej < m && G[gi] === E[ej]) { flush(); out.push(R.sameWord(given[gi], expected[ej]) ? { t: 'ok', e: expected[ej] } : { t: 'slip', e: expected[ej], g: given[gi] }); gi++; ej++; }
      else if (gi < n && (ej >= m || t[gi + 1][ej] >= t[gi][ej + 1])) gapG.push(given[gi++]);
      else gapE.push(expected[ej++]);
    }
    flush(); return out;
  };
  R.alignHtml = function (tokens) {
    return tokens.map(function (k) {
      if (k.t === 'ok') return D.esc(k.e);
      if (k.t === 'slip') return '<span class="acc" title="You wrote ' + D.esc(k.g) + '">' + R.hl(k.e, k.g) + '</span> <span class="small muted">(you wrote ' + D.esc(k.g) + ')</span>';
      if (k.t === 'miss') return '<span class="acc miss">' + D.esc(k.e) + '</span> <span class="small muted">(missing)</span>';
      return '<del>' + D.esc(k.g) + '</del>';
    }).join(' ');
  };
  /* say a line: a recording if there is one, else the browser voice */
  R.speak = function (x) {
    if (D.hasAudio(x)) return D.say(x);
    try { if (window.speechSynthesis) { speechSynthesis.cancel(); var u = new SpeechSynthesisUtterance(x); u.lang = D.lang.bcp; speechSynthesis.speak(u); return Promise.resolve(true); } } catch (e) { /* no voice */ }
    D.toast('There is no recording for this line.'); return Promise.resolve(false);
  };
  R.chapterSelect = function (label, value, fn, filter) {
    var list = D.course().chapters.filter(filter || function () { return true; });
    return R.select(label, list.map(function (c) { return [c.id, c.band + ' ' + c.n + ': ' + c.title]; }), value, fn);
  };

  /* ---- the screen: Extra practice. #/practice, #/practice/<room>; the old #/workbench still works ---- */
  D.screen('workbench', function (host, a) { location.replace('#/practice' + (a && a.id ? '/' + encodeURIComponent(a.id) : '')); });
  /* pages every language has, built from the course itself: all the listening, all the speaking, unit by unit, with what is done */
  function listRoom(parts) {
    return function (host) {
      var any = 0, bands = [];
      D.units().forEach(function (c) { if (bands.indexOf(c.band) < 0) bands.push(c.band); });
      bands.forEach(function (b) {
        var rows = []; D.units(b).forEach(function (c) { var st = D.steps(c.id).filter(function (s) { return parts.indexOf(s.part) >= 0; }); if (st.length) rows.push([c, st]); });
        if (!rows.length) return; any++;
        var all = rows.reduce(function (n, r) { return n + r[1].length; }, 0), dn = rows.reduce(function (n, r) { return n + r[1].filter(function (s) { return D.stepState(r[0].id, s) === 'done'; }).length; }, 0);
        var sec = D.el('section', 'room'), h = D.el('h2', null, D.levelName(b) + ' '); h.appendChild(D.el('span', 'cnt' + (dn === all ? ' all' : ''), dn + ' of ' + all)); sec.appendChild(h);
        var ul = D.el('ul', 'steps');
        rows.forEach(function (r) { r[1].forEach(function (s) {
          var state = D.stepState(r[0].id, s), li = D.el('li', 'step ' + state), x = D.el('a'); x.href = D.stepHash(r[0].id, s);
          var t = D.el('span', state === 'done' ? 'tick' : state === 'half' ? 'halftick' : 'notick', state === 'done' ? '\u2713' : state === 'half' ? '\u25D0' : ''); t.setAttribute('aria-label', state === 'done' ? 'done' : state === 'half' ? 'started, not finished' : 'not done');
          x.appendChild(t); x.appendChild(D.el('span', 'no', String(r[0].n))); var n = D.el('span'); n.appendChild(D.el('span', 'kindtag', D.partName(s.part, r[0]))); n.appendChild(document.createTextNode(s.title)); n.appendChild(D.el('span', 'small muted', '  ' + r[0].title)); x.appendChild(n); li.appendChild(x); ul.appendChild(li);
        }); });
        sec.appendChild(ul); host.appendChild(sec);
      });
      if (!any) host.appendChild(D.el('p', 'muted', 'There is none in this course yet.'));
    };
  }
  function hasPart(p) { return D.course().chapters.some(function (c) { return (c.steps || []).some(function (s) { return s[0] === p; }); }); }
  D.courseRooms = function () {
    var out = [];
    if (hasPart('hear') || hasPart('listen')) out.push({ id: 'listening', title: 'All the listening', blurb: hasPart('hear') ? 'Every listening piece and every dictation of the course, unit by unit, with a tick where you have done it.' : 'Every dictation of the course, unit by unit, with a tick where you have done it.', kw: ['listening', 'listening practice', 'listening pieces', 'audio', 'dictation', 'hear', 'comprehension', 'interviews', 'messages', 'news'], render: listRoom(['hear', 'listen']) });
    if (hasPart('talk')) out.push({ id: 'speaking', title: 'All the speaking', blurb: 'Every speaking page of the course, unit by unit, with a tick where you have done it.', kw: ['speaking', 'speaking practice', 'talk', 'say', 'oral', 'conversation'], render: listRoom(['talk']) });
    return out;
  };
  D.screen('practice', function (host, a) {
    var rooms = (D.rooms || []).concat(D.courseRooms());
    if (!rooms.length) { host.appendChild(D.el('h1', null, 'Extra practice')); host.appendChild(D.el('p', 'muted', 'There is no extra practice for this language yet.')); return; }
    var room = a && a.id ? rooms.filter(function (r) { return r.id === a.id; })[0] : null;
    if (!room) {
      host.appendChild(D.el('h1', null, 'Extra practice'));
      host.appendChild(D.el('p', 'lead', 'Places where you work a pattern out yourself, then check it. You can leave at any time and come back.'));
      var g = D.el('div', 'chgrid');
      rooms.forEach(function (r) { var c = D.el('a', 'chcard room-card'); c.href = '#/practice/' + encodeURIComponent(r.id); c.appendChild(D.el('b', null, r.title)); c.appendChild(D.el('span', 'muted small', r.blurb)); g.appendChild(c); });
      [['#/mywork/mistakes', 'Your mistakes', 'The answers you got wrong, with the right ones, to try again.'], ['#/verbs', 'Verb tables to fill in', 'Pick a verb and a tense, then write the forms yourself.'], ['#/lessons', 'Unit tests', 'Every unit ends with a test. Open a unit and take it whenever you like.']].forEach(function (x) { if (x[0] === '#/verbs' && !D.lang.conj) return; var c = D.el('a', 'chcard room-card'); c.href = x[0]; c.appendChild(D.el('b', null, x[1])); c.appendChild(D.el('span', 'muted small', x[2])); g.appendChild(c); });
      host.appendChild(g); return;
    }
    host.classList.add('wide');
    var back = D.el('a', 'small', 'All extra practice'); back.href = '#/practice'; host.appendChild(back);
    host.appendChild(D.el('h1', null, room.title)); host.appendChild(D.el('p', 'muted', room.blurb));
    if ((room.pages || []).length && D.gram) { var gl = D.el('p', 'small roomgram'); host.appendChild(gl); D.gram.load().then(function () { var ix = D.gram.index(), n = 0, ps = room.pages.filter(function (id) { return ix.byId[id]; }); if (ps.length > 3) { var gd = D.el('details', 'small roomgram'); gd.appendChild(D.el('summary', null, 'In the grammar book: ' + ps.length + ' pages')); gl.parentNode.replaceChild(gd, gl); gl = D.el('p'); gd.appendChild(gl); } ps.forEach(function (id) { var pg = ix.byId[id]; if (n++) gl.appendChild(document.createTextNode(' \u00B7 ')); else if (ps.length <= 3) gl.appendChild(document.createTextNode('In the grammar book: ')); var x = D.el('a', null, pg.title); x.href = '#/grammar/' + encodeURIComponent(pg.id); gl.appendChild(x); }); }); }
    var body = D.el('div', 'roombody'); host.appendChild(body);
    var p = null; try { p = room.render(body); } catch (e) { console.error(e); body.appendChild(D.el('p', 'muted', 'This did not open: ' + e.message)); }
    if (p && p.catch) p.catch(function (e) { console.error(e); D.clear(body); body.appendChild(D.el('p', 'muted', 'This could not load its data: ' + (e && e.message || e))); });
  });
})();
