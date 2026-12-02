#!/usr/bin/env node
/* node tools/ga/build-rooms.js   writes desk/ga/data-rooms.js for the desk's practice rooms.
 * Nouns: the course's own (gaeilge/data/words.js and the headwords of tools/desk/src/ga/ch*.json) with every form
 * from BuNaMo; a noun whose forms are in doubt (several entries that differ) is left out and counted.
 * Copula sentences: tools/ga/src/games/cop.txt through the phone's bank, so the form is computed, not typed.
 * BuNaMo, Copyright (c) 2017 Foras na Gaeilge, Open Database License 1.0; the table is shared under it too. */
'use strict';
const fs = require('fs'), path = require('path'), ROOT = path.join(__dirname, '..', '..');
const B = path.join(__dirname, 'vendor', 'BuNaMo', 'noun');
global.window = global.window || {};
require(path.join(ROOT, 'gaeilge/data/words.js'));
const att = (s, k) => { const m = new RegExp(k + '="([^"]*)"').exec(s); return m ? m[1] : ''; };

// ---- BuNaMo entries by headword
const BN = {};
fs.readdirSync(B).forEach(f => { const m = /^(.+?)_(masc|fem)\d*(?:_[^.]*)?\.xml$/.exec(f); if (m) (BN[m[1]] = BN[m[1]] || []).push(f); });
const tag = (s, t) => [...s.matchAll(new RegExp('<' + t + '\\b[^>]*>', 'g'))].map(m => m[0]);
function entries(w) {
  return (BN[w] || []).map(f => {
    const s = fs.readFileSync(path.join(B, f), 'utf8'), g1 = t => tag(s, t).map(x => att(x, 'default')), h = /<noun[^>]*>/.exec(s)[0], sg = tag(s, 'sgNom')[0], pg = tag(s, 'plGen')[0];
    return { g: att(sg, 'gender') === 'fem' ? 'f' : 'm', gs: g1('sgGen'), np: g1('plNom'), gp: g1('plGen'), st: pg ? att(pg, 'strength').charAt(0) : '', d: +att(h, 'declension'), df: att(h, 'isDefinite') === '1' };
  });
}
// ---- people (counted with beirt, triúr ...): by hand
const PEOPLE = new Set(('duine fear mac bean páiste athair máthair cara cailín leanbh buachaill iníon deartháir deirfiúr uncail aintín seanathair seanmháthair tuismitheoir gasúr comharsa aoi déagóir neacht nia máistir laoch úinéir strainséir amadán fathach baintreach garsún cuairteoir garmhac gariníon garpháiste seanduine páirtnéir seanthuismitheoir leasathair leasmháthair comrádaí leannán naíonán girseach compánach tionónta máistreás seanóir dílleachta cliamhain banchliamhain ' +
  'múinteoir Éireannach dochtúir imreoir feirmeoir amhránaí rí scríbhneoir saighdiúir bainisteoir ealaíontóir aisteoir ceoltóir iriseoir tiománaí iascaire dlíodóir buaiteoir eolaí oibrí foghlaimeoir turasóir Albanach innealtóir freastalaí búistéir tógálaí fiaclóir siúinéir Sasanach Francach Gearmánach feoilséantóir leictreoir pluiméir aire stiúrthóir ceannaire léitheoir polaiteoir fostóir cainteoir Gaeilgeoir custaiméir léachtóir eachtrannach paisinéir péintéir peileadóir cúntóir tuairisceoir taistealaí traenálaí rothaí iománaí treoraí éisteoir siopadóir úsáideoir láithreoir grianghrafadóir coisí cónaitheoir gruagaire báicéir fáilteoir saorálaí oifigeach cathaoirleach comhairleoir eagarthóir cuntasóir poitigéir glantóir leabharlannaí clóire coimisinéir Protastúnach Críostaí príosúnach cigire iarratasóir cosantóir náisiúnaí staraí oileánach aturnae dílseoir foilsitheoir léiritheoir craoltóir abhcóide aistritheoir iomaitheoir léirmheastóir ceannaitheoir mairnéalach coirpeach cumadóir urlabhraí áitritheoir díoltóir Breatnach taighdeoir ceannaí úrscéalaí ambasadóir dúnmharfóir sceimhlitheoir colúnaí inimirceach scrúdaitheoir vótálaí feighlí aontachtaí seinnteoir ' +
  'Spáinneach Meiriceánach Giúdach Moslamach Caitliceach Polannach dalta mac-léinn banaltra altra file sagart banríon garda teifeach easpag manach bean-rialta gadaí pobalóir teachtaire fíodóir seanchaí ceardaí bréagadóir bádóir cócaire údar ball giúistís breitheamh captaen uachtarán taoiseach finné othar draíodóir ' +
  'ionadaí rúnaí fostaí réiteoir meicneoir bleachtaire imirceach dídeanaí leaschathaoirleach cisteoir státseirbhíseach teagascóir moltóir agallóir sealgaire ógánach taobhaitheoir comhfhreagraí fógróir rannpháirtí stailceoir eadránaí idirghabhálaí riarthóir óráidí breathnóir marthanóir adhlacóir creidmheach infheisteoir eacnamaí scairshealbhóir tomhaltóir trádálaí ríomhchláraitheoir leantóir síceolaí teiripeoir coimeádaí cúisí ionchúisitheoir robálaí ionsaitheoir smuigléir mangaire seanadóir agóideoir léirsitheoir stocaire tráchtaire deachtóir coimeádach cumannaí scéalaí reacaire gramadóir príomhaisteoir prionsa banphrionsa banlaoch radharceolaí aindiachaí féichiúnaí alcólach').split(' '));
const CAPOK = /^(Gaeilge|Béarla|Spáinnis|Fraincis|Gearmáinis|Iodáilis|Polainnis|Rúisis|Sínis|Laidin|Breatnais|Gaeltacht|Gaeilgeoir|Éireannach|Albanach|Sasanach|Francach|Gearmánach|Spáinneach|Meiriceánach|Breatnach|Polannach|Taoiseach|Tánaiste|Seanad|Dáil|Aifreann|Caitliceach|Protastúnach|Críostaí|Giúdach|Moslamach)$/;

// ---- the course's nouns
const list = new Map(), gloss = en => en.split(/[;(]/)[0].split(',')[0].trim();
window.GA_WORDS.forEach(w => { if (w.pos === 'n' && (w.g === 'm' || w.g === 'f')) list.set(w.ga, { ga: w.ga, en: w.en, g: w.g, gs: w.gs, pl: w.pl || null, b: w.b, r: w.r, phone: 1 }); });
fs.readdirSync(path.join(ROOT, 'tools/desk/src/ga')).filter(f => /^ch\d+\.json$/.test(f)).sort().forEach(f => {
  let c; try { c = JSON.parse(fs.readFileSync(path.join(ROOT, 'tools/desk/src/ga', f), 'utf8')); } catch (e) { return; }
  (c.lessons || []).forEach(l => (l.words || []).forEach(w => { const m = /^(\S+)\s*\((m|f)\b(.*)\)$/.exec(w.x); if (m && !/pl/.test(m[3].split('.')[0].replace(/pl\..*/, '')) && !list.has(m[1])) list.set(m[1], { ga: m[1], en: w.en, g: m[2], b: c.band, r: 5000 }); }));
});
const out = [], left = { form: [], doubt: [], cap: 0, multi: 0 };
for (const w of list.values()) {
  if (/[ ]/.test(w.ga)) { left.multi++; continue; }
  if (/^[A-ZÁÉÍÓÚ]/.test(w.ga) && !CAPOK.test(w.ga) || /^[^ ]-/.test(w.ga)) { left.cap++; continue; }
  let es = entries(w.ga).filter(e => e.g === w.g && e.gs.length && !e.df);
  if (w.phone) es = es.filter(e => (!w.gs || e.gs.includes(w.gs)) && (!w.pl || e.np.includes(w.pl)));
  if (!es.length) { left.form.push(w.ga); continue; }
  const key = e => [e.gs.join('/'), e.np.join('/'), e.gp.join('/'), e.st].join('|');
  if (es.some(e => key(e) !== key(es[0])) || new Set(es[0].gs).size > 1 || new Set(es[0].np).size > 1 || new Set(es[0].gp).size > 1) { left.doubt.push(w.ga); continue; }
  const e = es[0], cap = /^[A-ZÁÉÍÓÚ]/.test(w.ga) && !PEOPLE.has(w.ga);
  const np = (w.phone && !w.pl) || cap ? '' : e.np[0] || '', gp = np ? e.gp[0] || '' : '';
  out.push({ r: w.r, row: [w.ga, gloss(w.en), w.g, e.gs[0], gp ? np : '', gp, gp ? e.st : '', e.d, PEOPLE.has(w.ga) ? 1 : ''] });
}
out.sort((a, b) => a.r - b.r);
const N = {}; out.forEach(o => { N[o.row[0]] = o.row; });

// ---- phrases: first | second | s or p (second noun one or many) | English. "x+" first noun plural. Three nouns: a | b | c.
const PH = `doras|teach|s|the door of the house
fuinneog|seomra|s|the window of the room
eochair|carr|s|the key of the car
lár|cathair|s|the centre of the city
muintir|áit|s|the people of the place
deireadh|seachtain|s|the end of the week
tús|bliain|s|the start of the year
barr|cnoc|s|the top of the hill
bun|staighre|s|the bottom of the stairs
bean|teach|s|the woman of the house
fear|siopa|s|the man of the shop
ainm|scoil|s|the name of the school
ainm|buachaill|s|the boy's name
hata|fear|s|the man's hat
cóta|bean|s|the woman's coat
mála|cailín|s|the girl's bag
carr|múinteoir|s|the teacher's car
teach|feirmeoir|s|the farmer's house
teach|dochtúir|s|the doctor's house
leabhar|páiste|s|the child's book
dath|spéir|s|the colour of the sky
solas|grian|s|the light of the sun
solas|gealach|s|the light of the moon
fuaim|farraige|s|the sound of the sea
trá|oileán|s|the beach of the island
bun|leathanach|s|the bottom of the page
lár|oíche|s|the middle of the night
tús|scéal|s|the start of the story
deireadh|scannán|s|the end of the film
deireadh|bóthar|s|the end of the road
taobh|bóthar|s|the side of the road
bruach|abhainn|s|the bank of the river
praghas|ticéad|s|the price of the ticket
praghas|bia|s|the price of the food
blas|caife|s|the taste of the coffee
blas|iasc|s|the taste of the fish
úinéir|óstán|s|the owner of the hotel
bainisteoir|banc|s|the manager of the bank
uimhir|bus|s|the number of the bus
am|traein|s|the time of the train
cathaoir|athair|s|the father's chair
guth|máthair|s|the mother's voice
teach|cara|s|the friend's house
ceann|capall|s|the horse's head
eireaball|madra|s|the dog's tail
cos|cat|s|the cat's leg
ubh|éan|s|the bird's egg
teas|tine|s|the heat of the fire
obair|lá|s|the day's work
ceol|tír|s|the music of the country
stair|eaglais|s|the history of the church
gairdín|ollscoil|s|the garden of the university
bean|ceoltóir|s|the musician's wife
focal+|amhrán|s|the words of the song
fuinneog+|oifig|s|the windows of the office
seomra+|óstán|s|the rooms of the hotel
sráid+|baile|s|the streets of the town
hata+|fear|p|the men's hats
leabhar+|páiste|p|the children's books
ainm+|cailín|p|the girls' names
scoil|buachaill|p|the boys' school
seomra|múinteoir|p|the teachers' room
obair|bean|p|the women's work
teach+|feirmeoir|p|the farmers' houses
dath|bláth|p|the colour of the flowers
praghas|leabhar|p|the price of the books
fuaim|clog|p|the sound of the bells
ceol|éan|p|the music of the birds
barr|cnoc|p|the top of the hills
líon|duine|p|the number of people
teach|cara|p|the friends' house
uimhir+|teach|p|the numbers of the houses
solas|réalta|p|the light of the stars
úinéir|bád|p|the owner of the boats
blas|úll|p|the taste of the apples
praghas|ticéad|p|the price of the tickets
ainm+|sráid|p|the names of the streets
cistin|oíche|p|-
doras|teach|múinteoir|the door of the teacher's house
hata|fear|teach|the hat of the man of the house
fuinneog|cistin|teach|the window of the kitchen of the house
eochair|carr|bean|the key of the woman's car
ainm|bean|feirmeoir|the farmer's wife's name
praghas|cóta|cailín|the price of the girl's coat
dath|carr|dochtúir|the colour of the doctor's car
lár|baile|páiste|-
mac|bean|siopa|the son of the woman of the shop
deireadh|scéal|fear|the end of the man's story
teach|máthair|múinteoir|the teacher's mother's house
ceann|cat|cailín|the girl's cat's head
leabhar|mac|feirmeoir|the farmer's son's book
bun|gairdín|scoil|the bottom of the school garden`.split('\n').filter(l => !/\|-$/.test(l)).map(l => l.split('|'));
const phrases = PH.filter(p => { const bad = p.slice(0, 2).concat(/^[sp]$/.test(p[2]) ? [] : [p[2]]).map(x => x.replace('+', '')).filter(x => !N[x]); if (bad.length) console.log('phrase left out, no noun: ' + bad.join(', ')); return !bad.length && !(p[2] === 'p' && !N[p[1]][4]) && !(/\+/.test(p[0]) && !N[p[0].replace('+', '')][4]); });

// ---- copula: sentences by key from the phone's game source, with the form the phone's bank computed
window.GA_BANK = []; require(path.join(ROOT, 'gaeilge/data/gaps-cop.js'));
const key = {};
fs.readFileSync(path.join(__dirname, 'src/games/cop.txt'), 'utf8').split('\n').forEach(l => { const m = /^\S+ \S+ \|\s*(.*?)\s*\|\s*(.*?)\s*(\||$)/.exec(l), k = m && /\[c (\w+)\]/.exec(m[1]); if (k) key[m[1].replace(/\[c \w+\]/, '___').toLowerCase().replace(/[^a-záéíóú_' ]/g, '').trim()] = k[1]; });
const cop = {};
window.GA_BANK.filter(b => b.k === 'cop').forEach(b => { const q = b.q.replace(/\s*\([^)]*\)/, ''), k = key[q.toLowerCase().replace(/[^a-záéíóú_' ]/g, '').replace(/___(?=\S)/, '___ ').trim()] || key[q.toLowerCase().replace(/[^a-záéíóú_' ]/g, '').trim()]; if (!k) { console.log('copula sentence with no key: ' + b.q); return; } (cop[k] = cop[k] || []).push([q, b.a, b.e]); });

// ---- every Irish word the units write (models, accepted answers, texts, scenes), lower case: a hint never calls one of them misspelt, and the proofreader asks about a word outside it
const FORMS = new Set();
fs.readdirSync(path.join(ROOT, 'tools/desk/src/ga')).filter(f => /^ch\d+\.json$/.test(f)).forEach(f => {
  (function w(o, k) {
    if (typeof o === 'string') { if (!/^(x|alts|npc|accept|model|model2)$/.test(k)) return; o.replace(/<[^>]+>/g, ' ').toLowerCase().replace(/[’‘]/g, "'").split(/[^a-záéíóú'\-]+/).forEach(x => { x = x.replace(/^['-]+|['-]+$/g, ''); if (x.length > 1) FORMS.add(x); }); }
    else if (Array.isArray(o)) o.forEach(x => w(x, k)); else if (o && typeof o === 'object') Object.keys(o).filter(kk => kk !== 'questions').forEach(kk => w(o[kk], /^(alts|accept|model|model2)$/.test(k) && /^\d*$/.test(kk) ? k : kk));
  })(JSON.parse(fs.readFileSync(path.join(ROOT, 'tools/desk/src/ga', f), 'utf8')), '');
});
// ---- the Watch out lines of the lessons ("X is wrong: Y"): the proofreader finds each X in a text and says the lesson's line.
// An X that a right line of the course has is left out; Y in the same sentence stops the alarm; "on its own" lines only at the end of a sentence.
const RIGHT = [], WATCH = [];
const foldW = x => x.toLowerCase().replace(/[’‘]/g, "'").replace(/[^a-záéíóú'\- ]+/g, ' ').replace(/\s+/g, ' ').trim();
const plainW = h => String(h).replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
const UNITS = fs.readdirSync(path.join(ROOT, 'tools/desk/src/ga')).filter(f => /^ch\d+\.json$/.test(f)).sort().map(f => JSON.parse(fs.readFileSync(path.join(ROOT, 'tools/desk/src/ga', f), 'utf8')));
UNITS.forEach(c => {
  (function w(o, k) { if (typeof o === 'string') { if (/^(x|alts|npc|accept|model|model2)$/.test(k)) RIGHT.push(' ' + foldW(o) + ' '); } else if (Array.isArray(o)) o.forEach(x => w(x, k)); else if (o && typeof o === 'object') Object.keys(o).filter(kk => kk !== 'questions').forEach(kk => w(o[kk], /^(alts|accept|model|model2)$/.test(k) && /^\d*$/.test(kk) ? k : kk)); })(c, '');
});
UNITS.forEach(c => {
  c.lessons.forEach(l => (function walk(bs) { (bs || []).forEach(b => { if (b.tabs) b.tabs.forEach(t => walk(t.blocks)); [].concat(b.items || [], b.html || []).forEach(h => {
    if (typeof h !== 'string') return;
    h.split(/<br\s*\/?>|<\/li>|<\/p>/).forEach(line => {
      line = line.replace(/<b>Watch out\.?<\/b>\s*/i, ''); const m = /^([\s\S]*?)\b(?:is|are) wrong\b([^:.]*)[:.]([\s\S]*)$/.exec(line); if (!m || /when|habit|one time|length of time|born and raised|neither/.test(m[2])) return;
      const bad = [], right = []; let k; const re = /<i>([\s\S]*?)<\/i>/g; while ((k = re.exec(m[1]))) { const ps = plainW(k[1]).split(/,\s+/); (ps.every(x => x.split(' ').length <= 3) ? ps : [plainW(k[1])]).forEach(x => bad.push(foldW(x))); }
      const re2 = /<i>([\s\S]*?)<\/i>/g; while ((k = re2.exec(m[3]))) plainW(k[1]).split(/,\s+/).forEach(x => right.push(foldW(x)));
      const say = plainW(line).replace(/([^.!?])$/, '$1.'), end = /on its own|there's|there is|as the answer/.test(m[2] + m[3]) ? 1 : 0;
      bad.forEach(b => { if (!b || b.split(' ').length < 2 && (b.length < 5 || FORMS.has(b))) return; if (RIGHT.some(r => r.indexOf(' ' + b + ' ') >= 0)) return; WATCH.push([b, say, right, end, l.id]); });
    });
  }); }); })(l.blocks));
});
const head = '/* GENERATED by tools/ga/build-rooms.js. Do not edit. ' + out.length + ' nouns: word|English|gender|genitive|plural|genitive plural|s strong or w weak|declension|1 a person.\n * Forms: BuNaMo, Copyright (c) 2017 Foras na Gaeilge, Open Database License 1.0; this table is shared under it too. */\n';
fs.writeFileSync(path.join(ROOT, 'desk/ga/data-rooms.js'), head + 'window.GA_ROOMS={nouns:`' + out.map(o => o.row.join('|')).join('\n') + '`,\nphrases:' + JSON.stringify(phrases) + ',\ncop:' + JSON.stringify(cop) + ',\nforms:' + JSON.stringify([...FORMS].sort().join(' ')) + ',\nwatch:' + JSON.stringify(WATCH) + '};\n');
console.log(out.length + ' nouns; left out: several words ' + left.multi + ', names ' + left.cap + ', forms not in BuNaMo or different ' + left.form.length + ', in doubt ' + left.doubt.length + '; ' + phrases.length + ' phrases; copula ' + Object.keys(cop).map(k => k + ' ' + cop[k].length).join(', '));
if (process.argv[2] === '-v') console.log(left.form.join(' ') + '\n\n' + left.doubt.join(' '));
