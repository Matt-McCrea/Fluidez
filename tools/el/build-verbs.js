#!/usr/bin/env node
/* Áptaista verbs: English Wiktionary (kaikki, CC BY-SA 4.0) tables + FrequencyWords el_50k (lemmatised by
 * tools/el/extract.js) + tools/el/src/verbs-core.txt (verbs a course needs) + tools/el/src/overrides.json
 * (every hand fix, with its reason) -> ellinika/data/verbs.js (EL_VERBS, EL_VERB_INDEX).
 *   nice -n 15 node tools/el/extract.js   (once, writes the caches)
 *   nice -n 15 node tools/el/build-verbs.js [--report]
 *
 * One verb: { v: lemma, en: "to ...", cls: A | B1 | B2 | dep-ομαι | dep-άμαι | dep-ιέμαι | dep-ούμαι | irr,
 *   r: rank (0 = commonest), b: A1..B2, la?: [other spellings of the lemma],
 *   pres, impf, aor, dep: [1sg 2sg 3sg 1pl 2pl 3pl]   (dep = the perfective dependent, γράψω: the app writes θα / να),
 *   impC, impS: [2sg 2pl] (continuous and simple imperative), inf: aorist infinitive (γράψει, for έχω γράψει),
 *   ger: -οντας gerund, ppp: -μένος participle (masculine nominative),
 *   mp?: { pres, impf, aor, dep, imp: [2sg 2pl] } the medio-passive of an active verb,
 *   dpn?: 1 when the main cells are themselves medio-passive (έρχομαι, θυμάμαι, βρίσκομαι),
 *   imps?: 1 for impersonal verbs (πρέπει), base?: the active verb a passive lemma was built from,
 *   alt?: { "pres.5": ["γράφουνε"], ... } accepted alternatives per cell }
 * A cell that does not exist is null; the gate (tools/el/gate.js) accepts a null only when overrides.json
 * says why. */
'use strict';
const fs = require('fs');
const path = require('path');
const L = require('./lib.js');

const OUT = path.join(L.ROOT, 'ellinika', 'data', 'verbs.js');
const SRC = path.join(__dirname, 'src');
const OV = L.loadJSON(path.join(SRC, 'overrides.json')).verbs;
const REPORT = process.argv.includes('--report');
const TARGET = 650;

const en = L.loadEn();
const E = new Map();
for (const e of en) if (e.pos === 'verb') E.set(e.w, e);
const ranked = L.loadJSON(path.join(L.V, 'freq-lemmas.json'));

/* ---------- 1. the list ---------- */
const core = fs.readFileSync(path.join(SRC, 'verbs-core.txt'), 'utf8').split('\n').map((l) => l.replace(/#.*/, '').trim()).filter(Boolean)
  .map((l) => { const [w, b, ...g] = l.split('\t'); return { w: w.trim(), b: (b || '').trim(), en: g.join(' ').trim() }; });
const merge = Object.assign({}, OV.merge || {}), exclude = OV.exclude || {};
// contracted pairs (μιλώ and μιλάω): the spelling without a table joins the one with it
for (const [w, e] of E) {
  const o = /ώ$/.test(w) ? w.slice(0, -1) + 'άω' : /άω$/.test(w) ? w.slice(0, -2) + 'ώ' : null;
  if (!o || !E.has(o) || merge[w] || merge[o]) continue;
  const a = e.forms.length, b = E.get(o).forms.length;
  if (a < 20 && b >= 20) merge[w] = { to: o, spelling: true, why: 'contracted pair' };
}
const counts = new Map();
for (const [k, c] of ranked) {
  if (!k.endsWith('|verb')) continue;
  let w = k.split('|')[0];
  if (merge[w]) w = merge[w].to;
  if (exclude[w]) continue;
  if (!/(ω|ώ|μαι)$/.test(w) && !(OV.tables && OV.tables[w]) && !(OV.impersonal || {})[w]) continue; // participles (γαμημένος) and stray forms
  counts.set(w, (counts.get(w) || 0) + c);
}
const byFreq = [...counts].sort((a, b) => b[1] - a[1]).map(([w]) => w);
const rankOf = new Map(byFreq.map((w, i) => [w, i]));
const want = new Set(core.map((c) => c.w));
for (const w of byFreq) { if (want.size >= TARGET) break; want.add(w); }
const list = [...want].sort((a, b) => (rankOf.has(a) ? rankOf.get(a) : 9e4) - (rankOf.has(b) ? rankOf.get(b) : 9e4));

/* ---------- 2. reading a kaikki table ---------- */
const PERSON = { 'first-person': 0, 'second-person': 1, 'third-person': 2 };
const SKIPTAG = /\b(archaic|dated|Katharevousa|literary|obsolete|polytonic|dialectal|misspelling|error-[a-z-]+|formal|uncommon|regional|poetic|future|subjunctive)\b/;
const KATH = /(μεθα|σθε|σθαι|ντο|είτο|ούτο|ετο|ήθην|ούσι|ώσι|ούσαι|εσο)$/;
function cellOf(tags) {
  if (SKIPTAG.test(tags)) return null;
  const t = new Set(tags.split(' '));
  const voice = t.has('passive') ? 'mp' : 'act';
  let cell = null, idx = 0;
  const pn = () => { const p = [...t].map((x) => PERSON[x]).find((x) => x !== undefined); if (p === undefined) return -1; return p + (t.has('plural') ? 3 : t.has('singular') ? 0 : -9); };
  if (t.has('participle')) {
    if (t.has('present') && voice === 'act') cell = 'ger';
    else if (voice === 'mp' && (t.has('past') || t.has('perfect'))) cell = 'ppp';
    else return null;
    return [voice, cell, 0];
  }
  if (t.has('infinitive-aorist')) return [voice, 'inf', 0];
  if (t.has('imperative')) {
    cell = t.has('imperfective') ? 'impC' : t.has('perfective') ? 'impS' : null;
    if (!cell) return null;
    idx = t.has('plural') ? 1 : 0;
    if (!t.has('second-person')) return null;
    return [voice, cell, idx];
  }
  if (t.has('dependent')) cell = 'dep';
  else if (t.has('imperfect')) cell = 'impf';
  else if (t.has('past') && t.has('perfective')) cell = 'aor';
  else if (t.has('present') && t.has('indicative')) cell = 'pres';
  else return null;
  idx = pn(); if (idx < 0) return null;
  return [voice, cell, idx];
}
const SIZE = { pres: 6, impf: 6, aor: 6, dep: 6, impC: 2, impS: 2, inf: 1, ger: 1, ppp: 1 };
const blank = () => { const o = {}; for (const c in SIZE) o[c] = Array.from({ length: SIZE[c] }, () => []); return o; };
function readTable(e) {
  const V = { act: blank(), mp: blank() };
  const informal = { act: blank(), mp: blank() }, rare = { act: blank(), mp: blank() };
  for (const [raw, tags] of e.forms) {
    const c = cellOf(tags); if (!c) continue;
    for (let f of L.splitForms(raw)) {
      if (c[1] === 'ppp' || c[1] === 'ger') f = f.split(',')[0].trim();
      if (L.JUNK(f)) continue;
      if (/ /.test(f) && !/^να /.test(f)) continue; // periphrases (έχοντας γράψει); να είσαι is the imperative of είμαι
      if (L.stressFromEnd(f.replace(/^να /, '')) > 3) continue; // stress before the antepenult is impossible (βόηθαγα)
      const bin = /\brare\b/.test(tags) ? rare : /\binformal\b/.test(tags) ? informal : V;
      const a = bin[c[0]][c[1]][c[2]]; if (!a.includes(f)) a.push(f);
    }
  }
  // informal forms only stand in when the cell has nothing else (ήμουν is tagged informal), else they are alternatives
  for (const v of ['act', 'mp']) for (const c in SIZE) for (let i = 0; i < SIZE[c]; i++) for (const f of informal[v][c][i]) if (!V[v][c][i].includes(f)) V[v][c][i].push(f);
  // forms tagged rare are dropped (γράφομε), except where they are the only modern form of a cell (θεωρούμουν)
  for (const v of ['act', 'mp']) for (const c in SIZE) for (let i = 0; i < SIZE[c]; i++) if (!V[v][c][i].length) V[v][c][i] = rare[v][c][i].filter((f) => !KATH.test(f));
  return V;
}
const filled = (cell) => cell.some((x) => x.length);

/* ---------- 3. build one verb ---------- */
const DROP = new Map(); // form -> reason, dropped from every cell
for (const d of OV.drop || []) for (const f of d.forms) DROP.set(f, d.why);
const LTH = (cell) => { // έλθω and ήλθα are the learned doublets of έρθω and ήρθα
  const r = cell.filter((f) => !(f.includes('λθ') && cell.some((g) => g === f.replace('λθ', 'ρθ'))));
  return r;
};
let CUR = '';
function tidy(list) { const l = list.filter((f) => !DROP.has(f) && !KATH.test(f)); return (OV.keepLth || {})[CUR] ? l : LTH(l); }

function classOf(v, x) {
  if (OV.cls && OV.cls[v]) return OV.cls[v].cls;
  if (x.dpn) {
    if (/άμαι$/.test(v)) return 'dep-άμαι'; if (/ιέμαι$/.test(v)) return 'dep-ιέμαι'; if (/ούμαι$/.test(v)) return 'dep-ούμαι'; return 'dep-ομαι';
  }
  const s2 = x.pres && x.pres[1];
  if (!s2) return 'irr';
  if (/άς$/.test(s2)) return 'B1';
  if (/είς$/.test(s2)) return 'B2';
  if (/εις$/.test(s2) && L.syllables(s2) >= 2) return 'A';
  return 'irr';
}

function gloss(e, w) {
  if (OV.gloss && OV.gloss[w]) return OV.gloss[w];
  const c = core.find((x) => x.w === w); if (c && c.en) return c.en;
  const g0 = (e && e.gl || []).find((g) => !g.t.includes('form-of') && !/^(alternative|see|\*)/.test(g.g)) || (e && e.gl[0]);
  if (!g0) return '';
  let g = g0.g.replace(/\([^)]*\)/g, '').split(/[;:]/)[0].replace(/\s+/g, ' ').trim();
  const parts = g.split(/,\s*/); g = parts.slice(0, 2).join(', ');
  if (!/^to /.test(g) && !/^(I |it |must|may)/.test(g)) g = 'to ' + g;
  g = g.replace(/^I /, 'to ');
  return g;
}

// second source for the -μένος participle: the Greek Wiktionary (tools/el/extract.js --el)
const ELW = new Map();
for (const e of L.loadJSON(path.join(L.V, 'cache-el.json'), [])) if (e.pos === 'verb') for (const [f, t] of e.forms) if (/participle/.test(t) && /μένος$/.test(f) && !ELW.has(e.w)) ELW.set(e.w, f);

// a verb with no table conjugated like a model verb: each model form has its stem swapped (first matching
// pair of the map, compared without accents) and the tonos put back on the same syllable from the end
function likeModel(spec) {
  const M = readTable(E.get(spec.model));
  const swap = (f) => {
    const bare = L.unstress(f);
    for (const [a, b] of spec.map) if (bare.startsWith(a)) { const r = b + bare.slice(a.length); const k = L.stressFromEnd(f); return k ? L.stressAt(r, k) : r; }
    return null;
  };
  const out = { act: blank(), mp: blank() };
  for (const v of ['act', 'mp']) for (const c in SIZE) for (let i = 0; i < SIZE[c]; i++) out[v][c][i] = M[v][c][i].map(swap).filter(Boolean);
  if (spec.noMp) { const ppp = out.mp.ppp; out.mp = blank(); out.mp.ppp = ppp; }
  return out;
}
const verbs = [], problems = [];
const TABLES = OV.tables || {}, SET = OV.set || {}, FROM = OV.fromActive || {};
for (const w of list) {
  CUR = w;
  const e = E.get(w);
  let x = {};
  let V = null;
  const tableOK = (t) => t && (filled(t.act.pres) || filled(t.mp.pres));
  if (TABLES[w]) {
    x = JSON.parse(JSON.stringify(TABLES[w].table));
  } else {
    V = (OV.like || {})[w] ? likeModel(OV.like[w]) : e ? readTable(e) : null;
    if (V && (((OV.like || {})[w] || {}).deponent || (OV.deponent || {})[w])) { V = { act: V.mp, mp: blank() }; x.dpn = 1; }
    let base = FROM[w] ? FROM[w].from : null;
    if (!tableOK(V) && !base && /ομαι$|ιέμαι$|άμαι$|ούμαι$/.test(w)) {
      // a passive lemma with no table of its own: take the medio-passive of the active verb (βρίσκομαι <- βρίσκω)
      for (const [, a] of E) { if (!a.forms.length || a.w === w) continue; const t = a.forms.find(([f, tg]) => tg.includes('passive') && tg.includes('first-person') && tg.includes('present') && tg.includes('singular') && !SKIPTAG.test(tg) && L.cleanForm(f) === w); if (t) { base = a.w; break; } }
    }
    if (base && !tableOK(V)) {
      const A = readTable(E.get(base));
      V = { act: A.mp, mp: blank() }; x.dpn = 1; x.base = base;
    } else if (!tableOK(V)) { problems.push(w + ': no table'); continue; }
    else if (!x.dpn && !filled(V.act.pres) && filled(V.mp.pres)) { V = { act: V.mp, mp: blank() }; x.dpn = 1; }
    const alt = {};
    const take = (src, pre) => {
      const o = {};
      for (const c in SIZE) {
        if (pre === 'mp.' && ['impC', 'ger', 'inf', 'ppp'].includes(c)) continue;
        const ak = pre === 'mp.' && c === 'impS' ? 'imp' : c;
        const arr = src[c].map((l, i) => { const t = tidy(l); if (t.length > 1) alt[pre + ak + '.' + i] = t.slice(1); return t[0] || null; });
        o[c] = SIZE[c] === 1 ? arr[0] : arr;
      }
      return o;
    };
    Object.assign(x, take(V.act, ''));
    if (!x.dpn && filled(V.mp.pres)) {
      const m = take(V.mp, 'mp.');
      // the passive participle is listed under the medio-passive in kaikki: move it to the verb
      x.ppp = (tidy(V.mp.ppp[0])[0]) || null;
      x.mp = { pres: m.pres, impf: m.impf, aor: m.aor, dep: m.dep, imp: m.impS };
    } else {
      x.ppp = tidy(V.mp.ppp[0])[0] || tidy(V.act.ppp[0])[0] || null;
      if (x.dpn) x.ger = null;
    }
    if (!x.ppp && ELW.has(w)) x.ppp = ELW.get(w);
    if (Object.keys(alt).length) x.alt = alt;
  }
  // verbs with no perfective aspect: θα and να take the present forms (θα έχω, να ξέρω)
  if ((OV.imperfectiveOnly || {})[w]) { x.dep = x.pres.slice(); if (x.alt) for (const k of Object.keys(x.alt)) if (k.startsWith('pres.')) x.alt['dep.' + k.slice(5)] = x.alt[k]; }
  // hand replacements, cell by cell: "pres.5": "form" | ["form", "alt"...] | null
  for (const [cell, val] of Object.entries((SET[w] || {}).cells || {})) {
    const p = cell.split('.'); let o = x;
    const last = p.pop();
    const idx = /^\d$/.test(last) ? +last : null;
    const k = idx === null ? last : p.pop();
    for (const s of p) { o[s] = o[s] || {}; o = o[s]; }
    const first = Array.isArray(val) ? val[0] : val;
    if (idx === null) o[k] = first; else { if (!o[k]) o[k] = Array(SIZE[k] || 6).fill(null); o[k][idx] = first; }
    x.alt = x.alt || {};
    if (Array.isArray(val) && val.length > 1) x.alt[cell] = val.slice(1); else delete x.alt[cell];
    if (!Object.keys(x.alt).length) delete x.alt;
  }
  if ((OV.noMp || {})[w]) { delete x.mp; if (x.alt) for (const k of Object.keys(x.alt)) if (k.startsWith('mp.')) delete x.alt[k]; }
  const out = { v: w, en: gloss(e, w), cls: '', r: rankOf.has(w) ? rankOf.get(w) : null, b: '' };
  const la = Object.entries(merge).filter(([, m]) => m.to === w && m.spelling).map(([k]) => k);
  // the other spelling of a contracted verb named on the page (αγαπώ beside αγαπάω)
  // only the exact contracted partner (αγαπώ for αγαπάω, θυμούμαι for θυμάμαι), never another verb of the list (κοιτάω beside κοιτάζω)
  const pair = (f) => { const a = L.unstress(f), b = L.unstress(w); return a !== b && (a === b.replace(/αω$/, 'ω') || b === a.replace(/αω$/, 'ω') || a === b.replace(/αμαι$/, 'ουμαι')); };
  const cands = e ? e.forms.filter(([f, t]) => t === 'alternative').map(([f]) => f).concat(e.canon ? [e.canon.split(' ')[0]] : []) : [];
  for (const f of cands) if (/^[α-ωάέήίόύώϊϋΐΰ]+$/.test(f) && f !== w && pair(f) && !la.includes(f) && !list.includes(f)) la.push(f);
  if (la.length) out.la = la;
  Object.assign(out, x);
  out.cls = classOf(w, out);
  verbs.push(out);
}

/* ---------- 4. bands from frequency rank; the core list can force a band ---------- */
verbs.forEach((v, i) => {
  const c = core.find((x) => x.w === v.v);
  v.b = c && c.b ? c.b : i < 110 ? 'A1' : i < 260 ? 'A2' : i < 440 ? 'B1' : 'B2';
  const bo = (OV.band || {})[v.v]; if (bo) v.b = typeof bo === 'string' ? bo : bo.b; // a band the subtitle rank misplaces (σκοτώνω is not A1)
  if (v.r === null) v.r = 9999;
});
const index = {};
verbs.forEach((v, i) => { index[v.v] = i; for (const a of v.la || []) index[a] = i; });
for (const [k, m] of Object.entries(merge)) if (index[m.to] !== undefined && index[k] === undefined) index[k] = index[m.to];

L.writeData(OUT, 'EL_VERBS', verbs, 'Áptaista verbs: generated by tools/el/build-verbs.js from English Wiktionary via kaikki.org (CC BY-SA 4.0), FrequencyWords el_50k (CC BY-SA 4.0) and tools/el/src (overrides.json holds every hand fix).');
fs.appendFileSync(OUT, '(function (root) {\n  var I = ' + JSON.stringify(index) + ';\n  if (typeof module !== "undefined" && module.exports) module.exports.INDEX = I;\n  else root.EL_VERB_INDEX = I;\n})(this);\n');
console.log('verbs: ' + verbs.length + ' written to ellinika/data/verbs.js' + (problems.length ? '; skipped: ' + problems.join('; ') : ''));
if (REPORT) {
  const miss = {};
  for (const v of verbs) for (const c of ['pres', 'impf', 'aor', 'dep', 'impC', 'impS', 'inf', 'ger', 'ppp']) {
    const val = v[c]; const holes = Array.isArray(val) ? val.map((f, i) => (f ? null : i)).filter((i) => i !== null) : (val ? [] : [0]);
    if (holes.length) (miss[c] = miss[c] || []).push(v.v + (Array.isArray(val) ? '[' + holes.join('') + ']' : ''));
  }
  for (const c in miss) console.log(c + ' (' + miss[c].length + '): ' + miss[c].join(' '));
}
