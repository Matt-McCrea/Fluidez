/* DESK Irish practice rooms. Noun forms and copula sentences: data-rooms.js (tools/ga/build-rooms.js). */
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
          if (/\s/.test(noun)) { var lead = noun.replace(/\s+\S+$/, ''); res.appendChild(D.el('p', 'muted', 'Type the noun on its own and leave out \u201C' + lead + '\u201D: the room puts what comes before it from the list.')); return; }
          var c = ctxOf(ctxId), w = by[noun];
          if (c.cons && vowel(noun)) { res.appendChild(D.el('p', 'muted', 'This room does not cover nouns that start with a vowel after ' + c.label.split(' ')[0] + '. Try a consonant, or another number.')); return; }
          var r = c.res(noun, gender), line = D.el('p', 'big tx'); line.lang = 'ga'; line.innerHTML = '<span class="muted">' + D.esc(c.label) + ' + ' + D.esc(noun) + '</span> &rarr; <b>' + D.esc(r.text) + '</b>';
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
        bx.appendChild(D.html('p', 'big tx', '<span class="muted">' + D.esc(c.label) + '</span> + ' + D.esc(w.ga) + ' <span class="small muted">(' + D.esc(w.en) + ', ' + (w.g === 'f' ? 'feminine' : 'masculine') + ')</span>'));
        var inp = D.input({ label: 'Your phrase' }); bx.appendChild(inp); var fb = D.el('div', 'fb'); bx.appendChild(fb);
        var rw = D.el('div', 'row');
        var miss = 0;
        function chk() { var g = D.grade(inp.value, { x: r.text }); if (!g.ok) miss++; inp.className = 'field ' + (g.ok ? 'good' : 'bad'); fb.className = 'fb ' + (g.ok ? 'good' : 'bad'); fb.textContent = g.ok ? (g.near ? g.note : 'Right. ' + r.rule) : miss < 2 ? 'Not yet. Try once more.' : 'Not yet. ' + r.rule; }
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

  /* ==== shared by the rooms below ==== */
  var esc = D.esc;
  function lenNoDental(w) { return GA().lenite(w, { noDental: true }); }
  function low(w) { return w.charAt(0).toLowerCase(); }
  function cap1(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
  /* a changed word with what changed marked: the letters put in front, and the part of the ending that differs from base */
  function mark(word, plain, base) {
    var on = [], i, a = 0, b = 0, p = plain, out = '', h = false, pre = '';
    if (base && base !== p) {
      while (a < p.length && a < base.length && p[a] === base[a]) a++;
      while (b < p.length - a && b < base.length - a && p[p.length - 1 - b] === base[base.length - 1 - b]) b++;
    } else a = p.length;
    for (i = 0; i < p.length; i++) on[i] = i >= a && i < p.length - b;
    if (word !== p) { if (word.slice(-p.length) === p) pre = word.slice(0, word.length - p.length); else if (word.charAt(1).toLowerCase() === 'h' && word.charAt(0) + word.slice(2) === p) h = true; else return R.hl(word, base || p); }
    if (pre) out += '<mark class="hl">' + esc(pre) + '</mark>';
    for (i = 0; i < p.length; i++) { out += on[i] ? '<mark class="hl">' + esc(p[i]) + '</mark>' : esc(p[i]); if (i === 0 && h) out += '<mark class="hl">h</mark>'; }
    return out.replace(/<\/mark><mark class="hl">/g, '');
  }
  function table(head, rows) {   // rows: arrays of html; the first cell is a heading
    var w = D.el('div', 'rtab'), t = D.el('table', 't rt'), tr = D.el('tr'); head.forEach(function (h) { tr.appendChild(D.el('th', null, h)); }); t.appendChild(tr);
    rows.forEach(function (r) { var q = D.el('tr'); r.forEach(function (c, i) { q.appendChild(D.html(i ? 'td' : 'th', i ? '' : 'rl', c)); }); t.appendChild(q); });
    w.appendChild(t); return w;
  }
  function tx(html) { return '<span class="tx" lang="ga">' + html + '</span>'; }
  function en(s) { return '<span class="small muted">' + s + '</span>'; }
  function credit(host, words) { host.appendChild(D.html('p', 'small muted roomfoot', (words || 'Noun forms') + ': BuNaMo, © 2017 Foras na Gaeilge, under the <a href="https://opendatacommons.org/licenses/odbl/1-0/" rel="noopener" target="_blank">Open Database License</a>. Grammar: An Caighdeán Oifigiúil 2017.')); }
  /* rows to write, then check or show. items: { q: html, x, alts, why } */
  function drill(host, items, again) {
    var list = D.el('div', 'drill'), us = [];
    items.forEach(function (it, i) {
      var r = D.el('div', 'drow'), inp = D.input({ label: 'Your answer' }), fb = D.el('div', 'fb'); r.appendChild(D.html('div', 'dq', it.q)); var c = D.el('div'); c.appendChild(inp); c.appendChild(fb); r.appendChild(c); list.appendChild(r);
      us.push({ it: it, inp: inp, fb: fb });
      inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); chk(us[i]); if (us[i + 1]) us[i + 1].inp.focus(); } });
    });
    function set(u, cls, text) { u.inp.className = 'field' + (cls ? ' ' + cls : ''); u.fb.className = 'fb ' + cls; u.fb.textContent = text; }
    function chk(u) {
      if (!u.inp.value.trim()) { set(u, '', ''); return; }
      var g = D.grade(u.inp.value, { x: u.it.x, alts: u.it.alts });
      set(u, g.ok ? 'good' : 'bad', g.ok ? (g.near ? g.note : 'Right. ' + (u.it.why || '')) : 'Not yet.');
    }
    function show(u) { var g = u.inp.value.trim() && D.grade(u.inp.value, { x: u.it.x, alts: u.it.alts }); if (g && g.ok && !g.near) { chk(u); return; } set(u, '', ''); u.fb.innerHTML = tx('<b>' + esc(u.it.x) + '</b>') + (u.it.alts && u.it.alts.length ? ' ' + en('also ' + u.it.alts.map(function (a) { return tx(esc(a)); }).join(', ')) : '') + (/[.?!]$/.test(u.it.x) ? ' ' : '. ') + esc(u.it.why || ''); }
    var row = D.el('div', 'row');
    row.appendChild(D.btn('Check', 'btn primary', function () { us.forEach(chk); })); row.appendChild(D.btn('Show answers', 'btn ghost', function () { us.forEach(show); })); if (again) row.appendChild(D.btn('New set', 'btn', again));
    host.appendChild(list); host.appendChild(row);
  }

  /* ==== the nouns: data-rooms.js, read once ==== */
  var NOUNS = null, BYN = null;
  function nouns() {
    if (NOUNS) return Promise.resolve(NOUNS);
    return D.script('data-rooms.js').then(function () { return readNouns(); });
  }
  function readNouns() {
    BYN = Object.create(null);
    NOUNS = window.GA_ROOMS.nouns.split('\n').map(function (l, i) { var p = l.split('|'), n = { ga: p[0], en: p[1], g: p[2], gs: p[3], np: p[4], gp: p[5], st: p[6], d: +p[7], p: p[8] === '1', i: i }; if (!n.d) n.d = guessD(n); BYN[n.ga] = n; return n; });
    return NOUNS;
  }
  /* BuNaMo gives newer words no declension number: the ending tells */
  function guessD(n) {
    var a = n.ga, b = n.gs; if (a === b) return 4; if (n.g === 'm' && /ú$/.test(a) && /ithe$/.test(b) || /adh$|eadh$/.test(a) && /[tf]h?[ae]$/.test(b)) return 6;
    if (/ach$/.test(a) && /igh$/.test(b) || n.g === 'm' && b === a.replace(/(.)$/, 'i$1')) return 1; if (/(óir|éir)$/.test(a) && /a$/.test(b) || b === a + 'a') return 3; if (n.g === 'f' && (b === a + 'e' || b === a.replace(/(.)$/, 'i$1e'))) return 2;
    if (/(ath|áth)air$/.test(a)) return 5; return 0;
  }
  function findNoun(q) { q = q.trim(); return BYN[q] || BYN[q.toLowerCase()] || BYN[cap1(q)] || BYN[GA().demutate(q)] || null; }
  /* what a learner may have meant: without long marks, by its start, or by the English */
  function guess(q) {
    q = q.trim(); if (!q) return []; var b = GA().bare(q), e = q.toLowerCase();
    var L = NOUNS.filter(function (n) { return GA().bare(n.ga) === b; }).concat(NOUNS.filter(function (n) { return n.en.toLowerCase() === e || n.en.toLowerCase().split(/[ ,]+/).indexOf(e) >= 0; }), b.length > 2 ? NOUNS.filter(function (n) { return GA().bare(n.ga).indexOf(b) === 0; }) : []);
    return L.filter(function (n, i) { return L.indexOf(n) === i; }).slice(0, 8);
  }
  /* a box to choose a noun: typing, suggestions, another at random. onPick(noun) */
  function nounBox(label, start, pool, onPick, filter) {
    var w = D.el('div', 'nounbox'), row = D.el('div', 'kit'), lab = D.el('label', 'sel'), inp = D.input({ label: label, value: start.ga }), sug = D.el('div', 'opts'); lab.appendChild(D.el('span', 'small muted', label)); lab.appendChild(inp); row.appendChild(lab);
    row.appendChild(D.btn('Another noun', 'btn', function () { var n = R.pick(pool); inp.value = n.ga; D.clear(sug); onPick(n); }));
    inp.addEventListener('input', function () {
      D.clear(sug); var n = findNoun(inp.value); if (n && filter && !filter(n)) n = null; onPick(n);
      var G = guess(inp.value).filter(function (g) { return g !== n && (!filter || filter(g)); });
      if (!n || G.some(function (g) { return GA().bare(g.ga) === GA().bare(inp.value); })) G.forEach(function (g) { var b = D.btn('', 'opt small', function () { inp.value = g.ga; D.clear(sug); onPick(g); }); b.innerHTML = tx(esc(g.ga)) + ' ' + en(esc(g.en)); sug.appendChild(b); });
      if (!n && !G.length && inp.value.trim()) sug.appendChild(D.el('p', 'small muted', 'That noun is not in the course’s list. Write the basic form, or its English.'));
    });
    /* Enter takes what is written, or else the first match (an English word too) */
    inp.addEventListener('keydown', function (e) {
      if (e.key !== 'Enter') return; e.preventDefault(); var n = findNoun(inp.value); if (n && filter && !filter(n)) n = null;
      var g = n || guess(inp.value).filter(function (x) { return !filter || filter(x); })[0]; if (g) { inp.value = g.ga; D.clear(sug); onPick(g); }
    });
    w.appendChild(row); w.appendChild(sug); return w;
  }
  function everyday(n) { return n.i < 900 && !/^[A-ZÁÉÍÓÚ]/.test(n.ga); }

  /* ==== the forms of a noun. Each: { pre, word, plain, base, why } ==== */
  function nForms(n) {
    var f = n.g === 'f', v = vowel(n.ga), o = {}, w, A = GA();
    w = f ? (A.tsPrefix(n.ga) !== n.ga ? A.tsPrefix(n.ga) : lenNoDental(n.ga)) : v ? A.tPrefix(n.ga) : n.ga;
    o.an = { pre: 'an', word: w, plain: n.ga, base: n.ga, why: f ? (/^t/.test(w) && w !== n.ga && A.tsPrefix(n.ga) === w ? 'Feminine: s before a vowel, l, n or r takes t.' : w !== n.ga ? 'Feminine: séimhiú after an.' : v ? 'Feminine: a vowel does not change.' : /^[dt]/i.test(n.ga) ? 'Feminine: séimhiú, but not on d or t.' : 'Feminine: séimhiú, but this letter does not show it.') : v ? 'Masculine: t before a vowel.' : 'Masculine: no change.' };
    w = f && A.tsPrefix(n.ga) !== n.ga ? A.tsPrefix(n.ga) : /^[dt]/i.test(n.ga) ? n.ga : A.eclipse(n.ga, { noVowel: true });
    o.ar = { pre: 'ar an', word: w, plain: n.ga, base: n.ga, alt: !v && !/^[dts]/i.test(n.ga) ? ['ar an ' + lenNoDental(n.ga)] : [], why: f && A.tsPrefix(n.ga) === w && w !== n.ga ? 'Feminine: s takes t, as after an.' : w !== n.ga ? 'Urú after ar an, ag an, as an, leis an, chuig an, roimh an, thar an, faoin, ón.' : /^[dt]/i.test(n.ga) ? 'Urú, but not on d or t.' : v ? 'A vowel does not change here.' : 'Urú does not show on this letter.' };
    w = f && A.tsPrefix(n.ga) !== n.ga ? A.tsPrefix(n.ga) : lenNoDental(n.ga);
    o.don = { pre: 'don', word: w, plain: n.ga, base: n.ga, why: f && A.tsPrefix(n.ga) === w && w !== n.ga ? 'Feminine: s takes t.' : w !== n.ga ? 'Séimhiú after don, den and sa.' : /^[dts]/i.test(n.ga) ? 'Séimhiú after don, den and sa, but not on d, t or s.' : 'Séimhiú after don, den and sa does not show on this letter.' };
    o.gs = { pre: '', word: n.gs, plain: n.gs, base: n.ga, why: gsWhy(n) };
    w = f ? A.hPrefix(n.gs) : A.tsPrefix(n.gs) !== n.gs ? A.tsPrefix(n.gs) : lenNoDental(n.gs);
    o.of = { pre: f ? 'na' : 'an', word: w, plain: n.gs, base: n.ga, why: f ? 'Feminine: na' + (w !== n.gs ? ', with h before a vowel.' : ', and the first letter does not change.') : 'Masculine: an' + (/^ts/i.test(w) && w !== n.gs ? ', and s takes t.' : w !== n.gs ? ' and séimhiú.' : vowel(n.gs) ? '. A vowel does not change: no t here.' : /^[dt]/i.test(n.gs) ? ' and séimhiú, but not on d or t.' : ' and séimhiú, which this letter does not show.') };
    if (n.np) {
      o.pl = { pre: '', word: n.np, plain: n.np, base: n.ga, why: 'One of them is ' + n.ga + '.' };
      w = A.hPrefix(n.np); o.na = { pre: 'na', word: w, plain: n.np, base: n.ga, why: w !== n.np ? 'Plural: na, with h before a vowel.' : 'Plural: na, and no change.' };
      w = A.eclipse(n.gp); o.ofpl = { pre: 'na', word: w, plain: n.gp, base: n.ga, why: 'Na and urú' + (w === n.gp ? ' (not shown on this letter)' : '') + '. ' + (n.st === 'w' ? (n.gp === n.ga ? 'A weak plural: the word goes back to its basic form.' : 'A weak plural: its genitive is ' + n.gp + '.') : 'A strong plural: the word is the same as the plural.') };
    }
    Object.keys(o).forEach(function (k) { var x = o[k]; x.text = (x.pre ? x.pre + ' ' : '') + x.word; x.html = (x.pre ? (k === 'of' && n.g === 'f' ? '<mark class="hl">na</mark> ' : esc(x.pre) + ' ') : '') + mark(x.word, x.plain, x.base); });
    return o;
  }
  function gsWhy(n) {
    var a = n.ga, b = n.gs;
    if (a === b) return n.d === 4 ? 'No change: nouns that end in a vowel or -ín usually stay as they are.' : 'The word itself does not change.';
    if (n.d === 1) return /each$/.test(a) && /igh$/.test(b) ? '-each becomes -igh.' : /ach$/.test(a) && /aigh$/.test(b) ? '-ach becomes -aigh.' : 'The last consonant becomes slender: ' + a + ', ' + b + '.';
    if (n.d === 2) return /each$/.test(a) && /í$/.test(b) ? '-each becomes -í.' : /ach$/.test(a) && /aí$/.test(b) ? '-ach becomes -aí.' : /e$/.test(b) ? 'The last consonant is slender and e is added: ' + b + '.' : a + ' becomes ' + b + '.';
    if (n.d === 3) return /a$/.test(b) ? (/óra$/.test(b) ? '-óir becomes -óra.' : /éara$/.test(b) ? '-éir becomes -éara.' : 'The last consonant is broad and a is added: ' + b + '.') : a + ' becomes ' + b + '.';
    if (n.d === 6) return /ú$/.test(a) ? '-ú becomes ' + (/aithe$/.test(b) ? '-aithe.' : '-ithe.') : '-adh goes, and the ending is -' + b.slice(-(/th[ae]$/.test(b) ? 3 : 2)) + ': ' + b + '.';
    if (n.d === 5) return 'The ending is ' + (/ch$/.test(b) ? '-ach or -each' : /n$/.test(b) ? '-n or -an' : /d$/.test(b) ? '-d' : 'new') + ': ' + a + ', ' + b + '.';
    return 'Irregular: ' + a + ', ' + b + '.';
  }
  var FAMS = [
    ['m1', 'Masculine, broad ending', 'bád, an bháid', 'Masculine nouns that end in a broad consonant. In the genitive the last consonant becomes slender: bád, báid.', function (n) { return n.d === 1 && !/ach$/.test(n.ga); }],
    ['m1ach', 'Masculine in -ach, -each', 'bealach, an bhealaigh', '-ach becomes -aigh and -each becomes -igh in the genitive.', function (n) { return n.d === 1 && /ach$/.test(n.ga); }],
    ['f2', 'Feminine, add e', 'bróg, na bróige', 'Most feminine nouns that end in a consonant. The last consonant is slender and e is added: bróg, bróige. Words in -óg, -eog and -lann are all here.', function (n) { return n.d === 2 && !/ach$/.test(n.ga); }],
    ['f2ach', 'Feminine in -ach, -each', 'gealach, na gealaí', '-ach becomes -aí and -each becomes -í in the genitive.', function (n) { return n.d === 2 && /ach$/.test(n.ga); }],
    ['m3', 'People in -óir, -eoir, -éir', 'múinteoir, an mhúinteora', 'The ending becomes -óra, -eora or -éara. All masculine.', function (n) { return n.d === 3 && /(óir|eoir|éir|úir)$/.test(n.ga); }],
    ['f3', 'Feminine in -acht, -cht, -int', 'filíocht, na filíochta', 'Add a. Words for ideas in -acht and -íocht, and verbal nouns in -int and -áil that have a genitive in a.', function (n) { return n.d === 3 && n.g === 'f' && /(cht|int|áil|úil|irt)$/.test(n.ga); }],
    ['d3', 'Others that add a', 'am, an ama', 'The last consonant is broad and a is added: am, ama; rud, ruda; dath, datha.', function (n) { return n.d === 3 && !/(óir|eoir|éir|úir)$/.test(n.ga) && !(n.g === 'f' && /(cht|int|áil|úil|irt)$/.test(n.ga)); }],
    ['d4', 'No change: a vowel or -ín', 'siopa, an tsiopa', 'The word does not change. Only the article and the first letter do.', function (n) { return n.d === 4; }],
    ['d5', 'A new ending: -ach, -n, -d', 'cathair, na cathrach', 'Most are feminine, and end in -ir, -il, -in or a vowel: cathair, cathrach; comharsa, comharsan; cara, carad.', function (n) { return n.d === 5; }],
    ['vn', 'Verbal nouns in -ú and -adh', 'athrú, an athraithe', '-ú becomes -aithe or -ithe, and -adh becomes -ta, -te, -tha or -the: athrú, athraithe; moladh, molta; ceartú, ceartaithe.', function (n) { return n.d === 6; }],
    ['d0', 'Irregular', 'teach, an tí', 'A short list to learn one by one: teach, bean, lá, mí, deirfiúr and a few more.', function (n) { return n.d === 0; }]
  ];
  function ofPhrase(p) {   // [first, second, s|p, English] or [first, second, third, English]
    var plural = /\+$/.test(p[0]), a = BYN[p[0].replace('+', '')], b = BYN[p[1]], first = plural ? a.np : a.ga, s = p[2];
    if (s === 's' || s === 'p') { var f = nForms(b)[s === 's' ? 'of' : 'ofpl']; return { text: first + ' ' + f.text, html: esc(first) + ' ' + f.html, why: f.why + (s === 's' && b.gs !== b.ga ? ' ' + cap1(b.ga) + ' becomes ' + b.gs + '.' : ''), en: p[3], cue: first + ', ' + b.ga + (s === 'p' ? ' (plural)' : '') }; }
    var c = BYN[s], g = nForms(c).of, mid = GA().lenite(b.ga);
    return { text: first + ' ' + mid + ' ' + g.text, html: esc(first) + ' ' + mark(mid, b.ga, b.ga) + ' ' + g.html, why: 'Only the last noun is genitive. ' + cap1(b.ga) + ' stays as it is' + (mid !== b.ga ? ', with séimhiú.' : '; séimhiú does not show on it.') + ' ' + g.why, en: p[3], cue: first + ', ' + b.ga + ', ' + c.ga };
  }
  function genitive(host) {
    return Promise.all([R.ready(), nouns()]).then(function () {
      var pool = NOUNS.filter(everyday), mode = 'see', noun = BYN['bean'], fam = 'all', A1 = BYN['doras'], A2 = BYN['teach'], many = 's';
      var bar = D.el('div', 'kit'), body = D.el('div'); host.appendChild(bar); host.appendChild(body); credit(host);
      bar.appendChild(R.seg([['see', 'See a noun'], ['fill', 'Fill in a family'], ['of', 'Two nouns together']], mode, function (v) { mode = v; draw(); }));
      function draw() { D.clear(body); ({ see: see, fill: fill, of: of })[mode](); }
      function see() {
        var s = R.section(body, null, 'The genitive is the form for of: the colour of the house, dath an tí. Write a noun to see all its forms. What changes is marked.'), out = D.el('div');
        s.appendChild(nounBox('Noun, in Irish or English', noun, pool, function (n) { if (!n) { D.clear(out); return; } noun = n; show(); })); s.appendChild(out);
        function show() {
          D.clear(out); var f = nForms(noun), rows = [], fm = FAMS.filter(function (x) { return x[4](noun); })[0];
          out.appendChild(D.html('p', 'big', tx('<b>' + esc(noun.ga) + '</b>') + ' <span class="muted">' + esc(noun.en) + ', ' + (noun.g === 'f' ? 'feminine' : 'masculine') + '</span>'));
          [['an', 'the'], ['ar', 'on the'], ['don', 'to the'], ['gs', 'of (genitive)'], ['of', 'of the'], ['pl', 'plural'], ['na', 'the, plural'], ['ofpl', 'of the, plural']].forEach(function (k) { var x = f[k[0]]; if (x) rows.push([k[1], tx('<b>' + x.html + '</b>'), en(esc(x.why))]); });
          out.appendChild(table(['', noun.ga, 'Why'], rows));
          if (!noun.np) out.appendChild(D.el('p', 'small muted', 'This noun has no plural in the list.'));
          if (fm) { var p = D.el('p', 'small'); p.appendChild(document.createTextNode('Family: ' + fm[1] + ' (' + fm[2] + '). ')); p.appendChild(D.btn('Practise this family', 'btn small', function () { fam = fm[0]; mode = 'fill'; bar.querySelectorAll('.opt')[1].click(); })); out.appendChild(p); }
          out.appendChild(D.html('p', 'small muted', 'In the dative (ar an, don) this is the standard’s main system. <i lang="ga">Ar an fhear</i> and <i lang="ga">don bhfear</i> are allowed too.'));
        }
        show();
      }
      function fill() {
        var s = R.section(body, null, 'Choose a family, write the forms, then check. With the article every time.'), F = FAMS.filter(function (x) { return x[0] === fam; })[0], box = D.el('div');
        var kit = D.el('div', 'kit'); kit.appendChild(R.select('Family', [['all', 'A mix of all']].concat(FAMS.map(function (x) { return [x[0], x[1] + ': ' + x[2]]; })), fam, function (v) { fam = v; draw(); })); s.appendChild(kit);
        if (F) s.appendChild(D.el('p', null, F[3])); s.appendChild(box);
        function deal() {
          D.clear(box); var P = NOUNS.filter(function (n) { return (F ? F[4](n) : n.d !== 4 || Math.random() < 0.15) && !/^[A-ZÁÉÍÓÚ]/.test(n.ga) && n.np && !/^(fiche|caoga|seasca|beirt|triúr|céad|míle|milliún)$/.test(n.ga); }), near = P.filter(function (n) { return n.i < 1100; }), set = R.shuffle(near.length >= 8 ? near : P).slice(0, 5);
          var tb = R.table({ head: ['Noun', 'the', 'of the', 'the (plural)', 'of the (plural)'], rows: set.map(function (n) { var f = nForms(n); return { label: n.ga + ' (' + n.g + ', ' + n.en + ')', cells: ['an', 'of', 'na', 'ofpl'].map(function (k) { return { x: f[k].text, html: f[k].html, fill: true }; }) }; }) });
          tb.mode('fill'); box.appendChild(tb.node);
          var why = D.el('div'), r = D.el('div', 'row');
          r.appendChild(D.btn('Check', 'btn primary', function () { tb.check(); })); r.appendChild(D.btn('Show answers', 'btn ghost', function () { tb.reveal(); whys(); })); r.appendChild(D.btn('Why?', 'btn ghost', whys)); r.appendChild(D.btn('New set', 'btn', deal));
          box.appendChild(r); box.appendChild(why);
          function whys() { D.clear(why); why.appendChild(table(['', 'of the', 'of the, plural'], set.map(function (n) { var f = nForms(n); return [esc(n.ga), tx(f.of.html) + '<br>' + en(esc(f.gs.why + ' ' + f.of.why)), tx(f.ofpl.html) + '<br>' + en(esc(f.ofpl.why))]; }))); }
        }
        deal();
      }
      function of() {
        var s = R.section(body, 'Put two together', 'The first noun has no article: doras an tí, the door of the house. Only the second noun changes.'), out = D.el('div', 'rbox'), two = D.el('div', 'rows2');
        two.appendChild(nounBox('First noun', A1, pool, function (n) { A1 = n; show(); })); two.appendChild(nounBox('Of the', A2, pool, function (n) { A2 = n; show(); })); s.appendChild(two);
        s.appendChild(R.seg([['s', 'One'], ['p', 'Plural']], many, function (v) { many = v; show(); })); s.appendChild(out);
        function show() { D.clear(out); if (!A1 || !A2) { out.appendChild(D.el('p', 'muted', 'Choose both nouns.')); return; } if (many === 'p' && !A2.np) { out.appendChild(D.el('p', 'muted', A2.ga + ' has no plural in the list.')); return; } var r = ofPhrase([A1.ga, A2.ga, many, '']); out.appendChild(D.html('p', 'big', tx('<b>' + r.html + '</b>'))); out.appendChild(D.el('p', 'muted', A1.en + ' + of the ' + A2.en + (many === 'p' ? ' (plural)' : ''))); out.appendChild(D.el('p', null, r.why)); }
        show();
        var t = R.section(body, 'Now you', 'Write the phrase in Irish.'), kind = 's', kit = D.el('div', 'kit'), box = D.el('div');
        kit.appendChild(R.seg([['s', 'Of the, one'], ['p', 'Of the, plural'], ['3', 'Three nouns'], ['mix', 'A mix']], kind, function (v) { kind = v; deal(); })); t.appendChild(kit); t.appendChild(box);
        function deal() {
          D.clear(box); var P = window.GA_ROOMS.phrases.filter(function (p) { return kind === 'mix' || (kind === '3' ? p[2] !== 's' && p[2] !== 'p' : p[2] === kind); });
          drill(box, R.shuffle(P).slice(0, 6).map(function (p) { var r = ofPhrase(p); return { q: esc(cap1(r.en)) + '<br>' + en(tx(esc(r.cue))), x: r.text, why: r.why }; }), deal);
        }
        deal();
      }
      draw();
    });
  }

  /* ==== Is and its forms. The table of An Caighdeán Oifigiúil, chapter 7, as in the grammar book's page copula-forms ==== */
  /* id, label, English present, English past and would, [present, present vowel, past, past vowel], phone keys for present and past, complements */
  var COP = [
    ['st', 'Statement', 'is', 'was, would be', ['is', 'is', 'ba', 'b\''], 'is', 'ba', 'npafs'],
    ['ng', 'Not', 'is not', 'was not, would not be', ['ní', 'ní', 'níor', 'níorbh'], 'ni', 'nior', 'npafs'],
    ['q', 'Question', 'is it?', 'was it? would it be?', ['an', 'an', 'ar', 'arbh'], 'an', 'ar', 'npafs'],
    ['nq', 'Negative question', 'isn’t it?', 'wasn’t it? wouldn’t it be?', ['nach', 'nach', 'nár', 'nárbh'], 'nachq', 'narq', 'npafs'],
    ['th', 'That', 'that it is', 'that it was, would be', ['gur', 'gurb', 'gur', 'gurbh'], 'gur', 'gurp', 'npafs'],
    ['tn', 'That not', 'that it is not', 'that it was not, would not be', ['nach', 'nach', 'nár', 'nárbh'], 'nach', 'nar', 'npafs'],
    ['rel', 'Who, which', 'who is, which is', 'who was, which would be', ['is', 'is', 'ba', 'ab'], 'ris', 'rba', 'af'],
    ['rn', 'Who not, which not', 'who is not', 'who was not, would not be', ['nach', 'nach', 'nár', 'nárbh'], 'inach', '', 'af'],
    ['ind', 'Whose, of whom, to whom', 'whose ... is', 'whose ... was, would be', ['ar', 'arb', 'ar', 'arbh'], 'iar', 'iarp', 'naf'],
    ['if', 'If', 'if it is', 'if it were', ['más', 'más', 'dá mba', 'dá mb\''], 'mas', 'damba', 'npafs'],
    ['ifw', 'If it was (it may have been)', 'if it is', 'if it was', ['más', 'más', 'má ba', 'má b\''], 'mas', '', 'npafs'],
    ['un', 'If not', 'if it is not', 'if it was not, were not', ['mura', 'murab', 'murar', 'murarbh'], 'mura', 'murar', 'npafs'],
    ['si', 'Since', 'since it is', 'since it was', ['ós', 'ós', 'ó ba', 'ó b\''], 'os', '', 'npaf'],
    ['do', 'With de or do', 'to whom ... is', 'to whom ... was', ['dar', 'darb', 'dar', 'darbh'], 'dar', 'darp', 'af'],
    ['le', 'With le', 'with whom, by whom ... is', 'with whom ... was', ['lenar', 'lenarb', 'lenar', 'lenarbh'], 'lenar', 'lenarp', 'af'],
    ['in', 'With i', 'in which ... is', 'in which ... was', ['inar', 'inarb', 'inar', 'inarbh'], 'inar', 'inarp', 'af'],
    ['who', 'Who is he? Who is she?', 'who is', 'who was', ['cé', 'cé', '', 'cérbh'], '', 'cecop', 'p'],
    ['wh', 'Where from?', 'where is', 'where was', ['', 'cárb', '', 'cárbh'], 'carb', '', 's']
  ];
  var COMP = [['maith', 'good', 'a', 'a consonant: maith'], ['álainn', 'lovely', 'a', 'a vowel, an adjective: álainn'], ['fearr', 'better', 'f', 'f and a vowel: fearr'], ['dalta', 'a student', 'n', 'a noun: dalta'], ['altra', 'a nurse', 'n', 'a noun with a vowel: altra'], ['é', 'him, it', 'p', 'a pronoun: é'], ['as Gaillimh', 'from Galway', 's', 'a preposition: as Gaillimh']];
  function copForm(row, past, comp) {   // -> { text, html, why }
    var w = comp[0], k = comp[2], F = row[4], v = vowel(w), id = row[0], f, next = w, why, glue;
    if (past) {
      next = GA().lenite(w); var vf = v || /^f[aeiouáéíóú]/.test(w); f = F[vf ? 3 : 2]; why = vf ? (v ? 'Before a vowel.' : 'Before fh and a vowel: fearr becomes fhearr.') : 'Past and would: séimhiú after it.';
      if (/b'$/.test(f) && (k === 'p' || k === 's')) { f = F[2]; why = cap1(F[2]) + ' stays whole before é, í, iad and before a preposition.'; }
    } else {
      f = F[v ? 1 : 0]; why = v && F[0] !== F[1] ? 'Before ' + (k === 'p' ? 'é, í, iad' : id === 'th' ? 'an adjective with a vowel' : 'a vowel') + '.' : 'Present: no séimhiú after it.';
      if (id === 'th' && (k === 'n' || k === 's')) { f = F[0]; why = v ? 'Gur, not gurb, before a noun or a preposition, even with a vowel.' : why; }
      if ((id === 'ng' || id === 'who') && k === 'p') { next = 'h' + w; why = cap1(f) + ' puts h on é, í and iad.'; }
    }
    if (!f) return null;
    glue = /'$/.test(f) ? '' : ' ';
    return { form: f, text: f + glue + next, html: '<mark class="hl">' + esc(f) + '</mark>' + glue + mark(next, w, w), why: why };
  }
  function copExamples(row, past) { return (window.GA_ROOMS.cop[row[past ? 6 : 5]] || []); }
  function copSent(e) { var glue = /'$/.test(e[1]) ? '' : ' ', q = e[0].replace(/___\s*/, '@@'); return esc(q).replace('@@', '<mark class="hl">' + esc(/^(is|ba|b'|ní|níor|níorbh|an|ar|arbh|nach|nár|nárbh|más|mura|murab|murar|murarbh|ós|dá mba|dá mb'|cárb|cérbh)$/i.test(e[1]) && e[0].indexOf('___') === 0 ? cap1(e[1]) : e[1]) + '</mark>' + glue); }
  function copula2(host) {
    return Promise.all([R.ready(), nouns()]).then(function () {
      var mode = 'table', bar = D.el('div', 'kit'), body = D.el('div'); host.appendChild(bar); host.appendChild(body); credit(host, 'The sentences come from the phone’s games. Forms');
      bar.appendChild(R.seg([['table', 'The table'], ['build', 'Build one'], ['use', 'In sentences']], mode, function (v) { mode = v; draw(); }));
      function draw() { D.clear(body); ({ table: tab, build: build, use: use })[mode](); }
      function tab() {
        var s = R.section(body, null, 'Is has one set of forms for the present and one for the past and would. Each has a form before a consonant and one before a vowel (in the past also before fh and a vowel).');
        var L = COP.filter(function (r) { return r[0] !== 'ifw'; }), host2 = D.el('div');
        var tb = R.table({ head: ['', 'Present', 'Present, before a vowel', 'Past and would', 'Past and would, before a vowel or fh'], rows: L.map(function (r) { return { label: r[1], cells: r[4].map(function (x) { return x ? { x: x, html: esc(x), fill: true } : { x: '', html: '<span class="muted" lang="en">none</span>' }; }) }; }) });
        s.appendChild(R.tableTools(tb)); s.appendChild(tb.node); s.appendChild(host2);
        var ul = D.el('ul'); ['Past and would: séimhiú after the form, also on d, t and s: ba dhalta é, níor mhaith liom.', 'Present: no séimhiú: is maith liom, an dalta thú?', 'Ba stays whole before é, í, iad, ea and before a preposition: ba é Seán a bhí ann. Before other vowels, b\': b\'álainn an lá é.', 'Gurb goes before é, í, iad and adjectives. Before a noun or a preposition it is gur: gur altra í, gur as Gaillimh é.', 'Ní puts h on é, í, iad: ní hé.', 'If it was, about something that may have happened: má ba, má b\'. If it were, about something unreal: dá mba, dá mb\'.', 'Is has no future. She will be a teacher: beidh sí ina múinteoir.'].forEach(function (x) { ul.appendChild(D.el('li', null, x)); }); s.appendChild(ul);
        var a = D.el('a', 'small', 'In the grammar book: the copula, every form'); a.href = '#/grammar/copula-forms'; s.appendChild(a);
      }
      function build() {
        var s = R.section(body, null, 'Choose the meaning, the time and what comes next.'), id = 'st', past = '0', ci = '0', out = D.el('div'), kit = D.el('div', 'kit');
        kit.appendChild(R.select('Meaning', COP.filter(function (r) { return r[0] !== 'ifw'; }).map(function (r) { return [r[0], r[1]]; }), id, function (v) { id = v; show(); }));
        kit.appendChild(R.select('Time', [['0', 'present'], ['1', 'past, or would']], past, function (v) { past = v; show(); }));
        kit.appendChild(R.select('Next comes', COMP.map(function (c, i) { return [String(i), c[3]]; }), ci, function (v) { ci = v; show(); }));
        s.appendChild(kit); s.appendChild(out);
        function show() {
          D.clear(out); var row = COP.filter(function (r) { return r[0] === id; })[0], c = COMP[+ci], p = past === '1', box = D.el('div', 'rbox'); out.appendChild(box);
          var r = row[7].indexOf(c[2]) >= 0 ? copForm(row, p, c) : null;
          if (r) { box.appendChild(D.html('p', 'big', tx('<b>' + r.html + '</b>'))); box.appendChild(D.el('p', 'muted', row[p ? 3 : 2] + ' + ' + c[1])); box.appendChild(D.el('p', null, r.why)); }
          else box.appendChild(D.el('p', 'muted', 'That meaning does not go with ' + c[0] + '. Choose another word.'));
          if (id === 'if' && p) { var r2 = copForm(COP.filter(function (x) { return x[0] === 'ifw'; })[0], true, c); if (r2) box.appendChild(D.html('p', 'small', 'If it was, about something that may be so: ' + tx('<b>' + r2.html + '</b>'))); }
          var ex = copExamples(row, p); if (ex.length) { var ul = D.el('ul', 'sentbox'); ul.style.listStyle = 'none'; ul.style.padding = 0; ex.slice().sort(function (a, b) { var f = r ? r.form : ''; return (b[1].toLowerCase() === f ? 1 : 0) - (a[1].toLowerCase() === f ? 1 : 0); }).slice(0, 5).forEach(function (e) { ul.appendChild(D.html('li', null, tx(copSent(e)) + '<br>' + en(esc(e[2])))); }); out.appendChild(D.el('h3', null, 'In sentences')); out.appendChild(ul); }
        }
        show();
      }
      function use() {
        var s = R.section(body, null, 'Write the form of is that fills the gap. The English tells you the meaning and the time.'), box = D.el('div'), all = [];
        COP.forEach(function (r) { [5, 6].forEach(function (i) { if (r[i] && r[0] !== 'ifw') (window.GA_ROOMS.cop[r[i]] || []).forEach(function (e) { all.push([e, r, i === 6]); }); }); });
        s.appendChild(box);
        function deal() {
          D.clear(box); drill(box, R.shuffle(all).slice(0, 6).map(function (t) { var e = t[0], r = t[1]; return { q: tx(esc(e[0]).replace('___', '<mark>___</mark>')) + '<br>' + en(esc(e[2])), x: e[1], alts: [], why: r[1] + ', ' + (t[2] ? 'past or would' : 'present') + ': ' + e[1].toLowerCase() + '.' }; }), deal);
        }
        deal();
      }
      draw();
    });
  }

  /* ==== Counting. An Caighdeán Oifigiúil 2017, 9.3 and 9.4 ==== */
  var CARD = [null, 'aon', 'dhá', 'trí', 'ceithre', 'cúig', 'sé', 'seacht', 'ocht', 'naoi', 'deich'];
  var ALONE = [null, 'a haon', 'a dó', 'a trí', 'a ceathair', 'a cúig', 'a sé', 'a seacht', 'a hocht', 'a naoi', 'a deich'];
  var TENS = { 2: 'fiche', 3: 'tríocha', 4: 'daichead', 5: 'caoga', 6: 'seasca', 7: 'seachtó', 8: 'ochtó', 9: 'nócha' };
  var PEOPLE = [null, 'duine', 'beirt', 'triúr', 'ceathrar', 'cúigear', 'seisear', 'seachtar', 'ochtar', 'naonúr', 'deichniúr', null, 'dháréag'];
  var CPL = { bliain: 'bliana', seachtain: 'seachtaine', uair: 'uaire', ceann: 'cinn', pingin: 'pingine', troigh: 'troithe', trian: 'treana' };
  var XN = [{ ga: 'ceann', en: 'one (of things already named)', gp: 'ceann' }, { ga: 'uair', en: 'time (once, twice)' }, { ga: 'euro', en: 'euro', same: 1 }, { ga: 'cent', en: 'cent', same: 1 }];
  function alone(n) {   // counting with no noun
    if (n === 1000) return 'míle'; if (n >= 100) { var h = Math.floor(n / 100), r = n % 100, H = hund(h); return r ? H + ' ' + alone(r) : H; }
    if (n <= 10) return ALONE[n]; if (n < 20) return ALONE[n - 10] + (n === 12 ? ' dhéag' : ' déag');
    var u = n % 10, t = TENS[Math.floor(n / 10)]; return u ? t + ' ' + ALONE[u] : t;
  }
  function hund(h) { return h === 1 ? 'céad' : CARD[h] + ' ' + (h < 7 ? 'chéad' : 'gcéad'); }
  function core(u, N) {   // 1 to 19 before a noun, without the people's numbers
    var w = N.ga, b = u > 10 ? u - 10 : u, cp = CPL[w], x;
    if (N.same) x = (b === 1 ? (u === 11 ? 'aon ' : '') : CARD[b] + ' ') + w;
    else if (b === 1) x = u === 11 ? 'aon ' + lenNoDental(w) : w + ' amháin';
    else if (b === 2) x = 'dhá ' + GA().lenite(w);
    else if (b < 7) x = CARD[b] + ' ' + (cp ? GA().hPrefix(cp) : GA().lenite(w));
    else x = CARD[b] + ' ' + GA().eclipse(cp || w);
    if (u > 10) x += GA().isVowel(x.slice(-1)) && !(cp && b > 2) && !N.same ? ' dhéag' : ' déag';
    return x;
  }
  function one(N) { return N.same ? 'aon ' + N.ga : 'aon ' + lenNoDental(N.ga) + ' amháin'; }
  /* -> { main, also: [...], simple, trad, why } */
  function count(n, N) {
    var w = N.ga, o = { also: [], why: '' }, h = Math.floor(n / 100), r = n % 100, H = h && h < 10 ? hund(h) : '', t, u, T;
    if (n === 1000) { o.main = 'míle ' + w; o.why = 'After míle the noun is singular and does not change.'; return o; }
    if (!h && N.p && (n >= 2 && n <= 10 || n === 12)) { var g = n === 2 ? lenNoDental(N.gp) : N.gp; o.main = PEOPLE[n] + ' ' + g; o.why = 'People have their own numbers: ' + PEOPLE[n] + ', then the genitive plural' + (n === 2 ? ' with séimhiú (not on d, t, s).' : '.'); if (N.gp !== w) o.why += ' ' + cap1(w) + ': ' + N.gp + '.'; return o; }
    if (!h && n === 1) { o.main = N.same ? w : w + ' amháin'; if (!N.same) o.also = ['aon ' + lenNoDental(w) + ' amháin', 'aon ' + lenNoDental(w)]; else o.also = [w + ' amháin', 'aon ' + w + ' amháin']; o.why = N.same ? 'Euro and cent never change.' : 'One: the noun and amháin.'; return o; }
    if (!h && n < 20) { o.main = core(n, N); o.why = whyCore(n, N); return o; }
    u = r % 10; T = TENS[Math.floor(r / 10)];
    if (!h && !u) { o.main = T + ' ' + w; if (T === 'daichead') o.also = ['ceathracha ' + w]; o.why = 'After the tens the noun is singular and does not change.'; return o; }
    if (!h) {
      o.simple = T + ' ' + ALONE[u] + ' ' + w;
      if (!N.same) { o.trad = u === 1 ? w + ' is ' + T : core(u, N) + ' is ' + T; if (u === 1) o.also = [one(N) + ' is ' + T]; }
      o.main = N.same ? o.simple : o.trad; o.why = N.same ? 'Euro and cent never change.' : 'Traditional: ' + (u === 1 ? 'the noun, then is ' + T + '. ' : 'the small number and the noun, then is ' + T + '. ' + whyCore(u, N) + ' ') + 'Simple: ' + T + ' ' + ALONE[u] + ', and the noun does not change.'; return o;
    }
    if (!r) { o.main = H + ' ' + w; o.why = 'After céad the noun is singular and does not change.'; return o; }
    if (r < 20) { o.trad = H + ' is ' + (r === 1 ? one(N) : core(r, N)); o.simple = H + ' ' + alone(r) + ' ' + w; }
    else if (!u) { o.trad = H + ' is ' + T + ' ' + w; o.simple = H + ' ' + T + ' ' + w; }
    else { o.trad = H + ' ' + T + ' is ' + (u === 1 ? one(N) : core(u, N)); o.simple = H + ' ' + T + ' ' + ALONE[u] + ' ' + w; }
    if (N.same) o.trad = null;
    o.main = o.trad || o.simple;
    o.why = (o.trad ? 'Traditional: the hundreds' + (r >= 20 && u ? ' and the tens' : '') + ', is, then the rest with the noun. ' : 'Euro and cent never change. ') + 'Simple: the number as you count it, then the noun with no change.';
    return o;
  }
  function whyCore(n, N) {
    var b = n > 10 ? n - 10 : n, w = N.ga, cp = CPL[w], s = '';
    if (N.same) s = 'Euro and cent never change.';
    else if (cp && b > 2) s = cap1(w) + ' is ' + cp + ' after 3 to 10' + (b < 7 ? (vowel(cp) ? ', with h.' : ', no séimhiú.') : ', with urú where it can.');
    else if (b === 1) s = 'Aon: séimhiú, but not on d, t or s.';
    else if (b < 7) s = 'Two to six: séimhiú' + (GA().lenite(w) === w ? (vowel(w) ? ' (a vowel does not change)' : ' (this letter does not show it)') : '') + ', and the noun stays singular.';
    else s = 'Seven to ten: urú' + (GA().eclipse(w) === w ? ' (this letter does not show it)' : '') + ', and the noun stays singular.';
    if (n > 10) s += / dhéag$/.test(core(n, N)) ? ' Dhéag after a vowel.' : N.same ? '' : ' Déag after a consonant' + (cp && b > 2 ? ' and after these special plurals.' : '.');
    return s;
  }
  function counting(host) {
    return Promise.all([R.ready(), nouns()]).then(function () {
      var extra = Object.create(null); XN.forEach(function (x) { extra[x.ga] = x; });
      var things = ('bord cathaoir doras fuinneog seomra teach leabhar peann páipéar litir focal leathanach ceist scéal scoil rang oifig siopa banc óstán bialann eaglais páirc sráid bóthar cathair baile áit oileán cnoc abhainn crann bláth cat madra capall bó éan iasc úll oráiste ubh ceapaire cupán gloine buidéal pláta scian spúnóg císte bosca mála cóta léine geansaí bróg stoca hata lámh cos súil méar carr bus traein eitleán bád rothar ticéad eochair cluiche liathróid amhrán leaba fón pictiúr ríomhaire oíche lá mí nóiméad uimhir').split(' ').map(function (w) { return BYN[w]; }).filter(function (n) { return n && n.np; }), people = NOUNS.filter(function (n) { return n.p && n.np && n.ga !== 'duine' && n.i < 1500; });
      var special = ['bliain', 'seachtain', 'pingin', 'troigh'].map(function (x) { return BYN[x]; }).filter(Boolean).concat(XN);
      var mode = 'see', num = 7, noun = BYN['bliain'], bar = D.el('div', 'kit'), body = D.el('div'); host.appendChild(bar); host.appendChild(body); credit(host);
      bar.appendChild(R.seg([['see', 'See a number'], ['do', 'Practise']], mode, function (v) { mode = v; draw(); }));
      function draw() { D.clear(body); (mode === 'see' ? see : practise)(); }
      function see() {
        var s = R.section(body, null, 'After a number the noun stays singular, except after the numbers for people and in a few words such as bliain.'), out = D.el('div'), kit = D.el('div', 'kit'), lab = D.el('label', 'sel'), ni = document.createElement('input');
        ni.type = 'number'; ni.min = 1; ni.max = 1000; ni.value = num; ni.className = 'field'; lab.appendChild(D.el('span', 'small muted', 'Number')); lab.appendChild(ni); kit.appendChild(lab);
        kit.appendChild(D.btn('Another number', 'btn', function () { num = Math.random() < 0.5 ? 1 + Math.floor(Math.random() * 20) : 1 + Math.floor(Math.random() * 1000); ni.value = num; show(); }));
        s.appendChild(kit); ni.addEventListener('input', function () { var v = parseInt(ni.value, 10); if (v >= 1 && v <= 1000) { num = v; show(); } else { D.clear(out); out.appendChild(D.el('p', 'muted', 'Write a number from 1 to 1000.')); } });
        s.appendChild(nounBox('Noun, in Irish or English', noun, things.concat(people), function (n) { if (!n) { D.clear(out); return; } noun = n; show(); }));
        var q = D.el('div', 'opts'); q.appendChild(D.el('span', 'small muted', 'Often counted: ')); special.concat([BYN['lá'], BYN['duine'], BYN['bean'], BYN['cat']]).filter(Boolean).forEach(function (n) { var b = D.btn('', 'opt small', function () { noun = n; s.querySelector('.nounbox input').value = n.ga; show(); }); b.innerHTML = tx(esc(n.ga)) + ' ' + en(esc(n.en)); q.appendChild(b); }); s.appendChild(q);
        s.appendChild(out);
        function show() {
          D.clear(out); var N = noun.ga === 'ceann' ? extra.ceann : noun, c = count(num, N), b = D.el('div', 'rbox');
          b.appendChild(D.html('p', 'big', '<span class="muted">' + num + ' + ' + esc(N.ga) + '</span> ' + tx('<b>' + esc(c.main) + '</b>')));
          if (c.trad && c.simple) b.appendChild(table(['', ''], [['Traditional', tx(esc(c.trad))], ['Simple', tx(esc(c.simple))]]));
          if (c.also.length) b.appendChild(D.html('p', 'small', 'Also: ' + c.also.map(function (x) { return tx(esc(x)); }).join(', ')));
          b.appendChild(D.el('p', null, c.why)); if (c.trad && c.simple) b.appendChild(D.el('p', 'small muted', 'Both are standard.'));
          b.appendChild(D.html('p', 'small muted', 'Counting with no noun: ' + tx(esc(alone(num)))));
          out.appendChild(b);
          out.appendChild(table(['', N.ga], [1, 2, 3, 7, 10, 11, 12, 13, 18, 20, 21, 34, 100].map(function (k) { return [String(k), tx(esc(count(k, N).main))]; })));
        }
        show();
      }
      function practise() {
        var s = R.section(body, null, 'Write the number and the noun in words.'), kind = 'a', box = D.el('div'), kit = D.el('div', 'kit');
        kit.appendChild(R.select('Numbers', [['a', '1 to 10, things'], ['b', '11 to 19, things'], ['c', '20 to 99, things'], ['d', '100 to 1000, things'], ['p', 'People, 1 to 12'], ['y', 'Years, weeks, times, euro'], ['n', 'No noun, 1 to 1000']], kind, function (v) { kind = v; deal(); })); s.appendChild(kit); s.appendChild(box);
        function rnd(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
        function deal() {
          D.clear(box); var items = [], i, n, N;
          for (i = 0; i < 6; i++) {
            n = kind === 'a' ? rnd(1, 10) : kind === 'b' ? rnd(11, 19) : kind === 'c' ? rnd(20, 99) : kind === 'd' ? rnd(100, 1000) : kind === 'p' ? [1, 2, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12][rnd(0, 11)] : kind === 'y' ? (Math.random() < 0.7 ? rnd(2, 20) : rnd(21, 60)) : Math.random() < 0.5 ? rnd(11, 99) : rnd(100, 1000);
            if (kind === 'n') { items.push({ q: '<b>' + n + '</b>', x: alone(n), alts: alone(n).indexOf('daichead') >= 0 ? [alone(n).replace('daichead', 'ceathracha')] : [], why: '' }); continue; }
            N = R.pick(kind === 'p' ? people : kind === 'y' ? special : things); if (N.ga === 'ceann') N = extra.ceann;
            var c = count(n, N), alts = c.also.concat(c.trad || [], c.simple || []).filter(function (x) { return x !== c.main; });
            if (/daichead/.test(c.main)) alts = alts.concat([c.main].concat(alts).map(function (x) { return x.replace('daichead', 'ceathracha'); }));
            items.push({ q: '<b>' + n + '</b> ' + tx(esc(N.ga)) + ' ' + en(esc(N.en)), x: c.main, alts: alts.filter(function (x, j) { return alts.indexOf(x) === j; }), why: c.why });
          }
          drill(box, items, deal);
        }
        deal();
      }
      draw();
    });
  }

  /* ==== Verbs in sentences ==== */
  var PRON = { me: 'mé', tu: 'tú', se: 'sé', si: 'sí', muid: 'muid', sibh: 'sibh', siad: 'siad' }, PS = ['me', 'tu', 'se', 'si', 'muid', 'sibh', 'siad', 'saor'];
  var VT = [['lait', 'Present'], ['gnathlait', 'Usual present (bíonn)'], ['caite', 'Past'], ['fhaist', 'Future'], ['coinn', 'Would'], ['gnath', 'Used to']], ALLT = ['lait', 'gnathlait', 'caite', 'fhaist', 'coinn', 'gnath'];
  /* id, label, game particle for GA.formAfter, tenses, particle present, particle past, rule, only: one person and no pronoun */
  var PART = [
    ['', 'nothing: a statement', '', ALLT, '', '', 'A statement. In the past, would and used to: séimhiú, and d\' before a vowel or f.'],
    ['ní', 'ní: not', 'ní', ALLT, 'ní', 'níor', 'Ní and séimhiú. In the past níor and séimhiú.'],
    ['an', 'an: a question', 'an', ALLT, 'an', 'ar', 'An and urú (not on a vowel). In the past ar and séimhiú.'],
    ['nach', 'nach: isn’t? doesn’t? and that not', 'nach', ALLT, 'nach', 'nár', 'Nach and urú. In the past nár and séimhiú.'],
    ['go', 'go: that', 'go', ALLT, 'go', 'gur', 'Go and urú. In the past gur and séimhiú.'],
    ['má', 'má: if', 'má', ['lait', 'gnathlait', 'caite', 'gnath'], 'má', 'má', 'Má and séimhiú. Never with the future or would.'],
    ['dá', 'dá: if (unreal)', 'dá', ['coinn'], 'dá', 'dá', 'Dá and urú, always with would.'],
    ['mura', 'mura: if not', 'go', ['lait', 'gnathlait', 'caite', 'coinn'], 'mura', 'murar', 'Mura and urú. In the past murar and séimhiú.'],
    ['nuair', 'nuair a: when', 'a', ALLT, 'nuair a', 'nuair a', 'Nuair a and séimhiú.'],
    ['sula', 'sula: before', 'go', ['lait', 'caite', 'fhaist', 'coinn'], 'sula', 'sular', 'Sula and urú. In the past sular and séimhiú.'],
    ['a', 'a: who, which (direct)', 'a', ALLT, 'a', 'a', 'Direct a and séimhiú. The person before it does the action, or has it done to them.', 1],
    ['an-', 'nach: who not, which not', 'nach', ALLT, 'nach', 'nár', 'Nach and urú. In the past nár and séimhiú.', 1],
    ['ai', 'a: where, whose (indirect)', 'go', ALLT, 'a', 'ar', 'Indirect a and urú. In the past ar and séimhiú.'],
    ['cá', 'cá: where?', 'go', ALLT, 'cá', 'cár', 'Cá and urú. In the past cár and séimhiú.'],
    ['cathain', 'cathain a: when?', 'a', ALLT, 'cathain a', 'cathain a', 'Cathain a and séimhiú.'],
    ['cén fáth', 'cén fáth a: why?', 'go', ALLT, 'cén fáth a', 'cén fáth ar', 'Cén fáth takes the indirect a: urú. In the past ar and séimhiú.'],
    ['lena', 'lena: with whom, with which', 'go', ALLT, 'lena', 'lenar', 'Le and a: lena and urú. In the past lenar and séimhiú.'],
    ['ina', 'ina: in which', 'go', ALLT, 'ina', 'inar', 'I and a: ina and urú. In the past inar and séimhiú.'],
    ['ord', 'nothing: a command', '', ['ord'], '', '', 'The command. Tú and sibh forms are the ones you need.'],
    ['ná', 'ná: don’t', 'ná', ['ord'], 'ná', 'ná', 'Ná, and h before a vowel.']
  ];
  var FRAME = { go: 'Deir sí', ai: 'an áit', a: 'an duine', 'an-': 'an duine', lena: 'an duine', ina: 'an teach' };
  function vForm(v, pt, t, p) {   // -> { pre, verb, pron, text, plain, why } or null
    var A = GA(), P = PART.filter(function (x) { return x[0] === pt; })[0], s = A.slot(v, t, p); if (!s || P[3].indexOf(t) < 0) return null;
    if (P[7] && p !== 'se' && p !== 'saor') return null;
    var raw = v.f[t][p], syn = !!raw[2] || p === 'saor', bi = v.v === 'bí' && t === 'lait', irr = !!A.NI_PAST[v.v], past = t === 'caite' && !irr, pre = past ? P[5] : P[4], f;
    if (bi && pt === 'ní') { pre = ''; f = { muid: 'nílimid', saor: 'níltear' }[p] || 'níl'; }
    else if (bi && P[2] === 'a') { var ta = { muid: 'táimid', saor: 'táthar' }[p] || 'tá'; f = 'a' + ta; pre = pre.replace(/ ?a$/, ''); }
    else if (bi && pt === 'má') f = { muid: 'táimid', saor: 'táthar' }[p] || 'tá';
    else f = A.formAfter(P[2], v, t, p);
    if (f == null) return null;
    var pron = syn || P[7] ? '' : PRON[p], why = P[6];
    if (p === 'saor' && t === 'caite' && !/^(bí|feic|clois|téigh|tar|déan)$/.test(v.v)) why = 'The past of the someone form has no séimhiú and no d\'.' + (pre ? ' The particle is ' + pre + '.' : '');
    else if (bi && pt === 'ní') why = 'Ní and tá become one word: ' + f + '.';
    else if (bi && P[2] === 'a') why = 'A and tá are written as one word: ' + f + '.';
    else if (bi && pt === 'má') why = 'Má tá: no change on tá.';
    else if (v.v === 'abair' && pt) why = 'Abair takes no séimhiú: ' + f + '.';
    else if (irr && t === 'caite' && (P[2] === 'ní' || P[2] === 'go' || P[2] === 'an' || P[2] === 'nach')) why = 'Irregular past: ' + pre + ' and the dependent form, ' + f + '.';
    else if (s.dep !== s.ind && (P[2] === 'ní' || P[2] === 'go' || P[2] === 'an' || P[2] === 'nach' || P[2] === 'dá')) why = 'Irregular: the dependent form after ' + pre + ' is ' + f + '.';
    if (v.v === 'faigh' && pt === 'ní' && /^(caite|fhaist|coinn)$/.test(t)) why = 'Faigh has urú after ní: ní ' + f + '.';
    var alts = []; if (p === 'muid' && raw[2] || p === 'siad' && raw[2]) { var q = vForm(v, pt, t, 'se'); if (q) alts.push((q.pre ? q.pre + ' ' : '') + q.verb + ' ' + PRON[p]); }
    return { pre: pre, verb: f, pron: pron, text: (pre ? pre + ' ' : '') + f + (pron ? ' ' + pron : ''), plain: s.ind, dep: s.dep, why: why, alts: t === 'ord' ? [] : alts, frame: FRAME[pt] || '' };
  }
  function verbsRoom(host) {
    return R.ready().then(function () {
      var V = window.GA_VERBS, byV = Object.create(null); V.forEach(function (v) { byV[v.v] = v; });
      var irr = ['abair', 'beir', 'bí', 'clois', 'déan', 'faigh', 'feic', 'ith', 'tabhair', 'tar', 'téigh'].filter(function (x) { return byV[x]; });
      var mode = 'see', vb = byV.feic, pt = 'ní', t = 'caite', bar = D.el('div', 'kit'), body = D.el('div'); host.appendChild(bar); host.appendChild(body); credit(host, 'Verb forms');
      bar.appendChild(R.seg([['see', 'One verb'], ['mix', 'A mix']], mode, function (v) { mode = v; draw(); }));
      function draw() { D.clear(body); (mode === 'see' ? see : mix)(); }
      function tensesOf(v, p) { var P = PART.filter(function (x) { return x[0] === p; })[0]; return P[3].filter(function (k) { return v.f[k]; }); }
      function see() {
        var s = R.section(body, null, 'Choose a verb, the word before it and the tense. Read the forms, or fill them in.'), kit = D.el('div', 'kit'), out = D.el('div'), lab = D.el('label', 'sel'), inp = D.input({ label: 'Verb', value: vb.v }), note = D.el('p', 'small muted'), opt = D.el('div', 'opts');
        lab.appendChild(D.el('span', 'small muted', 'Verb, in Irish or English')); lab.appendChild(inp); kit.appendChild(lab);
        inp.addEventListener('input', function () { D.clear(opt); var q = inp.value.trim().toLowerCase(), b = GA().bare(q), v = byV[q]; if (v) { vb = v; show(); return; } if (!q) return; V.filter(function (x) { return GA().bare(x.v).indexOf(b) === 0 || (' ' + x.en.toLowerCase().replace(/[^a-z ]/g, ' ') + ' ').indexOf(' ' + q + ' ') >= 0; }).slice(0, 8).forEach(function (x) { var bb = D.btn('', 'opt small', function () { vb = x; inp.value = x.v; D.clear(opt); show(); }); bb.innerHTML = tx(esc(x.v)) + ' ' + en(esc(x.en)); opt.appendChild(bb); }); });
        kit.appendChild(R.select('Before it', PART.map(function (x) { return [x[0], x[1]]; }), pt, function (v) { pt = v; show(); }));
        var tw = D.el('span'); kit.appendChild(tw); kit.appendChild(D.btn('Another verb', 'btn', function () { vb = R.pick(Math.random() < 0.4 ? irr.map(function (x) { return byV[x]; }) : V.slice(0, 120)); inp.value = vb.v; show(); }));
        s.appendChild(kit); s.appendChild(opt); s.appendChild(note); s.appendChild(out);
        function show() {
          D.clear(out); var T = tensesOf(vb, pt); if (T.indexOf(t) < 0) t = T[0]; D.clear(tw); tw.appendChild(R.select('Tense', (T[0] === 'ord' ? [['ord', 'Command']] : VT.filter(function (x) { return T.indexOf(x[0]) >= 0; })), t, function (v) { t = v; show(); }));
          note.textContent = vb.v + ': ' + vb.en + (vb.vn ? '. Doing it: ' + (/^bheith$/.test(vb.vn) ? 'a bheith' : 'ag ' + vb.vn) + '.' : '.');
          var rows = [], last = null; PS.forEach(function (p) { var f = vForm(vb, pt, t, p); if (!f) return; last = last || f; var base = f.plain; rows.push({ label: p === 'saor' ? 'someone (no name)' : f.pron || pt === 'a' || pt === 'an-' ? (PART.filter(function (x) { return x[0] === pt; })[0][7] ? 'he, she, they' : PRON[p]) : PRON[p], cells: [{ x: f.text, alts: f.alts, html: (f.frame ? '<span class="muted">' + esc(f.frame) + ' </span>' : '') + (f.pre ? '<mark class="hl">' + esc(f.pre) + '</mark> ' : '') + mark(f.verb, base, base) + (f.pron ? ' ' + esc(f.pron) : ''), fill: true }] }); });
          if (!rows.length) { out.appendChild(D.el('p', 'muted', 'This verb has no such form.')); return; }
          var tb = R.table({ head: ['', pt === 'ord' ? 'command' : PART.filter(function (x) { return x[0] === pt; })[0][1]], rows: rows }); out.appendChild(R.tableTools(tb)); out.appendChild(tb.node);
          out.appendChild(D.el('p', null, last.why)); out.appendChild(D.el('p', 'small muted', 'Marked: the word in front, and what it does to the verb.'));
          if (rows.some(function (r) { return r.cells[0].alts.length; })) out.appendChild(D.html('p', 'small muted', 'With muid and siad the separate form is also right: ' + rows.filter(function (r) { return r.cells[0].alts.length; }).map(function (r) { return tx(esc(r.cells[0].alts[0])); }).join(', ') + '.'));
        }
        show();
      }
      function mix() {
        var s = R.section(body, null, 'Put the verb in the form asked for. Write all of it: the word before it, the verb, and the pronoun if it needs one.'), who = 'irr', what = 'all', box = D.el('div'), kit = D.el('div', 'kit');
        kit.appendChild(R.select('Verbs', [['irr', 'The eleven irregular'], ['com', 'Common verbs'], ['all', 'All of them']], who, function (v) { who = v; deal(); }));
        kit.appendChild(R.select('Before it', [['all', 'Any']].concat(PART.map(function (x) { return [x[0] || '-', x[1]]; })), what, function (v) { what = v; deal(); })); s.appendChild(kit); s.appendChild(box);
        function deal() {
          D.clear(box); var items = [], guard = 0, pool = who === 'irr' ? irr.map(function (x) { return byV[x]; }) : who === 'com' ? V.slice(0, 60) : V;
          while (items.length < 6 && guard++ < 400) {
            var v = R.pick(pool), P = what === 'all' ? R.pick(PART) : PART.filter(function (x) { return x[0] === (what === '-' ? '' : what); })[0], T = tensesOf(v, P[0]), tt = R.pick(T.length ? T : ['lait']), p = P[0] === 'ord' || P[0] === 'ná' ? R.pick(['tu', 'sibh']) : P[7] ? R.pick(['se', 'se', 'saor']) : R.pick(PS), f = v.v === 'bí' && p === 'saor' ? null : vForm(v, P[0], tt, p); if (!f) continue;
            items.push({ q: '<b>' + esc(P[1]) + '</b><br>' + tx(esc(v.v)) + ' ' + en(esc(v.en) + ', ' + (tt === 'ord' ? 'command' : VT.filter(function (x) { return x[0] === tt; })[0][1].toLowerCase()) + ', ' + (p === 'saor' ? 'someone (no name)' : P[7] ? 'who' : PRON[p])), x: f.text, alts: f.alts, why: f.why });
          }
          drill(box, items, deal);
        }
        deal();
      }
      draw();
    });
  }

  /* ==== Find the mistakes ==== */
  function same(s) { return String(s == null ? '' : s).normalize('NFC').replace(/[’‘`´]/g, "'").replace(/\s+/g, ' ').trim(); }
  function bareEnd(s) { return same(s).replace(/[.!?]+$/, ''); }
  function fixedText(g, a) {   // the phone's rule: the wrong chunk is found by its place
    var w = g.q.split(/\s+/), n = g.bad.split(/\s+/).length, at = g.at || 0, tail = (/[.,!?;:]+$/.exec(w[at + n - 1]) || [''])[0];
    if (/[.!?]$/.test(a) || /[.,!?;:]$/.test(g.bad)) tail = '';
    return w.slice(0, at).concat([a + tail], w.slice(at + n)).join(' ');
  }
  function judgeFix(given, it) {   // a line is right only if the mistake itself is gone
    var forms = [it.x].concat(it.alts || []), g = same(given);
    if (g === same(it.bad)) return { ok: false, same: true };
    if (forms.some(function (f) { return bareEnd(f) === bareEnd(g); })) return { ok: true };
    var strict = D.grade(it.bad, { x: it.x, alts: it.alts }).ok;
    if (strict) return { ok: false };
    return { ok: D.grade(given, { x: it.x, alts: it.alts }).ok };
  }
  function mistakes(host) {
    return D.script('../../gaeilge/data/gaps-ceart.js').then(function () {
      var bank = (window.GA_BANK || []).filter(function (b) { return b.k === 'ceart'; }).map(function (g) { return { bad: g.q, x: fixedText(g, g.a), alts: (g.x || []).map(function (a) { return fixedText(g, a); }), en: g.e, why: g.w, b: g.b, t: g.t, from: 'The phone’s find and fix game' }; });
      var done = D.course().chapters.filter(function (c) { return c.lessons && c.lessons.some(function (l) { return D.isDone(c.id, 'lesson', l.id); }); });
      return Promise.all(done.map(function (c) { return D.loadChapter(c.id).catch(function () { return null; }); })).then(function (cs) {
        var unit = [];
        cs.filter(Boolean).forEach(function (c) { c.lessons.forEach(function (l) { if (!D.isDone(c.id, 'lesson', l.id)) return; (l.sets || []).forEach(function (st) { if (st.kind === 'fix') st.items.forEach(function (it) { unit.push({ bad: it.bad, x: it.x, alts: it.alts || [], en: it.en || '', why: it.why || '', b: c.band, t: '', from: c.band + ' ' + D.unitName(c) + ': ' + l.title }); }); }); }); });
        var src = unit.length ? 'both' : 'bank', lev = 'all', top = 'all', bar = D.el('div', 'kit'), body = D.el('div'); host.appendChild(bar); host.appendChild(body); var seen = [];
        bar.appendChild(R.select('Lines from', [['both', 'Both'], ['bank', 'The phone’s find and fix game'], ['unit', 'Lessons you have finished']], src, function (v) { src = v; deal(); }));
        bar.appendChild(R.select('Level', [['all', 'All'], ['A2', 'A2'], ['B1', 'B1'], ['B2', 'B2']], lev, function (v) { lev = v; deal(); }));
        bar.appendChild(R.select('About', [['all', 'Anything'], ['litir', 'First letters'], ['foirm', 'Forms'], ['ista', 'Is and tá'], ['clasal', 'Clauses'], ['vn', 'Verbs'], ['reamh', 'Prepositions'], ['am', 'Time'], ['uimh', 'Numbers'], ['gin', 'Genitive and article'], ['nath', 'Whole phrases']], top, function (v) { top = v; deal(); }));
        bar.appendChild(D.btn('New lines', 'btn', function () { deal(); }));
        function deal() {
          D.clear(body);
          var L = (src === 'unit' ? unit : src === 'bank' ? bank : unit.concat(bank)).filter(function (x) { return (lev === 'all' || x.b === lev) && (top === 'all' || x.t === top); });
          var s = R.section(body, null, 'Say which are right, and put the others right.');
          if (!L.length) { s.appendChild(D.el('p', null, src === 'unit' && !unit.length ? 'The lessons you have finished have no such lines yet. They start in A2. Choose the phone’s lines instead.' : 'No lines fit that choice.')); return; }
          var fresh = L.filter(function (x) { return seen.indexOf(x) < 0; }); if (fresh.length < 8) { seen = []; fresh = L; }
          var set = R.shuffle(fresh).slice(0, 8); seen = seen.concat(set);
          var wrongs = R.shuffle(set.map(function (_, i) { return i; })).slice(0, Math.max(1, Math.round(set.length * (0.45 + Math.random() * 0.3))));
          set.forEach(function (it, i) { card(s, it, wrongs.indexOf(i) >= 0, i); });
          var r = D.el('div', 'row'); r.appendChild(D.btn('New lines', 'btn primary', function () { deal(); window.scrollTo(0, 0); })); s.appendChild(r);
        }
        function card(s, it, wrong, i) {
          var c = D.el('div', 'sortcard'), q = D.html('p', 'big tx', (i + 1) + '. ' + esc(wrong ? it.bad : it.x)); q.lang = 'ga'; c.appendChild(q); if (it.en) c.appendChild(D.el('p', 'tr', it.en));
          var o = D.el('div', 'opts'), work = D.el('div'), fb = D.el('div', 'fb'), inp = null, over = false;
          function end(cls, text, showDiff) { over = true; [].forEach.call(o.children, function (b) { b.disabled = true; }); fb.className = 'fb ' + cls; fb.innerHTML = esc(text) + (showDiff ? ' ' + tx(D.diff(it.bad, it.x)) : '') + (it.why ? '<br>' + (wrong ? '' : 'What to watch: ') + esc(it.why) : '') + '<br>' + en(esc(it.from)); }
          var right = D.btn('It is right', 'opt', function () { if (over) return; right.setAttribute('aria-pressed', 'true'); if (wrong) { fb.className = 'fb bad'; fb.textContent = 'There is a mistake in it. Look again.'; open(); } else end('good', 'Yes, it is right.'); });
          var bad = D.btn('It has a mistake', 'opt', function () { if (over) return; bad.setAttribute('aria-pressed', 'true'); if (!wrong) end('bad', 'This line is right as it is.'); else { fb.className = 'fb'; fb.textContent = 'Put it right.'; open(); } });
          var show = D.btn('Show', 'btn ghost', function () { if (over) return; if (inp) inp.disabled = true; end('', wrong ? 'It has a mistake.' : 'It is right.', wrong); });
          o.appendChild(right); o.appendChild(bad); o.appendChild(show); c.appendChild(o); c.appendChild(work); c.appendChild(fb); s.appendChild(c);
          function open() {
            right.disabled = bad.disabled = true; if (inp) return; inp = D.input({ label: 'The line put right', value: it.bad }); work.appendChild(inp); var b = D.btn('Check', 'btn primary small', go); work.appendChild(b); inp.focus();
            inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') go(); });
            function go() { if (over) return; var j = judgeFix(inp.value, it); if (j.ok) { inp.className = 'field good'; inp.disabled = true; b.disabled = true; end('good', 'Right.'); } else { inp.className = 'field bad'; fb.className = 'fb bad'; fb.textContent = j.same ? 'Nothing has changed yet.' : 'Not yet.'; } }
          }
        }
        deal();
      });
    });
  }

  /* ==== Three dialects: the lists of the grammar book ==== */
  var DIA = [['dialect-munster', 'Munster', 'Kerry, Cork and Waterford'], ['dialect-connacht', 'Connacht', 'Galway and Mayo'], ['dialect-ulster', 'Ulster', 'Donegal']];
  function dialectRows() {
    var out = []; (window.DESK_GRAMMAR || { groups: [] }).groups.forEach(function (g) { g.pages.forEach(function (p) {
      var d = DIA.filter(function (x) { return x[0] === p.id; })[0]; if (!d) return; var h = '';
      p.blocks.forEach(function (b) { if (b.t === 'h') h = b.text; if (b.t === 'table' && b.head && b.head[1] === 'Standard') b.rows.forEach(function (r) { out.push({ pr: d[1], h: h, f: strip(r[0]), s: strip(r[1]), e: strip(r[2]) }); }); });
    }); });
    return out;
  }
  function strip(s) { return String(s).replace(/<[^>]+>/g, ''); }
  function parts(s) { return s.split(/\s*[,;]\s*|\?\s+/).map(function (x) { return x.replace(/[?.!]$/, '').toLowerCase(); }); }
  /* what sort of thing a dialect form is, from its English: the wrong answers of a question are of the same sort */
  function kind(r) {
    var e = r.e;
    if (r.h === 'In one passage' || /^the man/.test(e) || /\.$/.test(r.s)) return 'sentence';
    if (/\?$/.test(e) || e === 'why') return 'question';
    if (/^(I|you|he|she|we|they)\b/.test(e)) return 'person';
    if (/^(that|who) |^not$|^didn/.test(e)) return 'clause';
    if (/^(will|does|sees|gives|hear|return|begin|close|go|fail|look)\b/.test(e)) return 'verb';
    if (/ing$/.test(e)) return 'verbal noun';
    if (/^(to|at me|at them|at the|on|of|in the|under|about|through|between|like|except|home|us)\b/.test(e) || r.h === 'Prepositions') return 'preposition';
    if (/^(difficult|fast|short|lazy|busy|suitable|able|very)/.test(e)) return 'adjective';
    if (/^(also|at all|every|each|some|here)/.test(e)) return 'small word';
    return 'noun';
  }
  function dialects(host) {
    return D.script('data/grammar.js').then(function () {
      var A = dialectRows(), where = Object.create(null), mode = 'list', pr = 'Munster', bar = D.el('div', 'kit'), body = D.el('div');
      A.forEach(function (r) { parts(r.f).forEach(function (x) { (where[x] = where[x] || []).indexOf(r.pr) < 0 && where[x].push(r.pr); }); });
      host.appendChild(D.html('p', 'note', 'These forms are for recognising when you hear or read them; write the standard. The voices of the course speak the standard. To hear people from the three provinces, use <a href="#/practice/real">Real Irish</a>.'));
      host.appendChild(bar); host.appendChild(body);
      bar.appendChild(R.seg([['list', 'Read the lists'], ['match', 'What is it in the standard?'], ['where', 'Where is it from?']], mode, function (v) { mode = v; draw(); }));
      function prov(fn, all) { return R.seg((all ? [['all', 'All three']] : []).concat(DIA.map(function (d) { return [d[1], d[1] + ' (' + d[2] + ')']; })), pr, function (v) { pr = v; fn(); }); }
      function draw() { D.clear(body); if (mode !== 'match' && pr === 'all') pr = 'Munster'; ({ list: list, match: match, where: whereQ })[mode](); }
      function list() {
        var s = R.section(body); s.appendChild(prov(draw)); var cover = false, rows = A.filter(function (r) { return r.pr === pr; }), box = D.el('div');
        s.appendChild(D.btn('Cover the standard', 'btn', function () { cover = !cover; this.textContent = cover ? 'Show the standard' : 'Cover the standard'; show(); })); s.appendChild(box);
        function show() {
          D.clear(box); var hs = []; rows.forEach(function (r) { if (hs.indexOf(r.h) < 0) hs.push(r.h); });
          hs.forEach(function (h) { box.appendChild(D.el('h3', null, h)); var t = table([pr, 'Standard', 'English'], rows.filter(function (r) { return r.h === h; }).map(function (r) { return [tx(esc(r.f)), cover ? '<button type="button" class="cellbtn cov">show</button><span class="tx" lang="ga" hidden>' + esc(r.s) + '</span>' : tx(esc(r.s)), en(esc(r.e))]; })); box.appendChild(t); });
          box.querySelectorAll('.cov').forEach(function (b) { b.addEventListener('click', function () { b.nextSibling.hidden = false; b.remove(); }); });
          var a = D.el('a', 'small', 'In the grammar book, with the sounds'); a.href = '#/grammar/' + DIA.filter(function (d) { return d[1] === pr; })[0][0]; box.appendChild(a);
        }
        show();
      }
      function match() {
        var s = R.section(body, null, 'Choose the standard form that means the same.'); s.appendChild(prov(draw, true)); var box = D.el('div'); s.appendChild(box);
        function deal() {
          D.clear(box); var P = A.filter(function (r) { return (pr === 'all' || r.pr === pr) && !parts(r.f).some(function (x) { return parts(r.s).indexOf(x) >= 0; }); });
          var dealt = 0; R.shuffle(P).forEach(function (r) {
            if (dealt >= 8) return; var others = R.shuffle(A.filter(function (x) { return kind(x) === kind(r) && x.s !== r.s && x.e !== r.e && !parts(x.s).some(function (y) { return parts(r.s).indexOf(y) >= 0 || parts(r.f).indexOf(y) >= 0; }) && !parts(x.f).some(function (y) { return parts(r.f).indexOf(y) >= 0; }); })), opts = [r.s];
            others.sort(function (a, b) { return Math.abs(a.s.length - r.s.length) - Math.abs(b.s.length - r.s.length); }).slice(0, 6).forEach(function (x) { if (opts.length < 4 && opts.indexOf(x.s) < 0) opts.push(x.s); });
            if (opts.length < 3) return; dealt++;
            var c = D.el('div', 'sortcard'); c.appendChild(D.html('p', 'big', tx(esc(r.f)) + (pr === 'all' ? ' ' + en(r.pr) : ''))); choose(c, R.shuffle(opts), function (o) { return o === r.s; }, D.dot(r.s + ': ' + r.e)); box.appendChild(c);
          });
          box.appendChild(D.btn('New set', 'btn', deal));
        }
        deal();
      }
      function whereQ() {
        var s = R.section(body, null, 'Which province uses this form? Where two do, either is right.'), box = D.el('div'); s.appendChild(box);
        function deal() {
          D.clear(box);
          R.shuffle(A.filter(function (r) { return r.h !== 'In one passage'; })).slice(0, 8).forEach(function (r) {
            var ok = []; parts(r.f).forEach(function (x) { where[x].forEach(function (y) { if (ok.indexOf(y) < 0) ok.push(y); }); });
            var c = D.el('div', 'sortcard'); c.appendChild(D.html('p', 'big', tx(esc(r.f)) + ' ' + en(esc(r.e)))); choose(c, DIA.map(function (d) { return d[1]; }), function (o) { return ok.indexOf(o) >= 0; }, D.dot(ok.join(' and ') + '. Standard: ' + r.s)); box.appendChild(c);
          });
          box.appendChild(D.btn('New set', 'btn', deal));
        }
        deal();
      }
      function choose(c, opts, isOk, why) {
        var o = D.el('div', 'opts'), fb = D.el('div', 'fb'), over = false;
        opts.forEach(function (x) { var b = D.btn(x, 'opt'); b.addEventListener('click', function () { if (over) return; over = true; var ok = isOk(x); b.classList.add(ok ? 'good' : 'bad'); [].forEach.call(o.children, function (y) { if (isOk(y.textContent)) y.classList.add('good'); }); fb.className = 'fb ' + (ok ? 'good' : 'bad'); fb.textContent = (ok ? 'Right. ' : 'No. ') + why; }); o.appendChild(b); });
        c.appendChild(o); c.appendChild(fb);
      }
      draw();
    });
  }

  /* ==== Real Irish: plain links, each opened and found to answer on 1 December 2026 ==== */
  var REAL = [
    ['From the start (A1, A2)', [
      ['https://www.teanglann.ie/en/fuaim', 'Teanglann: Fuaim', 'Single words said by speakers from the three provinces.', 'Take five words from your unit. Hear each one three times and say it after them.'],
      ['https://cula4.com/', 'Cúla4', 'TG4’s programmes for children, with a part for grown-ups.', 'Watch one programme. Write down every word you know.'],
      ['https://www.howtogael.com/', 'How to Gael', 'A podcast in Irish and English together.', 'Listen once. Write down what they talked about and three Irish phrases you caught.'],
      ['https://foghlaim.tg4.ie/', 'Foghlaim TG4', 'Clips from TG4 with exercises, for schools and adults. A2 to B2.', 'Choose a short clip. Listen once for who and where, then again for what happens.'],
      ['https://daltai.com/phrases/', 'Daltaí na Gaeilge: phrases', 'Everyday phrases and proverbs by topic.', 'Choose a topic you have done. Cover the Irish and say it from the English.'],
      ['https://abair.ie/', 'ABAIR', 'Reads out any Irish you paste in, in voices modelled on the three provinces. It is a computer, not a person.', 'Paste a line from your story. Hear it in each province and note what differs.']
    ]],
    ['In the middle (B1)', [
      ['https://snas.ie/snastv/', 'SnasTV', 'Lessons made from TG4 news and Ros na Rún, at B1, B2 and C1, from Maynooth University.', 'Do one worksheet. Watch before you read anything, then check yourself against it.'],
      ['https://www.rte.ie/gaeilge/', 'RTÉ Gaeilge', 'News and features to read, hear and watch.', 'Read the headlines. Choose one story and write who, where and how many.'],
      ['https://www.rte.ie/radio/rnag/nuacht-a-haon/', 'Nuacht a hAon', 'The one o’clock news on Raidió na Gaeltachta: national, international and local.', 'Listen to the first two items. Write where each one happened and one number.'],
      ['https://www.rte.ie/radio/rnag/beo-ar-eigean/', 'Beo ar Éigean', 'A podcast on Raidió na Gaeltachta: three friends talk about everyday life.', 'Listen to the start of one episode. Write the topic and what each friend thinks of it.'],
      ['https://www.newstalk.com/podcasts/splanc', 'Splanc', 'Newstalk’s Irish language show: interviews and people’s stories.', 'Choose one interview. Write who the guest is and three things the guest says.'],
      ['https://raidiofailte.com/', 'Raidió Fáilte', 'The Irish language station in Belfast: music and talk.', 'Listen to one talk item. Write down the topic and three words you know.'],
      ['https://www.raidionalife.ie/', 'Raidió na Life', 'A Dublin station, with many speakers who learned Irish.', 'Listen to one talk item. Write down the topic and three facts.'],
      ['https://letslearnirish.com/articles/best-irish-podcasts/', 'A list of podcasts in Irish', 'Let’s Learn Irish says what each one is about.', 'Choose one. Listen to the first part twice before you look anything up.'],
      ['https://www.ceimaraghaidh.ie/', 'Céim ar Aghaidh', 'Units of grammar and usage for higher learners, B2 to C1, in Irish.', 'Choose the point you got wrong this week and do that part.'],
      ['https://ga.wikipedia.org/wiki/Pr%C3%ADomhleathanach', 'Vicipéid', 'Wikipedia in Irish. Anyone can write in it, so the Irish is not always good.', 'Read the page of your own town. List ten words you didn’t know.']
    ]],
    ['Near the top (B2)', [
      ['https://www.rte.ie/radio/rnag/adhmhaidin/', 'Adhmhaidin', 'The morning news on Raidió na Gaeltachta.', 'Listen to one item once. Write who, where, how many, and what the person wants. Then listen again.'],
      ['https://www.rte.ie/radio/rnag/iris-aniar/', 'Iris Aniar', 'Raidió na Gaeltachta from Connacht.', 'Tick each form from the Connacht list that you hear.'],
      ['https://www.rte.ie/radio/rnag/an-saol-o-dheas/', 'An Saol ó Dheas', 'Raidió na Gaeltachta from Munster.', 'Tick each form from the Munster list that you hear.'],
      ['https://www.rte.ie/radio/rnag/barrscealta/', 'Barrscéalta', 'Raidió na Gaeltachta from Ulster.', 'Tick each form from the Ulster list that you hear.'],
      ['https://www.bbc.co.uk/programmes/b007cpvp', 'Blas', 'BBC Radio Ulster. A panel talks about the week’s stories.', 'Write down one opinion from each speaker and whether the others agree.'],
      ['https://www.rte.ie/radio/rnag/aisti-on-aer/', 'Aistí ón Aer', 'Essays read by the people who wrote them.', 'Listen once and say the main point in one sentence. Listen again for how it ends.'],
      ['https://tuairisc.ie/', 'Tuairisc', 'A newspaper in Irish, every day.', 'Read one article. Write three sentences: what happened, who says what, what comes next.'],
      ['https://nos.ie/', 'NÓS', 'A magazine: music, sport, film, life.', 'Read one piece. Find five verbs with their prepositions.'],
      ['https://www.meoneile.ie/', 'Meon Eile', 'News and video from the north.', 'Watch one video. Note the Ulster words.'],
      ['https://comhar.ie/', 'Comhar', 'Essays, reviews and books.', 'Read one review. Write down the words of praise and of blame.'],
      ['https://www.canuint.ie/en/', 'Taisce Chanúintí na Gaeilge', 'Old and new recordings of speakers from the three provinces, by area.', 'Choose an area and a speaker. Hear one recording twice and write one line of it in the standard.'],
      ['https://www.doegen.ie/', 'The Doegen records', 'Recordings from 1928 to 1931, with the words.', 'Hear one story with the text open. Listen for what has changed since.'],
      ['https://www.duchas.ie/en', 'Dúchas', 'Folklore written down by hand, some of it by schoolchildren, with typed copies.', 'Find your county and read one page.']
    ]],
    ['Dictionaries and tools', [
      ['https://www.focloir.ie/en', 'focloir.ie', 'English to Irish, with examples and sound.', 'Use it when you write. Read the examples before you choose a word.'],
      ['https://www.teanglann.ie/en/', 'teanglann.ie', 'Irish to English, and English to Irish.', 'Look a word up without its first change: bhfear is under fear.'],
      ['https://www.teanglann.ie/en/gram', 'Teanglann: Gramadach', 'Every form of a noun, adjective or verb.', 'Check the genitive and plural here before you use a new noun.'],
      ['https://www.tearma.ie/', 'tearma.ie', 'Words for law, science, technology and offices.', 'Use it for words a general dictionary does not have.'],
      ['https://www.logainm.ie/en/', 'logainm.ie', 'Place names in Irish, with the genitive.', 'Look up your own place and the towns around it.'],
      ['https://www.ainm.ie/', 'ainm.ie', 'Lives of people who wrote or worked in Irish, in Irish.', 'Read the first paragraph of one life and tell it in your own words.'],
      ['https://cuplamilefocal.github.io/gnag/', 'Gramadach na Gaeilge', 'A long grammar of Irish in English.', 'Use it when the grammar book here is not enough.'],
      ['https://www.teg.ie/', 'TEG', 'The exams in Irish for adults, A1 to C1. Papers are under Ábhar scrúdaithe.', 'Do a paper at the end of a level.']
    ]]
  ];
  var TALK = [
    ['https://cnag.ie/en/courses/location/online-classes.html', 'Conradh na Gaeilge: online classes', 'Live classes online.'],
    ['https://cnag.ie/en/courses/location/courses-in-dublin.html', 'Conradh na Gaeilge: classes in Dublin', 'In a room with other people.'],
    ['https://sceal.ie/en/info/where-to-find-irish-classes-for-adults/', 'Scéal.ie: classes near you', 'A list of who teaches adults, county by county.'],
    ['https://sceal.ie/?s=ciorcal+comhr%C3%A1', 'Scéal.ie: Ciorcal Comhrá', 'Notices of conversation circles in libraries, cafés and clubs. Check the date on each one.'],
    ['https://letslearnirish.com/comhra/', 'Let’s Learn Irish: Club Comhrá', 'Talk online every week in term, one session for beginners. For members and students.'],
    ['https://www.gaelchultur.com/en/courses', 'Gaelchultúr', 'Courses online and in Dublin.'],
    ['https://www.gael-linn.ie/en/course-type/adult-courses/', 'Gael Linn', 'Courses in spoken Irish for adults: Dublin, online, and in the Gaeltacht in summer.'],
    ['https://www.oideasgael.ie/en', 'Oideas Gael', 'Weeks and weekends in the Donegal Gaeltacht.'],
    ['https://www.oidhreacht.ie/irish-courses/', 'Oidhreacht Chorca Dhuibhne', 'Courses in the Kerry Gaeltacht, from beginners to fluent speakers.'],
    ['https://daltai.com/classes/', 'Daltaí na Gaeilge: classes outside Ireland', 'Classes by area in the United States, Canada and other countries.']
  ];
  function real(host) {
    function link(u, t) { return '<a href="' + esc(u) + '" target="_blank" rel="noopener">' + esc(t) + '</a>'; }
    host.appendChild(D.html('p', 'note', 'These are other people’s sites. The links open in a new tab, and need the internet.'));
    var s = R.section(host, 'People to talk to', 'Classes, conversation circles and courses where you can speak Irish with other people.');
    s.appendChild(table(['Where', 'What'], TALK.map(function (t) { return [link(t[0], t[1]), esc(t[2])]; })));
    REAL.forEach(function (g) { var q = R.section(host, g[0]); q.appendChild(table(['Where', 'What it is', 'What to do with it'], g[1].map(function (t) { return [link(t[0], t[1]), esc(t[2]), esc(t[3])]; }))); });
    return Promise.resolve();
  }

  D.gaRooms = { readNouns: readNouns, nForms: nForms, FAMS: FAMS, ofPhrase: ofPhrase, COP: COP, COMP: COMP, copForm: copForm, count: count, alone: alone, XN: XN, PART: PART, vForm: vForm, judgeFix: judgeFix, fixedText: fixedText, dialectRows: dialectRows, find: function (w) { return BYN[w]; } };

  D.rooms = [
    { id: 'mutations', title: 'Mutations', blurb: 'Type a noun, choose what goes before it, and see the first letter change and why. Or let it quiz you.', kw: ['mutations', 'séimhiú', 'urú', 'lenition', 'eclipsis', 'mutation practice', 'initial mutation', 'h prefix', 't prefix'], pages: ['mutations', 'the-article', 'preposition-article', 'possessives', 'vocative'], render: mutations },
    { id: 'genitive', title: 'The genitive', blurb: 'Every form of a noun and why, families to fill in, and phrases such as the door of the house.', kw: ['genitive practice', 'genitive', 'tuiseal ginideach', 'of the', 'declension', 'díochlaonadh', 'noun forms', 'plurals', 'genitive plural'], pages: ['genitive', 'genitive-singular', 'genitive-plural', 'genitive-uses', 'genitive-blocked', 'genitive-chains', 'compound-prepositions', 'plurals'], render: genitive },
    { id: 'copula', title: 'Is and its forms', blurb: 'The whole table of is, to read or fill in. Choose a meaning and see the form in a sentence.', kw: ['copula', 'copula practice', 'an chopail', 'is', 'ba', 'gur', 'forms of is'], pages: ['copula-forms', 'copula-present', 'copula-past', 'copula-that', 'copula-relative', 'is-ea'], render: copula2 },
    { id: 'tais', title: 'Copula or tá', blurb: 'Is or tá? Pick the word for the gap, then read why.', kw: ['is or tá', 'copula or tá', 'is against tá', 'copula practice', 'tá'], pages: ['copula', 'ta-or-bionn'], render: copula },
    { id: 'counting', title: 'Counting', blurb: 'Any number from 1 to 1000 with any noun: things, people, years, weeks, euro.', kw: ['counting', 'numbers', 'number practice', 'personal numbers', 'counting people', 'years', 'bliain', 'weeks', 'euro', 'uimhreacha'], pages: ['numbers', 'counting-people', 'years-and-ceann', 'big-numbers'], render: counting },
    { id: 'verbs', title: 'Verbs in sentences', blurb: 'Any verb after ní, an, go, nach, má, dá, a and the rest, in any tense. Read it, then write it.', kw: ['verb practice', 'verb drill', 'particles', 'ní an go nach', 'conditional practice', 'past tense practice', 'present tense practice', 'future tense practice', 'dependent forms', 'irregular verbs'], pages: ['present', 'past', 'future', 'conditional', 'past-habitual', 'imperative', 'autonomous', 'subjunctive', 'verb-groups', 'irregular-verbs', 'answers', 'direct-relative', 'indirect-relative', 'if-clauses', 'reported-speech', 'negation'], render: verbsRoom },
    { id: 'mistakes', title: 'Find the mistakes', blurb: 'Eight lines. Some are right. Find the ones that are not, and put them right.', kw: ['mistakes', 'find the mistakes', 'errors', 'béarlachas', 'English shaped', 'proofreading', 'correct the mistakes'], pages: ['english-shaped'], render: mistakes },
    { id: 'dialects', title: 'Three dialects', blurb: 'Munster, Connacht and Ulster beside the standard, to recognise what you hear and read.', kw: ['dialects', 'canúintí', 'Munster', 'Connacht', 'Ulster', 'Connemara', 'Conamara', 'Kerry', 'Donegal', 'Kerry Irish', 'Donegal Irish'], pages: ['dialects', 'dialect-munster', 'dialect-connacht', 'dialect-ulster'], render: dialects },
    { id: 'real', title: 'Real Irish', blurb: 'Radio, video, reading and dictionaries by level, with one thing to do on each. And where to find people to talk to.', kw: ['real Irish', 'radio', 'podcast', 'podcasts', 'video', 'television', 'tv', 'news', 'newspapers', 'Raidió na Gaeltachta', 'RnaG', 'TG4', 'Tuairisc', 'Nós', 'dictionary', 'dictionaries', 'conversation', 'talk to somebody', 'conversation circle', 'classes', 'Gaeltacht', 'native speakers', 'Connemara', 'listening to real Irish'], pages: ['reference-tools'], render: real },
    { id: 'sounds', title: 'Sounds', blurb: 'Broad and slender consonants, with a word of each kind to say aloud.', kw: ['sounds', 'pronunciation', 'broad and slender', 'consonants', 'listening practice'], pages: ['broad-slender'], render: sounds }
  ];
})();
