// Irish, Russian and Arabic conversations: every y reply of tools/lang-scenes/*.txt is accepted by the desk page's own accepted(), every n reply refused,
// and the natural texts of tools/lang-scenes/texts-*.json pass the ticks of About you and of the writing tasks.
// node tools/test-lang-scenes.js [ga|ru|ar|scene id ...]   --old: the same replies through the turns of git HEAD (the rate before); --list names what fails
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm'), cp = require('child_process'), R = path.join(__dirname, '..') + '/', L = require('./lang-scenes/lib');
const APP = { ru: 'russkiy/js/ru-text.js', ar: 'arabiya/js/ar-text.js', ga: 'gaeilge/js/ga-text.js' };
const pg = fs.readFileSync(R + 'desk/core/pages.js', 'utf8'), core = fs.readFileSync(R + 'desk/core/core.js', 'utf8');
const cut = (src, a) => { const open = src.indexOf('{', a); let d = 0, i = open; for (; i < src.length; i++) { if (src[i] === '{') d++; else if (src[i] === '}' && !--d) break; } return src.slice(a, i + 1); };
const fn = name => { const a = pg.search(new RegExp('\\n\\s*function ' + name + '\\(')); if (a < 0) throw new Error('pages.js has no ' + name); return cut(pg, a); };
const sc0 = pg.slice(pg.indexOf("D.screen('part:scene'")), line = v => (new RegExp('\\n\\s*var ' + v + ' = .*;').exec(sc0) || [''])[0];
/* the page of one language: its adapter, the page's D.check and accepted() */
function page(lang) {
  const W = {}; Object.assign(W, { window: W, console, Promise, setTimeout, document: { addEventListener() {}, createElement: () => ({}) } });
  const ctx = vm.createContext(W), run = f => vm.runInContext(fs.readFileSync(R + f, 'utf8'), ctx, { filename: f });
  W.Desk = { script: () => Promise.resolve(), currentChapter: () => null, dot: String, search: { load: () => Promise.resolve() }, chapter() {}, loaded: () => [] };
  run('desk/' + lang + '/data/course.js'); run(APP[lang]); run('desk/' + lang + '/data/search.js'); run('desk/core/lite.js');
  if (lang === 'ga') { run('gaeilge/data/verbs.js'); ['verb-tables.js', 'dialect.js'].forEach(f => run('desk/ga/' + f)); }
  const wc = /var WC = .*;/.exec(core)[0], a = core.indexOf('function wordsOf'); W.Desk.words = null;
  vm.runInContext('(function (D) { ' + wc + (a > 0 ? cut(core, a) : '') + cut(core, core.indexOf('D.check = function')) + '; })(Desk)', ctx);
  if (lang === 'ga') { W.Desk.script = f => { run('desk/ga/' + f.replace(/\?.*$/, '')); return Promise.resolve(); }; run('desk/ga/proof.js'); run('gaeilge/data/words.js'); }   /* the Irish writing check, as on the page */
  run('desk/' + lang + '/lang.js'); if (!W.Desk.grade) W.Desk.grade = (g, it) => W.Desk.lang.grade(g, it);
  W.Desk.sets = {}; W.Desk.inCourse = () => false; W.Desk.screen = () => {}; run('desk/core/lesson.js');   /* the hint of the typed lines, which the page uses too */
  const src = fn('fold') + fn('toks') + line('STOP') + line('NUMEN') + ['contentWords', 'covers', 'numberMissing', 'accentFixes', 'accepted'].map(fn).join('') + '\nreturn accepted;';
  return { D: W.Desk, acc: vm.runInContext('(function (D) { ' + src + ' })', ctx)(W.Desk) };
}
const args = process.argv.slice(2).filter(a => a[0] !== '-'), old = process.argv.includes('--old'), list = process.argv.includes('--list') || !old;
let errors = 0, total = 0; const bad = m => { errors++; if (list) console.log('  ' + m); };
if (!/!\(?t\.free/.test(fn('accepted'))) bad('desk/core/pages.js accepted(): the coverage test must not apply to turns with free');
const P = {}, rate = {}, pc = (a, b) => a + ' of ' + b + (b ? ' (' + Math.round(a * 100 / b) + '%)' : '');
/* a reply whose writing check answers later (Irish) is judged when it has answered */
const pend = [], later = (qs, cb) => { const one = rs => cb(rs.filter(z => !z.ok)[0] || { ok: true }); if (!qs.some(q => q.ok && q.wait)) one(qs); else pend.push(Promise.all(qs.map(q => q.ok && q.wait ? q.wait.then(n => n ? { ok: false, missing: [], note: n } : q) : q)).then(one)); };
(async () => { for (const lang of ['ga', 'ru', 'ar']) {
  if (args.some(a => /^(ga|ru|ar)$/.test(a)) && !args.includes(lang)) continue;
  const only = args.filter(a => !/^(ga|ru|ar)$/.test(a)), { D, acc } = P[lang] = page(lang), all = {}, texts = {}, dir = 'tools/desk/src/' + lang + '/', chOf = {}, r = rate[lang] = { y: 0, yBad: 0, n: 0, nOk: 0 };
  fs.readdirSync(R + dir).filter(f => /^ch\d+\.json$/.test(f)).forEach(f => {
    const j = JSON.parse(old ? cp.execSync('git show HEAD:' + dir + f, { cwd: R, maxBuffer: 1e8 }).toString() : fs.readFileSync(R + dir + f, 'utf8'));
    j.scenes.forEach(s => { all[s.id] = s; chOf[s.id] = j; });
  });
  const seen = {};
  /* --extra FILE: replies written by someone who did not see the checks ("<lang> <scene> <turn>", then y and n lines) */
  const ex = process.argv.indexOf('--extra'); if (ex > 0) { const e = rate[lang + '+'] = { y: 0, yBad: 0, n: 0, nOk: 0 }; let cur = null, hd = '';
    fs.readFileSync(process.argv[ex + 1], 'utf8').split('\n').forEach(l => { const h = /^(ga|ru|ar) (\S+) (\d+)/.exec(l), m = /^\s*([yn]) (.+)$/.exec(l); if (h) { hd = h[2] + ' ' + h[3]; cur = h[1] === lang && all[h[2]] ? all[h[2]].turns[h[3] - 1] : null; return; } if (!m || !cur) return;
      const t = cur, q = acc(t, m[2].trim()); if (m[1] === 'y') { e.y++; if (!q.ok) { e.yBad++; console.log('  extra REFUSED ' + hd + ': ' + m[2] + '  (missing: ' + (q.missing || []).map(x => x.label).join('; ') + ')'); } } else { e.n++; if (q.ok) { e.nOk++; console.log('  extra ACCEPTED ' + hd + ': ' + m[2]); } } });
    console.log(lang + ' (replies by another writer): right refused ' + pc(e.yBad, e.y) + ', wrong accepted ' + pc(e.nOk, e.n)); }
  L.files().filter(f => L.langOf(f) === lang).forEach(f => { let src; try { src = L.parse(f); } catch (e) { bad(e.message); return; } Object.keys(src).forEach(id => {
    if (seen[id]) bad(id + ' is in two files'); seen[id] = src[id]; if (only.length && !only.includes(id)) return;
    const s = all[id]; if (!s) { bad(lang + ' ' + id + ': no such scene'); return; }
    D.currentChapter = () => chOf[id];   /* the Watch out lines of the unit count, as on the page */
    Object.keys(src[id]).forEach(k => {
      const o = src[id][k], at = o.at + id + ' ' + k + ': ', t0 = s.turns[k - 1]; if (!t0) { bad(at + 'no such turn'); return; }
      const t = old ? t0 : L.turn(t0, o, lang);
      if (!old) {
        o.drop.forEach(x => { if (t0.accept.includes(x)) bad(at + 'tools/desk/src is behind (drop): node tools/lang-scenes/apply.js ' + lang); });
        if (!o.req.length) bad(at + 'nothing is asked for'); if (o.y.length < 5) bad(at + 'five y replies, has ' + o.y.length); if (o.n.length < 3) bad(at + 'three n replies, has ' + o.n.length);
        if (new Set(o.y).size < o.y.length) bad(at + 'a y reply twice');
        o.req.forEach(q => { if (!q.label || /[–—]/.test(q.label) || /'/.test(q.label) && /n't/.test(q.label) && false) bad(at + 'label'); });
        if (JSON.stringify(t) !== JSON.stringify(t0)) bad(at + 'tools/desk/src is behind: node tools/lang-scenes/apply.js ' + lang);
        t.accept.forEach(x => { total++; const q = acc(Object.assign({}, t, { accept: [] }), x); if (!q.ok) bad(at + 'a MODEL fails the checks: "' + x + '"  (' + (q.missing || []).map(m => m.label).join('; ') + ')'); });
      }
      /* a right reply passes the checks alone (they, not a likeness to a model, take it) and the page as it is */
      o.y.forEach(x => { total++; r.y++; later(old ? [acc(t, x)] : [acc(Object.assign({}, t, { accept: [] }), x), acc(t, x)], q => { if (!q.ok) { r.yBad++; bad(at + 'REFUSED "' + x + '"  (missing: ' + (q.missing || []).map(m => m.label).join('; ') + (q.note ? ' ' + q.note : '') + ')'); } }); });
      o.n.forEach(x => { total++; r.n++; later([acc(t, x)], q => { if (q.ok) { r.nOk++; bad(at + 'ACCEPTED wrong reply "' + x + '"'); } }); });
      /* the model replies of the other turns of the conversation are refused here, unless a y line says they fit (panel r4 play-desk 3; Irish for now) */
      if (!old && lang === 'ga') s.turns.forEach((u, j) => { if (j === k - 1) return; u.accept.forEach(x => { if (t.accept.includes(x) || o.y.includes(x)) return; total++; later([acc(t, x)], q => { if (q.ok) bad(at + 'takes the reply of turn ' + (j + 1) + ': "' + x + '"'); }); }); });
    });
  }); });
  if (!old && !only.length) { const left = [].concat(...Object.values(all).map(s => s.turns.map((t, i) => (seen[s.id] && seen[s.id][i + 1] ? '' : s.id + ' ' + (i + 1))).filter(Boolean))); if (left.length) bad(lang + ': turns not written yet: ' + left.length + (process.argv.includes('--todo') ? ' ' + left.join(', ') : '')); }
  /* About you and writing: the natural texts of tools/lang-scenes/texts.txt ("<lang> <unit lesson or writing id>", then t lines) tick every check of the page */
  if (!only.length) { const items = {}, tx = rate[lang + ' texts'] = { n: 0, bad: 0, checks: 0, refused: 0 };
    fs.readdirSync(R + dir).filter(f => /^ch\d+\.json$/.test(f)).forEach(f => { const j = JSON.parse(old ? cp.execSync('git show HEAD:' + dir + f, { cwd: R, maxBuffer: 1e8 }).toString() : fs.readFileSync(R + dir + f, 'utf8'));
      j.lessons.forEach(l => l.sets.forEach(s => { if (s.kind === 'personal') s.items.forEach((it, k) => { items[l.id + '/' + k] = it.checks; }); })); (j.writing || []).forEach(w => { items[j.id + '/' + w.id] = (w.checks || []).filter(c => !/^m(in|ax)Words$/.test(c.type)); }); });
    let cur = null, id = ''; fs.readFileSync(R + 'tools/lang-scenes/texts.txt', 'utf8').split('\n').forEach(l => { const h = /^(ga|ru|ar) (\S+)/.exec(l), m = /^t (.+)$/.exec(l) || /^f ([^|]+) \| (.+)$/.exec(l);
      if (h) { id = h[2]; cur = h[1] === lang ? items[id] : null; if (h[1] === lang && !cur) bad(lang + ' texts: no item ' + id); return; } if (!m || !cur) return;
      const text = m[2] || m[1], want = m[2] ? m[1].split('; ') : []; tx.n++; const miss = cur.filter(c => { tx.checks++; return !D.check(c, text).pass; }).map(c => c.label); tx.refused += miss.length; if (miss.length) tx.bad++;
      if (miss.join('; ') !== want.join('; ')) bad(lang + ' ' + id + ': a natural text misses "' + miss.join('", "') + '"' + (want.length ? ' (expected: ' + want.join(', ') + ')' : '') + ': ' + text.slice(0, 90)); });
    console.log(lang + ': natural texts with a check unticked ' + pc(tx.bad, tx.n) + ' (checks refused ' + pc(tx.refused, tx.checks) + ')'); }
  await Promise.all(pend.splice(0));
  console.log(lang + ': right replies refused ' + pc(r.yBad, r.y) + ', wrong replies accepted ' + pc(r.nOk, r.n));
}
/* panel r4 learner-four: Nora is a woman, so a man's jadīd and muhandis are refused with the reason (M5); тебя/вас is a mistake of unit 1 with its reason, never kept (M1) */
if (!old && P.ar && !args.some(a => /^a1-0[2-9]|^a[2-9]/.test(a))) { const { D, acc } = P.ar, c = JSON.parse(fs.readFileSync(R + 'tools/desk/src/ar/ch01.json', 'utf8')), t = c.scenes[0].turns[2]; D.currentChapter = () => c;
  ['na3am, ana jadid. ana muhandis.', 'نعم، أنا جديد. أنا مهندس.'].forEach(v => { total++; const q = acc(t, v); if (q.ok || !/woman/.test(q.note || '')) bad('ar a1-01-sc 3: a man\'s form for Nora is not refused with its reason: ' + v); });
  total++; if (!acc(t, 'na3am, ana jadida. ana muhandisa.').ok) bad('ar a1-01-sc 3: the woman\'s forms are refused'); }
if (!old && P.ru) { const { D } = P.ru, c = JSON.parse(fs.readFileSync(R + 'tools/desk/src/ru/ch01.json', 'utf8')); D.currentChapter = () => c;
  total++; const k = D.knownMistake('A u vas?', ['А у тебя́?']); if (!k || !/тебя/.test(k.say || '') || D.keepOk('A u vas?', ['А у тебя́?'])) bad('ru a1-01: А у вас to a friend gets no reason, or Keep mine: ' + JSON.stringify(k)); }
console.log(total + ' replies checked, ' + errors + ' problems'); process.exit(errors && !old ? 1 : 0); })();
