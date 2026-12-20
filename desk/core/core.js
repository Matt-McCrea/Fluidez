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
  D.storeKeys = ['prog', 'ans', 'notes', 'words', 'errs', 'writing', 'back', 'set', 'rev'];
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
   * One entry per question: the same ref + q replaces the old one.
   * Desk.errorClear(ref, q): the question was answered right. On the day of the mistake the entry stays, with fixed = when, and is asked again;
   * on a later day it goes. An entry that cannot be asked again (no kind) goes at once. Desk.errorDrop(ref, q): what was written is kept and not marked ("Keep mine"). */
  D.day = function (ts) { var d = new Date(ts == null ? D.now() : ts); return Math.floor((d.getTime() - d.getTimezoneOffset() * 60000) / 86400000); };
  function sameQ(a, b) { return a.ref === b.ref && a.q && a.q === b.q && !/: $/.test(a.q); }
  D.error = function (e) { D.update('errs', [], function (a) { e.ts = D.now(); a = a.filter(function (z) { return !sameQ(z, e); }); a.unshift(e); return D.capErrors(a); }); };
  /* a full list: over 400 the newest that were put right go first, for the review asks the oldest first; nothing that still waits is dropped under 800 */
  D.capErrors = function (a) { a = a.slice(); for (var i = 0; i < a.length && a.length > 400;) { if (a[i].fixed) a.splice(i, 1); else i++; } return a.slice(0, 800); };
  function errOut(ref, q, keep) { if (!ref || !q) return; D.update('errs', [], function (a) { var hit = 0, b = a.filter(function (z) { if (!(z.ref === ref && z.q === q)) return true; hit++; if (!keep || !z.kind || D.day(z.ts) < D.day()) return false; if (!z.fixed) z.fixed = D.now(); return true; }); return hit ? b : undefined; }); }
  D.errorClear = function (ref, q) { errOut(ref, q, true); missOut(ref); };
  /* what the last unit test showed missing: prog.miss[ch] = { '<ch>/test#n': lesson id }, set when the test is checked.
     A question leaves when it is answered right later (review, the earlier questions of a lesson or test, the test again). */
  D.missOf = function (ch) { var m = D.get('prog', {}).miss; return m && m[ch] || null; };
  D.setMiss = function (ch, m) { D.update('prog', { done: {} }, function (p) { p.miss = p.miss || {}; p.miss[ch] = m; }); };
  function missOut(ref) { var m = /^(.+)\/test#\d+$/.exec(ref || ''), cur = m && D.missOf(m[1]); if (!cur || !Object.prototype.hasOwnProperty.call(cur, ref)) return; D.update('prog', { done: {} }, function (p) { delete p.miss[m[1]][ref]; }); }
  D.errorDrop = function (ref, q) { errOut(ref, q, false); };
  /* questions of earlier lessons and units that came back: 'rev' store, one record a question {n: right, c: asked, d: day}. Right at two such reviews: not asked again. */
  D.revKey = function (ch, kind, it) { return ch + '|' + D.hash(kind + '|' + (it.q || it.en || it.bad || '') + '|' + (it.x || '')); };
  D.revDone = function (k) { var r = D.get('rev', {})[k]; return !!(r && r.n >= 2); };
  D.reviewed = function (k, right) { D.update('rev', {}, function (o) { var r = o[k] || { n: 0, c: 0, d: 0 }; if (r.d === D.day()) return; r.d = D.day(); r.c++; if (right) r.n++; o[k] = r; }); };

  /* o.k: ticked with 'I already know', not worked through: prog.knew marks it, so that nothing of it comes back for practice, and the place of the phone does not move */
  D.done = function (ch, part, id, o) {
    D.update('prog', { done: {} }, function (p) {
      p.done = p.done || {}; var k = ch + '/' + part + '/' + id;
      if (!p.done[k]) p.done[k] = D.now();
      if (o && o.k) { p.knew = p.knew || {}; p.knew[k] = 1; } else if (p.knew) delete p.knew[k];
      if (p.half) delete p.half[k];
      if (!(o && o.k)) lastLesson(p, ch, part, id);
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
  D.unitName = function (c) { c = D.courseChapter(c.id) || c; if (c.library) return 'More reading'; if (c.bridge) return 'Bridge unit'; if (!c.optional) return 'Unit ' + c.n; var k = 0; D.course().chapters.some(function (x) { if (x.optional && x.band === c.band) k++; return x.id === c.id; }); return 'Extra unit ' + k; };
  D.units = function (band) { return D.course().chapters.filter(function (c) { return !c.library && (!band || c.band === band); }); };
  D.steps = function (chId) { var c = D.courseChapter(chId); return c && c.steps ? c.steps.map(function (s) { return { part: s[0], id: s[1], title: s[2], te: s[3] || '' }; }) : []; };
  D.stepHash = function (chId, st) { return '#/ch/' + chId + '/' + st.part + '/' + encodeURIComponent(st.id); };
  D.stepState = function (chId, st) { var p = D.get('prog', {}), k = chId + '/' + st.part + '/' + st.id; return p.done && p.done[k] ? 'done' : p.half && p.half[k] ? 'half' : ''; };
  D.half = function (ch, part, id) { D.update('prog', { done: {} }, function (p) { p.half = p.half || {}; p.half[ch + '/' + part + '/' + id] = D.now(); lastLesson(p, ch, part, id); }); renderRail(); };
  /* what was answered in a lesson, or the score of a test: for the pages that do not load the unit. [answered, in all] */
  D.gotOf = function (ch, part, id) { var g = D.get('prog', {}).got; return g && g[ch + '/' + part + '/' + id] || null; };
  D.setGot = function (ch, part, id, a, t) { var o = D.gotOf(ch, part, id); if (o && o[0] === a && o[1] === t) return; D.update('prog', { done: {} }, function (p) { p.got = p.got || {}; p.got[ch + '/' + part + '/' + id] = [a, t]; }); };
  /* the lessons a test says to look at again, at most three: for Home */
  D.lookOf = function (ch) { var l = D.get('prog', {}).look; return l && l[ch] || []; };
  D.setLook = function (ch, ids) { D.update('prog', { done: {} }, function (p) { p.look = p.look || {}; p.look[ch] = ids; }); };
  D.setting = function (k) { return D.get('set', {})[k]; };
  /* the learner's own band: the furthest unit with a lesson done or gone on from, or the band chosen to start at; A1 if none */
  D.myBand = function () {
    var p = D.get('prog', {}), ids = D.units().map(function (c) { return c.id; }), far = -1;
    [p.done || {}, p.half || {}].forEach(function (o) { Object.keys(o).forEach(function (k) { var m = /^([^\/]+)\/lesson\//.exec(k), i = m ? ids.indexOf(m[1]) : -1; if (i > far) far = i; }); });
    var c = far >= 0 ? D.courseChapter(ids[far]) : null, sb = D.setting('startBand') || '';
    return c && (!sb || c.band >= sb) ? c.band : sb || 'A1';
  };
  /* a language whose letters are typed on Latin keys (Greek): the keys can be switched off, to write a name in Latin letters. Remembered */
  D.keysOn = function () { return D.setting('keys') !== false; };
  D.lessonTitle = function (l) { var n = D.el('span', 'ltitle'); n.appendChild(D.el('span', null, l.title)); if (l.te) { var t = D.el('span', 'te', l.te); t.lang = D.lang.bcp; t.dir = D.lang.dir; n.appendChild(t); } return n; };
  /* the order in which the steps of a unit are offered (Next, Previous, Home): the lessons, then the rest.
     In a unit of more than four lessons the story starts after the third and goes on after the sixth (or after the last). */
  D.order = function (chId) {
    var st = D.steps(chId), ls = st.filter(function (s) { return s.part === 'lesson'; }), sy = st.filter(function (s) { return s.part === 'story'; }), out = [], used = [];
    if (ls.length < 5 || !sy.length) return st;
    ls.forEach(function (s, i) { out.push(s); var k = i === 2 ? sy[0] : i === Math.min(5, ls.length - 1) ? sy[1] : null; if (k) { out.push(k); used.push(k); } });
    return out.concat(st.filter(function (s) { return s.part !== 'lesson' && used.indexOf(s) < 0; }));
  };
  /* how many lessons of the unit must be done before this part of its story is offered */
  D.storyAfterLesson = function (chId, storyId) { var o = D.order(chId), at = o.map(function (s) { return s.part === 'story' ? s.id : ''; }).indexOf(storyId); return o.slice(0, Math.max(at, 0)).filter(function (s) { return s.part === 'lesson'; }).length; };
  function lessonTally(chId) { var ls = D.steps(chId).filter(function (s) { return s.part === 'lesson'; }); return { d: ls.filter(function (s) { return D.stepState(chId, s) === 'done'; }).length, t: ls.length }; }
  D.lessonTally = lessonTally;
  /* a unit is done when its lessons and its test are done; the rest may be left out */
  D.unitDone = function (chId) {
    var l = lessonTally(chId), te = D.steps(chId).filter(function (s) { return s.part === 'test'; });
    if (!D.steps(chId).length) return false;
    return l.d === l.t && te.every(function (s) { return D.stepState(chId, s) === 'done'; });
  };
  /* where the learner is: the unit of the last lesson finished (or gone on from), unless a starting place was chosen since. Reading ahead, tests and extra steps never move it. */
  D.place = function () {
    var p = D.get('prog', {}), best = null, bt = 0;
    [p.done || {}, p.half || {}].forEach(function (o) { Object.keys(o).forEach(function (k) { var m = /^([^\/]+)\/lesson\//.exec(k), c = m && D.courseChapter(m[1]); if (c && !c.library && o[k] > bt) { bt = o[k]; best = m[1]; } }); });
    var sa = D.setting('startAt'); if (sa && sa.ts > bt && D.courseChapter(sa.ch)) return sa.ch;
    /* nothing of a lesson yet: the unit of the newest step done (a test taken first) */
    if (!best && !sa) Object.keys(p.done || {}).forEach(function (k) { var c = D.courseChapter(k.split('/')[0]); if (c && !c.library && !c.optional && p.done[k] > bt) { bt = p.done[k]; best = c.id; } });
    return best;
  };
  D.startAt = function (chId) { D.update('set', {}, function (o) { var c = D.courseChapter(chId); o.startBand = c.band; o.startAt = { ch: chId, ts: D.now() }; }); };
  /* the next step of one unit: the first not begun, else the first left half done. One rule for Home, Lessons and the unit page. */
  D.nextIn = function (chId) {
    var o = D.order(chId); return o.filter(function (s) { return D.stepState(chId, s) === ''; })[0] || o.filter(function (s) { return D.stepState(chId, s) === 'half'; })[0] || null;
  };
  /* what comes next on Home: the place, and from there the first unit that is not done */
  D.nextStep = function () {
    var best = D.place(), list = D.units().filter(function (c) { return !c.optional; }), ids = list.map(function (c) { return c.id; }), start = D.setting('startBand') || '', i = best ? ids.indexOf(best) : -1;
    function fresh(id) { return D.order(id).filter(function (s) { return D.stepState(id, s) === ''; })[0]; }
    if (best && i < 0) { if (!D.unitDone(best)) { var os = fresh(best); if (os) return { c: D.courseChapter(best), st: os }; } var oc = D.courseChapter(best); list.some(function (c, k) { if (c.band === oc.band) { i = k; return true; } return false; }); }
    if (i < 0) { i = 0; if (start) list.some(function (c, k) { if (c.band === start) { i = k; return true; } return false; }); }
    for (var k = i; k < list.length; k++) { if (D.unitDone(list[k].id)) continue; var st = fresh(list[k].id); if (st) return { c: list[k], st: st }; }
    return null;
  };
  /* English of the titles of stories and texts (desk/<lang>/titles.js), by id */
  D.titleEn = function (id, title) { var t = window.DESK_TITLES && window.DESK_TITLES[id]; return t && t !== title ? t : ''; };
  /* English names first: {main, te}. te is the title in the course language, where there are both */
  D.names = function (id, title) { var en = D.titleEn(id, title); return en ? { main: en, te: title } : { main: title, te: '' }; };
  D.nameNode = function (id, title, part, tag) {
    var m = D.names(id, title), n = D.el(tag || 'span', null, m.main); if (!m.te) return D.tagTitle(n, part);
    return n;
  };
  D.teNode = function (id, title, cls) { var m = D.names(id, title); if (!m.te) return null; var t = D.el('span', cls || 'te', m.te); t.lang = D.lang.bcp; t.dir = D.lang.dir; return t; };
  /* ---- the story as a serial ---- */
  D.storyList = function () { var out = []; D.course().chapters.forEach(function (c) { (c.storyIndex || []).forEach(function (e) { out.push({ c: c, e: e, n: 0 }); }); }); var by = {}; out.forEach(function (x) { by[x.c.band] = (by[x.c.band] || 0) + 1; x.n = by[x.c.band]; }); return out; };
  D.storyNext = function (chId, id) { var l = D.storyList(), i = -1; l.forEach(function (x, k) { if (x.c.id === chId && x.e.id === id) i = k; }); return i >= 0 && l[i + 1] || null; };
  /* the part to read next: the first one not read, from where the learner began in this level (the earliest part read there, or the first one of the unit where they are). Reading ahead does not skip any. */
  D.storyDue = function () {
    var l = D.storyList(), ns = D.nextStep(), pl = D.place() || ns && ns.c.id, band = (D.courseChapter(pl) || {}).band, from = -1; if (!l.length) return null;
    l.forEach(function (x, k) { if (from < 0 && x.c.band === band && (x.c.id === pl || D.stepState(x.c.id, { part: 'story', id: x.e.id }))) from = k; });
    for (var k = Math.max(from, 0); k < l.length; k++) if (!D.stepState(l[k].c.id, { part: 'story', id: l[k].e.id })) return l[k];
    return null;
  };
  /* has the learner come as far as this part? Its unit is not later than theirs, and enough lessons of it are done. */
  D.storyOpen = function (x) {
    var us = D.units().map(function (c) { return c.id; }), ns = D.nextStep(), pl = D.place() || ns && ns.c.id, a = us.indexOf(x.c.id), b = Math.max(us.indexOf(pl), ns ? us.indexOf(ns.c.id) : -1);
    if (b < 0 && !ns) return true; if (a > b) return false; if (a < b) return true;
    return lessonTally(x.c.id).d >= D.storyAfterLesson(x.c.id, x.e.id) || D.unitDone(x.c.id);
  };
  D.storyTitle = function (x) { return 'part ' + x.n + ', ' + D.names(x.e.id, x.e.title).main; };
  /* work that waits: a text to write again, an English version to take back. By the day, not by the hour. */
  D.dueWork = function () {
    var t = D.day(), out = [];
    D.get('writing', []).forEach(function (w) { if (w.again && D.day(w.again) <= t && !w.done && w.ch) { var id = w.item || (w.id || '').split('/')[1] || ''; out.push({ t: 'Ready to write again: ' + (w.task || w.title || 'a piece of yours'), b: 'Write it again', h: '#/ch/' + w.ch + '/write/' + encodeURIComponent(id) }); } });
    D.get('back', []).forEach(function (b) { if (!b.done && b.due && D.day(b.due) <= t && b.ch) { var id = b.item || String(b.id).split('/').pop(), s = D.steps(b.ch).filter(function (z) { return z.part === 'translate' && z.id === id; })[0]; out.push({ t: 'Ready to write back in ' + D.lang.name + ': ' + (s ? s.title : b.title || 'a text you put into English'), b: 'Write it back', h: '#/ch/' + b.ch + '/translate/' + encodeURIComponent(id) }); } });
    return out;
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
  /* a true or false choice: the order to show it in, true first ([0, 1] or [1, 0]); null for other choices */
  D.tfOrder = function (o) { if (!o || o.length !== 2) return null; var P = [['True', 'False'], ['Σωστό', 'Λάθος'], ['Vrai', 'Faux'], ['Waar', 'Niet waar'], ['Verdadero', 'Falso'], ['Fíor', 'Bréagach'], ['Правда', 'Неправда'], ['صح', 'خطأ']], f = function (x) { return String(x).replace(/[.!]$/, '').trim(); }, a = f(o[0]), b = f(o[1]); for (var i = 0; i < P.length; i++) { if (a === P[i][0] && b === P[i][1]) return [0, 1]; if (a === P[i][1] && b === P[i][0]) return [1, 0]; } return null; };
  D.course = function () { return window.DESK_COURSE || { chapters: [] }; };
  D.courseChapter = function (id) { return D.course().chapters.filter(function (c) { return c.id === id; })[0] || null; };
  D.chapter = function (c) { chapters[c.id] = c; };
  D.loaded = function () { return Object.keys(chapters).map(function (k) { return chapters[k]; }); };
  D.currentChapter = function () { var p = D.parts(); return p[0] === 'ch' ? chapters[p[1]] || null : null; };
  function script(src) {
    return new Promise(function (ok, no) {
      var s = document.createElement('script'); s.src = src; s.dataset.opt = '1'; s.onload = function () { ok(); };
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
  /* the first check must grade as the second one does: it waits for the words of the language, but not for long */
  D.whenReady = function (fn) {
    if (D.isReady || !D.lang.ready) return fn(); var done = false;
    function go() { if (done) return; done = true; D.isReady = true; fn(); }
    setTimeout(go, 2500); try { D.lang.ready().then(go, go); } catch (e) { go(); }
  };
  D.grade = function (given, it) {
    if (!String(given || '').trim()) return { ok: false, near: false, note: '' }; var r = D.lang.grade(given, it);
    /* a language that asks for its accents (Greek): a near miss is not right yet. It is shown amber and typed again */
    if (r.ok && r.near && D.lang.nearRetry && !r.keys) return { ok: false, near: true, note: r.note || '' };
    if (r.ok) return r;
    /* French and Dutch: only a hyphen is missing, or one too many */
    if (/^(fr|nl)$/.test(D.lang.code)) { var hy = function (z) { return D.lang.fold(String(z).replace(/[-\u2010\u2011]/g, ' ')); }, g = hy(given), m = [it.x].concat(it.alts || []).filter(function (x) { return x && hy(x) === g; })[0]; if (m) return { ok: true, near: true, note: D.dot('Right, but look at the hyphen: ' + m) }; }
    return Object.assign({}, r, { note: D.plainNote(r.note, given) });
  };
  var NTH = ['first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth', 'ninth', 'tenth'];
  D.nthWord = function (i) { return i < NTH.length ? 'the ' + NTH[i] + ' word' : 'word ' + (i + 1); };
  /* what a grader of a language says of a difference it cannot call a mistake: only that the model is worded another way, and where */
  D.plainNote = function (note, given) {
    note = String(note || ''); var m;
    if (/^Look again at /.test(note)) return '';
    if ((m = /^(?:The model has another|We had a different) word where you wrote ["\u201C]?(.*?)["\u201D]?\.(?:\s|$)/.exec(note))) { var ws = String(given).trim().split(/\s+/), k = -1, f = function (z) { return D.lang.fold ? D.lang.fold(z) : String(z).toLowerCase(); }; ws.some(function (w, i) { if (f(w) !== f(m[1])) return false; k = i; return true; }); return 'Not the model\u2019s wording at ' + (k < 0 ? '\u201C' + m[1] + '\u201D' : D.nthWord(k)) + '.'; }
    if (/^(The words are right, but not in this order|Right words, different order)/.test(note)) return 'The model has another order.';
    if (/^That's not the whole sentence yet/.test(note)) return 'The model has more in it.';
    if (/^A small word is missing\.?$/.test(note)) return 'The model has a small word more.';
    if (/^A word is missing\.?$/.test(note)) return 'The model has a word more.';
    if ((m = /^Something is missing (.*)$/.exec(note))) return 'The model has more ' + m[1];
    if (/^Another word is wanted/.test(note)) return 'Not the word that goes here.';
    if ((m = /^Look at \u201C(.*)\u201D: it is not needed\.$/.exec(note))) return 'The model does not have \u201C' + m[1] + '\u201D.';
    return note.replace(/\s*Yours may be right too[^.]*\./, '');
  };
  /* an accent put where the form has none: tuv\u00e9, dij\u00e9 */
  D.addedAccent = function (given, x) { function n(z) { return String(z).normalize('NFC').toLowerCase().trim(); } var a = n(given), b = n(x), da = a.normalize('NFD').replace(/[\u0300\u0301]/g, ''), db = b.normalize('NFD').replace(/[\u0300\u0301]/g, ''); return da === db && a !== b && /[\u0300\u0301]/.test(a.normalize('NFD')) && a.normalize('NFD').length > b.normalize('NFD').length; };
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
      case 'question': if (!D.lang.check) return { pass: (D.lang.code === 'el' ? /[?;\u037e؟]/ : /[?؟]/).test(text), detail: '' }; break;   /* Greek asks with ; */
      case 'none': if (c.pattern && !D.lang.check) { try { var bare = function (x) { return String(x).normalize('NFD').replace(/[\u0300-\u036f]/g, '').normalize('NFC'); }, mk = function (x) { return new RegExp(String(x).replace(/\\\\|\\b/g, function (m) { return m === '\\b' ? WB : m; }), c.flags || 'i'); }; return { pass: !(mk(c.pattern).test(text) || mk(bare(c.pattern)).test(bare(text))), detail: '' }; } catch (e) { return { pass: true, detail: '' }; } } break;   /* what a reply must not say */
      case 'regex': if (c.pattern) { try { return { pass: new RegExp(String(c.pattern).replace(/\\\\|\\b/g, function (m) { return m === '\\b' ? WB : m; }), c.flags || 'i').test(text), detail: '' }; } catch (e) { return { pass: true, detail: '' }; } }
    }
    return D.lang.check ? D.lang.check(c, text) : { pass: true, detail: '' };
  };

  /* a question on a text may be answered with a whole sentence: the accepted words stand in it, together and in order, and nothing in it denies them */
  var NOT = { es: 'no ni nunca nadie nada', fr: 'ne n pas jamais personne rien', nl: 'niet geen nooit niemand niets', ga: 'ní níl níor nach ná ní bhfuil raibh', ru: 'не нет ни', ar: 'لا ليس ليست ما لم لن' };
  D.holds = function (given, acc) {
    function tk(s) { return D.lang.words(String(s || '')).map(function (w) { return D.lang.fold(w.w); }); }
    var g = tk(given), neg = {}; (NOT[D.lang.code] || '').split(' ').forEach(function (w) { if (w && w !== 'raibh' && w !== 'bhfuil') neg[D.lang.fold(w)] = 1; });
    return (acc || []).some(function (x) {
      var a = tk(x); if (!a.length || g.length <= a.length) return false; if (D.known && g.some(function (w) { return a.indexOf(w) < 0 && (!D.known(w) || D.isEn && D.isEn(w)); })) return false; if (a.length === 1 && a[0].length < 4 && !/[^\x00-\x7f]/.test(a[0])) return g[0] === a[0] && !neg[a[0]];
      if (g.some(function (w) { return neg[w] && a.indexOf(w) < 0; })) return false;
      for (var i = 0; i + a.length <= g.length; i++) { var k = 0; while (k < a.length && g[i + k] === a[k]) k++; if (k === a.length) return true; }
      return false;
    });
  };
  /* ---- target text ---- */
  D.target = function (x, opts) {
    opts = opts || {};
    var s = D.el('span', 'tx' + (opts.cls ? ' ' + opts.cls : '')); s.lang = D.lang.bcp; s.dir = D.lang.dir;
    if (opts.plain) { s.textContent = x; return s; }
    var text = String(x), at = 0, rd = opts.read && opts.read.fade ? opts.read : null;
    D.lang.words(text).forEach(function (w) {
      if (w.start > at) s.appendChild(document.createTextNode(text.slice(at, w.start)));
      var full = text.slice(w.start, w.end), lite = rd ? rd.fade(full) : full;
      var b = D.el('span', 'w', rd && rd.faded ? lite : full); b.dataset.w = w.w; s.appendChild(b); at = w.end;
      if (lite !== full) { b.dataset.full = full; b.dataset.faded = lite; }
    });
    if (at < text.length) s.appendChild(document.createTextNode(text.slice(at)));
    return s;
  };
  /* the speaker after a line stays on the line of its last word */
  D.sayAfter = function (parent, x) {
    var b = D.sayBtn(x), t = parent.lastChild; if (!b) return null;
    if (!t || t.nodeType !== 1 || !t.classList.contains('tx') || !t.lastChild) { parent.appendChild(document.createTextNode(' ')); parent.appendChild(b); return b; }
    var nb = D.el('span', 'nb'), n = t.lastChild, take = [];
    while (n) { take.unshift(n); if (n.nodeType === 1) break; n = n.previousSibling; }
    if (!take.length || take[0].nodeType !== 1 || take.some(function (z) { return z.textContent.length > 24; })) { parent.appendChild(document.createTextNode('\u00A0')); parent.appendChild(b); return b; }
    take.forEach(function (z) { nb.appendChild(z); }); nb.appendChild(document.createTextNode('\u00A0')); nb.appendChild(b); t.appendChild(nb); return b;
  };
  /* Reading that fades: the marks (stress in Russian, vowels in Arabic) a language leaves off a passage by band. D.lang.fade(chapter, item, part) gives
     a function from a word to what shows, or nothing where the part is not faded. A switch shows them all (kept in settings), a tap shows one word's. */
  D.readCtx = function (c, it, part) { var f = D.lang.fade && c ? D.lang.fade(c, it, part) : null; return f ? { fade: f, faded: !D.setting('marks') } : null; };
  function marksShow(root, all) { Array.prototype.forEach.call(root.querySelectorAll('.w[data-full]'), function (n) { n.textContent = all ? n.dataset.full : n.dataset.faded; }); }
  D.marksSwitch = function (root, rd) {
    if (!rd || !root.querySelector('.w[data-full]')) return null;
    var label = D.lang.fadeLabel || 'Show marks', b = D.btn(label, 'btn switch', function () {
      var on = b.getAttribute('aria-checked') !== 'true'; b.setAttribute('aria-checked', on ? 'true' : 'false'); D.update('set', {}, function (o) { o.marks = on; }); rd.faded = !on; marksShow(root, on);
    });
    b.setAttribute('role', 'switch'); b.setAttribute('aria-checked', D.setting('marks') ? 'true' : 'false'); return b;
  };
  document.addEventListener('click', function (e) {
    var w = e.target.closest && e.target.closest('.w'); if (w && w.dataset.full && !D.setting('marks')) w.textContent = w.textContent === w.dataset.full ? w.dataset.faded : w.dataset.full;
    if (w && !(window.getSelection && String(window.getSelection()).trim())) { D.dock.show(w.dataset.w || w.textContent, w); }
  });

  /* one full stop at the end, never two */
  D.dot = function (s) { s = String(s == null ? '' : s).trim(); return /[.!?:,\u2026\u061F\u060C]["\u201D)\u00BB]?$/.test(s) ? s : s + '.'; };
  /* what to say when an answer is right but for an accent: the note says "Right" itself, so it is not said twice */
  D.nearText = function (g) { var n = g.note || 'Mind the accents.'; return D.dot(/^Right\b/.test(n) ? n : 'Right. ' + n); };
  D.input = function (opts) {
    opts = opts || {};
    var i = document.createElement(opts.area ? 'textarea' : 'input'); if (!opts.area) i.type = 'text'; else i.rows = opts.rows || 3;
    i.className = 'field' + (opts.cls ? ' ' + opts.cls : ''); i.lang = D.lang.bcp; i.dir = D.lang.dir; i.spellcheck = false; i.autocapitalize = 'off'; i.autocomplete = 'off';
    i.setAttribute('autocorrect', 'off'); if (opts.label) i.setAttribute('aria-label', opts.label); if (opts.value) i.value = opts.value; if (opts.placeholder) i.placeholder = opts.placeholder;
    if (D.lang.dir === 'rtl' && !opts.ltr) i.addEventListener('input', function () { i.dir = /^[^\u0600-\u06FF]*[A-Za-z]/.test(i.value) && !/^[^A-Za-z]*[\u0600-\u06FF]/.test(i.value) ? 'ltr' : 'rtl'; });
    i.addEventListener('focus', function () { lastField = i; accentBar(); });
    return i;
  };
  /* The letters of the language stand in the page, under the box being typed in (after its sentence, where the box is a gap). They never lie on anything. */
  var lastField = null, bar = null;
  function anchorOf(f) { return f.closest('.tablewrap,.rtab') || f.closest('.q,.dq') || f.closest('label') || f; }
  function gone() { if (bar && lastField && (lastField.disabled || lastField.readOnly || !lastField.isConnected) && !bar.contains(document.activeElement)) bar.classList.remove('on'); }
  /* the Latin keys and the letters they type (D.lang.keyMap: {name, keys: {a: 'α'}, notes: [[key, what]]}) */
  D.keyTable = function () {
    var M = D.lang.keyMap; if (!M) return null; var box = D.el('div', 'keymap'), g = D.el('div', 'keygrid');
    box.appendChild(D.el('p', 'small', 'On a Latin keyboard each key types the Greek letter a Greek keyboard has there:'));
    Object.keys(M.keys).sort().forEach(function (k) { var c = D.el('span', 'keyc'); c.appendChild(D.el('kbd', null, k)); var l = D.el('span', 'tx', M.keys[k]); l.lang = D.lang.bcp; c.appendChild(l); g.appendChild(c); });
    box.appendChild(g);
    if ((M.notes || []).length) { var ul = D.el('ul', 'keynotes small'); M.notes.forEach(function (n) { var li = D.el('li'); li.appendChild(D.el('kbd', null, n[0])); li.appendChild(document.createTextNode(' ' + n[1])); ul.appendChild(li); }); box.appendChild(ul); }
    return box;
  };
  function keyTools() {
    var M = D.lang.keyMap, w = D.el('span', 'bartools'), sw = D.btn(M.name, 'btn small switch keysw'), pop = D.keyTable(), lk = D.btn('Keys', 'linkbtn small keylink');
    sw.setAttribute('role', 'switch'); pop.classList.add('keypop'); pop.hidden = true; lk.setAttribute('aria-expanded', 'false');
    function paint() { var on = D.keysOn(); sw.setAttribute('aria-checked', on ? 'true' : 'false'); sw.title = on ? 'The keys type ' + D.lang.name + ' letters. Switch off to type Latin letters, for a name.' : 'The keys type Latin letters. Switch on to type ' + D.lang.name + ' letters.'; }
    [sw, lk].forEach(function (b) { b.addEventListener('mousedown', function (e) { e.preventDefault(); }); });
    sw.addEventListener('click', function (e) { e.stopPropagation(); D.update('set', {}, function (o) { o.keys = !D.keysOn(); }); paint(); if (lastField && e.detail) lastField.focus(); });
    lk.addEventListener('click', function (e) { e.stopPropagation(); pop.hidden = !pop.hidden; lk.setAttribute('aria-expanded', pop.hidden ? 'false' : 'true'); lk.textContent = pop.hidden ? 'Keys' : 'Hide keys'; if (lastField && e.detail) lastField.focus(); if (D.lang.barFloat && lastField) floatBar(); });
    w.appendChild(sw); w.appendChild(lk); w.paint = paint; w.pop = pop; return w;
  }
  /* a bar that floats at the foot of the window (D.lang.barFloat) never moves the page: it is placed over the column of the page, and the box being typed in is kept above it */
  function floatBar() {
    var pg = document.getElementById('page') || document.body, r = pg.getBoundingClientRect(), cs = getComputedStyle(pg), l = r.left + parseFloat(cs.paddingLeft || 0) - 12, wd = Math.min(r.width - parseFloat(cs.paddingLeft || 0) - parseFloat(cs.paddingRight || 0) + 24, 820);
    bar.style.left = Math.max(0, l) + 'px'; bar.style.width = Math.max(260, wd) + 'px';
    var fr = lastField.getBoundingClientRect(), br = bar.getBoundingClientRect(); if (fr.bottom > br.top - 10) window.scrollBy(0, fr.bottom - br.top + 18);
  }
  function accentBar() {
    if (!D.lang.accents || !D.lang.accents.length || lastField.dataset.nobar || D.lang.noBar && D.lang.noBar(lastField)) { if (bar) bar.classList.remove('on'); return; }
    if (!bar) {
      bar = D.el('div', 'accentbar'); bar.setAttribute('role', 'toolbar'); bar.setAttribute('aria-label', 'Letters'); bar.lang = D.lang.bcp; bar.dir = D.lang.dir;
      var keys = D.lang.accents.map(function (a, i) {
        var b = D.btn(a, 'acc'); b.tabIndex = i ? -1 : 0;
        b.addEventListener('mousedown', function (e) { e.preventDefault(); insert(a); });
        b.addEventListener('click', function (e) { e.stopPropagation(); if (e.detail === 0) insert(a, true); }); bar.appendChild(b); return b;
      });
      bar.keys = keys;
      bar.addEventListener('keydown', function (e) {
        var vis = keys.filter(function (b) { return !b.hidden; }), i = vis.indexOf(e.target), n = vis.length, k = null, rtl = bar.dir === 'rtl';
        if (e.key === 'Escape' && lastField) { e.preventDefault(); e.stopPropagation(); lastField.focus(); return; } if (i < 0) return;
        if (e.key === 'ArrowRight') k = i + (rtl ? -1 : 1); else if (e.key === 'ArrowLeft') k = i + (rtl ? 1 : -1); else if (e.key === 'Home') k = 0; else if (e.key === 'End') k = n - 1;
        if (k == null) return; e.preventDefault(); k = (k + n) % n; keys.forEach(function (b) { b.tabIndex = -1; }); vis[k].tabIndex = 0; vis[k].focus();
      });
      if (D.lang.keyMap) { bar.tools = keyTools(); bar.appendChild(bar.tools); bar.appendChild(bar.tools.pop); }
      if (D.lang.barFloat) {
        bar.classList.add('float'); document.body.appendChild(bar);
        /* leaving the boxes puts it away: nothing moves, as it lies over the page */
        document.addEventListener('focusout', function () { setTimeout(function () { var a = document.activeElement; if (bar && (!a || a === document.body || !(bar.contains(a) || a.classList && a.classList.contains('field') && !(D.lang.noBar && D.lang.noBar(a))))) bar.classList.remove('on'); }, 60); });
        addEventListener('hashchange', function () { if (bar) bar.classList.remove('on'); }); addEventListener('resize', function () { if (bar && bar.classList.contains('on') && lastField && lastField.isConnected) floatBar(); });
      }
      document.addEventListener('click', function () { setTimeout(gone, 30); }); document.addEventListener('keyup', function () { setTimeout(gone, 30); });
    }
    /* letters a learner meets later (the Greek diaeresis vowels from B1) wait until the band where they are taught */
    if (D.lang.rareAccents) { var c0 = D.currentChapter && D.currentChapter(), bd = c0 && !c0.library ? c0.band : D.myBand(), show = bd >= (D.lang.rareFrom || 'A1'); bar.keys.forEach(function (b, j) { if (D.lang.rareAccents.indexOf(D.lang.accents[j]) >= 0) b.hidden = !show; }); var v0 = bar.keys.filter(function (b) { return !b.hidden; }); bar.keys.forEach(function (b) { b.tabIndex = -1; }); if (v0[0]) v0[0].tabIndex = 0; }
    if (bar.tools) bar.tools.paint();
    if (D.lang.barFloat) { bar.classList.add('on'); floatBar(); return; }
    /* Tab goes from the field to the letters; moving them does not move the field, and they stay until another field is used: taking them away on a click would move the button being clicked */
    var an = anchorOf(lastField), y0 = lastField.getBoundingClientRect().top;
    if (an.nextSibling !== bar) an.parentNode.insertBefore(bar, an.nextSibling);
    bar.classList.add('on'); var dy = lastField.getBoundingClientRect().top - y0; if (Math.abs(dy) > 1) window.scrollBy(0, dy);
  }
  function insert(a, stay) {
    var f = lastField; if (!f || f.disabled || f.readOnly) return; if (!stay) f.focus(); var s = f.selectionStart, e = f.selectionEnd;
    f.value = f.value.slice(0, s) + a + f.value.slice(e); f.selectionStart = f.selectionEnd = s + a.length; f.dispatchEvent(new Event('input', { bubbles: true }));
  }

  /* ---- audio ---- */
  /* \b that knows accented, Greek, Cyrillic and Arabic letters */
  var WC = '[0-9A-Za-z_\\u00C0-\\u024F\\u0370-\\u03FF\\u1F00-\\u1FFF\\u0400-\\u04FF\\u0600-\\u06FF]', WB = '(?:(?<=' + WC + ')(?!' + WC + ')|(?<!' + WC + ')(?=' + WC + '))';
  D.hash = function (x) { var b = new TextEncoder().encode(String(x)), h = 0x811c9dc5; for (var i = 0; i < b.length; i++) { h ^= b[i]; h = Math.imul(h, 0x01000193) >>> 0; } return ('0000000' + h.toString(16)).slice(-8); };
  D.audio = function (map, files) { Object.keys(map).forEach(function (k) { var m = map[k]; clips[k] = { file: files[m[0]], off: m[1], len: m[2] }; }); };
  D.hasAudio = function (x) { return !!clips[D.hash(x)]; };
  var player = null, playing = 0;
  function bundle(file) { if (!bundles[file]) bundles[file] = fetch((D.lang && D.lang.audioBase || 'audio/') + file).then(function (r) { if (!r.ok) throw new Error('audio ' + r.status); return r.arrayBuffer(); }).catch(function (e) { delete bundles[file]; throw e; }); return bundles[file]; }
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
    var a = D.lang.practice && D.lang.practice.audio; if (!a) { phone = phone || {}; return Promise.resolve(null); }
    if (!phoneP) phoneP = D.script(a.js).then(function () { phone = window[a.glob] || {}; return phone; }, function () { phone = {}; return null; });
    return phoneP;
  }
  function phoneRef(x) {
    var a = D.lang.practice && D.lang.practice.audio; if (!phone || !a) return null;
    var t = String(x).replace(/\s*\([^)]*\)\s*$/, '').replace(/…/g, '').trim(), r = phone[t + (a.suffix || '')] || phone[t.replace(/[.!?¡¿]+/g, '').trim() + (a.suffix || '')] || phone[t.charAt(0).toLowerCase() + t.slice(1) + (a.suffix || '')];
    if (!r) return null; var h = r.indexOf('#'), q = r.slice(h + 1).split(','); var f = r.slice(0, h); if (a.strip && f.indexOf(a.strip) === 0) f = f.slice(a.strip.length); return { url: a.base + f, off: +q[0], len: +q[1] };
  }
  function browserVoice() { if (!synth) return null; var b = D.lang.bcp.slice(0, 2), vs = synth.getVoices().filter(function (v) { return v.lang && v.lang.slice(0, 2) === b; }); return vs.filter(function (v) { return /419|CO|MX|US/.test(v.lang) && b === 'es'; })[0] || vs.filter(function (v) { return v.lang === D.lang.bcp; })[0] || vs[0] || null; }
  /* what is heard for a cell with no clip of its own: the letter's name, the word without its gloss (lang.sayAs; '' = nothing to hear) */
  function spoken(x) { x = typeof x === 'string' ? x : x.x; return !D.lang.sayAs || clips[D.hash(x)] ? x : D.lang.sayAs(x); }
  var say0 = D.say;
  D.say = function (sent, rate) {
    var x = spoken(sent);
    if (clips[D.hash(x)]) return say0(x, rate);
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
  /* a button only where there is something to hear: a clip, a line of the phone's recordings, or a voice of the browser. What is not known yet stays hidden until it is. */
  D.canSay = function (x) { if (x) x = spoken(x); return !!(x && (clips[D.hash(x)] || browserVoice() || phoneRef(x))); };
  var waiting = [];
  function revealed() { waiting = waiting.filter(function (w) { if (D.canSay(w.x)) { w.b.hidden = false; return false; } return true; }); if (waiting.length > 4000) waiting = waiting.slice(-2000); }
  if (synth && synth.addEventListener) synth.addEventListener('voiceschanged', function () { setTimeout(revealed, 0); });
  D.sayBtn = function (x) {
    if (x && !spoken(x)) return null;
    if (!x || /_{2,}/.test(x)) return null; var can = D.canSay(x); if (!can && phone && !(synth && !synth.getVoices().length)) return null;
    var b = D.btn('', 'say', function (e) { e.stopPropagation(); D.say(x); }); b.setAttribute('aria-label', 'Listen: ' + spoken(x)); b.title = 'Listen'; b.innerHTML = '<svg viewBox="0 0 16 16" width="15" height="15" aria-hidden="true"><path d="M2 6h3l4-3v10l-4-3H2z" fill="currentColor"/><path d="M11 5.2a4 4 0 0 1 0 5.6M12.8 3.4a6.5 6.5 0 0 1 0 9.2" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/></svg>';
    if (!can) { b.hidden = true; waiting.push({ x: x, b: b }); phoneMap().then(revealed); }
    return b;
  };

  /* ---- toast ---- */
  var toastNode; D.toast = function (msg) { if (!toastNode) { toastNode = D.el('div', 'toast'); toastNode.setAttribute('role', 'status'); document.body.appendChild(toastNode); } toastNode.textContent = msg; toastNode.classList.add('on'); clearTimeout(D._t); D._t = setTimeout(function () { toastNode.classList.remove('on'); }, 4200); };

  /* ---- router ---- */
  D.screen = function (name, fn) { screens[name] = fn; };
  D.go = function (h) { if (location.hash === h) route(); else location.hash = h; };
  D.parts = function () { return (location.hash || '#/').replace(/^#\/?/, '').split('/').filter(Boolean).map(decodeURIComponent); };
  var routeTurn = 0, landed = false;
  /* a new page has drawn its heading: the window title says where this is, and the focus stands on the heading (not on the first load) */
  function land(turn) {
    var first = !landed; landed = true;
    function go() {
      if (turn !== routeTurn) return true; var h = host.querySelector('h1'); if (!h) return false;
      document.title = h.textContent.replace(/\s+/g, ' ').trim() + ', ' + D.brand(); var a = document.activeElement;
      if (!first && !(a && a !== host && a !== document.body && (host.contains(a) || /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)))) { h.tabIndex = -1; h.focus({ preventScroll: true }); }
      return true;
    }
    if (go() || !window.MutationObserver) return; document.title = D.brand() + ': ' + D.lang.name;
    var o = new MutationObserver(function () { if (go()) o.disconnect(); }); o.observe(host, { childList: true, subtree: true });
  }
  /* the side column opens by itself only where there is something in it: rules of the lesson (Desk.dock.rules) or a note on this page */
  D.noteRef = function (p) { return p[0] === 'ch' && p[2] === 'lesson' ? p[1] + '/lesson/' + p[3] : p.join('/') || 'home'; };
  var KNOWN = ['lessons', 'grammar', 'verbs', 'reading', 'practice', 'mywork', 'settings', 'phone', 'end', 'check', 'review'];
  function route() {
    var p = D.parts(), turn = ++routeTurn; D.stopAudio(); D.clear(host); host.className = 'page'; window.scrollTo(0, 0); D.dock.rules([]); D.dock.ref(p.join('/'));
    document.body.dataset.screen = p[0] || 'home'; document.body.classList.toggle('nodock', !D.get('notes', []).some(function (n) { return n.ref === D.noteRef(p); })); if (D.dock.told) D.dock.told(); renderRail(); if (D.look && D.look.cfg) D.look.route();
    setTimeout(function () { if (turn === routeTurn) land(turn); }, 0);
    function run(name, args) {
      if (turn !== routeTurn) return;
      try {
        if (screens[name]) screens[name](host, args || {});
        else if (name === 'home' || name === 'chapter' || KNOWN.indexOf(name) >= 0 || !screens['part:lesson'] || !screens['part:story']) fail();
        else location.replace(p[0] === 'ch' ? '#/ch/' + p[1] : '#/');
      } catch (e) { fail(e); }
    }
    function fail(e) { if (turn !== routeTurn) return; if (e) console.error(e); D.clear(host); host.appendChild(D.el('h1', null, 'This page did not load')); host.appendChild(D.el('p', 'muted', 'Some of it did not arrive. Your work is kept.')); var fr = D.el('div', 'row'); fr.appendChild(D.btn('Try again', 'btn primary', function () { if (screens.home && screens['part:lesson']) route(); else location.reload(); })); host.appendChild(fr); }
    if (!p.length) return run('home');
    if (p[0] === 'ch') {
      if (!D.courseChapter(p[1])) { location.replace('#/'); return; }
      host.appendChild(D.el('p', 'muted', 'Opening the unit'));
      D.loadChapter(p[1]).then(function (c) {
        if (turn !== routeTurn) return; D.clear(host); renderRail();
        if (p[2] && !c.library) D.update('prog', { done: {} }, function (pr) { pr.last = location.hash; pr.lastTs = D.now(); });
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
    var seq = D.order(c.id), at = seq.findIndex(function (s) { return s.part === part && s.id === id; }), n = seq[at + 1];
    return at >= 0 && n ? D.stepHash(c.id, n) : '#/ch/' + c.id;
  };
  D.prevHash = function (c, part, id) {
    var seq = D.order(c.id), at = seq.findIndex(function (s) { return s.part === part && s.id === id; }); return at > 0 ? D.stepHash(c.id, seq[at - 1]) : '#/ch/' + c.id;
  };
  D.stepHeader = function (host, c, part, item) {
    var its = D.items(c, part), at = its.map(function (i) { return i.id; }).indexOf(item.id) + 1, pn = D.partName(part, c);
    var bar = D.el('div', 'stepbar'), left = D.el('div', 'kicker'), u = D.el('a', null, c.band + ' ' + D.unitName(c) + ', ' + c.title); u.href = '#/ch/' + c.id; left.appendChild(u);
    left.appendChild(document.createTextNode(' · ' + (part === 'lesson' ? 'Lesson' : pn) + (its.length > 1 ? ' ' + at + ' of ' + its.length : '')));
    var nav = D.el('div', 'row'), pv = D.el('a', 'btn small', 'Previous'), nx = D.el('a', 'btn small', 'Next'); pv.href = D.prevHash(c, part, item.id); nx.href = D.nextHash(c, part, item.id); nav.appendChild(pv); nav.appendChild(nx);
    bar.appendChild(left); bar.appendChild(nav); host.appendChild(bar);
    var two = part === 'story' || part === 'texts', h = two ? D.nameNode(item.id, item.title || pn, part, 'h1') : D.el('h1', null, item.title || pn); if (!two) D.tagTitle(h, part); host.appendChild(h);
    var te = two ? D.names(item.id, item.title).te : item.te && item.te !== item.title ? item.te : '';
    if (te) { var t = D.el('div', 'te big', te); t.lang = D.lang.bcp; t.dir = D.lang.dir; host.appendChild(t); }
    return h;
  };
  D.topicLinks = function (host, item) { var gl = D.el('p', 'topiclinks'); host.appendChild(gl); D.script('data/grammar.js' + ver()).then(function () { var ps = []; (window.DESK_GRAMMAR || { groups: [] }).groups.forEach(function (g) { g.pages.forEach(function (p) { if ((p.lessons || []).indexOf(item.id) >= 0) ps.push(p); }); }); if (!ps.length) return; gl.appendChild(document.createTextNode('In the grammar book: ')); ps.slice(0, 3).forEach(function (p, i) { if (i) gl.appendChild(document.createTextNode(', ')); var a = D.el('a', null, p.title); a.href = '#/grammar/' + p.id; gl.appendChild(a); }); }, function () {}); };
  /* the last thing on the page of a step. opts:
   *   check()   {left, one, what, go}: how much is not done yet, and go() shows the first of it
   *   mark()    'done' or 'half': what finishing is worth (a test under two thirds is half). Without it: done.
   *   summary() a node to show, extra() a node under Finished
   *   off       nothing is ticked on this visit */
  D.firstOpen = function () {
    var f = [].slice.call(host.querySelectorAll('.field')).filter(function (x) { return !x.disabled && !x.readOnly && x.getClientRects().length && (x.classList.contains('bad') || !x.value.trim()) && !x.closest('#dock') && x.type !== 'search'; })[0]
      || host.querySelector('[aria-invalid=true] button:not(:disabled),.opts:not(:has([aria-pressed=true])) button:not(:disabled)');
    if (!f) return false; f.scrollIntoView({ block: 'center' }); f.focus({ preventScroll: true }); return true;
  };
  function stepName(s) { return s.part === 'story' || s.part === 'texts' ? D.names(s.id, s.title).main : s.title; }
  D.stepName = stepName;
  D.footer = function (c, part, id, opts) {
    opts = opts || {}; var f = D.el('div', 'pagefoot'), ask = D.el('div', 'askbox'), nh = D.nextHash(c, part, id), nst = D.steps(c.id).filter(function (s) { return D.stepHash(c.id, s) === nh; })[0];
    ask.setAttribute('aria-live', 'polite');
    function label() { if (nst) return 'Next: ' + stepName(nst); return D.unitDone(c.id) ? 'See what you can do now' : 'Back to the unit'; }
    function leave() { D.go(nh); }
    function unitLine() {
      var l = D.lessonTally(c.id), te = D.steps(c.id).filter(function (s) { return s.part === 'test'; })[0], n = l.t - l.d, ts = te && D.stepState(c.id, te) === 'done';
      if (D.unitDone(c.id)) return D.unitName(c) + ' is done: its lessons and its test.';
      return n ? n + (n === 1 ? ' lesson' : ' lessons') + ' left in this unit' + (te && !ts ? ', and the test.' : '.') : 'All the lessons of this unit are done.' + (te && !ts ? ' The test is left.' : '');
    }
    /* the story goes on: the next part, or where it is */
    function storyBtn(row) {
      if (part !== 'story') return; var x = D.storyNext(c.id, id); if (!x) { ask2.appendChild(D.el('p', 'muted', 'This is the last part of the story.')); return; }
      if (D.storyOpen(x)) { row.appendChild(D.btn('Next part of the story', 'btn', function () { D.go('#/ch/' + x.c.id + '/story/' + encodeURIComponent(x.e.id)); })); return; }
      var p = D.el('p', 'muted'), a = D.nameNode(x.e.id, x.e.title, 'story', 'a'); a.href = '#/ch/' + x.c.id + '/story/' + encodeURIComponent(x.e.id);
      p.appendChild(document.createTextNode('The next part of the story, ')); p.appendChild(a); p.appendChild(document.createTextNode(x.c.id === c.id ? ', comes later in this unit.' : ', is in ' + D.dot((x.c.band === c.band ? '' : x.c.band + ' ') + D.unitName(x.c) + ', ' + x.c.title))); ask2.appendChild(p);
    }
    var ask2 = D.el('div');
    function finished() {
      D.clear(ask); D.clear(ask2); var ok = D.el('div', 'panel'), half = D.stepState(c.id, { part: part, id: id }) === 'half'; ok.appendChild(D.el('b', null, half ? 'Finished for now.' : 'Finished.')); var sum = opts.summary ? opts.summary() : null; if (sum) ok.appendChild(sum);
      ok.appendChild(D.el('p', 'muted', unitLine()));
      var r2 = D.el('div', 'row'), done = D.unitDone(c.id), lt = D.lessonTally(c.id), te0 = D.steps(c.id).filter(function (s) { return s.part === 'test'; })[0];
      if (done && nst) { r2.appendChild(D.btn('See what you can do now', 'btn primary', function () { D.go('#/ch/' + c.id); })); r2.appendChild(D.btn(label(), 'btn', leave)); }
      else { r2.appendChild(D.btn(part === 'story' && nst ? 'Next step of the unit: ' + stepName(nst) : label(), 'btn primary', leave)); storyBtn(r2); if (te0 && !(nst && nst.part === 'test') && part !== 'test' && D.stepState(c.id, te0) !== 'done' && lt.d === lt.t) r2.appendChild(D.btn('Take the test', 'btn', function () { D.go(D.stepHash(c.id, te0)); })); if (nst) r2.appendChild(D.btn('See the unit', 'btn ghost', function () { D.go('#/ch/' + c.id); })); }
      ok.appendChild(r2); ok.appendChild(ask2); var ex = opts.extra ? opts.extra() : null; if (ex) ok.appendChild(ex);
      ask.appendChild(ok); main.hidden = true; ok.scrollIntoView({ block: 'nearest' }); r2.firstChild.focus({ preventScroll: true });
    }
    /* the one filled button of a step says where it goes, and ticks this step on the way. A test offers it only once it is checked. */
    var held = opts.hold != null ? opts.hold : part === 'test' && !D.get('ans', {})[c.id + '/test'];
    var main = D.btn(D.isDone(c.id, part, id) || nst ? label() : 'I have finished this', 'btn primary', function () {
      D.clear(ask); if (opts.off || D.isDone(c.id, part, id) && main.dataset.seen) { leave(); return; }
      if (D.isDone(c.id, part, id)) { finished(); return; }
      var st = opts.check ? opts.check() : null, sum = opts.summary ? opts.summary() : null;
      if (st && st.stop) return;
      if (st && st.left > 0) {
        var none = opts.skip && opts.skip(), box = D.el('div', 'panel'); box.appendChild(D.el('b', null, st.left + ' ' + (st.left === 1 ? (st.one || 'answer is') : (st.what || 'answers are')) + ' ' + (st.word || 'not finished') + '.')); box.appendChild(D.el('p', 'muted', none ? 'You can go on and come back.' : 'You can go on and come back. This step will show a half tick until then.'));
        if (sum) box.appendChild(sum);
        var r = D.el('div', 'row'); r.appendChild(D.btn('Go on anyway', 'btn primary', function () { if (!none) D.half(c.id, part, id); leave(); })); r.appendChild(D.btn('Stay here', 'btn', function () { D.clear(ask); if (!(st.go && st.go()) && !D.firstOpen()) main.focus(); })); box.appendChild(r); ask.appendChild(box); box.scrollIntoView({ block: 'nearest' }); r.firstChild.focus({ preventScroll: true }); return;
      }
      if ((opts.mark ? opts.mark() : 'done') === 'half') D.half(c.id, part, id); else D.done(c.id, part, id);
      if (nst && !D.unitDone(c.id)) { D.toast(D.dot((D.stepState(c.id, { part: part, id: id }) === 'half' ? 'Half ticked. ' : 'Ticked. ') + unitLine())); leave(); return; }
      finished();
    });
    if (D.isDone(c.id, part, id)) main.dataset.seen = '1'; if (opts.off) main.textContent = label(); if (held) main.hidden = true;
    f.appendChild(main); if (part === 'story') { storyBtn(f); }
    if (nst || D.unitDone(c.id)) f.appendChild(D.btn('Back to the unit', 'btn ghost', function () { D.go('#/ch/' + c.id); }));
    var w = D.el('div', 'stepend'); w.appendChild(f); if (main.dataset.seen || part === 'story') w.appendChild(ask2); w.appendChild(ask); return w;
  };

  /* ---- left rail ---- */
  D.brand = function () { return D.lang.code === 'es' ? 'Fluidez' : D.lang.brand || (D.lang.practice && D.lang.practice.name) || D.lang.name; };
  var NAV = [['#/', 'Home', '', 'What to do next'], ['#/lessons', 'Lessons', 'lessons', 'Every unit and lesson'], ['#/grammar', 'Grammar', 'grammar', 'Look up a tense or a rule'], ['#/verbs', 'Verbs', 'verbs', 'All the forms of a verb'], ['#/reading', 'Reading', 'reading', 'Stories and texts'], ['#/practice', 'Extra practice', 'practice', 'Exercises outside the units'], ['#/mywork', 'My work', 'mywork', 'Writing, words, notes, mistakes'], ['#/settings', 'Settings', 'settings', '']];
  function renderRail() {
    if (!railNode) return; D.clear(railNode); var p = D.parts();
    var brand = D.el('a', 'brand'); brand.href = '#/'; brand.appendChild(D.el('b', null, D.brand())); brand.appendChild(D.el('span', null, D.lang.name)); railNode.appendChild(brand);
    var nav = D.el('nav', 'nav'); nav.setAttribute('aria-label', 'Main');
    NAV.forEach(function (n) { if (n[2] === 'practice' && !(D.rooms && D.rooms.length)) return; if (n[2] === 'verbs' && !D.lang.conj) return; var lib = p[0] === 'ch' && (D.courseChapter(p[1]) || {}).library, on = (p[0] || '') === n[2] || (n[2] === 'lessons' && p[0] === 'ch' && !lib) || (n[2] === 'reading' && lib); var a = D.el('a', on ? 'on' : '', n[1]); a.href = n[0]; if (n[2] === 'mywork') { var dw = D.dueWork().length; if (dw) { a.textContent = n[1] + ' '; var dn = D.el('span', 'cnt', '(' + dw + ')'); dn.title = 'Ready to come back to'; a.textContent = ''; var dl = D.el('span', null, n[1] + ' '); dl.appendChild(dn); a.appendChild(dl); } } if (n[3]) { a.title = n[3]; a.appendChild(D.el('small', null, n[3])); } nav.appendChild(a); });
    railNode.appendChild(nav);
    if (p[0] === 'ch') {
      var c = D.courseChapter(p[1]); if (c && !c.library) {
        var box = D.el('div', 'chnav'), h = D.el('a', 'chtitle'); h.href = '#/ch/' + c.id; h.appendChild(D.el('span', 'tag', c.band + ' ' + D.unitName(c))); h.appendChild(D.el('b', null, c.title)); box.appendChild(h);
        var steps = D.steps(c.id);
        D.PARTS.forEach(function (pt) {
          var its = steps.filter(function (x) { return x.part === pt[0]; }); if (!its.length) return; var open = p[2] === pt[0], nd = its.filter(function (x) { return D.stepState(c.id, x) === 'done'; }).length;
          var a = D.el('a', 'pt' + (open ? ' on' : '')); a.appendChild(D.el('span', null, D.partName(pt[0], c))); var sc = pt[0] === 'test' && D.gotOf(c.id, 'test', its[0].id); a.appendChild(D.el('span', 'cnt' + (nd === its.length ? ' all' : ''), sc ? sc[0] + ' of ' + sc[1] + ' right' : nd + ' of ' + its.length)); a.href = D.stepHash(c.id, its[0]); if (its.length > 1) { var nx = its.filter(function (x) { return D.stepState(c.id, x) !== 'done'; })[0]; if (nx) a.href = D.stepHash(c.id, nx); } box.appendChild(a);
          if (open && its.length > 1) its.forEach(function (it, i) { var s = D.el('a', 'it ' + D.stepState(c.id, it) + (decodeURIComponent(p[3] || its[0].id) === it.id ? ' on' : '')); s.appendChild(D.el('span', 'no', String(i + 1))); s.appendChild(it.part === 'story' || it.part === 'texts' ? D.nameNode(it.id, it.title, it.part) : D.tagTitle(D.el('span', null, it.title), it.part)); s.href = D.stepHash(c.id, it); box.appendChild(s); });
        });
        railNode.appendChild(box);
      }
    }
    if (D.lang.practice) { var a2 = D.el('a', 'practice', 'Practise on your phone'); a2.href = '#/phone'; railNode.appendChild(a2); }
  }
  D.renderRail = renderRail;
  /* narrow windows (and 200% zoom): the search is a button in the header line that opens the box over it */
  function searchBtn(top) {
    var wrap = top.querySelector('.searchwrap'); if (!wrap) return;
    var b = D.btn('', 'btn searchbtn', function () { set(!top.classList.contains('sopen')); if (top.classList.contains('sopen') && D.search) D.search.focus(); });
    b.setAttribute('aria-label', 'Search'); b.setAttribute('aria-expanded', 'false'); b.title = 'Search';
    b.innerHTML = '<svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true"><circle cx="8.5" cy="8.5" r="5.5" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M12.6 12.6 17 17" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>';
    function set(on) { top.classList.toggle('sopen', on); b.setAttribute('aria-expanded', on ? 'true' : 'false'); }
    top.insertBefore(b, wrap);
    wrap.addEventListener('focusin', function () { set(true); });
    top.addEventListener('focusout', function (e) { if (!top.contains(e.relatedTarget)) setTimeout(function () { if (!top.contains(document.activeElement)) set(false); }, 0); });
    wrap.addEventListener('keydown', function (e) { if (e.key === 'Escape' && top.classList.contains('sopen')) { set(false); b.focus(); } });
    addEventListener('hashchange', function () { set(false); });
  }
  /* feedback on a miss: one short red line, then the right sentence large, the right words underlined, what was written struck through */
  D.missHead = function (t) { return '<span class="fbhead">' + D.esc(t || 'Not quite.') + '</span> '; };
  /* plain feedback text whose first words say it is a miss: those words alone in red */
  D.fbText = function (fb, t) { var m = /^(Not quite(?: yet)?\.|Not that one\.)\s*/.exec(String(t)); fb.innerHTML = m ? D.missHead(m[1]) + D.esc(String(t).slice(m[0].length)) : D.esc(t); };
  D.fixLine = function (frame, right, given) {
    var at = '<span class="fixline tx" lang="' + D.lang.bcp + '" dir="' + D.lang.dir + '">', g = String(given == null ? '' : given).trim(), r = String(right == null ? '' : right);
    if (frame && /_{3,}/.test(frame)) {
      var bits = String(frame).replace(/\s*\([^()_]*\)\s*$/, '').split(/_{3,}/), rs = r.split(/\s*\/\s*/);
      return at + bits.map(function (b, i) { return D.esc(b) + (i < bits.length - 1 ? (g && bits.length === 2 && D.lang.fold(g) !== D.lang.fold(r) ? '<s class="fixwas">' + D.esc(g) + '</s> ' : '') + '<u class="fixok">' + D.esc(rs[i] != null && bits.length > 2 ? rs[i] : r) + '</u>' : ''); }).join('') + '</span>';
    }
    if (!g) return at + D.esc(r) + '</span>';
    return at + D.diff(g, r).replace(/^<span[^>]*>|<\/span>$/g, '') + '</span>';
  };

  D.start = function () {
    host = document.getElementById('page'); host.tabIndex = -1; var skip = D.btn('Skip to the page', 'skip', function () { (host.querySelector('h1') || host).tabIndex = -1; (host.querySelector('h1') || host).focus(); }); document.body.insertBefore(skip, document.body.firstChild); var mid = D.el('div', 'mid'), top = D.el('header', 'topbar'); host.parentNode.insertBefore(mid, host); mid.appendChild(top); mid.appendChild(host); D.topNode = top; railNode = document.getElementById('rail'); dockNode = document.getElementById('dock');
    document.documentElement.dataset.theme = (D.get('set', {}).theme) || 'light'; document.documentElement.lang = 'en';
    if (D.dock.mount) D.dock.mount(dockNode); if (D.search && D.search.mount) D.search.mount(top); searchBtn(top); var nb = D.btn(D.lang.dockTidy ? 'Rules and notes' : 'Notes', 'btn small notesbtn', function () { if (D.dock.toggle) D.dock.toggle(nb); }); nb.title = 'Show or hide the notes and rules of this page'; top.appendChild(nb); if (D.dock.btn) D.dock.btn(nb); D.tagStart();
    if (D.visited) D.visited(); window.addEventListener('hashchange', route);
    document.addEventListener('keydown', function (e) { if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); if (D.search) D.search.focus(); else if (D.dock.focus) D.dock.focus(); } });
    route();
    /* the words and verbs of the language come after the first page: the grader needs them to know that an accent makes another word (a, à), the hints to know what is a word */
    setTimeout(function () { phoneMap().then(revealed); }, 300);
    if (D.lang.ready) setTimeout(function () { try { D.lang.ready().then(function () { D.isReady = true; }, noop); } catch (e) { /* the look-up says so */ } }, 700);
  };
  return D;
})();
