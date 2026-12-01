'use strict';
/* node tools/review/new-round.js <lang>: files the marks away as round-N.json and starts the next round with a clean sheet. Analyse first. */
var fs = require('fs'), path = require('path'), lang = process.argv[2] || 'es', d = path.resolve(__dirname, '../../review', lang), f = path.join(d, 'marks.json');
var o = JSON.parse(fs.readFileSync(f, 'utf8')), n = o.round || 1;
fs.copyFileSync(f, path.join(d, 'round-' + n + '.json')); if (fs.existsSync(path.join(d, 'report.md'))) fs.copyFileSync(path.join(d, 'report.md'), path.join(d, 'round-' + n + '.md'));
fs.writeFileSync(f + '.tmp', JSON.stringify({ lang: lang, round: n + 1, rev: (o.rev || 0) + 1, marks: [], pages: {}, general: '', saved: Date.now() })); fs.renameSync(f + '.tmp', f);
console.log('round ' + n + ' filed, round ' + (n + 1) + ' open');
