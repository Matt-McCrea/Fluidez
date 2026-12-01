/* DESK grammar: the contents page, one page per question, and the old lesson links.
 * Data: window.DESK_GRAMMAR = {groups:[{title, pages:[{id,aliases,title,te,short,level,keywords,blocks,lessons,see,tense,tenses}]}]}
 * aliases: ids of older pages that this page replaces; links to them open this page. tenses: ids of the conjugation tables it covers.
 * Load after dock.js (this screen replaces the old grammar index). Also offers D.gram for the Verbs screen. */
(function () {
  'use strict';
  var D = window.Desk, pageIndex = null;

  function norm(s) { return String(s == null ? '' : s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9Ѐ-ӿ؀-ۿ ]+/g, ' ').replace(/\s+/g, ' ').trim(); }
  function words(s) { return norm(s).split(' ').filter(Boolean); }
  function data() { return window.DESK_GRAMMAR || { groups: [] }; }
  function index() {
    if (pageIndex && pageIndex.src === window.DESK_GRAMMAR) return pageIndex;
    var ix = { src: window.DESK_GRAMMAR, byId: {}, list: [] };
    data().groups.forEach(function (g) { (g.pages || []).forEach(function (p) { p._group = g.title; ix.byId[p.id] = p; ix.list.push(p); }); });
    ix.list.forEach(function (p) { (p.aliases || []).forEach(function (a) { if (!ix.byId[a]) ix.byId[a] = p; }); });
    return (pageIndex = ix);
  }
  function load() {
    if (window.DESK_GRAMMAR) return Promise.resolve(); if (!D.script) return Promise.resolve();
    return D.script('data/grammar.js').catch(function () { /* no grammar book for this language yet */ });
  }
  function has(q, p) {
    var qs = words(q); if (!qs.length) return true;
    var hay = ' ' + norm([p.title, p.te, p.short, (p.keywords || []).join(' ')].join(' ')) + ' ';
    return qs.every(function (w) { return hay.indexOf(' ' + w) >= 0; });
  }
  function tgt(text, cls) { var s = D.el('span', cls || 'tx', text); s.lang = D.lang.bcp; s.dir = D.lang.dir; return s; }

  /* the page for a conjugation table: a page in the first group whose title holds the tense name, the shortest such title */
  function covers(p, id) { return p.tense === id || (p.tenses || []).indexOf(id) >= 0; }
  function forTense(t) {
    var ix = index(), want = norm(t.name).replace(/ \(.*$/, ''), te = norm(t.te || ''), best = null, byId = ix.byId[t.id], own = ix.list.filter(function (p) { return covers(p, t.id); })[0];
    if (own || byId) return own || byId;
    ix.list.forEach(function (p) {
      var ti = ' ' + norm(p.title) + ' ', ok = ti.indexOf(' ' + want + ' ') >= 0 || (te && norm(p.te || '') === te);
      if (ok && (!best || norm(p.title).length < norm(best.title).length) && ((data().groups[0] && p._group === data().groups[0].title))) best = p;
    });
    return best;
  }
  D.gram = { data: data, index: index, load: load, forTense: forTense, norm: norm };

  function chapterOf(lessonId) {
    var hit = null; (D.course().chapters || []).forEach(function (c) { (c.lessons || []).forEach(function (l) { if (!hit && l.id === lessonId) hit = { c: c, l: l }; }); });
    return hit;
  }

  /* the first sentence, whole: never cut in the middle */
  function firstLine(x) { var m = /^[\s\S]{20,}?[.!?](?=\s|$)/.exec(x); return m ? m[0] : x; }
  /* ---- contents ---- */
  function contents(host, missing) {
    host.appendChild(D.el('h1', null, 'Grammar'));
    host.appendChild(D.el('p', 'lead muted', missing ? 'There is no grammar page called "' + missing + '". Pick one below.' : 'Look up how something works. Each page gives the short answer, then the details, then the lessons that teach it.'));
    var q = '', body = D.el('div', 'gcontents');
    var f = D.el('input', 'field'); f.type = 'search'; f.placeholder = 'Filter these pages'; f.setAttribute('aria-label', 'Filter grammar pages'); f.addEventListener('input', function () { q = f.value; draw(); });
    var bar = D.el('div', 'filterbar'); bar.appendChild(f); host.classList.add('wide'); host.appendChild(bar);
    if (data().groups.length > 2) { var cb = D.el('div', 'chipsbar'); data().groups.forEach(function (g, i) { cb.appendChild(D.btn(g.title, 'chip2', function () { var t = body.querySelector('[data-g="' + i + '"]'); if (t) { var y = t.getBoundingClientRect().top + window.scrollY - 80; window.scrollTo(0, y); } })); }); host.appendChild(cb); }
    host.appendChild(body);
    function draw() {
      D.clear(body); var shown = 0;
      data().groups.forEach(function (g, gi) {
        var ps = (g.pages || []).filter(function (p) { return has(q, p); }); if (!ps.length) return; shown += ps.length;
        var sec = D.el('section', 'ggroup'); sec.dataset.g = gi; sec.appendChild(D.el('h2', null, g.title));
        var ul = D.el('ul', 'glist');
        ps.forEach(function (p) {
          var li = D.el('li'), a = D.el('a', 'gitem'); a.href = '#/grammar/' + encodeURIComponent(p.id);
          var top = D.el('span', 'gtop'); top.appendChild(D.el('b', null, p.title));
          if (p.te) { top.appendChild(document.createTextNode(' ')); top.appendChild(tgt(p.te, 'tx te small muted')); }
          if (p.level) { top.appendChild(document.createTextNode(' ')); top.appendChild(D.el('span', 'tag', p.level)); }
          a.appendChild(top); if (p.short) a.appendChild(D.el('span', 'gshort muted', firstLine(p.short))); li.appendChild(a); ul.appendChild(li);
        });
        sec.appendChild(ul); body.appendChild(sec);
      });
      if (!shown) body.appendChild(D.el('p', 'muted', data().groups.length ? 'No pages match. Try fewer words.' : 'The grammar pages for this language are not here yet.'));
    }
    draw();
  }

  /* ---- one page ---- */
  /* blocks of a page; a links block {t:'links', items:[page ids]} is a row of links to other grammar pages */
  function blocksOf(bs) {
    var out = D.el('div', 'blocks'), run = [];
    function flush() { if (!run.length) return; var n = D.renderBlocks(run); while (n.firstChild) out.appendChild(n.firstChild); run = []; }
    bs.forEach(function (b) {
      if (b.t !== 'links') { run.push(b); return; }
      flush(); var ul = D.el('ul', 'glinks');
      (b.items || []).forEach(function (id) { var o = index().byId[id]; if (!o) return; var li = D.el('li'), a = D.el('a', null, o.title); a.href = '#/grammar/' + encodeURIComponent(o.id); li.appendChild(a); ul.appendChild(li); });
      out.appendChild(ul);
    });
    flush(); return out;
  }
  /* "On this page": one jump per heading */
  function jumps(heads) {
    var nav = D.el('nav', 'gjump'); nav.setAttribute('aria-label', 'On this page'); nav.appendChild(D.el('b', 'small muted', 'On this page'));
    var row = D.el('div', 'chipsbar');
    heads.forEach(function (h) { h.tabIndex = -1; row.appendChild(D.btn(h.textContent, 'chip2', function () { window.scrollTo(0, h.getBoundingClientRect().top + window.scrollY - 80); try { h.focus({ preventScroll: true }); } catch (e) { /* old browser */ } })); });
    nav.appendChild(row); return nav;
  }
  function page(host, p) {
    var back = D.el('a', 'small', 'All grammar'); back.href = '#/grammar'; host.appendChild(back);
    var h = D.el('h1', null, p.title);
    if (p.level) { h.appendChild(document.createTextNode(' ')); h.appendChild(D.el('span', 'tag', p.level)); }
    if (p.te) { h.appendChild(document.createTextNode(' ')); h.appendChild(tgt(p.te, 'tx te small muted')); }
    host.appendChild(h);
    if (p.short) { var box = D.el('div', 'panel gshortbox'); box.appendChild(D.el('p', null, p.short)); host.appendChild(box); }
    var rooms = (D.rooms || []).filter(function (r) { return (r.pages || []).indexOf(p.id) >= 0; });
    if (rooms.length) { var pr = D.el('p', 'small roomgram', 'Practise this: '); rooms.forEach(function (r, i) { if (i) pr.appendChild(document.createTextNode(' \u00B7 ')); var x = D.el('a', null, r.title); x.href = '#/practice/' + encodeURIComponent(r.id); pr.appendChild(x); }); host.appendChild(pr); }
    if (D.renderBlocks) { var body = blocksOf(p.blocks || []), heads = Array.prototype.filter.call(body.children, function (n) { return n.tagName === 'H2'; }); if (heads.length > 3) host.appendChild(jumps(heads)); host.appendChild(body); } else (p.blocks || []).forEach(function (b) { if (b.html) host.appendChild(D.html('p', null, b.html)); else if (b.text) host.appendChild(D.el('h2', null, b.text)); });
    if (p.tense || p.tenses || /tense/i.test(p._group || '')) miniBox(host, p);
    var ls = (p.lessons || []).map(chapterOf).filter(Boolean);
    if (ls.length) {
      var s = D.el('section', 'glessons'); s.appendChild(D.el('h2', null, 'Lessons on this')); var ul = D.el('ul', 'glist');
      ls.forEach(function (x) {
        var li = D.el('li'), a = D.el('a', D.isDone && D.isDone(x.c.id, 'lesson', x.l.id) ? 'done' : '');
        a.href = '#/ch/' + x.c.id + '/lesson/' + encodeURIComponent(x.l.id);
        if (D.lessonTitle) a.appendChild(D.lessonTitle(x.l)); else a.textContent = x.l.title;
        li.appendChild(a); li.appendChild(document.createTextNode(' '));
        li.appendChild(D.el('span', 'small muted', (D.unitName ? D.unitName(x.c) : 'Unit ' + x.c.n) + ', ' + (D.levelName ? D.levelName(x.c.band) : x.c.band))); ul.appendChild(li);
      });
      s.appendChild(ul); host.appendChild(s);
    }
    var see = (p.see || []).map(function (id) { return index().byId[id]; }).filter(Boolean);
    if (see.length) {
      var s2 = D.el('section', 'gsee'); s2.appendChild(D.el('h2', null, 'See also')); var u2 = D.el('ul', 'glist');
      see.forEach(function (o) { var li = D.el('li'), a = D.el('a', null, o.title); a.href = '#/grammar/' + encodeURIComponent(o.id); li.appendChild(a); if (o.short) li.appendChild(D.el('span', 'small muted', ' ' + o.short)); u2.appendChild(li); });
      s2.appendChild(u2); host.appendChild(s2);
    }
    if (D.dock && D.dock.ref) D.dock.ref('grammar/' + p.id);
  }

  /* "Conjugate any verb in this tense" */
  function miniBox(host, p) {
    var C = D.lang && D.lang.conj; if (!C) return;
    var box = D.el('section', 'panel gmini'); box.appendChild(D.el('h2', null, 'Conjugate any verb in this tense'));
    var row = D.el('div', 'row'), inp = D.input ? D.input({ label: 'A verb' }) : D.el('input', 'field'); inp.placeholder = 'A verb, such as ' + ((C.list()[0] || {}).inf || '');
    var go = D.btn('Show', 'btn primary'), out = D.el('div', 'gminiout', ''); row.appendChild(inp); row.appendChild(go); box.appendChild(row); box.appendChild(out);
    function pick(tables) {
      var own = tables.filter(function (t) { return covers(p, t.id); }); if (own.length) return own;
      var w = norm(p.title), best = null;
      tables.forEach(function (t) { if (t.id === 'nonfinite') return; var n = norm(t.name).replace(/ \(.*$/, ''); if ((p.tense === t.id || (' ' + w + ' ').indexOf(' ' + n + ' ') >= 0 || (t.te && norm(t.te) === norm(p.te || '#'))) && (!best || n.length > norm(best.name).length)) best = t; });
      return best ? [best] : [];
    }
    function run() {
      D.clear(out); var q = inp.value.trim(); if (!q) return;
      (D.lang.ready ? D.lang.ready() : Promise.resolve()).then(function () {
        var hits = C.find(q); if (!hits.length) { out.appendChild(D.el('p', 'muted', 'That verb is not in the list.')); return; }
        var ts = pick(C.tables(hits[0].inf)); if (!ts.length) { out.appendChild(D.el('p', 'muted', 'This page has no table for that verb.')); var l0 = D.el('a', null, 'Open every tense of ' + hits[0].inf); l0.href = '#/verbs/' + encodeURIComponent(hits[0].inf); out.appendChild(l0); return; }
        out.appendChild(D.el('h3', null, hits[0].inf + ' (' + hits[0].en + ')'));
        ts.forEach(function (t) {
        if (ts.length > 1) out.appendChild(D.el('h4', null, t.name));
        var tb = D.el('table', 't'); t.rows.forEach(function (r) { var tr = D.el('tr'); tr.appendChild(D.el('th', null, r[0])); var td = D.el('td'); if (r[2]) { var sp = D.el('span', 'tx'); sp.lang = D.lang.bcp; sp.dir = D.lang.dir; sp.innerHTML = r[2]; td.appendChild(sp); } else td.appendChild(tgt(r[1])); var sb = D.sayBtn && D.sayBtn(r[1]); if (sb) { td.appendChild(document.createTextNode(' ')); td.appendChild(sb); } tr.appendChild(td); tb.appendChild(tr); });
        var wrap = D.el('div', 'tablewrap'); wrap.appendChild(tb); out.appendChild(wrap);
        });
        var a = D.el('a', 'small', 'Every tense of ' + hits[0].inf); a.href = '#/verbs/' + encodeURIComponent(hits[0].inf); out.appendChild(a);
      });
    }
    go.addEventListener('click', run); inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); run(); } });
    host.appendChild(box);
  }

  D.screen('grammar', function (host, args) {
    var want = args && args.id, at = location.hash; host.classList.add('wide');
    load().then(function () {
      if (location.hash !== at) return;
      if (want) {
        var p = index().byId[want]; if (p) { page(host, p); return; }
        var id = want, al = window.DESK_ALIASES && window.DESK_ALIASES[id]; if (al) id = al.split('/').slice(1).join('/');
        var hit = chapterOf(id); if (hit) { location.replace('#/ch/' + hit.c.id + '/lesson/' + encodeURIComponent(id)); return; }
      }
      contents(host, want);
    });
  });
})();
