'use strict';
// Shared writers for desk chapter data (used by build-es.js and build.js).
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const R = path.resolve(__dirname, '../..') + '/';

function counts(ch) {
  return { story: (ch.story || []).length, texts: (ch.texts || []).length, dictation: (ch.dictation || []).length, translate: (ch.translate || []).length,
    back: (ch.back || []).length, scenes: (ch.scenes || []).length, writing: (ch.writing || []).length, test: (ch.test || []).length };
}
function wordsOf(t) { return (t.paras || []).reduce((n, p) => n + p.reduce((m, s) => m + String(s.x).split(/\s+/).filter(Boolean).length, 0), 0); }

const WPM = { A1: 55, A2: 70, B1: 95, B2: 115, C1: 135 };
const strip = h => String(h || '').replace(/<[^>]+>/g, ' ');
const wcount = x => strip(x).split(/\s+/).filter(Boolean).length;
function blockWords(bs) { return (bs || []).reduce((n, b) => n + wcount(b.html) + wcount(b.text) + (b.rows || []).reduce((m, r) => m + wcount(r.join(' ')), 0) * 0.6 + (b.items || []).reduce((m, i) => m + (typeof i === 'string' ? wcount(i) : wcount(i.x) + wcount(i.en)), 0) * 0.8 + (b.tabs || []).slice(0, 1).reduce((m, t) => m + blockWords(t.blocks), 0), 0); }
function minsOf(part, it, band) {
  const five = m => Math.max(5, Math.round(m / 5) * 5), w = WPM[band] || 90;
  switch (part) {
    case 'lesson': return five((wcount(it.intro) + blockWords(it.blocks)) / 130 + (it.words || []).length * 0.12 + (it.sets || []).reduce((n, s) => n + s.items.length * (s.kind === 'choose' ? 0.3 : s.kind === 'personal' ? 2 : 0.6), 0));
    case 'story': case 'texts': return Math.max(3, Math.round(wordsOf(it) / w + (it.questions || []).length * 0.5));
    case 'listen': return five((it.lines || []).length * 0.9);
    case 'translate': return it.back ? 15 : five((it.lines || []).length * 1.2);
    case 'scene': return five((it.turns || []).length * 1.4);
    case 'write': return five((it.minWords || 30) / (band === 'A1' ? 5 : band === 'A2' ? 6 : 8) + 4);
    case 'test': return 15;
  }
  return 5;
}
function stepsOf(ch) {
  const out = [], add = (part, list) => (list || []).forEach(i => out.push([part, i.id, i.title || 'Unit test', part === 'lesson' && i.te && i.te !== i.title ? i.te : '', minsOf(part, i, ch.band)]));
  add('lesson', ch.lessons); add('story', ch.story); add('texts', ch.texts); add('listen', ch.dictation); add('translate', (ch.translate || []).concat((ch.back || []).map(b => Object.assign({ back: true }, b)))); add('scene', ch.scenes); add('write', ch.writing);
  if ((ch.test || []).length) out.push(['test', 'test', 'Unit test', '', 15]);
  return out;
}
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
      lessons: (ch.lessons || []).map(l => Object.assign({ id: l.id, title: l.title }, l.te ? { te: l.te } : {}, { m: minsOf('lesson', l, ch.band) })), counts: counts(ch), steps: ch.library ? [] : stepsOf(ch),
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
