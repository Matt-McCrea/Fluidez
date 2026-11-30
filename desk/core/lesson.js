/* DESK lesson page, exercise sets (Desk.sets, Desk.setView) and chapter test. Contract: docs/desktop/SPEC.md */
(function () {
  'use strict';
  var D = window.Desk, uid = 0;
  var KINDS = { choose: 'Choose the right one', type: 'Type the answer', gap: 'Fill the gap', order: 'Put the words in order', match: 'Match the pairs', personal: 'Say it your way' };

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
    fb.className = 'fb' + (cls ? ' ' + cls : ''); fb.innerHTML = html || '';
    var b = sayX && D.sayBtn(sayX); if (b) { fb.appendChild(document.createTextNode(' ')); fb.appendChild(b); }
  }
  function fbNode(parent) { var f = D.el('div', 'fb'); f.setAttribute('aria-live', 'polite'); parent.appendChild(f); return f; }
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
  /* typed answer result shared by type, gap and order */
  function typedResult(it, given, q) {
    var g = D.grade(given, { x: it.x, alts: it.alts, tr: it.tr }), why = it.why ? ' <span class="muted">' + D.esc(it.why) + '</span>' : '';
    var r = { q: q, x: it.x, given: given, rule: it.why || g.note || '' };
    if (g.ok || g.near) {
      var form = closest(it, given);
      r.ok = true; r.say = form;
      r.fb = g.near ? 'Right. ' + (g.note ? D.esc(g.note) + ' ' : 'Mind the accents: ') + txh(form) : 'Right.';
    } else {
      r.ok = false; r.fb = 'Not quite. ' + D.diff(given, it.x) + (g.note ? ' ' + D.esc(g.note) : '') + why;
    }
    return r;
  }

  /* ---- kind builders: (items, ctx) -> {node, units}. A unit is one markable line ---- */
  function listOf(items, mk) {
    var ol = D.el('ol'), units = [];
    items.forEach(function (it, i) { var li = D.el('li'); ol.appendChild(li); units.push(mk(it, li, i)); });
    return { node: ol, units: units };
  }
  function lockFields(u, els, on) { els.forEach(function (e) { e.disabled = on; }); u.locked = on; }

  function mkType(it, li) {
    li.appendChild(D.el('div', 'q', it.en));
    var inp = D.input({ label: 'Your answer in ' + D.lang.name + ' for: ' + it.en }); li.appendChild(inp);
    var fb = fbNode(li), u = {
      get: function () { return inp.value; }, put: function (v) { inp.value = v || ''; }, empty: function () { return !inp.value.trim(); },
      grade: function () { return typedResult(it, inp.value, it.en); }, lock: function (on) { lockFields(u, [inp], on); },
      mark: function (cls, html, say) { inp.classList.remove('good', 'bad'); if (cls) inp.classList.add(cls); fbSet(fb, cls, html, say); },
      reveal: function () { inp.value = it.x; inp.classList.remove('good', 'bad'); fbSet(fb, '', 'Answer: ' + txh(it.x) + (it.why ? ' <span class="muted">' + D.esc(it.why) + '</span>' : ''), it.x); },
      answerHtml: function () { return ''; }
    };
    inp.addEventListener('input', function () { if (u.changed) u.changed(); });
    return u;
  }

  function mkGap(it, li) {
    var q = D.el('div', 'q'), parts = String(it.q).split('___'), inp = D.input({ cls: 'gapin', label: 'Missing word' + (it.en ? ' for: ' + it.en : '') });
    var pre = parts.shift(), post = parts.join('___');
    if (String(it.q).indexOf('___') < 0) { pre = it.q + ' '; post = ''; }
    if (pre) q.appendChild(D.target(pre)); q.appendChild(inp); if (post) q.appendChild(D.target(post));
    li.appendChild(q); if (it.en) li.appendChild(D.el('div', 'muted small', it.en));
    var fb = fbNode(li), filled = String(it.q).indexOf('___') < 0 ? it.x : String(it.q).replace('___', it.x);
    var u = {
      get: function () { return inp.value; }, put: function (v) { inp.value = v || ''; }, empty: function () { return !inp.value.trim(); },
      grade: function () { var r = typedResult(it, inp.value, it.q); if (r.ok) r.say = filled; return r; }, lock: function (on) { lockFields(u, [inp], on); },
      mark: function (cls, html, say) { inp.classList.remove('good', 'bad'); if (cls) inp.classList.add(cls); fbSet(fb, cls, html, say); },
      reveal: function () { inp.value = it.x; inp.classList.remove('good', 'bad'); fbSet(fb, '', 'Answer: ' + txh(filled) + (it.why ? ' <span class="muted">' + D.esc(it.why) + '</span>' : ''), filled); },
      answerHtml: function () { return ''; }
    };
    inp.addEventListener('input', function () { if (u.changed) u.changed(); });
    return u;
  }

  function mkChoose(it, li) {
    var opts = it.options || [], ans = typeof it.answer === 'number' ? it.answer : opts.indexOf(it.answer), sel = null, btns = [];
    if (it.x) { var xl = D.el('div', 'q'); xl.appendChild(D.target(it.x)); var sb = D.sayBtn(it.x); if (sb) { xl.appendChild(document.createTextNode(' ')); xl.appendChild(sb); } li.appendChild(xl); }
    if (it.q) li.appendChild(D.el('div', 'q', it.q));
    if (it.en) li.appendChild(D.el('div', 'muted small', it.en));
    var box = D.el('div', 'opts'); box.setAttribute('role', 'group'); box.setAttribute('aria-label', it.q || it.x || 'Choices');
    opts.forEach(function (o, i) {
      var b = D.btn(o, 'opt', function () { if (u.locked) return; sel = i; paint(); if (u.changed) u.changed(); });
      b.setAttribute('aria-pressed', 'false'); btns.push(b);
    });
    btns.map(function (b, k) { return [D.hash((it.q || '') + (it.x || '') + '|' + opts[k] + '|' + k), b]; }).sort(function (a, b) { return a[0] < b[0] ? -1 : 1; }).forEach(function (p) { box.appendChild(p[1]); });
    li.appendChild(box);
    var fb = fbNode(li), why = it.why ? ' <span class="muted">' + D.esc(it.why) + '</span>' : '';
    function paint() { btns.forEach(function (b, i) { b.setAttribute('aria-pressed', i === sel ? 'true' : 'false'); b.classList.remove('good', 'bad'); }); }
    var u = {
      get: function () { return sel; }, put: function (v) { sel = typeof v === 'number' && opts[v] != null ? v : null; paint(); }, empty: function () { return sel == null; },
      grade: function () {
        var ok = sel === ans;
        return { ok: ok, fb: (ok ? 'Right.' : 'Not quite.') + why, q: it.q || it.x, x: opts[ans], given: opts[sel], rule: it.why || '' };
      },
      lock: function (on) { lockFields(u, btns, on); },
      mark: function (cls, html, say) { paint(); if (cls && sel != null) btns[sel].classList.add(cls); fbSet(fb, cls, html, say); },
      reveal: function () { sel = ans; paint(); btns[ans] && btns[ans].classList.add('good'); fbSet(fb, '', 'Answer: ' + D.esc(opts[ans]) + why); },
      answerHtml: function () { return 'Answer: <b>' + D.esc(opts[ans]) + '</b>.'; }
    };
    return u;
  }

  function mkOrder(it, li) {
    var words = it.chips || String(it.x).split(/\s+/).filter(Boolean), seq = [], order = shuffled(words.length, it.x);
    li.appendChild(D.el('div', 'q', it.en));
    var bank = D.el('div', 'chips'), out = D.el('div', 'chips');
    bank.setAttribute('role', 'group'); bank.setAttribute('aria-label', 'Words to use'); out.setAttribute('role', 'group'); out.setAttribute('aria-label', 'Your sentence, in order');
    li.appendChild(bank); li.appendChild(out);
    var fb = fbNode(li), locked = false;
    function chip(i, from) {
      var b = D.btn(words[i], 'chip', function () {
        if (locked) return; var pos = Array.prototype.indexOf.call(b.parentNode.children, b);
        if (from === 'bank') seq.push(i); else seq.splice(seq.indexOf(i), 1);
        draw(); var box = from === 'bank' ? bank : out, nb = box.children[Math.min(pos, box.children.length - 1)] || bank.children[0];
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
      get: function () { return seq.slice(); }, put: function (v) { seq = (v || []).filter(function (i) { return words[i] != null; }); draw(); }, empty: function () { return !seq.length; },
      grade: function () { return typedResult(it, text(), it.en); },
      lock: function (on) { locked = on; u.locked = on; draw(); },
      mark: function (cls, html, say) { out.classList.remove('good', 'bad'); if (cls) out.classList.add(cls); fbSet(fb, cls, html, say); },
      reveal: function () {
        var used = {}, want = String(it.x).split(/\s+/).filter(Boolean); seq = [];
        want.forEach(function (w) { for (var i = 0; i < words.length; i++) if (!used[i] && words[i] === w) { used[i] = 1; seq.push(i); return; } });
        draw(); out.classList.remove('good', 'bad'); fbSet(fb, '', 'Answer: ' + txh(it.x), it.x);
      },
      answerHtml: function () { return ''; }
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
      var fb = fbNode(row); fb.style.flexBasis = '100%';
      units.push({
        get: function () { return pairs[i]; }, put: function (v) { var k = typeof v === 'number' && v >= 0 && v < n && holder(v) < 0 ? v : -1; pairs[i] = k; paint(); }, empty: function () { return pairs[i] < 0; },
        grade: function () { if (pairs[i] < 0) return { ok: false, fb: '', q: it.x, x: it.en, given: '', rule: '' }; var ok = perm[pairs[i]] === i; return { ok: ok, fb: '', say: ok ? it.x : null, q: it.x, x: it.en, given: items[perm[pairs[i]]].en, rule: '' }; },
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
    var ta = D.input({ area: true, rows: 5, label: it.prompt }), checks = it.checks || [], ul = D.el('ul', 'checks'), lis = [];
    li.appendChild(ta);
    checks.forEach(function (c) { var l = D.el('li', '', c.label || c.type); ul.appendChild(l); lis.push(l); });
    if (checks.length) li.appendChild(ul);
    var fb = fbNode(li), model = D.el('div', 'model'), shown = false;
    model.hidden = true; model.style.whiteSpace = 'pre-wrap'; model.appendChild(D.el('b', 'small muted', 'A model to compare with')); model.appendChild(D.el('br'));
    model.appendChild(D.target(it.model || '')); li.appendChild(model);
    function live() { var t = ta.value; checks.forEach(function (c, i) { var r = D.check(c, t); lis[i].classList.toggle('ok', !!(t.trim() && r.pass)); lis[i].textContent = (c.label || c.type) + (r.detail && !r.pass ? ' (' + r.detail + ')' : ''); }); }
    function showModel() { model.hidden = false; shown = true; }
    var u = {
      get: function () { return ta.value; }, put: function (v) { ta.value = v || ''; live(); }, empty: function () { return !ta.value.trim(); },
      grade: function () {
        var t = ta.value, miss = checks.filter(function (c) { return !D.check(c, t).pass; });
        if (!miss.length) return { ok: true, fb: 'Good. Compare with the model below.', q: it.prompt, x: '', given: t, rule: '', noerr: true };
        return { ok: false, fb: 'Still to cover: ' + D.esc(miss.map(function (c) { return c.label || c.type; }).join('; ')) + '.', q: it.prompt, x: '', given: t, rule: '', noerr: true };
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

  D.sets.choose = function (items) { return listOf(items, mkChoose); };
  D.sets.type = function (items) { return listOf(items, mkType); };
  D.sets.gap = function (items) { return listOf(items, mkGap); };
  D.sets.order = function (items) { return listOf(items, mkOrder); };
  D.sets.match = buildMatch;
  D.sets.personal = function (items) { return listOf(items, mkPersonal); };

  /* ---- persistence ---- */
  function loadAns(key) { var a = D.get('ans', {})[key]; return Array.isArray(a) ? a : []; }
  function saveAns(key, st) { D.update('ans', {}, function (o) { o[key] = st.map(function (s) { return { a: s.a, s: s.s, t: s.t }; }); }); }

  /* ---- keyboard: Enter to next field, Cmd/Ctrl+Enter to check, Esc to leave ---- */
  function keyNav(root, onCheck, finalBtn) {
    root.addEventListener('keydown', function (e) {
      var t = e.target;
      if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) { e.preventDefault(); onCheck(); return; }
      if (e.key === 'Escape' && t && t.blur && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA')) { t.blur(); return; }
      if (e.key === 'Enter' && t && t.tagName === 'INPUT' && t.classList.contains('field')) {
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
    if (!B) { root.appendChild(D.el('p', 'muted', 'This kind of exercise is not available here.')); return { node: root, units: [], st: [], check: function () { } }; }
    var built = B(set.items || [], { ch: ch, setKey: setKey }), units = built.units, saved = loadAns(setKey), wasDone = false;
    root.appendChild(built.node);
    var st = units.map(function (u, i) { return { a: null, s: (saved[i] && saved[i].s) || '', t: (saved[i] && saved[i].t) || 0 }; });
    var status = D.el('div', 'small muted'), checkBtn, showBtn;
    status.setAttribute('role', 'status'); status.setAttribute('aria-live', 'polite');

    function sync() { units.forEach(function (u, i) { st[i].a = u.get(); }); saveAns(setKey, st); }
    function isDone() { return st.every(function (s) { return s.s === 'ok' || s.s === 'shown'; }); }
    function refresh() {
      var bad = st.filter(function (s) { return s.s === 'bad'; }).length, d = isDone();
      if (checkBtn) { checkBtn.disabled = d; showBtn.hidden = !bad; }
      var open = st.filter(function (s) { return s.s === 'bad' && s.t < 2; }).length;
      if (!opts.test) status.textContent = d ? 'Set done.' : bad ? (open ? 'Fix the marked lines and check again.' : 'These lines did not work out. Use Show answers to see them.') : '';
      if (d && !wasDone && onDone && !opts.quiet) onDone(set);
      wasDone = d;
    }
    function ref(i) { return setKey + '#' + (i + 1); }
    function mark(u, i, g) {
      var s = st[i];
      if (g.ok) { s.s = 'ok'; u.mark('good', g.fb, g.say); u.lock(true); }
      else {
        s.s = 'bad'; var extra = opts.test && u.answerHtml ? ' ' + u.answerHtml() : '';
        u.mark('bad', g.fb + extra, null);
        if (!g.noerr) D.error({ ref: ref(i), q: g.q, x: g.x, given: g.given, rule: g.rule });
        if (s.t >= 2) u.lock(true);
      }
      if (opts.test && u.finalShow) u.finalShow();
    }
    function check() {
      units.forEach(function (u, i) {
        var s = st[i]; if (s.s === 'ok' || s.s === 'shown' || (s.s === 'bad' && s.t >= 2)) return;
        if (u.empty()) {
          s.s = 'bad'; if (opts.test) { s.t = 2; u.lock(true); }
          u.mark('bad', opts.test ? 'No answer. ' + (u.answerHtml ? u.answerHtml() : '') : 'Answer this one first.', null); return;
        }
        s.t = opts.test ? 2 : s.t + 1; mark(u, i, u.grade());
      });
      sync(); refresh();
    }
    function showAll() {
      units.forEach(function (u, i) { if (st[i].s === 'ok') return; u.reveal(); u.lock(true); st[i].s = 'shown'; });
      sync(); refresh();
    }
    units.forEach(function (u, i) { u.changed = function () { sync(); refresh(); }; });
    /* restore */
    units.forEach(function (u, i) {
      var s = saved[i]; if (!s) return;
      if (s.a != null) u.put(s.a);
      if (s.s === 'ok') { var g = u.grade(); if (g.ok) { u.mark('good', g.fb, g.say); u.lock(true); } else { st[i].s = ''; } }
      else if (s.s === 'shown') { u.reveal(); u.lock(true); }
      else if (s.s === 'bad') {
        if (u.empty()) { u.mark('bad', opts.test ? 'No answer. ' + (u.answerHtml ? u.answerHtml() : '') : 'Answer this one first.', null); }
        else { var g2 = u.grade(); if (g2.ok) { st[i].s = ''; } else u.mark('bad', g2.fb + (opts.test && u.answerHtml ? ' ' + u.answerHtml() : ''), null); }
        if (st[i].t >= 2) u.lock(true);
        if (opts.test && u.finalShow) u.finalShow();
      }
      st[i].a = u.get();
    });
    wasDone = isDone() && st.length > 0;
    if (!opts.test) {
      var act = D.el('div', 'row'); act.style.marginTop = '10px';
      checkBtn = D.btn('Check', 'btn primary', check); showBtn = D.btn('Show answers', 'btn', showAll); showBtn.hidden = true;
      act.appendChild(checkBtn); act.appendChild(showBtn); act.appendChild(status); root.appendChild(act);
      keyNav(root, check, function () { return checkBtn.disabled ? null : checkBtn; });
      refresh(); wasDone = isDone() && st.length > 0;
    }
    return { node: root, units: units, st: st, check: check, sync: sync, items: set.items || [] };
  }

  D.setView = function (ch, set, setKey, onDone) { return makeSet(ch, set, setKey, {}, onDone).node; };

  /* ---- blocks ---- */
  function say(parent, x) { var b = D.sayBtn(x); if (b) { parent.appendChild(document.createTextNode(' ')); parent.appendChild(b); } }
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
  function block(b) {
    switch (b.t) {
      case 'h': return D.el('h2', null, b.text);
      case 'p': return richEl('p', null, b.html);
      case 'note': return richEl('div', 'note', b.html);
      case 'model': var m = D.el('div', 'model'); if (b.title) m.appendChild(D.el('h3', null, b.title)); m.appendChild(rich(b.html)); return m;
      case 'list': var ul = D.el('ul'); (b.items || []).forEach(function (h) { ul.appendChild(richEl('li', null, h)); }); return ul;
      case 'ex':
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

  /* ---- lesson screen ---- */
  function wordsTable(c, L) {
    var ref = c.id + '/lesson/' + L.id, words = L.words || [], hasTr = words.some(function (w) { return w.tr; }), saved = {};
    D.get('words', []).forEach(function (w) { saved[w.x] = 1; });
    var wrap = D.el('div', 'tablewrap'), tb = D.el('table', 't'), head = D.el('tr');
    ['Word', 'Meaning'].concat(hasTr ? ['Sounds like'] : []).concat(['']).forEach(function (h) { var th = D.el('th', null, h); th.scope = 'col'; head.appendChild(th); });
    var th0 = D.el('thead'); th0.appendChild(head); tb.appendChild(th0);
    var body = D.el('tbody');
    words.forEach(function (w) {
      var tr = D.el('tr'), a = D.el('td'), b = D.el('td'), act = D.el('td');
      a.appendChild(D.target(w.x)); say(a, w.x); b.appendChild(D.el('span', null, w.en)); tr.appendChild(a); tr.appendChild(b);
      if (hasTr) tr.appendChild(D.el('td', 'tr', w.tr || ''));
      var btn = D.btn(saved[w.x] ? 'Saved' : 'Save', 'btn small ghost', function () {
        D.update('words', [], function (list) { if (!list.some(function (e) { return e.x === w.x; })) list.unshift({ x: w.x, en: w.en, ts: D.now(), ref: ref }); });
        btn.textContent = 'Saved'; btn.disabled = true;
      });
      btn.setAttribute('aria-label', 'Save ' + w.x + ' to the notebook'); btn.disabled = !!saved[w.x]; act.appendChild(btn); tr.appendChild(act); body.appendChild(tr);
    });
    tb.appendChild(body); wrap.appendChild(tb); return wrap;
  }
  D.screen('part:lesson', function (host, args) {
    var c = args.ch, L = args.item; if (!L) { host.appendChild(D.el('p', 'muted', 'There are no lessons in this chapter yet.')); return; }
    var at = (args.list || []).indexOf(L) + 1;
    host.appendChild(D.el('div', 'tag', c.band + ' ' + c.n + (at ? ' · Lesson ' + at + ' of ' + args.list.length : '')));
    host.appendChild(D.el('h1', null, L.title));
    if (L.canDo) host.appendChild(D.el('p', 'muted', 'You will be able to: ' + L.canDo));
    if (L.intro) host.appendChild(D.el('p', 'intro', L.intro));
    if ((L.words || []).length) { host.appendChild(D.el('h2', null, 'Words')); host.appendChild(wordsTable(c, L)); }
    (L.blocks || []).forEach(function (b) { host.appendChild(block(b)); });
    var sets = L.sets || [];
    if (sets.length) host.appendChild(D.el('h2', null, 'Practice'));
    sets.forEach(function (s, i) { host.appendChild(D.setView(c, s, c.id + '/' + L.id + '/' + i)); });
    D.dock.rules(L.rules || []); D.dock.ref(c.id + '/lesson/' + L.id);
    host.appendChild(D.footer(c, 'lesson', L.id));
  });

  /* ---- chapter test ---- */
  D.screen('part:test', function (host, args) {
    var c = args.ch, T = args.item; if (!T) { host.appendChild(D.el('p', 'muted', 'This chapter has no test yet.')); return; }
    var markKey = c.id + '/test';
    function render() {
      D.clear(host); var H = D.el('div'); host.appendChild(H);
      H.appendChild(D.el('div', 'tag', c.band + ' ' + c.n));
      H.appendChild(D.el('h1', null, 'Chapter test'));
      H.appendChild(D.el('p', 'muted', 'Answer what you can, then check everything once at the end. You see what was wrong and which lessons to look at again. You can take the test again afterwards.'));
      var order = [], by = {};
      T.items.forEach(function (it) { var k = it.kind || 'choose'; if (!by[k]) { by[k] = []; order.push(k); } by[k].push(it); });
      var groups = [];
      order.forEach(function (k) {
        var list = by[k], size = k === 'match' ? 8 : list.length, parts = Math.ceil(list.length / size);
        for (var p = 0; p < parts; p++) groups.push({ kind: k, title: KINDS[k] + (parts > 1 ? ' (' + (p + 1) + ' of ' + parts + ')' : ''), items: list.slice(p * size, p * size + size) });
      });
      var insts = [], keys = [], box = D.el('div'), res = D.el('div'), bar = D.el('div', 'row'), checkBtn;
      groups.forEach(function (g, i) { var key = markKey + '/' + i; keys.push(key); var inst = makeSet(c, g, key, { test: true }); insts.push(inst); box.appendChild(inst.node); });
      H.appendChild(box); res.setAttribute('aria-live', 'polite'); H.appendChild(res); H.appendChild(bar);
      function results() {
        D.clear(res); var right = 0, total = 0, notes = [], seen = {};
        insts.forEach(function (inst) {
          inst.st.forEach(function (s, i) {
            total++; if (s.s === 'ok') { right++; return; }
            var it = inst.items[i] || {}, text = it.why || ('Look again at: ' + (it.en || it.q || it.x || it.prompt || 'this item')), k = text + '|' + (it.lesson || '');
            if (!seen[k]) { seen[k] = 1; notes.push({ text: text, lesson: it.lesson }); }
          });
        });
        res.appendChild(D.el('h2', null, 'Your result'));
        res.appendChild(D.el('p', 'lead', right + ' of ' + total + ' right.'));
        if (notes.length) {
          res.appendChild(D.el('h3', null, 'To look at again'));
          var ul = D.el('ul');
          notes.forEach(function (n) {
            var li = D.el('li', null, n.text), L = n.lesson != null ? (c.lessons || []).filter(function (l) { return l.id === n.lesson; })[0] : null;
            if (L) { li.appendChild(document.createTextNode(' ')); var a = D.el('a', null, 'Lesson: ' + L.title); a.href = '#/ch/' + c.id + '/lesson/' + encodeURIComponent(L.id); li.appendChild(a); }
            ul.appendChild(li);
          });
          res.appendChild(ul);
        } else res.appendChild(D.el('p', null, 'Nothing to look at again.'));
      }
      function finish() {
        insts.forEach(function (inst) { inst.check(); });
        D.update('ans', {}, function (o) { o[markKey] = [D.now()]; });
        D.done(c.id, 'test', T.id); D.dock.rules(rulesOf()); bar.removeChild(checkBtn); retakeBtn(); results();
      }
      function rulesOf() { return []; }
      function retakeBtn() {
        bar.appendChild(D.btn('Take the test again', 'btn', function () {
          D.update('ans', {}, function (o) { delete o[markKey]; keys.forEach(function (k) { delete o[k]; }); }); render(); window.scrollTo(0, 0);
        }));
      }
      checkBtn = D.btn('Check my answers', 'btn primary', finish); bar.appendChild(checkBtn);
      keyNav(H, finish, function () { return bar.contains(checkBtn) ? checkBtn : null; });
      if (D.get('ans', {})[markKey]) { bar.removeChild(checkBtn); retakeBtn(); results(); }
      H.appendChild(D.footer(c, 'test', T.id));
    }
    render();
  });
})();
