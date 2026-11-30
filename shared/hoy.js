/* ============================================================================
 * HOY / TODAY: the phone half of the desk. Ten untimed questions from the
 * lessons you have just learnt on the desktop, coming back on days 0, 1, 3, 8.
 *
 *   Hoy.init({ ns, lang, check, host, label, ui, packsUrl, htmlLang, top, onOpen, onExit })
 *   var card = Hoy.card();     // a button, hidden until a pack file is found
 *   Hoy.open(host);            // the Today screen (also what the card opens)
 *   Hoy.position(); Hoy.taughtTenses();
 *
 *   ns        the app's localStorage prefix; progress lives in <ns>hoy
 *   lang      the desk's language code: position is read from desk.<lang>.prog
 *   check     function (given, { x, alts }) -> 'good' | 'near' | 'wrong' (or a boolean):
 *             the app's own typed-answer checker
 *   host      function returning the node the screens draw into
 *   label     the card's title in the app's board language ('Hoy', 'Aujourd\'hui' ...)
 *   ui        'en' (default) or 'es': the language of the instructions
 *   packsUrl  default 'data/packs.js'; sets window.PRACTICE_PACKS when it loads
 *   top       optional function (title) -> node: the app's own back bar
 *   onOpen    called when the card is tapped, before the screen draws (push history)
 *   onExit    called by the back button and by Done
 *   voice     true when shared/voice.js is loaded: a right answer that has a clip is spoken once
 *             (unless muted) and a wrong one gets a speaker button beside it
 *
 * PITEM = { k: 'type' | 'choose' | 'gap', q, x?, a, alts?, o?, w?, t?: [verb, tense] }
 *   type   q is the prompt, the answer (x, else a) is typed; alts also count
 *   choose q is the prompt, a (else x) is the right option among o
 *   gap    q holds ___, the answer (x, else a) fills it
 * A question is asked by tapping until it has been answered right once, then by
 * typing. An item typed right on two different days is finished.
 *
 * Plain browser JS. CSS classes are prefixed hoy-, colours come from the apps'
 * shared variables (--bg --panel --border --text --accent) and every rule uses
 * logical properties, so right-to-left text lays out correctly.
 * ========================================================================== */
window.Hoy = (function () {
  var CFG = null, PACKS = null, loading = null, waiting = [], missing = false;
  var STEPS = [0, 1, 3, 8];          // days after a lesson first appears that it comes back
  var ROUND = 10, FINISH = 2;

  var STR = {
    en: {
      go: 'Practise', due1: '1 lesson to go over', dueN: ' lessons to go over', fresh: 'Practise ', set: 'Set where you are on the course',
      title: 'Today', where: 'You are at ', start: 'Start today\'s ten', again: 'Practise again', done: 'Done', change: 'Change place',
      pickTitle: 'Where are you on the course?', band: 'Level', chapter: 'Chapter', lesson: 'Lesson', setBtn: 'Use this place',
      code: 'Or type the code from the desk, like B1 4.3', codeBtn: 'Use code', codeBad: 'No lesson has that code.',
      desk: 'Follow the desk again', check: 'Check', next: 'Next', finish: 'See results',
      tap: 'Tap the answer', typeIt: 'Type the answer', gapIt: 'Fill the gap', right: 'Right', near: 'Nearly. Check the spelling.',
      wrong: 'Not this time', answer: 'Answer: ', q: 'Question ', of: ' of ', score: ' right out of ', misses: 'Look again at these',
      none: 'Nothing to practise yet.', loading: 'Loading...', back: 'Back', nolesson: 'This lesson has no questions yet.',
      finished: 'Finished for good: ', hint: 'Hint: '
    },
    es: {
      go: 'Practicar', due1: '1 lección para repasar', dueN: ' lecciones para repasar', fresh: 'Practica ', set: 'Marca dónde vas en el curso',
      title: 'Hoy', where: 'Vas por ', start: 'Empezar las diez de hoy', again: 'Practicar otra vez', done: 'Listo', change: 'Cambiar lugar',
      pickTitle: '¿Dónde vas en el curso?', band: 'Nivel', chapter: 'Capítulo', lesson: 'Lección', setBtn: 'Usar este lugar',
      code: 'O escribe el código del escritorio, como B1 4.3', codeBtn: 'Usar código', codeBad: 'Ninguna lección tiene ese código.',
      desk: 'Seguir al escritorio otra vez', check: 'Comprobar', next: 'Siguiente', finish: 'Ver resultados',
      tap: 'Toca la respuesta', typeIt: 'Escribe la respuesta', gapIt: 'Completa el hueco', right: 'Bien', near: 'Casi. Revisa la ortografía.',
      wrong: 'Esta vez no', answer: 'Respuesta: ', q: 'Pregunta ', of: ' de ', score: ' bien de ', misses: 'Mira otra vez estas',
      none: 'Todavía no hay nada que practicar.', loading: 'Cargando...', back: 'Volver', nolesson: 'Esta lección todavía no tiene preguntas.',
      finished: 'Ya dominadas: ', hint: 'Pista: '
    }
  };
  function T() { return STR[CFG && CFG.ui === 'es' ? 'es' : 'en']; }

  /* ---- small helpers ------------------------------------------------------ */
  function today() { return Math.floor((Date.now() - new Date().getTimezoneOffset() * 60000) / 864e5); }
  function shuffle(a) {
    a = a.slice();
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }
  function hash(s) {
    var h = 5381; s = String(s);
    for (var i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0;
    return (h >>> 0).toString(36);
  }
  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  function clear(n) { while (n.firstChild) n.removeChild(n.firstChild); }
  function jget(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }

  /* ---- state: <ns>hoy = { pos?, lessons: {id: {start, steps, last}}, items: {key: {tap, tr:[days], miss}} } */
  var _st = null;
  function stateKey() { return CFG.ns + 'hoy'; }
  function state() {
    if (_st) return _st;
    var s = jget(stateKey());
    if (!s || typeof s !== 'object' || Array.isArray(s)) s = {};
    if (!s.lessons || typeof s.lessons !== 'object') s.lessons = {};
    if (!s.items || typeof s.items !== 'object') s.items = {};
    _st = s;
    return s;
  }
  function save() { try { localStorage.setItem(stateKey(), JSON.stringify(state())); } catch (e) { /* full */ } }
  if (typeof window !== 'undefined' && window.addEventListener) {
    window.addEventListener('storage', function (e) { if (!e || !e.key || (CFG && e.key === stateKey())) _st = null; });
  }

  /* ---- the packs ----------------------------------------------------------- */
  function valid(p) {
    return !!(p && Array.isArray(p.chapters) && p.chapters.some(function (c) {
      return c && Array.isArray(c.lessons) && c.lessons.some(function (l) { return l && Array.isArray(l.items) && l.items.length; });
    }));
  }
  var _flat = null;
  function flat() {
    if (_flat) return _flat;
    var out = [];
    ((PACKS && PACKS.chapters) || []).forEach(function (c, ci) {
      (c.lessons || []).forEach(function (l, li) {
        out.push({ ch: c.id, chapter: c, lesson: l, id: l.id, band: c.band, n: c.n, i: li + 1, title: l.title || l.id, chTitle: c.title || '', pos: out.length });
      });
    });
    _flat = out;
    return out;
  }
  function byId(id) { var f = flat(); for (var i = 0; i < f.length; i++) if (f[i].id === id) return f[i]; return null; }
  function findCode(band, n, i) {
    var f = flat();
    for (var k = 0; k < f.length; k++) if (String(f[k].band).toUpperCase() === band && Number(f[k].n) === n && f[k].i === i) return f[k];
    return null;
  }
  function parseCode(s) {
    var m = /^\s*([A-Ca-c][12])\s+(\d+)\s*[.\/-]\s*(\d+)\s*$/.exec(String(s || ''));
    return m ? { band: m[1].toUpperCase(), n: Number(m[2]), i: Number(m[3]) } : null;
  }
  function load(cb) {
    if (PACKS) { cb(true); return; }
    if (typeof window !== 'undefined' && valid(window.PRACTICE_PACKS)) { PACKS = window.PRACTICE_PACKS; _flat = null; cb(true); return; }
    if (missing) { cb(false); return; }
    waiting.push(cb);
    if (loading) return;
    loading = true;
    function finish(ok) {
      loading = false;
      if (ok && valid(window.PRACTICE_PACKS)) { PACKS = window.PRACTICE_PACKS; _flat = null; } else { ok = false; missing = true; }
      var w = waiting; waiting = [];
      w.forEach(function (f) { f(ok); });
    }
    try {
      var s = document.createElement('script');
      s.src = (CFG && CFG.packsUrl) || 'data/packs.js';
      s.async = true;
      s.onload = function () { finish(true); };
      s.onerror = function () { finish(false); };
      (document.head || document.body || document.documentElement).appendChild(s);
    } catch (e) { finish(false); }
  }

  /* ---- position ------------------------------------------------------------ */
  function deskProg() {
    var p = jget('desk.' + CFG.lang + '.prog');
    return p && p.lastLesson ? p.lastLesson : null;
  }
  function resolve(ref) {
    if (!ref) return null;
    var hit = ref.lesson ? byId(ref.lesson) : null;
    if (!hit && ref.band && ref.n != null && ref.i != null) hit = findCode(String(ref.band).toUpperCase(), Number(ref.n), Number(ref.i));
    return hit;
  }
  /* The place the learner is at: the desk's last finished lesson, or the one picked by hand,
   * whichever is newer. */
  function position() {
    if (!CFG || !PACKS) return null;
    var auto = deskProg(), man = state().pos;
    var a = resolve(auto), m = man ? byId(man.lesson) : null;
    if (a && m) return (man.at || 0) > (auto.ts || 0) ? m : a;
    return a || m || null;
  }
  function setPosition(entry) {
    var s = state();
    s.pos = { lesson: entry.id, at: Date.now() };
    save();
  }
  function followDesk() { var s = state(); delete s.pos; save(); }

  /* Tenses taught up to and including the learner's place, in course order. */
  function taughtTenses() {
    var at = position();
    if (!at) return null;
    var seen = {}, out = [];
    flat().forEach(function (e) {
      if (e.pos > at.pos) return;
      (e.lesson.items || []).forEach(function (it) {
        var t = it && it.t && it.t[1];
        if (t && !seen[t]) { seen[t] = 1; out.push(t); }
      });
    });
    return out;
  }

  /* ---- the schedule -------------------------------------------------------- */
  function itemKey(e, it) { return e.id + '|' + hash((it.q || '') + '|' + (it.x != null ? it.x : it.a)); }
  function rec(key) { var s = state(); return s.items[key] || null; }
  function finished(key) { var r = rec(key); return !!r && r.tr && r.tr.length >= FINISH; }
  function unfinishedCount(e) {
    var n = 0;
    (e.lesson.items || []).forEach(function (it) { if (!finished(itemKey(e, it))) n++; });
    return n;
  }
  function register(e) {
    var s = state();
    if (e && !s.lessons[e.id]) { s.lessons[e.id] = { start: today(), steps: 0, last: null }; save(); }
  }
  /* due lessons: the next step's day has come and something is still unfinished; most overdue first */
  function dueLessons() {
    var s = state(), td = today(), out = [];
    Object.keys(s.lessons).forEach(function (id) {
      var L = s.lessons[id], e = byId(id);
      if (!e || L.steps >= STEPS.length) return;
      var dueDay = L.start + STEPS[L.steps];
      if (td < dueDay || L.last === td) return;
      if (!unfinishedCount(e)) return;
      out.push({ e: e, over: td - dueDay });
    });
    out.sort(function (a, b) { return b.over - a.over; });
    return out.map(function (x) { return x.e; });
  }

  /* ---- building a round ---------------------------------------------------- */
  function queue(e) {
    var miss = [], fresh = [], rest = [], done = [];
    (e.lesson.items || []).forEach(function (it) {
      var key = itemKey(e, it), r = rec(key);
      var row = { e: e, it: it, key: key };
      if (finished(key)) done.push(row);
      else if (r && r.miss) miss.push(row);
      else if (!r) fresh.push(row);
      else rest.push(row);
    });
    return shuffle(miss).concat(shuffle(fresh), shuffle(rest), shuffle(done));
  }
  function buildRound(max) {
    max = max || ROUND;
    var at = position(), due = dueLessons(), sources = due.slice();
    if (!sources.length) {
      if (at) sources.push(at);
      var s = state();
      Object.keys(s.lessons).map(function (id) { return { id: id, st: s.lessons[id].start }; })
        .sort(function (a, b) { return b.st - a.st; })
        .forEach(function (x) { var e = byId(x.id); if (e && sources.indexOf(e) === -1) sources.push(e); });
    } else if (at && sources.indexOf(at) === -1) sources.push(at);
    var qs = sources.map(queue), out = [], seen = {};
    // round robin over the first three sources, unfinished items first
    var lead = qs.slice(0, 3);
    for (var pass = 0; out.length < max && pass < 40; pass++) {
      var took = false;
      for (var q = 0; q < lead.length && out.length < max; q++) {
        var row = lead[q].shift();
        if (row && !seen[row.key]) { seen[row.key] = 1; out.push(row); took = true; } else if (row) took = true;
      }
      if (!took) break;
    }
    for (var r2 = 3; r2 < qs.length && out.length < max; r2++) {
      while (qs[r2].length && out.length < max) { var x = qs[r2].shift(); if (!seen[x.key]) { seen[x.key] = 1; out.push(x); } }
    }
    // among rows from unfinished and finished mixes, keep unfinished before finished within the round
    out.sort(function (a, b) { return (finished(a.key) ? 1 : 0) - (finished(b.key) ? 1 : 0); });
    return shuffle(out.filter(function (r) { return !finished(r.key); })).concat(out.filter(function (r) { return finished(r.key); }));
  }
  function answerOf(it) {
    var v = it.k === 'choose' ? (it.a != null ? it.a : it.x) : (it.x != null ? it.x : it.a);
    return String(v == null ? '' : v);
  }
  function normOpt(s) { return String(s).trim().toLowerCase(); }
  function optionsFor(row) {
    var it = row.it, ans = answerOf(it), opts = [];
    function add(v) {
      v = String(v == null ? '' : v);
      if (!v || opts.some(function (o) { return normOpt(o) === normOpt(v); })) return;
      opts.push(v);
    }
    add(ans);
    if (it.k === 'choose' && Array.isArray(it.o)) shuffle(it.o).forEach(function (o) { if (opts.length < 4) add(o); });
    if (it.k !== 'choose' && opts.length < 4) {
      var n0 = ans.split(/\s+/).length, banned = [ans].concat(it.alts || []).map(normOpt);
      var pools = [row.e.lesson.items, [].concat.apply([], (row.e.chapter.lessons || []).map(function (l) { return l.items || []; }))];
      pools.forEach(function (pool) {
        /* the same kind of answer, the nearest in length: a word among words, a sentence among sentences */
        function far(o) { var v = answerOf(o); return Math.abs(v.split(/\s+/).length - n0) * 8 + Math.abs(v.length - ans.length) + (o.k === it.k ? 0 : 6) + (/[?？؟]/.test(v) === /[?？؟]/.test(ans) ? 0 : 6); }
        shuffle((pool || []).filter(function (o) { return o.k !== 'choose' && Math.abs(answerOf(o).split(/\s+/).length - n0) <= 2; })).sort(function (a, b) { return far(a) - far(b); }).forEach(function (o) {
          if (opts.length >= 4 || o === it) return;
          var v = answerOf(o);
          if (!v || banned.indexOf(normOpt(v)) !== -1) return;
          if (v.split(/\s+/).length > 6) return;
          add(v);
        });
      });
    }
    return opts.length >= (it.k === 'choose' ? 2 : 3) ? shuffle(opts) : null;
  }
  function judge(row, given) {
    var it = row.it, ans = answerOf(it);
    var r = CFG.check(given, { x: ans, alts: it.alts || [] });
    if (r === true) return 'good';
    if (r === false || r == null) return 'wrong';
    if (typeof r === 'object') return r.pass ? 'good' : 'wrong';
    return r === 'good' || r === 'near' ? r : 'wrong';
  }
  /* record(key, verdict, typed): the progress rule, in one place so a test can drive it */
  function record(key, verdict, typed) {
    var s = state(), r = s.items[key] || (s.items[key] = { tap: 0, tr: [], miss: 0 }), td = today();
    if (verdict === 'good') {
      if (typed) { if (r.tr.indexOf(td) === -1) r.tr.push(td); if (r.tr.length > 3) r.tr = r.tr.slice(-3); }
      else r.tap = (r.tap || 0) + 1;
      if (r.miss > 0 && typed) r.miss = 0;
    } else r.miss = (r.miss || 0) + 1;
    save();
    return r;
  }
  function closeRound(rows) {
    var s = state(), td = today(), seen = {};
    rows.forEach(function (row) {
      var L = s.lessons[row.e.id];
      if (!L || seen[row.e.id]) return;
      seen[row.e.id] = 1;
      if (L.steps < STEPS.length && L.last !== td && td >= L.start + STEPS[L.steps]) { L.steps++; L.last = td; }
    });
    save();
  }
  function isTyped(row, opts) {
    var r = rec(row.key);
    return !(opts) || (r && (r.tap > 0 || (r.tr && r.tr.length))) ? true : false;
  }
  function dueInfo() {
    var due = dueLessons();
    return { due: due, count: due.length };
  }

  /* ---- styles --------------------------------------------------------------- */
  function ensureStyle() {
    if (typeof document === 'undefined' || !document.head || document.getElementById('hoy-style')) return;
    var s = document.createElement('style');
    s.id = 'hoy-style';
    s.textContent =
      '.hoy-card{display:block;inline-size:100%;box-sizing:border-box;margin-block:12px;padding:14px 16px;font:inherit;text-align:start;' +
      'color:var(--text,#222);background:var(--panel,#fff);border:2px solid var(--accent,#27a);border-radius:14px;cursor:pointer}' +
      '.hoy-card[hidden]{display:none}.hoy-card-k{display:block;font-size:1.15rem;font-weight:700}' +
      '.hoy-card-s{display:block;margin-block-start:4px;font-size:.9rem;color:var(--muted,inherit);opacity:.9}' +
      '.hoy-screen{max-inline-size:34rem;margin-inline:auto;padding-inline:16px;padding-block:8px 32px;color:var(--text,#222)}' +
      '.hoy-h{font-size:1.3rem;margin-block:8px}.hoy-p{line-height:1.45;margin-block:10px}.hoy-muted{color:var(--muted,inherit);opacity:.85}' +
      '.hoy-btn{display:block;inline-size:100%;box-sizing:border-box;margin-block:8px;padding:13px 16px;font:inherit;font-weight:600;text-align:center;' +
      'color:var(--text,#222);background:var(--panel,#fff);border:2px solid var(--border,#ccc);border-radius:12px;cursor:pointer}' +
      '.hoy-btn:hover{border-color:var(--accent,#27a)}.hoy-btn.hoy-primary{border-color:var(--accent,#27a)}' +
      '.hoy-btn[disabled]{opacity:.5;cursor:default}' +
      '.hoy-top{display:flex;align-items:center;gap:10px;margin-block:4px 10px}' +
      '.hoy-back{padding:8px 12px;font:inherit;color:var(--text,#222);background:var(--panel,#fff);border:1px solid var(--border,#ccc);border-radius:10px;cursor:pointer}' +
      '.hoy-bar{block-size:6px;margin-block:8px 16px;background:var(--border,#ddd);border-radius:6px;overflow:hidden}' +
      '.hoy-bar>i{display:block;block-size:100%;background:var(--accent,#27a)}' +
      '.hoy-kind{font-size:.85rem;color:var(--muted,inherit);margin-block-end:6px}' +
      '.hoy-q{font-size:1.25rem;line-height:1.4;margin-block:8px 16px;text-align:start}' +
      '.hoy-gap{display:inline-block;min-inline-size:3em;border-block-end:2px solid var(--accent,#27a)}' +
      '.hoy-hint{font-size:.9rem;color:var(--muted,inherit);margin-block:-8px 12px}' +
      '.hoy-opts{display:grid;gap:10px}.hoy-opt{padding:14px 16px;font:inherit;text-align:start;color:var(--text,#222);background:var(--panel,#fff);' +
      'border:2px solid var(--border,#ccc);border-radius:12px;cursor:pointer}' +
      '.hoy-opt:hover{border-color:var(--accent,#27a)}.hoy-opt[disabled]{cursor:default}' +
      '.hoy-opt.hoy-ok{border-color:#1f9d78;background:rgba(31,157,120,.14)}.hoy-opt.hoy-no{border-color:#c0392b;background:rgba(192,57,43,.12)}' +
      '.hoy-in{inline-size:100%;box-sizing:border-box;padding:13px 14px;font:inherit;font-size:1.1rem;color:var(--text,#222);background:var(--panel,#fff);' +
      'border:2px solid var(--border,#ccc);border-radius:12px}.hoy-in:focus{outline:none;border-color:var(--accent,#27a)}' +
      '.hoy-fb{margin-block:14px;padding:12px 14px;border-radius:12px;border:1px solid var(--border,#ccc);background:var(--panel,#fff);line-height:1.45}' +
      '.hoy-fb b{display:block}.hoy-fb.hoy-good{border-color:#1f9d78}.hoy-fb.hoy-bad{border-color:#c0392b}' +
      '.hoy-score{font-size:2.2rem;font-weight:700;margin-block:10px;text-align:center}' +
      '.hoy-miss{margin-block:8px;padding:10px 12px;border:1px solid var(--border,#ccc);border-radius:10px;background:var(--panel,#fff)}' +
      '.hoy-sel{inline-size:100%;box-sizing:border-box;margin-block:6px;padding:12px;font:inherit;color:var(--text,#222);background:var(--panel,#fff);' +
      'border:2px solid var(--border,#ccc);border-radius:10px}.hoy-err{color:#c0392b;min-block-size:1.3em;margin-block:6px}';
    document.head.appendChild(s);
  }

  /* ---- screens --------------------------------------------------------------- */
  var HOST = null;
  function hostNode(h) { return h || (CFG && typeof CFG.host === 'function' ? CFG.host() : CFG && CFG.host) || null; }
  function frame(h, title) {
    clear(h);
    var wrap = el('div', 'hoy-screen');
    if (typeof CFG.top === 'function') { var tb = CFG.top(title); if (tb) wrap.appendChild(tb); }
    else {
      var top = el('div', 'hoy-top');
      var b = el('button', 'hoy-back', T().back); b.type = 'button';
      b.addEventListener('click', exit);
      top.appendChild(b);
      top.appendChild(el('b', null, title));
      wrap.appendChild(top);
    }
    h.appendChild(wrap);
    return wrap;
  }
  function exit() { if (CFG && typeof CFG.onExit === 'function') CFG.onExit(); }
  function btn(label, cls, fn) {
    var b = el('button', 'hoy-btn' + (cls ? ' ' + cls : ''), label); b.type = 'button';
    b.addEventListener('click', fn);
    return b;
  }
  function tgt(tag, text) {          // target-language text: its own direction and language
    var n = el(tag, null, text);
    n.setAttribute('dir', 'auto');
    n.setAttribute('lang', CFG.htmlLang || CFG.lang);
    return n;
  }

  function open(h) {
    h = hostNode(h);
    if (!h) return;
    HOST = h;
    ensureStyle();
    var w = frame(h, T().title);
    w.appendChild(el('p', 'hoy-p hoy-muted', T().loading));
    load(function (ok) {
      if (!ok) { exit(); return; }
      home(h);
    });
  }

  function home(h) {
    var at = position();
    if (!at) { picker(h); return; }
    register(at);
    var w = frame(h, T().title);
    var p = el('p', 'hoy-p');
    p.appendChild(document.createTextNode(T().where + at.band + ' ' + at.n + '.' + at.i + ': '));
    p.appendChild(tgt('span', at.title));
    w.appendChild(p);
    var info = dueInfo();
    if (info.count) w.appendChild(el('p', 'hoy-p hoy-muted', info.count === 1 ? T().due1 : info.count + T().dueN));
    w.appendChild(btn(info.count ? T().start : T().again, 'hoy-primary', function () { round(h); }));
    w.appendChild(btn(T().change, '', function () { picker(h); }));
  }

  function picker(h) {
    var w = frame(h, T().pickTitle), f = flat();
    var bands = [];
    f.forEach(function (e) { if (bands.indexOf(e.band) === -1) bands.push(e.band); });
    var cur = position(), selBand = el('select', 'hoy-sel'), selCh = el('select', 'hoy-sel'), selL = el('select', 'hoy-sel');
    [[T().band, selBand], [T().chapter, selCh], [T().lesson, selL]].forEach(function (p) {
      var lab = el('label', 'hoy-muted', p[0]); w.appendChild(lab); w.appendChild(p[1]);
    });
    bands.forEach(function (b) { var o = el('option', null, b); o.value = b; selBand.appendChild(o); });
    function fillCh() {
      clear(selCh);
      var seen = {};
      f.forEach(function (e) {
        if (e.band !== selBand.value || seen[e.ch]) return;
        seen[e.ch] = 1;
        var o = el('option', null, e.n + '. ' + e.chTitle); o.value = e.ch; selCh.appendChild(o);
      });
      fillL();
    }
    function fillL() {
      clear(selL);
      f.forEach(function (e) {
        if (e.ch !== selCh.value) return;
        var o = el('option', null, e.band + ' ' + e.n + '.' + e.i + '  ' + e.title); o.value = e.id; selL.appendChild(o);
      });
    }
    selBand.addEventListener('change', fillCh);
    selCh.addEventListener('change', fillL);
    if (cur) selBand.value = cur.band;
    fillCh();
    if (cur) { selCh.value = cur.ch; fillL(); selL.value = cur.id; }
    w.appendChild(btn(T().setBtn, 'hoy-primary', function () {
      var e = byId(selL.value);
      if (e) { setPosition(e); register(e); home(h); }
    }));
    var code = el('input', 'hoy-in'); code.type = 'text'; code.placeholder = 'B1 4.3';
    code.setAttribute('autocapitalize', 'characters'); code.setAttribute('autocomplete', 'off'); code.setAttribute('spellcheck', 'false');
    w.appendChild(el('p', 'hoy-p hoy-muted', T().code));
    w.appendChild(code);
    var err = el('div', 'hoy-err'); w.appendChild(err);
    function useCode() {
      var c = parseCode(code.value), e = c && findCode(c.band, c.n, c.i);
      if (!e) { err.textContent = T().codeBad; return; }
      setPosition(e); register(e); home(h);
    }
    code.addEventListener('keydown', function (ev) { if (ev.key === 'Enter') useCode(); });
    w.appendChild(btn(T().codeBtn, '', useCode));
    if (deskProg() && resolve(deskProg())) w.appendChild(btn(T().desk, '', function () { followDesk(); home(h); }));
    if (!cur && !f.length) w.appendChild(el('p', 'hoy-p', T().none));
  }

  function round(h) {
    var rows = buildRound();
    if (!rows.length) { var w0 = frame(h, T().title); w0.appendChild(el('p', 'hoy-p', T().none)); w0.appendChild(btn(T().done, '', exit)); return; }
    var idx = 0, right = 0, missed = [];
    function ask() {
      var row = rows[idx], it = row.it, typed = isTyped(row, true);
      var opts = typed ? null : optionsFor(row);
      var tapMode = !typed && !!opts;
      var w = frame(h, T().title);
      var bar = el('div', 'hoy-bar'), fill = el('i'); fill.style.inlineSize = Math.round(idx / rows.length * 100) + '%'; bar.appendChild(fill);
      w.appendChild(bar);
      w.appendChild(el('div', 'hoy-kind', T().q + (idx + 1) + T().of + rows.length + '  ·  ' +
        (tapMode ? T().tap : it.k === 'gap' ? T().gapIt : T().typeIt)));
      var q = el('div', 'hoy-q');
      q.setAttribute('dir', 'auto'); q.setAttribute('lang', it.k === 'type' ? 'en' : (CFG.htmlLang || CFG.lang));
      var text = String(it.q || '');
      if (it.k === 'gap' && text.indexOf('___') !== -1) {
        var parts = text.split('___');
        q.appendChild(document.createTextNode(parts[0]));
        q.appendChild(el('span', 'hoy-gap', '    '));
        q.appendChild(document.createTextNode(parts.slice(1).join('___')));
      } else q.textContent = text;
      w.appendChild(q);
      if (it.t && it.t[0]) w.appendChild(el('div', 'hoy-hint', T().hint + it.t.join(', ')));
      var answered = false, ans = answerOf(it);

      function settle(verdict, given) {
        if (answered) return;
        answered = true;
        record(row.key, verdict, !tapMode);
        if (verdict === 'good') right++; else missed.push({ q: text, a: ans, it: it });
        var fb = el('div', 'hoy-fb ' + (verdict === 'good' ? 'hoy-good' : 'hoy-bad'));
        fb.appendChild(el('b', null, verdict === 'good' ? T().right : verdict === 'near' ? T().near : T().wrong));
        var spoken = CFG.voice && window.Voice && window.Voice.has(ans);
        if (verdict !== 'good') { var a = tgt('div', T().answer + ans); fb.appendChild(a); if (spoken) a.appendChild(window.Voice.button(ans)); }
        if (spoken) window.Voice.auto(ans);        // once, after the answer is given, unless muted
        if (it.w) fb.appendChild(el('div', 'hoy-muted', String(it.w)));
        w.appendChild(fb);
        var last = idx === rows.length - 1;
        var nx = btn(last ? T().finish : T().next, 'hoy-primary', function () { if (last) results(); else { idx++; ask(); } });
        w.appendChild(nx);
        try { nx.focus(); } catch (e) { /* no focus in tests */ }
      }

      if (tapMode) {
        var list = el('div', 'hoy-opts'), buttons = [];
        opts.forEach(function (o) {
          var b = el('button', 'hoy-opt'); b.type = 'button';
          b.setAttribute('dir', 'auto'); b.setAttribute('lang', CFG.htmlLang || CFG.lang); b.textContent = o;
          b.addEventListener('click', function () {
            if (answered) return;
            var good = normOpt(o) === normOpt(ans) || (it.alts || []).some(function (a2) { return normOpt(a2) === normOpt(o); });
            buttons.forEach(function (x) {
              x.disabled = true;
              if (normOpt(x.textContent) === normOpt(ans)) x.classList.add('hoy-ok');
            });
            if (!good) b.classList.add('hoy-no');
            settle(good ? 'good' : 'wrong', o);
          });
          buttons.push(b); list.appendChild(b);
        });
        w.appendChild(list);
      } else {
        var inp = el('input', 'hoy-in'); inp.type = 'text';
        inp.setAttribute('dir', 'auto'); inp.setAttribute('lang', CFG.htmlLang || CFG.lang);
        inp.setAttribute('autocapitalize', 'off'); inp.setAttribute('autocomplete', 'off');
        inp.setAttribute('autocorrect', 'off'); inp.setAttribute('spellcheck', 'false');
        w.appendChild(inp);
        var go = btn(T().check, 'hoy-primary', function () {
          if (answered || !String(inp.value).trim()) return;
          inp.disabled = true; go.disabled = true;
          settle(judge(row, inp.value), inp.value);
        });
        inp.addEventListener('keydown', function (ev) { if (ev.key === 'Enter') { ev.preventDefault(); go.click(); } });
        w.appendChild(go);
        try { inp.focus(); } catch (e) { /* no focus in tests */ }
      }
    }
    function results() {
      closeRound(rows);
      var w = frame(h, T().title);
      w.appendChild(el('div', 'hoy-score', right + T().score + rows.length));
      if (missed.length) {
        w.appendChild(el('p', 'hoy-p', T().misses));
        missed.forEach(function (m) {
          var box = el('div', 'hoy-miss');
          box.appendChild(tgt('div', m.q));
          box.appendChild(tgt('b', m.a));
          if (m.it.w) box.appendChild(el('div', 'hoy-muted', String(m.it.w)));
          w.appendChild(box);
        });
      }
      w.appendChild(btn(T().again, 'hoy-primary', function () { round(h); }));
      w.appendChild(btn(T().done, '', exit));
    }
    ask();
  }

  /* ---- the card on each app's board ------------------------------------------ */
  function card() {
    ensureStyle();
    var b = el('button', 'hoy-card'); b.type = 'button'; b.hidden = true;
    var k = el('span', 'hoy-card-k', CFG.label || T().title), s = el('span', 'hoy-card-s');
    if (CFG.labelLang) k.setAttribute('lang', CFG.labelLang);
    b.appendChild(k); b.appendChild(s);
    b.addEventListener('click', function () {
      if (typeof CFG.onOpen === 'function') CFG.onOpen();
      open(hostNode());
    });
    load(function (ok) {
      if (!ok) return;
      var at = position();
      if (at) {
        register(at);
        var n = dueInfo().count;
        s.textContent = n ? (n === 1 ? T().due1 : n + T().dueN) : T().fresh + at.title;
        if (!n) s.setAttribute('lang', CFG.htmlLang || CFG.lang);
      } else s.textContent = T().set;
      b.hidden = false;
    });
    return b;
  }

  function init(o) {
    CFG = o || {};
    _st = null; PACKS = null; _flat = null; loading = null; waiting = []; missing = false;
    ensureStyle();
    return api;
  }
  function available() { return !!PACKS; }

  var api = {
    init: init, card: card, open: open, load: load, available: available,
    position: position, taughtTenses: taughtTenses,
    _t: { parseCode: parseCode, dueLessons: dueLessons, buildRound: buildRound, record: record, closeRound: closeRound,
          state: state, optionsFor: optionsFor, judge: judge, answerOf: answerOf, STEPS: STEPS, setPosition: setPosition, register: register,
          setPacks: function (p) { PACKS = p; _flat = null; }, finished: finished, itemKey: itemKey, byId: byId }
  };
  return api;
})();
