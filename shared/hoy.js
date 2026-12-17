/* ============================================================================
 * HOY / TODAY: the phone half of the desk. Rounds of ten untimed questions from the
 * lessons you have learnt on the desktop. Every QUESTION has its own schedule:
 *
 *   right          again after 1 day, then 4, then 12; typed right after the 12: finished for good
 *   wrong          once more at the end of the round, and due tomorrow (a step back)
 *   finished too   typed right at first sight, or right after six months; a choice on its third right day (1 and 4 days apart)
 *   late           while more than sixty are due, a right answer earns every step its wait was long enough for
 *   no change      a second right on the same day, or a right before its day
 *   a round        misses, then due questions (most overdue first), and questions never asked yet
 *                  (4 of 10, 6 when more than ten of them wait, 7 when more than twenty): one from each lesson in turn, the lesson
 *                  least asked first (the newest of equals), at most half a round from one lesson, so that every lesson since the
 *                  last visit is asked at once; inside a lesson in the pack's order (what it teaches first)
 *   one round      no question whose answer stands in another of the same round (a word in a sentence, a gap's words in a line)
 *   no end stops   "Next ten" for as long as anything waits; nothing finished is ever asked again
 *
 *   Hoy.init({ ns, lang, check, host, foreign, packsUrl, htmlLang, top, onOpen, onExit })
 *   var card = Hoy.card();     // a button, hidden until a pack file is found
 *   Hoy.open(host);            // the Today screen (also what the card opens)
 *   Hoy.position(); Hoy.placeInfo(); Hoy.taughtTenses();
 *   Hoy.startAtFirst(done)     a learner who is new: no lesson done yet. Today then names lesson 1 and where the desk is, shows its words,
 *                              and asks nothing before the learner says that it is done (Hoy.isNew())
 *   Hoy.fromLink(on, none)     the page was opened with #A1-1.1 (the desk's link and QR code): sets that place, on(entry); false without one
 *
 *   ns        the app's localStorage prefix; progress lives in <ns>hoy
 *   lang      the desk's language code: position is read from desk.<lang>.prog
 *   desk      the folder of the desk to name, when it is not desk/<lang>/ (Ṭalāqa: lev, the Levantine desk, the main Arabic course)
 *   check     function (given, { x, alts }) -> 'good' | 'near' | 'wrong' (or a boolean):
 *             the app's own typed-answer checker
 *   host      function returning the node the screens draw into
 *   level     optional function returning the learner's level: the place picker opens there, and without a place the card
 *             stays away from learners above the last level the course has
 *   tr        optional function (text) -> how it sounds in Latin letters, or null (apps with another alphabet, until it can be read)
 *   speaker   optional function (text) -> a speaker button, or null
 *   foreign   the card's title in the language being learnt, small beside "Today"
 *   packsUrl  default 'data/packs.js'; sets window.PRACTICE_PACKS when it loads
 *   packsVar  optional: the global the pack file sets, when it is not PRACTICE_PACKS (two courses in one app, each its own)
 *   title     optional: the card's and the screens' title, when it is not Today
 *   strings   optional: { key: text } in place of the default texts (STR below)
 *   newLine   optional function (lesson 1's entry) -> the card's line for someone new, in place of "Start here. Lesson 1: ..."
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
 * A question is asked by tapping until it has been answered right, then by typing.
 * A choice is always tapped: its answer is right among its options, not out of the blue.
 * i is the app's own id of a word (data/packs.js): answering it here puts it in the Words game.
 * Lessons carry w, the app's ids of all their words (Hoy.reached()).
 *
 * Plain browser JS. CSS classes are prefixed hoy-, colours come from the apps'
 * shared variables (--bg --panel --border --text --accent) and every rule uses
 * logical properties, so right-to-left text lays out correctly.
 *
 * Hoy.make() gives a second, separate Today (its own init, packs and store), for an app that follows two desks.
 * ========================================================================== */
window.Hoy = (function make() {
  var CFG = null, PACKS = null, loading = null, waiting = [], missing = false;
  var STEPS = [0, 1, 4, 12];         // days until a question comes back, by its step
  var ROUND = 10, LEARNT_GAP = 180, MANY = 30, LONG = 60;
  var RANGE = 40;                    // a new place further on than this is a change of place, not progress
  var FIRST_DAYS = 30;               // how far back the first look at the desk's ticks goes

  var STR = {
      due1: '1 question to go over', dueN: ' questions to go over', many: 'Questions to go over', fresh: 'Practise ', newOn: 'New questions on ', nothing: 'Nothing to go over today', lesson1: 'Start here. Lesson 1: ', set: 'Say where you are on the course, and practise that lesson',
      title: 'Today', where: 'You are at ', start: 'Start', startN: ' questions', next10: 'Next ten', nextR: 'Next round', once: 'Once more', allDone: 'Nothing left to practise here. Do another lesson on the desk.', rest: 'Nothing is due today. A round now is extra practice.', again: 'Practise again', done: 'Done', change: 'Change place',
      pickTitle: 'Where are you on the course?', band: 'Level', chapter: 'Unit', lesson: 'Lesson', setBtn: 'Use this place',
      code: 'Or type the code from the desk, like ', codeBtn: 'Use code', codeBad: 'No lesson has that code.', linkBad: 'The link named no lesson of this course. Say where you are.',
      desk: 'Follow the desk again', check: 'Check', idk: "I don't know", next: 'Next', finish: 'See results', done1: 'I have done the next lesson: ',
      tap: 'Tap the answer', typeIt: 'Type the answer', gapIt: 'Fill the gap', right: 'Right', near: 'Nearly. Check the spelling.', unsure: 'Here it is',
      wrong: 'Not this time', answer: 'Answer: ', q: 'Question ', of: ' of ', score: ' right', misses: 'Look again at these',
      none: 'Nothing to practise yet.', loading: 'Loading...', back: 'Back', nolesson: 'This lesson has no questions yet.',
      hint: 'Hint: ', order: 'Put the words in order', tapOrder: 'tap the words in order', enough: 'That is enough for now. More tomorrow, or go on as long as you like.', allDue: 'That was all for today.',
      deskAt: 'Do this lesson on a computer first:', deskFirst: 'These questions practise lessons you have done on a computer:', newLead: 'Then come back here and practise it. Here are its first words.', did1: 'I have done lesson 1', ofLesson: 'This lesson: '
  };
  function T() {
    if (!CFG || (!CFG.title && !CFG.strings)) return STR;
    var o = {}, k;
    for (k in STR) o[k] = STR[k];
    if (CFG.strings) for (k in CFG.strings) if (CFG.strings[k] != null) o[k] = CFG.strings[k];
    if (CFG.title) o.title = CFG.title;
    return o;
  }
  function packsVar() { return (CFG && CFG.packsVar) || 'PRACTICE_PACKS'; }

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

  /* ---- state: <ns>hoy = { pos?, place?, deskAt?, wordsAt?, lessons: {id: {start}},
   *                          items: {key: {st 0..3, due, last, m? (missed last), lm? (day of the last miss), fin? (day)}} }
   * Until 1 Dec 2026 a lesson was scheduled ({start, steps, last}) and an item counted its taps and typed days
   * ({tap, tr: [days], miss}); both are read, also out of an old backup, and turned into the new shape. */
  function convert(key, r) {
    if (!r || typeof r !== 'object') return null;
    if (r.st != null) return r;
    var td = today(), tr = Array.isArray(r.tr) ? r.tr.filter(function (d) { return typeof d === 'number'; }) : [];
    var lastDay = tr.length ? Math.max.apply(null, tr) : null;
    if (tr.length >= 2) return { st: 3, due: lastDay, last: lastDay, fin: lastDay };       // it was finished: it stays finished
    var o = { st: tr.length ? 2 : r.tap > 0 ? 1 : 0, due: td };
    if (lastDay != null) o.last = lastDay;
    if (r.miss > 0) o.m = 1;
    else o.due = Math.max(td + parseInt(hash(key), 36) % 10, lastDay != null ? lastDay + STEPS[2] : 0);   // spread, not all at once
    return o;
  }
  var _st = null;
  function stateKey() { return CFG.ns + 'hoy'; }
  function state() {
    if (_st) return _st;
    var s = jget(stateKey());
    if (!s || typeof s !== 'object' || Array.isArray(s)) s = {};
    if (!s.lessons || typeof s.lessons !== 'object') s.lessons = {};
    if (!s.items || typeof s.items !== 'object') s.items = {};
    Object.keys(s.items).forEach(function (k) { var r = convert(k, s.items[k]); if (r) s.items[k] = r; else delete s.items[k]; });
    Object.keys(s.lessons).forEach(function (id) { var L = s.lessons[id] || {}; s.lessons[id] = { start: typeof L.start === 'number' ? L.start : today() }; });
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
    var m = /^\s*#?([A-Ca-c][12])[\s\-]*(\d+)\s*[.\/-]\s*(\d+)\s*$/.exec(String(s || ''));
    return m ? { band: m[1].toUpperCase(), n: Number(m[2]), i: Number(m[3]) } : null;
  }
  function load(cb) {
    if (PACKS) { cb(true); return; }
    if (typeof window !== 'undefined' && valid(window[packsVar()])) { PACKS = window[packsVar()]; _flat = null; cb(true); return; }
    if (missing) { cb(false); return; }
    waiting.push(cb);
    if (loading) return;
    loading = true;
    function finish(ok) {
      loading = false;
      if (ok && valid(window[packsVar()])) { PACKS = window[packsVar()]; _flat = null; } else { ok = false; missing = true; }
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
    s.pi = { band: entry.band, n: Number(entry.n), i: entry.i };
    delete s.fresh;
    save();
  }
  /* The place as { band, n, i }: also before the packs have loaded, from the last time. Null without a place. */
  function placeInfo() {
    if (!CFG) return null;
    var at = position();
    if (at) return { band: at.band, n: Number(at.n), i: at.i };
    if (state().fresh) return { band: 'A1', n: 0, i: 0 };          // new: before the first lesson
    return PACKS ? null : state().pi || null;
  }
  function startAtFirst(done) {
    load(function (ok) {
      if (ok && !position() && flat().length) { state().fresh = 1; _reached = null; save(); }
      if (done) done();
    });
  }
  function isNew() { return !!CFG && !!state().fresh && !position(); }
  // where the desk of this language is, as it is typed into a computer
  function deskUrl() {
    try { return new URL('../desk/' + (CFG.desk || CFG.lang) + '/', location.href.split('#')[0]).href.replace(/^https?:\/\//, ''); } catch (e) { return ''; }
  }
  var linkOn = null, badLink = false;                // a link that named no lesson: the card says so once
  function linkCode() {
    var m = /^#([A-Ca-c][12])-(\d+)\.(\d+)$/.exec((typeof location !== 'undefined' && location.hash) || '');
    return m ? { band: m[1].toUpperCase(), n: Number(m[2]), i: Number(m[3]) } : null;
  }
  function followLink() {
    var c = linkCode(), odd = !c && /^#[A-Za-z]\d+-\d/.test((typeof location !== 'undefined' && location.hash) || '');
    if ((!c && !odd) || !linkOn) return false;
    try { history.replaceState(history.state, '', location.pathname + location.search); } catch (e) {}
    load(function (ok) {
      var e = ok && c && findCode(c.band, c.n, c.i);
      if (e) { setPosition(e); linkOn.on(e); } else { badLink = true; linkOn.none(); }
    });
    return true;
  }
  function fromLink(on, none) {
    if (!linkOn && typeof window !== 'undefined' && window.addEventListener) window.addEventListener('hashchange', function () { followLink(); });
    linkOn = { on: on, none: none };
    return followLink();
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

  /* ---- which lessons -------------------------------------------------------- */
  function register(e) {
    var s = state();
    if (e && !s.lessons[e.id]) { s.lessons[e.id] = { start: today() }; save(); }
  }
  /* The desk's ticks in this browser: { knew: ids ticked with "I already know", list: [{ e, ts }] done by working through.
   * prog.knew[key] marks the first kind; ticks made before that mark existed are told by coming several at once. */
  function deskTicks() {
    var p = jget('desk.' + CFG.lang + '.prog'), out = { knew: {}, list: [] }, all = [];
    Object.keys((p && p.done) || {}).forEach(function (k) {
      var m = /^([^\/]+)\/lesson\/(.+)$/.exec(k), v = p.done[k];
      if (!m) return;
      var e = byId(m[2]), ts = typeof v === 'number' ? v : (v && v.ts) || 0;
      if (e) all.push({ e: e, ts: ts, knew: !!((p.knew && p.knew[k]) || (v && v.k)) });
    });
    all.sort(function (a, b) { return a.ts - b.ts; });
    all.forEach(function (x, i) {
      var near = function (y) { return y && y.e.ch === x.e.ch && Math.abs(y.ts - x.ts) < 1500; };
      if (x.knew || near(all[i - 1]) || near(all[i + 1])) out.knew[x.e.id] = 1; else out.list.push(x);
    });
    return out;
  }
  /* Every lesson up to the learner's place is taken in: all since the last place, or at the first place the lessons
   * of the same unit before it; and in the same browser every lesson worked through on the desk. */
  function takeIn(at) {
    if (!at || !PACKS) return;
    var s = state(), ticks = deskTicks(), prev = s.place ? byId(s.place) : null, from;
    if (!prev) {                                   // no place kept: the earliest lesson of a store from before places were
      Object.keys(s.lessons).forEach(function (id) { var e = byId(id); if (e && (!prev || e.pos < prev.pos)) prev = e; });
    }
    if (s.place !== at.id) {
      if (prev && at.pos >= prev.pos && at.pos - prev.pos <= RANGE) from = prev.pos;
      flat().forEach(function (e) {
        if (e.pos > at.pos || ticks.knew[e.id]) return;
        if (from != null ? e.pos >= from : (e.ch === at.ch && !(prev && at.pos < prev.pos))) register(e);
      });
      register(at);
      s.place = at.id;
    }
    s.pi = { band: at.band, n: Number(at.n), i: at.i };
    var since = s.deskAt != null ? s.deskAt : Date.now() - FIRST_DAYS * 864e5;
    ticks.list.forEach(function (x) { if (x.ts > since) register(x.e); });
    s.deskAt = Date.now();
    takeWords();
    save();
  }

  /* ---- the Words game: the words met here belong there too ------------------- */
  function bare(t) {
    return String(t || '').normalize('NFC').toLowerCase().replace(/[\u0300\u0301]/g, '').normalize('NFC').replace(/\s*\([^)]*\)/g, '').replace(/[.…!?¿¡]/g, '')
      .replace(/^(el|la|los|las|un|una|le|les|l'|une|de|het|een|an|na)\s+/, '').replace(/^l'/, '').trim();
  }
  function wordIds() {
    var I = window.GAItems || window.FRItems || window.NLItems || window.RUItems || window.ARItems || window.GameItems, out = {};
    var L = I && I.grindList ? I.grindList().list || [] : [];
    L.forEach(function (e) { var t = bare(e.ga || e.fr || e.nl || e.ru || e.el || e.ar || e.es); if (t && !out[t]) out[t] = e.id; });
    return out;
  }
  function enrolWord(id) { if (id && window.SRS && window.SRS.enrol) window.SRS.enrol(id, 1); }
  // words saved on the desk in this browser, once each
  function takeWords() {
    var s = state(), list = jget('desk.' + CFG.lang + '.words'), since = s.wordsAt || 0, ids = null;
    if (!Array.isArray(list)) return;
    list.forEach(function (w) {
      if (!w || !w.x || !((w.ts || 0) > since)) return;
      ids = ids || wordIds();
      enrolWord(ids[bare(w.x)]);
    });
    if (ids) s.wordsAt = Date.now();
  }
  /* The app's ids of the words of every lesson up to the learner's place: { id: the lesson's place in the course }.
   * The games deal these before other new words, the latest lesson first. Null without a place. */
  var _reached = null, _reachedAt = null;
  function reached() {
    var at = position() || (isNew() ? flat()[0] : null);             // someone new: the words of lesson 1
    if (!at) return null;
    if (_reachedAt === at.id && _reached) return _reached;
    _reached = {}; _reachedAt = at.id;
    flat().forEach(function (e) { if (e.pos <= at.pos) (e.lesson.w || []).forEach(function (id) { _reached[id] = e.pos; }); });
    return _reached;
  }

  /* ---- the schedule -------------------------------------------------------- */
  function itemKey(e, it) { return e.id + '|' + hash((it.q || '') + '|' + (it.x != null ? it.x : it.a)); }
  function rec(key) { var s = state(); return s.items[key] || null; }
  function finished(key) { var r = rec(key); return !!r && r.fin != null; }
  /* A question a lesson gave before 2 Dec 2026 may now be given by an earlier lesson only (one question, one card): it carries
   * the old keys in d, and the learner's record goes with it once, the furthest on first. */
  function adopt(key, it) {
    var s = state();
    if (s.items[key] || !it.d) return;
    var best = null;
    it.d.forEach(function (k) {
      var r = s.items[k];
      if (r && (!best || (r.fin != null) - (best.fin != null) > 0 || ((r.fin != null) === (best.fin != null) && (r.st || 0) > (best.st || 0)))) best = r;
    });
    if (best) { s.items[key] = JSON.parse(JSON.stringify(best)); save(); }
  }
  /* every question of the registered lessons, in course order */
  function allRows() {
    var s = state(), out = [], seen = {};
    flat().forEach(function (e) {
      if (!s.lessons[e.id]) return;
      (e.lesson.items || []).forEach(function (it) {
        var key = itemKey(e, it);
        if (!seen[key]) { seen[key] = 1; adopt(key, it); out.push({ e: e, it: it, key: key }); }
      });
    });
    return out;
  }
  /* { due: most urgent first, fresh: never asked, rest: asked, waiting for their day, soonest first, n } */
  function waitingRows() {
    var td = today(), w = { due: [], fresh: [], rest: [], asked: {} };
    allRows().forEach(function (row) {
      var r = rec(row.key);
      if (r) w.asked[row.e.id] = (w.asked[row.e.id] || 0) + 1;
      if (!r) w.fresh.push(row);
      else if (r.fin != null) return;
      else (r.due <= td ? w.due : w.rest).push(row);
    });
    function urgent(a, b) {
      var x = rec(a.key), y = rec(b.key);
      return (y.m ? 1 : 0) - (x.m ? 1 : 0) || x.due - y.due || a.e.pos - b.e.pos;
    }
    w.due.sort(urgent);
    w.rest.sort(function (a, b) { return rec(a.key).due - rec(b.key).due; });
    w.n = w.due.length + w.fresh.length;
    return w;
  }
  /* New questions: each time from the lesson asked least so far (of equals the newest), at most half the round from one
   * lesson while others wait, inside a lesson in the pack's order. ok(row) says whether a question fits the round (and takes it). */
  function pickNew(fresh, n, asked, ok) {
    var by = [], at = {}, out = [], got = {}, cap = Math.max(1, Math.ceil(n / 2));
    fresh.forEach(function (row) { if (!at[row.e.id]) by.push(at[row.e.id] = { e: row.e, rows: [] }); at[row.e.id].rows.push(row); });
    function count(L) { return ((asked && asked[L.e.id]) || 0) + (got[L.e.id] || 0); }
    while (out.length < n && by.length) {
      var open = by.filter(function (L) { return (got[L.e.id] || 0) < cap; });
      if (!open.length) { cap++; continue; }
      open.sort(function (a, b) { return count(a) - count(b) || b.e.pos - a.e.pos; });
      var L = open[0], row = L.rows.shift();
      if (!ok || ok(row)) { out.push(row); got[L.e.id] = (got[L.e.id] || 0) + 1; }
      if (!L.rows.length) by.splice(by.indexOf(L), 1);
    }
    return out;
  }
  /* What a question shows in the language once it is answered, and what it asks for: a question whose answer stands in
   * another of the round is not asked with it. A word: anywhere in the other; a gap or a choice: with the words around it. */
  function plain(t) { return ' ' + String(t || '').normalize('NFC').toLowerCase().replace(/[\u0300\u0301]/g, '').replace(/\([^)]*\)/g, ' ').replace(/[.,;:!?¿¡…"“”«»؟،]/g, ' ').replace(/\s+/g, ' ').trim() + ' '; }
  function shown(row) {
    var it = row.it, l0 = String(it.q || '').split('\n')[0], ans = answerOf(it), out = [ans];
    if (it.k !== 'type') out.push(l0.split('___').join(ans));
    if (it.k === 'choose') out = out.concat(it.o || []).concat(String(it.q || '').split('\n').slice(1));
    return out.map(plain).join('|');
  }
  function asks(row) {
    var it = row.it, ans = answerOf(it), l0 = String(it.q || '').split('\n')[0];
    if (it.k === 'type') return plain(ans).replace(/^ | $/g, '').length >= 2 ? plain(ans) : null;
    if (l0.indexOf('___') === -1) return it.k === 'choose' && ans.split(/\s+/).length >= 2 ? plain(ans) : null;
    var p = l0.split('___'), b = plain(p[0]).trim().split(' ').pop(), a = plain(p.slice(1).join(' ')).trim().split(' ')[0];
    return plain((b || '') + ' ' + ans + ' ' + (a || ''));
  }
  function clash(x, y) {
    var ax = asks(x), ay = asks(y);
    return (!!ax && shown(y).indexOf(ax) !== -1) || (!!ay && shown(x).indexOf(ay) !== -1);
  }
  function fits(list) { return function (row) { return !list.some(function (o) { return o.key === row.key || clash(o, row); }); }; }

  /* ---- building a round ---------------------------------------------------- */
  function buildRound(max) {
    max = max || ROUND;
    var w = waitingRows(), missed = w.due.filter(function (row) { return rec(row.key).m; }).length;
    var take = [], ok = fits(take);
    function from(list, n) { for (var i = 0; i < list.length && n > 0; i++) if (ok(list[i])) { take.push(list[i]); n--; } }
    if (!w.n) { from(w.rest, max); return shuffle(take); }          // extra practice: a right answer changes nothing
    var nNew = w.fresh.length > 2 * max ? 7 : w.fresh.length > max ? 6 : 4;
    var nDue = Math.min(w.due.length, Math.max(max - Math.min(nNew, w.fresh.length), Math.min(missed, max - 2)));
    from(w.due, nDue);
    var due = take.slice();
    pickNew(w.fresh, max - take.length, w.asked, function (row) { if (!ok(row)) return false; take.push(row); return true; });
    if (take.length < max) from(w.due, max - take.length);         // places a new question could not fill
    return shuffle(due).concat(shuffle(take.slice(due.length)));
  }
  function answerOf(it) {
    var v = it.k === 'choose' ? (it.a != null ? it.a : it.x) : (it.x != null ? it.x : it.a);
    return String(v == null ? '' : v);
  }
  function normOpt(s) { return String(s).trim().toLowerCase().replace(/[\u0300\u0301]/g, '').replace(/[¡!¿?.؟]/g, '').replace(/\s+/g, ' ').trim(); }      // "Dia duit" and "Dia duit.", "было" and "бы́ло" are one answer
  // two options are one answer; in a choice the author wrote, the marks may be the point
  function sameOpt(it, a, b) { return it.k === 'choose' ? String(a).trim().toLowerCase().replace(/\.$/, '') === String(b).trim().toLowerCase().replace(/\.$/, '') : normOpt(a) === normOpt(b); }
  /* The words of a lesson's own texts in the language: to find the other forms of an answer (noir: noire, noirs). */
  function tokensOf(items) {
    var out = [];
    items.forEach(function (it) {
      var line = it.k === 'gap' ? String(it.q || '').split('\n')[0] : (/^Make it [^:]*:(.*)$/.exec(String(it.q || '')) || [])[1] || '';
      [answerOf(it), line].concat(it.alts || [], it.o || []).forEach(function (t) {
        String(t || '').split(/[\s.,;:!?¿¡…؟،()"“”]+/).forEach(function (w) { if (w && w.indexOf('_') === -1 && out.indexOf(w) === -1) out.push(w); });
      });
    });
    return out;
  }
  function sameStem(a, b) {
    var x = a.toLowerCase(), y = b.toLowerCase(), n = 0;
    while (n < x.length && n < y.length && x[n] === y[n]) n++;
    return x !== y && n >= 3 && n >= Math.min(x.length, y.length) - 2 && Math.abs(x.length - y.length) <= 3;
  }
  /* Irish: a gap whose line ends in its word in brackets, "bun an ___ (cnoc)", asks for a form of that word (séimhiú, urú, the
   * genitive or plural): the options are that word's forms only (with GA_WORDS' genitive and plural), never other words. Null
   * when the cue is not one Irish word the answer comes from (an English cue, "(chuig, us)"). */
  var _gaW = null;
  function gaForms(it, ans) {
    var G = typeof window !== 'undefined' && window.GA;
    if (!CFG || CFG.lang !== 'ga' || it.k !== 'gap' || !G || !G.shapes || /\s/.test(ans)) return null;
    var cue = /\(([^()]+)\)\s*$/.exec(String(it.q || '').split('\n')[0]);
    if (!cue || /,/.test(cue[1])) return null;
    var base = cue[1].trim().split(/\s+/)[0], lo = function (x) { return String(G.demutate(String(x).replace(/^d'/i, ''))).toLowerCase(); };
    var b = lo(base), a = lo(ans), n = Math.min(3, b.length, a.length);
    if (!b || b.slice(0, n) !== a.slice(0, n)) return null;
    if (!_gaW && Array.isArray(window.GA_WORDS)) { _gaW = {}; window.GA_WORDS.forEach(function (w) { if (w && w.ga && !_gaW[w.ga.toLowerCase()]) _gaW[w.ga.toLowerCase()] = w; }); }
    var roots = [base, ans], w = _gaW && _gaW[b];
    if (w) [w.gs, w.pl].forEach(function (f) { if (f && !/\s/.test(f)) roots.push(f); });
    var out = [];
    roots.forEach(function (r) { G.shapes(G.demutate(r)).forEach(function (f) { if (out.indexOf(f) === -1) out.push(f); }); });
    if (/^[A-ZÁÉÍÓÚ]/.test(ans)) out = out.map(function (f) { return f.charAt(0).toUpperCase() + f.slice(1); });
    return out;
  }
  /* WHAT KIND OF ANSWER a question has, so that a wrong option never stands out by its shape: a piece of a word (a letter or an
   * ending, "ко___") or a word; a question or not; a sentence (its English starts with a capital and ends with a stop) or a word. */
  function lineOf(it) { return String(it.q || '').split('\n')[0]; }
  function isFrag(it) { return it.k === 'gap' && /[\p{L}\p{M}]___|___[\p{L}\p{M}]/u.test(lineOf(it)); }
  function isAsk(v) { return /[?？؟]/.test(v); }
  function isSentence(it) { return it.k === 'type' && /^[¿¡"“]?[A-Z]/.test(lineOf(it)) && /[.!?]\s*(\([^()]*\)\s*)?$/.test(lineOf(it)); }
  function capOf(v) { var c = String(v).replace(/^[¿¡"“«]+/, '').charAt(0); return c.toLowerCase() === c.toUpperCase() ? null : c !== c.toLowerCase(); }
  function caseAs(v, ans) {                            // a form of the answer's own word in the answer's case: "Está" at the start, "está" inside
    var c = capOf(ans), w = String(v);
    if (c == null || capOf(w) == null || capOf(w) === c) return w;
    return (c ? w.charAt(0).toUpperCase() : w.charAt(0).toLowerCase()) + w.slice(1);
  }
  function optionsFor(row) {
    var it = row.it, ans = answerOf(it), opts = [], n0 = ans.split(/\s+/).length, banned = [ans].concat(it.alts || []).map(normOpt);
    /* a wrong option of the answer's kind: the same number of words (two either way for a long line), a question only among
     * questions, a sentence among sentences, the same capital, a letter only among letters; in a gap for one word no ¿ ? ! . */
    function sameKind(o, v) {
      var n = v.split(/\s+/).length;
      if (isFrag(o) !== isFrag(it) || isAsk(v) !== isAsk(ans)) return false;
      if (n0 <= 3 ? n !== n0 : Math.abs(n - n0) > 2) return false;
      if (it.k === 'type' && isSentence(it) !== isSentence(o)) return false;
      if (capOf(v) !== capOf(ans)) return false;
      if (it.k === 'gap' && n0 === 1 && /[¿?¡!.؟]/.test(v)) return false;
      return !(v.trim().length === 1 && ans.trim().length > 2);
    }
    function add(v) {
      v = String(v == null ? '' : v);
      if (!v || opts.length >= 4 || opts.some(function (o) { return sameOpt(it, o, v); })) return;
      if (opts.length && it.k !== 'choose' && judge(row, v) !== 'wrong') return;       // what the checker would take is never a wrong choice
      opts.push(v);
    }
    add(ans);
    if (it.k === 'choose' && Array.isArray(it.o)) shuffle(it.o).forEach(add);
    var forms = gaForms(it, ans);
    if (forms) {                                       // Irish, a gap cued by its word: only forms of that word
      shuffle(forms).forEach(add);
      return opts.length >= 4 ? shuffle(opts) : null;   // too few forms: typed
    }
    if (it.k !== 'choose') {
      var mine = row.e.lesson.items || [], unit = [].concat.apply([], (row.e.chapter.lessons || []).map(function (l) { return l.items || []; }));
      /* A gap for one word: other forms of that word first. Not where "you" in the English could be two persons. */
      var vague = /^(es|ar|lev|ru|el)$/.test(CFG.lang) && /\byou\b/i.test(String(it.q || ''));
      if (it.k === 'gap' && n0 === 1 && !vague && !isFrag(it)) shuffle(tokensOf(CFG.lang === 'es' ? mine : unit)).forEach(function (w) { w = caseAs(w, ans); if (sameStem(ans, w) && banned.indexOf(normOpt(w)) === -1) add(w); });
      /* Then answers of the same kind (sameKind), the nearest in length. */
      function far(o) { var v = answerOf(o); return Math.abs(v.split(/\s+/).length - n0) * 8 + Math.abs(v.length - ans.length) + (o.k === it.k ? 0 : 6); }
      // and where the unit has too few of the kind, the lessons before it, the nearest first
      var f = flat(), before = [];
      for (var b = (row.e.pos == null ? -1 : row.e.pos) - 1; b >= 0 && b >= row.e.pos - 30; b--) if (f[b].chapter !== row.e.chapter) before = before.concat(f[b].lesson.items || []);
      // a gap cued in English, "(them)", first among answers of gaps cued in English: small words among small words
      function cue(o) { var m = o.k === 'gap' && /\(([^()]+)\)\s*\.?\s*$/.exec(lineOf(o)); return !m ? 0 : /^[a-z ,'’-]+$/i.test(m[1]) ? 1 : 2; }
      var c0 = cue(it);
      [c0 === 1, false].forEach(function (byCue) {
        [[mine, 0], [unit, 0], [before, 0], [mine, 2], [unit, 2], [before, 2]].forEach(function (p) {
          if (opts.length >= 4) return;
          shuffle(p[0].filter(function (o) { return o !== it && o.k !== 'choose' && Math.abs(answerOf(o).split(/\s+/).length - n0) <= p[1] && (!byCue || cue(o) === 1); })).sort(function (a, b) { return far(a) - far(b); }).forEach(function (o) {
            var v = answerOf(o);
            if (v && banned.indexOf(normOpt(v)) === -1 && v.split(/\s+/).length <= 6 && sameKind(o, v)) add(v);
          });
        });
      });
    }
    if (opts.length < (it.k === 'choose' ? 2 : 3)) return null;
    /* no option stands out by its full stop */
    if (it.k !== 'choose') {
      var dots = opts.filter(function (o) { return /[.。]$/.test(o); }).length;
      if (dots && dots < opts.length) opts = opts.map(function (o) { return o.replace(/\.$/, ''); });
    }
    return shuffle(opts);
  }
  /* A line of three words or more is not tapped among other lines: its own words are put in order. */
  function chipsOf(it) {
    if (it.k !== 'type') return null;
    var w = answerOf(it).replace(/[.!?¿¡؟…]/g, ' ').split(/\s+/).filter(function (x) { return /[^,;:]/.test(x); });
    return w.length >= 3 && w.length <= 9 ? w : null;
  }
  function judge(row, given) {
    var it = row.it, ans = answerOf(it);
    var r = CFG.check(given, { x: ans, alts: it.alts || [] });
    if (r === true) return 'good';
    if (r === false || r == null) return 'wrong';
    if (typeof r === 'object') return r.pass ? 'good' : 'wrong';
    return r === 'good' || r === 'near' ? r : 'wrong';
  }
  /* record(key, verdict, typed, how): the progress rule, in one place so a test can drive it.
   * how = { choose: a choice question, retry: the second try in the same round (changes nothing) } */
  function record(key, verdict, typed, how) {
    how = how || {};
    var s = state(), td = today(), first = !s.items[key];
    var r = s.items[key] || (s.items[key] = { st: 0, due: td + 1 });
    if (how.retry) return r;
    var gap = r.last != null ? td - r.last : null;
    if (verdict === 'good') {
      if ((first && typed) || (gap != null && gap >= LEARNT_GAP)) r.fin = td;
      else if (!first && (gap === 0 || r.due > td)) r.due = Math.max(r.due, td + 1);      // not waited for
      else if (how.choose ? r.st >= 2 : r.st >= 3 && typed) r.fin = td;
      else {
        if (gap != null && waitingRows().due.length > LONG) {                             // a long queue: the wait that happened counts
          while (r.st < 3 && gap >= STEPS[r.st + 1]) r.st++;
          if (r.st >= 3 && typed && gap >= STEPS[3]) r.fin = td;
        }
        r.st = Math.min(3, r.st + 1); r.due = td + STEPS[r.st];
      }
      if (gap !== 0) delete r.m;
    } else {
      if (verdict !== 'near' && r.lm !== td) r.st = Math.max(0, r.st - 1);
      r.lm = td; r.m = 1; r.due = td + 1;
    }
    r.last = td;
    save();
    return r;
  }
  function takeAnswer(row, verdict, typed, retry) {
    enrolWord(row.it.i);
    return record(row.key, verdict, typed, { choose: row.it.k === 'choose', retry: retry });
  }
  function isTyped(row, opts) {
    if (row.it.k === 'choose') return false;
    var r = rec(row.key);
    return !opts || !!(r && r.st > 0);
  }
  function dueInfo() {
    var w = waitingRows();
    return { count: w.n, due: w.due.length, fresh: w.fresh.length, rest: w.rest.length };
  }

  /* how many wait, in words: above thirty no number, so that a long list is not shown as a debt */
  function dueLine(n) { return n === 1 ? T().due1 : n > MANY ? T().many : n + T().dueN; }

  /* ---- styles --------------------------------------------------------------- */
  function ensureStyle() {
    if (typeof document === 'undefined' || !document.head || document.getElementById('hoy-style')) return;
    var s = document.createElement('style');
    s.id = 'hoy-style';
    s.textContent =
      '.hoy-card{display:block;inline-size:100%;box-sizing:border-box;margin-block:12px;padding:14px 16px;font:inherit;text-align:start;' +
      'color:var(--text,#222);background:var(--panel,#fff);border:2px solid var(--accent,#27a);border-radius:14px;cursor:pointer}' +
      '.hoy-card[hidden]{display:none}.hoy-card-k{display:block;font-size:1.15rem;font-weight:700}' +
      '.hoy-card-f{margin-inline-start:.5em;font-size:.74em;font-weight:500;color:var(--muted,inherit)}' +
      '.hoy-card-s{display:block;margin-block-start:4px;font-size:.9rem;color:var(--muted,inherit)}' +
      '.hoy-screen{display:flex;flex-direction:column;box-sizing:border-box;max-inline-size:34rem;margin-inline:auto;padding-inline:16px;padding-block:12px 0;color:var(--text,#222);' +
      'min-block-size:calc(100vh - env(safe-area-inset-top,0px));min-block-size:calc(100dvh - env(safe-area-inset-top,0px) - var(--kb,0px))}' +
      '.hoy-h{font-size:1.3rem;margin-block:8px;text-transform:none;letter-spacing:0;color:var(--text,#222)}.hoy-p{line-height:1.45;margin-block:10px}.hoy-muted{color:var(--muted,inherit)}' +
      '.hoy-btn{display:block;inline-size:100%;box-sizing:border-box;min-block-size:56px;margin-block:8px 0;padding:13px 16px;font:inherit;font-weight:700;font-size:1.05rem;text-align:center;' +
      'color:var(--text,#222);background:var(--panel,#fff);border:2px solid var(--border,#ccc);border-radius:12px;cursor:pointer}' +
      '.hoy-btn.hoy-primary{border-color:var(--accent,#27a);background:var(--accent,#27a);color:var(--on-accent,var(--ink,#fff))}' +
      '.hoy-btn:focus-visible,.hoy-opt:focus-visible{outline:3px solid var(--text,#222);outline-offset:2px}' +
      '.hoy-btn[disabled]{opacity:.6;cursor:default}' +
      '.hoy-top{display:flex;align-items:center;gap:10px;margin-block:4px 10px}' +
      '.hoy-back{min-block-size:48px;padding:8px 14px;font:inherit;color:var(--text,#222);background:var(--panel,#fff);border:1px solid var(--border,#ccc);border-radius:10px;cursor:pointer}' +
      '.hoy-bar{block-size:6px;flex:none;margin-block:8px 16px;background:var(--border,#ddd);border-radius:6px;overflow:hidden}' +
      '.hoy-bar>i{display:block;block-size:100%;background:var(--accent,#27a)}' +
      '.hoy-kind{font-size:.9rem;color:var(--muted,inherit);margin-block-end:6px}' +
      '.hoy-q{font-size:1.3rem;font-weight:650;line-height:1.4;margin-block:8px 16px;text-align:start}.hoy-q:focus{outline:none}' +
      '.hoy-q2{font-size:.95rem;font-weight:450;color:var(--muted,inherit);margin-block-start:4px}' +
      '.hoy-gap{display:inline-block;min-inline-size:3em;border-block-end:2px solid var(--accent,#27a);white-space:nowrap}' +
      '.hoy-hint{font-size:.9rem;color:var(--muted,inherit);margin-block:-8px 12px}' +
      '.hoy-opts{display:grid;gap:10px;margin-block-start:auto;padding-block-start:10px}.hoy-opt{min-block-size:52px;padding:13px 16px;font:inherit;text-align:start;color:var(--text,#222);background:var(--panel,#fff);' +
      'border:2px solid var(--border,#ccc);border-radius:12px;cursor:pointer}' +
      '.hoy-opt[disabled]{cursor:default}.hoy-done .hoy-opt:not(.hoy-ok):not(.hoy-no){display:none}' +
      '.hoy-opt.hoy-ok{border-color:var(--good,#1f9d78);background:var(--good-bg,rgba(31,157,120,.14));font-weight:700}.hoy-opt.hoy-no{border-color:var(--bad,#c0392b);background:var(--bad-bg,rgba(192,57,43,.12))}' +
      ".hoy-opt.hoy-ok::before{content:'\\2713  '}.hoy-opt.hoy-no::before{content:'\\2717  '}" +
      '.hoy-in{inline-size:100%;box-sizing:border-box;min-block-size:52px;padding:13px 14px;font:inherit;font-size:1.15rem;color:var(--text,#222);background:var(--panel,#fff);' +
      'border:2px solid var(--border,#ccc);border-radius:12px}.hoy-in:focus{outline:none;border-color:var(--accent,#27a)}' +
      '.hoy-fb:empty{display:none}.hoy-fb{margin-block:12px;padding:12px 16px;border-radius:12px;border:1px solid var(--border,#ccc);background:var(--panel,#fff);line-height:1.45}' +
      '.hoy-fb b{display:block;font-size:.9rem}.hoy-fb .hoy-said{font-size:1.2rem;font-weight:650;margin-block-start:2px}.hoy-fb.hoy-good{border-color:var(--good,#1f9d78)}.hoy-fb.hoy-bad{border-color:var(--bad,#c0392b)}' +
      '.hoy-said u{text-decoration-thickness:2px;text-underline-offset:4px;font-weight:800}.hoy-rights .hoy-said{margin-block:4px;line-height:1.4}.hoy-rights .hoy-said u{font-weight:650}' +
      '.hoy-dock{position:sticky;inset-block-end:0;z-index:5;min-block-size:78px;margin-block-start:auto;margin-inline:-16px;padding:2px 16px calc(12px + env(safe-area-inset-bottom,0px));background:var(--bg,#fff)}' +
      '.hoy-opts+.hoy-fb+.hoy-dock,.hoy-in+.hoy-fb+.hoy-dock{margin-block-start:0}.hoy-in+.hoy-fb{margin-block-end:auto}.hoy-fb{scroll-margin-block-end:96px}' +
      '.hoy-score{font-size:2.2rem;font-weight:700;margin-block:10px;text-align:center}' +
      '.hoy-miss{margin-block:8px;padding:10px 12px;border:1px solid var(--border,#ccc);border-radius:10px;background:var(--panel,#fff)}' +
      '.hoy-tr{display:block;margin-block-start:2px;font-size:.92rem;font-weight:450;color:var(--muted,inherit);direction:ltr;text-align:start}' +
      '.hoy-line{display:flex;flex-wrap:wrap;gap:8px;align-items:center;min-block-size:58px;margin-block:4px 14px;padding:6px 2px;border-block-end:2px solid var(--border,#ccc)}.hoy-bank{display:flex;flex-wrap:wrap;gap:8px;margin-block-start:auto;padding-block-start:10px}' +
      '.hoy-chip{min-block-size:46px;padding:9px 14px;font:inherit;color:var(--text,#222);background:var(--panel,#fff);border:2px solid var(--border,#ccc);border-radius:12px;cursor:pointer}.hoy-chip.used{opacity:.3}.hoy-done .hoy-bank{display:none}' +
      '.hoy-pair{display:flex;align-items:center;gap:10px;margin-block:6px;padding:8px 12px;border:1px solid var(--border,#ccc);border-radius:10px;background:var(--panel,#fff)}.hoy-pair>div{flex:1 1 auto}.hoy-pair b{display:block;font-size:1.1rem}' +
      '.hoy-url{display:inline-block;padding:4px 8px;border-radius:8px;background:var(--panel,#fff);border:1px solid var(--border,#ccc);font-weight:650;overflow-wrap:anywhere}' +
      'html[data-hoy=ar] .hoy-opt,html[data-hoy=ar] .hoy-said,html[data-hoy=ar] .hoy-pair b,html[data-hoy=ar] .hoy-chip{text-align:left}html[data-hoy=ar] .hoy-opt,html[data-hoy=ar] .hoy-chip{font-size:1.7rem;line-height:1.5}html[data-hoy=ar] .hoy-said,html[data-hoy=ar] .hoy-pair b{font-size:1.8rem;line-height:1.5}html[data-hoy=ar] .hoy-q[lang=ar]{font-size:1.9rem;line-height:1.6}' +
      '.hoy-sel{inline-size:100%;box-sizing:border-box;margin-block:6px 12px;min-block-size:50px;padding:12px;font:inherit;font-size:16px;color:var(--text,#222);background:var(--panel,#fff);' +
      'border:2px solid var(--border,#ccc);border-radius:10px}.hoy-err{color:var(--bad,#c0392b);min-block-size:1.3em;margin-block:6px}';
    document.head.appendChild(s);
  }

  /* ---- screens --------------------------------------------------------------- */
  var HOST = null;
  function hostNode(h) { return h || (CFG && typeof CFG.host === 'function' ? CFG.host() : CFG && CFG.host) || null; }
  function frame(h, title) {
    clear(h);
    try { if (typeof window.scrollTo === 'function') window.scrollTo(0, 0); } catch (e) {}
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

  /* how a text sounds, in Latin letters: a small line, or nothing */
  function trNode(text) {
    var t = null;
    if (typeof CFG.tr === 'function' && !/[a-z]{2}/i.test(text)) { try { t = CFG.tr(text); } catch (e) { t = null; } }
    return t ? el('span', 'hoy-tr', t) : null;
  }
  function spkNode(text) {
    if (typeof CFG.speaker === 'function') return CFG.speaker(text);
    return CFG.voice && window.Voice && window.Voice.has(text) ? window.Voice.button(text) : null;
  }
  /* Someone new: lesson 1 is on the desk. Its name, where it is, its words with their sound, and the button that begins. */
  function firstLesson(h) {
    var e = flat()[0], w = frame(h, T().title);
    var t = el('h3', 'hoy-h', 'Lesson 1: ' + e.title);
    w.appendChild(t);
    var u = deskUrl();
    if (u) { w.appendChild(el('p', 'hoy-p', T().deskAt)); w.appendChild(el('span', 'hoy-url', u)); }
    w.appendChild(el('p', 'hoy-p hoy-muted', T().newLead));
    (e.lesson.items || []).filter(function (it) { return it.k === 'type' && !/^Make it /.test(String(it.q)); }).slice(0, 10).forEach(function (it) {
      var r = el('div', 'hoy-pair'), tx = el('div'), ans = answerOf(it), b = tgt('b', ans), tr = trNode(ans), sp = spkNode(ans);
      tx.appendChild(el('span', 'hoy-muted', String(it.q).split('\n')[0]));
      tx.appendChild(b);
      if (tr) tx.appendChild(tr);
      r.appendChild(tx);
      if (sp) r.appendChild(sp);
      w.appendChild(r);
    });
    var dock = el('div', 'hoy-dock');
    dock.appendChild(btn(T().did1, 'hoy-primary', function () { setPosition(e); home(h); }));
    dock.appendChild(btn(T().change, '', function () { picker(h); }));
    w.appendChild(dock);
  }

  function open(h) {
    h = hostNode(h);
    if (!h) return;
    HOST = h;
    ensureStyle();
    try { document.documentElement.setAttribute('data-hoy', CFG.lang); } catch (e) { /* none */ }
    var w = frame(h, T().title);
    w.appendChild(el('p', 'hoy-p hoy-muted', T().loading));
    load(function (ok) {
      if (!ok) { exit(); return; }
      home(h);
    });
  }

  function home(h) {
    var at = position();
    if (!at) { if (isNew()) firstLesson(h); else picker(h); return; }
    takeIn(at);
    var w = frame(h, T().title);
    var p = el('p', 'hoy-p');
    p.appendChild(document.createTextNode(T().where + at.band + ' ' + at.n + '.' + at.i + ': '));
    p.appendChild(tgt('span', at.title));
    w.appendChild(p);
    var info = dueInfo();
    var never = info.due === 0 && info.rest === 0 && !Object.keys(state().items).length;
    if (never && deskUrl()) { w.appendChild(el('p', 'hoy-p hoy-muted', T().deskFirst)); w.appendChild(el('span', 'hoy-url', deskUrl())); }
    else if (info.count) w.appendChild(el('p', 'hoy-p hoy-muted', info.due ? dueLine(info.due) : T().newOn + at.title));
    else w.appendChild(el('p', 'hoy-p hoy-muted', info.rest ? T().rest : T().allDone));
    var n10 = info.count ? buildRound().length : 0;
    if (info.count || info.rest) w.appendChild(btn(info.count ? T().start + (n10 > 1 ? ': ' + (n10 === 10 ? 'ten' : n10) + T().startN : '') : T().again, 'hoy-primary', function () { round(h); }));
    var nx = flat()[at.pos + 1];
    if (nx) w.appendChild(btn(T().done1 + nx.title, '', function () { setPosition(nx); home(h); }));
    w.appendChild(btn(T().change, '', function () { picker(h); }));
  }

  function picker(h) {
    var w = frame(h, T().pickTitle), f = flat();
    var bands = [];
    f.forEach(function (e) { if (bands.indexOf(e.band) === -1) bands.push(e.band); });
    var cur = position(), selBand = el('select', 'hoy-sel'), selCh = el('select', 'hoy-sel'), selL = el('select', 'hoy-sel');
    [[T().band, selBand], [T().chapter, selCh], [T().lesson, selL]].forEach(function (p) {
      var lab = el('label', 'hoy-muted', p[0]); p[1].id = 'hoy-' + p[0].toLowerCase(); lab.setAttribute('for', p[1].id); w.appendChild(lab); w.appendChild(p[1]);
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
    var lvl = !cur && typeof CFG.level === 'function' ? CFG.level() : null;
    if (cur) selBand.value = cur.band;
    else if (lvl) selBand.value = bands.indexOf(lvl) !== -1 ? lvl : bands[bands.length - 1];
    fillCh();
    if (cur) { selCh.value = cur.ch; fillL(); selL.value = cur.id; }
    w.appendChild(btn(T().setBtn, 'hoy-primary', function () {
      var e = byId(selL.value);
      if (e) { setPosition(e); home(h); }
    }));
    var code = el('input', 'hoy-in'); code.type = 'text'; code.placeholder = bands[bands.length - 1] + ' 4.3'; code.setAttribute('aria-label', T().code + code.placeholder);
    code.setAttribute('autocapitalize', 'characters'); code.setAttribute('autocomplete', 'off'); code.setAttribute('spellcheck', 'false');
    w.appendChild(el('p', 'hoy-p hoy-muted', T().code + code.placeholder));
    w.appendChild(code);
    var err = el('div', 'hoy-err'); w.appendChild(err);
    function useCode() {
      var c = parseCode(code.value), e = c && findCode(c.band, c.n, c.i);
      if (!e) { err.textContent = T().codeBad; return; }
      setPosition(e); home(h);
    }
    code.addEventListener('keydown', function (ev) { if (ev.key === 'Enter') useCode(); });
    w.appendChild(btn(T().codeBtn, '', useCode));
    if (deskProg() && resolve(deskProg())) w.appendChild(btn(T().desk, '', function () { followDesk(); home(h); }));
    if (!cur && !f.length) w.appendChild(el('p', 'hoy-p', T().none));
  }

  function round(h) {
    var rows = buildRound();
    if (!rows.length) { var w0 = frame(h, T().title); w0.appendChild(el('p', 'hoy-p', T().allDone)); w0.appendChild(btn(T().done, '', exit)); return; }
    var idx = 0, right = 0, missed = [], goods = [], first = rows.length;        // rows grows by each miss: once more at the end
    /* The answer as it stands in its sentence: for a gap the whole line, with the answer marked. */
    function saidNode(row) {
      var it = row.it, ans = answerOf(it), n = tgt('div', null);
      n.className = 'hoy-said';
      var line = String(it.q || '').split('\n')[0], parts = line.split('___');
      if (it.k === 'gap' && parts.length === 2) {
        n.appendChild(document.createTextNode(parts[0]));
        n.appendChild(el('u', null, ans));
        n.appendChild(document.createTextNode(parts[1]));
      } else n.textContent = ans;
      var t = trNode(ans);
      if (t) n.appendChild(t);
      return n;
    }
    function ask() {
      var row = rows[idx], it = row.it, typed = isTyped(row, true);
      var chips = typed ? null : chipsOf(it);
      var opts = typed || chips ? null : optionsFor(row);
      var tapMode = !typed && !!(opts || chips);
      var w = frame(h, T().title);
      var bar = el('div', 'hoy-bar'), fill = el('i'); fill.style.inlineSize = Math.round(idx / rows.length * 100) + '%'; bar.appendChild(fill);
      w.appendChild(bar);
      w.appendChild(el('div', 'hoy-kind', (row.retry ? T().once : T().q + (idx + 1) + T().of + first) + '  ·  ' +
        (chips ? T().order : tapMode ? T().tap : it.k === 'gap' ? T().gapIt : T().typeIt)));
      var q = el('div', 'hoy-q');
      q.setAttribute('dir', 'auto'); q.setAttribute('tabindex', '-1');
      q.setAttribute('lang', it.k === 'gap' ? (CFG.htmlLang || CFG.lang) : 'en');
      var text = String(it.q || ''), lines = text.split('\n');
      if (it.k === 'gap' && lines[0].indexOf('___') !== -1) {
        var parts = lines[0].split('___');
        q.appendChild(document.createTextNode(parts[0]));
        q.appendChild(el('span', 'hoy-gap', '    '));
        q.appendChild(document.createTextNode(parts.slice(1).join('___')));
      } else q.appendChild(document.createTextNode(lines[0]));
      if (lines.length > 1) { var q2 = el('div', 'hoy-q2', lines.slice(1).join(' ')); q2.setAttribute('lang', 'en'); q.appendChild(q2); }
      if (it.k === 'gap' && lines[0].indexOf('___') !== -1 && !/\(.*___.*\)/.test(lines.slice(1).join(' '))) {
        var gp = lines[0].split('___').map(function (x) { var y = x.trim() ? trNode(x.trim()) : null; return y ? y.textContent : ''; });
        if (gp.join('')) q.appendChild(el('span', 'hoy-tr', gp.join(' ___ ').trim()));
      }
      w.appendChild(q);
      if (it.t && it.t[0]) w.appendChild(el('div', 'hoy-hint', T().hint + it.t.join(', ')));
      var answered = false, ans = answerOf(it), fb = el('div', 'hoy-fb'), dock = el('div', 'hoy-dock');
      fb.setAttribute('role', 'status');

      var typedNow = null;   /* what was typed, so a note is shown only when it speaks of it (Round.noteFits) */
      function settle(verdict, unsure) {
        if (answered) return;
        answered = true;
        takeAnswer(row, unsure ? 'near' : verdict, !tapMode, row.retry);      // not knowing is no step back, only due tomorrow
        if (!row.retry) {
          if (verdict === 'good') { right++; goods.push(row); }
          else { missed.push(row); rows.push({ e: row.e, it: it, key: row.key, retry: true }); }
        }
        w.classList.add('hoy-done');
        fb.className = 'hoy-fb ' + (verdict === 'good' ? 'hoy-good' : 'hoy-bad');
        fb.appendChild(el('b', null, (verdict === 'good' ? '\u2713 ' : '') + (verdict === 'good' ? T().right : unsure ? T().unsure : verdict === 'near' ? T().near : T().wrong)));
        var spoken = CFG.voice && window.Voice && window.Voice.has(ans), said = saidNode(row), spk = spkNode(ans);
        fb.appendChild(said);
        if (spk) said.insertBefore(spk, said.querySelector ? said.querySelector('.hoy-tr') : null);
        if (spoken) window.Voice.auto(ans);        // once, after the answer is given, unless muted
        var eng = it.k === 'type' ? text : lines.slice(1).join(' ');
        eng = eng.replace(/\s*\([^()]*___[^()]*\)/g, '');           // the sound line with the hole in it: the answer stands above
        if (eng) fb.appendChild(el('div', 'hoy-muted', eng));
        if (it.w && (verdict === 'good' || typedNow == null || !(window.Round && window.Round.noteFits) || window.Round.noteFits(it.w, typedNow, ans))) fb.appendChild(el('div', null, String(it.w)));
        var last = idx === rows.length - 1;
        clear(dock);
        var nx = btn(last ? T().finish : T().next, 'hoy-primary', function () { if (last) results(); else { idx++; ask(); } });
        dock.appendChild(nx);
        try { nx.focus({ preventScroll: true }); } catch (e) { /* no focus in tests */ }
        try { if (fb.scrollIntoView) fb.scrollIntoView({ block: 'nearest' }); } catch (e) { /* none */ }
      }

      if (chips) {
        var line = el('div', 'hoy-line'), bank = el('div', 'hoy-bank'), got = [];
        [line, bank].forEach(function (x) { x.setAttribute('dir', 'auto'); x.setAttribute('lang', CFG.htmlLang || CFG.lang); });
        var made = shuffle(chips.slice());
        if (made.join(' ') === chips.join(' ')) made.reverse();
        var cbs = made.map(function (c, i) {
          var b = el('button', 'hoy-chip', c); b.type = 'button';
          b.addEventListener('click', function () {
            if (answered || got.indexOf(i) !== -1) return;
            got.push(i); paintLine();
            if (got.length === made.length) {
              var said = got.map(function (k) { return made[k]; }).join(' ');
              var v = said === chips.join(' ') || judge(row, said) === 'good' ? 'good' : 'wrong';
              settle(v);
            }
          });
          var t = trNode(c);
          if (t) b.appendChild(t);
          bank.appendChild(b);
          return b;
        });
        var paintLine = function () {
          clear(line);
          got.forEach(function (k, pos) {
            var b = el('button', 'hoy-chip', made[k]); b.type = 'button';
            b.addEventListener('click', function () { if (answered) return; got.splice(pos, 1); paintLine(); });
            line.appendChild(b);
          });
          if (!got.length) { var hn = el('span', 'hoy-muted', T().tapOrder); hn.setAttribute('lang', 'en'); line.appendChild(hn); }
          cbs.forEach(function (b, k) { var u = got.indexOf(k) !== -1; b.disabled = u; b.classList.toggle('used', u); });
        };
        paintLine();
        w.appendChild(line); w.appendChild(bank);
        try { q.focus({ preventScroll: true }); } catch (e) { /* no focus in tests */ }
      } else if (tapMode) {
        var list = el('div', 'hoy-opts'), buttons = [];
        opts.forEach(function (o) {
          var b = el('button', 'hoy-opt'); b.type = 'button';
          b.setAttribute('dir', 'auto'); b.setAttribute('lang', CFG.htmlLang || CFG.lang); b.textContent = o; b._val = o;
          var t = trNode(o);
          if (t) b.appendChild(t);
          b.addEventListener('click', function () {
            if (answered) return;
            var good = sameOpt(it, o, ans) || (it.alts || []).some(function (a2) { return sameOpt(it, a2, o); });
            buttons.forEach(function (x) {
              x.disabled = true;
              if (sameOpt(it, x._val, ans)) x.classList.add('hoy-ok');
            });
            b.classList.add(good ? 'hoy-ok' : 'hoy-no');
            settle(good ? 'good' : 'wrong');
          });
          buttons.push(b); list.appendChild(b);
        });
        w.appendChild(list);
        try { q.focus({ preventScroll: true }); } catch (e) { /* no focus in tests */ }
      }
      if (tapMode) dock.appendChild(btn(T().idk, '', function () {
        if (answered) return;
        w.querySelectorAll && Array.prototype.forEach.call(w.querySelectorAll('.hoy-opt, .hoy-chip'), function (x) { x.disabled = true; if (x._val != null && sameOpt(it, x._val, ans)) x.classList.add('hoy-ok'); });
        settle('wrong', true);
      }));
      else {
        var inp = el('input', 'hoy-in'); inp.type = 'text';
        inp.setAttribute('dir', 'auto'); inp.setAttribute('lang', CFG.htmlLang || CFG.lang); inp.setAttribute('aria-label', T().typeIt);
        inp.setAttribute('autocapitalize', 'off'); inp.setAttribute('autocomplete', 'off');
        inp.setAttribute('autocorrect', 'off'); inp.setAttribute('spellcheck', 'false');
        w.appendChild(inp);
        var go = btn(T().idk, '', function () {
          if (answered) return;
          var v = String(inp.value).trim();
          inp.disabled = true; go.disabled = true;
          typedNow = v; if (v) settle(judge(row, v)); else settle('wrong', true);
        });
        inp.addEventListener('input', function () { var v = String(inp.value).trim(); go.textContent = v ? T().check : T().idk; go.className = 'hoy-btn' + (v ? ' hoy-primary' : ''); });
        inp.addEventListener('keydown', function (ev) { if (ev.key === 'Enter') { ev.preventDefault(); if (String(inp.value).trim()) go.click(); } });
        dock.appendChild(go);
        try { inp.focus(); } catch (e) { /* no focus in tests */ }
      }
      w.appendChild(fb);
      w.appendChild(dock);
    }
    function results() {
      var w = frame(h, T().title);
      w.appendChild(el('div', 'hoy-score', right + T().of + first + T().score));
      if (missed.length) {
        w.appendChild(el('p', 'hoy-p', T().misses));
        missed.forEach(function (row) {
          var box = el('div', 'hoy-miss'), lines = String(row.it.q || '').split('\n');
          box.appendChild(saidNode(row));
          var en = row.it.k === 'gap' ? lines.slice(1).join(' ').replace(/\s*\([^()]*___[^()]*\)/g, '') : row.it.q;
          if (en) box.appendChild(el('div', 'hoy-muted', String(en)));
          if (row.it.w) box.appendChild(el('div', null, String(row.it.w)));
          w.appendChild(box);
        });
      }
      var left = dueInfo(), at = position(), dock = el('div', 'hoy-dock'), td = today(), by = {}, days = [], fin = 0;
      rows.slice(0, first).forEach(function (row) {
        var r = rec(row.key);
        if (!r) return;
        if (r.fin != null) { if (r.fin === td) fin++; return; }
        var d = Math.max(1, r.due - td);
        if (!by[d]) { by[d] = 0; days.push(d); }
        by[d]++;
      });
      if (goods.length) {
        var gp = el('p', 'hoy-p');                     // one line each, with its stops: sentences never run together
        gp.appendChild(el('b', null, 'Right:'));
        w.appendChild(gp);
        var gl = el('div', 'hoy-rights');
        goods.forEach(function (row) { gl.appendChild(saidNode(row)); });
        w.appendChild(gl);
      }
      days.sort(function (x, y) { return x - y; });
      var bits = days.map(function (d) { return by[d] + (d === 1 ? ' tomorrow' : ' in ' + d + ' days'); });
      if (bits.length) w.appendChild(el('p', 'hoy-p hoy-muted', 'They come back: ' + bits.join(', ') + '.' + (fin ? ' Finished for good: ' + fin + '.' : '')));
      else if (fin) w.appendChild(el('p', 'hoy-p hoy-muted', 'Finished for good: ' + fin + '.'));
      if (at) {
        var mine = (at.lesson.items || []).map(function (it) { return rec(itemKey(at, it)); }), askedN = mine.filter(Boolean).length, finN = mine.filter(function (r) { return r && r.fin != null; }).length;
        if (askedN) w.appendChild(el('p', 'hoy-p hoy-muted', T().ofLesson + askedN + ' of ' + mine.length + ' asked' + (finN ? ', ' + finN + ' finished for good' : '') + '.'));
      }
      w.appendChild(el('p', 'hoy-p', left.count ? T().enough : T().allDue));
      var nl = at && !left.count ? flat()[at.pos + 1] : null;
      dock.appendChild(btn(T().done, 'hoy-primary', exit));
      if (left.count) dock.appendChild(btn(left.count >= ROUND ? T().next10 : T().nextR, '', function () { round(h); }));
      else if (nl) dock.appendChild(btn(T().done1 + nl.title, '', function () { setPosition(nl); home(h); }));
      else if (left.rest) dock.appendChild(btn(T().again, '', function () { round(h); }));
      w.appendChild(dock);
    }
    ask();
  }

  /* ---- the card on each app's board ------------------------------------------ */
  function card() {
    ensureStyle();
    var b = el('button', 'hoy-card'); b.type = 'button'; b.hidden = true;
    var k = el('span', 'hoy-card-k', T().title), s = el('span', 'hoy-card-s');
    if (CFG.foreign) { var fn = el('span', 'hoy-card-f', CFG.foreign); fn.setAttribute('lang', CFG.htmlLang || CFG.lang); k.appendChild(fn); }
    b.appendChild(k); b.appendChild(s);
    b.addEventListener('click', function () {
      if (typeof CFG.onOpen === 'function') CFG.onOpen();
      open(hostNode());
    });
    load(function (ok) {
      if (!ok) return;
      var at = position();
      if (at) {
        takeIn(at);
        var i = dueInfo();
        s.textContent = i.due ? dueLine(i.due) : i.fresh ? T().newOn + at.title : T().nothing;
      } else if (isNew()) s.textContent = typeof CFG.newLine === 'function' ? CFG.newLine(flat()[0]) : T().lesson1 + flat()[0].title;
      else {
        // above the course's last level there is nothing to follow (the place can still be set at that level)
        var L = typeof CFG.level === 'function' ? CFG.level() : null, last = flat().length ? flat()[flat().length - 1].band : null;
        if (L && last && L > last) return;
        s.textContent = T().set;
      }
      if (badLink) { badLink = false; s.textContent = T().linkBad; }
      b.hidden = false;
    });
    return b;
  }

  function init(o) {
    CFG = o || {};
    _st = null; PACKS = null; _flat = null; _reached = null; _reachedAt = null; loading = null; waiting = []; missing = false;
    ensureStyle();
    return api;
  }
  function available() { return !!PACKS; }

  var api = {
    init: init, card: card, open: open, load: load, available: available,
    position: position, placeInfo: placeInfo, startAtFirst: startAtFirst, isNew: isNew, fromLink: fromLink, taughtTenses: taughtTenses, reached: reached,
    _t: { parseCode: parseCode, waiting: waitingRows, buildRound: buildRound, record: record, answered: takeAnswer, isTyped: isTyped, takeIn: takeIn, convert: convert, bare: bare,
          state: state, optionsFor: optionsFor, chipsOf: chipsOf, judge: judge, answerOf: answerOf, STEPS: STEPS, setPosition: setPosition, register: register,
          setPacks: function (p) { PACKS = p; _flat = null; _reached = null; }, finished: finished, itemKey: itemKey, byId: byId, dueLine: dueLine, clash: clash, pickNew: pickNew }
  };
  api.make = make;
  return api;
})();
