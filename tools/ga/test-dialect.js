#!/usr/bin/env node
/* node tools/ga/test-dialect.js: typed answers in other forms of Irish (desk/ga/dialect.js) are taken, mistakes are not. */
'use strict';
const fs = require('fs'), path = require('path'), R = path.join(__dirname, '..', '..') + '/';
const GA = require(R + 'gaeilge/js/ga-text.js'), V = require(R + 'gaeilge/data/verbs.js'), D = require(R + 'desk/ga/dialect.js');
const m = D.make({ verbs: V, GA });
let n = 0, bad = 0; const ok = (c, t) => { n++; if (!c) { bad++; console.log('FAIL ' + t); } };
[ // [typed, model, kind]
  ['Toisc go rabh an doras dúnta', 'Toisc go raibh an doras dúnta.', 'dialect'], ['go rabh maith agat', 'Go raibh maith agat.', 'dialect'],
  ['Cuirfidh mé scairt ort', 'Cuirfidh mé glaoch ort.', 'same'], ['An ndéanfá fabhar dúinn?', 'An ndéanfá gar dúinn?', 'same'],
  ['Chuaigh muid abhaile.', 'Chuamar abhaile.', 'dialect'], ['Chuamar abhaile', 'Chuaigh muid abhaile.', 'same'], ['Rachaidh muid ann', 'Rachaimid ann.', 'dialect'], ['Ní fhaca muid é', 'Ní fhacamar é.', 'dialect'],
  ['Bhíos sásta', 'Bhí mé sásta.', 'dialect'], ['Chuireadar an litir sa phost', 'Chuir siad an litir sa phost.', 'dialect'], ["Cheannaíos carr", 'Cheannaigh mé carr.', 'dialect'], ['An rabhais ann?', 'An raibh tú ann?', 'dialect'],
  // panel r2 (docs/panel/r2/learner-ga.md)
  ['Tá cóip dhen tuarascáil agam', 'Tá cóip den tuarascáil agam.', 'dialect'], ['Dia dhíbh', 'Dia daoibh.', 'dialect'], ['Abair léithi gur ghlaoigh mé', 'Abair léi gur ghlaoigh mé.', 'dialect'], ['Dúirt sé go ngabhfadh sé ann', 'Dúirt sé go rachadh sé ann.', 'dialect'], ['ngabhfadh', 'rachadh', 'dialect'],
  ['gur cailleadh t\'athair', 'gur cailleadh d\'athair', 'dialect'], ['Tá mé ag castáil le Seán amáireach', 'Tá mé ag casadh le Seán amárach.', 'dialect'], ['Níl an líne sin ins an leagan seo', 'Níl an líne sin sa leagan seo.', 'dialect'], ['Rachaidh muid sul má thiocfas sé', 'Rachaimid sula dtiocfaidh sé.', 'dialect'], ['hIompraíodh é', 'Iompraíodh é.', 'dialect'],
  ['Tá mé ag ceapadh gurb é an lá is fearr é', 'Ceapaim gurb é an lá is fearr é.', 'same'], ['Mheas mé go raibh tú ag baile', 'Cheap mé go raibh tú sa bhaile.', 'same'], ['mheas', 'cheap', null], ['Tá carr Sheáin lasmuigh', 'Tá carr Sheáin amuigh.', 'same'], ['Casadh máthair Mháire orm inné', 'Bhuail mé le máthair Mháire inné.', 'same'], ['Dúirt siad go mbeidís deireanach', 'Dúirt siad go mbeidís déanach.', 'same'],
  ['Comhghairdeachas ó chroí leat', 'Comhghairdeas ó chroí leat.', 'same'], ['Ní chreidimse i bpúcaí', 'Ní chreidim i bpúcaí.', 'same'], ['Is as Éirinn mise freisin', 'Is as Éirinn mé freisin.', 'same'], ['Dia duit, a chara', 'Dia duit.', 'same'], ['Slán go fóill, a Róisín', 'Slán, a Róisín.', 'same'], ['Slán', 'Slán go fóill.', null], ['Tá mise anso fosta', 'Tá mé anseo freisin.', 'dialect'],
  ['An bhfuil tuirse ort?', 'An bhfuil tú tuirseach?', 'same'], ['Cad é mar a litríonn tú é?', 'Conas a litríonn tú é?', 'same'], ['Níor éirigh leis sa scrúdú', 'Theip air sa scrúdú.', 'same'], ['Dúirt sé go dtiocfadh leis cuidiú linn', 'Dúirt sé gurbh fhéidir leis cabhrú linn.', 'same'], ['Hata fir an tí', 'hata fhear an tí', null], ['Ar hóladh é?', 'Ar óladh é?', 'dialect'], ['Tá a hathair anseo', 'Tá a athair anseo.', null],
  ['Dúirt siad go rabhadar ann', 'Dúirt siad go raibh siad ann.', 'dialect'], ['Déanfad é', 'Déanfaidh mé é.', 'dialect'], ['Dhéanfadh siad é', 'Dhéanfaidís é.', 'dialect'],
  ['Céard atá ort?', 'Cad atá ort?', 'same'], ['Caidé a rinne tú?', 'Cad a rinne tú?', 'dialect'], ['Cá huair a tháinig tú?', 'Cathain a tháinig tú?', 'same'], ['Cad chuige a bhfuil tú anseo?', 'Cén fáth a bhfuil tú anseo?', 'same'], ['Cé as thú?', 'Cad as thú?', 'same'],
  ['Tá mise anso fosta', 'Tá mise anseo freisin.', 'dialect'], ['Tá sé ag amharc ar an teilifís', 'Tá sé ag féachaint ar an teilifís.', 'same'], ['Cluinim é', 'Cloisim é.', 'same'], ['Níor dhein mé é', 'Ní dhearna mé é.', 'same'], ['Ní rinne mé é', 'Ní dhearna mé é.', null], ['Níor rinne mé é', 'Ní dhearna mé é.', null], ['Níor chuaigh mé', 'Ní dheachaigh mé.', null],
  ['Tá an leabhar ar an bhord', 'Tá an leabhar ar an mbord.', 'dialect'], ['Tá sé sa mbaile', 'Tá sé sa bhaile.', 'dialect'], ['Thug sé daofa é', 'Thug sé dóibh é.', 'dialect'], ['Tá mé ag goil abhaile', 'Tá mé ag dul abhaile.', 'dialect'],
  ['Chím an fear', 'Feicim an fear.', 'dialect'], ['Bíonn sé ann chuile lá', 'Bíonn sé ann gach lá.', 'dialect'], ['Cha raibh sé ann', 'Ní raibh sé ann.', 'dialect'], ['Cha dtuigim', 'Ní thuigim.', 'dialect'], ['An dtig leat teacht?', 'An féidir leat teacht?', 'same'],
  ['Thig liom teacht', 'Is féidir liom teacht.', 'same'], ['Tig léi teacht', 'Is féidir léi teacht.', 'same'], ['An dtig libh teacht?', 'An féidir libh teacht?', 'same'], ['Ní thig leis teacht', 'Ní féidir leis teacht.', 'same'], ['Cha dtig liom teacht', 'Ní féidir liom teacht.', 'dialect'],
  ['Cad ina thaobh go bhfuil tú anseo?', 'Cén fáth a bhfuil tú anseo?', 'same'], ['Cad ina thaobh gur imigh sé?', 'Cén fáth ar imigh sé?', 'same'],
  ['Thug sé don bhfear é', 'Thug sé don fhear é.', 'dialect'], ['Tá sé sa tsiopa', 'Tá sé sa siopa.', 'dialect'], ['Tá sé ag an sráid', 'Tá sé ag an tsráid.', null], ['Tá sé sa dteach', 'Tá sé sa teach.', 'dialect'],
  ['Tá gluaisteán nua agam', 'Tá carr nua agam.', 'same'], ['mo ghuthán', 'm’fhón', null], ['Cá bhfuil an teileafón?', 'Cá bhfuil an fón?', 'same'], ['Beidh mé ann i gceann cúig bhomaite', 'Beidh mé ann i gceann cúig nóiméad.', 'dialect'],
  // two at once
  ['Bhí muid ag amharc ar an fhear', 'Bhíomar ag féachaint ar an bhfear.', 'dialect'], ['Ní rabh muid ann', 'Ní rabhamar ann.', 'dialect'],
  // still wrong
  ['Tá mé múinteoir', 'Is múinteoir mé.', null], ['Bhí mé ann go rabh', 'Bhí mé ann.', null], ['Ní bhí mé ann', 'Ní raibh mé ann.', null], ['Tá an leabhar ar an bord', 'Tá an leabhar ar an mbord.', null], ['Chuaigh mé abhaile', 'Chuamar abhaile.', null], ['Cuireann muid', 'Cuirim', null], ['Chuir muid', 'Cuirimid', null], ['mo carr', 'mo charr', null], ['mo gluaisteán', 'mo charr', null]
].forEach(x => { const r = m(x[0], [x[1]]); ok((r && r.kind) === (x[2] || null) || (x[2] === null && !r), x[0] + ' for ' + x[1] + ': ' + (r ? r.kind + ' ' + r.notes.join(' ') : 'refused')); if (r && r.kind === 'dialect') ok(r.notes.length && r.notes.every(t => t && !/undefined/.test(t)), 'note for ' + x[0]); });
[['Tá sé sa dteach', 'Tá sé sa teach.', /not the standard/], ['Goidé a rinne tú?', 'Cad a rinne tú?', /is an Ulster form/], ['Tá sé sa mBreatain', 'Tá sé sa Bhreatain.', /^sa mBreatain is .*writes sa Bhreatain\.$/], ['Is as an Fhrainc í', 'Is as an bhFrainc í.', /writes as an bhFrainc\.$/], ['Tá Gaeilic agam', 'Tá Gaeilge agam.', /^Gaeilic .*Gaeilge\.$/]].forEach(x => { const r = m(x[0], [x[1]]); ok(r && x[2].test(r.notes.join(' ')), 'note: ' + (r && r.notes.join(' '))); });
[['sa bpáirc', 'sa pháirc', 'good'], ['den gcrann', 'den chrann', 'good'], ['Tá sé ar an bhord', 'Tá sé ar an mbord.', 'good'], ['sa tsiopa', 'sa siopa', 'good'], ['ag an sráid', 'ag an tsráid', 'wrong'], ['sa páirc', 'sa pháirc', 'wrong'], ['i bpáirc', 'sa pháirc', 'wrong']].forEach(x => ok(GA.checkTyped(x[0], [x[1]]) === x[2], 'typed on the phone: ' + x[0]));
// the phone never offers a form the Caighdeán allows (1.4 N.B., 1.7) as a wrong answer
global.window = global.window || {}; window.GA_BANK = [];
fs.readdirSync(R + 'gaeilge/data').filter(f => /^gaps-/.test(f)).forEach(f => new Function('window', 'module', fs.readFileSync(R + 'gaeilge/data/' + f, 'utf8'))(window));
window.GA_BANK.forEach(g => { const w = g.q.split(/\s+/), put = z => g.bad ? w.slice(0, g.at).concat([z], w.slice(g.at + g.bad.split(/\s+/).length)).join(' ') : g.q.replace(/___( \([^)]*\))?/, () => z);
  const right = [g.a].concat(g.x || []).map(put).map(GA.fold); g.o.concat(g.bad ? [g.bad] : []).forEach(z => { if (z !== g.a) ok(GA.central(put(z)).every(c => right.indexOf(c) < 0), g.k + ' offers an allowed form as wrong: ' + put(z)); }); });
// fadó and nuair a bhí mé óg only say when: they never settle the tense, the English is then on screen (s), and no reason says they ask for the habitual
window.GA_BANK.forEach(g => { if (!/^(briathra|saor)$/.test(g.k)) return; ok(!/(fad[óo]|nuair a bh|an uair sin)[^.]*(calls for|past habitual)/i.test(g.w || ''), 'a false reason: ' + g.q + ' ' + g.w);
  if (g.t === 'gnath' && /fadó|nuair a bhí|an uair sin/i.test(g.q) && !/gach (?!rud)|i gcónaí|uair sa |, used to/i.test(g.q)) ok(g.s === 1, 'the tense is open and the English hidden: ' + g.q); });
// no mistake the course plants is taken for a dialect form (units of D.POINT apart)
const src = R + 'tools/desk/src/ga/';
fs.readdirSync(src).filter(f => /^ch\d+\.json$/.test(f)).forEach(f => {
  const c = JSON.parse(fs.readFileSync(src + f, 'utf8'));
  // in the dialect unit every planted form is one the standard does not have
  if (D.POINT[c.id]) c.lessons.forEach(l => (l.sets || []).concat([{ kind: 'test', items: l === c.lessons[0] ? c.test || [] : [] }]).forEach(s => s.items.forEach(it => { if (it.bad) ok(!D.standardToo(m(it.bad, [it.x].concat(it.alts || [])), it.bad), l.id + ' plants what is standard too: ' + it.bad); })));
  c.lessons.forEach(l => (l.sets || []).concat([{ kind: 'test', items: l === c.lessons[0] ? c.test || [] : [] }]).forEach(s => s.items.forEach(it => {
    if (it.options && !/___/.test(it.q || '')) { const a = it.options[it.answer]; it.options.forEach(o => { if (o !== a) ok(GA.central(o).indexOf(GA.fold(a)) < 0, l.id + ' offers an allowed form as wrong: ' + o); }); }
    if (it.bad) ok(GA.central(it.bad).every(z => [it.x].concat(it.alts || []).map(GA.fold).indexOf(z) < 0), l.id + ' plants an allowed form: ' + it.bad);
    if (it.q && (s.kind === 'gap' || it.kind === 'gap') && it.x) GA.alsoDative(it.q.split('___')[0], it.x.split(' ')[0], null).forEach(z => ok([it.x].concat(it.alts || []).some(y => y.split(' ')[0] === z), l.id + ' gap does not take ' + z + ': ' + it.q));
  })));
  c.lessons.forEach(l => (l.sets || []).concat([{ kind: 'test', items: l === c.lessons[0] ? c.test || [] : [] }]).forEach(s => s.items.forEach(it => {
    const k = s.kind === 'test' ? it.kind : s.kind;
    if (k === 'fix' && it.bad && !D.POINT[c.id]) { const r = m(it.bad, [it.x].concat(it.alts || [])); ok(!r || GA.check(it.bad, [it.x].concat(it.alts || [])) !== 'wrong', l.id + ' the planted mistake is taken: ' + it.bad + (r ? ' [' + (r.notes.join(' ') || r.kind) + ']' : '')); }
    if (k === 'choose' && it.options && !D.POINT[c.id]) { const right = it.options[typeof it.answer === 'number' ? it.answer : it.options.indexOf(it.answer)]; it.options.forEach(o => { if (o === right || o.split(' ').length < 2) return; const r = m(o, [right]); ok(!r || GA.check(o, [right]) !== 'wrong', l.id + ' a wrong option is taken for ' + right + ': ' + o + (r ? ' [' + (r.notes.join(' ') || r.kind) + ']' : '')); }); }
  })));
});
console.log(bad ? bad + ' of ' + n + ' FAILED' : 'dialect answers: ' + n + ' checks passed'); process.exit(bad ? 1 : 0);
