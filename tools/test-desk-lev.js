// The Levantine desk (desk/lev): the Latin modes, answer checking (ʔ g q, Latin, script with and without marks), the gate's Levantine rules, and the
// build of a two-lesson sample unit (made in tools/desk/scratch/lev-desk, not in src). No browser. Run: nice -n 15 node tools/test-desk-lev.js
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm'), cp = require('child_process');
const R = path.join(__dirname, '..') + '/', SC = R + 'tools/desk/scratch/lev-desk/', SAMPLE = SC + 'sample', OUT = SC + 'out';
let fails = 0, n = 0; const ok = (c, m) => { n++; if (!c) { fails++; console.error('  FAIL ' + m); } };
const run = (args, env) => cp.spawnSync('nice', ['-n', '15', 'node'].concat(args), { cwd: R, encoding: 'utf8', env: Object.assign({}, process.env, env || {}), maxBuffer: 1 << 26 });

/* ---- the shared copies, the sample, the build ---- */
ok(run(['tools/lev/sync-desk.js', '--check']).status === 0, 'desk/lev/lib is a copy of tools/lev (run node tools/lev/sync-desk.js)');
fs.mkdirSync(SC, { recursive: true });
ok(run(['tools/desk/lev-sample.js', SAMPLE]).status === 0, 'the sample unit is written');
fs.rmSync(OUT, { recursive: true, force: true });
const env = { DESK_SRC: SAMPLE, DESK_OUT: OUT };
const b = run(['tools/desk/build.js', 'lev'], env); ok(b.status === 0 && /built 1 chapters for lev/.test(b.stdout), 'build lev: ' + b.stdout + b.stderr);
ok(run(['tools/desk/build-lookup-lev.js'], env).status === 0, 'the look-up data is built from the lexicon');
const g = run(['tools/desk/gate.js', 'lev', '--text', '--sample'], env); ok(g.status === 0 && /PASS/.test(g.stdout), 'gate lev --text --sample passes: ' + g.stdout.slice(-300));
const course = (() => { const c = { window: {} }; vm.runInNewContext(fs.readFileSync(OUT + '/desk/lev/data/course.js', 'utf8'), c); return c.window.DESK_COURSE; })();
ok(course.lang === 'lev' && course.chapters.length === 1 && course.chapters[0].id === 'a1-01' && course.chapters[0].lessons.length === 2, 'course.js lists the sample unit and its two lessons');
ok(course.speakerQ && course.speakerQ['Ṭāriq'] === 'mix' && course.speakers.Emma === 'f', 'course.js carries the speakers with their sex and their q');
const au = JSON.parse(run(['tools/desk/audio-list.js', 'lev'], env).stdout), lines = [].concat(...au.chapters.map(c => c.lines));
ok(lines.length > 15 && lines.every(l => l.say), 'every line to voice has its say respelling');
ok(lines.every(l => !/[قثذظ]/.test(l.say)), 'the voice is never sent ق ث ذ ظ');
ok(lines.some(l => /[أء]/.test(l.say)), 'a glottal stop is spelled with a hamza letter');
const pk = run(['tools/desk/build-packs.js', 'lev'], env); ok(pk.status === 0 && fs.existsSync(OUT + '/arabiya/data/packs-lev.js'), 'phone packs for lev go to packs-lev.js: ' + pk.stdout);
ok(run(['tools/desk/build-search.js', 'lev'], env).status === 0 && /DESK_SEARCH/.test(fs.readFileSync(OUT + '/desk/lev/data/search.js', 'utf8')), 'search data for lev');

/* ---- the gate's Levantine rules: each fault is named ---- */
{
  const bad = JSON.parse(fs.readFileSync(SAMPLE + '/ch01.json', 'utf8')), dir = SC + 'bad'; fs.mkdirSync(dir, { recursive: true });
  const T = bad.texts[0].paras[0];
  T[0] = Object.assign({}, T[0], { x: 'كِيفَك يا صاحب؟', tr: 'kīfak yā ṣāḥib?' });                  /* صاحب unmarked */
  T[1] = Object.assign({}, T[1], { tr: 'ismi lēla' });                                                 /* tr does not read as the letters */
  T[2] = Object.assign({}, T[2], { x: 'سَوْفَ أَرُوح.', tr: 'sawfa arūḥ.' });                           /* Standard Arabic */
  bad.texts[0].paras.push([{ x: 'أَنا مِن عَمّان.', tr: 'ana min ʕammān.', en: 'x' }, { x: 'أَنا مِن عَمّان.', tr: 'anā min ʕammān.', en: 'x' }, { x: 'عِنْدي ٣ كُتُب.', tr: 'ʕindi tlāte kutub.', en: 'x' }, { x: 'قالَ.', tr: 'gāl.', en: 'He said.', s: 'Emma' }]);   /* two readings of one line, digits, g from a speaker of ʔ */
  fs.writeFileSync(dir + '/ch01.json', JSON.stringify(bad)); fs.copyFileSync(SAMPLE + '/meta.json', dir + '/meta.json');
  const r = run(['tools/desk/gate.js', 'lev', '--text', '--sample'], { DESK_SRC: dir }), o = r.stdout;
  ok(r.status === 1, 'a unit with faults fails the gate');
  ok(/unmarked/.test(o), 'the gate names a consonant with no mark');
  ok(/tr does not read as the letters/.test(o), 'the gate names a tr that does not read as its letters');
  ok(/Standard Arabic in a dialect line/.test(o), 'the gate names a Standard Arabic word');
  ok(/two readings/.test(o), 'the gate names one line with two readings');
  ok(/digits in a spoken line/.test(o), 'the gate names digits in a spoken line');
  ok(/g in tr, but Emma says/.test(o), 'the gate names a g from a speaker of ʔ');
}

/* ---- prefixes before the article, ي and و as consonants (PLAN, Vowel marks): the gate takes them, the reader reads them ---- */
{
  const good = JSON.parse(fs.readFileSync(SAMPLE + '/ch01.json', 'utf8')), dir = SC + 'prefix'; fs.mkdirSync(dir, { recursive: true });
  good.texts[0].paras.push([['بِالسَّلامة', 'bis-salāme'], ['عَالدَّرَج', 'ʕad-daraj'], ['وْالشَّقّة', 'wish-shaʔʔa'], ['بِالْبيت', 'bil-bēt'], ['بِاللَّيل', 'bil-lēl'], ['عِيادة', 'ʕiyāde'], ['الدَّوام', 'id-dawām'], ['إِنْشَالله', 'inshalla'], ['إِنْ شاءَ اللّه', 'in shāʔ alla'], ['الْإِسْتودْيو', 'il-istūdyo'], ['مْباشَرة', 'mbāshara'], ['مِيتينْغ', 'mīting']].map(([x, tr]) => ({ x, tr, en: 'x' })));
  fs.writeFileSync(dir + '/ch01.json', JSON.stringify(good)); fs.copyFileSync(SAMPLE + '/meta.json', dir + '/meta.json');
  const r = run(['tools/desk/gate.js', 'lev', '--text', '--sample'], { DESK_SRC: dir });
  ok(!/unmarked|does not read/.test(r.stdout), 'the gate takes a prefix before al- and a sun letter, bil-lēl, and ي و before a long vowel with no mark: ' + r.stdout.slice(0, 400));
  const RD = require(R + 'tools/lev/read.js');
  ok(RD.matches('بِالسَّلامة', 'bis-salāme') && RD.matches('عَالدَّرَج', 'ʕad-daraj') && RD.matches('وْالشَّقّة', 'wish-shaʔʔa') && RD.matches('بِاللَّيل', 'bil-lēl') && RD.matches('عِيادة', 'ʕiyāde') && RD.matches('الدَّوام', 'id-dawām'), 'the reader reads them');
  const c5 = fs.readFileSync(R + 'tools/desk/src/lev/ch05.json', 'utf8');
  ok(!/عِيَادة|الدَّوَام/.test(c5), 'a1-05 has no mark on ي و before a long vowel letter');
}
/* ---- dialect voices on the tapes: dial + amm, recognition from A2 ---- */
{
  const mk = (band, lines, name) => {
    const c = JSON.parse(fs.readFileSync(SAMPLE + '/ch01.json', 'utf8')), dir = SC + name; fs.mkdirSync(dir, { recursive: true }); c.band = band;
    c.texts[0].paras.push(lines); fs.writeFileSync(dir + '/ch01.json', JSON.stringify(c)); fs.copyFileSync(SAMPLE + '/meta.json', dir + '/meta.json');
    return run(['tools/desk/gate.js', 'lev', '--text', '--sample'], { DESK_SRC: dir }).stdout;
  };
  const good = { x: 'چَيْف حالَك؟', tr: 'čēf ḥālak?', en: 'How are you?', dial: 'irbid', s: 'Emma', amm: { x: 'كَيْف حالَك؟', tr: 'kēf ḥālak?' } };
  const o1 = mk('A2', [good, { x: 'گال هيك.', tr: 'gāl hēk.', en: 'He said so.', dial: 'irbid', s: 'Emma', amm: { x: 'قال هيك.', tr: 'ʔāl hēk.' } }], 'dl-ok');
  ok(!/needs amm|recognition from A2|tr does not read|unmarked|Standard Arabic|g in tr|ث ذ ظ/.test(o1), 'a dial line with amm passes: č and g (from a speaker of ʔ) are exempt: ' + o1.slice(0, 500));
  const o2 = mk('A2', [Object.assign({}, good, { amm: undefined })], 'dl-noamm'); ok(/needs amm/.test(o2), 'a dial line without amm is named');
  const o3 = mk('A2', [Object.assign({}, good, { tr: 'kalb ḥālak?' })], 'dl-tr'); ok(/tr does not read as the letters \(irbid\)/.test(o3), 'a dial line is still read by the reader');
  const o4 = mk('A1', [good], 'dl-a1'); ok(/recognition from A2/.test(o4), 'a dial line in A1 is named');
  const o5 = mk('A2', [Object.assign({}, good, { amm: { x: 'سَوْفَ أَرُوح.', tr: 'sawfa arūḥ.' } })], 'dl-amm'); ok(/Standard Arabic in a dialect line/.test(o5), 'the amm line is checked as an Ammani line');
  const bd = { x: 'گال هيك.', tr: 'gāl hēk.', en: 'He said so.', dial: 'bedu', s: 'Emma', amm: { x: 'قال هيك.', tr: 'ʔāl hēk.' } };
  const o6 = mk('A2', [bd], 'dl-bedu'); ok(/dial: bedu is recognition from B1/.test(o6), 'bedu is refused before B1');
  const o7 = mk('B1', [bd, Object.assign({}, bd, { dial: 'karak', x: 'چيف حالَك؟', tr: 'čēf ḥālak?', amm: { x: 'كَيْف حالَك؟', tr: 'kēf ḥālak?' } }), Object.assign({}, bd, { dial: 'karak', amm: undefined })], 'dl-b1');
  ok(/needs amm/.test(o7) && !/recognition from B1|tr does not read|g in tr/.test(o7), 'bedu and karak from B1 read g and č, and need amm');
  const eg = mk('B1', [{ x: 'إزَّيَّك', tr: 'izzayyak', lev: 'كيفك', en: 'How are you?', dial: 'egy' }], 'dl-egy'); ok(/Egyptian lines belong in a dialect hear piece/.test(eg) && !/needs lev and en/.test(eg), 'dial egy is refused in a text, not for its lev and en');
  {
    const c = JSON.parse(fs.readFileSync(SAMPLE + '/ch01.json', 'utf8')), dir = SC + 'dl-egyh'; fs.mkdirSync(dir, { recursive: true }); c.band = 'B1';
    if ((c.hear || []).length) { c.hear[0].kind = 'dialect'; c.hear[0].paras.push([{ x: 'إزَّيَّك', tr: 'izzayyak', lev: 'كَيْفَك', en: 'How are you?', dial: 'egy' }]); }
    fs.writeFileSync(dir + '/ch01.json', JSON.stringify(c)); fs.copyFileSync(SAMPLE + '/meta.json', dir + '/meta.json');
    const oe = run(['tools/desk/gate.js', 'lev', '--text', '--sample'], { DESK_SRC: dir }).stdout;
    ok((c.hear || []).length && !/Egyptian lines belong|needs lev and en|dial must be egy/.test(oe), 'dial egy with lev and en passes in a dialect hear piece at B1: ' + (oe.match(/ERROR.*/g) || []).join(' | ').slice(0, 300));
  }
  {
    const sc = (name, band, turn) => { const c = JSON.parse(fs.readFileSync(SAMPLE + '/ch01.json', 'utf8')), dir = SC + name; fs.mkdirSync(dir, { recursive: true }); c.band = band; Object.assign(c.scenes[0].turns[0], turn); fs.writeFileSync(dir + '/ch01.json', JSON.stringify(c)); fs.copyFileSync(SAMPLE + '/meta.json', dir + '/meta.json'); return run(['tools/desk/gate.js', 'lev', '--text', '--sample'], { DESK_SRC: dir }).stdout; };
    const eg = { npc: 'جَمَل كْبير.', tr: 'gamal kbīr.', dial: 'egypt', amm: { x: 'جَمَل كْبير.', tr: 'jamal kbīr.' } };
    ok(!/needs amm|tr does not read|recognition from/.test(sc('dl-sc1', 'A2', eg)), 'a scene turn with dial egypt reads ج as g and carries amm');
    ok(/needs amm/.test(sc('dl-sc2', 'A2', Object.assign({}, eg, { amm: undefined }))), 'a scene turn with dial needs amm');
    ok(/recognition from A2/.test(sc('dl-sc3', 'A1', eg)), 'a scene turn with dial is refused in A1');
    ok(/tr does not read as the letters/.test(sc('dl-sc4', 'A2', { npc: 'جَمَل كْبير.', tr: 'gamal kbīr.' })), 'ج as g is read only in a line marked egypt or egy');
    ok(/belongs in a dialect hear piece/.test(sc('dl-sc5', 'B1', Object.assign({}, eg, { dial: 'egy' }))), 'dial egy is refused in a scene');
  }
  const SY = require(R + 'tools/lev/say.js'), RD = require(R + 'tools/lev/read.js');
  ok(SY.say('čēf') === 'تْشَيْف' && RD.matches('چَلْب', 'čalb') && RD.matches('چَلْب', 'kalb', { loose: true }) && !RD.matches('كَلْب', 'čalb'), 'č: the reader reads چ, say.js spells it ت + ش');
  const vf = JSON.parse(fs.readFileSync(R + 'tools/lev/src/verbs.json', 'utf8')), hb = vf.find(v => v.x === 'حَبّ'), it = vf.find(v => v.x === 'اتَّصَل');
  const triple = []; vf.forEach(v => ['past', 'subj', 'pres', 'imp'].forEach(t => Object.values(v[t] || {}).forEach(f => { if (/(.)\1\1/.test(f.replace(/sh|kh|gh/g, m => m[0].toUpperCase())) || /[aiu]{2,}/.test(f.replace(/[āīūēō]/g, '-'))) triple.push(v.tr + ' ' + f); })));
  ok(!triple.length, 'no verb form has three of a letter or a doubled short vowel: ' + triple.slice(0, 5).join(', '));
  ok(vf.find(v => v.tr === 'ʔarrar').pres.inti === 'bitʔarreri' && require(R + 'tools/lev/conj.js').conj({ past: 'iqtaraḥ', pres: 'biqtiriḥ', form: 'VIII' }).pres.inti === 'bitiqtirḥi', 'ʔarriri, not ʔarrri; qtirḥi, not qtiirḥi');
  { const CJ = require(R + 'tools/lev/conj.js'), ap = (p, pr, f) => CJ.conj({ past: p, pres: pr, form: f }).ap;
    ok(ap('ʕaʔʔab', 'biʕaʔʔib', 'II').f === 'mʕaʔʔbe' && ap('ʕaʔʔab', 'biʕaʔʔib', 'II').pl === 'mʕaʔʔbīn' && ap('tnaʔʔal', 'bitnaʔʔal', 'V').f === 'mitnaʔʔle' && ap('anjaz', 'binjiz', 'IV').m === 'munjiz' && ap('ḥallal', 'biḥallil', 'II').f === 'mḥallile' && ap('sāʕad', 'bisāʕid', 'III').f === 'msāʕde' && ap('tsāʕad', 'bitsāʕad', 'VI').f === 'mitsāʕde' && ap('tarjam', 'bitarjim', 'Iq').f === 'mtarjme', 'participles: the i drops before -e and -īn in Forms II to VI and Iq; IV is mu-'); }
  { const CJ = require(R + 'tools/lev/conj.js'), cj = (p, pr, f) => CJ.conj({ past: p, pres: pr, form: f });
    ok(cj('saddad', 'bisaddid', 'II').ap.pl === 'msaddidīn' && cj('tʕāfa', 'bitʕāfa', 'VI').past.ana === 'tʕāfēt' && cj('ḥaka', 'biḥki', 'I').past.inta === 'ḥakēt' && cj('istahbal', 'bistahbil', 'X').pres.inti === 'bitistahbili' && cj('irtabaṭ', 'birtibiṭ', 'VIII').ap.m === 'mirtibiṭ' && cj('iʕtabar', 'biʕtbir', 'VIII').ap.m === 'miʕtbir', 'saddad, tʕāfēt (VI keeps ā), X and VIII as the band-read units have them'); }
  const wz = vf.find(v => v.x === 'وَزَن'); ok(wz && wz.past.huwwe === 'wazan' && wz.pres.huwwe === 'būzin' && wz.pres.inta === 'bitūzin' && wz.imp.inta === 'ūzin', 'wazan gives būzin, bitūzin');
  const lexv = JSON.parse(fs.readFileSync(R + 'tools/lev/src/lexicon.json', 'utf8')); ok(lexv.filter(o => o.pos === 'verb' && o.prTr && !(o.pr && require(R + 'tools/lev/read.js').matches(o.pr, o.prTr))).length === 0, 'every verb present in the lexicon is read by the reader');
  ok(hb.pres.huwwe === 'biḥibb' && it.pres.inta === 'bittiṣil' && it.pres.inti === 'bittiṣli' && it.imp.inti === 'ittiṣli', 'ḥabb gives biḥibb and ittaṣal bittiṣil');
}
/* ---- the learned letters ث ذ ظ: the forms of a learned verb are accepted, a word the lexicon lacks is not ---- */
{
  const c = JSON.parse(fs.readFileSync(SAMPLE + '/ch01.json', 'utf8')), dir = SC + 'lrn'; fs.mkdirSync(dir, { recursive: true });
  c.texts[0].paras.push([['تْكَذِّب', 'tkazzib'], ['بْكَذِّب', 'bkazzib'], ['كَذَّبْت', 'kazzabt'], ['مْكَذِّب', 'mkazzib'], ['تَكْذيب', 'takzīb'], ['بِتْذَكِّر', 'bitzakkir']].map(([x, tr]) => ({ x, tr, en: 'x' })));
  fs.writeFileSync(dir + '/ch01.json', JSON.stringify(c)); fs.copyFileSync(SAMPLE + '/meta.json', dir + '/meta.json');
  const o = run(['tools/desk/gate.js', 'lev', '--text', '--sample'], { DESK_SRC: dir }).stdout;
  ok(!/outside the lexicon/.test(o), 'the forms of a learned verb (كذّب, ذكّر), its participle and verbal noun pass the learned-letter rule: ' + (o.match(/.*outside the lexicon.*/g) || []).join(' | '));
  const c2 = JSON.parse(JSON.stringify(c)); c2.texts[0].paras.pop(); c2.texts[0].paras.push([['أَثَّرَت', 'ʔassarat'], ['بِأَثِّر', 'biʔassir'], ['تَأْثير', 'taʔsīr'], ['إِنْجْلِيزِيّة', 'inglīziyye'], ['إِنْكْلِيز', 'ʔinglīz'], ['الْإِنْجْلِيزِيّة', 'il-inglīziyye'], ['بِإِنْجْلِيزي', 'bi-inglīzi']].map(([x, tr]) => ({ x, tr, en: 'x' })));
  fs.writeFileSync(dir + '/ch01.json', JSON.stringify(c2));
  const o2 = run(['tools/desk/gate.js', 'lev', '--text', '--sample'], { DESK_SRC: dir }).stdout;
  ok(!/ERROR: .*(outside the lexicon|g in tr|does not read|unmarked)/.test(o2), 'forms of أثّر and إنجليزي pass the gate (learned letters, loan g, reading): ' + (o2.match(/ERROR.*/g) || []).join(' | '));
  c.texts[0].paras.push([{ x: 'ظَقْظَق', tr: 'ẓaqẓaq', en: 'x' }]); fs.writeFileSync(dir + '/ch01.json', JSON.stringify(c));
  ok(/outside the lexicon/.test(run(['tools/desk/gate.js', 'lev', '--text', '--sample'], { DESK_SRC: dir }).stdout), 'a word with ث that the lexicon lacks is still refused');
}
/* a typed item carries script and dict to grading, and the letters lesson says script: true */
{
  const ls = fs.readFileSync(R + 'desk/core/lesson.js', 'utf8');
  ok(/D\.grade\(given, \{[^}]*script: it\.script[^}]*dict: it\.dict/.test(ls), 'lesson.js passes script and dict to grading');
  const c1 = JSON.parse(fs.readFileSync(R + 'tools/desk/src/lev/ch01.json', 'utf8')), lt = c1.lessons.find(l => /^Letters/.test(l.title));
  ok(lt && lt.sets.filter(s => s.kind === 'type' || s.kind === 'gap').every(s => s.items.every(i => i.script === true)), 'the letters lesson marks every type and gap item script: true');
  ok(run(['tools/desk/check-models.js', 'lev']).status === 0, 'check-models lev: every model as script and as Latin');
}

/* ---- the desk in node: lite.js, hand.js, the reader, the conjugator, lang.js ---- */
const W = {}; W.window = W; W.console = console; W.Promise = Promise; W.setTimeout = setTimeout; W.document = { addEventListener() {}, createElement: () => ({}) };
const ctx = vm.createContext(W), load = f => vm.runInContext(fs.readFileSync(R + f, 'utf8'), ctx, { filename: f });
let CH = null; const store = {};
W.Desk = { script: f => { const p = path.normalize(OUT + '/desk/lev/' + f).split('?')[0]; vm.runInContext(fs.readFileSync(p, 'utf8'), ctx); return Promise.resolve(); }, currentChapter: () => CH, dot: String, search: { load: () => Promise.resolve() }, chapter() {},
  check: (c, text) => ({ pass: true, detail: '' }), get: (k, d) => d };
['arabiya/js/ar-text.js', 'desk/lev/lib/read.js', 'desk/lev/lib/conj.js', 'desk/core/lite.js', 'desk/core/hand.js', 'desk/lev/lang.js'].forEach(load);
const L = W.Desk.lang, AR = W.AR;
ok(L.code === 'lev' && L.bcp === 'ar-JO' && L.dir === 'rtl', 'the adapter is lev, ar-JO, right to left');
ok(typeof L.latinMode === 'function' && typeof L.typeNoteFor === 'function', 'the adapter gives the Latin modes');

/* Latin modes: by band and by part */
{
  const el = (...sels) => ({ closest: s => (sels.some(x => s.split(',').indexOf(x) >= 0) ? {} : null) }), at = (band, part, e) => L.latinMode({ band }, part, e);
  ok(at('A1', 'lesson', el('.tbl')) === 'show' && at('A1', 'story', null) === 'show' && at('A1', 'scene', null) === 'show', 'A1: the Latin is shown under every line');
  ok(at('A2', 'lesson', null) === 'show' && at('A2', 'story', null) === 'tap' && at('A2', 'texts', null) === 'tap' && at('A2', 'scene', null) === 'tap' && at('A2', 'talk', null) === 'tap', 'A2: lessons show, lines are on tap');
  ok(at('B1', 'lesson', el('.words2')) === 'show' && at('B1', 'lesson', null) === 'tap' && at('B1', 'story', null) === 'tap', 'B1: word lists show, the rest is on tap');
  ok(at('B2', 'lesson', el('.words2')) === 'off' && at('B2', 'lesson', null) === 'off' && at('B2', 'hear', null) === 'tap', 'B2: only the look-up and a tap');
  ok(at('A2', 'test', null) === 'off' && at('A1', 'test', null) === 'show' && at('B2', 'lesson', el('.set')) === 'off' && at('B2', 'test', el('.fb')) === 'show', 'exercises: feedback only from A2');
  ok(/Arabic or Latin/.test(L.typeNoteFor('A1', 'lesson')) && /Arabic letters/.test(L.typeNoteFor('B1', 'listen')) && !/Latin/.test(L.typeNoteFor('B1', 'listen')), 'the type note: Latin from A1, script only for a dictation from B1');
  const snd = fs.readFileSync(R + 'desk/core/sound.js', 'utf8');
  ok(/L\.latinMode/.test(snd) && /By level/.test(snd) && /data-snd-tap/.test(snd), 'sound.js has the three modes and the tap');
}

/* answer checking */
{
  const g = (x, given, extra) => L.grade(given, Object.assign({ x, tr: extra && extra.tr }, extra || {}));
  const coffee = { tr: 'ʔahwe' }, X = 'قَهْوة';
  ['ʔahwe', 'ahwe', 'qahwe', 'gahwe', '2ahwe', "'ahwe", 'ahweh', 'Ahwe', 'قَهْوة', 'قهوة', 'قهوه', 'أهوة', 'اهوة', 'ءهوة', 'گهوة'].forEach(a => ok(g(X, a, coffee).ok, 'ق as ʔ, g or q, Latin or script, marks or none: ' + a));
  ['kahwe', 'bahwe', 'قهوتان', 'كهوة', 'ʔahwe ktīr'].forEach(a => ok(!g(X, a, coffee).ok, 'a wrong answer is wrong: ' + a));
  ok(/Many men in Amman say g/.test(g(X, 'gahwe', coffee).note) && g(X, 'ʔahwe', coffee).note === '', 'g gets the note, ʔ none');
  const biddi = { tr: 'biddi ʔahwe' }, B = 'بِدّي قَهْوة';
  ['biddi ʔahwe', 'biddi ahwe', 'bidi 2ahwe', 'biddi qahwe', 'biddi-ahwe', 'بدي قهوة', 'بِدّي قَهوة', 'بدي أهوة', 'بدي گهوة'].forEach(a => ok(g(B, a, biddi).ok, 'a line, any common way: ' + a));
  ok(!g(B, 'biddak ahwe', biddi).ok && !g(B, 'بدك قهوة', biddi).ok, 'the wrong person is wrong');
  const bet = { tr: 'bēt' };
  ['bēt', 'bet', 'beet', 'beit', 'bayt', 'بَيْت', 'بيت'].forEach(a => ok(g('بَيْت', a, bet).ok, 'ē typed e, ee, ei, ay: ' + a));
  const yesh = { tr: 'raḥ arūḥ ʕa-l-bēt' }, T = 'رَحْ أَرُوح عالبَيْت';
  ['raḥ arūḥ ʕal-bēt', 'rah aruh 3albet', 'raḥ aroh ʕalbēt', 'رح اروح عالبيت', 'راح أروح ع البيت', 'رَح أَرُوح على البيت'].forEach(a => ok(g(T, a, yesh).ok, 'the future word, ʕa- joined or apart: ' + a));
  ok(g('راحُوا', 'راحو', { tr: 'rāḥu' }).ok && g('راحُوا', 'راحوا', { tr: 'rāḥu' }).ok && g('بَيْتُه', 'بيتو', { tr: 'bēto' }).ok && g('بَيْتُه', 'bēto', { tr: 'bēto' }).ok, 'ـو and ـوا for they, ـه or ـو for his');
  ok(!g('كْبير', 'kbir', { tr: 'kbīr', script: true }).ok && /Arabic letters/.test(g('كْبير', 'kbir', { tr: 'kbīr', script: true }).note) && g('كْبير', 'كبير', { tr: 'kbīr', script: true }).ok, 'a script only item refuses Latin and takes the letters');
  CH = { band: 'B1' }; ok(!g('بَيْت', 'bet', { tr: 'bēt', dict: 1 }).ok && g('بَيْت', 'بيت', { tr: 'bēt', dict: 1 }).ok, 'a dictation from B1 is typed in Arabic letters');
  CH = { band: 'A1' }; ok(g('بَيْت', 'bet', { tr: 'bēt', dict: 1 }).ok, 'a dictation at A1 takes Latin'); CH = null;
  ok(L.latin.only('bēt') && !L.latin.only('بيت') && L.latin.best('bet', ['بَيْت']) === 'بَيْت', 'the Latin helper: only, best');
  /* what a writing check or a scene turn asks for */
  const has = (needle, text) => L.holds(text, needle);
  ok(has('بَيْت', 'أنا بالبيت') && has('بَيْت', 'ع البيت') && has('بَيْت', 'bil-bēt') && has('بَيْت', 'ʕal-bet') && has('بَيْت', 'w-bēt') && !has('بَيْت', 'bint'), 'a needle in either script, with w-, b-, ʕa-, il- in front');
  ok(has('دْرُس', 'وبَدْرُس عَرَبي') && has('شْتْغِل', 'وْبَشْتْغِل بِمَدْرَسة') && has('دْرُس', 'wbadrus') && !has('دْرُس', 'مَدْرَسة'), 'a stem needle is found with w- and b- in front, and not inside another word');
  ok(g('بِدْرُس', 'budrus', { tr: 'bidrus' }).ok && g('بِدْرُس', 'bodros', { tr: 'bidrus' }).ok && g('بِتِدْرُس', 'btudrus', { tr: 'bitidrus' }).ok && g('يِدْرُس', 'yudrus', { tr: 'yidrus' }).ok && g('عَفْوًا', 'afwan', { tr: 'ʕafwan' }).ok, 'typed u or o for i, bit- as bt-, tanwin on alif');
  ok(has('بِدْرُس', 'وْبِدْرُس عَرَبي') && has('بِدْرُس', 'وبدرس') && !has('بِدْرُس', 'درس'), 'a needle that starts with بِ is found after w-');
  ok(has('شَهْر', 'marra bish-shahr') && has('دَرَج', 'ʕad-daraj') && !has('شَهْر', 'bish-shaʕr'), 'a Latin needle is found after a prefix and an assimilated article');
  ok(has('اِسْمي', 'ismi Emma') && has('شُو', 'shu ismak') && has('مَرْحَبا', 'marhaba'), 'a needle in a Latin line');
}

/* look-up and verb tables */
(async () => {
  await L.ready();
  const find = async q => (await L.lookup(q, { word: true }))[0];
  const c1 = await find('بَيْت'), c2 = await find('bēt'), c3 = await find('ʔahwe');
  ok(c1 && c1.x === 'بيت' && /bēt/.test(c1.info), 'look-up of بَيْت gives the word with its Latin: ' + JSON.stringify(c1));
  ok(c2 && c2.x === 'بيت', 'look-up by the sound bēt finds the word');
  ok(c3 && /قَهْوة|قهوة/.test(c3.x), 'look-up by the sound ʔahwe finds قَهْوة');
  const f = L.conj.find('كَتَب'), t = f.length ? L.conj.tables(f[0].inf) : [];
  ok(f.length && t.length >= 5, 'the verb كَتَب has its tables');
  const past = t.find(x => x.id === 'past'), subj = t.find(x => x.id === 'subj'), fut = t.find(x => x.id === 'fut'), imp = t.find(x => x.id === 'imp');
  ok(past && past.rows[0][1] === 'katabt' && past.rows[3][1] === 'katab' && past.rows[4][1] === 'katbat', 'the past of katab: ' + JSON.stringify(past && past.rows.slice(0, 5)));
  ok(subj && /^akt[eu]b$/.test(subj.rows[0][1]) && fut && fut.rows[0][1] === 'raḥ ' + subj.rows[0][1] && imp && /^[iu]kt[eu]b$/.test(imp.rows[0][1]), 'the bare present, the future and the command: ' + JSON.stringify([subj && subj.rows[0], fut && fut.rows[0], imp && imp.rows[0]]));
  const cj = W.LevConj.conj({ past: 'katab', pres: 'biktub', form: 'I' });
  ok(cj.past.hiyye === 'katbat' && cj.pres.ana === 'baktub', 'the conjugator is in the page');
  console.log('desk lev: ' + n + ' checks, ' + fails + ' failed');
  process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
