#!/usr/bin/env node
/* Áptaista data gate: checks ellinika/data/{verbs,nouns,words,irregular}.js and tools/el/src/function-words.json.
 *   node tools/el/gate.js [--warn]     exit 1 on any failure; --warn also prints every warning
 * Fails on: an empty or dash cell; a null cell that overrides.json does not explain; a polysyllable without
 * exactly one tonos; a tonos on a monosyllable (ή, πού, πώς and the diphthongs άι, όι excepted); stress before
 * the antepenult; Latin letters, a final σ or a non-final ς; Katharevousa endings; a missing gloss; a
 * duplicate lemma. Warns on: aorists whose stress breaks the augment rule (έγραψα, γράψαμε), nouns whose
 * genitive plural stress breaks their class rule. */
'use strict';
const fs = require('fs');
const path = require('path');
const L = require('./lib.js');

const D = path.join(L.ROOT, 'ellinika', 'data');
const OV = L.loadJSON(path.join(__dirname, 'src', 'overrides.json'));
const SHOW = process.argv.includes('--warn');
const fails = [], warns = [];
const fail = (m) => fails.push(m), warn = (m) => warns.push(m);
const load = (f) => { const p = path.join(D, f); if (!fs.existsSync(p)) return null; delete require.cache[p]; return require(p); };

/* ---------- one form ---------- */
const KATH = /(μεθα|σθε|σθαι|είτο|ούτο|ούντο|ήθην|ούσι|ώσι|ούσαι)$/;
const MONO_OK = new Set(['ή', 'πού', 'πώς']);
const MONO_GLIDE = /^(ποι|μι|γι|δυ|πι|μυ)/; // unstressed glide monosyllables are counted by lib.syllables
function checkWord(t, where) {
  if (!t) { fail(where + ': empty'); return; }
  if (/^[-–—‑]+$/.test(t)) { fail(where + ': dash "' + t + '"'); return; }
  if (/[a-zA-Z]/.test(t)) fail(where + ': Latin letter in "' + t + '"');
  if (!/^[α-ωάέήίόύώϊϋΐΰςΑ-ΩΆΈΉΊΌΎΏΪΫ]+$/.test(t)) { fail(where + ': not a Greek word "' + t + '"'); return; }
  if (/σ$/.test(t)) fail(where + ': final σ in "' + t + '"');
  if (/ς./.test(t)) fail(where + ': ς inside "' + t + '"');
  const n = L.tonosCount(t), syl = L.syllables(t.toLowerCase());
  if (syl >= 2 && n !== 1) fail(where + ': ' + n + ' tonos marks on the polysyllable "' + t + '"');
  if (L.nuclei(t).length < 2 && n > 0 && !MONO_OK.has(t) && !/[άέόή]ι/.test(t)) fail(where + ': tonos on the monosyllable "' + t + '"');
  if (L.stressFromEnd(t.toLowerCase()) > 3) fail(where + ': stress before the antepenult in "' + t + '"');
  if (/^verb /.test(where) && KATH.test(t)) fail(where + ': Katharevousa ending in "' + t + '"');
}
function checkForm(f, where) {
  if (f === undefined || f === '' ) { fail(where + ': empty'); return; }
  const toks = String(f).split(' ');
  if (toks.length > 1 && !(toks.length === 2 && toks[0] === 'να')) fail(where + ': more than one word "' + f + '"');
  for (const t of toks) if (t !== 'να') checkWord(t, where);
}

/* ---------- verbs ---------- */
const VO = OV.verbs;
function nullOK(v, cell) {
  const top = cell.split('.').filter((x) => !/^\d$/.test(x)).join('.');
  if (VO.tables[v.v]) return true; // a hand table states its own reason
  if ((VO.imperfectiveOnly || {})[v.v] && /^(aor|inf|impS)/.test(cell)) return true;
  if ((VO.set[v.v] || {}).cells && (cell in VO.set[v.v].cells) && VO.set[v.v].cells[cell] === null) return true;
  for (const r of VO.null || []) {
    if (!r.cells.some((c) => c === cell || c === top)) continue;
    if (r.verbs && r.verbs.includes(v.v)) return true;
    if (r.when) {
      if (r.when.dpn && v.dpn) return true;
      if (r.when.cls && r.when.cls.includes(v.cls)) return true;
    }
  }
  return false;
}
const verbs = load('verbs.js');
if (verbs) {
  const seen = new Set();
  const CELLS = ['pres', 'impf', 'aor', 'dep', 'impC', 'impS', 'inf', 'ger', 'ppp'];
  const MPC = ['pres', 'impf', 'aor', 'dep', 'imp'];
  for (const v of verbs) {
    const W = 'verb ' + v.v;
    if (seen.has(v.v)) fail(W + ': duplicate lemma'); seen.add(v.v);
    checkForm(v.v, W + ' lemma');
    if (!v.en) fail(W + ': no gloss');
    if (!v.cls) fail(W + ': no class');
    if (!/^(A1|A2|B1|B2)$/.test(v.b)) fail(W + ': band ' + v.b);
    const walk = (o, cells, pre) => {
      for (const c of cells) {
        const val = o[c];
        if (val === undefined) { fail(W + ' ' + pre + c + ': missing'); continue; }
        if (val === null) { if (!nullOK(v, pre + c)) fail(W + ' ' + pre + c + ': null without a reason in overrides.json'); continue; }
        if (Array.isArray(val)) val.forEach((f, i) => { if (f === null) { if (!nullOK(v, pre + c + '.' + i)) fail(W + ' ' + pre + c + '.' + i + ': null without a reason in overrides.json'); } else checkForm(f, W + ' ' + pre + c + '.' + i); });
        else checkForm(val, W + ' ' + pre + c);
      }
    };
    walk(v, CELLS, '');
    if (v.mp) walk(v.mp, MPC, 'mp.');
    for (const [k, list] of Object.entries(v.alt || {})) for (const f of list) checkForm(f, W + ' alt ' + k);
    for (const a of v.la || []) checkForm(a, W + ' la');
    // the augment rule: a past tense form of three or more syllables is stressed on the antepenult (έγραψα, γράψαμε)
    const aug = (f, k) => { if (!f || / /.test(f)) return; const s = L.syllables(f); if (s >= 3 && L.stressFromEnd(f) !== 3) warn(W + ' ' + k + ': "' + f + '" not stressed on the antepenult'); };
    if (Array.isArray(v.aor) && !/^B/.test(v.cls) || (Array.isArray(v.aor) && /^B/.test(v.cls))) (v.aor || []).forEach((f, i) => aug(f, 'aor.' + i));
    if (v.mp && v.mp.aor) v.mp.aor.forEach((f, i) => aug(f, 'mp.aor.' + i));
    if (v.cls === 'A' && Array.isArray(v.impf)) v.impf.forEach((f, i) => aug(f, 'impf.' + i));
  }
}

/* ---------- nouns and adjectives ---------- */
const NO = OV.nouns || {};
const nounNullOK = (w, k, x) => (NO.null || []).some((r) => r.cells.some((c) => c === k || k.startsWith(c + '.')) && ((r.words || []).includes(w) || (r.when && x && x[r.when]) || (r.whenNoun && x && x.g === r.whenNoun.g && x.sg && x.sg[0] && new RegExp(r.whenNoun.end).test(L.unstress(x.sg[0])))) ) || !!((NO.tables || {})[w] || (NO.adjTables || {})[w]);
const nn = load('nouns.js');
if (nn) {
  const N = nn.EL_NOUNS || nn.N || nn;
  for (const [w, x] of Object.entries(N.nouns || N)) {
    const W = 'noun ' + w;
    if (!/^[mfn]$/.test(x.g) && !/^(m|f|n)(\/(m|f|n))?$/.test(x.g)) fail(W + ': gender ' + x.g);
    for (const num of ['sg', 'pl']) {
      if (x[num] === null) { if (!nounNullOK(w, num, x)) fail(W + ' ' + num + ': null without a reason'); continue; }
      (x[num] || []).forEach((f, i) => { if (f === null) { if (!nounNullOK(w, num + '.' + i, x)) fail(W + ' ' + num + '.' + i + ': null without a reason'); } else checkForm(f, W + ' ' + num + '.' + i); });
    }
    for (const [k, list] of Object.entries(x.alt || {})) for (const f of list) checkForm(f, W + ' alt ' + k);
    // genitive plural stress (sg/pl order: nom acc gen voc)
    if (x.pl && x.pl[2] && !x.ind) {
      const nom = x.sg && x.sg[0], gp = x.pl[2];
      if (nom) {
        const fs = L.stressFromEnd(gp), ns = L.units(L.unstress(nom)).length - L.stressFromEnd(nom), gs = L.units(L.unstress(gp)).length - fs;
        if (fs > 2 && !x.ind && !/(εων|δων)$/.test(gp)) warn(W + ': genitive plural "' + gp + '" stressed before the penult');
        else if (x.g === 'f' && /[αη]$/.test(L.unstress(nom)) && fs === 2 && gs !== ns && !/(ότητα|ύτητα|ίδα|άδα|ύδα|άγα|ύγα)$/.test(nom)) warn(W + ': feminine genitive plural "' + gp + '" neither on the last syllable nor on the nominative\'s');
        if (x.g === 'n' && /μα$/.test(nom) && !/μάτων$/.test(gp)) warn(W + ': neuter in -μα with genitive plural "' + gp + '" (rule: -μάτων)');
        if (x.g === 'm' && /(ας|ης)$/.test(L.unstress(nom)) && !/(ών|ων)$/.test(gp)) warn(W + ': masculine in -ας/-ης with genitive plural "' + gp + '"');
      }
    }
  }
  const A = nn.EL_ADJ || (N && N.adj) || {};
  for (const [w, a] of Object.entries(A)) {
    const W = 'adj ' + w;
    for (const g of ['m', 'f', 'n']) for (const num of ['sg', 'pl']) {
      const row = a[g] && a[g][num];
      if (!row) { if (!nounNullOK(w, g + '.' + num, a)) fail(W + ' ' + g + '.' + num + ': missing'); continue; }
      row.forEach((f, i) => { if (f === null) { if (!nounNullOK(w, g + '.' + num + '.' + i, a)) fail(W + ' ' + g + '.' + num + '.' + i + ': null without a reason'); } else checkForm(f, W + ' ' + g + '.' + num + '.' + i); });
    }
    for (const k of ['cmp', 'sup']) if (a[k]) for (const f of [].concat(a[k])) checkForm(f, W + ' ' + k);
  }
}

/* ---------- words ---------- */
const words = load('words.js');
if (words) {
  const seen = new Map();
  for (const x of words) {
    const W = 'word ' + x.el;
    const k = x.el + '|' + x.pos;
    if (seen.has(k)) fail(W + ': duplicate headword (' + x.pos + ')'); seen.set(k, 1);
    for (const t of x.el.split(' ')) checkWord(t, W);
    if (!x.en) fail(W + ': no gloss');
    if (!/^(A1|A2|B1|B2)$/.test(x.b)) fail(W + ': band ' + x.b);
    if (x.pos === 'noun' && (!x.g || !x.art)) fail(W + ': noun without gender or article');
  }
}

/* ---------- function words ---------- */
const FW = L.loadJSON(path.join(__dirname, 'src', 'function-words.json'), null);
if (FW) {
  const walk = (o, where) => {
    if (o === null) return;
    if (typeof o === 'string') { if (where.endsWith('.en') || where.endsWith('.note') || where.endsWith('.why') || /\._/.test(where)) return; checkForm(o, 'function-words ' + where); return; }
    if (Array.isArray(o)) { o.forEach((x, i) => walk(x, where + '.' + i)); return; }
    for (const [k, v] of Object.entries(o)) walk(v, where + '.' + k);
  };
  walk(FW.tables || {}, 'tables');
  for (const x of FW.words || []) { checkWord(x.el.split(' ')[0], 'function word ' + x.el); if (!x.en) fail('function word ' + x.el + ': no gloss'); }
}

/* ---------- irregular ---------- */
const irr = load('irregular.js');
if (irr && verbs) {
  const have = new Set(verbs.map((v) => v.v));
  for (const [k, list] of Object.entries(irr)) for (const g of [].concat(list)) for (const w of (g.verbs || [g])) if (typeof w === 'string' && !have.has(w)) fail('irregular ' + k + ': ' + w + ' is not in verbs.js');
}

console.log('gate: ' + fails.length + ' failures, ' + warns.length + ' warnings');
const show = (a, n) => a.slice(0, n).forEach((m) => console.log('  ' + m));
if (fails.length) { console.log('FAIL'); show(fails, SHOW ? 1e6 : 80); }
if (warns.length) { console.log('WARN' + (SHOW ? '' : ' (first 30; --warn for all)')); show(warns, SHOW ? 1e6 : 30); }
process.exit(fails.length ? 1 : 0);
