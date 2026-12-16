'use strict';
// Shared writers for desk chapter data (used by build-es.js and build.js).
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const R = path.resolve(__dirname, '../..') + '/';
/* DESK_OUT: write the desk data under another root (tests and samples), as <root>/desk/<lang>/data */
const OUT = process.env.DESK_OUT ? path.resolve(process.env.DESK_OUT) + '/' : R;

function counts(ch) {
  const n = { story: (ch.story || []).length, texts: (ch.texts || []).length, dictation: (ch.dictation || []).length, translate: (ch.translate || []).length,
    back: (ch.back || []).length, scenes: (ch.scenes || []).length, writing: (ch.writing || []).length, test: (ch.test || []).length };
  ['hear', 'talk'].forEach(k => { if ((ch[k] || []).length) n[k] = ch[k].length; });   // only where a unit has them
  return n;
}
function wordsOf(t) { return (t.paras || []).reduce((n, p) => n + p.reduce((m, s) => m + String(s.x).split(/\s+/).filter(Boolean).length, 0), 0); }

function stepsOf(ch) {
  const out = [], add = (part, list) => (list || []).forEach(i => out.push([part, i.id, i.title || 'Unit test', part === 'lesson' && i.te && i.te !== i.title ? i.te : '']));
  add('lesson', ch.lessons); add('story', ch.story); add('texts', ch.texts); add('hear', ch.hear); add('listen', ch.dictation); add('translate', (ch.translate || []).concat((ch.back || []).map(b => Object.assign({ back: true }, b)))); add('scene', ch.scenes); add('talk', ch.talk); add('write', ch.writing);
  if ((ch.test || []).length) out.push(['test', 'test', 'Unit test', '']);
  return out;
}
function writeAll(lang, name, chapters, extra) {
  const dir = OUT + 'desk/' + lang + '/data/';
  fs.mkdirSync(dir + 'ch', { recursive: true });
  // remove stale chapter files
  fs.readdirSync(dir + 'ch').forEach(f => { if (/\.js$/.test(f)) fs.unlinkSync(dir + 'ch/' + f); });
  const h = crypto.createHash('sha1');
  const sizes = {};
  chapters.forEach(ch => {
    const src = 'Desk.chapter(' + JSON.stringify(ch) + ');\n';
    fs.writeFileSync(dir + 'ch/' + ch.id + '.js', src);
    h.update(src); sizes[ch.id] = Buffer.byteLength(src);
  });
  let audio = [];
  try { audio = fs.readdirSync(dir + 'audio').filter(f => /\.js$/.test(f)).map(f => f.replace(/\.js$/, '')); } catch (e) { /* none */ }
  const storyIndex = [], textIndex = [];
  chapters.forEach(ch => {
    (ch.story || []).forEach(t => storyIndex.push({ id: t.id, title: t.title, w: wordsOf(t), ch: ch.id }));
    (ch.texts || []).forEach(t => textIndex.push({ id: t.id, title: t.title, w: wordsOf(t), ch: ch.id }));
  });
  const course = Object.assign({ lang: lang, name: name,
    chapters: chapters.map(ch => Object.assign({ id: ch.id, band: ch.band, n: ch.n, title: ch.title, goal: ch.goal,
      lessons: (ch.lessons || []).map(l => Object.assign({ id: l.id, title: l.title }, l.te ? { te: l.te } : {})), counts: counts(ch), steps: ch.library ? [] : stepsOf(ch),
      storyIndex: (ch.story || []).map(t => ({ id: t.id, title: t.title, w: wordsOf(t) })), textIndex: (ch.texts || []).map(t => ({ id: t.id, title: t.title, w: wordsOf(t) })) },
      ch.optional ? { optional: true } : {}, ch.bridge ? { bridge: true } : {}, ch.library ? { library: true } : {})),
    v: h.digest('hex').slice(0, 8), audio: audio }, extra && extra.course || {});
  let src = 'window.DESK_COURSE = ' + JSON.stringify(course) + ';\n';
  if (extra && extra.aliases) src += 'window.DESK_ALIASES = ' + JSON.stringify(extra.aliases) + ';\n';
  fs.writeFileSync(dir + 'course.js', src);
  sizes['course.js'] = Buffer.byteLength(src);
  return sizes;
}
module.exports = { R, counts, wordsOf, writeAll };
