// line map and word map from every lev unit: Arabic (marked) <-> Latin, aligned word by word where the reader agrees
const fs = require('fs'), R = require('../read.js');
const P = /[.,;:!?؟،؛…"«»()“”]/g;
const cl = s => String(s).replace(P, ' ').replace(/\s+/g, ' ').trim();
const lines = new Map(), words = new Map();
function addLine(x, tr, u) {
  if (!x || !tr || !/[ء-ي]/.test(x) || Array.isArray(tr)) return;
  const k = cl(x); if (!lines.has(k)) lines.set(k, { tr: cl(tr), u });
  const a = k.split(' '), b = cl(tr).split(' ');
  if (a.length !== b.length) return;
  a.forEach((w, i) => { const t = b[i].toLowerCase(); if (!R.matches(w, t)) return; let m = words.get(t); if (!m) words.set(t, m = { u, s: {} }); m.s[w] = (m.s[w] || 0) + 1; });
}
const units = [];
const SRC = __dirname + '/../../desk/src/lev/';
for (const f of fs.readdirSync(SRC).filter(f => /^ch\d+\.json$/.test(f)).sort()) {
  const j = JSON.parse(fs.readFileSync(SRC + f, 'utf8')); units.push(j); const u = j.id;
  const S = s => s && !s.dial && !s.fusha && addLine(s.x, s.tr, u);
  ['story', 'texts', 'hear'].forEach(k => (j[k] || []).forEach(t => (t.paras || []).forEach(p => p.forEach(S))));
  (j.dictation || []).forEach(d => d.lines.forEach(S)); (j.back || []).forEach(d => d.sents.forEach(S));
  (j.translate || []).forEach(t => (t.lines || []).forEach(S));
  (j.talk || []).forEach(t => t.prompts.forEach(p => { S(p); (p.model || []).concat(p.model2 || []).forEach(S); }));
  (j.scenes || []).forEach(sc => (sc.turns || []).forEach(t => !t.dial && !t.fusha && addLine(t.npc, t.tr, u)));
  j.lessons.forEach(l => {
    (l.words || []).forEach(w => { addLine(w.x, w.tr, u); if (/،/.test(w.x)) { const a = w.x.split('،').map(s => s.trim()), b = String(w.tr).split(',').map(s => s.trim()); if (a.length === b.length) a.forEach((x, i) => addLine(x, b[i], u)); } });
    (function walk(bs) { (bs || []).forEach(b => {
      if (b.t === 'ex') b.items.forEach(S);
      if (b.t === 'tabs') b.tabs.forEach(t => walk(t.blocks));
      if (b.t === 'table') b.rows.forEach(r => { for (let i = 0; i + 1 < r.length; i++) { const x = String(r[i]).replace(/<[^>]+>/g, ''), t = String(r[i + 1]).replace(/<[^>]+>/g, ''); if (/[ء-ي]/.test(x) && !/[ء-ي]/.test(t)) { const xs = x.split(/\s*[\/،]\s*/), ts = t.split(/\s*[\/,]\s*/); if (xs.length === ts.length) xs.forEach((xx, k) => R.matches(cl(xx), cl(ts[k])) && addLine(xx, ts[k], u)); } } });
    }); })(l.blocks);
    (l.sets || []).forEach(st => (st.items || []).forEach(i => { if (i.x && i.tr && !i.fusha) addLine(i.x, i.tr, u); }));
  });
  (j.test || []).forEach(t => { if (t.x && t.tr) addLine(t.x, t.tr, u); });
}
const best = t => { const m = words.get(String(t).toLowerCase()); if (!m) return null; return Object.keys(m.s).sort((a, b) => m.s[b] - m.s[a])[0]; };
module.exports = { lines, words, best, units, cl };
if (require.main === module) console.log(lines.size + ' lines, ' + words.size + ' words');
