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
  ['Tá mise anso fosta', 'Tá mise anseo freisin.', 'dialect'], ['Tá sé ag amharc ar an teilifís', 'Tá sé ag féachaint ar an teilifís.', 'same'], ['Cluinim é', 'Cloisim é.', 'same'], ['Níor dhein mé é', 'Ní dhearna mé é.', 'dialect'], ['Ní rinne mé é', 'Ní dhearna mé é.', null], ['Níor rinne mé é', 'Ní dhearna mé é.', null], ['Níor chuaigh mé', 'Ní dheachaigh mé.', null],
  ['Tá an leabhar ar an bhord', 'Tá an leabhar ar an mbord.', 'dialect'], ['Tá sé sa mbaile', 'Tá sé sa bhaile.', 'dialect'], ['Thug sé daofa é', 'Thug sé dóibh é.', 'dialect'], ['Tá mé ag goil abhaile', 'Tá mé ag dul abhaile.', 'dialect'],
  ['Chím an fear', 'Feicim an fear.', 'dialect'], ['Bíonn sé ann chuile lá', 'Bíonn sé ann gach lá.', 'dialect'], ['Cha raibh sé ann', 'Ní raibh sé ann.', 'dialect'], ['Cha dtuigim', 'Ní thuigim.', 'dialect'], ['An dtig leat teacht?', 'An féidir leat teacht?', 'same'],
  ['Thig liom teacht', 'Is féidir liom teacht.', 'same'], ['Tig léi teacht', 'Is féidir léi teacht.', 'same'], ['An dtig libh teacht?', 'An féidir libh teacht?', 'same'], ['Ní thig leis teacht', 'Ní féidir leis teacht.', 'same'], ['Cha dtig liom teacht', 'Ní féidir liom teacht.', 'dialect'],
  ['Cad ina thaobh go bhfuil tú anseo?', 'Cén fáth a bhfuil tú anseo?', 'same'], ['Cad ina thaobh gur imigh sé?', 'Cén fáth ar imigh sé?', 'same'],
  ['Thug sé don bhfear é', 'Thug sé don fhear é.', 'dialect'], ['Tá sé sa tsiopa', 'Tá sé sa siopa.', 'dialect'], ['Tá sé ag an sráid', 'Tá sé ag an tsráid.', null], ['Tá sé sa dteach', 'Tá sé sa teach.', 'dialect'],
  ['Tá gluaisteán nua agam', 'Tá carr nua agam.', 'same'], ['mo ghuthán', 'm’fhón', null], ['Cá bhfuil an teileafón?', 'Cá bhfuil an fón?', 'same'], ['Beidh mé ann i gceann cúig bhomaite', 'Beidh mé ann i gceann cúig nóiméad.', 'dialect'],
  // two at once
  ['Bhí muid ag amharc ar an fhear', 'Bhíomar ag féachaint ar an bhfear.', 'dialect'], ['Ní rabh muid ann', 'Ní rabhamar ann.', 'dialect'],
  // r3: cabhair and cúnamh have two genders; cén chaoi with a past or an irregular verb; sul má with the past
  ['Tá an cúnamh anseo', 'Tá an chabhair anseo.', 'same'], ['Tá an chabhair anseo', 'Tá an cúnamh anseo.', 'same'], ['Tá an cabhair anseo', 'Tá an cúnamh anseo.', null], ['Tá an chúnamh anseo', 'Tá an chabhair anseo.', null], ['Teastaíonn cúnamh mór uaim', 'Teastaíonn cabhair mhór uaim.', 'same'], ['Teastaíonn cabhair mór uaim', 'Teastaíonn cúnamh mór uaim.', null],
  ['Go raibh maith agat as do chúnamh', 'Go raibh maith agat as do chabhair.', 'same'], ['Bhí sé sásta leis an gcúnamh', 'Bhí sé sásta leis an gcabhair.', 'same'], ['An bhfuil cabhair uait?', 'An bhfuil cúnamh uait?', 'same'],
  ['Cén chaoi ar éirigh leat?', "Conas a d'éirigh leat?", 'same'], ['Cén chaoi ar tháinig tú?', 'Conas a tháinig tú?', 'same'], ['Cén chaoi a ndeachaigh tú ann?', 'Conas a chuaigh tú ann?', 'same'], ['Cén chaoi a ndearna tú é?', 'Conas a rinne tú é?', 'same'], ['Cén chaoi a bhfuair tú é?', 'Conas a fuair tú é?', 'same'], ['Cén chaoi a bhfaca tú é?', 'Conas a chonaic tú é?', 'same'], ['Cén chaoi a ndúirt sí é?', 'Conas a dúirt sí é?', 'same'], ['Cén chaoi a ndeir tú é?', 'Conas a deir tú é?', 'same'], ['Cén chaoi a litríonn tú é?', 'Conas a litríonn tú é?', 'same'], ['Cén chaoi a rinne tú é?', 'Conas a rinne tú é?', null], ['Conas a ndearna tú é?', 'Conas a rinne tú é?', null],
  ['Bhí mé anseo sul má tháinig Seán', 'Bhí mé anseo sular tháinig Seán.', 'dialect'], ["Sul má d'fhág sé", 'Sular fhág sé.', 'dialect'], ['Sul má chuaigh sé abhaile', 'Sula ndeachaigh sé abhaile.', 'dialect'], ['Sul má thagann sé', 'Sula dtagann sé.', 'dialect'], ['Sula tháinig sé', 'Sular tháinig sé.', null],
  // r4: Munster you form of the past in -ís; dein in the imperative, the past habitual and the autonomous past
  ['Cad a cheannaís?', 'Cad a cheannaigh tú?', 'dialect'], ["D'imís go luath", "D'imigh tú go luath.", 'dialect'], ["D'éirís go moch", "D'éirigh tú go moch.", 'dialect'], ['Thosaís inné', 'Thosaigh tú inné.', 'dialect'],
  ['Níor deineadh aon dochar', 'Ní dhearnadh aon dochar.', 'dialect'], ['Dein do dhícheall', 'Déan do dhícheall.', 'dialect'], ['Ná dein dearmad', 'Ná déan dearmad.', 'dialect'], ['Dheineadh sé an obair gach lá', 'Dhéanadh sé an obair gach lá.', 'dialect'],
  ['Cad a cheannaíais?', 'Cad a cheannaigh tú?', null], ["D'imíais go luath", "D'imigh tú go luath.", null], ['Níor dheineadh aon dochar', 'Ní dhearnadh aon dochar.', null],
  ['Ní dúirt sé tada', 'Ní dúirt sé aon rud.', 'same'], ['Gheall sí go nglaofadh sí an lá arna mhárach', 'Gheall sí go nglaofadh sí an lá dár gcionn.', 'same'], ['Ba ghnách liom éirí go moch', 'Ba ghnách liom éirí go luath.', 'same'],
  ['Bhíodh na páistí ag spraoi leis an madra gach lá', 'Bhíodh na páistí ag súgradh leis an madra gach lá.', 'same'], ["D'oscail sí an leacht cuimhneacháin", "D'oscail sí an cuimhneachán.", 'same'],
  ['Tá chuile shórt athraithe ó shin', 'Tá gach rud athraithe ó shin.', 'dialect'], ['Dúirt sí gur mhaith léi a theacht', 'Dúirt sí gur mhaith léi teacht.', 'dialect'],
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
// r3: euro and cent never change (9.3.1), ní fhaigheann (10.4): no wrong form written or keyed, on the phone, in the units or the Book
const NEVER = /\b(n-euro|t-euro|h-?euro|gcent|chent|seacht n-\*?euro)\b|ní bhfaigh(?:eann|im|tear)(?![a-záéíóú])|má déarfadh/i;
fs.readdirSync(R + 'gaeilge/data').filter(f => /\.js$/.test(f)).map(f => R + 'gaeilge/data/' + f).concat(fs.readdirSync(src).filter(f => /^(ch\d+|grammar-part\d)\.json$/.test(f)).map(f => src + f)).forEach(f => { const x = NEVER.exec(fs.readFileSync(f, 'utf8')); ok(!x, f.replace(R, '') + ': ' + (x && x[0])); });
// a when clause with the tense open shows the English
window.GA_BANK.forEach(g => { if (g.t === 'gnath') { const c = /^Nuair a .*___[^,]*,/.exec(g.q); if (c && !/gach (?!rud)|i gcónaí|uair sa /i.test(c[0])) ok(g.s === 1, 'the tense is open and the English hidden: ' + g.q); } });
// r3 (play-phone M3): the past habitual and the conditional are taught in B1, so no row of them is dealt below B1
window.GA_BANK.forEach(g => { if (g.k === 'briathra' && /^(gnath|coinn)$/.test(g.t)) ok(!/^A/.test(g.b || ''), 'a ' + g.t + ' row below B1: ' + g.q); });
// r3: every row of the three dialect pages of the grammar book is taken in place of the standard (rows that need a sentence around them apart)
{ const W = { window: {} }; W.window = W; require('vm').runInNewContext(fs.readFileSync(R + 'desk/ga/data/grammar.js', 'utf8'), W);
  const CONTEXT = /^(an fear go bhfuil a mhac tinn|fear is ea é\.|cad ina thaobh|so|san|leis|ag an ndoras|cén uair\?|chuile|céard atá tú a dhéanamh\?|cluin|cha|gabh|cad é|goidé|caidé\?|cad chuige\?|cá huair\?|fríd|amharc|iontach|achan|gasúr|cha dtig liom a theacht\.)$/i;
  W.DESK_GRAMMAR.groups.forEach(g => g.pages.forEach(p => { if (!/^dialect-(munster|connacht|ulster)$/.test(p.id)) return; p.blocks.forEach(b => { if (b.t !== 'table' || !b.head || b.head[1] !== 'Standard') return; b.rows.forEach(r => {
    const t = x => String(x).replace(/<[^>]+>/g, ''), f = t(r[0]).split(/, |\? /), st = t(r[1]).split(/, |\? /); if (f.length !== st.length && st.length !== 1) return;
    f.forEach((x, i) => { const y = st.length === 1 ? st[0] : st[i]; if (x === y || CONTEXT.test(x)) return; ok(m(x, [y]) || GA.check(x, [y]) !== 'wrong', p.id + ' row not taken: ' + x + ' for ' + y); }); }); }); })); }
// r3 learner (docs/panel/r3/learner-ga.md MAJOR 6): forms of the dialect room in sentences, also two together
[['Bhíos ag baile', 'Bhí mé sa bhaile.'], ['Ní fheaca é', 'Ní fhaca mé é.'], ['An bhfeacaís é?', 'An bhfaca tú é?'], ['Ar chualaís é?', 'Ar chuala tú é?'], ["D'íocais as", "D'íoc tú as."], ['Chuiris é', 'Chuir tú é.'], ['Shíleas gur ólais an tae', 'Shíl mé gur ól tú an tae.'],
  ['Labhraíomair fén leabharlann', 'Labhraíomar faoin leabharlann.'], ['Do phós sé', 'Phós sé.'], ['Do ghlaoigh mé uirthi inné', 'Ghlaoigh mé uirthi inné.'], ['Cuirfead ríomhphost chuige', 'Cuirfidh mé ríomhphost chuige.'], ['Tháinig litir chugham', 'Tháinig litir chugam.'],
  ['Tá eagla uirthi roimis an madra', 'Tá eagla uirthi roimh an madra.'], ['bhí airgead iontub', 'bhí airgead iontu'], ['Tá áthas orm é sin a chlos', 'Tá áthas orm é sin a chloisteáil.'], ['Tá áthas orm é sin a chloisint', 'Tá áthas orm é sin a chloisteáil.'],
  ['Tá a fhios agam ná deachaigh siad abhaile', 'Tá a fhios agam nach ndeachaigh siad abhaile.'], ['Bhí moill ar an dtraein inné', 'Bhí moill ar an traein inné.'], ['Bhíos age baile an deireadh seachtaine seo caite', 'Bhí mé sa bhaile an deireadh seachtaine seo caite.'],
  ['Tá an dochtúir sa tigh', 'Tá an dochtúir sa teach.'], ['Níl éinne ag éisteacht', 'Níl aon duine ag éisteacht.'], ["Tá's agam nár fhreagair sé", 'Tá a fhios agam nár fhreagair sé.'], ['Tréigeadh an baile théis an ghorta', 'Tréigeadh an baile tar éis an ghorta.'],
  ['Tá a fhios agam ná deachadar go dtí an cruinniú', 'Tá a fhios agam nach ndeachaigh siad go dtí an cruinniú.'], ['Shíl mé go ndeinis an obair', 'Shíl mé go ndearna tú an obair.'], ['Dheintear na cupáin as cré', 'Déantar na cupáin as cré.'], ['Deineadh dochar', 'Rinneadh dochar.'],
  ['Do chuireadar brú ar na daoine', 'Chuir siad brú ar na daoine.'], ['Thiomáineamair trí Ghaillimh', 'Thiomáineamar trí Ghaillimh.'], ['Dúntar an leabharlann ag a cúig a chlog gach lá', 'Dúntar an leabharlann ag a cúig gach lá.'], ['Dúntar an leabharlann ar a cúig gach lá', 'Dúntar an leabharlann ag a cúig gach lá.'],
  ['Tá triúr mac is beirt iníon aici', 'Tá triúr mac agus beirt iníon aici.'], ['Cailleadh a hathair an bhliain seo caite', 'Cailleadh a hathair anuraidh.'], ['Do cailleadh a hathair anuraidh', 'Cailleadh a hathair anuraidh.'], ["Cad a d'airigh tú", 'Cad a chuala tú?'], ['Tá sé ana-mhaith', 'Tá sé an-mhaith.']
].forEach(x => { const r = m(x[0], [x[1]]); ok(r || GA.check(x[0], [x[1]]) !== 'wrong', 'r3 dialect not taken: ' + x[0]); });
[['Chuala mé gur phósadar siad', 'Chuala mé gur phós siad.'], ['Is fear sé', 'Is fear é.'], ['ná freagair sé', 'nár fhreagair sé'], ['Tá sé ag an ndoras', 'Tá sé ag an doras.']].forEach(x => ok(!m(x[0], [x[1]]), 'r3 a mistake is taken: ' + x[0]));
// panel r4: verify.js knows the copula before a vowel (7.2.1, 7.2.2, CONSISTENCY 2) and an tseanscoil
if (fs.existsSync(path.join(__dirname, 'vendor', 'BuNaMo'))) { const V2 = require('./verify'), err = s => V2.checkSentence(s).some(r => r.lvl === 'error');
  ['Deir sí gur eisean eagarthóir an pháipéir.', 'Ba fhaoiseamh mór dúinn é.', 'Arbh tusa a ghlaoigh?', 'Dúirt sí gurb anseo a bhí an taisce.', 'Ní hanseo a fuarthas an leid.', "B'anseo a fuair mé an leid.", 'Bhí sí sa seanscoil.'].forEach(s => ok(err(s), 'verify.js lets through: ' + s));
  ["B'fhaoiseamh mór dúinn é.", 'Dúirt sí gurbh anseo a bhí sé.', 'Ní anseo a fuarthas an leid.', 'Ba anseo a fuair mé an leid.', "B'in é an rud.", 'Ba é Seán a rinne é.', 'Dar leis gur iad a fhoilsiú is fearr.', 'Bhí sí sa tseanscoil.'].forEach(s => ok(!err(s), 'verify.js calls right Irish wrong: ' + s)); }
console.log(bad ? bad + ' of ' + n + ' FAILED' : 'dialect answers: ' + n + ' checks passed'); process.exit(bad ? 1 : 0);
