'use strict';
// What the Russian and Arabic desks keep marked in a passage when they fade the marks (docs/russian/PLAN.md Stress marks, docs/arabic/PLAN.md Vowel marks).
// The marks stay in the data; build.js adds a list to each B1 chapter and the desk (desk/ru/lang.js, desk/ar/lang.js) hides the rest at display.
//   Russian B1: ch.keepStress = the marked words of the unit's story, texts and hear pieces whose form was met fewer than 5 times in earlier units, and the homographs
//   Arabic B1: ch.keepMarks = the words (letters only, hamza and tā marbūṭa loosened) of this unit's and the last unit's word lists
const path = require('path');
const ROOT = path.resolve(__dirname, '../..') + '/';
const BAND = { A1: 0, A2: 1, B1: 2, B2: 3, C1: 4 };
const READ = ['story', 'texts', 'hear'];
const RU_TOK = /[Ѐ-ӿ́]+/g, RU_BARE = s => s.normalize('NFC').replace(/[̀́]/g, '').toLowerCase();
const RU_V = /[аеёиоуыэюя]/gi;

function strings(o, out, skip) {
  if (typeof o === 'string') out.push(o); else if (Array.isArray(o)) o.forEach(v => strings(v, out, skip));
  else if (o && typeof o === 'object') Object.keys(o).forEach(k => { if (!skip.test(k)) strings(o[k], out, skip); });
  return out;
}
function ruTokens(list) { const out = []; list.forEach(s => { (s.replace(/<[^>]+>/g, ' ').normalize('NFC').match(RU_TOK) || []).forEach(t => out.push(t)); }); return out; }
function readingText(c) { const out = []; READ.forEach(k => (c[k] || []).forEach(t => (t.paras || []).forEach(p => p.forEach(s => out.push(s.x))))); return out; }
const hasMark = t => t.indexOf('́') >= 0;

function ruKeep(chapters, libs, homograph) {
  const units = chapters.filter(c => !c.library), count = new Map(), add = (m, c) => ruTokens(strings(c, [], /^(en|tr|optionsEn)$/)).forEach(t => { const b = RU_BARE(t); m.set(b, (m.get(b) || 0) + 1); });
  const pick = (c, m) => {
    const keep = new Set();
    ruTokens(readingText(c)).forEach(t => { if (!hasMark(t)) return; const b = RU_BARE(t); if ((m.get(b) || 0) < 5 || homograph(b)) keep.add(b); });
    return [...keep].sort();
  };
  units.forEach(c => { if (c.band === 'B1') c.keepStress = pick(c, count); add(count, c); });
  libs.filter(c => c.band === 'B1').forEach(c => { const m = new Map(); units.filter(u => BAND[u.band] < BAND.B1).forEach(u => add(m, u)); c.keepStress = pick(c, m); });
}

function arKeep(chapters) {
  const AR = require(ROOT + 'arabiya/js/ar-text.js'), units = chapters.filter(c => !c.library);
  const words = c => { const out = new Set(); (c.lessons || []).forEach(l => (l.words || []).forEach(w => String(w.x).replace(/\([^)]*\)/g, ' ').split(/[\s\/،,;]+/).forEach(t => { const k = AR.loose(t.replace(/[^ؠ-ٰٟٱ]/g, '')); if (k.length > 1) out.add(k); }))); return out; };
  units.forEach((c, i) => { if (c.band === 'B1') c.keepMarks = [...new Set([...words(c), ...(i ? words(units[i - 1]) : [])])].sort(); });
}

// a word with more than one stress on record (дома, замок, плачу): the forms of the phone app, OpenRussian and Wiktionary
function ruHomograph() {
  const F = require(ROOT + 'tools/ru/lib-forms.js');
  let idx; try { idx = F.loadSync(); } catch (e) { idx = null; }
  const HAND = new Set(['дома', 'замок', 'плачу', 'руки', 'ноги', 'горы', 'воды', 'стороны', 'пасти', 'атлас', 'орган', 'мука', 'хлопок', 'белка']);
  if (!idx) console.log('NOTE: Russian forms data not found, homographs come from a short hand list');
  return b => HAND.has(b) || (idx && new Set([...F.candidates(idx, b).keys()].map(F.at)).size > 1);
}
module.exports = { ruKeep, arKeep, ruHomograph };
