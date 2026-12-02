// Puts tools/lang-scenes/*.txt into tools/desk/src/<lang>/chNN.json. node tools/lang-scenes/apply.js [ga|ru|ar ...]
'use strict';
const fs = require('fs'), path = require('path'), L = require('./lib'), SRC = path.resolve(__dirname, '../desk/src') + '/', only = process.argv.slice(2);
const todo = {}; L.files().forEach(f => { const l = L.langOf(f); if (only.length && !only.includes(l)) return; Object.assign(todo[l] = todo[l] || {}, L.parse(f)); });
Object.keys(todo).forEach(lang => { let n = 0; const found = {};
  fs.readdirSync(SRC + lang).filter(f => /^ch\d+\.json$/.test(f)).forEach(f => {
    const txt = fs.readFileSync(SRC + lang + '/' + f, 'utf8'), j = JSON.parse(txt); let hit = 0;
    j.scenes.forEach(s => { const o = todo[lang][s.id]; if (!o) return; found[s.id] = 1; s.turns = s.turns.map((t, i) => { if (!o[i + 1]) return t; hit++; return L.turn(t, o[i + 1], lang); }); });
    if (!hit) return; n += hit; const ind = /^\{\n( +)/.exec(txt); const out = JSON.stringify(j, null, ind ? ind[1].length : 0) + (txt.endsWith('\n') ? '\n' : ''); if (out !== txt) fs.writeFileSync(SRC + lang + '/' + f, out);
  });
  Object.keys(todo[lang]).forEach(id => { if (!found[id]) console.log('no such scene: ' + lang + ' ' + id); });
  console.log(lang + ': ' + n + ' turns');
});
