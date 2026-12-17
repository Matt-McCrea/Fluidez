#!/usr/bin/env node
/* Áptaista grammar banks into ellinika/data/gaps-<bank>.js (window.EL_BANK), gated.
 *   node tools/el/build-gaps.js            all banks
 *   node tools/el/build-gaps.js --check    gate only, write nothing
 *   node tools/el/build-gaps.js --show opsi 60   print 60 items of a bank (for reading)
 *
 * Frames are authored in tools/el/src/<bank>/*.txt, one per line, fields split by |, # starts a comment.
 * The answer is never typed: it is computed from ellinika/data (verbs.js, nouns.js and EL_ADJ, the function
 * words in words.js) by tools/el/gaps-lib.js. Fields by bank:
 *   rimata      band | tense | verb | person | sentence | English | why?
 *               tense: pres aor impf futC futS subj subjC impC impS perf ppf mpres maor; person 1s 2s 3s 1p 2p 3p
 *               (2s 2p for commands). After θα or να in the sentence the blank holds the bare form.
 *   opsi        band | kind | verb | person | C or S | sentence | English | why?
 *               kind: fut (θα ___), na (να ___), neg (μη(ν) ___), imp (the command), past (imperfect or aorist)
 *   ptoseis     band | mode | noun[/gender] | case number | sentence | English | card? | why?
 *               mode: art (the article only), se (στο, στη...), indef (ένας, μια, ένα), np (article and noun), n (noun alone)
 *   antonymies  band | card | spec | sentence | English | why?
 *               spec: verb form person clitic[+clitic] [δεν|θα|να|μην ...]   form: pres aor impf dep imp impC ger perf
 *                     poss noun case number person        (το όνομά μου)
 *                     str person case                     (για μένα, με αυτόν)
 *   epitheta    band | adjective (cmp: or sup: in front for comparing) | noun[/gender] or -/gender | case number | sentence | English | why?
 *   arithmoi    band | card | n gender case, or ord:n gender case, or month:name, or yr:n (a year after το) | sentence | English | why?
 * Item: { k, q, a, o, x?, c, e, w, b, t, card, v?, p? } as js/el-items.js reads it. */
'use strict';
const fs = require('fs');
const path = require('path');
const G = require('./gaps-lib.js');
const { EL, L } = G;
const ROOT = path.join(__dirname, '..', '..');
const SRC = path.join(__dirname, 'src');
const CHECK = process.argv.includes('--check');
const SHOW = process.argv.indexOf('--show');

let errs = 0, warns = 0;
const bad = (at, m) => { errs++; console.log('ERROR ' + at + ': ' + m); };
const warn = (at, m) => { warns++; if (process.argv.includes('--warn')) console.log('warn ' + at + ': ' + m); };

function frames(bank) {
  const d = path.join(SRC, bank);
  if (!fs.existsSync(d)) return [];
  const out = [];
  fs.readdirSync(d).filter(f => f.endsWith('.txt')).sort().forEach(f => {
    fs.readFileSync(path.join(d, f), 'utf8').split(/\r?\n/).forEach((l, i) => {
      const s = l.trim();
      if (!s || s.charAt(0) === '#') return;
      const c = s.split('|').map(x => x.trim());
      c._at = bank + '/' + f + ':' + (i + 1);
      out.push(c);
    });
  });
  return out;
}
const norm = s => L.unstress(String(s).toLowerCase());
const words = s => String(s).replace(/[.,;:!?«»"()·]/g, ' ').split(/\s+/).filter(Boolean);
/* the word just before the blank, and just after it */
function around(q) {
  const i = q.indexOf('___');
  const b = words(q.slice(0, i)), a = words(q.slice(i + 3));
  return { before: b.length ? b[b.length - 1] : '', after: a.length ? a[0] : '', afterAll: a.map(norm) };
}
/* the particle before the blank, looking past weak pronouns (θα σου ___, να τον ___) */
const WEAKP = new Set(['με', 'σε', 'τον', 'την', 'τη', 'το', 'μας', 'σας', 'τους', 'τις', 'τα', 'μου', 'σου', 'του', 'της', 'σ\'', 'μ\'', 'τ\'']);
function particle(q) {
  const i = q.indexOf('___');
  const b = q.slice(0, i).replace(/[.,;:!?«»"()·]/g, ' ').split(/\s+/).filter(Boolean).map(norm);
  let k = b.length - 1;
  while (k >= 0 && WEAKP.has(b[k])) k--;
  return k >= 0 ? b[k] : '';
}
/* a blank that starts its sentence takes a capital */
function atStart(q) { const i = q.indexOf('___'); return i === 0 || /[.!?;]\s+$/.test(q.slice(0, i)) || /^[«"]$/.test(q.slice(0, i)); }

/* Options: the answer and up to three wrong ones, the candidates in order of preference, none an accepted form. */
function options(a, x, cands, r, want) {
  const not = new Set([a].concat(x || []).map(s => s.toLowerCase()));
  const out = [];
  cands.forEach(c => { if (c && !not.has(c.toLowerCase()) && out.length < (want || 3)) { not.add(c.toLowerCase()); out.push(c); } });
  return G.shuffle([a].concat(out), r);
}

/* ---- Ρήματα -------------------------------------------------------------------------------------------- */
const VNOTE = {
  pres: 'the present: now, or as a habit', aor: 'the simple past: once, finished', impf: 'the past continuous: going on, or a habit',
  futC: 'θα and the present form: going on or repeated', futS: 'θα and the dependent form: once', subj: 'να and the dependent form: once',
  subjC: 'να and the present form: going on or repeated', impC: 'the command from the present stem: keep doing it',
  impS: 'the command from the dependent stem: once', perf: 'έχω and the perfect form: done, by now', ppf: 'είχα and the perfect form: done before then',
  mpres: 'the -μαι present', maor: 'the -μαι simple past (-ηκα)'
};
function rimata(f) {
  const [b, t0, vv, pp, q, e, w] = f;
  const v = G.VB[vv]; if (!v) return bad(f._at, 'verb not in verbs.js: ' + vv);
  const imp = t0 === 'impC' || t0 === 'impS';
  const p = imp ? G.IMP_P[pp] : G.PERSON[pp];
  if (p == null) return bad(f._at, 'bad person ' + pp);
  const before = particle(q);
  const bare = before === 'θα' || before === 'να';
  if (bare && ['futC', 'futS', 'subj', 'subjC'].indexOf(t0) === -1) return bad(f._at, before + ' before the blank, but tense ' + t0);
  const t = t0;
  if (!G.TLABEL[t]) return bad(f._at, 'bad tense ' + t);
  const cellT = bare ? (t0 === 'futC' || t0 === 'subjC' ? 'pres' : 'dep') : t;
  const cell = G.vcell(v, cellT, p);
  if (!cell) return bad(f._at, vv + ' has no ' + t0 + ' for ' + pp);
  const [a, x] = cell;
  const r = G.rng(G.hash(q + vv + t0));
  const c = [];
  const near = imp ? [1 - p] : [[3, 2, 0, 0, 5, 2][p], [1, 0, 5, 0, 1, 3][p], [2, 4, 5, 4, 3, 2][p]];
  if (bare) {
    const other = cellT === 'pres' ? 'dep' : 'pres';
    c.push((G.vcell(v, other, p) || [])[0]);
    near.forEach(q2 => { c.push((G.vcell(v, cellT, q2) || [])[0]); });
    near.forEach(q2 => { c.push((G.vcell(v, other, q2) || [])[0]); });
    [0, 1, 2, 3, 4, 5].forEach(q2 => { c.push((G.vcell(v, cellT, q2) || [])[0]); });
  } else if (imp) {
    c.push((G.vcell(v, t === 'impC' ? 'impS' : 'impC', p) || [])[0], (G.vcell(v, t, 1 - p) || [])[0], (G.vcell(v, 'pres', p ? 4 : 1) || [])[0], (G.vcell(v, 'dep', p ? 4 : 1) || [])[0]);
  } else {
    const others = { pres: ['aor', 'futS'], aor: ['pres', 'futS', 'impf'], impf: ['pres', 'aor', 'futC'], futC: ['pres', 'aor', 'futS'], futS: ['aor', 'pres', 'futC'],
      subj: ['aor', 'pres', 'futS'], subjC: ['pres', 'impf'], perf: ['aor', 'pres', 'ppf'], ppf: ['aor', 'impf', 'perf'], mpres: ['maor', 'pres'], maor: ['mpres', 'aor'] }[t0];
    const sameT = near.map(q2 => (G.vcell(v, cellT, q2) || [])[0]);
    const sameP = others.map(t2 => (G.vcell(v, t2, p) || [])[0]);
    c.push(sameT[0], sameP[0], sameT[1], sameP[1], sameT[2], sameP[2]);
  }
  const cap = atStart(q);
  const C = s => s && cap ? G.cap(s) : s;
  const o = options(C(a), x.map(C), c.map(C), r);
  const tl = (imp ? G.IMP_LABEL[p] : G.PLABEL[p]) + ' · ' + ((v.v === 'είμαι' || v.v === 'έχω') && t0 === 'futC' ? 'future' : G.TLABEL[t0]);
  return { k: 'rimata', q, a: C(a), o, x: x.length ? x.map(C) : undefined, c: G.gloss(v) + ' · ' + tl, e, w: w || (v.v + ' (' + G.gloss(v) + '): ' + VNOTE[t0] + '.'),
    b, t: G.TTOPIC[t0], card: G.verbCard(v, t0), v: v.v, p, _at: f._at };
}

/* ---- Όψη ------------------------------------------------------------------------------------------------ */
const ONOTE = {
  'fut.C': 'θα with the present form: going on, or again and again.', 'fut.S': 'θα with the dependent form: one act, done once.',
  'na.C': 'να with the present form: going on, or again and again.', 'na.S': 'να with the dependent form: one act.',
  'neg.C': 'μην with the present form: never, or not as a habit.', 'neg.S': 'μην with the dependent form: not this one time.',
  'imp.C': 'The command from the present stem: keep doing it, or always.', 'imp.S': 'The command from the dependent stem: once, now.',
  'past.C': 'The past continuous (imperfect): going on, or a habit.', 'past.S': 'The simple past (aorist): once, finished.'
};
function opsi(f) {
  const [b, kind, vv, pp, asp, q, e, w] = f;
  const v = G.VB[vv]; if (!v) return bad(f._at, 'verb not in verbs.js: ' + vv);
  if (asp !== 'C' && asp !== 'S') return bad(f._at, 'aspect must be C or S');
  const imp = kind === 'imp';
  const p = imp ? G.IMP_P[pp] : G.PERSON[pp];
  if (p == null) return bad(f._at, 'bad person ' + pp);
  const before = particle(q);
  const need = { fut: ['θα'], na: ['να', 'μη', 'μην'], neg: ['μη', 'μην'] }[kind];
  if (need && need.indexOf(before) === -1) return bad(f._at, kind + ' needs ' + need.join(' or ') + ' before the blank');
  if (!need && ['θα', 'να', 'μη', 'μην'].indexOf(before) !== -1) return bad(f._at, before + ' before the blank in a ' + kind + ' frame');
  const T = { fut: ['pres', 'dep'], na: ['pres', 'dep'], neg: ['pres', 'dep'], imp: ['impC', 'impS'], past: ['impf', 'aor'] }[kind];
  if (!T) return bad(f._at, 'bad kind ' + kind);
  const mine = asp === 'C' ? T[0] : T[1], other = asp === 'C' ? T[1] : T[0];
  const cell = G.vcell(v, mine, p), oc = G.vcell(v, other, p);
  if (!cell || !oc) return bad(f._at, vv + ' lacks ' + mine + ' or ' + other + ' for ' + pp);
  if (norm(cell[0]) === norm(oc[0])) return bad(f._at, vv + ': both aspects are ' + cell[0]);
  const [a, x] = cell;
  const near = imp ? [1 - p] : [[3, 2, 0, 0, 5, 2][p], [2, 4, 5, 4, 1, 3][p]];
  const c = [oc[0]];
  near.forEach(q2 => { c.push((G.vcell(v, mine, q2) || [])[0], (G.vcell(v, other, q2) || [])[0]); });
  const cap = atStart(q), C = s => s && cap ? G.cap(s) : s;
  const o = options(C(a), x.map(C), c.map(C), G.rng(G.hash(q + vv)));
  return { k: 'opsi', q, a: C(a), o, x: x.length ? x.map(C) : undefined, c: G.gloss(v) + ' · ' + (imp ? G.IMP_LABEL[p] : G.PLABEL[p]) + (kind === 'past' ? ' · past' : ''),
    e, w: w || ONOTE[kind + '.' + asp], b, t: kind, card: 'opsi', v: v.v, p, _at: f._at };
}

/* ---- Άρθρα και πτώσεις -------------------------------------------------------------------------------------- */
function nounArg(s) { const [n, g] = s.split('/'); return { n, g }; }
const PNOTE = {
  nom: 'The nominative: the subject.', acc: 'The accusative: the object, and after a preposition.', gen: 'The genitive: whose, of.',
  voc: 'The vocative: calling someone.'
};
function ptoseis(f) {
  const [b, mode, nn, cn, q, e, card0, w] = f;
  const { n, g: g0 } = nounArg(nn);
  const [c, num] = cn.split(/\s+/);
  if (!(c in G.CASES) || (num !== 'sg' && num !== 'pl')) return bad(f._at, 'bad case or number ' + cn);
  const g = G.ngender(n, g0); if (!g) return bad(f._at, 'noun not in nouns.js: ' + n);
  const nf = G.nform(n, num, c); if (!nf) return bad(f._at, n + ' has no ' + num + ' ' + c);
  const ar = around(q);
  let a, x = [], cands = [], cue;
  const otherG = ['m', 'f', 'n'].filter(z => z !== g), otherN = num === 'sg' ? 'pl' : 'sg';
  const otherC = ['nom', 'acc', 'gen'].filter(z => z !== c && c !== 'voc');
  if (mode === 'art' || mode === 'se' || mode === 'indef') {
    if (mode !== 'indef' && norm(ar.after) !== norm(nf)) return bad(f._at, 'the word after the blank should be ' + nf + ', not ' + ar.after);
    if (mode === 'indef' && ar.afterAll.indexOf(norm(nf)) === -1) return bad(f._at, nf + ' should follow the blank');
    const next = ar.after;
    if (mode === 'art') {
      [a, x] = G.art(g, num, c, next);
      otherG.forEach(z => cands.push(G.art(z, num, c, next)[0]));
      otherC.forEach(z => cands.push(G.art(g, num, z, next)[0]));
      cands.push(G.art(g, otherN, c, next)[0]);
      if (a === 'τον') cands = cands.filter(z => z !== 'το');          // το for τον is heard: not a wrong answer
      cue = 'the';
    } else if (mode === 'se') {
      if (c !== 'acc') return bad(f._at, 'σε takes the accusative');
      [a, x] = G.seArt(g, num, next);
      otherG.forEach(z => cands.push(G.seArt(z, num, next)[0]));
      cands.push(G.seArt(g, otherN, next)[0], G.art(g, num, 'acc', next)[0]);
      if (a === 'στον') cands = cands.filter(z => z !== 'στο');
      cue = 'σε + the';
    } else {
      if (num !== 'sg') return bad(f._at, 'ένας has no plural');
      [a, x] = G.indef(g, c);
      if (a === 'έναν' && !G.keepsN(next)) x.push('ένα');             // ένα μήνα: the ν drops before other consonants
      otherG.forEach(z => cands.push(G.indef(z, c)[0]));
      otherC.forEach(z => cands.push(G.indef(g, z)[0]));
      cue = 'a, an';
    }
  } else if (mode === 'np' || mode === 'n') {
    const withArt = (cc, nm) => { const f2 = G.nform(n, nm, cc); if (!f2) return null; if (mode === 'n' || cc === 'voc') return f2; return G.art(g, nm, cc, f2)[0] + ' ' + f2; };
    a = withArt(c, num);
    if (mode === 'np' && c !== 'voc') { const ax = G.art(g, num, c, nf); x = ax[1].map(y => y + ' ' + nf); }
    if (c === 'voc') {
      cands.push(withArt('nom', num), withArt('acc', num), withArt('voc', otherN), withArt('gen', num));
      const nom = G.nform(n, 'sg', 'nom'), vf = G.nform(n, 'sg', 'voc');
      if (num === 'sg' && /ος$/.test(nom) && /ο$/.test(vf)) cands.unshift(vf.replace(/ο$/, 'ε'));      // Νίκο, not Νίκε: the -ε of φίλε
    }
    else { otherC.forEach(z => cands.push(withArt(z, num))); cands.push(withArt(c, otherN)); otherC.forEach(z => cands.push(withArt(z, otherN))); }
    const t = G.noun(n);
    cue = (t.ind ? n : G.art(g, 'sg', 'nom', n)[0] + ' ' + n) + (num === 'pl' ? ' · plural' : '');
  } else return bad(f._at, 'bad mode ' + mode);
  const cap = atStart(q), C = s => s && cap ? G.cap(s) : s;
  const o = options(C(a), x.map(C), cands.map(C), G.rng(G.hash(q + n + mode)));
  const card = card0 && card0 !== '-' ? card0 : mode === 'art' || mode === 'indef' ? (c === 'gen' ? 'geniki' : 'arthro') : mode === 'se' ? 'aitiatiki'
    : c === 'voc' ? 'klitiki' : c === 'gen' ? 'geniki' : num === 'pl' ? 'plural' : c === 'acc' ? 'aitiatiki' : 'arthro';
  const why = w || (mode === 'se' ? 'σε joins the article: ' + a + ' ' + nf + ' (' + G.GNAME[g] + (num === 'pl' ? ' plural' : '') + ').'
    : mode === 'art' || mode === 'indef' ? G.cap(G.GNAME[g]) + (num === 'pl' ? ' plural' : '') + ', ' + G.CNAME[c] + ': ' + a + ' ' + nf + '.'
    : PNOTE[c] + (num === 'pl' ? ' Plural.' : ''));
  return { k: 'ptoseis', q, a: C(a), o, x: x.length ? x.map(C) : undefined, c: cue, e, w: why, b, t: card, card, _at: f._at };
}

/* ---- Αντωνυμίες -------------------------------------------------------------------------------------------- */
const STRONG = { '1s': ['εγώ', 'εμένα'], '2s': ['εσύ', 'εσένα'], '1p': ['εμείς', 'εμάς'], '2p': ['εσείς', 'εσάς'] };
function strongForm(pid, c) {
  if (STRONG[pid]) return STRONG[pid][c === 'nom' ? 0 : 1];
  const m = /^3([sp])([mfn])$/.exec(pid); if (!m) return null;
  return G.FN.personal_strong['3'][m[2]][m[1] === 's' ? 'sg' : 'pl'][G.CASES[c]];
}
function clForm(id, next) {          // [form, alternatives]: τη or την by the next word
  const f = G.clitic(id); if (!f) return null;
  if (f === 'την') return keepN(next) ? ['την', G.beforeVowel(next) ? [] : ['τη']] : ['τη', ['την']];
  return [f, []];
}
const keepN = G.keepsN;
function antonymies(f) {
  const [b, card, spec, q, e, w] = f;
  if (!G.CARDS[card]) return bad(f._at, 'no card ' + card);
  const s = spec.split(/\s+/);
  let a, x = [], cands = [], cue;
  if (s[0] === 'poss') {
    const [, n0, c, num, pid] = s;
    const n = n0.split('/')[0];
    const nf = G.nform(n, num, c); if (!nf) return bad(f._at, 'no ' + n + ' ' + num + ' ' + c);
    const id = 'gen' + pid;
    const cl = G.clitic(id); if (!cl) return bad(f._at, 'bad person ' + pid);
    a = G.enclitic(nf) + ' ' + cl;
    G.cliticNeighbours(id).filter(z => /^gen/.test(z)).forEach(z => cands.push(G.enclitic(nf) + ' ' + G.clitic(z)));
    cands.push(cl + ' ' + nf);
    cue = n + ' · ' + ({ '1s': 'my', '2s': 'your', '3sm': 'his', '3sf': 'her', '3sn': 'its', '1p': 'our', '2p': 'your (plural or polite)', '3pm': 'their', '3pf': 'their', '3pn': 'their' })[pid];
  } else if (s[0] === 'str') {
    const [, pid, c] = s;
    const sf = strongForm(pid, c); if (!sf) return bad(f._at, 'bad strong pronoun ' + pid);
    const prep = ['για', 'με', 'από', 'σε', 'χωρίς', 'μετά', 'πριν', 'εκτός', 'μαζί', 'σαν'].indexOf(norm(around(q).before)) !== -1;
    a = sf; x = [];
    if (prep && /^ε(μένα|σένα)$/.test(sf)) { a = sf.slice(1); x = [sf]; }
    if (/^αυτήν$/.test(sf)) x.push('αυτή');
    const id = 'acc' + pid.replace(/^3([sp])([mfn])$/, '3$1$2');
    cands.push(G.clitic(id), G.clitic(id.replace('acc', 'gen')), strongForm(pid, c === 'nom' ? 'acc' : 'nom'));
    cue = (c === 'nom' ? { '1s': 'I', '2s': 'you', '1p': 'we', '2p': 'you (plural)', '3sm': 'he', '3sf': 'she', '3sn': 'it', '3pm': 'they', '3pf': 'they', '3pn': 'they' }
      : { '1s': 'me', '2s': 'you', '1p': 'us', '2p': 'you (plural)', '3sm': 'him', '3sf': 'her', '3sn': 'it', '3pm': 'them', '3pf': 'them', '3pn': 'them' })[pid] + ' · strong form';
  } else {
    const [vv, form, pp, cls, ...pre] = s;
    const v = G.VB[vv]; if (!v) return bad(f._at, 'verb not in verbs.js: ' + vv);
    const post = form === 'imp' || form === 'impC' || form === 'ger';
    const p = form === 'imp' || form === 'impC' ? G.IMP_P[pp] : form === 'ger' ? 0 : G.PERSON[pp];
    if (p == null) return bad(f._at, 'bad person ' + pp);
    const cell = G.vcell(v, form === 'imp' ? 'impS' : form, p);
    if (!cell) return bad(f._at, vv + ' has no ' + form + ' for ' + pp);
    const V = cell[0];
    const ids = cls.split('+');
    if (ids.some(z => !G.clitic(z))) return bad(f._at, 'bad clitic ' + cls);
    if (pre.some(z => ['δεν', 'θα', 'να', 'μην', 'μη'].indexOf(z) === -1)) return bad(f._at, 'bad particle in ' + spec);
    if (post && pre.length) return bad(f._at, 'no particle with a command or gerund');
    const first = form === 'perf' ? V.split(' ')[0] : V;
    const build = (idl, order) => {           // order: 'pre' (clitics before the verb) or 'post'
      if (order === 'post') {
        const forms = idl.map(z => G.clitic(z));
        const vw = V.split(' '); vw[vw.length - 1] = G.enclitic(vw[vw.length - 1]);
        return { s: (pre.length ? pre.join(' ') + ' ' : '') + vw.join(' ') + ' ' + forms.join(' '), x: [] };
      }
      const forms = idl.map((z, i) => clForm(z, i + 1 < idl.length ? G.clitic(idl[i + 1]) : first));
      const head = pre.length ? pre.join(' ') + ' ' : '';
      const main = head + forms.map(z => z[0]).join(' ') + ' ' + V;
      const xs = [];
      forms.forEach((z, i) => z[1].forEach(alt => { const fm = forms.map(y => y[0]); fm[i] = alt; xs.push(head + fm.join(' ') + ' ' + V); }));
      return { s: main, x: xs };
    };
    const right = build(ids, post ? 'post' : 'pre');
    a = right.s; x = right.x;
    // wrong: the other place, the other order of two, the wrong pronoun
    cands.push(post ? ids.map(z => G.clitic(z)).join(' ') + ' ' + V : build(ids, 'post').s);
    // after a command, δώσ' το μου is as common as δώσε μου το: the swapped order is accepted, never offered as wrong
    if (ids.length === 2) { const sw = build(ids.slice().reverse(), post ? 'post' : 'pre').s; if (post) x.push(sw); else cands.push(sw); }
    const nb = [];
    ids.forEach((z, i) => G.cliticNeighbours(z).forEach(y => { const l = ids.slice(); l[i] = y; if (l.length === 2 && /^acc/.test(l[0]) && /^acc/.test(l[1])) return; nb.push(build(l, post ? 'post' : 'pre').s); }));
    G.shuffle(nb, G.rng(G.hash(q + 'nb'))).forEach(z => cands.push(z));
    cue = G.gloss(v) + ' · ' + ids.map(z => G.CL_EN[z]).join(' · ');
  }
  const cap = atStart(q), C = z => z && cap ? G.cap(z) : z;
  const o = options(C(a), x.map(C), cands.map(C), G.rng(G.hash(q + spec)));
  return { k: 'antonymies', q, a: C(a), o, x: x.length ? x.map(C) : undefined, c: cue, e, w: w || G.CARDS[card].name.en + '.', b, t: card, card, _at: f._at };
}

/* ---- Επίθετα -------------------------------------------------------------------------------------------- */
function epitheta(f) {
  const [b, aa, nn, cn, q, e, w] = f;
  const m = /^(cmp|sup):(.+)$/.exec(aa), mode = m ? m[1] : 'pos', adj = m ? m[2] : aa;
  if (!G.ADJ[adj]) return bad(f._at, 'adjective not in EL_ADJ: ' + adj);
  const { n, g: g0 } = nounArg(nn);
  const [c, num] = cn.split(/\s+/);
  if (!(c in G.CASES) || (num !== 'sg' && num !== 'pl')) return bad(f._at, 'bad case or number ' + cn);
  const g = n === '-' ? g0 : G.ngender(n, g0);
  if (!g || !G.GNAME[g]) return bad(f._at, 'no gender for ' + nn);
  if (n !== '-') {
    const nf = G.nform(n, num, c); if (!nf) return bad(f._at, n + ' has no ' + num + ' ' + c);
    if (words(q).map(norm).indexOf(norm(nf)) === -1) return bad(f._at, 'the sentence should hold ' + nf);
  }
  const F = mode === 'pos' ? G.aform : G.cform;
  const a = F(adj, g, num, c); if (!a) return bad(f._at, adj + ' has no ' + (mode === 'pos' ? '' : 'comparative ') + g + ' ' + num + ' ' + c);
  const x = mode === 'pos' ? [] : ['πιο ' + G.aform(adj, g, num, c)];
  const otherN = num === 'sg' ? 'pl' : 'sg';
  const cands = [];
  if (mode !== 'pos') cands.push(G.aform(adj, g, num, c));
  ['m', 'f', 'n'].filter(z => z !== g).forEach(z => cands.push(F(adj, z, num, c)));
  ['nom', 'acc', 'gen'].filter(z => z !== c).forEach(z => cands.push(F(adj, g, num, z)));
  cands.push(F(adj, g, otherN, c));
  ['m', 'f', 'n'].filter(z => z !== g).forEach(z => cands.push(F(adj, z, otherN, c)));
  const r = G.rng(G.hash(q + adj));
  const head = cands.slice(0, mode === 'pos' ? 2 : 3), rest = G.shuffle(cands.slice(mode === 'pos' ? 2 : 3), r);
  const cap = atStart(q), C = z => z && cap ? G.cap(z) : z;
  const o = options(C(a), x.map(C), head.concat(rest).map(C), r);
  const agree = (n === '-' ? '' : ' ' + n) + ': ' + G.GNAME[g] + (num === 'pl' ? ' plural' : ' singular') + ', ' + G.CNAME[c];
  const why = w || (mode === 'pos' ? 'It agrees with' + agree + '.' : (mode === 'cmp' ? 'More: ' : 'The most: the article and ') + a + ', or πιο ' + G.aform(adj, g, num, c) + '. It agrees with' + agree + '.');
  return { k: 'epitheta', q, a: C(a), o, x: x.length ? x.map(C) : undefined, c: adj + (mode === 'cmp' ? ' · more' : mode === 'sup' ? ' · the most' : ''), e, w: why,
    b, t: mode === 'pos' ? 'epitheta' : 'sygkrisi', card: mode === 'pos' ? 'epitheta' : 'sygkrisi', _at: f._at };
}

/* ---- Αριθμοί -------------------------------------------------------------------------------------------------- */
const MONTH_SPOKEN = { 'Ιανουάριος': 'Γενάρη', 'Φεβρουάριος': 'Φλεβάρη', 'Μάρτιος': 'Μάρτη', 'Απρίλιος': 'Απρίλη', 'Μάιος': 'Μάη', 'Ιούνιος': 'Ιούνη',
  'Ιούλιος': 'Ιούλη', 'Αύγουστος': null, 'Σεπτέμβριος': 'Σεπτέμβρη', 'Οκτώβριος': 'Οκτώβρη', 'Νοέμβριος': 'Νοέμβρη', 'Δεκέμβριος': 'Δεκέμβρη' };
const MONTH_EN = { 'Ιανουάριος': 'January', 'Φεβρουάριος': 'February', 'Μάρτιος': 'March', 'Απρίλιος': 'April', 'Μάιος': 'May', 'Ιούνιος': 'June',
  'Ιούλιος': 'July', 'Αύγουστος': 'August', 'Σεπτέμβριος': 'September', 'Οκτώβριος': 'October', 'Νοέμβριος': 'November', 'Δεκέμβριος': 'December' };
function arithmoi(f) {
  const [b, card, spec, q, e, w] = f;
  if (!G.CARDS[card]) return bad(f._at, 'no card ' + card);
  const s = spec.split(/\s+/);
  let a, x = [], cands = [], cue, why;
  if (/^month:/.test(s[0])) {
    const mo = s[0].slice(6);
    if (!G.noun(mo) || !(mo in MONTH_EN)) return bad(f._at, 'not a month: ' + mo);
    a = G.nform(mo, 'sg', 'gen');
    if (MONTH_SPOKEN[mo]) x = [MONTH_SPOKEN[mo]];
    cands = [G.nform(mo, 'sg', 'nom'), G.nform(mo, 'sg', 'acc')];
    cue = MONTH_EN[mo];
    why = 'In a date the month is in the genitive: ' + a + (x.length ? ' (in speech also ' + x[0] + ')' : '') + '.';
  } else {
    const ord = /^ord:/.test(s[0]), yr = /^yr:/.test(s[0]);
    const n = parseInt(ord || yr ? s[0].slice(ord ? 4 : 3) : s[0], 10), g = yr ? 'n' : s[1], c = yr ? 'acc' : s[2];
    if (!n || !G.GNAME[g] || !(c in G.CASES)) return bad(f._at, 'bad number spec ' + spec);
    const F = ord ? (gg, cc) => G.ordinal(n, gg, cc) : (gg, cc) => G.numWords(n, gg, cc);
    a = F(g, c); if (!a) return bad(f._at, 'no words for ' + spec);
    x = ord ? [] : G.numAlts(a);
    if (a === 'έναν' && !G.keepsN(around(q).after)) x.push('ένα');    // ένα μήνα, as the indefinite article
    if (!ord && c === 'gen' && /χρονών/.test(q)) { const nn = G.numWords(n, 'n', 'nom'); if (nn !== a) x.push(nn); x = x.concat(G.numAlts(nn)); }
    ['m', 'f', 'n'].filter(z => z !== g).forEach(z => cands.push(F(z, c)));
    ['nom', 'acc', 'gen'].filter(z => z !== c).forEach(z => cands.push(F(g, z)));
    ['m', 'f', 'n'].forEach(z => ['nom', 'acc', 'gen'].forEach(cc => cands.push(F(z, cc))));
    if (!ord && n < 21) cands.push(G.ordinal(n, g, c));
    if (ord) cands.push(G.numWords(n, g, c), G.numWords(n, 'n', 'nom'));
    cue = ord ? n + (n === 1 ? 'st' : n === 2 ? 'nd' : n === 3 ? 'rd' : 'th') : yr ? 'the year ' + n : String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    why = yr ? 'A year is read as a neuter number after το: ' + a + '.' : ord ? 'The first of the month is ordinal: ' + a + '. Every other day is a plain number.' : String(n) + ' with a ' + G.GNAME[g] + ' word' + (c === 'nom' ? '' : ', ' + G.CNAME[c]) + ': ' + a + '.';
  }
  const cap = atStart(q), C = z => z && cap ? G.cap(z) : z;
  const r = G.rng(G.hash(q + spec));
  const o = options(C(a), x.map(C), cands.map(C), r);
  return { k: 'arithmoi', q, a: C(a), o, x: x.length ? x.map(C) : undefined, c: cue, e, w: w || why, b, t: card, card, _at: f._at };
}

/* A weak pronoun right after the blank leans on the answer: a word stressed on its third syllable from the end takes a
 * second tonos (Τηλεφώνησέ μου, του ονόματός σου), by the rule el-text.js checks: μου σου μας σας always, the others when
 * nothing follows them in the clause. */
function lean(it) {
  const i = it.q.indexOf('___'), rest = it.q.slice(i + 3);
  const m = /^[ \t]+([\p{L}]+)/u.exec(rest); if (!m) return;
  const nx = m[1].toLowerCase(), tail = rest.slice(m[0].length);
  if (!(/^(μου|σου|μας|σας)$/.test(nx) || (/^(του|της|τους|το|τα|τον|την|τις)$/.test(nx) && !/^[ \t]*[\p{L}\p{M}]/u.test(tail)))) return;
  const f = s => { const w = s.split(' '); w[w.length - 1] = G.enclitic(w[w.length - 1]); return w.join(' '); };
  it.a = f(it.a); it.o = it.o.map(f); if (it.x) it.x = it.x.map(f);
}

/* ---- the gate ------------------------------------------------------------------------------------------------- */
function gate(it, k) {
  const at = it._at;
  lean(it);
  if (G.BANDS.indexOf(it.b) === -1) return bad(at, 'bad band ' + it.b);
  if (!G.CARDS[it.card]) return bad(at, 'no card ' + it.card);
  if ((it.q.match(/___/g) || []).length !== 1) return bad(at, 'needs exactly one ___');
  if (!it.e) return bad(at, 'no English');
  if (/[–—]|\s-\s/.test(it.e + ' ' + it.w + ' ' + it.c)) return bad(at, 'a dash');
  if (/[a-zA-Z]/.test(it.q)) return bad(at, 'Latin letters in the Greek');
  if (!it.a) return bad(at, 'no answer');
  if (it.o.indexOf(it.a) === -1) return bad(at, 'answer not among the options');
  if (new Set(it.o.map(s => s.toLowerCase())).size !== it.o.length) return bad(at, 'options not distinct: ' + it.o.join(', '));
  if (it.o.length < 3) return bad(at, 'only ' + it.o.length + ' options: ' + it.o.join(', '));
  if (it.o.length < 4) warn(at, 'three options');
  (it.x || []).forEach(z => { if (it.o.map(s => s.toLowerCase()).indexOf(z.toLowerCase()) !== -1) bad(at, 'an accepted form is offered as wrong: ' + z); });
  const full = it.q.replace('___', it.a);
  const af = EL.accentFaults(full);
  if (af.length) return bad(at, 'accent: ' + af.map(z => z.w + ' (' + z.why + ')').join(', ') + ' in ' + full);
  it.o.concat(it.x || []).forEach(z => { const f2 = EL.accentFaults(it.q.replace('___', z)); if (f2.length) bad(at, 'accent with option ' + z + ': ' + f2.map(y => y.w + ' ' + y.why).join()); if (/undefined|null/.test(z)) bad(at, 'broken option ' + z); });
  // the answer must not stand elsewhere in the sentence
  const qw = words(it.q.replace('___', ' ')).map(norm);
  [it.a].concat(it.x || []).forEach(ans => {
    const aw = words(ans).map(norm);
    for (let i = 0; i + aw.length <= qw.length; i++) if (aw.every((z, j) => qw[i + j] === z)) { bad(at, 'the answer ' + ans + ' stands in the sentence'); return; }
  });
  // a particle in the sentence and in the answer too
  const before = particle(it.q), first = norm(words(it.a)[0] || '');
  if (before && before === first && ['θα', 'να', 'δεν', 'μην', 'μη'].indexOf(before) !== -1) bad(at, 'the particle ' + before + ' twice');
  if (words(it.q).length > 16) warn(at, 'long sentence');
  return true;
}

/* ---- build ------------------------------------------------------------------------------------------------------- */
const BANKS = {
  rimata: { fn: rimata, name: 'verb gap sentences' }, opsi: { fn: opsi, name: 'aspect' }, ptoseis: { fn: ptoseis, name: 'articles and cases' },
  antonymies: { fn: antonymies, name: 'pronouns' }, epitheta: { fn: epitheta, name: 'adjectives' }, arithmoi: { fn: arithmoi, name: 'numbers' }
};
const built = {};
Object.keys(BANKS).forEach(k => {
  const seen = new Set();
  built[k] = frames(k).map(f => { try { return BANKS[k].fn(f); } catch (er) { bad(f._at, 'threw ' + er.message); return null; } })
    .filter(Boolean).filter(it => gate(it, k) === true).filter(it => {
      const key = it.q + '|' + it.a + '|' + it.c;
      if (seen.has(key)) { warn(it._at, 'duplicate'); return false; }
      seen.add(key); return true;
    });
});
if (SHOW !== -1) {
  const k = process.argv[SHOW + 1], n = parseInt(process.argv[SHOW + 2] || '60', 10), list = built[k] || [];
  const step = Math.max(1, Math.floor(list.length / n));
  for (let i = 0; i < list.length && i / step < n; i += step) {
    const it = list[i];
    console.log(it.b + ' ' + it.t + ' | ' + it.q.replace('___', '[' + it.a + ']') + ' | ' + it.e + ' | c: ' + it.c + ' | o: ' + it.o.join(', ') + (it.x ? ' | x: ' + it.x.join(', ') : '') + ' | ' + it.w);
  }
  process.exit(0);
}
Object.keys(built).forEach(k => {
  const by = {}; built[k].forEach(it => { by[it.b] = (by[it.b] || 0) + 1; });
  console.log(k + ': ' + built[k].length + '  ' + G.BANDS.map(b => b + ' ' + (by[b] || 0)).join(', '));
});
console.log(warns + ' warnings' + (process.argv.includes('--warn') ? '' : ' (--warn lists them)'));
if (errs) { console.log(errs + ' errors' + (CHECK ? '' : ', nothing written')); process.exit(1); }
if (CHECK) process.exit(0);
Object.keys(built).forEach(k => {
  const rows = built[k].map(it => { const o = {}; ['k', 'q', 'a', 'o', 'x', 'c', 'e', 'w', 'b', 't', 'card', 'v', 'p'].forEach(f => { if (it[f] !== undefined) o[f] = it[f]; }); return o; });
  const file = path.join(ROOT, 'ellinika/data', 'gaps-' + k + '.js');
  if (!rows.length && fs.existsSync(file) && !/none yet/.test(fs.readFileSync(file, 'utf8'))) return;     // never empty a built bank
  fs.writeFileSync(file, '/* Áptaista ' + BANKS[k].name + ' bank: ' + rows.length + ' rows, generated by tools/el/build-gaps.js from tools/el/src/' + k + '/. ' +
    'Rows: { k, q (sentence with ___), a, o (options), x? (also accepted), c (cue), e (English), w (why), b (band), t (topic), card, v?, p? }. Do not edit. */\n' +
    '(window.EL_BANK = window.EL_BANK || []).push.apply(window.EL_BANK, ' + JSON.stringify(rows) + ');\n');
});
