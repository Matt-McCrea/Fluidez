/* DESK French workbench rooms: La dictée, Accord */
(function () {
  'use strict';
  var D = window.Desk, R = D.R;

  /* ---- La dictée ---- */
  function dictee(host) {
    var chId = null, lines = [], player = null;
    var withDict = function (c) { return (c.counts && c.counts.dictation) > 0; };
    var firstOk = D.course().chapters.filter(withDict)[0];
    if (!firstOk) { host.appendChild(D.el('p', 'muted', 'No chapter has a dictation yet.')); return; }
    chId = firstOk.id;
    var bar = D.el('div', 'kit'); host.appendChild(bar);
    var body = D.el('div'); host.appendChild(body);
    bar.appendChild(R.chapterSelect('Chapter', chId, function (v) { chId = v; load(); }, withDict));
    function load() {
      D.clear(body); body.appendChild(D.el('p', 'muted', 'Opening the chapter'));
      D.loadChapter(chId).then(function (c) {
        lines = []; D.items(c, 'listen').forEach(function (d) { (d.lines || []).forEach(function (l) { lines.push(l); }); });
        draw();
      }, function () { D.clear(body); body.appendChild(D.el('p', 'muted', 'That chapter did not load.')); });
    }
    function draw() {
      D.clear(body);
      var intro = R.section(body, null, 'Listen to the lines one at a time as often as you like, then write the whole text as one paragraph. Accents count. Then check it.');
      var row = D.el('div', 'row tools'); intro.appendChild(row);
      lines.forEach(function (l, i) { var b = D.btn('Line ' + (i + 1), 'btn', function () { R.speak(l.x); }); row.appendChild(b); });
      var all = D.btn('Play all', 'btn primary', function () {
        if (player) { player.stop(); player = null; return; }
        if (lines.some(function (l) { return D.hasAudio(l.x); })) { player = D.playAll(lines, function (s) { if (!s) { player = null; all.textContent = 'Play all'; } }); all.textContent = 'Stop'; }
        else { var i = 0; (function next() { if (i >= lines.length) return; var u = lines[i++]; R.speak(u.x).then(function () { setTimeout(next, 1400); }); })(); }
      }); row.appendChild(all);
      var ta = D.input({ area: true, rows: 7, label: 'Your dictation' }); ta.placeholder = 'Write what you hear, one line after another'; intro.appendChild(ta);
      var out = D.el('div'), r2 = D.el('div', 'row'); 
      r2.appendChild(D.btn('Check', 'btn primary', function () { mark(ta.value, out); }));
      r2.appendChild(D.btn('Clear', 'btn ghost', function () { ta.value = ''; D.clear(out); }));
      intro.appendChild(r2); intro.appendChild(out);
    }
    function mark(text, out) {
      D.clear(out);
      var given = D.lang.words(text).map(function (w) { return w.w; }), exp = [];
      /* a line that can be spelt two ways (Ses clés, Ces clés): compare with the one that was written */
      var flat = function (t) { return ' ' + D.lang.words(t).map(function (w) { return w.w.toLowerCase(); }).join(' ') + ' '; }, all = flat(text);
      lines.forEach(function (l) { var x = [l.x].concat(l.alts || []).filter(function (v) { return all.indexOf(flat(v)) >= 0; })[0] || l.x; D.lang.words(x).forEach(function (w) { exp.push(w.w); }); });
      if (!given.length) { out.appendChild(D.el('p', 'muted', 'Write something first, then check.')); return; }
      var tk = R.align(given, exp), bad = tk.filter(function (k) { return k.t !== 'ok'; }).length, acc = tk.filter(function (k) { return k.t === 'slip'; }).length;
      var box = D.el('div', 'rbox');
      box.appendChild(D.el('p', 'small muted', bad ? 'Marked in red: what to look at. Letters underlined are the ones that differ.' : 'Every word is right, to the letter.'));
      var m = D.el('p', 'marked tx'); m.lang = D.lang.bcp; m.innerHTML = R.alignHtml(tk); box.appendChild(m);
      if (acc) box.appendChild(D.el('p', 'small muted', 'Accent and spelling slips are shown with the correct letters.'));
      var ul = D.el('ol', 'sentbox');
      lines.forEach(function (l) { var li = D.el('li'); li.appendChild(D.target(l.x)); var tr = D.el('div', 'tr', l.en); li.appendChild(tr); ul.appendChild(li); });
      var det = document.createElement('details'); det.appendChild(D.el('summary', null, 'The lines with their English')); det.appendChild(ul); box.appendChild(det);
      out.appendChild(box);
    }
    load();
  }

  /* ---- Accord ---- */
  var BEFORE = { petit: 1, grand: 1, bon: 1, mauvais: 1, nouveau: 1, vieux: 1, jeune: 1, gros: 1, joli: 1, beau: 1, long: 1, haut: 1 };
  var ADJ = 'petit grand bon mauvais nouveau vieux jeune gros joli beau long haut heureux fort important facile difficile noir blanc rouge gentil content américain'.split(' ');
  function vowelStart(s) { return /^[aeiouyéèêâîôûœ]/i.test(s); }
  function accord(host) {
    var N = [], A = [], art = 'indef', cur = null;
    var bar = D.el('div', 'kit'); host.appendChild(bar);
    var body = D.el('div'); host.appendChild(body);
    R.ready().then(function () {
      var W = window.FR_WORDS || [];
      N = W.filter(function (w) { return w.pos === 'n' && (w.g === 'm' || w.g === 'f') && w.pl && w.r < 900 && !/^h/i.test(w.fr) && !/[ -]/.test(w.fr); });
      A = ADJ.map(function (a) { return W.filter(function (w) { return w.pos === 'adj' && w.fr === a && w.fem && w.mpl && w.fpl; })[0]; }).filter(Boolean);
      bar.appendChild(R.seg([['indef', 'un, une, des'], ['def', 'le, la, les']], art, function (v) { art = v; build(); }));
      bar.appendChild(D.btn('Another phrase', 'btn', function () { cur = null; build(); }));
      build();
    });
    function phrase(adj, noun, g, pl) {
      var n = pl ? noun.pl : noun.fr, a = pl ? (g === 'm' ? adj.mpl : adj.fpl) : (g === 'm' ? adj.fr : adj.fem), before = !!BEFORE[adj.fr];
      if (before && !pl && g === 'm' && vowelStart(n)) { var BEL = { beau: 'bel', nouveau: 'nouvel', vieux: 'vieil' }[adj.fr]; if (BEL) a = BEL; }
      var first = before ? a : n, art_, alts = [];
      if (art === 'indef') art_ = pl ? 'des' : g === 'm' ? 'un' : 'une';
      else art_ = pl ? 'les' : vowelStart(first) ? 'l\'' : g === 'm' ? 'le' : 'la';
      var core = before ? a + ' ' + n : n + ' ' + a, x = art_ === 'l\'' ? art_ + core : art_ + ' ' + core;
      if (art === 'indef' && pl && before) alts.push('de ' + core);
      return { x: x, alts: alts, art: art_ };
    }
    function build() {
      D.clear(body);
      if (!cur) cur = { adj: R.pick(A), m: R.pick(N.filter(function (n) { return n.g === 'm'; })), f: R.pick(N.filter(function (n) { return n.g === 'f'; })) };
      var o = cur, before = !!BEFORE[o.adj.fr];
      var s = R.section(body, null, null);
      var bx = D.el('div', 'rbox'); bx.appendChild(D.el('p', 'big tx', (art === 'indef' ? 'un, une, des' : 'le, la, les') + ' + ' + (before ? o.adj.fr + ' + noun' : 'noun + ' + o.adj.fr)));
      bx.appendChild(D.el('p', 'small muted', 'The adjective is ' + o.adj.fr + ' (' + o.adj.en + '). The masculine noun is ' + o.m.fr + ' (' + o.m.en + '), the feminine noun is ' + o.f.fr + ' (' + o.f.en + '). Write each whole phrase: article, noun and adjective, all in agreement.' + (before ? ' This adjective comes before the noun.' : '')));
      s.appendChild(bx);
      function cell(g, pl) { var p = phrase(o.adj, g === 'm' ? o.m : o.f, g, pl); return { x: p.x, alts: p.alts, fill: true, html: D.esc(p.x) }; }
      var tb = R.table({ head: ['', 'Masculine (' + o.m.fr + ')', 'Feminine (' + o.f.fr + ')'], rows: [{ label: 'Singular', cells: [cell('m', 0), cell('f', 0)] }, { label: 'Plural', cells: [cell('m', 1), cell('f', 1)] }] });
      s.appendChild(R.tableTools(tb)); s.appendChild(tb.node);
      var note = D.el('p', 'small muted', before && art === 'indef' ? 'Before a plural adjective written formally, des can become de: de petits garçons. Either is accepted here.' : '');
      if (note.textContent) s.appendChild(note);
    }
  }

  D.rooms = [
    { id: 'dictee', title: 'La dictée', blurb: 'Listen to a whole chapter dictation, write it out as one paragraph, and see every accent slip marked.', kw: ['dictation', 'dictée', 'listening', 'accents', 'spelling'], render: dictee },
    { id: 'accord', title: 'Accord', blurb: 'Noun, adjective and article in one phrase: make the whole thing agree in masculine, feminine, singular and plural.', kw: ['agreement', 'gender', 'adjectives', 'articles', 'plural'], render: accord }
  ];
})();
