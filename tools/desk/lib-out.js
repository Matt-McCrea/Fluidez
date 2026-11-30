'use strict';
// Shared writers for desk chapter data (used by build-es.js and build.js).
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const R = path.resolve(__dirname, '../..') + '/';

function counts(ch) {
  return { story: (ch.story || []).length, texts: (ch.texts || []).length, dictation: (ch.dictation || []).length, translate: (ch.translate || []).length,
    back: (ch.back || []).length, scenes: (ch.scenes || []).length, writing: (ch.writing || []).length, test: (ch.test || []).length };
}
function wordsOf(t) { return (t.paras || []).reduce((n, p) => n + p.reduce((m, s) => m + String(s.x).split(/\s+/).filter(Boolean).length, 0), 0); }

function writeAll(lang, name, chapters, extra) {
  const dir = R + 'desk/' + lang + '/data/';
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
      lessons: (ch.lessons || []).map(l => ({ id: l.id, title: l.title })), counts: counts(ch),
      storyIndex: (ch.story || []).map(t => ({ id: t.id, title: t.title, w: wordsOf(t) })), textIndex: (ch.texts || []).map(t => ({ id: t.id, title: t.title, w: wordsOf(t) })) },
      ch.optional ? { optional: true } : {}, ch.library ? { library: true } : {})),
    v: h.digest('hex').slice(0, 8), audio: audio }, extra && extra.course || {});
  let src = 'window.DESK_COURSE = ' + JSON.stringify(course) + ';\n';
  if (extra && extra.aliases) src += 'window.DESK_ALIASES = ' + JSON.stringify(extra.aliases) + ';\n';
  fs.writeFileSync(dir + 'course.js', src);
  sizes['course.js'] = Buffer.byteLength(src);
  return sizes;
}
module.exports = { R, counts, wordsOf, writeAll };
