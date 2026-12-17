'use strict';
/* Runs the look-up of a desk built on desk/core/lite.js (fr nl ru ar ga) without a browser, for tests. make(lang) -> {lang, tokens, chapters} */
const fs = require('fs'), vm = require('vm'), path = require('path'), R = path.resolve(__dirname, '../..') + '/';
const APP = { fr: ['francais', 'fr-text.js'], nl: ['nederlands', 'nl-text.js'], ru: ['russkiy', 'ru-text.js'], ar: ['arabiya', 'ar-text.js'], ga: ['gaeilge', 'ga-text.js'], el: ['ellinika', 'el-text.js'] };
exports.make = function (lang) {
  const W = {}; W.window = W; W.console = console; W.Promise = Promise; W.setTimeout = setTimeout; W.document = { addEventListener() {}, createElement: () => ({}) };
  const ctx = vm.createContext(W), run = f => vm.runInContext(fs.readFileSync(R + f, 'utf8'), ctx, { filename: f });
  let ch = null;
  W.Desk = { script: f => { run(path.normalize('desk/' + lang + '/' + f).split('?')[0]); return Promise.resolve(); }, currentChapter: () => ch, dot: String, search: { load: () => Promise.resolve() }, chapter() {} };
  run('desk/' + lang + '/data/course.js'); run(APP[lang][0] + '/js/' + APP[lang][1]); run('desk/' + lang + '/data/search.js');
  run('desk/core/lite.js');
  ['desk/' + lang + '/data/lookup.js', 'desk/core/hand.js'].forEach(f => { if (fs.existsSync(R + f)) run(f); });
  if (lang === 'ga') ['verb-tables.js', 'dialect.js'].forEach(f => { if (fs.existsSync(R + 'desk/ga/' + f)) run('desk/ga/' + f); });
  run('desk/' + lang + '/lang.js');
  const chapters = fs.readdirSync(R + 'desk/' + lang + '/data/ch').filter(f => /\.js$/.test(f)).sort().map(f => { let c; vm.runInNewContext(fs.readFileSync(R + 'desk/' + lang + '/data/ch/' + f, 'utf8'), { Desk: { chapter(x) { c = x; } } }); return c; });
  return { lang: W.Desk.lang, W, chapters, at(c) { ch = c; } };
};
/* every Spanish-like target string a learner can click: texts, examples, words, sets, dictation, models, scenes */
exports.texts = function (chapters) {
  const out = [];
  chapters.forEach(c => {
    const add = (t) => { if (t && typeof t === 'string') out.push({ t, c }); };
    (c.story || []).concat(c.texts || [], c.hear || []).forEach(s => { (s.paras || []).forEach(p => [].concat(p).forEach(x => add(x && x.x))); (s.lines || []).forEach(x => add(x.x)); });
    (c.back || []).forEach(b => (b.sents || []).forEach(s => add(s.x)));
    (c.dictation || []).concat(c.translate || []).forEach(b => (b.lines || []).forEach(s => add(s.x)));
    (c.writing || []).forEach(w => add(w.model)); (c.scenes || []).forEach(s => (s.turns || []).forEach(t => add(t.npc)));
    (c.talk || []).forEach(t => (t.model || []).forEach(x => add(x.x || x)));
    (c.lessons || []).forEach(l => { (l.words || []).forEach(w => add(w.x)); const bl = a => (a || []).forEach(b => { (b.items || []).forEach(i => i && typeof i === 'object' && add(i.x)); if (b.t === 'tabs') b.tabs.forEach(t => bl(t.blocks)); }); bl(l.blocks); (l.sets || []).forEach(s => (s.items || []).forEach(i => { if (i.x && !/\([a-z][^)]*\)/i.test(i.x)) add(i.x); })); });
  });
  return out;
};
