// Prints served scenes for reading: node tools/es-scenes/dump.js a1 0 20 (band, from, to)
'use strict';
const fs = require('fs'), R = require('path').resolve(__dirname, '../..') + '/data/scenes/'; global.window = {};
const [b, from, to] = process.argv.slice(2); (0, eval)(fs.readFileSync(R + b + '.js', 'utf8'));
window['SCENES_' + b.toUpperCase()].filter(s => !s.review && s.d != null).slice(+from || 0, +to || 999).forEach(s => {
  console.log('\n# ' + s.id + ' ' + s.title + '\nBRIEF ' + s.brief);
  s.turns.forEach(t => { console.log('@ ' + t.id + '\n  NPC ' + t.npc + '\n  INTENT ' + t.intent); t.accept.forEach(a => console.log('  MODEL ' + a));
    console.log('  OLD ' + (t.require || []).map(r => r.label || [r.type, r.inf, r.tense, r.person, r.word, r.words, r.trigger].filter(Boolean).join(' ')).join(' | ')); });
});
