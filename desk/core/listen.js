/* DESK listen: whole listen, then dictation line by line. Contract: docs/desktop/SPEC.md */
(function () {
  'use strict';
  var D = window.Desk;

  /* alignment of two arrays: ops {t:'=',i,j} {t:'-',i} {t:'+',j} */
  function align(a, b, eq) {
    var n = a.length, m = b.length, t = [], i, j;
    for (i = 0; i <= n; i++) { t[i] = []; for (j = 0; j <= m; j++) t[i][j] = 0; }
    for (i = n - 1; i >= 0; i--) for (j = m - 1; j >= 0; j--) t[i][j] = eq(a[i], b[j]) ? t[i + 1][j + 1] + 1 : Math.max(t[i + 1][j], t[i][j + 1]);
    var ops = []; i = 0; j = 0;
    while (i < n || j < m) {
      if (i < n && j < m && eq(a[i], b[j])) { ops.push({ t: '=', i: i++, j: j++ }); }
      else if (i < n && (j >= m || t[i + 1][j] >= t[i][j + 1])) ops.push({ t: '-', i: i++ });
      else ops.push({ t: '+', j: j++ });
    }
    return ops;
  }
  function letters(g, x) {
    var a = Array.from(g), b = Array.from(x), out = '';
    align(a, b, function (p, q) { return p === q; }).forEach(function (o) {
      if (o.t === '=') out += D.esc(a[o.i]); else if (o.t === '-') out += '<del>' + D.esc(a[o.i]) + '</del>'; else out += '<ins>' + D.esc(b[o.j]) + '</ins>';
    });
    return out;
  }
  /* word by word; words that are the same but for accents or a slip are marked letter by letter */
  function letterDiff(given, x) {
    var a = String(given || '').trim().split(/\s+/).filter(Boolean), b = String(x || '').trim().split(/\s+/).filter(Boolean), f = D.lang.fold;
    var ops = align(a, b, function (p, q) { return f(p) === f(q); }), out = [], k = 0;
    while (k < ops.length) {
      var o = ops[k];
      if (o.t === '=') out.push(a[o.i] === b[o.j] ? D.esc(b[o.j]) : letters(a[o.i], b[o.j]));
      else if (o.t === '-' && ops[k + 1] && ops[k + 1].t === '+') { out.push(letters(a[o.i], b[ops[k + 1].j])); k++; }
      else if (o.t === '-') out.push('<del>' + D.esc(a[o.i]) + '</del>');
      else out.push('<ins>' + D.esc(b[o.j]) + '</ins>');
      k++;
    }
    return '<span lang="' + D.lang.bcp + '" dir="' + D.lang.dir + '">' + out.join(' ') + '</span>';
  }

  D.screen('part:listen', function (host, args) {
    var c = args.ch, it = args.item;
    if (!it) { host.appendChild(D.el('p', 'muted', 'Nothing here yet.')); return; }
    var lines = it.lines || [], ref = c.id + '/listen/' + it.id, key = 'ls/' + ref;
    var st = D.get('ans', {})[key] || { i: 0, got: [], mode: null };
    function save() { D.update('ans', {}, function (a) { a[key] = st; }); }
    var hasAny = lines.some(function (l) { return D.hasAudio(l.x); });
    var memory = !hasAny && st.mode === 'memory';

    host.appendChild(D.el('span', 'tag', c.band + ' · ' + c.n));
    host.appendChild(D.el('h1', null, it.title || 'Dictation'));
    var card1 = D.el('div', 'set'), card2 = D.el('div', 'set'), foot = D.el('div');

    if (!hasAny && !memory) {
      card1.appendChild(D.el('h3', null, 'No recordings for this exercise'));
      card1.appendChild(D.el('p', null, 'There is no audio for these sentences yet, so there is nothing to listen to. You can still practise the same sentences by reading, covering and writing from memory.'));
      card1.appendChild(D.btn('Read, cover, write from memory', 'btn primary', function () { st.mode = 'memory'; save(); D.reroute(); }));
      host.appendChild(card1); host.appendChild(D.footer(c, 'listen', it.id)); return;
    }

    /* 1: whole */
    if (hasAny) {
      card1.appendChild(D.el('h3', null, '1. Listen to the whole thing'));
      card1.appendChild(D.el('p', 'muted', 'The text is hidden. Listen once or twice and follow the sense, then write it down line by line.'));
      var player = null, bAll = D.btn('Play it all', 'btn', function () { run(1, bAll); }), bSl = D.btn('Slow', 'btn', function () { run(0.8, bSl); }), cur = 0, status = D.el('span', 'muted small');
      status.setAttribute('aria-live', 'polite');
      function setLabels() { bAll.textContent = cur === 1 ? 'Stop' : 'Play it all'; bSl.textContent = cur === 0.8 ? 'Stop' : 'Slow'; if (!cur) status.textContent = ''; }
      function stop() { var p = player; player = null; cur = 0; if (p) p.stop(); setLabels(); }
      function run(rate) {
        if (cur === rate) { stop(); return; }
        stop(); cur = rate; setLabels();
        var mine = D.playAll(lines, function (s) { if (s) status.textContent = 'Line ' + (lines.indexOf(s) + 1) + ' of ' + lines.length; else if (player === mine) { player = null; cur = 0; setLabels(); } }, rate);
        player = mine;
      }
      var r1 = D.el('div', 'row'); r1.appendChild(bAll); r1.appendChild(bSl); r1.appendChild(status); card1.appendChild(r1); host.appendChild(card1);
    }

    /* 2: line by line */
    host.appendChild(card2); host.appendChild(foot);
    var timer = 0;
    function draw() {
      clearTimeout(timer); D.clear(card2); D.clear(foot);
      var i = st.i, n = lines.length;
      if (i >= n) return finish();
      var line = lines[i], got = st.got[i];
      card2.appendChild(D.el('h3', null, (hasAny ? '2. ' : '') + 'Line ' + (i + 1) + ' of ' + n));
      var bar = D.el('div', 'bar'); var bi = D.el('i'); bi.style.width = Math.round(i / n * 100) + '%'; bar.appendChild(bi); bar.style.marginBottom = '14px'; card2.appendChild(bar);
      var tools = D.el('div', 'tools'), played = false;
      if (memory) {
        var show = D.el('div', 'reading'); show.style.minHeight = '2.6em'; show.setAttribute('aria-live', 'polite');
        var bShow = D.btn('Show the sentence for a few seconds', 'btn', function () {
          D.clear(show); show.appendChild(D.target(line.x)); bShow.disabled = true;
          timer = setTimeout(function () { D.clear(show); bShow.disabled = false; bShow.textContent = 'Show it again'; }, 4500);
        });
        tools.appendChild(bShow); card2.appendChild(tools); card2.appendChild(show);
      } else {
        var ok = D.hasAudio(line.x);
        var bPlay = D.btn('Play', 'btn', function () { played = true; bPlay.textContent = 'Replay'; D.say(line); }), bSlow = D.btn('Slow', 'btn', function () { D.say(line, 0.8); });
        bPlay.disabled = bSlow.disabled = !ok; tools.appendChild(bPlay); tools.appendChild(bSlow);
        if (!ok) tools.appendChild(D.el('span', 'muted small', 'No recording for this line.'));
        card2.appendChild(tools);
      }
      var f = D.input({ label: 'Write line ' + (i + 1), value: got ? got.given : '' }), fb = D.el('div', 'fb'), en = D.el('div', 'muted'), tried = !!got;
      fb.setAttribute('aria-live', 'polite'); card2.appendChild(f); card2.appendChild(fb);
      var row = D.el('div', 'row'); row.style.marginTop = '10px';
      var bCheck = D.btn('Check', 'btn primary', check), bEn = D.btn('Show English', 'btn', function () { en.hidden = !en.hidden; bEn.textContent = en.hidden ? 'Show English' : 'Hide English'; });
      var bNext = D.btn(i === n - 1 ? 'Finish' : 'Next line', 'btn', function () { if (!st.got[i]) { st.got[i] = { given: f.value, ok: false, skipped: true }; } st.i = i + 1; save(); draw(); });
      var bPrev = D.btn('Previous', 'btn ghost', function () { st.i = i - 1; save(); draw(); });
      if (i > 0) row.appendChild(bPrev);
      row.appendChild(bCheck);
      if (line.en) { en.textContent = line.en; en.hidden = true; row.appendChild(bEn); }
      row.appendChild(bNext); card2.appendChild(row); if (line.en) card2.appendChild(en);
      f.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); check(); } });
      function check() {
        var g = D.grade(f.value, { x: line.x, tr: line.tr }); if (!f.value.trim()) { fb.className = 'fb'; fb.textContent = 'Write what you heard first.'; return; }
        var prev = st.got[i], rec = { given: f.value, ok: g.ok, err: !!(prev && prev.err) };
        if (!g.ok && !rec.err) { rec.err = true; D.error({ ref: ref, q: 'Dictation, line ' + (i + 1), x: line.x, given: f.value, rule: '' }); }
        st.got[i] = rec; tried = true; save();
        f.classList.toggle('good', g.ok); f.classList.toggle('bad', !g.ok);
        fb.className = 'fb ' + (g.ok ? 'good' : 'bad');
        if (g.ok && !g.near) { fb.textContent = 'Right.'; }
        else { fb.textContent = g.ok ? 'Right, but look at the letters marked. ' : 'Not quite. Green letters are missing, red ones are extra. '; fb.appendChild(D.html('span', null, letterDiff(f.value, line.x))); if (g.note) fb.appendChild(D.el('div', 'small', g.note)); }
        if (line.en) { en.hidden = false; bEn.textContent = 'Hide English'; }
        if (line.tr) { var tr = D.el('div', 'tr', line.tr); fb.appendChild(tr); }
      }
      if (got && got.given && !got.skipped) { check(); }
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
      foot.appendChild(D.footer(c, 'listen', it.id));
    }
    draw();
  });
})();
