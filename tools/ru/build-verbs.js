#!/usr/bin/env node
/* Svobodno verbs: tools/ru/src/verbs.txt (the list, by hand) + OpenRussian forms
 * (tools/ru/vendor/verbs.csv, CC BY-SA 4.0) into russkiy/data/verbs.js, gated.
 *   node tools/ru/build-verbs.js
 * Each verb: { inf, en, asp: 'i'|'p', pair, pres|fut: [я ты он мы вы они], past: {m,f,n,pl},
 * imp: {sg,pl}, motion?: 'multi'|'uni', b: 'A1'..'B2' (from rank) }. Stress is the combining acute. Overrides in
 * src/verb-fix.json win over the source, form by form. */
'use strict';
const fs = require('fs');
const path = require('path');
const RU = require('../../russkiy/js/ru-text.js');
const ROOT = path.join(__dirname, '..', '..');

function tsv(file) {
  const lines = fs.readFileSync(file, 'utf8').split(/\r?\n/).filter(Boolean);
  const head = lines[0].split('\t');
  return lines.slice(1).map(l => { const c = l.split('\t'), o = {}; head.forEach((h, i) => { o[h] = (c[i] || '').trim(); }); return o; });
}
const SRC = tsv(path.join(__dirname, 'vendor', 'verbs.csv'));
const BY = {};
const ALL = {};
SRC.forEach((r, i) => { const o = Object.assign({ rank: i }, r); o.partner = o.partner.replace(/'/g, ''); if (!BY[r.bare]) BY[r.bare] = o; (ALL[r.bare] = ALL[r.bare] || []).push(o); });
/* OpenRussian holds some words twice (a perfective and an imperfective sense): take the row of the wanted aspect, stressed, with a partner */
function rowOf(w, aspect) {
  const rs = (ALL[w] || []).filter(r => !aspect || r.aspect === aspect || r.aspect === 'both'), sc = r => (/'|ё/.test(r.accented) ? 4 : 0) + (r.partner && r.partner !== '-' ? 2 : 0) + (r.past_m ? 1 : 0) - r.rank / 1e6;
  return rs.sort((a, b) => sc(b) - sc(a))[0] || BY[w];
}
let FIX = {};
try { FIX = JSON.parse(fs.readFileSync(path.join(__dirname, 'src', 'verb-fix.json'), 'utf8')); } catch (e) {}

// one acute only, and none on a monosyllable or on ё
function S(s) {
  s = RU.fromApostrophe(String(s || '').split(/[,;]/)[0].trim());
  const bare = s.replace(/́/g, '');
  if ((bare.match(/[аеёиоуыэюя]/g) || []).length < 2 || /ё/.test(bare)) return bare;
  return s;
}
const MOTION = { 'ходить': 'multi', 'идти': 'uni', 'ездить': 'multi', 'ехать': 'uni', 'летать': 'multi', 'лететь': 'uni',
  'плавать': 'multi', 'плыть': 'uni', 'носить': 'multi', 'нести': 'uni', 'водить': 'multi', 'вести': 'uni',
  'возить': 'multi', 'везти': 'uni', 'бегать': 'multi', 'бежать': 'uni' };

let errs = 0;
const out = [];
let KP = {}; try { KP = require('./kaikki-ptc.js').load(); } catch (e) { console.log('no tools/ru/vendor/ptc.json: run node tools/ru/kaikki-ptc.js (no participles written)'); }
/* short passive participles by rule from the long form (-нный, -тый); stress-shifting verbs are in verb-fix.json ptc.sh */
function shortOf(l) {
  const b = l.replace(/́/g, '');
  if (/ённый$/.test(b)) { const st = l.replace(/ённый$/, ''); return [st + 'ён', st + 'ена́', st + 'ено́', st + 'ены́']; }
  if (/нный$/.test(l)) { const st = l.replace(/нный$/, 'н'); return [st, st + 'а', st + 'о', st + 'ы']; }
  if (/тый$/.test(l)) { const st = l.replace(/тый$/, 'т'); return [st, st + 'а', st + 'о', st + 'ы']; }
  return null;
}
function ptcOf(w, asp, fx) {
  const k = KP[w]; if (!k && !fx) return {};
  const refl = /с[яь]$/.test(w), P = {}, A = {};
  const g = x => (k && k[x] ? S(k[x]) : '');
  if (asp === 'i') { P.ap = g('ap'); P.aa = g('aa'); if (!refl) P.pp = g('pp'); A.i = g('ad'); }
  else { P.aa = g('aa'); if (!refl) P.ps = g('ps'); A.p = g('av'); }
  if (P.ps) { const sh = shortOf(P.ps); if (sh) P.sh = sh.map(S); }
  if (fx) { Object.keys(fx).forEach(x => { if (x === 'adv') Object.assign(A, fx.adv); else P[x] = Array.isArray(fx[x]) ? fx[x].map(S) : fx[x]; }); }
  Object.keys(P).forEach(x => { if (!P[x] || Array.isArray(P[x]) && !P[x].some(Boolean)) delete P[x]; });
  Object.keys(A).forEach(x => { if (!A[x]) delete A[x]; });
  const o = {}; if (Object.keys(P).length) o.ptc = P; if (Object.keys(A).length) o.adv = A; return o;
}
const STEMS = ['идти', 'ехать', 'нести', 'вести', 'везти', 'бежать', 'лететь', 'плыть'];
const STEM_OF = { 'ходить': 'идти', 'идти': 'идти', 'ездить': 'ехать', 'ехать': 'ехать', 'носить': 'нести', 'нести': 'нести', 'водить': 'вести', 'вести': 'вести',
  'возить': 'везти', 'везти': 'везти', 'бегать': 'бежать', 'бежать': 'бежать', 'летать': 'лететь', 'лететь': 'лететь', 'плавать': 'плыть', 'плыть': 'плыть' };
function add(ws, en, band, mot) {
  const pair = ws.split(/\s+/);
  pair.forEach((w, k) => {
    const r = pair.length === 2 ? rowOf(w, k === 0 ? 'imperfective' : 'perfective') : rowOf(w);
    if (!r) { errs++; console.log('not in OpenRussian: ' + w); return; }
    const fx = FIX[w] || {};
    const asp = fx.asp || (pair.length === 2 ? (k === 0 ? 'i' : 'p') : (r.aspect === 'perfective' ? 'p' : 'i'));
    const pf = ['presfut_sg1', 'presfut_sg2', 'presfut_sg3', 'presfut_pl1', 'presfut_pl2', 'presfut_pl3'].map(c => S(r[c]));
    const v = {
      inf: S(r.accented), en: fx.en || en, asp: asp, rank: r.rank,
      pair: pair.length === 2 ? pair[1 - k] : '',
      past: { m: S(r.past_m), f: S(r.past_f), n: S(r.past_n), pl: S(r.past_pl) },
      imp: { sg: S(r.imperative_sg), pl: S(r.imperative_pl) }
    };
    v[asp === 'i' ? 'pres' : 'fut'] = fx.pf || pf;
    if (fx.inf) v.inf = fx.inf;
    if (fx.past) Object.assign(v.past, fx.past);
    if (fx.imp) Object.assign(v.imp, fx.imp);
    if (MOTION[w]) v.motion = MOTION[w];
    if (STEM_OF[w]) v.stem = STEM_OF[w];
    if (mot) { v.pre = mot.pre; v.stem = mot.stem; }
    if (band) v.band = band;
    Object.assign(v, ptcOf(w, asp, fx.ptc));
    if (w === 'быть') { v.pres = ['', '', 'есть', '', '', '']; v.fut = ['бу́ду', 'бу́дешь', 'бу́дет', 'бу́дем', 'бу́дете', 'бу́дут']; }
    // gate: every form there, stressed where it has two vowels or more
    const forms = [v.inf].concat(v.pres || v.fut).concat([v.past.m, v.past.f, v.past.n, v.past.pl]).filter(f => f !== '')
      .concat(Object.keys(v.ptc || {}).map(x => v.ptc[x]).reduce((a, x) => a.concat(x), [])).concat(Object.keys(v.adv || {}).map(x => v.adv[x]));
    if (w !== 'быть' && forms.length < 11) { errs++; console.log(w + ': missing forms'); }
    forms.forEach(f => { if (RU.unstressed(f).length) { errs++; console.log(w + ': no stress on ' + f); } });
    if (/[a-z]/i.test(forms.join(''))) { errs++; console.log(w + ': Latin letters in a form'); }
    out.push(v);
  });
}
function lines(file, band) {
  let n = 0;
  fs.readFileSync(path.join(__dirname, 'src', file), 'utf8').split('\n').forEach(line => {
    if (!line.trim() || line[0] === '#') return;
    const [ws, en] = line.split('|').map(s => s.trim());
    add(ws, en, band && band(n++), null);
  });
}
lines('verbs.txt');
lines('verbs-b.txt', n => n < 72 ? 'B1' : 'B2');

/* prefixed verbs of motion: every prefix on the eight stems, kept only where OpenRussian has both verbs and links them as an aspect pair.
 * The forms are found by the spelling rules (hard sign, о, раз/рас), never typed. */
const PRE = [['при', 'to, arriving'], ['у', 'away'], ['в', 'in'], ['вы', 'out'], ['пере', 'across'], ['про', 'past, through'], ['под', 'up to'], ['от', 'away from'],
  ['до', 'as far as'], ['за', 'in, behind'], ['об', 'round'], ['с', 'down, off'], ['раз', 'apart']];
const BASE = { 'идти': ['go', ' (on foot)'], 'ехать': ['go', ' (by transport)'], 'нести': ['carry', ''], 'вести': ['lead', ''], 'везти': ['take', ' (by transport)'],
  'бежать': ['run', ''], 'лететь': ['fly', ''], 'плыть': ['swim', ''] };
const ARRIVE = { 'идти': 'arrive (on foot)', 'ехать': 'arrive (by transport)', 'нести': 'bring (carrying)', 'вести': 'bring (leading)', 'везти': 'bring (by transport)', 'бежать': 'come running', 'лететь': 'arrive (flying)', 'плыть': 'arrive (swimming)' };
const IMPF = { 'идти': 'ходить', 'ехать': 'езжать', 'нести': 'носить', 'вести': 'водить', 'везти': 'возить', 'бежать': 'бегать', 'лететь': 'летать', 'плыть': 'плывать' };
const PERF = { 'идти': 'йти', 'ехать': 'ехать', 'нести': 'нести', 'вести': 'вести', 'везти': 'везти', 'бежать': 'бежать', 'лететь': 'лететь', 'плыть': 'плыть' };
const CONS = /[^аеёиоуыэюя]$/, bareOf = s => RU.strip(s), seenM = new Set(out.map(v => bareOf(v.inf)));
const motionMiss = [];
STEMS.forEach(st => {
  PRE.forEach(([p, mean]) => {
    let hit = null;
    const pxs = p === 'раз' ? ['раз', 'рас'] : [p];
    pxs.forEach(px => pxs.forEach(pq => {
      if (hit) return;
      let imp = px + IMPF[st], pfv = st === 'идти' ? pq + (CONS.test(pq) ? 'о' : '') + 'йти' : st === 'ехать' && CONS.test(pq) ? pq + 'ъехать' : pq + PERF[st];
      if (st === 'ехать' && CONS.test(px)) imp = px + 'ъезжать';
      [['', ''], ['ся', 'ся']].forEach(([a, b]) => { const i2 = imp + a, p2 = (pfv + b).replace(/тися$/, 'тись'); const ri = rowOf(i2, 'imperfective'); if (!hit && ri && BY[p2] && ri.partner.split(/[;,]/).includes(p2)) hit = [i2, p2]; });
    }));
    if (!hit) { motionMiss.push(p + '+' + st); return; }
    if (hit.some(w => seenM.has(w))) { out.forEach(v => { if (hit.includes(bareOf(v.inf))) { v.pre = p; v.stem = st; } }); return; }
    const n0 = out.length, e0 = errs;
    add(hit.join(' '), p === 'при' ? ARRIVE[st] : BASE[st][0] + ' ' + mean + BASE[st][1], null, { pre: p, stem: st });
    if (errs > e0) { out.length = n0; errs = e0; motionMiss.push(p + '+' + st + ' (' + hit[0] + ': forms incomplete in the data)'); return; }
    hit.forEach(w => seenM.add(w));
  });
  // по-: the perfective "set off" of the one-way verb
  const po = 'по' + PERF[st].replace(/^йти$/, 'йти');
  const old = out.find(v => bareOf(v.inf) === po);
  if (old) { old.pre = 'по'; old.stem = st; }
  else if (BY[po]) { seenM.add(po); add(po, 'set off ' + (st === 'идти' ? '(on foot)' : BASE[st][0] + BASE[st][1]), null, { pre: 'по', stem: st }); }
  else motionMiss.push('по+' + st);
});
console.log('motion pairs not found in OpenRussian: ' + motionMiss.join(' '));
/* the one-way verb and its по- verb are each other's aspect partner (the multidirectional verb has none) */
out.forEach(v => { if (v.pre === 'по') { const u = out.find(x => bareOf(x.inf) === v.stem); if (u && !u.pair) { u.pair = bareOf(v.inf); v.pair = bareOf(u.inf); } } });
// level b from rank (the OpenRussian frequency order); an aspect pair shares the lower rank of the two
const byInf = {}; out.forEach(v => { byInf[RU.strip(v.inf)] = v; });
out.forEach(v => {
  const p = v.pair && byInf[v.pair], r = p ? Math.min(v.rank, p.rank) : v.rank;
  v.b = v.band || (r <= 130 ? 'A1' : r <= 400 ? 'A2' : r <= 1200 ? 'B1' : 'B2'); delete v.band;
});
if (errs) { console.log(errs + ' errors, not written'); process.exit(1); }
fs.writeFileSync(path.join(ROOT, 'russkiy', 'data', 'verbs.js'),
  '/* Svobodno verbs: generated by tools/ru/build-verbs.js from tools/ru/src/verbs.txt and the\n' +
  ' * OpenRussian.org dictionary (github.com/Badestrand/russian-dictionary, CC BY-SA 4.0). Do not edit. */\n' +
  '(function (root) {\n  var V = ' + JSON.stringify(out) + ';\n  if (typeof module !== "undefined" && module.exports) module.exports = V;\n  else root.RU_VERBS = V;\n})(this);\n');
console.log(out.length + ' verbs');
