#!/usr/bin/env node
/* node tools/ga/test-proof.js [-v] [-r]   runs desk/ga/proof.js over every right Irish text of the 68 units (alarms should be none)
 * and over planted mistakes: a fixed list (must all be caught) and the `bad` lines of the fix exercises (-r lists the missed ones). */
'use strict';
const fs = require('fs'), path = require('path'), R = path.join(__dirname, '..', '..'), V = process.argv.includes('-v'), REC = process.argv.includes('-r');
global.window = global.window || {};
window.GA = require(R + '/gaeilge/js/ga-text.js');
require(R + '/desk/ga/data-rooms.js'); require(R + '/gaeilge/data/verbs.js'); require(R + '/gaeilge/data/words.js');
const nouns = window.GA_ROOMS.nouns.trim().split('\n').map(l => l.split('|'));
const { make } = require(R + '/desk/ga/proof.js');
const proof0 = make({ nouns, verbs: window.GA_VERBS, words: window.GA_WORDS, watch: window.GA_ROOMS.watch, forms: window.GA_ROOMS.forms }), proof = t => proof0(t, { spell: true });
let lines = 0, alarms = 0; const byId = {}, bads = [];
function run(where, s) { if (!s) return; lines++; const f = proof(s); f.forEach(x => { alarms++; byId[x.id] = (byId[x.id] || 0) + 1; if (V) console.log(where + ' [' + x.id + '] "' + s.slice(x.start, x.end) + '" ' + x.msg + '\n      ' + s.slice(Math.max(0, x.start - 40), x.end + 40)); }); }
for (let i = 1; i <= 68; i++) {
  const c = JSON.parse(fs.readFileSync(R + '/tools/desk/src/ga/ch' + String(i).padStart(2, '0') + '.json', 'utf8')), w = c.id;
  ['story', 'texts', 'hear'].forEach(k => (c[k] || []).filter(t => t.id !== 'b2-22-t3' /* Mo leabhar meancóg: a text about mistakes, made on purpose */).forEach(t => t.paras.forEach(p => { p.forEach(s => run(t.id, s.x)); run(t.id + ' para', p.map(s => s.x).join(' ')); })));
  (c.dictation || []).forEach(d => d.lines.forEach(s => run(d.id, s.x)));
  (c.back || []).forEach(d => d.sents.forEach(s => run(d.id, s.x)));
  (c.translate || []).forEach(d => d.lines.forEach(s => { run(d.id, s.x); (s.alts || []).forEach(a => run(d.id + ' alt', a)); }));
  (c.talk || []).forEach(d => d.prompts.forEach(p => { run(d.id, p.x); (p.model || []).concat(p.model2 || []).forEach(s => run(d.id, s.x)); }));
  (c.scenes || []).forEach(d => d.turns.forEach(t => { run(d.id, t.npc); t.accept.forEach(a => run(d.id, a)); }));
  (c.writing || []).forEach(d => run(d.id + ' model', d.model));
  (c.lessons || []).forEach(l => { l.blocks.forEach(b => { if (b.t === 'ex') b.items.forEach(s => run(l.id, s.x)); }); l.sets.forEach(s => s.items.forEach(it => { if (s.kind === 'type' || s.kind === 'order') run(l.id, it.x); if (s.kind === 'personal') run(l.id, it.model); if (s.kind === 'fix') { run(l.id, it.x); bads.push([l.id, it.bad, it.x]); } })); });
}
console.log(lines + ' right lines, ' + alarms + ' alarms', byId);
const PLANT = ['Ar an gcúigiú lá de Meitheamh.', 'Bhí sé ar barr an chnoic.', 'Las siad tine cnámh.', 'Léim sé thar an thine.', 'Is maith leat é?', 'Dá bhfuil sé ann, beidh mé sásta.', 'Thug sé an comhairle dom.', 'Bhí na daoine óg ann.', 'Is fear liom tae.', 'Bhí siad ag bailiú adhmad.', 'Tá mé múinteoir.', 'Ceapaim tá mé sásta.', 'Bheinn sásta má chuirfeá an fhoirm chugam.', 'Ba mhaith liom cur isteach leis an bpost.', 'Tá mé ag obair mar tuairisceoir.', 'Léigh mé é sa páipéar.', 'Bhí mé ann trí bliain.', 'Chuir mé isteach an foirm iarratas.', 'Tá mé ag foghlaim an Gaeilge.', 'Ceapaim go tá sé ann.', 'Scríobh mé faoi bean a bhí ann.', 'Beidh mé ann dé Sathairn.', 'Tá mo cara anseo.', 'Chuaigh mé le an fear.', 'Ní tá mé ann.', 'Níor bris mé é.', 'Nuair bhí mé óg bhí mé ann.', 'Tá mé ocras anois.', 'Bhí siad ina cónaí i Gaillimh.', 'Dé Aoine a bhí ann.', 'Tá trí leabhair agam.', 'Bhí an bean ag caint.', 'Bhí mé tuirseach so chuaigh mé abhaile.', 'Bhí sé ann but níor labhair sé.', 'Tá cat agam mór.', 'Is mé an-tuirseach.', 'Tá mé ag dul go an siopa.', 'Fuair mé job nua.', 'Tá seacht n-euro ar an mbord.', 'Tá ocht gcent agam.', 'Bhí ocht vóta déag ina choinne.', 'Seo duit ceithre euro dhéag.', 'Ní bhfaigheann sé suíochán.'];
const RIGHT = []; ['Cosnaíonn sé seacht cent.', 'Tá trí cent agam.', 'Tá deich euro agam.', 'Seo duit ceithre euro déag.', 'Bhí ocht vóta dhéag ina choinne.', 'Tá trí bliana déag ann.', 'Ní bhfaighidh sé é.', 'Ní fhaigheann sé é.'].forEach(s => RIGHT.push(s));
// panel r4: a number after tá is still a number (and the hint after ceithre páistí leads to no second mistake); scríobh dom é, glaoigh amach, trí through
['Tá ceithre pháistí agam.', 'Tá trí chapaill sa pháirc.', 'Bhí cúig chailíní ag an doras.'].forEach(s => PLANT.push(s));
['Scríobh sé dom é.', 'Ghlaoigh sé na huimhreacha amach.', 'Chuaigh sé trí pháirceanna móra.', 'Tá ceithre pháiste agam.', 'Tá trí chapall sa pháirc.'].forEach(s => RIGHT.push(s));
let miss = 0; PLANT.forEach(p => { const f = proof(p); if (!f.length) { miss++; console.log('MISSED: ' + p); } else if (V) console.log('caught: ' + p + '  ' + f.map(x => '"' + p.slice(x.start, x.end) + '" ' + x.msg).join(' / ')); });
RIGHT.forEach(s => { if (proof(s).length) { miss++; console.log('FALSE ALARM: ' + s); } }); ['euro', 'déag'].forEach(k => { if (byId[k]) { miss++; console.log('a right line breaks the rule of ' + k + ' (-v shows it)'); } });
let got = 0; bads.forEach(b => { if (proof(b[1]).length) got++; else if (REC) console.log('not caught: ' + b[1] + '  |  ' + b[2]); });
console.log('planted list: ' + (PLANT.length - miss) + ' of ' + PLANT.length + '; fix lines caught: ' + got + ' of ' + bads.length);
// r3 (docs/panel/r3/learner-ga.md MAJOR 9): the mistakes each unit warns of, in learners' own texts, are found; and every Watch out line's own mistake
const R3 = ['Is mé dalta.', 'Tá mé ag foghlaim Gaelige.', 'Tá sé an deacair.', 'Tá mé go sásta.', 'Is múinteoir sí.', 'Is as Éire í.', 'Tá mé ag dul go dtí an bhanc.', 'Tá sé páistí acu.', "Tá m'deirfiúr anseo.",
  "D'íoc mé don bpost.", 'Níor scríobh éinne dom.', 'Ghlaoigh mé an oifig.', 'Deirtear tá an caisleán sean.', 'Mharaíodh í ag a fear.', 'Ba mhaith liom í a feiceáil.', 'Tá formhór de na daoine sásta.', 'Tá líon na bpáiste ag titim.', 'Tá beirt fir anseo.', 'Tá na muintir sásta.',
  'Dúirt sé go chonacthas é.', 'Tá trí leabhair agam.', 'Dúirt sé gur d\'fhág sé.', 'Tá na lucht féachana sásta.', 'Is mé tuirseach.'];
R3.forEach(x => { const f = proof(x); if (!f.length) { miss++; console.log('r3 MISSED: ' + x); } else if (V) console.log('r3 caught: ' + x + '  ' + f.map(y => y.msg).join(' / ')); });
if (!/Níl sé deacair/.test(JSON.stringify(proof('Níl sé go deacair.')))) { miss++; console.log('the go-adj hint should use the learner\'s own verb and person'); }
if (/go-tá/.test(JSON.stringify(proof('Dúirt sé go chonacthas é.'))) === false) { miss++; console.log('go chonacthas should ask for the form after go'); }
let wn = 0, wm = 0; window.GA_ROOMS.watch.forEach(w => { wn++; const t = w[0].charAt(0).toUpperCase() + w[0].slice(1) + '.'; if (!proof(t).length) { wm++; if (REC) console.log('watch not found: ' + t); } });
console.log('Watch out mistakes found: ' + (wn - wm) + ' of ' + wn);
process.exit(miss || wm || alarms > 5 ? 1 : 0);
