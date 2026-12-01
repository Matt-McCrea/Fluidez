/* DESK qr: a QR square drawn here, so that it can carry the place on the course. Desk.qr(text) -> svg node.
 * Version 4, level L, byte mode: up to 78 characters, which is enough for the phone app's address and a code. */
(function () {
  'use strict';
  var D = window.Desk, N = 33, DATA = 80, EC = 20;
  var EXP = [], LOG = []; (function () { var x = 1, i; for (i = 0; i < 255; i++) { EXP[i] = x; LOG[x] = i; x <<= 1; if (x & 256) x ^= 285; } for (; i < 512; i++) EXP[i] = EXP[i - 255]; })();
  function mul(a, b) { return a && b ? EXP[LOG[a] + LOG[b]] : 0; }
  function ecc(data) {
    var g = [1], i, j; for (i = 0; i < EC; i++) { var n = []; for (j = 0; j <= g.length; j++) n[j] = (g[j] || 0) ^ mul(j ? g[j - 1] : 0, EXP[i]); g = n; }
    var r = data.slice().concat(Array(EC).fill(0)); for (i = 0; i < data.length; i++) { var k = r[i]; if (k) for (j = 0; j < g.length; j++) r[i + j] ^= mul(g[j], k); }
    return r.slice(data.length);
  }
  function modules(text) {
    var by = [].slice.call(new TextEncoder().encode(text)); if (by.length > 78) return null;
    var bits = ''; function put(v, n) { bits += ('0000000000000000' + v.toString(2)).slice(-n); }
    put(4, 4); put(by.length, 8); by.forEach(function (b) { put(b, 8); }); put(0, Math.min(4, DATA * 8 - bits.length)); while (bits.length % 8) bits += '0';
    var d = []; for (var i = 0; i < bits.length; i += 8) d.push(parseInt(bits.slice(i, i + 8), 2)); for (var p = 0; d.length < DATA; p++) d.push(p % 2 ? 17 : 236);
    var all = d.concat(ecc(d)), m = [], fix = [], r, c; for (r = 0; r < N; r++) { m[r] = Array(N).fill(0); fix[r] = Array(N).fill(0); }
    function set(y, x, v) { if (y >= 0 && x >= 0 && y < N && x < N) { m[y][x] = v ? 1 : 0; fix[y][x] = 1; } }
    function finder(y, x) { for (var a = -1; a < 8; a++) for (var b = -1; b < 8; b++) { var e = Math.max(Math.abs(a - 3), Math.abs(b - 3)); set(y + a, x + b, e !== 2 && e !== 4); } }
    finder(0, 0); finder(0, N - 7); finder(N - 7, 0);
    for (i = 8; i < N - 8; i++) { set(6, i, i % 2 === 0); set(i, 6, i % 2 === 0); }
    for (r = -2; r < 3; r++) for (c = -2; c < 3; c++) set(26 + r, 26 + c, Math.max(Math.abs(r), Math.abs(c)) !== 1);
    function format(mask, really) { /* level L = 01 */
      var v = (1 << 3 | mask), x = v << 10, k; for (k = 14; k >= 10; k--) if (x >> k & 1) x ^= 1335 << (k - 10); var f = ((v << 10) | x) ^ 21522;
      for (k = 0; k < 15; k++) { var b = really ? f >> k & 1 : 0;
        if (k < 6) set(k, 8, b); else if (k < 8) set(k + 1, 8, b); else if (k === 8) set(8, 7, b); else set(8, 14 - k, b);
        if (k < 8) set(8, N - 1 - k, b); else set(N - 15 + k, 8, b); }
      set(N - 8, 8, 1);
    }
    format(0, false);
    var at = 0, up = true; for (c = N - 1; c > 0; c -= 2) { if (c === 6) c--; for (i = 0; i < N; i++) { r = up ? N - 1 - i : i; for (var z = 0; z < 2; z++) if (!fix[r][c - z]) { var bit = at < all.length * 8 ? all[at >> 3] >> (7 - (at & 7)) & 1 : 0; at++; m[r][c - z] = bit; } } up = !up; }
    var MASK = [function (y, x) { return (y + x) % 2; }, function (y) { return y % 2; }, function (y, x) { return x % 3; }, function (y, x) { return (y + x) % 3; }, function (y, x) { return (Math.floor(y / 2) + Math.floor(x / 3)) % 2; }, function (y, x) { return y * x % 2 + y * x % 3; }, function (y, x) { return (y * x % 2 + y * x % 3) % 2; }, function (y, x) { return ((y + x) % 2 + y * x % 3) % 2; }];
    function masked(k) { return m.map(function (row, y) { return row.map(function (v, x) { return fix[y][x] ? v : v ^ (MASK[k](y, x) ? 0 : 1); }); }); }
    function cost(q) {
      var s = 0, dark = 0, y, x;
      [q, q[0].map(function (_, j) { return q.map(function (row) { return row[j]; }); })].forEach(function (g) { g.forEach(function (row) { var run = 1, t = row.join(''); for (var j = 1; j <= N; j++) { if (j < N && row[j] === row[j - 1]) run++; else { if (run >= 5) s += run - 2; run = 1; } } ['10111010000', '00001011101'].forEach(function (pt) { for (var o = t.indexOf(pt); o >= 0; o = t.indexOf(pt, o + 1)) s += 40; }); }); });
      for (y = 0; y < N; y++) for (x = 0; x < N; x++) { dark += q[y][x]; if (y && x && q[y][x] === q[y - 1][x] && q[y][x] === q[y][x - 1] && q[y][x] === q[y - 1][x - 1]) s += 3; }
      return s + Math.floor(Math.abs(dark * 20 - N * N * 10) / (N * N)) * 10;
    }
    var best = 0, bc = Infinity; for (i = 0; i < 8; i++) { format(i, true); var k = cost(masked(i)); if (k < bc) { bc = k; best = i; } }
    format(best, true); return masked(best);
  }
  D.qrModules = modules;
  D.qr = function (text, size) {
    var q = modules(text); if (!q) return null; var NS = 'http://www.w3.org/2000/svg', s = document.createElementNS(NS, 'svg'), p = document.createElementNS(NS, 'path'), d = '', w = N + 8;
    q.forEach(function (row, y) { row.forEach(function (v, x) { if (v) d += 'M' + (x + 4) + ' ' + (y + 4) + 'h1v1h-1z'; }); });
    s.setAttribute('viewBox', '0 0 ' + w + ' ' + w); s.setAttribute('width', size); s.setAttribute('height', size); s.setAttribute('class', 'qr'); s.setAttribute('role', 'img'); s.setAttribute('aria-label', 'QR code for ' + text); s.setAttribute('shape-rendering', 'crispEdges');
    p.setAttribute('d', d); p.setAttribute('fill', '#1d1d1b'); s.appendChild(p); return s;
  };

  /* the phone app's address, with the place on the course: ...#A1-1.1 */
  D.phoneUrl = function (code) { var pr = D.lang.practice; return 'https://matt-mccrea.github.io/Fluidez/' + pr.url.replace(/^(\.\.\/)+/, '') + (code ? '#' + code : ''); };
  D.placeCode = function (ll) { return ll ? ll.band + '-' + ll.n + '.' + ll.i : ''; };
  /* a small square at the end of a finished lesson */
  D.phoneCard = function (c, L) {
    if (!D.lang.practice) return null; var i = c.lessons.map(function (l) { return l.id; }).indexOf(L.id) + 1, cc = D.courseChapter(c.id); if (i < 1 || !cc) return null;
    var url = D.phoneUrl(D.placeCode({ band: cc.band, n: cc.n, i: i })), q = D.qr(url, 112); if (!q) return null;
    var b = D.el('div', 'phonecard'), t = D.el('div'); b.appendChild(q); t.appendChild(D.el('b', null, 'Practise this on your phone')); t.appendChild(D.el('div', 'muted small', 'Point the camera at the square. ' + D.lang.practice.name + ' opens at this lesson: ' + cc.band + ' ' + cc.n + '.' + i + '.')); b.appendChild(t); return b;
  };
})();
