#!/usr/bin/env node
/* node tools/lev/build-rooms.js   writes desk/lev/data-rooms.js (window.LEV_ROOMS) for the Levantine desk's practice rooms, and the "Irregular verbs"
 * tabs of the tense pages of the grammar book (tools/desk/src/lev/page-extras.json). Run it after the units change, then build-grammar.js lev.
 *   verbs:   every verb a lesson lists as "past، present" (tr "past, present"), conjugated by conj.js from the unit's own pair, with the irregular cells of
 *            src/verb-fix.json (ija) and the A1 rules the units teach over the conjugator (aklat, akhdat; the feminine participle in -a after back sounds).
 *            The script of a form is the units' own spelling of that word where they have it, else its letters with the marks of read.js markFrom, kept
 *            only when the reader reads it as its Latin; a form with no script is left out of the tables, never guessed.
 *   tables:  every table of the lessons with a row for each person (I, you, he ... they) and Arabic with its Latin: endings, biddi, ʕind-, verbs.
 *   numbers: the units' numbers (a1-02, a1-04, a1-08, a2-14) and the rule that joins them (levNumber, levDinars, written into the file for the desk);
 *            1 to 999 alone and with dīnār and the years 1950 to 2030 are read back here.
 *   voices:  every line on the tapes said in another variety (dial with amm), and the lesson tables of b1-15 and b1-17, with the Ammani beside it. */
'use strict';
const fs = require('fs'), path = require('path'), ROOT = path.resolve(__dirname, '../..') + '/';
const Rd = require('./read.js'), C = require('./conj.js');
const SRC = ROOT + 'tools/desk/src/lev/', FIX = JSON.parse(fs.readFileSync(__dirname + '/src/verb-fix.json', 'utf8'));
const P = /[.,;:!?؟،؛…"«»()“”]/g, cl = s => String(s == null ? '' : s).replace(P, ' ').replace(/\s+/g, ' ').trim(), strip = s => String(s).replace(/<br>/g, ' ').replace(/<[^>]+>/g, '').trim();
const isAr = s => /[ء-ي]/.test(s);
const units = fs.readdirSync(SRC).filter(f => /^ch\d+\.json$/.test(f)).sort().map(f => JSON.parse(fs.readFileSync(SRC + f, 'utf8')));

/* ---- the units' own spellings: every Arabic line with its tr, word by word where the reader agrees ---- */
const words = new Map();
function addLine(x, tr) {
  if (!x || !tr || Array.isArray(tr) || !isAr(x)) return;
  const a = cl(x).split(' '), b = cl(tr).split(' '); if (a.length !== b.length) return;
  a.forEach((w, i) => { const t = b[i].toLowerCase(); if (!Rd.matches(w, t)) return; let m = words.get(t); if (!m) words.set(t, m = {}); m[w] = (m[w] || 0) + 1; });
}
function walkBlocks(bs, fn) { (bs || []).forEach(b => { fn(b); if (b.t === 'tabs') b.tabs.forEach(t => walkBlocks(t.blocks, fn)); }); }
units.forEach(j => {
  const S = s => s && !s.dial && !s.fusha && addLine(s.x, s.tr);
  ['story', 'texts', 'hear'].forEach(k => (j[k] || []).forEach(t => (t.paras || []).forEach(p => p.forEach(S))));
  (j.dictation || []).forEach(d => d.lines.forEach(S)); (j.back || []).forEach(d => d.sents.forEach(S)); (j.translate || []).forEach(t => (t.lines || []).forEach(S));
  (j.talk || []).forEach(t => t.prompts.forEach(p => { S(p); (p.model || []).concat(p.model2 || []).forEach(S); }));
  (j.scenes || []).forEach(sc => (sc.turns || []).forEach(t => !t.dial && !t.fusha && addLine(t.npc, t.tr)));
  j.lessons.forEach(l => {
    (l.words || []).forEach(w => { const a = String(w.x).split('،'), b = String(w.tr).split(','); if (a.length === b.length) a.forEach((x, i) => addLine(x, b[i])); });
    walkBlocks(l.blocks, b => {
      if (b.t === 'ex') b.items.forEach(S);
      if (b.t === 'table') b.rows.forEach(r => { for (let i = 0; i + 1 < r.length; i++) { const x = strip(r[i]), t = strip(r[i + 1]); if (isAr(x) && !isAr(t)) { const xs = x.split(/\s*[\/،]\s*/), ts = t.split(/\s*[\/,]\s*/); if (xs.length === ts.length) xs.forEach((xx, k) => addLine(xx, ts[k])); } } });
    });
    (l.sets || []).forEach(st => (st.items || []).forEach(i => { if (i.x && i.tr && !i.fusha) addLine(i.x, i.tr); }));
  });
});
const unitSpelling = t => { const m = words.get(String(t).toLowerCase()); return m ? Object.keys(m).sort((a, b) => m[b] - m[a])[0] : null; };

/* ---- a Latin form -> its script: the units' spelling, else letters for the sounds with the marks of markFrom, read back ---- */
const LET = { b: 'ب', t: 'ت', j: 'ج', 'ḥ': 'ح', kh: 'خ', d: 'د', r: 'ر', z: 'ز', s: 'س', sh: 'ش', 'ṣ': 'ص', 'ḍ': 'ض', 'ṭ': 'ط', 'ẓ': 'ظ', 'ʕ': 'ع', gh: 'غ', f: 'ف', k: 'ك', l: 'ل', m: 'م', n: 'ن', h: 'ه', w: 'و', y: 'ي', g: 'گ', q: 'ق', 'č': 'چ', v: 'ڤ', p: 'پ' };
const bare = s => String(s).replace(/[\u064B-\u0652\u0670]/g, '').normalize('NFC');
const LONG = { 'ā': 'ا', 'ī': 'ي', 'ē': 'ي', 'ū': 'و', 'ō': 'و' }, SHORTV = 'aiueo';
function toks(lat) { const out = []; const s = String(lat).normalize('NFC').toLowerCase(); for (let i = 0; i < s.length; i++) { const d = s.slice(i, i + 2); if (d === 'sh' || d === 'kh' || d === 'gh') { out.push(d); i++; } else out.push(s[i]); } return out; }
function cands(lat, hint, kind) {
  const T = toks(lat), H = hint || '', hasQ = /ق/.test(H), hasHz = /[أإءئؤآ]/.test(H), ends = H.split(' ').map(w => w.slice(-1));
  let acc = [''];
  const opts = (tk, i) => {
    const last = i === T.length - 1;
    if (tk === 'ʔ') return [].concat(hasQ ? ['ق'] : [], hasHz || !hasQ ? ['أ', 'ء', 'ئ', 'ؤ', 'ا', 'إ'] : []);
    if (i > 0 && T[i - 1] === tk && (LET[tk] || tk === 'ʔ')) return [''];
    if (tk === 's' && /ث/.test(H)) return ['ث', 'س'];
    if (tk === 'z' && /ذ/.test(H)) return ['ذ', 'ز'];
    if (tk === 'ḍ' && /ظ/.test(H)) return ['ظ', 'ض'];
    if (LET[tk]) return [LET[tk]];
    if (LONG[tk]) return i === 0 && tk === 'ā' ? ['آ'] : [LONG[tk]];
    if (SHORTV.includes(tk)) {
      if (i === 0) return tk === 'a' ? ['أ', 'ا'] : tk === 'i' ? (/^إ/.test(H) ? ['إ', 'ا'] : ['ا', 'إ']) : ['ا', 'أ'];
      if (last) {
        if (tk === 'a') return kind === 'we' ? ['ا'] : kind === 'apf' ? ['ة'] : ends.includes('ا') ? ['ا', 'ى'] : ['ى', 'ا'];
        return tk === 'i' ? ['ي'] : tk === 'u' ? ['وا'] : tk === 'e' ? ['ة'] : tk === 'o' ? ['ه'] : [''];
      }
      return [''];
    }
    return null;
  };
  for (let i = 0; i < T.length; i++) { const o = opts(T[i], i); if (!o) return []; const nx = []; acc.forEach(a => o.forEach(c => nx.push(a + c))); acc = nx.slice(0, 64); }
  return acc;
}
let fromUnits = 0, made = 0, none = 0;
/* the units' own spelling is taken when its letters are one of the candidates (a word of another meaning with the same Latin is not) */
function scriptOf(lat, hint, kind) {
  const cs = cands(lat, hint, kind), u = unitSpelling(lat);
  if (u && cs.includes(bare(u))) { fromUnits++; return u; }
  for (const b of cs) { const m = Rd.markFrom(b, lat); if (m && Rd.matches(m, lat)) { made++; return m; } }
  none++; return null;
}
/* ---- verbs ---- */
const PER = ['ana', 'inta', 'inti', 'huwwe', 'hiyye', 'iḥna', 'intu', 'humme'], IMP = ['inta', 'inti', 'intu'];
const CV = require('./course-verbs.js').courseVerbs(units), vlist = CV;
const verbs = [], verbF = {};
CV.forEach(v => {
  const form = v.form, f = v.f;
  const hint = v.p + ' ' + v.s, F = {};
  const one = (lat, kind) => { if (!lat) return null; const x = scriptOf(lat, hint, kind); return x ? [lat, x] : null; };
  F.past = PER.map(p => one(f.past && f.past[p], p === 'iḥna' ? 'we' : '')); F.pres = PER.map(p => one(f.pres && f.pres[p])); F.subj = PER.map(p => one(f.subj && f.subj[p]));
  F.imp = IMP.map(p => one(f.imp && f.imp[p])); F.ap = f.ap ? ['m', 'f', 'pl'].map(k => one(f.ap[k], k === 'f' ? 'apf' : '')) : [null, null, null];
  if (['past', 'pres', 'subj'].some(t => F[t].filter(Boolean).length < 8)) return;   /* a verb shows only with every person of the three main tenses */
  const G = ['past', 'pres', 'subj', 'imp', 'ap'];   /* compact: each tense one string, forms joined by spaces, a missing form as - */
  /* the script without its marks, which the desk puts back with LevRead.markFrom; a form whose marks would come back otherwise keeps them */
  const packX = x => { const b = bare(x[1]); return Rd.markFrom(b, x[0]) === x[1].normalize('NFC') ? b : x[1]; };
  verbs.push([v.u, v.p, v.pt, v.s, v.st, v.en, form, G.map(t => F[t].map(x => x ? x[0] : '-').join(' ')).join('|'), G.map(t => F[t].map(x => x ? packX(x) : '-').join(' ')).join('|')]);
  verbF[v.pt] = F;
});

/* ---- every person table of the lessons ---- */
const LAB = { ana: 1, inta: 1, inti: 1, huwwe: 1, hiyye: 1, 'iḥna': 1, intu: 1, humme: 1, I: 1, 'you (to a man)': 1, 'you (to a woman)': 1, he: 1, she: 1, we: 1, 'you (to two or more)': 1, they: 1, me: 1, you: 1, him: 1, her: 1, us: 1, them: 1, my: 1, your: 1, his: 1, our: 1, their: 1 };
const tables = [];
units.forEach(j => j.lessons.forEach(l => { let head = l.title; walkBlocks(l.blocks, b => {
  if (b.t === 'h') head = b.text; if (b.t !== 'table') return;
  const rows = b.rows.filter(r => LAB[strip(r[0])]); if (rows.length < 6) return;
  const pairs = []; for (let c = 1; c + 1 < b.rows[0].length; c++) if (rows.every(r => isAr(strip(r[c] || '')) && !isAr(strip(r[c + 1] || '')) && strip(r[c + 1]))) pairs.push(c);
  if (!pairs.length) return;
  const ok = rows.every(r => pairs.every(c => strip(r[c]).split(/\s*\/\s*/).length === strip(r[c + 1]).split(/\s*\/\s*/).length && strip(r[c]).split(/\s*\/\s*/).every((x, k) => Rd.matches(cl(x), cl(strip(r[c + 1]).split(/\s*\/\s*/)[k])))));
  if (!ok) return;
  const en = (b.head || []).findIndex(h => /^English$/i.test(h));
  tables.push({ u: j.id, l: l.id, t: head, h: pairs.map(c => (b.head || [])[c] && !/^(Arabic|Latin)$/i.test(b.head[c]) ? strip(b.head[c]) : ''), r: rows.map(r => [strip(r[0])].concat(pairs.map(c => [strip(r[c]), strip(r[c + 1])]), en >= 0 ? [strip(r[en])] : [])) });
}); }));

/* ---- numbers ---- */
function tableRows(lid, heading) {
  let out = null; units.forEach(j => j.lessons.forEach(l => { if (l.id !== lid) return; let h = ''; walkBlocks(l.blocks, b => { if (b.t === 'h') h = b.text; else if (b.t === 'table' && h === heading && !out) out = b.rows.map(r => r.map(strip)); }); }));
  if (!out) throw new Error('no table under ' + lid + ' ' + heading); return out;
}
const N = { one: {}, short: {}, teen: {}, teenN: {}, ten: {}, hun: {}, hunN: {} };
tableRows('a1-02-3', 'Numbers one to ten').forEach(r => { N.one[+r[0]] = [r[1], r[2]]; });
tableRows('a1-08-3', 'Three to ten before a noun').forEach(r => { const t = r[3].split(/,\s*/); N.short[+r[0]] = [r[2], t[1]]; });
tableRows('a2-14-l1', 'Eleven to nineteen before a noun').forEach((r, i) => { if (r.length === 5) { N.teen[11 + i] = [r[0], r[1]]; N.teenN[11 + i] = [r[2].split(' ')[0], r[3].split(' ')[0]]; } });
tableRows('a1-04-2', 'Twenty to a hundred').forEach(r => { if (+r[0] < 100) N.ten[+r[0]] = [r[1], r[2]]; });
tableRows('a2-14-l1', 'Hundreds').forEach(r => { N.hun[+r[0]] = [r[1], r[2]]; N.hunN[+r[0]] = [r[3].split(' ')[0], r[4].split(' ')[0]]; });
/* a number in words, [script, Latin]: noun = before a noun (the teens in -ar, -mīt for whole hundreds). The same function runs in the desk (data-rooms.js). */
function levNumber(N, n, noun) {
  const W = w => ['وْ' + w[0], 'w-' + (/^[aiuāīūeo]/.test(w[1]) ? 'ʔ' : '') + w[1]];   /* and: وْ joined; ʔ after the prefix where the word starts with a vowel */
  const join = parts => [parts.map((p, i) => i ? W(p)[0] : p[0]).join(' '), parts.map((p, i) => i ? W(p)[1] : p[1]).join(' ')];
  const below100 = m => m <= 10 ? [N.one[m]] : m < 20 ? [noun ? N.teenN[m] : N.teen[m]] : m % 10 === 0 ? [N.ten[m]] : [N.one[m % 10], N.ten[m - m % 10]];
  if (n >= 1950 && n <= 2099) return join([n < 2000 ? ['أَلْف', 'alf'] : ['أَلْفين', 'alfēn']].concat(n < 2000 ? [N.hun[900]] : [], n % 100 ? below100(n % 100) : []));
  const h = Math.floor(n / 100) * 100, r = n % 100, parts = [];
  if (h) parts.push(r ? N.hun[h] : (noun ? N.hunN[h] : N.hun[h]));
  if (r) parts.push(...below100(r));
  return join(parts);
}
/* n dinars: one dīnār, two dīnārēn, three to ten the short number and the plural, from eleven the singular; null where the course does not say (101 to 110) */
function levDinars(N, n) {
  if (n === 1) return ['دينار', 'dīnār']; if (n === 2) return ['دينارين', 'dīnārēn'];
  if (n <= 10) return [N.short[n][0] + ' دَنانير', N.short[n][1] + ' danānīr'];
  if (n % 100 && n % 100 <= 10) return null;
  const b = levNumber(N, n, true); return [b[0] + ' دينار', b[1] + ' dīnār'];
}
const bad = [];
for (let n = 1; n <= 999; n++) [levNumber(N, n, false), levDinars(N, n)].forEach(x => { if (x && !Rd.matches(cl(x[0]), cl(x[1]))) bad.push(n + ': ' + x.join(' / ')); });
for (let y = 1950; y <= 2030; y++) { const x = levNumber(N, y, false); if (!Rd.matches(cl(x[0]), cl(x[1]))) bad.push(y + ': ' + x.join(' / ')); }

/* ---- other voices: tape lines with their Ammani, and the lessons' tables of what is heard and what Amman says ---- */
const NAME = { irbid: 'Irbid and the north', nablus: 'Nablus and Jerusalem', syria: 'Damascus', egypt: 'Egypt', bedu: 'the Bedouin', karak: 'Karak and the south' };
const voices = [];
units.forEach(j => {
  const add = (s, where) => { if (s && s.dial && NAME[s.dial] && s.amm && s.amm.x && s.amm.tr && s.tr && Rd.matches(cl(s.amm.x), cl(s.amm.tr))) voices.push([s.dial, j.id, s.x, s.tr, s.amm.x, s.amm.tr, s.en || '', where]); };
  ['story', 'texts', 'hear'].forEach(k => (j[k] || []).forEach(t => (t.paras || []).forEach(p => p.forEach(s => add(s, t.title || k)))));
  (j.scenes || []).forEach(sc => (sc.turns || []).forEach(t => add({ dial: t.dial, x: t.npc, tr: t.tr, amm: t.amm, en: t.npcEn }, sc.title || 'scene')));
  j.lessons.forEach(l => { let h = ''; walkBlocks(l.blocks, b => {
    if (b.t === 'h') h = b.text; if (b.t !== 'table' || !/^(Egyptian|Heard)$/.test((b.head || [])[0]) || !/^In Amman$/.test((b.head || [])[2])) return;
    const dial = /Egyptian/.test(b.head[0]) ? 'egypt' : /kon|Nablus|Jerusalem/.test(h) ? 'nablus' : /Damascus/.test(h) ? 'syria' : 'irbid';
    b.rows.forEach(r => { r = r.map(strip); if (r.length >= 5 && Rd.matches(cl(r[2].split(/\s*[\/،,]\s*/)[0]), cl(r[3].split(/\s*[\/,]\s*/)[0]))) voices.push([dial, j.id, r[0], r[1], r[2], r[3], r[4], h]); });
  }); });
});

/* ---- the Irregular verbs tabs of the tense pages: ija, akal, akhad, aʕṭa, kān, from the verbs above. A label is the verb as the Verbs page lists it
 * (the units' spelling of its past, which tools/desk/build-lookup-lev.js gives the look-up too) and, in brackets, its Latin and English, as the drill reads it ---- */
const PL = ['I', 'you (to a man)', 'you (to a woman)', 'he', 'she', 'we', 'you all', 'they'], IL = ['to a man', 'to a woman', 'to two or more'];
const tab = (pt, rows) => {
  const v = verbs.find(x => x[2] === pt), F = verbF[pt]; if (!v) throw new Error('no verb ' + pt);
  return { label: v[1] + ' (' + v[2] + ', ' + v[5].split(/[;,(]/)[0].trim() + ')', blocks: [{ t: 'table', head: ['', 'Arabic', 'Latin'], targetCols: [1], rows: rows(F).filter(r => r[1] && r[2]) }] };
};
const per = (forms, labels, pre) => forms.map((f, i) => [labels[i], f ? (pre ? pre[0] + ' ' : '') + f[1] : '', f ? (pre ? pre[1] + ' ' : '') + f[0] : '']);
const IRR = ['ija', 'akal', 'akhad', 'aʕṭa', 'kān'];
const extras = {
  'past': { tenses: ['past'], irr: IRR.map(pt => tab(pt, F => per(F.past, PL))) },
  'b-present': { tenses: ['pres'], irr: IRR.map(pt => tab(pt, F => per(F.pres, PL))) },
  'bare-present': { tenses: ['subj'], irr: IRR.map(pt => tab(pt, F => per(F.subj, PL))) },
  'future': { tenses: ['fut'], irr: IRR.map(pt => tab(pt, F => per(F.subj, PL, ['رَح', 'raḥ']))) },
  'orders': { tenses: ['imp'], irr: IRR.filter(pt => pt !== 'kān').map(pt => tab(pt, F => per(F.imp, IL))) },
  'participle': { tenses: ['part'] }
};

/* ---- write ---- */
if (bad.length) { console.error('numbers that do not read back:\n  ' + bad.slice(0, 20).join('\n  ')); process.exit(1); }
const data = { verbs, tables, N, voices, names: NAME };
fs.writeFileSync(ROOT + 'desk/lev/data-rooms.js', '/* GENERATED by tools/lev/build-rooms.js from tools/desk/src/lev and tools/lev. Do not edit. */\nwindow.LEV_ROOMS=' + JSON.stringify(data) + ';\n(function () {\n' + levNumber.toString() + '\n' + levDinars.toString() + '\nwindow.LEV_ROOMS.number = levNumber; window.LEV_ROOMS.dinars = levDinars;\n})();\n');
fs.writeFileSync(SRC + 'page-extras.json', JSON.stringify(extras, null, 1) + '\n');
console.log('lev rooms: ' + verbs.length + ' of ' + vlist.length + ' verbs (forms: ' + fromUnits + ' spelled as the units do, ' + made + ' marked by the reader, ' + none + ' left out), ' + tables.length + ' person tables, numbers 1 to 999 and the years read back, ' + voices.length + ' lines in other voices -> desk/lev/data-rooms.js; page-extras.json');
