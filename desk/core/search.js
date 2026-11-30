/* DESK search: one box at the top of every page for words, verbs, tenses, grammar questions and lessons. */
(function () {
  'use strict';
  var D = window.Desk, input, box, wrap, loaded = null, timer = 0, turn = 0, hits = [], cur = -1;
  function f(s) { return String(s == null ? '' : s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^\p{L}\p{N}' ]+/gu, ' ').replace(/\s+/g, ' ').trim(); }
  var STOP = { the: 1, a: 1, an: 1, to: 1, of: 1, 'in': 1, how: 1, 'do': 1, i: 1, is: 1, what: 1, when: 1, vs: 1, versus: 1, or: 1, and: 1, spanish: 1, french: 1, dutch: 1, russian: 1, arabic: 1, irish: 1, say: 1, use: 1, 'for': 1 };
  function load() {
    if (!loaded) loaded = Promise.all(['search', 'grammar'].map(function (n) { return D.script('data/' + n + '.js' + (D.course().v ? '?v=' + D.course().v : '')).catch(function () {}); }));
    return loaded;
  }
  function score(doc, q, toks) {
    /* every word must be there as a whole word (the last may be unfinished); titles count most, then search words */
    var t = ' ' + f(doc.t) + ' ', te = ' ' + f(doc.te) + ' ', kw = (doc.kw || []).map(f), body = ' ' + kw.join(' | ') + ' ' + f(doc.k) + ' ', s = 0;
    var ok = toks.every(function (w, i) {
      var last = i === toks.length - 1 && w.length > 2, a = function (h) { return h.indexOf(' ' + w + ' ') >= 0 ? 2 : last && h.indexOf(' ' + w) >= 0 ? 1 : 0; }, x = a(t) * 6 + a(te) * 4 + a(body) * 2; s += x; return x > 0;
    });
    if (kw.indexOf(q) >= 0) s += 40; if (f(doc.t) === q || f(doc.te) === q) s += 40; else if (t.indexOf(' ' + q + ' ') >= 0) s += 14; else if (kw.some(function (k) { return (' ' + k + ' ').indexOf(' ' + q + ' ') >= 0; })) s += 12;
    return ok || s >= 40 ? s : 0;
  }
  var ORDER = { A1: 0, A2: 1, B1: 2, B2: 3, C1: 4 };
  function run(raw) {
    var q = f(raw), my = ++turn; if (!q) { close(); return; }
    load().then(function () {
      if (my !== turn) return;
      var all = q.split(' '), toks = all.filter(function (w) { return !STOP[w]; }); if (!toks.length) toks = all;
      var groups = [], G = window.DESK_GRAMMAR, S = window.DESK_SEARCH, g = [], l = [];
      if (G) G.groups.forEach(function (gr) { gr.pages.forEach(function (p) { var s = score({ t: p.title, te: p.te, kw: p.keywords, k: p.short }, q, toks); if (s) g.push({ s: s, label: p.title, sub: [p.te, p.short].filter(Boolean).join('. '), tag: p.level, go: '#/grammar/' + p.id }); }); });
      (S && S.lessons || D.course().chapters.reduce(function (o, c) { return o.concat(c.lessons.map(function (x) { return { id: x.id, ch: c.id, t: x.title, te: x.te }; })); }, [])).forEach(function (d) {
        var c = D.courseChapter(d.ch); if (!c) return; var s = score(d, q, toks); if (s) l.push({ s: s - (ORDER[c.band] || 0) * 1.5, label: d.t, sub: d.te, tag: c.band + ' ' + D.unitName(c), go: '#/ch/' + d.ch + '/lesson/' + encodeURIComponent(d.id) });
      });
      function top(a, n) { return a.sort(function (x, y) { return y.s - x.s; }).slice(0, n); }
      groups.push(['Grammar', top(g, 5)]); groups.push(['Lessons', top(l, 6)]);
      var v = [], d = [];
      if (D.lang.conj) try { var seen = {}; [raw.trim()].concat(all.length > 1 ? all : []).forEach(function (w) { (D.lang.conj.find(w) || []).slice(0, 3).forEach(function (r) { if (w !== raw.trim() && !(r.form || f(r.inf) === f(w))) return; if (!seen[r.inf] && v.length < 3) { seen[r.inf] = 1; v.push({ label: r.inf, sub: r.en + (r.form ? '. ' + r.form : ''), go: '#/verbs/' + encodeURIComponent(r.inf) }); } }); }); } catch (e) {}
      groups.push(['Verbs: all the forms', v]);
      Promise.resolve(D.lang.lookup(raw.trim())).catch(function () { return []; }).then(function (r) {
        if (my !== turn) return; d = (r || []).slice(0, 6).map(function (e) { return { label: e.x, sub: [e.en, e.info].filter(Boolean).join('. '), card: e, tl: 1 }; });
        var dict = ['Dictionary', d], verbs = groups[2], gram = groups[0], less = groups[1], isTerm = g[0] && g[0].s > 40, oneWord = all.length === 1 && d.length;
        if (oneWord && !isTerm) { d.length = Math.min(d.length, 4); less[1] = less[1].slice(0, 3); draw([dict, verbs, gram, less], raw); }
        else draw([gram, less, verbs, dict], raw);
      });
    });
  }
  function draw(groups, raw) {
    D.clear(box); hits = []; cur = -1; box.hidden = false; input.setAttribute('aria-expanded', 'true');
    groups.forEach(function (g) {
      if (!g[1].length) return; box.appendChild(D.el('div', 'sgroup', g[0]));
      g[1].forEach(function (h) {
        var b = D.el('button', 'shit'); b.type = 'button'; var tt = D.el('span', 'sl', h.label); if (h.tl) { tt.lang = D.lang.bcp; tt.className += ' tx'; } b.appendChild(tt); if (h.sub) b.appendChild(D.el('span', 'ss', h.sub)); if (h.tag) b.appendChild(D.el('span', 'st', h.tag));
        b.addEventListener('mousedown', function (e) { e.preventDefault(); }); b.addEventListener('click', function () { pick(h); }); hits.push([b, h]); box.appendChild(b);
      });
    });
    if (!hits.length) { box.appendChild(D.el('p', 'muted', 'Nothing found for "' + raw + '". Try fewer words, or the English name of the thing.')); var a = D.el('a', null, 'See the grammar contents'); a.href = '#/grammar'; a.addEventListener('click', close); box.appendChild(a); }
  }
  function pick(h) { close(); input.blur(); if (h.card) { if (D.dock.card) D.dock.card(h.card); else D.dock.show(h.label); } else D.go(h.go); }
  function close() { turn++; if (box) { box.hidden = true; input.setAttribute('aria-expanded', 'false'); } }
  D.search = {
    mount: function (top) {
      wrap = D.el('div', 'searchwrap'); wrap.setAttribute('role', 'search'); input = D.el('input', 'field searchbox'); input.type = 'search'; input.placeholder = 'Search a word, a verb, a tense, a grammar question or a lesson'; input.setAttribute('aria-label', input.placeholder); input.setAttribute('role', 'combobox'); input.setAttribute('aria-expanded', 'false'); input.autocomplete = 'off'; input.spellcheck = false;
      box = D.el('div', 'sresults'); box.hidden = true; wrap.appendChild(input); wrap.appendChild(D.el('kbd', null, /Mac/.test(navigator.platform) ? '⌘K' : 'Ctrl K')); wrap.appendChild(box); top.appendChild(wrap);
      input.addEventListener('input', function () { clearTimeout(timer); timer = setTimeout(function () { run(input.value); }, 140); });
      input.addEventListener('focus', function () { load(); if (input.value.trim()) run(input.value); });
      input.addEventListener('keydown', function (e) {
        if (e.key === 'Escape') { close(); input.blur(); }
        else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { if (!hits.length) return; e.preventDefault(); cur = (cur + (e.key === 'ArrowDown' ? 1 : -1) + hits.length) % hits.length; hits.forEach(function (h, i) { h[0].classList.toggle('on', i === cur); }); hits[cur][0].scrollIntoView({ block: 'nearest' }); }
        else if (e.key === 'Enter' && hits.length && !box.hidden) { e.preventDefault(); pick(hits[cur < 0 ? 0 : cur][1]); }
      });
      document.addEventListener('click', function (e) { if (!wrap.contains(e.target)) close(); });
      window.addEventListener('hashchange', function () { input.value = ''; close(); });
    },
    focus: function () { if (input) { input.focus(); input.select(); } }, run: run
  };
})();
