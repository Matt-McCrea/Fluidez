#!/usr/bin/env node
/* build-irregular.js: which Greek verbs are irregular in which tense, for the "irregular" tabs on the tense
 * cards. Writes ellinika/data/irregular.js (EL_IRREGULAR) and prints the lists to check by eye.
 *   node tools/el/build-irregular.js
 *
 * EL_IRREGULAR = { pres, impf, aor, dep, imp: [verb, ...] commonest first,
 *                  groups: { aor: [{ id, en, verbs: [[verb, aorist 1sg, dependent 1sg], ...] }] } }
 * The rule, tense by tense (accents never count):
 *   pres: the verb's class is irr (είμαι, πάω, λέω, τρώω, ακούω, κλαίω, ζω...).
 *   impf: an A verb's imperfect is the present stem + α (έγραφα, γράφαμε); B1/B2 verbs take -ούσα (or -αγα);
 *     anything else is irregular (ήμουν, έλεγα, έτρωγα, άκουγα).
 *   aor: the stem of the 1pl aorist (γράψαμε, no syllabic augment) must be the present stem with a regular
 *     sigmatic change: ζ -> σ or ξ; σσ ττ -> ξ; π β φ πτ φτ -> ψ; αυ ευ -> αψ εψ; κ γ χ χν σκ γγ -> ξ;
 *     ν after a vowel -> σ (κλείνω, έκλεισα), -ώνω -> -ωσα; B1 and B2 verbs add ησ, ασ, εσ, ηξ or αξ;
 *     medio-passive verbs: the stem + θηκ / στηκ / φτηκ / χτηκ. Anything else is irregular, and so is a verb
 *     with no aorist (είμαι, έχω, ξέρω: their past is the imperfect).
 *   dep: the dependent must be the aorist stem + ω (γράψω beside γράψαμε); else irregular (δω, πω, έρθω, πιω).
 *   imp: the simple imperative singular must be the dependent stem + ε (γράψε, πάρε, φάε, μίλησε); else
 *     irregular (δες, πες, έλα, πιες, βρες, βγες, μπες, ανέβα).
 * OVERRIDES below are judgement calls, each with its reason. */
'use strict';
const fs = require('fs');
const path = require('path');
const L = require('./lib.js');
const D = path.join(L.ROOT, 'ellinika', 'data');
const V = require(path.join(D, 'verbs.js'));

const OVERRIDES = {
  aor: { in: { 'κάνω': 'έκανα has no σ: a nasal stem that keeps its ν', 'δίνω': 'έδωσα changes the stem vowel', 'πεθαίνω': 'πέθανα drops -αιν-', 'μαθαίνω': 'έμαθα drops -αιν-' }, out: {} },
  pres: { in: {}, out: { 'πρέπει': 'impersonal, regular A endings', 'συμβαίνει': 'impersonal, regular A endings', 'χιονίζω': 'regular A endings', 'πρόκειται': 'impersonal' } },
  impf: { in: {}, out: {} },
  dep: { in: {}, out: {} },
  imp: { in: { 'έρχομαι': 'έλα, ελάτε: a suppletive imperative' }, out: { 'απέχω': 'no perfective in use; the source imperative άποσχε is learned' } }
};

const u = (s) => L.unstress(String(s || '')).replace(/^να /, '').replace(/ϊ/g, 'ι').replace(/ϋ/g, 'υ');
const strip = (s, re) => u(s).replace(re, '');
function stemOfPres(v) { return strip(v.pres[0] || v.v, /(ομαι|ιεμαι|αμαι|ουμαι|αω|ω)$/); }
function aorStem(v) { const f = v.aor && v.aor[3]; if (!f) return null; return strip(f, /(αμε)$/); }

function aorRegular(v) {
  const p = stemOfPres(v), a = aorStem(v);
  if (!a) return false;
  if (v.dpn) return [p + 'θηκ', p.replace(/ν$/, '') + 'θηκ', p + 'τηκ', p + 'στηκ', p + 'φτηκ', p + 'χτηκ', p + 'ηθηκ', p + 'ευτηκ'].some((x) => a === x) ||
    a === p.replace(/(ζ|ν)$/, '') + 'στηκ' || a === p.replace(/(π|β|φ|πτ|φτ|ευ)$/, '') + 'φτηκ' || a === p.replace(/(κ|γ|χ|σκ|χν)$/, '') + 'χτηκ' || a === p.replace(/ευ$/, '') + 'ευτηκ';
  if (/^B|irr/.test(v.cls) && ['ησ', 'ασ', 'εσ', 'ηξ', 'αξ', 'ηκ'].some((x) => a === p + x)) return true;
  if (/^B/.test(v.cls)) return false;
  const rules = [[/ζ$/, ['σ', 'ξ']], [/(σσ|ττ)$/, ['ξ']], [/(πτ|φτ|π|β|φ)$/, ['ψ']], [/αυ$/, ['αψ']], [/ευ$/, ['εψ']],
    [/(χν|σκ|γγ|κ|γ|χ)$/, ['ξ']], [/ων$/, ['ωσ']], [/([αειουηω])ν$/, ['$1σ']], [/([αεοιυ])$/, ['$1σ']]];
  if (/αρ$/.test(p) && a === p) return true; // -άρω loan verbs: πάρκαρα
  for (const [re, outs] of rules) if (re.test(p)) for (const o of outs) if (a === p.replace(re, o)) return true;
  return false;
}
function impfRegular(v) {
  const f = v.impf && v.impf[3]; if (!f) return false;
  const p = stemOfPres(v), i = strip(f, /αμε$/);
  if (v.dpn) return true; // medio-passive imperfects (-όμουν, -ιόμουν, -ούμουν) follow the present
  if (/^B/.test(v.cls)) return i === p + 'ουσ' || i === p + 'αγ';
  return i === p;
}
function depRegular(v) {
  const d = v.dep && v.dep[0], a = aorStem(v); if (!d || !a) return !!d;
  const ds = strip(d, /ω$/);
  if (v.dpn) return ds === a.replace(/ηκ$/, '');
  return ds === a;
}
function impRegular(v) {
  const s = v.impS && v.impS[0], d = v.dep && v.dep[0]; if (!s || !d || v.dpn) return true;
  return u(s) === strip(d, /ω$/) + 'ε';
}
const has = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
const judge = (tense, v, regular) => (has(OVERRIDES[tense].in, v.v) ? true : has(OVERRIDES[tense].out, v.v) ? false : !regular);

const out = { pres: [], impf: [], aor: [], dep: [], imp: [] };
const groups = { none: [], hka: [], stem: [] };
for (const v of V) {
  if (v.imps) continue;
  if (judge('pres', v, v.cls !== 'irr')) out.pres.push(v.v);
  if (judge('impf', v, impfRegular(v))) out.impf.push(v.v);
  const noAor = !v.aor || !v.aor.some(Boolean);
  if (judge('aor', v, !noAor && aorRegular(v))) {
    out.aor.push(v.v);
    const row = [v.v, noAor ? (v.impf && v.impf[0]) : v.aor[0], v.dep && v.dep[0]];
    if (noAor) groups.none.push(row); else if (/ηκα$/.test(u(v.aor[0])) && !v.dpn) groups.hka.push(row); else groups.stem.push(row);
  }
  if (!noAor && judge('dep', v, depRegular(v))) out.dep.push(v.v);
  if (judge('imp', v, impRegular(v))) out.imp.push(v.v);
}
out.groups = { aor: [
  { id: 'none', en: 'No simple past: the past is the imperfect', verbs: groups.none },
  { id: 'hka', en: 'Past in -ηκα (βρήκα, βγήκα, μπήκα)', verbs: groups.hka },
  { id: 'stem', en: 'A new stem in the past (είδα, είπα, ήρθα, ήπια)', verbs: groups.stem }] };
L.writeData(path.join(D, 'irregular.js'), 'EL_IRREGULAR', out, 'Áptaista irregular verbs per tense: generated by tools/el/build-irregular.js (the rule is documented there), commonest first.');
for (const k of ['pres', 'impf', 'aor', 'dep', 'imp']) console.log(k + ' (' + out[k].length + '): ' + out[k].join(' '));
for (const g of out.groups.aor) console.log('aor ' + g.id + ': ' + g.verbs.map((r) => r.join('/')).join(' '));
