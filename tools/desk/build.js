'use strict';
// node tools/desk/build.js <lang>: builds desk/<lang>/data/course.js and data/ch/*.js from tools/desk/src/<lang>/chNN.json + meta.json
const fs = require('fs'), path = require('path');
const { R, writeAll } = require('./lib-out');
const lang = process.argv[2];
if (!lang || lang === 'es') { console.error('usage: node tools/desk/build.js <fr|nl|ru|ar|ga>  (es is built by build-es.js)'); process.exit(1); }
const src = R + 'tools/desk/src/' + lang + '/';
if (!fs.existsSync(src + 'meta.json')) { console.error('missing ' + src + 'meta.json'); process.exit(1); }
const meta = JSON.parse(fs.readFileSync(src + 'meta.json', 'utf8'));
const files = fs.readdirSync(src).filter(f => /^ch\d+\.json$/.test(f)).sort();
const chapters = files.map(f => JSON.parse(fs.readFileSync(src + f, 'utf8')));
const sizes = writeAll(meta.lang || lang, meta.name || lang, chapters, { course: meta.speakers ? { speakers: meta.speakers } : {} });
console.log('built ' + chapters.length + ' chapters for ' + lang);
Object.keys(sizes).forEach(k => { if (sizes[k] > 400 * 1024) console.log('WARNING over 400KB: ' + k + ' ' + sizes[k]); });
