/* node tools/desk/test-tour.mjs [langs] [--shots dir]: the first-open tour. Opens with ?tour=1, Next goes through the stops, Esc closes, 'toured' is stored, it does not open again on reload,
   the card never covers its target or leaves the window. --shots dir saves a picture of every stop at 1440 and 800 wide, light and dark. Max one browser. */
import { createRequire } from 'module'; import http from 'http'; import fs from 'fs'; import path from 'path';
const R = path.resolve(new URL('../..', import.meta.url).pathname); const require = createRequire(R + '/app/package.json'); const { chromium } = require('playwright');
const T = { html: 'text/html', js: 'text/javascript', css: 'text/css', json: 'application/json', bin: 'application/octet-stream', png: 'image/png', woff2: 'font/woff2', svg: 'image/svg+xml' };
const srv = http.createServer((q, s) => { let f = path.join(R, decodeURIComponent(q.url.split('?')[0])); if (f.endsWith('/')) f += 'index.html'; fs.readFile(f, (e, b) => { if (e) { s.writeHead(404); s.end(); } else { s.writeHead(200, { 'content-type': T[f.split('.').pop()] || 'text/plain' }); s.end(b); } }); }).listen(0, '127.0.0.1');
await new Promise(r => srv.on('listening', r)); const U = 'http://127.0.0.1:' + srv.address().port + '/';
const args = process.argv.slice(2), si = args.indexOf('--shots'), shots = si >= 0 ? args.splice(si, 2)[1] : null; if (shots) fs.mkdirSync(shots, { recursive: true });
const langs = args.length ? args : ['es', 'ga', 'fr', 'nl', 'ru', 'ar']; const b = await chromium.launch(); let bad = 0, n = 0;
const ok = (c, m) => { n++; if (!c) { bad++; console.log('  FAIL ' + m); } };
const rect = () => { const c = document.querySelector('.tourcard').getBoundingClientRect(), h = document.querySelector('.tourhole'), o = { c: [c.left, c.top, c.right, c.bottom], vw: innerWidth, vh: innerHeight, hole: null, text: document.querySelector('.tourtxt').textContent, title: document.querySelector('.tourttl').textContent, count: document.querySelector('.tourcount').textContent };
  if (!h.hidden) { const r = h.getBoundingClientRect(); o.hole = [r.left, r.top, r.right, r.bottom]; } return o; };
for (const l of langs) {
  console.log(l);
  for (const [w, h] of [[1440, 900], [800, 900]]) for (const theme of ['light', 'dark']) {
    const c = await b.newContext({ viewport: { width: w, height: h }, serviceWorkers: 'block' }); await c.addInitScript(() => { Object.defineProperty(navigator, 'webdriver', { get: () => false }); });
    const p = await c.newPage(), errs = []; p.on('pageerror', e => errs.push(e.message));
    const tag = l + ' ' + w + ' ' + theme; const open = () => p.evaluate(() => !!document.querySelector('.tourcard'));
    if (theme === 'light' && w === 1440) {
      /* first open, no tour=1: opens by itself */
      await p.goto(U + 'desk/' + l + '/index.html'); await p.waitForSelector('.tourcard', { timeout: 15000 }).catch(() => { }); ok(await open(), tag + ' opens on first visit');
      await p.keyboard.press('Escape'); await p.waitForTimeout(100); ok(!(await open()), tag + ' Esc closes'); ok(await p.evaluate(() => Object.keys(localStorage).some(k => /toured/.test(k) && localStorage.getItem(k) === '1')), tag + ' toured is stored');
      await p.reload(); await p.waitForTimeout(1200); ok(!(await open()), tag + ' does not open again on reload');
      /* settings button, then through every stop with Next */
      await p.goto(U + 'desk/' + l + '/index.html#/settings'); await p.waitForTimeout(800); await p.click('text=Take the tour again'); await p.waitForSelector('.tourcard'); ok(await open(), tag + ' opens from Settings'); await p.keyboard.press('Escape');
      /* webdriver on: it stays shut */
      const c2 = await b.newContext({ serviceWorkers: 'block' }), p2 = await c2.newPage(); await p2.goto(U + 'desk/' + l + '/index.html'); await p2.waitForTimeout(1200); ok(!(await p2.evaluate(() => !!document.querySelector('.tourcard'))), tag + ' shut under webdriver'); await c2.close();
    }
    await p.goto(U + 'desk/' + l + '/index.html?tour=1'); await p.waitForSelector('.tourcard', { timeout: 15000 }).catch(() => { }); ok(await open(), tag + ' tour=1 forces it');
    if (theme === 'dark') { await p.evaluate(() => { document.documentElement.dataset.theme = 'dark'; }); }
    const want = await p.evaluate(() => document.querySelectorAll('#rail .nav a').length + (Desk.lang.practice ? 1 : 0) + 1); let steps = 0, last = false;
    for (let i = 0; i < 14 && !last; i++) {
      await p.waitForTimeout(450); const r = await p.evaluate(rect); steps++;
      ok(r.c[0] >= 0 && r.c[1] >= 0 && r.c[2] <= r.vw && r.c[3] <= r.vh, tag + ' step ' + i + ' card inside window');
      if (r.hole) { const ov = r.c[0] < r.hole[2] && r.c[2] > r.hole[0] && r.c[1] < r.hole[3] && r.c[3] > r.hole[1]; ok(!ov, tag + ' step ' + i + ' card clear of target'); }
      ok(!/[‒-―−]|\s-\s/.test(r.text + r.title), tag + ' no dashes');
      if (shots) await p.screenshot({ path: path.join(shots, [l, w, theme, i].join('-') + '.png') });
      ok(r.c[2] - r.c[0] > 100, tag + ' step ' + i + ' card has a size'); if (i > 0 && !r.hole && !(w < 1000 && /phone/.test(r.title))) ok(false, tag + ' step ' + i + ' has no cut-out'); if (i === 0) ok(r.hole === null && r.count === '', tag + ' welcome is centred'); else ok(new RegExp('^' + i + ' of ' + (want - 1) + '$').test(r.count), tag + ' step ' + i + ' counter ' + r.count);
      last = await p.evaluate(() => /Let/.test(document.querySelector('.tourbtns .primary').textContent));
      if (!last) await p.keyboard.press(i % 2 ? 'Enter' : 'ArrowRight');
    }
    ok(steps === want, tag + ' stops ' + want + ', got ' + steps + ' ' + await p.evaluate(() => [...document.querySelectorAll('#rail .nav a')].map(a => a.getAttribute('href')).join(',')));
    await p.keyboard.press('Enter'); await p.waitForTimeout(200); ok(!(await open()), tag + ' closes on the last button'); ok(await p.evaluate(() => location.hash === '#/' || location.hash === ''), tag + ' lands on Home');
    ok(!errs.length, tag + ' no page errors ' + errs.join('; ')); await c.close();
  }
}
await b.close(); srv.close(); console.log(n + ' checks, ' + bad + ' failed'); process.exit(bad ? 1 : 0);
