// The shared desk core (desk/core): word order chips, mistakes kept until a later day, the "I already know" mark, the review,
// languages of text, contrast of controls, and markup that must not come back. No browser. Run: node tools/test-desk-core.js [langs]
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const R = path.join(__dirname, '..') + '/desk/', LANGS = process.argv.slice(2).length ? process.argv.slice(2) : ['es', 'ga', 'fr', 'nl', 'ru', 'ar'];
const pend = []; let fails = 0, checks = 0; const ok = (c, m) => { checks++; if (!c) { fails++; if (fails < 40) console.error('  FAIL ' + m); } };
const rd = f => fs.readFileSync(R + f, 'utf8');
const store = {}; global.window = global; global.location = { hash: '#/' };
global.localStorage = { getItem: k => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); }, removeItem: k => { delete store[k]; } };
global.document = { addEventListener() {}, createElement: () => ({ style: {}, dataset: {}, classList: { add() {}, remove() {} }, appendChild() {}, setAttribute() {}, addEventListener() {} }), getElementById: () => null, documentElement: { style: {}, dataset: {} }, body: {} };
global.addEventListener = () => {}; global.NodeFilter = { SHOW_TEXT: 4 };
['core/core.js', 'core/tag.js', 'core/lesson.js', 'core/review.js', 'core/level.js', 'core/qr.js'].forEach(f => vm.runInThisContext(rd(f), { filename: f }));
const D = window.Desk, BCP = { es: 'es-CO', ga: 'ga-IE', fr: 'fr-FR', nl: 'nl-NL', ru: 'ru-RU', ar: 'ar' };

/* ---- mistakes: right on the same day stays, on a later day goes; "mine means the same" goes at once ---- */
D.lang = { code: 'es', bcp: 'es-CO', dir: 'ltr', name: 'Spanish', fold: s => String(s).toLowerCase() };
const DAY = 864e5; let T = Date.UTC(2026, 11, 1, 12); D.now = () => T;
const err = (q, kind) => D.error({ ref: 'a1-01/l/0#1', q, x: 'hola', given: 'ola', rule: '', kind, item: { en: q, x: 'hola' } });
err('Hello', 'type'); D.errorClear('a1-01/l/0#1', 'Hello');
ok(D.get('errs', []).length === 1 && D.get('errs', [])[0].fixed, 'a mistake put right the same day is gone from My work');
ok(D.review.mistakes().length === 0, 'a mistake of today is asked again today');
T += DAY; ok(D.review.mistakes().length === 1, 'a mistake of yesterday does not come back');
D.errorClear('a1-01/l/0#1', 'Hello'); ok(D.get('errs', []).length === 0, 'a mistake right on a later day stays');
err('Hello', 'type'); D.errorDrop('a1-01/l/0#1', 'Hello'); ok(D.get('errs', []).length === 0, '"mine means the same" keeps the mistake');
err('Hello'); D.errorClear('a1-01/l/0#1', 'Hello'); ok(D.get('errs', []).length === 0, 'a mistake that cannot be asked again stays for ever');
D.setMiss('a1-05', { 'a1-05/test#3': 'l3', 'a1-05/test#4': 'l3' }); D.errorClear('a1-05/test#3', 'q'); ok(JSON.stringify(D.missOf('a1-05')) === '{"a1-05/test#4":"l3"}', 'a test question put right later still holds back its can do');
ok(D.review.askable({ ref: 'a1-01/story/s', q: 'Who?', x: 'hola' }) === null, 'a question on a text is asked without its text');
const ma = D.review.askable({ ref: 'r', kind: 'match', q: 'hola', x: 'hello' }); ok(ma && ma.kind === 'type' && ma.item.en === 'hello' && ma.item.x === 'hola', 'a pair comes back asking for English');
/* ---- right at two reviews: not asked again ---- */
D.reviewed('k', true); D.reviewed('k', true); ok(!D.revDone('k'), 'two rights on one day count twice'); T += DAY; D.reviewed('k', true); ok(D.revDone('k'), 'right at two reviews and still asked');
/* ---- "I already know" is marked, real work is not ---- */
window.DESK_COURSE = { chapters: [{ id: 'a1-01', band: 'A1', n: 1, title: 'x', lessons: [{ id: 'l1', title: 'x' }, { id: 'l2', title: 'y' }], counts: {}, steps: [] }] };
D.done('a1-01', 'lesson', 'l1', { k: 1 }); D.done('a1-01', 'lesson', 'l2');
const pr = D.get('prog', {}); ok(pr.knew['a1-01/lesson/l1'] === 1 && !pr.knew['a1-01/lesson/l2'] && typeof pr.done['a1-01/lesson/l1'] === 'number' && pr.lastLesson.lesson === 'l2', 'the "I already know" mark');
D.done('a1-01', 'lesson', 'l1', { k: 1 }); ok(D.get('prog', {}).lastLesson.lesson === 'l2', '"I already know" moves the place of the phone');
T += 2 * DAY; ok(D.review.lessons().map(l => l.id).join() === 'l2', 'a lesson ticked as known comes back for review');
ok(D.dot('¿Qué?') === '¿Qué?' && D.dot('Enchantée.') === 'Enchantée.' && D.dot('لا؟') === 'لا؟' && D.dot('sí') === 'sí.', 'double full stops');

/* ---- every word order item of every course ---- */
LANGS.forEach(l => {
  const ch = []; D.chapter = c => ch.push(c); window.DESK_COURSE = null; D.lang = { code: l, bcp: BCP[l], dir: l === 'ar' ? 'rtl' : 'ltr', name: l, fold: s => s };
  vm.runInThisContext(rd(l + '/data/course.js')); const d = R + l + '/data/ch/'; fs.readdirSync(d).filter(f => /\.js$/.test(f)).forEach(f => vm.runInThisContext(fs.readFileSync(d + f, 'utf8')));
  let n = 0;
  ch.forEach(c => {
    D.loaded = () => [c]; D.currentChapter = () => c; const N = D.orderNames(c);
    const one = it => {
      n++; const w = D.orderChips(it, N);
      ok(!w.some(x => /[.!?…؟]$/.test(x)), l + ' ' + c.id + ': a chip shows where a sentence ends: ' + w.join(' | '));
      ok(w.join(' ').toLowerCase().replace(/[^\p{L}\p{M}]+/gu, '') === (it.chips || [it.x]).join(' ').toLowerCase().replace(/[^\p{L}\p{M}]+/gu, ''), l + ' ' + c.id + ': chips lost something: ' + w.join(' | '));
      if (/^\p{Lu}/u.test(w[0])) ok(N[w[0].replace(/[^\p{L}\p{M}]+$/u, '')] || N[w[0].split(/['’-]/)[0]] || /^\p{Lu}{2}/u.test(w[0]), l + ' ' + c.id + ': first chip keeps a capital that is no name: ' + w[0]);
    };
    (c.lessons || []).forEach(L => (L.sets || []).forEach(s => { if (s.kind === 'order') s.items.forEach(one); })); (c.test || []).filter(t => t.kind === 'order').forEach(one);
    Object.keys((window.DESK_COURSE || {}).speakers || {}).forEach(s => { const w = s.split(' ')[0]; if (w.length > 1 && !N['-' + w]) { const o = D.orderChips({ x: s + ' x.', chips: null }, N); ok(o[0] === w, l + ' ' + c.id + ': a name lost its capital: ' + o[0]); } });
  });
  console.log(l, n, 'word order items');
  /* a unit test never ends with one or two pairs to match (panel r4 learner-four m8): the pairs come in sets of eight */
  ch.forEach(c => { const m = (Array.isArray(c.test) ? c.test : (c.test || {}).items || []).filter(t => t.kind === 'match').length % 8; ok(!m || m >= 3, l + ' ' + c.id + ': the test has a set of ' + m + ' pairs to match'); });
  /* level check: about 30 questions a level, spread over the units, none asked word for word in a lesson */
  const LC = window.DESK_COURSE.chapters.filter(c => !c.optional && !c.library); D.hasAudio = () => true;
  [...new Set(LC.map(c => c.band))].forEach(b => {
    const cs = LC.filter(c => c.band === b).map(c => ch.find(x => x.id === c.id)).filter(Boolean), d = D.levelCheck.draw(cs, {}), all = d.items.length + (d.hear ? d.hear.n : 0);
    ok(all >= 28 && all <= 31, l + ' ' + b + ': a level check of ' + all + ' questions'); ok(d.items.filter(q => q.kind !== 'choose').length >= 12, l + ' ' + b + ': too few written questions');
    ok(new Set(d.items.map(q => q.ch)).size >= Math.min(cs.length, 8), l + ' ' + b + ': the check leaves out most units');
    cs.forEach(c => { const asked = new Set(); c.lessons.forEach(L => (L.sets || []).forEach(s => (s.items || []).forEach(it => { if (it.x || it.q) asked.add(D.levelCheck.sense(s.kind, it)); }))); d.items.filter(q => q.ch === c.id).forEach(q => ok(!asked.has(D.levelCheck.sense(q.kind, q.item)), l + ' ' + c.id + ': the level check asks a question of a lesson: ' + (q.item.q || q.item.en))); });
    const no = cs.map(c => ({ unit: c.id, ok: false })); ok(D.levelCheck.weakUnit(LC.filter(c => c.band === b), no).id === cs[0].id, l + ' ' + b + ': nothing right does not start at the first unit');
  });
  /* the order of the steps: nothing lost, the story offered after the third lesson where there are many */
  LC.forEach(c => { const a = D.steps(c.id), o = D.order(c.id), key = x => x.map(s => s.part + s.id).sort().join(); ok(key(a) === key(o), l + ' ' + c.id + ': the order loses a step'); const sy = o.findIndex(s => s.part === 'story'), nl = c.lessons.length; if (sy >= 0) ok(D.storyAfterLesson(c.id, o[sy].id) === (nl > 4 ? 3 : nl), l + ' ' + c.id + ': the story is not offered after lesson ' + (nl > 4 ? 3 : nl)); });
  /* sets between the explanations: each piece stands after a block that exists, and keeps its own key */
  ch.forEach(c => (c.lessons || []).forEach(L => { const ks = (L.sets || []).map((s, i) => D.setKey(c, L, s, i)); ok(new Set(ks).size === ks.length, l + ' ' + L.id + ': two sets keep their answers in one place'); (L.sets || []).forEach(s => { if (s.after != null) ok(s.after > 0 && s.after <= L.blocks.length, l + ' ' + L.id + ': a set after block ' + s.after); }); }));
  /* English titles of the story */
  if (l === 'es' || l === 'ga') { window.DESK_TITLES = null; vm.runInThisContext(rd(l + '/titles.js')); window.DESK_COURSE.chapters.forEach(c => (c.storyIndex || []).forEach(e => ok(window.DESK_TITLES[e.id] || /^(Declined|Vale, vale)$/.test(e.title), l + ' ' + e.id + ': no English title: ' + e.title))); window.DESK_TITLES = null; }
});

/* ---- the place, the unit, the story ---- */
Object.keys(store).forEach(k => { store[k] = '{}'; }); D.lang = { code: 'es', bcp: 'es-CO', dir: 'ltr', name: 'Spanish', fold: s => String(s).toLowerCase(), words: t => [...String(t).matchAll(/[\p{L}']+/gu)].map(m => ({ w: m[0] })) };
D.set('writing', []); D.set('back', []); D.set('errs', []);
const mk = (id, n, nl) => ({ id, band: 'A1', n, title: id, lessons: Array.from({ length: nl }, (_, i) => ({ id: id + 'l' + i, title: 'L' + i })), counts: { test: 1 }, storyIndex: [{ id: id + 's', title: 'S' }], steps: Array.from({ length: nl }, (_, i) => ['lesson', id + 'l' + i, 'L' + i, '']).concat([['story', id + 's', 'S', ''], ['texts', id + 't', 'T', ''], ['test', 'test', 'Unit test', '']]) });
window.DESK_COURSE = { chapters: [mk('u1', 1, 2), mk('u2', 2, 2), mk('u3', 3, 6)] };
D.done('u1', 'lesson', 'u1l0'); ok(D.place() === 'u1' && D.nextStep().st.id === 'u1l1', 'the next step');
T += 1000; D.done('u2', 'story', 'u2s'); D.done('u3', 'test', 'test'); ok(D.place() === 'u1' && D.nextStep().c.id === 'u1', 'reading ahead or a test moves the place');
ok(D.storyDue().e.id === 'u1s', 'reading ahead skips a part of the story'); ok(!D.storyOpen(D.storyDue()), 'the story is offered before the lessons it needs');
D.done('u1', 'lesson', 'u1l1'); ok(D.storyOpen(D.storyDue()) && D.nextStep().st.part === 'story', 'the story after the lessons');
ok(!D.unitDone('u1'), 'a unit without its test is done'); D.half('u1', 'test', 'test'); ok(!D.unitDone('u1'), 'a half tick on the test finishes the unit'); D.done('u1', 'test', 'test'); ok(D.unitDone('u1') && D.nextStep().c.id === 'u2', 'a unit is done when its lessons and its test are');
T += 1000; D.startAt('u3'); ok(D.nextStep().c.id === 'u3', 'the level check chooses the place'); ok(D.order('u3')[3].part === 'story', 'the story after the third lesson');
D.set('writing', [{ id: 'u1/w', item: 'w', task: 'Hi', ch: 'u1', versions: [1], again: T + 3600e3, done: false }]); ok(D.dueWork().length === (D.day(T + 3600e3) === D.day(T) ? 1 : 0), 'work that is due today'); T += DAY; ok(D.dueWork().length === 1, 'work that was due');
ok(D.holds('Una señora trabaja con ellos.', ['una señora']) && !D.holds('No es una señora.', ['una señora']) && !D.holds('la señora', ['una señora']) && D.holds('Sí, trabaja aquí.', ['sí']), 'a whole sentence in answer to a question on a text');
/* ---- "Keep mine": no button that counts a line as right; what is kept is in no count ---- */
ok(!D.mineOk && !D.selfAccept && typeof D.keepMine === 'function', 'a button that counts a line as right');
ok(D.savedState({ s: 'ok', m: 1, t: 2 }).s === 'kept' && D.savedState({ s: 'ok', t: 1 }).s === 'ok', 'an answer counted with "Mine means the same" before reads as kept');
{ const t = D.tallyOf([{ s: 'ok', t: 1 }, { s: 'kept', t: 2 }, { s: 'bad', t: 2 }, { s: '' }], [false, false, false, false]); ok(t.right === 1 && t.kept === 1 && t.look === 1 && t.open === 1 && t.left === 2, 'kept is not right, not a mistake, and done: ' + JSON.stringify(t)); }
ok(!/may be right|Mine means the same|Counted as yours/.test(rd('core/lesson.js') + rd('core/pages.js')), 'words of the old button are back');
D.lang.isVerb = () => false; D.inCourse = () => true; D.currentChapter = () => null;
/* Keep mine (panel r4): never in tests, on gaps or one word, after a named fault or on a word in no list; a kept line stays among the mistakes */
{ const L0 = rd('core/lesson.js'), g0 = D.lang.grade, k0 = D.lang.known; let note = 'The model has another word where you wrote "x".'; D.lang.grade = () => ({ ok: false, near: false, note }); D.lang.known = w => !/zzkw|blorp/.test(w); const c0 = D.inCourse; D.inCourse = w => !/zzkw|blorp/.test(w);
  ok(/opts\.test \|\| opts\.noErr \|\| !u\.canKeep/.test(L0) && /kind: 'gap'[^\n]*canKeep: false/.test(L0), 'Keep mine in a unit test or on a gap');
  ok(!/keepMine\([^\n]*errorDrop|function keepLine\(i\) \{ D\.errorDrop/.test(L0 + rd('core/pages.js')), 'a kept answer leaves the mistakes');
  ok(D.keepOk('Estoy cansada hoy', ['Hoy estoy cansada.']) && !D.keepOk('cansada', ['cansada']) && !D.keepOk('zzkw blorp', ['Hoy estoy cansada.']), 'Keep mine on a good wording, not on one word or nonsense');
  note = 'Look at “estoy”: check the verb form.'; ok(!D.keepOk('Estoy cansada hoy', ['Hoy estoy cansada.']), 'Keep mine after a named fault');
  D.lang.grade = g0; D.lang.known = k0; D.inCourse = c0; }
[['Estoy un poco cansado', 'Hablo un poco de español.'], ['Siga derecho y gire', 'La biblioteca está enfrente del parque.'], ['Apuesto que Vale viene', 'Seguro que Vale viene mañana.']].forEach(([g, x]) => { const h = D.hintFor(g, [x]); ok(!/right too|wrong|Read the English/.test(h), 'a hint judges what it cannot know: ' + h); });
ok(/^The model has another order/.test(D.hintFor('hago la comida', ['la hago comida'].concat([])) || D.hintFor('la hago comida', ['hago la comida'])), 'order: ' + D.hintFor('la hago comida', ['hago la comida']));
ok(D.plainNote('The model has another word where you wrote "zzkw". Yours may be right too.', 'Mon zzkw est grand') === 'Not the model’s wording at the second word.' && D.plainNote('The words are right, but not in this order.', 'x') === 'The model has another order.' && D.plainNote('Look again at "a" and the words around it.', 'a') === '', 'notes of a grader that call another wording wrong');
/* ---- the QR square carries the place: read once with a reader, kept as a sum ---- */
/* ---- the level check: who knows the first four units starts at the fifth; few right and the first units missed starts at the first ---- */
{ const U = Array.from({ length: 12 }, (_, i) => ({ id: 'v' + i })), rows = U.flatMap((u, i) => [0, 1, 2].map(() => ({ unit: u.id, kind: 'type', ok: i < 4 }))); ok(D.levelCheck.startUnit(U, rows).id === 'v4', 'units 1 to 4 right: ' + D.levelCheck.startUnit(U, rows).id);
  const r2 = U.flatMap((u, i) => [0, 1].map(k => ({ unit: u.id, kind: 'type', ok: ![0, 6, 8].includes(i) && (i < 9 || k) }))); ok(D.levelCheck.startUnit(U, r2).id === 'v0', 'nothing right in unit 1 and 16 of 24: ' + D.levelCheck.startUnit(U, r2).id); }
/* ---- an empty tile, a cue said twice, accents that are the point of a lesson ---- */
ok(!D.orderChips({ x: 'Tu as combien de clés ?', chips: ['tu', 'as', 'combien', 'de', 'clés', ''] }, {}).includes(''), 'an empty tile');
D.lang = { code: 'fr', bcp: 'fr-FR', dir: 'ltr', name: 'French', fold: s => String(s).toLowerCase() }; { const S1 = { kind: 'gap', items: [{ q: 'J___', x: "J'achète" }] }, L1 = { id: 'l', sets: [S1, { kind: 'choose', items: [{ q: 'I buy', options: ["J'achète", "J'achéte", "J'achete"], answer: 0 }] }] }; ok(D.accentPoint({ lessons: [L1] }, S1), 'a lesson about accents takes them lightly'); ok(!D.accentPoint({ lessons: [{ id: 'm', sets: [{ kind: 'gap', items: [{ x: 'a' }] }] }] }, { kind: 'gap', items: [{ x: 'le' }, { x: 'la' }] }), 'accents strict without a reason'); ok(D.accentPoint({ lessons: [] }, { kind: 'gap', items: [{ x: 'donde' }, { x: 'dónde' }] }), 'a set of donde and dónde'); }
const qm = D.qrModules('https://matt-mccrea.github.io/Fluidez/juegos/#A1-1.1'); ok(qm.length === 33 && D.hash(qm.map(r => r.join('')).join('')) === '0e576164', 'the QR square: ' + D.hash(qm.map(r => r.join('')).join('')));
ok(D.qrModules('https://matt-mccrea.github.io/Fluidez/nederlands/#A1-12.10') && D.placeCode({ band: 'A1', n: 1, i: 1 }) === 'A1-1.1', 'the code of the place');

/* ---- which language is it ---- */
const C = { id: 'z', lessons: [{ intro: 'You can say where you live and what you like', words: [{ x: 'vivo', en: 'I live' }, { x: 'me llamo', en: 'my name is' }] }] }; D.loaded = () => [C]; D.currentChapter = () => C; D.lang = { code: 'es', bcp: 'es-CO', dir: 'ltr' };
ok(D.optLang(['Me llamo Ana.', 'Vivo aquí.']) === 'x' && D.optLang(['She lives here', 'I do not know']) === 'en', 'options: Spanish or English');
D.lang = { code: 'ru', bcp: 'ru-RU', dir: 'ltr' }; ok(D.guess('дом (house)') === 'x' && D.guess('house') === 'en', 'Russian by its letters');
ok(JSON.stringify(D.runsOf('say Как вас зову́т? to him')) === '[[4,19]]', 'a run of Cyrillic: ' + JSON.stringify(D.runsOf('say Как вас зову́т? to him')));

/* ---- control borders: 3 to 1 against page, paper and side column, in every theme, light and dark ---- */
const lum = h => { h = h.slice(1); if (h.length === 3) h = [...h].map(c => c + c).join(''); const v = [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16) / 255).map(c => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)); return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2]; };
const con = (a, b) => { a = lum(a); b = lum(b); return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05); }, vars = s => Object.fromEntries([...s.matchAll(/--([a-z-]+):\s*(#[0-9a-fA-F]{3,6})/g)].map(m => [m[1], m[2]]));
const css = rd('core/desk.css'), pick = (s, re) => vars((s.match(re) || [''])[0]);
LANGS.forEach(l => {
  const t = rd(l + '/theme.css'), light = { ...pick(css, /:root\{[^}]*\}/), ...pick(t, /:root\{[^}]*\}/) }, dark = { ...light, ...pick(css, /\[data-theme=dark\]\{[^}]*\}/), ...pick(t, /\[data-theme=dark\]\{[^}]*\}/) };
  [['light', light], ['dark', dark]].forEach(([n, v]) => { ['bg', 'paper', 'side'].forEach(k => ok(con(v.ctl, v[k]) >= 3, l + ' ' + n + ': control border on ' + k + ' is ' + con(v.ctl, v[k]).toFixed(2))); ok(con(v.accent, v.side) >= 3, l + ' ' + n + ': the app name on the side column'); });
  ok(/\.field,\.btn[^{]*\{border-color:var\(--ctl\)\}/.test(css), 'control borders');
  const h = rd(l + '/index.html'); ok(['tag', 'review', 'level', 'qr'].every(f => h.indexOf('core/' + f + '.js') > 0), l + '/index.html loads tag, review, level and qr'); ok(!/href="#page"/.test(h), l + ': the skip link goes to #page, which the router takes for a page');
});
/* ---- round 2: placing, hints, accents, look-ups ---- */
{ const U = Array.from({ length: 12 }, (_, i) => ({ id: 'w' + i })), rw = (known, hear) => U.flatMap((u, i) => ['choose', 'gap', 'type'].map(kind => ({ unit: u.id, kind, ok: i < known }))).concat(hear ? Array.from({ length: 5 }, () => ({ unit: 'w2', hear: 1, ok: false })) : []);
  [0, 3, 9, 11].forEach(k => ok(D.levelCheck.weakUnit(U, rw(k)).id === 'w' + k, 'the check places someone who knows ' + k + ' of 12 units at ' + D.levelCheck.weakUnit(U, rw(k)).id));
  const slip = rw(9); slip[0].ok = slip[4].ok = false; ok(D.levelCheck.weakUnit(U, slip).id === 'w9', 'a slip in units 1 and 2 sends someone who knows nine back'); ok(D.levelCheck.weakUnit(U, rw(9, true)).id === 'w9', 'listening from one unit decides the place'); }
ok(D.strictAcc({ x: '\u00e9' }) && D.strictAcc({ x: '\u00c7' }) && D.strictAcc({ x: 'caf\u00e9', strictAccents: 1 }) && !D.strictAcc({ x: 'caf\u00e9' }) && !D.strictAcc({ x: 'el' }), 'where the accent is the point it has to be right');
ok(D.dot('A chairde,') === 'A chairde,' && D.dot('How long?') === 'How long?', 'a full stop after a comma or a question mark');
(() => { /* French and Dutch with their real words: what is a plain mistake is never called possibly right */
  ['fr', 'nl'].forEach(l => {
    const app = { fr: 'francais', nl: 'nederlands', ga: 'gaeilge' }[l];
    vm.runInThisContext(fs.readFileSync(R + '../' + app + '/js/' + l + '-text.js', 'utf8')); vm.runInThisContext(rd('core/lite.js')); ['verbs', 'words'].forEach(n => vm.runInThisContext(fs.readFileSync(R + '../' + app + '/data/' + n + '.js', 'utf8')));
    D.script = () => Promise.resolve(); vm.runInThisContext(rd(l + '/lang.js')); D.loaded = () => []; D.currentChapter = () => null; const L = D.lang; pend.push(L.ready().then(() => {
      const bad = { fr: [['Je suis faim', "J'ai faim."], ['Je suis vingt ans', "J'ai vingt ans."], ["Je n'aime pas caf\u00e9", "Je n'aime pas le caf\u00e9."], ["J'adore musique", "J'adore la musique."], ['Sa fille est petite', 'Leur fille est petite.'], ["Je n'aime le caf\u00e9 pas", "Je n'aime pas le caf\u00e9."], ['Je suis de', 'Je suis de Leeds.'], ['Mon zzkw est grand', 'Mon appartement est grand.']],
        nl: [['Ik heb niet een sleutel', 'Ik heb geen sleutel.'], ['Ik wonen in Gent', 'Ik woon in Gent.'], ['De kat zit hinter de deur', 'De kat zit achter de deur.'], ['Ik niet woon in Zwolle', 'Ik woon niet in Zwolle.'], ['Ons ouders zijn aardig', 'Onze ouders zijn aardig.']] }[l], good = { fr: [], nl: [['De winkel is gesloten', 'De winkel is dicht.'], ['Mijn grootmoeder is oud', 'Mijn oma is oud.']] }[l];
      D.lang = L; D.grade = (g, it) => L.grade(g, it); bad.forEach(([g, x]) => { const h = D.hintFor(g, [x]); ok(!/may be right/.test(h) && h, l + ': no hint, or may be right: ' + g + ' / ' + h); }); good.forEach(([g, x]) => { const h = D.hintFor(g, [x]); ok(!/check|spelling|ends|wanted|missing|not needed/i.test(h), l + ': a right line is called a mistake: ' + g + ' / ' + h); });
      /* forms of one word (nl lesson 4: groot, grote) are an ending, not another word and not a word out of the list */
      if (l === 'nl') { [['De kamer is grote', 'De kamer is groot.'], ['Samir heeft een nieuwe bed', 'Samir heeft een nieuw bed.'], ['een groot kamer', 'een grote kamer']].forEach(([g, x]) => ok(/how it ends/.test(D.hintFor(g, [x])), 'nl: not called an ending: ' + g + ' / ' + D.hintFor(g, [x])));
        ok(L.grade('Ze wonen in Gent', { x: 'Zij wonen in Gent.' }).ok && L.grade('Woon jij hier?', { x: 'Woon je hier?' }).ok && !L.grade('Dit is jij boek', { x: 'Dit is je boek.' }).ok, 'nl: ze and zij, je and jij as the subject'); ok(/article/.test(D.hintFor('Het deur is open', ['De deur is open.'])), 'nl: de for het is the article: ' + D.hintFor('Het deur is open', ['De deur is open.'])); }
      /* de and het are graded lightly in an answer of three words or more (docs/dutch/PLAN.md) */
      if (l === 'nl') { const A = L.grade('De huis is groot', { x: 'Het huis is groot.' }), B = L.grade('Dit mooie huis is groot', { x: 'Dit mooi huis is groot.' }), C = L.grade('De mooie huis is groot', { x: 'Het mooie huis is groot.' });
        ok(A.ok && /^Right, but: het huis\.$/.test(A.note) && C.ok && /het mooie huis/.test(C.note), 'nl: de for het in a sentence is right with a note on the article: ' + JSON.stringify([A, C]));
        ok(!L.grade('de huis', { x: 'het huis' }).ok && !L.grade('Het huis', { x: 'De huis' }).ok && !L.grade('De huis is grote', { x: 'Het huis is groot.' }).ok && !L.grade('Het huis is groot', { x: 'Het huis is klein.' }).ok && !L.grade('Het huizen is groot', { x: 'Het huis is groot.' }).ok, 'nl: a short answer, another word or another fault is still wrong');
        ok(L.grade('Het huis is groot.', { x: 'Het huis is groot.' }).note === '' && !B.ok, 'nl: a right answer has no note; an adjective alone is still wrong'); }
      /* conversations: the page's own accepted() */ D.inCourse = () => false;
      { const pg = rd('core/pages.js'), sc = pg.slice(pg.indexOf("D.screen('part:scene'")), cut = (t, n) => { const a = t.search(new RegExp('\\n\\s*function ' + n + '\\(')); let d = 0, i = t.indexOf('{', a); for (; i < t.length; i++) { if (t[i] === '{') d++; else if (t[i] === '}' && !--d) break; } return t.slice(a, i + 1); }, line = v => (new RegExp('\\n\\s*var ' + v + ' = .*;').exec(sc) || [''])[0];
        const acc = new Function('D', cut(pg, 'fold') + cut(pg, 'toks') + line('STOP') + line('NUMEN') + ['contentWords', 'covers', 'numberMissing', 'accentFixes', 'accepted'].map(n => cut(sc, n)).join('') + 'return accepted;')(D);
        const T = { fr: { accept: ["Je n'aime pas le café.", "Non, je n'aime pas le café."], require: [] }, nl: { accept: ['Nee, ik ken de stad niet goed.', 'Nee, ik ken Zutphen niet.'], require: [] } }[l];
        const wrong = { fr: ["Je n'aime le café.", "Non, j'aime le café.", "Non, je n'aime pas and café.", "aime Je n'pas le café."], nl: ['Nee, ik ken de stad goed.', 'Nee, ken ik de stad niet goed.', 'Nee, ik ken the stad niet.'] }[l], right = { fr: ["Non, je n'aime pas trop le café."], nl: ['Nee, ik ken de stad helemaal niet.'] }[l];
        wrong.forEach(g => ok(!acc(T, g).ok, l + ': a conversation takes ' + g)); right.forEach(g => ok(acc(T, g).ok, l + ': a conversation refuses ' + g + ' ' + JSON.stringify(acc(T, g)))); }
      if (l === 'fr') { ok(/how it ends/.test(D.hintFor('Elle est sorti hier', ["Elle est sortie hier."])), 'fr: sortie is called unknown: ' + D.hintFor('Elle est sorti hier', ['Elle est sortie hier.'])); ok(D.grade('Qui est ce ?', { x: 'Qui est-ce ?' }).ok && /hyphen/.test(D.grade('Est ce que tu viens ?', { x: 'Est-ce que tu viens ?' }).note), 'fr: a missing hyphen'); }
      if (l === 'fr') [['Th\u00e9o \u00e0 un chien', 'Th\u00e9o a un chien.'], ['Le magasin est ferme', 'Le magasin est ferm\u00e9.'], ['ou', 'o\u00f9']].forEach(([g, x]) => ok(!L.grade(g, { x }).ok, 'fr: an accent that makes another word is forgiven: ' + g)); if (l === 'fr') ok(L.grade('mon ecole', { x: 'mon \u00e9cole' }).ok, 'fr: a forgotten accent that makes no other word is refused');
    }));
  });
})();
/* ---- markup that must not come back ---- */
const core = rd('core/core.js'), lesson = rd('core/lesson.js');
ok(!/bar\.style\.visibility/.test(core), 'the letters bar is hidden when there is no free place');
ok(!/'fb'\);\s*f\.setAttribute\('aria-live'/.test(lesson), 'feedback of a question is live'); ok(!/sumNode\.setAttribute\('aria-live'/.test(lesson), 'the lesson summary is live');
ok(!/Counted as right/.test(lesson + rd('core/pages.js')), 'an answer the learner accepts is counted as theirs'); ok(/u\.free \|\| s\.s !== 'shown'/.test(lesson), 'Redo clears free writing or answers that are right'); ok(/noErr/.test(rd('core/level.js')) && !/D\.(done|half)\(/.test(rd('core/level.js')), 'a level check keeps mistakes or ticks a step');
ok(!/Hear the question|Ask it out loud/.test(rd('core/pages.js')), 'labels of the speaking page');
ok(/bank\.dir = out\.dir = D\.lang\.dir/.test(lesson) && /q\.dir = D\.lang\.dir/.test(lesson), 'direction of word order and gap sentences');
ok(!/position:fixed/.test((css.match(/\.accentbar\{[^}]*\}/) || [''])[0]), 'the letters bar floats over the page'); ok(/glosslist/.test(rd('core/pages.js')), 'the words of a text stand open beside its questions'); ok(/font-style:normal/.test(rd('ar/theme.css')), 'slanted Arabic');
ok(!/docktab/.test(css + rd('core/dock.js')), 'a button floats over the page at middle widths'); LANGS.forEach(l => ok(/did not arrive/.test(rd(l + '/index.html')), l + ': a script that does not load is not said'));
const sizes = new Set([...css.matchAll(/font-size:([^;}]+)/g)].map(m => m[1])); ok(sizes.size <= 8, 'text sizes: ' + [...sizes].join(' '));
/* r3: a miss shows the whole sentence, the answer underlined, the learner's word struck; the Arabic reading in an English line is its own span after the Arabic; one face per desk */
D.lang = Object.assign({}, D.lang, { code: 'es', bcp: 'es-CO', dir: 'ltr', fold: s => String(s).toLowerCase() }); { const fx = D.fixLine('Si ___ en el Caribe. (vivir, yo)', 'viviera', 'tuviera'); ok(/<s class="fixwas">tuviera<\/s>.*<u class="fixok">viviera<\/u> en el Caribe\.<\/span>$/.test(fx), 'a gap miss is the whole sentence: ' + fx); }
ok(!/sndi::after/.test(rd('core/sound.js')) && /sndt/.test(rd('core/sound.js')), 'the Latin of Arabic in an English line is drawn inside the Arabic'); LANGS.forEach(l => ok(/\.face\{/.test(rd(l + '/theme.css')), l + ': the desk has no face of its own'));
ok(/held/.test(rd('core/core.js')) && !/document\.body\.classList\.remove\('nodock'\); rulesBox/.test(rd('core/dock.js')), 'a test offers its finish before it is checked, or the rules open the side column by themselves');
/* Greek: ; asks, \b knows Greek letters, none refuses what a reply must not say */
D.lang = Object.assign({}, D.lang, { code: 'el', bcp: 'el-GR', fold: s => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').normalize('NFC').toLowerCase() }); delete D.lang.check;
ok(D.check({ type: 'question' }, 'Πού μένεις;').pass && !D.check({ type: 'question' }, 'Μένω εδώ.').pass, 'Greek: ; is the question mark');
ok(D.check({ type: 'regex', pattern: '\\bσου\\b' }, 'γεια σου').pass && !D.check({ type: 'regex', pattern: '\\bσου\\b' }, 'γεια σουπερ').pass, 'Greek: \\b knows Greek letters');
ok(!D.check({ type: 'none', pattern: '\\bγεια σου\\b' }, 'Γεια σου, κύριε.').pass && D.check({ type: 'none', pattern: '\\bγεια σου\\b' }, 'Γεια σας, κύριε.').pass, 'Greek: none refuses a reply that says it');
ok(!D.check({ type: 'none', pattern: 'καλημέρα' }, 'καλημερα σας;').pass, 'Greek: none refuses the word typed without its accent');
D.lang = Object.assign({}, D.lang, { code: 'es' });
Promise.all(pend).then(() => { console.log(checks, 'checks,', fails ? fails + ' FAILED' : 'all good'); process.exit(fails ? 1 : 0); });
