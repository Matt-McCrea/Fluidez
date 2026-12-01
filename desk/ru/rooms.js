/* DESK Russian workbench rooms: Cases, Aspect pairs, Motion */
(function () {
  'use strict';
  var D = window.Desk, R = D.R, AC = '́';
  function st(s) { return String(s || '').replace(/́/g, ''); }
  /* mark the changed part of form against base, letters compared without stress marks, stress marks kept in the output */
  function units(s) { var u = []; String(s).split('').forEach(function (c) { if (c === AC && u.length) u[u.length - 1] += c; else u.push(c); }); return u; }
  function hl(form, base) {
    var f = units(form), b = units(st(base)), a = 0, z = 0;
    function L(x) { return st(x); }
    while (a < f.length && a < b.length && L(f[a]) === L(b[a])) a++;
    while (z < f.length - a && z < b.length - a && L(f[f.length - 1 - z]) === L(b[b.length - 1 - z])) z++;
    var mid = f.slice(a, f.length - z).join('');
    return D.esc(f.slice(0, a).join('')) + (mid ? '<mark class="hl">' + D.esc(mid) + '</mark>' : '') + D.esc(f.slice(f.length - z).join(''));
  }
  var CASES = [['Nominative', 'кто? что?'], ['Genitive', 'кого? чего?'], ['Dative', 'кому? чему?'], ['Accusative', 'кого? что?'], ['Instrumental', 'кем? чем?'], ['Prepositional', 'о ком? о чём?']];

  /* ---- Cases ---- */
  function cases(host) {
    return R.ready().then(function () {
      var N = window.RU_NOUNS || {}, W = window.RU_WORDS || [], en = {}, order = [];
      W.forEach(function (w) { if (w.pos === 'n') en[st(w.ru)] = w; });
      Object.keys(N).forEach(function (k) { var n = N[k]; if (n.ind || !n.sg || !n.pl || !n.sg.every(Boolean) || !n.pl.every(Boolean)) return; order.push(k); });
      order.sort(function (a, b) { return ((en[a] || {}).r || 99999) - ((en[b] || {}).r || 99999); });
      var common = order.filter(function (k) { return en[k]; }), cur = N['дом'] ? 'дом' : common[0] || order[0];
      var bar = D.el('div', 'kit'), body = D.el('div'); host.appendChild(bar); host.appendChild(body);
      var inp = D.input({ label: 'A noun' }); inp.value = cur; inp.setAttribute('list', 'rucases'); var dl = document.createElement('datalist'); dl.id = 'rucases'; common.slice(0, 400).forEach(function (k) { var o = document.createElement('option'); o.value = k; o.label = (en[k] || {}).en || ''; dl.appendChild(o); }); bar.appendChild(dl);
      var lab = D.el('label', 'sel'); lab.appendChild(D.el('span', 'small muted', 'Noun (type or choose)')); lab.appendChild(inp); bar.appendChild(lab);
      function go(k) { k = st(k).trim().toLowerCase().replace(/ё/g, 'ё'); if (N[k] && !N[k].ind) { cur = k; draw(); } else if (k) D.toast('That noun is not in the list, or it does not change.'); }
      inp.addEventListener('change', function () { go(inp.value); });
      bar.appendChild(D.btn('Another noun', 'btn', function () { cur = R.pick(common.slice(0, 600)); inp.value = cur; draw(); }));
      function draw() {
        D.clear(body); var n = N[cur], w = en[cur], s = R.section(body, null, null);
        var gender = { m: 'masculine', f: 'feminine', n: 'neuter' }[n.g] || '', base = n.sg[0];
        s.appendChild(D.html('p', 'big', '<span class="tx" lang="ru">' + D.esc(base) + '</span> ' + (w ? D.esc(w.en) : '') + ' <span class="small muted">' + gender + (n.an ? ', animate' : ', inanimate') + '</span>'));
        var rows = CASES.map(function (c, i) {
          return { label: c[0] + ' (' + c[1] + ')', cells: [{ x: n.sg[i], html: hl(n.sg[i], base), fill: true }, { x: n.pl[i], html: hl(n.pl[i], base), fill: true }] };
        });
        var tb = R.table({ head: ['', 'One', 'Many'], rows: rows }); s.appendChild(R.tableTools(tb)); s.appendChild(tb.node);
        s.appendChild(D.el('p', 'small muted', 'Highlighted: the letters that change from the nominative singular. In Fill it in you may leave out the stress marks.'));
      }
      draw();
    });
  }

  /* ---- Aspect pairs ---- */
  function aspect(host) {
    return R.ready().then(function () {
      var V = window.RU_VERBS || [], m = {}, pairs = [];
      V.forEach(function (v) { m[st(v.inf)] = v; });
      V.forEach(function (v) { if (v.asp === 'i' && v.pair && m[st(v.pair)] && m[st(v.pair)].fut && m[st(v.pair)].fut[0] && v.pres && v.pres[0]) pairs.push({ i: v, p: m[st(v.pair)] }); });
      pairs.sort(function (a, b) { return a.i.rank - b.i.rank; });
      var page = 0, size = 10, q = '', mode = 'show';
      var bar = D.el('div', 'kit'), body = D.el('div'); host.appendChild(bar); host.appendChild(body);
      var search = D.input({ label: 'Search the pairs' }); search.placeholder = 'Search in Russian or English'; var lab = D.el('label', 'sel'); lab.appendChild(D.el('span', 'small muted', 'Search')); lab.appendChild(search); bar.appendChild(lab);
      search.addEventListener('input', function () { q = search.value.trim().toLowerCase(); page = 0; draw(); });
      bar.appendChild(D.btn('Earlier', 'btn', function () { if (page > 0) { page--; draw(); } }));
      bar.appendChild(D.btn('Later', 'btn', function () { page++; draw(); }));
      function draw() {
        D.clear(body);
        var list = pairs.filter(function (x) { return !q || st(x.i.inf).indexOf(q) >= 0 || st(x.p.inf).indexOf(q) >= 0 || x.i.en.toLowerCase().indexOf(q) >= 0; });
        var max = Math.max(0, Math.ceil(list.length / size) - 1); if (page > max) page = max;
        var shown = list.slice(page * size, page * size + size), s = R.section(body, null, 'Each pair does the same job in two ways. The imperfective looks at the doing, or at what happens regularly. The perfective looks at a result, or at one finished action. Pairs ' + (page * size + 1) + ' to ' + (page * size + shown.length) + ' of ' + list.length + '.');
        if (!shown.length) { s.appendChild(D.el('p', 'muted', 'No pair matches that.')); return; }
        var rows = shown.map(function (x) {
          var i = x.i, p = x.p;
          return { label: i.en, cells: [
            { x: i.inf, html: D.esc(i.inf) },
            { x: p.inf, html: D.esc(p.inf), fill: true },
            { x: i.past.m, html: D.esc(i.past.m) },
            { x: p.past.m, html: D.esc(p.past.m), fill: true },
            { x: 'буду ' + i.inf, alts: ['бу́ду ' + i.inf], html: 'бу́ду ' + D.esc(i.inf) },
            { x: p.fut[0], html: D.esc(p.fut[0]), fill: true }
          ] };
        });
        var tb = R.table({ head: ['', 'Imperfective', 'Perfective', 'He did (imperfective)', 'He did (perfective)', 'I will (imperfective)', 'I will (perfective)'], rows: rows });
        s.appendChild(R.tableTools(tb)); s.appendChild(tb.node);
        s.appendChild(D.el('p', 'small muted', 'The perfective has no present tense: its present-looking forms mean the future. In Fill it in you work out the perfective columns.'));
      }
      draw();
    });
  }

  /* ---- Motion ---- */
  var MOT = [
    ['Walking', 'идти', 'ходить', ['идти', 'пойти', 'прийти'], ['ходить']],
    ['Going by transport', 'ехать', 'ездить', ['ехать', 'поехать', 'приехать'], ['ездить']],
    ['Running', 'бежать', 'бегать', ['бежать'], ['бегать']],
    ['Flying', 'лететь', 'летать', ['лететь'], ['летать']],
    ['Swimming, sailing', 'плыть', 'плавать', ['плыть'], ['плавать']],
    ['Carrying on foot', 'нести', 'носить', ['нести', 'принести'], ['носить']],
    ['Taking by transport', 'везти', 'возить', ['везти'], ['возить']],
    ['Leading', 'вести', 'водить', ['вести'], ['водить']]
  ];
  var DIRS = [
    ['куда? (to)', 'в, на + accusative', 'Я иду́ в шко́лу.', 'I am going to school.'],
    ['откуда? (from)', 'из, с + genitive', 'Я иду́ из шко́лы.', 'I am walking from school.'],
    ['где? (where)', 'в, на + prepositional', 'Я в шко́ле.', 'I am at school.'],
    ['towards a person', 'к + dative', 'Я иду́ к дру́гу.', 'I am going to a friend\'s.'],
    ['away from a person', 'от + genitive', 'Я иду́ от дру́га.', 'I am coming from a friend\'s.'],
    ['as far as', 'до + genitive', 'Я е́ду до це́нтра.', 'I am going as far as the centre.'],
    ['through, across', 'че́рез + accusative', 'Мы идём че́рез парк.', 'We are walking through the park.'],
    ['around, along', 'по + dative', 'Мы хо́дим по го́роду.', 'We walk around the town.']
  ];
  function motion(host) {
    return Promise.all([R.ready(), D.script('../../russkiy/data/gaps-dvizhenie.js')]).then(function () {
      var V = window.RU_VERBS || [], m = {}, bank = window.RU_BANK || [];
      V.forEach(function (v) { m[st(v.inf)] = v; });
      var s = R.section(host, null, 'Choose a verb. The left column is one trip in one direction, the right column is going there and back, or in general. You see its forms and sentences from the practice app with the gap filled in.');
      var panel = D.el('div', 'rbox'), btns = [];
      var t = document.createElement('table'); t.className = 't rt';
      var hr = document.createElement('tr'); ['', 'One direction, one trip', 'There and back, or in general'].forEach(function (h) { hr.appendChild(D.el('th', null, h)); }); t.appendChild(hr);
      MOT.forEach(function (r) {
        var tr = document.createElement('tr'); tr.appendChild(D.el('th', 'rl', r[0]));
        [[r[1], r[3]], [r[2], r[4]]].forEach(function (c) {
          var td = document.createElement('td'), v = m[c[0]], b = D.btn(v ? v.inf : c[0], 'cellbtn tx'); b.lang = 'ru'; b.setAttribute('aria-pressed', 'false');
          b.addEventListener('click', function () { btns.forEach(function (x) { x.setAttribute('aria-pressed', 'false'); }); b.setAttribute('aria-pressed', 'true'); show(c[0], c[1], v); });
          btns.push(b); td.appendChild(b); tr.appendChild(td);
        }); t.appendChild(tr);
      });
      var wrap = D.el('div', 'rtab'); wrap.appendChild(t); s.appendChild(wrap); s.appendChild(panel);
      panel.appendChild(D.el('p', 'muted', 'Nothing chosen yet.'));
      function show(key, family, v) {
        D.clear(panel);
        var head = D.html('p', 'big', '<span class="tx" lang="ru">' + D.esc(v ? v.inf : key) + '</span> ' + (v ? D.esc(v.en) : ''));
        panel.appendChild(head);
        if (v && v.pres) {
          var P = ['я', 'ты', 'он, она', 'мы', 'вы', 'они'], tb = R.table({ head: ['', 'Present', ''], rows: P.map(function (p, i) { return { label: p, cells: [{ x: v.pres[i], html: D.esc(v.pres[i]) }] }; }).concat([{ label: 'past', cells: [{ x: v.past.m, html: D.esc([v.past.m, v.past.f, v.past.n, v.past.pl].join(', ')) }] }]) });
          tb.node.querySelector('table').deleteRow(0); var hh = document.createElement('tr'); hh.appendChild(D.el('th', null, '')); hh.appendChild(D.el('th', null, 'Present and past')); tb.node.querySelector('table').insertBefore(hh, tb.node.querySelector('table').firstChild);
          panel.appendChild(tb.node);
        }
        var items = bank.filter(function (b) { return family.indexOf(st(b.v)) >= 0; }).sort(function (a, b) { return (st(a.v) === key ? 0 : 1) - (st(b.v) === key ? 0 : 1); });
        panel.appendChild(D.el('h3', null, 'Sentences'));
        if (!items.length) { panel.appendChild(D.el('p', 'muted small', 'The practice app has no sentence for this verb yet.')); return; }
        var ul = D.el('ul', 'sentbox'); ul.style.listStyle = 'none'; ul.style.padding = '0';
        items.slice(0, 8).forEach(function (b) {
          var li = D.el('li'), full = b.q.replace('___', b.a); li.appendChild(D.target(full)); var sp = D.sayBtn(full); if (sp) li.appendChild(sp);
          li.appendChild(D.el('div', 'tr', b.e + (b.w ? '  ' + b.w : ''))); ul.appendChild(li);
        });
        panel.appendChild(ul);
      }
      var s2 = R.section(host, 'Directions', 'The preposition and the case say where the movement goes. The verb says how.');
      var tb2 = R.table({ head: ['Question', 'Preposition and case', 'Example', ''], rows: DIRS.map(function (d) { return { label: d[0], cells: [d[1], { x: d[2], html: D.esc(d[2]) }, { x: d[3], html: '<span class="tr" style="font-family:var(--body)">' + D.esc(d[3]) + '</span>' }] }; }) });
      s2.appendChild(tb2.node);
    });
  }

  D.rooms = [
    { id: 'cases', title: 'Cases', blurb: 'Any noun in all twelve forms, with the endings marked, or fill the table in yourself.', kw: ['cases', 'genitive', 'dative', 'accusative', 'instrumental', 'prepositional', 'declension', 'case practice'], render: cases },
    { id: 'aspect', title: 'Aspect pairs', blurb: 'Imperfective and perfective side by side, with the past and the future, and a fill-in mode for the perfective.', kw: ['aspect', 'perfective', 'imperfective', 'verb pairs'], render: aspect },
    { id: 'motion', title: 'Motion', blurb: 'Идти, ходить, ехать, ездить and their friends in one clickable table, with sentences from the practice app.', kw: ['verbs of motion', 'going', 'idti khodit', 'travel verbs'], render: motion }
  ];
})();
