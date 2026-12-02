#!/usr/bin/env node
/* Tests for Líofa (gaeilge/): the mutation rules, the verb particles, the
 * answer checker, and every content bank's answers recomputed.
 *   node tools/test-gaeilge.js */
'use strict';
const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..');
const GA = require(path.join(ROOT, 'gaeilge/js/ga-text.js'));
const V = require(path.join(ROOT, 'gaeilge/data/verbs.js'));

let fails = 0, passes = 0;
function eq(got, want, what) {
  if (got === want) { passes++; return; }
  fails++; console.log(`FAIL ${what}: got ${JSON.stringify(got)}, want ${JSON.stringify(want)}`);
}

// ---- séimhiú, urú, prefixes ----------------------------------------------
[['cara', 'chara'], ['bord', 'bhord'], ['Baile', 'Bhaile'], ['sráid', 'shráid'], ['slán', 'shlán'],
 ['scoil', 'scoil'], ['spórt', 'spórt'], ['stáisiún', 'stáisiún'], ['smál', 'smál'],
 ['athair', 'athair'], ['leabhar', 'leabhar'], ['chara', 'chara'], ['fear', 'fhear'], ['madra', 'mhadra']]
  .forEach(([a, b]) => eq(GA.lenite(a), b, 'lenite ' + a));
eq(GA.lenite('doras', { noDental: true }), 'doras', 'dental rule');
[['bord', 'mbord'], ['cara', 'gcara'], ['doras', 'ndoras'], ['fear', 'bhfear'], ['gort', 'ngort'],
 ['páiste', 'bpáiste'], ['teach', 'dteach'], ['athair', 'n-athair'], ['Éirinn', 'nÉirinn'],
 ['Gaillimh', 'nGaillimh'], ['Baile', 'mBaile'], ['Corcaigh', 'gCorcaigh'], ['leabhar', 'leabhar'], ['sráid', 'sráid']]
  .forEach(([a, b]) => eq(GA.eclipse(a), b, 'eclipse ' + a));
eq(GA.tPrefix('uisce'), 't-uisce', 't- uisce'); eq(GA.tPrefix('Athair'), 'tAthair', 't capital');
eq(GA.tsPrefix('sráid'), 'tsráid', 'ts'); eq(GA.tsPrefix('scoil'), 'scoil', 'ts sc');
eq(GA.hPrefix('athair'), 'hathair', 'h');
[['chara', 'cara'], ['gcara', 'cara'], ['n-athair', 'athair'], ['nGaillimh', 'Gaillimh'], ['bhfear', 'fear'],
 ['tsráid', 'sráid'], ['t-uisce', 'uisce'], ["d'fhan", 'fan'], ["d'ól", 'ól']]
  .forEach(([a, b]) => eq(GA.demutate(a), b, 'demutate ' + a));

// ---- verb particles --------------------------------------------------------
const by = v => V.find(x => x.v === v);
[['', 'feic', 'caite', 'me', 'chonaic'], ['ní', 'feic', 'caite', 'me', 'fhaca'], ['an', 'feic', 'caite', 'tu', 'bhfaca'],
 ['ní', 'faigh', 'caite', 'se', 'bhfuair'], ['an', 'téigh', 'caite', 'si', 'ndeachaigh'], ['', 'téigh', 'caite', 'me', 'chuaigh'],
 ['ní', 'bí', 'lait', 'me', 'níl'], ['an', 'bí', 'lait', 'tu', 'bhfuil'], ['', 'bí', 'caite', 'me', 'bhí'],
 ['ní', 'bí', 'caite', 'me', 'raibh'], ['', 'ól', 'caite', 'me', "d'ól"], ['ní', 'ól', 'caite', 'me', 'ól'],
 ['', 'fan', 'caite', 'me', "d'fhan"], ['', 'ceannaigh', 'coinn', 'me', 'cheannóinn'], ['dá', 'bí', 'coinn', 'me', 'mbeinn'],
 ['dá', 'ól', 'coinn', 'me', 'n-ólfainn'], ['nach', 'ól', 'lait', 'se', 'n-ólann'], ['an', 'ól', 'lait', 'se', 'ólann'],
 ['ní', 'abair', 'caite', 'se', 'dúirt'], ['ní', 'faigh', 'fhaist', 'me', 'bhfaighidh'],
 ['', 'déan', 'caite', 'muid', 'rinneamar'], ['ní', 'déan', 'caite', 'muid', 'dhearnamar'], ['má', 'bí', 'gnathlait', 'tu', 'bhíonn'],
 ['ná', 'ól', 'ord', 'tu', 'hól'], ['', 'ceannaigh', 'caite', 'saor', 'ceannaíodh'], ['', 'tar', 'caite', 'me', 'tháinig'],
 ['ní', 'tar', 'caite', 'me', 'tháinig'], ['', 'ith', 'caite', 'me', "d'ith"], ['', 'bí', 'coinn', 'tu', 'bheifeá']]
  .forEach(([p, v, t, pe, want]) => eq(GA.formAfter(p, by(v), t, pe), want, `${p || '∅'} ${v} ${t} ${pe}`));
eq(GA.particleWord('ní', by('ól'), 'caite'), 'níor', 'níor');
eq(GA.formAfter('', by('faigh'), 'fhaist', 'me'), 'gheobhaidh', 'gheobhaidh');
eq(GA.formAfter('', by('faigh'), 'fhaist', 'saor'), 'gheofar', 'gheofar');
eq(GA.formAfter('a', by('faigh'), 'fhaist', 'se'), 'gheobhaidh', 'a gheobhaidh');
eq(by('léigh').f.coinn.muid[0], 'léifimis', 'léifimis override');
eq(GA.particleWord('an', by('feic'), 'caite'), 'an', 'an (irregular)');

// ---- checker ---------------------------------------------------------------
eq(GA.check('chonaic', ['chonaic']), 'good', 'exact');
eq(GA.check('Chonaic.', ['chonaic']), 'good', 'case and stop');
eq(GA.check('dfhan', ["d'fhan"]), 'wrong', 'apostrophe missing is wrong');
eq(GA.check('d’fhan', ["d'fhan"]), 'good', 'curly apostrophe');
eq(GA.check('ta', ['tá']), 'near', 'fada slip');
eq(GA.check('nolann', ['n-ólann']), 'near', 'hyphen + fada slip');
eq(GA.check('chara', ['cara']), 'wrong', 'wrong mutation');

// ---- data hygiene ------------------------------------------------------------
eq(V.length >= 200, true, 'verb count');
eq(by('pléigh').f.coinn.muid[0], 'pléifimis', 'pléifimis override');
V.forEach(x => ['lait', 'caite', 'fhaist', 'coinn', 'gnath', 'ord'].forEach(t => {
  if (!x.f[t] || !Object.keys(x.f[t]).length) eq(t, null, x.v + ' has ' + t);
}));
(function noSpanishKeys(dir) {
  if (!fs.existsSync(dir)) return;
  fs.readdirSync(dir, { withFileTypes: true }).forEach(d => {
    const p = path.join(dir, d.name);
    if (d.isDirectory()) return noSpanishKeys(p);
    if (/\.(js|html)$/.test(d.name) && /['"]fluidez\./.test(fs.readFileSync(p, 'utf8'))) eq(p, null, 'fluidez. storage key in');
  });
})(path.join(ROOT, 'gaeilge'));

// ---- counting numbers: labelled, bare form accepted, not ranked by the pronoun --
const W = require(path.join(ROOT, 'gaeilge/data/words.js'));
const six = W.find(w => w.ga === 'a sé'), he = W.find(w => w.ga === 'sé');
eq(/counting/.test(six.en), true, 'a sé is glossed as counting');
eq((six.alt || []).indexOf('sé'), 0, 'typed sé is accepted for six');
eq(six.r > he.r, true, 'a sé no longer outranks sé (he)');

// ---- Ceisteanna and Ginideach ---------------------------------------------------
{
  const C = require(path.join(ROOT, 'gaeilge/data/gaps-ceist.js'));
  const S = require(path.join(ROOT, 'gaeilge/data/gaps-gin.js')).filter(x => x.id);
  eq(C.length >= 250, true, 'Ceisteanna has 250 items (' + C.length + ')');
  eq(S.length >= 150, true, 'Ginideach has 150 items (' + S.length + ')');
  eq(new Set(C.map(x => x.t)).size, 7, 'Ceisteanna topics');
  const n = q => q.replace(/\([^)]*\)/g, '').replace(/[.,;:!?]/g, ' ').trim().split(/\s+/).length;
  C.concat(S).forEach(x => {
    eq((x.q.match(/___/g) || []).length, 1, 'one gap: ' + x.q);
    eq(n(x.q) <= 12, true, '12 words: ' + x.q);
    eq(x.o.indexOf(x.a) !== -1 && x.o.length >= 3 && new Set(x.o).size === x.o.length, true, 'options: ' + x.q);
    eq((x.x || []).some(z => x.o.indexOf(z) !== -1), false, 'an accepted answer is offered as wrong: ' + x.q);
    eq(!!x.e && !!x.w && !/[–—]|\s-\s/.test(x.q + x.e + x.w), true, 'English, reason, no dash: ' + x.q);
  });
  const ans = q => (C.concat(S).find(x => x.q === q) || {}).a;
  [['Tá sé ___ (9:45) anois.', 'ceathrú chun a deich'], ['Buailfimid le chéile Dé ___ (Friday).', 'hAoine'], ['Bíonn rang agam ar an ___ (Wednesday).', 'gCéadaoin'],
   ["Tá mo mhac ___ (7, bliain) d'aois.", 'seacht mbliana'], ['Inniu an ___ (8th) lá de Mhárta.', 't-ochtú'], ['Inniu an chéad lá ___ (de + Aibreán).', "d'Aibreán"],
   ['Cá ___ (téigh) tú inné?', 'ndeachaigh'], ['Cén ___ (sráid) a bhfuil an banc uirthi?', 'tsráid'], ['Tá eochair an ___ (carr) agam.', 'chairr'],
   ['Tá eochair na ___ (oifig) caillte.', 'hoifige'], ['Chuala mé guth an ___ (sagart).', 'tsagairt']].forEach(([q, a]) => eq(ans(q), a, q));
}

// ---- the thirteen grammar games to B2 --------------------------------------------
{
  const G = require(path.join(__dirname, 'ga', 'build-gaps.js'));
  const load = k => require(path.join(ROOT, 'gaeilge/data/gaps-' + k + '.js'));
  const sw = fs.readFileSync(path.join(ROOT, 'gaeilge/sw.js'), 'utf8'), html = fs.readFileSync(path.join(ROOT, 'gaeilge/index.html'), 'utf8');
  const ids = new Set(), all = [];
  const CARDS = (() => { const w = {}; (new Function('window', fs.readFileSync(path.join(ROOT, 'gaeilge/data/cards.js'), 'utf8')))(w); return w.GA_CARDS; })();
  const w = { GACore: { BANDS: ['A1', 'A2', 'B1', 'B2'] }, GAItems: { GAME_KINDS: G.GAME_KINDS } };
  (new Function('window', fs.readFileSync(path.join(ROOT, 'gaeilge/js/ga-check.js'), 'utf8')))(w);
  const U = w.GACheck.UNITS;
  G.GAME_KINDS.forEach(k => {
    const b = load(k); all.push(...b);
    eq(b.length >= 150 && b.length <= 400, true, k + ' has 150 to 400 items (' + b.length + ')');
    eq(['B1', 'B2'].concat(k === 'saor' ? [] : ['A2']).every(x => b.filter(g => g.b === x).length >= 20), true, k + ' is spread over the bands');
    eq(sw.indexOf("'./data/gaps-" + k + ".js'") !== -1 && html.indexOf('data/gaps-' + k + '.js') !== -1, true, k + ' is in sw.js and index.html');
    const ts = new Set(b.map(g => g.t)), us = new Set(U.filter(u => u.k === k && u.sub).map(u => u.t));
    eq([...ts].filter(t => !us.has(t)).join() + '|' + [...us].filter(t => !ts.has(t)).join(), '|', k + ': topics and units agree');
    U.filter(u => u.k === k).forEach(u => eq(!!CARDS[u.card], true, u.id + ' has its card ' + u.card));
    eq(U.filter(u => u.k === k && !u.sub && u.t === null).length, 1, k + ' is one unit on the ladder');
    b.forEach(x => {
      const id = x.id || 'g:' + x.k + ':' + x.q;
      eq(ids.has(id), false, 'duplicate id ' + id); ids.add(id);
      eq((x.q.match(/___/g) || []).length, k === 'ceart' ? 0 : 1, 'gap: ' + x.q);
      eq(x.o[0] !== undefined && x.o.indexOf(x.a) !== -1 && x.o.length >= 2 && x.o.length <= 4 && new Set(x.o).size === x.o.length, true, 'options: ' + x.q);
      eq((x.x || []).some(z => x.o.indexOf(z) !== -1), false, 'an accepted answer is offered as wrong: ' + x.q);
      eq(!!x.e && !!x.w && !/[–—]|\s-\s/.test(x.q + x.e + x.w), true, 'English, reason, no dash: ' + x.q);
      if (k === 'ceart') {
        const t = x.q.split(/\s+/), n = x.bad.split(/\s+/).length;
        eq(t.slice(x.at, x.at + n).join(' ').replace(/[.,!?]+$/, ''), x.bad.replace(/[.,!?]+$/, ''), 'the wrong chunk stands where the row says: ' + x.q);
        eq(x.o.indexOf(x.bad), -1, 'the mistake is offered as its own fix: ' + x.q);
      }
    });
    eq(b.filter(x => x.o.length >= (k === 'ceart' ? 3 : 4)).length >= b.length * 0.5, true, k + ': most items have enough options');
  });
  // the known answers, by hand
  const ans = (k, q) => (all.find(x => x.k === k && x.q === q) || {}).a;
  [['rel', 'Sin é an fear ___ (bí, past) mé ag caint leis aréir.', 'a raibh'], ['rel', 'Sin an áit ___ (tit, past) sí.', 'ar thit'], ['rel', 'Cén uirlis ___ (le + a, bris, past) siad an doras?', 'lenar bhris'],
   ['goi', 'Chuala mé ___ (faigh, past) tú post nua.', 'go bhfuair'], ['goi', 'Chuala mé ___ (díol, past) siad an teach.', 'gur dhíol'], ['goi', 'Cheap mé ___ (that it was, would be) fhearr leat fanacht.', 'gurbh'],
   ['ma', 'Dá ___ (bí, mé) i d\'áit, ní rachainn ann.', 'mbeinn'], ['ma', 'Nuair a ___ (tar) Seán abhaile anocht, íosfaimid.', 'thiocfaidh'],
   ['gin', 'Tá hataí na ___ (fear, plural) ar crochadh sa halla.', 'bhfear'], ['gin', 'Tá hata ___ (fear) an tí ar an mbord.', 'fhear'], ['gin', 'D\'ól mé gloine ___ (bainne).', 'bhainne'],
   ['adh', 'Cé atá ___ (lorg, mé)?', 'do mo lorg'], ['adh', 'Tá na fuinneoga ___ (glan).', 'á nglanadh'], ['va', 'Tá an obair ___ (déan) agam.', 'déanta'],
   ['aid', 'Ba é Pól an buachaill ___ (maith, past) sa rang.', 'ab fhearr'], ['aid', 'Tá doras an tí ___ (beag) briste.', 'bhig'], ['cop', '___ (was, would be) fhearr liom fanacht sa bhaile.', "B'"],
   ['uimh', 'Tá ___ (7, cat, dubh) ag mo chomharsa.', 'seacht gcat dhubha'], ['uimh', 'Beidh an bhainis ar an ___ (4th, lá) de Lúnasa.', 'gceathrú lá'], ['treo', 'Tá an ghaoth ag séideadh ___ (west).', 'aniar'],
   ['reamh', 'Theip ___ (me) sa scrúdú.', 'orm'], ['ceart', 'Tá slaghdán agam.', 'orm'], ['saor', '___ (bí, past) ag súil le slua mór.', 'Bhíothas']].forEach(([k, q, a]) => eq(ans(k, q), a, k + ': ' + q));
  // every bank is what the sources build, and every finished sentence passes the verifier (needs tools/ga/vendor)
  if (fs.existsSync(path.join(__dirname, 'ga', 'vendor', 'BuNaMo'))) {
    G.GAME_KINDS.forEach(k => {
      const r = G.buildKind(k);
      eq(r.rejected.length, 0, k + ' rejects a source line: ' + r.rejected[0]);
      eq(JSON.stringify(r.out) === JSON.stringify(load(k)), true, k + ' data is stale: run node tools/ga/build-gaps.js ' + k);
    });
    // the two faults fixed on 1 Dec 2026
    const B = load('briathra').map(x => x.q).join('\n');
    eq(/an siopadóireacht|seacláid te /.test(B), false, 'an tsiopadóireacht, seacláid the');
  }
}

// ---- one card a topic, why lines that explain, forms in use (1 Dec 2026, second) -------
{
  const CARDS = require(path.join(ROOT, 'gaeilge/data/cards.js')), V2 = fs.existsSync(path.join(__dirname, 'ga', 'vendor', 'BuNaMo')) ? require(path.join(__dirname, 'ga', 'verify.js')) : null;   // BuNaMo is not in the repo (CI has none): its checks are skipped there
  const w = { GACore: { BANDS: ['A1', 'A2', 'B1', 'B2'] }, GAItems: { GAME_KINDS: [] } };
  (new Function('window', fs.readFileSync(path.join(ROOT, 'gaeilge/js/ga-check.js'), 'utf8')))(w);
  const by = {};
  w.GACheck.UNITS.forEach(u => { (by[u.card] = by[u.card] || []).push(u.id); eq(!!CARDS[u.card], true, u.id + ' has its card'); });
  Object.keys(by).forEach(k => eq(by[k].length, 1, 'card ' + k + ' serves one topic only: ' + by[k].join(', ')));
  Object.keys(CARDS).forEach(k => {
    const c = CARDS[k];
    eq(!!(c.name.en && c.name.ga && c.when.length && c.how.en && c.ex.length), true, 'card ' + k + ' is whole');
    eq(/\balt \d|section \d|\(\d\.\d/.test(JSON.stringify(c)), false, 'card ' + k + ' gives the rule, not a section number');
    if (V2) c.ex.forEach(e => { const er = V2.checkSentence(e.ga).filter(r => r.lvl === 'error'); eq(er.length, 0, 'card ' + k + ': ' + e.ga + ' ' + JSON.stringify(er[0])); });
  });
  const KINDS = ['briathra', 'forainm', 'freagair', 'tais', 'seimhiu', 'ceist', 'rel', 'goi', 'ma', 'gin', 'aid', 'uimh', 'adh', 'va', 'saor', 'cop', 'reamh', 'treo', 'ceart'];
  const bank = k => require(path.join(ROOT, 'gaeilge/data/gaps-' + k + '.js'));
  KINDS.forEach(k => bank(k).forEach(x => {
    eq(/^An tuiseal ginideach/.test(x.wg || ''), false, 'a why that only names the case: ' + x.q);
    eq(/Caighdeán|\(\d\.\d/.test(x.w), false, 'a section number is not a reason: ' + x.q);
    eq(x.w.length <= 110, true, 'why over 110 characters: ' + x.q);
  }));
  const why = (k, q) => (bank(k).find(x => x.q === q) || {}).w || '';
  eq(/urú.*gcúigiú/.test(why('uimh', "Bíonn an fhéile ann ar an ___ (15th, lá) d'Iúil.")), true, 'ar an gcúigiú lá déag explains the g');
  eq(/masculine: séimhiú after an.*slender/i.test(why('gin', 'Bhí captaen an ___ (bád) ar deic.')), true, 'an bháid: after an, masculine, séimhiú and slender');
  // an chaoi, an áit, an tslí, an bealach with the direct a is in common use: never a wrong option
  bank('rel').filter(x => /(chaoi|áit|tslí|bealach|fáth)( amháin)? ___/.test(x.q) && !/, not\)/.test(x.q)).forEach(x => {
    const m = /\((?:[^,()]+)/.exec(x.q)[0].slice(1), v = by2(m);
    x.o.slice(1).forEach(o => ['se', 'me', 'muid', 'saor'].forEach(pp => ['lait', 'caite', 'fhaist', 'coinn'].forEach(t => {
      if (!v || !v.f[t] || !v.f[t][pp] || o.slice(0, 2) !== 'a ') return;
      const d = GA.formAfter('a', v, t, pp), g = GA.formAfter('go', v, t, pp);
      if (d !== g) eq(o === 'a ' + d, false, 'the direct a is offered as wrong: ' + x.q + ' ' + o);
    })));
  });
  bank('ceart').forEach(x => eq(/ an (chaoi|áit|tslí|bealach|t-am|lá|uair) a (bhí|rinne|chuaigh)/.test(x.q), false, 'a form in use is planted as a mistake: ' + x.q));
  bank('ceist').filter(x => /cén (fáth|chaoi|áit)/i.test(x.q) && x.v === 'bí').forEach(x => eq(x.o.indexOf('bhí'), -1, 'cén fáth a bhí is in use: ' + x.q));
  function by2(v) { return V.find(z => z.v === v); }
  // hours by the clock keep the plain form (Caighdeán 10.11.2 (b)); huaire accepted
  { const h = bank('ceist').find(x => x.q === 'Thóg an turas ___ (5, uair) an chloig.'); eq(h && h.a, 'cúig uair', 'cúig uair an chloig'); eq((h.x || []).indexOf('cúig huaire'), 0, 'cúig huaire accepted'); }
  // coffee: caifé and café are accepted
  const cf = W.find(x => x.ga === 'caife'); eq((cf.alt || []).join(), 'caifé,café', 'caife accepts caifé, café');
  require(path.join(ROOT, 'gaeilge/data/phrases.js')).filter(p => /caife/i.test(p.ga)).forEach(p => eq((p.alt || []).some(a => /aifé/.test(a)), true, p.ga + ' accepts caifé'));
}

// ---- panel r1 (docs/panel/r1/ling-ga.md): mistakes that must not come back ---
{
  const bank = k => require(path.join(ROOT, 'gaeilge/data/gaps-' + k + '.js'));
  const PH = require(path.join(ROOT, 'gaeilge/data/phrases.js')), takes = (ga, t) => { const p = PH.find(x => x.ga === ga); return p ? GA.check(t, [p.ga].concat(p.alt || [])) : 'no phrase'; };
  [['Tá mé fliuch go craiceann.', 'Táim fliuch go craiceann'], ['Cé mhéad?', 'Cá mhéad?'], ['Cé mhéad deartháir atá agat?', 'Cá mhéad deartháir atá agat'], ['Feicfidh mé go luath thú.', 'Feicfidh mé tú go luath'], ['Cár rugadh thú?', 'Cár rugadh tú'], ['Níl a fhios agam.', 'Níl fhios agam'], ['Tá sé uafásach.', 'Tá sé go huafásach'], ['Tá mé ag tnúth leis.', 'Táim ag súil leis']].forEach(r => eq(takes(r[0], r[1]), 'good', r[0] + ' takes ' + r[1]));
  eq(PH.some(p => (p.alt || []).indexOf('Nuair a bhínn óg.') !== -1), false, 'nuair a bhínn óg is not standard');
  eq(bank('ceart').some(x => /aithne mhaith/.test(x.q)), false, 'aithne mhaith ar áit is good Irish');
  eq(bank('ceart').some(x => /go ceann/.test(x.a) && /seachtaine/.test(x.a) && /___ eile/.test(x.q)), false, 'go ceann seachtain eile');
  const D = path.join(ROOT, 'tools/desk/src/ga'), all = fs.readdirSync(D).filter(f => /^ch\d\d\.json$/.test(f)).map(f => fs.readFileSync(path.join(D, f), 'utf8')).join('\n');
  const why = all.match(/"why": "[^"]*/g).map(s => s.slice(8));
  why.forEach(w => eq(/^In the present, use i láthair|means (a position|two syllables|emphatic|identity|real|people|finished|still going on|every (year|night|winter)|more than one person|three to six|seven to ten|counting people)\.|The phrase is .* goes with/.test(w), false, 'a mangled reason: ' + w));
  eq(/[Bb]eirt (dh|th|sh)[^ "]+ (ag|agus|i|a) /.test(all.replace(/"bad": "[^"]*"/g, '')), false, 'beirt puts no séimhiú on d, t, s');
}

// ---- the service worker version follows the content -------------------------
const BC = require(path.join(__dirname, 'ga', 'bump-cache.js'));
eq(BC.current(), BC.version(), 'gaeilge/sw.js CACHE_VERSION is stale: run node tools/ga/bump-cache.js');

// ---- banks: every answer recomputed (added as the banks land) ---------------
const banks = path.join(__dirname, 'ga', 'checks');
if (fs.existsSync(banks)) fs.readdirSync(banks).filter(f => f.endsWith('.js')).sort().forEach(f => {
  const r = require(path.join(banks, f))({ GA, V, eq });
  if (r) console.log(`  ${f}: ${r}`);
});

console.log(`${passes} passed, ${fails} failed`);
process.exit(fails ? 1 : 0);
