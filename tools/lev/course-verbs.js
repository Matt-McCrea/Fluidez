/* The verbs the Levantine units teach, conjugated as the units teach them. Used by tools/lev/build-rooms.js (the practice rooms and the
 * irregular tabs of the grammar book) and tools/desk/build-lookup-lev.js (the Verbs page and the look-up of the desk), so both show one set of forms.
 *   courseVerbs(units) -> [{ u, p, pt, s, st, en, form, f: { past, subj, pres, imp, ap } }]
 *   every verb a lesson lists as "past، present" (tr "past, present"), plus ija and ʔāl, conjugated by conj.js from the unit's own pair,
 *   with the irregular cells of src/verb-fix.json (ija) and the A1 rules the units teach over the conjugator (aklat, akhdat; the feminine
 *   participle in -a after back sounds). Forms are Latin; persons ana inta inti huwwe hiyye iḥna intu humme. */
'use strict';
const fs = require('fs'), path = require('path'), C = require('./conj.js');
const ROOT = path.resolve(__dirname, '../..') + '/', SRC = ROOT + 'tools/desk/src/lev/';
const bare = s => String(s).replace(/[ً-ْٰ]/g, '').normalize('NFC');
const loadUnits = () => fs.readdirSync(SRC).filter(f => /^ch\d+\.json$/.test(f)).sort().map(f => JSON.parse(fs.readFileSync(SRC + f, 'utf8')));
const shapeForm = pt => /^t[^aeiouāīūēō][aiu]([^aeiouāīūēō])\1/.test(pt) ? 'V' : /^t[^aeiouāīūēō]ā/.test(pt) ? 'VI' : /^ista/.test(pt) ? 'X' : /^in/.test(pt) ? 'VII' : /^i[^aeiou]t/.test(pt) ? 'VIII' : /^[^aeiouāīūēō]ā/.test(pt) ? 'III' : /^[^aeiouāīūēō]a([^aeiouāīūēō])\1/.test(pt) ? 'II' : 'I';
const BACK = /(ḥ|ʕ|kh|gh|ṣ|ḍ|ṭ|ẓ|q|r)e$/;
const OVER = { akal: { past: { hiyye: 'aklat' } }, akhad: { past: { hiyye: 'akhdat' } } };   /* A1-END: the second a of a CaCaC past drops before -at */
function courseVerbs(units) {
  units = units || loadUnits();
  const FIX = JSON.parse(fs.readFileSync(__dirname + '/src/verb-fix.json', 'utf8'));
  const vlist = [], seen = {};
  units.forEach(j => j.lessons.forEach(l => (l.words || []).forEach(w => {
    const xs = String(w.x).split('،').map(s => s.trim()), ts = String(w.tr).split(',').map(s => s.trim());
    if (xs.length !== 2 || ts.length !== 2 || !/^b/.test(ts[1]) || !/^to /.test(w.en) || /\s/.test(ts[0] + ts[1])) return;
    const k = ts[0] + '|' + ts[1]; if (seen[k]) return; seen[k] = 1;
    vlist.push({ u: j.id, p: xs[0], pt: ts[0], s: xs[1], st: ts[1], en: w.en });
  })));
  /* verbs the lessons teach as phrases, not as word-list pairs */
  [['a1-10', 'إِجا', 'ija', 'بيجي', 'bīji', 'to come'], ['a2-04', 'قال', 'ʔāl', 'بِقول', 'biʔūl', 'to say, to tell']].forEach(([u, p, pt, s, st, en]) => { if (!vlist.some(v => v.pt === pt)) vlist.push({ u, p, pt, s, st, en }); });
  /* the form of each verb: the lexicon's, by its past in script */
  const lex = JSON.parse(fs.readFileSync(__dirname + '/src/lexicon.json', 'utf8')).concat(JSON.parse(fs.readFileSync(__dirname + '/src/lexicon-add.json', 'utf8')));
  const formOf = {}; lex.forEach(e => { if (e.pos === 'verb' && e.form && e.x && !formOf[bare(e.x)]) formOf[bare(e.x)] = e.form; });
  const ijaFix = Object.keys(FIX.inputs).map(k => FIX.inputs[k]).find(x => x.cells && x.cells.past && x.cells.past.huwwe === 'ija');
  const out = [];
  vlist.forEach(v => {
    const form = formOf[bare(v.p)] || shapeForm(v.pt);
    let f; try { f = C.conj({ past: v.pt, pres: v.st, form }); } catch (e) { return; }
    if (v.pt === 'ija' && ijaFix) { f = Object.assign({}, f, ijaFix.cells); f.ap = { m: 'jāy', f: 'jāye', pl: 'jāyīn' }; }
    const o = OVER[v.pt]; if (o) Object.keys(o).forEach(t => { f[t] = Object.assign({}, f[t], o[t]); });
    if (f.ap && f.ap.f && v.pt !== 'ija') f.ap = Object.assign({}, f.ap, { f: f.ap.f.replace(BACK, (m, c) => c + 'a') });
    out.push(Object.assign({}, v, { form, f }));
  });
  return out;
}
module.exports = { courseVerbs, loadUnits, bare };
