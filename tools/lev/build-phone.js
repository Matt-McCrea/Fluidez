#!/usr/bin/env node
/* node tools/lev/build-phone.js   the Ammani track of the Ṭalāqa phone app (arabiya/), docs/levantine/PLAN.md "The phone app's role".
 *
 *   arabiya/js/lev-read.js      a copy of tools/lev/read.js (window.LevRead): typed answers in either script, by the desk's rules
 *   arabiya/data/lev-words.js   window.AR_LEV_WORDS, AR_LEV_THEMES: Kalimāt. First every word the desk's units teach, in course order (a unit is
 *                               the word's theme), then the rest of the lexicon's words with a band (tools/lev/src/lexicon.json and lexicon-add.json),
 *                               by band and frequency. Every word has its Latin. A pair in a word list ("khāl / khāle") is two cards, a singular and its
 *                               plural one card with the plural in its note, a verb ("nām، binām") its past with the present in its note.
 *   arabiya/data/lev-verbs.js   window.AR_LEV_VERBS, AR_LEV_IRREGULAR: Afʿāl. The verbs the units teach (course-verbs.js, conjugated by conj.js), the
 *                               past, the b- present, the bare present (after biddi) and the orders, each form in Latin with its script: the units'
 *                               own spelling as desk/lev/data-rooms.js holds it (tools/lev/build-rooms.js), marked by read.js markFrom and read back.
 *                               Irregular (weak) is per verb: hollow (nām), defective (ḥaka, nisi), doubled (ḥabb), a first hamza or w (akal, wiṣil),
 *                               and ija; the tabs at the foot of every tense card are the first of them in course order.
 *   arabiya/data/lev-phrases.js window.AR_LEV_PHRASES: ʿIbārāt, the phrase bank with its Ammani column (tools/lev/src/phrases-amm.json) beside the
 *                               Fuṣḥā and Maṣrī ones of tools/ar/src/phrases.json; the speak first packs use the same ids.
 *   arabiya/data/lev-cards.js   window.AR_LEV_CARDS: one card for each tense, with its table and the irregular verb tabs.
 *   arabiya/data/lev-convos.js  window.AR_LEV_CONVOS: Ḥiwārāt, conversations in the shape of data/conversations.js (the line in amm, its Latin in
 *                               tr.amm): stretches of the dialogues the desk's units play in Hear, chosen in tools/lev/src/convos-amm.json.
 *   arabiya/data/lev-audio.js   window.AR_LEV_AUDIO: "<line>|amm" -> a clip of the Levantine desk where the same line exists (desk/lev/data/audio,
 *                               bundles on https://matt-mccrea.github.io/fluidez-audio-lev/), else the phone's own clip of it (tools/lev/src/phone-audio.json,
 *                               made by tools/lev/build-word-audio.py with the desk's voices, bundles words-<hash>.bin in the same repo). No audio file
 *                               is added to the site.
 *   node tools/lev/build-phone.js --missing   prints the lines with no desk clip as JSON [{ x, tr, say }] (say: tools/lev/say.js), for build-word-audio.py
 * Every card of the track asks for the Arabic. Run after the desk units, build-rooms.js or the phrases change; then node tools/ar/bump-cache.js. */
'use strict';
const fs = require('fs'), vm = require('vm'), path = require('path');
const R = path.resolve(__dirname, '../..') + '/', Rd = require('./read.js');
const AUDIO_BASE = 'https://matt-mccrea.github.io/fluidez-audio-lev/';
const PERSONS = ['ana', 'inta', 'inti', 'huwwe', 'hiyye', 'iḥna', 'intu', 'humme'], IMP = ['inta', 'inti', 'intu'];
const MARKS = /[ً-ْٰ]/g, bare = s => String(s || '').replace(MARKS, '').replace(/ـ/g, '').normalize('NFC').trim();
const isAr = s => /[ء-ي]/.test(String(s || ''));
let errs = 0; const err = m => { errs++; console.log('  ' + m); };

/* ---- marking: bare script + its Latin -> the course's marked script, read back; a line keeps its punctuation ---- */
function mark(script, tr) {
  const toks = String(script).trim().split(/\s+/), tts = String(tr).trim().split(/\s+/);
  if (toks.length === tts.length) {
    const out = [];
    for (let i = 0; i < toks.length; i++) {
      const m = /^(.*?)([؟،؛!.?:]*)$/.exec(toks[i]), w = m[1], t = tts[i].replace(/[?!.,;:]+$/, '');
      if (!isAr(w)) return null;
      const x = Rd.markFrom(bare(w), t) || (Rd.matches(w, t) ? w : null);
      if (!x) return Rd.matches(script, tr) ? String(script).trim() : null;
      out.push(x + m[2]);
    }
    return out.join(' ');
  }
  return Rd.matches(script, tr) ? String(script).trim() : null;
}
/* the lexicon's Latin in the course's scheme: no ʔ at the start of a word */
// the lexicon's older letters (š ḡ ḵ ṯ ḏ) in the course's spelling (sh gh kh th dh), and no ʔ at the start of a word
const trClean = t => String(t || '').normalize('NFC').replace(/š/g, 'sh').replace(/ḡ/g, 'gh').replace(/ḵ/g, 'kh').replace(/ṯ/g, 'th').replace(/ḏ/g, 'dh').split(' ').map(w => w.replace(/^ʔ(?=[aeiouāēīōū])/, '')).join(' ');

/* ---- the desk: course order, units, word lists ---- */
const course = (() => { const c = { window: {} }; vm.runInNewContext(fs.readFileSync(R + 'desk/lev/data/course.js', 'utf8'), c); return c.window.DESK_COURSE; })();
const UNITS = course.chapters.filter(c => !c.library).map(c => {
  let ch; vm.runInNewContext(fs.readFileSync(R + 'desk/lev/data/ch/' + c.id + '.js', 'utf8'), { Desk: { chapter(x) { ch = x; } } });
  return ch;
});
const THEMES = {}; UNITS.forEach(u => { THEMES[u.id] = 'Unit ' + u.n + ' (' + u.band + '): ' + u.title; });

/* ---- the desk's clips: hash of the line (desk/core/core.js D.hash) -> bundle, offset, length ---- */
const fnv = x => { const b = Buffer.from(String(x), 'utf8'); let h = 0x811c9dc5; for (const c of b) { h ^= c; h = Math.imul(h, 0x01000193) >>> 0; } return ('0000000' + h.toString(16)).slice(-8); };
const CLIPS = {};
(() => {
  const dir = R + 'desk/lev/data/audio/'; if (!fs.existsSync(dir)) return;
  fs.readdirSync(dir).filter(f => f.endsWith('.js')).forEach(f => {
    const ctx = { Desk: { audio(map, files) { Object.keys(map).forEach(k => { const m = map[k]; CLIPS[k] = AUDIO_BASE + files[m[0]] + '#' + m[1] + ',' + m[2]; }); } } };
    try { vm.runInNewContext(fs.readFileSync(dir + f, 'utf8'), ctx); } catch (e) { err('audio map ' + f + ': ' + e.message); }
  });
})();
/* the phone's own clips of the lines no desk piece has (tools/lev/build-word-audio.py); left out for --missing, so the list stays the same */
const MISSING_MODE = process.argv.includes('--missing'), PHONE_MAP = __dirname + '/src/phone-audio.json';
let nPhone = 0;
if (!MISSING_MODE && fs.existsSync(PHONE_MAP)) {
  const pm = JSON.parse(fs.readFileSync(PHONE_MAP, 'utf8'));
  Object.keys(pm.clips).forEach(k => { const m = pm.clips[k]; if (!CLIPS[k]) { CLIPS[k] = AUDIO_BASE + pm.files[m[0]] + '#' + m[1] + ',' + m[2]; nPhone++; } });
}
const AUDIO = {}, MISS = {};
function clip(x, alsoAs, tr) { const c = CLIPS[fnv(x)] || (alsoAs ? CLIPS[fnv(alsoAs)] : null); if (c) AUDIO[x + '|amm'] = c; else if (tr && !(x in MISS)) MISS[x] = tr; return !!c; }

/* ---- WORDS ---- */
const words = [], covered = new Set(); let skipped = 0;
/* "uncle / aunt (your mother's brother / sister)" -> two glosses; null when the parts do not line up */
function splitEn(en, n) {
  const m = /^(.*?)\s*\(([^()]*)\)\s*$/.exec(en), head = m ? m[1] : en, par = m ? m[2] : null;
  const hp = head.split(' / ').map(s => s.trim()), pp = par ? par.split(' / ').map(s => s.trim()) : null;
  /* "his / her house", "he / she wants": the words after the last part belong to every part */
  if (hp.length === n && n > 1 && hp.slice(0, -1).every(h => !/\s/.test(h)) && /\s/.test(hp[n - 1])) { const tail = hp[n - 1].split(' ').slice(1).join(' '); for (let i = 0; i < n - 1; i++) hp[i] += ' ' + tail; }
  /* "I know him / her": the words before the first part's last belong to every part */
  if (hp.length === n && n > 1 && hp.slice(1).every(h => !/\s/.test(h)) && /\s/.test(hp[0]) && !/[()]/.test(hp[0])) { const lead = hp[0].split(' ').slice(0, -1).join(' '); for (let i = 1; i < n; i++) hp[i] = lead + ' ' + hp[i]; }
  if (pp && pp.length === n && /^to /.test(pp[0])) for (let i = 1; i < n; i++) if (!/^to /.test(pp[i])) pp[i] = 'to ' + pp[i];
  if (hp.length === n) return hp.map((h, i) => h + (par ? ' (' + (pp.length === n ? pp[i] : par) + ')' : ''));
  if (hp.length === 1 && pp && pp.length === n) return pp.map(p => head + ' (' + p + ')');
  return null;
}
const PL_IRR = { man: 'men', woman: 'women', child: 'children', person: 'people', foot: 'feet', tooth: 'teeth', mouse: 'mice', wife: 'wives', knife: 'knives', life: 'lives', leaf: 'leaves', shelf: 'shelves', thief: 'thieves' };
function isPlural(a, b) {
  a = a.replace(/\s*\([^)]*\)/g, '').trim().toLowerCase(); b = b.replace(/\s*\([^)]*\)/g, '').trim().toLowerCase();
  const w = a.split(' '), last = w[w.length - 1], stem = w.slice(0, -1).join(' ') + (w.length > 1 ? ' ' : '');
  return a !== b && [stem + last + 's', stem + last + 'es', /y$/.test(last) ? stem + last.replace(/y$/, 'ies') : '', stem + (PL_IRR[last] || '\u0000'), /fe?$/.test(last) ? stem + last.replace(/fe?$/, 'ves') : ''].indexOf(b) !== -1;
}
const PRON_ONLY = /^(my|your|his|her|our|their|its|I|you|he|she|we|they|me|him|us|them)( \(.*\))?$/i, PRONOUNS = ['انا', 'أنا', 'انت', 'إنت', 'انتي', 'إنتي', 'هو', 'هي', 'هوّ', 'هيّ', 'احنا', 'إحنا', 'انتو', 'إنتو', 'هم', 'همّ'];
function push(o) {
  if (!o.ar || !o.tr || !o.en || o.ar.split(/\s+/).length > 4 || /[…+_a-z]/i.test(o.ar) || /[؀-ۿ]/.test(o.en) || /[–—]/.test(o.en)) { skipped++; return; }
  o.r = words.length + 1; words.push(o); covered.add(bare(o.ar));
}
UNITS.forEach(u => u.lessons.forEach(l => (l.words || []).forEach(w => {
  const x = String(w.x).trim(), tr = String(w.tr).trim(), en = String(w.en || '').trim(), base = { b: u.band, th: u.id };
  if (/،/.test(x)) {                                               // a verb: past، present
    const xs = x.split('،').map(s => s.trim()), ts = tr.split(',').map(s => s.trim());
    if (xs.length === 2 && ts.length === 2 && /^to /.test(en)) { push(Object.assign({ ar: xs[0], tr: ts[0], en, pos: 'verb', pr: xs[1], prTr: ts[1], msa: w.msa || undefined, full: x }, base)); return; }
    skipped++; return;
  }
  const xs = x.split(' / ').map(s => s.trim()), ts = tr.split(' / ').map(s => s.trim());
  if (xs.length !== ts.length) { skipped++; return; }
  if (xs.length === 1) { push(Object.assign({ ar: x, tr, en, msa: w.msa || undefined, full: x }, base)); return; }
  const ens = splitEn(en, xs.length);
  if (!ens) { skipped++; return; }
  if (xs.length === 2 && isPlural(ens[0], ens[1])) { push(Object.assign({ ar: xs[0], tr: ts[0], en: ens[0], pl: xs[1], plTr: ts[1], msa: w.msa || undefined }, base)); return; }
  /* a gloss that is only a pronoun belongs to a pronoun, not to a form that carries one (ʕindkum is not "you") */
  xs.forEach((xx, i) => { if (PRON_ONLY.test(ens[i]) && PRONOUNS.indexOf(bare(xx)) === -1) { skipped++; return; } push(Object.assign({ ar: xx, tr: ts[i], en: ens[i] }, base)); });
})));
const nDesk = words.length;
const LEX = JSON.parse(fs.readFileSync(__dirname + '/src/lexicon.json', 'utf8')).concat(JSON.parse(fs.readFileSync(__dirname + '/src/lexicon-add.json', 'utf8')));
const BI = { A1: 0, A2: 1, B1: 2, B2: 3 };
LEX.filter(e => e.band in BI && e.gated !== false && e.x && e.tr && !/^-|-$/.test(e.tr) && ['prefix', 'suffix', 'name', 'proper noun', 'letter', 'phrase', 'intj'].indexOf(e.pos) === -1)
  .sort((a, b) => BI[a.band] - BI[b.band] || (a.rank || 1e9) - (b.rank || 1e9))
  .forEach(e => {
    if (covered.has(bare(e.x))) return;
    const en = String(e.en).split(';')[0].replace(/\s*\((?:used|said|literally|colloquial|transitive|intransitive)[^)]*\)/gi, '').trim();
    if (!en || en.length > 40 || /^(used|plural|feminine|masculine|form|alternative|active participle|passive participle|verbal noun|the letter|name of|a surname|a male given|a female given|abbreviation|elative|diminutive)/i.test(en) || /\bof [؀-ۿ]/.test(en)) return;
    const o = { ar: e.x, tr: trClean(e.tr), en, b: e.band, pos: e.pos || undefined, msa: e.msa || undefined };
    if (e.pos === 'verb' && e.pr) { o.pr = e.pr; o.prTr = trClean(e.prTr); }
    if (e.pl && e.plTr) { o.pl = e.pl; o.plTr = trClean(e.plTr); }
    push(o);
  });
let wClips = 0;
words.forEach(w => { if (clip(w.ar, w.full, w.tr)) wClips++; delete w.full; Object.keys(w).forEach(k => w[k] === undefined && delete w[k]); });

/* ---- VERBS ---- */
const rooms = (() => { const c = { window: {} }; vm.runInNewContext(fs.readFileSync(R + 'desk/lev/data-rooms.js', 'utf8'), c); return c.window.LEV_ROOMS; })();
const roomOf = {}; rooms.verbs.forEach(v => { roomOf[v[2] + '|' + v[4]] = v; });
const CV = require('./course-verbs.js').courseVerbs();
const unitBand = {}; UNITS.forEach(u => { unitBand[u.id] = u.band; });
const V = /[aiueoāīūēō]/;
function irregular(v) {
  const p = v.pt.replace(/-/g, '');
  if (p === 'ija' || /^[aā]/.test(p) || /^w[iu]/.test(p)) return true;                  // ija, akal, akhad, wiṣil, wiʔif
  if (V.test(p.slice(-1))) return true;                                                // ḥaka, nisi, mashi, istanna
  if (/([^aiueoāīūēō])\1$/.test(p)) return true;                                       // ḥabb, ḥaṭṭ, ḍall
  if (/^[^aiueoāīūēō]{1,2}ā[^aiueoāīūēō]{1,2}$/.test(p) || /^(ista|in|i[^aiueoāīūēō]t)[^aiueoāīūēō]{0,2}ā[^aiueoāīūēō]{1,2}$/.test(p) && v.form !== 'III' && v.form !== 'VI') return v.form !== 'III' && v.form !== 'VI';   // nām, ʔāl, shāf, ixtār
  return false;
}
const verbs = []; let vCells = 0, vMiss = 0;
CV.forEach(v => {
  const room = roomOf[v.pt + '|' + v.st]; if (!room) { vMiss++; return; }
  const lat = room[7].split('|').map(g => g.split(' ')), scr = room[8].split('|').map(g => g.split(' '));
  const cells = (tense, gi, ps) => ps.map((p, i) => {
    const t = v.f[tense] && v.f[tense][p]; if (!t || lat[gi][i] !== t || !scr[gi][i]) return null;
    const x = Rd.markFrom(bare(scr[gi][i]), t) || (Rd.matches(scr[gi][i], t) ? scr[gi][i] : null);
    if (!x) return null; vCells++; return [x, t];
  });
  const f = { past: cells('past', 0, PERSONS), pres: cells('pres', 1, PERSONS), subj: cells('subj', 2, PERSONS), imp: cells('imp', 3, IMP) };
  const px = mark(bare(v.p), v.pt) || v.p, sx = mark(bare(v.s), v.st) || v.s;
  verbs.push({ v: px, tr: v.pt, pr: sx, prTr: v.st, en: v.en, b: unitBand[v.u] || 'A1', u: v.u, r: verbs.length + 1, irr: irregular(v) ? 1 : 0, f });
});
const IRR = { lpast: [], lpres: [], lsubj: [], limp: [] }, TK = { lpast: 'past', lpres: 'pres', lsubj: 'subj', limp: 'imp' };
verbs.forEach(v => { if (v.irr) Object.keys(IRR).forEach(t => { if ((v.f[TK[t]] || []).some(Boolean)) IRR[t].push(v.v); }); });

/* ---- CARDS ---- */
const PRON = [['I', 'أَنا', 'ana'], ['you (to a man)', 'إِنْتَ', 'inta'], ['you (to a woman)', 'إِنْتي', 'inti'], ['he', 'هُوِّ', 'huwwe'], ['she', 'هِيِّ', 'hiyye'], ['we', 'إِحْنا', 'iḥna'], ['you (to two or more)', 'إِنْتو', 'intu'], ['they', 'هُمِّ', 'humme']];
const BIDDI = [['بِدّي', 'biddi'], ['بِدَّك', 'biddak'], ['بِدِّك', 'biddik'], ['بِدُّه', 'biddo'], ['بِدّْها', 'biddha'], ['بِدْنا', 'bidna'], ['بِدّْكُم', 'biddkum'], ['بِدّْهُم', 'biddhum']];
const IMPP = [['to a man', 'يا خالِد', 'yā Khālid'], ['to a woman', 'يا لينا', 'yā Līna'], ['to two or more', 'يا جَماعة', 'yā jamāʕa']];
function rowsOf(v, tense) {
  const c = v.f[tense]; if (!c) return null;
  if (tense === 'imp') return c.every(Boolean) ? c.map((x, i) => [IMPP[i][0], '', x[0] + ' ' + x[1]]) : null;
  if (!c.every(Boolean)) return null;
  return c.map((x, i) => [PRON[i][0], tense === 'subj' ? BIDDI[i][0] + ' ' + BIDDI[i][1] : PRON[i][1] + ' ' + PRON[i][2], x[0] + ' ' + x[1]]);
}
function ex(list) {
  return list.map(([s, t, en]) => { const x = mark(s, t); if (!x) { err('card example does not read: ' + s + ' | ' + t); return null; } clip(x, null, t); return { ar: x, tr: t, en }; }).filter(Boolean);
}
const model = verbs.find(v => v.tr === 'shirib') || verbs.find(v => !v.irr && ['past', 'pres', 'subj', 'imp'].every(t => rowsOf(v, t)));
const CARD_DEF = {
  'lev-past': { tense: 'past', topic: 'lpast', name: { ar: 'الْماضي', en: 'The past' },
    when: ['What happened and is over: yesterday, last week, last year, a moment ago.', 'The plain past is also how you say you have just done something: *khalaṣt* I have finished.'],
    how: 'The past of huwwe (he) is the verb as the word lists give it, and endings say who: *-t* I and you (to a man), *-ti* you (to a woman), *-at* she, *-na* we, *-tu* you all, *-u* they. In script: *ـْت*, *ـْتي*, *ـَت*, *ـْنا*, *ـْتوا*, *ـوا*.',
    ex: [['شو أكلت مبارح؟', 'shū akalt mbāriḥ?', 'What did you eat yesterday? (to a man)'], ['رحنا عالبلد', 'ruḥna ʕal-balad', 'We went downtown.'], ['هي كتبت رسالة', 'hiyye katbat risāle', 'She wrote a letter.']],
    tip: '*ana* and *inta* share one form: *katabt* is I wrote and you wrote. Say the pronoun when it matters.' },
  'lev-pres': { tense: 'pres', topic: 'lpres', name: { ar: 'الْمُضارِع مَع بِـ', en: 'The b- present' },
    when: ['What you do usually: every day, always, never.', 'What you are doing now: *shū bitsawwi?* what are you doing?'],
    how: 'A prefix says who: *ba-* I, *biti-* you and she, *bi-* he, *bini-* we; *-i* is added for you (to a woman) and *-u* for you all and they. Before a vowel the prefix is shorter: *bākul* I eat, *bitākul* you eat.',
    ex: [['بشرب قهوة كل يوم', 'bashrab ʔahwe kull yōm', 'I drink coffee every day.'], ['وين بتشتغل؟', 'wēn bitishtghil?', 'Where do you work? (to a man)'], ['هم بسكنوا بعمان', 'humme bisiknu b-ʕammān', 'They live in Amman.']],
    tip: 'In Amman I is *ba-* (*bashrab*) and we is *bini-* or *bin-* (*binishrab*), never *mn-*.' },
  'lev-subj': { tense: 'subj', topic: 'lsubj', name: { ar: 'الْمُضارِع بِدون بِـ', en: 'The bare present (after biddi)' },
    when: ['After *biddi* (I want), *lāzim* (must), *mumkin* (can, may), *raḥ* (will) and after another verb: *biddi ashrab* I want to drink.', 'For suggestions: *nishrab ʔahwe?* shall we have a coffee?'],
    how: 'The b- present without its b-: *a-* I, *ti-* you and she, *yi-* he, *ni-* we, with *-i* for you (to a woman) and *-u* for you all and they. *biddi* changes too: *biddak*, *biddik*, *biddo*, *biddha*, *bidna*, *biddkum*, *biddhum*.',
    ex: [['بدي أشرب مي', 'biddi ashrab mayy', 'I want to drink water.'], ['لازم نروح هسا', 'lāzim nrūḥ hassa', 'We have to go now.'], ['بدك تيجي معنا؟', 'biddak tīji maʕna?', 'Do you want to come with us? (to a man)']],
    tip: 'Never b- after biddi: *biddi ashrab*, not *biddi bashrab*.' },
  'lev-imp': { tense: 'imp', topic: 'limp', name: { ar: 'الْأَمِر', en: 'Orders' },
    when: ['Telling someone to do something, and offering: come in, sit down, eat.', 'Not to do it: *la* with the bare present, *la tinsa* don\'t forget.'],
    how: 'The bare present without its prefix: *tishrab* gives *ishrab* (to a man), *ishrabi* (to a woman), *ishrabu* (to two or more).',
    ex: [['تفضل، اقعد', 'tfaḍḍal, uʔʕud', 'Please, sit down. (to a man)'], ['كلي يا لينا!', 'kuli yā Līna!', 'Eat, Līna!'], ['لا تنسوا!', 'la tinsu!', 'Don\'t forget! (to two or more)']],
    tip: 'A few orders are short and are learnt as they are: *kul* eat, *khud* take, *taʕāl* come.' }
};
const CARDS = {};
Object.keys(CARD_DEF).forEach(k => {
  const d = CARD_DEF[k], t = d.tense, mrows = model && rowsOf(model, t);
  if (!mrows) { err('card ' + k + ': no model table'); return; }
  const irr = verbs.filter(v => v.irr && rowsOf(v, t)).slice(0, 8).map(v => ({ v: v.v, en: v.tr + ', ' + v.en, head: ['', '', ''], rows: rowsOf(v, t) }));
  if (irr.length < 3) err('card ' + k + ': only ' + irr.length + ' irregular tabs');
  CARDS[k] = { kind: 'tense', topic: d.topic, v: 'amm', name: d.name, when: d.when.map(en => ({ en })), how: { en: d.how },
    table: { head: ['', '', ''], rows: mrows }, model: model.v + ' ' + model.tr + ', ' + model.en, ex: ex(d.ex), tip: { en: d.tip }, irr };
});

/* ---- PHRASES ---- */
const AMM = JSON.parse(fs.readFileSync(__dirname + '/src/phrases-amm.json', 'utf8')).lines;
const BASE = require(R + 'arabiya/data/phrases.js');
const phrases = []; let pClips = 0;
BASE.forEach(p => {
  const a = AMM[p.id]; if (!a) { err('phrase ' + p.id + ': no Ammani line'); return; }
  const x = mark(a[0], a[1]); if (!x) { err('phrase ' + p.id + ': ' + a[0] + ' does not read as ' + a[1]); return; }
  if (clip(x, null, a[1])) pClips++;
  const note = p.n && !/sh[āa]m[īi]|beirut|leban|syri|damascus/i.test(p.n) ? p.n : undefined;
  phrases.push({ id: p.id, en: p.en, amm: x, msa: p.msa, egy: p.egy, th: p.th, b: p.b, n: note,
    alt: { amm: [], msa: (p.alt && p.alt.msa) || [], egy: (p.alt && p.alt.egy) || [] }, tr: { amm: a[1], msa: p.tr.msa, egy: p.tr.egy } });
});
Object.keys(AMM).forEach(id => { if (!BASE.some(p => p.id === id)) err('phrases-amm.json: ' + id + ' is not a phrase'); });

/* ---- CONVERSATIONS: stretches of the desk's Hear dialogues, the learner speaking for one of the two (src/convos-amm.json) ---- */
const convos = []; let cClips = 0, cLines = 0;
JSON.parse(fs.readFileSync(__dirname + '/src/convos-amm.json', 'utf8')).convos.forEach(d => {
  const u = UNITS.find(x => x.id === d.u), h = u && (u.hear || [])[d.h], id = 'amm-' + d.u + (d.h ? '-' + d.h : ''), lab = 'conversation ' + id + ': ';
  if (!h) { err(lab + 'no hear piece ' + d.h + ' in ' + d.u); return; }
  const ls = h.paras.flat().slice(d.from, d.to + 1), who = [...new Set(ls.map(l => l.s))];
  if (ls.length < 5 || ls.length > 12) err(lab + ls.length + ' lines (5 to 12)');
  if (who.length !== 2 || who.indexOf(d.you) === -1) { err(lab + 'speakers ' + who.join(', ') + ', the learner ' + d.you); return; }
  const other = who.find(s => s !== d.you), lines = ls.map(l => {
    const x = String(l.x).trim(), tr = String(Array.isArray(l.tr) ? l.tr[0] : l.tr).trim(), en = String(l.en || '').trim();
    if (!isAr(x) || !tr || !en || isAr(en)) err(lab + 'a line without its script, Latin or English: ' + x);
    if (!Rd.matches(x, tr)) err(lab + x + ' does not read as ' + tr);
    if (/[–—]/.test(en + tr)) err(lab + 'a dash: ' + en);
    cLines++; if (clip(x, null, tr)) cClips++;
    return { who: l.s === d.you ? 'a' : 'b', en, amm: x, tr: { amm: tr } };
  });
  if (lines.filter(l => l.who === 'a').length < 3) err(lab + 'the learner has fewer than three lines');
  convos.push({ id, en: h.title, th: d.th, b: u.band, you: 'a', roles: { a: 'You (' + (d.as || d.you) + ')', b: other }, lines });
});
if (new Set(convos.map(c => c.id)).size !== convos.length) err('two conversations with one id');
convos.forEach(c => { if (/[–—]/.test(c.en + JSON.stringify(c.roles))) err('conversation ' + c.id + ': a dash in its title or roles'); });

if (MISSING_MODE) {   // the lines to record: no desk clip (the phone's own clips are not looked at)
  const SAY = require('./say.js'), FIX = JSON.parse(fs.readFileSync(__dirname + '/src/say-fix.json', 'utf8'));
  fs.writeSync(1, JSON.stringify(Object.keys(MISS).map(x => ({ x, tr: MISS[x], say: SAY.say(MISS[x], { fix: FIX, x }) }))));   // a pipe is not flushed by process.exit
  process.exit(errs ? 1 : 0);
}

/* ---- the gate: every card asks for the Arabic, nothing shows a dash ---- */
words.forEach(w => { if (!isAr(w.ar) || isAr(w.en)) err('word card does not ask for the Arabic: ' + w.ar + ' = ' + w.en); });
phrases.forEach(p => { if (!isAr(p.amm) || isAr(p.en) || /[–—]/.test(p.en + p.tr.amm)) err('phrase ' + p.id + ': prompt or line'); });
JSON.stringify(CARDS).replace(/[–—]/g, m => { err('a dash in the cards'); return m; });
if (errs) { console.log(errs + ' errors: nothing written'); process.exit(1); }

/* ---- write ---- */
const out = (file, head, globs) => {
  const body = Object.keys(globs).map(g => '  root.' + g + ' = ' + JSON.stringify(globs[g]) + ';').join('\n');
  fs.writeFileSync(R + 'arabiya/' + file, '/* ' + head + ': generated by tools/lev/build-phone.js. Do not edit. */\n(function (root) {\n' + body +
    '\n  if (typeof module !== "undefined" && module.exports) module.exports = { ' + Object.keys(globs).map(g => g + ': root.' + g).join(', ') + ' };\n})(typeof window !== "undefined" ? window : this);\n');
};
fs.writeFileSync(R + 'arabiya/js/lev-read.js', '/* COPY of tools/lev/read.js made by tools/lev/build-phone.js. Edit the original and run it again. */\n' + fs.readFileSync(__dirname + '/read.js', 'utf8'));
out('data/lev-words.js', 'Ṭalāqa Ammani words, from the Levantine desk\'s units and tools/lev/src/lexicon.json', { AR_LEV_WORDS: words, AR_LEV_THEMES: THEMES });
out('data/lev-verbs.js', 'Ṭalāqa Ammani verbs, from tools/lev/course-verbs.js and conj.js', { AR_LEV_VERBS: verbs, AR_LEV_IRREGULAR: IRR });
out('data/lev-phrases.js', 'Ṭalāqa phrases with the Ammani column, from tools/lev/src/phrases-amm.json and tools/ar/src/phrases.json', { AR_LEV_PHRASES: phrases });
out('data/lev-cards.js', 'Ṭalāqa Ammani tense cards', { AR_LEV_CARDS: CARDS });
out('data/lev-convos.js', 'Ṭalāqa Ammani conversations, from the Hear dialogues of the Levantine desk (tools/lev/src/convos-amm.json)', { AR_LEV_CONVOS: convos });
out('data/lev-audio.js', 'Ṭalāqa Ammani clips, from the Levantine desk and tools/lev/build-word-audio.py (bundles at ' + AUDIO_BASE + ')', { AR_LEV_AUDIO: AUDIO });
const nIrr = verbs.filter(v => v.irr).length;
console.log(`words ${words.length} (${nDesk} from the units, ${words.length - nDesk} more from the lexicon, ${skipped} list entries left out); ` +
  `verbs ${verbs.length} (${nIrr} irregular, ${vCells} forms, ${vMiss} without a table); phrases ${phrases.length}; cards ${Object.keys(CARDS).length}; ` +
  `conversations ${convos.length} (${cLines} lines, ${cClips} with a clip); clips ${Object.keys(CLIPS).length - nPhone} of the desk and ${nPhone} of the phone, ` +
  `used ${Object.keys(AUDIO).length} (words ${wClips}, phrases ${pClips}); without audio: words ${words.length - wClips}, phrases ${phrases.length - pClips}, lines in all ${Object.keys(MISS).length}`);
