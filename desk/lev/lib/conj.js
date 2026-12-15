/* COPY of tools/lev/conj.js made by tools/lev/sync-desk.js. Edit the original and run it again. */
/* The verb conjugator (docs/levantine/PLAN.md, Checking item 3): rule-based, in Latin, from the past and the b- present of huwwe and the form.
 *   conj({ past: 'katab', pres: 'biktub', form: 'I' })  ->  { past, subj, pres, fut, negPast, negPres, imp, ap, ... }
 *   node tools/lev/conj.js <past> <pres> [form]          prints the table
 * Persons: ana inta inti huwwe hiyye iḥna intu humme. Input and output are in the course's scheme (sh kh gh ʔ ʕ ḥ ṣ ḍ ṭ ẓ ā ī ū ē ō); inside, the
 * digraphs are single letters (š ḵ ḡ) so that a cluster s+h is never read as sh; give them in that form where the verb has an s+h or k+h.
 * Same code in node and in the desk (window.LevConj). What it does not know: the verbal noun (data), irregular verbs (ʔija, akal's imperative kul and
 * the like are in src/verb-fix.json, which the check applies). Amman choices over Wiktionary's Jerusalem tables: we is bi-n- (binrūḥ), never mn- or min-;
 * the 3pl b- present is bi- + stem + u. */
(function (root) {
'use strict';
const PERSONS = ['ana', 'inta', 'inti', 'huwwe', 'hiyye', 'iḥna', 'intu', 'humme'];
const V = 'aiueoāīūēō', isV = c => V.includes(c);
const CC = '[^aiueoāīūēō]', VV = '[aiueoāīūēō]';
const intern = s => String(s).normalize('NFC').toLowerCase().replace(/sh/g, 'š').replace(/kh/g, 'ḵ').replace(/gh/g, 'ḡ').replace(/[\s\-]/g, '').replace(/ʾ/g, 'ʔ');
const outern = s => s.replace(/š/g, 'sh').replace(/ḵ/g, 'kh').replace(/ḡ/g, 'gh');
const lastV = s => { for (let i = s.length - 1; i >= 0; i--) if (isV(s[i])) return i; return -1; };
const setLast = (s, v) => { const i = lastV(s); return s.slice(0, i) + v + s.slice(i + 1); };
const reC = x => new RegExp(x.replace(/C/g, CC).replace(/V/g, VV));

/* the stem of the bare present (what follows bi- in huwwe's b- present) */
function stemOf(pres) {
  let p = intern(pres).replace(/^m?[bm]/, '');
  if (/^y/.test(p)) return p.slice(1);
  if (/^[īūā]/.test(p)) return p;
  if (/^[iuoe]/.test(p) && !/^[iuoe][aiueoāīūēō]/.test(p)) return p.slice(1);
  return p;
}
const startKind = S => isV(S[0]) ? 'v' : (isV(S[1]) ? 'cv' : 'cc');

/* -i and -u on a stem. A final vowel is replaced (ḥki + u = ḥku, nsa + i = nsi). Some stems lose their last vowel first (Wiktionary's Jerusalem tables:
   Forms II, III, Iq, VII, and the glottal verbs akal and akhad: kallim, kallmi; Form VIII also puts an i after its t: ištiḡli); Form I keeps it (btiẓhiri). */
function addSuffix(stem, suf, form, S) {
  const fin = stem[stem.length - 1];
  if (isV(fin)) return 'āīūēō'.includes(fin) ? stem + suf : stem.slice(0, -1) + suf;
  const i = lastV(stem);
  if (i < 1 || i !== stem.length - 2 || 'āīūēō'.includes(stem[i])) return stem + suf;
  const body = stem.slice(0, i) + stem.slice(i + 1);
  if (/(.)\1\1/.test(body)) return stem + suf;                                                                          // sabbib + i: sabbibi, not sabbbi (ʔarriri, ḥallili)
  if (['II', 'III', 'Iq', 'IIq', 'VII'].includes(form) || (form === 'I' && /^ā/.test(S))) return body + suf;
  if (form === 'VIII') return (/[aiueoāīūēō][^aiueoāīūēō]{2}$/.test(body) ? body : body.replace(/(.)(.)$/, 'i$1$2')) + suf;   // qtiriḥ + i: qtirḥi (the vowel is already there), never qtiirḥi
  return stem + suf;
}

/* the past: the stem before -t -ti -na -tu, the hiyye form and the humme form */
function pastStems(P, S, form) {
  const lc = P[P.length - 1], plainV = isV(lc) && !'āīūēō'.includes(lc), shape = P.replace(new RegExp(CC, 'g'), 'C');
  if (plainV) {
    const base = P.slice(0, -1);
    if (lc === 'i' && /^C[aiu]Ci$/.test(shape)) return { pre: base[0] + base.slice(2) + 'ī', f: base + 'yat', p: base + 'yu' };       // nisi: nsīt, nisyat, nisyu
    return { pre: (form === 'I' ? base.replace(/ā/g, 'a') : base) + (lc === 'i' ? 'ī' : 'ē'), f: base + 'at', p: base + 'u' };   // Form I ḥaka: ḥakēt; derived tʕāfa keeps its ā: tʕāfēt                               // ḥaka: ḥakēt, ḥakat, ḥaku
  }
  if (form === 'I' && /^CāC$/.test(shape)) {                                                                                         // hollow: ruḥt, nimt, rāḥat
    const pv = (S.match(/[āīūēō]/) || ['ā'])[0];
    return { pre: P[0] + (pv === 'ū' || pv === 'ō' ? 'u' : 'i') + P[2], f: P + 'at', p: P + 'u' };
  }
  if (/ā[^aiueoāīūēō]$/.test(P)) return { pre: P.replace(/ā(.)$/, 'a$1'), f: P + 'at', p: P + 'u' };                                  // derived hollow: iḵtār, iḵtart
  if (/(.)\1$/.test(P)) return { pre: P + 'ē', f: P + 'at', p: P + 'u' };                                                           // doubled: ḥabbēt, ḥabbat, ḥabbu
  let pre = P, f = P + 'at', p = P + 'u';
  if (form === 'I' && /^C[aiu]C[aiu]C$/.test(shape)) {                                                                              // sound I: katbat, shribt, shirbu
    const c = [], v = []; P.split('').forEach(ch => (isV(ch) ? v : c).push(ch));
    f = c[0] + v[0] + c[1] + c[2] + 'at';
    if (v[0] !== 'a') { pre = c[0] + c[1] + v[1] + c[2]; p = c[0] + v[0] + c[1] + c[2] + 'u'; }
  } else if (form === 'VIII' && /^i.ta.a.$/.test(P)) f = P.slice(0, -2) + P[P.length - 1] + 'at';                                    // ištaḡlat
  return { pre, f, p };
}

function conj(spec) {
  const form = spec.form || 'I';
  const P = intern(spec.past), S = stemOf(spec.pres), kind = startKind(S);
  const out = { past: {}, subj: {}, pres: {}, fut: {}, negPast: {}, negPres: {}, imp: {}, ap: null };
  const st = pastStems(P, S, form), suf = ['t', 't', 'ti', null, null, 'na', 'tu', null];
  const pastForms = { ana: st.pre + 't', inta: st.pre + 't', inti: st.pre + 'ti', huwwe: P, hiyye: st.f, iḥna: st.pre + 'na', intu: st.pre + 'tu', humme: st.p };
  PERSONS.forEach(p => { out.past[p] = outern(pastForms[p]); });
  /* the bare present (the subjunctive): prefix by how the stem starts */
  const pfx = { v: { ana: '', 3: 'y', t: 't', n: 'n' }, cv: { ana: 'a', 3: 'y', t: 't', n: 'n' }, cc: { ana: 'a', 3: 'yi', t: 'ti', n: 'ni' } }[kind];
  const ana = kind === 'v' ? (S[0] === 'ū' ? 'aw' + S.slice(1) : S) : pfx.ana + S;
  const subj = { ana, inta: pfx.t + S, inti: addSuffix(pfx.t + S, 'i', form, S), huwwe: pfx[3] + S, hiyye: pfx.t + S, iḥna: pfx.n + S, intu: addSuffix(pfx.t + S, 'u', form, S), humme: addSuffix(pfx[3] + S, 'u', form, S) };
  /* the b- present: bi- before the prefix, b- before ana, the 3rd persons with the y gone (biktub, byākul, būlad, bīji) */
  const bp = {};
  PERSONS.forEach(p => {
    const x = subj[p];
    if (p === 'ana') bp[p] = 'b' + x;
    else if (p === 'huwwe' || p === 'humme') bp[p] = kind === 'v' ? (/^[īū]/.test(S) ? 'b' + x.slice(1) : 'b' + x) : 'bi' + x.replace(/^yi?/, '');
    else bp[p] = 'bi' + x;
  });
  PERSONS.forEach(p => { out.subj[p] = outern(subj[p]); out.pres[p] = outern(bp[p]); out.fut[p] = 'raḥ ' + outern(subj[p]); out.negPast[p] = 'mā ' + out.past[p]; out.negPres[p] = 'mā ' + out.pres[p]; });
  /* orders: the stem alone when it starts with a consonant and a vowel, i- before a cluster (not before t+consonant of Forms V and VI), kul for akal */
  const impS = kind === 'v' ? (/^ā/.test(S) ? S.slice(1) : S) : kind === 'cv' ? S : (['V', 'VI'].includes(form) && /^t[^aiueoāīūēō]/.test(S) ? S : 'i' + S);
  const impW = (kind === 'v' && /^ū/.test(S) && /^wa/.test(P)) ? 'iw' + S.slice(1) : impS;   // waṣal: iwṣil
  out.imp = { inta: outern(form === 'VIII' && !'āīūēō'.includes(impS[lastV(impS)]) ? setLast(impW, 'i') : impW), inti: outern(addSuffix(impW, 'i', form, '')), intu: outern(addSuffix(impW, 'u', form, '')) };
  out.ap = participle(P, S, form, kind);
  if (spec.cells) Object.keys(spec.cells).forEach(t => { out[t] = Object.assign(out[t] || {}, spec.cells[t]); });   // verb-fix.json: irregular verbs given cell by cell
  return out;
}

/* the active participle, masculine, feminine, plural. Form I from the past, the derived forms from the stem (mkallim, mitʕallim). */
function participle(P, S, form, kind) {
  const NC = '[^aiueoāīūēō]', c = P.replace(new RegExp(VV, 'g'), '');
  let m;
  if (form === 'I') {
    if (/^.ā.$/.test(P)) m = P[0] + 'āyi' + P[2];
    else if (/[aiu]$/.test(P) && c.length === 2) m = c[0] + 'ā' + c[1] + 'i';
    else if (c.length === 3) m = c[0] + 'ā' + c[1] + 'i' + c[2];
  } else if (['II', 'III', 'Iq', 'IIq', 'IV'].includes(form)) m = 'm' + (kind === 'cc' ? (form === 'IV' ? 'u' : 'i') : '') +   // IV: munjiz, mutʔin (the learned participle)
     S.replace(new RegExp('[aeo](' + NC + '*)$'), 'i$1');
  else m = 'mi' + S.replace(new RegExp('[aeo](' + NC + '*)$'), 'i$1');
  if (!m) return null;
  let f, pl;
  if (/[iu]$/.test(m)) { f = m.replace(/[iu]$/, 'iyye'); pl = m.replace(/[iu]$/, 'yīn'); }
  else if (new RegExp('i(' + NC + ')$').test(m) && (/[^yʔ]i.$/.test(m) || /āyi.$/.test(m) || form !== 'I' && /[^aiueoāīūēō]i.$/.test(m)))   /* derived forms: mʕaʔʔbe, mitnaʔʔle, mbayyne too */   /* ʕārif ʕārfe, ṣāyim ṣāyme: the i drops before a vowel ending */ { f = m.replace(new RegExp('i(' + NC + ')$'), '$1e'); pl = m.replace(new RegExp('i(' + NC + ')$'), '$1īn'); if (/(.)\1\1/.test(f)) { f = m + 'e'; pl = m + 'īn'; } }   /* mḥallil: mḥallile, not mḥalllle */
  else { f = m + 'e'; pl = m + 'īn'; }
  return { m: outern(m), f: outern(f), pl: outern(pl) };
}

const API = { conj, PERSONS, stemOf, intern, outern };
if (typeof module !== 'undefined' && module.exports) {
  module.exports = API;
  if (require.main === module) {
    const [past, pres, form] = process.argv.slice(2);
    if (!past || !pres) { console.error('usage: node tools/lev/conj.js <past> <present of huwwe> [form]   e.g. katab biktub I'); process.exit(2); }
    const r = conj({ past, pres, form });
    for (const k of ['past', 'subj', 'pres', 'fut', 'imp']) { console.log(k); for (const p of Object.keys(r[k])) console.log('  ' + p.padEnd(6) + r[k][p]); }
    console.log('ap', JSON.stringify(r.ap));
  }
} else root.LevConj = API;
})(typeof window !== 'undefined' ? window : this);
