#!/usr/bin/env node
/* Svobodno gap banks into russkiy/data/gaps-<kind>.js (window.RU_BANK), gated.
 *   node tools/ru/build-gaps.js            all kinds
 *   node tools/ru/build-gaps.js --check    gate only, write nothing
 *
 * Bank item, as in Ṭalāqa: { k, q (sentence with ___), c (cue), a (answer), o (4 options,
 * a among them), e (English), w (why), b (band), t, v, p }.
 *
 * Authored frames (the answer is never typed by hand; it is computed):
 *   src/glagoly/*.json, src/vid/*.json, src/dvizhenie/*.json:
 *     { q, v (infinitive, no stress), t: pres|past|fut|imp, p: ya|ty|on|ona|ono|my|vy|oni,
 *       g?: m|f (for ya/ty in the past), e, b, w? }
 *   src/padezhi/*.json: { q, n (noun, nominative, no stress), c: nom|gen|dat|acc|inst|prep,
 *       num?: sg|pl, e, b, w? }
 * Computed: prilag (adjectives and possessives) from src/prilag.json, nouns.js and vendor/adjectives.csv.
 * Generated: chisla (a number and a noun: 1 рубль, 2 рубля, 5 рублей) from src/chisla.json. */
'use strict';
const fs = require('fs');
const path = require('path');
const RU = require('../../russkiy/js/ru-text.js');
const ROOT = path.join(__dirname, '..', '..');
const SRC = path.join(__dirname, 'src');
const CHECK = process.argv.includes('--check');

const VERBS = require(path.join(ROOT, 'russkiy/data/verbs.js'));
const VB = {}; VERBS.forEach(v => { VB[RU.strip(v.inf)] = v; });
let NOUNS = {};
try { NOUNS = require(path.join(ROOT, 'russkiy/data/nouns.js')); } catch (e) {}
let NFIX = {};
try { NFIX = JSON.parse(fs.readFileSync(path.join(SRC, 'noun-fix.json'), 'utf8')); } catch (e) {}

const PERSON = { ya: 0, ty: 1, on: 2, ona: 2, ono: 2, my: 3, vy: 4, oni: 5 };
const PLABEL = { ya: 'I', ty: 'you', on: 'he', ona: 'she', ono: 'it', my: 'we', vy: 'you (polite, plural)', oni: 'they' };
const BUDU = ['бу́ду', 'бу́дешь', 'бу́дет', 'бу́дем', 'бу́дете', 'бу́дут'];
const TNAME = { pres: 'present', past: 'past', fut: 'future', imp: 'order' };

function genderOf(f) {
  if (f.p === 'on') return 'm'; if (f.p === 'ona') return 'f'; if (f.p === 'ono') return 'n';
  if (f.p === 'my' || f.p === 'vy' || f.p === 'oni') return 'pl';
  return f.g || 'm';
}
/* The form of verb v for tense t and person p ('' when there is none). */
function form(v, t, p, g) {
  const i = PERSON[p];
  if (t === 'pres') return v.asp === 'i' && v.pres ? v.pres[i] : '';
  if (t === 'past') return v.past[g] || '';
  if (t === 'fut') return v.asp === 'p' ? v.fut[i] : (RU.strip(v.inf) === 'быть' ? v.fut[i] : BUDU[i] + ' ' + v.inf);
  if (t === 'imp') return p === 'ty' ? v.imp.sg : p === 'vy' ? v.imp.pl : '';
  return '';
}
function otherG(g) { return ['m', 'f', 'pl', 'n'].filter(x => x !== g); }
function uniq(list, a) {
  const seen = new Set([RU.strip(a)]), out = [];
  list.forEach(x => { if (x && !seen.has(RU.strip(x))) { seen.add(RU.strip(x)); out.push(x); } });
  return out;
}
function rng(seed) { let s = seed >>> 0 || 1; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
function hash(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
function shuffle(a, r) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

const MOTION_FAMILY = { 'идти': 'ходить', 'ходить': 'идти', 'ехать': 'ездить', 'ездить': 'ехать', 'лететь': 'летать', 'летать': 'лететь',
  'плыть': 'плавать', 'плавать': 'плыть', 'бежать': 'бегать', 'бегать': 'бежать', 'нести': 'носить', 'носить': 'нести',
  'вести': 'водить', 'водить': 'вести', 'везти': 'возить', 'возить': 'везти' };
const FOOT_RIDE = { 'идти': 'ехать', 'ехать': 'идти', 'ходить': 'ездить', 'ездить': 'ходить', 'пойти': 'поехать', 'поехать': 'пойти',
  'прийти': 'приехать', 'приехать': 'прийти', 'приходить': 'приезжать', 'приезжать': 'приходить', 'уйти': 'уехать', 'уехать': 'уйти',
  'уходить': 'уезжать', 'уезжать': 'уходить' };

let errs = 0;
const bad = (where, m) => { errs++; console.log(where + ': ' + m); };
function frames(dir) {
  const d = path.join(SRC, dir);
  if (!fs.existsSync(d)) return [];
  const out = [];
  fs.readdirSync(d).filter(f => f.endsWith('.json')).sort().forEach(f => {
    JSON.parse(fs.readFileSync(path.join(d, f), 'utf8')).forEach((x, i) => { x._at = dir + '/' + f + '#' + i; out.push(x); });
  });
  return out;
}
function common(f, kind) {
  const q = RU.fromApostrophe(f.q);
  if ((q.match(/___/g) || []).length !== 1) { bad(f._at, 'needs exactly one ___'); return null; }
  const un = RU.unstressed(q.replace('___', ' ')); if (un.length) { bad(f._at, 'no stress on ' + un.join(' ')); return null; }
  if (!f.e || !f.b) { bad(f._at, 'needs e and b'); return null; }
  if (/[–—]|\s-\s/.test(f.e + (f.w || ''))) { bad(f._at, 'dash'); return null; }
  if (/'/.test(q)) { bad(f._at, 'stray apostrophe'); return null; }
  return q;
}

/* ---- verbs: Глаголы, Вид, Движение ----------------------------------------------- */
function verbItem(f, kind) {
  const q = common(f, kind); if (!q) return null;
  const v = VB[f.v]; if (!v) { bad(f._at, 'verb not in verbs.js: ' + f.v); return null; }
  if (!(f.p in PERSON)) { bad(f._at, 'bad person ' + f.p); return null; }
  const g = genderOf(f), a = form(v, f.t, f.p, g);
  if (!a) { bad(f._at, f.v + ' has no ' + f.t + ' for ' + f.p); return null; }
  const others = [];
  const add = (vv, t, p, gg) => { if (vv) others.push(form(vv, t, p, gg || genderOf({ p, g }))); };
  const partner = v.pair ? VB[v.pair] : null;
  const alt = p => ({ ya: 'ty', ty: 'ya', on: 'oni', ona: 'oni', ono: 'oni', my: 'oni', vy: 'ty', oni: 'on' })[p];
  if (kind === 'vid') {
    if (!partner) { bad(f._at, f.v + ' has no aspect partner'); return null; }
    const pt = f.t === 'pres' ? 'fut' : f.t;          // a perfective has no present: its nearest form is the future
    // np: the same person's other aspect would also fit the frame, so offer another person's instead
    add(partner, pt, f.np ? ({ ya: 'on', ty: 'my', on: 'ya', ona: 'ya', ono: 'ya', my: 'oni', vy: 'on', oni: 'my' })[f.p] : f.p, g);
    if (f.t === 'past') { otherG(g).forEach(gg => { add(v, 'past', f.p, gg); add(partner, 'past', f.p, gg); }); }
    else { add(v, f.t, alt(f.p)); add(partner, pt, alt(f.p)); if (f.np) add(partner, pt, f.p === 'vy' ? 'ty' : 'vy'); }
  } else if (kind === 'dvizhenie') {
    add(VB[MOTION_FAMILY[f.v]], f.t, f.p); add(VB[FOOT_RIDE[f.v]], f.t, f.p);
    add(v, f.t === 'past' ? 'pres' : 'past', f.p);
    if (f.t === 'past') otherG(g).forEach(gg => add(v, 'past', f.p, gg)); else add(v, f.t, alt(f.p));
    if (partner) add(partner, f.t === 'pres' ? 'fut' : f.t, f.p);
  } else {
    ['pres', 'past', 'fut'].filter(t => t !== f.t).forEach(t => add(v, t, f.p));
    if (f.t === 'past') otherG(g).forEach(gg => add(v, 'past', f.p, gg));
    else { add(v, f.t, alt(f.p)); add(v, f.t, f.p === 'my' ? 'vy' : 'my'); }
    if (f.t === 'pres' && partner) add(partner, 'fut', f.p);
    if (f.t === 'imp') { add(v, 'imp', f.p === 'ty' ? 'vy' : 'ty'); add(v, 'pres', 'ty'); }
  }
  const wrong = uniq(others, a);
  if (wrong.length < 3) { bad(f._at, 'only ' + wrong.length + ' distinct wrong options'); return null; }
  const r = rng(hash(f.q + f.v));
  const pickW = kind === 'vid' ? wrong.slice(0, 3) : shuffle(wrong.slice(), r).slice(0, 3);
  const o = shuffle([a].concat(pickW), r);
  const gloss = f.cue || /^(по)?нравиться$/.test(RU.strip(v.inf)) && 'be liked' || (v.en || '').split(',')[0].replace(/\s*\(.*$/, '');
  const c = kind === 'vid' ? gloss + ' · ' + PLABEL[f.p] + ' · ' + TNAME[f.t]
          : kind === 'dvizhenie' ? PLABEL[f.p] + (f.t === 'imp' ? '' : ' · ' + TNAME[f.t])      // the other tense is among the options: the cue names this one
          : gloss + ' · ' + PLABEL[f.p] + ' · ' + TNAME[f.t];
  return { k: kind, q, c, a, o, e: f.e, w: f.w ? RU.fromApostrophe(f.w) : defaultWhy(kind, f, v), b: f.b, t: f.t, v: v.inf, p: f.p };
}
function defaultWhy(kind, f, v) {
  if (kind === 'vid') return v.asp === 'p' ? 'Perfective: one finished action, with a result.' : 'Imperfective: an action in progress, repeated, or just named.';
  if (kind === 'dvizhenie') return v.motion === 'uni' ? 'One trip in one direction, under way.' : v.motion === 'multi' ? 'Round trips, habits, or moving about.' : 'A prefix gives the direction.';
  return { pres: 'Present: now, or as a habit.', past: 'Past: the ending agrees with who did it (m, f, n, plural).', fut: 'Future.', imp: 'An order or a request.' }[f.t];
}

/* ---- nouns: Падежи ------------------------------------------------------------------ */
const CASES = ['nom', 'gen', 'dat', 'acc', 'inst', 'prep'];
const CNAME = { nom: 'nominative', gen: 'genitive', dat: 'dative', acc: 'accusative', inst: 'instrumental', prep: 'prepositional' };
function nounForms(n) {
  const t = NOUNS[n], fx = NFIX[n] || {};
  if (!t) return null;
  const fa = x => x ? RU.fromApostrophe(x) : x;
  return { sg: CASES.map((c, i) => fa(fx.sg && fx.sg[i]) || t.sg[i]), pl: CASES.map((c, i) => fa(fx.pl && fx.pl[i]) || t.pl[i]) };
}
function caseItem(f) {
  const q = common(f, 'padezhi'); if (!q) return null;
  const F = nounForms(f.n); if (!F) { bad(f._at, 'noun not in nouns.js: ' + f.n); return null; }
  const num = f.num || 'sg', ix = CASES.indexOf(f.c);
  if (ix < 0) { bad(f._at, 'bad case ' + f.c); return null; }
  const a = F[num][ix];
  if (!a) { bad(f._at, f.n + ' has no ' + num + ' ' + f.c); return null; }
  const wrong = uniq(F[num].concat(F[num === 'sg' ? 'pl' : 'sg']), a);
  if (wrong.length < 3) { bad(f._at, 'only ' + wrong.length + ' distinct wrong options'); return null; }
  const r = rng(hash(f.q + f.n));
  const o = shuffle([a].concat(shuffle(wrong.slice(0, 5), r).slice(0, 3)), r);
  return { k: 'padezhi', q, c: F.sg[0] + (num === 'pl' ? ' · plural' : ''), a, o, e: f.e, w: f.w ? RU.fromApostrophe(f.w) : 'The ' + CNAME[f.c] + ' case.', b: f.b, t: f.c, v: F.sg[0], p: num };
}

/* ---- numbers: Числа (generated) ------------------------------------------------------- */
function numberForm(n) {
  const d = n % 10, dd = n % 100;
  if (dd >= 11 && dd <= 14) return 2;
  if (d === 1) return 0; if (d >= 2 && d <= 4) return 1; return 2;
}
function chisla() {
  let C; try { C = JSON.parse(fs.readFileSync(path.join(SRC, 'chisla.json'), 'utf8')); } catch (e) { return []; }
  const out = [], NUMS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 14, 15, 20, 21, 22, 24, 25, 30, 31, 33, 40, 41, 45, 50, 52, 100, 101, 103];
  const sets = C.nouns.map(x => [x, C.frames]).concat((C.time || []).map(x => [x, C.time_frames.concat(x.f[0] === 'год' && C.age ? [C.age] : [])]));
  sets.forEach(([x, FR], k) => {
    if (x.kin) FR = FR.slice(0, 1);      // kin are had, not 'that is 25 brothers' or 'in all 31 sisters'
    const forms = x.f.map(RU.fromApostrophe);
    if (forms.some(f => RU.unstressed(f).length)) { bad('chisla ' + x.f[0], 'no stress'); return; }
    if (new Set(forms.map(RU.strip)).size !== 3) { bad('chisla ' + x.f[0], 'the three forms must differ'); return; }
    const r = rng(hash(x.f[0]));
    shuffle(x.kin ? NUMS.filter(n => n < 10) : NUMS.slice(), r).slice(0, 8).forEach(n => {
      const fi = numberForm(n), frame = FR[(k + n) % FR.length];
      const a = forms[fi], en = n + ' ' + (n === 1 ? x.en[0] : x.en[1]);
      const extra = x.x ? RU.fromApostrophe(x.x) : null;   // a fourth option (the nominative plural)
      const o = shuffle(forms.concat(extra && RU.strip(extra) !== RU.strip(a) && forms.every(f => RU.strip(f) !== RU.strip(extra)) ? [extra] : []), r);
      out.push({ k: 'chisla', q: RU.fromApostrophe(frame.q).replace('{n}', String(n)), c: forms[0], a, o,
        e: (frame.e.charAt(0) === '{' ? en.charAt(0).toUpperCase() + en.slice(1) + frame.e.slice(3) : frame.e.replace('{x}', en)), w: ['After 1 (21, 31...): the nominative singular.', 'After 2, 3, 4 (22, 33...): the genitive singular.', 'After 5 to 20, and 25, 30...: the genitive plural.'][fi],
        b: n < 11 ? 'A1' : 'A2', t: String(fi), v: forms[0], p: String(n) });
    });
  });
  return out;
}


/* ---- adjectives and possessives: Прилагательные (computed) ----------------------------------------
 * src/prilag.json: nouns (kind, English), adjectives and possessives (fits), frames (case, kinds, band).
 * The adjective forms are read from vendor/adjectives.csv (наш and ваш are regular and made here);
 * the answer is the form for the noun's gender, number and case, and an animate accusative takes the
 * genitive form. Every item is {k:'prilag', t:'adj'|'poss', ...}. */
const GEND = { m: 'masculine', f: 'feminine', n: 'neuter', pl: 'plural' };
let ADJ = null;
function adjTable() {
  if (ADJ) return ADJ;
  const L = fs.readFileSync(path.join(__dirname, 'vendor', 'adjectives.csv'), 'utf8').split(/\r?\n/).filter(Boolean);
  const h = L[0].split('\t').map(x => x.trim());
  ADJ = {};
  L.slice(1).forEach(l => { const c = l.split('\t'), o = {}; h.forEach((k, i) => { o[k] = (c[i] || '').trim(); }); if (!ADJ[o.bare]) ADJ[o.bare] = o; });
  return ADJ;
}
const clean1 = x => { x = RU.fromApostrophe(String(x || '').split(/[,;]/)[0].replace(/[()]/g, '').trim()); return (RU.strip(x).match(/[аеиоуыэюя]/g) || []).length < 2 && !/ё/.test(x) ? x.replace(/́/g, '') : x; };
const CASE_AT = { nom: 0, gen: 1, dat: 2, acc: 3, inst: 4, prep: 5 };
function adjParadigm(lemma) {
  // { m:[6], f:[6], n:[6], pl:[6] }, index 3 (accusative) left '' for m, n and pl: it depends on animacy
  if (lemma === 'наш' || lemma === 'ваш') {
    const st = lemma === 'наш' ? 'на' : 'ва';
    const E = { m: ['ш', "ше'го".replace("'", ''), 'шему', '', 'шим', 'шем'], f: ['ша', 'шей', 'шей', 'шу', 'шей', 'шей'], n: ['ше', 'шего', 'шему', '', 'шим', 'шем'], pl: ['ши', 'ших', 'шим', '', 'шими', 'ших'] };
    const out = {};
    Object.keys(E).forEach(g => { out[g] = E[g].map((e, i) => i === 3 && !e ? '' : e === '' ? '' : (e === 'ш' ? st + 'ш' : (st + "'" + e))); });
    ['m', 'f', 'n', 'pl'].forEach(g => { out[g] = out[g].map(x => x.indexOf("'") === -1 ? x : RU.fromApostrophe(x)); });
    return out;
  }
  const o = adjTable()[lemma]; if (!o) return null;
  const out = {};
  ['m', 'f', 'n', 'pl'].forEach(g => {
    out[g] = ['nom', 'gen', 'dat', 'acc', 'inst', 'prep'].map(c => {
      if (c === 'acc' && g !== 'f') return '';
      return clean1(o['decl_' + g + '_' + c]);
    });
  });
  return out;
}
function adjForm(par, g, c, an) {
  const i = CASE_AT[c];
  if (c === 'acc' && g !== 'f') return an && g !== 'n' ? par[g][1] : par[g][0];
  return par[g][i];
}
const art = w => /^[aeiouAEIOU]/.test(w) ? 'an' : 'a';
const PDROP = new Set((() => { try { return JSON.parse(fs.readFileSync(path.join(SRC, 'prilag-drop.json'), 'utf8')); } catch (e) { return []; } })().map(x => { const i = x.indexOf('|'); return i < 0 ? x : x.slice(0, i + 1) + RU.strip(x.slice(i + 1)); }));   // blind judge: odd meanings
function prilag() {
  let J; try { J = JSON.parse(fs.readFileSync(path.join(SRC, 'prilag.json'), 'utf8')); } catch (e) { return []; }
  const out = [];
  const BAND = ['A1', 'A2', 'B1', 'B2'];
  const items = [];
  const pars = {};
  const parOf = l => (pars[l] = pars[l] || adjParadigm(l));
  J.adjectives.concat(J.poss).forEach(a => {
    const par = parOf(a.a); if (!par) { bad('prilag', 'no paradigm for ' + a.a); return; }
    ['m', 'f', 'n', 'pl'].forEach(g => par[g].forEach((x, i) => { if (!x && i !== 3) bad('prilag ' + a.a, 'gap in ' + g + ' ' + i); if (!x && i === 3 && g === 'f') bad('prilag ' + a.a, 'gap in f acc'); }));
  });
  const frameKey = f => f.id;
  J.nouns.forEach(nn => {
    const N = nounForms(nn.n); const meta = NOUNS[nn.n];
    if (!N || !meta) { bad('prilag ' + nn.n, 'noun not in nouns.js'); return; }
    const mass = !nn.pl;
    const apply = J.frames.filter(f => f.kinds.indexOf(nn.k) !== -1);
    const sh = shuffle(apply.slice(), rng(hash('adj' + nn.n)));
    const picks = sh.slice(0, 6);
    const picksP = shuffle(apply.filter(f => f.poss !== false && !nn.noposs), rng(hash('poss' + nn.n))).slice(0, 3);
    const mk = (f, lem, isPoss) => {
      const par = parOf(lem.a); if (!par) return;
      if (isPoss && lem.dem === false && f.dem === false) { /* fine */ }
      if (isPoss && lem.dem && f.dem === false) return;
      if (f.kindsOnly && f.kindsOnly.indexOf(nn.k) === -1 || !isPoss && (f.notAdj || []).indexOf(lem.a) !== -1) return;
      if ((nn.not || []).some(z => z === f.id || !isPoss && (z === lem.a || z === f.id + ':' + lem.a))) return;
      const pl = !mass && !f.nopl && hash(nn.n + f.id + lem.a) % 3 === 0;
      const g = pl ? 'pl' : (nn.g || meta.g), forms = pl ? N.pl : N.sg;
      const nform = forms[CASE_AT[f.c]];
      const a = adjForm(par, g, f.c, meta.an);
      if (!a || !nform) { bad('prilag ' + nn.n + ' ' + f.id, 'no form'); return; }
      const ex = pl ? 'пл' : 'sg';
      // the pool of wrong options: same case other gender, then same gender other case
      const sameCase = ['m', 'f', 'n', 'pl'].filter(x => x !== g).map(x => adjForm(par, x, f.c, meta.an));
      const sameGen = ['nom', 'gen', 'dat', 'acc', 'inst', 'prep'].filter(x => x !== f.c).map(x => adjForm(par, g, x, meta.an));
      const r = rng(hash(f.id + nn.n + lem.a));
      let wrong = uniq(shuffle(sameCase, r).slice(0, 2).concat(shuffle(sameGen, r)), a);
      wrong = wrong.length < 3 ? uniq(wrong.concat(sameCase, sameGen), a) : wrong;
      if (wrong.length < 3) { bad('prilag ' + nn.n + ' ' + f.id, 'too few wrong options'); return; }
      const o = shuffle([a].concat(wrong.slice(0, 3)), r);
      const first = RU.strip(a).charAt(0);
      const q0 = f.q.replace('{o}', 'аоуэи'.indexOf(first) !== -1 ? 'об' : 'о')
                    .replace('{s}', /^[сзшж][бвгджзклмнпрстфхцчшщ]/.test(RU.strip(a)) ? 'со' : 'с');
      const q = RU.fromApostrophe(q0).replace('{n}', nform);
      const enN = pl ? nn.pl : nn.en;
      let X, Y, Z;
      if (isPoss) {
        const w = lem.dem ? (pl ? lem.en_pl : lem.en) : lem.en;
        X = w + ' ' + enN; Y = X; Z = X;
      } else {
        const adj = lem.en;
        X = 'the ' + adj + ' ' + enN;
        Y = pl || mass ? adj + ' ' + enN : art(adj) + ' ' + adj + ' ' + enN;
        Z = adj + ' ' + enN;
      }
      if (isPoss && f.e.indexOf('{Z}') !== -1) return;
      const tmpl = pl && f.epl ? f.epl : f.e;
      const e = tmpl.replace('{X}', X).replace('{Y}', Y).replace('{Z}', Z);
      const bi = Math.min(3, BAND.indexOf(f.b) + (pl && f.b === 'A1' ? 1 : 0));
      const numgen = pl ? 'plural' : GEND[g] + ' singular';
      const accx = f.c === 'acc' && (g === 'm' || pl) ? (meta.an ? ', and as it is alive it takes the genitive form' : ', and as it is not alive it keeps the nominative form') : '';
      const w = 'Agrees with the noun: ' + numgen + ', ' + CNAME[f.c] + accx + '.';
      if (PDROP.has(q) || PDROP.has(q + '|' + RU.strip(a))) return;      // a drop entry is a sentence, or a sentence with its answer (q|answer)
      if (!isPoss && lem.a === 'любимый') return;     // a favourite thing is only said with мой, and the frames do not give that
      out.push({ f: f, k: 'prilag', q, c: isPoss ? lem.cue : lem.en, a, o, e: e.charAt(0).toUpperCase() + e.slice(1), w, b: BAND[bi], t: isPoss ? 'poss' : 'adj', v: parOf(lem.a).m[0], p: pl ? 'pl' : 'sg', _at: 'prilag ' + nn.n + ' ' + f.id });
    };
    picks.forEach(f => {
      const fits = J.adjectives.filter(a => (nn.t || nn.k).split('').some(ch => a.fits.indexOf(ch) !== -1) && (!a.only || a.only.indexOf(f.id) !== -1) && !(a.def && f.e.indexOf('{Y}') !== -1));
      if (!fits.length) return;
      mk(f, fits[hash(nn.n + f.id) % fits.length], false);
    });
    picksP.forEach(f => {
      const ps = J.poss.filter(p => !(p.dem && f.dem === false));
      let po = ps[hash(nn.n + f.id + 'p') % ps.length];
      if (po.a === f.own) { const rest = ps.filter(p => p.a !== f.own && (p.dem || p.a === 'твой' || p.a === 'ваш')); po = rest[hash(nn.n + f.id + 'own') % rest.length]; }   // Я ... мой, Мы ... наш: Russian says свой there
      mk(f, po, true);
    });
  });
  out.forEach(x => {
    const q = x.q;
    if ((q.match(/___/g) || []).length !== 1) bad(x._at, 'needs exactly one ___');
    const un = RU.unstressed(q.replace('___', ' ')); if (un.length) bad(x._at, 'no stress on ' + un.join(' '));
    if (/[–—]|\s-\s/.test(x.e + x.w)) bad(x._at, 'dash');
    if (q.replace(/[.?!,]/g, '').split(/\s+/).length > 12) bad(x._at, 'more than 12 words');
    x.o.forEach(o => { if (RU.unstressed(o).length) bad(x._at, 'no stress on option ' + o); });
    delete x.f; delete x._at;
  });
  return out;
}

/* ---- build ---------------------------------------------------------------------------- */
const KINDS = {
  glagoly: () => frames('glagoly').map(f => verbItem(f, 'glagoly')),
  vid: () => frames('vid').map(f => verbItem(f, 'vid')),
  dvizhenie: () => frames('dvizhenie').map(f => verbItem(f, 'dvizhenie')),
  padezhi: () => frames('padezhi').map(caseItem),
  chisla: chisla,
  prilag: prilag
};
const built = {};
Object.keys(KINDS).forEach(k => {
  const seen = new Set();
  built[k] = KINDS[k]().filter(Boolean).filter(x => {
    if (x.o.length < 3 || x.o.indexOf(x.a) === -1) { bad(k + ' ' + x.q, 'answer not among options'); return false; }
    const key = x.q + '|' + x.a; if (seen.has(key)) return false; seen.add(key); return true;
  });
});
Object.keys(built).forEach(k => console.log(k + ': ' + built[k].length));
if (errs) { console.log(errs + ' errors' + (CHECK ? '' : ', nothing written')); process.exit(1); }
if (CHECK) process.exit(0);
Object.keys(built).forEach(k => {
  const file = path.join(ROOT, 'russkiy/data', 'gaps-' + k + '.js');
  if (!built[k].length && fs.existsSync(file)) return;    // never overwrite a bank with an empty one
  fs.writeFileSync(file, '/* Svobodno ' + k + ' bank: generated by tools/ru/build-gaps.js. Do not edit. */\n' +
    '(window.RU_BANK = window.RU_BANK || []).push.apply(window.RU_BANK, ' + JSON.stringify(built[k]) + ');\n');
});
