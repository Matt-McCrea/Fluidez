/* Ṭalāqa Fuṣḥā: the Standard Arabic desk as the reading course beside the Levantine desk (desk/lev, the main Arabic course).
 * docs/levantine/PLAN.md, The bridge to the Standard Arabic reading course. Loaded after lang.js.
 * Home (desk/core/home.js calls D.lang.homeTop):
 *   - someone new here who is below Levantine A2 unit 1 (desk.lev.* in this browser, as desk/core keeps it) is told this is the reading course, with
 *     Open anyway and Go to spoken Arabic. Progress already made here (desk.ar.*) is kept and never held back.
 *   - everyone else sees a card back to the Levantine desk, and a learner who comes from it is shown the bridge unit (a1-00, From spoken to Standard)
 *     first, which they may skip.
 * Look-up: "In Amman: ..." on a card, from DESK_LOOKUP.amman (tools/desk/build-lookup-lite.js, from the Levantine lexicon's msa field). */
(function () {
  'use strict';
  var D = window.Desk, L = D.lang, LEV = '../lev/', BRIDGE = 'a1-00';
  L.brand = 'Ṭalāqa Fuṣḥā';
  L.name = 'Standard Arabic';

  function lev(k) { try { return JSON.parse(localStorage.getItem('desk.lev.' + k) || 'null') || {}; } catch (e) { return {}; } }
  /* the learner in the Levantine desk: any progress at all, and whether they have reached A2 unit 1
   * (a step of A2 or later begun or done, a starting place chosen there, or the A1 test done) */
  function levState() {
    var p = lev('prog'), s = lev('set'), keys = [], later = function (id) { return /^(a2|b1|b2)-/.test(String(id || '')); };
    [p.done, p.half, p.got].forEach(function (o) { keys = keys.concat(Object.keys(o || {})); });
    return {
      any: keys.length > 0 || !!s.startBand,
      a2: keys.some(later) || later(s.startAt && s.startAt.ch) || /^(A2|B1|B2)$/.test(s.startBand || '') || Object.keys(p.done || {}).some(function (k) { return /^a1-12\/test\//.test(k); })
    };
  }
  L.levState = levState;

  L.homeTop = function (host, fresh) {
    var st = levState(), set = D.get('set', {}), br = D.courseChapter(BRIDGE);
    if (fresh && !st.a2 && !set.openAnyway) {
      var box = D.el('section', 'readfirst');
      box.appendChild(D.el('h1', null, 'Standard Arabic reading'));
      box.appendChild(D.el('p', 'lead', 'This is the Standard Arabic reading course. Most people start with spoken Arabic.'));
      box.appendChild(D.el('p', 'muted', 'Ṭalāqa teaches the Arabic people speak in Amman first. This course, for reading and writing Standard Arabic, goes alongside it from the second level of the spoken course.'));
      var r = D.el('div', 'row'), go = D.el('a', 'btn primary big', 'Go to spoken Arabic'); go.href = LEV; r.appendChild(go);
      r.appendChild(D.btn('Open anyway', 'btn', function () { D.update('set', {}, function (o) { o.openAnyway = D.now(); }); D.reroute(); }));
      box.appendChild(r); host.appendChild(box);
      return true;
    }
    var card = D.el('div', 'panel levlink'), lp = D.el('p', null, 'Your spoken Arabic is the Levantine course; this course is for reading and writing Standard Arabic. ');
    var a = D.el('a', null, 'Go to spoken Arabic'); a.href = LEV; lp.appendChild(a); card.appendChild(lp); host.appendChild(card);
    if (st.any && br && !set.bridgeSkip && !D.unitDone(BRIDGE)) {
      var nx = D.nextIn(BRIDGE), b = D.el('div', 'continue bridgecard'), l = D.el('div'), go2 = D.el('a', 'btn primary big', D.lessonTally(BRIDGE).d ? 'Continue' : 'Start');
      l.appendChild(D.el('div', 'tag', 'Start here: ' + D.unitName(br)));
      l.appendChild(D.el('b', 'ctitle', br.title));
      l.appendChild(D.el('div', 'muted', 'You speak the Arabic of Amman. Four short lessons show what changes in Standard Arabic: the sounds, the endings, the verb and the commonest words.'));
      var sk = D.btn('Skip it', 'linkbtn', function () { D.update('set', {}, function (o) { o.bridgeSkip = D.now(); }); D.reroute(); }); l.appendChild(sk);
      go2.href = nx ? D.stepHash(BRIDGE, nx) : '#/ch/' + BRIDGE;
      b.appendChild(l); b.appendChild(go2); host.appendChild(b);
    }
    return false;
  };

  /* the letters lessons (a1-01-3 to a1-03-3) for a learner who knows the script from the Levantine desk (A2 reached there, or its Letters 4 done):
   * "You know these from spoken Arabic" and a short check from the lesson's own sets; the check done ticks the lesson. The full lesson stays one press away. */
  function knowsLetters() { var st = levState(), p = lev('prog'); return st.a2 || !!(p.done && p.done['a1-04/lesson/a1-04-3']); }
  function shortCheck(fn) {
    return function (host, args) {
      var c = args.ch, Ls = args.item, set = D.get('set', {});
      if (!c || !Ls || !L.letters || !L.letters.test(Ls.id || '') || (set.lettersFull || {})[Ls.id] || !knowsLetters()) return fn(host, args);
      if (D.stepHeader) D.stepHeader(host, c, 'lesson', Ls); else host.appendChild(D.el('h1', null, Ls.title));
      var box = D.el('div', 'panel levlink');
      box.appendChild(D.el('h2', null, 'You know these from spoken Arabic'));
      box.appendChild(D.el('p', null, 'You learnt these letters in the spoken course, so here is a short check instead of the whole lesson. Standard Arabic reads every letter as written: ق is q, ث is th, ذ is dh, and every letter has its vowel.' + (/numbers/i.test(Ls.title) ? ' The numbers are said the Standard way too: wāḥid, ithnān, thalātha.' : '')));
      box.appendChild(D.btn('Show the whole lesson', 'btn', function () { D.update('set', {}, function (o) { o.lettersFull = o.lettersFull || {}; o.lettersFull[Ls.id] = D.now(); }); D.reroute(); }));
      host.appendChild(box);
      var pick = [], sets = Ls.sets || [];
      sets.forEach(function (s, i) {
        if (s.kind === 'personal' || s.kind === 'order') return;
        var n = s.kind === 'choose' ? (pick.length ? 3 : 4) : 3;
        pick.push({ s: Object.assign({}, s, { items: (s.items || []).slice(0, n) }), i: i });
      });
      pick = pick.slice(0, 3);
      var insts = [], sec = D.el('section'); sec.appendChild(D.el('h2', null, 'A short check')); host.appendChild(sec);
      function check() {
        var t = { open: 0, total: 0 }; insts.forEach(function (x) { var r = x.tally(); t.open += r.open + r.seen; t.total += r.total; });
        if (t.total && !t.open && !D.isDone(c.id, 'lesson', Ls.id)) D.done(c.id, 'lesson', Ls.id);
        return t;
      }
      pick.forEach(function (p) { var inst = D.setInst(c, p.s, c.id + '/' + Ls.id + '/known/' + p.i, { onState: check }); insts.push(inst); sec.appendChild(inst.node); });
      host.appendChild(D.footer(c, 'lesson', Ls.id, { check: function () { var t = check(); return t.open ? { left: t.open, one: 'question is', what: 'questions are', word: 'not answered' } : null; } }));
    };
  }
  var screen = D.screen;
  D.screen = function (name, fn) { return screen.call(this, name, name === 'part:lesson' ? shortCheck(fn) : fn); };

  /* the look-up: the Amman word beside a Standard one, of the same kind (a verb for a verb: to see, he saw, I want) */
  var look = L.lookup;
  function amman(cards) {
    var M = (window.DESK_LOOKUP || {}).amman, AR = window.AR; if (!M || !AR || !Array.isArray(cards)) return cards;
    cards.forEach(function (c) {
      if (!c || !c.x || /In Amman:/.test(c.info || '')) return;
      var head = String(c.x).split(/[،,\/(]/)[0].replace(/ـ/g, '').trim(), l = M[AR.loose(head)]; if (!l) return;
      var verb = /^(?:to|he|she|it|I|you|we|they) /.test(c.en || '') || /\bverb\b/.test(c.info || ''), hit = l.filter(function (e) { return e[3] === (verb ? 1 : 0); })[0] || (!verb && l.filter(function (e) { return !/^to /.test(e[2]); })[0]);
      if (hit) c.info = [c.info, 'In Amman: ' + hit[0] + ' ' + hit[1] + ' (' + hit[2] + ')'].filter(Boolean).join('. ');
    });
    return cards;
  }
  if (look) L.lookup = function () { var r = look.apply(this, arguments); return r && typeof r.then === 'function' ? r.then(amman) : amman(r); };
})();
