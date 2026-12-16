/* DESK Levantine practice rooms (docs/levantine/PLAN.md, Grammar book and rooms): Verb tables, One form at a time, Person by person, Numbers,
   Voices of Jordan, Latin off. Verbs, person tables, numbers and other voices come from data-rooms.js (tools/lev/build-rooms.js): the units' own verbs
   conjugated by conj.js, the units' own tables, the units' numbers and the rule that joins them, and the tape lines in other varieties with their Ammani.
   A form is shown with its Latin; the script is stored without marks where LevRead.markFrom puts the same marks back. */
(function () {
  'use strict';
  var D = window.Desk, R = D.R, RD = window.LevRead;
  var PER = ['I', 'you (to a man)', 'you (to a woman)', 'he', 'she', 'we', 'you (to two or more)', 'they'], PERA = ['ana', 'inta', 'inti', 'huwwe', 'hiyye', 'iḥna', 'intu', 'humme'];
  var ORD = ['to a man', 'to a woman', 'to two or more'], PART = ['a man', 'a woman', 'two or more'];
  var FORMPAGE = { I: 'verb-kinds', II: 'form-ii-iii', III: 'form-ii-iii', V: 'form-v-vi', VI: 'form-v-vi', VII: 'form-vii-viii-x', VIII: 'form-vii-viii-x', X: 'form-vii-viii-x' };
  var data = null;
  function load() { if (data) return Promise.resolve(data); return R.ready().then(function () { return D.script('data-rooms.js'); }).then(function () { data = window.LEV_ROOMS; data.verbs.forEach(function (v, i) { v.i = i; }); return data; }); }
  function mark(b, lat) { if (!b || b === '-') return ''; if (/[ً-ْ]/.test(b) || !RD) return b; return RD.markFrom(b, lat) || b; }
  function esc(s) { return D.esc(String(s == null ? '' : s)); }
  function ar(x) { return '<span class="tx" lang="ar-JO" dir="rtl">' + esc(x) + '</span>'; }
  function both(x, lat) { return ar(x) + '<br><span class="tr small" dir="ltr">' + esc(lat) + '</span>'; }
  function band(u) { var c = D.courseChapter && D.courseChapter(u); return c ? c.band : u.slice(0, 2).toUpperCase(); }
  /* a verb of the data -> { tenses: { past: [[lat, x] x 8], pres, subj, fut, imp: [3], ap: [3] } } */
  function forms(v) {
    if (v.F) return v.F;
    var L = v[7].split('|'), S = v[8].split('|'), keys = ['past', 'pres', 'subj', 'imp', 'ap'], F = {};
    keys.forEach(function (k, i) { var l = L[i].split(' '), s = S[i].split(' '); F[k] = l.map(function (lat, j) { return lat === '-' ? null : [lat, mark(s[j], lat)]; }); });
    F.fut = F.subj.map(function (f) { return f ? ['raḥ ' + f[0], 'رَح ' + f[1]] : null; });
    return (v.F = F);
  }
  function verbLabel(v) { return v[2] + ', ' + v[4] + ': ' + v[5] + ' (' + band(v[0]) + ', unit ' + v[0].slice(3).replace(/^0/, '') + ')'; }
  function cell(f) { return f ? { x: f[1], html: both(f[1], f[0]), fill: true } : ''; }
  function tools(tbs) {
    var row = D.el('div', 'row tools'), chk = D.btn('Check', 'btn primary', function () { tbs.forEach(function (t) { t.check(); }); }), rev = D.btn('Show answers', 'btn ghost', function () { tbs.forEach(function (t) { t.reveal(); }); });
    chk.hidden = rev.hidden = true;
    row.appendChild(R.seg([['show', 'Read it'], ['fill', 'Fill it in']], 'show', function (m) { tbs.forEach(function (t) { t.mode(m); }); chk.hidden = rev.hidden = m !== 'fill'; }));
    row.appendChild(chk); row.appendChild(rev); return row;
  }
  function note(host) { host.appendChild(D.el('p', 'small muted', 'Type in Arabic or Latin letters. Vowel marks are never needed.')); }

  /* ---- Verb tables: any verb of the course in every tense, to read or fill in ---- */
  function verbTables(host) {
    return load().then(function () {
      var V = data.verbs, cur = V.filter(function (v) { return v[2] === 'shirib'; })[0] || V[0], q = '';
      var bar = D.el('div', 'kit'), body = D.el('div'); host.appendChild(bar); host.appendChild(body);
      var inp = D.input({ label: 'Find a verb', ltr: true }); inp.placeholder = 'English, Latin or Arabic'; inp.dir = 'ltr'; inp.dataset.nobar = '1';
      var lab = D.el('label', 'sel'); lab.appendChild(D.el('span', 'small muted', 'Find a verb')); lab.appendChild(inp); bar.appendChild(lab);
      var selWrap = D.el('span'); bar.appendChild(selWrap);
      bar.appendChild(D.btn('Another verb', 'btn', function () { cur = R.pick(V); q = ''; inp.value = ''; list(); draw(); }));
      inp.addEventListener('input', function () { q = inp.value.trim().toLowerCase(); list(); });
      function hits() {
        if (!q) return V;
        var qa = window.AR ? window.AR.loose(q) : q;
        return V.filter(function (v) { return v[5].toLowerCase().indexOf(q) >= 0 || v[2].toLowerCase().indexOf(q) === 0 || v[4].toLowerCase().indexOf(q) === 0 || (/[؀-ۿ]/.test(q) && window.AR && (window.AR.loose(v[1]).indexOf(qa) === 0 || window.AR.loose(v[3]).indexOf(qa) === 0)); });
      }
      function list() {
        D.clear(selWrap); var H = hits().slice(0, 80); if (!H.length) { selWrap.appendChild(D.el('span', 'small muted', 'No verb of the course matches.')); return; }
        if (H.indexOf(cur) < 0) { cur = H[0]; draw(); }
        selWrap.appendChild(R.select('Verb', H.map(function (v) { return [String(v.i), verbLabel(v)]; }), String(cur.i), function (i) { cur = V[+i]; draw(); }));
      }
      function draw() {
        D.clear(body); var v = cur, F = forms(v), s = R.section(body, null, null);
        var h = D.el('p', 'big'); h.innerHTML = ar(v[1] + '، ' + v[3]) + ' <span class="tr small" dir="ltr">' + esc(v[2] + ', ' + v[4]) + '</span> <span class="muted">' + esc(v[5]) + '</span>'; s.appendChild(h);
        var meta = D.el('p', 'small muted'); meta.appendChild(document.createTextNode('Form ' + v[6] + '. Taught in ' + band(v[0]) + ' unit ' + v[0].slice(3).replace(/^0/, '') + '. '));
        if (FORMPAGE[v[6]]) { var a = D.el('a', null, 'How verbs like it work'); a.href = '#/grammar/' + FORMPAGE[v[6]]; meta.appendChild(a); } s.appendChild(meta);
        var t1 = R.table({ head: ['', 'Past', 'Present with b-', 'Without b-', 'Future with raḥ'], rows: PER.map(function (p, i) { return { label: p + ' (' + PERA[i] + ')', cells: [cell(F.past[i]), cell(F.pres[i]), cell(F.subj[i]), cell(F.fut[i])] }; }) });
        var t2 = R.table({ head: ['', 'Order', 'Active participle'], rows: ORD.map(function (o, i) { return { label: o + ' / ' + PART[i], cells: [cell(F.imp[i]), cell(F.ap[i])] }; }) });
        s.appendChild(tools([t1, t2])); s.appendChild(t1.node); s.appendChild(D.el('h3', null, 'Orders and the participle')); s.appendChild(t2.node);
        s.appendChild(D.el('p', 'small muted', 'Without b- is the form after biddi, lāzim, mumkin, biʔdar and kān. Not: mā before the past and the present, mish before raḥ, la before the without b- form for don’t (la tishrab). The forms come from the course’s own present of each verb; an order or participle the course never uses may sound bookish.'));
        note(s);
      }
      list(); draw();
    });
  }

  /* ---- One form at a time: a person, a verb and a tense; type the form ---- */
  function oneForm(host) {
    return load().then(function () {
      var tense = 'all', upto = 'B2', item = null;
      var NAMES = { past: 'the past', pres: 'the present with b-', subj: 'without b- (after biddi, lāzim)', fut: 'the future with raḥ', imp: 'an order' };
      var bar = D.el('div', 'kit'), body = D.el('div'); host.appendChild(bar); host.appendChild(body);
      bar.appendChild(R.select('Tense', [['all', 'All of them'], ['past', 'Past'], ['pres', 'Present with b-'], ['subj', 'Without b-'], ['fut', 'Future with raḥ'], ['imp', 'Orders']], tense, function (v) { tense = v; next(); }));
      bar.appendChild(R.select('Verbs from', [['A1', 'A1'], ['A2', 'A1 and A2'], ['B1', 'A1 to B1'], ['B2', 'the whole course']], upto, function (v) { upto = v; next(); }));
      function pool() { var order = ['A1', 'A2', 'B1', 'B2'], top = order.indexOf(upto); return data.verbs.filter(function (v) { return order.indexOf(band(v[0])) <= top; }); }
      function next() {
        var P = pool(), v = R.pick(P), F = forms(v), ts = tense === 'all' ? ['past', 'pres', 'subj', 'fut', 'imp'] : [tense], t = R.pick(ts), list = F[t], i;
        do { i = Math.floor(Math.random() * list.length); } while (!list[i]);
        item = { v: v, t: t, i: i, f: list[i] }; draw();
      }
      function draw() {
        D.clear(body); var s = R.section(body, null, null), it = item, who = it.t === 'imp' ? ORD[it.i] : PER[it.i] + ' (' + PERA[it.i] + ')';
        var q = D.el('p', 'big'); q.innerHTML = '<b>' + esc(who) + '</b> · ' + ar(it.v[1] + '، ' + it.v[3]) + ' <span class="tr small" dir="ltr">' + esc(it.v[2] + ', ' + it.v[4]) + '</span> <span class="muted">' + esc(it.v[5]) + '</span>'; s.appendChild(q);
        s.appendChild(D.el('p', 'muted', 'In ' + NAMES[it.t] + ':'));
        var inp = D.input({ label: 'The form' }); s.appendChild(inp); var fb = D.el('div', 'fb'); s.appendChild(fb);
        var row = D.el('div', 'row'); s.appendChild(row);
        function show(ok) { fb.className = 'fb ' + (ok ? 'good' : ''); fb.innerHTML = (ok ? 'Right: ' : '') + both(it.f[1], it.f[0]); var b = D.sayBtn(it.f[1]); if (b) fb.appendChild(b); }
        row.appendChild(D.btn('Check', 'btn primary', function () { var g = D.grade(inp.value, { x: it.f[1], tr: it.f[0] }); if (g.ok) show(true); else { fb.className = 'fb bad'; fb.textContent = inp.value.trim() ? 'Not yet. Try again, or show it.' : ''; } }));
        row.appendChild(D.btn('Show it', 'btn ghost', function () { show(false); }));
        row.appendChild(D.btn('Next', 'btn', next));
        inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') row.firstChild.click(); });
        note(s); setTimeout(function () { inp.focus(); }, 0);
      }
      next();
    });
  }

  /* ---- Person by person: every table of the lessons with a row for each person ---- */
  function persons(host) {
    return load().then(function () {
      var T = data.tables, cur = 0;
      var bar = D.el('div', 'kit'), body = D.el('div'); host.appendChild(bar); host.appendChild(body);
      bar.appendChild(R.select('Table', T.map(function (t, i) { return [String(i), band(t.u) + ' ' + t.u.slice(3).replace(/^0/, '') + ': ' + t.t]; }), '0', function (i) { cur = +i; draw(); }));
      function draw() {
        D.clear(body); var t = T[cur], s = R.section(body, t.t, null), w = t.r[0].length - 1, hasEn = typeof t.r[0][w] === 'string';
        var pairs = t.h.length, head = [''].concat(t.h.map(function (h) { return h || 'Arabic'; }), hasEn ? ['English'] : []);
        var tb = R.table({ head: head, rows: t.r.map(function (r) { var cells = []; for (var k = 1; k <= pairs; k++) cells.push({ x: r[k][0], html: both(r[k][0], r[k][1]), fill: true }); if (hasEn) cells.push({ x: '', html: '<span class="muted">' + esc(r[w]) + '</span>' }); return { label: r[0], cells: cells }; }) });
        s.appendChild(tools([tb])); s.appendChild(tb.node);
        var a = D.el('a', 'small', 'The lesson this table comes from'); a.href = '#/ch/' + t.u + '/lesson/' + encodeURIComponent(t.l); s.appendChild(a); note(s);
      }
      draw();
    });
  }

  /* ---- Numbers: digits to words and words to digits, alone, with dinars, and years ---- */
  function numbers(host) {
    return load().then(function () {
      var mode = 'small', dir = 'say', item = null;
      var bar = D.el('div', 'kit'), body = D.el('div'); host.appendChild(bar); host.appendChild(body);
      bar.appendChild(R.select('Numbers', [['small', '1 to 10'], ['mid', '11 to 100'], ['big', '100 to 999'], ['din', 'Prices in dinars'], ['year', 'Years']], mode, function (v) { mode = v; next(); }));
      bar.appendChild(R.seg([['say', 'Digits to words'], ['read', 'Words to digits']], dir, function (v) { dir = v; next(); }));
      function rnd(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
      function next() {
        var n, f;
        do {
          n = mode === 'small' ? rnd(1, 10) : mode === 'mid' ? rnd(11, 100) : mode === 'big' ? rnd(100, 999) : mode === 'din' ? R.pick([rnd(1, 10), rnd(11, 99), rnd(1, 9) * 100, rnd(111, 999)]) : rnd(1950, 2030);
          f = mode === 'din' ? data.dinars(data.N, n) : data.number(data.N, n, false);
        } while (!f);
        item = { n: n, f: f }; draw();
      }
      function draw() {
        D.clear(body); var s = R.section(body, null, null), it = item, label = mode === 'din' ? it.n + ' dinars' : String(it.n);
        var q = D.el('p', 'big'); if (dir === 'say') q.textContent = label; else q.innerHTML = ar(it.f[0]); s.appendChild(q);
        if (dir === 'read') { var sb = D.sayBtn(it.f[0]); if (sb) q.appendChild(sb); }
        s.appendChild(D.el('p', 'muted', dir === 'say' ? 'Say it, then write it in words.' : 'Write it in digits.'));
        var inp = dir === 'say' ? D.input({ label: 'In words' }) : D.input({ label: 'In digits', ltr: true }); if (dir === 'read') { inp.dir = 'ltr'; inp.dataset.nobar = '1'; inp.inputMode = 'numeric'; }
        s.appendChild(inp); var fb = D.el('div', 'fb'); s.appendChild(fb); var row = D.el('div', 'row'); s.appendChild(row);
        function show(ok) { fb.className = 'fb ' + (ok ? 'good' : ''); fb.innerHTML = (ok ? 'Right: ' : '') + esc(label) + ' · ' + both(it.f[0], it.f[1]); var b = D.sayBtn(it.f[0]); if (b) fb.appendChild(b); }
        row.appendChild(D.btn('Check', 'btn primary', function () {
          var ok = dir === 'say' ? D.grade(inp.value, { x: it.f[0], tr: it.f[1] }).ok : inp.value.replace(/[^0-9٠-٩]/g, '').replace(/[٠-٩]/g, function (d) { return String(d.charCodeAt(0) - 0x660); }) === String(it.n);
          if (ok) show(true); else { fb.className = 'fb bad'; fb.textContent = inp.value.trim() ? 'Not yet. Try again, or show it.' : ''; }
        }));
        row.appendChild(D.btn('Show it', 'btn ghost', function () { show(false); })); row.appendChild(D.btn('Next', 'btn', next));
        inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') row.firstChild.click(); });
        s.appendChild(D.el('p', 'small muted', 'Units come before tens, joined by w-: khamse w-ʕishrīn, 25. Before a noun the teens add -ar and a whole hundred is mīt: ḥdaʕshar dīnār, mīt dīnār; three to ten take the short form and the plural: khams danānīr.'));
        setTimeout(function () { inp.focus(); }, 0);
      }
      next();
    });
  }

  /* ---- Voices of Jordan: a line said in another variety; how would it be said in Amman? ---- */
  function voices(host) {
    return load().then(function () {
      var V = data.voices, kinds = Object.keys(data.names).filter(function (k) { return V.some(function (v) { return v[0] === k; }); }), cur = kinds[0], n = 12;
      var bar = D.el('div', 'kit'), body = D.el('div'); host.appendChild(bar); host.appendChild(body);
      bar.appendChild(R.select('Voices from', kinds.map(function (k) { return [k, data.names[k]]; }), cur, function (v) { cur = v; n = 12; draw(); }));
      function draw() {
        D.clear(body); var L = V.filter(function (v) { return v[0] === cur; });
        var s = R.section(body, null, 'Each line is said the way people speak in ' + data.names[cur] + '. Say it, or write it, the way you would say it in Amman, then press Check. You need to understand these voices, not speak like them. ' + L.length + ' lines.');
        L.slice(0, n).forEach(function (v) {
          var card = D.el('div', 'sortcard'), line = D.el('p', 'big'); line.innerHTML = both(v[2], v[3]); var sb = D.sayBtn(v[2]); if (sb) line.appendChild(sb); card.appendChild(line);
          card.appendChild(D.el('div', 'small muted', band(v[1]) + ' ' + v[1].slice(3).replace(/^0/, '') + ': ' + v[7]));
          var inp = D.input({ label: 'In Ammani' }); inp.placeholder = 'In Ammani (you may leave it empty)'; card.appendChild(inp);
          var det = D.el('div', 'fb'); det.hidden = true; card.appendChild(det);
          card.appendChild(D.btn('Check', 'btn', function () {
            var typed = inp.value.trim(), ok = typed && D.grade(typed, { x: v[4], tr: v[5] }).ok;
            det.hidden = false; det.className = 'fb' + (typed ? (ok ? ' good' : ' bad') : ''); det.innerHTML = (typed ? (ok ? 'Right. ' : 'In Amman: ') : 'In Amman: ') + both(v[4], v[5]) + (v[6] ? '<div class="muted">' + esc(v[6]) + '</div>' : '');
          }));
          s.appendChild(card);
        });
        if (L.length > n) s.appendChild(D.btn('Show more', 'btn', function () { n += 12; draw(); }));
      }
      draw();
    });
  }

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
    { id: 'verbs', title: 'Verb tables', blurb: 'Every verb of the course in the past, the present with and without b-, the future, orders and the participle. Read the table, or fill it in.', kw: ['verb tables', 'conjugation', 'conjugate', 'verb forms', 'past tense', 'present tense', 'b- present', 'future', 'orders', 'imperative', 'participle'], pages: ['past', 'b-present', 'bare-present', 'future', 'orders', 'participle', 'verb-kinds'], render: verbTables },
    { id: 'oneform', title: 'One form at a time', blurb: 'A person, a verb and a tense: type the form, check it, and go on to the next.', kw: ['verb drill', 'conjugation drill', 'quiz verbs', 'b- present drill', 'past drill', 'practise verbs'], pages: ['b-present', 'past', 'bare-present', 'future', 'orders'], render: oneForm },
    { id: 'persons', title: 'Person by person', blurb: 'The tables of the lessons with a row for each person: biddi, ʕind-, baʕd-, ṣārli, the endings on verbs and prepositions, and the verbs. Fill them in from memory.', kw: ['endings', 'pronoun endings', 'suffixes', 'possessive endings', 'biddi', 'ʕindi', 'I have', 'I want', 'person', 'tables'], pages: ['possessive-endings', 'object-endings', 'have', 'biddi', 'still-already', 'pronouns'], render: persons },
    { id: 'numbers', title: 'Numbers', blurb: 'Numbers from one to 999, prices in dinars and years, from digits to words and back.', kw: ['numbers', 'counting', 'prices', 'dinars', 'years', 'how much', 'digits'], pages: ['numbers'], render: numbers },
    { id: 'voices', title: 'Voices of Jordan', blurb: 'Lines from the tapes said in Irbid, Karak, the desert, Nablus, Damascus and Egypt. Work out how Amman says each one, then check.', kw: ['dialects', 'voices', 'Irbid', 'Egyptian', 'Bedouin', 'Syrian', 'Palestinian', 'accents', 'g and q'], pages: ['other-voices', 'egyptian', 'q-sound'], render: voices },
    { id: 'latinoff', title: 'Latin off', blurb: 'Texts you have read, in Arabic letters alone, one sentence at a time, with the sound and the English behind a button.', kw: ['latin off', 'transliteration', 'reading without the latin', 'script'], pages: ['letters', 'latin'], render: latinOff }
  ];
})();
