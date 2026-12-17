#!/usr/bin/env node
/* Áptaista words, nouns and adjectives: FrequencyWords el_50k lemmatised (tools/el/extract.js) + English
 * Wiktionary via kaikki (CC BY-SA 4.0) + tools/el/src/function-words.json + tools/el/src/a1-essentials.txt +
 * tools/el/src/overrides.json (words, nouns) -> ellinika/data/words.js and ellinika/data/nouns.js.
 *   nice -n 15 node tools/el/build-verbs.js && nice -n 15 node tools/el/build-words.js
 *
 * words.js: EL_WORDS [{ el, en, pos: noun|verb|adj|adv|pron|art|prep|conj|part|num|intj, g?: m|f|n|m/f,
 *   art?: ο|η|το|οι|τα|ο/η, r: rank, b: A1..B2, alt?: [other accepted spellings] }], EL_NUMBERS {1..1000: {m,f,n} nominative}, EL_FUNCTION (the
 *   tables of function-words.json).
 * nouns.js: EL_NOUNS { lemma: { g, sg: [nom acc gen voc], pl: [nom acc gen voc], ind?: 1, so?: 1 (no plural),
 *   po?: 1 (plural only), alt?: {"pl.2": [...]} } }, EL_ADJ { lemma: { cls, m|f|n: { sg: [nom acc gen voc],
 *   pl: [...] }, cmp?: "μεγαλύτερος", sup?: "μέγιστος", ind?: 1 } }. */
'use strict';
const fs = require('fs');
const path = require('path');
const L = require('./lib.js');

const SRC = path.join(__dirname, 'src');
const D = path.join(L.ROOT, 'ellinika', 'data');
const OVA = L.loadJSON(path.join(SRC, 'overrides.json'));
const OW = OVA.words || {}, ON = OVA.nouns || {};
const FW = L.loadJSON(path.join(SRC, 'function-words.json'));
const TARGET = 4000;

const en = L.loadEn();
const E = new Map();
for (const e of en) E.set(e.w + '|' + e.pos, e);
const ranked = L.loadJSON(path.join(L.V, 'freq-lemmas.json'));
const VERBS = require(path.join(D, 'verbs.js'));
const VINDEX = VERBS.INDEX || {};
const essentials = fs.readFileSync(path.join(SRC, 'a1-essentials.txt'), 'utf8').split('\n').map((l) => l.replace(/#.*/, '').trim()).filter(Boolean)
  .map((l) => { const [w, pos] = l.split(/\s+/); return { w, pos: pos || '' }; });

/* ---------- glosses ---------- */
function cleanGloss(g) {
  g = String(g || '').replace(/\([^()]*\)/g, '').replace(/\([^)]*$/, '').replace(/\s+/g, ' ').trim();
  g = g.split(/[;:]/)[0].trim();
  g = g.split(/,\s*/).slice(0, 3).join(', ');
  g = g.replace(/^(a|an|the) /i, '').replace(/[.\s]+$/, '');
  return g;
}
function gloss(e, pos) {
  const k = e.w + '|' + pos;
  if (OW.gloss && OW.gloss[k]) return OW.gloss[k];
  if (OW.gloss && OW.gloss[e.w]) return OW.gloss[e.w];
  const g = (e.gl || []).find((x) => !x.t.includes('form-of') && !x.t.includes('alt-of') && !/^(alternative|see|\*|plural of|nominative|genitive|accusative|vocative|feminine of|masculine of|neuter of|diminutive of|synonym of|a more formal|modern spelling|a popular spelling)/i.test(x.g));
  return g ? cleanGloss(g.g) : '';
}

/* ---------- noun and adjective tables ---------- */
const SKIP = /\b(archaic|dated|Katharevousa|literary|obsolete|polytonic|dialectal|misspelling|rare|error-[a-z-]+|dative|dual)\b/;
const CASE = { nominative: 0, accusative: 1, genitive: 2, vocative: 3 };
function nounTable(e) {
  const t = { sg: [[], [], [], []], pl: [[], [], [], []] };
  for (const [raw, tags] of e.forms) {
    if (SKIP.test(tags) || /comparative|superlative/.test(tags)) continue;
    const ts = tags.split(' ');
    const c = ts.map((x) => CASE[x]).find((x) => x !== undefined); if (c === undefined) continue;
    const num = ts.includes('plural') ? 'pl' : ts.includes('singular') ? 'sg' : null; if (!num) continue;
    for (const f of L.splitForms(raw)) { if (L.JUNK(f) && !/^[Α-ΩΆΈΉΊΌΎΏ]/.test(f)) continue; if (!t[num][c].includes(f)) t[num][c].push(f); }
  }
  return t;
}
function adjTable(e) {
  const t = {};
  for (const g of ['m', 'f', 'n']) t[g] = { sg: [[], [], [], []], pl: [[], [], [], []] };
  const cmp = [];
  for (const [raw, tags] of e.forms) {
    if (SKIP.test(tags)) continue;
    const ts = tags.split(' ');
    const g = ts.includes('masculine') ? 'm' : ts.includes('feminine') ? 'f' : ts.includes('neuter') ? 'n' : null;
    const c = ts.map((x) => CASE[x]).find((x) => x !== undefined);
    const num = ts.includes('plural') ? 'pl' : ts.includes('singular') ? 'sg' : null;
    if (ts.includes('comparative') || ts.includes('superlative')) {
      if (g === 'm' && c === 0 && num === 'sg') for (const f of L.splitForms(raw)) if (!L.JUNK(f) && !cmp.includes(f)) cmp.push(f);
      continue;
    }
    if (!g || c === undefined || !num) continue;
    for (const f of L.splitForms(raw)) { if (L.JUNK(f)) continue; const a = t[g][num][c]; if (!a.includes(f)) a.push(f); }
  }
  return { t, cmp };
}
const first = (rows, alt, pre) => rows.map((l, i) => { if (l.length > 1) alt[pre + '.' + i] = l.slice(1); return l[0] || null; });
const has = (t) => t.sg.some((x) => x.length) || t.pl.some((x) => x.length);

function genderOf(e) {
  if (/\bm or f\b|\bm, f\b/.test(e.head)) return 'm/f';
  const g = (e.g || '').replace(/-p$/, '');
  if (/^[mfn]$/.test(g)) return g;
  for (const x of ['masculine', 'feminine', 'neuter']) if (e.st.includes(x)) return x[0];
  return '';
}
const ART = { m: 'ο', f: 'η', n: 'το', 'm/f': 'ο/η' }, ARTPL = { m: 'οι', f: 'οι', n: 'τα', 'm/f': 'οι' };

const NOUNS = {}, ADJ = {};
function makeNoun(w, e) {
  if (NOUNS[w]) return true;
  if ((ON.tables || {})[w]) { NOUNS[w] = JSON.parse(JSON.stringify(ON.tables[w].table)); return true; }
  const g = genderOf(e); if (!g) return false;
  const x = { g };
  const t = nounTable(e), alt = {};
  if (!has(t)) {
    if (e.st.includes('indeclinable') || / indeclinable/.test(e.head)) { x.ind = 1; x.sg = [w, w, w, w]; x.pl = [w, w, w, w]; }
    else return false;
  } else {
    const sg = first(t.sg, alt, 'sg'), pl = first(t.pl, alt, 'pl');
    const po = /-p$/.test(e.g) || (!sg.some(Boolean) && pl.some(Boolean));
    const so = !po && !pl.some(Boolean);
    x.sg = po ? null : sg; x.pl = so ? null : pl;
    if (po) x.po = 1; if (so) x.so = 1;
  }
  for (const [cell, val] of Object.entries(((ON.set || {})[w] || {}).cells || {})) {
    const [num, i] = cell.split('.');
    if (!x[num]) x[num] = [null, null, null, null];
    x[num][+i] = Array.isArray(val) ? val[0] : val;
    if (Array.isArray(val) && val.length > 1) alt[cell] = val.slice(1); else delete alt[cell];
  }
  if (Object.keys(alt).length) x.alt = alt;
  NOUNS[w] = x;
  return true;
}
function adjClass(a) {
  const m = a.m.sg[0] || '', f = a.f.sg[0] || '', n = a.n.sg[0] || '';
  const end = (s, k) => L.unstress(s).slice(-k);
  if (end(m, 2) === 'υς' && /ια$/.test(L.unstress(f))) return '-ύς -ιά -ύ';
  if (end(m, 2) === 'ης' && end(n, 2) === 'ες') return '-ής -ής -ές';
  if (end(m, 2) === 'ης' && end(f, 1) === 'α') return '-ής -ιά -ί';
  if (end(m, 2) === 'ος' && end(f, 1) === 'η') return '-ος -η -ο';
  if (end(m, 2) === 'ος' && end(f, 1) === 'α') return '-ος -α -ο';
  if (end(m, 2) === 'ων') return '-ων -ουσα -ον';
  return 'other';
}
function makeAdj(w, e) {
  if (ADJ[w]) return true;
  if ((ON.adjTables || {})[w]) { ADJ[w] = JSON.parse(JSON.stringify(ON.adjTables[w].table)); return true; }
  const { t, cmp } = adjTable(e);
  const a = {};
  const alt = {};
  const any = ['m', 'f', 'n'].some((g) => has(t[g]));
  if (!any) {
    if (e.st.includes('indeclinable') || / indeclinable/.test(e.head)) { for (const g of ['m', 'f', 'n']) a[g] = { sg: [w, w, w, w], pl: [w, w, w, w] }; a.ind = 1; a.cls = 'indeclinable'; ADJ[w] = a; return true; }
    return false;
  }
  for (const g of ['m', 'f', 'n']) a[g] = { sg: first(t[g].sg, alt, g + '.sg'), pl: first(t[g].pl, alt, g + '.pl') };
  a.cls = adjClass(a);
  const c = cmp.filter((f) => /τερος$|ότερος$/.test(f) || !/τατος$/.test(f));
  const fix = (ON.adjSet || {})[w];
  if (fix) { for (const k of Object.keys(fix)) if (k !== 'why') a[k] = fix[k]; }
  if (!a.cmp && c[0]) a.cmp = c[0];
  if (!a.sup && cmp.find((f) => f !== c[0] && !/τερος$/.test(f))) a.sup = cmp.find((f) => f !== c[0] && !/τερος$/.test(f));
  if (fix && 'alt' in fix) { if (fix.alt) a.alt = fix.alt; else delete a.alt; } // a hand table brings its own alternatives (null: none)
  else if (Object.keys(alt).length) a.alt = alt;
  ADJ[w] = a;
  return true;
}

/* ---------- 1. the headword list in frequency order ---------- */
const exclude = OW.exclude || {};
const nounDrop = OW.notNoun || {};
const fwByForm = new Map();
for (const x of FW.words) for (const f of [x.el].concat(x.forms || [])) if (!fwByForm.has(f)) fwByForm.set(f, x);
const out = [], seen = new Set();
function push(o) { const k = o.el + '|' + o.pos; if (seen.has(k) || (OW.dupDrop || {})[k]) return false; seen.add(k); out.push(o); return true; }
const verbBy = new Map(VERBS.map((v) => [v.v, v]));
function addVerb(name) { const v = VERBS[VINDEX[name]]; if (!v) return false; return push({ el: v.v, en: v.en, pos: 'verb', vb: v.b }); }
function addNoun(w) {
  // overrides.words.spoken: the everyday spelling heads the entry (αδερφός for αδελφός); the other is accepted (alt)
  const sp = (OW.spoken || {})[w];
  if (sp && sp.to !== w) {
    if (!addNoun(sp.to)) return false;
    const o = out.find((x) => x.el === sp.to && x.pos === 'noun');
    if (o && !(o.alt || []).includes(w)) o.alt = (o.alt || []).concat([w]);
    return true;
  }
  if ((ON.tables || {})[w] && !exclude[w]) { makeNoun(w); const x = NOUNS[w]; return push({ el: w, en: ON.tables[w].en, pos: 'noun', g: x.g, art: x.po ? ARTPL[x.g] : ART[x.g] }); }
  const e = E.get(w + '|noun'); if (!e || exclude[w] || nounDrop[w]) return false;
  if (E.has(w + '|adj') && E.get(w + '|adj').forms.length > 10 && !(OW.nounToo || {})[w]) return false; // a nominalised adjective (ο καλός): the adjective stands
  if (!makeNoun(w, e)) return false;
  const en0 = gloss(e, 'noun'); if (!en0) return false;
  const x = NOUNS[w];
  return push({ el: w, en: en0, pos: 'noun', g: x.g.replace(/-p$/, ''), art: x.po ? ARTPL[x.g] : ART[x.g] });
}
const fwHead = new Set(FW.words.map((x) => x.el));
function addAdj(w) {
  const e = E.get(w + '|adj'); if (!e || exclude[w] || fwHead.has(w)) return false; // όλος, μισός, δικός come from the hand file
  if (!makeAdj(w, e)) return false;
  const en0 = gloss(e, 'adj'); if (!en0) return false;
  return push({ el: w, en: en0, pos: 'adj' });
}
function addFn(w) {
  const x = fwByForm.get(w);
  if (x) return push({ el: x.el, en: x.en, pos: x.pos, fb: x.b });
  if (exclude[w]) return false;
  for (const pos of ['adv', 'intj']) {
    const e = E.get(w + '|' + pos); if (!e || e.formOf || e.altOf) continue;
    if (pos === 'intj' && !(OW.intj || []).includes(w)) continue;
    const en0 = gloss(e, pos); if (!en0) continue;
    return push({ el: w, en: en0, pos });
  }
  return false;
}
for (const [k] of ranked) {
  if (out.length >= TARGET) break;
  const [p1, p2] = k.split('|');
  if (p1 === 'FN') { addFn(p2); continue; }
  if (p2 === 'verb') { if (VINDEX[p1] !== undefined) addVerb(p1); continue; }
  if (p2 === 'noun') addNoun(p1); else if (p2 === 'adj') addAdj(p1);
}
// every verb of verbs.js and every hand function word is a headword too, at the end if the list missed it
for (const v of VERBS) addVerb(v.v);
for (const x of FW.words) push({ el: x.el, en: x.en, pos: x.pos, fb: x.b });
// A1 essentials (days, family, food, colours...) whatever their rank
const forced = new Set();
for (const { w, pos } of essentials) {
  const ok = pos === 'adj' ? addAdj(w) || true : pos === 'adv' ? addFn(w) || true : pos === 'verb' ? addVerb(w) || true : addNoun(w) || addAdj(w) || addFn(w) || true;
  const w2 = ((OW.spoken || {})[w] || {}).to || w;
  if (!out.some((o) => o.el === w2)) console.log('a1-essentials: not found or excluded: ' + w);
  forced.add(w2);
}
// overrides.words.band: an everyday word the subtitle ranks misplace ('word' or 'word|pos' -> band); a word not yet in the list is added
const BAND = {};
for (const [k, v] of Object.entries(OW.band || {})) {
  if (k === '_doc') continue;
  const b = typeof v === 'string' ? v : v.b;
  const [w, pos] = k.split('|');
  if (!out.some((o) => o.el === w && (!pos || o.pos === pos))) {
    if (pos === 'adj') addAdj(w); else if (pos === 'adv' || pos === 'intj') addFn(w); else if (pos === 'noun') addNoun(w);
    else addNoun(w) || addAdj(w) || addFn(w);
    if (!out.some((o) => o.el === w)) console.log('band override: not found or excluded: ' + k);
  }
  BAND[k] = b;
}

/* ---------- 2. bands ---------- */
out.forEach((o, i) => {
  o.r = i;
  if (forced.has(o.el)) o.b = 'A1';
  else if (o.fb) o.b = o.fb;
  else if (o.vb) o.b = o.vb;
  else o.b = i < 700 ? 'A1' : i < 1500 ? 'A2' : i < 2600 ? 'B1' : 'B2';
  const bo = BAND[o.el + '|' + o.pos] || (o.pos !== 'verb' && BAND[o.el]);
  if (bo) o.b = bo;
  delete o.fb; delete o.vb;
  const al = (OW.alt || {})[o.el];
  if (al && Array.isArray(al.forms)) o.alt = [...new Set((o.alt || []).concat(al.forms))];
});

/* ---------- 3. numbers 1 to 1000 ---------- */
const NT = FW.tables.number;
const nom = (n, g) => { const v = NT[String(n)]; if (typeof v === 'string') return v; return v[g][0]; };
function spell(n, g) {
  if (n === 1000) return nom(1000, g);
  const parts = [];
  const h = Math.floor(n / 100), rest = n % 100;
  if (h === 1) parts.push(rest ? 'εκατόν' : 'εκατό'); else if (h > 1) parts.push(nom(h * 100, g));
  if (rest) {
    if (rest <= 20 || rest % 10 === 0) parts.push(nom(rest, g));
    else { parts.push(nom(rest - rest % 10, g)); parts.push(nom(rest % 10, g)); }
  }
  return parts.join(' ');
}
const NUM = {};
for (let n = 1; n <= 1000; n++) {
  const m = spell(n, 'm'), f = spell(n, 'f'), ne = spell(n, 'n');
  NUM[n] = m === f && f === ne ? ne : { m, f, n: ne };
}

/* ---------- 4. write ---------- */
const nouns = {}; for (const o of out) if (o.pos === 'noun' && NOUNS[o.el]) nouns[o.el] = NOUNS[o.el];
const adjs = {}; for (const o of out) if (o.pos === 'adj' && ADJ[o.el]) adjs[o.el] = ADJ[o.el];
const head = '/* Áptaista: generated by tools/el/build-words.js from English Wiktionary via kaikki.org (CC BY-SA 4.0), FrequencyWords el_50k (CC BY-SA 4.0) and tools/el/src (overrides.json holds every hand fix). Do not edit. */\n';
const glob = (name, val, mod) => '(function (root) {\n  var D = ' + JSON.stringify(val) + ';\n  if (typeof module !== "undefined" && module.exports) ' + (mod ? 'module.exports.' + mod + ' = D' : 'module.exports = D') + ';\n  else root.' + name + ' = D;\n})(this);\n';
fs.writeFileSync(path.join(D, 'words.js'), head + glob('EL_WORDS', out) + glob('EL_NUMBERS', NUM, 'NUMBERS') + glob('EL_FUNCTION', FW.tables, 'FUNCTION'));
fs.writeFileSync(path.join(D, 'nouns.js'), head + '(function (root) {\n  var N = ' + JSON.stringify(nouns) + ';\n  var A = ' + JSON.stringify(adjs) + ';\n' +
  '  if (typeof module !== "undefined" && module.exports) module.exports = { EL_NOUNS: N, EL_ADJ: A };\n  else { root.EL_NOUNS = N; root.EL_ADJ = A; }\n})(this);\n');
const count = {}; for (const o of out) count[o.pos] = (count[o.pos] || 0) + 1;
const bands = {}; for (const o of out) bands[o.b] = (bands[o.b] || 0) + 1;
console.log('words: ' + out.length + ' ' + JSON.stringify(count) + ' bands ' + JSON.stringify(bands) + '; nouns.js: ' + Object.keys(nouns).length + ' nouns, ' + Object.keys(adjs).length + ' adjectives');
