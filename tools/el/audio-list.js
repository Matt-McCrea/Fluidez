#!/usr/bin/env node
/* Every text Áptaista can play, as JSON lines {text, v, kind, slow, voice?}, for
 * tools/el/build-audio.py. Letters and the letters games first (they are precached).
 * voice: for a dialogue line, who says it, as "f0", "f1", "m0".. (sex and variant);
 * the same text read elsewhere keeps that voice (one clip per text). */
'use strict';
const path = require('path');
const fs = require('fs');
const D = path.join(__dirname, '..', '..', 'ellinika', 'data');
const load = f => { const p = path.join(D, f); if (!fs.existsSync(p)) return null; delete require.cache[p]; return require(p); };
const out = new Map();
const add = (text, kind, slow, voice) => {
  text = String(text || '').trim(); if (!text) return;
  const k = text + '|el';
  if (!out.has(k)) out.set(k, { text, v: 'el', kind, slow: !!slow, voice: voice || null });
};

const L = load('letters.js');
if (L) {
  L.EL_LETTERS.forEach(l => add(l.nm, 'letter', true));
  L.EL_LESSONS.forEach(les => (les.words || []).forEach(w => add(w.el, 'letter', true)));
}
const AB = load('abc.js');
if (AB) {
  AB.words.forEach(w => add(w.el, 'abc', true));
  AB.twins.forEach(p => p.forEach(w => add(w.el, 'abc', true)));
  (AB.homophones || []).forEach(p => p.forEach(w => add(w.el, 'abc', true)));
  AB.syll.forEach(s => add(s.t, 'abc', true));
  Object.values(AB.ex || {}).forEach(a => a.forEach(w => add(w[0], 'abc', true)));
}
// who says what in the speak packs' dialogues (by the cast's sex; roles not named take a man)
const FEM = { Eleni: 'f0', Anna: 'f1', 'a woman': 'f1' };
const MAN = { Nikos: 'm0', 'a man': 'm1', 'Nikos, then Mrs Eleni': 'm0' };
const P = load('phrases.js') || [];
const byId = new Map(P.map(p => [p.id, p]));
const S = load('speak.js') || [];
const dlg = new Map();
S.forEach(pack => (pack.dialogue || []).forEach(d => {
  const nm = (pack.cast || {})[d.who] || d.who, p = byId.get(d.id);
  if (p && !dlg.has(p.el)) dlg.set(p.el, FEM[nm] || MAN[nm] || 'm2');
}));
P.forEach(p => add(p.el, 'phrase', false, dlg.get(p.el)));
const W = load('words.js'); if (W) W.forEach(w => add(w.el, 'word'));
const CV = load('conversations.js'); if (CV) CV.forEach(c => (c.lines || []).forEach(l => {   // the learner's side (c.you) the plain voice of its sex, the other side the variant; a text recorded earlier keeps its clip
  const sx = (c.sex || {})[l.who] === 'f' ? 'f' : 'm';
  add(l.el, 'phrase', false, sx + (l.who === c.you ? '0' : '1'));
}));
// gap sentences, read whole with the answer in place
global.window = global.window || {};
['rimata', 'opsi', 'ptoseis', 'epitheta', 'arithmoi', 'antonymies'].forEach(k => {
  const f = path.join(D, `gaps-${k}.js`);
  if (!fs.existsSync(f)) return;
  window.EL_BANK = []; delete require.cache[f]; require(f);
  window.EL_BANK.forEach(g => add(g.q.replace(/___+/, g.a), 'sentence'));
});
for (const x of out.values()) process.stdout.write(JSON.stringify(x) + '\n');
