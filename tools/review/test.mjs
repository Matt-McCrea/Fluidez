/* node tools/review/test.mjs   (run with: nice -n 15 node tools/review/test.mjs)
   Starts serve.js on its own port with its own data folder (never the real review/ marks), drives one headless chromium through
   the highlighter, then runs report.js on the test data and takes screenshots. Env: REVIEW_TEST_PORT, REVIEW_SHOTS (folder for screenshots). */
import { createRequire } from 'module'; import { spawn } from 'child_process'; import fs from 'fs'; import path from 'path'; import os from 'os'; import net from 'net'; import http from 'http';
const R = path.resolve(new URL('../..', import.meta.url).pathname); const require = createRequire(R + '/app/package.json'); const { chromium } = require('playwright');
const PORT = +process.env.REVIEW_TEST_PORT || 8731; const BASE = 'http://127.0.0.1:' + PORT;
const DIR = fs.mkdtempSync(path.join(os.tmpdir(), 'review-test-')); const SHOTS = process.env.REVIEW_SHOTS || path.join(DIR, 'shots'); fs.mkdirSync(SHOTS, { recursive: true });
const MARKS = path.join(DIR, 'es', 'marks.json');
let pass = 0, fail = 0; const failures = [];
const ok = (c, name, extra) => { if (c) pass++; else { fail++; failures.push(name + (extra !== undefined ? ' :: ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)) : '')); console.log('FAIL', name, extra !== undefined ? extra : ''); } };
const sleep = ms => new Promise(r => setTimeout(r, ms));
let srv = null;
async function startServer(dir = DIR) { srv = spawn('node', [R + '/tools/review/serve.js', '--no-open'], { env: { ...process.env, REVIEW_PORT: PORT, REVIEW_DIR: dir, REVIEW_FIXTURE: '1' }, stdio: ['ignore', 'pipe', 'inherit'] }); await new Promise(res => { srv.stdout.on('data', d => { if (/running at/.test(String(d))) res(); }); setTimeout(res, 4000); }); }
async function stopServer() { if (!srv) return; const s = srv; srv = null; await new Promise(res => { s.on('exit', res); s.kill('SIGTERM'); setTimeout(res, 2000); }); }
const disk = () => { try { return JSON.parse(fs.readFileSync(MARKS, 'utf8')); } catch (e) { return null; } };
async function waitDisk(pred, ms = 4000) { const t = Date.now(); while (Date.now() - t < ms) { const d = disk(); if (d && pred(d)) return d; await sleep(120); } return disk(); }
const liveDisk = () => ((disk() || {}).marks || []).filter(m => !m.deleted);
function raw(method, p, headers = {}, body) {
  return new Promise(res => { const q = http.request({ host: '127.0.0.1', port: PORT, path: p, method, headers }, r => { let b = []; r.on('data', c => b.push(c)); r.on('end', () => res({ status: r.statusCode, headers: r.headers, body: Buffer.concat(b) })); }); q.on('error', e => res({ status: 0, err: e.message, body: Buffer.alloc(0) })); if (body) q.write(body); q.end(); });
}
function rawSocket(line) { return new Promise(res => { const s = net.connect(PORT, '127.0.0.1', () => s.write(line + ' HTTP/1.1\r\nHost: 127.0.0.1:' + PORT + '\r\nConnection: close\r\n\r\n')); let b = ''; s.on('data', d => b += d); s.on('close', () => res(b)); s.on('error', () => res(b)); setTimeout(() => { s.destroy(); }, 3000); }); }

/* helpers that live in the page: select text by phrase, like a person dragging over it */
const HELPERS = `
window.__t = {
  nodes(root) { const out = []; const w = document.createTreeWalker(root, 5, { acceptNode(n) { if (n.nodeType === 1) return /^(SCRIPT|STYLE|TEXTAREA)$/.test(n.tagName) || n.id === 'rv' ? 2 : 3; return 1; } }); let n; while ((n = w.nextNode())) out.push(n); return out; },
  at(root, from, to) { const ns = this.nodes(root); let pos = 0, a = null, b = null; for (const n of ns) { const e = pos + n.data.length; if (!a && e > from) a = [n, from - pos]; if (e >= to) { b = [n, to - pos]; break; } pos = e; } if (!a || !b) return false; const r = document.createRange(); r.setStart(a[0], a[1]); r.setEnd(b[0], b[1]); const s = getSelection(); s.removeAllRanges(); s.addRange(r); return true; },
  text(root) { return this.nodes(root).map(n => n.data).join(''); },
  selectIn(sel, phrase, nth, idx) { const els = [...document.querySelectorAll(sel)]; const root = els[idx || 0]; if (!root) return 'noroot'; const t = this.text(root); let i = -1, k = 0; do { i = t.indexOf(phrase, i + 1); } while (i >= 0 && k++ < (nth || 0)); if (i < 0) return 'nophrase'; return this.at(root, i, i + phrase.length) ? 'ok' : 'fail'; },
  occurrences(root, phrase) { const t = this.text(root), out = []; let i = -1; while ((i = t.indexOf(phrase, i + 1)) >= 0) out.push(i); return out; },
  selectNth(phrase, nth) { const root = document.getElementById('page'); const o = this.occurrences(root, phrase); if (o.length <= nth) return 'none'; return this.at(root, o[nth], o[nth] + phrase.length) ? 'ok' : 'fail'; },
  firstWords(sel, n, minLen, skip) { for (const el of document.querySelectorAll(sel)) { const t = this.text(el); if (t.trim().length < minLen) continue; const words = t.split(/\\s+/).filter(Boolean); if (words.length < n + (skip || 0)) continue; const ph = words.slice(skip || 0, (skip || 0) + n).join(' '); return ph; } return ''; },
  twice() { const t = this.text(document.getElementById('page')); const words = t.split(/\\s+/).filter(w => /^[A-Za-zÀ-ÿ]{4,}$/.test(w)); const seen = {}; for (let i = 0; i < words.length - 1; i++) { const g = words[i] + ' ' + words[i + 1]; seen[g] = (seen[g] || 0) + 1; } return Object.keys(seen).filter(g => seen[g] >= 2 && g.length >= 9 && t.split(g).length - 1 >= 2)[0] || ''; },
  state() { return window.__review.state(); },
  rangeOffset(type) { const m = window.__review.state().marks.filter(x => x.type === type && !x.deleted && x._r).pop(); if (!m) return -1; const root = document.getElementById('page'); const ns = this.nodes(root); let pos = 0; for (const n of ns) { if (n === m._r.startContainer) return pos + m._r.startOffset; pos += n.data.length; } return -2; },
  hl() { const o = {}; CSS.highlights.forEach((v, k) => o[k] = v.size); return o; }
};`;
async function open(ctx, hash, { wait = 600 } = {}) { await ctx.addInitScript(() => { try { localStorage.setItem("review.hello", "1"); } catch (e) {} });
  const p = await ctx.newPage(); p.errs = []; p.on('pageerror', e => p.errs.push('pageerror ' + e.message)); p.on('console', m => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) p.errs.push('console ' + m.text()); });
  await p.addInitScript(HELPERS);
  await p.goto(BASE + '/desk/es/' + (hash || '')); await p.waitForSelector('#rv .rv-bar', { timeout: 20000 }); await p.waitForFunction(() => document.querySelector('#page') && document.querySelector('#page').innerText.length > 30, null, { timeout: 20000 });
  await p.waitForFunction(() => /Saved|Not saved/.test(document.querySelector('.rv-status').textContent), null, { timeout: 8000 }).catch(() => { });
  await sleep(wait); return p;
}
const status = p => p.locator('.rv-status').innerText();
async function selectKey(p, phrase, key, nth = 0) { const r = await p.evaluate(([ph, n]) => __t.selectNth(ph, n), [phrase, nth]); if (r !== 'ok') throw new Error('select ' + phrase + ' ' + r); await p.keyboard.press(String(key)); }
async function savedMark(pred) { const d = await waitDisk(x => x.marks.some(pred)); return ((d || {}).marks || []).filter(pred).pop(); }
const LESSON = '#/ch/a1-01/lesson/dlg-presentarse';

await startServer();
const browser = await chromium.launch();
try {
  /* ---------- injection ---------- */
  { const es = (await raw('GET', '/desk/es/', { host: '127.0.0.1:' + PORT })).body.toString(); const fr = (await raw('GET', '/desk/fr/index.html', { host: '127.0.0.1:' + PORT })).body.toString();
    ok(/review\/review\.css|\/tools\/review\/review\.css/.test(es) && /<script defer src="\/tools\/review\/review\.js">/.test(es), 'es: both tags injected before the app');
    ok(!/serviceWorker\.register/.test(es), 'es: service worker registration removed'); ok(/Desk\.start\(\);/.test(fr) && !/serviceWorker\.register/.test(fr) && /review\.js/.test(fr), 'fr: desk still starts, worker line gone, tags present');
    const home = await raw('GET', '/', { host: '127.0.0.1:' + PORT }); ok(home.status === 302 && home.headers.location === '/desk/es/', '/ redirects to the Spanish desk');
    const plain = (await raw('GET', '/desk/core/core.js', { host: '127.0.0.1:' + PORT })); ok(plain.status === 200 && !/review\.js/.test(plain.body.toString()) && plain.headers['cache-control'] === 'no-store', 'other files are served unchanged and uncached'); }

  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, serviceWorkers: 'block' });
  let p = await open(ctx, LESSON);
  ok(await p.evaluate(() => !!document.querySelector('#rv') && !!window.Desk && !!document.querySelector('link[href="/tools/review/review.css"]')), 'review injected: #rv, css link, desk running');
  ok(await p.evaluate(() => !document.documentElement.innerHTML.includes('serviceWorker.register')), 'page has no service worker line');
  ok(await p.evaluate(() => navigator.serviceWorker ? navigator.serviceWorker.getRegistrations().then(r => r.length === 0) : true), 'no service worker registered');
  ok(await p.evaluate(() => !!(window.CSS && CSS.highlights)), 'browser has the highlight API');
  ok(await p.evaluate(() => getComputedStyle(document.querySelector('.rv-bar')).position === 'fixed' && parseInt(getComputedStyle(document.documentElement).getPropertyValue('--rv-bar-h')) > 30), 'bar fixed and its height reserved');

  /* ---------- select + key 1 ---------- */
  const PH1 = 'a handful of ready-made chunks';
  await selectKey(p, PH1, 1);
  await p.waitForFunction(() => CSS.highlights.size >= 1);
  ok(await p.evaluate(() => __t.hl()['rv-voice'] === 1), 'key 1: the mark is drawn (highlight set rv-voice has 1 range)');
  const m1 = await savedMark(x => x.quote === PH1);
  ok(!!m1, 'key 1: mark saved to disk');
  if (m1) {
    const need = ['id', 'type', 'made', 'edited', 'how', 'route', 'pageTitle', 'unit', 'unitTitle', 'part', 'itemId', 'itemTitle', 'level', 'region', 'kind', 'heading', 'quote', 'raw', 'before', 'after', 'block', 'prevBlock', 'extent', 'path'];
    ok(need.every(k => m1[k] !== undefined && m1[k] !== ''), 'every stored field filled', need.filter(k => m1[k] === undefined || m1[k] === ''));
    ok(m1.type === 'voice' && m1.how === 'text' && m1.extent === 'phrase' && m1.region === 'page' && /^(p|intro)$/.test(m1.kind) && m1.part === 'lesson' && m1.level === 'A1' && m1.unit === 'a1-01' && m1.itemId === 'dlg-presentarse', 'fields have the right values', { type: m1.type, how: m1.how, extent: m1.extent, kind: m1.kind, part: m1.part, level: m1.level });
    ok(m1.itemTitle === 'Saying hello and introducing yourself' && m1.pageTitle === 'Saying hello and introducing yourself' && m1.unitTitle === 'Meet someone' && m1.heading === 'Explanation', 'titles and heading', [m1.itemTitle, m1.unitTitle, m1.heading]);
    ok(m1.block.includes(PH1) && m1.raw === PH1 && typeof m1.start === 'number' && m1.start > 0 && m1.before.length === 60 && m1.after.length === 60 && m1.nextBlock !== undefined, 'block, raw, start, 60 characters each side');
    ok(m1.vw === 1440 && m1.tabOpen === '' && m1.answersShown === false && /^#page/.test(m1.path) && Array.isArray(m1.why), 'vw, tabOpen, answersShown, path, why');
    const d = disk(); ok(d.lang === 'es' && d.rev >= 1 && d.saved > 0 && d.build && Array.isArray(d.marks) && d.pages && d.pages[LESSON] && d.pages[LESSON].opened >= 1 && d.pages[LESSON].blocks > 5 && d.pages[LESSON].words > 50, 'file header and pages entry', { rev: d.rev, build: d.build, page: d.pages[LESSON] });
  }
  ok((await status(p)) === 'Saved', 'bar says Saved', await status(p));
  ok(await p.locator('.rv-pal').isVisible(), 'editor opens after marking');
  /* reload redraws it */
  await p.keyboard.press('Escape'); await p.reload(); await p.waitForFunction(() => CSS.highlights.size >= 1, null, { timeout: 8000 }).catch(() => { });
  ok(await p.evaluate(() => __t.hl()['rv-voice'] === 1), 'reload: the mark is redrawn');

  /* ---------- select across two paragraphs ---------- */
  const two = await p.evaluate(() => { const ps = [...document.querySelectorAll('#page p')].filter(x => x.textContent.trim().length > 30); for (let i = 0; i < ps.length - 1; i++) { if (ps[i].nextElementSibling === ps[i + 1]) { const a = __t.text(ps[i]), b = __t.text(ps[i + 1]); const root = document.getElementById('page'); const T = __t.text(root); const ia = T.indexOf(a), ib = T.indexOf(b, ia + a.length); if (ia < 0 || ib < 0) continue; __t.at(root, ia + a.length - 14, ib + 12); return { a: a.slice(-14), b: b.slice(0, 12) }; } } return null; });
  ok(!!two, 'found two adjacent paragraphs'); await p.keyboard.press('4');
  const m2 = await savedMark(x => x.extent === 'blocks' && x.type === 'unclear');
  ok(!!m2 && m2.quote.includes(two.a.trim()) && m2.quote.includes(two.b.trim()) && m2.block.length > 0, 'two paragraphs: one mark, extent blocks', m2 && m2.quote);
  ok(await p.evaluate(() => __t.hl()['rv-unclear'] === 1), 'two paragraphs: drawn as one highlight');
  await p.keyboard.press('Escape');

  /* ---------- the same phrase twice ---------- */
  const twice = await p.evaluate(() => __t.twice()); ok(!!twice, 'page has a phrase that occurs twice', twice);
  const offs = await p.evaluate(ph => __t.occurrences(document.getElementById('page'), ph), twice);
  await selectKey(p, twice, 3, 1); await sleep(300);
  const m3 = await savedMark(x => x.type === 'place' && x.quote === twice); ok(!!m3 && m3.start === offs[1], 'second occurrence: stored start is the second one', [m3 && m3.start, offs]);
  await p.keyboard.press('Escape'); await p.reload(); await p.waitForFunction(() => __t.hl()['rv-place'] === 1, null, { timeout: 8000 }).catch(() => { });
  ok((await p.evaluate(() => __t.rangeOffset('place'))) === offs[1], 'second occurrence: after reload the highlight sits on the second one', await p.evaluate(() => __t.rangeOffset('place')));
  await p.evaluate(() => { const m = __review.state().marks.filter(x => x.type === 'place' && !x.deleted); return m.length; });

  /* ---------- block handle ---------- */
  const target = p.locator('#page p').filter({ hasText: 'You are at a café counter' }).first();
  await target.scrollIntoViewIfNeeded(); await target.hover(); await p.waitForSelector('.rv-handle:not([hidden])', { timeout: 3000 });
  ok(await p.locator('.rv-handle').isVisible(), 'block handle appears on hover'); ok((await p.locator('.rv-handle').getAttribute('title')) === 'Mark this block', 'handle on a paragraph marks a block');
  const hb = await p.locator('.rv-handle').boundingBox(), tb = await target.boundingBox(); ok(hb.x + hb.width <= tb.x + 2, 'handle sits at the left edge, outside the text', [hb, tb]);
  await p.locator('.rv-handle').click(); await p.waitForSelector('.rv-pal:not([hidden]) .rv-grid');
  ok(await p.evaluate(() => String(getSelection()).includes('café counter')), 'handle click selects the block');
  await p.locator('.rv-pal .rv-ty', { hasText: 'Confusing' }).click();
  const mb = await savedMark(x => x.how === 'block'); ok(!!mb && mb.extent === 'block' && mb.type === 'unclear' && mb.raw.startsWith('You are at a café counter') && /^(p|intro)$/.test(mb.kind), 'block mark stored', mb && [mb.how, mb.extent, mb.kind]);
  await p.keyboard.press('Escape');
  /* heading section */
  const h2 = p.locator('#page h2').filter({ hasText: 'The conversation' }).first(); await h2.scrollIntoViewIfNeeded(); await h2.hover(); await p.waitForSelector('.rv-handle:not([hidden])');
  ok((await p.locator('.rv-handle').getAttribute('title')) === 'Mark this whole section', 'handle on a heading takes the whole section'); await p.locator('.rv-handle').click();
  await p.locator('.rv-pal .rv-ty', { hasText: 'Needs more' }).click(); const ms = await savedMark(x => x.how === 'section');
  ok(!!ms && ms.type === 'missing' && ms.extent === 'blocks' && ms.raw.startsWith('The conversation') && ms.raw.length > 60 && !/Practice/.test(ms.raw.slice(0, 40)), 'section mark covers heading to next heading', ms && ms.raw.slice(0, 80));
  const nextH = await p.evaluate(() => { const hs = [...document.querySelectorAll('#page h2')]; const i = hs.findIndex(h => h.textContent.trim() === 'The conversation'); return hs[i + 1] ? hs[i + 1].textContent.trim() : ''; });
  ok(!nextH || !ms.raw.includes(nextH), 'section stops before the next heading', nextH); await p.keyboard.press('Escape');

  /* ---------- Option click ---------- */
  const hash0 = await p.evaluate(() => location.hash); const before = (disk().marks || []).length;
  await p.locator('#rail .nav a', { hasText: 'Grammar' }).click({ modifiers: ['Alt'] }); await sleep(300);
  ok((await p.evaluate(() => location.hash)) === hash0, 'Option click on a rail link does not navigate'); ok(await p.locator('.rv-pal').isVisible(), 'Option click opens the palette'); await p.locator('.rv-pal .rv-ty', { hasText: 'Mistake' }).click();
  const mr = await savedMark(x => x.how === 'element' && x.region === 'rail'); ok(!!mr && /Grammar/.test(mr.quote) && mr.type === 'wrong', 'rail link element mark', mr && mr.quote); await p.keyboard.press('Escape');
  await p.evaluate(() => window.scrollTo(0, 99999)); await sleep(200);
  const hasSet = await p.locator('#page .set').count(); ok(hasSet > 0, 'lesson has exercise sets');
  const errsBefore = await p.evaluate(() => localStorage.getItem('desk.es.errs')); const fbBefore = await p.locator('#page .set .fb').count();
  const checkBtn = p.locator('#page .set button', { hasText: /^Check/ }).first(); await checkBtn.scrollIntoViewIfNeeded(); await checkBtn.click({ modifiers: ['Alt'] }); await sleep(300);
  ok((await p.locator('#page .set .fb').count()) === fbBefore && (await p.evaluate(() => localStorage.getItem('desk.es.errs'))) === errsBefore, 'Option click on a button does not run the button');
  await p.locator('.rv-pal .rv-ty', { hasText: 'Needs more' }).click(); const mbt = await savedMark(x => x.how === 'element' && x.kind === 'button'); ok(!!mbt && /Check/.test(mbt.quote), 'button element mark', mbt && [mbt.kind, mbt.quote]); await p.keyboard.press('Escape');
  await p.locator('#rail .nav a', { hasText: 'Grammar' }).click(); await sleep(400); ok((await p.evaluate(() => location.hash)) === '#/grammar', 'plain click on the same rail link still navigates');
  await p.evaluate(h => { location.hash = h; }, LESSON); await sleep(800);

  /* ---------- whole page mark ---------- */
  await p.locator('.rv-bar .rv-b', { hasText: 'This page' }).click(); await p.waitForSelector('.rv-pal:not([hidden])'); await p.locator('.rv-pal .rv-ty', { hasText: 'Good' }).click();
  const mp = await savedMark(x => x.how === 'page'); ok(!!mp && mp.type === 'good' && mp.extent === 'page' && mp.route === LESSON && mp.raw === '' && mp.pageTitle, 'whole page mark', mp); await p.keyboard.press('Escape');

  /* ---------- pen ---------- */
  await p.locator('.rv-bar .rv-ty', { hasText: 'Mistake' }).click(); ok(await p.evaluate(() => document.body.classList.contains('rv-penning')), 'pen: held');
  const n0 = liveDisk().length; await p.evaluate(() => __t.selectNth('Me llamo Laura', 0)); await sleep(500);
  ok(!(await p.locator('.rv-pal').isVisible()), 'pen: no palette'); const mpen = await savedMark(x => x.type === 'wrong' && x.how === 'text' && x.quote === 'Me llamo Laura'); ok(!!mpen && liveDisk().length === n0 + 1, 'pen: selection marked at once', mpen && mpen.quote);
  await p.evaluate(() => __t.selectNth('Mucho gusto', 0)); await savedMark(x => x.type === 'wrong' && x.quote === 'Mucho gusto'); ok(liveDisk().length === n0 + 2, 'pen: the next selection is marked too', [n0, liveDisk().length]);
  await p.keyboard.press('Escape'); ok(await p.evaluate(() => !document.body.classList.contains('rv-penning')), 'pen: Esc puts it down');

  /* ---------- undo ---------- */
  const nU = liveDisk().length; await selectKey(p, 'Learn each chunk whole', 6); await savedMark(x => x.quote === 'Learn each chunk whole'); await p.keyboard.press('Escape');
  ok(liveDisk().length === nU + 1, 'undo: mark made'); await p.keyboard.press('Control+z'); const dU = await waitDisk(d => d.marks.some(x => x.quote === 'Learn each chunk whole' && x.deleted));
  ok(liveDisk().length === nU && dU.marks.some(x => x.quote === 'Learn each chunk whole' && x.deleted), 'undo: Ctrl+Z removes it and keeps a tombstone');

  /* ---------- chips, note, better ---------- */
  await selectKey(p, 'do not take it apart yet', 1); await p.waitForSelector('.rv-pal .rv-chips');
  await p.locator('.rv-pal .rv-chip', { hasText: 'Stiff' }).click(); await p.locator('.rv-pal .rv-chip', { hasText: 'Wordy' }).click();
  await p.locator('.rv-pal label', { hasText: 'Note' }).locator('textarea').fill('Too heavy for the first minute'); await p.locator('.rv-pal label', { hasText: 'How I would say it' }).locator('textarea').fill('Sin desarmarla todavía');
  const mc = await waitDisk(d => d.marks.some(x => x.quote === 'do not take it apart yet' && x.better && x.note && x.why.length === 2)); const mcm = mc.marks.find(x => x.quote === 'do not take it apart yet');
  ok(mcm && mcm.why.includes('Stiff') && mcm.why.includes('Wordy') && mcm.note === 'Too heavy for the first minute' && mcm.better === 'Sin desarmarla todavía', 'chips, note and better saved', mcm);
  await p.locator('.rv-pal .rv-chip', { hasText: 'Stiff' }).click(); const mc2 = await waitDisk(d => d.marks.find(x => x.quote === 'do not take it apart yet').why.length === 1); ok(mc2.marks.find(x => x.quote === 'do not take it apart yet').why.join() === 'Wordy', 'a chip toggles off');
  await p.keyboard.press('Escape'); ok(!(await p.locator('.rv-pal').isVisible()), 'Esc closes the editor'); ok(disk().marks.find(x => x.quote === 'do not take it apart yet').note === 'Too heavy for the first minute', 'Esc keeps what was typed');
  /* click on a mark opens its editor */
  const rect = await p.evaluate(() => { const m = __review.state().marks.find(x => x.quote === 'do not take it apart yet' && !x.deleted); const r = m._r.getClientRects()[0]; return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; });
  await p.mouse.click(rect.x, rect.y); await sleep(200); ok(await p.locator('.rv-pal textarea').first().inputValue() === 'Too heavy for the first minute', 'clicking a mark opens its editor'); await p.keyboard.press('Escape');

  /* ---------- plain click on a word and digits in a field ---------- */
  await p.evaluate(() => window.scrollTo(0, 0)); const dockBefore = await p.locator('#dock').innerHTML(); const mkN = liveDisk().length; const w = p.locator('#page .tx .w').filter({ hasText: /^[a-záéíóúñ]{4,}$/i }).last(); await w.scrollIntoViewIfNeeded(); const wt = (await w.innerText()).trim(); await w.click(); await sleep(500);
  ok((await p.locator('#dock').innerHTML()) !== dockBefore && (await p.locator('#dock').innerText()).toLowerCase().includes(wt.toLowerCase()), 'plain click on a word still opens the look-up', wt); ok(!(await p.locator('.rv-pal').isVisible()) && liveDisk().length === mkN, 'plain click makes no mark and no palette');
  const field = p.locator('#page .set input.field').first(); await field.scrollIntoViewIfNeeded(); await field.click(); await p.keyboard.type('1234567'); await sleep(500);
  ok((await field.inputValue()) === '1234567' && liveDisk().length === mkN && !(await p.locator('.rv-pal').isVisible()), 'digits typed in an exercise field make no mark', await field.inputValue());

  /* ---------- exercise feedback: mark inside it, come back after reopening ---------- */
  await field.fill(''); const set0 = p.locator('#page .set').nth(0); await set0.locator('button', { hasText: /^Check/ }).first().click(); await sleep(400);
  const fbText = await p.evaluate(() => { const f = document.querySelector('#page .set .fb'); return f ? f.textContent.trim() : ''; }); ok(fbText.length > 8, 'check shows feedback', fbText);
  const fbPhrase = fbText.split(/\s+/).slice(0, 3).join(' '); const fbIdx = await p.evaluate(() => [...document.querySelectorAll('#page .set .fb')].findIndex(f => f.textContent.trim().length > 8));
  await p.evaluate(([ph, i]) => __t.selectIn('#page .set .fb', ph, 0, i), [fbPhrase, fbIdx]); await p.keyboard.press('5'); const mfb = await savedMark(x => x.kind === 'fb'); ok(!!mfb && /fb|ex|q/.test(mfb.kind) && mfb.quote === fbPhrase, 'mark inside feedback stored', mfb && [mfb.kind, mfb.quote]); await p.keyboard.press('Escape');
  await p.reload(); await p.waitForFunction(() => document.querySelector('#page .set'), null, { timeout: 8000 }); await sleep(900);
  let fbShown = await p.evaluate(() => { const m = __review.state().marks.find(x => x.kind === 'fb' && !x.deleted); return m && m._st; });
  if (fbShown !== 'shown') { await p.locator('#page .set').nth(0).locator('button', { hasText: /^Check/ }).first().click().catch(() => { }); await sleep(500); fbShown = await p.evaluate(() => { const m = __review.state().marks.find(x => x.kind === 'fb' && !x.deleted); return m && m._st; }); }
  ok(fbShown === 'shown', 'feedback mark is drawn again when the feedback is back', fbShown);

  /* ---------- Show answers here on a lesson ---------- */
  await p.evaluate(h => { location.hash = '#/ch/a1-01/lesson/presente'; }); await p.waitForSelector('#page .tabset', { timeout: 8000 }); await sleep(600);
  const hiddenBefore = await p.locator('#page .tabpanel[hidden]').count(); const fb0 = await p.locator('#page .set .fb').count(); const ins0 = await p.locator('#page .set ins').count();
  ok(hiddenBefore >= 1, 'lesson has a closed tab panel', hiddenBefore);
  await p.locator('.rv-bar .rv-b', { hasText: 'Show answers here' }).click(); await sleep(900);
  ok((await p.locator('#page .tabpanel[hidden]').count()) === 0, 'Show answers: all tab panels open under each other');
  const fb1 = await p.locator('#page .set .fb').count(), ins1 = await p.locator('#page .set ins').count(), rev1 = await p.locator('#page .set [class*=good], #page .set .opt.good').count();
  ok(fb1 > fb0 || ins1 > ins0 || rev1 > 0, 'Show answers: exercises checked and answers shown', { fb0, fb1, ins0, ins1, rev1 });
  ok((await p.locator('.rv-bar .rv-b', { hasText: 'Answers shown here' }).getAttribute('aria-pressed')) === 'true', 'Show answers: button is pressed');
  /* mark inside the second tab panel */
  const tabLabel = await p.evaluate(() => [...document.querySelectorAll('#page .tabset [role=tab]')][1].textContent.trim());
  const sel = await p.evaluate(() => { const ps = document.querySelectorAll('#page .tabset .tabpanel'); return __t.selectIn('#page .tabset .tabpanel', 'estoy', 0, 1); }); ok(sel === 'ok', 'selected text in the second tab panel', sel); await p.keyboard.press('5');
  const mt = await savedMark(x => x.tabOpen === tabLabel); ok(!!mt && /^(td|word)$/.test(mt.kind) && mt.quote === 'estoy' && mt.answersShown === true, 'tab panel mark: tabOpen, kind, answersShown', mt && [mt.tabOpen, mt.kind, mt.answersShown]); await p.keyboard.press('Escape');
  await p.locator('.rv-bar .rv-b', { hasText: 'Answers shown here' }).click(); await sleep(600);
  ok((await p.locator('#page .tabpanel[hidden]').count()) >= 1, 'Show answers off: the tabs close again');
  ok(await p.evaluate(() => { const m = __review.state().marks.find(x => x.tabOpen && !x.deleted); return m._st === 'hidden'; }), 'closed tab: mark is "not showing at the moment"');
  await p.evaluate(() => [...document.querySelectorAll('#page .tabset [role=tab]')][1].click()); await sleep(400);
  ok(await p.evaluate(() => __review.state().marks.find(x => x.tabOpen && !x.deleted)._st === 'shown' && __t.hl()['rv-wrong'] >= 1), 'opening the tab brings the mark back');
  await p.reload(); await p.waitForSelector('#page .tabset'); await sleep(800); ok(await p.evaluate(() => __review.state().marks.find(x => x.tabOpen && !x.deleted)._st === 'hidden'), 'after reload the tab is closed: mark waits');
  await p.evaluate(() => [...document.querySelectorAll('#page .tabset [role=tab]')][1].click()); await sleep(400); ok(await p.evaluate(() => __review.state().marks.find(x => x.tabOpen && !x.deleted)._st === 'shown'), 'after reload and reopening the tab it is drawn again');

  /* ---------- panel: four tabs ---------- */
  await p.locator('.rv-bar .rv-b', { hasText: /^Marks/ }).click(); await p.waitForSelector('.rv-panel:not([hidden])');
  ok(JSON.stringify(await p.locator('.rv-ptabs [role=tab]').allInnerTexts()) === JSON.stringify(['This page', 'All marks', 'Where to read', 'I’m finished']), 'panel has the four tabs');
  await p.locator('.rv-ptabs [role=tab]', { hasText: 'All marks' }).click(); const cnt = await p.locator('.rv-item').count(); ok(cnt === liveDisk().length, 'All marks lists every live mark', [cnt, liveDisk().length]);
  await p.locator('.rv-filter button', { hasText: 'Mistake' }).click(); ok((await p.locator('.rv-item').count()) === liveDisk().filter(x => x.type === 'wrong').length, 'All marks: filter by type');
  await p.locator('.rv-filter button', { hasText: 'Mistake' }).click(); await p.locator('.rv-panel input[type=search]').fill('estoy'); ok((await p.locator('.rv-item').count()) === 1, 'All marks: text search');
  await p.locator('.rv-panel input[type=search]').fill('');
  await p.locator('.rv-item', { hasText: 'Me llamo Laura' }).click(); await p.waitForFunction(h => location.hash === h, LESSON, { timeout: 6000 }); await sleep(900);
  ok(await p.evaluate(() => { const m = __review.state().marks.find(x => x.quote === 'Me llamo Laura' && !x.deleted); const r = m._r.getBoundingClientRect(); return r.top > 0 && r.bottom < innerHeight; }) && await p.locator('.rv-pal').isVisible(), 'clicking a mark goes to its page, scrolls to it and opens it'); await p.keyboard.press('Escape');
  await p.locator('.rv-ptabs [role=tab]', { hasText: 'Where to read' }).click(); await p.waitForFunction(() => document.querySelectorAll('.rv-read').length > 15, null, { timeout: 8000 }); await sleep(300);
  const reads = await p.evaluate(() => [...document.querySelectorAll('.rv-read')].map(b => ({ t: b.innerText.replace(/\n/g, ' | '), lvl: (b.querySelector('.rv-lvl') || {}).textContent || '' }))); const heads = await p.locator('.rv-pbody h3').allInnerTexts();
  ok(/need to read everything/.test(await p.locator('.rv-pbody').innerText()) && /counts as fine/.test(await p.locator('.rv-pbody').innerText()), 'Where to read: the two sentences');
  ok(reads.length >= 25 && reads.length <= 36, 'Where to read: sample size', reads.length); ok(['A1', 'A2', 'B1', 'B2', 'C1'].every(l => reads.filter(r => r.lvl === l).length >= 2), 'Where to read: two or more for every level', reads.map(r => r.lvl).join());
  ok(reads.some(r => /^Home/.test(r.t)) && reads.some(r => /^Lessons/.test(r.t)) && reads.some(r => /My work/.test(r.t)) && reads.some(r => /Settings/.test(r.t)) && reads.some(r => /unit page/i.test(r.t)), 'Where to read: Home, Lessons, a unit, My work, Settings');
  ok(['Story', 'Reading text', 'Listening', 'Translation', 'Writing', 'Conversation', 'Unit test'].every(k => reads.some(r => r.t.includes('| ' + k + ':'))), 'Where to read: one of each kind of step', reads.map(r => r.t.slice(0, 24)));
  ok(reads.filter(r => /\(/.test(r.t) && !/^Home/.test(r.t) && /Verb|tense|Grammar|Sentence|Word|Noun|Mood|Connect|\(/.test(r.t)).length >= 6, 'Where to read: six grammar pages'); ok(heads.includes('Grammar pages'), 'Where to read: grammar group present', heads);
  await p.locator('.rv-read').first().click(); await p.waitForFunction(() => location.hash === '#/', null, { timeout: 4000 }); await sleep(500);
  await p.locator('.rv-ptabs [role=tab]', { hasText: 'Where to read' }).click(); ok(/opened/.test(await p.locator('.rv-read').first().innerText()), 'Where to read: shows that Home was opened', await p.locator('.rv-read').first().innerText());
  await p.locator('.rv-ptabs [role=tab]', { hasText: 'This page' }).click(); ok(/Home|Fluidez|Spanish|Welcome|Learn|Today|Next/i.test(await p.locator('.rv-pbody h3').first().innerText()) && /Opened \d+ time/.test(await p.locator('.rv-pbody').innerText()), 'This page tab: title and what was read', await p.locator('.rv-pbody h3').first().innerText());

  /* ---------- finished flag ---------- */
  await p.locator('.rv-ptabs [role=tab]', { hasText: 'finished' }).click(); await p.locator('.rv-pbody textarea').fill('The whole thing is a little formal.');
  await p.locator('.rv-pbody button', { hasText: /^I.m finished$/ }).click(); const df = await waitDisk(d => d.finished > 0 && d.general);
  ok(df.finished > 0 && df.general === 'The whole thing is a little formal.', 'finished flag and general note saved', [df.finished, df.general]); ok(/Saved\. Tell Claude you.re done\./.test(await p.locator('.rv-pbody').innerText()), 'finished: says what to do next');
  await p.locator('.rv-pbody button', { hasText: 'Reopen' }).click(); const dr = await waitDisk(d => d.finished === 0); ok(dr.finished === 0, 'finished can be reopened');
  const dl = p.waitForEvent('download'); await p.locator('.rv-pbody button', { hasText: 'Download a copy' }).click(); const dd = await dl; ok(/^review-es-\d{4}-\d\d-\d\d\.json$/.test(dd.suggestedFilename()), 'download a copy', dd.suggestedFilename());
  await p.locator('.rv-pbody button', { hasText: /^I.m finished$/ }).click(); await waitDisk(d => d.finished > 0);
  await p.locator('.rv-x').click(); ok(!(await p.locator('.rv-panel').isVisible()), 'panel closes');
  ok(p.errs.length === 0, 'no page errors in the main session', p.errs);

  /* ---------- more marks for the report: grammar paragraph, exercise question, home string ---------- */
  await p.evaluate(() => { location.hash = '#/grammar'; }); await p.waitForFunction(() => document.querySelector('#page a[href^="#/grammar/"]'), null, { timeout: 8000 });
  const gid = await p.evaluate(() => { const ids = [...document.querySelectorAll('#page a[href^="#/grammar/"]')].map(a => a.getAttribute('href')); return ids[Math.min(ids.length - 1, 4)]; });
  await p.evaluate(h => { location.hash = h; }, gid); await p.waitForSelector('#page p', { timeout: 8000 }); await sleep(600);
  const gph = await p.evaluate(() => { const els = [...document.querySelectorAll('#page p')].filter(e => e.querySelectorAll('.w,.tx,i,b,em,strong,a').length === 0 && __t.text(e).length > 70); const e = els[0]; if (!e) return ''; return __t.text(e).split(/\s+/).slice(2, 9).join(' '); });
  ok(!!gph, 'grammar page paragraph found', gph); await selectKey(p, gph, 2); const mg = await savedMark(x => x.quote === gph); ok(!!mg && mg.route === gid && mg.part === 'grammar' && mg.itemId.length > 0, 'grammar mark stored', mg && [mg.route, mg.part, mg.itemId, mg.level]); await p.keyboard.press('Escape');
  await p.evaluate(h => { location.hash = h; }, LESSON); await sleep(800); await p.evaluate(() => window.scrollTo(0, 99999)); await sleep(200);
  const qph = await p.evaluate(() => { for (const li of document.querySelectorAll('#page .set li')) { const q = li.querySelector('.q') || li; for (const n of __t.nodes(q)) { if (n.parentElement.closest('.fb')) continue; const t = n.data.replace(/\s+/g, ' ').trim(); if (/^[A-Za-z¿¡][^_]{14,}$/.test(t) && !/___/.test(t)) return t.split(' ').slice(0, 5).join(' '); } } return ''; });
  ok(!!qph, 'exercise question text found', qph); await p.evaluate(ph => __t.selectIn('#page .set', ph, 0, 0), qph).catch(() => { });
  let qsel = await p.evaluate(ph => { const sets = [...document.querySelectorAll('#page .set')]; for (let i = 0; i < sets.length; i++) { if (__t.text(sets[i]).includes(ph)) return __t.selectIn('#page .set', ph, 0, i); } return 'none'; }, qph); ok(qsel === 'ok', 'selected the exercise question text', qsel); await p.keyboard.press('4');
  const mq = await savedMark(x => x.quote === qph); ok(!!mq && /q|li|text|other/.test(mq.kind), 'exercise question mark', mq && [mq.kind, mq.quote]); await p.keyboard.press('Escape');
  await p.evaluate(() => { location.hash = '#/'; }); await sleep(900);
  const homeJs = fs.readFileSync(R + '/desk/core/home.js', 'utf8'); const cands = await p.evaluate(() => __t.nodes(document.getElementById('page')).map(n => n.data.replace(/\s+/g, ' ').trim()).filter(t => t.length >= 18 && !/['"\\]/.test(t)));
  const hs = cands.find(t => homeJs.includes(t)); ok(!!hs, 'home page string that lives in desk/core/home.js', cands.slice(0, 6)); await selectKey(p, hs.slice(0, 40).trim(), 3); const mh = await savedMark(x => x.route === '#/' && x.how === 'text'); ok(!!mh && mh.part === 'home', 'home mark stored', mh && [mh.route, mh.part]); await p.keyboard.press('Escape');
  const homeQuote = mh && mh.quote;
  await p.close();

  /* ---------- 409 merge with two tabs ---------- */
  { const cA = await browser.newContext({ viewport: { width: 1280, height: 800 }, serviceWorkers: 'block' }), cB = await browser.newContext({ viewport: { width: 1280, height: 800 }, serviceWorkers: 'block' });
    const B = await open(cB, LESSON), A = await open(cA, LESSON);
    const revB0 = disk().rev; await selectKey(A, 'ready-made chunks gets you through', 1); const mA = await savedMark(x => x.quote === 'ready-made chunks gets you through'); ok(!!mA, 'two tabs: tab A saved');
    await B.keyboard.press('Escape'); await selectKey(B, 'in Bogotá and someone you have never met', 6); await waitDisk(d => d.marks.some(x => x.quote === 'in Bogotá and someone you have never met')); await sleep(800);
    const dm = disk(); ok(dm.marks.some(x => x.quote === 'ready-made chunks gets you through') && dm.marks.some(x => x.quote === 'in Bogotá and someone you have never met'), 'two tabs: both marks on disk after the 409', dm.marks.length);
    ok(dm.rev >= revB0 + 2, 'two tabs: revision moved by both saves', [revB0, dm.rev]); ok(await B.evaluate(() => __review.state().marks.some(x => x.quote === 'ready-made chunks gets you through')) && (await status(B)) === 'Saved', 'two tabs: tab B merged A\u2019s mark and shows Saved', await status(B));
    ok(await B.evaluate(() => __t.hl()['rv-voice'] >= 2), 'two tabs: tab B draws the merged marks');
    /* deletion is kept as a tombstone through a merge */
    await A.keyboard.press('Escape'); await A.keyboard.press('Control+z'); const dt = await waitDisk(d => d.marks.some(x => x.quote === 'ready-made chunks gets you through' && x.deleted));
    ok(!!dt.marks.find(x => x.quote === 'ready-made chunks gets you through' && x.deleted), 'two tabs: a deletion is saved as a tombstone');
    ok(A.errs.length === 0 && B.errs.length === 0, 'two tabs: no page errors', [...A.errs, ...B.errs]); await cA.close(); await cB.close(); }

  /* ---------- server away, then back ---------- */
  { const c = await browser.newContext({ viewport: { width: 1280, height: 800 }, serviceWorkers: 'block' }); const P = await open(c, LESSON); const nBefore = liveDisk().length;
    await stopServer(); await selectKey(P, 'Mucho gusto', 2); await sleep(1500);
    ok((await status(P)).startsWith('Not saved: is the review window still running?'), 'server away: the bar says it is not saved', await status(P));
    ok(await P.evaluate(() => JSON.parse(localStorage.getItem('review.es')).S.marks.some(x => x.type === 'cut' && x.quote === 'Mucho gusto')), 'server away: kept in the browser copy');
    await P.keyboard.press('Escape'); await selectKey(P, 'Hola, buenos días', 7); await sleep(500); await P.keyboard.press('Escape');
    await startServer(); await P.waitForFunction(() => document.querySelector('.rv-status').textContent === 'Saved', null, { timeout: 20000 }).catch(() => { });
    const dback = disk(); ok((await status(P)) === 'Saved', 'server back: Saved again', await status(P));
    ok(dback.marks.some(x => x.type === 'cut' && x.quote === 'Mucho gusto') && dback.marks.some(x => x.type === 'good' && x.quote === 'Hola, buenos días'), 'server back: both marks made while away reached the disk');
    ok(liveDisk().length >= nBefore + 2, 'server back: nothing lost', [nBefore, liveDisk().length]);
    await P.reload(); await sleep(1000); ok(await P.evaluate(() => __t.hl()['rv-cut'] >= 1), 'after the outage a reload still draws them'); ok(P.errs.length === 0, 'server away: no page errors', P.errs); await c.close(); }

  /* ---------- server rules ---------- */
  { const host = { host: '127.0.0.1:' + PORT }; const body = JSON.stringify({ lang: 'ga', rev: 1, marks: [], pages: {} });
    for (const line of ['GET /../../../../etc/passwd', 'GET /%2e%2e/%2e%2e/%2e%2e/etc/passwd', 'GET /desk/..%2f..%2f..%2f..%2fetc/passwd', 'GET /desk/es/..%2f..%2f..%2f..%2f..%2fetc/hosts']) {
      const r = await rawSocket(line); ok(!/ 200 /.test(r.split('\r\n')[0]) && !/root:|localhost/.test(r), 'path escape refused: ' + line, r.split('\r\n')[0]); }
    ok((await raw('GET', '/review/es/marks.json', host)).status === 403, 'the marks folder is not served as a file'); ok((await raw('GET', '/.git/config', host)).status === 403, '.git is not served');
    const o1 = await raw('PUT', '/__review/ga', { ...host, origin: 'http://evil.example', 'content-type': 'application/json' }, body); ok(o1.status === 403, 'PUT with a foreign Origin refused', o1.status);
    const o2 = await raw('PUT', '/__review/ga', { host: 'evil.example', origin: 'http://evil.example', 'content-type': 'application/json' }, body); ok(o2.status === 403, 'PUT with a foreign Host refused', o2.status);
    const o3 = await raw('PUT', '/__review/ga', { ...host, 'content-type': 'application/json' }, body); ok(o3.status === 403, 'PUT with no Origin refused', o3.status);
    ok(!fs.existsSync(path.join(DIR, 'ga', 'marks.json')), 'refused writes left nothing on disk');
    const good = { ...host, origin: 'http://127.0.0.1:' + PORT, 'content-type': 'application/json' };
    const o4 = await raw('PUT', '/__review/ga', good, body.replace('"rev":1', '"rev":5')); ok(o4.status === 409, 'wrong revision gets 409 with the saved set', o4.status);
    const o5 = await raw('PUT', '/__review/ga', good, 'not json'); ok(o5.status === 400, 'invalid JSON refused', o5.status);
    const o6 = await raw('PUT', '/__review/xx', good, body); ok(o6.status === 404, 'unknown language refused', o6.status);
    const o7 = await raw('PUT', '/__review/ga', good, body); ok(o7.status === 200 && fs.existsSync(path.join(DIR, 'ga', 'marks.json')), 'the right PUT works', o7.status);
    const o8 = await raw('PUT', '/__review/ga', good, JSON.stringify({ lang: 'ga', rev: 2, marks: [], pages: {} })); ok(o8.status === 200, 'next revision accepted'); ok(fs.readdirSync(path.join(DIR, 'ga')).some(f => /^marks-\d{4}-\d\d-\d\d\.json$/.test(f)), 'a daily copy is kept');
    const big = await raw('PUT', '/__review/ga', good, '{"marks":[],"x":"' + 'a'.repeat(21 * 1024 * 1024) + '"}'); ok(big.status === 413 || big.status === 0, 'over 20 MB refused', big.status); ok((await raw('GET', '/__review/es', host)).status === 200, 'server still answers after the oversize body');
    const audio = fs.readdirSync(R + '/desk/es/audio').find(f => /\.(mp3|bin)$/.test(f)); const af = '/desk/es/audio/' + audio; const rg = await raw('GET', af, { ...host, range: 'bytes=0-99' });
    ok(rg.status === 206 && rg.headers['content-range'] && /^bytes 0-99\//.test(rg.headers['content-range']) && rg.body.length === 100 && rg.headers['accept-ranges'] === 'bytes', 'audio Range returns 206 with 100 bytes', [rg.status, rg.headers['content-range'], rg.body.length]);
    const rg2 = await raw('GET', af, { ...host, range: 'bytes=-50' }); ok(rg2.status === 206 && rg2.body.length === 50, 'suffix Range works', [rg2.status, rg2.body.length]);
    const rg3 = await raw('GET', af, { ...host, range: 'bytes=999999999-' }); ok(rg3.status === 416, 'Range beyond the end gives 416', rg3.status);
    ok((await raw('GET', af, host)).headers['accept-ranges'] === 'bytes', 'audio served with accept-ranges'); }

  /* ---------- 60 varied routes with review injected ---------- */
  { const c = await browser.newContext({ viewport: { width: 1440, height: 900 }, serviceWorkers: 'block' }); const P = await open(c, '', { wait: 300 }); const errs = [];
    P.on('response', r => { if (r.status() >= 400 && !/favicon/.test(r.url())) errs.push(r.status() + ' ' + r.url()); });
    const routes = await P.evaluate(async () => { const out = ['#/', '#/lessons', '#/grammar', '#/verbs', '#/reading', '#/mywork', '#/mywork/words', '#/mywork/notes', '#/mywork/mistakes', '#/settings', '#/phone']; (Desk.rooms || []).slice(0, 3).forEach(r => out.push('#/practice/' + r.id)); out.push('#/practice'); await Desk.script('data/grammar.js').catch(() => { }); const g = []; ((window.DESK_GRAMMAR || { groups: [] }).groups).forEach(gr => gr.pages.forEach(pg => g.push('#/grammar/' + pg.id))); for (let i = 0; i < g.length; i += Math.max(1, Math.floor(g.length / 12))) out.push(g[i]); const chs = Desk.course().chapters; const pick = chs.filter((c, i) => i % Math.max(1, Math.floor(chs.length / 14)) === 0).slice(0, 15); for (const c of pick) { if (c.library) { out.push('#/ch/' + c.id + '/texts'); continue; } out.push('#/ch/' + c.id); const ch = await Desk.loadChapter(c.id); const kinds = {}; Desk.PARTS.forEach(pt => { const it = Desk.items(ch, pt[0]); if (it.length) out.push('#/ch/' + c.id + '/' + pt[0] + '/' + encodeURIComponent(it[Math.floor(it.length / 2)].id)); }); } return out; });
    const use = routes.filter((r, i) => routes.indexOf(r) === i).slice(0, 70); let bad = 0, marks = 0;
    for (const r of use) { await P.evaluate(h => { location.hash = h; }, r); await sleep(/practice|verbs/.test(r) ? 450 : 160); const st = await P.evaluate(() => ({ rv: !!document.getElementById('rv'), bar: !!document.querySelector('.rv-bar'), txt: document.getElementById('page').innerText.length, hl: window.__review && 1 })); if (!st.rv || !st.bar || !st.hl) { bad++; errs.push('review missing on ' + r); } }
    /* mark on a few of the odd ones as well: reading text, verbs, mywork, settings */
    for (const r of use.filter((x, i) => i % 9 === 0)) { await P.evaluate(h => { location.hash = h; }, r); await sleep(350); const ph = await P.evaluate(() => { const e = [...document.querySelectorAll('#page p, #page li, #page h2, #page td')].find(x => x.textContent.trim().split(/\s+/).length >= 4 && !x.querySelector('input')); return e ? __t.text(e).trim().split(/\s+/).slice(0, 3).join(' ') : ''; }); if (!ph) continue; const s = await P.evaluate(p0 => __t.selectNth(p0, 0), ph); if (s === 'ok') { await P.keyboard.press('2'); marks++; await P.keyboard.press('Escape'); } }
    await sleep(500); ok(bad === 0 && P.errs.length === 0 && errs.length === 0, 'routes with review injected: no page errors, no failed requests', { routes: use.length, errs: [...P.errs, ...errs].slice(0, 8) }); console.log('  visited', use.length, 'routes, marked on', marks);
    ok(use.length >= 55, 'visited about 60 routes', use.length); await c.close(); }

  /* ---------- report.js ---------- */
  { await sleep(800); const rr = await new Promise(res => { const c = spawn('node', [R + '/tools/review/report.js', 'es'], { env: { ...process.env, REVIEW_DIR: DIR } }); let o = ''; c.stdout.on('data', d => o += d); c.stderr.on('data', d => o += d); c.on('close', code => res({ code, o })); }); ok(rr.code === 0, 'report.js runs', rr.o);
    const rep = fs.readFileSync(path.join(DIR, 'es', 'report.md'), 'utf8'); const sections = rep.split('\n#### ');
    const find = q => sections.find(s => s.includes(q)); const srcLine = s => (s.match(/- Source: ([^\n]+)/) || [])[1] || '';
    ok(/## Totals/.test(rep) && /Marks per 1,000 words read, by part/.test(rep) && /## Pages read/.test(rep) && /## Not found in the sources/.test(rep), 'report has totals, pages read, per 1,000 words, not-found list');
    const sl = find('a handful of ready-made chunks'); ok(sl && /\.(js|json):\d+/.test(srcLine(sl)), 'report finds the source line of a lesson paragraph', sl && srcLine(sl));
    const sg = find(mg && mg.quote); ok(sg && /\.(js|json):\d+/.test(srcLine(sg)) && /grammar/i.test(srcLine(sg)), 'report finds the source of a grammar page paragraph', sg && srcLine(sg));
    const sq = find(mq && mq.quote); ok(sq && /\.(js|json):\d+/.test(srcLine(sq)), 'report finds the source of an exercise question', sq && srcLine(sq));
    const sh = find(homeQuote); ok(sh && /desk\/core\/home\.js:\d+/.test(srcLine(sh)) && /app code/.test(srcLine(sh)), 'report finds a home page string in desk/core/home.js', sh && srcLine(sh));
    ok(/## Found in desk\/core code\n\n- .*desk\/core\/home\.js:\d+/.test(rep), 'core strings are listed under their own heading');
    ok(sl && /\u00ab[^\n]*\u00bb/.test(sl) && /Heading above: Explanation/.test(sl) && /Before it:/.test(sl), 'report shows the quote marked in its block, heading and neighbours');
    ok(!/undefined|NaN|\[object/.test(rep), 'report has no undefined or NaN');
    fs.copyFileSync(path.join(DIR, 'es', 'report.md'), path.join(SHOTS, 'report-sample.md')); }
} catch (e) { fail++; failures.push('TEST CRASH ' + (e && e.stack || e)); console.log('CRASH', e); }
await browser.close();

/* ---------- screenshots: a clean data folder, so the pictures show only what they should ---------- */
await stopServer();
const SDIR = fs.mkdtempSync(path.join(os.tmpdir(), 'review-shots-')); await startServer(SDIR);
const b2 = await chromium.launch();
try {
  for (const [vw, vh] of [[1440, 900], [1280, 720]]) {
    const c = await b2.newContext({ viewport: { width: vw, height: vh }, serviceWorkers: 'block' }); const p = await open(c, LESSON); const tag = vw + 'x' + vh;
    if (vw === 1440) { const list = [['a handful of ready-made chunks', 1, 'Stiff'], ['Learn each chunk whole', 4], ['Me llamo Laura', 7], ['Mucho gusto', 2], ['do not take it apart yet', 3], ['In English you would build each sentence word by word', 5], ['Hola, buenos días', 6]]; for (const [ph, k] of list) { const r = await p.evaluate(x => __t.selectNth(x, 0), ph); if (r === 'ok') { await p.keyboard.press(String(k)); await sleep(250); await p.keyboard.press('Escape'); } } await sleep(600); }
    else await sleep(500);
    await p.evaluate(() => window.scrollTo(0, 120)); await sleep(300); await p.screenshot({ path: path.join(SHOTS, `lesson-marks-${tag}.png`) });
    /* palette */
    await p.evaluate(() => { __t.selectNth('Hola, buenos días', 1); const r = getSelection().getRangeAt(0).getBoundingClientRect(); window.scrollBy(0, r.top - innerHeight * 0.35); getSelection().removeAllRanges(); }); await sleep(400); await p.evaluate(() => __t.selectNth('Hola, buenos días', 1));
    await sleep(600); await p.screenshot({ path: path.join(SHOTS, `palette-${tag}.png`) });
    /* editor */
    await p.keyboard.press('1'); await sleep(300); await p.locator('.rv-pal .rv-chip', { hasText: 'Sounds like AI' }).click().catch(() => { }); await p.locator('.rv-pal label', { hasText: 'Note' }).locator('textarea').fill('Nobody says this out loud.').catch(() => { }); await sleep(300); await p.screenshot({ path: path.join(SHOTS, `editor-${tag}.png`) }); await p.keyboard.press('Escape');
    /* panel, four tabs */
    await p.locator('.rv-bar .rv-b', { hasText: /^Marks/ }).click(); await sleep(400);
    for (const [name, label] of [['this-page', 'This page'], ['all-marks', 'All marks'], ['where-to-read', 'Where to read'], ['finished', 'finished']]) { await p.locator('.rv-ptabs [role=tab]', { hasText: label }).click(); await sleep(name === 'where-to-read' ? 1200 : 350); await p.screenshot({ path: path.join(SHOTS, `panel-${name}-${tag}.png`) }); }
    /* a block handle and the bar folded */
    await p.locator('.rv-x').click(); await sleep(200); const t = p.locator('#page p').filter({ hasText: 'You are at a café counter' }).first(); await t.hover(); await sleep(300); await p.screenshot({ path: path.join(SHOTS, `handle-${tag}.png`) });
    await c.close();
  }
} catch (e) { fail++; failures.push('SHOTS CRASH ' + (e && e.stack || e)); console.log(e); }
await b2.close(); await stopServer();
console.log(`\n${pass} passed, ${fail} failed`); failures.forEach(f => console.log(' - ' + f)); console.log('screenshots in ' + SHOTS); console.log('test data in ' + DIR);
process.exit(fail ? 1 : 0);
