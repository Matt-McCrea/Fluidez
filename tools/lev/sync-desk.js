/* node tools/lev/sync-desk.js   copies read.js, conj.js and say.js to desk/lev/lib/ (the desk is served on its own, tools/ is not): window.LevRead, LevConj, LevSay.
 * node tools/lev/sync-desk.js --check   exits 1 if a copy differs from its source (tools/test-desk-lev.js runs it). */
'use strict';
const fs = require('fs'), path = require('path'), R = path.resolve(__dirname, '../..') + '/', check = process.argv.includes('--check');
const head = f => '/* COPY of tools/lev/' + f + ' made by tools/lev/sync-desk.js. Edit the original and run it again. */\n';
let bad = 0;
['read.js', 'conj.js', 'say.js'].forEach(f => {
  const want = head(f) + fs.readFileSync(R + 'tools/lev/' + f, 'utf8'), to = R + 'desk/lev/lib/' + f;
  if (check) { if (!fs.existsSync(to) || fs.readFileSync(to, 'utf8') !== want) { console.error('desk/lev/lib/' + f + ' is not a copy of tools/lev/' + f); bad++; } return; }
  fs.mkdirSync(path.dirname(to), { recursive: true }); fs.writeFileSync(to, want);
});
if (!check) console.log('copied read.js, conj.js, say.js to desk/lev/lib/');
process.exit(bad ? 1 : 0);
