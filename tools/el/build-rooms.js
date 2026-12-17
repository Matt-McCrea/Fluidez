#!/usr/bin/env node
/* node tools/el/build-rooms.js   writes desk/el/data-rooms.js (window.EL_ROOMS) for the practice rooms of desk/el/rooms.js. Nothing is typed by hand: every item is
 * computed from the phone app's data (ellinika/data), its grammar banks (gaps-*.js) and the units as built (desk/el/data/ch), so the rooms grow as units are written.
 *   bank     the gap items of the banks, sorted into rooms: arthro (ptoseis, epitheta, sygkrisi), aspect (opsi, and the rimata of the simple and continuous forms and the past)
 *   numbers  arithmoi and ora of the banks, and computed: a number with a noun of the noun tables (the gender and the plural from NUMBERS and EL_NOUNS), the time
 *            (from NUMBERS: και, παρά, τέταρτο, μισή), the date (the month in the genitive from the noun tables)
 *   pron     lines of the units where one or two weak pronouns stand next to a verb form of verbs.js (before the verb after θα, να, δεν, μην, που; after a command):
 *            the verb and its pronouns are cut out for the learner to put in order
 *   fix      every "fix" set of every unit (a sentence with a mistake to correct), so a new unit's set is there after this runs
 *   spell    a word with a recording, spelt with the letters of one sound (ι η υ ει οι υι; ε αι; ο ω): the spellings that are not words themselves are the wrong ones
 *   stress   a word with a recording and its tonos on each vowel: which one is right
 * Run it after the units change: node tools/el/build-rooms.js */
'use strict';
const fs = require('fs'), vm = require('vm'), path = require('path'), R = path.resolve(__dirname, '../..') + '/';
global.window = global;
const WORDS = require(R + 'ellinika/data/words.js'), NUM = WORDS.NUMBERS, VERBS = require(R + 'ellinika/data/verbs.js'), { EL_NOUNS: NOUNS } = require(R + 'ellinika/data/nouns.js'), AUDIO = require(R + 'ellinika/data/audio.js');
window.EL_BANK = []; ['rimata', 'ptoseis', 'arithmoi', 'epitheta', 'opsi'].forEach(f => require(R + 'ellinika/data/gaps-' + f + '.js'));
const bare = s => String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').normalize('NFC').toLowerCase().replace(/ς/g, 'σ');
const nfc = s => String(s).normalize('NFC');
const BAND = { A1: 0, A2: 1, B1: 2, B2: 3 };
let seed = 20261217; const rnd = () => (seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296;
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const out = {};

/* ---- the banks ---- */
const it = b => { const o = { q: b.q, a: b.a, o: b.o, e: b.e, w: b.w, b: b.b, t: b.t }; if (b.x) o.x = b.x; return o; };
const B = window.EL_BANK;
out.arthro = B.filter(b => b.k === 'ptoseis' || b.k === 'epitheta').map(it);
out.aspect = B.filter(b => b.k === 'opsi' || (b.k === 'rimata' && /^(futS|futC|subj|impS|impC|aor|impf)$/.test(b.t))).map(it);

/* ---- numbers ---- */
const nums = B.filter(b => b.k === 'arithmoi').map(it);
const nword = (n, g) => { const v = NUM[String(n)]; return !v ? null : typeof v === 'string' ? v : v[g]; };
const nouns = []; WORDS.forEach(w => { const n = NOUNS[w.el]; if (w.pos === 'noun' && n && n.g && n.sg && n.pl && n.sg.every(Boolean) && n.pl.every(Boolean) && w.r < 2200 && BAND[w.b] <= 2) nouns.push({ w, n }); });
const ART = { m: 'ο', f: 'η', n: 'το' }, NS = [1, 3, 4, 21, 13, 2, 5, 23, 14, 24, 7, 11, 33, 12, 34];
const comp = [];
nouns.slice(0, 160).forEach(({ w, n }, i) => {
  const k = NS[i % NS.length], nw = nword(k, n.g); if (!nw) return;
  const x = nw + ' ' + (k === 1 ? n.sg[0] : n.pl[0]), alts = []; if (n.g === 'f' && /μία/.test(x)) alts.push(x.replace('μία', 'μια'));
  const o = { p: k + ' + ' + ART[n.g] + ' ' + n.sg[0], e: w.en, x, b: w.b, w: 'The number agrees with the noun: ' + ({ m: 'masculine', f: 'feminine', n: 'neuter' }[n.g]) + (k === 1 ? ', one: ' : ', ' + (k < 5 || /(1|3|4)$/.test(String(k)) && k !== 11 && k !== 12 && k !== 13 && k !== 14 ? 'the number takes the gender, the noun is plural: ' : 'the noun is plural: ') ) + x + '.' };
  if (alts.length) o.alts = alts; comp.push(o);
});
out.numbers = { gaps: nums, nouns: comp };
/* the time, in the words of NUMBERS: και, παρά, τέταρτο, μισή */
const hourW = h => nword(h, 'f'), time = [];
[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].forEach(h => [0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55].forEach(m => {
  const h2 = h % 12 + 1; let x;
  if (m === 0) x = 'Είναι ' + hourW(h); else if (m === 15) x = 'Είναι ' + hourW(h) + ' και τέταρτο'; else if (m === 30) x = 'Είναι ' + hourW(h) + ' και μισή';
  else if (m < 30) x = 'Είναι ' + hourW(h) + ' και ' + nword(m, 'f'); else x = 'Είναι ' + hourW(h2) + ' παρά ' + (m === 45 ? 'τέταρτο' : nword(60 - m, 'f'));
  const alts = /μία/.test(x) ? [x.replace('μία', 'μια')] : []; const o = { p: h + ':' + (m < 10 ? '0' : '') + m, x, w: m < 30 ? 'Up to the half hour: the hour and και.' : m === 30 ? 'The half hour: και μισή.' : 'After the half hour: the next hour, παρά and the minutes left.' }; if (alts.length) o.alts = alts; time.push(o);
}));
out.numbers.time = shuffle(time).slice(0, 80);
const months = []; WORDS.forEach(w => { if (w.pos === 'noun' && NOUNS[w.el] && /^(January|February|March|April|May|June|July|August|September|October|November|December)$/.test(w.en)) months.push({ en: w.en, gen: NOUNS[w.el].sg[2] }); });
const dates = [];
months.forEach((mo, mi) => [1, 2, 3, 5, 8, 11, 14, 17, 21, 23, 24, 25, 28, 30, 31].forEach((d, di) => { if ((mi + di) % 3) return; const x = d === 1 ? 'Την πρώτη ' + mo.gen : 'Στις ' + nword(d, 'f') + ' ' + mo.gen, alts = [x.replace(/μία/, 'μια'), x.replace(mo.gen, mo.gen.toLowerCase())]; dates.push({ p: d + ' ' + mo.en, x, alts: alts.filter(a => a !== x), w: d === 1 ? 'The first: the ordinal, την πρώτη, and the month in the genitive.' : 'στις and the number (feminine, like η μέρα), then the month in the genitive.' }); }));
out.numbers.dates = shuffle(dates).slice(0, 50);

/* ---- the units ---- */
const chapters = fs.readdirSync(R + 'desk/el/data/ch').filter(f => /\.js$/.test(f)).sort().map(f => { let c; vm.runInNewContext(fs.readFileSync(R + 'desk/el/data/ch/' + f, 'utf8'), { Desk: { chapter(x) { c = x; } } }); return c; });
out.fix = []; const lines = [];
chapters.forEach(c => {
  (c.lessons || []).forEach(l => (l.sets || []).forEach(s => { if (s.kind === 'fix') (s.items || []).forEach(i => { if (i.bad && i.x) out.fix.push({ u: c.id, b: c.band, bad: i.bad, x: i.x, alts: i.alts || undefined, en: i.en, why: i.why }); }); }));
  const add = (x, en) => { if (x && en && typeof x === 'string') lines.push({ u: c.id, b: c.band, x, en }); };
  (c.dictation || []).concat(c.translate || []).forEach(b => (b.lines || []).forEach(s => add(s.x, s.en)));
  (c.back || []).forEach(b => (b.sents || []).forEach(s => add(s.x, s.en)));
  (c.story || []).concat(c.texts || [], c.hear || []).forEach(s => { (s.lines || []).forEach(l => add(l.x, l.en)); (s.paras || []).forEach(p => [].concat(p).forEach(l => l && add(l.x, l.en))); });
});
/* the weak pronouns beside a verb */
const vf = new Set(), imp = new Set();
VERBS.forEach(v => { ['pres', 'impf', 'aor', 'dep'].forEach(k => (v[k] || []).forEach(f => f && vf.add(nfc(f).toLowerCase()))); ['impC', 'impS'].forEach(k => (v[k] || []).forEach(f => f && imp.add(nfc(f).toLowerCase().replace(/^να /, '')))); });
const CL = new Set('μου σου του της μας σας τους με σε τον την το τις τα τη'.split(' ')), PRE = new Set('θα να δεν μην που και αν ότι όταν αλλά πως'.split(' ')), PUNCT = /^[.,;!?…:]$/;
const seen = new Set(); out.pron = [];
lines.forEach(o => {
  const toks = nfc(o.x).replace(/"/g, '').match(/[\p{L}\p{M}']+|[.,;!?…:]|\d+|[«»]/gu); if (!toks || seen.has(o.x)) return; const L = toks.map(t => t.toLowerCase());
  /* one sentence: cut at the stops around the cluster */
  for (let i = 0; i < L.length; i++) {
    if (!CL.has(L[i])) continue; let j = i; while (j < L.length && CL.has(L[j]) && j - i < 2) j++;
    const prev = i === 0 || PUNCT.test(L[i - 1]) || L[i - 1] === '«' || PRE.has(L[i - 1]); let a = -1, z = -1, kind = '', cl;
    if (prev && j < L.length && vf.has(L[j])) { a = i; z = j + 1; kind = 'before'; cl = toks.slice(i, j).concat(toks[j]); }
    else if (i > 0 && imp.has(L[i - 1]) && (j >= L.length || PUNCT.test(L[j]))) { a = i - 1; z = j; kind = 'after'; cl = toks.slice(i - 1, j); }
    if (a < 0) continue;
    let s0 = a; while (s0 > 0 && !/^[.!?;…]$/.test(toks[s0 - 1])) s0--; let s1 = z; while (s1 < toks.length && !/^[.!?;…]$/.test(toks[s1])) s1++; if (s1 < toks.length) s1++;
    const sent = toks.slice(s0, s1), left = toks.slice(s0, a), right = toks.slice(z, s1); if (sent.length < 3 || sent.length > 12 || sent.length !== toks.length) continue;
    /* a quote stays whole, with its guillemets: never half of one */
    const q = t => t.filter(x => x === '«').length - t.filter(x => x === '»').length; if (q(sent) !== 0 || q(left) < 0) continue;
    const join = t => t.join(' ').replace(/ ([.,;!?…:»])/g, '$1').replace(/« /g, '«');
    seen.add(o.x); out.pron.push({ u: o.u, b: o.b, k: (j - i > 1 ? 'two' : 'one') + kind, l: join(left), c: cl, r: join(right), e: o.en, x: join(sent) }); break;
  }
});
/* a good mix: all the two-pronoun lines, the commands, and a share of the single ones */
const two = out.pron.filter(p => /^two/.test(p.k)), aft = out.pron.filter(p => p.k === 'oneafter'), one = shuffle(out.pron.filter(p => p.k === 'onebefore')).slice(0, 150);
out.pron = two.concat(aft, one);

/* ---- sounds and spelling ---- */
const hasClip = w => !!AUDIO[w + '|el'];
const known = new Set(); WORDS.forEach(w => known.add(nfc(w.el))); VERBS.forEach(v => ['pres', 'impf', 'aor', 'dep', 'impC', 'impS'].forEach(k => (v[k] || []).forEach(f => f && known.add(nfc(f))))); Object.keys(NOUNS).forEach(k => { const n = NOUNS[k]; (n.sg || []).concat(n.pl || []).forEach(f => f && known.add(nfc(f))); });
const SETS = [['ει', 'οι', 'η', 'ι', 'υ'], ['αι', 'ε'], ['ω', 'ο']];
const GROUPS = /(ου|αυ|ευ|ηυ|ει|οι|υι|αι|η|ι|υ|ε|ω|ο)/g;
out.spell = [];
/* a word as units of a base letter and whether it carries the tonos */
const units = w => [...nfc(w)].map(ch => { const d = ch.normalize('NFD'); return { b: d[0], a: /[́]/.test(d) }; });
const build = u => u.map(x => (x.a ? (x.b + '́').normalize('NFC') : x.b)).join('');
WORDS.filter(w => /^[α-ωά-ώ]+$/.test(w.el) && w.el.length >= 4 && hasClip(w.el) && BAND[w.b] <= 2 && w.pos !== 'part').forEach(w => {
  const wd = nfc(w.el), U = units(wd), plain = U.map(x => x.b).join(''), cands = new Set(), rr = new RegExp(GROUPS.source, 'g'); let m;
  while ((m = rr.exec(plain))) {
    const i = m.index, g = m[1], set = SETS.find(s => s.includes(g)); if (!set) continue;
    const acc = U.slice(i, i + g.length).some(x => x.a);
    set.filter(s => s !== g).forEach(s => {
      const mid = [...s].map((c, k) => ({ b: c, a: acc && k === s.length - 1 }));
      cands.add(build(U.slice(0, i).concat(mid, U.slice(i + g.length))));
    });
  }
  const wrong = [...cands].filter(c => c !== wd && !known.has(c));
  if (wrong.length < 2) return;
  out.spell.push({ w: wd, en: w.en, b: w.b, o: shuffle(wrong).slice(0, 3).concat(wd), r: w.r });
});
out.spell = out.spell.filter(s => s.o.every(o => /^[α-ωά-ώ]+$/.test(o))).sort((a, b) => a.r - b.r).slice(0, 400).map(s => ({ w: s.w, en: s.en, b: s.b, o: shuffle(s.o) }));
const VOW = 'αεηιουω', DI = /^(αι|ει|οι|ου|υι|αυ|ευ|ηυ)$/;
out.stress = [];
WORDS.filter(w => /^[α-ωά-ώ]+$/.test(w.el) && hasClip(w.el) && BAND[w.b] <= 2 && w.pos !== 'part').forEach(w => {
  const wd = nfc(w.el).normalize('NFD'); if (/[̈]/.test(wd)) return;
  const accented = wd.match(/[̀-ͯ]/g); if (!accented || accented.length !== 1) return;
  const plain = wd.replace(/[̀-ͯ]/g, ''), spots = [];
  for (let i = 0; i < plain.length; i++) { if (!VOW.includes(plain[i])) continue; if (i + 1 < plain.length && DI.test(plain[i] + plain[i + 1])) continue; spots.push(i); }
  if (spots.length < 2 || spots.length > 5) return;
  const opts = spots.map(i => (plain.slice(0, i + 1) + '́' + plain.slice(i + 1)).normalize('NFC')), right = nfc(w.el);
  if (!opts.includes(right)) return;
  out.stress.push({ w: right, en: w.en, b: w.b, o: opts, r: w.r });
});
out.stress = out.stress.sort((a, b) => a.r - b.r).slice(0, 300).map(s => ({ w: s.w, en: s.en, b: s.b, o: s.o }));

fs.writeFileSync(R + 'desk/el/data-rooms.js', '/* GENERATED by tools/el/build-rooms.js from ellinika/data, its grammar banks and the units. Do not edit. */\nwindow.EL_ROOMS=' + JSON.stringify(out) + ';\n');
console.log('el rooms: arthro ' + out.arthro.length + ', aspect ' + out.aspect.length + ', numbers ' + out.numbers.gaps.length + ' bank + ' + out.numbers.nouns.length + ' nouns + ' + out.numbers.time.length + ' times + ' + out.numbers.dates.length + ' dates, pronouns ' + out.pron.length + ', fix ' + out.fix.length + ', spell ' + out.spell.length + ', stress ' + out.stress.length);
