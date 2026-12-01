/* DESK Dutch workbench rooms: Zinsbouw, Scheidbare werkwoorden */
(function () {
  'use strict';
  var D = window.Desk, R = D.R;
  var SUBJ = { ik: 1, jij: 1, je: 1, u: 1, hij: 1, zij: 1, ze: 1, het: 1, wij: 1, we: 1, jullie: 1 };
  var FRONT = 'vandaag morgen nu thuis hier daar dan gisteren altijd vaak soms straks misschien later eerst daarna meestal vanavond vanmorgen vanmiddag eindelijk toen'.split(' ');
  var idx = null;
  function index() {
    if (idx) return idx;
    idx = { fin: {}, part: {}, sep: {} };
    (window.NL_VERBS || []).forEach(function (v) {
      if (!v.f) return;
      var o = v.f.ott || {}; Object.keys(o).forEach(function (k) { if (o[k]) idx.fin[o[k]] = v; });
      if (v.f.ovt) { idx.fin[v.f.ovt.sg] = v; idx.fin[v.f.ovt.pl] = v; }
      if (v.f.vd) idx.part[v.f.vd] = v; if (v.f.inf) idx.part[v.f.inf] = v;
      if (v.sep) idx.sep[v.sep] = 1;
    });
    return idx;
  }

  /* split a simple sentence into the slot frame, or null */
  function frame(x) {
    if (/[,;:?!]/.test(x.replace(/[.]$/, ''))) return null;
    var tk = x.replace(/[.]$/, '').split(/\s+/); if (tk.length < 3 || tk.length > 9) return null;
    var ix = index(), s = tk[0].toLowerCase(), f = tk[1].toLowerCase();
    if (!SUBJ[s] || !ix.fin[f]) return null;
    var v = ix.fin[f], rest = tk.slice(2), last = [];
    if (rest.length && v.sep && rest[rest.length - 1].toLowerCase() === v.sep) last.unshift(rest.pop());
    else {
      var guard = 0;
      while (rest.length > 1 && guard++ < 2 && ix.part[rest[rest.length - 1].toLowerCase()] && !/^(is|zijn)$/.test(rest[rest.length - 1])) {
        last.unshift(rest.pop()); if (rest.length && rest[rest.length - 1].toLowerCase() === 'te') last.unshift(rest.pop());
      }
    }
    if (!rest.length && !last.length) return null;
    var fr = { first: [tk[0]], verb: [tk[1]], middle: rest, last: last, tail: /[.]$/.test(x) ? '.' : '' };
    return fr;
  }
  function inverted(fr) {
    var mid = fr.middle.map(function (w) { return w.toLowerCase(); }), at = -1;
    mid.forEach(function (w, i) { if (at < 0 && FRONT.indexOf(w) >= 0) at = i; });
    if (at < 0) return null;
    var adv = fr.middle[at], m2 = fr.middle.slice(0, at).concat(fr.middle.slice(at + 1));
    return { first: [adv.charAt(0).toUpperCase() + adv.slice(1)], verb: fr.verb, middle: [fr.first[0].toLowerCase()].concat(m2), last: fr.last, tail: fr.tail, adv: adv };
  }
  function sentencesOf(c) {
    var out = [];
    function add(x, en) { if (x && !out.some(function (o) { return o.x === x; })) out.push({ x: x, en: en || '' }); }
    (c.texts || []).concat(c.story || []).forEach(function (t) { (t.paras || []).forEach(function (p) { p.forEach(function (s) { add(s.x, s.en); }); }); });
    (c.dictation || []).concat(c.translate || []).forEach(function (d) { (d.lines || []).forEach(function (s) { add(s.x, s.en); }); });
    (c.back || []).forEach(function (b) { (b.sents || []).forEach(function (s) { add(s.x, s.en); }); });
    return out;
  }

  function zinsbouw(host) {
    var chId = null, pool = [], cur = null, step = 1;
    return R.ready().then(function () {
      var first = D.course().chapters[0]; chId = first && first.id;
      var bar = D.el('div', 'kit'); host.appendChild(bar);
      var body = D.el('div'); host.appendChild(body);
      bar.appendChild(R.chapterSelect('Sentences from', chId, function (v) { chId = v; load(); }));
      bar.appendChild(D.btn('Another sentence', 'btn', function () { next(); }));
      function load() {
        D.clear(body); body.appendChild(D.el('p', 'muted', 'Opening the chapter'));
        D.loadChapter(chId).then(function (c) {
          pool = []; sentencesOf(c).forEach(function (s) { var f = frame(s.x); if (f) pool.push({ x: s.x, en: s.en, f: f, inv: inverted(f) }); });
          next();
        });
      }
      function next() {
        if (!pool.length) { D.clear(body); body.appendChild(D.el('p', 'muted', 'This chapter has no simple sentences to rebuild yet. Try a later one.')); return; }
        var withInv = pool.filter(function (p) { return p.inv; }), cand = withInv.length && Math.random() < 0.8 ? withInv : pool;
        var s = R.pick(cand.filter(function (p) { return p !== cur; }).concat(cand.length === 1 ? cand : []));
        cur = s || cand[0]; step = 1; draw();
      }
      function draw() {
        D.clear(body);
        var t = step === 1 ? cur.f : cur.inv, s = R.section(body, null, null);
        var bx = D.el('div', 'rbox');
        bx.appendChild(D.el('p', 'muted', step === 1 ? 'Rebuild the sentence. Tap a word, then tap the place where it goes.' : 'Now start with ' + cur.inv.adv + '. The verb stays in second place, so the subject moves behind it.'));
        if (cur.en) bx.appendChild(D.el('p', 'big', cur.en)); s.appendChild(bx);
        var labels = [['first', 'First place'], ['verb', 'Verb, second place'], ['middle', 'Middle'], ['last', 'Last verbs']];
        var chips = [], placed = { first: [], verb: [], middle: [], last: [] }, sel = null, all = [];
        labels.forEach(function (l) { t[l[0]].forEach(function (w) { all.push({ w: w, slot: l[0] }); }); });
        var pooln = D.el('div', 'chips'), slotsn = D.el('div', 'slots'), slotEl = {}, fb = D.el('div', 'fb');
        labels.forEach(function (l) { var d = D.el('div', 'slot'); d.appendChild(D.btn(l[1], 'sl')); d.dataset.k = l[0]; var box = D.el('div'); d.appendChild(box); slotEl[l[0]] = box; d.addEventListener('click', function (e) { if (e.target.closest('.chip')) return; if (sel) { putIn(sel, l[0]); } }); slotsn.appendChild(d); });
        var tk = R.shuffle(all.map(function (a, i) { return { w: a.w, id: i }; }));
        tk.forEach(function (o) { var b = D.btn(t.first.indexOf(o.w) >= 0 ? o.w.toLowerCase() : o.w, 'chip', function () { if (o.where) { o.where = null; sel = null; redraw(); return; } sel = sel === o ? null : o; redraw(); }); o.b = b; chips.push(o); });
        function putIn(o, k) { o.where = k; o.order = ++cnt; sel = null; redraw(); }
        var cnt = 0;
        function redraw() {
          D.clear(pooln); labels.forEach(function (l) { D.clear(slotEl[l[0]]); });
          chips.forEach(function (o) { o.b.classList.toggle('sel', sel === o); if (o.where) { slotEl[o.where].appendChild(o.b); } else pooln.appendChild(o.b); });
          labels.forEach(function (l) { var box = slotEl[l[0]]; var kids = Array.prototype.slice.call(box.children); kids.sort(function (a, b) { return chips.filter(function (c) { return c.b === a; })[0].order - chips.filter(function (c) { return c.b === b; })[0].order; }).forEach(function (k) { box.appendChild(k); }); box.parentNode.classList.toggle('ready', !!sel); });
          fb.textContent = '';
        }
        s.appendChild(pooln); s.appendChild(slotsn);
        var r2 = D.el('div', 'row');
        r2.appendChild(D.btn('Check', 'btn primary', function () {
          var ok = labels.every(function (l) { var got = chips.filter(function (o) { return o.where === l[0]; }).sort(function (a, b) { return a.order - b.order; }).map(function (o) { return o.w; }); return got.join(' ') === t[l[0]].join(' '); });
          fb.className = 'fb ' + (ok ? 'good' : 'bad'); fb.textContent = ok ? 'Right.' : 'Not quite. Check the verb is second and the last verbs are at the very end.';
          if (ok && step === 1 && cur.inv) { var again = D.btn('Now start with ' + cur.inv.adv, 'btn primary', function () { step = 2; draw(); }); fb.appendChild(document.createTextNode(' ')); fb.appendChild(again); }
        }));
        r2.appendChild(D.btn('Show the answer', 'btn ghost', function () { labels.forEach(function (l) { t[l[0]].forEach(function (w) { var o = chips.filter(function (c) { return c.w === w && !c.where; })[0]; if (o) { o.where = l[0]; o.order = ++cnt; } }); }); sel = null; redraw(); fb.className = 'fb'; fb.textContent = (t.first.concat(t.verb, t.middle, t.last)).join(' ') + t.tail; }));
        r2.appendChild(D.btn('Start over', 'btn ghost', function () { chips.forEach(function (o) { o.where = null; }); sel = null; redraw(); }));
        s.appendChild(r2); s.appendChild(fb);
        redraw();
      }
      load();
    });
  }

  function separable(host) {
    return R.ready().then(function () {
      var V = (window.NL_VERBS || []).filter(function (v) { return v.sep && !v.refl && v.f; }), vb = V[0], pers = 'ik';
      var bar = D.el('div', 'kit'), body = D.el('div'); host.appendChild(bar); host.appendChild(body);
      bar.appendChild(R.select('Verb', V.map(function (v) { return [v.v, v.v + ' (' + v.en + ')']; }), vb.v, function (x) { vb = V.filter(function (v) { return v.v === x; })[0]; draw(); }));
      bar.appendChild(R.select('Person', ['ik', 'jij', 'hij', 'wij', 'jullie', 'zij'].map(function (p) { return [p, p]; }), pers, function (x) { pers = x; draw(); }));
      bar.appendChild(D.btn('Another verb', 'btn', function () { vb = R.pick(V); bar.querySelector('select').value = vb.v; draw(); }));
      function draw() {
        D.clear(body); var f = NL.form, v = vb, sep = v.sep, inf = v.f.inf, ott = f(v, 'ott', pers), ovt = f(v, 'ovt', pers), aux = f(v, 'hz', pers), vd = f(v, 'vtt', pers), sub = f(v, 'ott', pers, { sub: true });
        var rows = [
          ['Present, main clause', pers + ' ' + ott + ' ' + sep, pers + ' <mark class="hl">' + ott + '</mark> ... <mark class="hl">' + sep + '</mark>'],
          ['Simple past, main clause', pers + ' ' + f(v, 'ovt', pers) + ' ' + sep, pers + ' <mark class="hl">' + ovt + '</mark> ... <mark class="hl">' + sep + '</mark>'],
          ['Perfect', pers + ' ' + aux + ' ' + vd, pers + ' ' + aux + ' ... <mark class="hl">' + vd + '</mark>'],
          ['With te', sep + ' te ' + inf.slice(sep.length), '<mark class="hl">' + sep + '</mark> te ' + D.esc(inf.slice(sep.length))],
          ['Subordinate clause', 'dat ' + pers + ' ' + sub, 'dat ' + pers + ' <mark class="hl">' + D.esc(sub) + '</mark>']
        ];
        var s = R.section(body, null, v.v + ' means "' + v.en + '". The particle is ' + sep + '. Write each form for ' + pers + '. In a real main clause the other words of the sentence go between the verb and the particle, marked with dots here. In the boxes write the verb and the particle one after the other.');
        var tb = R.table({ head: ['', 'Form'], rows: rows.map(function (r) { return { label: r[0], cells: [{ x: r[1], html: r[2], fill: true }] }; }) });
        s.appendChild(R.tableTools(tb)); s.appendChild(tb.node);
        s.appendChild(D.el('p', 'small muted', 'Highlighted: the parts that move or change. The particle stays joined to the verb when it is not in a main clause: ' + v.f.inf + ', dat ' + pers + ' ' + sub + ', ' + sep + ' te ' + inf.slice(sep.length) + '.'));
      }
      draw();
    });
  }

  D.rooms = [
    { id: 'zinsbouw', title: 'Zinsbouw', blurb: 'Rebuild chapter sentences in the Dutch slot frame, then start them with another element and watch the verb hold second place.', kw: ['word order', 'inversion', 'verb second', 'sentence building'], render: zinsbouw },
    { id: 'scheidbaar', title: 'Scheidbare werkwoorden', blurb: 'Separable verbs in the main clause, the perfect, with te and in a subordinate clause, worked out person by person.', kw: ['separable verbs', 'prefix', 'perfect', 'te'], render: separable }
  ];
})();
