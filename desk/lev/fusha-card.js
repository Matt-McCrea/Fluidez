/* Ṭalāqa (Amman): the card for the Standard Arabic reading course (desk/ar, Ṭalāqa Fuṣḥā) on Home, from Levantine A2 on; below A2 this desk does
 * not link to it. The pace is suggested, never enforced (docs/levantine/PLAN.md, The bridge): Standard A1 alongside spoken A2, A2 alongside B1,
 * B1 alongside B2, B2 after. The next unit is read from the Standard desk's course list and its progress in this browser (desk.ar.*);
 * the bridge unit (a1-00) comes first unless it was done or skipped there. Loaded after lang.js; desk/core/home.js calls D.lang.homeMore. */
(function () {
  'use strict';
  var D = window.Desk, L = D.lang, AR_DESK = '../ar/', PACE = { A2: 'A1', B1: 'A2', B2: 'B1' }, MSA = null;
  function msaCourse() {
    if (!MSA) MSA = fetch(AR_DESK + 'data/course.js').then(function (r) { return r.ok ? r.text() : Promise.reject(new Error(String(r.status))); })
      .then(function (t) { var m = /window\.DESK_COURSE = (.*);/.exec(t); if (!m) throw new Error('no course'); return JSON.parse(m[1]); });
    return MSA;
  }
  function ar(k) { try { return JSON.parse(localStorage.getItem('desk.ar.' + k) || 'null') || {}; } catch (e) { return {}; } }
  /* as desk/core: a unit is done when its lessons and its test are done */
  function unitDone(c, p) {
    var need = (c.steps || []).filter(function (s) { return s[0] === 'lesson' || s[0] === 'test'; });
    return need.length > 0 && need.every(function (s) { return p.done && p.done[c.id + '/' + s[0] + '/' + s[1]]; });
  }
  L.homeMore = function (host, nx) {
    var band = nx ? nx.c.band : 'end'; if (band === 'A1') return;
    var want = PACE[band] || 'B2', card = D.el('div', 'continue fushacard'); card.hidden = true; host.appendChild(card);
    msaCourse().then(function (C) {
      if (!card.isConnected) return;
      var p = ar('prog'), s = ar('set'), chs = (C.chapters || []).filter(function (c) { return !c.library; }), br = chs.filter(function (c) { return c.bridge; })[0];
      var nu = br && !s.bridgeSkip && !unitDone(br, p) ? br : chs.filter(function (c) { return !c.optional && !unitDone(c, p); })[0];
      if (!nu) { card.remove(); return; }
      var l = D.el('div'), go = D.el('a', 'btn', 'Open it');
      l.appendChild(D.el('div', 'tag', 'Standard Arabic reading: next unit'));
      l.appendChild(D.el('b', 'ctitle', (nu.bridge ? 'Bridge unit' : nu.band + ' Unit ' + nu.n) + ', ' + nu.title));
      l.appendChild(D.el('div', 'muted', 'Suggested: Standard ' + want + (band === 'end' ? ' after the spoken course' : ' alongside spoken ' + band) + '. Only a suggestion; every unit is open.'));
      go.href = AR_DESK + '#/ch/' + nu.id; card.appendChild(l); card.appendChild(go); card.hidden = false;
    }, function () { card.remove(); });
  };
})();
