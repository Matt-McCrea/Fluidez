#!/usr/bin/env node
/* Ṭalāqa GAP banks, into arabiya/data/gaps-<kind>.js (each pushes into window.AR_BANK).
 *   node tools/ar/build-gaps.js
 * afal:     authored frames tools/ar/src/afal/*.json {q, v, p, t, e, b, w?}; the answer and
 *           options are computed from verbs.js, so an authored disagreement cannot ship.
 * jidhr:    generated from words.js roots (pick the word of a root for a meaning).
 * jumu:     generated from words.js plurals.
 * harakat:  generated from look-alike words in words.js, plus tools/ar/src/harakat.json pairs.
 * damair:   generated: possessive endings on nouns, and the preposition table below.
 * mutabaqa: frames in tools/ar/src/mutabaqa.json (a noun and an adjective, or a verb and its
 *           subject); every form is computed from words.js and verbs.js.
 * jumu and harakat also take A1 sentences: tools/ar/src/jumu-a1.json, harakat-a1.json. */
'use strict';
const fs = require('fs');
const path = require('path');
const AR = require('../../arabiya/js/ar-text.js');
const ROOT = path.join(__dirname, '..', '..');
const DATA = path.join(ROOT, 'arabiya', 'data');
const SRC = path.join(__dirname, 'src');
const V = require(path.join(DATA, 'verbs.js'));
const W = fs.existsSync(path.join(DATA, 'words.js')) && !/PLACEHOLDER/.test(fs.readFileSync(path.join(DATA, 'words.js'), 'utf8').slice(0, 40)) ? require(path.join(DATA, 'words.js')) : [];
const DROP = (() => { try { return JSON.parse(fs.readFileSync(path.join(SRC, 'drop.json'), 'utf8')).gaps || []; } catch (e) { return []; } })();
const verb = new Map(V.map(v => [v.v, v]));
const S = AR.strip;

// deterministic shuffle so builds are stable
function rng(seed) { let h = 2166136261; for (const c of seed) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return () => { h ^= h << 13; h ^= h >>> 17; h ^= h << 5; return ((h >>> 0) % 10000) / 10000; }; }
function shuffle(a, seed) { const r = rng(seed), b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; }
// four options, the answer first, distinct without vowels (or with them, for harakat)
function opts(answer, pool, keep) {
  const key = keep ? (x => x) : S, seen = new Set([key(answer)]), out = [answer];
  for (const x of pool) { if (x && !seen.has(key(x))) { seen.add(key(x)); out.push(x); } if (out.length === 4) break; }
  return out.length === 4 ? out : null;
}

const PERS_EN = { ana: 'I', anta: 'you (m)', anti: 'you (f)', huwa: 'he', hiya: 'she', nahnu: 'we', antum: 'you (pl)', antunna: 'you (f pl)', hum: 'they', hunna: 'they (f)', antuma: 'you two', huma: 'they two', humaf: 'they two (f)' };
const OTHER = { ana: ['huwa', 'nahnu', 'anta'], anta: ['ana', 'anti', 'huwa'], anti: ['anta', 'hiya', 'ana'], huwa: ['hiya', 'hum', 'ana'], hiya: ['huwa', 'anti', 'hunna'], nahnu: ['ana', 'hum', 'antum'], antum: ['anta', 'hum', 'nahnu'], antunna: ['antum', 'hunna', 'anti'], hum: ['huwa', 'antum', 'nahnu'], hunna: ['hum', 'hiya', 'antunna'], antuma: ['antum', 'huma', 'anta'], huma: ['hum', 'huwa', 'antuma'], humaf: ['huma', 'hiya', 'hunna'] };
const SA = x => x ? 'سَ' + x : null;
const WHY = {
  madi: 'A finished action: the past. Its ending shows who did it (*كَتَبْتُ* I wrote, *كَتَبُوا* they wrote).',
  mudari: 'Now or usually: the present. The prefix shows who (*أَ* I, *تَ* you or she, *يَ* he, *نَ* we).',
  mustaqbal: 'The future: *سَ* joined to the front of the present form.',
  amr: 'An order: the imperative, the present form without its prefix.',
  lam: '*لَمْ* means did not, and cuts the present short (*يَكْتُبْ*, *يَكْتُبُوا*).',
  lan: '*لَنْ* means will not, and takes the subjunctive (*يَكْتُبَ*, *يَكْتُبُوا*).',
  la: '*لَا* before the present means does not.',
  kana: '*كَانَ* before the present: used to, or was doing.',
  majhul: 'Passive: the doer is not named. The past passive goes u then i (*كُتِبَ*).'
};
/* A1 asks I, you, he, she and we; the plural and the two come from A2. Each note names the ending of its person (panel r3) */
const MANY = new Set(['antum', 'antunna', 'hum', 'hunna', 'antuma', 'huma', 'humaf']);
const PEND = {
  madi: { ana: '*ـْتُ*', anta: '*ـْتَ*', anti: '*ـْتِ*', hiya: '*ـَتْ*', nahnu: '*ـْنَا*', antum: '*ـْتُمْ*', antunna: '*ـْتُنَّ*', hum: '*ـُوا*', hunna: '*ـْنَ*', antuma: '*ـْتُمَا*', huma: '*ـَا*', humaf: '*ـَتَا*' },
  pres: { anti: '*تَـ* and *ـِينَ*', antum: '*تَـ* and *ـُونَ*', antunna: '*تَـ* and *ـْنَ*', hum: '*يَـ* and *ـُونَ*', hunna: '*يَـ* and *ـْنَ*', antuma: '*تَـ* and *ـَانِ*', huma: '*يَـ* and *ـَانِ*', humaf: '*تَـ* and *ـَانِ*' },
  cut: { anti: '*ـِي*', antum: '*ـُوا*', antunna: '*ـْنَ*', hum: '*ـُوا*', hunna: '*ـْنَ*', antuma: '*ـَا*', huma: '*ـَا*', humaf: '*ـَا*' }
};
const PGROUP = { madi: 'madi', mudari: 'pres', la: 'pres', kana: 'pres', mustaqbal: 'pres', lam: 'cut', lan: 'cut', amr: 'cut' };
// the small alif of the demonstratives, written the same way everywhere
const dagger = q => q.replace(/هَذَا/g, 'هٰذَا').replace(/هَذِهِ/g, 'هٰذِهِ').replace(/ذَلِكَ/g, 'ذٰلِكَ').replace(/هَذَانِ/g, 'هٰذَانِ');
// a form that ends in a silent letter meets the next word's article or joining alif: ـَتْ to ـَتِ, ـْ to ـِ
const meetsAlif = q => /___ (ال|ا(?=[ً-ْ]))/.test(q);
const elide = (s, q) => !meetsAlif(q) ? s : /تُمْ$/.test(s) ? s.replace(/ْ$/, 'ُ') : /[^ا]ْ$/.test(s) ? s.replace(/ْ$/, 'ِ') : s;
const TENSE = { madi: 'madi', mudari: 'mudari', mustaqbal: 'mudari', amr: 'amr', lam: 'majzum', lan: 'mansub', la: 'mudari', kana: 'mudari', majhul: 'madi_m' };

function afal() {
  const dir = path.join(SRC, 'afal'), out = [], errs = [];
  if (!fs.existsSync(dir)) return { out, errs };
  fs.readdirSync(dir).filter(f => f.endsWith('.json')).sort().forEach(file => {
    JSON.parse(fs.readFileSync(path.join(dir, file), 'utf8')).forEach((fr, i) => {
      const where = `${file}#${i} ${fr.q}`;
      const v = verb.get(fr.v);
      if (!v) return errs.push(`${where}: unknown verb ${fr.v}`);
      const tense = fr.tt || TENSE[fr.t];
      if (!tense) return errs.push(`${where}: unknown topic ${fr.t}`);
      const F = v.f, p = fr.p;
      const g = (t, pp) => (F[t] || {})[pp || p];
      let a = g(tense);
      if (!a) return errs.push(`${where}: ${fr.v} has no ${tense} for ${p}`);
      if (fr.t === 'mustaqbal') a = SA(a);
      const oth = OTHER[p] || [];
      const pools = {
        madi: [g('mudari'), SA(g('mudari')), ...oth.map(o => g('madi', o))],
        mudari: [g('madi'), SA(g('mudari')), ...oth.map(o => g('mudari', o))],
        mustaqbal: [g('madi'), ...oth.map(o => SA(g('mudari', o))), ...oth.map(o => g('madi', o))],   // the bare present can mean the future too, so never offer it
        amr: [g('mudari'), g('madi'), ...oth.map(o => g('amr', o)), g('majzum')],
        lam: [g('mudari'), g('madi'), SA(g('mudari')), ...oth.map(o => g('majzum', o))],
        lan: [g('mudari'), g('madi'), SA(g('mudari')), ...oth.map(o => g('mansub', o))],
        la: [g('madi'), SA(g('mudari')), ...oth.map(o => g('mudari', o))],
        kana: [g('madi'), ...oth.map(o => g('mudari', o))],
        majhul: [g('madi'), g('mudari_m'), g('mudari'), ...oth.map(o => g('madi_m', o))]
      };
      const all = Object.keys(F[tense] || {}).map(pp => fr.t === 'mustaqbal' ? SA(F[tense][pp]) : F[tense][pp]).concat(Object.values(F.madi || {}));
      const o0 = opts(a, pools[fr.t].concat(all));
      if (!o0) return errs.push(`${where}: could not find 3 distinct options`);
      const o = o0.map(z => elide(z, fr.q)); a = o[0];
      if ((fr.q.match(/___/g) || []).length !== 1) return errs.push(`${where}: needs exactly one ___`);
      const uv = AR.unvowelled(fr.q.replace('___', ' '));
      if (uv.length) return errs.push(`${where}: not fully vowelled: ${uv.join(' ')}`);
      if (/[-–—]/.test(fr.e + (fr.w || ''))) return errs.push(`${where}: dash in e or w`);
      if (!fr.e) return errs.push(`${where}: needs e`);
      // the cue names what the sentence cannot: the tense of a passive, and that an order is an order
      const who = fr.t === 'majhul' ? ({ huwa: 'it, he', hiya: 'it (f), she' }[p] || PERS_EN[p]) : PERS_EN[p];
      const cue = fr.t === 'majhul' ? 'passive, ' + (tense === 'mudari_m' ? 'present, ' : 'past, ') + who : fr.t === 'amr' ? 'order, ' + who : fr.t === 'kana' ? 'used to, was doing, ' + who : fr.t === 'mudari' ? 'present, ' + who : who;
      const q = dagger(fr.q);
      const pe = (PEND[PGROUP[fr.t]] || {})[p], band = fr.b || v.b;
      const row = { k: 'afal', q, c: v.en.replace(/^to /, '') + ' · ' + cue, a, o: shuffle(o, fr.q), e: fr.e,
        w: (fr.w || WHY[fr.t]) + (pe && !fr.w ? ' For ' + PERS_EN[p] + ': ' + pe + '.' : ''), b: band === 'A1' && MANY.has(p) ? 'A2' : band, t: fr.t, v: fr.v, p };
      if (fr.x && fr.x.length) row.x = fr.x;
      out.push(row);
    });
  });
  return { out, errs };
}

// ---- generated kinds ----------------------------------------------------------
const nouns = W.filter(w => w.pos === 'n' && w.ar.indexOf(' ') === -1);
const BANDS = ['A1', 'A2', 'B1', 'B2'];
const later = (a, b) => BANDS[Math.max(BANDS.indexOf(a), BANDS.indexOf(b))];

function jidhr() {
  const byRoot = new Map(), out = [];
  W.filter(w => w.root && w.root.length >= 3 && w.ar.indexOf(' ') === -1).forEach(w => byRoot.set(w.root, (byRoot.get(w.root) || []).concat(w)));
  byRoot.forEach((list, root) => {
    if (list.length < 4) return;
    list.forEach(w => {
      const toks = x => x.en.replace(/\([^)]*\)/g, '').toLowerCase().split(/[,;]/).map(t => t.trim()).filter(Boolean);
      const same = x => toks(x).some(t => toks(w).indexOf(t) !== -1);          // two words for one meaning: both are right
      const others = shuffle(list.filter(x => x !== w && S(x.ar) !== S(w.ar) && !same(x)), w.ar).map(x => x.ar);
      const o = opts(w.ar, others);
      if (!o) return;
      out.push({ k: 'jidhr', q: root.split('').join(' ') + ' ← ___', c: w.en, a: w.ar, o: shuffle(o, 'j' + w.ar), e: `The root ${root.split('').join(' ')}: ${w.en}.`,
        w: 'One root, many words: the pattern of vowels and extra letters around the root letters gives each its meaning.', b: later(w.b, 'A2'), t: 'pattern' });
    });
  });
  return out;
}

// A fake plural is only a fake if nobody says it. Words whose ـَات (or ـُونَ) is a real plural are
// never offered it as a wrong option; it is accepted when typed (x) instead.
const PLURAL_OK = JSON.parse(fs.readFileSync(path.join(SRC, 'plural-ok.json'), 'utf8'));
const FAKE_AT_OK = new Set(PLURAL_OK.at.map(S));
// ـُونَ is a real plural of people: agent nouns, adjectives (not colours), nisba words, and the like
const HUMAN = [/^.َا.ِ.$/, /^مُ.َا.ِ.$/, /^مُ.َ.ّ?ِ.$/, /^مُ.ْ.ِ.$/, /^مُت.َ.ّ?ِ.$/, /^.َ.ِي.$/, /^.َ.ّ?َا.$/, /^.َ.ّ?ِ.$/];
const humanUn = w => { const o = order(w.ar); return (w.pos === 'adj' && !/^أ...$/.test(S(w.ar))) || /يّ$/.test(o) || HUMAN.some(r => r.test(o)); };
const stemOf = ar => order(ar).replace(/َ?ة$/, '').replace(/[ًٌٍَُِْ]$/, '');
function jumu() {
  const out = [], withPl = W.filter(w => w.pl && (w.pos === 'n' || w.pos === 'adj') && w.ar.indexOf(' ') === -1);
  withPl.forEach(w => {
    const sing = S(w.ar), st = S(w.pl);
    // a collective with its one-thing form (نَخْلَة, نَخِيل) is not a plural of one thing
    if (/ة$/.test(sing) && st === sing.replace(/ة$/, '')) return;
    const un = x => x.replace(/ُونَ$/, 'ُون');                 // the plural ending is written the same way everywhere
    const sound = /(ون|ين|ات)$/.test(st) && st.slice(0, -2).indexOf(sing.replace(/ة$/, '')) === 0;
    const fem = w.g === 'f' || /ة$/.test(sing);
    const cantFake = /[ىءاآ]$/.test(sing.replace(/ة$/, ''));   // مُسْتَشْفَى, صَلَاة, شَيْء: no plain ـَات or ـُونَ
    const stem = stemOf(w.ar);
    const fakeSound = fem ? stem + 'َات' : w.ar + 'ُون', fakeAt = stem + 'َات';
    const peers = shuffle(withPl.filter(x => x !== w && S(x.pl).length === st.length), w.ar).slice(0, 6).map(x => un(x.pl));
    const okAt = FAKE_AT_OK.has(S(w.ar)), okUn = humanUn(w);
    const fakes = cantFake ? [] : [okAt ? null : fakeAt, fem ? null : (okUn ? null : fakeSound), fem ? (okAt ? null : fakeSound) : null].filter(Boolean);
    const o = opts(un(w.pl), [...fakes, ...peers]);
    if (!o) return;
    const row = { k: 'jumu', q: w.ar + ' ← ___', c: 'plural: ' + w.en, a: un(w.pl), o: shuffle(o, 'p' + w.ar), e: `${w.en}: the plural.`,
      w: sound ? 'A sound plural: the ending *ـُونَ* for men, *ـَات* for most feminine words.' : 'A broken plural: the vowels inside change. Learn it with the word.',
      b: later(w.b, 'A2'), t: sound ? 'sound' : 'broken' };
    // real plurals that are not the one taught: taken when typed
    const alt = [];
    if (!cantFake && okAt) alt.push(fakeAt);
    if (!cantFake && !fem && okUn && FAKE_UN_X.has(S(w.ar))) alt.push(fakeSound);
    if (/[^ ]َ?.ِي$/.test(w.pl) && !/ّ/.test(w.pl.slice(-3)) && w.pl.indexOf(' ') === -1) alt.push(w.pl.replace(/ِي$/, 'ٍ'));   // أَيْدٍ beside أَيْدِي
    const xs = alt.filter(z => z !== w.pl && z !== row.a);
    if (xs.length) row.x = xs;
    out.push(row);
  });
  return out;
}
const FAKE_UN_X = new Set(PLURAL_OK.un.map(S));

const POSS = [['ـِي', 'my', 'i'], ['ـُكَ', 'your (m)', 'uka'], ['ـُكِ', 'your (f)', 'uki'], ['ـُهُ', 'his', 'uhu'], ['ـُهَا', 'her', 'uhā'], ['ـُنَا', 'our', 'unā'], ['ـُكُمْ', 'your (pl)', 'ukum'], ['ـُهُمْ', 'their', 'uhum']];
function attach(noun, i) {
  const suf = POSS[i][0].replace('ـ', '');
  if (/أ$/.test(noun)) {                                   // خَطَأ: the hamza sits on wāw before u, on yāʾ before i
    const stem = noun.slice(0, -1);
    return stem + (i === 0 ? 'ئِي' : 'ؤ' + suf);
  }
  if (FIVE.has(S(noun)) && i) return noun.replace(/[ً-ْ]+$/, '') + 'ُو' + suf.replace(/^ُ/, '');   // أَبُوهُ, أَخُوهُ: a long ū (the five nouns)
  const base = noun.replace(/ة$/, 'ت');
  return i === 0 ? base + 'ِي' : base + suf;
}
const FIVE = new Set(['أب', 'أخ', 'حم']);
// nouns that make no sense with a possessive, or no sense in this sentence
const NO_POSS = new Set('نَاس مِصْر عَالَم شَمْس قَمَر رِيح اِمْرَأَة رَجُل بَيْض بَصَل تُفَّاح خُضَار شَخْص نَار جَبَل أَسَد رِيَاضِيَّات بَحْر نَهْر سَمَاء أَرْض صَحْرَاء حَيَوَان فِيل بَقَرَة جَمَل ثَلْج مَطَر بَرْد حَرَارَة شِتَاء صَيْف رَبِيع خَرِيف طَقْس غَابَة جَزِيرَة رَمْل'.split(' ').map(S));
// no sense with any owner (their Syria, our human being, my north): the place in the grid stays empty, so no other line moves
const NO_OWNER = new Set('سُورِيَّة سُورِيَا لُبْنَان إِنْسَان شَمَال جَنُوب شَرْق غَرْب سَحَابَة نَجْم فَصْل أَمْر حَرَكَة بُحَيْرَة تَارِيخ'.split(' ').map(S));
const BODY_ONE = new Set(W.filter(w => w.th === 'body' && w.pos === 'n').map(w => S(w.ar)));              // a part of the body is not ours or theirs together
const OWN_ONE = new Set(W.filter(w => w.th === 'clothes' && w.pos === 'n').map(w => S(w.ar)));             // nor a hat or a shirt
// A1 asks the endings of desk lesson 4.1 (my, your to a man and to a woman, his, her, our); their comes at A2
const RULE_A1 = 'The possessive is an ending on the noun: *ـِي* my, *ـُكَ* your (to a man), *ـُكِ* your (to a woman), *ـُهُ* his, *ـُهَا* her, *ـُنَا* our. *ة* becomes *ت* before it.';
const RULE_A2 = 'The possessive is an ending on the noun: *ـِي* my, *ـُكَ* *ـُكِ* your, *ـُهُ* his, *ـُهَا* her, *ـُنَا* our, *ـُكُمْ* your (more than one), *ـُهُمْ* their. *ة* becomes *ت* before it.';
const NO_POSS_I = { [S('زَوْجَة')]: [2, 4, 5, 7], [S('زَوْج')]: [1, 3, 5, 7] };   // the forms that give nonsense: her wife, our husband, their wife
const EN_PLURAL = new Set(['clothes', 'glasses', 'potatoes', 'tomatoes', 'bananas', 'oranges', 'trousers']);
const PREP = { // preposition: [my, your m, your f, his, her, our, your pl, their]
  'عِنْدَ': ['عِنْدِي', 'عِنْدَكَ', 'عِنْدَكِ', 'عِنْدَهُ', 'عِنْدَهَا', 'عِنْدَنَا', 'عِنْدَكُمْ', 'عِنْدَهُمْ'],
  'مَعَ': ['مَعِي', 'مَعَكَ', 'مَعَكِ', 'مَعَهُ', 'مَعَهَا', 'مَعَنَا', 'مَعَكُمْ', 'مَعَهُمْ'],
  'لِ': ['لِي', 'لَكَ', 'لَكِ', 'لَهُ', 'لَهَا', 'لَنَا', 'لَكُمْ', 'لَهُمْ'],
  'فِي': ['فِيَّ', 'فِيكَ', 'فِيكِ', 'فِيهِ', 'فِيهَا', 'فِينَا', 'فِيكُمْ', 'فِيهِمْ'],
  'عَلَى': ['عَلَيَّ', 'عَلَيْكَ', 'عَلَيْكِ', 'عَلَيْهِ', 'عَلَيْهَا', 'عَلَيْنَا', 'عَلَيْكُمْ', 'عَلَيْهِمْ'],
  'مِنْ': ['مِنِّي', 'مِنْكَ', 'مِنْكِ', 'مِنْهُ', 'مِنْهَا', 'مِنَّا', 'مِنْكُمْ', 'مِنْهُمْ'],
  'إِلَى': ['إِلَيَّ', 'إِلَيْكَ', 'إِلَيْكِ', 'إِلَيْهِ', 'إِلَيْهَا', 'إِلَيْنَا', 'إِلَيْكُمْ', 'إِلَيْهِمْ'],
  'عَنْ': ['عَنِّي', 'عَنْكَ', 'عَنْكِ', 'عَنْهُ', 'عَنْهَا', 'عَنَّا', 'عَنْكُمْ', 'عَنْهُمْ'],
  'بِ': ['بِي', 'بِكَ', 'بِكِ', 'بِهِ', 'بِهَا', 'بِنَا', 'بِكُمْ', 'بِهِمْ']
};
const PREP_EN = { 'عِنْدَ': 'at, with (have)', 'مَعَ': 'with', 'لِ': 'for, to', 'فِي': 'in', 'عَلَى': 'on', 'مِنْ': 'from', 'إِلَى': 'to', 'عَنْ': 'about', 'بِ': 'with, by' };
const PRON = ['me', 'you (m)', 'you (f)', 'him', 'her', 'us', 'you (pl)', 'them'];
function damair() {
  const out = [];
  // possessives on the commonest concrete nouns
  nouns.filter(w => ['A1', 'A2'].indexOf(w.b) !== -1 && ['people', 'body', 'home', 'clothes', 'food', 'town', 'school', 'nature'].indexOf(w.th) !== -1 && !/,|\(/.test(w.en) && !/[اىو]$|ي$|ء$/.test(S(w.ar)) && !/^ال/.test(S(w.ar)) && !NO_POSS.has(S(w.ar)) && !/^noun/.test(w.en)).slice(0, 160).forEach((w, n) => {
    [0, 1, 3, 4, 5, 7].forEach(i0 => {
      if ((n + i0) % 3 || NO_OWNER.has(S(w.ar))) return;               // a third of the grid is plenty
      const i = i0 === 7 && w.b === 'A1' ? 2 : i0;
      if (i >= 5 && OWN_ONE.has(S(w.ar))) return;
      if ((NO_POSS_I[S(w.ar)] || []).indexOf(i) !== -1 || i >= 5 && BODY_ONE.has(S(w.ar))) return;
      const joined = x => x.replace(/^اِ/, 'ا');   // after هٰذَا the alif of اِبْن joins and has no vowel
      const forms = POSS.map((_, j) => joined(attach(w.ar, j)));
      const pool = shuffle(forms.filter((_, j) => j !== i && !(i === 1 && j === 2) && !(i === 2 && j === 1)), w.ar + i);
      const o = opts(forms[i], pool);
      if (!o) return;
      const en = w.en.split(/[,;]/)[0].replace(/^an? /, ''), plural = EN_PLURAL.has(en);
      out.push({ k: 'damair', q: (w.g === 'f' ? 'هٰذِهِ' : 'هٰذَا') + ' ___', c: `${POSS[i][1]} ${en}`, a: forms[i], o: shuffle(o, 'd' + w.ar + i), n: w.ar,
        e: `${plural ? 'These are' : 'This is'} ${POSS[i][1]} ${en}.`, w: FIVE.has(S(w.ar)) ? `*أَب* and *أَخ* take a long ū before the ending: *أَبُوهُ*, *أَخُوهُ*. My has *ـِي*: *أَبِي*, *أَخِي*.` : w.b === 'A1' ? RULE_A1 : RULE_A2,
        b: w.b === 'A1' ? 'A1' : 'A2', t: 'poss' });
    });
  });
  Object.keys(PREP).forEach(pr => PREP[pr].forEach((form, i) => {
    const pool = shuffle(PREP[pr].filter((_, j) => j !== i && !(i === 1 && j === 2) && !(i === 2 && j === 1)), pr + i);
    const o = opts(form, pool);
    if (!o) return;
    out.push({ k: 'damair', q: '___', c: `${PREP_EN[pr].split(',')[0]} ${PRON[i]}`, a: form, o: shuffle(o, 'r' + form), e: `${PREP_EN[pr]} + ${PRON[i]}`,
      w: `The pronoun joins the preposition *${pr}* as an ending. After *ي* or *i*, *ـهُ* becomes *ـهِ*.`, b: ['عِنْدَ', 'مَعَ', 'لِ', 'فِي'].indexOf(pr) !== -1 ? 'A1' : 'A2', t: 'prep' });
  }));
  return out;
}

function harakat() {
  const out = [];
  // look-alike words in the word list: same letters, different vowels, different meanings
  const byBare = new Map();
  W.filter(w => w.ar.indexOf(' ') === -1).forEach(w => byBare.set(S(w.ar), (byBare.get(S(w.ar)) || []).concat(w)));
  byBare.forEach(list => {
    const uniq = []; list.forEach(w => { if (!uniq.find(x => x.ar === w.ar)) uniq.push(w); });
    if (uniq.length < 2) return;
    uniq.forEach(w => {
      const pool = uniq.filter(x => x !== w).map(x => x.ar).concat(fakeVowels(w.ar));
      const o = opts(w.ar, pool, true);
      if (!o) return;
      out.push({ k: 'harakat', q: '___', c: w.en, a: w.ar, o: shuffle(o, 'h' + w.ar), e: w.en, w: 'Same letters, different vowels, different word. The vowels decide.', b: later(w.b, 'A2'), t: 'pairs' });
    });
  });
  // active and passive from the verbs
  V.filter(v => v.f.madi_m && v.f.madi_m.huwa && ['A1', 'A2'].indexOf(v.b) !== -1).forEach(v => {
    const act = v.f.madi.huwa, pas = v.f.madi_m.huwa;
    if (S(act) !== S(pas)) return;
    const b = v.en.replace(/^to /, '').split(',')[0];
    if (!PAST[b] || /\s/.test(b)) return;
    [[act, 'he ' + past(v.en), 'active'], [pas, 'it was ' + pp(v.en), 'majhul']].forEach(([a, c, t]) => {
      const o = opts(a, [act, pas].concat(fakeVowels(act)), true);
      if (!o) return;
      out.push({ k: 'harakat', q: '___', c, a, o: shuffle(o, 'v' + a), e: c, w: WHY.majhul, b: 'B1', t: 'majhul' });
    });
  });
  const pairs = path.join(SRC, 'harakat.json');
  if (fs.existsSync(pairs)) JSON.parse(fs.readFileSync(pairs, 'utf8')).forEach(g => {
    g.forms.forEach(([a, c]) => {
      const o = opts(a, g.forms.map(x => x[0]).concat(fakeVowels(a)), true);
      if (o) out.push({ k: 'harakat', q: g.q || '___', c, a, o: shuffle(o, 'g' + a), e: c, w: g.w, b: g.b || 'A2', t: g.t || 'pairs' });
    });
  });
  return out;
}
// plausible wrong vowellings: swap the first vowel, or add or drop a shadda
const ALSO_RIGHT = { 'دُوَار': ['دَوَار'] }, EXTRA_FAKE = { 'دُوَار': ['دُوَّار'] };   // دَوَار is said too, so it is not a wrong option
function fakeVowels(ar) {
  const ok = x => !BADSPELL.test(order(x)) && (ALSO_RIGHT[ar] || []).indexOf(x) === -1 && (ALSO_RIGHT[ar] || []).indexOf(order(x)) === -1;
  const raw = rawFakeVowels(ar), out = raw.filter(ok).concat(EXTRA_FAKE[ar] || []);
  if (out.length < raw.length) {                        // an impossible spelling went: the next vowel of the word is changed instead
    const at = []; ar.replace(/[َ-ِ]/g, (m, i) => { at.push(i); return m; });
    at.slice(1, 3).forEach(i => ['َ', 'ِ', 'ُ'].forEach(m => { const x = ar.slice(0, i) + m + ar.slice(i + 1); if (m !== ar[i] && ok(x) && out.indexOf(x) === -1) out.push(x); }));
  }
  return out;
}
/* what Arabic is never written with, so never an option: kasra on أ, fatḥa or ḍamma on إ, kasra or ḍamma before alif or ة */
const BADSPELL = /أّ?ِ|إّ?[َُ]|[ُِ]ّ?[اة]|اِ?ا/;
function rawFakeVowels(ar) {
  const out = [], V3 = ['َ', 'ِ', 'ُ'];
  const i = ar.search(/[َ-ِ]/);
  if (i > -1) V3.forEach(m => { if (m !== ar[i]) out.push(ar.slice(0, i) + m + ar.slice(i + 1)); });
  const j = ar.indexOf('ّ');
  if (j > -1) out.push(ar.slice(0, j) + ar.slice(j + 1));
  return out;
}
const PAST = { write: ['wrote', 'written'], open: ['opened', 'opened'], eat: ['ate', 'eaten'], drink: ['drank', 'drunk'], take: ['took', 'taken'], see: ['saw', 'seen'], hear: ['heard', 'heard'], read: ['read', 'read'], make: ['made', 'made'], build: ['built', 'built'], break: ['broke', 'broken'], find: ['found', 'found'], send: ['sent', 'sent'], sell: ['sold', 'sold'], buy: ['bought', 'bought'], cut: ['cut', 'cut'], put: ['put', 'put'], hit: ['hit', 'hit'], understand: ['understood', 'understood'], forget: ['forgot', 'forgotten'], know: ['knew', 'known'], give: ['gave', 'given'], fill: ['filled', 'filled'], close: ['closed', 'closed'], use: ['used', 'used'], wash: ['washed', 'washed'], cook: ['cooked', 'cooked'], ask: ['asked', 'asked'], study: ['studied', 'studied'], draw: ['drew', 'drawn'], carry: ['carried', 'carried'], pay: ['paid', 'paid'], teach: ['taught', 'taught'], invite: ['invited', 'invited'], visit: ['visited', 'visited'], help: ['helped', 'helped'], watch: ['watched', 'watched'], collect: ['collected', 'collected'], repair: ['repaired', 'repaired'], choose: ['chose', 'chosen'], hit2: [] };
function past(en) { const b = en.replace(/^to /, '').split(',')[0]; return (PAST[b] || [b + 'ed'])[0]; }
function pp(en) { const b = en.replace(/^to /, '').split(',')[0]; return (PAST[b] || [0, b + 'ed'])[1]; }
function pastOld(en) { const b = en.replace(/^to /, '').split(',')[0]; return { write: 'wrote', open: 'opened', eat: 'ate', drink: 'drank', take: 'took', see: 'saw', hear: 'heard', read: 'read', make: 'made', build: 'built', break: 'broke', find: 'found', send: 'sent', sell: 'sold', buy: 'bought', cut: 'cut', put: 'put', hit: 'hit', understand: 'understood', forget: 'forgot', know: 'knew', give: 'gave', fill: 'filled' }[b.split(' ')[0]] || b + 'ed'; }
function ppOld(en) { const b = en.replace(/^to /, '').split(',')[0]; return { write: 'written', eat: 'eaten', drink: 'drunk', take: 'taken', see: 'seen', give: 'given', break: 'broken', forget: 'forgotten', know: 'known', make: 'made', build: 'built', find: 'found', send: 'sent', sell: 'sold', buy: 'bought', hear: 'heard', read: 'read', understand: 'understood', cut: 'cut', put: 'put', hit: 'hit' }[b.split(' ')[0]] || b + 'ed'; }

// ---- forms with their endings, for whole sentences --------------------------------
// the adjective and noun endings below are the regular ones; words that need more are refused
const order = s => s && s.replace(/([ً-ِْ])ّ/g, 'ّ$1');   // shadda first, then its vowel
const wordOf = new Map(); W.forEach(w0 => { const w = Object.assign({}, w0, { ar: order(w0.ar), pl: order(w0.pl) }); if ((w.pos === 'n' || w.pos === 'adj' || w.pos === 'num') && !wordOf.has(w.pos + w.ar)) wordOf.set(w.pos + w.ar, w); });
const END = { nom: 'ُ', gen: 'ِ', acc: 'َ' }, TAN = { nom: 'ٌ', gen: 'ٍ', acc: 'ً' };
function theOf(s) {                                  // the article, with the sun letter doubled
  if (/^اِ/.test(s)) return 'الِا' + s.slice(2);
  const c = s.charAt(0);
  return AR.SUN.indexOf(c) !== -1 ? 'ال' + c + 'ّ' + s.slice(1) : 'الْ' + s;
}
// plurals and colours that never take tanwin (and have a for the genitive when indefinite)
const diptote = s => /^.َ.َا.ِ(ي)?.$/.test(s) || /^.ُ.َ.َاء$/.test(s) || /^أَ.ْ?.ِ.َاء$/.test(s) || /^أَ.ِ.ّ?َاء$/.test(s) || /^أَ.ْ.َ.$/.test(s) && COLOUR[s] || /^.َ.ْ.َاء$/.test(s);
const COLOUR = {};
W.filter(w => w.pos === 'adj' && /\(feminine\)/.test(w.en)).forEach(f => {
  const en = f.en.replace(' (feminine)', ''), m = W.find(x => x.pos === 'adj' && x.en === en && /^أَ.ْ.َ.$/.test(x.ar));
  if (m && /اء$/.test(f.ar)) COLOUR[m.ar] = f.ar;
});
const hamza = s => s.replace(/ِيء$/, 'ِيئ');
function decline(stem, cas, def, kind) {            // kind: undefined (singular or broken plural) | 'at' | 'un' | 'du'
  if (kind === 'un') return (def ? theOf(stem) : stem) + (cas === 'nom' ? 'ُونَ' : 'ِينَ');
  if (kind === 'du') return (def ? theOf(stem) : stem) + (cas === 'nom' ? 'َانِ' : 'َيْنِ');
  const base = def ? theOf(stem) : stem;
  if (/[اى]$/.test(stem)) return base;
  if (kind === 'at') return base + (def ? END : TAN)[cas === 'acc' ? 'gen' : cas];
  if (def) return base + END[cas];
  if (diptote(stem)) return base + END[cas === 'gen' ? 'acc' : cas];
  if (cas === 'acc' && !/(ة|اء|أ)$/.test(stem)) return hamza(base) + 'ًا';
  return base + TAN[cas];
}
const femStem = a => COLOUR[a] || hamza(a) + 'َة';
const verbOf = new Map(V.map(v => [order(v.v), v]));
const open_ = s => s.replace(/َ?ة$/, '');             // without the feminine ending
function adjForm(w, g, num, cas, def) {
  const a = w.ar;
  if (num === 'sg') return decline(g === 'f' ? femStem(a) : a, cas, def);
  if (num === 'du') return g === 'f' ? decline(open_(femStem(a)) + 'َت', cas, def, 'du') : decline(hamza(a), cas, def, 'du');
  if (g === 'f') return decline(open_(femStem(a)) + 'َات', cas, def, 'at');
  if (num === 'plS' || !w.pl || /ُون$/.test(w.pl)) return decline(hamza(a), cas, def, 'un');
  return decline(w.pl, cas, def);
}
function nounForm(w, num, cas, def) {
  if (num === 'sg') return decline(w.ar, cas, def);
  if (num === 'du') return /ة$/.test(w.ar) ? decline(open_(w.ar) + 'َت', cas, def, 'du') : decline(w.ar, cas, def, 'du');
  if (!w.pl) return null;
  if (/ُونَ?$/.test(w.pl)) return decline(w.pl.replace(/ُونَ?$/, ''), cas, def, 'un');
  return decline(w.pl, cas, def, /َات$/.test(w.pl) ? 'at' : undefined);
}
const gloss = en => en.replace(/\s*\([^)]*\)/g, '').split(/[,;]/)[0].trim().replace(/^an? /, '');
const aAn = s => (/^[aeiou]/i.test(s) && !/^(uni|use|one|eu)/i.test(s) ? 'an ' : 'a ') + s;
const plEn = s => /(s|x|ch|sh)$/.test(s) ? s + 'es' : /[^aeiou]y$/.test(s) ? s.slice(0, -1) + 'ies' : s === 'man' ? 'men' : s === 'woman' ? 'women' : s === 'child' ? 'children' : s + 's';
const VP = {   // agreement: what to offer beside the right person, by topic
  verb: { huwa: ['hiya', 'hum', 'ana', 'nahnu'], hiya: ['huwa', 'hunna', 'hum', 'nahnu'] },
  things: { hiya: ['huwa', 'hum', 'huma', 'nahnu'] },
  people: { hum: ['huwa', 'hunna', 'antum', 'nahnu'], hunna: ['hum', 'huwa', 'antunna', 'nahnu'] },
  first: { huwa: ['hum', 'huma', 'hunna'], hiya: ['hunna', 'humaf', 'hum'] },
  dual: { huma: ['huwa', 'hum', 'humaf', 'hunna'], humaf: ['hiya', 'hunna', 'huma', 'hum'] }
};
function sane(q, e, w, where, errs) {
  if ((q.match(/___/g) || []).length !== 1) errs.push(`${where}: needs exactly one ___`);
  const n = q.trim().split(/\s+/).length; if (n < 2 || n > 12) errs.push(`${where}: ${n} words`);
  const uv = AR.unvowelled(q.replace('___', ' ')); if (uv.length) errs.push(`${where}: not fully vowelled: ${uv.join(' ')}`);
  if (!e || /[-–—]/.test(e + w)) errs.push(`${where}: no e, or a dash`);
}
function mutabaqa() {
  const file = path.join(SRC, 'mutabaqa.json'), out = [], errs = [];
  if (!fs.existsSync(file)) return { out, errs };
  const M = JSON.parse(order(fs.readFileSync(file, 'utf8'))), EN = M.en;
  M.adj.forEach(fr => fr.pairs.forEach(line => {
    const [two, whole] = line.split('|').map(s => s.trim()), [na, aa] = two.split(' '), where = `mutabaqa ${fr.q} ${two}`;
    const n = wordOf.get('n' + na), a = wordOf.get('adj' + aa);
    if (!n || !n.g || !a) return errs.push(`${where}: not in words.js: ${!n || !n.g ? na : aa}`);
    if (fr.only && n.g !== fr.only) return errs.push(`${where}: gender`);
    const num = fr.num || 'sg', cas = fr.cas || 'nom', isDef = /\{D\}/.test(fr.q), aDef = fr.t === 'def' || /\{D\} ___/.test(fr.q) && cas === 'gen';
    const N = nounForm(n, num, fr.ncas || cas, false), D = nounForm(n, num, fr.ncas || cas, true);
    if (!N) return errs.push(`${where}: no plural`);
    const g = n.g, o_ = g === 'f' ? 'm' : 'f', F = (gg, nn, d) => adjForm(a, gg, nn, cas, d === undefined ? aDef : d);
    let ans, pool, w;
    const Nn = n.ar, Pl = n.pl;
    if (num === 'sg') {
      ans = F(g, 'sg');
      pool = fr.t === 'colour' ? [F(o_, 'sg'), F(g, 'sg', true), decline(a.pl, cas, false)]
        : fr.t === 'def' ? [F(o_, 'sg'), F(g, 'sg', false), F(o_, 'sg', false)]
        : fr.t === 'pred' ? [F(o_, 'sg'), F(g, 'plS'), F(o_, 'plS'), F(g, 'du')]
        : [F(o_, 'sg'), F(g, 'sg', true), F(g, 'plS')];
      w = fr.t === 'def' ? `The noun has *ال*, so its adjective has *ال* too. *${Nn}* is ${g === 'f' ? 'feminine' : 'masculine'}.`
        : fr.t === 'colour' ? `*${Nn}* is ${g === 'f' ? 'feminine' : 'masculine'}. Colours change inside: *${aa}* (m), *${COLOUR[aa]}* (f).`
        : g === 'f' ? `*${Nn}* is feminine, so the adjective takes *ة*.` : `*${Nn}* is masculine, so the adjective has no *ة*.`;
    } else if (num === 'du') {
      ans = F(g, 'du'); pool = [F(g, 'sg'), F(o_, 'du'), F(g, 'plS'), F(o_, 'plS')];
      w = `Two: the adjective is dual too, *ـَانِ* for masculine and *ـَتَانِ* for feminine.`;
    } else if (fr.t === 'things') {
      ans = F('f', 'sg'); pool = [F('m', 'sg'), F('m', 'plS')].concat(aDef ? [F('f', 'sg', false)] : [F('m', 'du'), F('f', 'du')]);
      w = `*${Pl}* are things: the plural of things counts as feminine singular.`;
    } else {
      ans = F(g, 'pl');
      pool = g === 'm' ? [F('m', 'sg'), F('f', 'sg'), F('f', 'pl'), F('m', 'plS')] : [F('f', 'du'), F('m', 'plS'), F('m', 'sg')];
      if (g === 'm') pool = pool.filter(x => x !== F('m', 'plS') || ans === x);
      w = g === 'm' ? 'A plural of people: the adjective is plural too.' : 'A plural of women: the adjective takes *ـَات*.';
    }
    const o = opts(ans, pool);
    if (!o) return errs.push(`${where}: could not find 3 distinct options for ${ans}`);
    const q = fr.q.replace('{N}', N).replace('{D}', D).replace('{T}', g === 'f' ? 'هٰذِهِ' : 'هٰذَا');
    const ne = EN[na] || gloss(n.en), ae = EN[aa] || gloss(a.en), ns = M.enpl[na] || plEn(ne);
    const e = whole || fr.e.replace('{an a}', aAn(ae)).replace('{a}', ae).replace('{ns}', ns).replace('{n}', ne);
    sane(q, e, w, where, errs);
    const row = { k: 'mutabaqa', q, c: ae, a: ans, o: shuffle(o, q), e, w, b: fr.b, t: fr.t, n: na, j: aa };
    // some broken plurals have a sound one beside them: taken when typed, never offered
    if (fr.t === 'people' && g === 'm' && M.alsoSound.indexOf(aa) !== -1) row.x = [F('m', 'plS')];
    out.push(row);
  }));
  const KIND = { huwa: 'The subject is one man or boy, or a masculine thing', hiya: 'The subject is one woman or girl, or a feminine thing' };
  M.verb.forEach(gr => gr.items.forEach(([q, vv, tense, p, e]) => {
    const where = `mutabaqa ${q}`, v = verbOf.get(vv);
    if (!v || !v.f[tense] || !v.f[tense][p]) return errs.push(`${where}: no ${vv} ${tense} ${p}`);
    const f = pp => elide(v.f[tense][pp], q), o = opts(f(p), VP[gr.t][p].map(f));
    if (!o) return errs.push(`${where}: could not find 3 distinct options`);
    const w = { verb: KIND[p] + `: the verb is ${p === 'huwa' ? 'masculine' : 'feminine'}.`, things: 'A plural of things counts as feminine singular, and so does its verb.',
      people: `After a plural of ${p === 'hum' ? 'people' : 'women'}, the verb is plural too.`, first: 'A verb before its subject stays singular. Only its gender agrees.',
      dual: 'Two people before the verb: the verb is dual, with *ـَا* or *ـَانِ*.' }[gr.t];
    sane(q, e, w, where, errs);
    out.push({ k: 'mutabaqa', q, c: `${v.en.replace(/^to /, '').replace(/\s*\([^)]*\)/g, '').split(',')[0]} · ${tense === 'madi' ? 'past' : 'present'}`, a: f(p), o: shuffle(o, q), e, w, b: gr.b, t: gr.t, v: vv, p });
  }));
  return { out, errs };
}

// ---- A1 plurals in sentences: {frame: {q, e}, nouns} in jumu-a1.json ---------------
function jumuA1(errs) {
  const file = path.join(SRC, 'jumu-a1.json'), out = [];
  if (!fs.existsSync(file)) return out;
  JSON.parse(order(fs.readFileSync(file, 'utf8'))).forEach(fr => fr.words.forEach(line => {
    const [na, over] = line.split('|').map(s => s.trim()), w = fr.adj ? wordOf.get('adj' + na) : wordOf.get('n' + na), where = `jumu-a1 ${na}`;
    if (!w || (!fr.adj && (!w.pl || !/(َات|ُونَ?)$/.test(w.pl)))) return errs.push(`${where}: no sound plural in words.js`);
    const g = fr.adj ? fr.g : w.g;
    if (fr.g && g !== fr.g) return errs.push(`${where}: gender`);
    const cas = fr.cas || 'nom', sgStem = fr.adj && g === 'f' ? femStem(na) : na;
    const un = /ُونَ?$/.test(w.pl || '') && !(fr.adj && g === 'f'), atStem = fr.adj && g === 'f' ? open_(femStem(na)) + 'َات' : un ? null : w.pl || null;
    const a = un ? decline(hamza(na), cas, false, 'un') : decline(atStem, cas, false, 'at');
    const bare = open_(sgStem);
    const pool = un ? [decline(na, cas), decline(na, 'nom', false, 'du'), decline(bare + 'َات', cas, false, 'at')]
      : [decline(sgStem, cas), /ة$/.test(sgStem) ? decline(bare + 'َت', 'nom', false, 'du') : decline(bare, 'nom', false, 'du'), decline(bare, 'nom', false, 'un')];
    const o = opts(a, pool);
    if (!o) return errs.push(`${where}: options`);
    const en = over || gloss(w.en);
    const q = fr.q.replace('{N}', decline(sgStem, fr.ncas || 'nom')).replace(/ اِ(?=.ْ)/g, ' ا'), e = // a joining alif inside the sentence has no vowel
      fr.e.replace('{an n}', aAn(en)).replace(/\{n\}/g, en).replace('{ns}', fr.adj ? en : plEn(en));
    const why = un ? 'The sound plural for men and mixed groups: *ـُونَ*.' : /ة$/.test(sgStem) ? 'The sound feminine plural: *ة* goes and *ـَات* comes.' : 'A masculine thing whose plural takes *ـَات*.';
    sane(q, e, why, where, errs);
    out.push({ k: 'jumu', q, c: 'plural: ' + en, a, o: shuffle(o, q), e, w: why, b: 'A1', t: 'sound' });
  }));
  return out;
}

// ---- A1 vowels in sentences: the article, the doubled letter, and who did it --------
function harakatA1(errs) {
  const file = path.join(SRC, 'harakat-a1.json'), out = [];
  if (!fs.existsSync(file)) return out;
  const H = JSON.parse(order(fs.readFileSync(file, 'utf8')));
  const put = (q, c, a, pool, e, w, t) => {
    const o = opts(a, pool.filter(x => S(x) === S(a)), true);
    if (!o) return errs.push(`harakat-a1 ${q}: options for ${a}`);
    sane(q, e, w, 'harakat-a1 ' + q, errs);
    out.push({ k: 'harakat', q, c, a, o: shuffle(o, q + a), e, w, b: 'A1', t });
  };
  H.article.forEach(([na, q, e]) => {
    const w = wordOf.get('n' + na); if (!w) return errs.push('harakat-a1: no ' + na);
    const a = decline(na, 'nom', true), sun = AR.SUN.indexOf(na.charAt(0)) !== -1, rest = a.replace(/^الْ?/, '').replace('ّ', sun ? '' : 'ّ');
    const plain = na + 'ُ', dbl = na.charAt(0) + 'ّ' + plain.slice(1);
    const pool = [sun ? 'الْ' + plain : 'ال' + dbl].concat(fakeVowels(a.slice(a.search(/[َ-ِ]/) >= 0 ? 0 : 0)).filter(x => x !== a), ['َ', 'ِ', 'ُ'].map(m => (sun ? 'ال' + dbl : 'الْ' + plain).replace(/^(ال(?:ْ)?.ّ?)[َُِ]/, '$1' + m)));
    put(q, gloss(w.en) ? 'the ' + (H.en[na] || gloss(w.en)) : '', a, pool.filter(x => x !== a), e,
      (sun ? `*${na.charAt(0)}* is a sun letter: the *ل* is silent and the letter doubles.` : `*${na.charAt(0)}* is a moon letter: the *ل* is said, with sukūn.`) + ` The word keeps its own vowels: *${na}*.`, 'article');
  });
  H.shadda.forEach(([na, pos, cas, def, q, e]) => {
    const w = wordOf.get(pos + na); if (!w) return errs.push('harakat-a1: no ' + na);
    const a = decline(na, cas, !!def), i = na.indexOf('ّ');
    const form = s => decline(s, cas, !!def);
    const drop = na.slice(0, i) + na.slice(i + 1);
    // the doubling on another letter
    const moved = []; for (let j = 1; j < drop.length - 1; j++) if (/[ب-غف-هوي]/.test(drop[j]) && /[َ-ِ]/.test(drop[j + 1]) && j + 1 !== i) moved.push(drop.slice(0, j + 1) + 'ّ' + drop.slice(j + 1));
    const pool = [form(drop)].concat(moved.map(form), fakeVowels(na).filter(x => x !== drop).map(form));
    put(q, H.en[na] || gloss(w.en), a, pool, e, `The shadda *ـّ* doubles the letter: *${AR.translit(na)}*.`.replace(/\*([^*]*)\*\.$/, '$1.'), 'shadda');
  });
  H.person.forEach(([q, vv, p, e]) => {
    const v = verbOf.get(vv); if (!v) return errs.push('harakat-a1: no ' + vv);
    const F = v.f.madi, a = elide(F[p], q);
    put(q, `${v.en.replace(/^to /, '').split(',')[0]} · past`, a, ['ana', 'anta', 'anti', 'hiya'].filter(x => x !== p).map(x => elide(F[x], q)), e,
      'The last vowel says who: *ـْتُ* I, *ـْتَ* you (m), *ـْتِ* you (f), *ـَتْ* she.', 'person');
  });
  return out;
}

// ---- write --------------------------------------------------------------------
const af = afal();
const mu = mutabaqa();
af.errs.push(...mu.errs);
const banks = { afal: af.out, jidhr: jidhr(), jumu: jumu().concat(jumuA1(af.errs)), damair: damair(), harakat: harakat().concat(harakatA1(af.errs)), mutabaqa: mu.out };
// items that share a sentence (a bare gap, "this is ...") are told apart by their answer: gapId in ar-items.js
Object.keys(banks).forEach(k => {
  const seen = new Set(); let twins = 0;
  banks[k] = banks[k].filter(x => {
    if (!seen.has(x.q)) { seen.add(x.q); seen.add(x.q + '|' + x.a); return true; }
    x.i = x.a; if (seen.has(x.q + '|' + x.a)) { twins++; return false; }
    seen.add(x.q + '|' + x.a); return true;
  });
  if (twins) console.log(`${k}: ${twins} repeats left out`);
});
let total = 0;
Object.keys(banks).forEach(k => {
  const items = banks[k].filter(x => DROP.indexOf(x.q + '|' + x.a) === -1 && DROP.indexOf(x.a + '|' + x.k) === -1);
  total += items.length;
  if (!items.length) return;          // keep the shell's placeholder until there is real content
  fs.writeFileSync(path.join(DATA, `gaps-${k}.js`), `/* Ṭalāqa ${k} bank: generated by tools/ar/build-gaps.js. Do not edit. */\n` +
    `(window.AR_BANK = window.AR_BANK || []).push.apply(window.AR_BANK, ${JSON.stringify(items)});\n`);
  console.log(`gaps-${k}.js: ${items.length}`);
});
if (af.errs.length) { console.log(af.errs.length + ' frame errors:'); af.errs.slice(0, 40).forEach(e => console.log('  ' + e)); process.exitCode = 1; }
