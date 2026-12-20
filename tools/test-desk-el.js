// The Greek desk (desk/el): lang.js (bare, Latin keys, grading, verb tables), the gate's Greek checks, the twice mode of listening.
// Needs desk/el/data/course.js and search.js (tools/desk/build.js el, build-search.js el). Run: nice -n 15 node tools/test-desk-el.js
'use strict';
const fs = require('fs'), path = require('path'), cp = require('child_process'), R = path.join(__dirname, '..') + '/';
let fails = 0, n = 0; const ok = (c, m) => { n++; if (!c) { fails++; console.error('  FAIL ' + m); } };
const { make } = require('./desk/lite-run');

(async () => {
  const E = make('el'), L = E.lang, W = E.W;
  /* ---- the adapter ---- */
  ok(L.code === 'el' && L.bcp === 'el-GR' && L.name === 'Greek' && L.practice.name === 'Áptaista' && L.practice.url === '../../ellinika/', 'el: code, bcp, name and phone app');
  ok(L.audioBase === 'https://matt-mccrea.github.io/fluidez-audio-el/', 'el: audio base');
  const B = x => L.fold(x);
  ok(B('Καλημέρα') === 'καλημερα', 'fold drops the tonos and the capital: ' + B('Καλημέρα'));
  ok(B('ΐ ΰ ϊ ϋ') === 'ι υ ι υ', 'fold drops the diaeresis too');
  ok(L.accents.indexOf('ά') >= 0 && L.accents.indexOf('ΰ') >= 0 && L.accents.indexOf('ς') >= 0, 'accent bar has the tonos vowels and ς');
  /* Latin keys as a Greek keyboard puts the letters */
  const G = L.toGreek;
  ok(G('kalhmera') === 'καλημερα', 'keys: kalhmera -> ' + G('kalhmera'));
  ok(G('kal;hmera') === 'καλήμερα', 'keys: ; before a vowel is the tonos');
  ok(G('P;vw') === 'Πώς', 'keys: capital P, ; v is ώ, w is ς: ' + G('P;vw'));
  ok(G(':i') === 'ϊ' && G(':y') === 'ϋ', 'keys: : before i or y is the diaeresis');
  ok(G('qa') === ';α' && G('ujeta') === 'θξετα', 'keys: q is ; , u is θ, j is ξ');
  ok(G('kalos') === 'καλοσ' || G('kalos') === 'καλος', 'keys: s at the end of a pasted word is final: ' + G('kalos')); ok(G('kalw') === 'καλς', 'keys: w is ς');
    /* grading */
  ok(L.grade('καλημέρα', { x: 'καλημέρα' }).ok && !L.grade('καλημέρα', { x: 'καλημέρα' }).near, 'grade: exact');
  let g = L.grade('καλημερα', { x: 'καλημέρα' }); ok(g.ok && g.near && /accent goes on/.test(g.note), 'grade: no tonos is near, with the accent said: ' + g.note);
  g = L.grade('καλήμερα', { x: 'καλημέρα' }); ok(g.ok && g.near && /accent/.test(g.note), 'grade: the tonos on the wrong vowel is near: ' + g.note);
  g = L.grade('ποτε', { x: 'πότε' }); ok(g.ok && g.near, 'grade: πότε without its tonos is near');
  g = L.grade('ποτέ', { x: 'πότε' }); ok(!g.ok && !g.near, 'grade: ποτέ for πότε is another word, wrong: ' + JSON.stringify(g));
  g = L.grade('που', { x: 'πού' }); ok(!g.ok, 'grade: που for πού is wrong');
  g = L.grade('Καλώς', { x: 'καλώς' }); ok(g.ok, 'grade: a capital is fine');
  g = L.grade('καλωσ', { x: 'καλώς' }); ok(g.ok, 'grade: σ typed for the final ς is accepted');
  g = L.grade('γράφι', { x: 'γράφει' }); ok(!g.ok, 'grade: ι for ει is a spelling mistake, wrong');
  g = L.grade('kalhmera', { x: 'καλημέρα' }); ok(g.ok, 'grade: Latin keys are read as Greek: ' + JSON.stringify(g));
  g = L.grade('kalhm;era', { x: 'καλημέρα' }); ok(g.ok && g.near, 'grade: Latin keys with the accent in the wrong place are near');
  g = L.grade('hello', { x: 'καλημέρα' }); ok(!g.ok, 'grade: a Latin word that makes no sense is wrong');
  /* ---- verb tables ---- */
  await L.ready();
  const T = inf => { const t = {}; (L.conj.tables(inf) || []).forEach(x => { t[x.id] = x; }); return t; };
  const f = (t, id, i) => t[id] && t[id].rows[i] && t[id].rows[i][1];
  let t = T('γράφω'); const ids = Object.keys(t).join(' ');
  ok(ids.indexOf('pres aor impf futc futs subj imp perf plup mp-pres mp-impf mp-aor mp-subj mp-imp other') === 0, 'γράφω: tenses in the planned order: ' + ids);
  ok(f(t, 'pres', 0) === 'γράφω' && f(t, 'pres', 5) === 'γράφουν', 'γράφω present');
  ok(f(t, 'aor', 0) === 'έγραψα' && f(t, 'impf', 0) === 'έγραφα', 'γράφω aorist and imperfect');
  ok(f(t, 'futc', 0) === 'θα γράφω' && f(t, 'futs', 2) === 'θα γράψει', 'γράφω future continuous and simple');
  ok(/^να γράφω, να γράψω$/.test(f(t, 'subj', 0)), 'γράφω να forms: ' + f(t, 'subj', 0));
  ok(f(t, 'imp', 0) === 'γράφε' && f(t, 'imp', 2) === 'γράψε' && t.imp.rows.length === 4, 'γράφω commands');
  ok(f(t, 'perf', 0) === 'έχω γράψει' && f(t, 'plup', 3) === 'είχαμε γράψει', 'γράφω perfect and pluperfect');
  ok(f(t, 'mp-pres', 2) === 'γράφεται' && f(t, 'mp-aor', 0) === 'γράφτηκα', 'γράφω medio-passive');
  ok(['γράψει', 'γραμμένος', 'γράφοντας'].indexOf(f(t, 'other', 0)) >= 0, 'γράφω other forms: ' + f(t, 'other', 0));
  t = T('αγαπάω'); ok(f(t, 'pres', 0) === 'αγαπάω' && f(t, 'aor', 0) === 'αγάπησα' && f(t, 'impf', 0) === 'αγαπούσα' && f(t, 'perf', 5) === 'έχουν αγαπήσει', 'αγαπάω forms');
  t = T('έρχομαι'); ok(f(t, 'pres', 2) === 'έρχεται' && f(t, 'aor', 0) === 'ήρθα' && f(t, 'futs', 0) === 'θα έρθω' && !t['mp-pres'], 'έρχομαι: aorist ήρθα, no medio-passive set');
  t = T('είμαι'); ok(f(t, 'pres', 0) === 'είμαι' && f(t, 'impf', 2) === 'ήταν' && !t.aor && !t.perf, 'είμαι: present, imperfect, no aorist and no perfect: ' + Object.keys(t).join(' '));
  ok(f(t, 'other', 0) === 'όντας', 'είμαι gerund όντας');
  /* look-up: a form finds its verb, with the English */
  const found = await L.lookup('έγραψα'); ok(found.some(c => c.x === 'γράφω'), 'look-up: έγραψα finds γράφω');
  const w2 = await L.lookup('writes'); ok(Array.isArray(w2), 'look-up by English runs');
  ok((L.conj.find('ηρθα') || []).some(v => v.inf === 'έρχομαι'), 'verbs page: ηρθα (no accents) finds έρχομαι');
  ok((L.conj.find('γράφεται') || []).some(v => v.inf === 'γράφω'), 'verbs page: a medio-passive form finds its verb');

  /* ---- audio: every unit with recordings is named in the course index (else its clips never load), and cells are spoken without their gloss ---- */
  const cw = {}; require('vm').runInNewContext(fs.readFileSync(R + 'desk/el/data/course.js', 'utf8'), { window: cw });
  const maps = fs.readdirSync(R + 'desk/el/data/audio').map(x => x.slice(0, -3)), left = maps.filter(x => (cw.DESK_COURSE.audio || []).indexOf(x) < 0);
  ok(maps.length >= 79 && !left.length, 'course.js leaves out the recordings of ' + left.join(' ') + ' (run node tools/desk/build.js el after the audio build)');
  ok(L.sayAs('Α α') === 'άλφα' && L.sayAs('ακόμα (akóma), still') === 'ακόμα' && L.sayAs('γάλα (ghála), milk; γυναίκα (yinéka), woman') === 'γάλα, γυναίκα' && L.sayAs('μπ') === '' && L.sayAs('Το σπίτι μου.') === 'Το σπίτι μου.', 'sayAs: what is heard for a table cell');
  ok(/fluidez-audio-el\/phone\/$/.test(L.practice.audio.base) && L.practice.audio.strip === 'audio/', 'the phone recordings are fetched from the audio repo');

  /* ---- the gate's Greek checks ---- */
  const sample = JSON.parse(fs.readFileSync(R + 'tools/desk/fixtures/el-ch01.json', 'utf8')), dir = R + 'tools/desk/scratch/el-code/test-src/';
  fs.mkdirSync(dir, { recursive: true }); fs.copyFileSync(R + 'tools/desk/src/el/meta.json', dir + 'meta.json');
  const gate = (mut, id) => {
    const c = JSON.parse(JSON.stringify(sample)); if (id) { c.id = id; c.n = +id.slice(-2); } mut && mut(c);
    fs.readdirSync(dir).filter(x => /^ch/.test(x)).forEach(x => fs.unlinkSync(dir + x)); fs.writeFileSync(dir + 'ch01.json', JSON.stringify(c));
    const r = cp.spawnSync('nice', ['-n', '15', 'node', R + 'tools/desk/gate.js', 'el', '--sample', '--text'], { env: Object.assign({}, process.env, { DESK_SRC: dir }), encoding: 'utf8' });
    return { pass: r.status === 0, out: r.stdout };
  };
  const line = c => c.story[0].paras[1][0];
  ok(gate().pass, 'gate: the sample passes');
  let r = gate(c => { line(c).x = 'Γεια σου, Ελένη. Εγώ είμαι ο Στελιος.'; });
  ok(!r.pass && /no tonos on Στελιος/.test(r.out), 'gate: a word with no tonos is refused');
  r = gate(c => { line(c).x = 'Γεια σου, Ελένη. Εγώ είμαι ο Στέλιός.'; });
  ok(!r.pass && /two accents on Στέλιός/.test(r.out), 'gate: two accents on a word is refused');
  r = gate(c => { line(c).x = 'Γεια σου, Ελένη. Εγώ είμαι ό Στέλιος.'; });
  ok(!r.pass && /one-syllable word: ό/.test(r.out), 'gate: a tonos on a one-syllable word is refused');
  r = gate(c => { line(c).x = 'Γεια σου, Ελένη. Εγώ είμαι ο Στέλιoς.'; });   // a Latin o
  ok(!r.pass && /Latin letter inside the Greek word/.test(r.out), 'gate: a Latin letter inside a Greek word is refused');
  r = gate(c => { line(c).x = 'Γεια σου, Ελένη. Εγώ είμαι ο Στέλιοσ.'; });
  ok(!r.pass && /final σ, write ς/.test(r.out), 'gate: σ at the end of a word is refused');
  r = gate(c => { line(c).x = 'Γεια σου, Ελένη. Εγώ είμαι ο Στέλιοςα.'; });
  ok(!r.pass && /ς inside a word/.test(r.out), 'gate: ς inside a word is refused');
  r = gate(c => { line(c).x = 'Γεια σου, Ελένη. Το όνομά μου είναι Στέλιος.'; });
  ok(r.pass, 'gate: a double accent before an enclitic is right (το όνομά μου): ' + r.out);
  r = gate(c => { line(c).x = 'Γεια σου, Ελένη. Διάβασέ το, παρακαλώ. Δώσε μού το.'; });
  ok(r.pass, 'gate: διάβασέ το and δώσε μού το are right: ' + r.out);
  r = gate(c => { line(c).x = 'Γεια σου, Ελένη. Το όνομά είναι εδώ.'; });
  ok(!r.pass && /two accents on όνομά/.test(r.out), 'gate: a double accent with nothing after it is refused');
  r = gate(c => { delete line(c).tr; });
  ok(!r.pass && /no tr/.test(r.out), 'gate: a Greek line without tr in A1 unit 1 is refused');
  r = gate(null, 'a1-04'); ok(r.pass, 'gate: tr is allowed in a1-04');
  r = gate(null, 'a1-05'); ok(!r.pass && /no tr on a sentence after a1-04/.test(r.out), 'gate: tr is refused in a1-05');
  r = gate(c => { c.band = 'A2'; c.id = 'a2-01'; c.n = 1; }, 'a2-01'); ok(!r.pass && /no tr/.test(r.out), 'gate: tr is refused in A2');
  /* the planned units: A2 18, B1 18, B2 22 */
  const gsrc = fs.readFileSync(R + 'tools/desk/gate.js', 'utf8'); ok(/el: \{ A2: 18, B1: 18, B2: 22 \}/.test(gsrc), 'gate: unit counts');
  /* twice */
  const hear = c => c.hear[0];
  r = gate(c => { hear(c).twice = true; }); ok(r.pass, 'gate: twice: true is accepted');
  r = gate(c => { hear(c).twice = 'yes'; }); ok(!r.pass && /twice must be true or false/.test(r.out), 'gate: twice must be a boolean');
  r = gate(c => { hear(c).twice = true; hear(c).once = true; }); ok(!r.pass && /once and twice together/.test(r.out), 'gate: once and twice together are refused');
  const pg = fs.readFileSync(R + 'desk/core/pages.js', 'utf8'), spec = fs.readFileSync(R + 'docs/desktop/SPEC.md', 'utf8');
  ok(/You can hear this twice/.test(pg) && /it\.twice/.test(pg) && /plays/.test(pg), 'pages.js: the twice mode says "You can hear this twice" and counts plays');
  ok(/twice\?:true/.test(spec), 'SPEC.md: twice in the hear shape');
  fs.readdirSync(dir).forEach(x => fs.unlinkSync(dir + x)); fs.rmdirSync(dir);
  /* Latin keys type Greek letters only where the expected answer is Greek (the story question box says what it expects) */
  { const vm = require('vm'), hs = {}; W.Event = class { constructor(t) { this.type = t; } };
    W.Desk.input = () => { const f = { value: '', selectionStart: 0, selectionEnd: 0, dataset: {}, type: 'text', lang: 'el-GR', getAttribute: () => '', dispatchEvent() {}, addEventListener(t, fn) { hs[t] = fn; } }; return f; };
    vm.runInContext(fs.readFileSync(R + 'desk/el/lang.js', 'utf8'), vm.createContext(W));
    const type = (f, s) => { for (const k of s) hs.keydown({ key: k, preventDefault() {}, ctrlKey: false, metaKey: false, altKey: false, isComposing: false }); };
    const f1 = W.Desk.input({}); f1.dataset.exp = 'Στο καφενείο'; type(f1, 'kafe'); ok(f1.value === 'καφε', 'keys: a Greek expected answer is typed in Greek letters: ' + f1.value);
    const f2 = W.Desk.input({}); f2.dataset.exp = 'In the cafe'; type(f2, 'kafe'); ok(f2.value === '', 'keys: an English expected answer keeps the Latin keys (no conversion): ' + JSON.stringify(f2.value));
    const f3 = W.Desk.input({}); type(f3, 'ka'); ok(f3.value === 'κα', 'keys: a box that says nothing is Greek as before'); }
  console.log(n + ' checks, ' + fails + ' failed'); process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
