// Writes tools/es-scenes/*.txt into data/scenes/*.js (require, accept, intent, free). Run again after any change: node tools/es-scenes/apply.js
'use strict';
const fs = require('fs'), path = require('path'), L = require('./lib'), R = path.resolve(__dirname, '../..') + '/data/scenes/';
const src = {}; L.files().forEach(f => Object.entries(L.parse(f)).forEach(([id, s]) => { if (src[id]) throw new Error(id + ' in two files'); src[id] = s; }));
global.window = {}; const used = new Set();
['a1', 'a2', 'b1', 'b2', 'c1'].forEach(b => {
  const file = R + b + '.js', text = fs.readFileSync(file, 'utf8'); (0, eval)(text);
  const list = window['SCENES_' + b.toUpperCase()], head = text.slice(0, text.indexOf('['));
  list.forEach(s => { const sc = src[s.id]; if (!sc) return; used.add(s.id);
    Object.keys(sc).forEach(id => { if (!s.turns.some(t => t.id === id)) throw new Error(s.id + ' has no turn ' + id); });
    s.turns.forEach(t => { const o = sc[t.id]; if (!o) return;
      t.require = o.req; t.free = true; if (o.intent) t.intent = o.intent;
      t.accept = t.accept.filter(a => !o.drop.includes(a)); o.plus.forEach(p => { if (!t.accept.includes(p)) t.accept.push(p); });
    }); });
  const sep = /\},\n\{/.test(text) ? ',\n' : ','; fs.writeFileSync(file, head + '[\n' + list.map(x => JSON.stringify(x)).join(sep) + '\n];\n');
});
Object.keys(src).forEach(id => { if (!used.has(id)) throw new Error('no scene ' + id); });
console.log(used.size + ' scenes written');
