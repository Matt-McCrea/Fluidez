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
    drill(host, p);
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

  /* ---- "Fill it in yourself": eight typed forms at the foot of a tense page. Forms and irregular marks come from the same tables as the Verbs page; nothing is stored. ---- */
  var VOS = /^vosotros/i, pools = {};
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function tensesOf(p, tables) { return tables.filter(function (t) { return t.id !== 'nonfinite' && !t.ro && (covers(p, t.id) || forTense(t) === p); }); }
  /* letters only, no vowel marks or stress: "j’étais" and "j' étais" meet */
  function key(x) { return String(x == null ? '' : x).normalize('NFD').replace(/[\u0301\u064B-\u0652\u0670]/g, '').normalize('NFC').toLowerCase().replace(/[^\p{L}]+/gu, ''); }
  var NOTPERSON = /^(not|question|if|don't|do not|present|past|future|conditional|negative|active|passive)\b/i;
  /* the page's own list of irregular verbs: the tabs after its "Irregular verbs" heading -> [{inf, en, tables:[[{label, form}]]}] */
  function tabVerbs(p) {
    var bs = p.blocks || [], i = -1, out = []; bs.some(function (b, k) { if (b.t === 'h' && /^Irregular verbs/i.test(b.text || '')) { i = k; return true; } return false; }); if (i < 0) return out;
    var tb = null; for (var k = i + 1; k < bs.length && bs[k].t !== 'h'; k++) if (bs[k].t === 'tabs') { tb = bs[k]; break; }
    (tb ? tb.tabs : []).forEach(function (tab) {
      var m = /^(.*?)\s*\((.*)\)\s*$/.exec(tab.label || ''); if (!m) return; var tables = [];
      (tab.blocks || []).forEach(function (b) {
        if (b.t !== 'table' || (b.head || []).some(function (h) { return /^(active|passive)$/i.test(h); })) return;
        var rows = (b.rows || []).filter(function (r) { return r.length > 1 && r[0] && r[r.length - 1] && !NOTPERSON.test(r[0]) && !/[()?]/.test(String(r[r.length - 1])); }).map(function (r) { return { label: r[0], form: String(r[r.length - 1]).replace(/\s*!$/, '').trim() }; });
        if (rows.length) tables.push(rows);
      });
      if (tables.length) out.push({ inf: m[1], en: m[2], tables: tables });
    });
    return out;
  }
  function combos(r) { var b = r[1], out = []; String(r[0]).split(/\s*[\/,]\s*/).concat([r[0]]).forEach(function (a) { out.push(a + ' ' + b, b + ' ' + a, a + b); }); return out.map(key); }
  /* the page's rows for the drill: irr = irregular items (the page's tabs, and the Verbs page's marked letters); reg = regular rows of common verbs that are not in the tabs; miss = tab rows the conjugation tables do not give */
  function poolFor(C, p) {
    var k0 = D.lang.code + '/' + p.id; if (pools[k0]) return pools[k0];
    var list = C.list(), reg = [], irr = [], miss = [], seen = {}, vos = D.setting && D.setting('vosotros'), tv = tabVerbs(p), listed = {}, byInf = {};
    list.forEach(function (v) { byInf[key(v.inf)] = v; });
    function addIrr(o) { var id = o.inf + '|' + o.r[0] + '|' + o.r[1]; if (!seen[id]) { seen[id] = 1; irr.push(o); } }
    tv.forEach(function (v) {
      listed[key(v.inf)] = 1; var known = byInf[key(v.inf)], ts = [], rows = [];
      if (known) { try { ts = tensesOf(p, C.tables(known.inf)); } catch (e) { ts = []; } }
      ts.forEach(function (t) { t.rows.forEach(function (r) { rows.push({ t: t, r: r, c: combos(r), b: key(r[1]), w: key(r[0]) }); }); });
      v.tables.forEach(function (tab) {
        tab.forEach(function (row) {
          var kf = key(row.form), cand = rows.filter(function (x) { return x.c.indexOf(kf) >= 0; }); if (!cand.length) cand = rows.filter(function (x) { return x.b === kf; });
          var hit = cand.filter(function (x) { return x.w === key(row.label); })[0] || cand.filter(function (x) { return !seen[known.inf + '|' + x.r[0] + '|' + x.r[1]]; })[0] || cand[0];
          if (hit) addIrr({ inf: known.inf, en: v.en, t: hit.t, r: hit.r, irr: true });
          else { if (rows.length) miss.push(v.inf + ' ' + row.label + ': ' + row.form); addIrr({ inf: v.inf, en: v.en, t: { name: '' }, r: [row.label, row.form], irr: true }); }
        });
      });
    });
    for (var i = 0; i < list.length && i < 320; i++) {
      var v = list[i], ts; if (listed[key(v.inf)]) continue; try { ts = tensesOf(p, C.tables(v.inf)); } catch (e) { ts = []; }
      ts.forEach(function (t) {
        var rows = t.rows.filter(function (r) { return (vos || !VOS.test(r[0])) && r[1] && !/[()]/.test(r[1]); }), marked = rows.some(function (r) { return r[2]; });
        rows.forEach(function (r) { var o = { inf: v.inf, en: v.en, t: t, r: r, irr: !!r[2] }; if (r[2]) addIrr(o); else if (!marked && i < 150) reg.push(o); });
      });
    }
    var first = list.length ? tensesOf(p, C.tables(list[0].inf)) : [];
    return (pools[k0] = { reg: reg, irr: irr, miss: miss, many: first.length > 1 || (p.tenses || []).length > 1 });
  }
  D.gram.drillPool = function (p) { return D.lang.conj ? poolFor(D.lang.conj, p) : null; };
  /* eight items, one per verb: about four irregular, the rest regular, persons mixed; verbs asked in the last set come last in line */
  function deal(pool, avoid) {
    var used = {}, out = []; avoid = avoid || {};
    function take(from, n) { var sh = shuffle(from); sh.filter(function (o) { return !avoid[o.inf]; }).concat(sh.filter(function (o) { return avoid[o.inf]; })).forEach(function (o) { if (n > 0 && !used[o.inf] && out.length < 8) { used[o.inf] = 1; out.push(o); n--; } }); }
    take(pool.irr, Math.min(4, pool.irr.length)); take(pool.reg, 8 - out.length); take(pool.irr, 8 - out.length);
    return shuffle(out);
  }
  function drill(host, p) {
    var C = D.lang && D.lang.conj; if (!C || !D.input || !D.grade) return;
    var sec = D.el('section', 'panel gdrill'); sec.hidden = true; host.appendChild(sec);
    (D.lang.ready ? D.lang.ready().catch(function () {}) : Promise.resolve()).then(function () {
      var pool; try { pool = poolFor(C, p); } catch (e) { return; }
      if (!pool.reg.length && !pool.irr.length) return;
      sec.hidden = false; sec.appendChild(D.el('h2', null, 'Fill it in yourself'));
      sec.appendChild(D.el('p', 'muted small', 'Type the form for each verb and person, then press Check.'));
      var list = D.el('ol', 'drillist'), tools = D.el('div', 'row drilltools'), more = D.el('div', 'drillmore'), items = [], asked = {};
      function build() {
        D.clear(list); items = []; more.hidden = true;
        deal(pool, asked).forEach(function (o, k) {
          asked = k ? asked : {}; asked[o.inf] = 1; var li = D.el('li', 'drillitem'), q = D.el('div', 'drillq'), inp = D.input({ label: o.inf + ', ' + o.r[0] }), fb = D.el('div', 'fb small'), it = { o: o, inp: inp, fb: fb };
          inp.classList.add('cell'); q.appendChild(tgt(o.inf, 'tx big')); q.appendChild(document.createTextNode(' ')); q.appendChild(D.el('span', 'muted', '(' + String(o.en || '') + '), '));
          q.appendChild(D.el('b', null, o.r[0])); if (pool.many && o.t.name) q.appendChild(D.el('span', 'small muted', ', ' + o.t.name.replace(/ \(.*$/, '').toLowerCase()));
          if (o.irr) { q.appendChild(document.createTextNode(' ')); q.appendChild(D.el('span', 'tag irrtag', 'irregular')); }
          inp.addEventListener('keydown', function (e) { if (e.key !== 'Enter') return; e.preventDefault(); var n = items[k + 1]; if (n) n.inp.focus(); else checkAll(); });
          li.appendChild(q); li.appendChild(inp); li.appendChild(fb); list.appendChild(li); items.push(it);
        });
      }
      function checkAll() {
        var any = false;
        items.forEach(function (it) {
          var v = it.inp.value, o = it.o, x = o.r[1]; D.clear(it.fb); if (!v.trim()) { it.inp.className = 'field cell'; return; } any = true;
          var alts = String(x).split(/\s*[,\/]\s*/).filter(Boolean), g = D.grade(v, { x: alts[0], alts: alts.slice(1) });
          if (g.near && alts.some(function (a) { return D.addedAccent(v, a); })) g = { ok: false };
          var k = g.ok ? 'good' : g.near ? 'near' : 'bad'; it.inp.className = 'field cell ' + k; it.fb.className = 'fb small ' + k;
          if (g.ok) it.fb.appendChild(document.createTextNode(g.near && g.note ? g.note : 'Right.'));
          else if (g.near) it.fb.appendChild(document.createTextNode(D.dot('Almost. ' + (g.note || ''))));
          else {
            it.fb.appendChild(document.createTextNode('Not quite. It is '));
            var sp = D.el('span', 'tx drillform'); sp.lang = D.lang.bcp; sp.dir = D.lang.dir; if (o.r[2]) sp.innerHTML = o.r[2]; else sp.textContent = x; it.fb.appendChild(sp);
            if (/\s/.test(String(v).trim()) && /\s/.test(x) && D.html) { it.fb.appendChild(D.el('br')); it.fb.appendChild(D.html('span', 'small', D.diff(v, x))); }
          }
          var lt = D.lang.code === 'ar' && window.AR && window.AR.translit ? window.AR.translit(x) : ''; if (lt) { var ls = D.el('span', 'tr', ' ' + lt); ls.lang = 'ar-Latn'; ls.dir = 'ltr'; it.fb.appendChild(ls); }
          var sb = D.sayBtn && D.sayBtn(x); if (sb) { it.fb.appendChild(document.createTextNode(' ')); it.fb.appendChild(sb); }
        });
        if (any) { more.hidden = false; var mb = more.querySelector('button'); if (mb) mb.focus(); }
      }
      more.hidden = true; more.appendChild(D.btn('Another set', 'btn primary drillanother', function () { build(); if (items[0]) items[0].inp.focus(); }));
      tools.appendChild(D.btn('Check', 'btn primary drillcheck', checkAll));
      tools.appendChild(D.btn('New verbs', 'btn ghost', function () { build(); if (items[0]) items[0].inp.focus(); }));
      build(); sec.appendChild(list); sec.appendChild(more); sec.appendChild(tools);
    });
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
