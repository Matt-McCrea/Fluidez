'use strict';
// node tools/desk/build.js <lang>: builds desk/<lang>/data/course.js and data/ch/*.js from tools/desk/src/<lang>/chNN.json + meta.json
const fs = require('fs'), path = require('path');
const { R, writeAll } = require('./lib-out');
const lang = process.argv[2];
if (!lang || lang === 'es') { console.error('usage: node tools/desk/build.js <fr|nl|ru|ar|lev|ga|el>  (es is built by build-es.js)'); process.exit(1); }
const src = process.env.DESK_SRC ? path.resolve(process.env.DESK_SRC) + '/' : R + 'tools/desk/src/' + lang + '/';   // DESK_SRC: chapters somewhere else (a sample)
if (!fs.existsSync(src + 'meta.json')) { console.error('missing ' + src + 'meta.json'); process.exit(1); }
const meta = JSON.parse(fs.readFileSync(src + 'meta.json', 'utf8'));
const files = fs.readdirSync(src).filter(f => /^ch\d+\.json$/.test(f)).sort();
const chapters = files.map(f => JSON.parse(fs.readFileSync(src + f, 'utf8')));
// reading shelves: library-*.json, arrays of chapters with library:true, appended after the units
const libs = [];
fs.readdirSync(src).filter(f => /^library-.*\.json$/.test(f)).sort().forEach(f => { [].concat(JSON.parse(fs.readFileSync(src + f, 'utf8'))).forEach(c => { c.library = true; libs.push(c); }); });
// the bridge unit (bridge.json): a short optional unit first in the course, shown first to a learner who comes from the other desk of the language
// (desk/ar: "From spoken to Standard", for a learner of the Levantine desk; docs/levantine/PLAN.md, The bridge)
if (fs.existsSync(src + 'bridge.json')) { const b = JSON.parse(fs.readFileSync(src + 'bridge.json', 'utf8')); b.bridge = true; b.optional = true; chapters.unshift(b); }
if (lang === 'ga') { const N = require('../ga/noun-info'); chapters.forEach(c => c.lessons.forEach(l => { l.words = l.words.map(w => N.word(w, c.band)); })); const I = require('../ga/inline'); chapters.forEach(c => I.apply(c)); }
// speakers: meta.json, then the casts of the outlines
fs.readdirSync(src).filter(f => /^outline.*\.json$/.test(f)).forEach(f => { (JSON.parse(fs.readFileSync(src + f, 'utf8')).cast || []).forEach(p => { if (p.name && p.sex) { meta.speakers = meta.speakers || {}; if (!meta.speakers[p.name]) meta.speakers[p.name] = p.sex; } if (lang === 'lev' && p.name && p.q) { meta.speakerQ = meta.speakerQ || {}; if (!meta.speakerQ[p.name]) meta.speakerQ[p.name] = p.q; } }); });
{ const un = new Set(); chapters.forEach(c => ['story', 'texts', 'hear'].forEach(k => (c[k] || []).forEach(t => t.paras.forEach(p => p.forEach(x => { if (x.s && !(meta.speakers || {})[x.s]) un.add(x.s + ' (' + c.id + ')'); }))))); if (un.size) console.log('speakers without a sex in meta.json: ' + [...un].join(', ')); }
if (lang === 'ru' || lang === 'ar' || lang === 'lev') { const RD = require('./lib-read'); if (lang === 'ru') RD.ruKeep(chapters, libs, RD.ruHomograph()); else RD.arKeep(chapters); }   // lev keeps marks as ar does (the B1 helping marks)
libs.forEach(c => chapters.push(c));
const sizes = writeAll(meta.lang || lang, meta.name || lang, chapters, { course: Object.assign(meta.speakers ? { speakers: meta.speakers } : {}, lang === 'lev' && meta.speakerQ ? { speakerQ: meta.speakerQ } : {}) });
console.log('built ' + (chapters.length - libs.length) + ' chapters' + (libs.length ? ' and ' + libs.length + ' library shelves' : '') + ' for ' + lang);
Object.keys(sizes).forEach(k => { if (sizes[k] > 400 * 1024) console.log('WARNING over 400KB: ' + k + ' ' + sizes[k]); });
