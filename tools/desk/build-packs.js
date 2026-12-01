/* node tools/desk/build-packs.js <lang>: the phone practice packs from desk chapter data. es -> data/packs.js, others -> <app>/data/packs.js
 * A lesson gives at most 12 questions, so that a phone can keep up with the desk: first the lesson's words that the app's own
 * word and phrase lists do not have (they are nowhere else on the phone), then its sentences, then its other words.
 * i on a question and w on a lesson are the app's ids of words it does have: shared/hoy.js sends them to the Words game. */
'use strict';
const fs = require('fs'), vm = require('vm'), path = require('path'), R = path.resolve(__dirname, '../..') + '/';
const lang = process.argv[2], APP = { es: 'data', fr: 'francais/data', nl: 'nederlands/data', ru: 'russkiy/data', ar: 'arabiya/data', ga: 'gaeilge/data' }[lang];
let expand = x => [x];
if (lang === 'es') { const c = { console }; c.window = c; c.self = c; c.globalThis = c; vm.createContext(c); vm.runInContext(fs.readFileSync(R + 'js/lib.bundle.js', 'utf8'), c); const L = c.LIB || vm.runInContext('LIB', c); expand = x => { try { const l = L.match.expandAccept(x); return l && l.length ? l.slice(0, 12) : [x]; } catch (e) { return [x]; } }; }
const dir = R + 'desk/' + lang + '/data/', cs = { window: {} }; vm.runInNewContext(fs.readFileSync(dir + 'course.js', 'utf8'), cs);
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
const foreignScript = lang === 'ru' ? /[а-яё]/i : lang === 'ar' ? /[\u0621-\u064a]/ : null;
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
CH.forEach(([c, ch]) => {
  out.push({ id: c.id, band: c.band, n: c.n, title: c.title, lessons: ch.lessons.map(l => {
    const items = [], seen = new Set();
    const put = it => { const k = it.k + '|' + (it.x || it.a) + '|' + it.q; if (seen.has(k)) return; seen.add(k); items.push(it); };
    const by = { only: [], type: [], gap: [], choose: [], word: [] };
    (l.sets || []).forEach(s => s.items.forEach(i => {   // kinds not named here (order, match, personal, fix) stay on the desk
      if (s.kind === 'type' && i.en && wc(i.x) <= 6 && !/___/.test(i.x)) { const all = [...new Set(expand(i.x).concat(...(i.alts || []).map(expand)))]; const o = { k: 'type', q: i.en, x: all[0] }; if (all.length > 1) o.alts = all.slice(1, 14); if (i.why) o.w = i.why; by.type.push(o); }
      if (s.kind === 'gap' && wc(i.x) <= 3 && wc(i.q) <= 14) { const o = { k: 'gap', q: i.q + (i.en ? '\n' + i.en : ''), x: i.x }; if (i.alts && i.alts.length) o.alts = [].concat(...i.alts.map(expand)); if (i.why) o.w = i.why; by.gap.push(o); }
      if (s.kind === 'choose' && i.options.length <= 4 && i.options.every(x => String(x).length <= 44) && wc(i.q + ' ' + (i.x || '')) <= 26) { if (!inLanguage(i.q + (i.x ? '\n' + i.x : ''), i.options)) { dropped.push(l.id + ': ' + i.q + ' => ' + i.options[i.answer]); return; } const o = { k: 'choose', q: i.q + (i.x ? '\n' + i.x : ''), a: i.options[i.answer], o: i.options }; if (i.why) o.w = i.why; by.choose.push(o); }
    }));
    const ids = [];
    (l.words || []).forEach(w => { const two = pairOf(w), x = two ? two[0] : firstForm(clean(w.x)); const id = KNOWN[bare(x)]; if (id && ids.indexOf(id) < 0) ids.push(id); if (!x || wc(x) > 5 || /[\/+()…\[\]]|subjuntivo|infinitivo/.test(x)) return; const o = { k: 'type', q: w.en, x }; if (two) o.alts = [two[1]]; if (id) o.i = id; (id ? by.word : by.only).push(o); });
    const MAX = 12, take = (k, m) => { while (m-- > 0 && by[k].length && items.length < MAX) put(by[k].shift()); };
    take('only', 8); take('gap', 3); take('type', 3); take('choose', 2);      // never words alone: at least the four sentences that 8 leave room for
    ['only', 'word', 'type', 'gap', 'choose'].forEach(k => take(k, MAX));
    if (items.length < 6) thin.push(l.id + ':' + items.length); n += items.length;
    const les = { id: l.id, title: l.title, items }; if (ids.length) les.w = ids; return les;
  }) });
});
const src = '/* GENERATED by tools/desk/build-packs.js. Do not edit. */\nwindow.PRACTICE_PACKS=' + JSON.stringify({ lang, chapters: out }) + ';\n';
fs.writeFileSync(R + APP + '/packs.js', src);
console.log(lang, out.length, 'chapters', n, 'items', Math.round(src.length / 1024) + 'KB', 'thin', thin.length, thin.slice(0, 6).join(' '), 'choices not in the language', dropped.length);
if (process.env.SHOW) console.log(dropped.join('\n'));
