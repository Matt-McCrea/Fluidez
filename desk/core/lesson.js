/* DESK lesson page, exercise sets (Desk.sets, Desk.setView) and chapter test. Contract: docs/desktop/SPEC.md */
(function () {
  'use strict';
  var D = window.Desk, uid = 0;
  var KINDS = { choose: 'Choose the right one', type: 'Type the answer', gap: 'Fill the gap', order: 'Put the words in order', fix: 'Correct the mistakes', match: 'Match the pairs', personal: 'Say it your way' };

  /* ---- small helpers ---- */
  function plain(html) { var t = document.createElement('template'); t.innerHTML = String(html == null ? '' : html); return t.content.textContent; }
  var OKTAG = { I: 1, B: 1, EM: 1, STRONG: 1, BR: 1, U: 1, SPAN: 1 };
  function rich(html) { /* html limited to i b em strong br u span.ok */
    var t = document.createElement('template'); t.innerHTML = String(html == null ? '' : html);
    (function walk(n) {
      Array.prototype.slice.call(n.childNodes).forEach(function (c) {
        if (c.nodeType === 3) return;
        if (c.nodeType !== 1) { n.removeChild(c); return; }
        walk(c);
        if (!OKTAG[c.tagName]) { while (c.firstChild) n.insertBefore(c.firstChild, c); n.removeChild(c); return; }
        var ok = c.tagName === 'SPAN' && c.className === 'ok';
        Array.prototype.slice.call(c.attributes).forEach(function (a) { c.removeAttribute(a.name); });
        if (ok) c.className = 'ok';
      });
    })(t.content);
    return t.content;
  }
  function richEl(tag, cls, html) { var n = D.el(tag, cls); n.appendChild(rich(html)); return n; }
  function txh(x) { return '<span class="tx" lang="' + D.lang.bcp + '" dir="' + D.lang.dir + '">' + D.esc(x) + '</span>'; }
  function fbSet(fb, cls, html, sayX) {
    fb.className = 'fb' + (cls ? ' ' + cls : ''); fb.innerHTML = html || ''; D.tie(fb, cls === 'bad', !!html);
    var b = sayX && D.sayBtn(sayX); if (b) { fb.appendChild(document.createTextNode(' ')); fb.appendChild(b); }
  }
  /* feedback of one question: not read out by itself (the set has one status line), but tied to its field or options */
  function fbNode(parent, ctl) { var f = D.el('div', 'fb'); f.id = 'fb' + (++uid); f.ctl = ctl ? [].concat(ctl) : []; parent.appendChild(f); return f; }
  D.tie = function (fb, bad, has) { (fb.ctl || []).forEach(function (c) { if (has) c.setAttribute('aria-describedby', fb.id); else c.removeAttribute('aria-describedby'); if (bad) c.setAttribute('aria-invalid', 'true'); else c.removeAttribute('aria-invalid'); }); };
  D.fbFor = function (ctl) { return fbNode(D.el('div'), ctl); };
  function shuffled(n, seedText) {
    var a = [], i, j, t, seed = parseInt(D.hash(seedText), 16) || 7;
    for (i = 0; i < n; i++) a.push(i);
    for (i = n - 1; i > 0; i--) { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; j = seed % (i + 1); t = a[i]; a[i] = a[j]; a[j] = t; }
    var same = a.every(function (v, k) { return v === k; }); if (same && n > 1) a.reverse();
    return a;
  }
  function closest(it, given) {
    var f = D.lang.fold, g = f(String(given).trim()), forms = [it.x].concat(it.alts || []), k;
    for (k = 0; k < forms.length; k++) if (f(forms[k]) === g) return forms[k];
    return it.x;
  }
  /* ---- generic hints for a wrong typed line: say what kind of mistake, never the answer ---- */
  function toks(s) { return String(s == null ? '' : s).toLowerCase().replace(/[\u00bf\u00a1?!.,;:"\u201c\u201d\u00ab\u00bb()\u2026\u061f\u060c]/g, ' ').split(/\s+/).filter(Boolean); }
  function fo(w) { return D.lang.fold ? D.lang.fold(w) : w; }
  function dist(a, b) {
    var m = a.length, n = b.length, d = [], i, j;
    for (i = 0; i <= m; i++) { d[i] = [i]; } for (j = 1; j <= n; j++) d[0][j] = j;
    for (i = 1; i <= m; i++) for (j = 1; j <= n; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    return d[m][n];
  }
  function lcs(a, b) {
    var t = [], i, j; for (i = 0; i <= a.length; i++) { t[i] = []; for (j = 0; j <= b.length; j++) t[i][j] = 0; }
    for (i = a.length - 1; i >= 0; i--) for (j = b.length - 1; j >= 0; j--) t[i][j] = a[i] === b[j] ? t[i + 1][j + 1] + 1 : Math.max(t[i + 1][j], t[i][j + 1]);
    return t[0][0];
  }
  function prefix(a, b) { var k = 0; while (k < a.length && k < b.length && a[k] === b[k]) k++; return k; }
  var ORD = ['first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth', 'ninth', 'tenth'];
  function ord(i) { return i < ORD.length ? 'the ' + ORD[i] + ' word' : 'word ' + (i + 1); }
  function align(a, b) { /* matching pairs [i, j] of a longest common subsequence */
    var t = [], i, j, out = []; for (i = 0; i <= a.length; i++) { t[i] = []; for (j = 0; j <= b.length; j++) t[i][j] = 0; }
    for (i = a.length - 1; i >= 0; i--) for (j = b.length - 1; j >= 0; j--) t[i][j] = a[i] === b[j] ? t[i + 1][j + 1] + 1 : Math.max(t[i + 1][j], t[i][j + 1]);
    i = 0; j = 0; while (i < a.length && j < b.length) { if (a[i] === b[j]) { out.push([i, j]); i++; j++; } else if (t[i + 1][j] >= t[i][j + 1]) i++; else j++; }
    return out;
  }
  function kindOf(w) { return D.lang.smallKind ? D.lang.smallKind(w) : ''; }
  /* One hint that says what is checkable and where, never the answer and never how many words. */
  function hintFor(given, forms) {
    var gt = toks(given), gf = gt.map(fo), best = null, bs = -Infinity;
    forms.forEach(function (x) { var tf = toks(x).map(fo), sc = lcs(gf, tf) * 100 - Math.abs(tf.length - gf.length); if (sc > bs) { bs = sc; best = { t: toks(x), f: tf }; } });
    if (!best || !gf.length) return '';
    var tf = best.f, tt = best.t, n = gf.length, m = tf.length, i, k;
    if (gf.join(' ') === tf.join(' ')) { for (k = 0; k < n && gt[k] === tt[k]; k++); return 'Only an accent is off, and here it changes the word. Look at ' + ord(k) + '.'; }
    if (n === m && gf.slice().sort().join(' ') === tf.slice().sort().join(' ')) { for (k = 0; k < n && gf[k] === tf[k]; k++); return 'The words are right, but not in this order. Start by looking at ' + ord(k) + '.'; }
    var pairs = align(gf, tf), gm = {}, tm = {}, gx = [], tx = [];
    pairs.forEach(function (p) { gm[p[0]] = 1; tm[p[1]] = 1; });
    for (i = 0; i < n; i++) if (!gm[i]) gx.push(i);
    for (i = 0; i < m; i++) if (!tm[i]) tx.push(i);
    if (!gx.length && tx.length) {                          /* only missing words */
      var kinds = [], allSmall = true;
      tx.forEach(function (j) { var kd = kindOf(tt[j]); if (!kd) allSmall = false; else if (kinds.indexOf(kd) < 0) kinds.push(kd); });
      if (allSmall && kinds.length <= 2) return 'A small word is missing: ' + kinds.join(' and ') + '.';
      var before = pairs.filter(function (p) { return p[1] < tx[0]; }).length;
      return before === 0 ? 'Something is missing at the start.' : before >= n ? 'Something is missing at the end.' : 'Something is missing after ' + ord(before - 1) + '.';
    }
    if (gx.length && !tx.length) return 'Look at ' + ord(gx[0]) + ': it is not needed.';
    if (!gx.length) return '';
    var i0 = gx[0], j0 = tx.filter(function (j) { return j > (pairs.filter(function (p) { return p[0] < i0; }).pop() || [0, -1])[1]; })[0];
    if (j0 == null) j0 = tx[0];
    var a = gf[i0], b = tf[j0], more = gx.length > 1 ? ' Check the others after that.' : '', lead = 'Look at ' + ord(i0);
    var pf = prefix(a, b), tail = Math.min(a.length, b.length) - pf;
    if (pf >= 3 && tail <= 3 && a !== b) return lead + (D.lang.isVerb && D.lang.isVerb(tt[j0]) ? ': check the verb form.' : ': check how it ends.') + more;
    if (dist(a, b) <= 2 && Math.max(a.length, b.length) >= 4 && !D.inCourse(gt[i0])) return lead + ': check the spelling.' + more;
    var common = lcs(gf, tf); if (!common && m > 1) return 'The model uses other words. Read the English again.';
    if (m > 3 && common * 2 < m) return 'Much of it differs from the model. Yours may be right too: show the answers and compare.';
    if (a.length <= 3 && b.length <= 3 || kindOf(gt[i0]) && kindOf(tt[j0])) return lead + ': the model has another small word there.' + more;
    return 'The model has another word where you wrote "' + gt[i0] + '". Yours may be right too.' + more;
  }
  /* "Mine means the same" is offered only where nothing is known to be wrong (the grader or the hint has not named a mistake: a form, an ending, an accent, ser or estar)
     and at least half of the words that carry the meaning are there */
  var OPEN = /^(Look again|Look at [^:]*: it is not needed|The model |Much of it differs|The model uses|There's an extra word|A small word is missing|A word is missing|Something is missing|We had a different word|The words are right)/;
  function content(x) { var w = toks(x), c = w.filter(function (t) { return !kindOf(t) && (t.length > 3 || /[^\u0000-\u024F]/.test(t) && t.length > 2); }); return (c.length ? c : w).map(fo); }
  function mineOk(given, forms, note) {
    if (note && !OPEN.test(note)) return false; var h = hintFor(given, forms); if (h && !OPEN.test(h)) return false;
    var g = toks(given).map(fo), best = [], bs = -Infinity; forms.forEach(function (x) { var t = toks(x).map(fo), sc = lcs(g, t) * 100 - t.length; if (sc > bs) { bs = sc; best = t; } });
    /* a word of theirs that is another form of a word of the model (hermanos, hermanas; mi, mis) */
    var gl = g.filter(function (w) { return best.indexOf(w) < 0; }), tl = best.filter(function (w) { return g.indexOf(w) < 0; });
    if (gl.some(function (a) { return tl.some(function (b) { var p = prefix(a, b), m = Math.min(a.length, b.length); return p >= 3 && m - p <= 3 || p >= 2 && p === m && Math.max(a.length, b.length) - m <= 2; }); })) return false;
    return forms.some(function (x) { var c = content(x), n = c.filter(function (w) { return g.indexOf(w) >= 0; }).length; return c.length && n * 2 >= c.length && n > 0; });
  }
  D.mineOk = function (given, it) { if (nWords(it.x) < 3 || !String(given || '').trim()) return false; var g = D.grade(given, { x: it.x, alts: it.alts, tr: it.tr, en: it.en }); return !g.ok && mineOk(given, allForms(it), g.note); };
  /* a hint for a gap speaks of what was written in the gap, never of the sentence */
  function gapHint(given, forms) {
    var g = toks(given), one = forms.map(toks);
    if (!g.length) return '';
    if (one.some(function (f) { return f.length > 1; })) {
      if (one.every(function (f) { return f.length > 1; }) && g.length === 1) return one.some(function (f) { return f.map(fo).indexOf(fo(g[0])) >= 0; }) ? 'That word is right, but the gap needs more.' : 'The gap needs more than one word.';
      return hintFor(given, forms).replace(/\b((?:first|second|third|fourth|fifth|sixth|seventh|eighth|ninth|tenth) word|word \d+)\b/, '$1 of your answer');
    }
    var fs = one.map(function (f) { return f[0] || ''; });
    if (g.length > 1) return g.some(function (w) { return fs.map(fo).indexOf(fo(w)) >= 0; }) ? 'The gap takes one word only.' : 'The gap takes one word. Try another.';
    var w = fo(g[0]), T = fs.map(fo), k = T.indexOf(w);
    if (k >= 0) return 'Only an accent is off, and here it changes the word.';
    if (D.lang.base && T.some(function (t) { return D.lang.base(t) === D.lang.base(w); })) return 'The right word. What happens to its start here?';
    var best = fs.slice().sort(function (a, b) { return dist(w, fo(a)) - dist(w, fo(b)); })[0], t = fo(best), pf = prefix(w, t);
    if (pf >= 3 && Math.min(w.length, t.length) - pf <= 3) return D.lang.isVerb && D.lang.isVerb(best) ? 'Check the form of the verb.' : 'Check how the word ends.';
    if (dist(w, t) <= 2 && Math.max(w.length, t.length) >= 4 && !D.inCourse(g[0])) return 'Nearly. Check the spelling.';
    return 'Another word is wanted here.';
  }
  D.hintFor = hintFor;
  function esc2(s) { return D.esc(s); }
  function why(it) { return it && it.why ? ' <span class="muted why">' + esc2(it.why) + '</span>' : ''; }
  function noUnderscore(h) { return String(h).replace(/_+/g, '…'); }
  /* plain sentences, each said once */
  function said(parts) {
    var seen = [], out = [];
    parts.forEach(function (p) {
      String(p || '').split(/(?<=[.!?])\s+/).forEach(function (sn) {
        var k = sn.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim(); if (!k) return;
        for (var x = 0; x < seen.length; x++) if (seen[x] === k || seen[x].indexOf(k) >= 0) return;
        seen = seen.filter(function (z) { return z.indexOf(k) < 0; }); seen.push(k); out.push(sn);
      });
    });
    return out.join(' ');
  }
  function show(x) { return D.lang.strip ? D.lang.strip(x) : x; }
  function bestForm(it, given) {
    var forms = (D.lang.expand ? [it.x].concat(it.alts || []).reduce(function (a, x) { return a.concat(D.lang.expand(x)); }, []) : [it.x].concat(it.alts || [])), gf = toks(given).map(fo), best = forms[0], bs = -1;
    forms.forEach(function (x) { var sc = lcs(gf, toks(x).map(fo)) * 100 - Math.abs(toks(x).length - gf.length); if (sc > bs) { bs = sc; best = x; } });
    return best;
  }
  function allForms(it) { return D.lang.expand ? [it.x].concat(it.alts || []).reduce(function (a, x) { return a.concat(D.lang.expand(x)); }, []) : [it.x].concat(it.alts || []); }
  function nWords(x) { return String(show(x)).split(/\s+/).filter(Boolean).length; }
  /* the answer, and what differs. Where most words differ the marks say nothing, so only the answer is shown. */
  function compare(given, model, long) {
    var a = toks(given).map(fo), b = toks(model).map(fo), plainLine = (long ? 'One good version: ' : 'Answer: ') + txh(show(model));
    if (!long || lcs(a, b) * 2 <= b.length) return plainLine + stop(show(model));
    return (long ? 'Compare with one good version: ' : 'Answer: ') + D.diff(given, model);
  }
  /* typed answer result shared by type, gap and order. attempt: 1 first check, 2 or more second check (tests count as 2) */
  function typedResult(it, given, q, attempt, gap) {
    var g = D.grade(given, { x: it.x, alts: it.alts, tr: it.tr, en: it.en });
    var r = { q: q, x: show(it.x), given: given, rule: it.why || g.note || '' };
    if (g.ok || g.near) {
      var form = closest(it, given);
      r.ok = true; r.say = form;
      r.fb = g.near ? (g.note ? esc2(D.nearText(g)) + (g.note.indexOf(show(form).replace(/[.!?]+$/, '')) >= 0 ? '' : ' ' + txh(show(form))) : 'Right. Mind the accents: ' + txh(show(form))) : 'Right.';
    } else {
      r.ok = false;
      if (attempt != null && attempt < 2) {
        var h = (gap ? gapHint : hintFor)(given, allForms(it));
        r.fb = noUnderscore(esc2(said(['Not quite.', g.note && !(h && /^Look again at/.test(g.note)) ? g.note : h])));
      } else {
        var model = bestForm(it, given), long = nWords(it.x) >= 4;
        r.fb = noUnderscore('Not quite. ' + (g.note && !/^Look again at/.test(g.note) ? esc2(g.note) + ' ' : '') + compare(given, long ? model : it.x, long) + why(it));
      }
    }
    return r;
  }

  /* ---- kind builders: (items, ctx) -> {node, units}. A unit is one markable line ---- */
  function listOf(items, mk) {
    var ol = D.el('ol'), units = [];
    items.forEach(function (it, i) { var li = D.el('li'); ol.appendChild(li); var u = mk(it, li, i); u.el = li; units.push(u); });
    return { node: ol, units: units };
  }
  function lockFields(u, els, on) { els.forEach(function (e) { e.disabled = on; }); u.locked = on; }

  function mkType(it, li) {
    li.appendChild(D.el('div', 'q', it.en));
    var long = nWords(it.x) >= 6, lab = it.label || 'Your answer in ' + D.lang.name + ' for: ' + it.en, inp = D.input(long ? { area: true, rows: 2, label: lab } : { label: lab }); li.appendChild(inp);
    if (long) inp.addEventListener('input', function () { inp.style.height = 'auto'; inp.style.height = Math.min(inp.scrollHeight + 2, 240) + 'px'; });
    var fb = fbNode(li, inp), u = {
      kind: 'type', item: it, qkey: it.en,
      get: function () { return inp.value; }, put: function (v) { inp.value = v || ''; }, empty: function () { return !inp.value.trim(); },
      grade: function (at) { return typedResult(it, inp.value, it.en, at); }, lock: function (on) { lockFields(u, [inp], on); },
      x: show(it.x), fbEl: fb, canMine: nWords(it.x) >= 3,
      mark: function (cls, html, say) { inp.classList.remove('good', 'bad'); if (cls) inp.classList.add(cls); fbSet(fb, cls, html, say); },
      /* what the learner wrote stays; the answer goes beneath it */
      reveal: function () { inp.classList.remove('good', 'bad'); fbSet(fb, '', (nWords(it.x) >= 3 ? 'One good version: ' : 'Answer: ') + txh(show(it.x)) + why(it), show(it.x)); },
      finalAnswer: function () { return (nWords(it.x) >= 3 ? 'One good version: ' : 'Answer: ') + txh(show(it.x)) + why(it); }, answerHtml: function () { return ''; }
    };
    inp.addEventListener('input', function () { if (u.changed) u.changed(); });
    return u;
  }

  function mkGap(it, li) {
    var q = D.el('div', 'q'), parts = String(it.q).split('___'), inp = D.input({ cls: 'gapin', label: 'Missing word. ' + String(it.q).replace(/_{2,}/g, '\u2026') + (it.en ? ' ' + it.en : '') }), qk = String(it.q).replace(/_+/g, '\u2026');
    var pre = parts.shift(), post = parts.join('___');
    if (String(it.q).indexOf('___') < 0) { pre = it.q + ' '; post = ''; }
    /* the sentence runs the way its language runs; an English cue in brackets is English */
    q.dir = D.lang.dir; q.lang = D.lang.bcp;
    var cueLine = '';
    function half(x) {
      var m = /^([\s\S]*?)(\s*)(\([^()]*\))\s*$/.exec(x);
      if (!m || D.guess(m[3]) !== 'en') { q.appendChild(D.target(x)); return; }
      if (m[1]) q.appendChild(D.target(m[1])); if (it.en) { cueLine = m[3]; return; } cueLine = m[3].replace(/^\(|\)$/g, '');
    }
    if (pre) half(pre); q.appendChild(inp); if (post) half(post);
    li.appendChild(q); if (it.en || cueLine) li.appendChild(D.el('div', 'muted small cue', [it.en, cueLine].filter(Boolean).join(' ')));
    var fb = fbNode(li, inp), filled = String(it.q).indexOf('___') < 0 ? show(it.x) : String(it.q).replace('___', show(it.x));
    var u = {
      kind: 'gap', item: it, qkey: qk,
      get: function () { return inp.value; }, put: function (v) { inp.value = v || ''; }, empty: function () { return !inp.value.trim(); },
      grade: function (at) { var r = typedResult(it, inp.value, qk, at, true); if (r.ok) r.say = filled; return r; }, lock: function (on) { lockFields(u, [inp], on); },
      mark: function (cls, html, say) { inp.classList.remove('good', 'bad'); if (cls) inp.classList.add(cls); fbSet(fb, cls, html, say); },
      reveal: function () { inp.classList.remove('good', 'bad'); fbSet(fb, '', 'Answer: ' + txh(filled) + why(it), filled); },
      finalAnswer: function () { return 'Answer: ' + txh(filled) + why(it); }, answerHtml: function () { return ''; }
    };
    inp.addEventListener('input', function () { if (u.changed) u.changed(); });
    return u;
  }

  /* a question in the course language, not in English, is marked as such */
  function qLine(q) { var n = D.el('div', 'q', q); if (D.guess(q, true) === 'x') { n.lang = D.lang.bcp; if (D.lang.dir !== 'rtl' || !/[A-Za-z]{2}/.test(q)) n.dir = D.lang.dir; } return n; }
  function optHtml(x, all) { return D.optLang(all) === 'x' ? '<span lang="' + D.lang.bcp + '"' + (/[A-Za-z]/.test(x) ? '' : ' dir="' + D.lang.dir + '"') + '>' + D.esc(x) + '</span>' : D.esc(x); }
  function stop(x) { return D.dot(x) === String(x).trim() ? '' : '.'; }
  function mkChoose(it, li) {
    var opts = it.options || [], ans = typeof it.answer === 'number' ? it.answer : opts.indexOf(it.answer), sel = null, btns = [];
    if (it.x) { var xl = D.el('div', 'q'); xl.appendChild(D.target(it.x)); var sb = D.sayBtn(it.x); if (sb) { xl.appendChild(document.createTextNode(' ')); xl.appendChild(sb); } li.appendChild(xl); }
    if (it.q) li.appendChild(qLine(it.q));
    if (it.en) li.appendChild(D.el('div', 'muted small', it.en));
    var box = D.el('div', 'opts'); box.setAttribute('role', 'group'); box.setAttribute('aria-label', it.q || it.x || 'Choices');
    opts.forEach(function (o, i) {
      var b = D.btn(o, 'opt', function () { if (u.locked) return; sel = i; paint(); if (u.changed) u.changed(); });
      b.setAttribute('aria-pressed', 'false'); btns.push(b);
    });
    btns.map(function (b, k) { return [D.hash((it._salt || '') + (it.q || '') + (it.x || '') + '|' + opts[k] + '|' + k), b]; }).sort(function (a, b) { return a[0] < b[0] ? -1 : 1; }).forEach(function (p) { box.appendChild(p[1]); });
    li.appendChild(box);
    var fb = fbNode(li, box), whyH = why(it);
    function paint() { btns.forEach(function (b, i) { b.setAttribute('aria-pressed', i === sel ? 'true' : 'false'); b.classList.remove('good', 'bad'); }); }
    var u = {
      kind: 'choose', item: it, qkey: it.q || it.x,
      get: function () { return sel; }, put: function (v) { sel = typeof v === 'number' && opts[v] != null ? v : null; paint(); }, empty: function () { return sel == null; },
      grade: function () {
        var ok = sel === ans;
        return { ok: ok, fb: (ok ? 'Right.' : 'Not quite.') + whyH, q: it.q || it.x, x: opts[ans], given: opts[sel], rule: it.why || '' };
      },
      lock: function (on) { lockFields(u, btns, on); },
      mark: function (cls, html, say) { paint(); if (cls && sel != null) btns[sel].classList.add(cls); fbSet(fb, cls, html, say); },
      reveal: function () { paint(); if (sel != null && sel !== ans && btns[sel]) btns[sel].classList.add('bad'); btns[ans] && btns[ans].classList.add('good'); fbSet(fb, '', 'Answer: ' + optHtml(opts[ans], opts) + whyH); },
      answerHtml: function () { return 'Answer: <b>' + optHtml(opts[ans], opts) + '</b>' + stop(opts[ans]); }
    };
    return u;
  }

  /* ---- the words of an order exercise: no capital and no full stop to give away the first and the last, but a name keeps its capital ---- */
  function caps(text, into, all) { /* words with a capital in the middle of a sentence; -Word counts it with a small letter */
    String(text == null ? '' : text).split(/[.!?\u2026\u061F\u00BF\u00A1:;\u00AB\u00BB"\u201C\u201D]+/).forEach(function (sn) { (sn.match(/[\p{L}\p{M}]+(?:['\u2019-][\p{L}\p{M}]+)*/gu) || []).forEach(function (w, i) { if (w.length < 2) return; if (/^\p{Lu}/u.test(w)) { if (i || all) into[w] = (into[w] || 0) + 1; } else { var u = w.charAt(0).toUpperCase() + w.slice(1); into['-' + u] = (into['-' + u] || 0) + 1; } }); });
    return into;
  }
  var capsOf = new WeakMap();
  function namesIn(c) {
    var m = capsOf.get(c); if (m) return m; m = {}; capsOf.set(c, m);
    (function walk(o, k) {
      if (o == null) return; if (Array.isArray(o)) { o.forEach(function (v) { walk(v, k); }); return; }
      if (typeof o === 'object') { Object.keys(o).forEach(function (q) { walk(o[q], q); }); return; }
      if (typeof o !== 'string') return; if (k === 's') caps(o, m, true); else if (/^(x|alts|npc|accept|q)$/.test(k)) caps(o, m);
      else if (/^(en|npcEn|brief)$/.test(k)) caps(o, m);
    })(c, '');
    return m;
  }
  function addNames(m, o) { Object.keys(o).forEach(function (k) { m[k] = (m[k] || 0) + o[k]; }); return m; }
  function isName(N, w) { return !!N[w] && !(N['-' + w] >= N[w]); }
  var namesNow = null, namesN = -1, namesC = null;
  function names() {
    var L = D.loaded ? D.loaded() : []; var C = D.course(), m; if (namesNow && namesN === L.length && namesC === C) return namesNow; namesN = L.length; namesC = C;
    m = namesNow = {}; var P = C.people || [], sp = C.speakers || {};
    (Array.isArray(P) ? P : Object.keys(P)).forEach(function (p) { caps(typeof p === 'string' ? p : p.name, m, true); }); (Array.isArray(sp) ? sp : Object.keys(sp)).forEach(function (n) { caps(n, m, true); });
    L.forEach(function (c) { addNames(m, namesIn(c)); });
    return m;
  }
  function orderChips(it, N) {
    var raw = it.chips || String(it.x).split(/\s+/).filter(Boolean), out = [], start = true;
    raw.forEach(function (w) {
      var end = /[.!?\u2026\u061F]+["\u201D\u00BB]?$/.test(w), b = w.replace(/[.!?\u2026\u061F]+(["\u201D\u00BB]?)$/, '$1').replace(/^[\u00BF\u00A1]+/, '');
      if (!/[\p{L}\p{N}]/u.test(b)) { if (end) start = true; else out.push(w); return; }   /* a mark on its own */
      var core = b.replace(/^[^\p{L}]+|[^\p{L}\p{M}]+$/gu, ''), first = core.split(/['\u2019-]/)[0];
      if (start && /^\p{Lu}/u.test(core) && !isName(N, core) && !(first.length > 1 && isName(N, first) && first !== core && !/['\u2019]/.test(core)) && !/^\p{Lu}{2,}/u.test(core)) b = b.replace(/\p{Lu}/u, function (c) { return c.toLowerCase(); });
      out.push(b); start = end;
    });
    return out;
  }
  D.orderChips = orderChips; D.orderNames = function (c) { return addNames(addNames({}, names()), c ? namesIn(c) : {}); };
  function mkOrder(it, li) {
    var words = orderChips(it, names()), seq = [], order = shuffled(words.length, it.x);
    li.appendChild(D.el('div', 'q', it.en));
    var bank = D.el('div', 'chips'), out = D.el('div', 'chips');
    bank.dir = out.dir = D.lang.dir; bank.setAttribute('role', 'group'); bank.setAttribute('aria-label', 'Words to use'); out.setAttribute('role', 'group'); out.setAttribute('aria-label', 'Your sentence, in order');
    li.appendChild(bank); li.appendChild(out);
    var fb = fbNode(li, out), locked = false;
    function chip(i, from) {
      var b = D.btn(words[i], 'chip', function () {
        if (locked) return; var pos = Array.prototype.indexOf.call(b.parentNode.children, b);
        if (from === 'bank') seq.push(i); else seq.splice(seq.indexOf(i), 1);
        draw(); var box = from === 'bank' ? bank : out, nb = box.children[Math.min(pos, box.children.length - 1)] || bank.children[0] || out.lastChild;
        if (nb) nb.focus(); if (u.changed) u.changed();
      });
      b.lang = D.lang.bcp; b.dir = D.lang.dir; b.disabled = locked; return b;
    }
    function draw() {
      D.clear(bank); D.clear(out);
      order.forEach(function (i) { if (seq.indexOf(i) < 0) bank.appendChild(chip(i, 'bank')); });
      seq.forEach(function (i) { out.appendChild(chip(i, 'out')); });
    }
    function text() { return seq.map(function (i) { return words[i]; }).join(' '); }
    draw();
    var u = {
      kind: 'order', item: it, qkey: it.en,
      get: function () { return seq.slice(); }, put: function (v) { seq = (v || []).filter(function (i) { return words[i] != null; }); draw(); }, empty: function () { return !seq.length; },
      grade: function (at) { return typedResult(it, text(), it.en, at); }, x: show(it.x),
      lock: function (on) { locked = on; u.locked = on; draw(); },
      mark: function (cls, html, say) { out.classList.remove('good', 'bad'); if (cls) out.classList.add(cls); fbSet(fb, cls, html, say); },
      reveal: function () { out.classList.remove('good', 'bad'); fbSet(fb, '', 'One good version: ' + txh(show(it.x)), show(it.x)); },
      finalAnswer: function () { return 'One good version: ' + txh(show(it.x)) + why(it); }, answerHtml: function () { return ''; }
    };
    return u;
  }

  function buildMatch(items) {
    var n = items.length, perm = shuffled(n, items.map(function (i) { return i.x; }).join('|')), pairs = [], status = [], sel = null, L = [], R = [], rows = [], units = [], i;
    var node = D.el('div', 'board'), lc = D.el('div', 'stack'), rc = D.el('div', 'stack');
    lc.setAttribute('role', 'group'); lc.setAttribute('aria-label', D.lang.name); rc.setAttribute('role', 'group'); rc.setAttribute('aria-label', 'Meanings');
    node.appendChild(lc); node.appendChild(rc);
    function letter(i) { return String.fromCharCode(65 + i % 26); }
    function holder(k) { for (var j = 0; j < n; j++) if (pairs[j] === k) return j; return -1; }
    function paint() {
      for (var i = 0; i < n; i++) {
        var k = pairs[i], glyph = status[i] === 'good' ? ' ✓' : status[i] === 'bad' ? ' ✗' : '';
        L[i].firstChild.textContent = k >= 0 ? letter(i) : '·'; L[i].lastChild.textContent = glyph;
        L[i].setAttribute('aria-pressed', sel && sel.s === 'l' && sel.i === i ? 'true' : 'false');
        L[i].classList.remove('good', 'bad'); if (status[i] && k >= 0) L[i].classList.add(status[i]);
        if (!(k >= 0)) L[i].lastChild.textContent = '';
        L[i].setAttribute('aria-label', items[i].x + (k >= 0 ? ', paired with ' + items[perm[k]].en : ', not paired') + (status[i] === 'bad' ? ', wrong' : status[i] === 'good' ? ', right' : ''));
      }
      for (var m = 0; m < n; m++) {
        var j = holder(m); R[m].firstChild.textContent = j >= 0 ? letter(j) : '·';
        R[m].setAttribute('aria-pressed', sel && sel.s === 'r' && sel.i === m ? 'true' : 'false');
        R[m].classList.remove('good', 'bad'); if (j >= 0 && status[j]) R[m].classList.add(status[j]);
      }
    }
    function lockedAt(i) { return units[i].locked; }
    function pair(i, k) { pairs[i] = k; status[i] = ''; sel = null; paint(); if (units[i].changed) units[i].changed(); }
    function unpair(i) { pairs[i] = -1; status[i] = ''; if (units[i].changed) units[i].changed(); }
    function clickL(i) {
      if (lockedAt(i)) return;
      if (pairs[i] >= 0) { unpair(i); sel = { s: 'l', i: i }; paint(); return; }
      if (sel && sel.s === 'r') { pair(i, sel.i); return; }
      sel = sel && sel.s === 'l' && sel.i === i ? null : { s: 'l', i: i }; paint();
    }
    function clickR(k) {
      var j = holder(k); if (j >= 0) { if (lockedAt(j)) return; unpair(j); }
      if (sel && sel.s === 'l') { pair(sel.i, k); return; }
      sel = sel && sel.s === 'r' && sel.i === k ? null : { s: 'r', i: k }; paint();
    }
    function cell(text, fn) { var b = D.btn('', 'opt', fn), a = D.el('b', 'tag', '·'), t = D.el('span', 'tx', text), g = D.el('span'); b.appendChild(a); b.appendChild(document.createTextNode(' ')); b.appendChild(t); b.appendChild(g); b.setAttribute('aria-pressed', 'false'); return b; }
    items.forEach(function (it, i) {
      pairs[i] = -1; status[i] = '';
      var row = D.el('div', 'row'), b = cell(it.x, function () { clickL(i); }), t = b.querySelector('.tx'); t.lang = D.lang.bcp; t.dir = D.lang.dir;
      /* the last child is the glyph span: keep it last so paint() can set it */
      L.push(b); row.appendChild(b); lc.appendChild(row); rows.push(row);
      var fb = fbNode(row, b); fb.style.flexBasis = '100%';
      units.push({
        el: row, kind: 'match',
        get: function () { return pairs[i]; }, put: function (v) { var k = typeof v === 'number' && v >= 0 && v < n && holder(v) < 0 ? v : -1; pairs[i] = k; paint(); }, empty: function () { return pairs[i] < 0; },
        grade: function () { if (pairs[i] < 0) return { ok: false, fb: '', q: it.x, x: it.en, given: '', rule: '' }; var ok = perm[pairs[i]] === i; return { ok: ok, fb: ok ? '' : 'Not this one.', say: ok ? it.x : null, q: it.x, x: it.en, given: items[perm[pairs[i]]].en, rule: '' }; },
        lock: function (on) { units[i].locked = on; L[i].disabled = on; var k = pairs[i]; if (k >= 0) R[k].disabled = on; if (!on) R.forEach(function (r) { r.disabled = false; }); },
        mark: function (cls, html, say) {
          status[i] = cls || ''; paint(); fbSet(fb, cls === 'bad' ? 'bad' : '', html, say);
        },
        reveal: function () { var k = perm.indexOf(i), h = holder(k); if (h >= 0 && h !== i) pairs[h] = -1; pairs[i] = k; status[i] = ''; paint(); fbSet(fb, '', ''); var sb = D.sayBtn(it.x); if (sb) fb.appendChild(sb); },
        answerHtml: function () { return 'Correct: ' + txh(it.x) + ' = ' + D.esc(it.en); }
      });
    });
    perm.forEach(function (idx, k) { R.push(cell(items[idx].en, function () { clickR(k); })); rc.appendChild(R[k]); });
    paint();
    return { node: node, units: units };
  }

  function mkPersonal(it, li) {
    var q = D.el('div', 'q', it.prompt); li.appendChild(q);
    var ta = D.input({ area: true, rows: 5, label: it.prompt }), checks = it.checks || [], ul = D.el('div', 'checks'), lis = [];
    li.appendChild(ta);
    checks.forEach(function (c) {
      var l = D.el('div', 'chk'), mk = D.el('span', 'chkmark', '\u25cb'), tx = D.el('span', 'chktx', c.label || c.type);
      l.style.cssText = 'display:flex;gap:8px;padding:4px 0;width:100%'; mk.style.cssText = 'flex:none;width:1.2em;color:var(--muted)'; tx.style.cssText = 'flex:1;min-width:0';
      l.appendChild(mk); l.appendChild(tx); ul.appendChild(l); lis.push(l);
    });
    if (checks.length) { ul.style.cssText = 'display:block;width:100%'; li.appendChild(ul); }
    var fb = fbNode(li, ta), model = D.el('div', 'model'), shown = false;
    model.hidden = true; model.style.whiteSpace = 'pre-wrap'; model.appendChild(D.el('b', 'small muted', 'A model to compare with')); model.appendChild(D.el('br'));
    model.appendChild(D.target(it.model || '')); li.appendChild(model);
    function live() { var t = ta.value; checks.forEach(function (c, i) {
        var r = D.check(c, t), on = !!(t.trim() && r.pass), l = lis[i];
        l.classList.toggle('ok', on); l.firstChild.textContent = on ? '\u2713' : '\u25cb'; l.firstChild.style.color = on ? 'var(--good)' : 'var(--muted)';
        l.lastChild.textContent = (c.label || c.type) + (r.detail && !r.pass ? ' (' + r.detail + ')' : '');
      }); }
    function showModel() { model.hidden = false; shown = true; }
    var u = {
      kind: '', free: true, get: function () { return ta.value; }, put: function (v) { ta.value = v || ''; live(); }, empty: function () { return !ta.value.trim(); },
      grade: function () {
        var t = ta.value, miss = checks.filter(function (c) { return !D.check(c, t).pass; });
        if (!miss.length) return { ok: true, fb: 'Good. Compare with the model below.', q: it.prompt, x: '', given: t, rule: '', noerr: true };
        return { ok: false, fb: 'Still to cover: ' + D.esc(miss.map(function (c) { return c.label || c.type; }).join('; ').replace(/[.]+$/, '')) + '.', q: it.prompt, x: '', given: t, rule: '', noerr: true };
      },
      lock: function (on) { lockFields(u, [ta], on); },
      mark: function (cls, html, say) { ta.classList.remove('good', 'bad'); if (cls) ta.classList.add(cls); fbSet(fb, cls, html, say); if (cls === 'good') showModel(); },
      reveal: function () { showModel(); fbSet(fb, '', 'Here is a model to compare with.'); },
      finalShow: showModel, answerHtml: function () { return ''; }
    };
    ta.addEventListener('input', function () { live(); if (u.changed) u.changed(); });
    live();
    return u;
  }

  /* fix: a line with one or more mistakes, already in the box; the learner puts it right. Sending it unchanged is not a try. */
  function sameSpace(s) { return String(s == null ? '' : s).normalize('NFC').replace(/\u0301/g, '').replace(/[’‘`]/g, "'").replace(/\s+/g, ' ').trim(); }
  function noPunct(s) { return sameSpace(s).toLowerCase().replace(/[.,;:!?¿¡…«»“”"()؟،؛]/g, ' ').replace(/\s+/g, ' ').trim(); }
  function mkFix(it, li) {
    if (it.en) li.appendChild(D.el('div', 'q', it.en));
    var forms = [it.x].concat(it.alts || []), long = nWords(it.bad) >= 6, inp = D.input(long ? { area: true, rows: Math.max(2, Math.ceil(it.bad.length / 62)), label: 'Correct this: ' + it.bad } : { label: 'Correct this: ' + it.bad });
    if (long) inp.addEventListener('input', function () { inp.style.height = 'auto'; inp.style.height = Math.min(inp.scrollHeight + 2, 320) + 'px'; });
    inp.dataset.line = '1'; inp.value = it.bad; li.appendChild(inp);
    /* when the grader would forgive the mistake itself (an accent, a capital), the correction has to be exact */
    var strict = D.grade(it.bad, { x: it.x, alts: it.alts, tr: it.tr }).ok, norm = forms.some(function (f) { return noPunct(f) === noPunct(it.bad); }) ? sameSpace : noPunct;
    function unchanged() { return sameSpace(inp.value) === sameSpace(it.bad); }
    var fb = fbNode(li, inp), qk = 'Correct this: ' + it.bad, u = {
      kind: 'fix', item: it, qkey: qk, x: show(it.x), fbEl: fb,
      get: function () { return inp.value; }, put: function (v) { inp.value = v == null ? it.bad : v; },
      empty: function () { return !inp.value.trim() || unchanged(); },
      emptyText: function () { return unchanged() ? 'Nothing changed yet.' : 'You left this empty.'; },
      grade: function (at) {
        var r = typedResult(it, inp.value, qk, at);
        if (r.ok && strict && !forms.some(function (f) { return norm(f) === norm(inp.value); })) { r.ok = false; r.fb = 'Not quite.'; if (at == null || at >= 2) r.fb += ' ' + D.diff(inp.value, bestForm(it, inp.value)) + answer(); }
        return r;
      },
      lock: function (on) { lockFields(u, [inp], on); },
      mark: function (cls, html, say) { inp.classList.remove('good', 'bad'); if (cls) inp.classList.add(cls); fbSet(fb, cls, html, say); if (cls === 'good') fb.insertAdjacentHTML('beforeend', why(it)); },
      reveal: function () { inp.classList.remove('good', 'bad'); fbSet(fb, '', 'Answer: ' + txh(show(it.x)), show(it.x)); fb.insertAdjacentHTML('beforeend', '<div>' + D.diff(inp.value.trim() ? inp.value : it.bad, bestForm(it, inp.value || it.bad)) + '</div>' + why(it)); },
      finalAnswer: function () { return 'Answer: ' + txh(show(it.x)) + why(it); }, answerHtml: function () { return unchanged() || !inp.value.trim() ? D.diff(it.bad, show(it.x)) + why(it) : ''; }
    };
    /* differences that folding hides are said in full */
    function answer() { return strict ? ' <span class="why">Answer: ' + txh(show(it.x)) + '</span>' : ''; }
    inp.addEventListener('input', function () { if (u.changed) u.changed(); });
    return u;
  }
  /* a question about something heard: options, or a typed answer. True and false stay in the order they were written. */
  function mkHear(it, li) {
    if (!it.options) {
      var t = mkType({ en: it.q, x: (it.accept || [])[0] || '', alts: (it.accept || []).slice(1), why: it.why, label: 'Answer to: ' + it.q }, li), g0 = t.grade;
      t.grade = function (at) { var r = g0(at); if (!r.ok && D.holds(t.get(), it.accept)) { r.ok = true; r.fb = 'Right. The short answer: ' + txh(show((it.accept || [])[0])) + stop((it.accept || [])[0]); } if (!r.ok && at != null && at < 2 && !/spelling|accent|how it ends|verb form/.test(r.fb)) r.fb = 'Not quite. ' + D.esc(it.again || 'Listen again.'); return r; };
      return t;
    }
    var u = mkChoose(it, li);
    if (it.options.every(function (o) { return /^(true|false|not said)$/i.test(String(o)); })) { var box = li.querySelector('.opts'), bs = [].slice.call(box.children); it.options.forEach(function (o) { box.appendChild(bs.filter(function (b) { return b.textContent === o; })[0]); }); }
    return u;
  }

  /* questions of several kinds in one list: items are {kind, item} */
  var MK = { choose: mkChoose, type: mkType, gap: mkGap, order: mkOrder, fix: mkFix };
  var KINDLINE = { choose: KINDS.choose, type: 'Say it in LANG', gap: KINDS.gap, order: KINDS.order, fix: KINDS.fix };
  D.canMix = function (k) { return !!MK[k]; };
  D.sets.mixed = function (items) {
    return listOf(items, function (o, li) {
      li.appendChild(D.el('div', 'small muted mixkind', (o.kind === 'type' && o.item.label ? KINDS.type : KINDLINE[o.kind]).replace('LANG', D.lang.name)));
      return MK[o.kind](o.item, li);
    });
  };
  D.sets.choose = function (items) { return listOf(items, mkChoose); };
  D.sets.type = function (items) { return listOf(items, mkType); };
  D.sets.gap = function (items) { return listOf(items, mkGap); };
  D.sets.order = function (items) { return listOf(items, mkOrder); };
  D.sets.fix = function (items) { return listOf(items, mkFix); };
  D.sets.hear = function (items) { return listOf(items, mkHear); };
  D.sets.match = buildMatch;
  D.sets.personal = function (items) { return listOf(items, mkPersonal); };

  /* "Mine means the same": a button for any typed or translated line of 3 or more words. Adds itself to host; onAccept(x) runs when pressed.
     Returns the button, or null when the line is too short for it. Pages: Desk.selfAccept(fbNode, modelText, function () { count it right }). */
  D.selfAccept = function (host, x, onAccept) {
    if (!host || nWords(x) < 3) return null;
    var b = D.btn('Mine means the same', 'btn small ghost', function () { if (b.parentNode) b.parentNode.removeChild(b); onAccept(x); });
    host.appendChild(document.createTextNode(' ')); host.appendChild(b); return b;
  };

  /* ---- persistence ---- */
  function loadAns(key) { var a = D.get('ans', {})[key]; return Array.isArray(a) ? a : []; }
  function saveAns(key, st) { D.update('ans', {}, function (o) { o[key] = st.map(function (s) { var r = { a: s.a, s: s.s, t: s.t }; if (s.m) r.m = 1; if (s.rd) r.r = 1; return r; }); }); }

  /* ---- keyboard: Enter to next field, Cmd/Ctrl+Enter to check, Esc to leave ---- */
  function keyNav(root, onCheck, finalBtn) {
    root.addEventListener('keydown', function (e) {
      var t = e.target;
      if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) { e.preventDefault(); onCheck(); return; }
      if (e.key === 'Escape' && t && t.blur && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA')) { t.blur(); return; }
      if (e.key === 'Enter' && t && (t.tagName === 'INPUT' || t.dataset.line) && t.classList.contains('field')) {
        e.preventDefault();
        var f = Array.prototype.filter.call(root.querySelectorAll('input.field, textarea.field'), function (x) { return !x.disabled; }), at = f.indexOf(t);
        if (f[at + 1]) f[at + 1].focus(); else if (finalBtn && finalBtn()) finalBtn().focus();
      }
    });
  }

  /* ---- one set ---- */
  function makeSet(ch, set, setKey, opts, onDone) {
    opts = opts || {};
    var kind = set.kind, B = D.sets[kind], root = D.el('section', 'set');
    root.setAttribute('aria-label', set.title || KINDS[kind] || kind);
    if (set.title) root.appendChild(D.el('h3', null, set.title));
    if (set.help) root.appendChild(D.el('p', 'muted small', set.help));
    if (!B) { root.appendChild(D.el('p', 'muted', 'This kind of exercise is not available here.')); return { node: root, units: [], st: [], check: function () { }, redo: function () { return { n: 0 }; }, tally: function () { return { right: 0, look: 0, open: 0, left: 0, total: 0 }; } }; }
    var built = B(set.items || [], { ch: ch, setKey: setKey }), units = built.units, saved = loadAns(setKey), wasDone = false;
    root.appendChild(built.node);
    var st = units.map(function (u, i) { return { a: null, s: (saved[i] && saved[i].s) || '', t: (saved[i] && saved[i].t) || 0, m: (saved[i] && saved[i].m) || 0, rd: (saved[i] && saved[i].r) || 0 }; });
    var status = D.el('div', 'small muted'), checkBtn, showBtn, said3 = opts.words || ['Set done.', ' to fix, then check again.', 'These lines did not work out. Use Show answers to see them.'];
    status.setAttribute('role', 'status'); status.tabIndex = -1;

    function sync() { units.forEach(function (u, i) { st[i].a = u.get(); }); saveAns(setKey, st); }
    function isDone() { return st.every(function (s) { return s.s === 'ok' || s.s === 'shown'; }); }
    function refresh() {
      var bad = st.filter(function (s) { return s.s === 'bad'; }).length, d = isDone();
      if (checkBtn) { checkBtn.disabled = d; showBtn.hidden = opts.onShow ? !!opts.shown || !st.some(function (s) { return s.s; }) : !bad; }
      var open = st.filter(function (s) { return s.s === 'bad' && s.t < 2; }).length;
      if (!opts.test) { var line = d ? said3[0] : bad ? score() + ' ' + (open ? (/^ /.test(said3[1]) ? open + said3[1] : said3[1]) : said3[2]) : ''; if (status.textContent !== line) status.textContent = line; }
      if (d && !wasDone && onDone && !opts.quiet) onDone(set);
      wasDone = d;
      if (opts.onState) opts.onState();
    }
    /* the one line that is read out: how many are right, and which to look at (in a list the questions have numbers) */
    function score() {
      var ok = st.filter(function (s) { return s.s === 'ok'; }).length, nos = [], un = kind === 'match' ? units.filter(function (u, i) { return st[i].s === 'bad' && u.empty(); }).length : 0; st.forEach(function (s, i) { if (s.s === 'bad') nos.push(i + 1); });
      var list = nos.length > 1 ? nos.slice(0, -1).join(', ') + ' and ' + nos[nos.length - 1] : String(nos[0]);
      return ok + ' of ' + st.length + ' right.' + (un ? ' ' + un + ' not joined yet.' : '') + (st.length > 1 && kind !== 'match' ? ' Look at ' + list + '.' : '');
    }
    /* a button that has done its work is gone: the focus goes to the status line */
    function settle() { var a = document.activeElement; if (!opts.test && (!a || a === document.body || a.disabled || a.hidden || !a.isConnected || !a.getClientRects().length)) status.focus({ preventScroll: true }); }
    function ref(i) { return setKey + '#' + (i + 1); }
    function errQ(u, q) { return (u.item && u.item._q) || q; }
    function errRef(u, i) { return (u.item && u.item._ref) || ref(i); }
    function addMine(u, i) {
      if (opts.noErr || !u.canMine || !u.fbEl || st[i].m || u.empty() || !D.mineOk(u.get(), u.item)) return;
      D.selfAccept(u.fbEl, u.x, function () {
        st[i].s = 'ok'; st[i].m = 1; u.mark('good', 'Counted as yours. One good version: ' + txh(u.x), null); u.lock(true); D.errorDrop(errRef(u, i), errQ(u, u.qkey)); if (opts.onRight) opts.onRight(u, i, true); sync(); refresh(); settle();
      });
    }
    function mark(u, i, g) {
      var s = st[i];
      if (g.ok) { s.s = 'ok'; u.mark('good', g.fb, g.say); u.lock(true); if (!opts.noErr) D.errorClear(errRef(u, i), errQ(u, g.q)); }
      else {
        s.s = 'bad'; var extra = opts.test && u.answerHtml ? ' ' + u.answerHtml() : '';
        u.mark('bad', g.fb + extra, null);
        if (!g.noerr && !opts.noErr) {
          if (opts.onWrong) opts.onWrong(u, i);
          var e = { ref: errRef(u, i), q: errQ(u, g.q), x: g.x, given: g.given, rule: g.rule };
          if (u.kind && !opts.plainErr) { e.kind = u.kind; if (u.item) { e.item = JSON.parse(JSON.stringify(u.item)); e.item._ref = e.ref; delete e.item._salt; } }
          D.error(e);
        }
        if (s.t >= 2) u.lock(true);
        addMine(u, i);
      }
      if (g.ok && opts.onRight) opts.onRight(u, i, opts.test || s.t <= 1);
      if (opts.test && u.finalShow) u.finalShow();
    }
    /* left empty: a test gives the answer there too; a pair not joined is no mistake */
    function emptied(u) {
      if (opts.test) { u.mark('bad', 'No answer. ' + (u.finalAnswer ? u.finalAnswer() : u.answerHtml ? u.answerHtml() : ''), null); return; }
      if (u.kind === 'match') { u.mark('', '', null); return; }
      u.mark('bad', u.emptyText ? u.emptyText() : 'You left this empty.', null);
    }
    function check() {
      units.forEach(function (u, i) {
        var s = st[i]; if (s.s === 'ok' || s.s === 'shown' || (s.s === 'bad' && s.t >= 2)) return;
        if (u.empty()) {
          s.s = 'bad'; if (opts.test) { s.t = 2; u.lock(true); }
          emptied(u); return;
        }
        s.t = opts.test ? 2 : s.t + 1; mark(u, i, u.grade(s.t));
      });
      sync(); refresh(); if (opts.onCheck) opts.onCheck(); settle(); if (!opts.test) toBad();
    }
    /* the first line to fix comes into view, where it is not */
    function toBad() {
      var k = st.map(function (s) { return s.s === 'bad'; }).indexOf(true); if (k < 0 || !units[k].el || !units[k].el.getBoundingClientRect) return;
      var r = units[k].el.getBoundingClientRect(); if (r.top < 74 || r.bottom > window.innerHeight) units[k].el.scrollIntoView({ block: 'center' });
    }
    function showAll() {
      units.forEach(function (u, i) { if (st[i].s === 'ok') return; u.reveal(); u.lock(true); st[i].s = 'shown'; addMine(u, i); });
      if (opts.onShow) { opts.shown = true; opts.onShow(); }
      sync(); refresh(); settle();
    }
    units.forEach(function (u, i) { u.changed = function () { sync(); refresh(); }; });
    /* restore */
    units.forEach(function (u, i) {
      var s = saved[i]; if (!s) return;
      if (s.a != null) u.put(s.a);
      if (s.m && s.s === 'ok' && u.canMine) { u.mark('good', 'Counted as yours. One good version: ' + txh(u.x), null); u.lock(true); st[i].m = 1; st[i].a = u.get(); return; }
      if (s.s === 'ok') { var g = u.grade(); if (g.ok) { u.mark('good', g.fb, g.say); u.lock(true); } else { st[i].s = ''; } }
      else if (s.s === 'shown') { u.reveal(); u.lock(true); addMine(u, i); }
      else if (s.s === 'bad') {
        if (u.empty()) emptied(u);
        else { var g2 = u.grade(st[i].t); if (g2.ok) { st[i].s = ''; } else u.mark('bad', g2.fb + (opts.test && u.answerHtml ? ' ' + u.answerHtml() : ''), null); }
        if (st[i].t >= 2) u.lock(true);
        addMine(u, i);
        if (opts.test && u.finalShow) u.finalShow();
      }
      st[i].a = u.get();
    });
    wasDone = isDone() && st.length > 0;
    if (!opts.test) {
      var act = D.el('div', 'row'); act.style.marginTop = '10px';
      checkBtn = D.btn('Check', 'btn primary', check); showBtn = D.btn(opts.showLabel || 'Show answers', 'btn', showAll); showBtn.hidden = true;
      act.appendChild(checkBtn); act.appendChild(showBtn); act.appendChild(status); root.appendChild(act);
      keyNav(root, check, function () { return checkBtn.disabled ? null : checkBtn; });
      refresh(); wasDone = isDone() && st.length > 0;
    }
    function firstTime(s) { return !s.rd && s.s === 'ok' && s.t <= 1 && !s.m; }
    /* asks again only what is not right. Free writing is never cleared, and the first attempt is not forgotten (rd). */
    function redo() {
      var n = 0, first = null;
      units.forEach(function (u, i) {
        var s = st[i]; if (u.free || s.s !== 'shown' && !(s.s === 'bad' && s.t > 0)) return;
        u.lock(false); u.put(null); u.mark('', '', null); s.s = ''; s.t = 0; s.m = 0; s.rd = 1; n++; if (!first) first = u.el || root;
      });
      sync(); refresh(); return { n: n, first: first };
    }
    /* right: first time. again: right after another try. mine: counted as yours. look: answered and not right (a wrong answer, or the answers shown after one).
       seen: the answers were shown before any try. open: not answered. left: not right, shown or accepted yet */
    function tally() {
      var r = { right: 0, again: 0, mine: 0, look: 0, free: 0, seen: 0, open: 0, redo: 0, left: 0, total: st.length };
      st.forEach(function (s, i) {
        if (s.s === 'ok') { if (s.m) r.mine++; else if (firstTime(s)) r.right++; else r.again++; }
        else if (s.s === 'shown' && !s.t && !s.rd) r.seen++;
        else if (s.s && s.t) { if (units[i].free) { r.free++; } else r.look++; }
        else { r.open++; if (s.rd) r.redo++; }
        if (s.s !== 'ok' && s.s !== 'shown') r.left++;
      });
      return r;
    }
    function firstLeft() { var k = st.map(function (s) { return !s.s || s.s === 'bad'; }).indexOf(true); return k < 0 ? null : units[k].el || root; }
    return { node: root, units: units, st: st, check: check, sync: sync, items: set.items || [], redo: redo, tally: tally, firstLeft: firstLeft };
  }

  /* opts for pages that build on a set: words [done, fix, stuck], showLabel, onShow (the show button stays until pressed), shown, plainErr (no practising out of context), onState, onCheck (after every press of Check) */
  D.setInst = function (ch, set, setKey, opts) { return makeSet(ch, set, setKey, opts || {}, null); };
  D.setView = function (ch, set, setKey, onDone) { return makeSet(ch, set, setKey, {}, onDone).node; };

  /* ---- blocks ---- */
  function say(parent, x) { var b = D.sayBtn(x); if (b) { if (parent.tagName === 'TD' && String(x).length < 24) parent.style.whiteSpace = 'nowrap'; parent.appendChild(document.createTextNode(' ')); parent.appendChild(b); } }
  function tabs(b) {
    var id = 'tb' + (++uid), wrap = D.el('div', 'tabset'), list = D.el('div', 'tabs'), panels = [], btns = [];
    list.setAttribute('role', 'tablist');
    function pick(i, focus) {
      btns.forEach(function (x, k) { var on = k === i; x.setAttribute('aria-selected', on ? 'true' : 'false'); x.tabIndex = on ? 0 : -1; panels[k].hidden = !on; });
      if (focus) btns[i].focus();
    }
    (b.tabs || []).forEach(function (t, i) {
      var tab = D.btn(t.label, '', function () { pick(i); });
      tab.setAttribute('role', 'tab'); tab.id = id + 't' + i; tab.setAttribute('aria-controls', id + 'p' + i);
      tab.addEventListener('keydown', function (e) {
        var n = btns.length, k = null;
        if (e.key === 'ArrowRight') k = (i + 1) % n; else if (e.key === 'ArrowLeft') k = (i + n - 1) % n; else if (e.key === 'Home') k = 0; else if (e.key === 'End') k = n - 1;
        if (k != null) { e.preventDefault(); pick(k, true); }
      });
      var p = D.el('div', 'tabpanel'); p.id = id + 'p' + i; p.setAttribute('role', 'tabpanel'); p.setAttribute('aria-labelledby', tab.id);
      (t.blocks || []).forEach(function (bb) { p.appendChild(block(bb)); });
      btns.push(tab); panels.push(p); list.appendChild(tab);
    });
    wrap.appendChild(list); panels.forEach(function (p) { wrap.appendChild(p); }); if (btns.length) pick(0);
    return wrap;
  }
  var VOS = /(^|[^\wáéíóúñ])vosotr[oa]s(?![\wáéíóúñ])/i;
  function hideRow(r) { return D.lang.code === 'es' && !(D.setting && D.setting('vosotros')) && r.some(function (c) { return VOS.test(plain(c)); }); }
  var SPK = /^\s*([^\s:][^:]{0,23}):\s+(\S[\s\S]*)$/;
  function conversation(items) {
    if (items.length < 2 || !items.every(function (it) { return SPK.test(it.x || ''); })) return null;
    var wrap = D.el('div', 'conv'), lines = [], who = [], bars = [], play = null, live = null;
    items.forEach(function (it) {
      var m = SPK.exec(it.x), en = SPK.exec(it.en || ''), sp = m[1].trim(), side = who.indexOf(sp); if (side < 0) { who.push(sp); side = who.length - 1; }
      var bub = D.el('div', 'bubble' + (side % 2 ? ' me' : '')), r = D.el('div');
      var bn = D.el('b', 'small muted', sp); if (D.guess(sp) === 'x') bn.lang = D.lang.bcp; bub.appendChild(bn); bub.appendChild(D.el('br'));
      r.appendChild(D.target(m[2])); say(r, m[2]); if (it.tr) { r.appendChild(D.el('br')); r.appendChild(D.el('span', 'tr', it.tr)); }
      bub.appendChild(r); bub.appendChild(D.el('div', 'muted small', en ? en[2] : (it.en || '')));
      wrap.appendChild(bub); lines.push(m[2]); bars.push(bub);
    });
    play = D.btn('Play the conversation', 'btn small', function () {
      if (live) { live.stop = true; live = null; if (D.stopAudio) D.stopAudio(); play.textContent = 'Play the conversation'; bars.forEach(function (x) { x.style.outline = ''; }); return; }
      var run = { stop: false }, i = 0; live = run; play.textContent = 'Stop';
      function done() { if (live === run) live = null; play.textContent = 'Play the conversation'; bars.forEach(function (x) { x.style.outline = ''; }); }
      (function next() {
        bars.forEach(function (x) { x.style.outline = ''; });
        if (run.stop || i >= lines.length) { done(); return; }
        bars[i].style.outline = '2px solid var(--accent, currentColor)';
        var p; try { p = D.say(lines[i++]); } catch (e) { p = null; }
        Promise.resolve(p).then(next, next);
      })();
    });
    wrap.insertBefore(play, wrap.firstChild); play.style.marginBottom = '8px';
    return wrap;
  }
  /* any list of blocks -> one node (grammar pages use this) */
  D.renderBlocks = function (blocks) { var n = D.el('div', 'blocks'); (blocks || []).forEach(function (b) { n.appendChild(block(b)); }); return n; };
  function block(b) {
    switch (b.t) {
      case 'h': return D.el('h2', null, b.text);
      case 'p': return richEl('p', null, b.html);
      case 'note': return richEl('div', 'note', b.html);
      case 'model': var m = D.el('div', 'model'); if (b.title) m.appendChild(D.el('h3', null, b.title)); m.appendChild(rich(b.html)); return m;
      case 'list': var ul = D.el('ul'); (b.items || []).forEach(function (h) { ul.appendChild(richEl('li', null, h)); }); return ul;
      case 'ex':
        var conv = conversation(b.items || []); if (conv) return conv;
        var ex = D.el('ul', 'exs');
        (b.items || []).forEach(function (it) {
          var li = D.el('li'), l = D.el('div'); l.appendChild(D.target(it.x)); say(l, it.x);
          if (it.tr) { l.appendChild(D.el('br')); l.appendChild(D.el('span', 'tr', it.tr)); }
          li.appendChild(l); li.appendChild(D.el('div', 'muted', it.en || '')); ex.appendChild(li);
        });
        return ex;
      case 'table':
        var wrap = D.el('div', 'tablewrap'), tb = D.el('table', 't'), tc = b.targetCols || [];
        if (b.head && b.head.length) { var tr0 = D.el('tr'); b.head.forEach(function (h) { var th = D.el('th', null, plain(h)); th.scope = 'col'; tr0.appendChild(th); }); var th0 = D.el('thead'); th0.appendChild(tr0); tb.appendChild(th0); }
        var body = D.el('tbody');
        (b.rows || []).forEach(function (r) {
          if (hideRow(r)) return;
          var tr = D.el('tr');
          r.forEach(function (cell, ci) {
            var td = D.el('td');
            if (tc.indexOf(ci) >= 0) { var x = plain(cell); td.appendChild(D.target(x)); say(td, x); } else td.appendChild(rich(cell));
            tr.appendChild(td);
          });
          body.appendChild(tr);
        });
        tb.appendChild(body); wrap.appendChild(tb); return wrap;
      case 'tabs': return tabs(b);
    }
    return document.createDocumentFragment();
  }

  /* where the answers of a set are kept. Sets cut in pieces carry their own key (k). */
  D.setKey = function (c, L, s, i) { return c.id + '/' + L.id + '/' + (s.k != null ? s.k : i); };
  /* ---- lesson screen ---- */
  function wordsList(c, L) {
    var ref = c.id + '/lesson/' + L.id, words = (L.words || []).filter(function (w) { return !hideRow([w.x]); }), saved = {};
    D.get('words', []).forEach(function (w) { saved[w.x] = 1; });
    var ul = D.el('ul', 'words2'); ul.style.cssText = 'list-style:none;padding:0;margin:8px 0 18px';
    words.forEach(function (w) {
      var li = D.el('li'), a = D.el('span', 'wx');
      li.style.cssText = 'break-inside:avoid;padding:4px 0;border-bottom:1px dotted var(--line)';
      a.appendChild(D.target(w.x)); say(a, w.x); li.appendChild(a);
      if (w.tr) li.appendChild(D.el('span', 'tr', ' ' + w.tr));
      li.appendChild(D.el('span', 'muted', ' ' + w.en));
      if (w.info) li.appendChild(D.el('span', 'small muted winfo', ' ' + w.info));
      var btn = D.btn(saved[w.x] ? 'Saved' : 'Save', 'btn small ghost', function () {
        D.update('words', [], function (list) { if (!list.some(function (e) { return e.x === w.x; })) list.unshift({ x: w.x, en: w.en, ts: D.now(), ref: ref }); });
        btn.textContent = 'Saved'; btn.disabled = true;
      });
      btn.setAttribute('aria-label', 'Save ' + w.x + ' to the notebook'); btn.disabled = !!saved[w.x]; btn.style.marginInlineStart = '8px'; li.appendChild(btn); ul.appendChild(li);
    });
    return ul;
  }
  D.screen('part:lesson', function (host, args) {
    var c = args.ch, L = args.item; if (!L) { host.appendChild(D.el('p', 'muted', 'There are no lessons in this unit yet.')); return; }
    var list = args.list || c.lessons || [], at = list.indexOf(L) + 1;
    if (D.stepHeader) D.stepHeader(host, c, 'lesson', L);
    else { host.appendChild(D.el('div', 'tag', c.band + ' ' + c.n + (at ? ' · Lesson ' + at + ' of ' + list.length : ''))); host.appendChild(D.el('h1', null, L.title)); }
    var nav = D.el('div', 'row'), secs = {};
    function jump(label, key) { var b = D.btn(label, 'btn small', function () { if (secs[key]) secs[key].scrollIntoView({ block: 'start' }); }); nav.appendChild(b); }
    host.appendChild(nav);
    var exp = D.el('section'); secs.e = exp; host.appendChild(exp);
    exp.appendChild(D.el('h2', null, 'Explanation'));
    if (L.canDo) exp.appendChild(D.el('p', 'muted', 'You will be able to: ' + L.canDo));
    if (L.intro) exp.appendChild(D.el('p', 'intro', L.intro));
    var bl = D.renderBlocks(L.blocks), kids = [].slice.call(bl.children), between = (L.sets || []).some(function (s) { return s.after != null; }); exp.appendChild(bl);
    if (D.topicLinks) D.topicLinks(exp, L);
    jump('Explanation', 'e');
    /* where there is something to do between the explanations, the words come before them */
    if ((L.words || []).length) { var ws = D.el('section'); secs.w = ws; ws.appendChild(D.el('h2', null, 'Words')); ws.appendChild(wordsList(c, L)); if (between) { exp.insertBefore(ws, bl); } else host.appendChild(ws); jump('Words', 'w'); }
    var sets = L.sets || [], insts = [], ready = false, sumNode = D.el('div', 'panel');
    var ps = D.el('section'); secs.p = ps; host.appendChild(ps);
    if (sets.length) { ps.appendChild(D.el('h2', null, 'Practice')); jump('Practice', 'p'); }
    function tally() { var t = { right: 0, again: 0, mine: 0, look: 0, free: 0, seen: 0, open: 0, redo: 0, left: 0, total: 0 }; insts.forEach(function (x) { var r = x.tally(); Object.keys(t).forEach(function (k) { t[k] += r[k]; }); }); return t; }
    function doneN(t) { return t.total - t.open - t.seen; }
    function doneLine(t) {
      var d = doneN(t), o = []; if (!d) return t.seen ? t.seen + ' seen, 0 of ' + t.total + ' done by you.' : '0 of ' + t.total + ' done.';
      o.push(t.right + ' right first time'); if (t.again) o.push(t.again + ' right after another try'); if (t.mine) o.push(t.mine + ' counted as yours'); if (t.seen) o.push(t.seen + ' only seen');
      return d + ' of ' + t.total + ' done: ' + o.join(', ') + '.';
    }
    /* the panel stays on the page whenever something has been answered, also when the lesson is reopened */
    function summary() {
      D.clear(sumNode); var t = tally();
      if (ready && t.total) { if (doneN(t) || D.gotOf(c.id, 'lesson', L.id)) D.setGot(c.id, 'lesson', L.id, doneN(t), t.total); if (doneN(t) === t.total && !D.isDone(c.id, 'lesson', L.id)) D.done(c.id, 'lesson', L.id); }
      sumNode.hidden = !t.total || (t.open === t.total && !D.isDone(c.id, 'lesson', L.id));
      sumNode.appendChild(D.el('h3', null, 'How this lesson went'));
      sumNode.appendChild(D.el('p', 'lead', doneLine(t)));
      if (t.look + t.seen) {
        var r = D.el('p', null, [t.look ? t.look + (t.look === 1 ? ' answer' : ' answers') + ' to put right' : '', t.seen ? t.seen + ' seen, not done by you' : ''].filter(Boolean).join(', ') + '. '); r.appendChild(D.btn('Redo these', 'btn small', function () {
          var first = null; insts.forEach(function (x) { var o = x.redo(); if (o.n && !first) first = o.first; }); summary(); if (first) { first.scrollIntoView({ block: 'center' }); var f0 = first.querySelector('input,textarea,button:not(:disabled)'); if (f0) f0.focus({ preventScroll: true }); }
        })); sumNode.appendChild(r);
      }
      if (t.free) sumNode.appendChild(D.el('p', 'muted', t.free === 1 ? 'One text of your own still has something to cover.' : t.free + ' texts of your own still have something to cover.'));
      var first = t.open - t.redo; if (t.redo) sumNode.appendChild(D.el('p', 'muted', t.redo + ' to do again.')); if (first) sumNode.appendChild(D.el('p', 'muted', first + (first === 1 ? ' exercise is' : ' exercises are') + ' not answered yet.'));
    }
    function miniSummary() { var t = tally(), n = D.el('div'); n.appendChild(D.el('p', 'lead', doneLine(t))); if (t.look) n.appendChild(D.el('p', 'muted', t.look + (t.look === 1 ? ' answer' : ' answers') + ' to put right. Press Redo these above, now or later.')); return n; }
    sets.forEach(function (s, i) {
      var inst = makeSet(c, s, D.setKey(c, L, s, i), { onState: function () { if (ready) summary(); } }, null); insts.push(inst);
      /* a set may stand between the explanations: after = how many blocks come before it */
      if (s.after != null) { inst.node.classList.add('between'); bl.insertBefore(inst.node, kids[s.after] || null); } else ps.appendChild(inst.node);
    });
    function goLeft() { var x = insts.filter(function (z) { return z.firstLeft(); })[0]; if (!x) return false; var n = x.firstLeft(); n.scrollIntoView({ block: 'center' }); var f = n.querySelector('input:not(:disabled),textarea:not(:disabled),button:not(:disabled)'); if (f) f.focus({ preventScroll: true }); return true; }
    if (sets.length) ps.appendChild(sumNode);
    ready = true; summary();
    D.dock.rules((L.rules || []).map(function (r) { return String(r).replace(/([?!]): /g, '$1 '); })); D.dock.ref(c.id + '/lesson/' + L.id);
    host.appendChild(D.footer(c, 'lesson', L.id, { check: function () { var t = tally(); return t.open ? { left: t.open + t.seen, one: 'exercise is', what: 'exercises are', word: 'not answered', go: goLeft } : { left: t.seen, one: 'exercise is', what: 'exercises are', word: 'seen, not done by you' }; }, summary: function () { return tally().total ? miniSummary() : null; }, extra: function () { return D.phoneCard(c, L); } }));
    if (D.isDone(c.id, 'lesson', L.id)) { var pc = D.phoneCard(c, L); if (pc) { var pd = D.el('details', 'phonefold'); pd.appendChild(D.el('summary', null, 'Practise this on your phone')); pd.appendChild(pc); host.appendChild(pd); } }
  });

  /* ---- tests ---- */
  function order2(n, seed) { var a = shuffled(n, seed); return a; }
  /* a list of test items, kind by kind, as sets. o: { key, n (how many times it was taken: 0 as written, else another order), c } */
  function testSets(c, items, key, n) {
    var order = [], by = {}, out = [];
    items.forEach(function (it, j) { var k = it.kind || 'choose'; if (!by[k]) { by[k] = []; order.push(k); } by[k].push(n ? Object.assign({}, it, { _salt: n + '|', _n: j }) : it); });
    order.forEach(function (k) {
      var list = by[k]; if (n) list = order2(list.length, key + k + n).map(function (i) { return list[i]; });
      var size = k === 'match' ? 8 : list.length, parts = Math.ceil(list.length / size);
      for (var p = 0; p < parts; p++) out.push({ kind: k, title: KINDS[k] + (parts > 1 ? ' (' + (p + 1) + ' of ' + parts + ')' : ''), items: list.slice(p * size, p * size + size) });
    });
    return out;
  }
  /* the result: how many are right, and what to look at again, lesson by lesson, the one with most misses first */
  D.testResult = function (res, rows, c) {
    var right = rows.filter(function (r) { return r.ok; }).length, by = {}, ls = [];
    rows.forEach(function (r) { var k = (r.c || c).id + '/' + (r.lesson || ''); if (!by[k]) { by[k] = { c: r.c || c, id: r.lesson, miss: [], n: 0 }; ls.push(by[k]); } by[k].n++; if (!r.ok) by[k].miss.push(r); });
    ls = ls.filter(function (l) { return l.miss.length; }).sort(function (a, b) { return b.miss.length - a.miss.length; });
    res.appendChild(D.el('p', 'lead', right + ' of ' + rows.length + ' right.'));
    if (!ls.length) { res.appendChild(D.el('p', null, 'Nothing to look at again.')); return; }
    res.appendChild(D.el('h3', null, 'To look at again'));
    var ul = D.el('ul', 'lookagain');
    ls.forEach(function (l) {
      var li = D.el('li'), L = l.id != null ? (l.c.lessons || []).filter(function (x) { return x.id === l.id; })[0] : null, hd = D.el('div');
      if (L) { var a = D.el('a', null, L.title); a.href = '#/ch/' + l.c.id + '/lesson/' + encodeURIComponent(L.id); hd.appendChild(a); if (l.c.id !== c.id) hd.appendChild(document.createTextNode(' (' + D.unitName(l.c) + ')')); } else hd.appendChild(D.el('b', null, l.c.id !== c.id ? D.unitName(l.c) + ', ' + l.c.title : 'Other questions'));
      hd.appendChild(D.el('span', 'muted', ', ' + l.miss.length + ' of ' + l.n + ' to look at')); li.appendChild(hd);
      var why = said(l.miss.map(function (m) { return m.why; })).split(/(?<=[.!?])\s+/).slice(0, 4).join(' '); if (why) li.appendChild(D.el('div', 'small muted', why)); ul.appendChild(li);
    });
    res.appendChild(ul);
  };
  function rowsOf(insts, c) {
    var rows = [];
    insts.forEach(function (inst) { inst.st.forEach(function (s, i) { var it = inst.items[i] || {}, c1 = c; if (it.item) { c1 = D.courseChapter(it.ch) || c; it = it.item; } rows.push({ ok: s.s === 'ok', lesson: it.lesson, why: it.why || '', c: c1, unit: c1.id, given: !!s.t && !inst.units[i].empty() }); }); });
    return rows;
  }
  D.testKit = { sets: testSets, rows: rowsOf, keyNav: keyNav };
  var ENOUGH = 2 / 3;
  D.screen('part:test', function (host, args) {
    var c = args.ch, T = args.item; if (!T) { host.appendChild(D.el('p', 'muted', 'This unit has no test yet.')); return; }
    var markKey = c.id + '/test', at = location.hash, older = [];
    /* questions from the tests of earlier units come with it; they are loaded first */
    host.appendChild(D.el('p', 'muted', 'Opening the test'));
    function open() { D.review.older(c, markKey + '/older').then(function (l) { older = l; }, function () { older = []; }).then(function () { if (location.hash === at && host.isConnected) render(); }); }
    function render() {
      D.clear(host); var H = D.el('div'); host.appendChild(H);
      D.stepHeader(H, c, 'test', T);
      var taken = D.get('ans', {})[markKey + '/n'] || 0;
      H.appendChild(D.el('p', 'muted', 'Answer what you can, then check everything once at the end. You see what was wrong and which lessons to look at again. You can take the test again afterwards.' + (older.length ? ' The last ' + (older.length === 1 ? 'question is' : older.length + ' are') + ' from earlier units.' : '')));
      var groups = testSets(c, T.items.map(function (it, j) { return Object.assign({}, it, { _ref: markKey + '#' + (j + 1) }); }), markKey, taken), insts = [], keys = [], box = D.el('div'), res = D.el('div', 'testres'), bar = D.el('div', 'row'), checkBtn;
      groups.forEach(function (g, i) { var key = markKey + '/' + i; keys.push(key); var inst = makeSet(c, g, key, { test: true }); insts.push(inst); box.appendChild(inst.node); });
      if (older.length) {
        var ok0 = markKey + '/old', oi = makeSet(c, { kind: 'mixed', title: 'From earlier units', items: older }, ok0, { test: true, onRight: function (u, i) { D.reviewed(older[i].rk, true); }, onWrong: function (u, i) { D.reviewed(older[i].rk, false); } });
        keys.push(ok0); insts.push(oi); box.appendChild(oi.node);
      }
      H.appendChild(box); H.appendChild(res); H.appendChild(bar);
      function marked() { return !!D.get('ans', {})[markKey]; }
      function score() { var r = rowsOf(insts, c); return { right: r.filter(function (x) { return x.ok; }).length, given: r.filter(function (x) { return x.given; }).length, total: r.length, rows: r }; }
      function enough() { var s = score(); return s.right >= s.total * ENOUGH; }
      function results() {
        D.clear(res); res.appendChild(D.el('h2', null, 'Your result')); var s = score(); D.testResult(res, s.rows, c);
        if (s.right < s.total * ENOUGH) res.appendChild(D.el('p', 'muted', s.given ? 'The test gets a full tick from ' + Math.ceil(s.total * ENOUGH) + ' of ' + s.total + ' right. Until then it has a half tick. You can go on all the same.' : 'Nothing was answered, so nothing is ticked.'));
      }
      function finish() {
        if (marked()) return; insts.forEach(function (inst) { inst.check(); });
        D.update('ans', {}, function (o) { o[markKey] = [D.now()]; });
        var s = score();
        if (s.given) { if (enough()) D.done(c.id, 'test', T.id); else if (!D.isDone(c.id, 'test', T.id)) D.half(c.id, 'test', T.id); D.setGot(c.id, 'test', T.id, s.right, s.total); D.renderRail(); }
        bar.removeChild(checkBtn); retakeBtn(); results(); foot(); var rh = res.querySelector('h2'); rh.tabIndex = -1; rh.focus({ preventScroll: true }); rh.scrollIntoView({ block: 'start' });
      }
      /* another order of questions and of options each time */
      function retakeBtn() {
        bar.appendChild(D.btn('Take the test again', 'btn', function () {
          D.update('ans', {}, function (o) { delete o[markKey]; delete o[markKey + '/older']; keys.forEach(function (k) { delete o[k]; }); o[markKey + '/n'] = taken + 1; }); open(); window.scrollTo(0, 0);
        }));
      }
      checkBtn = D.btn('Check my answers', 'btn primary', finish); bar.appendChild(checkBtn);
      keyNav(H, finish, function () { return bar.contains(checkBtn) ? checkBtn : null; });
      var ftBox = D.el('div'); H.appendChild(ftBox);
      function open2() { var n = 0; insts.forEach(function (x) { x.units.forEach(function (u) { if (u.empty()) n++; }); }); return n; }
      function foot() {
        D.clear(ftBox); var s = score();
        ftBox.appendChild(D.footer(c, 'test', T.id, { off: marked() && !s.given, mark: function () { return marked() && !enough() ? 'half' : 'done'; }, check: function () { if (marked()) return { left: 0 }; var left = open2(); if (!left) { finish(); return { left: 0, stop: true }; } return { left: left, one: 'question is', what: 'questions are', word: 'not answered' }; }, skip: function () { return open2() === s.total; } }));
      }
      if (marked()) { bar.removeChild(checkBtn); retakeBtn(); results(); }
      foot();
    }
    open();
  });
})();
