/* The Ammani track of the phone app (docs/levantine/PLAN.md, The phone app's role): a new learner gets Ammani, a learner with
 * Standard progress keeps Standard; the Ammani data takes the games' place; every card asks for the Arabic; answers are taken in
 * either script by the desk's rules; the tense cards end with irregular-verb tabs; the stores of the two tracks never mix. */
const fs = require('fs'), path = require('path'), vm = require('vm');
module.exports = ({ eq, ROOT }) => {
  const R = ROOT || path.resolve(__dirname, '../../..'), AD = path.join(R, 'arabiya');
  const sw = fs.readFileSync(path.join(AD, 'sw.js'), 'utf8');
  const list = (sw.match(/var ASSETS = \[([\s\S]*?)\];/) || [, ''])[1].match(/'[^']+\.js'/g).map(s => s.slice(1, -1).replace(/^\.\//, ''));
  const upto = list.indexOf('js/ar-items.js');
  eq(upto > 0 && ['js/lev-read.js', 'js/lev-check.js', 'js/ar-track.js', 'data/lev-words.js'].every(f => list.indexOf(f) !== -1 && list.indexOf(f) < upto), true, 'the Ammani files load before the items');
  const want = ['js/ar-text.js', 'js/ar-core.js', 'js/srs.js'].concat(list.slice(0, upto + 1).filter(f => /lev-|ar-track/.test(f)), ['js/ar-items.js']);
  function boot(store) {
    const ctx = { console, Math, JSON, Date, Object, Array, String, Number, RegExp, Error, Promise, setTimeout, clearTimeout,
      localStorage: { getItem: k => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); }, removeItem: k => { delete store[k]; } },
      location: { reload() { ctx.__reloaded = true; }, hash: '', search: '' } };
    ctx.window = ctx; vm.createContext(ctx);
    // the Standard data first, as the page has it, so the swap can be seen
    ['data/words.js', 'data/phrases.js', 'data/verbs.js', 'data/irregular.js', 'data/cards.js', 'data/gaps-afal.js', 'data/audio.js'].forEach(f => vm.runInContext(fs.readFileSync(path.join(AD, f), 'utf8'), ctx, { filename: f }));
    want.forEach(f => vm.runInContext(fs.readFileSync(path.join(AD, f), 'utf8'), ctx, { filename: f }));
    return ctx;
  }
  // Ammani first for everyone (Matthew, 15 Dec): Standard progress alone does not keep Standard
  const s0 = { 'talaqa.srs': JSON.stringify({ 'w:كِتَاب': { n: 1 } }) }, W0 = boot(s0);
  eq(W0.ARTrack.track(), 'lev', 'Standard progress still opens on Ammani');
  eq(JSON.parse(s0['talaqa.prefs']).track, 'lev', 'the choice is kept');
  eq(s0['talaqa.srs'], JSON.stringify({ 'w:كِتَاب': { n: 1 } }), 'Standard progress is untouched');
  // a learner who picked Standard keeps Standard, and its data
  const s1 = { 'talaqa.srs': JSON.stringify({ 'w:كِتَاب': { n: 1 } }), 'talaqa.prefs': JSON.stringify({ track: 'msa' }) }, W1 = boot(s1);
  eq(W1.ARTrack.track(), 'msa', 'a learner who picked Standard keeps it');
  eq(W1.AR_WORDS === W1.AR_LEV_WORDS, false, 'the Standard track keeps its words');
  eq(W1.ARTrack.key('talaqa.profile'), 'talaqa.profile', 'the Standard track keeps its keys');
  // someone new gets Ammani
  const s2 = {}, W = boot(s2), I = W.ARItems, C = W.LevCheck;
  eq(W.ARTrack.track(), 'lev', 'a new learner gets the Ammani track');
  eq(W.ARTrack.key('talaqa.profile'), 'talaqa.lev.profile', 'the Ammani track has its own profile');
  eq(W.AR_WORDS === W.AR_LEV_WORDS && W.AR_VERBS === W.AR_LEV_VERBS && W.AR_PHRASES === W.AR_LEV_PHRASES, true, 'the Ammani data takes the games\' place');
  eq(I.LEV, true, 'the items know the track');
  eq(W.AR_LEV_WORDS.length > 2500 && W.AR_LEV_VERBS.length > 400 && W.AR_LEV_PHRASES.length > 300, true, 'enough Ammani words, verbs and phrases');
  eq(W.AR_LEV_WORDS.filter(e => !e.tr || /[šḡḵṯ]/.test(e.tr + (e.plTr || '') + (e.prTr || ''))).length, 0, 'every word has its Latin, in the course\'s letters');
  eq(W.AR_LEV_PHRASES.filter(p => !p.amm || !p.tr || !p.tr.amm || !p.msa).length, 0, 'every phrase has Ammani with its Latin, and Fuṣḥā (Maṣrī is empty where it is the same)');
  // the words the desk teaches come first
  eq(W.AR_LEV_WORDS[0].th, 'a1-01', 'the first words are unit 1\'s');
  // every card asks for the Arabic, and the ids carry the track
  const rng = (() => { let x = 7; return () => (x = (x * 16807) % 2147483647) / 2147483647; })();
  const ar = /[ؠ-ي]/;
  let asked = 0, wrongWay = [];
  ['kalimat', 'afal', 'ibarat', 'imir'].forEach(k => { for (let i = 0; i < 40; i++) { const it = I.next(k, 1 + (i % 3), rng, {}); if (!it) continue; asked++;
    const ans = it.answer || (it.accept || [])[0] || '';
    if (!ar.test(ans)) wrongWay.push(k + ': ' + ans);
    if (it.id && /^[wp]:/.test(it.id) && !/^[wp]:lev:/.test(it.id)) wrongWay.push(k + ' id ' + it.id); } });
  eq(asked > 100, true, 'the games deal cards (' + asked + ')');
  eq(wrongWay.slice(0, 4).join('; '), '', 'every card asks for the Arabic, with the track in its id');
  // typed answers in either script
  const w = W.AR_LEV_WORDS.find(e => e.tr === 'marḥaba');
  eq(C.grade('marhaba', { x: w.ar, tr: [w.tr] }).ok, true, 'plain Latin is taken');
  eq(C.grade('مرحبا', { x: w.ar, tr: [w.tr] }).ok, true, 'script without marks is taken');
  eq(C.grade('ahlan', { x: w.ar, tr: [w.tr] }).ok, false, 'another word is not');
  const v = W.AR_LEV_VERBS.find(x => x.tr === 'shirib') || W.AR_LEV_VERBS[0];
  const pres = v.f.pres[0];
  eq(C.grade(pres[1].replace(/[ʔʕ]/g, '').normalize('NFD').replace(/[̀-ͯ]/g, ''), { x: pres[0], tr: [pres[1]] }).ok, true, 'a verb form in plain Latin is taken (' + pres[1] + ')');
  const q = W.AR_LEV_WORDS.find(e => /ʔ/.test(e.tr) && /ق/.test(e.ar));
  if (q) { const r = C.grade(q.tr.replace(/ʔ/g, 'g'), { x: q.ar, tr: [q.tr] }); eq(r.ok && /g here/.test(r.note), true, 'ق said g is right, with a note: ' + q.tr); }
  // the tense cards end with irregular-verb tabs
  const cards = Object.keys(W.AR_LEV_CARDS);
  eq(cards.length, 4, 'four Ammani tense cards');
  eq(cards.filter(k => !(W.AR_LEV_CARDS[k].irr || W.AR_LEV_CARDS[k].tabs || []).length).join(), '', 'every tense card ends with irregular-verb tabs');
  // Today's packs: their own global and the Latin of their lines
  const pk = fs.readFileSync(path.join(AD, 'data/packs-lev.js'), 'utf8');
  eq(/^\/\*[^]*?\*\/\nwindow\.PRACTICE_PACKS_LEV=/.test(pk) && /"tr":\{/.test(pk), true, 'the Levantine packs have their own global and the Latin of their lines');
  // no dashes in what the learner reads
  const learner = ['js/ar-track.js', 'js/lev-check.js'].map(f => fs.readFileSync(path.join(AD, f), 'utf8').match(/'[^'\n]{12,}'/g) || []).flat().filter(s => / [-–—] /.test(s));
  eq(learner.join(' | '), '', 'no dashes in the Ammani track\'s text');
  return asked + ' Ammani cards dealt';
};
