// Stress marks (Russian) and vowel marks (Arabic) that fade by band in what is read: the language rules (desk/ru/lang.js, desk/ar/lang.js),
// the page code (D.target with a read context, the switch, a tap on a word) and the lists build.js writes (tools/desk/lib-read.js). No browser.
// Run: node tools/test-desk-fade.js
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = path.join(__dirname, '..') + '/', rd = f => fs.readFileSync(ROOT + f, 'utf8');
let fails = 0, checks = 0; const ok = (c, m) => { checks++; if (!c) { fails++; console.error('  FAIL ' + m); } };
const store = {}; global.window = global; global.location = { hash: '#/' };
global.localStorage = { getItem: k => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); }, removeItem: k => { delete store[k]; } };
/* a small DOM: elements with children, text, dataset and click */
class El { constructor(t) { this.tag = t; this.children = []; this.dataset = {}; this.attrs = {}; this.classList = { add() {}, remove() {}, contains: () => false, toggle() {} }; this.style = {}; this.className = ''; this._t = ''; this.on = {}; }
  appendChild(c) { this.children.push(c); c.parent = this; return c; } setAttribute(k, v) { this.attrs[k] = String(v); } getAttribute(k) { return this.attrs[k] == null ? null : this.attrs[k]; } addEventListener(e, f) { this.on[e] = f; }
  set textContent(v) { this._t = String(v); this.children = []; } get textContent() { return this._t + this.children.map(c => c.textContent).join(''); }
  querySelectorAll(sel) { const out = [], walk = n => { n.children.forEach(c => { if (c.dataset && ((sel === '.w[data-full]' && c.className.split(' ').includes('w') && c.dataset.full != null))) out.push(c); walk(c); }); }; walk(this); return out; }
  querySelector(sel) { return this.querySelectorAll(sel)[0] || null; } }
global.document = { addEventListener() {}, createElement: t => new El(t), createTextNode: t => { const e = new El('#text'); e._t = t; return e; }, getElementById: () => null, head: new El('head'), body: new El('body'), documentElement: new El('html') };
global.addEventListener = () => {}; global.NodeFilter = { SHOW_TEXT: 4 };
vm.runInThisContext(rd('desk/core/core.js'), { filename: 'core.js' });
const D = window.Desk, A = '́';

function lang(code, text, file, app) {
  vm.runInThisContext(rd(app + '/js/' + text + '.js')); vm.runInThisContext(rd('desk/core/lite.js')); D.script = () => Promise.resolve(); vm.runInThisContext(rd('desk/' + code + '/lang.js'));
  return D.lang;
}
/* ---- Russian ---- */
{
  const L = lang('ru', 'ru-text', null, 'russkiy');
  ok(L.fade({ band: 'A1' }, {}, 'story') === null && L.fade({ band: 'A2' }, {}, 'texts') === null, 'ru: A1 and A2 readings keep every mark');
  ok(L.fade({ band: 'B1' }, {}, 'lesson') === null && L.fade({ band: 'B2' }, {}, 'dictation') === null, 'ru: lessons and other parts are never faded');
  const b2 = L.fade({ band: 'B2' }, {}, 'story'); ok(b2('го' + A + 'род') === 'город' && b2('Приве' + A + 'т') === 'Привет' && b2('Ёлка') === 'Ёлка', 'ru: B2 reads bare, ё stays');
  const b1 = L.fade({ band: 'B1', keepStress: ['дома', 'новости'] }, {}, 'hear');
  ok(b1('до' + A + 'ма') === 'до' + A + 'ма' && b1('дома' + A) === 'дома' + A, 'ru: B1 keeps the mark on a word of the unit\'s list, whichever stress it has');
  ok(b1('Но' + A + 'вости') === 'Но' + A + 'вости', 'ru: the keep list ignores capitals');
  ok(b1('сего' + A + 'дня') === 'сегодня' && b1('сегодня') === 'сегодня', 'ru: a word met often loses its mark at B1');
  ok(L.fadeLabel === 'Show stress marks', 'ru: the switch says stress marks');
}
/* ---- Arabic ---- */
{
  const L = lang('ar', 'ar-text', null, 'arabiya'), AR = window.AR;
  const kitab = 'كِتَابٌ', mudarris = 'الْمُدَرِّسَةُ';
  ok(L.fade({ band: 'A2' }, {}, 'story') === null, 'ar: A2 reads in full');
  ok(L.fade({ band: 'B1' }, {}, 'lesson') === null && L.fade({ band: 'B2' }, {}, 'dictation') === null, 'ar: lessons and dictation are never faded');
  const b2 = L.fade({ band: 'B2' }, {}, 'texts'); ok(b2(kitab) === 'كتاب' && b2(mudarris) === 'المدرسة', 'ar: B2 reads bare');
  const b1 = L.fade({ band: 'B1', keepMarks: [AR.loose('كِتَاب'), AR.loose('مدرسة')] }, { keep: ['يَذْهَبُ'] }, 'story');
  ok(b1('بَيْتٌ') === 'بيت', 'ar: B1 drops the vowels of a word not on the lists: ' + b1('بَيْتٌ'));
  ok(b1('مَدْرَسَةٌ') === 'مَدْرَسَةٌ', 'ar: a word of the lists stays full');
  ok(b1('كِتَابٌ') === 'كِتَابٌ' && b1('الْكِتَابُ') === 'الْكِتَابُ' && b1('وَبِالْكِتَابِ') === 'وَبِالْكِتَابِ' && b1('كِتَابُهُ') === 'كِتَابُهُ' && b1('لِلْكِتَابِ') === 'لِلْكِتَابِ', 'ar: a listed word stays full with the article, prepositions, و and a pronoun ending');
  ok(b1('مَدْرَسَتُهُمْ') === 'مَدْرَسَتُهُمْ' && b1('يَذْهَبُ') === 'يَذْهَبُ', 'ar: tā marbūṭa before an ending, and the text\'s own keep list');
  ok(b1('شَدَّ') === 'شدّ', 'ar: only shadda stays at B1 (' + b1('شَدَّ') + ')');
  ok(L.fadeLabel === 'Show vowel marks', 'ar: the switch says vowel marks');
}
/* ---- the page code: a text drawn with a read context, the switch, a tap ---- */
[['ru', 'ru-text', 'russkiy', 'Мы живём в го' + A + 'роде.', 'Мы живём в городе.', 'Show stress marks'], ['ar', 'ar-text', 'arabiya', 'هٰذَا بَيْتٌ كَبِيرٌ', 'هذا بيت كبير', 'Show vowel marks']].forEach(([code, tx, app, full, faded, label]) => {
  delete window.RU; delete window.AR; const L = lang(code, tx, null, app); D.lang = L; D.get = (k, d) => (k in store ? JSON.parse(store[k]) : d); D.set = (k, v) => { store[k] = JSON.stringify(v); };
  Object.keys(store).forEach(k => delete store[k]);
  D.lang.fade = () => s => String(s).replace(/[ً́-ْٰ]/g, ''); D.lang.fadeLabel = label;
  const rdx = D.readCtx({ band: 'B2' }, {}, 'story'); ok(rdx && rdx.faded === true, code + ': a faded page starts faded');
  const root = new El('div'), t = D.target(full, { read: rdx }); root.appendChild(t);
  ok(t.textContent === faded, code + ': the page shows ' + faded + ' (got ' + t.textContent + ')');
  const ws = root.querySelectorAll('.w[data-full]'); ok(ws.length >= 1 && ws.every(w => w.dataset.w && w.dataset.full !== w.dataset.faded), code + ': a faded word keeps its full form for the look-up and the switch');
  const sw = D.marksSwitch(root, rdx); ok(sw && sw.textContent === label && sw.getAttribute('aria-checked') === 'false', code + ': the switch is offered, off');
  sw.on.click(); ok(t.textContent === full && sw.getAttribute('aria-checked') === 'true' && D.setting('marks') === true, code + ': the switch shows every mark and is remembered');
  ok(D.readCtx({ band: 'B2' }, {}, 'story').faded === false, code + ': a page opened later starts with the marks');
  const t2 = D.target(full, { read: D.readCtx({ band: 'B2' }, {}, 'story') }); ok(t2.textContent === full, code + ': drawn with the setting on, it shows every mark');
  sw.on.click(); ok(t.textContent === faded, code + ': the switch puts them away again');
  const plain = new El('div'); plain.appendChild(D.target('abc')); ok(D.marksSwitch(plain, null) === null && D.marksSwitch(plain, rdx) === null, code + ': no switch where nothing is faded');
  D.lang.fade = null; ok(D.readCtx({ band: 'B2' }, {}, 'story') === null, code + ': a language with no fade has no read context');
});
/* ---- build.js: what each B1 unit keeps ---- */
{
  const RD = require(ROOT + 'tools/desk/lib-read.js'), txt = x => ({ paras: [[{ x }]] });
  const mkc = (id, band, x, extra) => Object.assign({ id, band, lessons: [], story: [txt(x)], texts: [], hear: [] }, extra || {});
  const fill = w => (w + ' ').repeat(5);
  const chs = [mkc('a1-01', 'A1', fill('ча' + A + 'сто') + 'всегда' + A + ' о' + A + 'чень'), mkc('b1-01', 'B1', 'Ча' + A + 'сто ра' + A + 'но ста' + A + 'нция до' + A + 'ма и дома' + A + ' тут'), mkc('b1-02', 'B1', 'ра' + A + 'но ста' + A + 'нция')];
  const libs = [Object.assign(mkc('lib-b1', 'B1', 'ча' + A + 'сто ста' + A + 'нция'), { library: true })];
  RD.ruKeep(chs, libs, b => b === 'дома');
  ok(chs[0].keepStress === undefined && JSON.stringify(chs[1].keepStress) === JSON.stringify(['дома', 'рано', 'станция']), 'build ru: B1 keeps the forms met under 5 times and the homographs (' + JSON.stringify(chs[1].keepStress) + ')');
  ok(JSON.stringify(chs[2].keepStress) === JSON.stringify(['рано', 'станция']), 'build ru: a word met once or twice in earlier units is still kept (' + JSON.stringify(chs[2].keepStress) + ')');
  ok(libs[0].keepStress && libs[0].keepStress.indexOf('часто') < 0 && libs[0].keepStress.indexOf('станция') >= 0, 'build ru: a B1 shelf text counts the A1 and A2 units only');
  const ar = [{ id: 'a2-16', band: 'A2', lessons: [{ words: [{ x: 'كِتَابٌ (book)' }] }] }, { id: 'b1-01', band: 'B1', lessons: [{ words: [{ x: 'مَدْرَسَةٌ' }, { x: 'أَنَا مِنْ الْأُرْدُنِّ' }] }] }, { id: 'b1-02', band: 'B1', lessons: [{ words: [{ x: 'شَارِعٌ' }] }] }];
  RD.arKeep(ar); const k1 = ar[1].keepMarks, k2 = ar[2].keepMarks;
  ok(ar[0].keepMarks === undefined && k1.indexOf('كتاب') >= 0 && k1.indexOf('مدرسه') >= 0 && k1.indexOf('شارع') < 0, 'build ar: B1 keeps this unit\'s and the last unit\'s words (' + k1.join(' ') + ')');
  ok(k2.indexOf('شارع') >= 0 && k2.indexOf('مدرسه') >= 0 && k2.indexOf('كتاب') < 0, 'build ar: two units back is no longer kept');
}
console.log(checks + ' checks, ' + (fails ? fails + ' FAILED' : 'all good')); process.exit(fails ? 1 : 0);
