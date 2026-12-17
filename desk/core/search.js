/* DESK search: one box at the top of every page for words, verbs, tenses, grammar questions and lessons. */
(function () {
  'use strict';
  var D = window.Desk, input, box, wrap, loaded = null, timer = 0, turn = 0, hits = [], cur = -1;
  function f(s) { return String(s == null ? '' : s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^\p{L}\p{N}' ]+/gu, ' ').replace(/\s+/g, ' ').trim(); }
  var STOP = { thing: 1, things: 1, lesson: 1, grammar: 1, the: 1, a: 1, an: 1, to: 1, of: 1, 'in': 1, how: 1, 'do': 1, i: 1, is: 1, what: 1, when: 1, vs: 1, versus: 1, or: 1, and: 1, spanish: 1, french: 1, dutch: 1, russian: 1, arabic: 1, irish: 1, say: 1, use: 1, 'for': 1, difference: 1, between: 1 };
  /* the small word that joins two things asked about: por y para, er ou est */
  var AND = { es: 'y o e u', fr: 'et ou', nl: 'en of', ru: '\u0438 \u0438\u043B\u0438', ar: '\u0648 \u0623\u0648', lev: '\u0648 willa aw', el: '\u03BA\u03B1\u03B9 \u03AE', ga: 'agus n\u00F3' };
  function joined(raw) { var drop = (AND[D.lang.code] || '').split(' '), ws = raw.trim().split(/\s+/), k = ws.filter(function (w, i) { return i === 0 || i === ws.length - 1 || drop.indexOf(w.toLowerCase()) < 0; }); return k.join(' '); }
  function load() {
    if (!loaded) loaded = Promise.all(['search', 'grammar'].map(function (n) { return D.script('data/' + n + '.js' + (D.course().v ? '?v=' + D.course().v : '')).catch(function () {}); }));
    return loaded;
  }
  function st(w) { return w.length > 3 ? w.replace(/ies$/, 'y').replace(/([^s])s$/, '$1') : w; }
  function stems(x) { return ' ' + f(x).split(' ').map(st).join(' ') + ' '; }
  var DF = null, DN = 1;
  function prep(doc) { if (!doc._) doc._ = { t: stems(doc.t), te: stems(doc.te), b: ' ' + (doc.kw || []).map(function (k) { return stems(k).trim(); }).join(' | ') + ' ' + stems(doc.k).trim() + ' ', kw: (doc.kw || []).map(function (k) { return stems(k).trim(); }) }; return doc._; }
  function weigh(docs) { DF = Object.create(null); DN = docs.length || 1; docs.forEach(function (d) { var p = prep(d), seen = Object.create(null); (p.t + p.te + p.b).split(' ').forEach(function (w) { if (w && !seen[w]) { seen[w] = 1; DF[w] = (DF[w] || 0) + 1; } }); }); }
  function idf(w) { return DF && DF[w] ? Math.max(0.15, Math.log(DN / DF[w]) / 4) : 1; }
  function score(doc, q, toks, loose) {
    /* whole words in any order (the last may be unfinished); titles count most, then search words; rare words count more than common ones */
    var p = prep(doc), qs = stems(q).trim(), s = 0, got = 0, all = 0, miss = 0, seen = Object.create(null);
    toks.forEach(function (w0, i) {
      var w = st(w0); if (seen[w]) return; seen[w] = 1; var wt = idf(w), last = i === toks.length - 1 && w.length > 2;
      function has(h) { return h.indexOf(' ' + w + ' ') >= 0 ? 2 : last && h.indexOf(' ' + w) >= 0 ? 1 : w.length > 6 && h.indexOf(' ' + w.slice(0, 6)) >= 0 ? 0.8 : 0; }
      var x = has(p.t) * 6 + has(p.te) * 4 + has(p.b) * 2; all += wt; if (x) { got += wt; s += x * wt; } else miss++;
    });
    if (p.kw.indexOf(qs) >= 0) s += 40; if (p.t.trim() === qs || p.te.trim() === qs) s += 40; else if (p.t.indexOf(' ' + qs + ' ') >= 0) s += 14; else if (p.kw.some(function (k) { return (' ' + k + ' ').indexOf(' ' + qs + ' ') >= 0 || (k.split(' ').length > 2 && (' ' + qs + ' ').indexOf(' ' + k + ' ') >= 0); })) s += 18;
    if (!miss || s >= 40) return s;
    return loose && all && got / all >= 0.5 ? s : s >= 18 && loose ? s : 0;
  }
  /* the pages that are not lessons: the practice rooms, the lists, and the main pages */
  function pageDocs() {
    var out = (D.rooms || []).concat(D.courseRooms ? D.courseRooms() : []).map(function (r) { return { t: r.title, kw: r.kw || [], k: r.blurb, go: '#/practice/' + encodeURIComponent(r.id) }; });
    [['#/mywork/mistakes', 'Your mistakes', ['mistakes', 'my mistakes', 'errors', 'wrong answers'], 'The answers you got wrong, with the right ones, to try again.', 'My work'], ['#/mywork/words', 'Saved words', ['saved words', 'my words', 'vocabulary list', 'word list'], 'The words you saved.', 'My work'], ['#/mywork/notes', 'Your notes', ['notes', 'my notes'], 'What you wrote in Notes.', 'My work'], ['#/mywork/writing', 'Your writing', ['my writing', 'journal', 'diary', 'drafts'], 'Your drafts and rewrites, and a journal.', 'My work'], D.lang.conj ? ['#/verbs', 'Verbs', ['verb tables', 'conjugation', 'conjugate', 'verbs'], 'All the forms of any verb.', 'Verbs'] : null, ['#/reading', 'Reading', ['reading', 'stories', 'texts', 'the story'], 'The story, and texts by level and topic.', 'Reading'], ['#/settings', 'Settings', ['settings', 'dark mode', 'text size', 'backup', 'export'], 'How the pages look, and a backup of your work.', 'Settings'], ['#/phone', 'Practise on your phone', ['phone', 'phone app', 'qr code', 'mobile'], 'The phone app that goes with this course.', 'Phone']].forEach(function (x) { if (x) out.push({ t: x[1], kw: x[2], k: x[3], go: x[0], tag: x[4] }); });
    return out;
  }
  /* which lessons match, for the filter on the Lessons page: the same words the search box uses. Returns a Promise of {lessonId: 1} */
  function lessonHits(raw) {
    var q = f(raw); if (!q) return Promise.resolve(null);
    return load().then(function () {
      var S = window.DESK_SEARCH; if (!S || !S.lessons) return {};
      if (!DF) weigh(S.lessons); var all = q.split(' '), toks = all.filter(function (w) { return !STOP[w]; }), out = {}; if (!toks.length) toks = all;
      S.lessons.forEach(function (d) { if (score(d, q, toks, false)) out[d.id] = 1; }); return out;
    });
  }
  var IRR = { went: 'go', gone: 'go', was: 'be', were: 'be', been: 'be', had: 'have', did: 'do', done: 'do', said: 'say', made: 'make', took: 'take', taken: 'take', came: 'come', saw: 'see', seen: 'see', knew: 'know', known: 'know', got: 'get', gave: 'give', given: 'give', found: 'find', thought: 'think', told: 'tell', became: 'become', left: 'leave', felt: 'feel', put: 'put', brought: 'bring', began: 'begin', begun: 'begin', kept: 'keep', held: 'hold', wrote: 'write', written: 'write', stood: 'stand', heard: 'hear', meant: 'mean', met: 'meet', ran: 'run', paid: 'pay', sat: 'sit', spoke: 'speak', spoken: 'speak', lay: 'lie', led: 'lead', read: 'read', grew: 'grow', lost: 'lose', fell: 'fall', sent: 'send', built: 'build', understood: 'understand', drew: 'draw', broke: 'break', broken: 'break', spent: 'spend', rose: 'rise', drove: 'drive', bought: 'buy', wore: 'wear', chose: 'choose', chosen: 'choose', ate: 'eat', eaten: 'eat', drank: 'drink', slept: 'sleep', forgot: 'forget', forgotten: 'forget', sold: 'sell', taught: 'teach', caught: 'catch', flew: 'fly', won: 'win', woke: 'wake', sang: 'sing', swam: 'swim', threw: 'throw', hid: 'hide', rode: 'ride', stole: 'steal', lent: 'lend', hurt: 'hurt', cut: 'cut', shut: 'shut' };
  function lemma(w) { if (IRR[w]) return IRR[w]; if (/ied$/.test(w)) return w.slice(0, -3) + 'y'; if (/[^aeiou]ed$/.test(w)) return w.replace(/([b-df-hj-np-tv-z])\1ed$/, '$1').replace(/ed$/, ''); if (/ing$/.test(w) && w.length > 5) return w.slice(0, -3); return w; }
  var ORDER = { A1: 0, A2: 1, B1: 2, B2: 3, C1: 4 };
  function run(raw) {
    var q = f(joined(raw)), my = ++turn; if (!q) { close(); return; }
    load().then(function () {
      if (my !== turn) return;
      var all = q.split(' '), toks = all.filter(function (w) { return !STOP[w]; }); if (!toks.length) toks = all;
      var groups = [], G = window.DESK_GRAMMAR, S = window.DESK_SEARCH, g = [], l = [], pg = [];
      if (!run.docs) { run.gd = []; if (G) G.groups.forEach(function (gr) { gr.pages.forEach(function (p) { run.gd.push({ t: p.title, te: p.te, kw: p.keywords, k: p.short, p: p }); }); }); run.ld = (S && S.lessons || D.course().chapters.reduce(function (o, c) { return o.concat(c.lessons.map(function (x) { return { id: x.id, ch: c.id, t: x.title, te: x.te }; })); }, [])).concat(S && S.steps || []); run.rd = pageDocs(); run.docs = run.gd.concat(run.ld, run.rd); weigh(run.docs); }
      function gather(loose) {
        if (!pg.length) run.rd.forEach(function (d) { var s = score(d, q, toks, loose); if (s) pg.push({ s: s, label: d.t, sub: d.k, tag: d.tag || 'Extra practice', go: d.go }); });
        if (!g.length) run.gd.forEach(function (d) { var p = d.p, s = score(d, q, toks, loose); if (s) g.push({ s: s, label: p.title, sub: [p.te, p.short].filter(Boolean).join('. '), tag: p.level, go: '#/grammar/' + p.id }); });
        if (!l.length) run.ld.forEach(function (d) { var c = D.courseChapter(d.ch); if (!c) return; var s = score(d, q, toks, loose); if (s) l.push({ s: s - (ORDER[c.band] || 0) * 1.2, label: d.t, sub: d.part ? D.partName(d.part, c) : d.te, tag: c.band + ' ' + D.unitName(c), go: '#/ch/' + d.ch + '/' + (d.part || 'lesson') + '/' + encodeURIComponent(d.id) }); });
      }
      gather(false); if (!g.length || !l.length) { var pg0 = pg; gather(true); if (g.length || l.length || pg0.length) pg = pg0; }
      function top(a, n) { return a.sort(function (x, y) { return y.s - x.s; }).slice(0, n); }
      groups.push(['Grammar', top(g, 5)]); groups.push(['Lessons', top(l, 6)]); pg = top(pg, 4); var pages = ['Pages', pg], pageFirst = pg[0] && pg[0].s >= 40 && !(g.length && Math.max.apply(null, g.map(function (x) { return x.s; })) >= pg[0].s);
      var v = [], d = [];
      if (D.lang.conj) try { var seen = Object.create(null); [raw.trim()].concat(all.length > 1 ? all : []).forEach(function (w) { (D.lang.conj.find(w) || []).slice(0, 3).forEach(function (r) { if (w !== raw.trim() && !(r.form || f(r.inf) === f(w))) return; if (!seen[r.inf] && v.length < 3) { seen[r.inf] = 1; v.push({ fm: !!r.form, label: r.inf, sub: r.en + (r.form ? '. ' + r.form : ''), go: '#/verbs/' + encodeURIComponent(r.inf) }); } }); }); } catch (e) {}
      groups.push(['Verbs: all the forms', v]);
      Promise.resolve(D.lang.lookup(raw.trim())).catch(function () { return []; }).then(function (r) { if (!(r || []).length && all.length === 1 && lemma(q) !== q) return D.lang.lookup('to ' + lemma(q)); return r; }).catch(function () { return []; }).then(function (r) {
        if (my !== turn) return; d = (r || []).slice(0, 6).map(function (e) { return { label: e.x, sub: [e.en, e.info].filter(Boolean).reduce(function (a, x) { return a ? (/[.!?;:\u037e]$/.test(a) ? a + ' ' : a + '. ') + x : x; }, ''), card: e, tl: 1 }; });   /* one mark between, never ?. */
        var dict = ['Dictionary', d], verbs = groups[2], gram = groups[0], less = groups[1], inTitle = g.some(function (h) { return (' ' + f(h.label) + ' ').indexOf(' ' + q + ' ') >= 0; }), exact = d[0] && (f(d[0].card.en).split(' ').join(' ') === q || f(String(d[0].card.en).split(/[;,(]/)[0]).replace(/^to /, '') === q.replace(/^to /, '') || f(d[0].label).replace(/^(el|la|los|las|un|una) /, '') === q), oneWord = (all.length === 1 || exact) && d.length, isTerm = inTitle;
        /* a verb is asked for: its forms and its meaning come first */
        var vb = (all.length === 1 || /^to /.test(q)) && v.length && (f(v[0].label) === q || d[0] && f(v[0].label) === f(d[0].label) && /^to /.test(q)) || all.length === 1 && v[0] && v[0].fm && !(d[0] && f(d[0].label).replace(/^(el|la|los|las|un|una|le|les|l|de|het|an|na) /, '') === q);
        if (vb) { d.length = Math.min(d.length, 3); draw([verbs, dict, gram, less, pages], raw); }
        else if (oneWord && !isTerm) { d.length = Math.min(d.length, 4); less[1] = less[1].slice(0, 3); draw(pageFirst ? [pages, dict, verbs, gram, less] : [dict, verbs, gram, less, pages], raw); }
        else draw(pageFirst ? [pages, gram, less, verbs, dict] : [gram, less, pages, verbs, dict], raw);
      });
    });
  }
  function draw(groups, raw) {
    D.clear(box); hits = []; cur = -1; box.hidden = false; input.setAttribute('aria-expanded', 'true');
    groups.forEach(function (g) {
      if (!g[1].length) return; var grp = D.el('div'); grp.setAttribute('role', 'group'); grp.setAttribute('aria-label', g[0]); var gh = D.el('div', 'sgroup', g[0]); gh.setAttribute('aria-hidden', 'true'); grp.appendChild(gh); box.appendChild(grp);
      g[1].forEach(function (h) {
        var b = D.el('button', 'shit'); b.type = 'button'; b.id = 'sr' + hits.length; b.tabIndex = -1; b.setAttribute('role', 'option'); b.setAttribute('aria-selected', 'false'); var sb = h.tl && D.sayBtn ? D.sayBtn(h.label) : null; if (sb) { sb.addEventListener('mousedown', function (e) { e.preventDefault(); }); sb.tabIndex = -1; sb.setAttribute('aria-hidden', 'true'); } var tt = D.el('span', 'sl', h.label); if (h.tl) { tt.lang = D.lang.bcp; tt.dir = D.lang.dir; tt.className += ' tx'; } b.appendChild(tt); if (h.sub) b.appendChild(D.el('span', 'ss', h.sub)); if (h.tag) b.appendChild(D.el('span', 'st', h.tag));
        b.addEventListener('mousedown', function (e) { e.preventDefault(); }); b.addEventListener('click', function () { pick(h); }); hits.push([b, h]); if (sb) { var rw = D.el('div', 'srow'); rw.setAttribute('role', 'presentation'); rw.appendChild(sb); rw.appendChild(b); grp.appendChild(rw); } else grp.appendChild(b);
      });
    });
    input.removeAttribute('aria-activedescendant'); D.announce(hits.length ? hits.length + (hits.length === 1 ? ' result' : ' results') : 'Nothing found');
    if (!hits.length) { box.appendChild(D.el('p', 'muted', 'Nothing found for "' + raw + '". Try fewer words, or the English name of the thing.')); var a = D.el('a', null, 'See the grammar contents'); a.href = '#/grammar'; a.addEventListener('click', close); box.appendChild(a); }
  }
  function pick(h) { close(); input.blur(); if (h.card) { if (D.dock.card) D.dock.card(h.card); else D.dock.show(h.label); } else D.go(h.go); }
  function close() { turn++; if (box) { box.hidden = true; input.setAttribute('aria-expanded', 'false'); input.removeAttribute('aria-activedescendant'); } }
  D.search = {
    mount: function (top) {
      wrap = D.el('div', 'searchwrap'); wrap.setAttribute('role', 'search'); input = D.el('input', 'field searchbox'); input.type = 'search'; input.placeholder = 'Search a word, a verb, a tense, a grammar question or a lesson'; input.setAttribute('aria-label', input.placeholder); input.setAttribute('role', 'combobox'); input.setAttribute('aria-controls', 'sresults'); input.setAttribute('aria-autocomplete', 'list'); input.setAttribute('aria-expanded', 'false'); input.autocomplete = 'off'; input.spellcheck = false;
      box = D.el('div', 'sresults'); box.id = 'sresults'; box.setAttribute('role', 'listbox'); box.setAttribute('aria-label', 'Search results'); box.hidden = true; wrap.appendChild(input); wrap.appendChild(D.el('kbd', null, /Mac/.test(navigator.platform) ? '⌘K' : 'Ctrl K')); wrap.appendChild(box); top.appendChild(wrap);
      input.addEventListener('input', function () { clearTimeout(timer); timer = setTimeout(function () { run(input.value); }, 140); });
      input.addEventListener('focus', function () { load(); if (input.value.trim()) run(input.value); });
      input.addEventListener('keydown', function (e) {
        if (e.key === 'Escape') { close(); input.blur(); }
        else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { if (!hits.length) return; e.preventDefault(); cur = (cur + (e.key === 'ArrowDown' ? 1 : -1) + hits.length) % hits.length; hits.forEach(function (h, i) { h[0].classList.toggle('on', i === cur); h[0].setAttribute('aria-selected', i === cur ? 'true' : 'false'); }); input.setAttribute('aria-activedescendant', hits[cur][0].id); hits[cur][0].scrollIntoView({ block: 'nearest' }); }
        else if (e.key === 'Enter' && hits.length && !box.hidden) { e.preventDefault(); pick(hits[cur < 0 ? 0 : cur][1]); }
      });
      document.addEventListener('click', function (e) { if (!wrap.contains(e.target)) close(); });
      window.addEventListener('hashchange', function () { input.value = ''; close(); });
    },
    load: load, lessonHits: lessonHits, focus: function () { if (input) { input.focus(); input.select(); } }, run: run
  };
})();
