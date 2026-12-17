/* DESK Greek practice rooms (docs/greek/PLAN.md, Beyond the units): Articles and cases, Aspect, Pronouns, Verbs, Numbers, Find the mistakes, Sounds and spelling.
   The items are in data-rooms.js (tools/el/build-rooms.js), computed from the phone app's data, its grammar banks and the units: nothing here is typed by hand.
   A room deals a set of six, you answer each, then ask for a new set; a mistake is explained where it is made. */
(function () {
  'use strict';
  if (!window.Desk) return;
  var D = window.Desk, R = D.R, data = null;
  function load() { if (data) return Promise.resolve(data); return R.ready().then(function () { return D.script('data-rooms.js'); }).then(function () { data = window.EL_ROOMS; return data; }); }
  function esc(s) { return D.esc(String(s == null ? '' : s)); }
  function tx(x) { return '<span class="tx" lang="el-GR">' + esc(x) + '</span>'; }
  var LEVELS = [['', 'All levels'], ['A1', 'A1'], ['A2', 'A2'], ['B1', 'B1'], ['B2', 'B2']];
  /* a room opens at the learner's own band: the furthest unit reached, A1 if none. All levels stays a choice */
  function myLevel() { var b = D.myBand ? D.myBand() : 'A1'; return LEVELS.some(function (l) { return l[0] === b; }) ? b : 'A1'; }
  function byLevel(list, lv) { return lv ? list.filter(function (x) { return x.b === lv || (x.u && x.u.slice(0, 2).toUpperCase() === lv); }) : list; }

  /* a room of sets: a bar (kinds, level, new set) over a body that draws what deal() gives. mk(item, box) draws one card. */
  function setRoom(host, o) {
    var tag = '', lv = o.levels === false ? '' : myLevel(), set = [], bar = D.el('div', 'kit'), body = D.el('div');
    host.appendChild(bar); host.appendChild(body);
    if (o.tags) bar.appendChild(R.select('Show', o.tags, tag, function (v) { tag = v; deal(); }));
    if (o.levels !== false) bar.appendChild(R.select('Level', LEVELS, lv, function (v) { lv = v; deal(); }));
    bar.appendChild(D.btn('New set', 'btn', function () { deal(); }));
    function deal() {
      var L = byLevel(o.items.filter(function (x) { return !tag || o.tagOf(x) === tag; }), lv);
      if (!L.length && lv) L = o.items.filter(function (x) { return !tag || o.tagOf(x) === tag; });   /* nothing at this level yet: every level */
      set = R.shuffle(L).slice(0, o.size || 6); draw(L.length);
    }
    function draw(n) {
      D.clear(body); var s = R.section(body, null, o.lead);
      if (!set.length) { s.appendChild(D.el('p', 'muted', 'There is nothing of this kind here. Try another kind or level.')); return; }
      set.forEach(function (it) { var card = D.el('div', 'sortcard'); o.mk(it, card); s.appendChild(card); });
      s.appendChild(D.el('p', 'small muted', n + ' to choose from.'));
    }
    deal();
  }
  /* choose one of the options */
  function chooseCard(card, o) {
    var opts = D.el('div', 'opts'), fb = D.el('div', 'fb'), done = false;
    R.shuffle(o.options).forEach(function (x) {
      var b = D.btn(x, 'opt'); b.lang = 'el-GR';
      b.addEventListener('click', function () {
        if (done) return; done = true; var ok = x === o.answer; b.classList.add(ok ? 'good' : 'bad'); b.setAttribute('aria-pressed', 'true');
        [].forEach.call(opts.children, function (y) { if (y.textContent === o.answer) y.classList.add('good'); });
        fb.className = 'fb ' + (ok ? 'good' : 'bad'); fb.textContent = (ok ? 'Right. ' : 'Not quite. The answer is ' + o.answer + '. ') + (o.why || ''); if (o.done) o.done(ok);
      }); opts.appendChild(b);
    });
    card.appendChild(opts); card.appendChild(fb);
  }
  /* type the answer: Check, and Show */
  function typeCard(card, o) {
    var row = D.el('div', 'row'), inp = D.input({ label: o.label || 'Your answer' }), fb = D.el('div', 'fb'), done = false;
    inp.style.maxWidth = '30em'; row.appendChild(inp);
    function check() {
      var v = inp.value; if (!v.trim()) return; var g = D.grade(v, { x: o.x, alts: o.alts });
      if (g.ok) { done = true; fb.className = 'fb good'; fb.textContent = (g.near && g.note ? g.note : 'Right.') + ' ' + (o.why || ''); inp.className = 'field good'; }
      else if (g.near) { fb.className = 'fb near'; fb.textContent = D.dot('Almost. ' + (g.note || '')) + ' Type it again.'; inp.className = 'field near'; }
      else { fb.className = 'fb bad'; fb.textContent = 'Not quite. ' + (g.note ? D.dot(g.note) + ' ' : '') + 'You can try again, or show the answer.'; inp.className = 'field bad'; }
    }
    inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') check(); });
    row.appendChild(D.btn('Check', 'btn primary', check));
    row.appendChild(D.btn('Show', 'btn ghost', function () { inp.value = o.x; inp.className = 'field'; fb.className = 'fb'; fb.textContent = (o.why || '') + (done ? '' : ''); done = true; }));
    card.appendChild(row); card.appendChild(fb);
  }
  function gapQ(b, fill) { return esc(b.q).replace('___', '<mark>' + (fill ? esc(fill) : '___') + '</mark>'); }
  function bankCard(b, card) {
    var q = D.html('p', 'big tx', gapQ(b)); q.lang = 'el-GR'; card.appendChild(q); card.appendChild(D.el('p', 'tr', b.e));
    chooseCard(card, { options: b.o, answer: b.a, why: b.w, done: function () { q.innerHTML = gapQ(b, b.a); } });
  }

  /* ---- Articles and cases ---- */
  var ARTH = { arthro: 'The article', aitiatiki: 'After σε, and the object', geniki: 'Whose: the genitive', plural: 'The plural', tonos: 'The stress that moves', klitiki: 'Calling someone', epitheta: 'The adjective agrees', sygkrisi: 'More and most' };
  function arthro(host) { return load().then(function (d) { setRoom(host, { items: d.arthro, tags: [['', 'All kinds']].concat(Object.keys(ARTH).map(function (k) { return [k, ARTH[k]]; })), tagOf: function (b) { return b.t; }, lead: 'Choose the form that fits the gap: the article, the noun or the adjective, in the case and number the sentence needs. The note says why.', mk: bankCard }); }); }

  /* ---- Aspect ---- */
  var ASP = { fut: 'After θα', na: 'After να', cmd: 'Commands', past: 'In the past' }, ASPT = { fut: 'fut', futS: 'fut', futC: 'fut', na: 'na', subj: 'na', neg: 'cmd', imp: 'cmd', impS: 'cmd', impC: 'cmd', past: 'past', aor: 'past', impf: 'past' };
  function aspect(host) { return load().then(function (d) { setRoom(host, { items: d.aspect, tags: [['', 'All kinds']].concat(Object.keys(ASP).map(function (k) { return [k, ASP[k]]; })), tagOf: function (b) { return ASPT[b.t]; }, lead: 'The same verb has a continuous stem and a simple one. Keep doing it, again and again, or one finished action: the sentence tells you which. Choose the form, then read why.', mk: bankCard }); }); }

  /* ---- Pronouns: the verb and its weak pronouns, put in order ---- */
  var PK = { onebefore: 'One pronoun, before the verb', twobefore: 'Two pronouns together', oneafter: 'After a command', twoafter: 'Two after a command' };
  function orderCard(it, card) {
    var left = it.l, right = it.r, picked = [], pool = R.shuffle(it.c.map(function (w, i) { return { w: w, i: i }; })), slots = D.el('div', 'row'), chips = D.el('div', 'opts'), fb = D.el('div', 'fb'), done = false;
    var line = D.html('p', 'big tx', ''); line.lang = 'el-GR';
    function draw() {
      line.innerHTML = esc(left) + ' <mark>' + (picked.length ? picked.map(function (p) { return esc(p.w); }).join(' ') : '___') + '</mark>' + (right ? (/^[.,;!?…:]/.test(right) ? '' : ' ') + esc(right) : '');
      D.clear(chips); pool.forEach(function (p) { if (picked.indexOf(p) >= 0) return; var b = D.btn(p.w, 'opt'); b.lang = 'el-GR'; b.addEventListener('click', function () { if (done) return; picked.push(p); draw(); if (picked.length === it.c.length) finish(); }); chips.appendChild(b); });
    }
    function finish() {
      done = true; var ok = picked.every(function (p, k) { return p.i === k; }), right0 = it.c.join(' ');
      fb.className = 'fb ' + (ok ? 'good' : 'bad'); fb.textContent = ok ? 'Right.' : 'Not quite. You put ' + picked.map(function (p) { return p.w; }).join(' ') + '. The line is: ' + it.x;
      if (!ok) { picked = pool.slice().sort(function (a, b) { return a.i - b.i; }); draw(); }
    }
    card.appendChild(D.el('p', 'tr', it.e)); card.appendChild(line); card.appendChild(chips);
    var tools = D.el('div', 'row'); tools.appendChild(D.btn('Undo', 'btn ghost small', function () { if (!done && picked.length) { picked.pop(); draw(); } })); card.appendChild(tools); card.appendChild(fb); draw();
  }
  function pron(host) {
    return load().then(function (d) {
      host.appendChild(D.el('p', 'small muted', 'The weak pronouns (μου, σου, τον, το ...) stand before the verb, two together with the one for the person first (σου το φέρνω), but after a command (φέρε μου). Put the verb and its pronouns in order; the line comes from a unit.'));
      setRoom(host, { items: d.pron, tags: [['', 'All kinds']].concat(Object.keys(PK).filter(function (k) { return d.pron.some(function (p) { return p.k === k; }); }).map(function (k) { return [k, PK[k]]; })), tagOf: function (p) { return p.k; }, lead: 'Tap the words in the order they stand in the line.', mk: orderCard });
    });
  }

  /* ---- Verbs: any form of any verb ---- */
  var TENSE_SKIP = { other: 1 };
  function verbs(host) {
    return R.ready().then(function () {
      var V = (window.EL_VERBS || []).filter(function (v) { return v.pres && v.pres[0]; }).sort(function (a, b) { return a.r - b.r; }), mode = 'one', lv = myLevel(), cur = null, item = null;
      var bar = D.el('div', 'kit'), body = D.el('div'); host.appendChild(bar); host.appendChild(body);
      bar.appendChild(R.seg([['one', 'One form at a time'], ['table', 'Fill a table']], mode, function (m) { mode = m; next(); }));
      bar.appendChild(R.select('Level', LEVELS, lv, function (v) { lv = v; next(); }));
      var go = D.btn('Next', 'btn', function () { next(); }); bar.appendChild(go);
      function pool() { var p = V.filter(function (v) { return !lv || v.b === lv; }); return p.length ? p : V; }
      function tables(v) { return D.lang.conj.tables(v.v).filter(function (t) { return !TENSE_SKIP[t.id] && t.rows.filter(function (r) { return r[1]; }).length > 1; }); }
      function next() {
        D.clear(body); var v = R.pick(pool().slice(0, 500)), ts = tables(v); if (!ts.length) return next();
        var s = R.section(body, null, mode === 'one' ? 'Type the form asked for. Latin keys give Greek letters, and ; before a vowel puts on the accent.' : 'Fill the table in, then Check. You may look at the other tenses of the verb in Verb tables.');
        var head = D.html('p', 'big', tx(v.v) + ' <span class="small muted">' + esc(v.en) + '</span>'); s.appendChild(head);
        if (mode === 'one') {
          var t = R.pick(ts), rows = t.rows.filter(function (r) { return r[1]; }), r = R.pick(rows), card = D.el('div', 'sortcard');
          card.appendChild(D.html('p', 'big', esc(t.name) + (t.te ? ' <span class="small muted">' + tx(t.te) + '</span>' : '') + ': ' + tx(r[0])));
          typeCard(card, { x: r[1], label: t.name + ', ' + r[0], why: v.v + ': ' + t.name + ', ' + r[0] + ' is ' + r[1] + '.' }); s.appendChild(card);
        } else {
          var tt = R.pick(ts), spec = { head: ['', tt.name], rows: tt.rows.filter(function (r) { return r[1]; }).map(function (r) { return { label: r[0], cells: [{ x: r[1], html: esc(r[1]), fill: true }] }; }) };
          var tb = R.table(spec); tb.mode('fill'); var tools = D.el('div', 'row'); tools.appendChild(D.btn('Check', 'btn primary', function () { tb.check(); })); tools.appendChild(D.btn('Show answers', 'btn ghost', function () { tb.reveal(); })); s.appendChild(tools); s.appendChild(tb.node);
        }
        s.appendChild(D.html('p', 'small', '<a href="#/verbs/' + encodeURIComponent(v.v) + '">All the tables of ' + esc(v.v) + '</a>'));
      }
      next();
    });
  }

  /* ---- Numbers ---- */
  function typedList(items, kind) { return items.map(function (i) { return Object.assign({ kind: kind }, i); }); }
  function numbers(host) {
    return load().then(function (d) {
      var N = d.numbers, all = N.gaps.map(function (b) { return Object.assign({ kind: 'gap' }, b); }).concat(typedList(N.nouns, 'noun'), typedList(N.time, 'time'), typedList(N.dates, 'date'));
      var K = [['', 'All kinds'], ['gap', 'Choose the number'], ['noun', 'A number with a noun'], ['time', 'The time'], ['date', 'The date']];
      setRoom(host, { items: all, tags: K, tagOf: function (x) { return x.kind; }, lead: 'Numbers take the gender of the noun (ένας, μία, ένα; τρεις, τρία), the hour is feminine, and the date is said with στις and the month in the genitive.',
        mk: function (x, card) {
          if (x.kind === 'gap') return bankCard(x, card);
          var what = { noun: 'Write the number and the noun together, as the subject: ', time: 'Say the time: ', date: 'Say the date: ' }[x.kind];
          card.appendChild(D.html('p', 'big', esc(what) + '<b>' + esc(x.p) + '</b>' + (x.e ? ' <span class="small muted">' + esc(x.e) + '</span>' : '')));
          typeCard(card, { x: x.x, alts: x.alts, why: x.w });
        } });
    });
  }

  /* ---- Find the mistakes ---- */
  function fixRoom(host) {
    return load().then(function (d) {
      if (!d.fix.length) { host.appendChild(D.el('p', 'muted', 'No unit has a set of mistakes yet.')); return; }
      setRoom(host, { items: d.fix, levels: true, lead: 'Each line has one mistake. Type the whole line as it should be. The lines come from the units, which warn about these mistakes.',
        mk: function (x, card) {
          var q = D.html('p', 'big tx', esc(x.bad)); q.lang = 'el-GR'; card.appendChild(q); if (x.en) card.appendChild(D.el('p', 'tr', x.en));
          typeCard(card, { x: x.x, alts: x.alts, why: x.why, label: 'The line, corrected' });
        } });
    });
  }

  /* ---- Sounds and spelling ---- */
  function sounds(host) {
    return load().then(function (d) {
      var mode = 'spell', box = D.el('div'), bar = D.el('div', 'kit'); host.appendChild(bar); host.appendChild(box);
      bar.appendChild(R.seg([['spell', 'Hear it, spell it'], ['stress', 'Where is the accent?']], mode, function (m) { mode = m; draw(); }));
      function draw() {
        D.clear(box);
        var list = mode === 'spell' ? d.spell : d.stress, lead = mode === 'spell' ? 'Hear the word and choose its spelling. The sounds [i] (ι η υ ει οι υι), [e] (ε αι) and [o] (ο ω) each have several spellings, and the word decides.' : 'Hear the word and choose where the accent goes. Every Greek word of two or more syllables has exactly one.';
        setRoom(box, { items: list, size: 6, lead: lead, tagOf: function () { return ''; },
          mk: function (it, card) {
            var row = D.el('div', 'row'), play = D.btn('Hear it', 'btn', function () { R.speak(it.w); }); row.appendChild(play); card.appendChild(row);
            var q = D.el('p', 'tr', mode === 'spell' ? 'Choose the spelling' : 'Choose the accent'); card.appendChild(q);
            chooseCard(card, { options: it.o, answer: it.w, why: it.en + '.', done: function () { R.speak(it.w); } });
          } });
      }
      draw();
    });
  }

  D.rooms = [
    { id: 'cases', title: 'Articles and cases', blurb: 'The article, the noun and the adjective in any case and number: whose, after σε, the plural, the stress that moves, calling someone.', kw: ['articles', 'cases', 'genitive', 'accusative', 'plural', 'agreement', 'gender', 'adjectives', 'comparison', 'declension'], pages: ['arthro', 'genos', 'aitiatiki', 'genitive', 'klitiki', 'noun-groups', 'tonos', 'epitheta', 'sygkrisi'], render: arthro },
    { id: 'aspect', title: 'Aspect', blurb: 'Continuous or simple: the stem after θα and να, in commands, and in the past.', kw: ['aspect', 'continuous', 'simple', 'perfective', 'imperfective', 'aorist', 'imperfect', 'future', 'subjunctive', 'imperative'], pages: ['aspect', 'future', 'na-subjunctive', 'imperative', 'aorist', 'imperfect'], render: aspect },
    { id: 'pronouns', title: 'Pronouns', blurb: 'Where the weak pronouns go: before the verb, two together, after a command.', kw: ['pronouns', 'weak pronouns', 'clitics', 'me', 'you', 'him', 'her', 'object pronouns', 'word order', 'μου σου'], pages: ['weak-pronouns', 'dyo', 'imperative'], render: pron },
    { id: 'verbs', title: 'Verbs', blurb: 'Any form of any verb, typed, or a whole table to fill in.', kw: ['verbs', 'conjugation', 'conjugate', 'tenses', 'verb forms', 'drill', 'tables'], pages: ['present', 'aorist', 'imperfect', 'future', 'imperative', 'perfect-tenses', 'passive-aorist'], render: verbs },
    { id: 'numbers', title: 'Numbers', blurb: 'A number with its noun in the right gender, the time, the date and the amounts.', kw: ['numbers', 'time', 'date', 'clock', 'prices', 'months', 'counting', 'one two three'], pages: ['numbers', 'clock-dates'], render: numbers },
    { id: 'mistakes', title: 'Find the mistakes', blurb: 'A line with one mistake in it: correct it. The lines are the mistakes the units warn about.', kw: ['mistakes', 'errors', 'correct', 'fix', 'proofread', 'spot the error'], pages: [], render: fixRoom },
    { id: 'sounds', title: 'Sounds and spelling', blurb: 'Hear a word, choose its spelling; hear a word, choose where the accent goes.', kw: ['sounds', 'spelling', 'accent', 'tonos', 'stress', 'listening', 'dictation', 'homophones', 'i sound'], pages: ['accent-mark', 'i-and-e', 'tonos'], render: sounds }
  ];
})();
