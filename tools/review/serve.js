#!/usr/bin/env node
/* Review copy of the desk: static server for the repo root, a highlighter injected into desk pages, marks kept on disk.
   node tools/review/serve.js [--no-open]     env REVIEW_PORT (default 8130), REVIEW_DIR (default <repo>/review) */
'use strict';
var http = require('http'), fs = require('fs'), path = require('path'), cp = require('child_process');
var ROOT = path.resolve(__dirname, '..', '..');
var PORT = +process.env.REVIEW_PORT || 8130;
var DIR = path.resolve(process.env.REVIEW_DIR || path.join(ROOT, 'review'));
var LANGS = ['es', 'fr', 'nl', 'ru', 'ar', 'ga'];
var MAXBODY = 20 * 1024 * 1024;
var MIME = { html: 'text/html; charset=utf-8', js: 'text/javascript; charset=utf-8', mjs: 'text/javascript; charset=utf-8', css: 'text/css; charset=utf-8', json: 'application/json; charset=utf-8', svg: 'image/svg+xml', png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', gif: 'image/gif', webp: 'image/webp', ico: 'image/x-icon', mp3: 'audio/mpeg', m4a: 'audio/mp4', ogg: 'audio/ogg', wav: 'audio/wav', bin: 'application/octet-stream', woff: 'font/woff', woff2: 'font/woff2', txt: 'text/plain; charset=utf-8', md: 'text/plain; charset=utf-8', webmanifest: 'application/manifest+json' };

function send(res, code, body, type, extra) {
  var h = { 'content-type': type || 'text/plain; charset=utf-8', 'cache-control': 'no-store', 'x-content-type-options': 'nosniff' };
  if (extra) Object.keys(extra).forEach(function (k) { h[k] = extra[k]; });
  res.writeHead(code, h); res.end(body);
}
function hostOk(req) { var h = String(req.headers.host || ''); return h === '127.0.0.1:' + PORT || h === 'localhost:' + PORT; }
function originOk(req) { var o = req.headers.origin; return o === 'http://127.0.0.1:' + PORT || o === 'http://localhost:' + PORT; }

/* ---- the two tags, and no service worker ---- */
function inject(html) {
  html = html.replace(/^[^\n]*serviceWorker\.register[^\n]*$/gm, function (line) {
    /* a whole line that only registers the worker goes; a line that also starts the desk keeps that part */
    var m = /^(\s*<script>)?\s*(Desk\.start\(\);)\s*if \('serviceWorker'[\s\S]*$/.exec(line);
    return m ? (m[1] || '') + m[2] + '</script>' : '';
  });
  var tags = '<link rel="stylesheet" href="/tools/review/review.css">\n<script defer src="/tools/review/review.js"></script>\n';
  return /<\/head>/i.test(html) ? html.replace(/<\/head>/i, tags + '</head>') : tags + html;
}

/* ---- marks on disk ---- */
function langFile(lang) { return path.join(DIR, lang, 'marks.json'); }
function readSaved(lang) { try { return JSON.parse(fs.readFileSync(langFile(lang), 'utf8')); } catch (e) { return { lang: lang, rev: 0, marks: [], pages: {} }; } }
function today() { var d = new Date(); function z(n) { return (n < 10 ? '0' : '') + n; } return d.getFullYear() + '-' + z(d.getMonth() + 1) + '-' + z(d.getDate()); }
function writeSaved(lang, obj) {
  var dir = path.join(DIR, lang), f = langFile(lang), copy = path.join(dir, 'marks-' + today() + '.json');
  fs.mkdirSync(dir, { recursive: true });
  if (fs.existsSync(f) && !fs.existsSync(copy)) fs.copyFileSync(f, copy);
  var tmp = f + '.tmp-' + process.pid; fs.writeFileSync(tmp, JSON.stringify(obj)); fs.renameSync(tmp, f);
}
function api(req, res, url) {
  var m = /^\/__review\/([a-z]{2})$/.exec(url.pathname);
  if (!m || LANGS.indexOf(m[1]) < 0) return send(res, 404, 'No such language');
  var lang = m[1];
  if (req.method === 'GET') return send(res, 200, JSON.stringify(readSaved(lang)), MIME.json);
  if (req.method !== 'PUT') return send(res, 405, 'GET or PUT');
  if (!originOk(req)) return send(res, 403, 'Wrong origin');
  var size = 0, chunks = [], dead = false;
  req.on('data', function (c) { if (dead) return; size += c.length; if (size > MAXBODY) { dead = true; chunks = []; send(res, 413, 'Too big', null, { connection: 'close' }); } else chunks.push(c); });
  req.on('error', function () { dead = true; });
  req.on('end', function () {
    if (dead) return;
    var body; try { body = JSON.parse(Buffer.concat(chunks).toString('utf8')); } catch (e) { return send(res, 400, 'Not JSON'); }
    if (!body || typeof body !== 'object' || Array.isArray(body) || !Array.isArray(body.marks)) return send(res, 400, 'Not a review file');
    var saved = readSaved(lang);
    if ((body.round || 1) < (saved.round || 1)) return send(res, 503, 'An older round: reload the page');
    if (body.rev !== (saved.rev || 0) + 1) return send(res, 409, JSON.stringify(saved), MIME.json);
    body.lang = lang;
    try { writeSaved(lang, body); } catch (e) { return send(res, 500, 'Could not write: ' + e.message); }
    send(res, 200, JSON.stringify({ ok: true, rev: body.rev }), MIME.json);
  });
}

/* ---- static ---- */
function stat(req, res, url) {
  if (req.method !== 'GET' && req.method !== 'HEAD') return send(res, 405, 'GET only');
  var p; try { p = decodeURIComponent(url.pathname); } catch (e) { return send(res, 400, 'Bad path'); }
  if (p.indexOf('\0') >= 0) return send(res, 400, 'Bad path');
  if (p === '/') { res.writeHead(302, { location: '/desk/es/' }); return res.end(); }
  var f = path.resolve(ROOT, '.' + p);
  if (f !== ROOT && f.indexOf(ROOT + path.sep) !== 0) return send(res, 403, 'Outside the repo');
  var rel = path.relative(ROOT, f).split(path.sep);
  if (rel[0] === '.git' || rel[0] === 'review' || rel[0] === 'node_modules') return send(res, 403, 'Not served');
  if (process.env.REVIEW_FIXTURE && /\/desk\/es\/data\/ch\/a1-01\.js$/.test(p)) f = path.join(__dirname, 'fixture/a1-01.js');   // test.mjs: the lesson its phrases come from, as it was
  fs.stat(f, function (e, st) {
    if (!e && st.isDirectory()) {
      if (!/\/$/.test(url.pathname)) { res.writeHead(302, { location: url.pathname + '/' + url.search }); return res.end(); }
      f = path.join(f, 'index.html'); return fs.stat(f, function (e2, st2) { go(e2, st2); });
    }
    go(e, st);
    function go(err, s) {
      if (err || !s.isFile()) return send(res, 404, 'Not found');
      var ext = path.extname(f).slice(1).toLowerCase(), type = MIME[ext] || 'application/octet-stream';
      if (/^desk\/[a-z]{2}\/index\.html$/.test(path.relative(ROOT, f).split(path.sep).join('/'))) {
        return fs.readFile(f, 'utf8', function (e3, html) { if (e3) return send(res, 500, 'Read failed'); var out = inject(html); send(res, 200, req.method === 'HEAD' ? '' : out, type); });
      }
      var range = /^bytes=(\d*)-(\d*)$/.exec(req.headers.range || ''), h = { 'content-type': type, 'cache-control': 'no-store', 'accept-ranges': 'bytes', 'x-content-type-options': 'nosniff' };
      if (range && (range[1] || range[2])) {
        var a, b;
        if (range[1] === '') { a = Math.max(0, s.size - +range[2]); b = s.size - 1; } else { a = +range[1]; b = range[2] === '' ? s.size - 1 : Math.min(+range[2], s.size - 1); }
        if (a > b || a >= s.size) { h['content-range'] = 'bytes */' + s.size; res.writeHead(416, h); return res.end(); }
        h['content-range'] = 'bytes ' + a + '-' + b + '/' + s.size; h['content-length'] = b - a + 1; res.writeHead(206, h);
        if (req.method === 'HEAD') return res.end(); return fs.createReadStream(f, { start: a, end: b }).pipe(res);
      }
      h['content-length'] = s.size; res.writeHead(200, h); if (req.method === 'HEAD') return res.end(); fs.createReadStream(f).pipe(res);
    }
  });
}

process.on('uncaughtException', function (e) { console.error('Review server error: ' + (e && e.stack || e)); });
var server = http.createServer(function (req, res) {
  if (!hostOk(req)) return send(res, 403, 'Wrong host');
  var url; try { url = new URL(req.url, 'http://127.0.0.1:' + PORT); } catch (e) { return send(res, 400, 'Bad url'); }
  if (url.pathname.indexOf('/__review/') === 0) return api(req, res, url);
  stat(req, res, url);
});

function openBrowser() {
  if (process.argv.indexOf('--no-open') >= 0) return;
  var u = 'http://127.0.0.1:' + PORT + '/desk/es/';
  try { cp.spawn(process.platform === 'darwin' ? 'open' : 'xdg-open', [u], { stdio: 'ignore', detached: true }).unref(); } catch (e) { /* the address is printed anyway */ }
}
server.on('error', function (e) {
  if (e.code !== 'EADDRINUSE') { console.error(e.message); process.exit(1); }
  var q = http.get({ host: '127.0.0.1', port: PORT, path: '/__review/es', timeout: 2000 }, function (r) { r.resume(); console.log('Review copy is already running at http://127.0.0.1:' + PORT + '/desk/es/'); openBrowser(); setTimeout(function () { process.exit(0); }, 300); });
  q.on('error', function () { console.error('Port ' + PORT + ' is in use by something else.'); process.exit(1); });
  q.on('timeout', function () { q.destroy(); });
});
server.listen(PORT, '127.0.0.1', function () {
  console.log('Review copy running at http://127.0.0.1:' + PORT + '/desk/es/');
  console.log('Marks are kept in ' + DIR + '. Press Ctrl+C to stop.');
  openBrowser();
});
