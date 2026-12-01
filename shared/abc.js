/* ============================================================================
 * ABC: the alphabet games, shared by the apps whose language has another alphabet
 * (Svobodno: russkiy/js/ru-abc.js, Talaqa: arabiya/js/ar-abc.js). Spec:
 * docs/alphabet-games.md. ES5, no framework, no network, no build step.
 *
 * ABC.create(cfg) returns one app's letters games: the store, the hub (Play and
 * Chart), the letter page, and the round that every game runs in. The app's own
 * file supplies the letters, the words, the language's own games and the nodes.
 *
 *   KNOWN. A letter is known when it has been answered right in at least three
 *   kinds of game and at least four times since its last miss. Known letters stop
 *   being served first. A miss makes a letter "learning" again. Nothing expires.
 *   A ROUND is calm (10 questions) or against the clock (60 s; it stops while a
 *   correction is read and while the page is hidden).
 *   ITEMS are plain objects made by makers (game.make(ctx)), so the tests can make
 *   thousands of them without a screen. RENDERERS draw them, by item.kind:
 *   choose, spot, tiles, keys, stress, pairs, write.
 * Everything is kept under one key of the app's own namespace (cfg.key).
 * ========================================================================== */
window.ABC = (function () {
  'use strict';

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  function clear(n) { while (n && n.firstChild) n.removeChild(n.firstChild); }
  function button(cls, text, fn, label) {
    var b = el('button', cls, text);
    b.type = 'button';
    if (label) b.setAttribute('aria-label', label);
    if (fn) b.addEventListener('click', fn);
    return b;
  }
  function shuffle(a, rng) {
    rng = rng || Math.random;
    a = a.slice();
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(rng() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }
  function pick(a, rng) { return a.length ? a[Math.floor((rng || Math.random)() * a.length)] : null; }
  function uniq(a) { var s = {}, o = []; a.forEach(function (x) { if (!s[x]) { s[x] = 1; o.push(x); } }); return o; }
  function num(n) { return String(Math.round(n || 0)).replace(/\B(?=(\d{3})+(?!\d))/g, ' '); }

  /* ==========================================================================
   * Marking a drawing. Everything happens on a 100 by 100 grid: the letter is a
   * mask (1 = part of the letter), the drawing a list of strokes of [x, y].
   * ======================================================================== */
  var G = 100;

  /* Chessboard-ish distance to the nearest set pixel (two pass chamfer). */
  function distanceMap(mask) {
    var d = new Float32Array(G * G), i, x, y, INF = 1e6;
    for (i = 0; i < d.length; i++) d[i] = mask[i] ? 0 : INF;
    function at(xx, yy) { return xx < 0 || yy < 0 || xx >= G || yy >= G ? INF : d[yy * G + xx]; }
    for (y = 0; y < G; y++) for (x = 0; x < G; x++) {
      i = y * G + x;
      d[i] = Math.min(d[i], at(x - 1, y) + 1, at(x, y - 1) + 1, at(x - 1, y - 1) + 1.414, at(x + 1, y - 1) + 1.414);
    }
    for (y = G - 1; y >= 0; y--) for (x = G - 1; x >= 0; x--) {
      i = y * G + x;
      d[i] = Math.min(d[i], at(x + 1, y) + 1, at(x, y + 1) + 1, at(x + 1, y + 1) + 1.414, at(x - 1, y + 1) + 1.414);
    }
    return d;
  }
  /* The separate pieces of a letter (a body and its dots), largest first. */
  function pieces(mask) {
    var seen = new Uint8Array(G * G), out = [], i;
    for (i = 0; i < mask.length; i++) {
      if (!mask[i] || seen[i]) continue;
      var st = [i], px = [];
      seen[i] = 1;
      while (st.length) {
        var p = st.pop(), x = p % G, y = (p - x) / G;
        px.push(p);
        for (var dy = -1; dy <= 1; dy++) for (var dx = -1; dx <= 1; dx++) {
          var nx = x + dx, ny = y + dy;
          if (nx < 0 || ny < 0 || nx >= G || ny >= G) continue;
          var q = ny * G + nx;
          if (mask[q] && !seen[q]) { seen[q] = 1; st.push(q); }
        }
      }
      if (px.length >= 6) out.push(px);
    }
    out.sort(function (a, b) { return b.length - a.length; });
    return out;
  }
  /* The middle line of the letter (Zhang and Suen thinning). */
  function thin(mask) {
    var m = new Uint8Array(mask), changed = true, guard = 0;
    function v(x, y) { return x < 0 || y < 0 || x >= G || y >= G ? 0 : m[y * G + x]; }
    while (changed && guard++ < 60) {
      changed = false;
      for (var step = 0; step < 2; step++) {
        var del = [];
        for (var y = 0; y < G; y++) for (var x = 0; x < G; x++) {
          if (!m[y * G + x]) continue;
          var n = [v(x, y - 1), v(x + 1, y - 1), v(x + 1, y), v(x + 1, y + 1), v(x, y + 1), v(x - 1, y + 1), v(x - 1, y), v(x - 1, y - 1)];
          var b = 0, a = 0, k;
          for (k = 0; k < 8; k++) { b += n[k]; if (!n[k] && n[(k + 1) % 8]) a++; }
          if (b < 2 || b > 6 || a !== 1) continue;
          if (step === 0 ? (n[0] * n[2] * n[4] === 0 && n[2] * n[4] * n[6] === 0) : (n[0] * n[2] * n[6] === 0 && n[0] * n[4] * n[6] === 0)) del.push(y * G + x);
        }
        for (var q = 0; q < del.length; q++) m[del[q]] = 0;
        if (del.length) changed = true;
      }
    }
    var out = [];
    for (var i = 0; i < m.length; i++) if (m[i]) out.push(i);
    return out;
  }
  function boxOfMask(mask) {
    var x0 = G, y0 = G, x1 = 0, y1 = 0;
    for (var i = 0; i < mask.length; i++) if (mask[i]) {
      var x = i % G, y = (i - x) / G;
      if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
    }
    return { x: x0, y: y0, w: Math.max(1, x1 - x0), h: Math.max(1, y1 - y0) };
  }
  function inkLength(s) { var l = 0; for (var i = 1; i < s.length; i++) l += Math.sqrt((s[i][0] - s[i - 1][0]) * (s[i][0] - s[i - 1][0]) + (s[i][1] - s[i - 1][1]) * (s[i][1] - s[i - 1][1])); return l; }
  /* The middle line with the way it runs at each point; none where lines meet. */
  function lineOf(skel) {
    return skel.map(function (i) {
      var x = i % G, y = (i - x) / G, n = 0, mx = 0, my = 0, near = [];
      skel.forEach(function (k) { var a = k % G, b = (k - a) / G; if (Math.abs(a - x) <= 5 && Math.abs(b - y) <= 5) { near.push([a, b]); mx += a; my += b; n++; } });
      mx /= n; my /= n;
      var xx = 0, yy = 0, xy = 0;
      near.forEach(function (q) { xx += (q[0] - mx) * (q[0] - mx); yy += (q[1] - my) * (q[1] - my); xy += (q[0] - mx) * (q[1] - my); });
      var t = Math.sqrt((xx - yy) * (xx - yy) + 4 * xy * xy), big = (xx + yy + t) / 2, small = (xx + yy - t) / 2;
      if (n < 4 || small > big * 0.22) return [x, y, 0, 0];
      var th = 0.5 * Math.atan2(2 * xy, xx - yy);
      return [x, y, Math.cos(th), Math.sin(th)];
    });
  }
  function letterShape(mask) {
    var ps = pieces(mask), area = 0, skel = thin(mask), has = {};
    skel.forEach(function (i) { has[i] = 1; });
    // a small round dot can thin away to nothing: keep its middle
    ps.forEach(function (p) {
      if (p.some(function (i) { return has[i]; })) return;
      var sx = 0, sy = 0;
      p.forEach(function (i) { sx += i % G; sy += (i - i % G) / G; });
      skel.push(Math.round(sy / p.length) * G + Math.round(sx / p.length));
    });
    ps.forEach(function (p) { area += p.length; });
    return { mask: mask, dist: distanceMap(mask), skel: skel, line: lineOf(skel), box: boxOfMask(mask), pieces: ps, area: area,
      dots: ps.filter(function (p, i) { return i > 0 && p.length < area * 0.2; }) };
  }
  function resample(strokes) {
    return strokes.map(function (s) {
      var out = [], i;
      for (i = 0; i < s.length; i++) {
        if (i) {
          var a = s[i - 1], b = s[i], d = Math.sqrt((b[0] - a[0]) * (b[0] - a[0]) + (b[1] - a[1]) * (b[1] - a[1])), n = Math.floor(d / 1.5);
          for (var k = 1; k <= n; k++) out.push([a[0] + (b[0] - a[0]) * k / (n + 1), a[1] + (b[1] - a[1]) * k / (n + 1)]);
        }
        out.push([s[i][0], s[i][1]]);
      }
      return out;
    }).filter(function (s) { return s.length; });
  }
  function boxOfInk(strokes) {
    var x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    strokes.forEach(function (s) { s.forEach(function (p) {
      if (p[0] < x0) x0 = p[0]; if (p[0] > x1) x1 = p[0]; if (p[1] < y0) y0 = p[1]; if (p[1] > y1) y1 = p[1];
    }); });
    return { x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
  }
  /* From memory nobody lands on the same spot at the same size: move and stretch the
   * drawing onto the letter, stretching one way no more than 1.35 times the other. */
  function fitInk(strokes, box) {
    var b = boxOfInk(strokes), bw = Math.max(b.w, 6), bh = Math.max(b.h, 6);
    var sx = box.w / bw, sy = box.h / bh, u = Math.sqrt(sx * sy), lim = 1.35;
    if (box.w < 14) { sx = sy; } else if (box.h < 14) { sy = sx; }            // a bare line: only its length counts
    else {
      var r = Math.max(1 / lim, Math.min(lim, Math.sqrt(sx / sy)));
      sx = u * r; sy = u / r;
    }
    var cx = b.x + b.w / 2, cy = b.y + b.h / 2, ox = box.x + box.w / 2, oy = box.y + box.h / 2;
    return strokes.map(function (s) { return s.map(function (p) { return [ox + (p[0] - cx) * sx, oy + (p[1] - cy) * sy]; }); });
  }
  /* shape: letterShape(). opts: free (from memory: fitted first), dots (check the dots, for Arabic).
   * Returns { cover, out, ok, neat, why } ; why: null, 'empty', 'part', 'outside', 'dots', 'nodots', 'toomany'. */
  function markDrawing(shape, strokes, opts) {
    opts = opts || {};
    var ink = resample(strokes || []), total = 0;
    ink.forEach(function (s) { total += s.length; });
    if (!total) return { cover: 0, out: 1, ok: false, neat: false, why: 'empty' };
    if (opts.free) ink = resample(fitInk(ink, shape.box));
    var rc = opts.free ? 9 : 7, ro = opts.free ? 10 : 9;
    var pts = [], im = new Uint8Array(G * G);
    ink.forEach(function (s) {
      var lone = inkLength(s) < 9;                       // a dot has no direction
      s.forEach(function (p, i) {
        var a = s[Math.max(0, i - 3)], b = s[Math.min(s.length - 1, i + 3)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.sqrt(dx * dx + dy * dy);
        pts.push(lone || l < 1.5 ? [p[0], p[1], 0, 0] : [p[0], p[1], dx / l, dy / l]);
        var x = Math.round(p[0]), y = Math.round(p[1]);
        if (x >= 0 && y >= 0 && x < G && y < G) im[y * G + x] = 1;
      });
    });
    /* Both ways round: each part of the letter needs ink near it going the same way, and each
     * bit of ink needs a part of the letter near it going the same way. Directions matter
     * because in a hundred by hundred box almost any scribble passes near everything. */
    function along(u, v) { return (!u[2] && !u[3]) || (!v[2] && !v[3]) || Math.abs(u[2] * v[2] + u[3] * v[3]) >= 0.68; }
    function met(list, others, r) {
      var n2 = 0, r2 = r * r;
      for (var i = 0; i < list.length; i++) {
        var u = list[i];
        for (var j = 0; j < others.length; j++) {
          var v = others[j], dx = u[0] - v[0], dy = u[1] - v[1];
          if (dx * dx + dy * dy <= r2 && along(u, v)) { n2++; break; }
        }
      }
      return list.length ? n2 / list.length : 0;
    }
    var idist = distanceMap(im), cover = met(shape.line, pts, rc), out = 1 - met(pts, shape.line, ro);
    var why = null;
    // each separate piece must have been drawn: a dot needs ink on it, a big piece most of its length
    shape.pieces.forEach(function (p, i) {
      if (i === 0) return;
      if (shape.dots.indexOf(p) !== -1) {
        var near = 1e6;
        p.forEach(function (q) { if (idist[q] < near) near = idist[q]; });
        if (near > (opts.free ? 6.5 : 4)) why = why || 'dots';
      } else {
        var h = 0;
        p.forEach(function (q) { if (idist[q] <= rc) h++; });
        if (h < p.length * 0.5) why = why || 'part';
      }
    });
    if (opts.dots) {
      /* A dot is a short stroke of its own, off the body (a short piece of the body's line is not one).
       * Two or three dots may be one dash or a little roof, as in everyday writing. */
      var marks = 0, small = 0, stray = 0;
      ink.forEach(function (s) {
        var b = boxOfInk([s]), big = Math.max(b.w, b.h);
        if (big > 26) return;
        // off the body: away from every longer stroke of the drawing itself
        var len = inkLength(s), gap = 1e6;
        ink.forEach(function (q) {
          if (q === s || inkLength(q) <= Math.max(len * 1.2, 8)) return;
          s.forEach(function (p) { q.forEach(function (w) { var d2 = (p[0] - w[0]) * (p[0] - w[0]) + (p[1] - w[1]) * (p[1] - w[1]); if (d2 < gap) gap = d2; }); });
        });
        if (gap === 1e6 || gap <= 12) return;
        var cx = Math.round(b.x + b.w / 2), cy = Math.round(b.y + b.h / 2), out1 = cx < 0 || cy < 0 || cx >= G || cy >= G;
        marks++;
        if (big <= 11) { small++; if (out1 || shape.dist[cy * G + cx] > ro) stray++; }
      });
      if (!shape.dots.length && shape.pieces.length === 1 && small && ink.length > 1) why = 'nodots';
      else if (shape.dots.length && small > shape.dots.length) why = 'toomany';
      else if (stray || (shape.dots.length && !marks)) why = 'dots';
    }
    if (!why && cover < 0.78) why = 'part';
    if (!why && out > 0.27) why = 'outside';
    return { cover: cover, out: out, ok: !why, neat: !why && cover >= 0.9 && out <= 0.1, why: why, fit: cover - out };
  }

  /* The letter drawn as large as it goes in a square canvas, centred on its ink. */
  function layGlyph(ctx, ch, font, size, frac) {
    ctx.font = '100px ' + font;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    var m = ctx.measureText(ch);
    var w = (m.actualBoundingBoxRight + m.actualBoundingBoxLeft) || m.width || 60;
    var h = (m.actualBoundingBoxAscent + m.actualBoundingBoxDescent) || 70;
    var k = size * (frac || 0.7) / Math.max(w, h);
    var fs = 100 * k;
    return { fs: fs, font: fs.toFixed(2) + 'px ' + font,
      x: size / 2 - (m.actualBoundingBoxRight - m.actualBoundingBoxLeft) * k / 2,
      y: size / 2 + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) * k / 2 };
  }
  function paintGlyph(ctx, ch, font, size, color, frac) {
    var l = layGlyph(ctx, ch, font, size, frac);
    ctx.font = l.font; ctx.fillStyle = color;
    ctx.fillText(ch, l.x, l.y);
  }
  var shapeCache = {};
  function glyphShape(ch, font) {
    var key = ch + '|' + font;
    if (shapeCache[key]) return shapeCache[key];
    var c = document.createElement('canvas');
    c.width = c.height = G * 2;
    var x = c.getContext('2d', { willReadFrequently: true });
    x.direction = 'ltr';
    paintGlyph(x, ch, font, G * 2, '#000');
    var data = x.getImageData(0, 0, G * 2, G * 2).data, mask = new Uint8Array(G * G);
    for (var yy = 0; yy < G; yy++) for (var xx = 0; xx < G; xx++) {
      var s = 0;
      for (var a = 0; a < 2; a++) for (var b = 0; b < 2; b++) s += data[((yy * 2 + a) * G * 2 + xx * 2 + b) * 4 + 3];
      mask[yy * G + xx] = s > 380 ? 1 : 0;
    }
    return (shapeCache[key] = letterShape(mask));
  }

  /* ==========================================================================
   * One app's games
   * ======================================================================== */
  function create(cfg) {
    var ROUND = 10, CLOCK = 60000;
    var LET = cfg.letters, BY = {}, IDS = [];
    LET.forEach(function (l) { BY[l.id] = l; IDS.push(l.id); });
    var ALPHA = cfg.alphabet;                        // ids in dictionary order
    function host() { return document.getElementById('stage-host'); }
    function nat(text, cls) { return cfg.node(text, cls); }
    function sfx(kind, combo) { if (soundOn() && window.GameScore) window.GameScore.sfx(kind, combo); }

    // ---- the store ---------------------------------------------------------------
    var mem = null;
    function load() {
      if (mem) return mem;
      try { mem = JSON.parse(localStorage.getItem(cfg.key)) || {}; } catch (e) { mem = {}; }
      if (typeof mem !== 'object' || Array.isArray(mem)) mem = {};
      if (!mem.L || typeof mem.L !== 'object') mem.L = {};
      if (!mem.best || typeof mem.best !== 'object') mem.best = {};
      if (!mem.sel || typeof mem.sel !== 'object') mem.sel = { m: 'all' };
      if (!Array.isArray(mem.sel.own)) mem.sel.own = [];
      return mem;
    }
    function save() { try { localStorage.setItem(cfg.key, JSON.stringify(mem || {})); } catch (e) {} }
    function _reset() { mem = null; }
    function soundOn() { return load().sound !== false; }
    function mode() { return load().mode === 'c' ? 'c' : 't'; }

    // ---- what is known -------------------------------------------------------------
    var KINDS_NEEDED = 3, RIGHTS_NEEDED = 4;
    function status(id) {
      var e = load().L[id];
      if (e && e.kn) return 'known';
      if (e || (BY[id] && cfg.lessonDone(BY[id].lesson))) return 'learning';
      return 'new';
    }
    function entry(id) { var L = load().L; return L[id] || (L[id] = { k: {}, r: 0, w: 0, t: 0 }); }
    function credit(ids, kind) {
      var now = [];
      uniq(ids).forEach(function (id) {
        if (!BY[id]) return;
        var e = entry(id);
        e.k = e.k || {};
        e.k[kind] = (e.k[kind] || 0) + 1;
        e.r = (e.r || 0) + 1;
        e.t = Date.now();
        if (!e.kn && Object.keys(e.k).length >= KINDS_NEEDED && e.r >= RIGHTS_NEEDED) { e.kn = 1; now.push(id); }
      });
      save();
      return now;
    }
    function miss(ids) {
      uniq(ids).forEach(function (id) {
        if (!BY[id]) return;
        var e = entry(id);
        e.r = 0; e.w = (e.w || 0) + 1; e.t = Date.now();
        delete e.kn;
      });
      save();
    }
    function counts() {
      var c = { known: 0, learning: 0, 'new': 0 };
      IDS.forEach(function (id) { c[status(id)]++; });
      return c;
    }
    function allKnown() { return IDS.every(function (id) { return status(id) === 'known'; }); }
    function weakIds() {
      return IDS.filter(function (id) { var e = load().L[id]; return e && !e.kn && e.w > 0; });
    }
    function metIds() { return IDS.filter(function (id) { return status(id) !== 'new'; }); }
    /* Every letter known opens the main games, exactly as the exit test would. Said once. */
    function maybeOpen() {
      var s = load();
      if (s.said || !allKnown()) return null;
      s.said = 1; save();
      var was = cfg.unlocked();
      if (!was) cfg.openMain();
      return was ? 'known' : 'opened';
    }

    // ---- which letters ----------------------------------------------------------------
    function selMode() {
      var m = load().sel.m || 'all';
      if (m === 'met' && !metIds().length) return 'all';
      if (m === 'weak' && !weakIds().length) return 'all';
      if (m === 'own' && !load().sel.own.filter(function (id) { return BY[id]; }).length) return 'all';
      if (/^g/.test(m) && !groupIds(+m.slice(1)).length) return 'all';
      return m;
    }
    function groupIds(n) { return LET.filter(function (l) { return l.lesson === n; }).map(function (l) { return l.id; }); }
    function selIds() {
      var m = selMode();
      if (m === 'met') return metIds();
      if (m === 'weak') return weakIds();
      if (m === 'own') return IDS.filter(function (id) { return load().sel.own.indexOf(id) !== -1; });
      if (/^g/.test(m)) return groupIds(+m.slice(1));
      return IDS.slice();
    }
    function selLabel() {
      var m = selMode(), n = selIds().length;
      if (m === 'all') return 'All ' + n + ' letters';
      if (m === 'met') return 'Met so far (' + n + ')';
      if (m === 'weak') return 'Weak ones (' + n + ')';
      if (m === 'own') return 'My own choice (' + n + ')';
      return 'Lesson ' + m.slice(1);
    }

    // ---- the words ---------------------------------------------------------------------
    var WORDS = null;
    /* { w: as shown with its marks, b: bare, tr, en, ids: letter ids, sign, cat } */
    function words() {
      if (WORDS) return WORDS;
      var seen = {};
      WORDS = [];
      cfg.words().forEach(function (x) {
        var ids = cfg.idsOf(x.b);
        if (!ids || seen[x.b]) return;
        seen[x.b] = 1;
        x.ids = uniq(ids);
        WORDS.push(x);
      });
      return WORDS;
    }
    function _rewords() { WORDS = null; }

    /* ---- the dealer of one round ----------------------------------------------------------
     * ctx.letter(test): the next letter to ask. Letters being learnt come first, then new
     * ones in teaching order a few at a time; one in six is a known letter for company.
     * ctx.word(test): a word made of allowed letters, the fewest unmet letters first. */
    function makeCtx(o) {
      o = o || {};
      var rng = o.rng || Math.random;
      var ids = (o.ids || selIds()).filter(function (id) { return BY[id]; });
      if (!ids.length) ids = IDS.slice();
      var allow = {};
      ids.forEach(function (id) { allow[id] = 1; });
      var ctx = { rng: rng, ids: ids, allow: allow, usedW: {}, mode: o.mode || 't', state: {}, hearing: o.hearing !== false, focusOne: o.focus || null };
      var maxNew = o.wordy ? 6 : 4;
      var taken = {}, queue = [], last = null, dealt = 0;

      function stale(id) { var e = load().L[id]; return e ? e.t || 0 : 0; }
      function doneHere(id) { var e = load().L[id]; return e && e.k && o.game ? Math.min(3, e.k[o.game] || 0) : 0; }
      function chunk() {
        var fresh = ids.filter(function (id) { return status(id) === 'new'; });
        var learning = shuffle(ids.filter(function (id) { return status(id) === 'learning'; }), rng)
          .sort(function (a, b) { return doneHere(a) - doneHere(b) || stale(a) - stale(b); });
        var known = shuffle(ids.filter(function (id) { return status(id) === 'known'; }), rng);
        var left = function (a) { return a.filter(function (id) { return !taken[id]; }); };
        var L = left(learning), N = left(fresh), K = left(known);
        if (!L.length && !N.length && !K.length) { taken = {}; L = learning; N = fresh; K = known; }
        var out = L.slice(0, N.length ? 4 : 6);
        out = out.concat(N.slice(0, Math.min(maxNew, 6 - out.length)));
        if (out.length < 6) out = out.concat(L.slice(N.length ? 4 : 6).slice(0, 6 - out.length));
        // known letters only when there is nothing left to learn
        if (!L.length && !N.length) out = out.concat(K.slice(0, 6 - out.length));
        out.forEach(function (id) { taken[id] = 1; });
        return uniq(out);
      }
      function refill() {
        if (ctx.focusOne) {                                    // "Practise this letter": it, then one of its look-alikes
          var rest = shuffle(ids.filter(function (x) { return x !== ctx.focusOne; }), rng);
          queue = [];
          for (var i = 0; i < 6; i++) { queue.push(ctx.focusOne); if (rest.length && i % 2) queue.push(rest[i % rest.length]); }
          ctx.focus = ids.slice();
          return;
        }
        ctx.focus = chunk();
        queue = shuffle(ctx.focus, rng).concat(shuffle(ctx.focus, rng));
      }
      ctx.focus = [];
      refill();
      ctx.freshIn = function () { return ctx.focus.filter(function (id) { return status(id) === 'new'; }); };
      ctx.letter = function (test) {
        var tries = 0, id, at;
        if (!ctx.focusOne && dealt && dealt % 6 === 0) {
          var co = ids.filter(function (x) { return status(x) === 'known' && x !== last && (!test || test(BY[x])); });
          if (co.length) { dealt++; last = pick(co, rng); return BY[last]; }
        }
        while (tries++ < 6) {
          at = -1;
          for (var i = 0; i < queue.length && at < 0; i++) if ((queue[i] !== last || queue.length === 1) && (!test || test(BY[queue[i]]))) at = i;
          if (at < 0) for (i = 0; i < queue.length && at < 0; i++) if (!test || test(BY[queue[i]])) at = i;
          if (at >= 0) { id = queue.splice(at, 1)[0]; dealt++; last = id; return BY[id]; }
          refill();
        }
        var ok = ids.filter(function (x) { return !test || test(BY[x]); });
        // none of the chosen letters fits this game (ь has no sound to ask): one from the rest, met ones first
        if (!ok.length) ok = IDS.filter(function (x) { return status(x) !== 'new' && (!test || test(BY[x])); });
        if (!ok.length) ok = IDS.filter(function (x) { return !test || test(BY[x]); }).slice(0, 6);
        if (!ok.length) return null;
        dealt++; last = pick(ok, rng);
        return BY[last];
      };
      /* Wrong letters for L: its look-alikes first, then letters in play, then the rest. */
      ctx.others = function (L, n, test) {
        var bad = {};
        bad[L.id] = 1;
        (cfg.clash[L.id] || []).forEach(function (x) { bad[x] = 1; });
        var ok = function (id) { return BY[id] && !bad[id] && (!test || test(BY[id])); };
        var near = shuffle((L.look || []).filter(ok), rng);
        var mine = ids.filter(ok), rest = IDS.filter(ok);
        var inPlay = mine.filter(function (id) { return status(id) !== 'new' || ctx.focus.indexOf(id) !== -1; });
        var order;
        if (ids.length < 4) order = near.concat(shuffle(rest, rng));
        else order = near.filter(function (id) { return allow[id]; }).slice(0, 2).concat(shuffle(inPlay, rng), shuffle(mine, rng), near, shuffle(rest, rng));
        var out = [];
        order.forEach(function (id) {
          if (out.length >= n || out.indexOf(id) !== -1) return;
          // two wrong options must not clash with each other either (й and ы are both y)
          if (out.some(function (o2) { return (cfg.clash[o2] || []).indexOf(id) !== -1; })) return;
          out.push(id);
        });
        return out.length === n ? out.map(function (id) { return BY[id]; }) : null;
      };
      var pool = null, strict = true;
      ctx.pool = function () {
        if (pool) return pool;
        var all = words();
        pool = all.filter(function (w) { return w.ids.every(function (id) { return allow[id]; }); });
        strict = pool.length >= 8;
        if (!strict) pool = all.filter(function (w) { return w.ids.some(function (id) { return allow[id]; }); });
        if (pool.length < 8) pool = all;
        return pool;
      };
      ctx.strict = function () { ctx.pool(); return strict; };
      ctx.word = function (test) {
        var best = null, bs = 1e9, p = ctx.pool();
        for (var round = 0; round < 3 && !best; round++) {
          if (round === 2) p = words();
          for (var i = 0; i < p.length; i++) {
            var w = p[i];
            if ((ctx.usedW[w.b] && round === 0) || (test && !test(w))) continue;
            var cost = 0, gain = 0;
            for (var j = 0; j < w.ids.length; j++) {
              var id = w.ids[j], f = ctx.focus.indexOf(id) !== -1;
              if (f) gain++;
              else if (status(id) === 'new') cost++;
            }
            if (!strict) { var mine = w.ids.filter(function (x) { return allow[x]; }).length; gain += mine; }
            var s = cost * 2.2 - Math.min(gain, 3) * 0.6 + rng() * 1.6 - (w.own ? 0.4 : 0) + (w.b.length > 8 ? 0.5 : 0);
            if (s < bs) { bs = s; best = w; }
          }
        }
        if (best) ctx.usedW[best.b] = 1;
        return best;
      };
      ctx.bound = function (w) { return ctx.strict() && w.ids.every(function (id) { return allow[id]; }); };
      ctx.wordsBut = function (w, n, test, value) {
        var out = [], seen = {}, p = ctx.pool();
        seen[value(w)] = 1;
        var like = shuffle(p.filter(function (x) { return x !== w && (!test || test(x)); }), rng);
        like.sort(function (a, b) { return Math.abs(a.b.length - w.b.length) - Math.abs(b.b.length - w.b.length); });
        var near = shuffle(like.slice(0, 14), rng);
        var add = function (x) { var v = value(x); if (out.length < n && !seen[v]) { seen[v] = 1; out.push(x); } };
        near.forEach(add); like.forEach(add);
        if (out.length < n) shuffle(words().filter(function (x) { return x !== w && (!test || test(x)); }), rng).forEach(add);
        return out.length === n ? out : null;
      };
      ctx.canHear = function (text) { return ctx.hearing && soundOn() && !!text && cfg.has(text) && (navigator.onLine !== false || cfg.offline(text)); };
      return ctx;
    }

    // ---- making questions -------------------------------------------------------------------
    function base(game, L, o) {
      var it = { game: game, kind: 'choose', ids: L ? [L.id] : [], L: L || null };
      for (var k in o) it[k] = o[k];
      return it;
    }
    function hint(L) { return L.as || ''; }
    function soundOpt(L) { return { v: L.id, t: L.snd, sub: hint(L) }; }
    function letterOpt(L, ctx, caps) { return { v: L.id, t: caps && L.up ? L.up : L.ch, nat: true, big: true }; }
    var MK = {};

    MK.sounds = function (ctx) {
      var L = ctx.letter(function (l) { return !!l.snd; });
      if (!L) return null;
      var wrong = ctx.others(L, 3, function (l) { return !!l.snd; });
      if (!wrong) return null;
      var all = shuffle([L].concat(wrong), ctx.rng);
      if (ctx.rng() < 0.5) {
        return base('sounds', L, { key: 's1' + L.id, ask: 'Which sound is it?', show: { k: 'letter', t: cfg.face(L, status(L.id), ctx.rng) },
          options: all.map(soundOpt), answer: L.id, say: L.nm, words: true });
      }
      var caps = !!L.up && status(L.id) !== 'new' && ctx.rng() < 0.3;
      return base('sounds', L, { key: 's2' + L.id, ask: 'Which letter is it?', show: { k: 'sound', t: L.snd, sub: hint(L) },
        options: all.map(function (l) { return letterOpt(l, ctx, caps); }), answer: L.id, say: L.nm, grid: true });
    };

    MK.listen = function (ctx) {
      var r = ctx.rng();
      if (r < 0.5 || !cfg.syll) return hearLetter(ctx) || hearWord(ctx);
      if (r < 0.75) return hearSyll(ctx) || hearLetter(ctx) || hearWord(ctx);
      return hearWord(ctx) || hearLetter(ctx);
    };
    function hearLetter(ctx) {
      var L = ctx.letter(function (l) { return ctx.canHear(l.nm); });
      if (!L) return null;
      var wrong = ctx.others(L, 3);
      if (!wrong) return null;
      return base('listen', L, { key: 'h1' + L.id, ask: 'Listen, then pick the letter', show: { k: 'hear', say: L.nm, tr: L.snd ? L.snd + (hint(L) ? ', ' + hint(L) : '') : L.name },
        options: shuffle([L].concat(wrong), ctx.rng).map(function (l) { return letterOpt(l, ctx, false); }), answer: L.id, say: L.nm, grid: true });
    }
    function hearSyll(ctx) {
      var list = cfg.syll().filter(function (s) { return s.ids.every(function (id) { return ctx.allow[id]; }) && ctx.canHear(s.t); });
      var f = list.filter(function (s) { return s.ids.some(function (id) { return ctx.focus.indexOf(id) !== -1; }) && s.ids.every(function (id) { return status(id) !== 'new' || ctx.focus.indexOf(id) !== -1; }); });
      var S = pick(f, ctx.rng);
      if (!S) return null;
      // wrong ones share the consonant or the vowel, and must not sound the same
      var wrong = [], seen = {};
      seen[S.tr] = 1;
      var unmet = function (x) { return x.ids.filter(function (id) { return status(id) === 'new' && ctx.focus.indexOf(id) === -1; }).length; };
      var share = list.filter(function (x) { return x !== S && (x.c === S.c || x.v === S.v) && !unmet(x); });
      shuffle(share, ctx.rng).concat(shuffle(list, ctx.rng).sort(function (a, b) { return unmet(a) - unmet(b); })).forEach(function (x) {
        if (wrong.length < 3 && !seen[x.tr] && cfg.syllClash(x, S) !== true && !wrong.some(function (y) { return cfg.syllClash(x, y) === true; })) { seen[x.tr] = 1; wrong.push(x); }
      });
      if (wrong.length < 3) return null;
      return base('listen', null, { ids: S.ids, key: 'h2' + S.t, ask: 'Listen, then pick what you hear', show: { k: 'hear', say: S.t, tr: S.tr },
        options: shuffle([S].concat(wrong), ctx.rng).map(function (x) { return { v: x.t, t: x.t, nat: true, big: true, sub2: x.tr }; }), answer: S.t, say: S.t, grid: true, strict: true });
    }
    function hearWord(ctx) {
      var W = ctx.word(function (w) { return w.b.length >= 2 && w.b.length <= 9 && ctx.canHear(w.w); });
      if (!W) return null;
      var wrong = ctx.wordsBut(W, 3, function (x) { return x.b.length <= 10 && x.tr.toLowerCase() !== W.tr.toLowerCase(); }, function (x) { return x.tr.toLowerCase(); });
      if (!wrong) return null;
      return base('listen', null, { W: W, ids: W.ids, key: 'h3' + W.b, ask: 'Listen, then pick the word', show: { k: 'hear', say: W.w, tr: W.tr },
        options: shuffle([W].concat(wrong), ctx.rng).map(function (x) { return { v: x.b, t: x.w, nat: true, word: true }; }), answer: W.b, say: W.w, strict: ctx.bound(W), blame: wordBlame(W) });
    }
    /* A wrong word blames only the letters the right one has and the chosen one lacks, when there are few. */
    function wordBlame(W) {
      return function (v) {
        var other = words().filter(function (x) { return x.b === v; })[0];
        if (!other) return [];
        var d = W.ids.filter(function (id) { return other.ids.indexOf(id) === -1; });
        return d.length <= 2 ? d : [];
      };
    }

    MK.look = function (ctx) {
      var r = ctx.rng();
      if (r < 0.34) return lookSpot(ctx) || lookPick(ctx);
      if (r < 0.62) return lookWords(ctx) || lookPick(ctx);
      return lookPick(ctx) || lookSpot(ctx);
    };
    function setsOf(id) { return cfg.sets.filter(function (s) { return s.indexOf(id) !== -1; }); }
    function lookPick(ctx) {
      var L = ctx.letter(function (l) { return setsOf(l.id).length > 0; });
      if (!L) return null;
      var set = pick(setsOf(L.id), ctx.rng);
      var bad = cfg.clash[L.id] || [];
      var opts = set.filter(function (id) { return id === L.id || bad.indexOf(id) === -1; });
      if (opts.length < 2) return null;
      opts = [L.id].concat(shuffle(opts.filter(function (id) { return id !== L.id; }), ctx.rng).slice(0, 3));
      var hear = ctx.canHear(L.nm) && ctx.rng() < 0.4;
      var show = hear ? { k: 'hear', say: L.nm, tr: L.snd ? L.snd + (hint(L) ? ', ' + hint(L) : '') : L.name }
        : L.snd ? { k: 'sound', t: L.snd, sub: hint(L) } : { k: 'sound', t: L.name, sub: hint(L), small: true };
      return base('look', L, { key: 'l1' + L.id, ask: 'Which one is it?', show: show,
        options: shuffle(opts, ctx.rng).map(function (id) { return letterOpt(BY[id], ctx, false); }), answer: L.id, say: L.nm, grid: true });
    }
    function lookSpot(ctx) {
      var L = ctx.letter(function (l) { return setsOf(l.id).length > 0; });
      if (!L) return null;
      var set = pick(setsOf(L.id), ctx.rng).filter(function (id) { return id !== L.id; });
      var want = 3 + Math.floor(ctx.rng() * 3), cells = [], i;
      for (i = 0; i < want; i++) cells.push(L.id);
      for (i = 0; cells.length < 12; i++) cells.push(set[i % set.length]);
      return base('look', L, { kind: 'spot', key: 'l2' + L.id, ask: 'Tap every one', target: L.id, want: want, show: { k: 'mini', t: L.ch, sub: L.snd || L.name },
        cells: shuffle(cells, ctx.rng).map(function (id) { return { id: id, t: cfg.spotFace(BY[id], ctx.rng) }; }), say: L.nm });
    }
    function lookWords(ctx) {
      var list = cfg.twins.filter(function (p) { return p.every(function (w) { return w.ids.every(function (id) { return ctx.allow[id]; }); }) && !ctx.usedW[p[0].b + '/']; });
      if (!list.length) return null;
      var easy = list.filter(function (p) { return p.every(function (w) { return w.ids.every(function (id) { return status(id) !== 'new' || ctx.focus.indexOf(id) !== -1; }); }); });
      if (!easy.length && ctx.rng() < 0.7) return null;
      var P = pick(easy.length ? easy : list, ctx.rng);
      ctx.usedW[P[0].b + '/'] = 1;
      var W = pick(P, ctx.rng), O = P[0] === W ? P[1] : P[0];
      var diff = W.ids.filter(function (id) { return O.ids.indexOf(id) === -1; });
      if (!diff.length) diff = O.ids.filter(function (id) { return W.ids.indexOf(id) === -1; });
      var hear = ctx.canHear(W.w) && ctx.rng() < 0.5;
      return base('look', null, { W: W, ids: diff, key: 'l3' + W.b, ask: hear ? 'Listen: which word is it?' : 'Which word is it?', twin: true,
        show: hear ? { k: 'hear', say: W.w, tr: W.tr, sub: W.en } : { k: 'sound', t: W.tr, sub: W.en, small: true },
        options: shuffle(P.slice(), ctx.rng).map(function (x) { return { v: x.b, t: x.w, nat: true, word: true, wide: true }; }), answer: W.b, say: W.w,
        blame: function () { return diff; }, also: O, strict: true });
    }

    /* A board of pairs. kinds come from cfg.pairKinds: { key, label, make(L) -> [a, b] } */
    MK.pairs = function (ctx, n) {
      n = n || 6;
      var kinds = cfg.pairKinds.filter(function (k) { return !k.hear || ctx.hearing; });
      var kind = pick(kinds, ctx.rng), out = [], used = {}, guard = 0, text = {};
      function addPair(k, L) {
        if (!L || used[L.id] || (cfg.clash[L.id] || []).some(function (x) { return used[x]; })) return;
        var p = k.make(L, ctx);
        if (!p) return;
        var ta = p[0].t + (p[0].sub || ''), tb = p[1].t + (p[1].sub || '');
        if (text[ta] || text[tb] || ta + (p[0].cls || '') === tb + (p[1].cls || '')) return;
        text[ta] = text[tb] = 1;
        (p.ids || [L.id]).forEach(function (id) { used[id] = 1; });
        out.push({ id: L.id, ids: p.ids || [L.id], a: p[0], b: p[1], say: p.say || L.nm });
      }
      if (kind.all) shuffle(kind.all(ctx), ctx.rng).forEach(function (L) { if (out.length < n) addPair(kind, L); });
      while (!kind.all && out.length < n && guard++ < 60) addPair(kind, ctx.letter(function (l) { return !used[l.id] && kind.ok(l); }));
      // a short list (five vowel pairs, a small choice of letters) is filled up with another kind of pair
      var fill = cfg.pairKinds[0];
      shuffle(ctx.ids.concat(shuffle(IDS, ctx.rng)), ctx.rng).sort(function (a, b) { return (ctx.allow[b] ? 1 : 0) - (ctx.allow[a] ? 1 : 0); })
        .forEach(function (id) { if (out.length < n && fill.ok(BY[id])) addPair(fill, BY[id]); });
      if (out.length < Math.min(3, n)) return null;
      var cards = [];
      out.forEach(function (p, i) { cards.push({ p: i, c: p.a, s: 0 }); cards.push({ p: i, c: p.b, s: 1 }); });
      return base('pairs', null, { kind: 'pairs', key: 'p' + kind.key + Math.floor(ctx.rng() * 1e6), ask: kind.label, pairs: out, cards: shuffle(cards, ctx.rng), ids: [] });
    };

    MK.read = function (ctx) {
      var W = ctx.word(function (w) { return w.b.length >= 2 && w.b.length <= 11; });
      if (!W) return null;
      var wrong = [], seen = {};
      seen[W.tr.toLowerCase()] = 1;
      function add(t) { var k = t.toLowerCase(); if (t && !seen[k] && wrong.length < 3) { seen[k] = 1; wrong.push(t); } }
      shuffle(cfg.misread(W, ctx), ctx.rng).slice(0, 2).forEach(add);
      (ctx.wordsBut(W, 3, null, function (x) { return x.tr.toLowerCase(); }) || []).forEach(function (x) { add(x.tr); });
      if (wrong.length < 3) return null;
      return base('read', null, { W: W, ids: W.ids, key: 'r' + W.b, ask: 'How is it said?', show: { k: 'word', t: W.w },
        options: shuffle([W.tr].concat(wrong), ctx.rng).map(function (t) { return { v: t, t: t }; }), answer: W.tr, say: W.w, strict: ctx.bound(W), words: true, blame: function () { return []; } });
    };
    MK.signs = function (ctx) {
      var W = ctx.word(function (w) { return w.sign; });
      if (!W) return null;
      var wrong = [], seen = {};
      seen[W.en] = 1;
      var all = shuffle(words().filter(function (x) { return x.sign && x !== W; }), ctx.rng);
      all.sort(function (a, b) { return (b.cat === W.cat ? 1 : 0) - (a.cat === W.cat ? 1 : 0); });
      all.forEach(function (x) { if (wrong.length < 3 && !seen[x.en]) { seen[x.en] = 1; wrong.push(x); } });
      if (wrong.length < 3) return null;
      return base('read', null, { W: W, signs: true, ids: W.ids, key: 'g' + W.b, ask: 'What is it?', show: { k: 'sign', t: cfg.signFace(W), cat: W.cat },
        options: shuffle([W].concat(wrong), ctx.rng).map(function (x) { return { v: x.en, t: x.en }; }), answer: W.en, say: W.w, strict: ctx.bound(W), words: true, blame: function () { return []; } });
    };

    function decoysFor(W, ctx, n) {
      var inW = {};
      W.ids.forEach(function (id) { inW[id] = 1; });
      var look = [];
      W.ids.forEach(function (id) { look = look.concat(BY[id].look || []); });
      var ok = function (id) { return BY[id] && !inW[id] && cfg.tileOk(BY[id]); };
      var mine = ctx.ids.filter(ok);
      var order = shuffle(uniq(look).filter(function (id) { return ok(id) && ctx.allow[id]; }), ctx.rng).concat(shuffle(mine, ctx.rng));
      if (ctx.ids.length < 4 || !ctx.strict()) order = order.concat(shuffle(IDS.filter(ok), ctx.rng));
      return uniq(order).slice(0, n).map(function (id) { return BY[id].ch; });
    }
    MK.spell = function (ctx) {
      var W = ctx.word(function (w) { return w.b.length >= 2 && w.b.length <= 8 && !/\s/.test(w.b); });
      if (!W) return null;
      var units = cfg.units(W.b), dec = decoysFor(W, ctx, units.length <= 4 ? 2 : 3);
      return base('spell', null, { kind: 'tiles', W: W, ids: W.ids, key: 'w' + W.b, ask: 'Build the word', show: { k: 'mean', t: W.en, sub: W.tr, say: ctx.canHear(W.w) ? W.w : null },
        target: units, tiles: shuffle(units.map(function (u) { return u.t; }).concat(dec), ctx.rng), say: W.w, strict: ctx.bound(W) });
    };
    MK.order = function (ctx) {
      var n = 5, mine = ALPHA.filter(function (id) { return ctx.allow[id]; });
      var src = mine.length >= n ? mine : ALPHA;
      var L = ctx.letter(function (l) { return src.indexOf(l.id) !== -1; });
      var at = L ? src.indexOf(L.id) : Math.floor(ctx.rng() * src.length);
      var got;
      if (ctx.rng() < 0.55 || src.length < 9) {                                   // neighbours
        var from = Math.max(0, Math.min(src.length - n, at - Math.floor(ctx.rng() * n)));
        got = src.slice(from, from + n);
      } else {                                                              // spread over a wider stretch
        var lo = Math.max(0, Math.min(src.length - 11, at - 5)), win = src.slice(lo, lo + 11);
        got = shuffle(win.filter(function (id) { return !L || id !== L.id; }), ctx.rng).slice(0, n - 1);
        got = win.filter(function (id) { return got.indexOf(id) !== -1 || (L && id === L.id); });
      }
      if (got.length < 4) return null;
      return base('order', null, { kind: 'tiles', order: true, ids: got, key: 'o' + got.join(''), ask: 'Put them in alphabet order', show: null,
        target: got.map(function (id) { return { t: BY[id].up || BY[id].ch, id: id }; }), tiles: shuffle(got.map(function (id) { return BY[id].up || BY[id].ch; }), ctx.rng), strict: mine.length >= n });
    };
    MK.keys = function (ctx) {
      var first = !ctx.state.keys || ctx.state.keys < 5;
      ctx.state.keys = (ctx.state.keys || 0) + 1;
      if (first || ctx.rng() < 0.3) {
        var L = ctx.letter(function (l) { return cfg.keyOf(l.ch) != null; });
        if (!L) return null;
        var st = status(L.id), hear = ctx.canHear(L.nm) && st !== 'new' && ctx.rng() < 0.4;
        var show = hear ? { k: 'hear', say: L.nm, tr: L.snd || L.name } : st !== 'new' && L.snd && ctx.rng() < 0.5 ? { k: 'sound', t: L.snd, sub: hint(L) } : { k: 'letter', t: L.ch, sub: L.snd || L.name };
        return base('keys', L, { kind: 'keys', key: 'k1' + L.id, ask: 'Find it on the keyboard', show: show, target: [{ t: L.ch, id: L.id }], say: L.nm, find: true });
      }
      var W = ctx.word(function (w) { return w.b.length >= 2 && w.b.length <= 7 && cfg.typable(w.b); });
      if (!W) return null;
      return base('keys', null, { kind: 'keys', W: W, ids: W.ids, key: 'k2' + W.b, ask: 'Type the word', show: { k: 'word', t: W.w, sub: W.tr + ', ' + W.en }, target: cfg.units(W.b), say: W.w, strict: ctx.bound(W) });
    };
    MK.write = function (ctx) {
      var id = ctx.state.memoryOf, L;
      if (id) {                                                                     // second half: the same letter from memory
        ctx.state.memoryOf = null; L = BY[id];
        return base('write', L, { kind: 'write', key: 'd2' + id, free: true, ask: 'Now from memory', show: writeShow(L, true), say: L.nm, face: drawFace(L, ctx), hint: cfg.strokeHint(L) });
      }
      L = ctx.letter(function (l) { return cfg.drawable(l); });
      if (!L) return null;
      var e = load().L[L.id], done = e && e.k && e.k.write >= 2 && e.r > 0;
      if (done) return base('write', L, { kind: 'write', key: 'd2' + L.id, free: true, ask: 'Draw it from memory', show: writeShow(L, true), say: L.nm, face: drawFace(L, ctx), hint: cfg.strokeHint(L) });
      ctx.state.memoryOf = L.id;
      return base('write', L, { kind: 'write', key: 'd1' + L.id, free: false, ask: 'Trace the letter', show: writeShow(L, false), say: L.nm, face: drawFace(L, ctx), hint: cfg.strokeHint(L), noCredit: true });
    };
    function writeShow(L, free) { return { k: 'write', t: L.ch, name: L.name, sub: L.snd ? L.snd + (hint(L) ? ', ' + hint(L) : '') : hint(L), free: free }; }
    function drawFace(L, ctx) { return cfg.drawFace(L, load().hand === 'hand', ctx); }

    cfg.games.forEach(function (g) { if (!g.make) g.make = MK[g.mk || g.key]; });
    function gameOf(key) { return cfg.games.filter(function (g) { return g.key === key; })[0] || null; }

    /* The next question of a round: the game's own, or for the mix a game at random. */
    var MIXW = { sounds: 3, listen: 2, pairs: 1.2, look: 2, read: 2, signs: 2, spell: 2, keys: 1, write: 1.4, order: 0.7 };
    function deal(ctx, gameKey, used) {
      for (var tries = 0; tries < 40; tries++) {
        var g;
        if (gameKey === 'mix') {
          if (ctx.state.memoryOf) g = gameOf('write');
          else {
            var list = cfg.games.filter(function (x) { return x.key !== ctx.state.lastGame && !(x.hear && !ctx.hearing) && !(x.draws && ctx.noDraw); });
            if (ctx.focusOne) list = list.filter(function (x) { return x.letters !== false; });
            var sum = 0, at;
            list.forEach(function (x) { sum += x.weight || MIXW[x.key] || 1; });
            at = ctx.rng() * sum;
            g = list[list.length - 1];
            for (var i = 0; i < list.length; i++) { at -= list[i].weight || MIXW[list[i].key] || 1; if (at <= 0) { g = list[i]; break; } }
          }
        } else g = gameOf(gameKey);
        if (!g) return null;
        var it = g.key === 'pairs' ? g.make(ctx, gameKey === 'mix' ? 3 : 6) : g.make(ctx);
        if (!it) continue;
        if (used && used[it.key] && tries < 25) continue;
        if (used) used[it.key] = 1;
        it.gameKey = g.key;
        ctx.state.lastGame = g.key;
        return it;
      }
      return null;
    }

    /* Whether the dots are counted (Arabic; not where a letter carries another small piece, as ك does). */
    function dotsOf(L) { return !!cfg.dots && (!cfg.noDots || cfg.noDots.indexOf(L.id) === -1); }
    /* A drawing from memory that fits another letter clearly better than the one asked for. */
    function looksLike(L, face, ink, m) {
      var best = null;
      IDS.forEach(function (id) {
        if (id === L.id || !cfg.drawable(BY[id])) return;
        var f2 = cfg.drawFace(BY[id], load().hand === 'hand', null, face.up);
        if (!f2 || f2.ch === face.ch) return;
        var m2 = markDrawing(glyphShape(f2.ch, f2.font), ink, { free: true, dots: dotsOf(BY[id]) });
        if (m2.ok && m2.fit > m.fit + 0.05 && (!best || m2.fit > best.fit)) best = { fit: m2.fit, L: BY[id] };
      });
      return best;
    }
    /* The shapes are measured in the background, so that the first check is not slow. */
    function warmShapes(up) {
      var list = IDS.slice();
      (function step() {
        var id = list.shift();
        if (!id) return;
        try { var f = cfg.drawFace(BY[id], load().hand === 'hand', null, up); glyphShape(f.ch, f.font); } catch (e) { return; }
        setTimeout(step, 40);
      })();
    }

    // ---- sound ------------------------------------------------------------------------------
    function say(text) { if (text && soundOn() && cfg.has(text)) cfg.play(text); }
    function speaker(text, cls) {
      if (!text || !cfg.has(text)) return null;
      return button('abc-spk' + (cls ? ' ' + cls : ''), '🔊', function (e) { if (e && e.stopPropagation) e.stopPropagation(); cfg.play(text); }, 'Hear it');
    }

    /* ==========================================================================
     * The round
     * ======================================================================== */
    function round(o) {
      var h = host(), gkey = o.game, md = o.mode || mode();
      var game = gkey === 'mix' ? { key: 'mix', en: 'Mix', native: cfg.mix.native, hue: cfg.hue } : gameOf(gkey);
      var wordy = !!game.wordy;
      var ctx = makeCtx({ ids: o.ids, focus: o.focus, game: gkey === 'signs' ? 'read' : gkey, wordy: wordy, mode: md, hearing: soundOn() });
      var isPairs = gkey === 'pairs', total = isPairs ? 12 : ROUND;
      var timed = md === 'c';
      cfg.nav.round();

      var ended = false, seen = 0, good = 0, near = 0, score = 0, combo = 0, missed = [], knew = [], used = {};
      var endAt = null, pausedAt = 0, holds = {}, raf = null, cur = null, resolved = true, onGo = null, keyFn = null, cleanup = null;
      var lastClockText = '';

      clear(h);
      var shell = el('div', 'g-shell abc-shell');
      shell.style.setProperty('--g', game.hue);
      shell.style.setProperty('--game', game.hue);
      var top = el('div', 'g-top');
      top.appendChild(el('span', 'g-name', o.title || game.en));
      var comboPill = el('span', 'g-combo'); comboPill.hidden = true;
      top.appendChild(comboPill);
      top.appendChild(el('span', 'g-spacer'));
      var info = el('span', 'abc-info');
      top.appendChild(info);
      var exit = button('g-exit', '✕', function () { stop(); o.onExit ? o.onExit() : hub(); }, 'Leave the round');
      top.appendChild(exit);
      shell.appendChild(top);
      var bar = el('div', timed ? 'g-clock' : 'abc-dots'), fill = null, dots = [];
      if (timed) { fill = el('div', 'g-clock-fill'); bar.appendChild(fill); }
      else for (var d = 0; d < total; d++) { dots.push(el('i', 'abc-dot')); bar.appendChild(dots[d]); }
      shell.appendChild(bar);
      var stage = el('div', 'abc-stage');
      shell.appendChild(stage);
      var fb = el('div', 'abc-fb'); fb.hidden = true;
      shell.appendChild(fb);
      h.appendChild(shell);

      // ---- the clock
      function now() { return pausedAt || Date.now(); }
      function left() { return endAt ? Math.max(0, endAt - now()) : CLOCK; }
      function held() { for (var k in holds) if (holds[k]) return true; return false; }
      function hold(why) { if (!held()) pausedAt = endAt ? Date.now() : 0; holds[why] = true; }
      function release(why) {
        if (!holds[why]) return;
        holds[why] = false;
        if (held()) return;
        if (pausedAt && endAt) endAt += Date.now() - pausedAt;
        pausedAt = 0;
      }
      function tick() {
        if (ended || !timed) return;
        var l = left(), t = num(score) + '   ' + Math.ceil(l / 1000);
        fill.style.transform = 'scaleX(' + (l / CLOCK) + ')';
        if (t !== lastClockText) {
          lastClockText = t;
          clear(info);
          info.appendChild(el('b', 'abc-score', num(score)));
          info.appendChild(el('span', 'abc-secs', Math.ceil(l / 1000) + ' s'));
          bar.dataset.urgent = l <= 10000 ? '1' : '';
        }
        if (l <= 0 && !held()) { finish(); return; }
        raf = requestAnimationFrame(tick);
      }
      var resumeBox = null, resumeTimer = null;
      function onVis() {
        if (ended || !timed) return;
        if (document.visibilityState === 'hidden' || document.hidden === true) {
          if (resumeBox && resumeBox.parentNode) resumeBox.parentNode.removeChild(resumeBox);
          resumeBox = null; clearTimeout(resumeTimer);
          hold('vis');
          return;
        }
        if (!holds.vis || resumeBox) return;
        resumeBox = el('div', 'g-resume');
        shell.appendChild(resumeBox);
        var n = 3;
        (function count() {
          if (ended || !resumeBox) return;
          if (n === 0) { shell.removeChild(resumeBox); resumeBox = null; release('vis'); return; }
          resumeBox.textContent = String(n--);
          resumeTimer = setTimeout(count, 700);
        })();
      }
      document.addEventListener('visibilitychange', onVis);
      function onKey(e) {
        if (ended || (e.metaKey || e.ctrlKey || e.altKey)) return;
        if (e.key === 'Enter' && onGo) { e.preventDefault(); var f = onGo; onGo = null; f(); return; }
        if (keyFn && !resolved && !holds.vis) keyFn(e);
      }
      document.addEventListener('keydown', onKey);
      function stop() {
        ended = true;
        if (raf) cancelAnimationFrame(raf);
        clearTimeout(resumeTimer);
        document.removeEventListener('visibilitychange', onVis);
        document.removeEventListener('keydown', onKey);
        if (cleanup) { cleanup(); cleanup = null; }
      }

      // ---- counting
      function mark(res) {                                 // res: 'good' | 'near' | 'wrong'
        seen++;
        if (res === 'good') { good++; combo++; score += 100 + Math.min(combo, 10) * 10; }
        else if (res === 'near') { near++; combo = 0; score += 50; }
        else combo = 0;
        if (dots[seen - 1]) dots[seen - 1].className = 'abc-dot ' + res;
        comboPill.hidden = combo < 3;
        comboPill.textContent = combo + ' in a row';
        sfx(res, combo);
      }
      function tally(res, rightIds, wrongIds, kind, noCredit) {
        if (wrongIds && wrongIds.length) { miss(wrongIds); wrongIds.forEach(function (id) { if (missed.indexOf(id) === -1) missed.push(id); }); }
        if (rightIds && rightIds.length && !noCredit) credit(rightIds, kind).forEach(function (id) { if (knew.indexOf(id) === -1) knew.push(id); });
        knew = knew.filter(function (id) { return status(id) === 'known'; });
      }
      function enough() { return !timed && seen >= total; }

      /* The answer to the question on screen. res: good, near, wrong. right and wrong: letter ids. more: what to show. */
      function resolve(res, right, wrong, more) {
        if (resolved || ended) return;
        resolved = true;
        more = more || {};
        mark(res);
        if (cur.kind !== 'pairs') tally(res, res === 'wrong' ? [] : right, wrong, cur.game, cur.noCredit);
        shell.dataset.state = res;
        if (cur.say && (res !== 'wrong' || !more.quiet) && cur.kind !== 'write') say(cur.say);
        if (res === 'good' && !more.hold) {
          var W = cur.W, wait = cur.kind === 'write' ? (timed ? 700 : 1250) : timed ? 420 : W ? 1250 : 620;
          if (W || (cur.note && !timed)) reveal('good', null, W, null, true);
          if (cur.note && !timed) wait = 1700;
          later(next, wait, !!(W || cur.note));
          return;
        }
        reveal(res, more, cur.W, more.hold ? null : more, false);
      }
      var pend = null;
      function later(fn, ms, tap) {
        var done = false;
        function go() { if (done) return; done = true; clearTimeout(pend); onGo = null; if (!ended) fn(); }
        pend = setTimeout(go, ms);
        if (tap) { onGo = go; fb.onclick = go; }
      }
      /* The panel at the foot: what was right, and why. Wrong answers wait for Next with the clock stopped. */
      function reveal(res, more, W, x, auto) {
        clear(fb);
        fb.onclick = null;
        fb.hidden = false;
        fb.className = 'abc-fb ' + res;
        var box = el('div', 'abc-fb-in');
        if (W) {
          var wl = el('div', 'abc-fb-word');
          wl.appendChild(nat(W.w, 'abc-fb-w'));
          var m = el('span', 'abc-fb-m');
          m.appendChild(el('b', null, W.tr));
          m.appendChild(el('span', null, W.en));
          wl.appendChild(m);
          var sp = speaker(W.w); if (sp) wl.appendChild(sp);
          box.appendChild(wl);
        }
        if (cur.also && res !== 'good') box.appendChild(noteP(cur.also.w + ' is ' + cur.also.tr + ', ' + cur.also.en + '.'));
        if (res !== 'good') {
          var L = cur.L;
          if (L && !W && cur.kind !== 'write') box.appendChild(letterLine(L));
          if (!L && !W && cur.options) cur.options.forEach(function (op) {      // a syllable: the right one, then the chosen one
            if (!op.sub2 || (op.v !== cur.answer && !(more && more.chosen === op.v))) return;
            var r = el('div', 'abc-fb-letter'), m = el('span', 'abc-fb-m');
            if (op.v !== cur.answer) r.appendChild(el('small', null, 'You picked'));
            r.appendChild(nat(op.t, 'abc-fb-ch'));
            m.appendChild(el('b', null, op.sub2));
            r.appendChild(m);
            var sp2 = speaker(op.t); if (sp2) r.appendChild(sp2);
            box.appendChild(r);
          });
          if (more && more.chosen && BY[more.chosen] && (!L || more.chosen !== L.id)) {
            var ol = letterLine(BY[more.chosen], 'You picked');
            box.appendChild(ol);
          }
        }
        if (cur.note) box.appendChild(noteP(cur.note));
        if (more && more.note) box.appendChild(noteP(more.note));
        if (more && more.node) box.appendChild(more.node);
        fb.appendChild(box);
        if (auto) return;
        hold('fb');
        var row = el('div', 'abc-fb-row');
        if (more && more.buttons) more.buttons.forEach(function (b) { row.appendChild(b); });
        var go = button('abc-next', 'Next', function () { proceed(); });
        row.appendChild(go);
        fb.appendChild(row);
        function proceed() { if (ended) return; onGo = null; release('fb'); next(); }
        setTimeout(function () { if (!ended) { onGo = proceed; try { go.focus({ preventScroll: true }); } catch (e) {} } }, 0);
      }
      function noteP(t) { var p = el('p', 'abc-note'); cfg.rich(p, t); return p; }
      function letterLine(L, lead) {
        var r = el('div', 'abc-fb-letter');
        if (lead) r.appendChild(el('small', null, lead));
        r.appendChild(nat(L.ch, 'abc-fb-ch'));
        var m = el('span', 'abc-fb-m');
        m.appendChild(el('b', null, L.snd ? L.snd + ', ' + L.name : L.name));
        m.appendChild(lead ? el('span', null, hint(L)) : cfg.rich(el('span'), L.say));
        r.appendChild(m);
        var sp = speaker(L.nm); if (sp) r.appendChild(sp);
        return r;
      }

      function next() {
        if (ended) return;
        if (cleanup) { cleanup(); cleanup = null; }
        if (enough()) { finish(); return; }
        fb.hidden = true; fb.onclick = null; onGo = null; keyFn = null;
        shell.dataset.state = 'play';
        cur = deal(ctx, gkey, used);
        if (!cur) { finish(); return; }
        resolved = false;
        api.cur = cur;
        clear(stage);
        stage.className = 'abc-stage is-' + cur.kind;
        R[cur.kind](cur);
        if (!timed) { clear(info); info.appendChild(el('span', 'abc-pos', Math.min(seen + 1, total) + ' of ' + total)); }
      }

      // ---- drawing a question: what is shown on top
      function showTop(it) {
        if (it.ask) stage.appendChild(el('div', 'abc-ask', it.ask));
        var s = it.show;
        if (!s) return null;
        var box = el('div', 'abc-show k-' + s.k);
        if (s.k === 'letter') { box.appendChild(nat(s.t, 'abc-hero')); if (s.sub) box.appendChild(el('span', 'abc-sub', s.sub)); }
        else if (s.k === 'mini') { box.appendChild(nat(s.t, 'abc-mini')); box.appendChild(el('span', 'abc-sub', s.sub)); }
        else if (s.k === 'sound') { box.appendChild(el('b', 'abc-snd' + (s.small ? ' small' : ''), s.t)); if (s.sub) box.appendChild(el('span', 'abc-sub', s.sub)); }
        else if (s.k === 'word') { box.appendChild(nat(s.t, 'abc-word' + (s.t.replace(/[̀-ًͯ-ْ]/g, '').length > 9 ? ' long' : ''))); if (s.sub) box.appendChild(el('span', 'abc-sub', s.sub)); }
        else if (s.k === 'loose') {                             // loose letters, first one on the right
          var lb = el('div', 'abc-loose'); lb.setAttribute('dir', 'rtl');
          s.list.forEach(function (c) { lb.appendChild(nat(c, 'abc-loose-l')); });
          box.appendChild(lb);
        }
        else if (s.k === 'mark') {                              // a word with one letter marked (and its stress kept on it)
          var mk = nat('', 'abc-word'), end = s.at + 1;
          if (/[\u0300-\u036f]/.test(s.t.charAt(end))) end++;
          mk.appendChild(document.createTextNode(s.t.slice(0, s.at)));
          mk.appendChild(el('span', 'abc-marked', s.t.slice(s.at, end)));
          mk.appendChild(document.createTextNode(s.t.slice(end)));
          box.appendChild(mk);
        }
        else if (s.k === 'sign') { var pl = el('div', 'abc-plate c-' + (s.cat || 'sign')); pl.appendChild(nat(s.t, 'abc-plate-t' + (s.t.length > 9 ? ' long' : ''))); box.appendChild(pl); }
        else if (s.k === 'mean') {
          box.appendChild(el('b', 'abc-mean', s.t));
          box.appendChild(el('span', 'abc-sub', s.sub));
          if (s.say) { var b0 = button('abc-hear small', '🔊', function () { cfg.play(s.say); }, 'Hear it'); box.appendChild(b0); say(s.say); }
        } else if (s.k === 'hear') {
          var b = button('abc-hear', '🔊', function () { b.classList.remove('beat'); void b.offsetWidth; b.classList.add('beat'); cfg.play(s.say); }, 'Hear it again');
          box.appendChild(b);
          if (s.sub) box.appendChild(el('span', 'abc-sub', s.sub));
          // no sound in the room: the sound in letters instead, and nothing more to hear this round
          var no = button('abc-cant', 'I can\'t hear it', function () { ctx.hearing = false; clear(no); no.textContent = s.tr; no.className = 'abc-cant shown'; no.disabled = true; });
          box.appendChild(no);
          b.classList.add('beat');
          say(s.say);
        }
        stage.appendChild(box);
        return box;
      }
      function burst(node) {
        if (!node || !node.getBoundingClientRect || !node.classList) return;
        node.classList.add('pop');
      }

      // ---- the renderers
      var R = {};

      R.choose = function (it) {
        showTop(it);
        var big = it.grid, box = el('div', 'abc-opts' + (big ? ' grid' : '') + (it.options.length === 2 ? ' two' : it.options.length === 3 ? ' three' : '') + (it.options[0].nat && !big ? ' natw' : ''));
        var bs = it.options.map(function (op, i) {
          var b = button('abc-opt' + (op.big ? ' big' : '') + (op.word ? ' word' : ''), null, function () { choose(i); });
          if (op.nat) b.appendChild(nat(op.t, 'abc-opt-n'));
          else b.appendChild(el('span', 'abc-opt-t', op.t));
          if (op.sub) b.appendChild(el('small', null, op.sub));
          b.setAttribute('data-v', op.v);
          box.appendChild(b);
          return b;
        });
        stage.appendChild(box);
        function choose(i) {
          if (resolved || holds.vis) return;
          var op = it.options[i], ok = op.v === it.answer;
          bs[i].classList.add(ok ? 'right' : 'wrong');
          if (ok) burst(bs[i]);
          else it.options.forEach(function (q, j) { if (q.v === it.answer) bs[j].classList.add('right'); });
          bs.forEach(function (b) { b.disabled = true; });
          if (ok) resolve('good', it.ids, []);
          else resolve('wrong', [], it.blame ? it.blame(op.v) : it.ids, { chosen: op.v });
        }
        keyFn = function (e) { var n = +e.key; if (n >= 1 && n <= bs.length) { e.preventDefault(); choose(n - 1); } };
      };

      /* Tap every copy of one letter among its look-alikes. */
      R.spot = function (it) {
        showTop(it);
        var box = el('div', 'abc-spot'), found = 0, slips = 0, firstBad = null;
        it.cells.forEach(function (c, i) {
          var b = button('abc-cell', null, function () { tap(b, c); });
          b.appendChild(nat(c.t, 'abc-cell-n'));
          b.setAttribute('data-i', i);
          box.appendChild(b);
        });
        var foot = el('div', 'abc-count', '0 of ' + it.want);
        function tap(b, c) {
          if (resolved || b.disabled || holds.vis) return;
          if (c.id === it.target) {
            b.disabled = true; b.classList.add('right'); burst(b); found++;
            foot.textContent = found + ' of ' + it.want;
            if (found === it.want) resolve(slips === 0 ? 'good' : slips === 1 ? 'near' : 'wrong', it.ids, slips > 1 ? it.ids : [], { chosen: firstBad });
          } else {
            slips++; firstBad = firstBad || c.id;
            b.classList.add('wrong'); b.disabled = true;
            if (slips > 2) {
              Array.prototype.forEach.call(box.children, function (q, j) { q.disabled = true; if (it.cells[j].id === it.target) q.classList.add('right'); });
              resolve('wrong', [], it.ids, { chosen: firstBad });
            }
          }
        }
        stage.appendChild(box);
        stage.appendChild(foot);
      };

      /* Tiles tapped in order into a line: Spell, Order, and Take apart. A wrong tile shakes and
       * stays; the letter that was due is the one missed. */
      R.tiles = function (it) {
        showTop(it);
        var at = 0, slips = 0, bad = [], line = el('div', 'abc-line' + (cfg.rtl ? ' rtl' : '') + (it.order ? ' order' : ''));
        var joined = null, spans = null;
        if (cfg.rtl) line.setAttribute('dir', 'rtl');
        if (it.parts) {                                        // Take apart: the joined word, each letter lit as it is found
          var wl = cfg.joinedWord(it.W, it.target);
          spans = wl.spans; line.appendChild(wl.node); line.classList.add('parts');
        } else if (cfg.rtl && !it.order) { joined = nat('', 'abc-joined'); line.appendChild(joined); }
        else it.target.forEach(function () { line.appendChild(el('span', 'abc-slot')); });
        stage.appendChild(line);
        var bank = el('div', 'abc-bank');
        if (cfg.rtl) bank.setAttribute('dir', 'rtl');
        var tiles = it.tiles.map(function (t, i) {
          var b = button('abc-tile', null, function () { put(i); });
          b.appendChild(nat(t, 'abc-tile-n'));
          bank.appendChild(b);
          return b;
        });
        stage.appendChild(bank);
        if (it.order) stage.appendChild(button('abc-peek', 'Peek at the alphabet', function (e) {
          slips = Math.max(slips, 1);
          var n = el('div', 'abc-strip'); if (cfg.rtl) n.setAttribute('dir', 'rtl');
          ALPHA.forEach(function (id) { var s = nat(BY[id].up || BY[id].ch, 'abc-strip-l' + (it.ids.indexOf(id) !== -1 ? ' on' : '')); n.appendChild(s); });
          var b = e.currentTarget || e.target; if (b && b.parentNode) b.parentNode.replaceChild(n, b);
        }));
        function draw() {
          if (spans) { spans.forEach(function (s) { s.classList.toggle('on', at > s._z); s.classList.toggle('cur', at >= s._a && at <= s._z); }); return; }
          if (joined) { joined.textContent = it.target.slice(0, at).map(function (u) { return u.t; }).join('') + (at < it.target.length && at && cfg.joins(it.target[at - 1].t) ? 'ـ' : ''); line.classList.toggle('empty', !at); return; }
          var s = line.children;
          for (var i = 0; i < s.length; i++) { clear(s[i]); s[i].className = 'abc-slot' + (i < at ? ' on' : i === at ? ' cur' : ''); if (i < at) s[i].appendChild(nat(it.target[i].t, 'abc-tile-n')); }
        }
        function put(i) {
          if (resolved || tiles[i].disabled || holds.vis) return;
          var due = it.target[at];
          if (it.tiles[i] === due.t) {
            tiles[i].disabled = true; tiles[i].classList.add('used');
            at++; draw();
            if (at === it.target.length) {
              line.classList.add(slips ? 'near' : 'right');
              var res = slips === 0 ? 'good' : slips === 1 ? 'near' : 'wrong';
              var ok = it.ids.filter(function (id) { return bad.indexOf(id) === -1; });
              if (res === 'good') resolve(res, ok, []);
              else resolve(res, ok, bad, { node: it.order ? orderNode(it) : null });
            } else sfx('near');
          } else {
            slips++;
            var dueId = due.id;
            if (dueId && bad.indexOf(dueId) === -1) bad.push(dueId);
            tiles[i].classList.remove('shake'); void tiles[i].offsetWidth; tiles[i].classList.add('shake');
            if (slips >= 4) {
              at = it.target.length; draw();
              tiles.forEach(function (t) { t.disabled = true; });
              line.classList.add('wrong');
              resolve('wrong', [], bad, { node: it.order ? orderNode(it) : null });
            }
          }
        }
        function orderNode(x) {
          var n = el('div', 'abc-strip'); if (cfg.rtl) n.setAttribute('dir', 'rtl');
          ALPHA.forEach(function (id) { n.appendChild(nat(BY[id].up || BY[id].ch, 'abc-strip-l' + (x.ids.indexOf(id) !== -1 ? ' on' : ''))); });
          return n;
        }
        draw();
        keyFn = function (e) {
          var ch = cfg.keyChar(e);
          if (!ch) return;
          for (var i = 0; i < tiles.length; i++) if (!tiles[i].disabled && cfg.sameKey(it.tiles[i], ch)) { e.preventDefault(); put(i); return; }
        };
      };

      /* The keyboard, in the layout the language really uses. */
      R.keys = function (it) {
        showTop(it);
        var at = 0, slips = 0, bad = [], line = el('div', 'abc-line keys' + (cfg.rtl ? ' rtl' : ''));
        if (cfg.rtl) line.setAttribute('dir', 'rtl');
        var joined = null;
        if (cfg.rtl && it.target.length > 1) { joined = nat('', 'abc-joined'); line.appendChild(joined); }
        else it.target.forEach(function () { line.appendChild(el('span', 'abc-slot')); });
        if (it.target.length > 1) stage.appendChild(line);
        var kb = el('div', 'abc-kb'), byCh = {};
        kb.setAttribute('dir', 'ltr');
        cfg.keyboard.forEach(function (row, ri) {
          var r = el('div', 'abc-kr r' + ri);
          row.forEach(function (ch) {
            var k = button('abc-key' + (ch.length > 1 ? ' two' : ''), null, function () { press(ch, k); });
            k.appendChild(nat(ch, 'abc-key-n'));
            k.setAttribute('data-k', ch);
            byCh[ch] = k;
            r.appendChild(k);
          });
          if (ri === 0 && row.length === 1 && cfg.keyNote) r.appendChild(cfg.rich(el('span', 'abc-keynote'), cfg.keyNote));
          kb.appendChild(r);
        });
        stage.appendChild(kb);
        function draw() {
          if (it.target.length < 2) return;
          if (joined) { joined.textContent = it.target.slice(0, at).map(function (u) { return u.t; }).join(''); line.classList.toggle('empty', !at); return; }
          var s = line.children;
          for (var i = 0; i < s.length; i++) { clear(s[i]); s[i].className = 'abc-slot' + (i < at ? ' on' : i === at ? ' cur' : ''); if (i < at) s[i].appendChild(nat(it.target[i].t, 'abc-tile-n')); }
        }
        function press(ch, k) {
          if (resolved || holds.vis) return;
          var due = it.target[at], seq = [ch];
          if (ch.length > 1) seq = ch.split('');                     // the lam alif key
          var fits = cfg.sameKey(due.t, seq[0]);
          if (fits && seq.length > 1) fits = !!it.target[at + 1] && cfg.sameKey(it.target[at + 1].t, seq[1]);
          if (fits) {
            at += seq.length; draw();
            if (k) { k.classList.remove('hit'); void k.offsetWidth; k.classList.add('hit'); }
            if (at >= it.target.length) {
              if (k) k.classList.add('right');
              var ok = it.ids.filter(function (id) { return bad.indexOf(id) === -1; });
              resolve(slips === 0 ? 'good' : slips === 1 ? 'near' : 'wrong', ok, slips > 1 || bad.length ? bad : [], {});
            }
            return;
          }
          slips++;
          if (due.id && bad.indexOf(due.id) === -1) bad.push(due.id);
          if (k) { k.classList.remove('shake'); void k.offsetWidth; k.classList.add('shake', 'wrong'); setTimeout(function () { k.classList.remove('wrong'); }, 500); }
          var limit = it.find ? 2 : 4, want = byCh[cfg.keyOf(due.t)];
          if (slips >= (it.find ? 1 : 2) && want) want.classList.add('hint');
          if (slips >= limit) {
            if (it.find) resolve('wrong', [], it.ids, {});
            else { at = it.target.length; draw(); resolve('wrong', [], bad, {}); }
          }
        }
        draw();
        keyFn = function (e) {
          var ch = cfg.keyChar(e);
          if (!ch) return;
          e.preventDefault();
          press(ch, byCh[ch] || byCh[cfg.keyOf(ch)]);
        };
      };

      /* A word whose vowels are buttons: tap the stressed one. */
      R.stress = function (it) {
        showTop(it);
        var box = el('div', 'abc-stressw' + (it.chars.length > 8 ? ' long' : ''));
        var bs = [];
        it.chars.forEach(function (c, i) {
          if (it.vowels.indexOf(i) === -1) { box.appendChild(nat(c, 'abc-sc')); return; }
          var b = button('abc-sv', null, function () { tap(i, b); });
          b.appendChild(nat(c, 'abc-sc'));
          b._i = i; bs.push(b);
          box.appendChild(b);
        });
        stage.appendChild(box);
        function tap(i, b) {
          if (resolved || holds.vis) return;
          var ok = i === it.at;
          b.classList.add(ok ? 'right' : 'wrong');
          if (!ok) bs.forEach(function (q) { if (q._i === it.at) q.classList.add('right'); });
          bs.forEach(function (q) { q.disabled = true; });
          if (ok) { burst(b); resolve('good', it.ids, []); } else resolve('wrong', [], it.ids, {});
        }
        keyFn = function (e) { var n = +e.key; if (n >= 1 && n <= bs.length) { e.preventDefault(); bs[n - 1].click(); } };
      };

      /* A board of cards, two of each: tap the two that go together. */
      R.pairs = function (it) {
        stage.appendChild(el('div', 'abc-ask', it.ask));
        var board = el('div', 'abc-board n' + it.cards.length), open = null, gone = 0, slips = 0, slipped = {};
        var mini = !isPairs, busy = false;
        var bs = it.cards.map(function (c) {
          var b = button('abc-card' + (c.c.cls ? ' ' + c.c.cls : ''), null, function () { tap(b, c); });
          if (c.c.nat) b.appendChild(nat(c.c.t, 'abc-card-n' + (c.c.font ? ' ' + c.c.font : '')));
          else b.appendChild(el('span', 'abc-card-t', c.c.t));
          if (c.c.sub) b.appendChild(el('small', null, c.c.sub));
          b.setAttribute('data-p', c.p);
          board.appendChild(b);
          return b;
        });
        stage.appendChild(board);
        function tap(b, c) {
          if (resolved || busy || b.disabled || holds.vis) return;
          if (open && open.b === b) { b.classList.remove('open'); open = null; return; }
          if (!open) { open = { b: b, c: c }; b.classList.add('open'); return; }
          var p = it.pairs[c.p], a = open;
          open = null;
          if (a.c.p === c.p) {
            [a.b, b].forEach(function (x) { x.classList.remove('open'); x.classList.add('match'); x.disabled = true; });
            gone++;
            say(p.say);
            if (!mini) {
              mark(slipped[c.p] ? 'near' : 'good');
              tally('good', slipped[c.p] ? [] : p.ids, [], 'pairs');
              if (timed === false) { clear(info); info.appendChild(el('span', 'abc-pos', Math.min(seen + 1, total) + ' of ' + total)); }
            } else { sfx('near'); tally('good', slipped[c.p] ? [] : p.ids, [], 'pairs'); }
            if (gone === it.pairs.length) {
              if (mini) resolve(slips === 0 ? 'good' : slips === 1 ? 'near' : 'wrong', [], [], { hold: false, done: true });
              else { resolved = true; setTimeout(function () { if (!ended) next(); }, 520); }
            }
            return;
          }
          slips++;
          slipped[a.c.p] = slipped[c.p] = 1;
          tally('wrong', [], it.pairs[a.c.p].ids, 'pairs');
          sfx('wrong');
          combo = 0; comboPill.hidden = true;
          b.classList.add('open', 'bad'); a.b.classList.add('bad');
          busy = true;
          setTimeout(function () { busy = false; [a.b, b].forEach(function (x) { x.classList.remove('open', 'bad'); }); }, 480);
        }
      };

      /* Draw the letter with a finger, a pen or the mouse. */
      R.write = function (it) {
        showTopWrite(it);
        var face = it.face, pad = el('div', 'abc-pad'), cv = document.createElement('canvas'), tools = el('div', 'abc-tools');
        cv.className = 'abc-canvas';
        pad.appendChild(cv);
        stage.appendChild(pad);
        if (it.hint) stage.appendChild(el('p', 'abc-hint', it.hint));
        stage.appendChild(tools);
        var strokes = [], curS = null, size = 0, x = cv.getContext && cv.getContext('2d'), overlay = false, dpr = Math.min(2, window.devicePixelRatio || 1);
        if (!x) { ctx.noDraw = true; resolved = true; seen = seen; next(); return; }
        var css = window.getComputedStyle ? getComputedStyle(shell) : null;
        function color(n, d) { var v = css && css.getPropertyValue(n); return v && v.trim() ? v.trim() : d; }
        function fit() {
          size = Math.round(Math.min(pad.clientWidth || 300, 340));
          cv.width = cv.height = size * dpr;
          cv.style.width = cv.style.height = size + 'px';
          x.setTransform(dpr, 0, 0, dpr, 0, 0);
          draw();
        }
        function draw() {
          x.clearRect(0, 0, size, size);
          x.direction = 'ltr';
          // a writing line and a centre line, faint
          x.strokeStyle = color('--border', '#ccc'); x.lineWidth = 1; x.setLineDash([4, 5]);
          x.beginPath(); x.moveTo(size / 2, 8); x.lineTo(size / 2, size - 8); x.moveTo(8, size / 2); x.lineTo(size - 8, size / 2); x.stroke(); x.setLineDash([]);
          if (!it.free || overlay) { x.globalAlpha = overlay ? 0.42 : 0.2; paintGlyph(x, face.ch, face.font, size, overlay ? color('--good', '#1a8') : color('--text', '#333')); x.globalAlpha = 1; }
          x.strokeStyle = color('--pen', color('--accent', '#1f45b5')); x.fillStyle = x.strokeStyle; x.lineWidth = Math.max(7, size * 0.032); x.lineCap = x.lineJoin = 'round';
          if (overlay) x.globalAlpha = 0.85;
          strokes.forEach(function (s) {
            if (s.length < 2) { x.beginPath(); x.arc(s[0][0], s[0][1], x.lineWidth * 0.75, 0, 7); x.fill(); return; }
            x.beginPath(); x.moveTo(s[0][0], s[0][1]);
            for (var i = 1; i < s.length; i++) x.lineTo(s[i][0], s[i][1]);
            x.stroke();
          });
          x.globalAlpha = 1;
        }
        function at(e) { var r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * size / r.width, (e.clientY - r.top) * size / r.height]; }
        function scaled() { return strokes.map(function (s) { return s.map(function (p) { return [p[0] * G / size, p[1] * G / size]; }); }); }
        function down(e) { if (resolved || curS) return; e.preventDefault(); try { cv.setPointerCapture(e.pointerId); } catch (er) {} curS = [at(e)]; curS.id = e.pointerId; strokes.push(curS); draw(); paintTools(); }
        function move(e) { if (!curS || resolved || e.pointerId !== curS.id) return; e.preventDefault(); var p = at(e), q = curS[curS.length - 1]; if (Math.abs(p[0] - q[0]) + Math.abs(p[1] - q[1]) > 1.5) { curS.push(p); draw(); } }
        function up() {
          if (!curS) return;
          curS = null;
          if (resolved || it.free) return;
          // tracing finishes by itself once the whole letter is covered
          var m = markDrawing(glyphShape(face.ch, face.font), scaled(), { dots: dotsOf(it.L) });
          if (m.ok && m.cover >= 0.93) finishDraw();
        }
        cv.addEventListener('pointerdown', down);
        cv.addEventListener('pointermove', move);
        cv.addEventListener('pointerup', up);
        cv.addEventListener('pointercancel', up);
        function onSize() { if (!resolved && !strokes.length) fit(); }
        window.addEventListener('resize', onSize);
        cleanup = function () { window.removeEventListener('resize', onSize); };
        var bUndo = button('abc-tool', 'Undo', function () { if (!resolved) { strokes.pop(); draw(); paintTools(); } });
        var bClear = button('abc-tool', 'Clear', function () { if (!resolved) { strokes = []; draw(); paintTools(); } });
        var bShow = button('abc-tool', 'Show me', function () { if (!resolved && it.free) { it.free = false; it.peeked = true; bShow.disabled = true; draw(); } });
        var bDone = button('abc-tool main', 'Done', finishDraw);
        function paintTools() { bUndo.disabled = bClear.disabled = bDone.disabled = !strokes.length; }
        tools.appendChild(bUndo); tools.appendChild(bClear);
        if (it.free) tools.appendChild(bShow);
        tools.appendChild(bDone);
        paintTools();
        keyFn = function (e) { if (e.key === 'Enter' && strokes.length) { e.preventDefault(); finishDraw(); } else if (e.key === 'Backspace' || e.key === 'z') { e.preventDefault(); bUndo.click(); } };
        var WHY = { empty: 'Draw the letter first.', part: 'Part of the letter is missing. The letter is shown over yours.', outside: 'Some of it strays outside the letter. The letter is shown over yours.',
          dots: cfg.dotWords ? cfg.dotWords.dots : 'Mind the small piece: look where it sits.', nodots: 'This letter has no dots.', toomany: 'Count the dots again.' };
        function finishDraw() {
          if (resolved || !strokes.length) return;
          var free = it.free, ink = scaled(), shape = glyphShape(face.ch, face.font);
          var m = markDrawing(shape, ink, { free: free, dots: dotsOf(it.L) });
          var note = m.ok ? (m.neat ? 'Very neat.' : 'That reads well.') : WHY[m.why] || '', like = null;
          if (m.ok && free) {                                  // from memory: is it closer to a look-alike?
            like = looksLike(it.L, face, ink, m);
            if (like) note = 'This looks more like ' + like.L.ch + '. The letter is shown over yours.';
          }
          overlay = true; draw();
          bUndo.disabled = bClear.disabled = bDone.disabled = bShow.disabled = true;
          var res = m.ok && !like ? (it.peeked ? 'near' : 'good') : (m.cover > 0.5 && m.out < 0.5) || like ? 'near' : 'wrong';
          pad.classList.add(res);
          if (res === 'good') {
            if (!timed) { var p = el('div', 'abc-neat', note); pad.appendChild(p); }
            say(it.say);
            it.quick = true;
            resolve('good', it.ids, []);
            return;
          }
          say(it.say);
          // the learner's own eye counts too
          var mine = button('abc-mine', 'Count it', function () {
            if (ended) return;
            seen--; if (res === 'near') near--; if (dots[seen]) dots[seen].className = 'abc-dot good';
            if (res === 'near') score -= 50;
            missed = missed.filter(function (id) { return it.ids.indexOf(id) === -1; });
            mark('good');
            restore();
            if (!it.noCredit) credit(it.ids, 'write').forEach(function (id) { if (knew.indexOf(id) === -1) knew.push(id); });
            onGo = null; release('fb'); next();
          });
          var again = button('abc-mine', 'Try again', function () {
            if (ended) return;
            seen--; if (res === 'near') { near--; score -= 50; }
            if (dots[seen]) dots[seen].className = 'abc-dot';
            missed = missed.filter(function (id) { return it.ids.indexOf(id) === -1; });
            restore();
            onGo = null; release('fb'); fb.hidden = true; shell.dataset.state = 'play';
            resolved = false; overlay = false; strokes = []; pad.className = 'abc-pad';
            bShow.disabled = !it.free; draw(); paintTools();
          });
          // a drawing marked "nearly" is not a miss; a wrong one is, unless the learner counts it
          var before = JSON.stringify(load().L[it.L.id] || null);
          function restore() { var b4 = JSON.parse(before); if (b4) load().L[it.L.id] = b4; else delete load().L[it.L.id]; save(); }
          resolve(res, [], res === 'wrong' && !it.noCredit ? it.ids : [], { note: note, buttons: [again, mine], quiet: true });
        }
        // the web font must be there before the letter is measured
        var ready = document.fonts && document.fonts.load ? document.fonts.load('40px ' + face.font, face.ch) : null;
        if (ready && ready.then) ready.then(function () { if (!ended && cur === it) { fit(); warmShapes(face.up); } }, function () { fit(); });
        fit();
      };
      function showTopWrite(it) {
        var s = it.show, box = el('div', 'abc-writehead');
        var l = el('div', 'abc-wl');
        l.appendChild(el('div', 'abc-ask', it.ask));
        var nm = el('div', 'abc-wname');
        nm.appendChild(el('b', null, s.name));
        if (s.sub) nm.appendChild(el('span', null, s.sub));
        l.appendChild(nm);
        box.appendChild(l);
        // print on show while the hand form is drawn; in print, from memory, only the name
        if (it.face.showPrint) { var r = el('div', 'abc-wprint'); r.appendChild(nat(it.face.showPrint)); r.appendChild(el('small', null, 'in print')); box.appendChild(r); }
        var sp = speaker(it.say); if (sp) box.appendChild(sp);
        if (cfg.hand) {
          var tog = button('abc-handtog', load().hand === 'hand' ? 'Handwriting' : 'Print', function () {
            if (resolved) return;
            load().hand = load().hand === 'hand' ? 'print' : 'hand'; save();
            it.face = cfg.drawFace(it.L, load().hand === 'hand', ctx);
            if (cleanup) { cleanup(); cleanup = null; }
            clear(stage); R.write(it);
          }, 'Switch between print and handwriting');
          box.appendChild(tog);
        }
        stage.appendChild(box);
      }

      // ---- the end
      function finish() {
        if (ended) return;
        stop();
        var bk = gkey + ':' + md, val = timed ? score : good, prev = load().best[bk] || 0, pb = !o.noBest && val > prev;
        if (pb) { load().best[bk] = val; save(); }
        var opened = maybeOpen();
        clear(h);
        var over = el('div', 'g-over abc-over');
        over.style.setProperty('--g', game.hue);
        over.appendChild(el('div', 'g-over-eyebrow', o.title || game.en));
        if (timed) over.appendChild(el('div', 'g-over-score', num(score)));
        else over.appendChild(el('div', 'g-over-score', good + ' of ' + total));
        var line = timed ? good + ' right' + (near ? ', ' + near + ' nearly' : '') : near ? near + ' more nearly right' : good === total ? 'All of them' : '';
        if (timed && pb && prev) line += '. A new best';
        else if (timed && prev && !pb) line += '. Best ' + num(prev);
        if (line) over.appendChild(el('div', 'g-over-verdict' + (pb && prev ? ' pb' : ''), line));
        if (opened === 'opened') {
          var ob = el('div', 'abc-open');
          ob.appendChild(el('b', null, 'You know every letter'));
          ob.appendChild(el('p', null, 'The main games are open, just as if you had passed the letters test.'));
          ob.appendChild(button('arc-btn on', 'Open the games', function () { cfg.nav.games(); }));
          over.appendChild(ob);
        } else if (opened === 'known') {
          var ok = el('div', 'abc-open');
          ok.appendChild(el('b', null, 'You know every letter'));
          over.appendChild(ok);
        }
        if (knew.length) {
          over.appendChild(el('h3', 'g-over-h', knew.length === 1 ? 'Now known' : 'Now known: ' + knew.length));
          over.appendChild(letterRow(knew, 'known'));
        }
        if (missed.length) {
          over.appendChild(el('h3', 'g-over-h', 'Look at these again'));
          over.appendChild(letterRow(missed.slice(0, 8), 'learning'));
        }
        var again = button('g-again', 'Play again', function () { round(o); });
        over.appendChild(again);
        var row = el('div', 'abc-more');
        if (!o.focus) suggest(gkey).forEach(function (g2) { row.appendChild(button('abc-morebtn', g2.en, function () { round({ game: g2.key }); })); });
        over.appendChild(row);
        over.appendChild(button('g-back', '← Back to the letters', function () { o.onExit ? o.onExit() : hub(); }));
        over.appendChild(el('span', 'g-exit abc-hiddenexit'));
        over.lastChild.addEventListener('click', function () { o.onExit ? o.onExit() : hub(); });
        h.appendChild(over);
        window.scrollTo && window.scrollTo(0, 0);
        setTimeout(function () { try { again.focus({ preventScroll: true }); } catch (e) {} }, 30);
      }
      function letterRow(ids, st) {
        var r = el('div', 'abc-lrow');
        ids.forEach(function (id) {
          var L = BY[id], b = button('abc-lchip', null, function () { if (cfg.has(L.nm)) cfg.play(L.nm); }, L.name);
          b.setAttribute('data-s', st);
          b.appendChild(nat(L.ch, 'abc-lchip-n'));
          b.appendChild(el('small', null, L.snd || L.name));
          r.appendChild(b);
        });
        return r;
      }
      function suggest(k) {
        var keys = ['mix'].concat(cfg.games.map(function (g) { return g.key; })).filter(function (x) { return x !== k; });
        var least = keys.slice(1).sort(function (a, b) { return (load().best[a + ':' + md] || 0) - (load().best[b + ':' + md] || 0); });
        return least.slice(0, 2).map(gameOf).filter(function (g) { return g && !(g.hear && !soundOn()); });
      }

      // ---- new letters are shown before they are asked
      function meet(ids) {
        clear(stage);
        stage.className = 'abc-stage is-meet';
        stage.appendChild(el('div', 'abc-ask', ids.length === 1 ? 'A new letter' : 'New letters in this round'));
        var g = el('div', 'abc-meet');
        ids.forEach(function (id) {
          var L = BY[id], c = button('abc-mcard', null, function () { if (cfg.has(L.nm)) cfg.play(L.nm); }, L.name);
          c.appendChild(nat(L.up ? L.up + ' ' + L.ch : L.ch, 'abc-mcard-n'));
          c.appendChild(el('b', null, L.snd || L.name));
          c.appendChild(el('small', null, hint(L)));
          g.appendChild(c);
        });
        stage.appendChild(g);
        stage.appendChild(el('p', 'abc-hint', soundOn() ? 'Tap a letter to hear its name.' : ''));
        var go = button('abc-next wide', 'Play', begin);
        stage.appendChild(go);
        onGo = begin;
        setTimeout(function () { try { go.focus({ preventScroll: true }); } catch (e) {} }, 0);
      }
      function begin() {
        onGo = null;
        if (timed) { endAt = Date.now() + CLOCK; tick(); }
        next();
      }
      var fresh = o.focus ? [] : ctx.freshIn();
      if (!timed) { clear(info); info.appendChild(el('span', 'abc-pos', '1 of ' + total)); }
      if (game.hear && !soundOn()) { stop(); hub(); return; }
      window.scrollTo && window.scrollTo(0, 0);
      if (fresh.length && gkey !== 'order') meet(fresh); else begin();
    }

    /* ==========================================================================
     * The screens
     * ======================================================================== */
    function wrapEl(cls) {
      var w = el('div', 'arc-stats abc-wrap' + (cls ? ' ' + cls : ''));
      w.style.setProperty('--g', cfg.hue);
      return w;
    }
    function show(w) { var h = host(); clear(h); h.appendChild(w); if (window.scrollTo) window.scrollTo(0, 0); }
    function topRow(title, back) {
      var t = el('div', 'arc-stats-top');
      t.appendChild(button('arc-back', '←', back, 'Back'));
      t.appendChild(el('h2', null, title));
      return t;
    }
    /* The meter of known, learning and new letters. */
    function meter() {
      var c = counts(), m = el('div', 'abc-meter');
      var b = el('div', 'abc-meter-b');
      [['known', c.known], ['learning', c.learning]].forEach(function (x) { var i = el('i'); i.className = x[0]; i.style.width = (100 * x[1] / IDS.length) + '%'; b.appendChild(i); });
      m.appendChild(b);
      var l = el('div', 'abc-meter-l');
      [['known', '✓', c.known + ' known'], ['learning', '◐', c.learning + ' learning'], ['new', '○', c['new'] + ' new']].forEach(function (x) {
        var s = el('span', 'abc-key-' + x[0]); s.appendChild(el('i', null, x[1])); s.appendChild(document.createTextNode(' ' + x[2])); l.appendChild(s);
      });
      m.appendChild(l);
      return m;
    }
    /* The way in, for Talk home, the Script path and the first open. */
    function entryCard() {
      var b = button('abc-entry', null, function () { open(); });
      b.style.setProperty('--g', cfg.hue);
      var t = el('span', 'abc-entry-t');
      t.appendChild(el('b', null, 'Play with the letters'));
      var c = counts();
      t.appendChild(el('span', null, c.known + c.learning ? c.known + ' of ' + IDS.length + ' known. Games for every letter.' : 'Games to learn the alphabet. Nothing to unlock.'));
      var art = el('span', 'abc-entry-a');
      cfg.art.forEach(function (x) { art.appendChild(nat(x, 'abc-entry-l')); });
      b.appendChild(art);
      b.appendChild(t);
      return b;
    }
    function open() { cfg.nav.push('abc'); hub(); }
    /* From a screen inside the letters back to the hub (the phone's back button as well). */
    function backToHub() { cfg.nav.back(); }
    function hub(tab) {
      if (tab) { load().tab = tab; save(); }
      var t0 = load().tab === 'chart' ? 'chart' : 'play';
      cfg.nav.at('abc');
      var w = wrapEl('abc-hub');
      var top = topRow(cfg.name.en, function () { cfg.nav.leave(); });
      top.appendChild(nat(cfg.name.native, 'abc-title-n'));
      top.appendChild(soundButton());
      w.appendChild(top);
      w.appendChild(meter());
      var seg = el('div', 'arc-seg abc-seg');
      seg.setAttribute('role', 'group');
      [['play', 'Play', cfg.tabs.play], ['chart', 'Chart', cfg.tabs.chart]].forEach(function (x) {
        var b = button('arc-seg-b' + (x[0] === t0 ? ' on' : ''), null, function () { hub(x[0]); });
        b.setAttribute('data-tab', x[0]);
        b.setAttribute('aria-pressed', x[0] === t0 ? 'true' : 'false');
        b.appendChild(el('b', null, x[1]));
        b.appendChild(nat(x[2]));
        seg.appendChild(b);
      });
      w.appendChild(seg);
      if (t0 === 'chart') chartTab(w); else playTab(w);
      show(w);
    }
    function soundButton() {
      var b = button('abc-soundb', null, function () { load().sound = soundOn() ? false : true; save(); hub(); });
      b.textContent = soundOn() ? '🔊' : '🔇';
      b.setAttribute('aria-label', soundOn() ? 'Sound is on' : 'Sound is off');
      b.title = soundOn() ? 'Sound is on' : 'Sound is off';
      return b;
    }

    // ---- Play
    function playTab(w) {
      var sel = el('div', 'abc-sel');
      var head = button('abc-selhead', null, function () { openSel = !openSel; hub(); });
      head.setAttribute('aria-expanded', openSel ? 'true' : 'false');
      head.appendChild(el('span', 'abc-selk', 'Which letters'));
      head.appendChild(el('b', null, selLabel()));
      head.appendChild(el('span', 'abc-selv', openSel ? '▴' : '▾'));
      sel.appendChild(head);
      if (openSel) sel.appendChild(selPanel());
      w.appendChild(sel);

      var modes = el('div', 'abc-modes');
      modes.setAttribute('role', 'group');
      [['t', 'Calm', '10 questions'], ['c', 'Against the clock', '60 s']].forEach(function (x) {
        var b = button('abc-modeb' + (mode() === x[0] ? ' on' : ''), null, function () { load().mode = x[0]; save(); hub(); });
        b.setAttribute('aria-pressed', mode() === x[0] ? 'true' : 'false');
        b.setAttribute('data-mode', x[0]);
        b.appendChild(el('b', null, x[1]));
        b.appendChild(el('span', null, x[2]));
        modes.appendChild(b);
      });
      w.appendChild(modes);

      var mix = button('arc-jugar abc-mix', null, function () { round({ game: 'mix' }); });
      mix.style.setProperty('--g', cfg.hue);
      var k = el('span', 'arc-jugar-k', 'Mix ');
      k.appendChild(nat(cfg.mix.native));
      mix.appendChild(k);
      mix.appendChild(el('span', 'arc-jugar-t', 'A bit of every game'));
      var mb = bestText('mix'); if (mb) mix.appendChild(el('span', 'arc-jugar-s', mb));
      w.appendChild(mix);

      var grid = el('div', 'abc-games');
      cfg.games.forEach(function (g) {
        var off = g.hear && !soundOn();
        var b = button('abc-game', null, function () { if (off) { load().sound = true; save(); } round({ game: g.key }); });
        b.style.setProperty('--g', g.hue);
        b.setAttribute('data-game', g.key);
        var art = el('span', 'abc-art a-' + g.key);
        g.art.forEach(function (x) { art.appendChild(x.nat === false ? el('span', 'abc-art-t' + (x.cls ? ' ' + x.cls : ''), x.t) : nat(x.t, 'abc-art-n' + (x.cls ? ' ' + x.cls : ''))); });
        b.appendChild(art);
        var nm = el('span', 'abc-gname');
        nm.appendChild(el('b', null, g.en));
        nm.appendChild(nat(g.native));
        b.appendChild(nm);
        b.appendChild(el('span', 'abc-gline', off ? 'Turns the sound on' : g.line));
        var bt = bestText(g.key);
        if (bt) b.appendChild(el('span', 'abc-gbest', bt));
        grid.appendChild(b);
      });
      w.appendChild(grid);
      var ctx0 = makeCtx({});
      if (selMode() !== 'all' && !ctx0.strict()) w.appendChild(el('p', 'arc-sub abc-few', 'Few words use only these letters, so the word games use words that contain them.'));
      var links = el('div', 'abc-links');
      links.appendChild(button('arc-wtbtn', cfg.courseLabel, function () { cfg.nav.course(); }));
      w.appendChild(links);
    }
    var openSel = false;
    function bestText(k) {
      var v = load().best[k + ':' + mode()];
      if (!v) return '';
      return mode() === 'c' ? 'best ' + num(v) : 'best ' + v + ' of ' + (k === 'pairs' ? 12 : ROUND);
    }
    function selPanel() {
      var p = el('div', 'abc-selp'), m = selMode();
      function chip(id, label, n, on, natText) {
        var b = button('arc-chip' + (on ? ' on' : ''), null, function () { load().sel.m = id; save(); hub(); });
        b.setAttribute('aria-pressed', on ? 'true' : 'false');
        b.setAttribute('data-sel', id);
        if (natText) { b.appendChild(el('b', 'abc-chipn', label)); b.appendChild(nat(natText)); } else b.textContent = label;
        if (n === 0) b.disabled = true;
        return b;
      }
      var r1 = el('div', 'arc-chips');
      r1.appendChild(chip('all', 'All', null, m === 'all'));
      r1.appendChild(chip('met', 'Met so far (' + metIds().length + ')', metIds().length, m === 'met'));
      r1.appendChild(chip('weak', 'Weak ones (' + weakIds().length + ')', weakIds().length, m === 'weak'));
      var own = button('arc-chip' + (m === 'own' ? ' on' : ''), m === 'own' || load().sel.own.length ? 'My own (' + load().sel.own.length + ')' : 'My own', function () { ticking = true; hub('chart'); });
      own.setAttribute('data-sel', 'own');
      r1.appendChild(own);
      p.appendChild(r1);
      p.appendChild(el('div', 'arc-group', 'Or one lesson'));
      var r2 = el('div', 'arc-chips');
      cfg.groups.forEach(function (g) { r2.appendChild(chip('g' + g.n, String(g.n), null, m === 'g' + g.n, g.native)); });
      p.appendChild(r2);
      return p;
    }

    // ---- Chart
    var ticking = false;
    function chartTab(w) {
      var ctl = el('div', 'abc-chartctl');
      if (!ticking) {
        [['teach', 'Teaching order'], ['abc', 'Alphabet order']].forEach(function (x) {
          var on = (load().order === 'abc' ? 'abc' : 'teach') === x[0];
          var b = button('arc-chip' + (on ? ' on' : ''), x[1], function () { load().order = x[0]; save(); hub('chart'); });
          b.setAttribute('aria-pressed', on ? 'true' : 'false');
          b.setAttribute('data-order', x[0]);
          ctl.appendChild(b);
        });
        ctl.appendChild(button('arc-chip', 'Tick your own', function () { ticking = true; hub('chart'); }));
      } else {
        ctl.appendChild(el('p', 'arc-sub', 'Tick the letters to play with.'));
        ctl.appendChild(button('arc-chip', 'Clear', function () { load().sel.own = []; save(); hub('chart'); }));
      }
      w.appendChild(ctl);
      var grid = el('div', 'abc-chart' + (ticking ? ' ticking' : ''));
      if (cfg.rtl) grid.setAttribute('dir', 'rtl');
      var order = load().order === 'abc' ? ALPHA.concat(IDS.filter(function (id) { return ALPHA.indexOf(id) === -1; })) : IDS;
      order.forEach(function (id) {
        var L = BY[id], st = status(id), on = load().sel.own.indexOf(id) !== -1;
        var b = button('abc-cc' + (ticking && on ? ' on' : ''), null, function () {
          if (!ticking) { letterPage(id); return; }
          var own = load().sel.own, i = own.indexOf(id);
          if (i === -1) own.push(id); else own.splice(i, 1);
          load().sel.m = own.length ? 'own' : 'all';
          save();
          b.classList.toggle('on', i === -1);
          b.setAttribute('aria-pressed', i === -1 ? 'true' : 'false');
          mark.textContent = i === -1 ? '☑' : '☐';
          go.textContent = goText(); go.disabled = !own.length;
        }, L.name + ', ' + (st === 'new' ? 'new' : st));
        b.setAttribute('data-s', st);
        b.setAttribute('data-id', id);
        if (ticking) b.setAttribute('aria-pressed', on ? 'true' : 'false');
        var mark = el('i', 'abc-cc-m', ticking ? (on ? '☑' : '☐') : st === 'known' ? '✓' : st === 'learning' ? '◐' : '○');
        b.appendChild(nat(L.up ? L.up + L.ch : L.ch, 'abc-cc-n'));
        var ft = el('span', 'abc-cc-f');
        ft.appendChild(mark);
        ft.appendChild(el('small', null, L.short || L.snd || ''));
        b.appendChild(ft);
        grid.appendChild(b);
      });
      w.appendChild(grid);
      function goText() { var n = load().sel.own.length; return n ? 'Play with ' + (n === 1 ? 'this letter' : 'these ' + n) : 'Tick some letters'; }
      var go = null;
      if (ticking) {
        go = button('abc-next wide abc-tickgo', goText(), function () { ticking = false; hub('play'); });
        go.disabled = !load().sel.own.length;
        w.appendChild(go);
        w.appendChild(button('arc-wtbtn', 'Back to the chart', function () { ticking = false; hub('chart'); }));
      }
      else w.appendChild(el('p', 'arc-sub abc-few', 'Tap a letter to see it up close.'));
    }

    // ---- one letter up close
    function letterPage(id) {
      var L = BY[id];
      if (!L) { hub(); return; }
      cfg.nav.sub();
      var w = wrapEl('abc-page');
      var st = status(id);
      var top = topRow(L.name, backToHub);
      var order = load().order === 'abc' ? ALPHA.concat(IDS.filter(function (x) { return ALPHA.indexOf(x) === -1; })) : IDS;
      var at = order.indexOf(id), nav = el('span', 'abc-pn');
      nav.appendChild(button('abc-pnb', cfg.rtl ? '‹' : '‹', function () { letterPage(order[(at + order.length - 1) % order.length]); }, 'The letter before'));
      nav.appendChild(button('abc-pnb', '›', function () { letterPage(order[(at + 1) % order.length]); }, 'The next letter'));
      top.appendChild(nav);
      w.appendChild(top);
      var hero = el('div', 'abc-lhero');
      hero.appendChild(nat(L.up ? L.up + ' ' + L.ch : L.ch, 'abc-lhero-n'));
      var hm = el('div', 'abc-lhero-m');
      hm.appendChild(el('b', null, L.snd || 'no sound of its own'));
      if (hint(L)) hm.appendChild(el('span', null, hint(L)));
      var tag = el('span', 'abc-tag', st === 'known' ? '✓ known' : st === 'learning' ? '◐ learning' : '○ new');
      tag.setAttribute('data-s', st);
      hm.appendChild(tag);
      hero.appendChild(hm);
      var sp = speaker(L.nm, 'big'); if (sp) hero.appendChild(sp);
      w.appendChild(hero);
      w.appendChild(cfg.rich(el('p', 'abc-lsay'), L.say));
      w.appendChild(el('div', 'arc-group', 'Its shapes'));
      var sh = el('div', 'abc-shapes');
      if (cfg.rtl) sh.setAttribute('dir', 'rtl');
      cfg.shapes(L).forEach(function (s) {
        var c = el('span', 'abc-shape');
        c.appendChild(nat(s.t, 'abc-shape-n' + (s.cls ? ' ' + s.cls : '')));
        c.appendChild(el('small', null, s.label));
        sh.appendChild(c);
      });
      w.appendChild(sh);
      var sn = cfg.shapeNote(L);
      if (sn) w.appendChild(cfg.rich(el('p', 'abc-lnote'), sn));
      var ex = examples(id);
      if (ex.length) {
        w.appendChild(el('div', 'arc-group', 'In words'));
        ex.forEach(function (x) {
          var r = el('div', 'hr-word');
          r.appendChild(nat(x.w, 'abc-ex'));
          var m = el('span', 'hr-wmeta');
          m.appendChild(el('span', 'tr', x.tr));
          m.appendChild(el('span', 'hr-wen', x.en));
          r.appendChild(m);
          var s2 = speaker(x.w); if (s2) r.appendChild(s2);
          w.appendChild(r);
        });
      }
      var look = (L.look || []).filter(function (x) { return BY[x]; });
      if (look.length) {
        w.appendChild(el('div', 'arc-group', 'Easily mixed up with'));
        var lr = el('div', 'abc-lrow left');
        [id].concat(look).forEach(function (x) {
          var O = BY[x], b = button('abc-lchip', null, function () { if (cfg.has(O.nm)) cfg.play(O.nm); line.textContent = ''; line.appendChild(nat(O.ch)); line.appendChild(document.createTextNode(' ' + (O.snd ? O.snd + (hint(O) ? ', ' + hint(O) : '') : O.name))); }, O.name);
          if (x === id) b.setAttribute('data-me', '1');
          b.appendChild(nat(O.ch, 'abc-lchip-n'));
          b.appendChild(el('small', null, O.snd || O.name));
          lr.appendChild(b);
        });
        w.appendChild(lr);
        var line = el('p', 'abc-lnote', 'Tap them to hear each one.');
        w.appendChild(line);
      }
      w.appendChild(button('abc-next wide', 'Practise this letter', function () { practise(id); }));
      show(w);
    }
    function examples(id) {
      var list = words().filter(function (x) { return x.ids.indexOf(id) !== -1 && x.b.length >= 2 && x.b.length <= 9; });
      var rank = function (x) { return (cfg.has(x.w) ? 0 : 20) + (x.lesson ? 0 : 3) + x.ids.filter(function (i) { return i !== id && status(i) === 'new'; }).length * 1.2 + x.b.length * 0.3 - (cfg.bare(x.b).charAt(0) === BY[id].ch ? 2 : 0); };
      return list.map(function (x) { return [rank(x), x]; }).sort(function (a, b) { return a[0] - b[0]; }).slice(0, 3).map(function (p) { return p[1]; });
    }
    function practise(id) {
      var L = BY[id], ids = uniq([id].concat((L.look || []).slice(0, 4)));
      round({ game: 'mix', ids: ids, focus: id, mode: 't', title: 'Practise ' + L.name, noBest: true, onExit: function () { letterPage(id); } });
    }

    var api = { open: open, hub: hub, letterPage: letterPage, entryCard: entryCard, round: round, practise: practise,
      status: status, counts: counts, credit: credit, miss: miss, allKnown: allKnown, maybeOpen: maybeOpen, selIds: selIds, selMode: selMode,
      state: load, save: save, _reset: _reset, _rewords: _rewords, words: words, makeCtx: makeCtx, deal: deal, make: MK, games: cfg.games, letters: LET, by: BY, cfg: cfg, cur: null, looksLike: looksLike };
    return api;
  }

  return { create: create, markDrawing: markDrawing, letterShape: letterShape, glyphShape: glyphShape, shuffle: shuffle, pick: pick, uniq: uniq, G: G };
})();
