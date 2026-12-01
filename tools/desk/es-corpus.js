'use strict';
/* All the Spanish a learner can click in desk/es: [{t: text, src}] in order, and a token count that keeps capitals. */
const fs = require('fs'), vm = require('vm'), path = require('path'), R = path.resolve(__dirname, '../..') + '/';
exports.texts = function () {
  const out = [], dir = R + 'desk/es/data/ch/';
  fs.readdirSync(dir).filter(f => /\.js$/.test(f)).sort().forEach(f => {
    let ch; vm.runInNewContext(fs.readFileSync(dir + f, 'utf8'), { Desk: { chapter(x) { ch = x; } } });
    const add = (t, k) => { if (t && typeof t === 'string') out.push({ t, src: f.slice(0, -3) + ' ' + k }); };
    (ch.story || []).concat(ch.texts || []).forEach(s => { (s.paras || []).forEach(p => p.forEach(x => add(x.x, 'text'))); (s.gloss || []).forEach(g => add(g.x, 'gloss')); });
    (ch.back || []).forEach(b => b.sents.forEach(s => add(s.x, 'back')));
    (ch.dictation || []).concat(ch.translate || []).forEach(b => b.lines.forEach(s => add(s.x, 'lines')));
    (ch.writing || []).forEach(w => add(w.model, 'model'));
    (ch.scenes || []).forEach(s => s.turns.forEach(t => add(t.npc, 'scene')));
    (ch.lessons || []).forEach(l => {
      (l.words || []).forEach(w => add(w.x, 'words'));
      const bl = a => (a || []).forEach(b => { (b.items || []).forEach(i => i && typeof i === 'object' && add(i.x, 'ex')); if (b.t === 'tabs') b.tabs.forEach(t => bl(t.blocks)); });
      bl(l.blocks);
      (l.sets || []).forEach(s => (s.items || []).forEach(i => { if (i.x && !/\([a-z][^)]*\)/i.test(i.x)) add(i.x, 'set'); add(i.model, 'set'); }));
    });
  });
  return out;
};
exports.count = function (texts) {
  const low = new Map(), cap = new Map(), ex = new Map(); let n = 0;
  texts.forEach(({ t, src }) => { const re = /[\p{L}\p{M}]+/gu; let m; while ((m = re.exec(t))) { n++; const w = m[0].toLowerCase(); low.set(w, (low.get(w) || 0) + 1); const start = /(^|[.!?…:¿¡"“«]\s*|\n\s*)$/.test(t.slice(0, m.index)); if (m[0] !== w && !start) cap.set(w, (cap.get(w) || 0) + 1); if (!ex.has(w)) ex.set(w, src + ': ' + t.slice(Math.max(0, m.index - 30), m.index + 40).replace(/\n/g, ' ')); } });
  return { low, cap, ex, n };
};
exports.load = function (all) {
  global.window = global; global.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
  global.document = global.document || { createElement: () => ({ style: {}, appendChild() {}, addEventListener() {}, classList: { add() {}, remove() {} } }), addEventListener() {} };
  ['data/verbs.js', 'data/vocab.js', 'data/idioms.js', 'data/connectors.js', 'data/word-rank.js', 'js/lib.bundle.js', 'js/engine.js', 'desk/es/data/dict-extra.js', 'desk/es/data/lookup.js', 'desk/es/lookup.js'].concat(all ? ['js/checker.js', 'desk/es/data/words.js', 'desk/es/proof.js', 'desk/es/lang.js'] : []).forEach(f => { if (fs.existsSync(R + f)) vm.runInThisContext(fs.readFileSync(R + f, 'utf8'), { filename: f }); });
  return global.ESLookup;
};
