// Spanish conversations: every y reply of tools/es-scenes/*.txt is accepted by the desk page's own code, every n reply refused.
// node tools/test-es-scenes.js [file or scene id ...]   (runs from the texts and data/scenes, no build needed). --todo lists turns not written yet.
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm'), R = path.join(__dirname, '..') + '/', L = require('./es-scenes/lib');
global.window = global; global.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
global.document = { createElement: () => ({ style: {}, appendChild() {}, addEventListener() {}, classList: { add() {}, remove() {} } }), addEventListener() {} };
global.Desk = { lang: null };
['data/verbs.js', 'data/vocab.js', 'data/idioms.js', 'data/connectors.js', 'data/word-rank.js', 'js/lib.bundle.js', 'js/engine.js', 'js/checker.js', 'desk/es/data/words.js', 'desk/es/proof.js', 'desk/es/lang.js',
  'data/scenes/a1.js', 'data/scenes/a2.js', 'data/scenes/b1.js', 'data/scenes/b2.js', 'data/scenes/c1.js'].forEach(f => vm.runInThisContext(fs.readFileSync(R + f, 'utf8'), { filename: f }));
const D = global.Desk; D.lang = window.ES_LANG; D.grade = D.grade || D.lang.grade; D.check = D.check || D.lang.check;
/* the page's own accepted(), cut out of desk/core/pages.js */
const pg = fs.readFileSync(R + 'desk/core/pages.js', 'utf8');
const fn = name => { const a = pg.search(new RegExp('\\n\\s*function ' + name + '\\(')); if (a < 0) throw new Error('pages.js has no ' + name); const open = pg.indexOf('{', a); let d = 0, i = open; for (; i < pg.length; i++) { if (pg[i] === '{') d++; else if (pg[i] === '}' && !--d) break; } return pg.slice(a, i + 1); };
const stop = /\n\s*var STOP = .*;/.exec(pg.slice(pg.indexOf("D.screen('part:scene'")))[0];
let errors = 0, n = 0; const bad = m => { errors++; console.log('  ' + m); };
let acc = fn('accepted'); if (!/!\(?t\.free/.test(acc)) bad('desk/core/pages.js accepted(): the coverage test must not apply to turns with free');
const run = new Function('D', fn('fold') + fn('toks') + stop + fn('contentWords') + fn('coverage') + fn('accentFixes') + acc + '\nreturn accepted;')(D);
const all = {}; ['A1', 'A2', 'B1', 'B2', 'C1'].forEach(b => window['SCENES_' + b].forEach(s => { all[s.id] = s; }));
const args = process.argv.slice(2).filter(a => a[0] !== '-'), seen = {};
L.files().forEach(f => { let src; try { src = L.parse(f); } catch (e) { bad(e.message); return; }
  Object.keys(src).forEach(id => {
    if (seen[id]) bad(id + ' is in two files'); seen[id] = src[id];
    if (args.length && !args.includes(id) && !args.includes(path.basename(f))) return;
    const sc = all[id]; if (!sc) { bad(id + ': no such scene'); return; }
    Object.keys(src[id]).forEach(tid => {
      const o = src[id][tid], t0 = sc.turns.find(t => t.id === tid), at = o.at + id + ' ' + tid + ': '; if (!t0) { bad(at + 'no such turn'); return; }
      o.drop.forEach(x => { if (!t0.accept.includes(x) && !t0.free) bad(at + 'drop: not a model: ' + x); });
      const t = { free: true, intent: o.intent || t0.intent, require: o.req, accept: t0.accept.filter(x => !o.drop.includes(x)).concat(o.plus) };
      if (!o.req.some(r => /^(regex|question)$/.test(r.type))) bad(at + 'nothing is asked for');
      if (o.y.length < 5) bad(at + 'five y replies, has ' + o.y.length); if (o.n.length < 2) bad(at + 'two n replies, has ' + o.n.length);
      if (new Set(o.y).size < o.y.length) bad(at + 'a y reply twice');
      o.req.forEach(r => { if (!r.label || /[–—]/.test(r.label) || /!t/.test(r.label)) bad(at + 'label'); });
      const free = Object.assign({}, t, { accept: [] });
      o.y.forEach(y => { n++; const r = run(free, y); if (!r.ok) bad(at + 'REFUSED "' + y + '"  (missing: ' + (r.missing || []).map(m => m.label).join('; ') + ')'); });
      t.accept.forEach(y => { n++; const r = run(free, y); if (!r.ok) bad(at + 'a MODEL fails the checks: "' + y + '"  (' + (r.missing || []).map(m => m.label).join('; ') + ')'); });
      o.n.forEach(y => { n++; const r = run(t, y); if (r.ok) bad(at + 'ACCEPTED wrong reply "' + y + '"'); });
    });
  }); });
const served = Object.values(all).filter(s => !s.review && s.d != null), left = served.filter(s => !seen[s.id] || s.turns.some(t => !seen[s.id][t.id]));
if (!args.length) { if (left.length) bad(left.length + ' scenes not written yet' + (process.argv.includes('--todo') ? ': ' + left.map(s => s.id).join(' ') : ''));
  served.forEach(s => s.turns.forEach(t => { if (seen[s.id] && seen[s.id][t.id] && !t.free) bad(s.id + ' ' + t.id + ': data/scenes is behind, run tools/es-scenes/apply.js'); })); }
console.log(n + ' replies checked, ' + errors + ' problems'); process.exit(errors ? 1 : 0);
