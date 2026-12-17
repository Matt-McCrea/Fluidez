/* node tools/desk/build-packs.js <lang>: the phone practice packs from desk chapter data. es -> data/packs.js, others -> <app>/data/packs.js
 * A lesson gives at most 12 questions, so that a phone can keep up with the desk. First what the lesson teaches: its typed
 * sentences and gaps, one from each set in turn (the last set first), spread over each set, then choices, then longer lines;
 * then at most four of its words (v: 1), first those the app's own lists do not have and its sentences do not hold.
 * Written mixed: a sentence, a word, two sentences, a word. A question an earlier lesson already gives (the same word, the
 * same line) is left out, so one question is one card; d on the question that stays holds the key it had here before.
 * i on a question and w on a lesson are the app's ids of words it does have: shared/hoy.js sends them to the Words game. */
'use strict';
const fs = require('fs'), vm = require('vm'), path = require('path'), R = path.resolve(__dirname, '../..') + '/';
const lang = process.argv[2], APP = { es: 'data', fr: 'francais/data', nl: 'nederlands/data', ru: 'russkiy/data', ar: 'arabiya/data', lev: 'arabiya/data', ga: 'gaeilge/data', el: 'ellinika/data' }[lang];
const OUTF = lang === 'lev' ? 'packs-lev.js' : 'packs.js';   // the Levantine packs sit beside the Standard ones in the Ṭalāqa app
const PVAR = lang === 'lev' ? 'PRACTICE_PACKS_LEV' : 'PRACTICE_PACKS';   // and have a global of their own, so the two never take each other's place (shared/hoy.js packsVar)
let expand = x => [x];
if (lang === 'es') { const c = { console }; c.window = c; c.self = c; c.globalThis = c; vm.createContext(c); vm.runInContext(fs.readFileSync(R + 'js/lib.bundle.js', 'utf8'), c); const L = c.LIB || vm.runInContext('LIB', c); expand = x => { try { const l = L.match.expandAccept(x); return l && l.length ? l.slice(0, 12) : [x]; } catch (e) { return [x]; } }; }
const OUT = process.env.DESK_OUT ? path.resolve(process.env.DESK_OUT) + '/' : R;   // DESK_OUT: read the desk data and write the packs under another root (tests)
const dir = OUT + 'desk/' + lang + '/data/', cs = { window: {} }; vm.runInNewContext(fs.readFileSync(dir + 'course.js', 'utf8'), cs);
const course = cs.window.DESK_COURSE, wc = s => String(s).trim().split(/\s+/).length;
const out = []; let n = 0, thin = [], dropped = [];
/* a noun's tail of gender and forms is not part of the answer: "leaba (f), leapacha", "стол, на столе́" */
const clean = s => String(s).replace(/\s*\((m|f|n|pl)\)(,.*)?$/, '').replace(/[.…]+$/, '').trim();
const firstForm = x => (lang === 'ru' || lang === 'nl') && /^[^\s,]+( [^\s,]+)?, [^,]+(, [^,]+)?$/.test(x) ? x.split(',')[0] : x;
/* "un voisin / une voisine", "pocos / pocas": two forms of one word for one English word; either is right */
const pairOf = w => { const p = String(w.x).replace(/[.…]+$/, '').split(' / '), b = p.map(x => bare(x)); return p.length === 2 && !/\//.test(String(w.en).replace(/\([^)]*\)/g, '')) && p.every(x => wc(x) <= 3 && !/[()+:…]/.test(x)) && b[0].slice(0, 3) === b[1].slice(0, 3) && b[0].length > 2 ? p : null; };
/* the app's own lists: the bare text of a word or phrase -> its id in the games */
const bare = t => String(t || '').normalize('NFC').toLowerCase().replace(/[\u0300\u0301]/g, '').normalize('NFC').replace(/\s*\([^)]*\)/g, '').replace(/[.…!?¿¡]/g, '').replace(/^(el|la|los|las|un|una|le|les|l'|une|de|het|een|an|na)\s+/, '').replace(/^l'/, '').trim();
const KNOWN = {};
(() => {
  const c = {}; c.window = c; c.self = c; c.globalThis = c; vm.createContext(c);
  const run = p => { if (fs.existsSync(R + p)) vm.runInContext(fs.readFileSync(R + p, 'utf8'), c); };
  const add = (t, id) => { const b = bare(t); if (b && !KNOWN[b]) KNOWN[b] = id; };
  if (lang === 'es') {
    run('data/word-rank.js'); run('data/phrases.js');
    (c.WORD_RANK.verbs || []).concat(c.WORD_RANK.words || []).forEach(e => { if (e && e.es && e.en && !e.g && !e.sp) add(e.es, 'v:' + String(e.es).trim() + ':meaning'); });
    (c.PHRASES || []).forEach(p => add(p.es, 'p:' + p.es));
  } else if (lang === 'lev') {
    /* the Ammani track's own words (tools/lev/build-phone.js): their ids carry the track, w:lev:<word> */
    run('arabiya/data/lev-words.js');
    (c.AR_LEV_WORDS || []).forEach(w => { if (w && w.ar && w.en) add(w.ar, 'w:lev:' + String(w.ar).trim()); });
  } else {
    run(APP + '/words.js'); run(APP + '/phrases.js');
    const U = lang.toUpperCase();
    (c[U + '_WORDS'] || []).forEach(w => { if (w && w[lang] && w.en) add(w[lang], 'w:' + String(w[lang]).trim()); });
    if (lang !== 'ru' && lang !== 'ar') (c[U + '_PHRASES'] || []).forEach(p => { if (p && p[lang]) add(p[lang], 'p:' + p[lang]); });
  }
})();
/* A choice goes to the phone only when its answers are in the language: a review never asks for English.
 * Told by the words of the options: those only English sentences use against those only the course's own sentences use. */
const toks = t => (String(t).normalize('NFC').toLowerCase().match(/[\p{L}\p{M}']+/gu) || []).filter(x => x.length > 1 || /[aeiouy]/.test(x));
const LEX = { en: new Map(), x: new Map(), ne: 0, nx: 0 }, marks = /[áéíóúñ¿¡àèùçâêîôûëïœ]/i, count = (m, t) => toks(t).forEach(w => m.set(w, (m.get(w) || 0) + 1));
const foreignScript = lang === 'ru' ? /[а-яё]/i : lang === 'ar' || lang === 'lev' ? /[\u0621-\u064a]/ : lang === 'el' ? /[α-ωάέήίόύώϊϋΐΰ]/i : null;
function inLanguage(q, opts) {
  if (foreignScript) return opts.every(o => foreignScript.test(o));
  if (/what does .{0,30}(say|mean)|what is this in english|in english\?|which sound|how do you (say|read|pronounce) the|nearest to|is said|sounds? like/i.test(q.split('\n')[0]) && !opts.some(o => marks.test(o))) return false;
  let e = 0, x = 0;
  toks(opts.join(' ')).forEach(w => { const a = (LEX.en.get(w) || 0) / LEX.ne, b = (LEX.x.get(w) || 0) / LEX.nx; if (a > b * 3) e += 1; else if (b > a * 3) x += 1; });
  if (/___/.test(q)) return e - x < 2;
  if (x !== e) return x > e;
  return marks.test(opts.join(' '));          // no evidence: a letter English does not have
}
const CH = course.chapters.filter(c => !c.library).map(c => { let ch; vm.runInNewContext(fs.readFileSync(dir + 'ch/' + c.id + '.js', 'utf8'), { Desk: { chapter(x) { ch = x; } } }); return [c, ch]; });
CH.forEach(([, ch]) => ch.lessons.forEach(l => {
  (l.words || []).forEach(w => { count(LEX.x, w.x); count(LEX.en, w.en); });
  (l.sets || []).forEach(s => s.items.forEach(i => { if (i.en && i.x) { count(LEX.x, i.x); count(LEX.en, i.en); } if (s.kind === 'type' && i.x) (i.alts || []).forEach(a => count(LEX.x, a));  if (s.kind === 'gap' && i.q) { count(LEX.x, String(i.q).split('\n')[0].replace(/\([^)]*\)/g, '')); count(LEX.x, i.x); } if (i.intro) count(LEX.en, i.intro); }));
  count(LEX.en, l.canDo || ''); count(LEX.en, l.title || '');
}));
LEX.en.forEach(v => { LEX.ne += v; }); LEX.x.forEach(v => { LEX.nx += v; });
/* ---- choosing a lesson's twelve ---------------------------------------------------------------------------------- */
const MAX = 12, WORDS = 4;
let nDup = 0, nWords = 0;
/* how a question is kept on the phone (shared/hoy.js itemKey), and the keys of the packs now live: a question that leaves
 * a lesson because an earlier lesson has it keeps the learner's record by its old key, in d on the question that stays */
const hashK = t => { let h = 5381; t = String(t); for (let i = 0; i < t.length; i++) h = ((h << 5) + h + t.charCodeAt(i)) | 0; return (h >>> 0).toString(36); };
const keyOf = (lid, it) => lid + '|' + hashK((it.q || '') + '|' + (it.x != null ? it.x : it.a));
const OLD = new Set(), OLD_D = {};
(() => {
  let t = '';
  try { t = require('child_process').execFileSync('git', ['show', 'HEAD:' + APP + '/' + OUTF], { cwd: R, encoding: 'utf8', maxBuffer: 1 << 27, stdio: ['ignore', 'pipe', 'ignore'] }); } catch (e) { return; }
  const c = { window: {} }; try { vm.runInNewContext(t, c); } catch (e) { return; }
  ((c.window[PVAR] || {}).chapters || []).forEach(ch => ch.lessons.forEach(l => l.items.forEach(it => { const k = keyOf(l.id, it); OLD.add(k); if (it.d) OLD_D[k] = (OLD_D[k] || []).concat(it.d); })));
})();
/* the line a question shows once answered, for comparing: no marks, stress, hints in brackets or case */
const norm = t => String(t || '').normalize('NFC').toLowerCase().replace(/[̀́]/g, '').normalize('NFC').replace(/\([^)]*\)/g, ' ').replace(/[.,;:!?¿¡…"“”«»؟،]/g, ' ').replace(/\s+/g, ' ').trim();
const filled = o => { const l0 = String(o.q).split('\n')[0]; return o.k === 'gap' ? l0.replace('___', o.x) : o.k === 'choose' ? (/___/.test(l0) ? l0.replace('___', o.a) : o.q + ' = ' + o.a) : o.x; };
const gkey = o => o.v || (o.k === 'type' && wc(norm(o.x)) <= 3 && !/:/.test(o.q)) ? 'W:' + bare(o.x) : 'S:' + norm(filled(o));
const GLOBAL = new Map();
/* lev: the Latin of every line the desk gives one for, for the lines a question shows (Hoy's tr option) */
const TRM = {};
/* a typed line of one word: a word, not the lesson's point ("¿Me ayudas?" is a line, though the word list has it too) */
const wordy = i => !/:/.test(i.en) && wc(norm(i.x)) === 1;
/* a gap for an older word, cued in English: "Cheannódh sí an teach dá mbeadh ___ aici. (deposit)", why "Deposit: éarlais." */
const wordGap = i => { const h = /\(([^()]+)\)\s*$/.exec(String(i.q)); return !!(h && i.why && String(i.why).toLowerCase().indexOf(h[1].toLowerCase().trim() + ':') === 0); };
/* a set's questions in an order spread over it: first, middle, quarters, ... */
const spread = a => { const o = [], n = a.length; for (let d = 1; o.length < n && d <= 64; d *= 2) for (let k = 0; k < d; k++) { const i = Math.floor(n * (2 * k + 1) / (2 * d)) - (d === 1 ? Math.floor(n / 2) : 0); if (i >= 0 && i < n && o.indexOf(i) < 0) o.push(i); } for (let i = 0; i < n; i++) if (o.indexOf(i) < 0) o.push(i); return o.map(i => a[i]); };
CH.forEach(([c, ch]) => {
  out.push({ id: c.id, band: c.band, n: c.n, title: c.title, lessons: ch.lessons.map(l => {
    const items = [], ids = [], words = [], sets = [], mine = new Set();
    /* the questions the lesson can give: its sentences by set, and its words */
    (l.sets || []).forEach(s => {
      if (lang === 'lev') s.items.forEach(i => { const t = (x, y) => { if (x && y && typeof y === 'string') TRM[x] = y; }; t(i.x, i.tr); (i.alts || []).forEach((a, k) => t(a, (i.altsTr || [])[k])); (i.options || []).forEach((o, k) => t(o, (i.optionsTr || [])[k])); });
      const c = [], late = /back again/i.test(s.title || '');
      s.items.forEach(i => {
        if (/(^|\s)Copy:/.test(i.en || '')) return;   /* a line to copy shows its answer in the question: not a phone card */
        if (s.kind === 'type' && i.en && wc(i.x) <= 9 && !/___/.test(i.x)) { const all = [...new Set(expand(i.x).concat(...(i.alts || []).map(expand)))]; const o = { k: 'type', q: i.en, x: all[0] }; if (all.length > 1) o.alts = all.slice(1, 14); if (i.why) o.w = i.why; if (wordy(i)) words.push([3, o]); else c.push([wc(i.x) <= 6 ? 1 : 2, o]); }
        if (s.kind === 'gap' && wc(i.x) <= 4 && wc(i.q) <= 16) { const o = { k: 'gap', q: i.q + (i.en ? '\n' + i.en : ''), x: i.x }; if (i.alts && i.alts.length) o.alts = [].concat(...i.alts.map(expand)); if (i.why) o.w = i.why; if (wordGap(i)) words.push([4, o]); else c.push([wc(i.x) <= 3 && wc(i.q) <= 14 ? 1 : 2, o]); }
        if (s.kind === 'choose' && i.options.length <= 4 && i.options.every(x => String(x).length <= 44) && wc(i.q + ' ' + (i.x || '')) <= 26) { if (!inLanguage(i.q + (i.x ? '\n' + i.x : ''), i.options)) { dropped.push(l.id + ': ' + i.q + ' => ' + i.options[i.answer]); return; } const o = { k: 'choose', q: i.q + (i.x ? '\n' + i.x : ''), a: i.options[i.answer], o: i.options }; if (i.why) o.w = i.why; c.push([2, o]); }
        /* a sentence put in order or put right, asked as the sentence: only when the lesson has too few others */
        if ((s.kind === 'order' || s.kind === 'fix') && i.en && i.x && wc(i.x) <= 9) { const all = [...new Set(expand(i.x).concat(...(i.alts || []).map(expand)))]; const o = { k: 'type', q: i.en, x: all[0] }; if (all.length > 1) o.alts = all.slice(1, 14); if (i.why) o.w = i.why; c.push([3, o]); }
      });
      if (c.length) sets.push(spread(c).map(([t, o]) => ({ t: late ? 3 : t, o })).sort((x, y) => x.t - y.t));
    });
    const lw = [];
    (l.words || []).forEach(w => { const two = pairOf(w), x = two ? two[0] : firstForm(clean(w.x)); const id = KNOWN[bare(x)]; if (id && ids.indexOf(id) < 0) ids.push(id); if (!x || wc(x) > 5 || /[\/+()…\[\]]|subjuntivo|infinitivo/.test(x)) return; const o = { k: 'type', q: w.en, x }; if (two) o.alts = [two[1]]; if (id) o.i = id; lw.push([id ? 2 : 1, o]); });
    const wc0 = spread(lw).concat(spread(words)).sort((x, y) => x[0] - y[0]).map(x => x[1]);
    /* a question already given to an earlier lesson is one card: it stays there, and the learner's record of it here goes with it */
    const fresh = o => { const g = gkey(o), lk = norm(filled(o)); if (mine.has(lk)) return false; if (GLOBAL.has(g)) { const kept = GLOBAL.get(g), k = keyOf(l.id, o); if (OLD.has(k) && kept !== o) { kept.d = kept.d || []; if (kept.d.indexOf(k) < 0) kept.d.push(k); } nDup++; return false; } return true; };
    const keep = o => { mine.add(norm(filled(o))); GLOBAL.set(gkey(o), o); const k = keyOf(l.id, o); if (OLD_D[k]) o.d = [...new Set(OLD_D[k].concat(o.d || []))]; };
    const nW = Math.min(WORDS, wc0.filter(o => !GLOBAL.has(gkey(o))).length), sMax = MAX - nW, S = [];
    /* the lesson's point first: one from each set in turn, the last set first, typed sentences and gaps before choices, then longer ones */
    const order = sets.slice().reverse();
    [1, 2, 3].forEach(T => { let moved = true; while (moved && S.length < sMax) { moved = false; order.forEach(c => { if (S.length >= sMax) return; while (c.length && c[0].t <= T) { const o = c.shift().o; if (fresh(o)) { keep(o); S.push(o); moved = true; break; } } }); } });
    /* then at most four words: first those nowhere else on the phone and in none of the lesson's sentences */
    const inS = o => { const a = ' ' + norm(o.x) + ' '; return S.some(z => (' ' + norm(filled(z)) + ' ').indexOf(a) >= 0); };
    const Wd = [];
    [false, true].forEach(late => wc0.forEach(o => { if (Wd.length < WORDS && Wd.indexOf(o) < 0 && inS(o) === late && fresh(o)) { keep(o); o.v = 1; Wd.push(o); } }));
    /* mixed: a sentence, a word, two sentences, a word, ... */
    const slot = [1, 4, 7, 9];
    while (S.length || Wd.length) items.push((slot.indexOf(items.length) >= 0 && Wd.length) || !S.length ? Wd.shift() : S.shift());
    nWords += Wd.length + items.filter(o => o.v).length;
    if (items.length < 6) thin.push(l.id + ':' + items.length); n += items.length;
    const les = { id: l.id, title: l.title, items }; if (ids.length) les.w = ids; return les;
  }) });
});
const pk = { lang, chapters: out };
if (lang === 'lev') { const tr = {}; out.forEach(c => c.lessons.forEach(l => l.items.forEach(it => [it.x, it.a].concat(it.alts || [], it.o || []).forEach(x => { if (x && TRM[x]) tr[x] = TRM[x]; })))); pk.tr = tr; }
const src = '/* GENERATED by tools/desk/build-packs.js. Do not edit. */\nwindow.' + PVAR + '=' + JSON.stringify(pk) + ';\n';
fs.mkdirSync(OUT + APP, { recursive: true }); fs.writeFileSync(OUT + APP + '/' + OUTF, src);
console.log(lang, out.length, 'chapters', n, 'items', nWords, 'words', nDup, 'repeats left out', Math.round(src.length / 1024) + 'KB', 'thin', thin.length, thin.slice(0, 6).join(' '), 'choices not in the language', dropped.length);
if (process.env.SHOW) console.log(dropped.join('\n'));
