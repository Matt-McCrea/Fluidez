'use strict';
// node tools/fr/order-alts.js fr|nl : the other right orders of tools/<lang>/src/order-alts.txt onto every order item (chips) and typed item
// of tools/desk/src/<lang>/chNN.json with that sentence. An order must use the same words as the sentence. Run before the desk build.
const fs = require('fs'), path = require('path'), lang = process.argv[2], R = path.resolve(__dirname, '..') + '/';
const key = s => s.toLowerCase().replace(/[.,?!]/g, ' ').replace(/’/g, "'").split(/\s+/).filter(Boolean).sort().join(' ');
const map = {}; let bad = 0;
fs.readFileSync(R + lang + '/src/order-alts.txt', 'utf8').split('\n').forEach((l, i) => { if (!l.trim() || l.startsWith('//')) return; const p = l.split(' | ').map(x => x.trim());
  const ok = p.slice(1).filter(a => { if (key(a) === key(p[0])) return true; bad++; console.log('order-alts.txt:' + (i + 1) + ': not the same words: ' + a); return false; }); map[p[0]] = ok; });
let n = 0, used = {};
fs.readdirSync(R + 'desk/src/' + lang).filter(f => /^ch\d+\.json$/.test(f)).forEach(f => { const file = R + 'desk/src/' + lang + '/' + f, d = JSON.parse(fs.readFileSync(file, 'utf8'));
  (function w(o, kind) { if (!o || typeof o !== 'object') return; if (Array.isArray(o)) return o.forEach(z => w(z, kind)); if (o.items && o.kind) kind = o.kind;
    if (typeof o.x === 'string' && (o.chips || kind === 'type') && map[o.x]) { used[o.x] = 1; map[o.x].forEach(a => { o.alts = o.alts || []; if (!o.alts.includes(a)) { o.alts.push(a); n++; } }); }
    Object.keys(o).forEach(k => w(o[k], kind)); })(d, '');
  fs.writeFileSync(file, JSON.stringify(d, null, 1) + '\n'); });
Object.keys(map).forEach(x => { if (!used[x]) { bad++; console.log('no item with: ' + x); } });
console.log(lang + ': ' + n + ' orders added' + (bad ? ', ' + bad + ' problems' : '')); process.exit(bad ? 1 : 0);
