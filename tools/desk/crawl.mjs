/* node tools/desk/crawl.mjs [langs...]: opens every page of every desk in one headless browser; reports page errors and empty pages */
import { createRequire } from 'module'; import http from 'http'; import fs from 'fs'; import path from 'path';
const R = path.resolve(new URL('../..', import.meta.url).pathname); const require = createRequire(R + '/app/package.json'); const { chromium } = require('playwright');
const T = { html: 'text/html', js: 'text/javascript', css: 'text/css', json: 'application/json', bin: 'application/octet-stream', png: 'image/png' };
const srv = http.createServer((q, s) => { let f = path.join(R, decodeURIComponent(q.url.split('?')[0])); if (f.endsWith('/')) f += 'index.html'; fs.readFile(f, (e, b) => { if (e) { s.writeHead(404); s.end(); } else { s.writeHead(200, { 'content-type': T[f.split('.').pop()] || 'text/plain' }); s.end(b); } }); }).listen(0, '127.0.0.1');
await new Promise(r => srv.on('listening', r)); const U = 'http://127.0.0.1:' + srv.address().port + '/';
const langs = process.argv.slice(2).length ? process.argv.slice(2) : ['es', 'fr', 'nl', 'ru', 'ar', 'ga']; const b = await chromium.launch(); let bad = 0;
for (const l of langs) {
  const c = await b.newContext({ viewport: { width: 1440, height: 900 }, serviceWorkers: 'block' }); const p = await c.newPage(); let cur = '', errs = [];
  p.on('pageerror', e => errs.push(cur + ' ' + e.message)); p.on('response', r => { if (r.status() >= 400) errs.push(cur + ' ' + r.status() + ' ' + r.url()); });
  await p.goto(U + 'desk/' + l + '/index.html'); await p.waitForFunction(() => window.Desk && window.Desk.lang && document.querySelector('#rail a'), null, { timeout: 20000 });
  const routes = await p.evaluate(async () => { const out = ['#/', '#/lessons', '#/grammar', '#/verbs', '#/reading', '#/practice', '#/mywork', '#/mywork/words', '#/mywork/notes', '#/mywork/mistakes', '#/settings', '#/phone']; (window.Desk.rooms || []).forEach(r => out.push('#/practice/' + r.id)); await Desk.script('data/grammar.js').catch(() => {}); ((window.DESK_GRAMMAR || {groups: []}).groups).forEach(g => g.pages.forEach(p => out.push('#/grammar/' + p.id))); for (const c of Desk.course().chapters) { if (c.library) { out.push('#/ch/' + c.id + '/texts'); continue; } out.push('#/ch/' + c.id); const ch = await Desk.loadChapter(c.id); Desk.PARTS.forEach(pt => Desk.items(ch, pt[0]).forEach(it => out.push('#/ch/' + c.id + '/' + pt[0] + '/' + encodeURIComponent(it.id)))); } return out; });
  let empty = 0;
  for (const r of routes) { cur = l + ' ' + r; await p.evaluate(h => { location.hash = h; }, r); await p.waitForTimeout(r.includes('practice') || r.includes('verbs') ? 500 : 45); const n = await p.evaluate(() => document.getElementById('page').innerText); if (n.length < 40 || /That page did not open|Nothing here yet|undefined|\[object/.test(n)) { empty++; errs.push(cur + ' EMPTY/BAD ' + (/(.{30}(undefined|\[object).{20})/.exec(n) || [n.slice(0, 80)])[0]); } }
  console.log(l, routes.length, 'pages', errs.length, 'problems'); [...new Set(errs)].slice(0, 25).forEach(e => console.log('  ', e)); bad += errs.length; await c.close();
}
await b.close(); srv.close(); process.exit(bad ? 1 : 0);
