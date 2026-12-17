/* DESK lesson page, exercise sets (Desk.sets, Desk.setView) and chapter test. Contract: docs/desktop/SPEC.md */
(function () {
  'use strict';
  var D = window.Desk, uid = 0;
  var KINDS = { choose: 'Choose the right one', type: 'Type the answer', gap: 'Fill the gap', order: 'Put the words in order', fix: 'Correct the mistakes', match: 'Match the pairs', personal: 'Say it your way' };

  /* ---- small helpers ---- */
  function plain(html) { var t = document.createElement('template'); if (!t || !t.content) return String(html == null ? '' : html).replace(/<[^>]*>/g, '').replace(/&nbsp;/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&'); t.innerHTML = String(html == null ? '' : html); return t.content.textContent; }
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
    fb.className = 'fb' + (cls ? ' ' + cls : ''); fb.innerHTML = cls === 'bad' || cls === 'near' ? String(html || '').replace(/^\s*(Not quite\.|Not this one\.|Not that one\.|Almost\.)\s*/, function (m, h) { return D.missHead(h); }) : html || ''; D.tie(fb, cls === 'bad' || cls === 'near', !!html);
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
  function kindsOf(w) { if (D.lang.smallKinds) return D.lang.smallKinds(w); var k = D.lang.smallKind ? D.lang.smallKind(w) : ''; return k ? [k] : []; }
  function kindOf(w) { return kindsOf(w)[0] || ''; }
  /* j'ai is je and ai, n'aime is ne and aime: a hint can then point at the part that is wrong. w: the word (as typed) each part stands in */
  var EL = { "j'": 'je', "n'": 'ne', "d'": 'de', "qu'": 'que', "c'": 'ce', "m'": 'me', "t'": 'te', "s'": 'se' };
  function parts(s) {
    var t = [], f = [], w = [];
    toks(s).forEach(function (x, i) {
      var m = D.lang.code === 'fr' ? /^(qu|jusqu|[cdjlmnst])['\u2019\u2018](.+)$/.exec(x) : null, l = m ? [EL[m[1] + "'"] || m[1] + "'", m[2]] : [x];
      l.forEach(function (y) { t.push(y); f.push(fo(y)); w.push(i); });
    });
    return { t: t, f: f, w: w };
  }
  function known(w) {
    if (/\d/.test(w) || D.inCourse(w)) return true; if (D.lang.known) return D.lang.known(w);
    var P = window.EsProof; return !(P && P.known) || P.known(w);
  }
  D.known = known; D.oneWord = function (a, b) { return oneWord(a.toLowerCase(), b.toLowerCase()); };
  function sameWord(a, b) { return !!(D.lang.sameLemma && D.lang.sameLemma(a, b)); }
  /* two forms of one word: the word list says so, or they differ only after a common start and the list does not know them as two words */
  function oneWord(a, b) {
    if (sameWord(a, b)) return true; var x = fo(a), y = fo(b), p = prefix(x, y), tail = Math.max(x.length, y.length) - p;
    if (p < 3 || tail > 3 || p < tail || x === y) return false;
    if (D.lang.sameLemma) return !(D.lang.known && D.lang.known(a) && D.lang.known(b));
    var P = window.EsProof && window.EsProof._; return !(P && P.NOUN[a] && P.NOUN[b] && x.replace(/(es|s|[aoe]s?)$/, '') !== y.replace(/(es|s|[aoe]s?)$/, ''));
  }
  /* the mistakes a lesson warns of ("... is wrong. ..."): the lesson's own sentence says why */
  var watchOf = new WeakMap();
  function watchList(c) {
    var l = watchOf.get(c); if (l) return l; l = []; watchOf.set(c, l);
    (c.lessons || []).forEach(function (L) {
      (L.sets || []).forEach(function (st) { if (st.kind === 'fix') (st.items || []).forEach(function (it) { var f = parts(it.bad).f; if (f.length > 2 && it.why) l.push({ f: f.join(' '), say: it.why }); }); });
      (function walk(bs) {
        (bs || []).forEach(function (b) {
          if (b.tabs) b.tabs.forEach(function (t) { walk(t.blocks); });
          (b.items || []).concat(b.html || []).forEach(function (h) {
            var m = typeof h === 'string' && /^([\s\S]*?)\b(?:is|are) wrong\b[^.:]*[.:]\s*([\s\S]*)$/.exec(h); if (!m || !/<[ib]>/.test(m[1]) || !plain(m[2]).trim()) return;
            var bad = [], re = /<([ib])>([\s\S]*?)<\/\1>/g, k; while ((k = re.exec(m[1]))) bad.push(plain(k[2]));
            bad.forEach(function (x) { var f = parts(x).f; if (f.length > 1) l.push({ f: f.join(' '), say: plain(m[2]).trim() }); });
          });
        });
      })(L.blocks);
    });
    return l;
  }
  function watchOut(given, forms) {
    if (!D.currentChapter) return ''; var g = ' ' + parts(given).f.join(' ') + ' ', c = D.currentChapter(), hit = '';
    if (!c || !c.lessons) return '';
    watchList(c).some(function (w) { if (g.indexOf(' ' + w.f + ' ') < 0 || forms.some(function (x) { return (' ' + parts(x).f.join(' ') + ' ').indexOf(' ' + w.f + ' ') >= 0; })) return false; hit = w.say; return true; });
    return hit;
  }
  /* ---- known mistakes (panel r4): the wrong options of the unit's choices, the lines of its Watch out notes and its lines to correct, each with its
     reason. A typed answer that makes one of them, against the nearest right form, gets that reason: it is wrong, and it is never kept. ---- */
  function chunksOf(a, b) {   /* a, b: parts(). The runs where they differ (g: a's words, m: b's), with b's words around them (L, R) */
    var out = [], gi = 0, mi = 0;
    align(a.f, b.f).concat([[a.f.length, b.f.length]]).forEach(function (q) {
      if (q[0] > gi || q[1] > mi) out.push({ g: a.f.slice(gi, q[0]), m: b.f.slice(mi, q[1]), gt: a.t.slice(gi, q[0]), mt: b.t.slice(mi, q[1]), L: b.f[mi - 1], R: b.f[q[1]], Lt: b.t[mi - 1], Rt: b.t[q[1]] });
      gi = q[0] + 1; mi = q[1] + 1;
    });
    return out;
  }
  /* the text of an option or a line: no Latin spelling in brackets beside Russian or Arabic letters; Arabic with its Latin beside it gives two */
  function views(s) {
    s = plain(s).replace(/_{2,}/g, ' ');
    if (/^(ru|ar|lev)$/.test(D.lang.code)) s = s.replace(/\(([^()]*)\)/g, function (m, x) { return /[A-Za-z]/.test(x) && !/[Ѐ-ӿ؀-ۿ]/.test(x) ? ' ' : m; });
    if (D.lang.code === 'ar' && /[؀-ۿ]/.test(s) && /[A-Za-z]/.test(s)) return [s.replace(/[A-Za-zÀ-ɏḀ-ỿʾʿ'-]+/g, ' '), s.replace(/[؀-ۿ]+/g, ' ')];
    return [s];
  }
  function flat(l) { return [].concat.apply([], l); }
  /* one mistake: bad against good. Two places at most that differ, three words at most in each, and no word moved (an order is not a form) */
  function addPair(l, bad, good, say, src) {
    if (!say || !bad || !good) return; var bv = views(bad), gv = views(good);
    bv.forEach(function (b0, k) {
      var b = parts(b0), g = parts(gv[k] || gv[0]); if (!b.f.length || !g.f.length) return;
      if (src === 'watch' && b.f.length < g.f.length) {   /* "not in kantoor" beside "ik werk op kantoor": the bad words stand in the place of the good ones they are most like */
        var at = -1, bs = 0, i; for (i = 0; i + b.f.length <= g.f.length; i++) { var s = lcs(b.f, g.f.slice(i, i + b.f.length)); if (s > bs) { bs = s; at = i; } }
        if (at >= 0 && b.f.length < 3) b = { f: g.f.slice(0, at).concat(b.f, g.f.slice(at + b.f.length)), t: g.t.slice(0, at).concat(b.t, g.t.slice(at + b.t.length)) };
      }
      var cs = chunksOf(b, g); if (!cs.length || cs.length > 2) return;
      var ms = flat(cs.map(function (z) { return z.m; })); if (flat(cs.map(function (z) { return z.g; })).some(function (w) { return ms.indexOf(w) >= 0; })) return;
      cs.forEach(function (z) { if (z.g.length <= 3 && z.m.length <= 3) l.push({ g: z.g, m: z.m, gt: z.gt, mt: z.mt, L: z.L, R: z.R, Lt: z.Lt, Rt: z.Rt, say: say, src: src }); });
    });
  }
  /* a Watch out line: what is called wrong (before "is wrong", after "not"), against the right words of the same line most like it */
  function watchPairs(l, h) {
    if (typeof h !== 'string') return; var at = h.search(/\b(?:is|are) wrong\b/), nt = h.search(/\bnot <[ib]>/); if (at < 0 && nt < 0) return;
    var re = /<([ib])>([\s\S]*?)<\/\1>/g, k, bad = [], good = [], from = at < 0 ? 0 : Math.max(h.lastIndexOf(': ', at), h.lastIndexOf('. ', at), 0);
    while ((k = re.exec(h))) {
      var x = plain(k[2]).trim(), p = k.index; if (!x || /^watch out\b/i.test(x)) continue;
      x = x.split(/(?<=[.!?؟])\s+/).filter(function (z) { return /\p{L}/u.test(z); });   /* one sentence each */
      if (at >= 0 && p >= from && p < at || nt >= 0 && p === nt + 4) bad = bad.concat(x); else good = good.concat(x);
    }
    var say = plain(h).replace(/^\s*Watch out[.:]?\s*/i, '').trim(); if (!say) return;
    bad.forEach(function (b) {
      var bp = parts(b).f, best = null, bsc = 0;
      good.forEach(function (g) { var gp = parts(g).f, s = lcs(bp, gp); if (s * 2 >= Math.min(bp.length, gp.length) && s * 100 - Math.abs(gp.length - bp.length) > bsc) { bsc = s * 100 - Math.abs(gp.length - bp.length); best = g; } });
      if (best) addPair(l, b, best, say, 'watch');
    });
  }
  var mistOf = new WeakMap();
  function mistakes(c) {
    if (!c) return []; var l = mistOf.get(c); if (l) return l; l = []; mistOf.set(c, l);
    function chooseIt(it) {
      var o = it.options || [], a = typeof it.answer === 'number' ? it.answer : o.indexOf(it.answer); if (!it.why || o.length < 2 || !o[a] || (D.optLang ? D.optLang(o.map(String)) !== 'x' : /^(ru|ar|lev)$/.test(D.lang.code) && !o.every(function (w) { return /[\u0400-\u04ff\u0600-\u06ff]/.test(w); }))) return;
      var q = String(it.q || ''), gap = /_{3,}/.test(q) ? q.replace(/^[^"“]*["“][^"”]*["”]:\s*/, '') : '';   /* the gap's sentence, without an English line before it */
      o.forEach(function (w, i) { if (i !== a) addPair(l, gap ? gap.replace(/_{3,}/, w) : w, gap ? gap.replace(/_{3,}/, o[a]) : o[a], it.why, 'choose'); });
    }
    function item(it, kind) { if (!it) return; if ((kind || it.kind) === 'fix') addPair(l, it.bad, it.x, it.why, 'fix'); else if ((kind || it.kind || 'choose') === 'choose' && it.options) chooseIt(it); }
    (c.lessons || []).forEach(function (L) {
      (function walk(bs) { (bs || []).forEach(function (b) { if (b.tabs) b.tabs.forEach(function (t) { walk(t.blocks); }); (b.items || []).concat(b.html || []).forEach(function (h) { watchPairs(l, h); }); }); })(L.blocks);
      (L.sets || []).forEach(function (st) { (st.items || []).forEach(function (it) { item(it, st.kind); }); });
    });
    (Array.isArray(c.test) ? c.test : (c.test || {}).items || []).forEach(function (it) { item(it); });
    var P = { watch: 2, choose: 1, fix: 0 }; l.sort(function (x, y) { return P[y.src] - P[x.src]; });
    return l;
  }
  function sameTok(a, b, at, bt) { return a === b || a != null && b != null && a.length > 1 && b.length > 1 && sameWord(at || a, bt || b); }
  function sameRun(x, y, xt, yt) { return x.length === y.length && x.every(function (w, i) { return sameTok(w, y[i], xt[i], yt[i]); }); }
  function sayToks(e) { if (!e.said) { e.said = {}; parts(e.say).f.forEach(function (w) { e.said[w] = 1; }); } return e.said; }
  function tail(a, b) { var p = prefix(a, b); return p >= 2 ? a.slice(p) + '|' + b.slice(p) : null; }
  /* given against forms: { say } for a mistake of the unit with its reason, { loose } for a pair of the unit in another place (not kept, no reason) */
  function knownMistake(given, forms, c) {
    c = c || (D.currentChapter && D.currentChapter()); var M = mistakes(c); if (!M.length || !String(given || '').trim()) return null;
    forms = [].concat(forms || []).filter(Boolean); if (!forms.length) return null;
    var p = parts(given), best = bestOf(p, forms); if (!best) return null;
    if (forms.some(function (x) { return parts(x).f.join(' ') === p.f.join(' '); })) return null;
    var top = null, ts = -1, loose = false, zs = [];
    /* two words side by side in other forms (ben van for kom uit) are also looked at one by one */
    chunksOf(p, best).forEach(function (z) {
      zs.push(z); var n = z.g.length; if (n < 2 || n !== z.m.length) return;
      for (var i = 0; i < n; i++) zs.push({ g: [z.g[i]], m: [z.m[i]], gt: [z.gt[i]], mt: [z.mt[i]], L: i ? z.m[i - 1] : z.L, Lt: i ? z.mt[i - 1] : z.Lt, R: i < n - 1 ? z.m[i + 1] : z.R, Rt: i < n - 1 ? z.mt[i + 1] : z.Rt });
    });
    zs.forEach(function (z) {
      M.forEach(function (e) {
        var s = e.g.join(' ') === z.g.join(' ') && e.m.join(' ') === z.m.join(' ') ? 3 : sameRun(e.g, z.g, e.gt, z.gt) && sameRun(e.m, z.m, e.mt, z.mt) && !sameRun(e.g, e.m, e.gt, e.mt) ? 2
          : e.g.length === 1 && e.m.length === 1 && z.g.length === 1 && z.m.length === 1 && tail(e.g[0], e.m[0]) && tail(e.g[0], e.m[0]) === tail(z.g[0], z.m[0]) ? 1 : 0;
        if (!s) return;
        var cx = (e.L != null && sameTok(e.L, z.L, e.Lt, z.Lt) ? 1 : 0) + (e.R != null && sameTok(e.R, z.R, e.Rt, z.Rt) ? 1 : 0);
        var content = s === 3 && z.g.length && z.m.length && z.g.concat(z.m).every(function (w) { return w.length >= 3; });
        if (!cx && !content) { if (s > 1) loose = true; return; }
        /* the reason has to speak of these words: one of them, or for the same pair of words also one beside them */
        var said = sayToks(e), near = z.g.concat(z.m, s === 3 ? [z.L, z.R] : []).filter(function (w) { return w && w.length > 1; });
        if (!near.some(function (w) { return said[w]; })) { if (s > 1) loose = true; return; }
        var sc = cx * 10 + s * 3 + (e.src === 'watch' ? 2 : e.src === 'choose' ? 1 : 0); if (sc > ts) { ts = sc; top = e; }
      });
    });
    return top ? { say: top.say } : loose ? { loose: true, say: '' } : null;
  }
  D.knownMistake = knownMistake; D.mistakes = mistakes; D.mistakeOf = function (it, given, gap) { return mistakeOf(it, given, gap); };
  /* not for the replies of a conversation: a free reply differs from its models in many places, and a pair of the unit found there is often right (scene tests) */
  /* One hint that says what is checkable and where, never the answer and never how many words. */
  function bestOf(p, forms) {
    var best = null, bs = -Infinity;
    forms.forEach(function (x) { var t = parts(x), sc = lcs(p.f, t.f) * 100 - Math.abs(t.f.length - p.f.length); if (sc > bs) { bs = sc; best = t; } });
    return best;
  }
  var AIM = { 'an article': 'check the article', 'the article': 'check the article', 'a pronoun': 'check the pronoun', 'a small pronoun': 'check the pronoun', 'a possessive': 'check the possessive (my, your, her)', 'a verb': 'check the verb', 'a preposition': 'check the preposition', 'a question word': 'check the question word', 'this or that': 'check this or that' };
  /* only what is known is said: an accent, a form, an ending, a spelling, the kind of a small word. Else only where it differs from the model: that is not a mistake. */
  function hintFor(given, forms) {
    var p = parts(given), best = bestOf(p, forms), gt = p.t, gf = p.f;
    if (!best || !gf.length) return '';
    var km = knownMistake(given, forms); if (km && km.say) return km.say;
    var wo = watchOut(given, forms); if (wo) return wo;
    var tf = best.f, tt = best.t, n = gf.length, m = tf.length, i, k;
    function at(x) { return ord(p.w[x]); }
    if (gf.join(' ') === tf.join(' ')) {
      var a1 = toks(given), b1 = forms.map(toks).filter(function (x) { return x.map(fo).join(' ') === a1.map(fo).join(' '); })[0];
      if (!b1) { for (k = 0; k < n && !(p.w[k + 1] === p.w[k]) === !(best.w[k + 1] === best.w[k]); k++); return 'Look at ' + at(Math.min(k, n - 1)) + ': one word is shortened before the next one, or not.'; }
      for (k = 0; k < a1.length && a1[k] === b1[k]; k++); return 'Only an accent is off, and here it changes the word. Look at ' + ord(k) + '.';
    }
    /* only accents differ (the fold keeps them): say so, and where */
    if (!/^(ru|ar|lev)$/.test(D.lang.code)) { var na = toks(given), nb = forms.map(toks).filter(function (x) { return x.length === na.length && noAcc(x.join(' ')) === noAcc(na.join(' ')); })[0]; if (nb) { for (k = 0; k < na.length && na[k] === nb[k]; k++); return na.length === 1 ? 'Look at the accents.' : 'Look at the accents of ' + ord(k) + '.'; } }
    if (n === m && gf.slice().sort().join(' ') === tf.slice().sort().join(' ')) { for (k = 0; k < n && gf[k] === tf[k]; k++); return 'The model has another order. Start by looking at ' + at(k) + '.'; }
    if (n === 1 && m === 1) return midSlip(gt[0], tt[0]) ? 'Check the spelling.' : oneWord(gt[0], tt[0]) ? (D.lang.isVerb && D.lang.isVerb(tt[0]) ? 'Check the form of the verb.' : 'Check how it ends.') : slipOf(gt[0], tt[0]) ? 'Check the spelling.' : 'Not the word that goes here.';
    var pairs = align(gf, tf), gm = {}, tm = {}, gx = [], tx = [];
    pairs.forEach(function (q) { gm[q[0]] = 1; tm[q[1]] = 1; });
    for (i = 0; i < n; i++) if (!gm[i]) gx.push(i);
    for (i = 0; i < m; i++) if (!tm[i]) tx.push(i);
    if (!gx.length && tx.length) {                          /* only missing words */
      var ks = tx.map(function (j) { return kindsOf(tt[j]); }), before = pairs.filter(function (q) { return q[1] < tx[0]; }).length;
      var where = before === 0 ? 'at the start' : before >= n ? 'at the end' : 'after ' + at(before - 1);
      return 'The model has ' + (tx.length === 1 && ks[0].length ? 'a small word' : 'more') + ' ' + where + (tx.length === 1 && ks[0].length === 1 ? ': ' + ks[0][0] : '') + '.';
    }
    if (gx.length && !tx.length) return 'The model does not have \u201C' + gt[gx[0]] + '\u201D (' + at(gx[0]) + ').';
    if (!gx.length) return '';
    /* the words of the model that stand in the same place */
    var i0 = gx[0], lo = -1, hi = m, lead = 'Look at ' + at(i0); pairs.forEach(function (q) { if (q[0] < i0 && q[1] > lo) lo = q[1]; if (q[0] > i0 && q[1] < hi) hi = q[1]; });
    var run = gx.filter(function (x) { return !pairs.some(function (q) { return q[0] > i0 && q[0] < x; }); }), spot = tx.filter(function (j) { return j > lo && j < hi; }), j0 = spot[0];
    if (j0 != null) {
      var a = gt[i0], b = tt[j0], mate = spot.filter(function (j) { return oneWord(a, tt[j]); })[0], common = kindsOf(a).filter(function (q) { return kindsOf(b).indexOf(q) >= 0; });
      if (mate != null) return lead + (midSlip(a, tt[mate]) ? ': check the spelling.' : D.lang.isVerb && D.lang.isVerb(tt[mate]) ? ': check the verb form.' : ': check how it ends.');
      if (common.length === 2 && common.indexOf('an article') >= 0) common = [D.lang.isVerb && D.lang.isVerb(tt[j0 + 1] || '') ? 'a pronoun' : 'an article'];
      if (run.length === spot.length && common.length === 1 && AIM[common[0]]) return lead + ': ' + AIM[common[0]] + '.';
      if (spot.some(function (j) { return slipOf(a, tt[j]); })) return lead + ': check the spelling.';
    }
    if (!known(gt[i0]) && D.lang.closed && !/^\p{Lu}/u.test(String(given).split(/\s+/)[p.w[i0]] || '')) return lead + ': \u201C' + gt[i0] + '\u201D is not in the word list here. Check the spelling, or use another word.';
    return 'Not the model\u2019s wording at ' + at(i0) + '.';
  }
  /* a letter more or less inside a word that ends as the model's word does (apelles, letre): a slip of spelling, not another form */
  function midSlip(a, b) { var x = fo(a), y = fo(b); return x !== y && x.length >= 4 && x.slice(-2) === y.slice(-2) && dist(x, y) <= (y.length >= 6 ? 2 : 1) && !sameWord(a, b) && !known(a); }
  /* a word that is in no list and nearly the one of the model */
  function slipOf(a, b) { var x = fo(a), y = fo(b); return !known(a) && Math.max(x.length, y.length) >= 4 && dist(x, y) <= (y.length >= 6 ? 2 : 1); }
  /* a hint that says only where the line differs */
  var OPEN = /^(Not the |The model )/;
  /* a hint for a gap speaks of what was written in the gap, never of the sentence */
  function gapHint(given, forms, part) {
    var g = toks(given), one = forms.map(toks);
    if (!g.length) return '';
    if (part) return forms.some(function (x) { return fo(x) === fo(given.trim()); }) ? 'Look at the accent.' : 'Other letters are wanted here.';
    if (one.some(function (f) { return f.length > 1; })) {
      if (one.every(function (f) { return f.length > 1; }) && g.length === 1) return one.some(function (f) { return f.map(fo).indexOf(fo(g[0])) >= 0; }) ? 'That word is right, but the gap needs more.' : 'The gap needs more than one word.';
      return hintFor(given, forms).replace(/\b((?:first|second|third|fourth|fifth|sixth|seventh|eighth|ninth|tenth) word|word \d+)\b/, '$1 of your answer');
    }
    var fs = one.map(function (f) { return f[0] || ''; });
    if (g.length > 1) return g.some(function (w) { return fs.map(fo).indexOf(fo(w)) >= 0; }) ? 'The gap takes one word only.' : 'The gap takes one word. Try another.';
    var w = fo(g[0]), T = fs.map(fo), k = T.indexOf(w);
    if (k >= 0) return 'Only an accent is off, and here it changes the word.';
    if (D.lang.base && T.some(function (t) { return D.lang.base(t) === D.lang.base(w); })) return 'The right word. What happens to its start here?';
    var best = fs.slice().sort(function (a, b) { return dist(w, fo(a)) - dist(w, fo(b)); })[0];
    if (oneWord(g[0], best)) return D.lang.isVerb && D.lang.isVerb(best) ? 'Check the form of the verb.' : 'Check how the word ends.';
    if (slipOf(g[0], best)) return 'Nearly. Check the spelling.';
    return 'Not the word that goes here.';
  }
  D.hintFor = hintFor;
  function esc2(s) { return D.esc(s); }
  /* the reason of an item, said only where it fits what was written (Desk.lang.whyFits, Irish) */
  function why(it, given) { if (!it || !it.why) return ''; if (given != null && String(given).trim() && D.lang.whyFits) { try { if (!D.lang.whyFits(given, it.why)) return ''; } catch (e) { /* say it */ } } return ' <span class="muted why">' + esc2(it.why) + '</span>'; }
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
  function sounds(it) { var t = it && it.tr; if (Array.isArray(t)) t = t[0]; return t ? ' <span class="tr" dir="ltr">' + D.esc(t) + '</span>' : ''; }
  function compare(given, model, long, frame) {
    var a = toks(given).map(fo), b = toks(model).map(fo);
    if (frame && /_{3,}/.test(frame)) return D.fixLine(frame, show(model), given);
    if (!long) return D.fixLine(null, show(model), lcs(a, b) ? given : '');
    if (lcs(a, b) * 2 <= b.length) return 'One good version:' + D.fixLine(null, show(model), '');
    return 'Compare with one good version:' + D.fixLine(null, show(model), given);
  }
  /* where the point of the question is the accent, the accent has to be right: a set or an item with strictAccents, or an answer of one or two letters with an accent on it */
  var ACCSET = /\b(missing|right) accents?\b|\baccent letter|every fada|with(out)? a fada/i;
  function strictAcc(it) { return !!(it.strictAccents || (String(it.x).trim().length <= 2 && /[^\x00-\x7f]/.test(String(it.x).normalize('NFC')) && /[A-Za-z]/.test(String(it.x).normalize('NFD')))); }
  D.strictAcc = strictAcc;
  /* the accent is the point of a set when two of its answers differ by accents alone, and of a lesson when two or more wrong choices do, or its fix lines */
  function noAcc(x) { return noPunct(x).normalize('NFD').replace(/[\u0300-\u036f]/g, ''); }
  function accSet(set) { if (/^(ru|ar|lev)$/.test(D.lang.code)) return false; var m = {}; return (set.items || []).some(function (it) { var k = noAcc(it.x || ''), e = noPunct(it.x || ''); if (!k) return false; if (m[k] && m[k] !== e) return true; m[k] = e; return false; }); }
  var accOf = new WeakMap();
  function accLesson(L) {
    if (!L || /^(ru|ar|lev)$/.test(D.lang.code)) return false; if (accOf.has(L)) return accOf.get(L); var n = 0;
    (L.sets || []).forEach(function (S) { (S.items || []).forEach(function (it) { if (S.kind !== 'choose' || !it.options) return; var a = String(it.options[it.answer]); it.options.forEach(function (o) { if (String(o) !== a && noAcc(o) === noAcc(a) && noPunct(o) !== noPunct(a)) n++; }); }); });
    accOf.set(L, n >= 2); return n >= 2;
  }
  D.accentPoint = function (ch, set, lessonId) { var L = ((ch || {}).lessons || []).filter(function (x) { return lessonId ? x.id === lessonId : (x.sets || []).indexOf(set) >= 0; })[0]; return !!(set && (set.strictAccents || ACCSET.test((set.title || '') + ' ' + (set.help || '')) || !lessonId && accSet(set)) || accLesson(L)); };
  /* the reason of a known mistake in a typed answer (knownMistake). In a gap the sentence is compared, and the gap's own reason is said:
     where the word typed is one of the unit's wrong ones, or the same kind of small word, or another form of the word, or another verb */
  function mistakeOf(it, given, gap) {
    if (!String(given || '').trim()) return '';
    var q = String(it.q || ''), fill = function (w) { return q.indexOf('___') < 0 ? q + ' ' + w : q.replace(/_{3,}/, w); }, forms = allForms(it);
    var k = knownMistake(gap ? fill(given) : given, gap ? forms.map(fill) : forms), own = it.why && (!D.lang.whyFits || D.lang.whyFits(given, it.why)) ? it.why : '';
    if (gap && own) {
      if (k) return own;
      var a = toks(given), b = toks(it.x); if (a.length !== 1 || b.length !== 1 || /[\p{L}\p{M}]___|___[\p{L}\p{M}]/u.test(q)) return '';
      var ka = kindsOf(a[0]), kb = kindsOf(b[0]);
      if (ka.some(function (x) { return kb.indexOf(x) >= 0; }) || sameWord(a[0], b[0]) || D.lang.isVerb && D.lang.isVerb(a[0]) && D.lang.isVerb(b[0])) return own;
      return '';
    }
    return k && k.say || '';
  }
  /* typed answer result shared by type, gap and order. attempt: 1 first check, 2 or more second check (tests count as 2) */
  function typedResult(it, given, q, attempt, gap) {
    var g = D.grade(given, { x: it.x, alts: it.alts, tr: it.tr, en: it.en, script: it.script, dict: it.dict, q: gap ? it.q : undefined });   /* q: a language may grade a gap inside a word as the whole word (Greek) */
    if (g.ok && strictAcc(it) && !allForms(it).some(function (f) { return noPunct(f).replace(/-/g, ' ') === noPunct(given).replace(/-/g, ' '); })) g = { ok: false, near: false, note: '' };
    if (g.ok && g.near && gap && D.lang.code === 'es' && D.lang.isVerb && D.lang.isVerb(it.x) && D.addedAccent(given, it.x)) g = { ok: false, near: false, note: 'No accent on that form.' };
    if (g.ok && g.near && nWords(it.x) <= 3 && D.lang.pairWord) { var pw = D.lang.pairWord(given, allForms(it)); if (pw) g = { ok: false, near: false, note: '\u201C' + pw + '\u201D is another word. Look at the long marks.' }; }
    var r = { q: q, x: show(it.x), given: given, rule: it.why || (OPEN.test(g.note || '') ? '' : g.note) || '' };
    /* a near miss the language wants typed again (Greek accents): amber, the slip named, never counted right first time */
    if (!g.ok && g.near) { r.ok = false; r.near = true; r.rule = g.note || r.rule; r.fb = esc2(D.dot('Almost. ' + (g.note || 'Look at the accents.'))); return r; }
    if (g.ok || g.near) {
      var form = closest(it, given); if (D.lang.latin && D.lang.latin.only && D.lang.latin.only(form) && !D.lang.latin.only(it.x)) form = it.x;   /* a Latin answer is shown and said in the letters of the language (panel r4 m5) */
      r.ok = true; r.say = form;
      r.fb = g.near ? (g.note ? esc2(D.nearText(g)) + (g.note.indexOf(show(form).replace(/[.!?]+$/, '')) >= 0 ? '' : ' ' + txh(show(form))) : 'Right. Mind the accents: ' + txh(show(form))) : 'Right.';
    } else {
      r.ok = false;
      var note = g.note || '', km = mistakeOf(it, given, gap); if (km) { note = km; r.rule = km; r.known = true; }
      var h = (gap ? gapHint : hintFor)(given, allForms(it), gap && /[\p{L}\p{M}]___|___[\p{L}\p{M}]/u.test(String(it.q || ''))), hn = note && !OPEN.test(note) ? note : h || note, open = OPEN.test(hn);
      /* where nothing is known to be wrong, nothing is called wrong: only that it is not the wording of the model */
      if (attempt != null && attempt < 2) r.fb = noUnderscore(esc2(said(['Not quite.', D.missSay(hn)])) || 'Not quite.');
      else {
        var model = bestForm(it, given), long = nWords(it.x) >= 4;
        r.fb = noUnderscore((open ? '' : 'Not quite. ') + (note && !OPEN.test(note) ? esc2(note) + ' ' : '') + compare(given, long ? model : it.x, long, gap ? it.q : null) + sounds(it) + (km && km === it.why ? '' : why(it, given)));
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
      x: show(it.x), fbEl: fb, canKeep: !strictAcc(it),
      mark: function (cls, html, say) { inp.classList.remove('good', 'bad', 'near'); if (cls) inp.classList.add(cls); fbSet(fb, cls, html, say); },
      /* what the learner wrote stays; the answer goes beneath it */
      reveal: function () { inp.classList.remove('good', 'bad', 'near'); fbSet(fb, '', (nWords(it.x) >= 3 ? 'One good version: ' : 'Answer: ') + txh(show(it.x)) + (it.why ? stop(show(it.x)) : '') + sounds(it) + why(it), show(it.x)); },
      finalAnswer: function () { return (nWords(it.x) >= 3 ? 'One good version: ' : 'Answer: ') + txh(show(it.x)) + (it.why ? stop(show(it.x)) : '') + sounds(it) + why(it, inp.value); }, answerHtml: function () { return ''; }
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
    function same(c, en) { function w(z) { return String(z).toLowerCase().replace(/[^\p{L}\p{N} ]/gu, '').replace(/^(a|an|the) /, '').trim(); } return (' ' + w(en) + ' ').indexOf(' ' + w(c) + ' ') >= 0 || (String(en).match(/\([^()]*\)/g) || []).some(function (x) { return w(x) === w(c); }); }
    function half(x) {
      var m = /^([\s\S]*?)(\s*)(\([^()]*\))\s*$/.exec(x);
      if (!m || D.guess(m[3]) !== 'en') { q.appendChild(D.target(x)); return; }
      if (m[1]) q.appendChild(D.target(m[1])); if (it.en) { cueLine = same(m[3], it.en) ? '' : m[3]; return; } cueLine = m[3].replace(/^\(|\)$/g, '');
    }
    if (pre) half(pre); q.appendChild(inp); if (post) half(post);
    /* the English stands over the sentence, so that the letters under it do not come between the two */
    if (it.en || cueLine) li.appendChild(D.el('div', 'muted cue', [it.en, cueLine].filter(Boolean).join(' ')));
    li.appendChild(q);
    var fb = fbNode(li, inp), filled = String(it.q).indexOf('___') < 0 ? show(it.x) : String(it.q).replace('___', show(it.x));
    var u = {
      kind: 'gap', item: it, qkey: qk, x: filled, fbEl: fb, canKeep: false,   /* a gap is there for one form: never kept */
      get: function () { return inp.value; }, put: function (v) { inp.value = v || ''; }, empty: function () { return !inp.value.trim(); },
      grade: function (at) { var r = typedResult(it, inp.value, qk, at, true); if (r.ok) r.say = filled; return r; }, lock: function (on) { lockFields(u, [inp], on); },
      mark: function (cls, html, say) { inp.classList.remove('good', 'bad', 'near'); if (cls) inp.classList.add(cls); fbSet(fb, cls, html, say); },
      reveal: function () { inp.classList.remove('good', 'bad', 'near'); fbSet(fb, '', D.fixLine(it.q, show(it.x), inp.value) + why(it, inp.value), filled); },
      finalAnswer: function () { return D.fixLine(it.q, show(it.x), inp.value) + why(it, inp.value); }, answerHtml: function () { return ''; }
    };
    inp.addEventListener('input', function () { if (u.changed) u.changed(); });
    return u;
  }

  /* a question in the course language, not in English, is marked as such */
  function qLine(q) { var n = D.el('div', 'q', q); if (D.guess(q, true) === 'x') { n.lang = D.lang.bcp; if (D.lang.dir !== 'rtl' || !/[A-Za-z]{2}/.test(q)) n.dir = D.lang.dir; } return n; }
  function optHtml(x, all) { return D.optLang(all) === 'x' ? '<span lang="' + D.lang.bcp + '"' + (/[A-Za-z]/.test(x) ? '' : ' dir="' + D.lang.dir + '"') + '>' + D.esc(x) + '</span>' : D.esc(x); }
  function stop(x) { return D.dot(x) === String(x).trim() ? '' : '.'; }
  /* English behind a question: q.en (and q.optionsEn, same order as q.options). A small ghost button after the question text
     opens a muted line, and each option shows its English under it. host: the node the button goes into (the question's line), btns: the option buttons in the order of q.options. */
  D.qEn = function (q, host, btns) {
    if (!q || !q.en || !host || !host.parentNode) return;
    var line = D.el('div', 'muted small qen', q.en), on = false;
    line.hidden = true;
    if (q.optionsEn && btns) btns.forEach(function (b, i) { if (b && q.optionsEn[i] != null) b.appendChild(D.el('span', 'opten', String(q.optionsEn[i]))); });
    var bt = D.btn('English', 'btn small ghost qenbtn', function () {
      on = !on; line.hidden = !on; bt.textContent = on ? 'Hide English' : 'English'; bt.setAttribute('aria-expanded', on ? 'true' : 'false');
      (btns || []).forEach(function (b) { if (b) b.classList.toggle('enon', on); });
    });
    bt.setAttribute('aria-expanded', 'false');
    host.appendChild(document.createTextNode(' ')); host.appendChild(bt); host.parentNode.insertBefore(line, host.nextSibling);
  };
  function mkChoose(it, li) {
    var opts = it.options || [], ans = typeof it.answer === 'number' ? it.answer : opts.indexOf(it.answer), sel = null, btns = [];
    if (it.x) { var xl = D.el('div', 'q'); xl.appendChild(D.target(it.x)); var sb = D.sayBtn(it.x); if (sb) { xl.appendChild(document.createTextNode(' ')); xl.appendChild(sb); } li.appendChild(xl); }
    var ql = it.q ? qLine(it.q) : null, hid = !!(it.en && it.optionsEn && ql);   /* a question in the language: its English waits behind a button */
    if (ql) li.appendChild(ql);
    if (it.en && !hid) li.appendChild(D.el('div', 'muted small', it.en));
    var box = D.el('div', 'opts'); box.setAttribute('role', 'group'); box.setAttribute('aria-label', it.q || it.x || 'Choices');
    opts.forEach(function (o, i) {
      var b = D.btn(o, 'opt', function () { if (u.locked) return; sel = i; paint(); if (u.changed) u.changed(); });
      b.setAttribute('aria-pressed', 'false'); btns.push(b);
    });
    var tfo = D.tfOrder(opts); if (tfo) tfo.forEach(function (k) { box.appendChild(btns[k]); });   /* true or false: always true first */
    else btns.map(function (b, k) { return [D.hash((it._salt || '') + (it.q || '') + (it.x || '') + '|' + opts[k] + '|' + k), b]; }).sort(function (a, b) { return a[0] < b[0] ? -1 : 1; }).forEach(function (p) { box.appendChild(p[1]); });
    li.appendChild(box);
    if (hid) D.qEn(it, ql, btns);
    var fb = fbNode(li, box), whyH = why(it);
    function paint() { btns.forEach(function (b, i) { b.setAttribute('aria-pressed', i === sel ? 'true' : 'false'); b.classList.remove('good', 'bad', 'near'); }); }
    var u = {
      kind: 'choose', item: it, qkey: it.q || it.x,
      get: function () { return sel; }, put: function (v) { sel = typeof v === 'number' && opts[v] != null ? v : null; paint(); }, empty: function () { return sel == null; },
      grade: function (at) {
        var ok = sel === ans, first = !ok && at != null && at < 2 && opts.length > 2;
        return { ok: ok, fb: (ok ? 'Right.' : first ? 'Not quite. Try another.' : 'Not quite.') + (first ? '' : whyH), q: it.q || it.x, x: opts[ans], given: opts[sel], rule: it.why || '' };
      },
      lock: function (on) { lockFields(u, btns, on); },
      mark: function (cls, html, say) { paint(); if (cls && sel != null) btns[sel].classList.add(cls); fbSet(fb, cls, html, say); },
      reveal: function () { paint(); if (sel != null && sel !== ans && btns[sel]) btns[sel].classList.add('bad'); btns[ans] && btns[ans].classList.add('good'); fbSet(fb, '', (gapSent() ? D.fixLine(it.q, opts[ans], '') : 'Answer: ' + optHtml(opts[ans], opts) + (whyH ? stop(opts[ans]) : '')) + whyH); },
      answerHtml: function () { return gapSent() ? D.fixLine(it.q, opts[ans], sel != null ? opts[sel] : '') : 'Answer: <b>' + optHtml(opts[ans], opts) + '</b>' + stop(opts[ans]); },
      /* a test marks the right option on itself too, as a lesson does after the second try */
      rightOpt: function () { if (btns[ans]) btns[ans].classList.add('good'); },
      btns: btns
    };
    function gapSent() { return /_{3,}/.test(String(it.q || '')) && D.optLang(opts) === 'x'; }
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
      if (!String(w).trim()) return; if (!/[\p{L}\p{N}]/u.test(b)) { if (end) start = true; else out.push(w); return; }   /* a mark on its own */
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
      grade: function (at) {
        var r = typedResult(it, text(), it.en, at); if (r.ok || !(at != null && at < 2)) return r;
        /* the words are given: only their order, or how many are used, can be wrong */
        var w = seq.map(function (i) { return fo(words[i]); }), best = 0; allForms(it).forEach(function (x) { var t = toks(x).map(fo).join(' '), k = 0, line = ''; while (k < w.length && (t + ' ').indexOf((line + toks(w[k]).join(' ')).trim() + ' ') === 0) { line += toks(w[k]).join(' ') + ' '; k++; } best = Math.max(best, k); });
        r.fb = 'Not quite. ' + (seq.length < words.length ? 'Not all the words are used yet.' + (best < w.length ? ' Look at the order from ' + ord(best) + ' on.' : '') : 'Look at the order from ' + ord(Math.min(best, words.length - 1)) + ' on.'); return r;
      }, x: show(it.x),
      lock: function (on) { locked = on; u.locked = on; draw(); },
      mark: function (cls, html, say) { out.classList.remove('good', 'bad', 'near'); if (cls) out.classList.add(cls); fbSet(fb, cls, html, say); },
      reveal: function () { out.classList.remove('good', 'bad', 'near'); fbSet(fb, '', 'One good version:' + D.fixLine(null, show(it.x), ''), show(it.x)); },
      finalAnswer: function () { return 'One good version:' + D.fixLine(null, show(it.x), '') + sounds(it) + why(it); }, answerHtml: function () { return ''; }
    };
    return u;
  }

  function buildMatch(items) {
    var n = items.length, perm = shuffled(n, items.map(function (i) { return i.x; }).join('|')), pairs = [], status = [], sel = null, L = [], R = [], rows = [], units = [], i;
    var node = D.el('div', 'board'), lc = D.el('div', 'stack'), rc = D.el('div', 'stack');
    lc.setAttribute('role', 'group'); lc.setAttribute('aria-label', D.lang.name); rc.setAttribute('role', 'group'); rc.setAttribute('aria-label', 'Meanings');
    node.appendChild(lc); node.appendChild(rc);
    function joined(b, i) { b.className = b.className.replace(/\s*\b(joined|p\d)\b/g, '') + (i >= 0 ? ' joined p' + (i % 8) : ''); }
    function holder(k) { for (var j = 0; j < n; j++) if (pairs[j] === k) return j; return -1; }
    function paint() {
      for (var i = 0; i < n; i++) {
        var k = pairs[i], glyph = status[i] === 'good' ? ' ✓' : status[i] === 'bad' ? ' ✗' : '';
        L[i].firstChild.textContent = k >= 0 ? String(i + 1) : ''; L[i].lastChild.textContent = glyph; joined(L[i], k >= 0 ? i : -1);
        L[i].setAttribute('aria-pressed', sel && sel.s === 'l' && sel.i === i ? 'true' : 'false');
        L[i].classList.remove('good', 'bad', 'near'); if (status[i] && k >= 0) L[i].classList.add(status[i]);
        if (!(k >= 0)) L[i].lastChild.textContent = '';
        L[i].setAttribute('aria-label', items[i].x + (k >= 0 ? ', paired with ' + items[perm[k]].en : ', not paired') + (status[i] === 'bad' ? ', wrong' : status[i] === 'good' ? ', right' : ''));
      }
      for (var m = 0; m < n; m++) {
        var j = holder(m); R[m].firstChild.textContent = j >= 0 ? String(j + 1) : ''; joined(R[m], j);
        R[m].setAttribute('aria-pressed', sel && sel.s === 'r' && sel.i === m ? 'true' : 'false');
        R[m].classList.remove('good', 'bad', 'near'); if (j >= 0 && status[j]) R[m].classList.add(status[j]);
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
    function cell(text, fn) { var b = D.btn('', 'opt', fn), a = D.el('b', 'tag', ''), t = D.el('span', 'tx', text), g = D.el('span'); b.appendChild(a); b.appendChild(document.createTextNode(' ')); b.appendChild(t); b.appendChild(g); b.setAttribute('aria-pressed', 'false'); return b; }
    items.forEach(function (it, i) {
      pairs[i] = -1; status[i] = '';
      var row = D.el('div', 'row'), b = cell(it.x, function () { clickL(i); }), t = b.querySelector('.tx'); t.lang = D.lang.bcp; t.dir = D.lang.dir;
      /* the last child is the glyph span: keep it last so paint() can set it */
      L.push(b); row.appendChild(b); lc.appendChild(row); rows.push(row);
      var fb = fbNode(row, b); fb.style.flexBasis = '100%';
      function sayBeside(x) { var old = row.querySelector('.msay'); if (old) old.remove(); var sb = x && D.sayBtn(x); if (!sb) return; sb.classList.add('msay'); row.insertBefore(sb, fb); }
      units.push({
        el: row, kind: 'match',
        get: function () { return pairs[i]; }, put: function (v) { var k = typeof v === 'number' && v >= 0 && v < n && holder(v) < 0 ? v : -1; pairs[i] = k; paint(); }, empty: function () { return pairs[i] < 0; },
        grade: function () { if (pairs[i] < 0) return { ok: false, fb: '', q: it.x, x: it.en, given: '', rule: '' }; var ok = perm[pairs[i]] === i; return { ok: ok, fb: ok ? '' : 'Not this one.', say: ok ? it.x : null, q: it.x, x: it.en, given: items[perm[pairs[i]]].en, rule: '' }; },
        lock: function (on) { units[i].locked = on; L[i].disabled = on; var k = pairs[i]; if (k >= 0) R[k].disabled = on; if (!on) R.forEach(function (r) { r.disabled = false; }); },
        /* the speaker of a matched word stands beside its card, on its line: a line of its own under the card would put the two columns out of step */
        mark: function (cls, html, say) {
          status[i] = cls || ''; paint(); sayBeside(say && !html ? say : null); fbSet(fb, cls === 'bad' ? 'bad' : '', html, html ? say : null);
        },
        reveal: function () { var k = perm.indexOf(i), h = holder(k); if (h >= 0 && h !== i) pairs[h] = -1; pairs[i] = k; status[i] = ''; paint(); fbSet(fb, '', ''); sayBeside(it.x); },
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
    /* what the proofreader or a "Watch out" line of the lesson finds in it. Only where the proofreader answers at once. */
    function looked(t) {
      var out = [], w = watchOut(t, [it.model || '']), f = []; if (w) out.push(w);
      try { f = D.lang.proof ? D.lang.proof(t) : []; } catch (e) { f = []; }
      if (Array.isArray(f)) f.slice(0, 3).forEach(function (z) { out.push('\u201C' + t.slice(z.start, z.end) + '\u201D ' + z.msg); });
      return out.length ? ' <span class="muted">Look again:</span> ' + esc2(out.map(D.dot).join(' ')) : '';
    }
    function showModel() { model.hidden = false; shown = true; }
    var u = {
      kind: '', free: true, get: function () { return ta.value; }, put: function (v) { ta.value = v || ''; live(); }, empty: function () { return !ta.value.trim(); },
      grade: function () {
        var t = ta.value, miss = checks.filter(function (c) { return !D.check(c, t).pass; });
        if (!miss.length) return { ok: true, fb: 'All covered. Compare with the model below.' + looked(t), q: it.prompt, x: '', given: t, rule: '', noerr: true };
        return { ok: false, fb: 'Still to cover: ' + D.esc(miss.map(function (c) { return c.label || c.type; }).join('; ').replace(/[.]+$/, '')).replace(/([^.!?:,\u2026\u061F])$/, '$1.'), q: it.prompt, x: '', given: t, rule: '', noerr: true };
      },
      lock: function (on) { lockFields(u, [ta], on); },
      mark: function (cls, html, say) { ta.classList.remove('good', 'bad', 'near'); if (cls) ta.classList.add(cls); fbSet(fb, cls, html, say); if (cls === 'good') showModel(); },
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
      kind: 'fix', item: it, qkey: qk, x: show(it.x), fbEl: fb, canKeep: !strict && !strictAcc(it),
      get: function () { return inp.value; }, put: function (v) { inp.value = v == null ? it.bad : v; },
      empty: function () { return !inp.value.trim() || unchanged(); },
      emptyText: function () { return unchanged() ? 'Nothing changed yet.' : 'Left empty.'; },
      grade: function (at) {
        var r = typedResult(it, inp.value, qk, at);
        if (r.ok && strict && !forms.some(function (f) { return norm(f) === norm(inp.value); })) { r.ok = false; r.fb = 'Not quite.'; if (at == null || at >= 2) r.fb += D.fixLine(null, bestForm(it, inp.value), inp.value) + answer(); }
        return r;
      },
      lock: function (on) { lockFields(u, [inp], on); },
      mark: function (cls, html, say) { inp.classList.remove('good', 'bad', 'near'); if (cls) inp.classList.add(cls); fbSet(fb, cls, html, say); if (cls === 'good') fb.insertAdjacentHTML('beforeend', why(it)); },
      reveal: function () { inp.classList.remove('good', 'bad', 'near'); fbSet(fb, '', 'Answer: ' + txh(show(it.x)), show(it.x)); fb.insertAdjacentHTML('beforeend', D.fixLine(null, bestForm(it, inp.value || it.bad), inp.value.trim() ? inp.value : it.bad) + why(it)); },
      finalAnswer: function () { return 'Answer: ' + txh(show(it.x)) + (it.why ? stop(show(it.x)) : '') + sounds(it) + why(it); }, answerHtml: function () { return unchanged() || !inp.value.trim() ? D.fixLine(null, show(it.x), it.bad) + why(it) : ''; }
    };
    /* differences that folding hides are said in full */
    function answer() { return strict ? ' <span class="why">Answer: ' + txh(show(it.x)) + '</span>' : ''; }
    inp.addEventListener('input', function () { if (u.changed) u.changed(); });
    return u;
  }
  /* a question about something heard: options, or a typed answer. True and false stay in the order they were written. */
  function mkHear(it0, li) {
    var u = mkHear1(it0, li), qs = li.querySelectorAll('.q');
    if (it0.en) D.qEn(it0, qs[qs.length - 1], u.btns);
    return u;
  }
  function mkHear1(it, li) {
    if (it.en) { var c = {}; Object.keys(it).forEach(function (k) { if (k !== 'en' && k !== 'optionsEn') c[k] = it[k]; }); it = c; }   /* en here is the English behind the question, not a line shown at once */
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
      li.appendChild(D.el('div', 'small muted mixkind', (o.item.from === 'rewrite' ? 'Rewrite it' : o.kind === 'type' && o.item.label ? KINDS.type : KINDLINE[o.kind]).replace('LANG', D.lang.name)));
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

  /* "Keep mine": after the second miss, or once the answers are shown, what was written can stay as it is. It is then closed and not marked: not right, not wrong,
     in no count and not among the mistakes. Adds itself to host; onKeep() runs when pressed. Not for choices, tiles, dictation or where the accent is the point. */
  D.keepMine = function (host, onKeep) {
    var w = D.el('div', 'keepline small'), b = D.btn('Keep mine', 'btn small keepmine', function () { if (w.parentNode) w.parentNode.removeChild(w); onKeep(); });
    w.style.marginTop = '6px'; w.appendChild(b); w.appendChild(document.createTextNode(' ')); w.appendChild(D.el('span', 'muted', 'Keep your wording. It is not marked; we will ask it again later.'));
    host.appendChild(w); return b;
  };
  D.keptText = function (x) { return '<span class="muted">Kept, not marked. It comes back in review.</span> One good version: ' + txh(x); };
  /* Keep mine only where nothing is known to be wrong: two words or more, every word one of the language, and the hint says only where it differs from the model.
     (Learn and ui r4: not on gaps, not in tests, not after a named fault, not on a word in no list.) */
  D.keepOk = function (given, forms) {
    forms = [].concat(forms || []).filter(Boolean); var p = parts(given);
    if (p.t.length < 2 || !forms.some(function (x) { return toks(x).length >= 2; })) return false;
    var own = {}; forms.forEach(function (x) { parts(x).f.forEach(function (w) { own[w] = 1; }); });
    if (!(D.lang.latin && D.lang.latin.only(given)) && !p.t.every(function (w, k) { return own[p.f[k]] || k > 0 && /^\p{Lu}/u.test(w) || known(w); })) return false;
    var g = D.grade(given, { x: forms[0], alts: forms.slice(1) }); if (g.ok) return false;
    if (knownMistake(given, forms)) return false;   /* a mistake the unit names is never kept */
    var n = g.note || '', h = n && !OPEN.test(n) ? n : hintFor(given, forms) || n;
    return !h || OPEN.test(h);
  };
  /* the hint that says only where: in words a learner can use */
  D.missSay = function (h) { return String(h || '').replace(/^Not the model\u2019s wording at (.+)$/, 'The model words it differently at $1'); };

  /* ---- persistence ---- */
  function loadAns(key) { var a = D.get('ans', {})[key]; return Array.isArray(a) ? a : []; }
  function saveAns(key, st) { D.update('ans', {}, function (o) { o[key] = st.map(function (s) { var r = { a: s.a, s: s.s, t: s.t }; if (s.rd) r.r = 1; return r; }); }); }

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

  /* one saved answer. An answer that the old self-accept button counted (m, right) now reads as kept */
  D.savedState = function (k) { k = k || {}; return { a: null, s: k.m && k.s === 'ok' ? 'kept' : k.s || '', t: k.t || 0, rd: k.r || 0 }; };
  function firstTime(s) { return !s.rd && s.s === 'ok' && s.t <= 1; }
  /* right: first time. again: right after another try. kept: left as written, not marked. look: answered and not right (a wrong answer, or the answers shown after one).
     seen: the answers were shown before any try. open: not answered. left: not right, shown or kept yet */
  D.tallyOf = function (st, free) {
    var r = { right: 0, again: 0, kept: 0, look: 0, free: 0, seen: 0, open: 0, redo: 0, left: 0, total: st.length };
    st.forEach(function (s, i) {
      if (s.s === 'ok') { if (firstTime(s)) r.right++; else r.again++; }
      else if (s.s === 'kept') r.kept++;
      else if (s.s === 'shown' && !s.t && !s.rd) r.seen++;
      else if (s.s && s.t) { if (!free[i]) r.look++; else if (s.s === 'bad') r.free++; }
      else { r.open++; if (s.rd) r.redo++; }
      if (s.s !== 'ok' && s.s !== 'shown' && s.s !== 'kept') r.left++;
    });
    return r;
  };
  /* ---- one set ---- */
  function makeSet(ch, set, setKey, opts, onDone) {
    opts = opts || {};
    var kind = set.kind, B = D.sets[kind], root = D.el('section', 'set');
    root.setAttribute('aria-label', set.title || KINDS[kind] || kind);
    if (set.title) root.appendChild(D.el('h3', null, set.title));
    if (set.help) root.appendChild(D.el('p', 'muted small', set.help));
    if (!B) { root.appendChild(D.el('p', 'muted', 'This kind of exercise is not available here.')); return { node: root, units: [], st: [], check: function () { }, redo: function () { return { n: 0 }; }, tally: function () { return { right: 0, look: 0, open: 0, left: 0, total: 0 }; } }; }
    var setItems = set.items || []; if (/^(gap|type)$/.test(kind)) { var allAcc = D.accentPoint(ch, set); setItems = setItems.map(function (it) { return allAcc || opts.test && it.lesson && D.accentPoint(ch, null, it.lesson) ? Object.assign({ strictAccents: 1 }, it) : it; }); }
    var built = B(setItems, { ch: ch, setKey: setKey }), units = built.units, saved = loadAns(setKey), wasDone = false;
    root.appendChild(built.node);
    var st = units.map(function (u, i) { return D.savedState(saved[i]); });
    var status = D.el('div', 'small muted'), checkBtn, showBtn, said3 = opts.words || ['Set done.', ' to fix, then check again.', 'These lines did not work out. Use Show answers to see them.'];
    status.setAttribute('role', 'status'); status.tabIndex = -1;

    function sync() { units.forEach(function (u, i) { st[i].a = u.get(); }); saveAns(setKey, st); }
    function isDone() { return st.every(function (s) { return s.s === 'ok' || s.s === 'shown' || s.s === 'kept'; }); }
    function refresh() {
      var bad = st.filter(function (s) { return s.s === 'bad'; }).length, d = isDone();
      if (checkBtn) { checkBtn.disabled = d; showBtn.hidden = opts.onShow ? !!opts.shown || !st.some(function (s) { return s.s; }) : !bad; }
      var open = st.filter(function (s) { return s.s === 'bad' && s.t < 2; }).length;
      if (!opts.test) { var line = d ? (kind === 'personal' ? 'All covered.' : said3[0]) : bad && kind === 'personal' ? 'Add what is missing, then check again.' : bad ? score() + ' ' + (open ? (/^ /.test(said3[1]) ? open + said3[1] : said3[1]) : said3[2]) : ''; if (status.textContent !== line) status.textContent = line; }
      if (d && !wasDone && onDone && !opts.quiet) onDone(set);
      wasDone = d;
      if (opts.onState) opts.onState();
    }
    /* the one line that is read out: how many are right, and which to look at (in a list the questions have numbers) */
    function score() {
      var ok = st.filter(function (s) { return s.s === 'ok'; }).length, nos = [], un = kind === 'match' ? units.filter(function (u, i) { return st[i].s === 'bad' && u.empty(); }).length : 0; st.forEach(function (s, i) { if (s.s === 'bad') nos.push(i + 1); });
      var list = nos.length > 1 ? nos.slice(0, -1).join(', ') + ' and ' + nos[nos.length - 1] : String(nos[0]);
      var kp = st.filter(function (s) { return s.s === 'kept'; }).length;
      return ok + ' of ' + st.length + ' right.' + (kp ? ' ' + kp + ' kept, not marked.' : '') + (un ? ' ' + un + ' not joined yet.' : '') + (st.length > 1 && kind !== 'match' ? ' Look at ' + list + '.' : '');
    }
    /* a button that has done its work is gone: the focus goes to the status line */
    function settle() { var a = document.activeElement; if (!opts.test && (!a || a === document.body || a.disabled || a.hidden || !a.isConnected || !a.getClientRects().length)) status.focus({ preventScroll: true }); }
    function ref(i) { return setKey + '#' + (i + 1); }
    function errQ(u, q) { return (u.item && u.item._q) || q; }
    function errRef(u, i) { return (u.item && u.item._ref) || ref(i); }
    function keptMark(u) { u.mark('', D.keptText(u.x), null); u.lock(true); }
    function addKeep(u, i) {
      var s = st[i]; if (opts.test || opts.noErr || !u.canKeep || !u.fbEl || u.empty() || !(s.t >= 2 && (s.s === 'shown' || s.s === 'bad')) || !D.keepOk(u.get(), allForms(u.item))) return;
      /* kept: closed and not counted, but its miss stays among the mistakes, so that review asks it again */
      D.keepMine(u.fbEl, function () { s.s = 'kept'; keptMark(u); sync(); refresh(); if (opts.onKeep) opts.onKeep(); settle(); });
    }
    function mark(u, i, g) {
      var s = st[i];
      if (g.ok) { s.s = 'ok'; u.mark('good', g.fb, g.say); u.lock(true); if (!opts.noErr) D.errorClear(errRef(u, i), errQ(u, g.q)); }
      else if (u.free) { s.s = 'bad'; u.mark('', g.fb, null); return; }
      else {
        s.s = 'bad'; var extra = opts.test && u.answerHtml ? ' ' + u.answerHtml() : '';
        u.mark(g.near ? 'near' : 'bad', g.fb + extra, null); if (opts.test && u.rightOpt) u.rightOpt();
        if (!g.noerr && !opts.noErr) {
          if (opts.onWrong) opts.onWrong(u, i);
          var e = { ref: errRef(u, i), q: errQ(u, g.q), x: g.x, given: g.given, rule: g.rule };
          if (u.kind && !opts.plainErr) { e.kind = u.kind; if (u.item) { e.item = JSON.parse(JSON.stringify(u.item)); e.item._ref = e.ref; delete e.item._salt; } }
          D.error(e);
        }
        if (s.t >= 2) u.lock(true);
        addKeep(u, i);
      }
      if (g.ok && opts.onRight) opts.onRight(u, i, opts.test || s.t <= 1);
      if (opts.test && u.finalShow) u.finalShow();
    }
    /* left empty: a test gives the answer there too; a pair not joined is no mistake */
    function emptied(u) {
      if (opts.test) { u.mark('', '<span class="muted">No answer.</span> ' + (u.finalAnswer ? u.finalAnswer() : u.answerHtml ? u.answerHtml() : ''), null); if (u.rightOpt) u.rightOpt(); return; }
      if (u.kind === 'match') { u.mark('', '', null); return; }
      u.mark('', '<span class="muted">' + (u.emptyText ? u.emptyText() : 'Left empty.') + '</span>', null);
    }
    var last = units.map(function () { return null; }), lost = false;
    function check() { D.whenReady(check1); }
    function check1() {
      var same = 0, moved = 0; lost = false;
      units.forEach(function (u, i) {
        var s = st[i]; if (s.s === 'ok' || s.s === 'shown' || s.s === 'kept' || (s.s === 'bad' && s.t >= 2 && !u.free)) return;
        if (u.empty()) {
          s.s = 'bad'; if (opts.test) { s.t = 2; u.lock(true); }
          emptied(u); return;
        }
        /* pressing Check again without a change is not a try */
        var now = JSON.stringify(u.get()); if (!opts.test && s.s === 'bad' && s.t && last[i] === now) { same++; return; }
        moved++;
        try { var g = u.grade(opts.test ? 2 : s.t + 1); s.t = opts.test ? 2 : s.t + 1; last[i] = now; mark(u, i, g); } catch (e) { lost = true; console.error(e); }
      });
      sync(); refresh(); if (opts.onCheck) opts.onCheck();
      if (lost) status.textContent = 'Part of the page did not load. Reload it, then check again. Your answers are kept.'; else if (same && !moved) status.textContent = 'Change a line first.';
      settle(); if (!opts.test) toBad();
    }
    /* the first line to fix comes into view, where it is not */
    function toBad() {
      var k = st.map(function (s) { return s.s === 'bad'; }).indexOf(true); if (k < 0 || !units[k].el || !units[k].el.getBoundingClientRect) return;
      var r = units[k].el.getBoundingClientRect(); if (r.top < 74 || r.bottom > window.innerHeight) units[k].el.scrollIntoView({ block: 'center' });
    }
    function showAll() {
      units.forEach(function (u, i) { if (st[i].s === 'ok' || st[i].s === 'kept') return; u.reveal(); u.lock(true); st[i].s = 'shown'; addKeep(u, i); if (opts.plainErr && u.qkey) D.errorDrop(errRef(u, i), errQ(u, u.qkey)); });
      if (opts.onShow) { opts.shown = true; opts.onShow(); }
      sync(); refresh(); settle();
    }
    units.forEach(function (u, i) { u.changed = function () { sync(); refresh(); }; });
    /* restore */
    units.forEach(function (u, i) {
      var s = saved[i]; if (!s) return;
      if (s.a != null) u.put(s.a);
      if (st[i].s === 'kept') { if (u.x) keptMark(u); st[i].a = u.get(); }
      else if (s.s === 'ok') { var g = u.grade(); if (g.ok) { u.mark('good', g.fb, g.say); u.lock(true); } else { st[i].s = ''; } }
      else if (s.s === 'shown') { u.reveal(); u.lock(true); addKeep(u, i); }
      else if (s.s === 'bad') {
        if (u.empty()) emptied(u);
        else { var g2 = u.grade(st[i].t); if (g2.ok) { st[i].s = ''; } else { u.mark(u.free ? '' : g2.near ? 'near' : 'bad', g2.fb + (opts.test && u.answerHtml ? ' ' + u.answerHtml() : ''), null); if (opts.test && u.rightOpt) u.rightOpt(); } }
        if (st[i].t >= 2 && !u.free) u.lock(true);
        addKeep(u, i);
        if (opts.test && u.finalShow) u.finalShow();
      }
      st[i].a = u.get(); if (st[i].s === 'bad' && st[i].t) last[i] = JSON.stringify(u.get());
    });
    wasDone = isDone() && st.length > 0;
    if (!opts.test) {
      var act = D.el('div', 'row'); act.style.marginTop = '10px';
      checkBtn = D.btn('Check', 'btn primary', check); showBtn = D.btn(opts.showLabel || (kind === 'personal' ? 'Show a model' : 'Show answers'), 'btn', showAll); showBtn.hidden = true;
      act.appendChild(checkBtn); act.appendChild(showBtn); act.appendChild(status); root.appendChild(act);
      keyNav(root, check, function () { return checkBtn.disabled ? null : checkBtn; });
      refresh(); wasDone = isDone() && st.length > 0;
    }
    /* asks again only what is not right. Free writing is never cleared, and the first attempt is not forgotten (rd). */
    function redo() {
      var n = 0, first = null;
      units.forEach(function (u, i) {
        var s = st[i]; if (u.free || s.s !== 'shown' && !(s.s === 'bad' && s.t > 0)) return;
        u.lock(false); u.put(null); u.mark('', '', null); s.s = ''; s.t = 0; s.rd = 1; n++; if (!first) first = u.el || root;
      });
      sync(); refresh(); return { n: n, first: first };
    }
    function tally() { return D.tallyOf(st, units.map(function (u) { return !!u.free; })); }
    function firstLeft() { var k = st.map(function (s) { return !s.s || s.s === 'bad'; }).indexOf(true); return k < 0 ? null : units[k].el || root; }
    return { node: root, units: units, st: st, check: opts.test ? check1 : check, sync: sync, items: set.items || [], redo: redo, tally: tally, firstLeft: firstLeft };
  }

  /* opts for pages that build on a set: words [done, fix, stuck], showLabel, onShow (the show button stays until pressed), shown, plainErr (no practising out of context), onState, onCheck (after every press of Check) */
  D.setInst = function (ch, set, setKey, opts) { return makeSet(ch, set, setKey, opts || {}, null); };
  D.setView = function (ch, set, setKey, onDone) { return makeSet(ch, set, setKey, {}, onDone).node; };

  /* ---- blocks ---- */
  function say(parent, x) { if (D.sayAfter(parent, x) && parent.tagName === 'TD' && String(x).length < 24) parent.style.whiteSpace = 'nowrap'; }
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
  /* a table of letters and their shapes: its Arabic is set large */
  function letterTable(rows) { var n = 0, one = 0; (rows || []).forEach(function (r) { r.forEach(function (c) { var x = plain(c); if (!/[\u0620-\u064A]/.test(x) || /[A-Za-z]{3}/.test(x)) return; n++; if (x.replace(/[\u0640\u064B-\u0652\u200D]/g, '').trim().split(/[\s\u060C]+/).every(function (w) { return w.length <= 1; })) one++; }); }); return n > 0 && one * 2 >= n; }
  D.letterTable = letterTable;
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
            if (tc.indexOf(ci) >= 0) { var x = plain(cell); td.appendChild(D.target(x)); say(td, x); if (D.lang.code === 'el' && ci === 0 && /^\s*\p{Lu}\p{M}*\s+\p{Ll}\p{M}*(?:[\s,]+\p{Ll}\p{M}*)?\s*$/u.test(x)) td.classList.add('bigletter'); } else td.appendChild(rich(cell));   /* Greek: a letter in a table of letters is set large */
            tr.appendChild(td);
          });
          body.appendChild(tr);
        });
        if (D.lang.code === 'ar' && letterTable(b.rows)) tb.classList.add('letters'); tb.appendChild(body); wrap.appendChild(tb); return wrap;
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
    function jump(label, key) { var b = D.btn(label, 'btn small', function () { var sec = secs[key], h = sec && sec.querySelector('h2'); if (!sec) return; sec.scrollIntoView({ block: 'start' }); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); } }); nav.appendChild(b); }
    host.appendChild(nav);
    var exp = D.el('section'); secs.e = exp; host.appendChild(exp);
    exp.appendChild(D.el('h2', null, 'Explanation'));
    if (L.canDo) exp.appendChild(D.el('p', 'muted', 'You will be able to: ' + L.canDo));
    if (L.intro) exp.appendChild(richEl('p', 'intro', L.intro));
    var bl = D.renderBlocks(L.blocks), kids = [].slice.call(bl.children), between = (L.sets || []).some(function (s) { return s.after != null; }); exp.appendChild(bl);
    if (D.topicLinks) D.topicLinks(exp, L);
    jump('Explanation', 'e');
    /* where there is something to do between the explanations, the words come before them */
    if ((L.words || []).length) { var ws = D.el('section'); secs.w = ws; ws.appendChild(D.el('h2', null, 'Words')); ws.appendChild(wordsList(c, L)); if (between) { exp.insertBefore(ws, bl); } else host.appendChild(ws); jump('Words', 'w'); }
    var sets = L.sets || [], insts = [], ready = false, sumNode = D.el('div', 'panel');
    var ps = D.el('section'); secs.p = ps; host.appendChild(ps);
    if (sets.length) { ps.appendChild(D.el('h2', null, 'Practice')); jump('Practice', 'p'); }
    function tally() { var t = { right: 0, again: 0, kept: 0, look: 0, free: 0, seen: 0, open: 0, redo: 0, left: 0, total: 0 }; insts.forEach(function (x) { var r = x.tally(); Object.keys(t).forEach(function (k) { t[k] += r[k]; }); }); return t; }
    function doneN(t) { return t.total - t.open - t.seen - t.free; }
    function doneLine(t) {
      var d = doneN(t), o = []; if (!d) return t.seen ? t.seen + ' seen, 0 of ' + t.total + ' answered by you.' : '0 of ' + t.total + ' answered.';
      o.push(t.right + ' right first time'); if (t.again) o.push(t.again + ' right after another try'); if (t.kept) o.push(t.kept + ' kept, not marked'); if (t.seen) o.push(t.seen + ' only seen');
      /* answered is not done: what is still wrong is said here, once */
      if (t.look) o.push(t.look + ' not right yet');
      return d + ' of ' + t.total + ' answered: ' + o.join(', ') + '.';
    }
    /* the panel stays on the page whenever something has been answered, also when the lesson is reopened */
    function summary() {
      D.clear(sumNode); var t = tally();
      if (ready && t.total) { if (doneN(t) || D.gotOf(c.id, 'lesson', L.id)) D.setGot(c.id, 'lesson', L.id, doneN(t), t.total); if (doneN(t) === t.total && !t.look && !D.isDone(c.id, 'lesson', L.id)) D.done(c.id, 'lesson', L.id); }
      sumNode.hidden = !t.total || (t.open === t.total && !D.isDone(c.id, 'lesson', L.id));
      sumNode.appendChild(D.el('h3', null, 'How this lesson went'));
      sumNode.appendChild(D.el('p', 'lead', doneLine(t)));
      if (t.look + t.seen) {
        var r = D.el('p', null, t.seen ? t.seen + ' seen, not done by you. ' : ''); r.appendChild(D.btn(t.look && !t.seen ? (t.look === 1 ? 'Redo the one not right' : 'Redo the ' + t.look + ' not right') : 'Redo these', 'btn small', function () {
          var first = null; insts.forEach(function (x) { var o = x.redo(); if (o.n && !first) first = o.first; }); summary(); if (first) { first.scrollIntoView({ block: 'center' }); var f0 = first.querySelector('input,textarea,button:not(:disabled)'); if (f0) f0.focus({ preventScroll: true }); }
        })); sumNode.appendChild(r);
      }
      if (t.free) sumNode.appendChild(D.el('p', 'muted', t.free === 1 ? 'One text of your own still has something to cover.' : t.free + ' texts of your own still have something to cover.'));
      var first = t.open - t.redo; if (t.redo) sumNode.appendChild(D.el('p', 'muted', t.redo + ' to do again.')); if (first) sumNode.appendChild(D.el('p', 'muted', first + (first === 1 ? ' exercise is' : ' exercises are') + ' not answered yet.'));
    }
    /* under Finished: only what the panel above does not say already */
    function miniSummary() { var t = tally(), n = D.el('div'); if (!sumNode.hidden && sumNode.isConnected) return null; n.appendChild(D.el('p', 'lead', doneLine(t))); if (t.look) n.appendChild(D.el('p', 'muted', 'Redo them above, now or later.')); return n; }
    sets.forEach(function (s, i) {
      var inst = makeSet(c, s, D.setKey(c, L, s, i), { onState: function () { if (ready) summary(); } }, null); insts.push(inst);
      /* a set may stand between the explanations: after = how many blocks come before it */
      if (s.after != null) { inst.node.classList.add('between'); bl.insertBefore(inst.node, kids[s.after] || null); } else ps.appendChild(inst.node);
    });
    /* the first lesson of the course: the whole key map stands before the first box to type in (Desk.lang.keyMap) */
    (function () {
      var u0 = D.units().filter(function (x) { return !x.optional; })[0]; if (!D.lang.keyMap || !u0 || u0.id !== c.id || (c.lessons || [])[0] !== L) return;
      var first = [].filter.call(host.querySelectorAll('.set'), function (n) { return n.querySelector('input.field,textarea.field'); })[0]; if (!first) return;
      var kb = D.el('section', 'keymapbox'); kb.setAttribute('aria-label', 'The keys'); kb.appendChild(D.el('h3', null, 'Typing Greek on your keyboard')); kb.appendChild(D.keyTable());
      kb.appendChild(D.el('p', 'muted small', 'The ' + D.lang.keyMap.name + ' switch under a box turns this off, to type a name in Latin letters. Keys, beside it, shows this list again.'));
      first.parentNode.insertBefore(kb, first);
    })();
    function goLeft() { var x = insts.filter(function (z) { return z.firstLeft(); })[0]; if (!x) return false; var n = x.firstLeft(); n.scrollIntoView({ block: 'center' }); var f = n.querySelector('input:not(:disabled),textarea:not(:disabled),button:not(:disabled)'); if (f) f.focus({ preventScroll: true }); return true; }
    if (sets.length) ps.appendChild(sumNode);
    /* four questions from the tests of earlier units, before the practice of the lesson: the same four until they are done. Not where the lesson has its own (Back again), nor in the first lesson of a level */
    (function () {
      var us = D.units(c.band).filter(function (x) { return !x.optional; }), first = us.length && us[0].id === c.id && (c.lessons || [])[0] === L;
      if (!sets.length || first || (L.sets || []).some(function (s) { return /back again|earlier units/i.test(s.title || ''); }) || !D.review || !D.review.older) return;
      var box = D.el('div'), at = location.hash; ps.insertBefore(box, ps.children[1] || null);
      D.review.older(c, c.id + '/' + L.id + '/older', 4).then(function (l) {
        if (!l.length || location.hash !== at || !box.isConnected) return;
        var inst = D.setInst(c, { kind: 'mixed', title: 'From earlier units', items: l }, c.id + '/' + L.id + '/older/ans', { onRight: function (u, i, f) { D.reviewed(l[i].rk, f); }, onWrong: function (u, i) { D.reviewed(l[i].rk, false); } });
        box.appendChild(inst.node);
      }, function () {});
    })();
    ready = true; summary();
    D.dock.rules((L.rules || []).map(function (r) { return String(r).replace(/([?!]): /g, '$1 '); })); D.dock.ref(c.id + '/lesson/' + L.id);
    host.appendChild(D.footer(c, 'lesson', L.id, { check: function () { var t = tally(); return t.open ? { left: t.open + t.seen, one: 'exercise is', what: 'exercises are', word: 'not answered', go: goLeft } : t.look ? { left: t.look, one: 'answer is', what: 'answers are', word: 'not right yet', go: goLeft } : t.free ? { left: t.free, one: 'text of your own still has', what: 'texts of your own still have', word: 'something to cover', go: goLeft } : { left: t.seen, one: 'exercise is', what: 'exercises are', word: 'seen, not done by you' }; }, summary: function () { return tally().total ? miniSummary() : null; }, extra: function () { return D.phoneCard(c, L); } }));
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
    rows.forEach(function (r) { var k = (r.c || c).id + '/' + (r.lesson || ''); if (!by[k]) { by[k] = { c: r.c || c, id: r.lesson, miss: [], n: 0 }; ls.push(by[k]); } by[k].n++; if (!r.ok && !r.kept) by[k].miss.push(r); });
    ls = ls.filter(function (l) { return l.miss.length; }).sort(function (a, b) { return b.miss.length - a.miss.length; });
    var kept = rows.filter(function (r) { return r.kept; }).length; res.appendChild(D.el('p', 'lead', right + ' of ' + rows.length + ' right.' + (kept ? ' ' + kept + ' kept, not marked.' : '')));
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
    insts.forEach(function (inst) { inst.st.forEach(function (s, i) { var it = inst.items[i] || {}, c1 = c; if (it.item) { c1 = D.courseChapter(it.ch) || c; it = it.item; } rows.push({ ok: s.s === 'ok', kept: s.s === 'kept', lesson: it.lesson, ref: it._ref || '', why: it.why || '', c: c1, unit: c1.id, given: !!s.t && !inst.units[i].empty() }); }); });
    return rows;
  }
  /* the lessons of this unit with most misses, at most three */
  function worst(rows, c) { var n = {}; rows.forEach(function (r) { if (!r.ok && !r.kept && r.lesson && r.unit === c.id) n[r.lesson] = (n[r.lesson] || 0) + 1; }); return Object.keys(n).sort(function (a, b) { return n[b] - n[a]; }).slice(0, 3); }
  /* every question of this unit not right (wrong, empty or kept), by its ref: the unit end ticks a lesson's can do only when none is left */
  function missMap(rows, c) { var m = {}; rows.forEach(function (r) { if (!r.ok && r.ref && r.unit === c.id) m[r.ref] = r.lesson || ''; }); return m; }
  function setLook(c, rows) { D.setLook(c.id, worst(rows, c)); D.setMiss(c.id, missMap(rows, c)); }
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
      groups.forEach(function (g, i) { var key = markKey + '/' + i; keys.push(key); var inst = makeSet(c, g, key, { test: true, onKeep: kept }); insts.push(inst); box.appendChild(inst.node); });
      if (older.length) {
        var ok0 = markKey + '/old', oi = makeSet(c, { kind: 'mixed', title: 'From earlier units', items: older }, ok0, { test: true, onKeep: kept, onRight: function (u, i) { D.reviewed(older[i].rk, true); }, onWrong: function (u, i) { D.reviewed(older[i].rk, false); } });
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
      function kept() { if (marked()) { results(); setLook(c, score().rows); } }
      function finish() {
        if (marked()) return; insts.forEach(function (inst) { inst.check(); });
        D.update('ans', {}, function (o) { o[markKey] = [D.now()]; });
        var s = score();
        if (s.given) { if (enough()) D.done(c.id, 'test', T.id); else if (!D.isDone(c.id, 'test', T.id)) D.half(c.id, 'test', T.id); D.setGot(c.id, 'test', T.id, s.right, s.total); setLook(c, s.rows); D.renderRail(); }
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
