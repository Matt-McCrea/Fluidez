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
