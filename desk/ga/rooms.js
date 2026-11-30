/* DESK Irish workbench rooms: Mutations, Copula or tá, Sounds */
(function () {
  'use strict';
  var D = window.Desk, R = D.R;
  function GA() { return window.GA; }
  function vowel(w) { return GA().isVowel(w.charAt(0)); }
  function lower(w) { return w.charAt(0).toLowerCase(); }

  /* each context: label, what it does to a noun of gender g, and the rule in words. res(n, g) -> { text, rule } */
  var CTX = [
    { id: 'an', label: 'an (the)', res: function (n, g) {
      var o;
      if (g === 'm') { if (vowel(n)) { o = GA().tPrefix(n); return { text: 'an ' + o, rule: 'After an, a masculine noun that starts with a vowel gets t-: an t-athair.' }; } return { text: 'an ' + n, rule: 'After an, a masculine noun does not change, unless it starts with a vowel (an t-athair).' }; }
      o = GA().tsPrefix(n); if (o !== n) return { text: 'an ' + o, rule: 'After an, a feminine noun that starts with s before a vowel, l, n or r takes t: an tsráid.' };
      o = GA().lenite(n, { noDental: true }); return { text: 'an ' + o, rule: o !== n ? 'After an, a feminine noun is lenited (séimhiú): an bhean.' : 'After an, a feminine noun is lenited, but not d, t or s (except s before a vowel, l, n, r), and a vowel does not change.' };
    } },
    { id: 'mo', label: 'mo (my)', res: function (n) { return vowel(n) ? { text: 'm\'' + n, rule: 'Before a vowel mo shortens to m\' and the noun does not change.' } : mut('mo', GA().lenite(n), n, 'After mo the noun is lenited (séimhiú).'); } },
    { id: 'do', label: 'do (your, one person)', res: function (n) { return vowel(n) ? { text: 'd\'' + n, rule: 'Before a vowel do shortens to d\' and the noun does not change.' } : mut('do', GA().lenite(n), n, 'After do the noun is lenited (séimhiú).'); } },
    { id: 'ahis', label: 'a (his)', res: function (n) { return mut('a', GA().lenite(n), n, 'After a meaning his, the noun is lenited (séimhiú). A vowel does not change.'); } },
    { id: 'aher', label: 'a (her)', res: function (n) { return vowel(n) ? { text: 'a ' + GA().hPrefix(n), rule: 'After a meaning her, a vowel gets h in front: a hathair.' } : { text: 'a ' + n, rule: 'After a meaning her, a noun that starts with a consonant does not change at all.' }; } },
    { id: 'atheir', label: 'a (their)', res: function (n) { return mut('a', GA().eclipse(n), n, 'After a meaning their, the noun is eclipsed (urú): a mbád, and n- before a vowel.'); } },
    { id: 'ar', label: 'ár (our)', res: function (n) { return mut('ár', GA().eclipse(n), n, 'After ár the noun is eclipsed (urú): ár mbord, and n- before a vowel.'); } },
    { id: 'i', label: 'i (in)', res: function (n) { return vowel(n) ? { text: 'in ' + n, rule: 'Before a vowel i becomes in, and the noun does not change.' } : mut('i', GA().eclipse(n), n, 'After i (in) the noun is eclipsed (urú): i mbord.'); } },
    { id: 'aran', label: 'ar an (on the)', res: function (n, g) { return afterPrepAn('ar an', n, g); } },
    { id: 'leisan', label: 'leis an (with the)', res: function (n, g) { return afterPrepAn('leis an', n, g); } },
    { id: 'aon', label: 'aon (one, any)', res: function (n) { var o = GA().lenite(n, { noDental: true }); return mut('aon', o, n, 'After aon the noun is lenited (séimhiú), but d, t and s stay as they are.'); } },
    { id: 'dha', label: 'dhá (two)', res: function (n) { return mut('dhá', GA().lenite(n), n, 'After dhá the noun is lenited (séimhiú) and stays singular.'); } },
    { id: 'tri', label: 'trí (three)', cons: 1, res: function (n) { return mut('trí', GA().lenite(n), n, 'After trí the noun is lenited (séimhiú).'); } },
    { id: 'ceithre', label: 'ceithre (four)', cons: 1, res: function (n) { return mut('ceithre', GA().lenite(n), n, 'After ceithre the noun is lenited (séimhiú).'); } },
    { id: 'cuig', label: 'cúig (five)', cons: 1, res: function (n) { return mut('cúig', GA().lenite(n), n, 'After cúig the noun is lenited (séimhiú).'); } },
    { id: 'se', label: 'sé (six)', cons: 1, res: function (n) { return mut('sé', GA().lenite(n), n, 'After sé the noun is lenited (séimhiú).'); } },
    { id: 'seacht', label: 'seacht (seven)', res: function (n) { return mut('seacht', GA().eclipse(n), n, 'After seacht the noun is eclipsed (urú), and so after ocht, naoi and deich.'); } },
    { id: 'ocht', label: 'ocht (eight)', res: function (n) { return mut('ocht', GA().eclipse(n), n, 'After ocht the noun is eclipsed (urú).'); } },
    { id: 'naoi', label: 'naoi (nine)', res: function (n) { return mut('naoi', GA().eclipse(n), n, 'After naoi the noun is eclipsed (urú).'); } },
    { id: 'deich', label: 'deich (ten)', res: function (n) { return mut('deich', GA().eclipse(n), n, 'After deich the noun is eclipsed (urú).'); } }
  ];
  function mut(pre, o, n, rule) { return { text: pre + ' ' + o, rule: o === n ? rule + ' Here nothing changes: this letter does not take it.' : rule }; }
  function afterPrepAn(p, n, g) {
    if (g === 'f') { var t = GA().tsPrefix(n); if (t !== n) return { text: p + ' ' + t, rule: 'After ' + p + ', a feminine noun that starts with s before a vowel, l, n or r takes t: ' + p + ' tsráid.' }; }
    var l = lower(n), o = ('dt'.indexOf(l) >= 0 && n.charAt(1) !== 'h') ? n : GA().eclipse(n, { noVowel: true });
    return { text: p + ' ' + o, rule: o !== n ? 'After ' + p + ' the noun is eclipsed (urú): ' + p + ' mbord. A vowel does not change.' : 'After ' + p + ' the noun is eclipsed (urú), but d and t stay as they are after the article, and a vowel does not change.' };
  }

  function mutations(host) {
    return R.ready().then(function () {
      var W = (window.GA_WORDS || []).filter(function (w) { return w.pos === 'n' && (w.g === 'm' || w.g === 'f') && !/[ -]/.test(w.ga); });
      var by = {}; W.forEach(function (w) { if (!by[w.ga]) by[w.ga] = w; });
      var pool = W.filter(function (w) { return w.r < 900; }), mode = 'try', noun = by['bean'] ? 'bean' : pool[0].ga, ctxId = 'an', gender = (by[noun] || {}).g || 'm';
      var bar = D.el('div', 'kit'), body = D.el('div'); host.appendChild(bar); host.appendChild(body);
      bar.appendChild(R.seg([['try', 'Work it out'], ['quiz', 'Quiz me']], mode, function (v) { mode = v; draw(); }));
      function ctxOf(id) { return CTX.filter(function (c) { return c.id === id; })[0]; }
      function draw() { D.clear(body); (mode === 'try' ? tryIt : quiz)(); }
      function tryIt() {
        var s = R.section(body, null, 'Type a noun in its basic form, choose what comes before it, and see what happens to its first letter and why.');
        var row = D.el('div', 'kit'), inp = D.input({ label: 'Noun' }); inp.value = noun; var lab = D.el('label', 'sel'); lab.appendChild(D.el('span', 'small muted', 'Noun')); lab.appendChild(inp); row.appendChild(lab);
        var gsel = R.select('Gender', [['m', 'masculine'], ['f', 'feminine']], gender, function (v) { gender = v; out(); });
        row.appendChild(gsel);
        row.appendChild(R.select('What comes before', CTX.map(function (c) { return [c.id, c.label]; }), ctxId, function (v) { ctxId = v; out(); }));
        row.appendChild(D.btn('Another noun', 'btn', function () { var w = R.pick(pool); noun = w.ga; gender = w.g; inp.value = noun; gsel.querySelector('select').value = gender; out(); }));
        s.appendChild(row);
        var res = D.el('div', 'rbox'); s.appendChild(res);
        inp.addEventListener('input', function () { noun = inp.value.trim(); if (by[noun]) { gender = by[noun].g; gsel.querySelector('select').value = gender; } out(); });
        function out() {
          D.clear(res); if (!noun) { res.appendChild(D.el('p', 'muted', 'Type a noun.')); return; }
          var c = ctxOf(ctxId), w = by[noun];
          if (c.cons && vowel(noun)) { res.appendChild(D.el('p', 'muted', 'This room does not cover nouns that start with a vowel after ' + c.label.split(' ')[0] + '. Try a consonant, or another number.')); return; }
          var r = c.res(noun, gender), line = D.el('p', 'big tx'); line.lang = 'ga'; line.innerHTML = '<span class="muted">' + D.esc(c.label.split(' (')[0]) + ' + ' + D.esc(noun) + '</span> &rarr; <b>' + D.esc(r.text) + '</b>';
          res.appendChild(line);
          res.appendChild(D.el('p', null, r.rule));
          res.appendChild(D.el('p', 'small muted', (w ? noun + ' means ' + w.en + '. ' : '') + 'Gender used: ' + (gender === 'f' ? 'feminine' : 'masculine') + (c.id === 'an' || c.id === 'aran' || c.id === 'leisan' ? ', and it matters here.' : ', and it does not matter here.')));
        }
        out();
      }
      function quiz() {
        var s = R.section(body, null, 'Work out the first letter and write the whole phrase, then check.');
        var w, c, r, tries = 0;
        do { w = R.pick(pool); c = R.pick(CTX); tries++; } while (c.cons && vowel(w.ga) && tries < 40);
        r = c.res(w.ga, w.g);
        var bx = D.el('div', 'rbox');
        bx.appendChild(D.html('p', 'big tx', '<span class="muted">' + D.esc(c.label.split(' (')[0]) + '</span> + ' + D.esc(w.ga) + ' <span class="small muted">(' + D.esc(w.en) + ', ' + (w.g === 'f' ? 'feminine' : 'masculine') + ')</span>'));
        var inp = D.input({ label: 'Your phrase' }); bx.appendChild(inp); var fb = D.el('div', 'fb'); bx.appendChild(fb);
        var rw = D.el('div', 'row');
        function chk() { var g = D.grade(inp.value, { x: r.text }); inp.className = 'field ' + (g.ok ? 'good' : 'bad'); fb.className = 'fb ' + (g.ok ? 'good' : 'bad'); fb.textContent = g.ok ? (g.near ? g.note : 'Right. ' + r.rule) : 'Not yet.'; }
        rw.appendChild(D.btn('Check', 'btn primary', chk));
        rw.appendChild(D.btn('Show the answer', 'btn ghost', function () { fb.className = 'fb'; fb.textContent = r.text + '. ' + r.rule; }));
        rw.appendChild(D.btn('Next', 'btn', draw)); inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') chk(); });
        bx.appendChild(rw); s.appendChild(bx);
      }
      draw();
    });
  }

  /* ---- Copula or tá ---- */
  var TAGS = [['', 'All kinds'], ['is', 'Is, for what someone or something is'], ['ta', 'Tá, for how someone is'], ['ea', 'Questions with an and is'], ['ba', 'Ba mhaith le: would like'], ['mo', 'Tá with i mo, i do, ina']];
  function copula(host) {
    return D.script('../../gaeilge/data/gaps-tais.js').then(function () {
      var B = (window.GA_BANK || []).filter(function (b) { return b.k === 'tais'; }), tag = '', set = [];
      var bar = D.el('div', 'kit'), body = D.el('div'); host.appendChild(bar); host.appendChild(body);
      bar.appendChild(R.select('Show', TAGS, tag, function (v) { tag = v; deal(); }));
      bar.appendChild(D.btn('New set', 'btn', function () { deal(); }));
      function deal() { var L = B.filter(function (b) { return !tag || b.t === tag; }); set = R.shuffle(L).slice(0, 6); draw(); }
      function draw() {
        D.clear(body);
        var s = R.section(body, null, 'Decide which word fills the gap, then see why. Is joins two things (a noun is a noun). Tá tells how someone is, where, or what they are doing.');
        set.forEach(function (b) {
          var card = D.el('div', 'sortcard'), q = D.el('p', 'big tx'); q.lang = 'ga'; q.innerHTML = D.esc(b.q).replace('___', '<mark>___</mark>'); card.appendChild(q); card.appendChild(D.el('p', 'tr', b.e));
          var o = D.el('div', 'opts'), fb = D.el('div', 'fb'), done = false;
          R.shuffle(b.o).forEach(function (x) {
            var btn = D.btn(x, 'opt'); btn.lang = 'ga'; btn.addEventListener('click', function () {
              if (done) return; done = true; var ok = x === b.a; btn.setAttribute('aria-pressed', 'true');
              q.innerHTML = D.esc(b.q).replace('___', '<mark>' + D.esc(b.a) + '</mark>');
              fb.className = 'fb ' + (ok ? 'good' : 'bad'); fb.textContent = (ok ? 'Right. ' : 'The answer is ' + b.a + '. ') + (b.w || '');
            }); o.appendChild(btn);
          });
          var show = D.btn('Show', 'btn ghost', function () { if (done) return; done = true; q.innerHTML = D.esc(b.q).replace('___', '<mark>' + D.esc(b.a) + '</mark>'); fb.className = 'fb'; fb.textContent = b.w || ''; });
          o.appendChild(show); card.appendChild(o); card.appendChild(fb); s.appendChild(card);
        });
      }
      deal();
    });
  }

  /* ---- Sounds ---- */
  var SOUNDS = [
    ['b', 'bád', 'boat', 'beag', 'small'], ['c', 'cat', 'cat', 'ceann', 'head'], ['d', 'doras', 'door', 'deas', 'nice, right'], ['f', 'fada', 'long', 'fear', 'man'],
    ['g', 'gort', 'field', 'geal', 'bright'], ['l', 'lá', 'day', 'leabhar', 'book'], ['m', 'mála', 'bag', 'milis', 'sweet'], ['n', 'nua', 'new', 'neart', 'strength'],
    ['p', 'páipéar', 'paper', 'pian', 'pain'], ['r', 'rud', 'thing', 'rí', 'king'], ['s', 'súil', 'eye', 'sí', 'she'], ['t', 'tá', 'is', 'tír', 'country']
  ];
  function sounds(host) {
    var s = R.section(host, null, 'Every Irish consonant has two sounds. A broad consonant sits next to a, o, u (or á, ó, ú). A slender one sits next to e, i (or é, í). The spelling rule is caol le caol agus leathan le leathan: slender with slender and broad with broad, so the vowels on either side of a consonant must match.');
    var b = D.el('div', 'rbox');
    b.appendChild(D.html('p', null, '<b>Broad</b>: the back of the tongue is raised a little, as in the l of English "full" or "wall". <b>Slender</b>: the middle of the tongue rises towards the roof of the mouth, with a faint y after it, as in the l of "million" or the n of "onion".'));
    b.appendChild(D.el('p', 'small muted', 'This is a guide to what to listen for, not a full account. The sounds vary a little from one part of the country to another.'));
    s.appendChild(b);
    var tb = R.table({ head: ['Consonant', 'Broad', 'Meaning', 'Slender', 'Meaning'], rows: SOUNDS.map(function (r) { return { label: r[0], cells: [{ x: r[1], html: D.esc(r[1]).replace(/^(.)/, '<mark class="hl">$1</mark>') }, { x: r[2], html: '<span class="tr">' + D.esc(r[2]) + '</span>' }, { x: r[3], html: D.esc(r[3]).replace(/^(.)/, '<mark class="hl">$1</mark>') }, { x: r[4], html: '<span class="tr">' + D.esc(r[4]) + '</span>' }] }; }) });
    s.appendChild(tb.node);
    s.appendChild(D.el('p', 'small muted', 'Marked: the consonant in question. The vowels next to it decide whether it is broad or slender.'));
    return Promise.resolve();
  }

  D.rooms = [
    { id: 'mutations', title: 'Mutations', blurb: 'Type a noun, choose what goes before it, and see the first letter change and why. Or let it quiz you.', render: mutations },
    { id: 'tais', title: 'Copula or tá', blurb: 'Is or tá? Pick the word for the gap, then read why.', render: copula },
    { id: 'sounds', title: 'Sounds', blurb: 'Broad and slender consonants, with a word of each kind to say aloud.', render: sounds }
  ];
})();
