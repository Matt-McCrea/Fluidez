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
  /* Desk.errorItem: one entry of the 'errs' store, enough to ask the question again as it was.
   *   { ref, q, x, given, rule, ts,
   *     kind: 'choose' | 'gap' | 'type' | 'order' | 'fix'   (the exercise kind; absent for pages that only keep text),
   *     item: the ORIGINAL item object of that kind, exactly as D.sets[kind] takes it (choose: {q,x?,en?,options,answer,why?}, gap: {q,x,en?,why?},
   *           type: {en,x,alts?,why?}, order: {en,x,chips?,why?}), plus _ref: the ref to clear when it is later answered right }
   * One entry per question: the same ref + q replaces the old one. Desk.errorClear(ref, q) removes it (answered right, shown or self-accepted). */
  function sameQ(a, b) { return a.ref === b.ref && a.q && a.q === b.q && !/: $/.test(a.q); }
  D.error = function (e) { D.update('errs', [], function (a) { e.ts = D.now(); a = a.filter(function (z) { return !sameQ(z, e); }); a.unshift(e); return a.slice(0, 400); }); };
  D.errorClear = function (ref, q) { if (!ref || !q) return; D.update('errs', [], function (a) { var b = a.filter(function (z) { return !(z.ref === ref && z.q === q); }); return b.length === a.length ? undefined : b; }); };

  D.done = function (ch, part, id) {
    D.update('prog', { done: {} }, function (p) {
      p.done = p.done || {}; var k = ch + '/' + part + '/' + id;
      if (!p.done[k]) p.done[k] = D.now();
      if (p.half) delete p.half[k];
      lastLesson(p, ch, part, id);
    });
    renderRail();
  };
  function lastLesson(p, ch, part, id) {
    if (part !== 'lesson') return;
    var c = D.courseChapter(ch), i = c ? c.lessons.map(function (l) { return l.id; }).indexOf(id) : -1;
    if (c && i >= 0) p.lastLesson = { ch: ch, lesson: id, band: c.band, n: c.n, i: i + 1, ts: D.now() };
  }
  D.isDone = function (ch, part, id) { var p = D.get('prog', {}); return !!(p.done && p.done[ch + '/' + part + '/' + id]); };
  D.PARTS = [['lesson', 'Lessons'], ['story', 'Story'], ['texts', 'Reading'], ['hear', 'Listening'], ['listen', 'Listening'], ['translate', 'Translation'], ['scene', 'Conversation'], ['talk', 'Speaking'], ['write', 'Writing'], ['test', 'Unit test']];
  /* the name of a part in a unit: where a unit has a listening step of its own, writing down what you hear is called Dictation */
  D.partName = function (part, ch) { var c = ch && D.courseChapter(ch.id || ch), r = D.PARTS.filter(function (x) { return x[0] === part; })[0]; if (part === 'listen' && c && (c.counts || {}).hear) return 'Dictation'; return r ? r[1] : part; };
  D.PARTWHAT = { lesson: 'Explanation, words and exercises.', story: 'The next part of the story that runs through the course.', texts: 'Short texts on this theme.', hear: 'Listen, answer the questions, then read what was said.', listen: 'Hear it, then write down what you hear.', translate: 'Put a paragraph into LANG, or take a LANG text into English and back.', scene: 'A conversation where you write one side.', talk: 'Questions to answer out loud, with model answers to hear.', write: 'Your own writing, with a checklist and a model to compare.', test: 'Questions on the whole unit. Take it whenever you like.' };
  D.LEVELS = { A1: ['beginner', 'You know little or nothing. You will learn to introduce yourself, ask for things, say what you like and what happened.'], A2: ['elementary', 'You can manage simple exchanges. You will learn to tell a story about the past, compare, make plans and deal with everyday problems.'], B1: ['intermediate', 'You can hold a conversation on familiar things. You will learn to give opinions, argue, imagine and describe at length.'], B2: ['upper intermediate', 'You talk easily about most things. You will learn to build an argument, report, and write formally.'], C1: ['advanced', 'You are comfortable almost everywhere. You will learn irony, precision and an academic and critical voice.'] };
  D.levelText = function (b) { var l = D.lang && D.lang.levels; return l && l[b] || (D.LEVELS[b] || ['', ''])[1]; };
  D.levelName = function (b) { return b + (D.LEVELS[b] ? ' ' + D.LEVELS[b][0] : ''); };
  D.unitName = function (c) { c = D.courseChapter(c.id) || c; if (c.library) return 'More reading'; if (!c.optional) return 'Unit ' + c.n; var k = 0; D.course().chapters.some(function (x) { if (x.optional && x.band === c.band) k++; return x.id === c.id; }); return 'Extra unit ' + k; };
  D.units = function (band) { return D.course().chapters.filter(function (c) { return !c.library && (!band || c.band === band); }); };
  D.steps = function (chId) { var c = D.courseChapter(chId); return c && c.steps ? c.steps.map(function (s) { return { part: s[0], id: s[1], title: s[2], te: s[3] || '' }; }) : []; };
  D.stepHash = function (chId, st) { return '#/ch/' + chId + '/' + st.part + '/' + encodeURIComponent(st.id); };
  D.stepState = function (chId, st) { var p = D.get('prog', {}), k = chId + '/' + st.part + '/' + st.id; return p.done && p.done[k] ? 'done' : p.half && p.half[k] ? 'half' : ''; };
  D.half = function (ch, part, id) { D.update('prog', { done: {} }, function (p) { p.half = p.half || {}; p.half[ch + '/' + part + '/' + id] = D.now(); lastLesson(p, ch, part, id); }); renderRail(); };
  D.setting = function (k) { return D.get('set', {})[k]; };
  D.lessonTitle = function (l) { var n = D.el('span', 'ltitle'); n.appendChild(D.el('span', null, l.title)); if (l.te) { var t = D.el('span', 'te', l.te); t.lang = D.lang.bcp; t.dir = D.lang.dir; n.appendChild(t); } return n; };
  /* what comes next: the first step not done of the unit last worked in, else of the first unit at the chosen level */
  D.nextStep = function () {
    var p = D.get('prog', {}), done = p.done || {}, best = null, bt = 0;
    Object.keys(done).concat(Object.keys(p.half || {})).forEach(function (k) { var ch = k.split('/')[0], t = done[k] || p.half[k], c = D.courseChapter(ch); if (c && !c.library && t > bt) { bt = t; best = ch; } });
    var list = D.units().filter(function (c) { return !c.optional; }), start = D.setting('startBand') || '', i = best ? list.map(function (c) { return c.id; }).indexOf(best) : -1;
    if (best && i < 0) { var oc = D.courseChapter(best), os = D.steps(best).filter(function (s) { return D.stepState(best, s) !== 'done'; })[0]; if (os) return { c: oc, st: os }; }
    if (i < 0) { i = 0; if (start) list.some(function (c, k) { if (c.band === start) { i = k; return true; } return false; }); }
    for (var k = i; k < list.length; k++) { var st = D.steps(list[k].id).filter(function (s) { return D.stepState(list[k].id, s) === ''; })[0]; if (st) return { c: list[k], st: st }; }
    return null;
  };
  /* items of a part, from a loaded chapter */
  D.items = function (c, part) {
    switch (part) {
      case 'lesson': return c.lessons || [];
      case 'story': return c.story || [];
      case 'texts': return c.texts || [];
      case 'hear': return c.hear || [];
      case 'listen': return c.dictation || [];
      case 'translate': return (c.translate || []).concat((c.back || []).map(function (b) { return Object.assign({ back: true }, b); }));
      case 'scene': return c.scenes || [];
      case 'talk': return c.talk || [];
      case 'write': return c.writing || [];
      case 'test': return (c.test || []).length ? [{ id: 'test', title: 'Unit test', items: c.test }] : [];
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
      case 'regex': if (c.pattern) { try { return { pass: new RegExp(String(c.pattern).replace(/\\\\|\\b/g, function (m) { return m === '\\b' ? WB : m; }), c.flags || 'i').test(text), detail: '' }; } catch (e) { return { pass: true, detail: '' }; } }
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

  /* one full stop at the end, never two */
  D.dot = function (s) { s = String(s == null ? '' : s).trim(); return /[.!?\u2026]["\u201D)]?$/.test(s) ? s : s + '.'; };
  /* what to say when an answer is right but for an accent: the note says "Right" itself, so it is not said twice */
  D.nearText = function (g) { var n = g.note || 'Mind the accents.'; return D.dot(/^Right\b/.test(n) ? n : 'Right. ' + n); };
  D.input = function (opts) {
    opts = opts || {};
    var i = document.createElement(opts.area ? 'textarea' : 'input'); if (!opts.area) i.type = 'text'; else i.rows = opts.rows || 3;
    i.className = 'field' + (opts.cls ? ' ' + opts.cls : ''); i.lang = D.lang.bcp; i.dir = D.lang.dir; i.spellcheck = false; i.autocapitalize = 'off'; i.autocomplete = 'off';
    i.setAttribute('autocorrect', 'off'); if (opts.label) i.setAttribute('aria-label', opts.label); if (opts.value) i.value = opts.value; if (opts.placeholder) i.placeholder = opts.placeholder;
    i.addEventListener('focus', function () { lastField = i; accentBar(); });
    return i;
  };
  var lastField = null, bar = null;
  /* the letters bar floats near the field being typed in, at the nearest place where it covers no control (and no text, if there is such a place) */
  function placeBar() {
    if (!bar || !lastField || !bar.classList.contains('on') || !lastField.isConnected) return;
    var r = lastField.getBoundingClientRect(), W = window.innerWidth, H = window.innerHeight, w = bar.offsetWidth || 300, h = bar.offsetHeight || 44;
    function rects(sel, t) { return [].slice.call(document.querySelectorAll(sel)).map(function (e) { return bar.contains(e) ? null : e.getBoundingClientRect(); }).filter(function (q) { return q && q.width > 0 && q.height > 0 && q.bottom > 0 && q.top < H; }); }
    var hard = rects('button,a,input,textarea,select,summary,.fb,.topbar,#rail'), soft = rects('#page p,#page li,#page span.muted,#page div.muted,#page h1,#page h2,#page h3,#page label,#page td,#page .sent,#page .tx,#dock *');
    function clear(x, y, list) { return !list.some(function (q) { return x < q.right + 2 && x + w > q.left - 2 && y < q.bottom + 2 && y + h > q.top - 2; }); }
    if (lastField.accSlot && lastField.accSlot.isConnected) { var q0 = lastField.accSlot.getBoundingClientRect(); if (q0.top > 70 && q0.bottom < H) { bar.style.visibility = ''; bar.style.top = q0.top + 'px'; bar.style.left = q0.left + 'px'; return; } }
    var xs = [r.left, r.right - w, r.right + 8, r.left - w - 8, r.left + (r.width - w) / 2].map(function (x) { return Math.max(8, Math.min(x, W - w - 8)); }), spots = [], mid = r.top + r.height / 2;
    for (var y = 6; y <= H - h - 4; y += 6) xs.forEach(function (x, i) { spots.push({ x: x, y: y, d: Math.max(0, r.top - y - h, y - r.bottom) - (y > r.top ? 4 : 0) + i * 3 + (i > 1 ? 30 : 0) + (i > 1 && x + w > r.left && x < r.right ? 0 : Math.abs(y + h / 2 - mid) / 4) }); });
    spots.sort(function (a, b) { return a.d - b.d; });
    var got = null; [hard.concat(soft), hard].some(function (l, k) { for (var i = 0; i < spots.length; i++) { if (!k && spots[i].d > 170) break; if (clear(spots[i].x, spots[i].y, l)) { got = spots[i]; return true; } } return false; });
    bar.style.visibility = got ? '' : 'hidden'; if (!got) return;
    bar.style.top = got.y + 'px'; bar.style.left = got.x + 'px';
  }
  var placing = 0; function placeSoon() { if (!placing) placing = requestAnimationFrame(function () { placing = 0; placeBar(); }); }
  function accentBar() {
    if (!D.lang.accents || !D.lang.accents.length) return;
    if (!bar) {
      bar = D.el('div', 'accentbar'); bar.setAttribute('aria-label', 'Letters'); bar.lang = D.lang.bcp;
      D.lang.accents.forEach(function (a) { var b = D.btn(a, 'acc'); b.tabIndex = -1; b.addEventListener('mousedown', function (e) { e.preventDefault(); insert(a); }); bar.appendChild(b); });
      document.body.appendChild(bar);
      window.addEventListener('scroll', placeSoon, true); window.addEventListener('resize', placeSoon); document.addEventListener('input', function (e) { if (e.target === lastField) placeSoon(); }); document.addEventListener('click', function () { setTimeout(placeSoon, 30); });
    }
    bar.classList.add('on'); placeBar(); setTimeout(placeSoon, 60); setTimeout(placeSoon, 180);
  }
  document.addEventListener('focusout', function () { setTimeout(function () { var a = document.activeElement; if (bar && !(a && a.classList && a.classList.contains('field'))) bar.classList.remove('on'); }, 50); });
  function insert(a) {
    var f = lastField; if (!f) return; f.focus(); var s = f.selectionStart, e = f.selectionEnd;
    f.value = f.value.slice(0, s) + a + f.value.slice(e); f.selectionStart = f.selectionEnd = s + a.length; f.dispatchEvent(new Event('input', { bubbles: true }));
  }

  /* ---- audio ---- */
  /* \b that knows accented, Cyrillic and Arabic letters */
  var WC = '[0-9A-Za-z_\\u00C0-\\u024F\\u0400-\\u04FF\\u0600-\\u06FF]', WB = '(?:(?<=' + WC + ')(?!' + WC + ')|(?<!' + WC + ')(?=' + WC + '))';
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
      return playBuf(buf.slice(c.off, c.off + c.len), rate);
    }).catch(function () { D.toast('That recording could not be loaded.'); return false; });
  };
  function playBuf(buf, rate) {
    if (!player) player = new Audio(); var h = new Uint8Array(buf, 0, 2), url = URL.createObjectURL(new Blob([buf], { type: h[0] === 255 && (h[1] & 0xF6) === 0xF0 ? 'audio/aac' : 'audio/mpeg' }));
    return new Promise(function (ok) {
      player.onended = function () { URL.revokeObjectURL(url); ok(true); }; player.onerror = function () { URL.revokeObjectURL(url); ok(false); }; player.onpause = function () { if (!player.ended) ok(false); };
      player.src = url; player.playbackRate = rate || 1; var p = player.play(); if (p && p.catch) p.catch(function () { ok(false); });
    });
  }
  D.stopAudio = function () { if (window.speechSynthesis) window.speechSynthesis.cancel(); playing++; if (player && !player.paused) player.pause(); };
  D.playAll = function (sents, onIndex, rate) {
    var live = true, i = 0, list = sents.filter(function (s) { return D.hasAudio(s.x); });
    (function next() { if (!live || i >= list.length) { if (onIndex) onIndex(null); return; } var s = list[i++]; if (onIndex) onIndex(s); D.say(s, rate).then(function (ok) { if (ok) setTimeout(next, 180); else { live = false; if (onIndex) onIndex(null); } }); })();
    return { stop: function () { live = false; D.stopAudio(); if (onIndex) onIndex(null); } };
  };
  /* sound: the desk's own clip, else the phone app's recording, else the browser's voice */
  var phone = null, phoneP = null, synth = window.speechSynthesis || null;
  function phoneMap() {
    var a = D.lang.practice && D.lang.practice.audio; if (!a) return Promise.resolve(null);
    if (!phoneP) phoneP = D.script(a.js).then(function () { phone = window[a.glob] || {}; return phone; }, function () { return null; });
    return phoneP;
  }
  function phoneRef(x) {
    var a = D.lang.practice && D.lang.practice.audio; if (!phone || !a) return null;
    var t = String(x).replace(/\s*\([^)]*\)\s*$/, '').replace(/…/g, '').trim(), r = phone[t + (a.suffix || '')] || phone[t.replace(/[.!?¡¿]+/g, '').trim() + (a.suffix || '')] || phone[t.charAt(0).toLowerCase() + t.slice(1) + (a.suffix || '')];
    if (!r) return null; var h = r.indexOf('#'), q = r.slice(h + 1).split(','); return { url: a.base + r.slice(0, h), off: +q[0], len: +q[1] };
  }
  function browserVoice() { if (!synth) return null; var b = D.lang.bcp.slice(0, 2), vs = synth.getVoices().filter(function (v) { return v.lang && v.lang.slice(0, 2) === b; }); return vs.filter(function (v) { return /419|CO|MX|US/.test(v.lang) && b === 'es'; })[0] || vs.filter(function (v) { return v.lang === D.lang.bcp; })[0] || vs[0] || null; }
  var say0 = D.say;
  D.say = function (sent, rate) {
    var x = typeof sent === 'string' ? sent : sent.x;
    if (clips[D.hash(x)]) return say0(sent, rate);
    D.stopAudio(); var turn = playing;
    return phoneMap().then(function () {
      if (turn !== playing) return false; var r = phoneRef(x);
      if (r) { if (!bundles[r.url]) bundles[r.url] = fetch(r.url).then(function (q) { if (!q.ok) throw new Error('audio'); return q.arrayBuffer(); }).catch(function (e) { delete bundles[r.url]; throw e; });
        return bundles[r.url].then(function (buf) { if (turn !== playing) return false; return playBuf(buf.slice(r.off, r.off + r.len), rate); }).catch(function () { return speak(x, rate); }); }
      return speak(x, rate);
    });
  };
  function speak(x, rate) {
    var v = browserVoice(); if (!v) { D.toast('There is no recording for this yet.'); return false; }
    return new Promise(function (ok) { var u = new SpeechSynthesisUtterance(String(x).replace(/\([^)]*\)/g, '').replace(/…/g, '').replace(/\u0301/g, '')); u.voice = v; u.lang = v.lang; u.rate = 0.92 * (rate || 1); u.onend = function () { ok(true); }; u.onerror = function () { ok(false); }; synth.speak(u); });
  }
  D.canSay = function (x) { return !!(x && (clips[D.hash(x)] || (D.lang.practice && D.lang.practice.audio) || browserVoice())); };
  D.sayBtn = function (x) { if (!x || /_{2,}/.test(x) || !D.canSay(x)) return null; var b = D.btn('', 'say', function (e) { e.stopPropagation(); D.say(x); }); b.setAttribute('aria-label', 'Listen: ' + x); b.title = 'Listen'; b.innerHTML = '<svg viewBox="0 0 16 16" width="15" height="15" aria-hidden="true"><path d="M2 6h3l4-3v10l-4-3H2z" fill="currentColor"/><path d="M11 5.2a4 4 0 0 1 0 5.6M12.8 3.4a6.5 6.5 0 0 1 0 9.2" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/></svg>'; return b; };

  /* ---- toast ---- */
  var toastNode; D.toast = function (msg) { if (!toastNode) { toastNode = D.el('div', 'toast'); toastNode.setAttribute('role', 'status'); document.body.appendChild(toastNode); } toastNode.textContent = msg; toastNode.classList.add('on'); clearTimeout(D._t); D._t = setTimeout(function () { toastNode.classList.remove('on'); }, 4200); };

  /* ---- router ---- */
  D.screen = function (name, fn) { screens[name] = fn; };
  D.go = function (h) { if (location.hash === h) route(); else location.hash = h; };
  D.parts = function () { return (location.hash || '#/').replace(/^#\/?/, '').split('/').filter(Boolean).map(decodeURIComponent); };
  var routeTurn = 0;
  function route() {
    var p = D.parts(), turn = ++routeTurn; D.stopAudio(); D.clear(host); host.className = 'page'; window.scrollTo(0, 0); D.dock.rules([]); D.dock.ref(p.join('/'));
    document.body.dataset.screen = p[0] || 'home'; document.body.classList.toggle('nodock', !(p[0] === 'ch' && p[2]) && !(p[0] === 'grammar' && p[1] && D.get('notes', []).some(function (n) { return n.ref === p.join('/'); }))); renderRail();
    function run(name, args) { if (turn !== routeTurn) return; try { if (screens[name]) screens[name](host, args || {}); else host.appendChild(D.el('p', 'muted', 'Nothing here yet.')); } catch (e) { console.error(e); fail(e); } }
    function fail(e) { if (turn !== routeTurn) return; D.clear(host); host.appendChild(D.el('h1', null, 'That page did not open')); host.appendChild(D.el('p', 'muted', String(e && e.message || e))); host.appendChild(D.btn('Try again', 'btn', route)); }
    if (!p.length) return run('home');
    if (p[0] === 'ch') {
      if (!D.courseChapter(p[1])) { location.replace('#/'); return; }
      host.appendChild(D.el('p', 'muted', 'Opening the unit'));
      D.loadChapter(p[1]).then(function (c) {
        if (turn !== routeTurn) return; D.clear(host); renderRail();
        if (p[2] && !c.library) D.update('prog', { done: {} }, function (pr) { pr.last = location.hash; });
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
    var seq = D.steps(c.id), at = seq.findIndex(function (s) { return s.part === part && s.id === id; }), n = seq[at + 1];
    return at >= 0 && n ? D.stepHash(c.id, n) : '#/ch/' + c.id;
  };
  D.prevHash = function (c, part, id) {
    var seq = D.steps(c.id), at = seq.findIndex(function (s) { return s.part === part && s.id === id; }); return at > 0 ? D.stepHash(c.id, seq[at - 1]) : '#/ch/' + c.id;
  };
  D.stepHeader = function (host, c, part, item) {
    var its = D.items(c, part), at = its.map(function (i) { return i.id; }).indexOf(item.id) + 1, pn = D.partName(part, c);
    var bar = D.el('div', 'stepbar'), left = D.el('div', 'kicker'), u = D.el('a', null, c.band + ' ' + D.unitName(c) + ', ' + c.title); u.href = '#/ch/' + c.id; left.appendChild(u);
    left.appendChild(document.createTextNode(' · ' + (part === 'lesson' ? 'Lesson' : pn) + (its.length > 1 ? ' ' + at + ' of ' + its.length : '')));
    var nav = D.el('div', 'row'), pv = D.el('a', 'btn small', 'Previous'), nx = D.el('a', 'btn small', 'Next'); pv.href = D.prevHash(c, part, item.id); nx.href = D.nextHash(c, part, item.id); nav.appendChild(pv); nav.appendChild(nx);
    bar.appendChild(left); bar.appendChild(nav); host.appendChild(bar);
    var h = D.el('h1', null, item.title || pn); host.appendChild(h);
    if (item.te && item.te !== item.title) { var t = D.el('div', 'te big', item.te); t.lang = D.lang.bcp; t.dir = D.lang.dir; host.appendChild(t); }
    return h;
  };
  D.topicLinks = function (host, item) { var gl = D.el('p', 'topiclinks'); host.appendChild(gl); D.script('data/grammar.js' + ver()).then(function () { var ps = []; (window.DESK_GRAMMAR || { groups: [] }).groups.forEach(function (g) { g.pages.forEach(function (p) { if ((p.lessons || []).indexOf(item.id) >= 0) ps.push(p); }); }); if (!ps.length) return; gl.appendChild(document.createTextNode('In the grammar book: ')); ps.slice(0, 3).forEach(function (p, i) { if (i) gl.appendChild(document.createTextNode(', ')); var a = D.el('a', null, p.title); a.href = '#/grammar/' + p.id; gl.appendChild(a); }); }, function () {}); };
  D.footer = function (c, part, id, opts) {
    opts = opts || {}; var f = D.el('div', 'pagefoot'), ask = D.el('div', 'askbox'), nh = D.nextHash(c, part, id), nst = D.steps(c.id).filter(function (s) { return D.stepHash(c.id, s) === nh; })[0];
    ask.setAttribute('aria-live', 'polite');
    function label() { return nst ? 'Next: ' + nst.title : 'Back to the unit'; }
    function leave() { D.go(nh); }
    var main = D.btn(D.isDone(c.id, part, id) ? label() : 'I have finished this', 'btn primary', function () {
      D.clear(ask); if (D.isDone(c.id, part, id)) { leave(); return; }
      var st = opts.check ? opts.check() : null, sum = opts.summary ? opts.summary() : null;
      if (st && st.left > 0) {
        var box = D.el('div', 'panel'); box.appendChild(D.el('b', null, st.left + ' ' + (st.left === 1 ? (st.one || 'answer is') : (st.what || 'answers are')) + ' not finished.')); box.appendChild(D.el('p', 'muted', 'You can go on and come back. This step will show a half tick until then.'));
        if (sum) box.appendChild(sum);
        var r = D.el('div', 'row'); r.appendChild(D.btn('Go on anyway', 'btn primary', function () { D.half(c.id, part, id); leave(); })); r.appendChild(D.btn('Stay here', 'btn', function () { D.clear(ask); })); box.appendChild(r); ask.appendChild(box); box.scrollIntoView({ block: 'nearest' }); return;
      }
      D.done(c.id, part, id);
      var ok = D.el('div', 'panel'); ok.appendChild(D.el('b', null, 'Finished.')); if (sum) ok.appendChild(sum);
      var left = D.steps(c.id).filter(function (s) { return D.stepState(c.id, s) !== 'done'; }).length; ok.appendChild(D.el('p', 'muted', left ? left + (left === 1 ? ' step' : ' steps') + ' left in this unit.' : 'That was the last step of this unit.'));
      var r2 = D.el('div', 'row'); r2.appendChild(D.btn(label(), 'btn primary', leave)); r2.appendChild(D.btn('See the unit', 'btn ghost', function () { D.go('#/ch/' + c.id); })); ok.appendChild(r2); ask.appendChild(ok); main.hidden = true; ok.scrollIntoView({ block: 'nearest' });
    });
    f.appendChild(main); f.appendChild(D.btn('Back to the unit', 'btn ghost', function () { D.go('#/ch/' + c.id); }));
    var w = D.el('div'); w.appendChild(f); w.appendChild(ask); return w;
  };

  /* ---- left rail ---- */
  D.brand = function () { return D.lang.code === 'es' ? 'Fluidez' : (D.lang.practice && D.lang.practice.name) || D.lang.name; };
  var NAV = [['#/', 'Home', '', 'What to do next'], ['#/lessons', 'Lessons', 'lessons', 'Every unit and lesson'], ['#/grammar', 'Grammar', 'grammar', 'Look up a tense or a rule'], ['#/verbs', 'Verbs', 'verbs', 'All the forms of a verb'], ['#/reading', 'Reading', 'reading', 'Stories and texts'], ['#/practice', 'Extra practice', 'practice', 'Exercises outside the units'], ['#/mywork', 'My work', 'mywork', 'Writing, words, notes, mistakes'], ['#/settings', 'Settings', 'settings', '']];
  function renderRail() {
    if (!railNode) return; D.clear(railNode); var p = D.parts();
    var brand = D.el('a', 'brand'); brand.href = '#/'; brand.appendChild(D.el('b', null, D.brand())); brand.appendChild(D.el('span', null, D.lang.name)); railNode.appendChild(brand);
    var nav = D.el('nav', 'nav'); nav.setAttribute('aria-label', 'Main');
    NAV.forEach(function (n) { if (n[2] === 'practice' && !(D.rooms && D.rooms.length)) return; if (n[2] === 'verbs' && !D.lang.conj) return; var lib = p[0] === 'ch' && (D.courseChapter(p[1]) || {}).library, on = (p[0] || '') === n[2] || (n[2] === 'lessons' && p[0] === 'ch' && !lib) || (n[2] === 'reading' && lib); var a = D.el('a', on ? 'on' : '', n[1]); a.href = n[0]; if (n[3]) { a.title = n[3]; a.appendChild(D.el('small', null, n[3])); } nav.appendChild(a); });
    railNode.appendChild(nav);
    if (p[0] === 'ch') {
      var c = D.courseChapter(p[1]); if (c && !c.library) {
        var box = D.el('div', 'chnav'), h = D.el('a', 'chtitle'); h.href = '#/ch/' + c.id; h.appendChild(D.el('span', 'tag', c.band + ' ' + D.unitName(c))); h.appendChild(D.el('b', null, c.title)); box.appendChild(h);
        var steps = D.steps(c.id);
        D.PARTS.forEach(function (pt) {
          var its = steps.filter(function (x) { return x.part === pt[0]; }); if (!its.length) return; var open = p[2] === pt[0], nd = its.filter(function (x) { return D.stepState(c.id, x) === 'done'; }).length;
          var a = D.el('a', 'pt' + (open ? ' on' : '')); a.appendChild(D.el('span', null, D.partName(pt[0], c))); a.appendChild(D.el('span', 'cnt' + (nd === its.length ? ' all' : ''), nd + ' of ' + its.length)); a.href = D.stepHash(c.id, its[0]); if (its.length > 1) { var nx = its.filter(function (x) { return D.stepState(c.id, x) !== 'done'; })[0]; if (nx) a.href = D.stepHash(c.id, nx); } box.appendChild(a);
          if (open && its.length > 1) its.forEach(function (it, i) { var s = D.el('a', 'it ' + D.stepState(c.id, it) + (decodeURIComponent(p[3] || its[0].id) === it.id ? ' on' : '')); s.appendChild(D.el('span', 'no', String(i + 1))); s.appendChild(D.el('span', null, it.title)); s.href = D.stepHash(c.id, it); box.appendChild(s); });
        });
        railNode.appendChild(box);
      }
    }
    if (D.lang.practice) { var a2 = D.el('a', 'practice', 'Practise on your phone'); a2.href = '#/phone'; railNode.appendChild(a2); }
  }
  D.renderRail = renderRail;

  D.start = function () {
    host = document.getElementById('page'); var mid = D.el('div', 'mid'), top = D.el('header', 'topbar'); host.parentNode.insertBefore(mid, host); mid.appendChild(top); mid.appendChild(host); D.topNode = top; railNode = document.getElementById('rail'); dockNode = document.getElementById('dock');
    document.documentElement.dataset.theme = (D.get('set', {}).theme) || 'light'; document.documentElement.lang = 'en';
    if (D.dock.mount) D.dock.mount(dockNode); if (D.search && D.search.mount) D.search.mount(top); var nb = D.btn('Notes', 'btn small notesbtn', function () { document.body.classList.toggle('nodock'); }); nb.title = 'Show or hide the side column'; top.appendChild(nb); document.title = D.brand() + ': ' + D.lang.name;
    window.addEventListener('hashchange', route);
    document.addEventListener('keydown', function (e) { if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); if (D.search) D.search.focus(); else if (D.dock.focus) D.dock.focus(); } });
    route();
  };
  return D;
})();
