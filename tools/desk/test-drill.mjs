/* node tools/desk/test-drill.mjs [langs] [--shots dir]: the "Fill it in yourself" drill at the foot of tense pages. Two tense pages per desk: eight items, wrong answers show the form, the form typed back is right,
   Enter moves on, New verbs deals again, irregular tags only where the tables mark letters, no dashes. Max one browser. */
import { createRequire } from 'module'; import http from 'http'; import fs from 'fs'; import path from 'path';
const R = path.resolve(new URL('../..', import.meta.url).pathname); const require = createRequire(R + '/app/package.json'); const { chromium } = require('playwright');
const T = { html: 'text/html', js: 'text/javascript', css: 'text/css', json: 'application/json', bin: 'application/octet-stream', png: 'image/png', woff2: 'font/woff2', svg: 'image/svg+xml' };
const srv = http.createServer((q, s) => { let f = path.join(R, decodeURIComponent(q.url.split('?')[0])); if (f.endsWith('/')) f += 'index.html'; fs.readFile(f, (e, b) => { if (e) { s.writeHead(404); s.end(); } else { s.writeHead(200, { 'content-type': T[f.split('.').pop()] || 'text/plain' }); s.end(b); } }); }).listen(0, '127.0.0.1');
await new Promise(r => srv.on('listening', r)); const U = 'http://127.0.0.1:' + srv.address().port + '/';
const args = process.argv.slice(2), si = args.indexOf('--shots'), shots = si >= 0 ? args.splice(si, 2)[1] : null; if (shots) fs.mkdirSync(shots, { recursive: true });
const langs = args.length ? args : ['es', 'ga', 'fr', 'nl', 'ru', 'ar']; const b = await chromium.launch(); let bad = 0, n = 0;
const ok = (c, m) => { n++; if (!c) { bad++; console.log('  FAIL ' + m); } };
const qs = () => [...document.querySelectorAll('.gdrill .drillq')].map(e => e.textContent);
for (const l of langs) {
  console.log(l);
  for (const theme of ['light', 'dark']) {
    const c = await b.newContext({ viewport: { width: 1200, height: 900 }, serviceWorkers: 'block' }), p = await c.newPage(), errs = []; p.on('pageerror', e => errs.push(e.message));
    await c.addInitScript(() => { try { localStorage.setItem('toured', '1'); } catch (e) { } Object.defineProperty(navigator, 'webdriver', { get: () => true }); });
    await p.goto(U + 'desk/' + l + '/index.html'); await p.waitForTimeout(800);
    if (theme === 'dark') await p.evaluate(() => { document.documentElement.dataset.theme = 'dark'; });
    const ids = await p.evaluate(async () => { const D = Desk; await D.gram.load(); return D.gram.index().list.filter(x => x.tense || x.tenses).map(x => x.id); });
    const tag = l + ' ' + theme; let seen = 0, irrSum = 0;
    for (const id of ids) {
      if (seen >= 2) break;
      await p.goto(U + 'desk/' + l + '/index.html#/grammar/' + encodeURIComponent(id)); await p.waitForTimeout(700);
      if (!(await p.evaluate(() => !!document.querySelector('.gdrill:not([hidden]) .drillitem')))) continue; seen++; const t = tag + ' ' + id;
      ok(await p.evaluate(() => document.querySelectorAll('.gdrill .drillitem').length) === 8, t + ' eight items');
      ok(await p.evaluate(() => /^Fill it in yourself/.test(document.querySelector('.gdrill h2').textContent)), t + ' heading');
      const txt = await p.evaluate(() => document.querySelector('.gdrill').textContent); ok(!/[‒-―−]|\s-\s/.test(txt), t + ' no dashes');
      ok(await p.evaluate(() => [...document.querySelectorAll('.gdrill .drillq .tx')].every(e => e.lang && e.dir)), t + ' lang and dir on target text');
      const irr = await p.evaluate(() => document.querySelectorAll('.gdrill .irrtag').length); ok(irr <= 5, t + ' irregular tags ' + irr); irrSum += irr;
      /* wrong answers */
      const inputs = p.locator('.gdrill .drillitem input'); for (let i = 0; i < 8; i++) await inputs.nth(i).fill('zzz');
      await p.click('.gdrill .drillcheck'); ok(await p.evaluate(() => document.querySelectorAll('.gdrill input.bad').length) === 8, t + ' wrong all marked');
      const forms = await p.evaluate(() => [...document.querySelectorAll('.gdrill .drillform')].map(e => e.textContent)); ok(forms.length === 8 && forms.every(Boolean), t + ' right form shown');
      if (shots) await p.screenshot({ path: path.join(shots, [l, theme, id, 'wrong'].join('-') + '.png'), fullPage: true });
      /* the forms typed back */
      for (let i = 0; i < 8; i++) await inputs.nth(i).fill(forms[i]); await p.click('.gdrill .drillcheck');
      ok(await p.evaluate(() => document.querySelectorAll('.gdrill input.good').length) === 8, t + ' right forms marked right ' + forms.join('|'));
      if (shots) await p.screenshot({ path: path.join(shots, [l, theme, id, 'right'].join('-') + '.png'), fullPage: true });
      /* Another set: shown after Check, focused, deals fresh verbs */
      ok(await p.evaluate(() => { const m = document.querySelector('.gdrill .drillanother'); return m && !m.closest('[hidden]') && document.activeElement === m; }), t + ' Another set shown and focused');
      const b4 = await p.evaluate(qs); await p.click('.gdrill .drillanother'); ok(await p.evaluate(() => document.querySelectorAll('.gdrill .drillitem').length) === 8 && JSON.stringify(await p.evaluate(qs)) !== JSON.stringify(b4), t + ' Another set deals a fresh set');
      ok(await p.evaluate(() => !!document.querySelector('.gdrill .drillmore[hidden]')), t + ' Another set hides until checked');
      for (let i = 0; i < 8; i++) await inputs.nth(i).fill('zzz'); await p.click('.gdrill .drillcheck');
      /* Enter moves on */
      await inputs.nth(0).focus(); await p.keyboard.press('Enter'); ok(await p.evaluate(() => document.activeElement === document.querySelectorAll('.gdrill input')[1]), t + ' Enter moves to the next box');
      /* new verbs */
      const before = await p.evaluate(qs); let changed = false; for (let k = 0; k < 4 && !changed; k++) { await p.click('.gdrill .btn.ghost'); changed = JSON.stringify(await p.evaluate(qs)) !== JSON.stringify(before); }
      ok(changed, t + ' New verbs deals again'); ok(await p.evaluate(() => document.querySelectorAll('.gdrill input.good,.gdrill input.bad').length) === 0, t + ' new set is clean');
    }
    ok(irrSum >= 1, tag + ' some irregular tags'); ok(seen === 2, tag + ' two tense pages with the drill, got ' + seen);
    ok(!errs.length, tag + ' no page errors ' + errs.join('; ')); await c.close();
  }
}
await b.close(); srv.close(); console.log(n + ' checks, ' + bad + ' failed'); process.exit(bad ? 1 : 0);
