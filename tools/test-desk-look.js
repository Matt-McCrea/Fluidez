// The look of the desks (desk/core/look.js and each desk/<lang>/look.js): every unit, story, text and part has a piece that exists; every piece has
// a title and a caption without dashes; the pictures are clean (no script, no link, no words); the page loads the engine. A desk with no look.js passes.
// No browser. Run: node tools/test-desk-look.js [langs]
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const R = path.join(__dirname, '..') + '/desk/', LANGS = process.argv.slice(2).length ? process.argv.slice(2) : ['es', 'ga', 'fr', 'nl', 'ru', 'ar'];
let fails = 0, checks = 0; const ok = (c, m) => { checks++; if (!c) { fails++; if (fails < 60) console.error('  FAIL ' + m); } };
const PARTS = ['home', 'lessons', 'grammar', 'verbs', 'reading', 'practice', 'mywork', 'settings'];
const DASH = /[‒-―−]|\s-{1,2}\s/;       // en and em dashes, minus, a spaced hyphen
const BAD_SVG = [[/<script/i, 'script'], [/\son[a-z]+\s*=/i, 'event handler'], [/https?:|\/\//i, 'link or address'], [/xlink:href|\shref\s*=/i, 'href'], [/<text[\s>]|<tspan|<textPath/i, 'text'],
  [/<image|<foreignObject|<iframe|<use[^>]+(href|src)/i, 'external or embedded content'], [/@import|url\(\s*['"]?(?!#)/i, 'external url()'], [/<style/i, 'style element']];
const rd = f => fs.readFileSync(R + f, 'utf8'), has = f => fs.existsSync(R + f);

LANGS.forEach(l => {
  const idx = rd(l + '/index.html');
  ok(/core\/look\.js/.test(idx) && /core\/look\.css/.test(idx), l + ': index.html loads core/look.js and core/look.css');
  if (!has(l + '/look.js')) { console.log(l + ': no look.js yet (engine loaded, desk unchanged)'); ok(!/<script[^>]+src="look\.js"/.test(idx), l + ': index.html names a look.js that is not there'); return; }
  ok(/<script[^>]+src="look\.js"/.test(idx) && idx.indexOf('core/look.js') < idx.indexOf('"look.js"'), l + ': index.html loads look.js after core/look.js');
  let cfg = null; const win = { Desk: { look: { set: c => { cfg = c; } } } }; win.window = win;
  try { if (/<script[^>]+src="\.\.\/ar\/look\.js"/.test(idx) && l !== 'ar') vm.runInNewContext(rd('ar/look.js'), win, { filename: 'ar/look.js' }); win.Desk.look.cfg = cfg; vm.runInNewContext(rd(l + '/look.js'), win, { filename: l + '/look.js' }); } catch (e) { ok(false, l + ': look.js runs: ' + e.message); return; }
  ok(cfg && cfg.pieces && cfg.units && cfg.stories && cfg.texts && cfg.parts, l + ': look.js calls Desk.look.set with pieces, units, stories, texts and parts');
  if (!cfg) return;
  const cw = { window: {} }; cw.window = cw; vm.runInNewContext(rd(l + '/data/course.js'), cw); const course = cw.DESK_COURSE, P = cfg.pieces, used = {};
  const has1 = (id, what) => { used[id] = 1; ok(P[id], l + ': ' + what + ' has a piece that exists (' + id + ')'); };
  /* units, stories, texts */
  let prev = null;
  course.chapters.forEach(c => {
    if (c.library) { has1(cfg.texts[c.id], 'library chapter ' + c.id); return; }
    has1(cfg.units[c.id], 'unit ' + c.id);
    if (!c.optional && prev && cfg.units[prev] === cfg.units[c.id]) ok(false, l + ': units ' + prev + ' and ' + c.id + ' next to each other share a piece');
    if (!c.optional) prev = c.id;
    (c.storyIndex || []).forEach(s => has1(cfg.stories[s.id], 'story ' + s.id));
    (c.textIndex || []).forEach(s => has1(cfg.texts[s.id], 'text ' + s.id));
  });
  Object.keys(cfg.units).forEach(k => ok(course.chapters.some(c => c.id === k), l + ': look.js names a unit that is not in the course (' + k + ')'));
  PARTS.forEach(p => has1(cfg.parts[p], 'part ' + p));
  /* the pieces */
  Object.keys(P).forEach(id => {
    const p = P[id];
    ok(p.title && p.caption && p.svg, l + ': piece ' + id + ' has a title, a caption and a picture');
    ok(!DASH.test(p.title + ' ' + p.caption + ' ' + (p.place || '')), l + ': piece ' + id + ' has a dash in its title or caption');
    ok(p.caption.length <= 260 && p.title.length <= 60, l + ': piece ' + id + ' caption or title is long');
    /* an svg is a string, or a path to a file in the desk's folder */
    let sv = p.svg; if (!/^\s*</.test(sv)) { const f = R + l + '/' + sv; ok(fs.existsSync(f), l + ': piece ' + id + ' svg file ' + sv + ' exists'); sv = fs.existsSync(f) ? fs.readFileSync(f, 'utf8').trim() : ''; }
    ok(/^<svg[^>]+viewBox="[^"]+"/.test(sv) && /<\/svg>$/.test(sv), l + ': piece ' + id + ' is one svg with a viewBox');
    BAD_SVG.forEach(b => ok(!b[0].test(sv), l + ': piece ' + id + ' svg has ' + b[1]));
    ok(!used[id] ? (console.log('  note: ' + l + ' piece ' + id + ' is not used by any page'), true) : true, '');
  });
  [['defs', cfg.defs || ''], ['frame', typeof cfg.frame === 'function' ? cfg.frame('<svg viewBox="0 0 1 1"></svg>') : '']].concat(Object.keys(cfg.bands || {}).map(k => ['band ' + k, typeof cfg.bands[k] === 'function' ? cfg.bands[k]('x') : cfg.bands[k]])).forEach(([n, s]) =>
    BAD_SVG.forEach(b => ok(!b[0].test(s), l + ': ' + n + ' has ' + b[1])));
});

/* the engine never writes learner-visible dashes, marks its art as decoration, and does nothing without a desk look */
const eng = fs.readFileSync(R + 'core/look.js', 'utf8');
ok(/aria-hidden/.test(eng) && /D\.look && D\.look\.cfg|L\.cfg/.test(eng), 'engine marks the art aria-hidden and works only when a desk gave a look');
ok(/D\.look && D\.look\.cfg\) D\.look\.route\(\)/.test(fs.readFileSync(R + 'core/core.js', 'utf8')), 'the router dresses every page');
const css = fs.readFileSync(R + 'core/look.css', 'utf8');
ok(/@media \(max-width:820px\)/.test(css) && /@media print/.test(css), 'look.css drops the art in narrow windows and in print');
console.log(checks + ' checks, ' + fails + ' failures');
process.exit(fails ? 1 : 0);
