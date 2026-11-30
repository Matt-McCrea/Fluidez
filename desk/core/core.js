/* DESK core: utilities, store, router, chapter loader, audio. Contract: docs/desktop/SPEC.md */
window.Desk = (function () {
  'use strict';
  var screens = {}, chapters = {}, pending = {}, clips = {}, bundles = {}, host, railNode, dockNode;
  var D = { lang: null, sets: {}, dock: { show: noop, rules: noop, ref: noop } };
  function noop() {}

  /* ---- dom ---- */
  D.el = function (tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; };
  D.html = function (tag, cls, html) { var n = D.el(tag, cls); n.innerHTML = html == null ? '' : html; return n; };
  D.btn = function (label, cls, fn) { var b = D.el('button', cls || 'btn', label); b.type = 'button'; if (fn) b.addEventListener('click', fn); return b; };
  D.clear = function (n) { while (n.firstChild) n.removeChild(n.firstChild); return n; };
  D.esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };

  /* ---- store ---- */
  function key(k) { return 'desk.' + (D.lang ? D.lang.code : 'xx') + '.' + k; }
  D.storeKeys = ['prog', 'ans', 'notes', 'words', 'errs', 'writing', 'back', 'set'];
  D.key = key;
  D.get = function (k, def) { try { var v = localStorage.getItem(key(k)); return v == null ? def : JSON.parse(v); } catch (e) { return def; } };
  D.set = function (k, v) {
    try { localStorage.setItem(key(k), JSON.stringify(v)); return true; }
    catch (e) { D.toast('This browser could not save your work. Export a backup from Settings.'); return false; }
  };
  D.update = function (k, def, fn) { var v = D.get(k, def); var r = fn(v); D.set(k, r === undefined ? v : r); return r === undefined ? v : r; };
  D.now = function () { return Date.now(); };
  D.error = function (e) { D.update('errs', [], function (a) { e.ts = D.now(); a.unshift(e); return a.slice(0, 400); }); };

  D.done = function (ch, part, id) {
    D.update('prog', { done: {} }, function (p) {
      p.done = p.done || {}; var k = ch + '/' + part + '/' + id;
      if (!p.done[k]) p.done[k] = D.now();
      if (part === 'lesson') {
        var c = D.courseChapter(ch), i = c ? c.lessons.map(function (l) { return l.id; }).indexOf(id) : -1;
        if (c && i >= 0) p.lastLesson = { ch: ch, lesson: id, band: c.band, n: c.n, i: i + 1, ts: D.now() };
      }
    });
    renderRail();
  };
  D.isDone = function (ch, part, id) { var p = D.get('prog', {}); return !!(p.done && p.done[ch + '/' + part + '/' + id]); };
  D.PARTS = [['lesson', 'Lessons'], ['story', 'Story'], ['texts', 'Reading'], ['listen', 'Listening'], ['translate', 'Translation'], ['scene', 'Conversation'], ['write', 'Writing'], ['test', 'Chapter test']];
  /* items of a part, from a loaded chapter */
  D.items = function (c, part) {
    switch (part) {
      case 'lesson': return c.lessons || [];
      case 'story': return c.story || [];
      case 'texts': return c.texts || [];
      case 'listen': return c.dictation || [];
      case 'translate': return (c.translate || []).concat((c.back || []).map(function (b) { return Object.assign({ back: true }, b); }));
      case 'scene': return c.scenes || [];
      case 'write': return c.writing || [];
      case 'test': return (c.test || []).length ? [{ id: 'test', title: 'Chapter test', items: c.test }] : [];
    }
    return [];
  };
  /* ids per part are known without loading: course counts give totals, prog gives done */
  D.partStatus = function (chId) {
    var c = D.courseChapter(chId), p = D.get('prog', {}).done || {}, out = {};
    D.PARTS.forEach(function (pt) {
      var total = pt[0] === 'lesson' ? c.lessons.length : count(c.counts || {}, pt[0]), d = 0, pre = chId + '/' + pt[0] + '/';
      Object.keys(p).forEach(function (k) { if (k.indexOf(pre) === 0) d++; });
      out[pt[0]] = { total: total, done: Math.min(d, total) };
    });
    return out;
  };
  function count(c, part) {
    if (part === 'listen') return c.dictation || 0;
    if (part === 'translate') return (c.translate || 0) + (c.back || 0);
    if (part === 'scene') return c.scenes || 0;
    if (part === 'write') return c.writing || 0;
    if (part === 'test') return c.test ? 1 : 0;
    return c[part] || 0;
  }

  /* ---- course and chapters ---- */
  D.course = function () { return window.DESK_COURSE || { chapters: [] }; };
  D.courseChapter = function (id) { return D.course().chapters.filter(function (c) { return c.id === id; })[0] || null; };
  D.chapter = function (c) { chapters[c.id] = c; };
  D.currentChapter = function () { var p = D.parts(); return p[0] === 'ch' ? chapters[p[1]] || null : null; };
  function script(src) {
    return new Promise(function (ok, no) {
      var s = document.createElement('script'); s.src = src; s.onload = function () { ok(); };
      s.onerror = function () { s.remove(); no(new Error('Could not load ' + src)); }; document.head.appendChild(s);
    });
  }
  D.script = (function () { var memo = {}; return function (src) { if (!memo[src]) memo[src] = script(src).catch(function (e) { delete memo[src]; throw e; }); return memo[src]; }; })();
  D.loadChapter = function (id) {
    if (chapters[id]) return Promise.resolve(chapters[id]);
    if (!pending[id]) {
      var jobs = [script('data/ch/' + id + '.js' + ver())];
      if ((D.course().audio || []).indexOf(id) >= 0) jobs.push(script('data/audio/' + id + '.js' + ver()).catch(noop));
      pending[id] = Promise.all(jobs).then(function () { delete pending[id]; if (!chapters[id]) throw new Error('Empty chapter ' + id); return chapters[id]; },
        function (e) { delete pending[id]; throw e; });
    }
    return pending[id];
  };
  function ver() { return D.course().v ? '?v=' + D.course().v : ''; }

  /* ---- grading ---- */
  D.grade = function (given, it) { if (!String(given || '').trim()) return { ok: false, near: false, note: '' }; return D.lang.grade(given, it); };
  D.diff = function (given, x) {
    var f = D.lang.fold, a = String(given || '').trim().split(/\s+/).filter(Boolean), b = String(x || '').trim().split(/\s+/).filter(Boolean), n = a.length, m = b.length, t = [], i, j;
    for (i = 0; i <= n; i++) { t[i] = []; for (j = 0; j <= m; j++) t[i][j] = 0; }
    for (i = n - 1; i >= 0; i--) for (j = m - 1; j >= 0; j--) t[i][j] = f(a[i]) === f(b[j]) ? t[i + 1][j + 1] + 1 : Math.max(t[i + 1][j], t[i][j + 1]);
    var out = []; i = 0; j = 0;
    while (i < n || j < m) {
      if (i < n && j < m && f(a[i]) === f(b[j])) { out.push(D.esc(b[j])); i++; j++; }
      else if (i < n && (j >= m || t[i + 1][j] >= t[i][j + 1])) out.push('<del>' + D.esc(a[i++]) + '</del>');
      else out.push('<ins>' + D.esc(b[j++]) + '</ins>');
    }
    return '<span lang="' + D.lang.bcp + '" dir="' + D.lang.dir + '">' + out.join(' ') + '</span>';
  };
  function wordsOf(text) { return String(text || '').trim().split(/\s+/).filter(Boolean); }
  D.check = function (c, text) {
    var n = wordsOf(text).length, f = D.lang.fold, ft = ' ' + f(text).replace(/[.,;:!?¿¡…«»"“”()؟،]/g, ' ').replace(/\s+/g, ' ') + ' ';
    function has(w) { return ft.indexOf(' ' + f(w).replace(/[.,;:!?¿¡…]/g, '').trim() + ' ') >= 0; }
    switch (c.type) {
      case 'minWords': return { pass: n >= c.n, detail: n + ' of ' + c.n + ' words' };
      case 'maxWords': return { pass: n <= c.n, detail: n + ' words' };
      case 'minSentences': var s = String(text).split(/[.!?؟…]+(?:\s|$)/).filter(function (x) { return x.trim(); }).length; return { pass: s >= c.n, detail: s + ' of ' + c.n + ' sentences' };
      case 'contains': if (c.any) return { pass: c.any.some(has), detail: '' }; break;
      case 'containsAll': if (c.all) return { pass: c.all.every(has), detail: '' }; break;
      case 'question': if (!D.lang.check) return { pass: /[?؟]/.test(text), detail: '' }; break;
      case 'regex': if (c.pattern) { try { return { pass: new RegExp(c.pattern, c.flags || 'i').test(text), detail: '' }; } catch (e) { return { pass: true, detail: '' }; } }
    }
    return D.lang.check ? D.lang.check(c, text) : { pass: true, detail: '' };
  };

  /* ---- target text ---- */
  D.target = function (x, opts) {
    opts = opts || {};
    var s = D.el('span', 'tx' + (opts.cls ? ' ' + opts.cls : '')); s.lang = D.lang.bcp; s.dir = D.lang.dir;
    if (opts.plain) { s.textContent = x; return s; }
    var text = String(x), at = 0;
    D.lang.words(text).forEach(function (w) {
      if (w.start > at) s.appendChild(document.createTextNode(text.slice(at, w.start)));
      var b = D.el('span', 'w', text.slice(w.start, w.end)); b.dataset.w = w.w; s.appendChild(b); at = w.end;
    });
    if (at < text.length) s.appendChild(document.createTextNode(text.slice(at)));
    return s;
  };
  document.addEventListener('click', function (e) {
    var w = e.target.closest && e.target.closest('.w'); if (w && !(window.getSelection && String(window.getSelection()).trim())) { D.dock.show(w.dataset.w || w.textContent, w); }
  });

  D.input = function (opts) {
    opts = opts || {};
    var i = document.createElement(opts.area ? 'textarea' : 'input'); if (!opts.area) i.type = 'text'; else i.rows = opts.rows || 3;
    i.className = 'field' + (opts.cls ? ' ' + opts.cls : ''); i.lang = D.lang.bcp; i.dir = D.lang.dir; i.spellcheck = false; i.autocapitalize = 'off'; i.autocomplete = 'off';
    i.setAttribute('autocorrect', 'off'); if (opts.label) i.setAttribute('aria-label', opts.label); if (opts.value) i.value = opts.value; if (opts.placeholder) i.placeholder = opts.placeholder;
    i.addEventListener('focus', function () { lastField = i; accentBar(); });
    return i;
  };
  var lastField = null, bar = null;
  function accentBar() {
    if (!D.lang.accents || !D.lang.accents.length) return;
    if (!bar) {
      bar = D.el('div', 'accentbar'); bar.setAttribute('aria-label', 'Letters'); bar.lang = D.lang.bcp;
      D.lang.accents.forEach(function (a) { var b = D.btn(a, 'acc'); b.tabIndex = -1; b.addEventListener('mousedown', function (e) { e.preventDefault(); insert(a); }); bar.appendChild(b); });
      document.body.appendChild(bar);
    }
    bar.classList.add('on');
  }
  document.addEventListener('focusout', function () { setTimeout(function () { var a = document.activeElement; if (bar && !(a && a.classList && a.classList.contains('field'))) bar.classList.remove('on'); }, 50); });
  function insert(a) {
    var f = lastField; if (!f) return; f.focus(); var s = f.selectionStart, e = f.selectionEnd;
    f.value = f.value.slice(0, s) + a + f.value.slice(e); f.selectionStart = f.selectionEnd = s + a.length; f.dispatchEvent(new Event('input', { bubbles: true }));
  }

  /* ---- audio ---- */
  D.hash = function (x) { var b = new TextEncoder().encode(String(x)), h = 0x811c9dc5; for (var i = 0; i < b.length; i++) { h ^= b[i]; h = Math.imul(h, 0x01000193) >>> 0; } return ('0000000' + h.toString(16)).slice(-8); };
  D.audio = function (map, files) { Object.keys(map).forEach(function (k) { var m = map[k]; clips[k] = { file: files[m[0]], off: m[1], len: m[2] }; }); };
  D.hasAudio = function (x) { return !!clips[D.hash(x)]; };
  var player = null, playing = 0;
  function bundle(file) { if (!bundles[file]) bundles[file] = fetch('audio/' + file).then(function (r) { if (!r.ok) throw new Error('audio ' + r.status); return r.arrayBuffer(); }).catch(function (e) { delete bundles[file]; throw e; }); return bundles[file]; }
  D.say = function (sent, rate) {
    var x = typeof sent === 'string' ? sent : sent.x, c = clips[D.hash(x)]; if (!c) return Promise.resolve(false);
    D.stopAudio(); var turn = playing;
    return bundle(c.file).then(function (buf) {
      if (turn !== playing) return false;
      if (!player) player = new Audio(); var url = URL.createObjectURL(new Blob([buf.slice(c.off, c.off + c.len)], { type: 'audio/mpeg' }));
      return new Promise(function (ok) {
        player.onended = function () { URL.revokeObjectURL(url); ok(true); }; player.onerror = function () { URL.revokeObjectURL(url); ok(false); }; player.onpause = function () { if (!player.ended) ok(false); };
        player.src = url; player.playbackRate = rate || 1; var p = player.play(); if (p && p.catch) p.catch(function () { ok(false); });
      });
    }).catch(function () { D.toast('That recording could not be loaded.'); return false; });
  };
  D.stopAudio = function () { playing++; if (player && !player.paused) player.pause(); };
  D.playAll = function (sents, onIndex, rate) {
    var live = true, i = 0, list = sents.filter(function (s) { return D.hasAudio(s.x); });
    (function next() { if (!live || i >= list.length) { if (onIndex) onIndex(null); return; } var s = list[i++]; if (onIndex) onIndex(s); D.say(s, rate).then(function (ok) { if (ok) setTimeout(next, 180); else { live = false; if (onIndex) onIndex(null); } }); })();
    return { stop: function () { live = false; D.stopAudio(); if (onIndex) onIndex(null); } };
  };
  D.sayBtn = function (x) { if (!D.hasAudio(x)) return null; var b = D.btn('', 'say', function (e) { e.stopPropagation(); D.say(x); }); b.setAttribute('aria-label', 'Listen'); b.innerHTML = '<svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="M2 6h3l4-3v10l-4-3H2z" fill="currentColor"/><path d="M11 5.2a4 4 0 0 1 0 5.6M12.8 3.4a6.5 6.5 0 0 1 0 9.2" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/></svg>'; return b; };

  /* ---- toast ---- */
  var toastNode; D.toast = function (msg) { if (!toastNode) { toastNode = D.el('div', 'toast'); toastNode.setAttribute('role', 'status'); document.body.appendChild(toastNode); } toastNode.textContent = msg; toastNode.classList.add('on'); clearTimeout(D._t); D._t = setTimeout(function () { toastNode.classList.remove('on'); }, 4200); };

  /* ---- router ---- */
  D.screen = function (name, fn) { screens[name] = fn; };
  D.go = function (h) { if (location.hash === h) route(); else location.hash = h; };
  D.parts = function () { return (location.hash || '#/').replace(/^#\/?/, '').split('/').filter(Boolean).map(decodeURIComponent); };
  var routeTurn = 0;
  function route() {
    var p = D.parts(), turn = ++routeTurn; D.stopAudio(); D.clear(host); host.className = 'page'; window.scrollTo(0, 0); D.dock.rules([]); D.dock.ref(p.join('/'));
    document.body.dataset.screen = p[0] || 'home'; renderRail();
    function run(name, args) { if (turn !== routeTurn) return; try { if (screens[name]) screens[name](host, args || {}); else host.appendChild(D.el('p', 'muted', 'Nothing here yet.')); } catch (e) { console.error(e); fail(e); } }
    function fail(e) { if (turn !== routeTurn) return; D.clear(host); host.appendChild(D.el('h1', null, 'That page did not open')); host.appendChild(D.el('p', 'muted', String(e && e.message || e))); host.appendChild(D.btn('Try again', 'btn', route)); }
    if (!p.length) return run('home');
    if (p[0] === 'ch') {
      if (!D.courseChapter(p[1])) { location.replace('#/'); return; }
      host.appendChild(D.el('p', 'muted', 'Opening the chapter'));
      D.loadChapter(p[1]).then(function (c) {
        if (turn !== routeTurn) return; D.clear(host); renderRail();
        if (p[2]) D.update('prog', { done: {} }, function (pr) { pr.last = location.hash; });
        if (!p[2]) return run('chapter', { ch: c });
        var list = D.items(c, p[2]), item = p[3] ? list.filter(function (x) { return x.id === p[3]; })[0] : list[0];
        run('part:' + p[2], { ch: c, item: item, id: item && item.id, list: list });
      }, fail);
      return;
    }
    run(p[0], { id: p[1], rest: p.slice(1) });
  }
  D.reroute = route;

  /* the next thing to do in this chapter after (part,id): used by every part's footer */
  D.nextHash = function (c, part, id) {
    var seq = []; D.PARTS.forEach(function (pt) { D.items(c, pt[0]).forEach(function (it) { seq.push([pt[0], it.id]); }); });
    var at = seq.findIndex(function (s) { return s[0] === part && s[1] === id; }), n = seq[at + 1];
    return n ? '#/ch/' + c.id + '/' + n[0] + '/' + encodeURIComponent(n[1]) : '#/ch/' + c.id;
  };
  D.footer = function (c, part, id) {
    var f = D.el('div', 'pagefoot'), st = D.isDone(c.id, part, id);
    f.appendChild(D.btn(st ? 'Next' : 'Done, next', 'btn primary', function () { D.done(c.id, part, id); D.go(D.nextHash(c, part, id)); }));
    f.appendChild(D.btn('Back to the chapter', 'btn ghost', function () { D.go('#/ch/' + c.id); }));
    return f;
  };

  /* ---- left rail ---- */
  var NAV = [['#/', 'Course', ''], ['#/library', 'Library', 'library'], ['#/write', 'My writing', 'write'], ['#/grammar', 'Grammar', 'grammar'], ['#/workbench', 'Workbench', 'workbench'], ['#/notes', 'Notebook', 'notes'], ['#/settings', 'Settings', 'settings']];
  function renderRail() {
    if (!railNode) return; D.clear(railNode); var p = D.parts();
    var brand = D.el('a', 'brand'); brand.href = '#/'; brand.appendChild(D.el('b', null, D.course().name || 'Fluidez')); brand.appendChild(D.el('span', null, D.lang.name)); railNode.appendChild(brand);
    var nav = D.el('nav', 'nav'); nav.setAttribute('aria-label', 'Main');
    NAV.forEach(function (n) { if (n[2] === 'workbench' && !(D.rooms && D.rooms.length)) return; var a = D.el('a', (p[0] || '') === n[2] || (n[2] === '' && p[0] === 'ch') ? 'on' : '', n[1]); a.href = n[0]; nav.appendChild(a); });
    railNode.appendChild(nav);
    if (p[0] === 'ch' && chapters[p[1]]) {
      var c = chapters[p[1]], box = D.el('div', 'chnav'); var h = D.el('a', 'chtitle'); h.href = '#/ch/' + c.id; h.appendChild(D.el('span', 'tag', c.band + ' · ' + c.n)); h.appendChild(D.el('b', null, c.title)); box.appendChild(h);
      D.PARTS.forEach(function (pt) {
        var its = D.items(c, pt[0]); if (!its.length) return; var open = p[2] === pt[0];
        var all = its.every(function (i) { return D.isDone(c.id, pt[0], i.id); });
        var a = D.el('a', 'pt' + (open ? ' on' : '') + (all ? ' done' : ''), pt[1]); a.href = '#/ch/' + c.id + '/' + pt[0]; box.appendChild(a);
        if (open && its.length > 1) its.forEach(function (it) { var s = D.el('a', 'it' + (p[3] === it.id || (!p[3] && it === its[0]) ? ' on' : '') + (D.isDone(c.id, pt[0], it.id) ? ' done' : ''), it.title || it.id); s.href = '#/ch/' + c.id + '/' + pt[0] + '/' + encodeURIComponent(it.id); box.appendChild(s); });
      });
      railNode.appendChild(box);
    }
    var pr = D.lang.practice; if (pr) { var a2 = D.el('a', 'practice', 'Practise in ' + pr.name); a2.href = pr.url; railNode.appendChild(a2); }
  }
  D.renderRail = renderRail;

  D.start = function () {
    host = document.getElementById('page'); railNode = document.getElementById('rail'); dockNode = document.getElementById('dock');
    document.documentElement.dataset.theme = (D.get('set', {}).theme) || 'light'; document.documentElement.lang = 'en';
    if (D.dock.mount) D.dock.mount(dockNode);
    window.addEventListener('hashchange', route);
    document.addEventListener('keydown', function (e) { if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); if (D.dock.focus) D.dock.focus(); } });
    route();
  };
  return D;
})();
