/* DESK level check: #/check/<level>. About 30 questions drawn from all the units of a level (typed, gap, choice, and listening where it is voiced),
 * from test questions that the lessons do not ask word for word, another draw each time. The result says where to start.
 * Nothing is ticked, no mistake is kept, and the place moves only when the learner presses the button. Load after review.js. */
(function () {
  'use strict';
  var D = window.Desk, WANT = { hear: 5, choose: 6, gap: 10, type: 9 }, ALL = 30, PASS = 0.75;

  function norm(s) { return String(D.lang.fold(String(s == null ? '' : s))).replace(/\([^()]*\)/g, ' ').replace(/[^\p{L}\p{M}\p{N}]+/gu, ' ').replace(/\s+/g, ' ').trim(); }
  function filled(it) { return norm(String(it.q || '').replace(/_{2,}/, it.x || '')); }
  /* what a question asks, in a form that is the same wherever it is asked */
  function sense(kind, it) { if (kind === 'gap') return filled(it); if (kind === 'choose') return norm((it.x || '') + ' ' + (it.q || '')) + '|' + norm((it.options || [])[it.answer]); return norm(it.x); }
  /* the questions of one unit that are not asked in its lessons */
  function pool(c) {
    var seen = Object.create(null), out = { choose: [], gap: [], type: [], line: [] };
    (c.lessons || []).forEach(function (L) { (L.sets || []).forEach(function (s) { (s.items || []).forEach(function (it) { if (it && (it.x || it.q)) seen[sense(s.kind, it)] = 1; }); }); });
    function add(list, kind, it, lesson) { var k = sense(kind, it); if (!k || seen[k]) return; seen[k] = 1; list.push({ kind: kind, item: it, ch: c.id, k: D.hash(c.id + k), lesson: lesson }); }
    (c.test || []).forEach(function (it) { var k = it.kind || 'choose'; if (k === 'choose' || k === 'gap') add(out[k], k, it, it.lesson); else if (D.canMix(k)) add(out.type, k, it, it.lesson); });
    (c.translate || []).forEach(function (t) { (t.lines || []).forEach(function (l) { var n = String(l.x).split(/\s+/).length; if (n >= 3 && n <= 10 && l.en) add(out.line, 'type', { en: l.en, x: l.x, alts: l.alts, tr: l.tr }); }); });
    return out;
  }
  function mix(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  /* n questions, the units in turn (the one with fewest so far first), those not seen in the last draws before the others */
  function take(list, n, count, old) {
    var out = [], left = mix(list).sort(function (a, b) { return (old[a.k] ? 1 : 0) - (old[b.k] ? 1 : 0); });
    while (out.length < n && left.length) { var best = 0; left.forEach(function (x, i) { var p = left[best], a = (old[x.k] ? 100 : 0) + (count[x.ch] || 0), b = (old[p.k] ? 100 : 0) + (count[p.ch] || 0); if (a < b) best = i; }); var q = left.splice(best, 1)[0]; count[q.ch] = (count[q.ch] || 0) + 1; out.push(q); }
    return out;
  }
  function flat(it) { var o = []; (it.paras || []).forEach(function (p) { p.forEach(function (s) { o.push(s); }); }); return o; }
  /* draw(chapters, seenBefore) -> { hear: {ch, id} or null, items: [{kind, item, ch, lesson, k}] } */
  function draw(chs, old) {
    var ps = chs.map(pool), count = {}, all = function (k) { return ps.reduce(function (a, p) { return a.concat(p[k]); }, []); }, hp = [];
    chs.forEach(function (c) { (c.hear || []).forEach(function (h) { var qs = (h.questions || []).filter(function (q) { return q.options; }), s = flat(h); if (qs.length >= 3 && s.length && s.every(function (x) { return D.hasAudio(x.x); })) hp.push({ ch: c.id, id: h.id, k: 'h' + c.id + h.id, n: Math.min(WANT.hear, qs.length) }); }); });
    /* questions that ask for more than a form (rewrite it, put it right, a gap in a text) come first, where a level has them */
    function some(k, n) { var f = take(all(k).filter(function (q) { return q.item.from; }), n, count, old), have = {}; f.forEach(function (q) { have[q.k] = 1; }); return f.concat(take(all(k).filter(function (q) { return !have[q.k] && !(f.length && q.item.from); }), WANT[k] - f.length, count, old)); }
    var h = hp.length ? mix(hp).sort(function (a, b) { return (old[a.k] ? 1 : 0) - (old[b.k] ? 1 : 0); })[0] : null, choose = take(all('choose'), WANT.choose, count, old), gap = some('gap', 3), type = some('type', 6);
    var need = ALL - (h ? h.n : 0), n = function () { return choose.length + gap.length + type.length; };
    if (type.length < WANT.type) type = type.concat(take(all('line'), WANT.type - type.length, count, old));
    function fill(list, from) { if (n() >= need) return list; var have = {}; list.forEach(function (x) { have[x.k] = 1; }); return list.concat(take(from.filter(function (x) { return !have[x.k]; }), need - n(), count, old)); }
    gap = fill(gap, all('gap')); type = fill(type, all('type').concat(all('line'))); choose = fill(choose, all('choose'));
    return { hear: h, items: choose.concat(gap, type) };
  }
  /* where to start: for every possible first unit, how likely the answers are for someone who knows the units before it (right 85 times in 100)
     and not those from it on (45 in 100 of what can be guessed, 15 of what is written). The likeliest one. Listening comes from one unit only, so it has no say. */
  function weakUnit(units, rows) {
    var ids = units.map(function (u) { return u.id; }), best = 0, top = -Infinity;
    var rs = rows.filter(function (r) { return !r.hear && ids.indexOf(r.unit) >= 0; }).map(function (r) { return { u: ids.indexOf(r.unit), ok: r.ok, p: r.kind === 'choose' ? 0.45 : 0.15 }; });
    units.forEach(function (u, i) {
      var s = rs.reduce(function (t, r) { var p = r.u < i ? 0.85 : r.p; return t + Math.log(r.ok ? p : 1 - p); }, 0);
      if (s > top + 1e-9) { top = s; best = i; }
    });
    return units[best];
  }
  /* where to start: under two thirds right, the first unit with two questions or more of which half or more are missed, where that comes before the likeliest place.
     A unit with one question never decides alone. Listening has no say. */
  function startUnit(units, rows) {
    var w = weakUnit(units, rows), ids = units.map(function (u) { return u.id; }), rs = rows.filter(function (r) { return !r.hear; }), ok = rs.filter(function (r) { return r.ok; }).length, by = {};
    if (!rs.length || ok * 3 >= rs.length * 2) return w;
    rs.forEach(function (r) { var z = by[r.unit] = by[r.unit] || { n: 0, ok: 0 }; z.n++; if (r.ok) z.ok++; });
    for (var i = 0; i < ids.indexOf(w.id); i++) { var z = by[ids[i]]; if (z && z.n >= 2 && z.ok * 2 <= z.n) return units[i]; }
    return w;
  }
  D.levelCheck = { pool: pool, draw: draw, weakUnit: weakUnit, startUnit: startUnit, sense: sense };

  function bands() { var out = []; D.units().forEach(function (c) { if (out.indexOf(c.band) < 0) out.push(c.band); }); return out; }
  D.screen('check', function (host, a) {
    var bs = bands(), b = bs.indexOf(a.id) >= 0 ? a.id : bs[0], at = location.hash, key = 'lc/' + b, body = D.el('div'), un = D.units(b).filter(function (c) { return !c.optional; });
    host.appendChild(D.el('h1', null, 'Level check: ' + D.levelName(b)));
    if (bs.length > 1) { var ch = D.el('div', 'chipsbar'); bs.forEach(function (x) { var l = D.el('a', 'chip2', x); l.href = '#/check/' + x; if (x === b) l.setAttribute('aria-current', 'page'); ch.appendChild(l); }); host.appendChild(ch); }
    host.appendChild(body); body.appendChild(D.el('p', 'muted', 'Opening the units of this level'));
    Promise.all(un.map(function (c) { return D.loadChapter(c.id).catch(function () { return null; }); })).then(function (chs) {
      if (location.hash !== at || !body.isConnected) return; chs = chs.filter(Boolean);
      var kept = D.get('ans', {})[key + '/set']; if (kept && kept.items && kept.items.length) show(kept); else fresh(false);
      function fresh(focus) {
        var ans = D.get('ans', {}), old = ans[key + '/seen'] || {}, d = draw(chs, old), seen = Object.assign({}, old);
        d.items.concat(d.hear ? [d.hear] : []).forEach(function (q) { seen[q.k] = 1; }); if (d.items.some(function (q) { return old[q.k]; })) { seen = {}; d.items.forEach(function (q) { seen[q.k] = 1; }); }
        D.update('ans', {}, function (o) { ['q/choose', 'q/gap', 'q/type', 'h'].forEach(function (z) { delete o[key + '/' + z]; }); delete o[key + '/done']; o[key + '/seen'] = seen; o[key + '/set'] = d; }); show(d, focus);
      }
      function show(d, focus) {
        D.clear(body); var insts = [], rows0 = [], items = d.items.filter(function (q) { return D.courseChapter(q.ch); });
        var hc = d.hear && chs.filter(function (c) { return c.id === d.hear.ch; })[0], hp = hc && (hc.hear || []).filter(function (x) { return x.id === d.hear.id; })[0], total = items.length + (hp ? d.hear.n : 0);
        body.appendChild(D.el('p', 'lead', total + ' questions from all the units of this level. Answer what you can, leave the rest, and check at the end. The result says where to start.'));
        body.appendChild(D.el('p', 'muted', 'Nothing is ticked by it, and you can take it as often as you like: the questions change.'));
        function rowsAll() { return insts.reduce(function (o, x) { return o.concat(x.rows()); }, []); }
        var o = { test: true, noErr: true };
        ['choose', 'gap', 'type'].forEach(function (g) {
          var list = items.filter(function (q) { return g === 'type' ? q.kind !== 'choose' && q.kind !== 'gap' : q.kind === g; }); if (!list.length) return;
          var one = list.every(function (q) { return q.kind === g && !q.item.label; }), inst = D.setInst({ id: 'check' }, one ? { kind: g, title: { choose: 'Choose the right one', gap: 'Fill the gap', type: 'Say it in ' + D.lang.name }[g], items: list.map(function (q) { return q.item; }) } : { kind: 'mixed', title: 'Write it', items: list }, key + '/q/' + g, o);
          insts.push({ inst: inst, rows: function () { return inst.st.map(function (s, i) { return { ok: s.s === 'ok', kind: list[i].kind, unit: list[i].ch, c: D.courseChapter(list[i].ch), lesson: list[i].lesson, why: list[i].item.why || '', given: !inst.units[i].empty() }; }); } }); body.appendChild(inst.node);
        });
        if (hp) {
          var sec = D.el('section', 'set'), run = null, s = flat(hp), st = D.el('span', 'muted small'), pb = D.btn('Play', 'btn primary', function () { if (run) { var r = run; run = null; r.stop(); pb.textContent = 'Play'; st.textContent = ''; return; } pb.textContent = 'Stop'; var mine = D.playAll(s, function (x) { if (run !== mine && run) return; if (x) st.textContent = 'Line ' + (s.indexOf(x) + 1) + ' of ' + s.length; else { run = null; pb.textContent = 'Play'; st.textContent = ''; } }); run = mine; }), rr = D.el('div', 'row');
          sec.appendChild(D.el('h3', null, 'Listen')); sec.appendChild(D.el('p', 'muted small', 'Play it as often as you like, then answer the questions below.')); rr.appendChild(pb); rr.appendChild(st); sec.appendChild(rr); body.appendChild(sec);
          var hi = D.setInst({ id: 'check' }, { kind: 'hear', title: 'Questions on what you heard', items: hp.questions.filter(function (q) { return q.options; }).slice(0, d.hear.n) }, key + '/h', o); body.appendChild(hi.node);
          insts.push({ inst: hi, rows: function () { return hi.st.map(function (x, i) { return { ok: x.s === 'ok', unit: hc.id, c: D.courseChapter(hc.id), hear: 1, why: '', given: !hi.units[i].empty() }; }); } });
        }
        var res = D.el('div', 'testres'), bar = D.el('div', 'row'), ck = D.btn('Check my answers', 'btn primary', finish); body.appendChild(res); bar.appendChild(ck); body.appendChild(bar);
        function finish() { insts.forEach(function (x) { x.inst.check(); }); D.update('ans', {}, function (o2) { o2[key + '/done'] = D.now(); }); result(true); }
        function result(now) {
          ck.remove(); D.clear(res); var rows = rowsAll(), ok = rows.filter(function (r) { return r.ok; }).length, given = rows.filter(function (r) { return r.given; }).length, nb = bs[bs.indexOf(b) + 1], pb2 = bs[bs.indexOf(b) - 1], h = D.el('h2', null, 'Where to start'), r = D.el('div', 'row'), u;
          res.appendChild(h); res.appendChild(D.el('p', 'lead', ok + ' of ' + rows.length + ' right.')); var hr = rows.filter(function (x) { return x.hear; }); if (hr.length) res.appendChild(D.el('p', null, 'Listening: ' + hr.filter(function (x) { return x.ok; }).length + ' of ' + hr.length + '.'));
          function start(c, cls) { r.appendChild(D.btn('Start at ' + c.band + ' ' + D.unitName(c), cls || 'btn primary', function () { D.startAt(c.id); D.go('#/'); })); }
          if (ok >= rows.length * PASS) {
            u = nb && D.units(nb).filter(function (c) { return !c.optional; })[0];
            res.appendChild(D.el('p', null, u ? 'You know most of ' + b + '. Start with ' + D.levelName(nb) + ', or take its check first.' : 'You know most of this level, which is the last one here. Open any lesson you like.')); if (u) { start(u); var l1 = D.el('a', 'btn', 'Take the ' + nb + ' check'); l1.href = '#/check/' + nb; r.appendChild(l1); }
          } else {
            var plainRows = rows.filter(function (x) { return !x.hear; }), low = pb2 && plainRows.filter(function (x) { return x.ok; }).length * 3 < plainRows.length;
            u = given ? startUnit(un, rows) : un[0]; low = low && u === un[0];
            res.appendChild(D.el('p', null, u === un[0] ? (low ? 'This level is early for you. Take the check of the level below first.' : 'Start with the first unit of this level.') : 'From ' + D.unitName(u) + ', ' + u.title + ', on you missed more. Start there.')); if (low) { var l2 = D.el('a', 'btn primary', 'Take the ' + pb2 + ' check'); l2.href = '#/check/' + pb2; r.appendChild(l2); } start(u, low ? 'btn' : ''); if (u !== un[0]) start(un[0], 'btn');
          }
          res.appendChild(r);
          var by = {}; rows.forEach(function (x) { if (x.hear) return; var z = by[x.unit] = by[x.unit] || { n: 0, ok: 0 }; z.n++; if (x.ok) z.ok++; });
          res.appendChild(D.el('h3', null, 'Unit by unit')); var ul = D.el('ul', 'lookagain'); un.forEach(function (c) { var z = by[c.id]; if (!z) return; var li = D.el('li'), x = D.el('a', null, D.unitName(c) + ', ' + c.title); x.href = '#/ch/' + c.id; li.appendChild(x); li.appendChild(D.el('span', 'muted', ': ' + z.ok + ' of ' + z.n + ' right')); ul.appendChild(li); }); res.appendChild(ul);
          bar.appendChild(D.btn('Take another draw', 'btn', function () { fresh(true); window.scrollTo(0, 0); }));
          if (now) { h.tabIndex = -1; h.focus({ preventScroll: true }); h.scrollIntoView({ block: 'start' }); }
        }
        if (D.get('ans', {})[key + '/done']) result(false);
        if (focus) window.scrollTo(0, 0);
      }
    });
  });
})();
