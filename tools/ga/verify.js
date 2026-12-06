#!/usr/bin/env node
/* Checks Irish text against BuNaMo and the rules of the Caighdeán. docs/irish/VERIFY.md
 *   node tools/ga/verify.js ch09.json [...]      desk chapters
 *   node tools/ga/verify.js --lines file.txt     one sentence per line
 *   --look also shows the doubtful ones; --json; --strict exits 1 on errors
 * In code: require('./verify').checkSentence(text) -> [{lvl, rule, tok, want}] */
'use strict';
const fs = require('fs'), path = require('path');
const GA = require('../../gaeilge/js/ga-text.js');
const lex = require('./lex').load();
const V = path.join(__dirname, 'vendor');
const allow = new Set(fs.existsSync(__dirname + '/src/verify-allow.txt') ? fs.readFileSync(__dirname + '/src/verify-allow.txt', 'utf8').split(/\s+/).filter(Boolean) : []);
let dic = new Set();
try { fs.readFileSync(V + '/corpora/spell/index.dic', 'utf8').split('\n').forEach(l => { const w = l.split('/')[0].trim(); if (w) dic.add(w); }); } catch (e) {}

const FUNC = new Set(('an na a is agus ach nó nuair má dá mura murar go gur nach nár ní níor ar ag as le leis do de ó i in sa san sna faoi faoin chuig chun trí tríd roimh thar um idir gan mar cé cad céard conas cathain cá cár cén cérbh cárb cérb cé cá dó ba ab arb arbh gurb gurbh narb nárb nárbh níorbh murab murarbh b\' d\' m\' t\' mo ár bhur mé tú thú sé sí sinn muid sibh siad é í iad mise tusa seisean sise eisean ise iadsan muidne sinne sibhse siadsan seo sin siúd úd eile gach aon cibé pé ceana féin anois ansin anseo ansiúd inné inniu amárach aréir anuraidh arís fós riamh freisin chomh ró ea sea hea ná den don ón lena ina inar óna faoina trína dom duit dá á chuige le haghaidh éis tar níl nílim nílimid atá bhfuil nílid nílir nilim a óir toisc ós dar ndóigh abhus thall thuas thíos anuas aníos siar soir aniar anoir suas síos isteach amach istigh amuigh abhaile sall anall ó aduaidh aneas ó thuaidh theas thiar thoir').split(/\s+/));
const IRR_V = {};   // bí, is handled by lists
const BI = new Set('tá táim táimid taoi táir táthar bhí bhíomar bhíothas beidh beimid beifear bheadh bheinn bheifeá bheimis bheidís bheifí bíonn bím bímid bítear bhíodh bhínn raibh rabhamar rabhthas bhfuil bhfuilim bhfuilimid bhfuiltear níl nílim nílimid níltear atá atáim atáimid bhíodar mbeidh mbeadh mbeinn mbíonn mbíodh mbeimid mbeimis mbeidís mbeifeá is ba b\' an nach gur ní níor ea bí bígí biodh bíodh'.split(' '));

const VOW = /^[aeiouáéíóú]/i;
const cap = w => w.charAt(0).toUpperCase() + w.slice(1);
const low = w => w.charAt(0).toLowerCase() + w.slice(1);
const EMPH = /(-sa|-se|-san|-sean|-na|-ne)$/;
function bases(tok) {
  const out = [[tok, '']]; let m;
  if ((m = /^([dmbt])'(.+)$/i.exec(tok))) { bases(m[2]).forEach(b => out.push([b[0], m[1].toLowerCase() + "'" + b[1]])); return out; }
  if ((m = /^n-([aeiouáéíóú].*)$/.exec(tok)) || (m = /^n([AEIOUÁÉÍÓÚ].*)$/.exec(tok))) out.push([m[1], 'E']);
  if ((m = /^t-([aeiouáéíóú].*)$/.exec(tok)) || (m = /^t([AEIOUÁÉÍÓÚ].*)$/.exec(tok))) out.push([m[1], 't']);
  if ((m = /^h([aeiouáéíóú].*)$/i.exec(tok))) out.push([m[1], 'h']);
  if (/^bhf/i.test(tok)) out.push([tok.slice(2), 'E']);
  if (/^(mb|gc|nd|bp|dt)/i.test(tok)) out.push([tok.slice(1), 'E']);
  if (/^ng/i.test(tok)) out.push([tok.slice(1), 'E']);
  if (/^ts[aeiouáéíóúlnr]/i.test(tok)) out.push([tok.slice(1), 'ts']);
  if (/^[bcdfgmpst]h/i.test(tok)) out.push([tok.charAt(0) + tok.slice(2), 'L']);
  return out;
}
const cache = new Map();
function cands(tok) {
  if (cache.has(tok)) return cache.get(tok);
  const out = [];
  bases(tok).forEach(([b, mut]) => {
    let seen = [];
    [b, low(b), cap(b)].filter((x, i, a) => a.indexOf(x) === i).forEach(x => { if (x === cap(b) && x !== b && !/^[A-ZÁÉÍÓÚ]/.test(tok) ) { const a = lex.get(x); if (a.length && mut && /^[a-z]/.test(tok)) { /* nGaillimh style: capital inside */ } return; } seen = seen.concat(lex.get(x)); });
    if (seen.length) out.push({ b, mut, an: seen });
  });
  cache.set(tok, out); return out;
}
const PRE = /^(an|ró|fíor|sean|droch|dea|príomh|ard|bun|ath|ath|il|oll|mion|mór|frith|iar|réamh|leas|neamh|mí|do|so|ainm|síor|sár|buan|comh|fo|for|idir|lán|leath|rí|uas|ais|cúl|óg|nua|géar|dubh|bán|gnáth|cian|tréan|úr|glan|garbh|corr|crua|dearg|rua|gorm|glas|breac|caol|trom|saor|beag|ban|mic|teil|teile|trá|tras|in|hipear|ríomh|gar|iil|dé|trí|ceithre|aon|uile|fad|fód|cam)-?/i;
function known(tok) {
  const t = tok.replace(/^['"]|['"]$/g, '');
  if (!/[a-záéíóú]/i.test(t) || /\d/.test(t) || t.length === 1) return true;
  if (FUNC.has(t) || FUNC.has(t.toLowerCase()) || allow.has(t) || allow.has(low(t))) return true;
  if (cands(t).length) return true;
  const okd = w => dic.has(w) || dic.has(low(w)) || allow.has(w) || allow.has(low(w)) || lex.get(w).length || lex.get(low(w)).length;
  if (bases(t).some(([b]) => okd(b) || (/^[A-ZÁÉÍÓÚ]/.test(t) && dic.has(cap(b))))) return true;
  const e = t.replace(EMPH, ''); if (e !== t && known(e)) return true;
  const e2 = t.replace(/(sa|se|san|sean|na|ne)$/, ''); if (e2 !== t && e2.length > 1 && lex.get(e2).some(x => x.p === 'pp' || (x.p === 'v' && /Sg1|Pl1|Sg2/.test(x.pn)))) return true;
  if (e2 !== t && e2.length > 2 && cands(e2).some(c => c.mut && c.an.some(x => x.p === 'n'))) return true;
  if (t.indexOf('-') > 0) { const ps = t.split('-'); if (ps.every(p => known(p) || PRE.test(p + '-'))) return true; }
  const m = PRE.exec(t); if (m && m[0].length >= 2) { const r = t.slice(m[0].length); if (r.length > 2 && bases(r).some(([b]) => okd(b))) return true; }
  for (const [b] of bases(t)) { const m2 = PRE.exec(b); if (m2 && m2[0].length >= 2) { const r = b.slice(m2[0].length); if (r.length > 2 && bases(r).some(([x]) => okd(x))) return true; } }
  return false;
}
const mutable = w => /^[bcdfgmpt]/i.test(w) && !/^.h/i.test(w) || /^s[aeiouáéíóúlnr]/i.test(w);
const L = w => GA.lenite(w), Ldt = w => GA.lenite(w, { noDental: true }), Ecl = w => GA.eclipse(w), EclV = w => GA.eclipse(w, { noVowel: true });
const hV = w => GA.hPrefix(w), tV = w => GA.tPrefix(w), tS = w => GA.tsPrefix(w);
const eclNoDT = w => /^[dt]/i.test(w) ? w : GA.eclipse(w, { noVowel: true });

const has = (c, f) => c.some(x => x.an.some(f));
const isN = a => a.p === 'n', isV = a => a.p === 'v', isA = a => a.p === 'a', isVN = a => a.p === 'vn';
function verbOnly(tok) { const c = cands(tok); return has(c, isV) && !has(c, a => a.p === 'n' || a.p === 'a' || a.p === 'vn' || a.p === 'va' || a.p === 'pp' || a.p === 'an') && !FUNC.has(tok.toLowerCase()); }

const COMP = [['ar', 'feadh'], ['ar', 'fud'], ['ar', 'son'], ['de', 'bharr'], ['de', 'réir'], ['faoi', 'choinne'], ['go', 'ceann'], ['i', 'dtaobh'], ['i', 'gcoinne'], ['i', 'lár'], ['i', 'láthair'], ['i', 'measc'], ['i', 'mbun'], ['i', 'ndiaidh'], ['in', 'aghaidh'], ['le', 'haghaidh'], ['le', 'linn'], ['os', 'cionn'], ['os', 'comhair'], ['tar', 'éis'], ['thar', 'ceann'], ['i', 'rith'], ['ar', 'chúl'], ['i', 'gcomhair'], ['ar', 'lorg'], ['i', 'gcaitheamh'], ['i', 'gcuideachta'], ['i', 'dteannta'], ["d'ainneoin", ''], ['in', 'éadan'], ['le', 'cois'], ['ar', 'nós'], ['i', 'bhfianaise'], ['i', 'gcás'], ['i', 'dtús'], ['chun', ''], ['trasna', ''], ['timpeall', ''], ['cois', ''], ['dála', ''], ['fearacht', '']];
const NOLEN_DE = new Set(['deara', 'seach', 'sin', 'seo', 'mar']);
const NUM_L = new Set(['dhá', 'trí', 'ceithre', 'cúig', 'sé', 'cheithre', 'chúig', 'gceithre', 'gcúig', 'dtrí', 'thrí']), NUM_E = new Set(['seacht', 'ocht', 'naoi', 'deich', 'sheacht', 'dheich', 'ndeich']);
const COUNT_PL = { bliana: 1, huaire: 1, uaire: 1, cinn: 1, scór: 1, pingine: 1, seachtaine: 1, horlaí: 1, troithe: 1, fichid: 1, pinginí: 1, scilling: 1, punt: 1 };

function tokenise(s) {
  return String(s).replace(/[’‘]/g, "'").replace(/<[^>]+>/g, ' ').split(/(\s+|[.,;:!?…"“”()\[\]/]+)/).reduce((o, p) => {
    if (!p || /^\s+$/.test(p)) return o;
    if (/^[.,;:!?…"“”()\[\]/]+$/.test(p)) { o.push({ p }); return o; }
    const w = p.replace(/^'(?=[^s])|'$/g, m => m === "'" && /^[dmb]'/.test(p) ? "'" : ''); if (w) o.push({ w });
    return o;
  }, []);
}

let engl = null;
function english(text) {   // a table cell or an option in English: not ours to check
  if (!engl) { engl = new Set(); try { fs.readFileSync('/usr/share/dict/words', 'utf8').split('\n').forEach(w => engl.add(w.toLowerCase())); } catch (e) {} 'we he she they you i am are is will does did has was were the of to'.split(' ').forEach(w => engl.add(w)); }
  const ws = tokenise(text).filter(t => t.w).map(t => t.w.toLowerCase()); if (!ws.length) return true;
  const unk = ws.filter(w => !known(w)), en = ws.filter(w => engl.has(w));
  return unk.length > 0 && unk.some(w => engl.has(w)) && en.length >= ws.length * 0.6;
}
/* ní + faigh: urú in the past, the future and the conditional only (10.4, note (a)); ní fhaigheann, ní fhaightear */
function faighAfterNi(c) { const t = c.an.filter(a => a.l === 'faigh').map(a => a.t), o = []; if (t.some(x => /^(Past|Fut|Cond)$/.test(x))) o.push(Ecl(c.b)); if (t.some(x => /^(Pres|PresCont|PastCont)$/.test(x))) o.push(L(c.b)); return o; }
/* CONSISTENCY 2: adverbs of place and time, prepositions and prepositional pronouns take gur, ní and ba with no h or b' */
const COP_ADV = /^(anseo|ansin|ansiúd|ann|inné|inniu|amárach|anocht|aréir|arú|ag|ar|as|i|ó|ón|idir|agam|agat|aige|aici|againn|agaibh|acu|orm|ort|air|uirthi|orainn|oraibh|orthu|uaim|uait|uaidh|uaithi|uainn|uaibh|uathu|asam|asat|aisti|asainn|asaibh|astu|amuigh|istigh|amach|isteach|abhus|anall|anonn|aníos|anuas)$/;
/* 9.3.2: the plural forms used after numbers; déag keeps its d after them (9.3.2(e)) and after euro (9.3.1(f)) */
const COUNTED = /^(m?bh?liana|n-uaire|h?uaire|seachtaine|b?pingine|d?troithe|g?cloigne|d?treana|bhf?ichid|euro)$/;
function checkSentence(text) {
  text = String(text).replace(/\((m|f|pl|[a-z ]*)\)/g, ' ').replace(/(^|\s)-\S+/g, ' ');
  const out = [], T = tokenise(text);
  if (english(text)) return out;
  const rep = (lvl, rule, tok, want) => out.push({ lvl, rule, tok, want: want || '' });
  for (let i = 0; i < T.length; i++) {
    if (!T[i].w) continue;
    const w = T[i].w, lw = w.toLowerCase(), start = i === 0 || !T[i - 1].w;
    const prev = i > 0 && T[i - 1].w ? T[i - 1].w.toLowerCase() : '', prev2 = i > 1 && T[i - 1].w && T[i - 2].w ? T[i - 2].w.toLowerCase() : '';
    const n = T[i + 1] && T[i + 1].w, nn = n && T[i + 2] && T[i + 2].w;
    if (!known(w)) rep('error', 'unknown word', w);
    // ---- the copula before an adverb or a preposition (7.2, CONSISTENCY 2): ba anseo, not b'anseo (panel r4)
    if (/^b'/i.test(w) && COP_ADV.test(lw.slice(2))) rep('error', "b' before an adverb or a preposition", w, 'ba ' + w.slice(2));
    if (!n) continue;
    const nc = cands(n), nf = FUNC.has(n.toLowerCase()) && !has(nc, isN);
    const nb = mut => nc.filter(c => c.mut === mut);
    // ---- the copula in front of a vowel (7.2.1, 7.2.2; panel r4)
    { const ln = n.toLowerCase(), n3 = T[i + 2] && T[i + 2].w, n4 = T[i + 3] && T[i + 3].w;
      if (lw === 'gur' && /^(é|í|iad|ea|eisean|ise|iadsan)$/.test(ln) && !(n3 && n3.toLowerCase() === 'a' && n4 && has(cands(n4), isVN) && !has(cands(n4), isV))) rep('error', 'gurb before é, í, iad, ea', w + ' ' + n, 'gurb ' + n);
      if (lw === 'gurb' && COP_ADV.test(ln)) rep('error', 'gur before an adverb or a preposition', w + ' ' + n, 'gur ' + n + ' (past: gurbh ' + n + ', 7.2.2 B)');
      if (lw === 'ní' && /^h/.test(ln) && COP_ADV.test(ln.slice(1))) rep('error', 'ní with no h before an adverb or a preposition', w + ' ' + n, 'ní ' + n.slice(1));
      if (/^(arbh|níorbh|nárbh|gurbh|murarbh|cérbh|dárbh)$/.test(lw) && !/^([aeiouáéíóú]|fh[aeiouáéíóú])/i.test(n)) rep('error', lw + ' only before a vowel or fh', w + ' ' + n, lw.replace(/bh$/, '') + ' ' + n);
      if (lw === 'ba' && /^([aeiouáéíóú]|fh[aeiouáéíóú])/i.test(n) && !/^(é|í|ea|éard|eisean|ise|iad|iadsan)$/.test(ln) && !COP_ADV.test(ln) && nc.length && nc.every(c => c.an.every(a => isN(a) || isA(a)))) rep('error', "b' before a noun or adjective in a vowel", w + ' ' + n, "b'" + n);
      // an t-, sa t-: a compound in sean- takes the gender of its noun (an tseanscoil, sa tseanbhean)
      const sm = /^sean(.+)$/.exec(ln); if (/^(an|sa|den|don|ón|faoin)$/.test(lw) && sm) { const rc = cands(sm[1]).filter(c => c.an.some(isN)); if (rc.length && rc.every(c => c.an.every(a => !isN(a) || a.g === 'f'))) rep('error', lw + ' + feminine sean- word', w + ' ' + n, 't' + n); }
    }

    // ---- verbal particles
    const vc = nc.filter(c => c.an.some(isV)), vonly = verbOnly(n);
    const wantAny = (ws, rule, lvl) => { if (ws.indexOf(n) === -1 && ws.map(x => x.toLowerCase()).indexOf(n.toLowerCase()) === -1) rep(lvl || 'error', rule, w + ' ' + n, ws.filter((x, k) => ws.indexOf(x) === k).slice(0, 3).join(' / ')); };
    if (vc.length && vonly && !(lw === 'an' && /^th?é$/.test(n)) && n !== 'tapaigh') {
      const abair = c => c.an.some(a => a.l === 'abair'), faigh = c => c.an.some(a => a.l === 'faigh'), auto = c => c.an.some(a => a.pn === 'Auto' && a.t === 'Past');
      if (lw === 'ní' && !/^(hé|hí|hiad|hea|hionann)$/.test(n)) wantAny(vc.reduce((o, c) => o.concat(abair(c) ? [c.b] : faigh(c) && /^(f(uair|uar|aigh))/.test(c.b) ? faighAfterNi(c) : [L(c.b)]), []), 'ní + verb');
      else if (['an', 'mura', 'go', 'nach', 'sula', 'cá', 'dá'].indexOf(lw) >= 0) {
        const vowelN = lw !== 'an'; wantAny(vc.map(c => GA.eclipse(c.b, { noVowel: !vowelN })).concat(lw === 'go' || lw === 'nach' || lw === 'dá' ? vc.filter(c => c.mut === 'L' && /go|nach/.test('')).map(c => n) : []), lw + ' + verb');
      } else if (['níor', 'nár', 'gur', 'ar', 'murar', 'sular', 'cár'].indexOf(lw) >= 0) wantAny(vc.reduce((o, c) => o.concat(auto(c) ? [c.b, L(c.b)] : [L(c.b)]), []), lw + ' + verb');
      else if (lw === 'má') wantAny(vc.map(c => abair(c) || /^(tá|fuair)/.test(c.b) ? c.b : c.an.some(a => a.t === 'Past' || a.t === 'PastCont') && (VOW.test(c.b) || /^f[aeiouáéíóúlr]/.test(c.b)) ? "d'" + L(c.b) : L(c.b)).concat(vc.map(c => L(c.b))), 'má + verb');
      else if (lw === 'a' && /^(bí|bhfuil|tá|beidh|beadh|bíonn|bíodh|beinn|chonaic|tháinig)$/.test(n) && /^(tá|beidh|beadh|bíonn|bíodh|beinn)$/.test(n)) rep('error', 'a + verb unmutated', w + ' ' + n, n === 'tá' ? 'atá' : L(n));
      else if (lw === 'a' && mutable(n) && vc.some(c => c.mut === '') && !vc.some(c => abair(c) || /^(fuair|atá)/.test(c.b) || auto(c))) rep('error', 'a + verb unmutated', w + ' ' + n, vc.map(c => L(c.b)).concat(vc.map(c => Ecl(c.b))).slice(0, 2).join(' / '));
      else if (lw === 'a' && !mutable(n) && VOW.test(n) && vc.every(c => c.an.every(a => !isV(a) || (a.t === 'Past' && a.pn !== 'Auto')))) rep('look', 'a + past vowel verb', w + ' ' + n, "a d'" + n);
    }
    if (lw === 'a' && /^(bí|tá)$/.test(n)) rep('error', 'a + verb unmutated', w + ' ' + n, n === 'tá' ? 'atá' : 'bhí');
    // independent conditional, past habitual, past plural unmutated
    if (verbOnly(w) && !(['ní', 'níor', 'an', 'ar', 'go', 'gur', 'nach', 'nár', 'cá', 'cár', 'dá', 'mura', 'murar', 'sula', 'sular', 'a', 'má', 'ná', 'nuair', 'is'].indexOf(prev) >= 0)) {
      const c = cands(w).filter(c => c.mut === '' && c.an.some(isV));
      if (c.length && c.length === cands(w).length && c.every(x => x.an.every(a => /^(Cond|PastCont)$/.test(a.t) && a.l !== 'abair' || (a.t === 'Past' && a.pn === 'Pl1' && !/^(abair|faigh)$/.test(a.l)))) && (mutable(w) || VOW.test(w))) rep(/^(dúradh)/.test(w) ? 'look' : 'error', 'verb needs its mutation', w, mutable(w) && !/^f/.test(w) ? L(w) : "d'" + L(w));
    }
    if (nf && lw !== 'an') continue;
    const noun = nc.filter(c => c.an.some(a => isN(a) || isVN(a))), nounOnly = noun.length && !has(nc, isV);
    const strictN = noun.length && !FUNC.has(n.toLowerCase());
    // ---- possessives and i
    if ((lw === 'mo' || (lw === 'do' && strictN))) {
      if (VOW.test(n) && strictN && !/^[aá]$/.test(n)) { if (lw === 'mo' || true) rep(lw === 'mo' ? 'error' : 'look', lw + ' + vowel', w + ' ' + n, (lw === 'mo' ? "m'" : "d'") + n); }
      else if (/^fh?[aeiouáéíóú]/i.test(n) && lw === 'mo') rep('error', 'mo + f', w + ' ' + n, "m'" + L(GA.demutate(n)));
      else if (strictN && nc.every(c => mutable(c.b) && c.mut !== 'L')) rep('error', lw + ' + séimhiú', w + ' ' + n, L(nc[0].b));
    }
    if (lw === 'ár' || lw === 'bhur') { if (strictN && nc.every(c => (mutable(c.b) && !/^[ms]/i.test(c.b) || VOW.test(c.b)) && c.mut !== 'E')) rep('error', lw + ' + urú', w + ' ' + n, Ecl(nc[0].b)); }
    if (lw === 'i' && !/^(gcás)$/.test(n) && !/^d'/.test(n)) {
      if (VOW.test(n) && /^[aeiouáéíóú]/i.test(n) && n.toLowerCase() !== 'a') rep(FUNC.has(n.toLowerCase()) ? 'look' : 'error', 'i before a vowel', w + ' ' + n, 'in ' + n);
      else if (strictN && nc.every(c => mutable(c.b) && !/^[ms]/i.test(c.b) && c.mut !== 'E') && n !== 'mo' && n !== 'do') rep('error', 'i + urú', w + ' ' + n, Ecl(nc[0].b));
    }
    if (lw === 'sa' && (VOW.test(n) || /^fh[aeiouáéíóú]/i.test(n))) rep('error', 'sa before a vowel', w + ' ' + n, 'san ' + n);
    if (lw === 'san' && strictN && !(VOW.test(n) || /^f/i.test(n))) rep('look', 'san before a consonant', w + ' ' + n, 'sa');
    if (lw === 'le' && /^(an|na)$/i.test(n)) rep('error', 'le + article', w + ' ' + n, n.toLowerCase() === 'an' ? 'leis an' : 'leis na');
    if (lw === 'i' && /^(an|na)$/i.test(n)) rep('error', 'i + article', w + ' ' + n, n === 'na' ? 'sna' : 'sa');
    if (/^(de|do|ó|faoi)$/.test(lw) && n === 'an') rep('error', lw + ' + an', w + ' ' + n, { de: 'den', do: 'don', 'ó': 'ón', faoi: 'faoin' }[lw]);
    // ---- plain prepositions
    if (/^(de|faoi|ó|roimh|mar)$/.test(lw) && !(w === 'Ó' && /^[A-Z]/.test(n)) && !(lw !== 'de' && has(nc, isV)) && strictN && nc.every(c => mutable(c.b) && c.mut !== 'L') && !NOLEN_DE.has(n.toLowerCase()) && !(lw === 'ó' && prev === 'fada') ) rep('error', lw + ' + séimhiú', w + ' ' + n, L(n));
    if (/^(le|ag|as|chuig)$/.test(lw) && n !== 'chéile' && nounOnly && nc.every(c => c.mut === 'L' || c.mut === 'E')) rep('error', lw + ' takes no mutation', w + ' ' + n, nc[0].b);
    if (lw === 'le' && VOW.test(n) && strictN && !/^h/i.test(n)) rep('error', 'le + vowel', w + ' ' + n, 'le ' + hV(n));
    if (lw === 'go' && VOW.test(n) && nc.length && !has(nc, isV) && has(nc, a => isA(a) || isN(a))) rep('error', 'go + vowel', w + ' ' + n, 'go ' + hV(n));
    if (lw === 'ná' && VOW.test(n) && vonly) rep('error', 'ná + vowel', w + ' ' + n, hV(n));
    // ---- the article
    const prepAn = lw === 'an' && /^(ar|ag|as|chuig|leis|roimh|thar|tríd|um)$/.test(prev) || /^(ón|faoin)$/.test(lw);
    const lenAn = /^(den|don|sa)$/.test(lw);
    if ((lw === 'an' || prepAn || lenAn) && strictN && !/^(dá|dara|tríú|ceathrú|cúigiú|séú|seachtú|t-ochtú|naoú|deichiú|chéad|gcéad|céad|t-aon)$/.test(n)) {
      const ok = []; let pl = false, dia = 0;
      nc.forEach(c => c.an.forEach(a => {
        if (a.p === 'vn' && a.l && !c.an.some(isN)) { ok.push(c.b, L(c.b), tV(c.b), tS(c.b), eclNoDT(c.b)); return; }
        if (!isN(a)) return;
        if (a.n === 'p' && !(a.df)) { pl = true; return; }
        if (a.c === 'g') {
          if (prepAn || lenAn) return;
          if (a.g === 'm') ok.push(/^s/i.test(c.b) ? tS(c.b) : Ldt(c.b)); return;
        }
        if ((prepAn || lenAn) && c.mut === 'ts' && a.g === 'm') dia = 1;   // sa tsiopa, ag an tsiopa: the séimhiú system (1.7.4)
        if (prepAn) { ok.push(/^s/i.test(c.b) ? (a.g === 'f' ? tS(c.b) : c.b) : eclNoDT(c.b)); if (/^[dt]/.test(c.b)) ok.push(c.b); if (c.mut === 'L' && !/^[dts]/i.test(c.b)) dia = 1; }
        else if (lenAn && c.b === 'sórt') ok.push('sórt', 'tsórt');
        else if (lenAn && c.mut === 'E' && /^[bcfgp]/i.test(c.b)) { ok.push(c.b); ok.push(n); }   // sa bpáirc, den gcrann, don bhfear: allowed (1.4 N.B.)
        else if (lenAn) ok.push( /^s/i.test(c.b) ? (a.g === 'f' ? tS(c.b) : c.b) : Ldt(c.b));
        else if (a.g === 'm') ok.push(VOW.test(c.b) ? tV(c.b) : c.b);
        else if (a.g === 'f') ok.push(/^s/i.test(c.b) ? tS(c.b) : Ldt(c.b));
      }));
      if ((start || w === 'An' || /^(ní|cé|cad|fiafraigh|fios)$/.test(prev)) && lw === 'an') nc.forEach(c => ok.push(c.b));   // copula question
      if (lw === 'sa' || lw === 'an') { if (/^(sa|tsa)$/.test(n)) ok.push(n); }
      if (ok.length && ok.indexOf(n) === -1) { const amb = has(nc, isV) || has(nc, isA); rep(dia || amb && lw === 'an' && !prepAn ? 'look' : 'error', (prepAn ? (prev === lw ? '' : prev + ' ') : '') + lw + ' + noun', w + ' ' + n, ok.filter((x, k) => ok.indexOf(x) === k).slice(0, 4).join(' / ')); }
      else if (!ok.length && nounOnly) rep('look', lw + ' + a form that does not follow it', w + ' ' + n, pl ? 'na for a plural?' : 'na for a feminine genitive?');
    }
    if (lw === 'na' && strictN && !start) {
      const ok = [];
      nc.forEach(c => c.an.forEach(a => {
        if (!isN(a)) { if (a.p === 'vn') ok.push(n); return; }
        if (a.n === 'p' && a.c === 'n') ok.push(hV(c.b));
        else if (a.n === 'p' && a.c === 'g') ok.push(Ecl(c.b));
        else if (a.n === 's' && a.c === 'g' && a.g === 'f') ok.push(hV(c.b));
        else if (a.n === 'c') ok.push(Ecl(c.b), c.b);
      }));
      if (ok.length && ok.indexOf(n) === -1) rep('error', 'na + noun', w + ' ' + n, ok.filter((x, k) => ok.indexOf(x) === k).slice(0, 4).join(' / '));
      else if (!ok.length && nounOnly && !/^(dá|trí|ceithre|cúig|sé|seacht|ocht|naoi|deich|céad|chéad)$/.test(n)) rep('error', 'na + singular', w + ' ' + n, 'a plural or a feminine genitive');
    }
    // ---- numbers
    if (/^(n-?euro|h-?euro|t-?euro|gcent|chent)$/i.test(n) && (NUM_L.has(lw) || NUM_E.has(lw) || /^(an|aon|na)$/.test(lw))) rep('error', 'euro and cent never change', w + ' ' + n, /euro/i.test(n) ? 'euro' : 'cent');
    if ((NUM_L.has(lw) || NUM_E.has(lw) || lw === 'aon') && nn && /^dh?éag$/.test(nn)) { const dh = /[aeiouáéíóú]$/i.test(n) && !COUNTED.test(n.toLowerCase()); if (dh !== (nn === 'dhéag')) rep('error', 'déag or dhéag', n + ' ' + nn, n + (dh ? ' dhéag' : ' déag')); }
    if ((NUM_L.has(lw) || NUM_E.has(lw)) && strictN && !(lw === 'trí' && false) && !/^(déag|dhéag|chéad|gcéad|mhíle|míle|is)$/.test(n)) {
      const base = nc.map(c => c.b);
      if (!(lw === 'dá' && has(nc, isV)) && !(lw === 'sé' && !/^(a|na|dhá)$/.test(prev) && (has(nc, isA) || has(nc, isVN))) && !(lw === 'sé' && has(nc, isV)) && !(COUNT_PL[n] || base.some(b => COUNT_PL[b]))) {
        const E1 = NUM_E.has(lw), okk = E1 ? nc.some(c => c.mut === 'E') || !(mutable(n) && !/^[ms]/i.test(n) || VOW.test(n)) : nc.some(c => c.mut === 'L') || !mutable(n);
        if (!okk) { if (lw === 'sé' && start || lw === 'sé') { if (prev && /^(ag|tar|i|ar|tá|is|thart|faoi|trí|agus|ó|idir|na)$/.test(prev) && prev !== 'tá') rep('look', 'number + mutation', w + ' ' + n, E1 ? Ecl(n) : L(n)); } else rep(lw === 'trí' || lw === 'dá' ? 'look' : 'error', 'number + mutation', w + ' ' + n, E1 ? Ecl(n) : L(n)); }
        if (nc.every(c => c.an.every(a => isN(a) && a.n === 'p')) && lw !== 'sé' && lw !== 'dá' && lw !== 'trí') rep('look', 'number + plural', w + ' ' + n, 'singular after a number');
      }
    }
    // ---- noun + adjective
    const wc = cands(w), wn = wc.filter(c => c.an.some(isN));
    if (wn.length && !FUNC.has(lw) && nc.length && nc.every(c => c.an.every(a => isA(a) && !a.pre)) ) {
      const before = T.slice(0, i + 1).map(x => x.w ? x.w.toLowerCase() : x.p), pred = before.some(x => BI.has(x)) || before.some(x => x && cands(x).some(c => c.an.some(a => a.l === 'bí' && isV(a))));
      const isPred = pred; const ok = [];
      nc.forEach(c => c.an.forEach(a => { wc.forEach(x => x.an.forEach(y => {
        if (!isN(y)) { ok.push(c.b, L(c.b)); return; }
        const isGr = a.c === 'graded'; if (isGr && a.c !== 'plNom') { if (nc.every(q => q.an.every(r => r.c === 'graded'))) ok.push(n); return; }
        if (y.n === 's') {
          if (y.c === 'n' && y.g === 'm' && (a.c === 'sgNom')) ok.push(c.b, /^(sa|den|don|an)$/.test(prev) && false ? L(c.b) : c.b);
          if (y.c === 'n' && y.g === 'm' && a.c === 'sgNom' && (x.mut === 'L') && /^(sa|den|don|san|ar|de|ó|faoi|do)$/.test(prev)) ok.push(L(c.b));
          if (y.c === 'n' && y.g === 'f' && a.c === 'sgNom') ok.push(L(c.b));
          if (y.c === 'g' && y.g === 'm' && a.c === 'sgGenMasc') ok.push(L(c.b));
          if (y.c === 'g' && y.g === 'f' && a.c === 'sgGenFem') ok.push(c.b);
          if (y.c === 'v') ok.push(L(c.b));
          if (y.c === 'd') ok.push(c.b, L(c.b));
        }
        if (y.n !== 's' && a.c === 'plNom') { const sl = /[eiéí][bcdfghlmnprst]+$/.test(x.b); ok.push(sl || prev === 'beirt' || prev === 'bheirt' ? L(c.b) : c.b); }
        if (y.n === 'p' && y.c === 'g' && a.c === 'sgNom') ok.push(c.b);
        if (a.c === 'plNom' && y.n === 's' && T.slice(Math.max(0, i - 2), i).some(q => q.w && (NUM_L.has(q.w.toLowerCase()) || NUM_E.has(q.w.toLowerCase())))) ok.push(L(c.b));
        if (isPred && a.c === 'sgNom') ok.push(c.b);
      })); }));
      if (ok.indexOf(n) === -1) rep(wn.length === wc.length && wc.every(c => c.an.every(isN)) ? 'error' : 'look', 'noun + adjective', w + ' ' + n, ok.filter((x, k) => ok.indexOf(x) === k).slice(0, 4).join(' / '));
    }
    // ---- the genitive
    let obj = -1, why = '';
    if (lw === 'ag' && has(nc, isVN) && nn) { obj = i + 2; why = 'verbal noun + object'; }
    COMP.forEach(([a, b]) => { if (b ? (lw === a && n.toLowerCase() === b) : lw === a) { const k = i + (b ? 2 : 1); if (T[k] && T[k].w) { obj = k; why = (a + ' ' + b).trim() + ' + genitive'; } } });
    if (obj > 0 && T[obj] && T[obj].w && why !== 'dá') {
      let k = obj, art = T[k].w.toLowerCase() === 'an'; if (art) k++;
      const o = T[k] && T[k].w, oc = o ? cands(o) : [];
      const isNoun = oc.length && oc.every(c => c.an.every(a => isN(a) || isVN(a))) && !FUNC.has(o.toLowerCase());
      if (isNoun && !has(oc, a => isN(a) && a.c === 'g' && (!art || a.n === 's')) && !oc.some(c => c.an.every(isVN))) {
        const aft = T[k + 1] && T[k + 1].w, ac = aft ? cands(aft) : [], aft2 = T[k + 2] && T[k + 2].w;
        // Caighdeán 3.3.2: noun + a + verbal noun stays nominative (chun an obair a dhéanamh); 3.3.8: an indefinite noun with an adjective does too (thar ceann eagraíocht áitiúil)
        if (aft && /^a$/i.test(aft) && aft2 && has(cands(aft2), isVN)) continue;
        if (!art && aft && has(ac, isA) && !/^(an|na)$/i.test(aft)) continue;
        const blocked = !art && aft && (has(ac, isN) || /^(an|na|seo|sin|gach|mo|do|a|ár|bhur|de|den)$/.test(aft.toLowerCase()));
        const gen = []; oc.forEach(c => c.an.forEach(a => { if (isN(a)) ['s'].forEach(() => { /* suggestion */ for (const l of [a.l]) { const g = GENOF(l); if (g) gen.push(g); } }); }));
        if (gen.length && gen.some(g => oc.every(c => c.b !== g))) if (!art && has(oc, isVN)) continue; rep(art || (/\+ genitive/.test(why) && !blocked && !/^(chun|ar nós|le haghaidh)/.test(why)) ? 'error' : 'look', why, (art ? 'an ' : '') + o, gen.filter((x, q) => gen.indexOf(x) === q).slice(0, 2).join(' / '));
      }
    }
  }
  const last = T.filter(t => t.w).pop(); // last word is checked above as T[i]
  return out;
}
let gen = null;
function GENOF(l) {
  if (!gen) { gen = new Map(); for (const [w, as] of lex.map) as.forEach(a => { if (a.p === 'n' && a.n === 's' && a.c === 'g' && !gen.has(a.l)) gen.set(a.l, w); }); }
  return gen.get(l);
}

// ---- chapters
const TARGETISH = new Set(['x', 'npc', 'model']);
function collect(ch) {
  const out = [], push = (p, s) => { if (typeof s === 'string' && s.trim()) out.push({ path: p, s }); };
  const italics = (p, h) => { String(h || '').replace(/<i>([\s\S]*?)<\/i>/g, (m, t) => { push(p + ' <i>', t.replace(/<[^>]+>/g, '')); return ''; }); };
  (ch.lessons || []).forEach(l => {
    (l.words || []).forEach((w, i) => push(l.id + '.words.' + i, w.x));
    const blk = (b, p) => { if (b.t === 'ex') b.items.forEach((x, i) => push(p + '.' + i, x.x)); else if (b.t === 'table') b.rows.forEach((r, ri) => (b.targetCols || []).forEach(c => push(p + '.r' + ri + '.' + c, r[c]))); else if (b.t === 'tabs') b.tabs.forEach((t, ti) => t.blocks.forEach((x, xi) => blk(x, p + '.' + ti + '.' + xi))); else if (b.t === 'list') b.items.forEach((h, i) => italics(p + '.' + i, h)); else if (b.html) italics(p, b.html); if (b.t === 'model') push(p + '.model', b.html); };
    (l.blocks || []).forEach((b, i) => blk(b, l.id + '.blocks.' + i));
    (l.sets || []).forEach((s, si) => s.items.forEach((it, i) => items(s.kind, it, l.id + '.sets.' + si + '.' + i)));
  });
  function items(kind, it, p) {
    if (kind === 'choose') { const o = it.options[it.answer]; if (it.x) push(p + '.x', it.x); if (o && /___/.test(it.q || '') ) push(p, it.q.replace(/___/, o).replace(/\([^)]*\)/g, '')); else push(p, o); }
    else if (kind === 'gap') { push(p, (it.q || '').replace(/___/, it.x).replace(/\([^)]*\)/g, '')); (it.alts || []).forEach(a => push(p + '.alt', it.q.replace(/___/, a).replace(/\([^)]*\)/g, ''))); }
    else if (kind === 'personal') push(p + '.model', it.model);
    else { push(p, it.x); (it.alts || []).forEach((a, i) => push(p + '.alts.' + i, a)); }
  }
  ['story', 'texts', 'hear'].forEach(k => (ch[k] || []).forEach(t => { push(k + ' ' + t.id + ' title', t.title); t.paras.forEach((pp, pi) => pp.forEach((s, i) => push(t.id + '.' + pi + '.' + i, s.x))); (t.gloss || []).forEach((g, i) => push(t.id + '.gloss.' + i, g.x)); (t.questions || []).forEach((q, i) => { (q.accept || []).forEach(a => push(t.id + '.q' + i, a)); if (q.en) { push(t.id + '.q' + i + '.q', String(q.q || '').replace(/_{3,}/g, '')); (q.options || []).forEach((o, k) => { if (!/^Alt \d+$/.test(o)) push(t.id + '.q' + i + '.o' + k, o); }); } }); }));
  (ch.dictation || []).forEach(d => d.lines.forEach((s, i) => push(d.id + '.' + i, s.x)));
  (ch.translate || []).forEach(d => d.lines.forEach((s, i) => { push(d.id + '.' + i, s.x); (s.alts || []).forEach(a => push(d.id + '.' + i + '.alt', a)); }));
  (ch.back || []).forEach(d => d.sents.forEach((s, i) => push(d.id + '.' + i, s.x)));
  (ch.scenes || []).forEach(s => s.turns.forEach((t, i) => { push(s.id + '.' + i + '.npc', t.npc); (t.accept || []).forEach(a => push(s.id + '.' + i + '.accept', a)); }));
  (ch.writing || []).forEach(w => push(w.id + '.model', w.model));
  (ch.talk || []).forEach(k => k.prompts.forEach((q, i) => { push(k.id + '.' + i, q.x); (q.hints || []).forEach(h => push(k.id + '.' + i + '.hint', h)); ['model', 'model2'].forEach(m => (q[m] || []).forEach(x => push(k.id + '.' + i + '.' + m, x.x))); }));
  (ch.test || []).forEach((it, i) => items(it.kind, it, 'test.' + i));
  return out;
}
function checkChapter(ch) { const out = [], seen = new Set(); collect(ch).forEach(({ path: p, s }) => String(s).split(/(?<=[.!?])\s+/).forEach(x => checkSentence(x).forEach(r => { const k = r.rule + r.tok + x; if (seen.has(k)) return; seen.add(k); out.push(Object.assign({ path: p, s: x }, r)); }))); return out; }
module.exports = { checkSentence, checkChapter, collect, known, cands, tokenise };
if (require.main === module) {
  const a = process.argv.slice(2), opt = f => a.indexOf(f) >= 0, files = a.filter(x => x[0] !== '-'); let errs = 0, all = [];
  files.forEach(f => {
    const rs = opt('--lines') ? fs.readFileSync(f, 'utf8').split('\n').filter(Boolean).reduce((o, s, i) => o.concat(checkSentence(s).map(r => Object.assign({ path: 'line ' + (i + 1), s }, r))), []) : [].concat(JSON.parse(fs.readFileSync(f, 'utf8'))).reduce((o, ch) => o.concat(checkChapter(ch)), []);
    const e = rs.filter(r => r.lvl === 'error'), l = rs.filter(r => r.lvl === 'look'); errs += e.length; all = all.concat(rs);
    if (!opt('--json')) { console.log('== ' + path.basename(f) + ': ' + e.length + ' errors, ' + l.length + ' doubtful'); (opt('--look') ? rs : e).forEach(r => console.log((r.lvl === 'look' ? 'look  ' : 'ERROR ') + r.path + ' [' + r.rule + '] ' + r.tok + (r.want ? ' -> ' + r.want : '') + ' | ' + r.s.slice(0, 110))); }
  });
  if (opt('--json')) console.log(JSON.stringify(all));
  if (opt('--strict') && errs) process.exit(1);
}
