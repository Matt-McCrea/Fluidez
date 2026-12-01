'use strict';
// Spanish desk: speaking beyond the recorded prompts, gap texts and extra conversations. build-es.js calls place(chapter) last.
// src/es/talk/*.txt     "## a2-01" adds long prompts to the unit's speaking page; "## b2-01 | title | brief" makes the page (text only, no sound).
//   ! what to say, in English          ? the question in Spanish | in English
//   h: phrase / phrase                  m: a line of the model, or m: line | English        n: the same, a second model
// src/es/gap-texts/*.txt "## b2-01 lesson-id | title", then one line a sentence: Text with [answer/also right] gaps. | English. Goes to the end of that lesson.
// src/es/scenes/*.txt    "## b2-05 id | title", "brief: ...", then turns: "npc: Name: text | English" and the lines of tools/es-scenes/lib.js (intent need not usted tu question + y n)
const fs = require('fs'), path = require('path'), D = path.join(__dirname, 'src/es/'), SL = require('../es-scenes/lib');
const read = dir => fs.existsSync(D + dir) ? [].concat(...fs.readdirSync(D + dir).filter(f => /\.txt$/.test(f)).sort().map(f => fs.readFileSync(D + dir + '/' + f, 'utf8').split('\n').map((l, i) => ({ l: l.trim(), at: dir + '/' + f + ' line ' + (i + 1) + ': ' })).filter(o => o.l && !/^\/\//.test(o.l)))) : [];
const line = v => { const p = v.split(' | '); return p[1] ? { x: p[0].trim(), en: p[1].trim() } : { x: p[0].trim() }; };
const TALK = {}, TEXTS = {}, SCENES = {};
(() => {
  let u = null, p = null;
  read('talk').forEach(o => {
    let m; const bad = () => { throw new Error(o.at + o.l); };
    if ((m = /^## (\S+)(?: \| (.+?) \| (.+))?$/.exec(o.l))) { if (TALK[m[1]]) bad(); u = TALK[m[1]] = { prompts: [] }; if (m[2]) { u.title = m[2]; u.brief = m[3]; } p = null; return; }
    if (!u) bad();
    if ((m = /^! (.+)$/.exec(o.l))) { p = { role: 'ask', en: m[1], model: [] }; u.prompts.push(p); return; }
    if ((m = /^\? (.+?) \| (.+)$/.exec(o.l))) { p = { x: m[1], en: m[2], model: [] }; u.prompts.push(p); return; }
    if (!p || !(m = /^([hmn]): (.+)$/.exec(o.l))) bad();
    if (m[1] === 'h') p.hints = m[2].split(' / ').map(x => x.trim()); else if (m[1] === 'm') p.model.push(line(m[2])); else (p.model2 = p.model2 || []).push(line(m[2]));
  });
  let t = null;
  read('gap-texts').forEach(o => {
    let m; if ((m = /^## (\S+) (\S+) \| (.+)$/.exec(o.l))) { if (TEXTS[m[1]]) throw new Error(o.at + 'twice'); t = TEXTS[m[1]] = { lesson: m[2], title: m[3], items: [] }; return; }
    m = /^(.+?) \| (.+)$/.exec(o.l); const g = m && m[1].match(/\[([^\]]+)\]/g); if (!t || !m || (g || []).length !== 1) throw new Error(o.at + 'one gap a line, then | English: ' + o.l);
    const a = g[0].slice(1, -1).split('/').map(x => x.trim()), it = { q: m[1].replace(g[0], '___'), x: a[0], en: m[2] }; if (a.length > 1) it.alts = a.slice(1); t.items.push(it);
  });
  const usted = () => Object.assign({}, USTED); let s = null, n = null;
  const USTED = (() => { const all = SL.parse(path.join(__dirname, '../es-scenes/c1-a.txt')); for (const id in all) for (const k in all[id]) { const r = all[id][k].req.find(x => x.label === 'use usted, not tú'); if (r) return r; } throw new Error('no usted check'); })();
  read('scenes').forEach(o => {
    let m; const bad = why => { throw new Error(o.at + (why || o.l)); };
    if ((m = /^## (\S+) (\S+) \| (.+)$/.exec(o.l))) { s = { id: m[2], title: m[3], brief: '', turns: [] }; (SCENES[m[1]] = SCENES[m[1]] || []).push(s); n = null; return; }
    if (!s) bad(); if ((m = /^brief: (.+)$/.exec(o.l))) { s.brief = m[1]; return; }
    if ((m = /^npc: (?:([^:|]{2,30}): )?(.+?) \| (.+)$/.exec(o.l))) { n = { npc: m[2], npcEn: m[3], intent: '', accept: [], require: [], free: true, s: m[1] || '', y: [], n: [], at: o.at }; s.turns.push(n); return; }
    if (!n || !(m = /^(intent|need|not|question|usted|tu|\+|y|n):?(?:\s+(.*))?$/.exec(o.l))) bad();
    const k = m[1], v = m[2] || '', q = v.indexOf(' | ');
    if (k === 'intent') n.intent = v; else if (k === '+') n.accept.push(v); else if (k === 'y' || k === 'n') n[k].push(v);
    else if (k === 'question') n.require.push({ type: 'question', label: 'ask a question' }); else if (k === 'usted') n.require.push(usted());
    else if (k === 'tu') n.require.push({ type: 'regex', pattern: '^(?![\\s\\S]*' + SL.body('usted') + ')', flags: 'iu', label: 'use tú, not usted' });
    else { if (q < 0) bad('no label'); const b = SL.body(v.slice(q + 3)); n.require.push({ type: 'regex', pattern: k === 'need' ? b : '^(?![\\s\\S]*' + b + ')', flags: 'iu', label: v.slice(0, q).trim() }); }
  });
})();
const used = new Set();
function place(ch) {
  const t = TALK[ch.id], g = TEXTS[ch.id], sc = SCENES[ch.id];
  if (t) {
    used.add('talk ' + ch.id);
    if (t.title) { if ((ch.talk || []).length) throw new Error('talk ' + ch.id + ': the unit has a speaking page'); ch.talk = [{ id: ch.id + '-k1', title: t.title, brief: t.brief, prompts: t.prompts }]; }
    else { if (!(ch.talk || []).length) throw new Error('talk ' + ch.id + ': no speaking page'); ch.talk[0].prompts = ch.talk[0].prompts.concat(t.prompts); ch.talk[0].brief += ' The last one asks for a longer answer.'; }
  }
  if (g) { used.add('text ' + ch.id); const l = ch.lessons.find(x => x.id === g.lesson); if (!l) throw new Error('gap text ' + ch.id + ': no lesson ' + g.lesson); const set = { kind: 'gap', title: g.title, help: 'One text, sentence by sentence. More than one word can be right.', items: g.items }; l.sets.push(set); }
  if (sc) { used.add('scene ' + ch.id); sc.forEach(s => ch.scenes.push({ id: s.id, title: s.title, brief: s.brief, turns: s.turns.map(x => ({ npc: x.npc, npcEn: x.npcEn, intent: x.intent, accept: x.accept, require: x.require, free: true, s: x.s })) })); }
  // the last story whose lines are all recorded opens as a listening: the page hides its text at first
  if (/^(A2|B1)$/.test(ch.band)) { const a = ch.story.filter(x => (x.questions || []).length >= 4); if (a.length) a[a.length - 1].listenFirst = true; }
}
function done() { [['talk', TALK], ['text', TEXTS], ['scene', SCENES]].forEach(k => Object.keys(k[1]).forEach(u => { if (!used.has(k[0] + ' ' + u)) throw new Error('es-extra: ' + k[0] + ' for no unit ' + u); })); }
module.exports = { place, done, TALK, TEXTS, SCENES };
