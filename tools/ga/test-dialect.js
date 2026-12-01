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
  ['Bhíos sásta', 'Bhí mé sásta.', 'dialect'], ['Chuireadar an litir sa phost', 'Chuir siad an litir sa phost.', 'dialect'], ["Cheannaíos carr", 'Cheannaigh mé carr.', 'dialect'], ['An rabhais ann?', 'An raibh tú ann?', null],
  ['Dúirt siad go rabhadar ann', 'Dúirt siad go raibh siad ann.', 'dialect'], ['Déanfad é', 'Déanfaidh mé é.', 'dialect'], ['Dhéanfadh siad é', 'Dhéanfaidís é.', 'dialect'],
  ['Céard atá ort?', 'Cad atá ort?', 'same'], ['Caidé a rinne tú?', 'Cad a rinne tú?', 'dialect'], ['Cá huair a tháinig tú?', 'Cathain a tháinig tú?', 'same'], ['Cad chuige a bhfuil tú anseo?', 'Cén fáth a bhfuil tú anseo?', 'same'], ['Cé as thú?', 'Cad as thú?', 'same'],
  ['Tá mise anso fosta', 'Tá mise anseo freisin.', 'dialect'], ['Tá sé ag amharc ar an teilifís', 'Tá sé ag féachaint ar an teilifís.', 'same'], ['Cluinim é', 'Cloisim é.', 'same'], ['Níor dhein mé é', 'Ní dhearna mé é.', 'same'], ['Ní rinne mé é', 'Ní dhearna mé é.', null], ['Níor rinne mé é', 'Ní dhearna mé é.', null], ['Níor chuaigh mé', 'Ní dheachaigh mé.', null],
  ['Tá an leabhar ar an bhord', 'Tá an leabhar ar an mbord.', 'dialect'], ['Tá sé sa mbaile', 'Tá sé sa bhaile.', 'dialect'], ['Thug sé daofa é', 'Thug sé dóibh é.', 'dialect'], ['Tá mé ag goil abhaile', 'Tá mé ag dul abhaile.', 'dialect'],
  ['Chím an fear', 'Feicim an fear.', 'dialect'], ['Bíonn sé ann chuile lá', 'Bíonn sé ann gach lá.', 'dialect'], ['Cha raibh sé ann', 'Ní raibh sé ann.', 'dialect'], ['Cha dtuigim', 'Ní thuigim.', 'dialect'], ['An dtig leat teacht?', 'An féidir leat teacht?', 'dialect'],
  ['Tá gluaisteán nua agam', 'Tá carr nua agam.', 'same'], ['mo ghuthán', 'm’fhón', null], ['Cá bhfuil an teileafón?', 'Cá bhfuil an fón?', 'same'], ['Beidh mé ann i gceann cúig bhomaite', 'Beidh mé ann i gceann cúig nóiméad.', 'dialect'],
  // two at once
  ['Bhí muid ag amharc ar an fhear', 'Bhíomar ag féachaint ar an bhfear.', 'dialect'], ['Ní rabh muid ann', 'Ní rabhamar ann.', 'dialect'],
  // still wrong
  ['Tá mé múinteoir', 'Is múinteoir mé.', null], ['Bhí mé ann go rabh', 'Bhí mé ann.', null], ['Ní bhí mé ann', 'Ní raibh mé ann.', null], ['Tá an leabhar ar an bord', 'Tá an leabhar ar an mbord.', null], ['Chuaigh mé abhaile', 'Chuamar abhaile.', null], ['Cuireann muid', 'Cuirim', null], ['Chuir muid', 'Cuirimid', null], ['mo carr', 'mo charr', null], ['mo gluaisteán', 'mo charr', null]
].forEach(x => { const r = m(x[0], [x[1]]); ok((r && r.kind) === (x[2] || null) || (x[2] === null && !r), x[0] + ' for ' + x[1] + ': ' + (r ? r.kind + ' ' + r.notes.join(' ') : 'refused')); if (r && r.kind === 'dialect') ok(r.notes.length && r.notes.every(t => t && !/undefined/.test(t)), 'note for ' + x[0]); });
// no mistake the course plants is taken for a dialect form (units of D.POINT apart)
const src = R + 'tools/desk/src/ga/';
fs.readdirSync(src).filter(f => /^ch\d+\.json$/.test(f)).forEach(f => {
  const c = JSON.parse(fs.readFileSync(src + f, 'utf8'));
  c.lessons.forEach(l => (l.sets || []).concat([{ kind: 'test', items: l === c.lessons[0] ? c.test || [] : [] }]).forEach(s => s.items.forEach(it => {
    const k = s.kind === 'test' ? it.kind : s.kind;
    if (k === 'fix' && it.bad && !D.POINT[c.id]) { const r = m(it.bad, [it.x].concat(it.alts || [])); ok(!r || GA.check(it.bad, [it.x].concat(it.alts || [])) !== 'wrong', l.id + ' the planted mistake is taken: ' + it.bad + (r ? ' [' + (r.notes.join(' ') || r.kind) + ']' : '')); }
    if (k === 'choose' && it.options && !D.POINT[c.id]) { const right = it.options[typeof it.answer === 'number' ? it.answer : it.options.indexOf(it.answer)]; it.options.forEach(o => { if (o === right || o.split(' ').length < 2) return; const r = m(o, [right]); ok(!r || GA.check(o, [right]) !== 'wrong', l.id + ' a wrong option is taken for ' + right + ': ' + o + (r ? ' [' + (r.notes.join(' ') || r.kind) + ']' : '')); }); }
  })));
});
console.log(bad ? bad + ' of ' + n + ' FAILED' : 'dialect answers: ' + n + ' checks passed'); process.exit(bad ? 1 : 0);
