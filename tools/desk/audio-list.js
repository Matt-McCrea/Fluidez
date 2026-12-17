/* Lists the lines to voice for a language: node tools/desk/audio-list.js <lang> > json. Used by build-audio.py */
const fs = require('fs'), path = require('path'), vm = require('vm');
const lang = process.argv[2], root = path.join(__dirname, '../..'), dir = path.join(process.env.DESK_OUT ? path.resolve(process.env.DESK_OUT) : root, 'desk', lang, 'data');
const ctx = { window: {} }; ctx.window.window = ctx.window; vm.createContext(ctx);
vm.runInContext('var window=this.window;var Desk={chapter:function(c){window.CH=c}};', ctx);
vm.runInContext(fs.readFileSync(path.join(dir, 'course.js'), 'utf8'), ctx);
const course = ctx.window.DESK_COURSE || vm.runInContext('typeof DESK_COURSE!=="undefined"?DESK_COURSE:null', ctx);
const meta = (() => { try { return JSON.parse(fs.readFileSync(path.join(process.env.DESK_SRC ? path.resolve(process.env.DESK_SRC) : path.join(root, 'tools/desk/src', lang), 'meta.json'))); } catch (e) { return {}; } })();
const out = [];
/* Levantine: each line goes to the voice as say(tr), the respelling the neural voices read as Ammani (never the display spelling); the clip key stays the line */
const LEVSAY = lang === 'lev' ? require('../lev/say.js') : null, LEVFIX = lang === 'lev' ? JSON.parse(fs.readFileSync(path.join(root, 'tools/lev/src/say-fix.json'), 'utf8')) : null;
function levTrs(ch) { const m = Object.create(null); (function walk(o) { if (!o || typeof o !== 'object') return; if (Array.isArray(o)) { o.forEach(walk); return; } const x = o.npc && !o.x ? o.npc : o.x, t = Array.isArray(o.tr) ? o.tr[0] : o.tr; if (typeof x === 'string' && typeof t === 'string' && !o.fusha && !o.dial) m[x.trim()] = t; Object.keys(o).forEach(k => { if (o[k] && typeof o[k] === 'object') walk(o[k]); }); })(ch); return m; }
const pid = (o, k, i) => k + ':' + String((o && (o.id || o.title)) || i);
const strip = s => s;
for (const c of course.chapters) {
  if (c.library && lang === 'es') continue;   // Spanish shelves are not recorded
  if (c.library) {   // other languages: the texts of a shelf are recorded, nothing else
    vm.runInContext(fs.readFileSync(path.join(dir, 'ch', c.id + '.js'), 'utf8'), ctx);
    const lch = ctx.window.CH, lseen = new Set(), llines = [];
    (lch.texts || []).forEach((t, ti) => t.paras.forEach(p => p.forEach(s => { const x = String(s.x || '').trim(); if (x.length < 2 || lseen.has(x)) return; lseen.add(x); llines.push({ x, s: s.s || null, p: pid(t, 'text', ti) }); })));
    out.push({ id: c.id, lines: llines }); continue;
  }
  vm.runInContext(fs.readFileSync(path.join(dir, 'ch', c.id + '.js'), 'utf8'), ctx);
  const ch = ctx.window.CH, seen = new Set(), lines = [], TR = lang === 'lev' ? levTrs(ctx.window.CH) : null;
  let cur = null;
  const add = (x, s) => { x = String(x || '').trim(); if (!x || x.length < 2 || seen.has(x) || /_{2,}|[\[\]…]{1}\s*$/.test(x) && /\[/.test(x)) return; seen.add(x); const l = { x, s: s || null, p: cur }; if (TR && TR[x]) l.say = LEVSAY.say(TR[x], { fix: LEVFIX, x }); lines.push(l); };
  const full = lang !== 'es' || ['A1', 'A2', 'B1'].includes(c.band);
  if (full) {
    (ch.story || []).forEach((t, i) => { cur = pid(t, 'story', i); t.paras.forEach(p => p.forEach(s => add(s.x, s.s))); });
    (ch.texts || []).forEach((t, i) => { cur = pid(t, 'text', i); t.paras.forEach(p => p.forEach(s => add(s.x, s.s))); });
    (ch.scenes || []).forEach((sc, i) => { cur = pid(sc, 'scene', i); sc.turns.forEach(t => add(t.npc, (sc.speaker) || null)); });
  }
  (ch.hear || []).forEach((t, i) => { cur = pid(t, 'hear', i); t.paras.forEach(p => p.forEach(s => add(s.x, s.s))); });
  if (full) (ch.talk || []).forEach((t, i) => { cur = pid(t, 'talk', i); t.prompts.forEach(p => { if (p.role !== 'ask') add(p.x, p.s); (p.model || []).concat(p.model2 || []).forEach(s => add(s.x, s.s)); }); });
  (ch.dictation || []).forEach((d, i) => { cur = pid(d, 'dict', i); d.lines.forEach(s => add(s.x, s.s)); });
  if (lang !== 'es' || (['A1', 'A2'].includes(c.band) && !c.optional)) (ch.lessons || []).forEach((l, i) => {
    cur = pid(l, 'lesson', i);
    if (lang !== 'es') (l.words || []).forEach(w => add(w.x));
    const walk = bs => (bs || []).forEach(b => { if (b.t === 'ex') b.items.forEach(i => { const m = /^([A-ZÁÉÍÓÚÑ][\wáéíóúñ ]{1,18}): (.+)$/.exec(i.x); if (m && lang === 'es') add(m[2], m[1]); else add(i.x, i.s); }); if (b.t === 'tabs') b.tabs.forEach(t => walk(t.blocks)); });
    walk(l.blocks);
    (l.sets || []).forEach(s => { if (s.kind === 'type' && (lang !== 'es' || c.band === 'A1')) s.items.forEach(i => add(i.x)); if (s.kind === 'choose' && ['fr', 'nl', 'ru', 'ar', 'lev', 'el'].includes(lang)) s.items.forEach(i => { if (i.x) add(i.x); }); });
  });
  out.push({ id: c.id, lines });
}
const esv = lang === 'es' ? (() => { const m = fs.readFileSync(path.join(root, 'desk/es/lang.js'), 'utf8'); const w = {}; try { const F = /var F = ([\s\S]*?);/.exec(m)[1], M = /var M = ([\s\S]*?);/.exec(m)[1]; vm.runInNewContext('F=' + F + ';M=' + M, w); (w.F || []).forEach(n => w['f'] = w['f']); } catch (e) {} const r = {}; (w.F || []).forEach(n => r[n.replace(/_/g, ' ')] = 'f'); (w.M || []).forEach(n => r[n.replace(/_/g, ' ')] = 'm'); return r; })() : {};
process.stdout.write(JSON.stringify({ speakers: Object.assign({}, esv, course.speakers || {}, meta.speakers || {}), chapters: out }));
