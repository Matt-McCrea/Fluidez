/* Lists the lines to voice for a language: node tools/desk/audio-list.js <lang> > json. Used by build-audio.py */
const fs = require('fs'), path = require('path'), vm = require('vm');
const lang = process.argv[2], root = path.join(__dirname, '../..'), dir = path.join(root, 'desk', lang, 'data');
const ctx = { window: {} }; ctx.window.window = ctx.window; vm.createContext(ctx);
vm.runInContext('var window=this.window;var Desk={chapter:function(c){window.CH=c}};', ctx);
vm.runInContext(fs.readFileSync(path.join(dir, 'course.js'), 'utf8'), ctx);
const course = ctx.window.DESK_COURSE || vm.runInContext('typeof DESK_COURSE!=="undefined"?DESK_COURSE:null', ctx);
const meta = (() => { try { return JSON.parse(fs.readFileSync(path.join(root, 'tools/desk/src', lang, 'meta.json'))); } catch (e) { return {}; } })();
const out = [];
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
  const ch = ctx.window.CH, seen = new Set(), lines = [];
  let cur = null;
  const add = (x, s) => { x = String(x || '').trim(); if (!x || x.length < 2 || seen.has(x) || /_{2,}|[\[\]…]{1}\s*$/.test(x) && /\[/.test(x)) return; seen.add(x); lines.push({ x, s: s || null, p: cur }); };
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
    (l.sets || []).forEach(s => { if (s.kind === 'type' && (lang !== 'es' || c.band === 'A1')) s.items.forEach(i => add(i.x)); if (s.kind === 'choose' && ['fr', 'nl', 'ru', 'ar'].includes(lang)) s.items.forEach(i => { if (i.x) add(i.x); }); });
  });
  out.push({ id: c.id, lines });
}
const esv = lang === 'es' ? (() => { const m = fs.readFileSync(path.join(root, 'desk/es/lang.js'), 'utf8'); const w = {}; try { const F = /var F = ([\s\S]*?);/.exec(m)[1], M = /var M = ([\s\S]*?);/.exec(m)[1]; vm.runInNewContext('F=' + F + ';M=' + M, w); (w.F || []).forEach(n => w['f'] = w['f']); } catch (e) {} const r = {}; (w.F || []).forEach(n => r[n.replace(/_/g, ' ')] = 'f'); (w.M || []).forEach(n => r[n.replace(/_/g, ' ')] = 'm'); return r; })() : {};
process.stdout.write(JSON.stringify({ speakers: Object.assign({}, esv, course.speakers || {}, meta.speakers || {}), chapters: out }));
