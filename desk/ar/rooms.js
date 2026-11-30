/* DESK Arabic workbench rooms: Root and pattern, Vowels off, Three voices */
(function () {
  'use strict';
  var D = window.Desk, R = D.R, ROMAN = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'];
  function AR() { return window.AR; }
  function wk(s) { return AR().strip(s).replace(/[آأإٱ]/g, 'ا').replace(/[وياىءؤئ]/g, 'w'); }
  /* the root of a verb, worked out from its form, written with weak letters as w */
  function verbRoot(v) {
    var s = AR().strip(v.v).replace(/[آأإٱ]/g, 'ا'), f = v.form;
    if (f === 2) return s.length === 4 ? s[0] + s[1] + s[3] : s;
    if (f === 3) return s[0] + s.slice(2);
    if (f === 4) return s.slice(1);
    if (f === 5) return s.length === 5 ? s[1] + s[2] + s[4] : s.slice(1);
    if (f === 6) return s[1] + s.slice(3);
    if (f === 7) return s.slice(2);
    if (f === 8) return s[1] + s.slice(3);
    if (f === 10) return s.slice(3);
    return s;
  }

  /* ---- Root and pattern ---- */
  function rootRoom(host) {
    return R.ready().then(function () {
      var V = window.AR_VERBS || [], W = window.AR_WORDS || [], fam = {};
      W.forEach(function (w) { if (!w.root) return; var k = wk(w.root), f = fam[k] = fam[k] || { k: k, root: w.root, words: [], verbs: [] }; f.words.push(w); });
      V.forEach(function (v) { var k = wk(verbRoot(v)); if (fam[k]) fam[k].verbs.push(v); });
      var list = Object.keys(fam).map(function (k) { return fam[k]; }).filter(function (f) { return f.verbs.length >= 1 && f.verbs.length + f.words.length >= 4; });
      list.sort(function (a, b) { return Math.min.apply(null, a.words.map(function (w) { return w.r; })) - Math.min.apply(null, b.words.map(function (w) { return w.r; })); });
      var cur = list[0];
      function label(f) { var w = f.words.slice().sort(function (a, b) { return a.r - b.r; })[0]; return f.root.split('').join(' ') + '   ' + (f.verbs[0] ? f.verbs[0].en : w.en); }
      var bar = D.el('div', 'kit'), body = D.el('div'); host.appendChild(bar); host.appendChild(body);
      bar.appendChild(R.select('Root', list.map(function (f, i) { return [String(i), label(f)]; }), '0', function (i) { cur = list[+i]; draw(); }));
      bar.appendChild(D.btn('Another root', 'btn', function () { var i = Math.floor(Math.random() * list.length); cur = list[i]; bar.querySelector('select').value = String(i); draw(); }));
      function draw() {
        D.clear(body);
        var s = R.section(body, null, null), f = cur;
        s.appendChild(D.html('p', 'big', '<span class="tx" lang="ar" dir="rtl">' + D.esc(f.root.split('').join(' ')) + '</span> <span class="small muted">three letters carry the idea, patterns around them make the words</span>'));
        var vs = f.verbs.slice().sort(function (a, b) { return a.form - b.form; });
        var rows = vs.map(function (v) {
          var past = v.f && v.f.madi && v.f.madi.huwa, pres = v.f && v.f.mudari && v.f.mudari.huwa;
          return { label: 'Form ' + ROMAN[v.form] + ': ' + v.en, cells: [{ x: past, html: D.esc(past), fill: !!past }, { x: pres, html: D.esc(pres), fill: !!pres }, { x: v.ms || '', html: D.esc(v.ms || ''), fill: !!v.ms }] };
        });
        var ws = f.words.slice().sort(function (a, b) { return a.r - b.r; }).slice(0, 14);
        var tbs = [];
        if (rows.length) { var t1 = R.table({ head: ['Verb', 'he did', 'he does', 'verbal noun'], rows: rows }); tbs.push(t1); s.appendChild(D.el('h3', null, 'Verbs')); s.appendChild(t1.node); }
        var t2 = R.table({ head: ['Meaning', 'Word', 'Plural'], rows: ws.map(function (w) { return { label: w.en + (w.pos === 'n' ? '' : ' (' + ({ v: 'verb', adj: 'adjective', adv: 'adverb', prep: 'preposition' }[w.pos] || w.pos) + ')'), cells: [{ x: w.ar, html: D.esc(w.ar), fill: true }, { x: w.pl || '', html: D.esc(w.pl || ''), fill: !!w.pl }] }; }) });
        tbs.push(t2); s.appendChild(D.el('h3', null, 'Words from the same root')); s.appendChild(t2.node);
        var tools = D.el('div', 'row tools'), chk = D.btn('Check', 'btn primary', function () { tbs.forEach(function (t) { t.check(); }); }), rev = D.btn('Show answers', 'btn ghost', function () { tbs.forEach(function (t) { t.reveal(); }); });
        chk.hidden = rev.hidden = true;
        tools.appendChild(R.seg([['show', 'Read it'], ['fill', 'Fill it in']], 'show', function (m) { tbs.forEach(function (t) { t.mode(m); }); chk.hidden = rev.hidden = m !== 'fill'; }));
        tools.appendChild(chk); tools.appendChild(rev); s.insertBefore(tools, s.children[1]);
        s.appendChild(D.el('p', 'small muted', 'Vowel marks do not have to be typed. Verbs are grouped to their root by the pattern of their form, so a verb with a weak letter may sit with a close cousin.'));
      }
      draw();
    });
  }

  /* ---- Vowels off ---- */
  function vowels(host) {
    var chId = null, textId = null, level = 'bare';
    var firstOk = D.course().chapters.filter(function (c) { return (c.counts && c.counts.texts) > 0; })[0];
    if (!firstOk) { host.appendChild(D.el('p', 'muted', 'No chapter has a text yet.')); return; }
    chId = firstOk.id;
    var bar = D.el('div', 'kit'), body = D.el('div'); host.appendChild(bar); host.appendChild(body);
    bar.appendChild(R.chapterSelect('Chapter', chId, function (v) { chId = v; textId = null; load(); }, function (c) { return (c.counts && c.counts.texts) > 0; }));
    var textSel = D.el('span'); bar.appendChild(textSel);
    var lv = D.el('label', 'sel'); lv.appendChild(D.el('span', 'small muted', 'Show every sentence with'));
    bar.appendChild(R.seg([['full', 'All vowels'], ['help', 'Shadda only'], ['bare', 'No vowels']], level, function (v) { level = v; draw(); }));
    var chap = null;
    function load() {
      D.clear(body); body.appendChild(D.el('p', 'muted', 'Opening the chapter'));
      D.loadChapter(chId).then(function (c) {
        chap = c; var T = D.items(c, 'texts'); if (!textId || !T.some(function (t) { return t.id === textId; })) textId = T[0] && T[0].id;
        D.clear(textSel); textSel.appendChild(R.select('Text', T.map(function (t) { return [t.id, t.title]; }), textId, function (v) { textId = v; draw(); }));
        draw();
      });
    }
    function draw() {
      D.clear(body); var t = D.items(chap, 'texts').filter(function (x) { return x.id === textId; })[0]; if (!t) return;
      var s = R.section(body, null, 'Read each sentence the way a newspaper writes it. Say it to yourself, then press Check to see the full vowels and the English. Change the level for one sentence, or for all of them above.');
      (t.paras || []).forEach(function (p) {
        p.forEach(function (sn) {
          var card = D.el('div', 'sortcard'), cl = level, line = D.el('p', 'big tx'); line.lang = 'ar'; line.dir = 'rtl';
          var det = D.el('div', 'small'), shown = false;
          function paint() { line.textContent = shown ? sn.x : AR().fade(sn.x, cl); det.hidden = !shown; line.title = ''; }
          card.appendChild(line);
          var row = D.el('div', 'row'), seg = R.seg([['full', 'All'], ['help', 'Shadda'], ['bare', 'None']], cl, function (v) { cl = v; shown = false; chk.textContent = 'Check'; paint(); });
          var chk = D.btn('Check', 'btn', function () { shown = !shown; chk.textContent = shown ? 'Hide' : 'Check'; paint(); });
          row.appendChild(seg); row.appendChild(chk); var sp = D.sayBtn(sn.x); if (sp) row.appendChild(sp); card.appendChild(row);
          if (sn.tr) det.appendChild(D.el('div', 'small muted', sn.tr)); det.appendChild(D.el('div', 'tr', sn.en || '')); card.appendChild(det); paint(); s.appendChild(card);
        });
      });
    }
    load();
  }

  /* ---- Three voices ---- */
  function voices(host) {
    return R.ready().then(function () { return D.script('../../arabiya/data/phrases.js'); }).then(function () {
      var P = window.AR_PHRASES || [], q = '', n = 30, tr = true;
      var bar = D.el('div', 'kit'), body = D.el('div'); host.appendChild(bar); host.appendChild(body);
      var inp = D.input({ label: 'Search' }); inp.placeholder = 'English or Arabic'; inp.lang = 'en'; inp.dir = 'ltr'; var lab = D.el('label', 'sel'); lab.appendChild(D.el('span', 'small muted', 'Search')); lab.appendChild(inp); bar.appendChild(lab);
      inp.addEventListener('input', function () { q = inp.value.trim().toLowerCase(); n = 30; draw(); });
      bar.appendChild(R.seg([['1', 'With sounds'], ['0', 'Arabic only']], '1', function (v) { tr = v === '1'; draw(); }));
      function draw() {
        D.clear(body);
        var qs = AR().strip(q), L = P.filter(function (p) { return !q || p.en.toLowerCase().indexOf(q) >= 0 || [p.msa, p.lev, p.egy].some(function (x) { return x && AR().strip(x).indexOf(qs) >= 0; }); });
        var s = R.section(body, null, 'The same thing said in Modern Standard Arabic, in the Levant (Syria, Lebanon, Jordan, Palestine) and in Egypt. Where a voice is empty it says the same as Modern Standard. ' + L.length + ' phrases.');
        var t = document.createElement('table'); t.className = 't rt';
        var hr = document.createElement('tr'); ['English', 'Modern Standard', 'Levant', 'Egypt'].forEach(function (h) { hr.appendChild(D.el('th', null, h)); }); t.appendChild(hr);
        L.slice(0, n).forEach(function (p) {
          var tr_ = document.createElement('tr'); tr_.appendChild(D.el('th', 'rl', p.en));
          ['msa', 'lev', 'egy'].forEach(function (k) {
            var td = document.createElement('td'), x = p[k] || p.msa, same = !p[k];
            var a = D.el('div', 'tx', x); a.lang = 'ar'; a.dir = 'rtl'; if (same) a.style.opacity = '.6'; td.appendChild(a);
            if (tr) { var r = (p.tr && (p.tr[k] || p.tr.msa)) || ''; if (r) td.appendChild(D.el('div', 'small muted', r)); }
            if (same && k !== 'msa') td.appendChild(D.el('div', 'small muted', 'as Modern Standard'));
            tr_.appendChild(td);
          }); t.appendChild(tr_);
        });
        var w = D.el('div', 'rtab'); w.appendChild(t); s.appendChild(w);
        if (L.length > n) s.appendChild(D.btn('Show more', 'btn', function () { n += 30; draw(); }));
      }
      draw();
    });
  }

  D.rooms = [
    { id: 'root', title: 'Root and pattern', blurb: 'Pick a root and see the verbs and words built on it, forms I to X, then fill the cells in yourself.', render: rootRoom },
    { id: 'vowels', title: 'Vowels off', blurb: 'Read chapter texts with every vowel, with only the doubling, or with none, one sentence at a time, and check yourself.', render: vowels },
    { id: 'voices', title: 'Three voices', blurb: 'Modern Standard, Levantine and Egyptian phrases side by side, with search.', render: voices }
  ];
})();
