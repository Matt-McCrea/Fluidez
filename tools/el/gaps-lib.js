/* Helpers for tools/el/build-gaps.js: the app's data loaded once, and every form a frame can ask for,
 * computed from it (verbs.js, nouns.js with EL_ADJ, the function words in words.js). Node only. */
'use strict';
const fs = require('fs');
const path = require('path');
const L = require('./lib.js');
const EL = require('../../ellinika/js/el-text.js');

const ROOT = path.join(__dirname, '..', '..');
const VERBS = require(path.join(ROOT, 'ellinika/data/verbs.js'));
const NN = require(path.join(ROOT, 'ellinika/data/nouns.js'));
const WORDS = require(path.join(ROOT, 'ellinika/data/words.js'));
const NAMES = (() => { const j = JSON.parse(fs.readFileSync(path.join(__dirname, 'src', 'names.json'), 'utf8')); delete j._doc; Object.keys(j).forEach(k => { j[k].pl = null; j[k].name = 1; }); return j; })();
const NOUNS = Object.assign({}, NN.EL_NOUNS, NAMES), ADJ = NN.EL_ADJ, FN = WORDS.FUNCTION;
const VB = {}; VERBS.forEach(v => { VB[v.v] = v; });
const CARDS = JSON.parse(fs.readFileSync(path.join(__dirname, 'src', 'cards.json'), 'utf8'));

/* ---- small things ------------------------------------------------------------------------- */
function rng(seed) { let s = seed >>> 0 || 1; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
function hash(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
function shuffle(a, r) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
const BANDS = ['A1', 'A2', 'B1', 'B2'];
const PERSON = { '1s': 0, '2s': 1, '3s': 2, '1p': 3, '2p': 4, '3p': 5 };
const PLABEL = ['I', 'you', 'he, she, it', 'we', 'you (plural or polite)', 'they'];
const IMP_P = { '2s': 0, '2p': 1 };
const IMP_LABEL = ['to one person', 'to several, or polite'];
const CASES = { nom: 0, acc: 1, gen: 2, voc: 3 };
const CNAME = { nom: 'nominative', acc: 'accusative', gen: 'genitive', voc: 'vocative' };
const GNAME = { m: 'masculine', f: 'feminine', n: 'neuter' };
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
const low = s => s.charAt(0).toLowerCase() + s.slice(1);

/* the gloss of a verb for a cue: "to speak, talk" gives "speak" */
const GLOSS = { 'αρέσω': 'like', 'μένω': 'stay, live', 'μπορώ': 'can', 'κάνω': 'do, make', 'πάω': 'go', 'λέω': 'say, tell', 'βλέπω': 'see, watch', 'παίρνω': 'take, get' };
function gloss(v) { if (GLOSS[v.v]) return GLOSS[v.v]; return String(v.en || '').split(/[,;]/)[0].replace(/\([^)]*\)/g, '').replace(/^to /, '').trim(); }

/* ---- verbs ---------------------------------------------------------------------------------- */
/* One cell of verb v: [form, alternatives] or null. Tenses as the app's verb rows (el-items.js cell()), plus
 * ppf (είχα + the form after θα), ger (the gerund), dep (the bare form after θα and να). p is 0..5, or 0..1 for
 * the imperatives. */
function vcell(v, t, p) {
  const alts = (key, i) => (v.alt && v.alt[key + '.' + i]) ? v.alt[key + '.' + i].slice() : [];
  const simple = { pres: 'pres', impf: 'impf', aor: 'aor', dep: 'dep', impC: 'impC', impS: 'impS' };
  if (simple[t]) { const f = v[t]; return f && f[p] ? [f[p], alts(t, p)] : null; }
  if (t === 'futC' || t === 'futS' || t === 'subj' || t === 'subjC') {
    const c = vcell(v, t === 'futC' || t === 'subjC' ? 'pres' : 'dep', p); if (!c) return null;
    const pre = t === 'subj' || t === 'subjC' ? 'να ' : 'θα ';
    return [pre + c[0], c[1].map(x => pre + x)];
  }
  if ((t === 'mpres' || t === 'maor') && /μαι$/.test(v.v)) return vcell(v, t === 'mpres' ? 'pres' : 'aor', p);
  if (t === 'mpres' || t === 'maor') {
    const f = v.mp && v.mp[t === 'mpres' ? 'pres' : 'aor'];
    return f && f[p] ? [f[p], alts('mp.' + (t === 'mpres' ? 'pres' : 'aor'), p)] : null;
  }
  if (t === 'perf' || t === 'ppf') {
    const h = VB['έχω'][t === 'perf' ? 'pres' : 'impf'];
    return v.inf && h[p] ? [h[p] + ' ' + v.inf, []] : null;
  }
  if (t === 'ger') return v.ger ? [v.ger, []] : null;
  return null;
}
const TLABEL = { pres: 'present', aor: 'simple past', impf: 'past continuous', futC: 'future, ongoing or repeated', futS: 'future, once',
  subj: 'να, once', subjC: 'να, ongoing or repeated', impC: 'command, keep on', impS: 'command, once', perf: 'perfect', ppf: 'past perfect', mpres: 'present', maor: 'simple past',
  dep: 'simple form' };
/* the topic a verb sentence goes under: the app's tense ids (ELCheck.UNITS) */
const TTOPIC = { pres: 'pres', aor: 'aor', impf: 'impf', futC: 'futC', futS: 'futS', subj: 'subj', subjC: 'subj', impC: 'impC', impS: 'impS', perf: 'perf', ppf: 'perf', mpres: 'mpres', maor: 'maor' };
const IRR = (() => { const s = fs.readFileSync(path.join(ROOT, 'ellinika/data/irregular.js'), 'utf8'); const m = /var D = (\{[\s\S]*?\});\n/.exec(s); return m ? JSON.parse(m[1]) : {}; })();
/* the card a verb sentence hangs off */
function verbCard(v, t) {
  if (t === 'pres' || t === 'mpres') {
    if (v.v === 'είμαι' || v.v === 'έχω') return 'eimai-echo';
    if (/μαι$/.test(v.v)) return 'pres-mai';
    if (t === 'mpres') return 'pres-mai';
    if (/άω$/.test(v.v) || v.v === 'πάω') return 'pres-ao';
    if (/ώ$/.test(v.v)) return 'pres-eis';
    return 'pres';
  }
  if (t === 'aor') return (IRR.aor || []).indexOf(v.v) !== -1 ? 'aor-irr' : 'aor';
  if (t === 'maor') return /ηκα$/.test((v.mp && v.mp.aor && v.mp.aor[0]) || (v.aor && v.aor[0]) || '') ? 'pas-aor' : 'aor-irr';
  if (t === 'impf') return v.v === 'είμαι' || v.v === 'έχω' ? 'eimai-echo' : 'impf';
  if (t === 'futC' || t === 'futS') return 'fut';
  if (t === 'subj' || t === 'subjC') return 'na';
  if (t === 'impC' || t === 'impS') return 'imp';
  if (t === 'perf' || t === 'ppf') return 'perf';
  return null;
}

/* ---- accents ------------------------------------------------------------------------------- */
/* A word stressed on its third syllable from the end takes a second tonos on its last syllable before a weak
 * pronoun (διάβασέ το, το όνομά μου, κοιτάζοντάς τον). */
function enclitic(w) {
  if (!EL.accentFaults(w + ' μου').some(f => f.why === 'enclitic')) return w;      // the app's own rule decides (el-text.js)
  const m = /[αεηιουωϊϋ](?=[^αεηιουωϊϋάέήίόύώΐΰ]*$)/.exec(w);
  if (!m) return w;
  return w.slice(0, m.index) + (L.ADD[w[m.index]] || w[m.index]) + w.slice(m.index + 1);
}
/* τη or την, στη or στην, μη or μην: the ν stays before a vowel and κ π τ ξ ψ γκ μπ ντ τσ τζ */
function keepsN(next) {
  const w = L.unstress(String(next || '').toLowerCase());
  return /^[αεηιουωϊϋ]/.test(w) || /^(κ|π|τ|ξ|ψ|γκ|μπ|ντ|τσ|τζ)/.test(w);
}

function beforeVowel(next) { return /^[αεηιουωϊϋ]/.test(L.unstress(String(next || '').toLowerCase())); }

/* ---- the article and nouns ------------------------------------------------------------------ */
const ART = FN.article.definite;
function article(g, num, c) { return ART[g][num][CASES[c]]; }    // την, never τη: art() below decides
function art(g, num, c, next) {
  let a = article(g, num, c);
  if (a === 'την' && !keepsN(next)) return ['τη', ['την']];
  if (a === 'την') return ['την', beforeVowel(next) ? [] : ['τη']];      // τη αδερφή is never right; τη ταβέρνα is common
  return [a, []];
}
const SE = { τον: 'στον', την: 'στην', τη: 'στη', το: 'στο', τους: 'στους', τις: 'στις', τα: 'στα' };
function seArt(g, num, next) {
  const [a, x] = art(g, num, 'acc', next);
  return [SE[a], x.map(y => SE[y])];
}
const IND = FN.article.indefinite;
function indef(g, c) {
  const f = IND[g].sg[CASES[c]];
  return [f, (IND.alt[g + '.sg.' + CASES[c]] || []).slice()];
}
function noun(n) { return NOUNS[n] || null; }
function nform(n, num, c) { const t = NOUNS[n]; return t && t[num] ? t[num][CASES[c]] : null; }
function ngender(n, gOverride) {
  if (gOverride) return gOverride;
  const t = NOUNS[n]; if (!t) return null;
  return String(t.g).split('/')[0];
}

/* ---- adjectives ------------------------------------------------------------------------------- */
/* an -ος -η -ο (or -ος -α -ο after a vowel) table made from a comparative's lemma, stress fixed */
function regularOs(lemma) {
  const st = lemma.replace(/ος$/, '');
  const last = L.unstress(st.slice(-1));
  const fem = /[αειυ]/.test(last) ? 'α' : 'η';            // ωραίος ωραία, νέος νέα; όγδοος όγδοη; καλύτερος καλύτερη
  const E = { m: { sg: ['ος', 'ο', 'ου', 'ε'], pl: ['οι', 'ους', 'ων', 'οι'] },
    f: { sg: [fem, fem, fem + 'ς', fem], pl: ['ες', 'ες', 'ων', 'ες'] },
    n: { sg: ['ο', 'ο', 'ου', 'ο'], pl: ['α', 'α', 'ων', 'α'] } };
  const out = {};
  Object.keys(E).forEach(g => { out[g] = { sg: E[g].sg.map(e => st + e), pl: E[g].pl.map(e => st + e) }; });
  return out;
}
function adjTable(a) { return ADJ[a] || null; }
function aform(a, g, num, c) { const t = ADJ[a]; return t && t[g] && t[g][num] ? t[g][num][CASES[c]] : null; }
function cmpTable(a) {
  const t = ADJ[a]; if (!t || !t.cmp) return null;
  return ADJ[t.cmp] || regularOs(t.cmp);
}
function cform(a, g, num, c) { const t = cmpTable(a); return t && t[g][num][CASES[c]]; }

/* ---- weak and strong pronouns ------------------------------------------------------------------ */
const PW = FN.personal_weak;
/* a clitic id: acc1s, acc2s, acc3sm, acc3sf, acc3sn, acc1p, acc2p, acc3pm, acc3pf, acc3pn; gen... the same */
function clitic(id) {
  const m = /^(acc|gen)([123])([sp])([mfn]?)$/.exec(id); if (!m) return null;
  const k = m[2] + (m[3] === 's' ? 'sg' : 'pl');
  const e = PW[m[1]][k];
  return typeof e === 'string' ? e : e[m[4] || 'm'];
}
const CL_EN = { acc1s: 'me', acc2s: 'you', acc3sm: 'him (or it, masculine)', acc3sf: 'her (or it, feminine)', acc3sn: 'it', acc1p: 'us', acc2p: 'you (plural)', acc3pm: 'them', acc3pf: 'them', acc3pn: 'them',
  gen1s: 'to me', gen2s: 'to you', gen3sm: 'to him', gen3sf: 'to her', gen3sn: 'to it', gen1p: 'to us', gen2p: 'to you (plural)', gen3pm: 'to them', gen3pf: 'to them', gen3pn: 'to them' };
/* the clitic ids that are wrong for this one: other gender, other number, other case (forms, deduped later) */
function cliticNeighbours(id) {
  const m = /^(acc|gen)([123])([sp])([mfn]?)$/.exec(id); const out = [];
  if (m[2] === '3') {
    ['m', 'f', 'n'].filter(g => g !== m[4]).forEach(g => out.push(m[1] + '3' + m[3] + g));
    out.push(m[1] + '3' + (m[3] === 's' ? 'p' : 's') + m[4]);
  } else {
    out.push(m[1] + m[2] + (m[3] === 's' ? 'p' : 's'));
    out.push(m[1] + (m[2] === '1' ? '2' : '1') + m[3]);
    if (m[3] === 's') out.push(m[1] + '3sm', m[1] + '3sf');
  }
  out.push((m[1] === 'acc' ? 'gen' : 'acc') + m[2] + m[3] + m[4]);
  return out;
}

/* ---- numbers ---------------------------------------------------------------------------------------- */
const NUM = FN.number;
function unit(n, g, c) {
  const e = NUM[String(n)];
  if (e == null) return null;
  if (typeof e === 'string') return e;
  return e[g][CASES[c]];
}
/* the words for n (1 to 999,999) in gender g and case c */
function numWords(n, g, c) {
  if (n >= 2000) {
    const th = Math.floor(n / 1000), rest = n % 1000;
    const head = numWords(th, 'f', c) + ' ' + (c === 'gen' ? 'χιλιάδων' : 'χιλιάδες');
    return rest ? head + ' ' + numWords(rest, g, c) : head;
  }
  if (n >= 1000) { const rest = n - 1000; return rest ? unit(1000, g, c) + ' ' + numWords(rest, g, c) : unit(1000, g, c); }
  if (n >= 100) {
    const h = Math.floor(n / 100) * 100, rest = n % 100;
    if (h === 100) return rest ? 'εκατόν ' + numWords(rest, g, c) : 'εκατό';
    return rest ? unit(h, g, c) + ' ' + numWords(rest, g, c) : unit(h, g, c);
  }
  if (n < 20 || n % 10 === 0) return unit(n, g, c);
  return unit(n - n % 10, g, c) + ' ' + unit(n % 10, g, c);
}
/* other accepted spellings of a number: δυο, επτά, οκτώ, εννέα, μια ... one word swapped at a time */
function numAlts(s) {
  const alt = {};
  ['2', '7', '8', '9', '16', '17', '18', '19'].forEach(k => { alt[NUM[k]] = NUM.alt[k]; });
  Object.assign(alt, { 'μία': ['μια'], 'μίας': ['μιας'],
    'εφτακόσιοι': ['επτακόσιοι'], 'εφτακόσιους': ['επτακόσιους'], 'εφτακόσιες': ['επτακόσιες'], 'εφτακόσια': ['επτακόσια'],
    'οχτακόσιοι': ['οκτακόσιοι'], 'οχτακόσιους': ['οκτακόσιους'], 'οχτακόσιες': ['οκτακόσιες'], 'οχτακόσια': ['οκτακόσια'],
    'επτακοσίων': ['εφτακοσίων'], 'οκτακοσίων': ['οχτακοσίων'],
    'εννιακόσιοι': ['εννεακόσιοι'], 'εννιακόσιους': ['εννεακόσιους'], 'εννιακόσιες': ['εννεακόσιες'], 'εννιακόσια': ['εννεακόσια'], 'εννιακοσίων': ['εννεακοσίων'] });
  const toks = s.split(' '), out = [];
  toks.forEach((t, i) => (alt[t] || []).forEach(x => { const c = toks.slice(); c[i] = x; out.push(c.join(' ')); }));
  return out;
}
const ORD = FN.ordinal;
function ordinal(n, g, c) {
  const l = ORD[String(n)]; if (!l) return null;
  return regularOs(l)[g].sg[CASES[c]];
}

module.exports = { EL, L, VERBS, VB, NOUNS, ADJ, FN, CARDS, BANDS, PERSON, PLABEL, IMP_P, IMP_LABEL, CASES, CNAME, GNAME,
  rng, hash, shuffle, cap, low, gloss, vcell, TLABEL, TTOPIC, verbCard, enclitic, keepsN, beforeVowel, article, art, seArt, SE, indef,
  noun, nform, ngender, regularOs, adjTable, aform, cmpTable, cform, clitic, CL_EN, cliticNeighbours, numWords, numAlts, ordinal, unit };
