/* The Wiktionary South Levantine Arabic extract (kaikki.org), read once and shaped for the lexicon and the verb check.
 *   const W = require('./wikt.js'); W.entries()  -> [{ word, pos, tr, g, en, pl, plTr, f, fTr, form, pres, presTr, ap, apTr, table, etym, ... }]
 *   node tools/lev/lex.js wikt <word>   prints one entry (lex.js uses this module)
 * Fetch the file first: sh tools/lev/vendor-get.sh. */
'use strict';
const fs = require('fs'), path = require('path');
const FILE = path.join(__dirname, 'vendor', 'kaikki-ajp.jsonl');
const MARKS = /[ً-ٰٟـ]/g;
const bare = s => String(s).normalize('NFC').replace(MARKS, '');
/* Wiktionary's romanization letters that the course writes otherwise */
const romFix = s => String(s || '').normalize('NFC').replace(/ṯ/g, 's').replace(/ḏ/g, 'z').replace(/ǧ/g, 'j').replace(/[ʾʼ’]/g, 'ʔ').replace(/ʿ/g, 'ʕ');

function person(t) {
  const has = x => t.includes(x), pl = has('plural');
  if (has('first-person')) return pl ? 'iḥna' : 'ana';
  if (has('second-person')) return pl ? 'intu' : (has('feminine') ? 'inti' : 'inta');
  if (has('third-person')) return pl ? 'humme' : (has('feminine') ? 'hiyye' : 'huwwe');
  return null;
}
function tense(t) {
  if (t.includes('imperative')) return 'imp';
  if (t.includes('subjunctive')) return 'subj';
  if (t.includes('present')) return 'pres';
  if (t.includes('past')) return 'past';
  return null;
}
let cache = null;
function entries() {
  if (cache) return cache;
  if (!fs.existsSync(FILE)) throw new Error('missing ' + FILE + ' (sh tools/lev/vendor-get.sh)');
  cache = fs.readFileSync(FILE, 'utf8').split('\n').filter(Boolean).map(line => {
    const d = JSON.parse(line), h = (d.head_templates || [])[0] || {}, a = h.args || {}, fs_ = d.forms || [];
    const e = { word: d.word, pos: d.pos, head: a.head || null, tr: romFix(a.tr || (fs_.find(f => (f.tags || []).includes('romanization')) || {}).form || ''), g: a.g || null,
      en: [].concat(...(d.senses || []).map(s => s.glosses || [])).slice(0, 4), tags: [].concat(...(d.senses || []).map(s => s.tags || [])), alt: (d.senses || []).some(s => (s.alt_of || []).length || /alternative (spelling|form)/.test((s.glosses || [])[0] || '')), etym: d.etymology_text || '' };
    if (a.pl) { e.pl = a.pl; e.plTr = romFix(a.pltr); }
    if (a.f) { e.f = a.f; e.fTr = romFix(a.ftr); }
    if (a.cpl) { e.cpl = a.cpl; e.cplTr = romFix(a.cpltr); }
    if (d.pos === 'verb') {
      e.form = a['1'] || null; e.pres = a.pres || null; e.presTr = romFix(a.prestr || '').split(/,\s*/)[0]; e.presAlt = romFix(a.prestr || '').split(/,\s*/).slice(1).concat(romFix(a.pres2tr || '') ? [romFix(a.pres2tr)] : []);
      e.ap = a.ap || null; e.apTr = romFix(a.aptr || '');
      const tpl = fs_.filter(f => f.source === 'conjugation' && (f.tags || []).includes('inflection-template')).map(f => f.form);
      e.tpl = tpl;
      const table = {};
      fs_.filter(f => f.source === 'conjugation' && f.roman && !(f.tags || []).includes('table-tags')).forEach(f => {
        const t = f.tags || [], k = tense(t), p = person(t); if (!k || !p) return;
        if (k === 'imp' && p !== 'inta' && p !== 'inti' && p !== 'intu') return;
        const o = ((table[k] = table[k] || {})[p] = table[k][p] || []);
        romFix(f.roman).split(/\s*\/\s*/).forEach(r => { if (!o.some(x => x.tr === r)) o.push({ x: f.form, tr: r }); });
      });
      e.table = Object.keys(table).length ? table : null;
    }
    return e;
  });
  return cache;
}
const byWord = () => { const m = new Map(); entries().forEach(e => { const k = bare(e.word); (m.get(k) || m.set(k, []).get(k)).push(e); }); return m; };
module.exports = { entries, byWord, bare, romFix, FILE };
