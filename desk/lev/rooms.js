/* DESK Levantine workbench rooms (docs/levantine/PLAN.md, Grammar book and rooms). So far: Latin off. The letters, the verbs drill, Say it, Three ways and
   Voices of Jordan come after the first units. */
(function () {
  'use strict';
  var D = window.Desk, R = D.R;
  /* ---- Latin off: a text read in Arabic letters alone, one sentence at a time, then checked against its reading and its English ---- */
  function latinOff(host) {
    var chId = null, textId = null;
    var firstOk = D.course().chapters.filter(function (c) { return (c.counts && c.counts.texts) > 0; })[0];
    if (!firstOk) { host.appendChild(D.el('p', 'muted', 'No unit has a text yet.')); return; }
    chId = firstOk.id;
    var bar = D.el('div', 'kit'), body = D.el('div'); host.appendChild(bar); host.appendChild(body);
    bar.appendChild(R.chapterSelect('Unit', chId, function (v) { chId = v; textId = null; load(); }, function (c) { return (c.counts && c.counts.texts) > 0; }));
    var textSel = D.el('span'); bar.appendChild(textSel);
    var chap;
    function load() {
      D.clear(body); body.appendChild(D.el('p', 'muted', 'Opening the unit'));
      D.loadChapter(chId).then(function (c) {
        chap = c; var T = D.items(c, 'texts'); if (!textId || !T.some(function (t) { return t.id === textId; })) textId = T[0] && T[0].id;
        D.clear(textSel); textSel.appendChild(R.select('Text', T.map(function (t) { return [t.id, t.title]; }), textId, function (v) { textId = v; draw(); }));
        draw();
      });
    }
    function draw() {
      D.clear(body); var t = D.items(chap, 'texts').filter(function (x) { return x.id === textId; })[0]; if (!t) return;
      var s = R.section(body, null, 'Read each sentence in Arabic letters alone. Say it to yourself, then press Check to see how it sounds and what it means.');
      (t.paras || []).forEach(function (p) {
        p.forEach(function (sn) {
          var card = D.el('div', 'sortcard'), line = D.el('p', 'big tx'), det = D.el('div', 'small'), shown = false;
          line.lang = 'ar-JO'; line.dir = 'rtl'; line.setAttribute('data-nosnd', '1'); line.textContent = sn.x; card.appendChild(line);
          var row = D.el('div', 'row'), chk = D.btn('Check', 'btn', function () { shown = !shown; chk.textContent = shown ? 'Hide' : 'Check'; det.hidden = !shown; });
          row.appendChild(chk); var sp = D.sayBtn(sn.x); if (sp) row.appendChild(sp); card.appendChild(row);
          det.hidden = true; if (sn.tr) det.appendChild(D.el('div', 'small muted', sn.tr)); det.appendChild(D.el('div', 'tr', sn.en || '')); card.appendChild(det); s.appendChild(card);
        });
      });
    }
    load();
  }
  D.rooms = [
    { id: 'latinoff', title: 'Latin off', blurb: 'Texts you have read, in Arabic letters alone, one sentence at a time, with the sound and the English behind a button.', kw: ['latin off', 'transliteration', 'reading without the latin', 'script'], render: latinOff }
  ];
})();
