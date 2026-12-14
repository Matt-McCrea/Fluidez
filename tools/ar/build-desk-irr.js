#!/usr/bin/env node
/* ============================================================================
 * build-desk-irr.js: the verb pages of the Arabic desk, from the conjugation tables.
 *   node tools/ar/build-desk-irr.js && node tools/desk/build.js ar
 * Writes tools/desk/src/ar/page-extras.json: for each tense page the table ids it covers and its
 * "Irregular verbs" tabs, built from the same tables the Verbs page shows (desk/ar/lang.js conj.tenses over
 * arabiya/data/verbs.js), so a form is never typed twice and the "Fill it in yourself" drill has irregular
 * verbs on every tense. Irregular here means a weak or doubled root (hollow, defective, assimilated, doubly
 * weak, doubled); on the command page the hamzated أَكَلَ, أَخَذَ, أَمَرَ too, whose commands drop the hamza.
 * Also writes tools/desk/src/ar/grammar-part-verbs.json: the page on participles and the verbal noun, whose
 * example forms are read from the verbs, not typed.
 * ========================================================================== */
'use strict';
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..', '..');
global.window = global; global.Desk = { lite: o => o };
require(path.join(ROOT, 'desk/ar/lang.js'));
const T = global.Desk.lang.conj.tenses;
const V = require(path.join(ROOT, 'arabiya/data/verbs.js')).slice().sort((a, b) => a.r - b.r);
const byV = {}; V.forEach(v => { byV[v.v] = v; });

const TYPES = ['doubled', 'assimilated', 'hollow', 'defective', 'doubly weak'];
const QUOTA = { doubled: 3, assimilated: 3, hollow: 4, defective: 4, 'doubly weak': 2 };
const PAGES = {
  past: { tenses: ['madi'] },
  present: { tenses: ['mudari', 'mansub', 'majzum'] },
  amr: { tenses: ['amr'], extra: ['أَكَلَ', 'أَخَذَ', 'أَمَرَ'] },
  majhul: { tenses: ['madi_m', 'mudari_m'] },
  participles: { tenses: ['part'] }
};
const hasAll = (v, ids) => { const t = T(v); return ids.every(id => t.some(x => x.id === id && x.rows.length)); };
/* verbs for a page: per type its quota, half from form I first, the rest from the derived forms, commonest first */
function pick(ids, extra) {
  const ok = V.filter(v => hasAll(v, ids)), out = [];
  TYPES.forEach(ty => {
    const pool = ok.filter(v => v.ty === ty), q = QUOTA[ty], first = pool.filter(v => v.form === 1).slice(0, Math.ceil(q / 2));
    const rest = pool.filter(v => first.indexOf(v) < 0 && v.form > 1).slice(0, q - first.length);
    out.push(...first, ...rest, ...pool.filter(v => first.indexOf(v) < 0 && rest.indexOf(v) < 0).slice(0, q - first.length - rest.length));
  });
  (extra || []).forEach(w => { const v = byV[w]; if (v && hasAll(v, ids) && out.indexOf(v) < 0) out.push(v); });
  return out.sort((a, b) => a.r - b.r);
}
const tab = (v, ids) => ({ label: v.v + ' (' + v.en.replace(/^to /, 'to ') + ')', blocks: T(v).filter(t => ids.includes(t.id) && t.rows.length).map(t => ({ t: 'table', head: [t.name, ''], rows: t.rows.map(r => [r[0], r[1]]) })) });
const out = {};
Object.keys(PAGES).forEach(id => { const P = PAGES[id]; out[id] = { tenses: P.tenses, irr: pick(P.tenses, P.extra).map(v => tab(v, P.tenses)) }; });
fs.writeFileSync(path.join(ROOT, 'tools/desk/src/ar/page-extras.json'), JSON.stringify(out, null, 1) + '\n');
console.log(Object.keys(out).map(k => k + ' ' + out[k].irr.length + ' tabs').join(', '));

/* ---- the participles page: its tables read from the verbs ---- */
const roman = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'];
const spaced = r => r.split('').join(' ');
const ex = (ty, form) => V.find(v => v.ty === ty && v.form === form && v.pp && v.ap);
const formRows = [], PREF = ['كَتَبَ', 'عَلَّمَ', 'سَاعَدَ', 'أَرْسَلَ', 'تَعَلَّمَ', 'تَعَامَلَ', 'اِنْقَطَعَ', 'اِنْتَظَرَ', 'اِحْمَرَّ', 'اِسْتَعْمَلَ'];
for (let f = 1; f <= 10; f++) { const v = byV[PREF[f - 1]] || ex('sound', f) || V.find(x => x.form === f && x.ap && x.pp) || V.find(x => x.form === f && x.ap); if (v) formRows.push([roman[f], v.v + ' (' + spaced(v.root) + ')', v.ap, v.pp || 'none', v.ms]); }
const TYPEPREF = { sound: 'كَتَبَ', hamzated: 'أَكَلَ', doubled: 'رَدَّ', assimilated: 'وَجَدَ', hollow: 'قَالَ', defective: 'بَنَى', 'doubly weak': 'اِحْتَوَى' }, typeRows = [], NOTE = { sound: 'regular', hamzated: 'the hamza takes the seat its vowels give it', doubled: 'the doer joins its two like letters under a shadda, the done to does not', assimilated: 'regular, the wāw stays', hollow: 'the middle letter becomes a hamza (doer) or shows as wāw or yā (done to)', defective: 'the last letter drops and the doer ends in a kasra tanwīn', 'doubly weak': 'two weak letters, each following its own rule' };
['sound', 'hamzated', 'doubled', 'assimilated', 'hollow', 'defective', 'doubly weak'].forEach(ty => { const v = byV[TYPEPREF[ty]] || ex(ty, 1) || V.find(x => x.ty === ty && x.form === 1); if (v) typeRows.push([ty, v.v + ' (' + spaced(v.root) + ')', v.ap, v.pp || 'none', NOTE[ty]]); });
const page = {
  id: 'participles', title: 'Participles and the verbal noun', te: 'اسم الفاعل واسم المفعول والمصدر', level: 'B1',
  short: 'Every verb gives a doer (the active participle), a done-to (the passive participle) and a verbal noun. Each form of the verb has its own pattern for them.',
  see: ['forms', 'weak', 'majhul', 'root-pattern', 'present'],
  keywords: ['participle', 'participles', 'active participle', 'passive participle', 'doer', 'done to', 'ism al fail', 'ism al mafool', 'masdar', 'verbal noun', 'مصدر', 'اسم الفاعل', 'اسم المفعول', 'kaatib', 'maktoob', 'mufaʿʿil', 'ism fa3il', 'writer', 'written'],
  blocks: [
    { t: 'h', text: 'Three words from one verb' },
    { t: 'p', html: 'The <i>active participle</i> names the one who does it, <i>كَاتِب</i> writer. The <i>passive participle</i> names the one it is done to, <i>مَكْتُوب</i> written. The <i>verbal noun</i> (<i>masdar</i>) names the doing itself, <i>كِتَابَة</i> writing. The first two work like adjectives and agree with the noun. The verbal noun is a noun, and for forms II to X it follows the pattern.' },
    { t: 'h', text: 'The patterns, form by form' },
    { t: 'table', head: ['Form', 'Verb and root', 'Active participle', 'Passive participle', 'Verbal noun'], rows: formRows },
    { t: 'p', html: 'Forms II to X make both participles the same way: <i>مُ</i> plus the verb\'s present stem, with a kasra before the last root letter for the doer and a fatha for the done-to. Only the vowel before the last root letter tells them apart. Form I has its own pair, <i>فَاعِل</i> and <i>مَفْعُول</i>, and its verbal noun has to be learnt with the verb.' },
    { t: 'h', text: 'Weak and doubled roots' },
    { t: 'table', head: ['Root type', 'Verb and root', 'Active participle', 'Passive participle', 'What happens'], rows: typeRows },
    { t: 'note', html: 'Form IX has no passive participle and no passive at all. A verb that takes no object, such as <i>ذَهَبَ</i>, has no passive participle either.' }
  ]
};
fs.writeFileSync(path.join(ROOT, 'tools/desk/src/ar/grammar-part-verbs.json'), JSON.stringify({ groups: [{ title: 'Verbs', pages: [page] }] }, null, 1) + '\n');
console.log('participles page: ' + formRows.length + ' form rows, ' + typeRows.length + ' type rows');
