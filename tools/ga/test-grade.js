#!/usr/bin/env node
/* node tools/ga/test-grade.js: how desk/ga/lang.js marks a typed line, and that no mistake the course plants is marked right. */
'use strict';
const fs = require('fs'), path = require('path'), R = path.join(__dirname, '..', '..') + '/', H = require('../desk/lite-run.js').make('ga'), L = H.lang;
H.W.location = { hash: '' };
let n = 0, bad = 0; const ok = (c, t) => { n++; if (!c) { bad++; console.log('FAIL ' + t); } };
L.ready().then(() => {
  const W = 'wrong', N = 'near', G = 'right', is = g => g.ok ? (g.near ? N : G) : W;
  [ // [typed, model, English, mark, note]
    ['fear', 'féar', 'grass', W, /fear.*\(man\)/], ['féar', 'fear', 'man', W, /grass/], ['áit', 'ait', 'strange', W, /place/], ['féar ait', 'fear ait', 'a strange man', W], ['Chuir sé an fear', 'Chuir sé an féar.', '', W], ['la fuar', 'lá fuar', 'a cold day', N], ['Ta me go maith', 'Tá mé go maith.', 'I am well.', N], ['mo', 'mó', '', W], ['Nios mo na tusa', 'Níos mó ná tusa.', '', N], ['An bhfuil Sean anseo?', 'An bhfuil Seán anseo?', '', N], ['Tá seán Sean anseo', 'Tá sean Seán anseo.', '', W], ['ar dteach', 'ár dteach', 'our house', W],
    ['Go néirí leat', 'Go n-éirí leat!', '', N, /hyphen/], ['Tá sé ró-dheacair', 'Tá sé ródheacair.', '', N, /hyphen/], ['Tá sé ró ard', 'Tá sé ró-ard.', '', N, /hyphen/], ['Tá sé ro-ard', 'Tá sé ró-ard.', '', N],
    ['Tá sé ina chócaire', 'Is cócaire é.', 'He is a cook.', N, /Is cócaire é/], ['Níl sé ina shiúinéir', 'Ní siúinéir é.', 'He is not a carpenter.', N], ['Táim i mo mhac léinn', 'Is mac léinn mé.', 'I am a student.', N], ['An bhfuil tú i do dhochtúir?', 'An dochtúir thú?', 'Are you a doctor?', N], ['Tá Eoin ina thiománaí bus', 'Is tiománaí bus é Eoin.', 'Eoin is a bus driver.', N], ['Leabhar atá ann', 'Is leabhar é.', 'It is a book.', N], ['Ní hea. Tá mé i mo chócaire', 'Ní hea. Is cócaire mé.', 'No. I am a cook.', N], ['Tá siad ina múinteoirí', 'Is múinteoirí iad.', 'They are teachers.', N],
    ['Tá sé ina leabhar', 'Is leabhar é.', 'It is a book.', W], ['Tá sé cócaire', 'Is cócaire é.', 'He is a cook.', W], ['Tá sé ina cócaire', 'Is cócaire é.', 'He is a cook.', W], ['Is é leabhar', 'Is leabhar é.', 'It is a book.', W],
    ['Maidin maith, a Mháire', 'Maidin mhaith, a Mháire.', '', W, /maith.*begins/], ['Tá mé i mo chónaí i Gaillimh', 'Tá mé i mo chónaí i nGaillimh.', '', W, /begins/], ['Ar dheis Dé go raibh a hanam', 'Ar dheis Dé go raibh a anam.', '', W, /begins/], ['Dúirt sí gur maith léi teacht', 'Dúirt sí gur mhaith léi teacht.', '', W, /begins/],
    ['Bhíos ag caint leis an Athair Ó Sé ag an Aifreann', 'Bhí mé ag caint leis an Athair Ó Sé ag an Aifreann.', '', N, /Munster/], ['Cheapas go raibh tú sa bhaile', 'Cheap mé go raibh tú sa bhaile.', '', N, /Munster/], ['Gheall mé dhi go mbeadh muid in am', 'Gheall mé di go mbeimis in am.', '', N], ['Tá carr Sheáin lasmuigh', 'Tá carr Sheáin amuigh.', '', G]
  ].forEach(x => { const g = L.grade(x[0], { x: x[1], en: x[2] }); ok(is(g) === x[3] && (!x[4] || x[4].test(g.note)), x[0] + ' for ' + x[1] + ': ' + is(g) + ' ' + g.note); });
  // the same mark at the first check: nothing in the grader waits for a second one
  const src = fs.readFileSync(R + 'desk/ga/lang.js', 'utf8'); ok(/addEventListener\('focusin', early\)/.test(src), 'the verbs are loaded before the first check');
  H.chapters.forEach(c => {
    H.W.location.hash = '#/ch/' + c.id; const P = H.W.GADialect.POINT[c.id];
    c.lessons.forEach(l => l.sets.concat([{ kind: 't', items: l === c.lessons[0] ? c.test || [] : [] }]).forEach(s => s.items.forEach(it => {
      if (it.bad) { const g = L.grade(it.bad, { x: it.x, alts: it.alts, en: it.en }); ok(!g.ok || g.near && !/good Irish|allowed|standard/.test(g.note) || P, l.id + ' the planted mistake is marked right: ' + it.bad + ' (' + g.note + ')'); }
      if (it.x && !it.options && (s.kind === 'type' || s.kind === 'gap' || it.kind)) [it.x].concat(it.alts || []).forEach(z => ok(L.grade(z, { x: it.x, alts: it.alts, en: it.en }).ok, l.id + ' its own answer is refused: ' + z));
      if (it.options && !P && !/___/.test(it.q || '')) { const r = it.options[it.answer]; it.options.forEach(o => { if (o === r || o.split(' ').length < 3 || !/^[A-ZÁÉÍÓÚ]/.test(o)) return; const g = L.grade(o, { x: r, en: it.q }); ok(!g.ok || g.near && /long marks|hyphen/.test(g.note), l.id + ' a wrong option would be marked right for ' + r + ': ' + o + ' (' + g.note + ')'); }); }
    })));
  });
  // panel r4: one-word Watch outs and a second "is wrong" in a line are said; a particle before the form makes it another form (níor fhan mé)
  const unit = id => { const c = H.chapters.find(x => x.id === id); H.at(c); H.W.location.hash = '#/ch/' + id; };
  unit('a1-12'); [['Ceannfaidh mé arán', 'Ceannóidh mé arán.', /Ceannfaidh is wrong/], ['Ithfidh mé an dinnéar', 'Íosfaidh mé an dinnéar.', /ithfidh are wrong/]].forEach(x => { const g = L.grade(x[0], { x: x[1] }); ok(!g.ok && x[2].test(g.note || ''), x[0] + ': ' + g.note); });
  unit('a1-10'); { const g = L.grade('Níor fhan mé sa teach', { x: 'Níor fhan mé sa bhaile.' }); ok(!/Fhan mé and/.test(g.note || ''), 'níor fhan mé is told the Watch out of fhan mé: ' + g.note); }
  H.at(null);
  // a stock reason that names what the answer already has does not fit it (learner-ga r4 1)
  [['Dia duit ar maidin, a Sheáin', 'Calling Seán: a Sheáin.', false], ['Dia duit ar maidin, a Sheán', 'Calling Seán: a Sheáin.', true], ['Ba do Nóra a thug mé an litir', 'In a direct clause, use a thug.', false],
    ['An bhféadfá a rá liom cá bhfuil an tsaotharlann?', 'Saotharlann is feminine: an tsaotharlann.', false], ['Cá bhfuil an saotharlann?', 'Saotharlann is feminine: an tsaotharlann.', true]].forEach(x => ok(L.whyFits(x[0], x[1]) === x[2], 'whyFits ' + x[0] + ' / ' + x[1]));
  console.log(bad ? bad + ' of ' + n + ' FAILED' : 'marks: ' + n + ' checks passed'); process.exit(bad ? 1 : 0);
});
