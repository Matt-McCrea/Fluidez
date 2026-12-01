/* ============================================================================
 * games-lib.js: the grammar games to B2 (A nó ar, Go gur, Má dá mura, An
 * Ginideach, Á dhéanamh, Déanta agam, Aidiachtaí, An Chopail, Uimhreacha,
 * Treonna, Réamhfhocail, Ceartaigh, Saorbhriathar). Used by build-gaps.js.
 *
 * Sources: tools/ga/src/games/<kind>.txt, one item a line:
 *     band topic | Irish sentence with one [spec] | English | why (optional) | x=accepted;typed (optional)
 * The spec says what the gap is made of; the form is worked out here from BuNaMo
 * (verbs, nouns, adjectives, verbal nouns) or from the hand tables below, never
 * typed by the author. The only typed answers are in ceart (find and fix), where
 * "[wrong>right]" plants a wrong chunk by hand. Lines starting # are comments.
 *
 * Specs by kind (p = me tu se si muid sibh siad saor; t = lait gl caite fhaist coinn gnath):
 *   rel    [a V t p] direct  [ai V t p] indirect  [a- V t p] negative  [le V t p] lena/lenar (le i do de ó faoi trí)
 *   goi    [go V t p]  [go- V t p]  [c gur] [c nach] copula after a reporting verb (next word decides gur/gurb)
 *   ma     [má V] [dá V] [mura V] [nuair V] [sula V] verb after the conjunction; p as 3rd word, t as 4th
 *          [? má V t p] the conjunction itself;  [= V t p] the verb of the other clause
 *   gin    [g N] singular ([g N^] with séimhiú) [gp N] plural [n N] left nominative [N N] an + nominative [l N] first of a definite group
 *   adh    [o V p] do mo / á / dár + VN    [p V m|f|pl] being done
 *   va     [va V] verbal adjective  [ag p] agam ...  [inf V] a + VN after tar éis  [le V] le + VN
 *   aid    [aj A m|f ns|gs|np|gp] [gr A] [ab A] [ba A] [nib A] [abs A]
 *   cop    [c KEY]
 *   uimh   [N n noun (adj)] [P n noun] [Q n noun adj] [O n noun] [C n] [D n month]
 *   treo   [dir mode]   dir up down in out over west east north south home; mode to at from
 *   reamh  [prep] or [prep p]
 *   ceart  [wrong>right] or [L w] [E w] [0L w] [0E w] [h w] [g N] ... planted by rule
 *   saor   [pt V t]  pt - for none
 * Standard: An Caighdeán Oifigiúil 2017; section numbers in docs/irish/research-teaching.md.
 * ========================================================================== */
'use strict';
const fs = require('fs'), path = require('path');
module.exports = function (D) {
  const GA = D.GA, uniq = D.uniq, shuffleSeed = D.shuffleSeed, PREP = D.PREP, PP = D.PREP_PERSONS;
  const BV = require('./build-verbs.js');
  const B = path.join(BV.VENDOR, 'BuNaMo');
  const att = (s, k) => { const m = new RegExp(k + '="([^"]*)"').exec(s); return m ? m[1] : ''; };
  const L = GA.lenite, E = GA.eclipse, vow = w => GA.isVowel(w.charAt(0));
  const Ldt = w => GA.lenite(w, { noDental: true });

  // ---- the database -----------------------------------------------------------
  const VC = {};
  function verb(v) {
    if (VC[v]) return VC[v];
    const bad = [], e = D.byV[v] || BV.entry(v, '', bad);
    if (!e) throw new Error('no verb ' + v);
    return (VC[v] = e);
  }
  function subj(v, p) {
    const x = fs.readFileSync(path.join(B, 'verb', v + '_verb.xml'), 'utf8');
    const m = [...x.matchAll(/<moodForm default="([^"]*)" mood="Subj" person="([^"]*)"/g)];
    const w = (m.find(q => q[2] === (p === 'muid' ? 'Pl1' : p === 'saor' ? 'Auto' : 'Base')) || [])[1];
    return w || null;
  }
  const NC = {}; let NF = null;
  function noun(spec) {
    if (NC[spec]) return NC[spec];
    if (!NF) { NF = {}; fs.readdirSync(B + '/noun').forEach(f => { const m = /^(.+?)_(masc|fem)/.exec(f); if (m) (NF[m[1]] = NF[m[1]] || []).push(f); }); }
    const [w, tag] = spec.replace(/_/g, ' ').split('/'); let fl = NF[w] || NF[w.replace(/ /g, '_')] || [];
    if (tag && /0$/.test(tag)) fl = fl.filter(f => f === w + (tag.charAt(0) === 'f' ? '_fem' : '_masc') + '.xml');
    else if (tag) fl = fl.filter(f => f.indexOf(w + '_' + (tag.charAt(0) === 'f' ? 'fem' : 'masc') + (tag.slice(1) || '')) === 0);
    if (!fl.length) throw new Error('no noun ' + spec);
    const all = fl.map(f => {
      const s = fs.readFileSync(B + '/noun/' + f, 'utf8'), g1 = (t, n) => { const m = [...s.matchAll(new RegExp('<' + t + '\\b[^>]*>', 'g'))][n || 0]; return m ? att(m[0], 'default') : ''; };
      const sg = /<sgNom[^>]*>/.exec(s)[0], pg = /<plGen[^>]*>/.exec(s);
      return { w: att(sg, 'default'), g: att(sg, 'gender') === 'fem' ? 'f' : 'm', gs: g1('sgGen'), np: g1('plNom'), gp: g1('plGen'), st: pg ? att(pg[0], 'strength') : '', ct: g1('count'), f: f };
    });
    const k = n => [n.g, n.gs, n.gp].join('|');
    if (all.some(n => k(n) !== k(all[0]))) throw new Error('noun ' + spec + ' is ambiguous: ' + all.map(n => n.f + ' ' + k(n)).join(', '));
    return (NC[spec] = all[0]);
  }
  const AC = {};
  function adj(a) {
    if (AC[a]) return AC[a];
    const f = fs.readdirSync(B + '/adjective').filter(x => new RegExp('^' + a + '_adj\\d*(_.*)?\\.xml$').test(x))[0];
    if (!f) throw new Error('no adjective ' + a);
    const s = fs.readFileSync(B + '/adjective/' + f, 'utf8'), g = t => { const m = new RegExp('<' + t + '\\b[^>]*>').exec(s); return m ? att(m[0], 'default') : ''; };
    const o = { w: a, gm: g('sgGenMasc'), gf: g('sgGenFem'), pl: g('plNom'), gr: g('graded'), ab: g('abstractNoun') };
    if (GRADED[a]) o.gr = GRADED[a];
    return (AC[a] = o);
  }
  // graded forms by the Caighdeán 4.8, where BuNaMo lists another first
  const GRADED = { maith: 'fearr', olc: 'measa', 'mór': 'mó', beag: 'lú', te: 'teo', fada: 'faide', gearr: 'giorra', furasta: 'fusa', 'tréan': 'tréine', breá: 'breátha' };

  // ---- small helpers ----------------------------------------------------------
  const PRON = { me: 'mé', tu: 'tú', se: 'sé', si: 'sí', muid: 'muid', sibh: 'sibh', siad: 'siad' };
  const OBJ = { me: 'mé', tu: 'tú', se: 'é', si: 'í', muid: 'muid', sibh: 'sibh', siad: 'iad' };
  const TEN = { lait: 'present', gl: 'habitual', gnathlait: 'habitual', caite: 'past', fhaist: 'future', coinn: 'would', gnath: 'used to' };
  const TK = t => t === 'gl' ? 'gnathlait' : t;
  const cap = s => s.replace(/^(d')?(.)/, (m, d, c) => d ? "D'" + c : c.toUpperCase());
  const four = (a, pool, seed, keep, not) => {
    const p = uniq(pool).filter(x => x && x !== a && (not || []).indexOf(x) === -1);
    return [a].concat(p.slice(0, keep || 0), shuffleSeed(p.slice(keep || 0), seed)).slice(0, 4);
  };
  const form = (pt, v, t, p) => { const ve = verb(v); if (!ve.f[TK(t)] || !ve.f[TK(t)][p]) return null; return GA.formAfter(pt, ve, TK(t), p); };
  const pword = (pt, v, t) => GA.particleWord(pt, verb(v), t);
  const syn = (v, t, p) => { const s = verb(v).f[TK(t)] && verb(v).f[TK(t)][p]; if (!s) throw new Error('no ' + t + ' ' + p + ' of ' + v); return !!s[2] || p === 'saor'; };
  const full = (pt, v, t, p) => { const f = form(pt, v, t, p); if (f === null) return null; const w = pword(pt, v, t); return (w ? w + ' ' : '') + f; };
  const isReg = (v, t) => t === 'caite' && !GA.NI_PAST[v];
  const OTHERT = { lait: ['caite', 'fhaist'], gl: ['lait', 'caite'], caite: ['lait', 'fhaist'], fhaist: ['lait', 'coinn'], coinn: ['fhaist', 'caite'], gnath: ['coinn', 'lait'] };
  function cue(v, t, p, neg) {
    const b = [v];
    if (p === 'saor') b.push('saor'); else if (p !== 'se' && p !== 'si' && syn(v, t, p)) b.push(PRON[p]);
    b.push(TEN[t]); if (neg) b.push('not');
    return b.join(', ');
  }
  // the analytic muid the Caighdeán also allows, typed
  // and mholfadh siad, mholadh siad beside mholfaidís, mholaidís
  const ANL = (t, p) => p === 'muid' || p === 'siad' && (t === 'coinn' || t === 'gnath');
  const muidAlt = (mk, v, t, p) => ANL(t, p) ? [mk('se') + ' ' + PRON[p]] : [];

  /* Why lines (all at most 110 characters) say the rule and how it works in THIS item. noShow: the letter
   * that cannot take the mutation, so a learner knows why nothing changed. */
  const noShow = (w, k) => { const m = k === 'urú' ? E : k === 'dt' ? Ldt : L; if (m(w) !== w) return ''; const c = w.charAt(0).toLowerCase(); return vow(w) ? 'a vowel shows none' : k === 'dt' && /^[dts]/i.test(w) ? (/^s/i.test(w) ? 's takes none here' : c + ' takes none here') : /^s/i.test(w) ? 's shows none here' : c + ' shows none'; };
  const nb = t => t ? ' (' + t + ')' : '';
  const fit = list => list.find(z => z.length <= 110) || list[list.length - 1];
  const bare = w => GA.demutate(w);
  /* what happens to the end of a noun in the genitive */
  function ending(nom, gs) {
    if (nom === gs) return 'its ending does not change';
    const cons = w => (/[^aeiouáéíóú]+$/i.exec(w) || [''])[0], cn = cons(nom), cg = cons(gs);
    if (/each$/.test(nom) && /igh$/.test(gs)) return '-each becomes -igh';
    if (/ach$/.test(nom) && /aigh$/.test(gs)) return '-ach becomes -aigh';
    if (/ach$/.test(nom) && /aí$/.test(gs)) return '-ach becomes -aí';
    if (/each$/.test(nom) && /í$/.test(gs) && nom !== 'teach') return '-each becomes -í';
    if (/adh$/.test(nom) && /aidh$/.test(gs)) return '-adh becomes -aidh';
    if (cn && cn === cg && /[ií][^aeiouáéíóú]+$/i.test(gs) && !/[ií][^aeiouáéíóú]+$/i.test(nom)) return 'the ending turns slender';
    if (cn && cn === cg) return 'the ending turns broad';
    if (/(ach|each)$/.test(gs)) return 'it adds ' + (/each$/.test(gs) && !/each$/.test(nom) ? '-each' : '-ach');
    if (/e$/.test(gs) && cn) return 'it adds -e';
    if (/a$/.test(gs) && cn) return 'it ends broad, with -a';
    if (/na(d)?$|nn$|n$/.test(gs) && !cn) return 'it has its own form';
    return 'it has its own form';
  }

  // ---- rel: a nó ar --------------------------------------------------------------
  function dirR(v, t, p) {
    if (v === 'bí' && t === 'lait') return p === 'muid' ? 'atáimid' : p === 'saor' ? 'atáthar' : 'atá';
    const f = form('a', v, t, p); return f === null ? null : 'a ' + f;
  }
  function indR(v, t, p) { const f = form('go', v, t, p); return f === null ? null : (isReg(v, t) ? 'ar ' : 'a ') + f; }
  const negR = (v, t, p) => full('nach', v, t, p);
  const FR = { le: 'lena', i: 'ina', do: 'dá', de: 'dá', 'ó': 'óna', faoi: 'faoina', 'trí': 'trína' };
  function frR(pr, v, t, p) { const f = form('go', v, t, p); return f === null ? null : FR[pr] + (isReg(v, t) ? 'r ' : ' ') + f; }
  function rel(s, ctx) {
    const [k, v, t, p0] = s, p = p0 || 'se', ot = OTHERT[t] || [], auto = p === 'saor' && t === 'caite';
    const PLACE = { 'áit': 'áit', 'fáth': 'fáth', chaoi: 'caoi', 'tslí': 'slí', bealach: 'bealach' }[ctx.prev] || (/ (fáth amháin|chúis ann)\s*$/.test(ctx.before) ? (/fáth/.test(ctx.before) ? 'fáth' : 'cúis') : '');
    let a, pool, w;
    if (k === 'a') { a = dirR(v, t, p); pool = [indR(v, t, p), negR(v, t, p)].concat(ot.map(x => dirR(v, x, p)), ot.map(x => indR(v, x, p))); w = /^atá/.test(a) ? 'Direct relative of tá: atá, one word.' : v === 'abair' || (v === 'faigh' && t === 'caite') ? 'Direct relative: ' + a + ', with no séimhiú.' : /^(luaithe|mhéad)$/.test(ctx.prev) ? 'Direct a, then séimhiú.' : 'The subject or object of the verb is meant: direct a' + (p === 'saor' && t === 'caite' ? '; no séimhiú on the past autonomous.' : /^a d'f/.test(a) ? ", with d' and séimhiú before f." : /^a d'/.test(a) ? ", with d' before a vowel." : vow(a.slice(2)) ? ', and the vowel stays as it is.' : GA.isLenited(a.slice(2)) ? ', then séimhiú.' : ' (its séimhiú does not show here).'); }
    else if (k === 'ai') {
      a = indR(v, t, p);
      // an chaoi, an áit, an tslí, an bealach, an fáth: people also use the direct a there, so it is never a wrong option
      // (nor is Munster's go): the wrong ones there are another tense or the negative
      pool = PLACE ? [negR(v, t, p)].concat(ot.map(x => indR(v, x, p)), ['lait', 'caite', 'fhaist', 'coinn'].map(x => indR(v, x, p)), ot.map(x => negR(v, x, p))) : [dirR(v, t, p), negR(v, t, p)].concat(ot.map(x => indR(v, x, p)), ot.map(x => dirR(v, x, p)));
      const root = verb(v).f[TK(t)][p][0], back = (/(?:^|\s)(aige|aici|acu|air|uirthi|orthu|leis|léi|leo|dó|di|dóibh|uaidh|uaithi|uathu|ann|inti|iontu|chuige|chuici|chucu|as|aisti|astu|faoi|fúithi|fúthu|roimhe|roimpi|rompu|de|díobh)(?=[\s.,?!]|$)/i.exec(ctx.after) || [])[1];
      const whose = (/\s(an?|a) ([a-záéíóú-]+)/i.exec(ctx.after.replace(/^(\s*(mé|tú|sé|sí|muid|sibh|siad))?/, '')) || []);
      const lead = /^(gach|sin)$/.test(ctx.prev) ? 'A here means all that, and takes the indirect form' : PLACE ? 'After ' + PLACE + ' (' + (/^(fáth|cúis)$/.test(PLACE) ? 'for' : 'in') + ' which) the indirect relative' : back && back !== 'a' ? cap(back) + ' points back, so the relative is indirect' : 'Whose (' + 'a' + ' before the noun), so the relative is indirect';
      const tail = isReg(v, t) ? ': ar' + (auto ? ' in the past, no séimhiú on the autonomous.' : ' in the past, and séimhiú' + nb(noShow(root, 'len')) + '.') : t === 'caite' || v === 'bí' && t === 'lait' ? ', with the dependent form: ' + a + '.' : ': a and urú' + nb(noShow(root, 'urú')) + '.';
      w = fit([lead + tail, lead + tail.replace(/ \([^)]*\)\.$/, '.')]);
    }
    else if (k === 'a-') { a = negR(v, t, p); pool = [dirR(v, t, p), indR(v, t, p), negR(v, ot[0], p), negR(v, ot[1], p)]; const rt = verb(v).f[TK(t)][p][0]; w = isReg(v, t) ? 'Who or which not, in the past: nár' + (auto ? ', no séimhiú on the autonomous.' : ' and séimhiú' + nb(noShow(rt, 'len')) + '.') : t === 'caite' || v === 'bí' && t === 'lait' ? 'Who or which not: nach with the dependent form: ' + a + '.' : 'Who or which not, direct or indirect: nach and urú' + nb(noShow(rt, 'urú')) + '.'; }
    else if (FR[k]) { a = frR(k, v, t, p); pool = [dirR(v, t, p), frR(k === 'i' ? 'le' : 'i', v, t, p), frR(k === 'ó' ? 'do' : 'ó', v, t, p), indR(v, t, p)].filter(x => x !== indR(v, t, p)); const rt = verb(v).f[TK(t)][p][0]; w = cap(k) + ' + the relative a is ' + FR[k] + (isReg(v, t) ? '; in the past ' + FR[k] + 'r and séimhiú' + nb(noShow(rt, 'len')) + '.' : t === 'caite' ? ', with the dependent form: ' + a + '.' : ', then urú' + nb(noShow(rt, 'urú')) + '.'); }
    else throw new Error('rel spec ' + k);
    const c = (FR[k] ? k + ' + a, ' : '') + cue(v, t, p, k === 'a-');
    const x = muidAlt(q => k === 'a' ? dirR(v, t, q) : k === 'ai' ? indR(v, t, q) : k === 'a-' ? negR(v, t, q) : frR(k, v, t, q), v, t, p);
    // an áit ina raibh mé, an chaoi ina gcanann sí: as good as a raibh, a gcanann
    if (k === 'ai' && ctx.prev2 === 'an' && PLACE && !/^(fáth|cúis)$/.test(PLACE)) x.push(frR('i', v, t, p));
    if (k === 'ai' && PLACE && !/^(fáth|cúis)$/.test(PLACE)) x.push(dirR(v, t, p));   // the direct a, in common use: accepted typed
    return { a, pool, w, c, x, keep: 2 };
  }

  // ---- goi: go, gur, nach, nár ----------------------------------------------------
  function goi(s, ctx) {
    const [k, v, t, p0] = s, p = p0 || 'se';
    if (k === 'c') return cop(s, ctx);
    const neg = k === 'go-', ot = OTHERT[t] || [];
    const pos = full('go', v, t, p), ng = full('nach', v, t, p), ind = form('', v, t, p);
    const a = neg ? ng : pos;
    const pool = [neg ? pos : ng, ind, full(neg ? 'nach' : 'go', v, ot[0], p), full(neg ? 'nach' : 'go', v, ot[1], p)];
    const pw = a.split(' ')[0], auto = p === 'saor' && isReg(v, t);
    const rt = verb(v).f[TK(t)][p][0], dep = GA.NI_PAST[v] && t === 'caite' || v === 'bí' && t === 'lait';
    const w = isReg(v, t) ? (neg ? 'That not, in the past: nár' : 'That, in the past: gur') + (auto ? ', no séimhiú on the autonomous.' : ' and séimhiú' + nb(noShow(rt, 'len')) + (noShow(rt, 'len') ? '.' : '. Only bí, feic, déan, faigh, téigh, abair keep ' + (neg ? 'nach' : 'go') + '.'))
      : (neg ? 'That not: nach' : 'That: go') + ' and urú' + (dep ? (t === 'caite' ? ', even in the past: ' + cap(v) + ' has a dependent form, ' : ' on the dependent form of tá: ') + a + '.' : nb(noShow(rt, 'urú')) + ', with the verb in the ' + ({ lait: 'present', gl: 'habitual', fhaist: 'future', coinn: 'conditional (said earlier about later)', gnath: 'past habitual', caite: 'past' }[t]) + '.');
    return { a, pool, w, c: cue(v, t, p, neg), x: muidAlt(q => full(neg ? 'nach' : 'go', v, t, q), v, t, p), keep: 2 };
  }

  // ---- ma: má, dá, mura ------------------------------------------------------------
  const CONJ = { 'má': 'má', 'dá': 'dá', 'mura': 'go', 'nuair': 'a', 'sula': 'go' };
  function conjForm(k, v, t, p) {
    if (k === 'mura' || k === 'sula') { const f = form('go', v, t, p); return f === null ? null : f; }
    return form(CONJ[k], v, t, p);
  }
  const conjWord = (k, v, t) => k === 'nuair' ? 'nuair a' : (k === 'mura' || k === 'sula') && isReg(v, t) ? k + 'r' : k;
  function ma(s) {
    let k = s[0];
    if (k === '=') {
      const [, v, t, p0] = s, p = p0 || 'se', ot = ['fhaist', 'coinn', 'lait', 'caite', 'gnath'].filter(x => x !== t);
      const a = form('', v, t, p), sy = syn(v, t, p);
      const pool = ot.map(x => form('', v, x, p)).filter(Boolean);
      const w = t === 'coinn' ? 'Dá or mura with would: an unreal condition, and both halves are conditional: ' + a + '.' : 'A real condition (má, mura): what follows from it is ' + (t === 'fhaist' ? 'in the future: ' : 'in the present: ') + a + '.';
      return { a, pool, w, c: sy ? v + ', ' + (p === 'saor' ? 'saor' : PRON[p]) : v, x: ANL(t, p) ? [form('', v, t, 'se') + ' ' + PRON[p]] : [], keep: 2 };
    }
    if (k === '?') {
      const [, k2, v, t, p0] = s, p = p0 || 'se', vf = conjForm(k2, v, t, p), a = conjWord(k2, v, t);
      const pool = { 'má': ['dá', 'mura', 'sula', 'go'], 'dá': ['má', 'mura', 'go', 'nuair a'], 'mura': ['má', 'dá', 'nuair a', 'sula'], 'nuair': ['má', 'mura', 'dá', 'sula'], 'sula': ['dá', 'má', 'mura', 'nuair a'] }[k2].map(x => x === 'mura' && isReg(v, t) ? 'murar' : x === 'sula' && isReg(v, t) ? 'sular' : x);
      const en = { 'má': 'if', 'dá': 'if', mura: 'if not', nuair: 'when', sula: 'before' }[k2];
      const w = { 'má': 'A real condition, with the present or past: má and séimhiú.', 'dá': 'An unreal condition, with the conditional: dá and urú.', mura: 'If not: mura and urú' + (isReg(v, t) ? ' (in the past murar and séimhiú).' : '.'), nuair: 'When: nuair a and séimhiú.', sula: 'Before: sula and urú' + (isReg(v, t) ? ' (in the past sular and séimhiú).' : '.') }[k2];
      return { a, pool, w, c: en, tail: vf, x: [], keep: 3 };
    }
    const [, v, p0, t0] = s, p = p0 || 'se', t = t0 || (k === 'dá' ? 'coinn' : k === 'nuair' ? 'fhaist' : 'lait');
    const a = conjForm(k, v, t, p); if (!a) throw new Error('no form ' + s.join(' '));
    const pool = [], add = f => { if (f) pool.push(f); };
    if (k === 'má') { add(form('', v, 'fhaist', p)); add(form('dá', v, 'coinn', p)); add(form('go', v, t === 'caite' ? 'caite' : 'lait', p)); add(form('', v, 'coinn', p)); add(form('go', v, 'fhaist', p)); }
    else if (k === 'dá') { add(form('', v, 'coinn', p)); add(form('go', v, 'lait', p)); add(form('', v, 'fhaist', p)); add(form('go', v, 'fhaist', p)); add(form('', v, 'lait', p)); }
    else if (k === 'mura') { add(form('', v, t, p)); add(t === 'coinn' ? form('go', v, 'lait', p) : form('dá', v, 'coinn', p)); add(form('', v, 'fhaist', p)); add(form('a', v, t, p)); add(t === 'caite' ? form('', v, 'lait', p) : form('', v, 'coinn', p)); }
    else if (k === 'nuair') { add(t === 'fhaist' ? form('a', v, 'lait', p) : form('go', v, t, p)); add(form('go', v, t, p)); add(form('', v, t, p)); add(form('a', v, 'coinn', p)); add(form('', v, 'lait', p)); }
    else { add(form('', v, t, p)); add(t === 'caite' ? form('', v, 'lait', p) : form('a', v, 'lait', p)); add(form('', v, 'coinn', p)); add(form('', v, 'lait', p)); add(form('', v, 'caite', p)); }
    // a last resort for verbs whose first letter never changes
    if (uniq(pool.filter(z => z && z !== a)).length < 3 + 2) { const ve = verb(v); pool.push(form('', v, 'coinn', p), ve.vn, ve.va); }
    const x = [];
    if (k === 'dá') { const f = form('dá', v, 'gnath', p); if (f) x.push(f); }   // the past subjunctive
    if (ANL(t, p)) x.push(conjForm(k, v, t, 'se') + ' ' + PRON[p]);
    // after mura and sula the present, the future and the subjunctive are all good Irish (Caighdeán 5.1.5): accepted typed, not offered
    const alsoGood = [], withP = (f, isSyn) => syn(v, t, p) && !isSyn && PRON[p] ? f + ' ' + PRON[p] : f;
    if ((k === 'mura' || k === 'sula') && t !== 'caite' && t !== 'coinn') { ['lait', 'fhaist'].forEach(t2 => { const f = form('go', v, t2, p); if (f && f !== a) { x.push(withP(f, syn(v, t2, p))); alsoGood.push(f); } }); const sj = subj(v, p); if (sj) { x.push(withP(E(sj), p !== 'me')); alsoGood.push(E(sj)); } if (k === 'mura' && v === 'bí') { x.push('mbíonn'); alsoGood.push('mbíonn'); } }
    if (k === 'má' && v === 'bí' && t === 'lait') x.push('bhíonn');
    if (k === 'má' && v === 'bí' && t === 'gl') x.push('tá');
    const lenNote = p === 'saor' ? '; no séimhiú on the past autonomous.' : ' and séimhiú.';
    const w = { 'má': t === 'caite' ? 'Má and the past: séimhiú, the form a statement has.' : 'Má takes the present, even about the future, with séimhiú (not tá, deir or fuair).', 'dá': 'Dá (if, unreal): the conditional, and urú' + nb(noShow(verb(v).f[TK(t)][p][0], 'urú')) + '.', mura: t === 'caite' ? 'If not, in the past: ' + (isReg(v, t) ? 'murar' + lenNote : 'mura and the dependent form: ' + a + '.') : t === 'coinn' ? 'If not, with would: mura, the conditional, and urú' + nb(noShow(verb(v).f[TK(t)][p][0], 'urú')) + '.' : 'If not: mura and urú' + nb(noShow(verb(v).f[TK(t)][p][0], 'urú')) + ', present even about the future.', nuair: t === 'fhaist' ? 'Nuair a about the future takes the future (not the present).' : 'Nuair a takes the direct form' + (p === 'saor' && t === 'caite' ? '; no séimhiú on the past autonomous.' : ', with séimhiú.'), sula: t === 'caite' ? 'Before something happened: ' + (isReg(v, t) ? 'sular' + lenNote : 'sula and the dependent form: ' + a + '.') : 'Before something to come: sula and urú' + nb(noShow(verb(v).f[TK(t)][p][0], 'urú')) + '.' }[k];
    const sy = syn(v, t, p);
    return { a, pool, w, c: sy ? v + ', ' + (p === 'saor' ? 'saor' : PRON[p]) : v, pre: conjWord(k, v, t), x: x.filter(z => z !== a), not: alsoGood, keep: 2 };
  }

  // ---- gin: the genitive -------------------------------------------------------------
  const sm = w => /^s[aeiouáéíóúlnr]/i.test(w);
  const gsArt = n => n.g === 'm' ? (/^s/i.test(n.gs) ? GA.tsPrefix(n.gs) : Ldt(n.gs)) : GA.hPrefix(n.gs);
  const GPREP = ['i rith', 'tar éis', 'ar feadh', 'os comhair', 'timpeall', 'in aghaidh', 'ar son', 'le linn', 'i ndiaidh', 'i lár', 'ar fud', 'i dtreo', 'in aice', 'trasna', 'le haghaidh', 'ar chúl', 'ar imeall', 'cois', 'de bharr', 'i gcoinne', 'i láthair', 'faoi bhráid', 'de réir', 'thar ceann', 'i mbun', 'i dtaobh', 'i gcaitheamh', 'i measc', 'go ceann', 'i gceann', 'chun', 'i gcomhair', 'i bhfochair'];
  const GQTY = /(?:^| )(go leor|a lán|níos mó|mórán|an iomarca|dóthain|easpa|beagán|braon|neart|tuilleadh|líon mór|cuid|roinnt|píosa|buidéal|cupán|gloine|mála|punt|cileagram|chileagram|bosca|slisín|méid|líon)$/i;
  /* the reason for the genitive, then what it does to this noun */
  function governor(before) {
    const b = before.trim().replace(/ (an|na)$/i, ''), low = ' ' + b.toLowerCase();
    const pr = GPREP.find(p => low.slice(-p.length - 1) === ' ' + p);
    if (pr) return { t: 'prep', w: pr };
    const vn = /(?:^| )ag ([^ ]+)$/i.exec(b);
    if (vn && !/^(bun|barr|geata|deireadh|tús|doras|teacht)$/i.test(vn[1])) return { t: 'vn', w: 'ag ' + vn[1] };
    const q = GQTY.exec(b);
    if (q) return { t: 'qty', w: q[1].toLowerCase() };
    return { t: 'of', w: b.split(' ').pop().toLowerCase() };
  }
  function genWhy(o) {
    const G = governor(o.before), art = o.art, e = ending(o.nom, o.gs);
    const gen = art === 'an' ? 'masculine' : art === 'na' ? 'feminine' : '';
    const lead = G.t === 'prep' ? cap(G.w) + ' takes the genitive' : G.t === 'vn' ? 'Object of ' + G.w + ': genitive' : o.len ? 'After a feminine noun (' + bare(G.w) + ') with no article: séimhiú' + nb(noShow(o.gs, 'len')) : G.t === 'qty' ? 'After ' + G.w + ', how much of it: genitive' : gen ? 'Of the' : 'The second noun says what kind of ' + bare(G.w) + ': genitive';
    const mu = art === 'an' ? (/^s[aeiouáéíóúlnr]/i.test(o.gs) ? 'an puts t on the s' : noShow(o.gs, 'dt') ? 'an, but ' + noShow(o.gs, 'dt').replace('none', 'no séimhiú') : 'séimhiú after an') : art === 'na' ? (vow(o.gs) ? 'na, and h on the vowel' : 'na, no séimhiú') : '';
    const tail = e === 'it has its own form' ? o.nom + ' has its own form' : e, end = ': ' + (gen ? art + ' ' : '') + o.a + '.';
    const G1 = mu ? (G.t === 'of' ? ', ' + gen + ': ' : '. ' + cap(gen) + ': ') + mu : '';
    return fit([lead + G1 + '; ' + tail + end, lead + (mu ? ', ' + gen + ': ' + mu.split(',')[0] : '') + '; ' + tail + '.', lead + '; ' + tail + end]);
  }
  function gin(s, ctx) {
    const k = s[0], n = noun(s[1]), art = ctx.prev;
    if (k === 'g') {
      let a, pool;
      if (art === 'an') { if (n.g !== 'm') throw new Error('an + feminine ' + n.w); a = gsArt(n); pool = [n.gs, n.w, L(n.w), /^s/i.test(n.w) ? GA.tsPrefix(n.w) : Ldt(n.w), L(n.gs), vow(n.w) ? GA.tPrefix(n.w) : '', E(n.gs), E(n.w), n.np]; }
      else if (art === 'na') { if (n.g !== 'f') throw new Error('na + masculine ' + n.w); a = gsArt(n); pool = [n.w, n.gs, L(n.gs), L(n.w), GA.hPrefix(n.w), E(n.gs), GA.tsPrefix(n.gs), E(n.w)].filter(x => x !== GA.hPrefix(n.np) && !(n.st === 'weak' && x === E(n.gp)) && x !== E(n.gp)); }
      else { a = n.gs; pool = [n.w, L(n.gs), L(n.w), E(n.gs), vow(n.gs) ? GA.tPrefix(n.w) : '', GA.hPrefix(n.gs), E(n.w), n.np === n.gp ? '' : '']; if (ctx.len) { a = L(n.gs); pool = [n.gs, n.w, L(n.w), E(n.gs)]; } }
      const w = genWhy({ before: ctx.before, art, g: n.g, nom: n.w, gs: n.gs, a, len: ctx.len });
      return { a, pool, w, c: s[1].split('/')[0].replace(/_/g, ' '), keep: 1, min: 2 };
    }
    if (k === 'gp') {
      const g = n.gp;
      const a = art === 'na' ? E(g) : g;
      const pool = art === 'na' ? [GA.hPrefix(n.np), n.np, E(n.np), g, n.g === 'f' ? '' : n.gs, L(g), E(n.gs)].filter(x => x !== E(g)) : [n.np, n.gs, n.w, L(g), E(g)].filter(x => x !== g);
      const same = n.np === g;
      const w = art === 'na' ? 'Of the, plural: na and urú' + nb(noShow(g, 'urú')) + '. ' + (n.st === 'weak' ? cap(n.np) + ' is a weak plural and goes back to ' + g + (noShow(g, 'urú') ? '.' : ': na ' + a + '.') : n.np.length > 11 ? cap(n.np) + ' is strong and keeps its form.' : 'The plural ' + n.np + ' is strong and keeps its form: na ' + a + '.')
        : 'After ' + governor(ctx.before).w + ', several: genitive plural. ' + (same ? cap(n.np) + ' is strong and keeps its form.' : cap(n.np) + ' is weak and goes back to ' + g + '.');
      return { a, pool, w, c: s[1].split('/')[0].replace(/_/g, ' ') + ', plural', keep: 2, min: 2 };
    }
    if (k === 'n') {
      const a = n.w, G = governor(ctx.before), next = (/^\s*((?:ar bith|den sórt sin)|[^\s.,?!]+)/.exec(ctx.after) || [])[1] || '';
      const gv = G.t === 'prep' ? G.w : G.t === 'vn' ? G.w : G.t === 'qty' ? G.w : G.w;
      const auto = fit(['No article, and ' + next + ' describes it: the noun stays as it is after ' + gv + ' (' + n.w + ', not ' + n.gs + ').', 'No article, and ' + next + ' describes it: the noun stays as it is after ' + gv + '.']);
      return { a, pool: [n.gs, L(n.gs), L(n.w), E(n.w)], w: ctx.why || auto, c: s[1].split('/')[0].replace(/_/g, ' ') + (n.gs === n.np ? ', one' : ''), keep: 1, min: 2 };
    }
    if (k === 'N') {
      const nom = 'an ' + (n.g === 'm' ? (vow(n.w) ? GA.tPrefix(n.w) : n.w) : /^s/i.test(n.w) ? GA.tsPrefix(n.w) : Ldt(n.w));
      return { a: nom, pool: [(n.g === 'm' ? 'an ' : 'na ') + gsArt(n), n.w, (n.g === 'm' ? 'an ' : 'na ') + n.w, n.gs], w: fit(['The noun belongs to ' + ((/^\s*(a [^\s.,?!]+)/.exec(ctx.after) || [])[1] || 'a + verbal noun') + ', the verbal noun after it, so it is not genitive: ' + nom + '.']), c: 'the ' + s[1].split('/')[0].replace(/_/g, ' '), keep: 2, min: 3 };
    }
    if (k === 'l') {
      const a = L(n.w); if (a === n.w) throw new Error('cannot lenite ' + n.w);
      return { a, pool: [n.w, L(n.gs), n.gs, E(n.w)], w: fit(['Of two nouns only the last is genitive. ' + cap(n.w) + ' keeps its form, with séimhiú as the group is definite: ' + a + '.', 'Only the last noun is genitive. ' + cap(n.w) + ' keeps its form, with séimhiú as the group is definite.', 'Only the last noun is genitive; the first keeps its form, with séimhiú as the group is definite.']), c: s[1].split('/')[0].replace(/_/g, ' '), keep: 2, min: 3 };
    }
    throw new Error('gin spec ' + k);
  }

  // ---- adh: á dhéanamh ------------------------------------------------------------------
  function objVN(vn, p) {
    const f = /^f[aeiouáéíóú]/i.test(vn), dv = vow(vn);
    switch (p) {
      case 'me': return dv ? "do m'" + vn : f ? "do m'" + L(vn) : 'do mo ' + L(vn);
      case 'tu': return dv ? "do d'" + vn : f ? "do d'" + L(vn) : 'do do ' + L(vn);
      case 'se': return 'á ' + L(vn);
      case 'si': return 'á ' + GA.hPrefix(vn);
      case 'muid': return 'dár ' + E(vn);
      case 'sibh': return 'do bhur ' + E(vn);
      case 'siad': return 'á ' + E(vn);
    }
  }
  function adh(s, ctx) {
    const [k, v, p0, who] = s, vn = verb(v).vn; let p = p0;
    if (k === 'p') p = { m: 'se', f: 'si', pl: 'siad' }[p0];
    const a = objVN(vn, p);
    const pool = [objVN(vn, 'se'), objVN(vn, 'si'), objVN(vn, 'siad'), 'ag ' + vn].concat(p === 'me' ? [objVN(vn, 'tu')] : p === 'tu' ? [objVN(vn, 'me')] : p === 'muid' ? [objVN(vn, 'sibh')] : p === 'sibh' ? [objVN(vn, 'muid')] : [objVN(vn, 'me'), objVN(vn, 'muid')]);
    const how = { me: 'do mo + séimhiú: me', tu: 'do do + séimhiú: you', se: 'á + séimhiú: him or it (masculine)', si: 'á, h before a vowel: her or it (feminine)', muid: 'dár + urú: us', sibh: 'do bhur + urú: you (plural)', siad: 'á + urú: them' }[p];
    const ns = noShow(vn, p === 'siad' || p === 'muid' || p === 'sibh' ? 'urú' : 'len');
    const subj0 = (/(?:^|\s)(?:an t-|an|na|mo|a|gach)\s*([^\s,.?!]+)(?:\s+[^\s]+)?\s*$/i.exec(ctx.before) || [])[1];
    // the thing that á stands for: the last noun before the gap of the right gender
    let it = '';
    if (k !== 'p' && (p === 'se' || p === 'si')) {
      const tk = ctx.before.replace(/[.,;:!?]/g, ' ').replace(/\bt-/g, '').split(/\s+/).filter(Boolean);
      for (let i = 0; i < tk.length && !it; i++) {
        if (!/^(an|a|mo|do|seo|sin|is|tá|bhí|cá|sé|faoin)$/i.test(tk[i - 1] || '') || /^cruinniú$/.test(tk[i])) continue;
        for (const w0 of [tk[i], bare(tk[i]), bare(tk[i].toLowerCase()), bare(bare(tk[i]).replace(/^sean(?=ch)/, ''))]) { try { const n = noun(w0); if (n.g === (p === 'se' ? 'm' : 'f') && !it && !/^(é|í|tú|mé|deas|maith|breá|ar|ag|le|sé|sí|siad|sibh|daid|mam|an|a|mór|fada)$/i.test(w0)) it = n.w; } catch (err) {} }
      }
    }
    const w = k === 'p' ? (p === 'siad' ? 'Being done: á for several things, with urú' + nb(ns) + ': ' + a + '.' : 'Being done: á for a ' + (p === 'se' ? 'masculine noun, with séimhiú' + nb(ns) : 'feminine noun: no séimhiú' + (vow(vn) ? ', h on the vowel' : '')) + ': ' + a + '.')
      : cap(p === 'si' ? (vow(vn) ? 'á and h on the vowel: ' : 'á and no change: ') + (who === 'h' ? 'her' : it ? it + ' is feminine' : 'her, or a feminine it') : p === 'se' ? 'á and séimhiú' + nb(ns) + ': ' + (who === 'h' ? 'him' : it ? it + ' is masculine' : 'him, or a masculine it') : how.replace(/:/, nb(ns) + ':')) + '. Never ag ' + vn + ' ' + OBJ[p] + '.';
    const rest = ['me', 'muid'].indexOf(p) === -1 ? 3 : 2;
    return { a, pool: p === 'me' || p === 'tu' || p === 'muid' || p === 'sibh' ? [pool[4], 'ag ' + vn, objVN(vn, p === 'me' || p === 'tu' ? 'se' : 'siad'), objVN(vn, 'si')] : pool, w, c: k === 'p' ? v : v + ', ' + (/^B/.test(ctx.b) && /^(se|si|siad)$/.test(p) ? (p === 'siad' ? 'them' : who === 'h' ? (p === 'se' ? 'him' : 'her') : 'it') : OBJ[p]), keep: rest };
  }

  // ---- va: déanta agam -------------------------------------------------------------------
  function va(s) {
    const [k, v] = s;
    if (k === 'ag') { const i = PP.indexOf(v), a = PREP.ag[i]; return { a, pool: [PREP.le[i], PREP.ar[i], PREP.do[i], PREP.ag[(i + 2) % 7]], w: 'Who has done it goes with ag: ' + PRON[v] + ' becomes ' + a + ' (at ' + OEN[v] + ').', c: PRON[v] + ', who has done it', keep: 2 }; }
    const ve = verb(v);
    if (k === 'va') return { a: ve.va, pool: [ve.vn, form('', v, 'caite', 'se'), form('', v, 'fhaist', 'se'), form('', v, 'lait', 'se'), L(ve.vn)], w: 'A state, the thing is done: the verbal adjective of ' + v + ' is ' + ve.va + (ve.vn !== ve.va ? ' (' + ve.vn + ' is the doing)' : '') + '.', c: v, keep: 1 };
    if (k === 'inf') return { a: 'a ' + L(ve.vn), pool: ['ag ' + ve.vn, ve.va, 'le ' + GA.hPrefix(ve.vn), 'á ' + L(ve.vn), form('', v, 'caite', 'se')], w: 'Have just done, tar éis: the object first, then a and the verbal noun, with séimhiú' + nb(noShow(ve.vn, 'len')) + '.', c: v, keep: 2 };
    if (k === 'le') return { a: 'le ' + GA.hPrefix(ve.vn), pool: ['a ' + L(ve.vn), 'ag ' + ve.vn, ve.va, 'le ' + L(ve.vn), 'á ' + L(ve.vn)], w: 'Still to be done: le and the verbal noun, ' + (vow(ve.vn) ? 'with h on the vowel: ' : 'with no séimhiú: ') + 'le ' + GA.hPrefix(ve.vn) + '.', c: 'le, ' + v, keep: 2 };
    throw new Error('va spec ' + k);
  }

  // ---- aid: adjectives -----------------------------------------------------------------------
  function aid(s, ctx) {
    const [k, a0, g, cs] = s, A = adj(a0);
    if (k === 'aj') {
      const prev = ctx.prevRaw || '', slender = /[eiéí][^aeiouáéíóú]+$/i.test(prev);
      let a, w;
      if (cs === 'ns') { a = g === 'f' ? L(A.w) : A.w; const N = cap(bare(prev)); w = g === 'f' ? N + ' is feminine: séimhiú on the adjective' + (a === A.w ? ', but ' + noShow(a, 'len') + '.' : ': ' + a + '.') : N + ' is masculine: the adjective after it does not change.'; }
      else if (cs === 'np') { a = slender ? L(A.pl) : A.pl; const N = cap(prev); w = slender ? N + ' is plural and ends in a slender consonant: the plural adjective, with séimhiú' + nb(noShow(A.pl, 'len')) + '.' : N + ' is plural and ends in a ' + (/[aeiouáéíóú]$/i.test(prev) ? 'vowel' : 'broad consonant') + ': the plural adjective, no séimhiú.'; }
      else if (cs === 'gs') { a = g === 'f' ? A.gf : L(A.gm); w = g === 'f' ? (A.gf === A.w ? cap((/^(an|na)$/.test(ctx.prev2) ? ctx.prev2 + ' ' : '') + prev) + ' is a feminine genitive: no séimhiú, and an adjective that ends in a vowel stays as it is.' : cap((/^(an|na)$/.test(ctx.prev2) ? ctx.prev2 + ' ' : '') + prev) + ' is a feminine genitive: ' + A.w + ' becomes ' + A.gf + ', no séimhiú.') : cap((/^(an|na)$/.test(ctx.prev2) ? ctx.prev2 + ' ' : '') + prev) + ' is a masculine genitive: ' + (A.gm === A.w ? 'a final vowel stays' : 'slender form') + (a === A.gm ? (vow(a) ? ', and a first vowel shows no séimhiú.' : ', and l, n and r show no séimhiú.') : A.gm === A.w ? ', with séimhiú at the start.' : ' with séimhiú.'); }
      else if (cs === 'gpw') { a = A.w; w = cap((/^(an|na)$/.test(ctx.prev2) ? ctx.prev2 + ' ' : '') + prev) + ' is a weak genitive plural (like the singular), so the adjective keeps its base form.'; }
      else if (cs === 'gps') { a = A.pl; w = cap((/^(an|na)$/.test(ctx.prev2) ? ctx.prev2 + ' ' : '') + prev) + ' is a strong genitive plural (the plural form), so the adjective is plural: ' + A.pl + '.'; }
      else if (cs === 'num') { a = L(A.pl); w = 'After two or more: plural adjective with séimhiú, though the noun is singular.'; }
      else throw new Error('case ' + cs);
      const pool = cs === 'num' ? [L(A.w), A.pl, A.w, L(A.gf)] : [L(A.w), A.w, A.pl, L(A.pl), A.gf, L(A.gm), L(A.gf)];
      return { a, pool, w, c: a0, keep: 0, min: 2, x: [] };
    }
    if (k === 'gr') return { a: A.gr, pool: [A.gf, A.w, A.pl, L(A.gr), A.gm].concat(OTHERGR.filter(x => x !== A.gr)), w: (GRADED[a0] && a0 !== 'breá' ? 'After níos and is ' + a0 + ' has a form of its own: ' : A.gr === a0 ? 'An adjective that ends in a vowel keeps its form after níos and is: ' + a0 : 'After níos and is, the form like the feminine genitive: ') + (A.gr === a0 ? '' : GRADED[a0] && a0 !== 'breá' ? A.gr : a0 + ', ' + A.gr) + '.', c: a0, keep: 2 };
    const bf = vow(A.gr) || /^f[aeiouáéíóú]/.test(A.gr), bl = bf ? (vow(A.gr) ? A.gr : L(A.gr)) : L(A.gr);
    const ab = bf ? 'ab ' + bl : 'ba ' + bl, ba = bf ? "b'" + bl : 'ba ' + bl, nib = bf ? "ní b'" + bl : 'ní ba ' + bl;
    if (k === 'ab') return { a: ab, pool: ['is ' + A.gr, 'níos ' + A.gr, bf ? 'ba ' + bl : 'is ' + A.w, ba !== ab ? ba : 'ba ' + A.gr, 'is ' + A.gf], not: bf ? [ba] : [], w: 'The most, in the past or with would: is becomes ' + (bf ? 'ab before a vowel or fh: ' : 'ba, with séimhiú' + nb(noShow(A.gr, 'len')) + ': ') + ab + '.', c: a0 + ', past', keep: 2 };
    if (k === 'ba') return { a: ba, pool: ['is ' + A.gr, bf ? 'ba ' + A.gr : 'ba ' + A.gr, 'níos ' + A.gr, 'ba ' + A.w, 'ab ' + bl], w: 'Would, or the past of is: ' + (bf ? "ba becomes b' before a vowel or fh: " : 'ba, with séimhiú' + nb(noShow(A.gr, 'len')) + ': ') + ba + '.', c: 'is ' + A.gr + ', would', keep: 2 };
    if (k === 'nib') return { a: nib, pool: ['is ' + A.gr, 'ní ' + bl, 'ba ' + A.gr, 'níos ' + A.w, 'is ' + A.w], w: 'More, about the past: níos can become ' + (bf ? "ní b' before a vowel or fh: " : 'ní ba, with séimhiú' + nb(noShow(A.gr, 'len')) + ': ') + nib + '. Níos is right too.', c: 'ní ba, ' + a0, x: ['níos ' + A.gr], not: ['níos ' + A.gr], keep: 2 };
    if (k === 'abs') A.abn = A.ab || A.gr;
    const an = A.abn;
    if (k === 'abs') return { a: L(an), pool: [an, A.gr, A.w, L(A.gr), L(A.w), A.gf], w: 'Dá + the noun of the adjective, with séimhiú: however ' + (ctx.en || '') + '.', c: a0, keep: 2 };
    throw new Error('aid spec ' + k);
  }
  const OTHERGR = ['fearr', 'mó', 'lú', 'measa'];

  // ---- cop: the copula, the Caighdeán's table (7.2, 7.3) -------------------------------------------
  /* key: [before a consonant, before a vowel (or fh where 'f' is set), lenites, English cue, why] */
  const COP = {
    is: ['is', 'is', 0, 'is', 'A statement in the present: is.'],
    ni: ['ní', 'ní', 0, 'is not', 'Not, present: ní (h before é, í, iad, ea).'],
    an: ['an', 'an', 0, 'is it?', 'A question in the present: an, no mutation.'],
    nachq: ['nach', 'nach', 0, "isn't it?", 'A negative question, present: nach, no mutation.'],
    gur: ['gur', 'gurb', 0, 'that it is', 'That it is: gur; gurb before é, í, iad and adjectives with a vowel.'],
    nach: ['nach', 'nach', 0, 'that it is not', 'That it is not: nach, no mutation.'],
    ba: ['ba', "b'", 1, 'was, would be', "Past or conditional: ba and séimhiú; b' before a vowel or fh."],
    ba0: ['ba', 'ba', 1, 'was', 'Past: ba, whole before é, í, iad, ea and before a noun.'],
    nior: ['níor', 'níorbh', 1, 'was not, would not be', 'Not, past or conditional: níor and séimhiú, níorbh before a vowel or fh.'],
    ar: ['ar', 'arbh', 1, 'was it? would it be?', 'A question, past or conditional: ar and séimhiú, arbh before a vowel or fh.'],
    narq: ['nár', 'nárbh', 1, "wasn't it?", 'A negative question, past: nár, nárbh before a vowel or fh.'],
    gurp: ['gur', 'gurbh', 1, 'that it was, would be', 'That it was or would be: gur and séimhiú, gurbh before a vowel or fh.'],
    nar: ['nár', 'nárbh', 1, 'that it was not', 'That it was not: nár and séimhiú, nárbh before a vowel or fh.'],
    ris: ['is', 'is', 0, 'that is', 'Direct relative, present: is.'],
    rba: ['ba', 'ab', 1, 'that was', 'Direct relative, past: ba, ab before a vowel or fh.'],
    iar: ['ar', 'arb', 0, 'indirect, is', 'Indirect relative, present: ar, arb before a vowel; no séimhiú.'],
    iarp: ['ar', 'arbh', 1, 'indirect, was', 'Indirect relative, past: ar and séimhiú, arbh before a vowel or fh.'],
    inach: ['nach', 'nach', 0, 'indirect, is not', 'Negative relative, present: nach.'],
    dar: ['dar', 'darb', 0, 'de or do + is', 'de or do + the relative copula: dar, darb before a vowel.'],
    darp: ['dar', 'darbh', 1, 'de or do + was', 'de or do + the past relative copula: dar, darbh before a vowel or fh.'],
    lenar: ['lenar', 'lenarb', 0, 'le + is', 'le + the relative copula: lenar, lenarb before a vowel.'],
    lenarp: ['lenar', 'lenarbh', 1, 'le + was', 'le + the past relative copula: lenar and séimhiú, lenarbh before a vowel or fh.'],
    inar: ['inar', 'inarb', 0, 'i + is', 'i + the relative copula: inar, inarb before a vowel.'],
    inarp: ['inar', 'inarbh', 1, 'i + was', 'i + the past relative copula: inar and séimhiú, inarbh before a vowel or fh.'],
    mas: ['más', 'más', 0, 'if it is', 'If it is: más.'],
    mura: ['mura', 'murab', 0, 'if it is not', 'If it is not: mura, murab before a vowel.'],
    damba: ['dá mba', "dá mb'", 1, 'if it were', "If it were: dá mba and séimhiú, dá mb' before a vowel or fh."],
    murar: ['murar', 'murarbh', 1, 'if it were not', 'If it were not: murar and séimhiú, murarbh before a vowel or fh.'],
    os: ['ós', 'ós', 0, 'since it is', 'Since it is: ós.'],
    cecop: ['cér', 'cérbh', 1, 'who was', 'Who was: cér, cérbh before é, í, iad.'],
    car: ['cár', 'cárbh', 1, 'where was', 'Where was: cár, cárbh before a vowel.'],
    carb: ['cár', 'cárb', 0, 'where is', 'Where (from): cárb before a vowel.']
  };
  const COPOPT = {
    is: ['tá', 'ba', 'an', 'ní'], ni: ['níl', 'níor', 'is', 'nach'], an: ['ar', 'an bhfuil', 'nach', 'is'], nachq: ['nár', 'an', 'nach bhfuil', 'ní'],
    gur: ['gur', 'gurb', 'gurbh', 'go', 'nach', 'is'], nach: ['nár', 'gur', 'ní', 'gurb'], ba: ['is', 'bhí', 'ba', 'níor', 'ab'], ba0: ['is', 'bhí', 'níor', 'ab'],
    nior: ['ní', 'ba', 'níor', 'níorbh', 'nár', 'ní raibh'], ar: ['an', 'ar', 'arbh', 'ba', 'an raibh'], narq: ['nach', 'nár', 'nárbh', 'ar', 'níor'], gurp: ['gur', 'gurbh', 'gurb', 'nár', 'ba'],
    nar: ['nach', 'nár', 'nárbh', 'gur', 'níor'], ris: ['atá', 'ba', 'ar', 'a bhfuil'], rba: ['is', 'ab', 'ba', 'a bhí'], iar: ['is', 'arb', 'ar', 'arbh', 'atá'], iarp: ['is', 'ar', 'arbh', 'arb', 'ab'], inach: ['ar', 'ní', 'nár', 'arb'],
    dar: ['dar', 'darb', 'darbh', 'lenar', 'is', 'ar'], darp: ['dar', 'darb', 'darbh', 'ab', 'is'], lenar: ['lenar', 'lenarb', 'lenarbh', 'dar', 'is'], lenarp: ['lenar', 'lenarb', 'lenarbh', 'is', 'ba'], inar: ['inar', 'inarb', 'inarbh', 'lenar', 'is'], inarp: ['inar', 'inarb', 'inarbh', 'ab', 'is'],
    mas: ['má tá', 'dá mba', 'mura', 'is'], mura: ['mura', 'murab', 'más', 'murar', 'mura bhfuil'], damba: ['más', 'dá mbeadh', 'dá mba', "dá mb'", 'murar'], murar: ['mura', 'murar', 'murarbh', 'dá mba', 'murab'],
    os: ['más', 'gur', 'mura', 'is'], cecop: ['cér', 'cérbh', 'cé', 'cárb'], car: ['cár', 'cárbh', 'cárb', 'cá'], carb: ['cárb', 'cá', 'cárbh', 'cár']
  };
  const PROV = /^(é|í|ea|éard|eisean|ise|iad|iadsan)$/i;
  function copWord(key, next) {
    const T = COP[key]; if (!T) throw new Error('copula key ' + key);
    const isAdj = () => { try { adj(next.toLowerCase()); return true; } catch (e) { return false; } };
    if (key === 'gur' && vow(next)) return PROV.test(next) || /^(in|eo|iúd|amhlaidh|annamh|áil|acmhainn|aithnid|eagal|éigean|eol|áibhéil|ionadh|iontas|ualach|ionann)$/i.test(next) || isAdj() ? 'gurb' : 'gur';
    if (key === 'ba' && vow(next)) { if (PROV.test(next) || /^(as|ar|ag|ó|i|in|anseo|ansin|ann|aici|aige|agam|air|uirthi|inné|aréir|anuraidh|orm|uaidh)$/i.test(next)) return 'ba'; return "b'"; }
    const v = vow(next) || (T[2] && /^fh[aeiouáéíóú]/i.test(next));
    if (T[2] && !vow(next) && /^[bcdfgmpt]/i.test(next) && !GA.isLenited(next)) throw new Error('after ' + key + ' "' + next + '" should be lenited');
    if (!T[2] && GA.isLenited(next) && !/^(thú|thusa)$/.test(next)) throw new Error('after ' + key + ' "' + next + '" should not be lenited');
    return v ? T[1] : T[0];
  }
  function copWhy(key, T, a, next) {
    const ONE = { is: 'Is, not tá: it says what or whose something is, or is a set phrase (' + next + ').',
      ni: /^h[éíi]/i.test(next) ? 'Is not, of what or who: ní, with h before é, í, iad, ea and a few others (' + next + ').' : 'Is not, of what or who: ní, not níl, and no mutation after it.',
      an: 'Is it, of what or who: an, not an bhfuil, and no mutation after it.', nachq: "Isn't it, of what or who: nach, not nach bhfuil, and no mutation after it.",
      nach: 'That it is not, of what or who: nach, not nach bhfuil, and no mutation after it.', ris: 'That is, direct relative of the copula: is, not atá (' + next + ').',
      mas: 'If it is, with the copula: más (má and is together), not má tá.', os: 'Since it is, with the copula: ós (ó and is together).',
      ba0: 'Was, of who or what: ba, not bhí; ba stays whole before é, í, iad and a noun.', inach: 'Who or which is not, with the copula: nach, not ní inside a relative.' }[key];
    if (ONE) return ONE;
    if (key === 'gur' && a === 'gur' && vow(next)) return 'That it is: gurb is only before é, í, iad and adjectives in a vowel; here gur stays.';
    if (T[0] === T[1]) return T[4];
    const head = T[4].split(/[:;,]/)[0].replace(/^(Indirect relative|Direct relative|A question|Not|Past or conditional)$/, '$1'), v = vow(next), f = !v && /^fh[aeiouáéíóú]/i.test(next);
    const lead = { nior: 'Not, past or would', ar: 'A question, past or would', narq: 'A negative question, past or would', gur: 'That it is', gurp: 'That it was or would be', nar: 'That it was not', ba: 'Past, or would', rba: 'Direct relative, past', iar: 'Indirect relative, present', iarp: 'Indirect relative, past', mura: 'If it is not', damba: 'If it were', murar: 'If it were not', cecop: 'Who was', car: 'Where was', carb: 'Where is, asking of a place', dar: 'De or do + the relative copula', darp: 'De or do + the past relative copula', lenar: 'Le + the relative copula', lenarp: 'Le + the past relative copula', inar: 'I + the relative copula', inarp: 'I + the past relative copula' }[key] || head;
    const st = T[2] ? ' and séimhiú' : '', vf = key === 'gur' ? ' before é, í, iad and adjectives in a vowel' : key === 'cecop' ? ' before é, í, iad' : ' before a vowel' + (T[2] ? ' or fh' : ''), is = cap(next) + ' begins with a ' + (v ? 'vowel' : f && T[2] ? 'silent fh' : 'consonant') + ': ' + a + '.';
    return fit([lead + ': ' + T[0].trim() + st + ', but ' + T[1] + vf + '. ' + is, lead + ': ' + T[0] + st + ', ' + T[1] + vf + '. ' + is, lead + ': ' + (a === T[1] && T[0] !== T[1] ? a + vf + ' (' + next + '), else ' + T[0] + '.' : a + st + ' before a consonant (' + next + ').'), lead.replace(', past or would', ', past') + ': ' + a + ' before ' + next + '.']);
  }
  function cop(s, ctx) {
    const key = s[1], T = COP[key], a = copWord(key, ctx.next);
    let pool = (COPOPT[key] || []).slice();
    // "ba" whole before a vowel and "gur" before a vowel noun are in use: never offered as wrong there
    const not = [];
    if (key === 'ba' && a === "b'") not.push('ba');
    if (key === 'gurp' && a === 'gurbh') not.push('go mba', "go mb'");
    if (key === 'gurp' && PROV.test(ctx.next)) not.push('gurb');   // Dúradh gurb é ...: in use about the past too
    if (key === 'iar' && a === 'arb') not.push('ar');
    if (key === 'lenar' && a === 'lenarb') not.push('lenar');
    if (key === 'dar' && a === 'darb') not.push('dar');
    // go mba, go mb' for gur, gurbh in the past (Caighdeán 7.3 (b)): typed
    const xGoMba = key !== 'gurp' ? [] : a === 'gur' || PROV.test(ctx.next) || /^(as|ar|ag|ó|i|in|ann|aici|aige|agam|air|uirthi|uaidh|orm|arú)$/i.test(ctx.next) ? ['go mba'] : ["go mb'"];
    return { a, pool, w: key === 'ba' && a === 'ba' && vow(ctx.next) ? 'Past: ba stays whole before é, í, iad and before a preposition or anseo, ansin.' : copWhy(key, T, a, ctx.next), c: T[3], x: xGoMba, keep: 0, not, glue: a.slice(-1) === "'" };
  }

  // ---- uimh: numbers ---------------------------------------------------------------------------------
  const CARD = [null, 'aon', 'dhá', 'trí', 'ceithre', 'cúig', 'sé', 'seacht', 'ocht', 'naoi', 'deich'];
  const TENS = { 20: 'fiche', 30: 'tríocha', 40: 'daichead', 50: 'caoga', 60: 'seasca', 70: 'seachtó', 80: 'ochtó', 90: 'nócha', 100: 'céad', 1000: 'míle', 1000000: 'milliún' };
  const PEOPLE = [null, 'duine', 'beirt', 'triúr', 'ceathrar', 'cúigear', 'seisear', 'seachtar', 'ochtar', 'naonúr', 'deichniúr', null, 'dháréag'];
  const ORD = [null, 'céad', 'dara', 'tríú', 'ceathrú', 'cúigiú', 'séú', 'seachtú', 'ochtú', 'naoú', 'deichiú'];
  const CPL = { bliain: 'bliana', uair: 'uaire', seachtain: 'seachtaine', ceann: 'cinn', pingin: 'pingine', scilling: 'scilling' };
  function numNoun(n, w, no) {   // noun after a number 1 to 19 (the part before déag) and whether déag lenites
    if (TENS[n]) return TENS[n] + ' ' + w;
    const u = n > 10 ? n - 10 : n; let x;
    const cp = CPL[w];
    if (u === 1) x = (n === 11 ? 'aon ' + (/^[dts]/i.test(w) ? w : L(w)) : w + ' amháin');
    else if (u === 2) x = 'dhá ' + L(w);
    else if (u <= 6) x = CARD[u] + ' ' + (cp ? (vow(cp) ? 'h' + cp : cp) : L(w));
    else x = CARD[u] + ' ' + E(cp || w);
    if (n > 10 && n < 20) { const nw = x.split(' ').pop(); x += GA.isVowel(nw.slice(-1)) && !(cp && u > 2) ? ' dhéag' : ' déag'; }
    return x;
  }
  function uimh(s, ctx) {
    const k = s[0], n = +s[1];
    if (k === 'N') {
      const nn = noun(s[2]), w = nn.w;
      let a = numNoun(n, w, nn), x = [];
      const bare = n > 10 && n < 20 ? n - 10 : n, nearN = CPL[w] || null;
      let pool;
      if (s[3]) {
        const A = adj(s[3]), base = a; a = base + ' ' + L(A.pl);
        pool = [base + ' ' + A.w, base + ' ' + A.pl, base + ' ' + L(A.w), CARD[bare] + ' ' + nn.np + ' ' + A.pl];
        return { a, pool, w: fit([cap(CARD[bare]) + (bare <= 6 ? ' puts séimhiú' : ' puts urú') + ' on the noun' + nb(noShow(w, bare <= 6 ? (bare === 1 ? 'dt' : 'len') : 'urú')) + ', singular; the adjective after it is plural' + (L(A.pl) === A.pl ? ': ' + A.pl + '.' : ', with séimhiú: ' + L(A.pl) + '.'), 'The noun stays singular after a number, but the adjective is plural' + (L(A.pl) === A.pl ? ' (séimhiú does not show on ' + A.pl + ').' : ', with séimhiú.')]), c: n + ', ' + w + ', ' + s[3], keep: 2, min: 3 };
      }
      const dg = n > 10 && n < 20 ? (/ dhéag$/.test(a) ? ' dhéag' : / déag$/.test(a) ? ' déag' : '') : '';
      const hd = TENS[n] || CARD[bare] || '';
      if (bare === 1 && n === 1) pool = ['aon ' + nn.np, 'ceann ' + w, w + ' aon'];
      else pool = [hd + ' ' + w + dg, hd + ' ' + L(w) + dg, hd + ' ' + E(w) + dg, hd + ' ' + nn.np + dg, dg ? a.replace(/ dh?éag$/, dg === ' déag' ? ' dhéag' : ' déag') : '', nearN ? hd + ' ' + nearN + dg : '', TENS[n] ? hd + ' ' + E(w) : ''];
      pool = pool.filter(z => !/ {2}| $/.test(z) && z.trim() !== hd + dg);
      const last = a.replace(/ dh?éag$/, '').split(' ').pop(), dw = !dg ? '' : CPL[w] && bare > 2 ? ', and déag stays plain' : dg === ' dhéag' ? '; ' + last + ' ends in a vowel, so dhéag' : '; after a consonant, plain déag';
      const why2 = bare === 1 && n === 1 ? 'One of a thing: the noun, then amháin.' : CPL[w] && bare > 2 && !TENS[n] ? cap(w) + ' has its own form after 3 to 10, ' + CPL[w] + ': ' + (bare > 6 ? CARD[bare] + ' puts urú on it' + nb(noShow(CPL[w], 'urú')) : 'no séimhiú' + (vow(CPL[w]) ? ', but h on the vowel' : '')) + dw + '.' : TENS[n] ? cap(hd) + ' leaves the noun singular and unchanged.' : bare <= 6 ? cap(CARD[bare]) + ' puts séimhiú on the noun' + nb(noShow(w, bare === 1 ? 'dt' : 'len')) + ', which stays singular' + dw + '.' : cap(CARD[bare]) + ' puts urú on the noun' + nb(noShow(w, 'urú')) + ', which stays singular' + dw + '.';
      const why = why2;
      return { a, pool, w: why, c: n + ', ' + w, keep: 2, min: 3 };
    }
    if (k === 'P') {
      const pw = PEOPLE[n], nn = s[2] ? noun(s[2]) : null;
      if (!pw) throw new Error('people ' + n);
      if (!nn) return { a: pw, pool: [CARD[n], PEOPLE[n + 1] || PEOPLE[n - 1], ORD[n], (CARD[n] || '') + ' duine'], w: 'People have their own numbers: ' + pw + ' is ' + NEN(n) + ' people, with no noun needed; ' + CARD[n] + ' is for things.', c: n + ' people', keep: 3 };
      const gp = nn.gp, after = n === 2 ? (/^[dts]/i.test(gp) ? gp : L(gp)) : gp;
      const a = pw + ' ' + after;
      const pool = n === 12 ? ['dó dhéag ' + nn.np, 'dhá ' + nn.np + ' déag', pw + ' ' + nn.w] : [CARD[n] + ' ' + (n <= 6 ? L(nn.w) : E(nn.w)), CARD[n] + ' ' + nn.np, pw + ' ' + (n === 2 ? gp : L(gp)), pw + ' ' + nn.w, pw + ' ' + nn.gs].filter(z => z !== a);
      return { a, pool, w: (n === 12 ? '' : 'People: ' + pw + ', not ' + CARD[n] + '. ') + cap(pw) + ' and the genitive plural' + (n === 2 ? ' with séimhiú (not on d, t, s): ' : ': ') + after + '.', c: n + ', ' + nn.w, keep: 2, min: 3 };
    }
    if (k === 'Q') {   // people and an adjective: Caighdeán 9.4.3 (c)
      const pw = PEOPLE[n], nn = noun(s[2]), A = adj(s[3]), gp = nn.gp;
      const np = n === 2 ? (/^[dts]/i.test(gp) ? gp : L(gp)) : gp, ad = n === 2 ? L(A.pl) : nn.st === 'weak' ? A.w : A.pl;
      const st = pw + ' ' + np + ' ';
      return { a: st + ad, pool: [st + A.w, st + L(A.w), st + A.pl, st + L(A.pl), pw + ' ' + nn.w + ' ' + A.w], w: n === 2 ? 'After beirt the adjective is plural, with séimhiú.' : nn.st === 'weak' ? 'After triúr and up the adjective is genitive plural: the base form after a weak plural.' : 'After triúr and up the adjective is genitive plural, like the noun: ' + A.pl + '.', c: n + ', ' + nn.w + ', ' + s[3], keep: 2, min: 3 };
    }
    if (k === 'O') {
      const nn = noun(s[2]), w = nn.w;
      const teen = n > 10 && n < 20, u = teen ? n - 10 : n;
      const oh = u === 1 && n === 1 ? 'céad' : u === 1 ? 'aonú' : u === 2 && teen ? 'dóú' : ORD[u];
      const big = { 20: 'fichiú', 30: 'tríochadú' }[n];
      const o0 = big || oh;
      // the article's work on the ordinal: an t-ochtú; ar an gceathrú, ar an ochtú; sa cheathrú, san ochtú
      const prep2 = ctx.prev === 'an' && /^(ar|ag|as|leis|chuig|roimh|thar)$/.test(ctx.prev2), inS = /^san?$/.test(ctx.prev);
      const art = o => prep2 ? (/^[dt]/.test(o) ? o : GA.eclipse(o, { noVowel: true })) : inS ? Ldt(o) : o === 'céad' ? 'chéad' : vow(o) ? GA.tPrefix(o) : o;
      if (inS && (ctx.prev === 'san') !== vow(o0)) throw new Error(ctx.prev + ' ' + o0);
      const mk = (o, w2) => art(o) + ' ' + w2 + (teen ? ' déag' : '');
      const w2 = o0 === 'céad' ? (/^[dts]/i.test(w) ? w : L(w)) : vow(w) ? GA.hPrefix(w) : w;
      const a = mk(o0, w2);
      // first what the article does to the ordinal, then what the ordinal does to the noun
      const ordWhy = () => {
        const A1 = prep2 ? (GA.isEclipsed(art(o0)) ? ctx.prev2 + ' an puts urú on the ordinal: ' + o0 + ', ' + art(o0) : 'After ' + ctx.prev2 + ' an ' + noShow2(o0)) : inS ? (art(o0) !== o0 ? 'Sa puts séimhiú on the ordinal: ' + art(o0) : vow(o0) ? 'San before a vowel: ' + o0 : 'After sa ' + (/^[dt]/.test(o0) ? 'd and t stay as they are' : o0.charAt(0) + ' shows no séimhiú')) : o0 === 'céad' ? 'After an, céad is chéad' : vow(o0) ? 'An puts t- on the vowel of an ordinal: ' + art(o0) : '';
        const B1 = o0 === 'céad' ? (w2 !== w ? 'chéad puts séimhiú on the noun: ' + w2 : vow(w) ? 'chéad adds nothing to a vowel: ' + w : (/^[dts]/i.test(w) ? 'd, t and s stay plain after chéad: ' : w.charAt(0) + ' shows no séimhiú: ') + w) : vow(w) ? 'the ordinal puts h on a vowel: ' + w2 : 'the ordinal leaves the noun as it is: ' + w;
        const C1 = teen ? ', and déag stays plain' : '';
        return fit([cap(A1 ? A1 + '; ' + B1 : B1) + C1 + '.', cap(A1 ? A1 + '; ' : '') + (vow(w) && o0 !== 'céad' ? 'h on the vowel of ' + w : 'the noun does not change') + C1 + '.']);
      };
      const noShow2 = o => vow(o) ? 'a vowel takes no urú: ' + o : /^[dt]/.test(o) ? 'd and t take no urú: ' + o : o.charAt(0) + ' shows no urú: ' + o;
      const pool = [mk(o0, L(w)), mk(o0, w), mk(o0, E(w)), mk(o0, nn.np), prep2 && GA.isEclipsed(art(o0)) ? o0 + ' ' + w2 + (teen ? ' déag' : '') : '', o0 === 'céad' ? 'céad ' + w2 : (CARD[u] || o0) + ' ' + L(w) + (teen ? ' déag' : '')];
      return { a, x: prep2 && GA.isEclipsed(art(o0)) ? [L(o0) + ' ' + w2 + (teen ? ' déag' : '')] : [], pool: pool.filter(z => z && z !== a), w: ordWhy(), c: ordEn(n) + ', ' + w, keep: 2, min: 3 };
    }
    if (k === 'C') {
      const a = TENS[n] ? TENS[n] + ' ceann' : n === 1 ? 'ceann amháin' : numNoun(n, 'ceann');
      const dg = n > 10 && n < 20 ? ' déag' : '';
      return { a, pool: ['a ' + (dg ? CARD[n - 10] + ' déag' : n === 2 ? 'dó' : n === 8 ? 'hocht' : n === 4 ? 'ceathair' : CARD[n]), (CARD[n > 10 ? n - 10 : n] || TENS[n]) + ' ceann' + dg, (CARD[n > 10 ? n - 10 : n] || TENS[n]) + ' cinn' + dg, PEOPLE[n], (CARD[n > 10 ? n - 10 : n] || TENS[n]) + ' gceann' + dg].filter(z => z !== a), w: TENS[n] || n === 1 ? 'Things counted with no noun said: ceann' + (n === 1 ? ' amháin.' : ', unchanged after ' + TENS[n] + '.') : 'Things counted with no noun said: ceann, with ' + ((n > 10 ? n - 10 : n) === 2 ? 'séimhiú after dhá: cheann' : (n > 10 ? n - 10 : n) === 1 ? 'séimhiú after aon: cheann' : (n > 10 ? n - 10 : n) <= 6 ? 'its own form after 3 to 6: cinn' : 'its own form and urú after 7 to 10: gcinn') + '.', c: n + ', of them', keep: 2, min: 3 };
    }
    throw new Error('uimh spec ' + k);
  }
  const ordEn = n => n + (n % 10 === 1 && n !== 11 ? 'st' : n % 10 === 2 && n !== 12 ? 'nd' : n % 10 === 3 && n !== 13 ? 'rd' : 'th');

  // ---- treo: direction words (closed table) --------------------------------------------------------------
  const TR = {
    up: ['suas', 'thuas', 'anuas', 'aníos', 'up'], down: ['síos', 'thíos', 'aníos', 'anuas', 'down'],
    in: ['isteach', 'istigh', 'amach', null, 'in'], out: ['amach', 'amuigh', 'isteach', null, 'out'],
    over: ['anonn', 'thall', 'anall', null, 'over'],
    west: ['siar', 'thiar', 'aniar', null, 'west'], east: ['soir', 'thoir', 'anoir', null, 'east'],
    north: ['ó thuaidh', 'thuaidh', 'aduaidh', null, 'north'], south: ['ó dheas', 'theas', 'aneas', null, 'south'],
    home: ['abhaile', 'sa bhaile', 'ón mbaile', null, 'home']
  };
  const OPP = { up: 'down', down: 'up', in: 'out', out: 'in', west: 'east', east: 'west', north: 'south', south: 'north', over: 'out', home: 'in' };
  /* places: [name, article?, gender, English] */
  const PL = { Gaillimh: [0, 'f', 'Galway'], Corcaigh: [0, 'f', 'Cork'], Luimneach: [0, 'm', 'Limerick'], Doire: [0, 'm', 'Derry'], 'Baile Átha Cliath': [0, 'm', 'Dublin'], 'Port Láirge': [0, 'm', 'Waterford'], Sligeach: [0, 'm', 'Sligo'], 'Béal Feirste': [0, 'm', 'Belfast'], Albain: [0, 'f', 'Scotland'], Sasana: [0, 'm', 'England'], 'Meiriceá': [0, 'm', 'America'], Ceanada: [0, 'm', 'Canada'],
    'Spáinn': [1, 'f', 'Spain'], Frainc: [1, 'f', 'France'], Gearmáin: [1, 'f', 'Germany'], 'Iodáil': [1, 'f', 'Italy'], Polainn: [1, 'f', 'Poland'], 'Astráil': [1, 'f', 'Australia'], Seapáin: [1, 'f', 'Japan'], 'Gréig': [1, 'f', 'Greece'],
    siopa: [1, 'm', 'the shop'], scoil: [1, 'f', 'the school'], aerfort: [1, 'm', 'the airport'], ollscoil: [1, 'f', 'the university'], 'ospidéal': [1, 'm', 'the hospital'], oifig: [1, 'f', 'the office'], 'páirc': [1, 'f', 'the park'], bialann: [1, 'f', 'the restaurant'], cathair: [1, 'f', 'the city'], 'séipéal': [1, 'm', 'the church'], banc: [1, 'm', 'the bank'] };
  const nomA = (w, g) => g === 'm' ? (vow(w) ? GA.tPrefix(w) : w) : /^s/i.test(w) ? GA.tsPrefix(w) : Ldt(w);
  function place(k, w) {
    const P = PL[w]; if (!P) throw new Error('place ' + w);
    const art = P[0], g = P[1], sa = x => (vow(x) || /^f[aeiouáéíóú]/i.test(x) ? 'san ' : 'sa ') + (/^s/i.test(x) ? (g === 'f' ? GA.tsPrefix(x) : x) : Ldt(x));
    const iN = x => vow(x) ? 'in ' + x : 'i ' + E(x), goN = x => 'go ' + GA.hPrefix(x);
    if (k === 'to') {
      const a = art ? 'go dtí an ' + nomA(w, g) : goN(w);
      // also right, typed: go dtí and a bare name; chuig an and chun + genitive for a place with the article
      const x = art ? ['chuig an ' + (vow(w) || /^[dt]/i.test(w) ? w : /^s/i.test(w) ? (g === 'f' ? GA.tsPrefix(w) : w) : E(w))] : ['go dtí ' + w];
      if (art) { if (!vow(w) && !/^[dts]/i.test(w)) x.push('chuig an ' + L(w)); try { const nn = noun(w); x.push('chun ' + (g === 'f' ? 'na ' + GA.hPrefix(nn.gs) : 'an ' + (/^s/i.test(nn.gs) ? GA.tsPrefix(nn.gs) : Ldt(nn.gs)))); } catch (err) { if (g === 'f') x.push('chun na ' + GA.hPrefix(w) + 'e'); } }
      return { a, x, pool: art ? [goN(w), sa(w), 'go dtí ' + w, 'chuig ' + w, iN(w)] : ['go dtí an ' + nomA(w, g), iN(w), 'chuig an ' + w, sa(w)], w: art ? (/^[A-ZÁÉÍÓÚ]/.test(w) ? 'An ' + nomA(w, g) + ' has the article: going there is go dtí an' : 'To the, a place: go dtí an') + '. ' + (g === 'f' ? (nomA(w, g) === w ? 'Feminine, but ' + noShow(w, 'dt') + '.' : /^s/i.test(w) ? 'Feminine: t on the s.' : 'Feminine: séimhiú.') : vow(w) ? 'Masculine with a vowel: t-.' : 'Masculine: no change.') : w + ' has no article: going there is go' + (vow(w) ? ', with h on the vowel' : '') + ' (being there: ' + iN(w) + ').', c: 'to ' + P[2], keep: 2 };
    }
    const a = art ? sa(w) : iN(w);
    return { a, pool: art ? [iN(w), 'go dtí an ' + nomA(w, g), 'i ' + w, 'sa ' + w, 'ag ' + w] : [sa(w), goN(w), 'i ' + w, 'ar ' + L(w), 'ag ' + w], w: art ? 'In the: ' + (vow(w) ? 'san before a vowel: ' : /^f[aeiouáéíóú]/i.test(w) ? 'san before f, with séimhiú: ' : /^s/i.test(w) && g === 'f' && GA.tsPrefix(w) !== w ? 'sa, and t on the s of a feminine noun: ' : 'sa' + (Ldt(w) === w ? ', and ' + noShow(w, 'dt') + ': ' : ', with séimhiú: ')) + a + '.' : w + ' has no article: ' + (vow(w) ? 'in before a vowel: ' : 'i, with urú' + nb(noShow(w, 'urú')) + ': ') + a + '.', c: 'in ' + P[2], keep: 2 };
  }
  function treo(s) {
    if (s[0] === 'go' || (s[0] === 'in' && !/^(to|at|from)$/.test(s[1]))) return place(s[0] === 'go' ? 'to' : 'in', s[1].replace(/_/g, ' '));
    const [d, m] = s, R = TR[d]; if (!R) throw new Error('dir ' + d);
    let a, pool, w, c;
    if (m === 'toward') { a = d === 'up' ? 'aníos' : 'anuas'; c = d; pool = d === 'up' ? ['suas', 'thuas', 'anuas', 'thíos'] : ['síos', 'thíos', 'aníos', 'thuas']; w = d === 'up' ? 'Coming up, towards the speaker: aníos.' : 'Coming down, towards the speaker or from above: anuas.'; }
    else {
      const i = { to: 0, at: 1, from: 2 }[m]; a = R[i];
      if (m === 'from' && (d === 'up' || d === 'down')) throw new Error('use toward');
      c = R[4];
      const O = TR[OPP[d]];
      pool = [R[0], R[1], d === 'in' || d === 'out' ? O[1] : R[2], d === 'up' || d === 'down' ? R[3] : O[i], O[0]];
      if (d === 'home') pool = ['abhaile', 'sa bhaile', 'istigh', 'go dtí an teach'].filter(z => z !== a), pool = a === 'abhaile' ? ['sa bhaile', 'istigh', 'anall'] : ['abhaile', 'isteach', 'anonn'];
      w = m === 'to' ? 'Moving there: ' + a + '. Being there is ' + R[1] + '.' : m === 'at' ? 'Being there, no movement: ' + a + '. Going there is ' + R[0] + '.' : d === 'over' ? 'Coming over here: anall. Going over is anonn.' : /^(west|east|north|south)$/.test(d) ? 'Coming from the ' + c + ' (a wind is named by where it comes from): ' + a + '.' : 'Coming from there: ' + a + '.';
    }
    return { a, pool, w, c, keep: 2, min: 4 };
  }
  function treoG(s) { // [go X] : go, go dtí, chuig, i ... handled by reamh rules
    return reamh(s);
  }

  // ---- reamh: verb + preposition ----------------------------------------------------------------------------
  const CONF = { ar: ['le', 'do', 'faoi', 'ag'], le: ['ar', 'do', 'chuig', 'ag'], do: ['le', 'ar', 'chuig', 'ag'], ag: ['ar', 'le', 'do', 'ó'], as: ['ar', 'do', 'ó', 'le'], de: ['ó', 'as', 'le', 'ar'], 'ó': ['ag', 'as', 'le', 'do'], faoi: ['ar', 'le', 'do', 'i'], i: ['ar', 'ag', 'faoi', 'le'], chuig: ['do', 'ar', 'le', 'ag'], roimh: ['ar', 'do', 'ó', 'le'], thar: ['ar', 'ó', 'trí', 'as'], 'trí': ['ar', 'i', 'as', 'thar'], um: ['ar', 'faoi', 'le', 'i'], idir: ['i', 'ar', 'ag', 'le'], gan: ['le', 'ar', 'as', 'faoi'], go: ['le', 'ar', 'i', 'as'] };
  const IT3 = { se: 'it', si: 'it' };
  const OBJE = { me: 'me', tu: 'you', se: 'him', si: 'her', muid: 'us', sibh: 'you all', siad: 'them' };
  const CONFART = { ar: 'ar an', le: 'leis an', do: 'don', ag: 'ag an', as: 'as an', de: 'den', 'ó': 'ón', faoi: 'faoin', i: 'sa', chuig: 'chuig an', roimh: 'roimh an', thar: 'thar an', 'trí': 'tríd an', um: 'um an' };
  function reamh(s, ctx) {
    const p = s[0], per = s[1];
    if (per === 'x') { // a fixed phrase chosen among phrases: [phrase x alt1,alt2,alt3]
      const a = p.replace(/_/g, ' '); return { a, pool: s[2].replace(/_/g, ' ').split(','), w: ctx.why, c: s[3] ? s[3].replace(/_/g, ' ') : '', keep: 3, min: 3 };
    }
    if (per && PP.indexOf(per) !== -1) {
      const i = PP.indexOf(per), a = PREP[p][i];
      return { a, pool: CONF[p].map(q => PREP[q] && PREP[q][i]), w: ctx.why, c: IT3[per] && /\bit\b/i.test(ctx.e || '') && !/\b(him|her|his|he|he's|she|she's)\b/i.test(ctx.e) ? 'it' : OBJE[per], keep: 3, min: 4 };
    }
    if (per === 'an') { const a = CONFART[p]; return { a, pool: CONF[p].map(q => CONFART[q]), w: ctx.why, c: '', keep: 3, min: 4 }; }
    if (!CONF[p]) throw new Error('prep ' + p);
    return { a: p, pool: CONF[p], w: ctx.why, c: '', keep: 3, min: 4 };
  }

  // ---- saor ----------------------------------------------------------------------------------------------
  function saor(s) {
    const [pt0, v, t] = s, pt = pt0 === '-' ? '' : pt0;
    const a = form(pt, v, t, 'saor'); if (!a) throw new Error('no autonomous ' + v + ' ' + t);
    const pool = [];
    if (t === 'caite') pool.push(form(pt, v, 'caite', 'se'), L(verb(v).f.caite.saor[0]), form(pt, v, 'lait', 'saor') || form('', v, 'lait', 'saor'), form(pt, v, 'fhaist', 'saor'));
    else pool.push(form(pt, v, t, 'se'), form(pt, v, t === 'lait' ? 'fhaist' : 'lait', 'saor'), form(pt, v, 'caite', 'saor'), form(pt, v, t === 'coinn' ? 'fhaist' : 'coinn', 'saor'));
    const w = t === 'caite' ? (pt && pt !== 'a' && GA.NI_PAST[v] ? 'Autonomous past of ' + v + ', dependent form: ' + a + '.' : /^(bí|feic|clois|téigh|tar)$/.test(v) ? 'Autonomous past of ' + v + ': ' + a + ', with its own séimhiú.' : "Autonomous past: no séimhiú and no d' (" + a + ').') : 'Nobody is named: the autonomous ' + { lait: 'present', fhaist: 'future', coinn: 'conditional', gnath: 'past habitual', gl: 'habitual' }[t] + ', ' + a + '.';
    return { a, pool, w, c: v + ', ' + TEN[t], pre: pt && pt !== 'a' ? pword(pt, v, t) : pt, keep: 2, min: 4 };
  }

  // ---- ceart: find and fix ---------------------------------------------------------------------------------
  function noun2(w) { try { const n = noun(w); return [n.gs, n.np, E(n.np)]; } catch (e) { return []; } }
  function ceart(spec, ctx) {
    let m;
    if ((m = /^(.*?)>(.*?)(?:\s*~\s*(.*))?$/.exec(spec))) return { bad: m[1].trim(), a: m[2].trim(), pool: m[3] ? m[3].split(/\s*,\s*/) : [] };
    const P = spec.split(/\s+/);
    if (P[0] === 'D') { const [, pt, v, t, p0] = P, p = p0 || 'se', a = full(pt, v, t, p), pw = pword(pt, v, t); return { bad: pw + ' ' + form('', v, t, p), a, pool: [full(pt === 'ní' ? 'an' : 'ní', v, t, p), form('', v, t, p), pw + ' ' + form('go', v, t, p), full(pt, v, OTHERT[t][0], p)] }; }
    if (P[0] === 'R') { const [, pt, v, p0] = P, p = p0 || 'se', a = full(pt, v, 'caite', p); return { bad: pt + ' ' + L(verb(v).f.caite.se[0]), a, pool: [full(pt, v, 'lait', p), form('', v, 'caite', p), pword(pt, v, 'caite') + ' ' + form('go', v, 'lait', p), full(pt === 'ní' ? 'an' : 'ní', v, 'caite', p)] }; }
    if (P[0] === 'T') { const [, pt0, v, t1, t2, p0] = P, pt = pt0 === '-' ? '' : pt0, p = p0 || 'se', f = t => (pt ? full(pt, v, t, p) : form('', v, t, p)); return { bad: f(t2), a: f(t1), pool: ['lait', 'caite', 'fhaist', 'coinn', 'gnath'].filter(t => t !== t1 && t !== t2).map(f) }; }
    if (P[0] === 'A') { const r = aid(['aj'].concat(P.slice(1)), { prevRaw: ctx.prevRaw }); return { bad: P[4] || P[1], a: r.a, pool: r.pool }; }
    if (P[0] === 'N') { const n = +P[1], nn = noun(P[2]); return { bad: CARD[n] + ' ' + nn.np, a: numNoun(n, nn.w), pool: [CARD[n] + ' ' + nn.w, CARD[n] + ' ' + L(nn.w), CARD[n] + ' ' + E(nn.w)] }; }
    const [k, w0] = P, w = (w0 || '').replace(/_/g, ' ');
    const sh = GA.shapes(w);
    if (k === 'L') { const uru = /(^| )(sa|den|don)$/i.test(ctx.before); return { bad: w, a: L(w), pool: (uru ? sh.filter(z => z !== E(w)) : [E(w)].concat(sh)).concat(uru ? noun2(w) : []), w: 'séimhiú' }; }   // sa bpáirc is allowed
    const syst = /\b(ar|ag|as|leis|roimh|chuig|thar|tríd) an$|faoin$|ón$/i.test(ctx.before);   // the séimhiú system is allowed too: typed
    if (k === 'E') return { bad: w, a: E(w), x: syst ? [L(w)] : [], pool: syst ? sh.filter(z => z !== L(w)).concat(noun2(w)) : [L(w)].concat(sh), w: 'urú' };
    if (k === 'EL') return { bad: L(w), a: E(w), pool: [w].concat(sh), w: 'urú' };
    if (k === 'LE') return { bad: E(w), a: L(w), pool: [w].concat(sh), w: 'séimhiú' };
    if (k === '0L') return { bad: L(w), a: w, pool: [E(w)].concat(sh), w: 'none' };
    if (k === '0E') return { bad: E(w), a: w, pool: [L(w)].concat(sh), w: 'none' };
    if (k === 'h') return { bad: w, a: GA.hPrefix(w), pool: sh };
    if (k === 't') return { bad: w, a: GA.tPrefix(w), pool: sh };
    if (k === 'ts') return { bad: w, a: GA.tsPrefix(w), pool: [L(w)].concat(sh) };
    const n = /^g/.test(k) && noun(w0);
    if (k === 'ga') return { bad: 'an ' + (n.g === 'm' && vow(n.w) ? GA.tPrefix(n.w) : n.g === 'f' ? L(n.w) : n.w), a: (n.g === 'm' ? 'an ' : 'na ') + gsArt(n), pool: [(n.g === 'm' ? 'an ' : 'na ') + n.w, (n.g === 'm' ? 'na ' : 'an ') + n.gs, (n.g === 'm' ? 'an ' : 'na ') + n.gs] };
    if (k === 'g') return { bad: n.w, a: n.gs, pool: [L(n.w), L(n.gs), n.np] };
    if (k === 'gp') return { bad: 'na ' + GA.hPrefix(n.np), a: 'na ' + E(n.gp), pool: ['na ' + n.gs, 'an ' + n.np, 'na ' + E(n.np), 'na ' + L(n.gp)] };
    throw new Error('ceart spec ' + spec);
  }

  const MK = { rel, goi, ma, gin, adh, va, aid, cop, uimh, treo, reamh, saor };
  const words = D.words;
  /* a spec's last part may be a list (me,si,siad or 3,7,12): one item each; {o} and {n} in the English follow it */
  const OEN = { me: 'me', tu: 'you', se: 'him', si: 'her', muid: 'us', sibh: 'you all', siad: 'them' };
  const IT = { se: 'it', si: 'it', siad: 'them' };
  function expand(line) {
    const m = /\[([^\]]*)\]/.exec(line); if (!m) return [line];
    const parts = m[1].split(/\s+/); let i = parts.findIndex(x => x.indexOf(',') !== -1 && !/^(x|\S*>)/.test(parts[1] === 'x' ? 'x' : ''));
    if (i === -1 && /\{(o|it|pl|n|nth)\}/.test(line)) i = parts.findIndex((x, j) => j && (OEN[x] || /^\d+$/.test(x) || PL[x.replace(/_/g, ' ')]));   // a list of one
    if (i === -1 || parts[1] === 'x' || m[1].indexOf('>') !== -1) return [line];
    return parts[i].split(',').map(v => {
      const q = parts.slice(); q[i] = v;
      return line.replace(m[0], '[' + q.join(' ') + ']').replace(/\{o\}/g, OEN[v]).replace(/\{it\}/g, IT[v]).replace(/\{pl\}/g, PL[v.replace(/_/g, ' ')] ? PL[v.replace(/_/g, ' ')][2] : '').replace(/\{n\}/g, NEN(+v)).replace(/\{nth\}/g, ENTH[+v] || '').replace(/\| ([a-z])/, (z, c) => '| ' + c.toUpperCase());
    });
  }
  const ENTH = { 1: 'first', 2: 'second', 3: 'third', 4: 'fourth', 5: 'fifth', 6: 'sixth', 7: 'seventh', 8: 'eighth', 9: 'ninth', 10: 'tenth', 11: 'eleventh', 12: 'twelfth', 13: 'thirteenth', 14: 'fourteenth', 15: 'fifteenth', 16: 'sixteenth', 17: 'seventeenth', 18: 'eighteenth', 19: 'nineteenth', 20: 'twentieth' };
  function NEN(n) {
    const U = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'], T = { 20: 'twenty', 30: 'thirty', 40: 'forty', 50: 'fifty', 60: 'sixty', 70: 'seventy', 80: 'eighty', 90: 'ninety', 100: 'a hundred', 1000: 'a thousand' };
    return U[n] || T[n] || String(n);
  }

  /* one source line -> one bank item */
  function make(kind, line) {
    const cols = line.split('|').map(x => x.trim());
    const [b, t] = cols[0].split(/\s+/);
    let why = null, x = [], e = cols[2];
    cols.slice(3).forEach(c => { if (/^x=/.test(c)) x = c.slice(2).split(/\s*;\s*/); else if (/^s=/.test(c)) return; else if (c) why = c; });   // s= the source, for the author
    const m = /\[([^\]]*)\]/.exec(cols[1]);
    if (!m) throw new Error('no [spec]');
    const before = cols[1].slice(0, m.index), after = cols[1].slice(m.index + m[0].length);
    const prevRaw = before.trim().split(/\s+/).pop() || '', prev = prevRaw.toLowerCase();
    const prev2 = (before.trim().split(/\s+/).slice(-2)[0] || '').toLowerCase();
    const next = (after.replace(/^[\s.,;:!?]+/, '').split(/[\s.,;:!?]+/)[0]) || '';
    if (kind === 'ceart') {
      const r = ceart(m[1], { prevRaw, before: before.trim() });
      x = x.concat(r.x || []);
      const q = before + r.bad + after, o = [r.a].concat(uniq(r.pool).filter(z => z && z !== r.a && z !== r.bad));
      if (o.length < 2) throw new Error('only ' + o.length + ' options');
      if (!why) throw new Error('no why');
      const C = z => !before ? cap(z) : z;
      const oo = [C(r.a)].concat(shuffleSeed(o.slice(1), q).slice(0, 3).map(C));
      return { k: kind, q: C(q), a: C(r.a), bad: C(r.bad), at: before.trim() ? words2(before).length : 0, x: x.length ? x.map(C) : undefined, o: oo, e, w: why, b, t, s: 1, fin: C(before + r.a + after) };
    }
    const len = /\^$/.test(m[1]), spec = m[1].replace(/\^$/, '').trim().split(/\s+/);
    const r = MK[kind](spec, { b, prev, prev2, prevRaw, next, why, len, en: why, e, before, after });
    if (!r || !r.a) throw new Error('no answer for ' + m[1]);
    const pre = r.pre ? (before.trim() ? r.pre : cap(r.pre)) + ' ' : '';
    const gap = pre + '___' + (r.c ? ' (' + r.c + ')' : '');
    const tail = r.tail ? ' ' + r.tail : '';
    const q = (before + gap + tail + after).replace(/\s+/g, ' ').trim();
    const opts = four(r.a, r.pool, q, r.keep, (r.not || []).concat(x, r.x || []));
    if (opts.length < (r.min || 4)) throw new Error('only ' + opts.length + ' options: ' + opts.join(' / '));
    const head = (!before.trim() || /[.?!]\s*$/.test(before)) && !r.pre, C = z => head ? cap(z) : z;
    const fin = ((before.trim() ? before : '') + (pre + C(r.a) + tail) + (r.glue ? after.replace(/^\s+/, '') : after)).replace(/\s+/g, ' ').trim();
    if (/\{|undefined/.test(e + opts.join(' '))) throw new Error('unfilled: ' + e + ' / ' + opts.join(' / '));
    const w = why || r.w;
    if (!w) throw new Error('no why');
    return { k: kind, q, a: C(r.a), x: uniq((r.x || []).concat(x)).map(C).filter(z => z !== C(r.a)), o: opts.map(C), e, w, b, t, s: kind === 'reamh' || (kind === 'treo' && t === 'gaoth') || (kind === 'va' && t === 'agam') ? 1 : undefined, fin: fin.charAt(0).toUpperCase() + fin.slice(1) };
  }
  function words2(s) { return s.trim().split(/\s+/).filter(Boolean); }
  return { genWhy, make, expand, KINDS: Object.keys(MK).concat(['ceart']), noun, adj, verb, COP, TR, numNoun };
};
