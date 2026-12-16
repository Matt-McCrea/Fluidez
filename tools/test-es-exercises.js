// Spanish desk, built pages: sets go from easy to hard, the present tense has every ending, B2 and C1 stories have enough questions (C1 in
// Spanish), each level's first instalment has "The story so far", and no recap of any desk tells its own instalment. node tools/test-es-exercises.js
'use strict';
const fs = require('fs'), R = require('path').join(__dirname, '..') + '/';
let errors = 0; const ok = (c, m) => { if (!c) { errors++; console.log('  ' + m); } };
const chapters = lang => fs.readdirSync(R + 'desk/' + lang + '/data/ch').filter(f => !/^lib-/.test(f)).sort().map(f => { let ch; new Function('Desk', fs.readFileSync(R + 'desk/' + lang + '/data/ch/' + f, 'utf8'))({ chapter: x => { ch = x; } }); return ch; });
const RANK = { choose: 0, match: 0, gap: 1, order: 2, fix: 3, type: 3, personal: 4 }, es = chapters('es');
es.filter(c => /^a[12]-/.test(c.id)).forEach(c => c.lessons.forEach(l => l.sets.forEach((s, i) => i && ok(RANK[s.kind] >= RANK[l.sets[i - 1].kind], c.id + ' ' + l.id + ': ' + s.kind + ' after ' + l.sets[i - 1].kind))));
const pres = es[0].lessons.find(l => l.id === 'presente').sets.find(s => s.kind === 'gap').items.map(i => i.x);
['o', 'as', 'a', 'amos', 'an', 'es', 'e', 'emos', 'en', 'imos'].forEach(e => ok(pres.some(x => x.endsWith(e)), 'presente: no gap ends in ' + e));
const spanish = q => /^[¿«]|[áéíóúñ]|\b(el|la|los|que|de|por|en)\b/i.test(q);
es.forEach(c => c.story.forEach(s => { if (/^(b2|c1)/.test(c.id)) ok(s.questions.length >= 6, s.id + ': ' + s.questions.length + ' questions'); if (/^c1/.test(c.id)) s.questions.forEach(q => ok(spanish(q.q), s.id + ': not in Spanish: ' + q.q)); }));
['a2-01', 'b1-01', 'b2-01', 'c1-01'].forEach(id => { const s = es.find(c => c.id === id).story[0]; ok(s.recap, id + ': no story so far'); });
/* a pick of a B2 or C1 test of these units is not also in its lesson */
es.filter(c => /^(b2-(0\d|1[0-2])|c1-(0\d|10))$/.test(c.id)).forEach(c => { const ks = new Set([].concat(...c.lessons.map(l => [].concat(...l.sets.filter(s => s.kind === 'choose').map(s => s.items.map(i => i.q + i.options[0])))))); c.test.forEach(t => t.kind === 'choose' && ok(!ks.has(t.q + t.options[0]), c.id + ': test repeats ' + t.q)); });
/* a recap stands on the instalment after the one it tells: the first instalment of a desk has none, and no recap opens with a name its own pages bring in */
['fr', 'nl', 'ru', 'ar', 'ga'].forEach(l => { const cs = chapters(l).filter(c => !c.bridge); ok(!cs[0].story[0].recap, l + ': the first instalment has a recap'); });
const said = { fr: ['a1-08', 'line of towns'], ru: ['a1-11', 'took the letter home'], ar: ['a1-10', 'find Musa in'], ga: ['a1-12', 'comes to N'] };
Object.keys(said).forEach(l => { const c = chapters(l).find(x => x.id === said[l][0]); ok(!String(c.story[0].recap || '').includes(said[l][1]), l + ' ' + c.id + ': the recap tells its own instalment'); });
console.log(errors + ' problems'); process.exit(errors ? 1 : 0);
