/* The agreement bank and the A1 plural and vowel sentences: the spec's gate, the counts, and
 * answers that agree with words.js and verbs.js. */
const fs = require('fs'), path = require('path');
module.exports = ({ AR, eq, ROOT }) => {
  const D = path.join(ROOT, 'arabiya', 'data');
  global.window = { AR_BANK: [] };
  ['mutabaqa', 'jumu', 'harakat'].forEach(k => { const f = path.join(D, `gaps-${k}.js`); delete require.cache[f]; require(f); });
  const all = window.AR_BANK, V = require(path.join(D, 'verbs.js')), W = require(path.join(D, 'words.js'));
  const order = s => s.replace(/([ً-ِْ])ّ/g, 'ّ$1');
  const verbs = new Map(V.map(v => [order(v.v), v])), gender = {};
  W.forEach(w => { if (w.pos === 'n' && !gender[order(w.ar)]) gender[order(w.ar)] = w.g; });
  const mu = all.filter(x => x.k === 'mutabaqa'), sent = mu.concat(all.filter(x => x.k !== 'mutabaqa' && x.b === 'A1'));
  const n = (k, b) => all.filter(x => x.k === k && (!b || x.b === b)).length;
  eq(n('mutabaqa') >= 300, true, 'mutabaqa: at least 300 items');
  ['A1', 'A2', 'B1'].forEach(b => eq(n('mutabaqa', b) >= 60, true, 'mutabaqa: items at ' + b));
  eq(n('jumu', 'A1') >= 80, true, 'jumu: 80 A1 plurals');
  eq(n('harakat', 'A1') >= 60, true, 'harakat: 60 A1 items');
  const ids = new Set();
  let bad = 0;
  sent.forEach(x => {
    const say = m => { bad++; eq(x.q, null, `${x.k} (${m}) ${x.a}`); };
    if ((x.q.match(/___/g) || []).length !== 1) say('one gap');
    const len = x.q.split(/\s+/).length; if (len < 2 || len > 12) say('length');
    if (x.o.length !== 4 || x.o.indexOf(x.a) === -1) say('four options');
    if (new Set(x.k === 'harakat' ? x.o : x.o.map(AR.strip)).size !== 4) say('distinct options');
    if (/[-–—{}]/.test(x.e + x.w + x.c)) say('dash or stray brace');
    if (x.w.length > 110) say('why too long');
    if (AR.unvowelled(x.q.replace('___', ' ')).length || x.o.some(o => AR.unvowelled(o).length)) say('vowels');
    const id = x.k + x.q + (x.i || ''); if (ids.has(id)) say('repeat'); ids.add(id);
  });
  mu.forEach(x => {
    if (x.v) {
      const v = verbs.get(x.v), f = v && v.f[/past$/.test(x.c) ? 'madi' : 'mudari'][x.p];
      eq(f && x.a.replace(/تِ$/, 'تْ'), f, 'mutabaqa verb ' + x.q);
    } else if (x.t === 'adj' || x.t === 'pred' || x.t === 'def') {
      eq(/ة/.test(x.a), gender[x.n] === 'f', 'mutabaqa gender ' + x.q + ' ' + x.a);
    } else if (x.t === 'things') eq(/ة.?$/.test(x.a), true, 'things take the feminine singular: ' + x.q);
  });
  return `${mu.length} agreement items, ${n('jumu', 'A1')} A1 plurals, ${n('harakat', 'A1')} A1 vowels`;
};
