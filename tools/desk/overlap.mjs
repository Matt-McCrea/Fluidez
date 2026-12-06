/* node tools/desk/overlap.mjs [langs...] [--vw=1440,1280] [--themes=light,dark] [--routes=substring] [--json=file]
   Collision check for the desk themes. One headless browser, run alone (nice node ...). For each desk, route, window size, theme and scroll position
   (top, middle, bottom) it reports any element of the theme art (plates, pictures, bands, rail features, the face's drawing, headpieces) that:
     - intersects visible text, a control, a heading, a card, the greeting slab, the top bar, the rail, the dock, or another art element;
     - has text of the page over it (the same test, said the other way);
     - has caption text cut off by the window edge or by a clipping box;
     - while sticky or fixed, covers content at some scroll position (the same intersection, measured in the window).
   A static piece is measured once over the whole page; a sticky or fixed one in the window at each scroll position.
   Exits 1 when anything is found, so it can be rerun as a check. */
import { createRequire } from 'module'; import http from 'http'; import fs from 'fs'; import path from 'path';
const R = path.resolve(new URL('../..', import.meta.url).pathname); const require = createRequire(R + '/app/package.json'); const { chromium } = require('playwright');
const T = { html: 'text/html', js: 'text/javascript', css: 'text/css', json: 'application/json', bin: 'application/octet-stream', png: 'image/png', svg: 'image/svg+xml', woff2: 'font/woff2', mp3: 'audio/mpeg' };
const srv = http.createServer((q, s) => { let f = path.join(R, decodeURIComponent(q.url.split('?')[0])); if (f.endsWith('/')) f += 'index.html'; fs.readFile(f, (e, b) => { if (e) { s.writeHead(404); s.end(); } else { s.writeHead(200, { 'content-type': T[f.split('.').pop()] || 'text/plain' }); s.end(b); } }); }).listen(0, '127.0.0.1');
await new Promise(r => srv.on('listening', r)); const U = 'http://127.0.0.1:' + srv.address().port + '/';
const args = process.argv.slice(2), opt = k => (args.find(a => a.startsWith('--' + k + '=')) || '').split('=')[1];
const langs = args.filter(a => !a.startsWith('--')).length ? args.filter(a => !a.startsWith('--')) : ['es', 'ga', 'fr', 'nl', 'ru', 'ar'];
const VW = (opt('vw') || '1440x900,1280x800,1180x800,1024x768,800x900').split(',').map(s => s.split('x').map(Number)), THEMES = (opt('themes') || 'light,dark').split(','), ONLY = opt('routes');

/* runs in the page. mode 'static': art that scrolls with the page, whole page measured; mode 'fixed': art that is fixed or sticky, measured in the window */
function inPage([mode, atEnd]) {
  const vw = innerWidth, vh = innerHeight, sx = scrollX, sy = scrollY, out = [];
  const vis = e => { try { return e.checkVisibility({ visibilityProperty: true, opacityProperty: true }); } catch (x) { return true; } };
  const cs = e => getComputedStyle(e);
  const desc = e => { const c = (e.className && e.className.baseVal === undefined ? String(e.className) : '').trim().split(/\s+/).slice(0, 2).join('.'); return (e.id ? '#' + e.id : e.tagName.toLowerCase() + (c ? '.' + c : '')); };
  const R = r => ({ l: r.left, t: r.top, r: r.right, b: r.bottom });
  const ix = (a, b) => Math.min(a.r, b.r) - Math.max(a.l, b.l) > 2.5 && Math.min(a.b, b.b) - Math.max(a.t, b.t) > 2.5;
  const clipTo = (e, r, stop) => { let p = e.parentElement; while (p && p !== document.body && p !== document.documentElement) { const o = cs(p); if (o.overflowX !== 'visible' || o.overflowY !== 'visible') { const q = p.getBoundingClientRect(); const x = o.overflowX !== 'visible', y = o.overflowY !== 'visible'; r = { l: x ? Math.max(r.l, q.left) : r.l, r: x ? Math.min(r.r, q.right) : r.r, t: y ? Math.max(r.t, q.top) : r.t, b: y ? Math.min(r.b, q.bottom) : r.b }; } if (p === stop) break; p = p.parentElement; } return r; };
  const fixedKind = e => { for (let p = e; p && p !== document.body; p = p.parentElement) { const s = cs(p).position; if (s === 'fixed') return 'fixed'; if (s === 'sticky' && p !== document.querySelector('.topbar') && p.id !== 'rail') return 'sticky'; if (p.id === 'rail') return 'rail'; } return ''; };
  /* the art */
  const artSel = '.look-plate,.look-band,.look-face,.look-head'; const arts = [];
  document.querySelectorAll(artSel).forEach(e => {
    if (e.parentElement.closest(artSel) && !e.matches('.look-face')) return; if (!vis(e) && !e.querySelector('svg,img')) return;
    const k = fixedKind(e), fixed = k !== ''; if ((mode === 'fixed') !== fixed) return; if (k === 'sticky' && !atEnd) return;
    /* the union of the box and what it draws, clipped by its own overflow */
    /* the rectangles of what it draws (each svg, picture, caption and box inside it, clipped by its own overflow); a bare band is its own box */
    const rs = []; e.querySelectorAll('*').forEach(d => { if (d.closest('svg') !== (d.tagName.toLowerCase() === 'svg' ? d : null) && d.closest('svg')) return; const q = d.getBoundingClientRect(); if (q.width < 1 || q.height < 1 || !vis(d)) return; const c = clipTo(d, R(q), e); if (c.r - c.l >= 3 && c.b - c.t >= 3) rs.push(c); });
    if (!rs.length) { const q = e.getBoundingClientRect(); if (q.width >= 3 && q.height >= 3) rs.push(clipTo(e, R(q), null)); }
    if (!rs.length) return; arts.push({ e, rs, k, name: desc(e) });
  });
  const inArt = n => { const p = n.nodeType === 3 ? n.parentElement : n; return p && p.closest(artSel); };
  const add = (kind, a, b, why) => out.push({ kind, art: a, other: b, why: why || '' });
  const clipView = r => mode === 'fixed' ? { l: Math.max(r.l, 0), t: Math.max(r.t, 0), r: Math.min(r.r, vw), b: Math.min(r.b, vh) } : r;
  /* content: text, controls, headings, cards, the slab, the bars */
  const items = [];
  const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let n; (n = w.nextNode());) {
    if (!/\S/.test(n.nodeValue)) continue; const p = n.parentElement; if (!p || p.closest('script,style,svg,noscript,.look-defs,.sr') || inArt(n) || !vis(p)) continue;
    const rg = document.createRange(); rg.selectNodeContents(n); for (const q of rg.getClientRects()) { if (q.width < 3 || q.height < 3) continue; const c = clipTo(p, R(q), null); if (c.r - c.l < 3 || c.b - c.t < 3) continue; items.push({ r: c, e: p, kind: 'text', name: 'text "' + n.nodeValue.trim().slice(0, 28) + '"' }); }
  }
  const boxSel = 'a[href],button,input,select,textarea,summary,h1,h2,h3,.chcard,.continue,.set,.model,.panel,.unitrow,.sixwords,.levelcard,.face,.topbar,#rail,#dock,.homegrid>.homemain';
  document.querySelectorAll(boxSel).forEach(e => {
    if (e.closest(artSel) || !vis(e)) return; const q = e.getBoundingClientRect(); if (q.width < 4 || q.height < 4) return; const c = clipTo(e, R(q), null); if (c.r - c.l < 4 || c.b - c.t < 4) return;
    items.push({ r: c, e, kind: 'box', name: desc(e) + (/^(a|button|h[123])$/i.test(e.tagName) ? ' "' + (e.textContent || '').trim().slice(0, 24) + '"' : '') });
  });
  const place = r => mode === 'fixed' ? clipView(r) : { l: r.l + sx, r: r.r + sx, t: r.t + sy, b: r.b + sy };
  for (const a of arts) {
    const adj = r => a.k === 'rail' ? r : mode === 'fixed' ? clipView(r) : place(r); const ars = a.rs.map(adj);
    for (const it of items) {
      if (it.e.contains(a.e) || a.e.contains(it.e)) continue;
      if (a.k === 'rail' && !it.e.closest('#rail')) continue; if (a.k !== 'rail' && a.e.closest('#rail') && !it.e.closest('#rail')) continue;
      /* in the 'fixed' pass the window clips content; in the static pass everything is in page coordinates */
      const ir = a.k === 'rail' ? it.r : mode === 'fixed' ? clipView(it.r) : place(it.r);
      if (ars.some(x => ix(x, ir))) add(it.kind === 'text' ? 'text over art' : 'art over ' + (it.e.matches('.face,.topbar,#rail,#dock') ? it.e.id || it.e.className.split(' ')[0] : it.kind), a.name, it.name);
    }
    /* captions cut off by the window or a clipping box */
    a.e.querySelectorAll('figcaption,.look-bandcap').forEach(c => {
      if (!vis(c)) return; const w2 = document.createTreeWalker(c, NodeFilter.SHOW_TEXT);
      for (let n; (n = w2.nextNode());) { if (!/\S/.test(n.nodeValue)) continue; const rg = document.createRange(); rg.selectNodeContents(n); for (const q of rg.getClientRects()) { if (q.width < 3 || q.height < 3) continue; const r0 = R(q), r1 = clipTo(n.parentElement, r0, null);
        if (r0.l < -0.5 || r0.r > vw + 0.5 || (mode === 'fixed' && (r0.t < -0.5 || r0.b > vh + 0.5))) { add('caption off the window', a.name, 'caption "' + n.nodeValue.trim().slice(0, 28) + '"'); return; }
        if (r1.r - r1.l < r0.r - r0.l - 1.5 || r1.b - r1.t < r0.b - r0.t - 1.5) { add('caption clipped', a.name, 'caption "' + n.nodeValue.trim().slice(0, 28) + '"'); return; } } }
    });
  }
  /* art against art */
  const all = mode === 'static' ? arts : arts;
  for (let i = 0; i < all.length; i++) for (let j = i + 1; j < all.length; j++) { const A = all[i], B = all[j]; if (A.e.contains(B.e) || B.e.contains(A.e)) continue; if ((A.k === 'rail') !== (B.k === 'rail')) continue; const f2 = r => mode === 'fixed' ? clipView(r) : place(r); if (A.rs.some(x => B.rs.some(y => ix(f2(x), f2(y))))) add('art over art', A.name, B.name); }
  /* a page that scrolls sideways */
  if (mode === 'static' && document.documentElement.scrollWidth > vw + 1) add('page scrolls sideways', 'document', document.documentElement.scrollWidth + ' > ' + vw);
  return out;
}
/* and: art that is fixed or sticky must be measured against the other art that is static, in the window; run both passes at each scroll */
async function check(p, tag, found) {
  const seen = new Set();
  for (const pos of ['top', 'mid', 'bottom']) {
    await p.evaluate(m => { const h = Math.max(0, document.documentElement.scrollHeight - innerHeight); scrollTo(0, m === 'top' ? 0 : m === 'mid' ? h / 2 : h); }, pos); await p.waitForTimeout(40);
    const rs = [];
    if (pos === 'top') rs.push(...await p.evaluate(inPage, ['static', false]));
    rs.push(...await p.evaluate(inPage, ['fixed', pos === 'bottom']));
    /* a static piece against the window: what is sticky or fixed over static art is caught by the fixed pass of the sticky one */
    for (const r of rs) { const k = tag + '|' + r.kind + '|' + r.art + '|' + r.other; if (seen.has(k)) continue; seen.add(k); found.push({ ...r, tag, pos }); }
  }
}
const found = []; const t0 = Date.now();
const br = await chromium.launch();
for (const l of langs) {
  const c = await br.newContext({ viewport: { width: 1440, height: 900 }, serviceWorkers: 'block' }); const p = await c.newPage();
  await p.goto(U + 'desk/' + l + '/index.html'); await p.waitForFunction(() => window.Desk && window.Desk.lang && document.querySelector('#rail a'), null, { timeout: 20000 });
  const routes = await p.evaluate(async () => {
    const out = []; const add = (n, h) => out.push([n, h]); const D = Desk, bands = [...new Set(D.units().map(c => c.band))];
    add('home', '#/'); add('lessons', '#/lessons');
    for (const b of bands) {
      const us = D.units(b), u1 = us[0], u2 = us[Math.floor(us.length / 2)], u3 = us[us.length - 1]; add('unit ' + b + ' first', '#/ch/' + u1.id); if (u2 !== u1) add('unit ' + b + ' mid', '#/ch/' + u2.id); if (u3 !== u1 && u3 !== u2) add('unit ' + b + ' last', '#/ch/' + u3.id);
      for (const u of [u1, u2]) { const ch = await D.loadChapter(u.id); for (const pt of ['lesson', 'story', 'texts', 'test']) { const it = D.items(ch, pt)[0]; if (it) add(pt + ' ' + b + ' ' + (u === u1 ? 'first' : 'mid'), '#/ch/' + u.id + '/' + pt + '/' + encodeURIComponent(it.id)); } }
      add('check ' + b, '#/check/' + b);
    }
    for (const c of D.course().chapters) if (c.library) { add('library ' + c.id, '#/ch/' + c.id + '/texts'); break; }
    await D.script('data/grammar.js').catch(() => {}); const g = (window.DESK_GRAMMAR || { groups: [] }).groups; add('grammar', '#/grammar'); if (g[0] && g[0].pages[0]) add('grammar topic', '#/grammar/' + g[0].pages[0].id); const gl = g[g.length - 1]; if (gl && gl.pages[0]) add('grammar topic last', '#/grammar/' + gl.pages[0].id);
    add('verbs', '#/verbs'); add('reading', '#/reading'); add('practice', '#/practice'); const rm = (D.rooms || [])[0]; if (rm) add('room', '#/practice/' + rm.id); add('mywork', '#/mywork'); add('settings', '#/settings'); add('review', '#/review');
    return out;
  });
  for (const [w, h] of VW) {
    await p.setViewportSize({ width: w, height: h }); await p.goto(U + 'desk/' + l + '/index.html'); await p.waitForFunction(() => window.Desk && window.Desk.lang && document.querySelector('#rail a'), null, { timeout: 20000 });
    const verb = await (async () => { await p.evaluate(() => { location.hash = '#/verbs'; }); await p.waitForTimeout(700); return p.evaluate(() => { const a = document.querySelector('#page a[href^="#/verbs/"]'); return a && a.getAttribute('href'); }); })();
    const rs = routes.filter(r => !ONLY || r[0].includes(ONLY)).concat(verb && (!ONLY || 'verb'.includes(ONLY)) ? [['verb', verb]] : []);
    for (const th of THEMES) {
      await p.evaluate(t => { document.documentElement.dataset.theme = t; }, th);
      const pass = async (extra) => { for (const [n, h] of rs) {
        await p.evaluate(x => { location.hash = x; }, h); await p.waitForTimeout(/practice|verbs|check/.test(h) ? 700 : 260);
        if (/#\/check\//.test(h)) await p.waitForFunction(() => !/Opening the (units|level)/.test(document.getElementById('page').innerText), null, { timeout: 15000 }).catch(() => {});
        await check(p, [l, n + extra, w, th].join('|'), found);
      } };
      await pass('');
    }
    /* a learner with progress: Home and Lessons again with the first units done */
    await p.evaluate(() => { try { const D = Desk; D.units().slice(0, 7).forEach(u => D.steps(u.id).forEach(s => { try { D.done(u.id, s.part, s.id, { score: 1 }); } catch (e) { /* skip */ } })); } catch (e) { /* skip */ } });
    for (const th of THEMES) { await p.evaluate(t => { document.documentElement.dataset.theme = t; }, th); for (const [n, h] of [['home+progress', '#/'], ['lessons+progress', '#/lessons']]) { if (ONLY && !n.includes(ONLY)) continue; await p.evaluate(x => { location.hash = x; }, h); await p.waitForTimeout(300); await check(p, [l, n, w, th].join('|'), found); } }
    await p.evaluate(() => { try { Object.keys(localStorage).filter(k => /\.prog$/.test(k)).forEach(k => localStorage.removeItem(k)); } catch (e) { /* skip */ } });
    process.stderr.write(l + ' ' + w + ' done, ' + found.length + ' so far, ' + Math.round((Date.now() - t0) / 1000) + 's\n');
  }
  await c.close();
}
await br.close(); srv.close();
/* group: desk, kind, art, other, then the routes and widths it happened at */
const g = new Map(); for (const f of found) { const [l, n, w, th] = f.tag.split('|'); const k = [l, f.kind, f.art, f.other].join(' | '); if (!g.has(k)) g.set(k, { rs: new Set(), ws: new Set(), th: new Set() }); const e = g.get(k); e.rs.add(n); e.ws.add(w); e.th.add(th + '@' + f.pos); }
for (const [k, e] of [...g].sort()) console.log(k + '\n    widths ' + [...e.ws].join(',') + '; ' + [...e.th].join(',') + '; routes: ' + [...e.rs].slice(0, 8).join(', ') + (e.rs.size > 8 ? ' (+' + (e.rs.size - 8) + ')' : ''));
if (opt('json')) fs.writeFileSync(opt('json'), JSON.stringify(found, null, 1));
console.log(found.length ? g.size + ' kinds of collision, ' + found.length + ' cases' : 'clean: no collisions'); process.exit(found.length ? 1 : 0);
