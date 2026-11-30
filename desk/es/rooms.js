/* DESK Spanish workbench rooms: Conjugation bench, Contrasts */
(function () {
  'use strict';
  var D = window.Desk, R = D.R;
  var GRID = ['presente', 'preterito', 'imperfecto', 'futuro', 'condicional', 'perfecto', 'plusc', 'futperf', 'condperf', 'presubj', 'impsubj', 'perfsubj'];

  function verbs() { return window.VERBS || []; }
  function conj(v, t) { try { return window.ENGINE.conjugate(v, t) || []; } catch (e) { return []; } }
  function regularOf(v) { return { inf: v.inf, en: v.en || '', type: v.type }; }

  /* ---- Conjugation bench ---- */
  function bench(host) {
    var E = window.ENGINE, cur = E.verbByInf('hablar') || verbs()[0], fill = 'presente', vos = false;
    var bar = D.el('div', 'kit'), body = D.el('div'); host.appendChild(bar); host.appendChild(body);
    var inp = D.input({ label: 'A verb' }); inp.value = cur.inf; inp.setAttribute('list', 'esbenchverbs');
    var dl = document.createElement('datalist'); dl.id = 'esbenchverbs'; verbs().forEach(function (v) { var o = document.createElement('option'); o.value = v.inf; o.label = v.en; dl.appendChild(o); }); bar.appendChild(dl);
    var lab = D.el('label', 'sel'); lab.appendChild(D.el('span', 'small muted', 'Verb (type or choose)')); lab.appendChild(inp); bar.appendChild(lab);
    inp.addEventListener('change', function () { var v = E.verbByInf(inp.value.trim().toLowerCase()); if (v) { cur = v; draw(); } else D.toast('That verb is not in the list.'); });
    bar.appendChild(D.btn('Another verb', 'btn', function () { var l = verbs().filter(function (v) { return E.isIrregular && E.isIrregular(v); }); cur = R.pick(l.length ? l : verbs()); inp.value = cur.inf; draw(); }));
    bar.appendChild(R.select('Fill in', GRID.concat(['imperativo']).map(function (t) { return [t, E.TENSE_LABEL[t]]; }), fill, function (t) { fill = t; draw(); }));
    bar.appendChild(R.seg([['0', 'Latin American'], ['1', 'With vosotros']], '0', function (v) { vos = v === '1'; draw(); }));
    function persons() { return E.PERSONS.map(function (p, i) { return { p: p, i: i }; }).filter(function (x) { return vos || x.i !== 4; }); }
    function draw() {
      D.clear(body); var v = cur, reg = regularOf(v), s = R.section(body, null, null);
      s.appendChild(D.html('p', 'big', '<span class="tx" lang="es">' + D.esc(v.inf) + '</span> <span class="small muted">' + D.esc(v.en || '') + '</span>'));
      var pf = persons(), cols = {}, regs = {};
      GRID.forEach(function (t) { cols[t] = conj(v, t); regs[t] = conj(reg, t); });
      var head = [''].concat(GRID.map(function (t) { return E.TENSE_LABEL[t]; }));
      var rows = pf.map(function (x) {
        return { label: x.p, cells: GRID.map(function (t) { var f = cols[t][x.i] || '', b = regs[t][x.i] || ''; return { x: f, html: f ? R.hl(f, b) : '', fill: fill === t && !!f }; }) };
      });
      var tb = R.table({ head: head, rows: rows }); s.appendChild(R.tableTools(tb)); s.appendChild(tb.node);
      var ip = E.IMP_PERSONS.filter(function (p) { return vos || p !== 'vosotros'; }), ii = E.IMP_PERSONS.map(function (p, i) { return i; }).filter(function (i) { return vos || i !== 3; });
      var ca = conj(v, 'imperativo'), cn = conj(v, 'impneg'), ra = conj(reg, 'imperativo'), rn = conj(reg, 'impneg');
      var t2 = R.table({ head: ['Commands', 'Affirmative', 'Negative'], rows: ii.map(function (i) { return { label: E.IMP_PERSONS[i], cells: [{ x: ca[i] || '', html: ca[i] ? R.hl(ca[i], ra[i] || '') : '', fill: fill === 'imperativo' && !!ca[i] }, { x: cn[i] || '', html: cn[i] ? R.hl(cn[i], rn[i] || '') : '', fill: fill === 'imperativo' && !!cn[i] }] }; }) });
      s.appendChild(D.el('h3', null, 'Commands')); s.appendChild(t2.node);
      /* the fill switch drives both tables */
      var tools = s.querySelector('.tools'), seg = tools.firstChild, btns = tools.querySelectorAll('button');
      btns.forEach(function (b) { if (b.textContent === 'Fill it in' || b.textContent === 'Read it') b.addEventListener('click', function () { t2.mode(b.textContent === 'Fill it in' ? 'fill' : 'show'); }); if (b.textContent === 'Check') b.addEventListener('click', function () { t2.check(); }); if (b.textContent === 'Show answers') b.addEventListener('click', function () { t2.reveal(); }); });
      s.appendChild(D.el('p', 'small muted', 'Highlighted: the letters that break the regular pattern for a verb ending like this one. A verb that is regular in a tense shows nothing marked. Choose the tense to fill in above, then press Fill it in.'));
    }
    draw();
  }

  /* ---- Contrasts ---- */
  function contrasts(host) {
    return Promise.all([D.script('../../data/contrasts/index.js'), D.script('../../data/contrasts/items.js')]).then(function () {
      var C = (window.CONTRASTS || []).slice().sort(function (a, b) { return a.title < b.title ? -1 : 1; }), I = window.CONTRAST_ITEMS || [], cur = C[0], set = [];
      var bar = D.el('div', 'kit'), body = D.el('div'); host.appendChild(bar); host.appendChild(body);
      bar.appendChild(R.select('Contrast', C.map(function (c, i) { return [String(i), c.title]; }), '0', function (v) { cur = C[+v]; deal(); }));
      bar.appendChild(D.btn('Another contrast', 'btn', function () { var i = Math.floor(Math.random() * C.length); cur = C[i]; bar.querySelector('select').value = String(i); deal(); }));
      bar.appendChild(D.btn('New set', 'btn', function () { deal(); }));
      function itemsOf(c) {
        var ids = c.sides.map(function (s) { return s.id; }), seen = {};
        return I.filter(function (it) { if (it.x !== c.id || ids.indexOf(it.side) < 0 || it.d === null || seen[it.es + it.side]) return false; seen[it.es + it.side] = 1; return true; });
      }
      function deal() { set = R.shuffle(itemsOf(cur)).slice(0, 8); draw(); }
      function draw() {
        D.clear(body);
        var s = R.section(body, cur.title, 'Each sentence belongs with one of the sides below. Decide which, then see why.');
        var sb = D.el('ul'); cur.sides.forEach(function (x, i) { var li = D.el('li'); li.appendChild(D.el('b', null, String.fromCharCode(65 + i) + '. ')); li.appendChild(document.createTextNode(x.label)); sb.appendChild(li); }); s.appendChild(sb);
        if (!set.length) { s.appendChild(D.el('p', 'muted', 'There are no sentences for this contrast yet. Choose another.')); return; }
        set.forEach(function (it) {
          var card = D.el('div', 'sortcard'), q = D.el('p', 'big tx'); q.lang = 'es';
          var g = it.gap || [0, 0]; q.innerHTML = D.esc(it.es.slice(0, g[0])) + '<mark>' + D.esc(it.es.slice(g[0], g[1])) + '</mark>' + D.esc(it.es.slice(g[1]));
          card.appendChild(q); card.appendChild(D.el('p', 'tr', it.en));
          var o = D.el('div', 'opts'), fb = D.el('div', 'fb'), done = false;
          cur.sides.forEach(function (sd, i) {
            var b = D.btn(String.fromCharCode(65 + i) + '. ' + sd.label.split(':')[0], 'opt'); b.addEventListener('click', function () {
              if (done) return; done = true; var ok = sd.id === it.side; b.setAttribute('aria-pressed', 'true');
              var right = cur.sides.map(function (x, k) { return x.id === it.side ? String.fromCharCode(65 + k) : ''; }).join('');
              fb.className = 'fb ' + (ok ? 'good' : 'bad'); fb.textContent = (ok ? 'Right. ' : 'It belongs with ' + right + '. ') + (it.why || '');
            }); o.appendChild(b);
          });
          card.appendChild(o); card.appendChild(fb); s.appendChild(card);
        });
      }
      deal();
    });
  }

  D.rooms = [
    { id: 'bench', title: 'Conjugation bench', blurb: 'Any verb, every tense side by side, the irregular letters marked, and a fill-in mode for one tense at a time.', render: bench },
    { id: 'contrasts', title: 'Contrasts', blurb: 'Pairs that learners mix up, with sentences to sort into the right side and the reason for each.', render: contrasts }
  ];
})();
