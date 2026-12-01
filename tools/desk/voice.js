'use strict';
/* The voice pass (docs/desktop/VOICE-GUIDE.md).
 *   node tools/desk/voice.js export <lang> <dir>          lessons as compact batches b001.json ...
 *   node tools/desk/voice.js check <lang> <batch.json> <patch.json>   validate and lint one patch
 *   node tools/desk/voice.js apply <lang> <dir>           every bNNN.json with its pNNN.json -> es: tools/desk/src/es/voice/<ch>.json (whole lessons); others: the chapter sources
 * Patch: { lessonId: { title?, canDo?, intro?, rules?, words?: {remove:[x], set:[{x,en}]}, blocks?: [ {keep:i} | block ], sets?: { setIndex: {title?, help?, items:[ {keep:j} | {keep:j, ...changed fields} | item ]} | null } } } */
const fs = require('fs'), vm = require('vm'), path = require('path'), R = path.resolve(__dirname, '../..') + '/';
const [cmd, lang, A, Bf] = process.argv.slice(2);
function chapters() {
  if (lang !== 'es') return fs.readdirSync(R + 'tools/desk/src/' + lang).filter(f => /^ch\d+\.json$/.test(f)).sort().map(f => Object.assign(JSON.parse(fs.readFileSync(R + 'tools/desk/src/' + lang + '/' + f, 'utf8')), { _f: f }));
  const d = R + 'desk/es/data/ch/', out = []; fs.readdirSync(d).filter(f => !/^lib/.test(f)).sort().forEach(f => { let C; vm.runInNewContext(fs.readFileSync(d + f, 'utf8'), { window: {}, Desk: { chapter: c => { C = c; } } }); out.push(JSON.parse(JSON.stringify(C))); });
  const ord = {}; let k = 0; const cs = { window: {} }; vm.runInNewContext(fs.readFileSync(R + 'desk/es/data/course.js', 'utf8'), cs); cs.window.DESK_COURSE.chapters.forEach(c => { ord[c.id] = k++; });
  return out.sort((a, b) => ord[a.id] - ord[b.id]);
}
const BANK = s => lang === 'es' && (s.title === 'Translate' || s.title === 'Fill the gap' || s.title === 'Into Spanish');
const EDIT = s => !BANK(s) && (lang === 'es' || ['choose', 'type', 'personal', 'gap'].includes(s.kind) || s.help);
function view(c, L) {
  return { ch: c.id, id: L.id, title: L.title, canDo: L.canDo, intro: L.intro, words: (L.words || []).map(w => w.x + ' = ' + w.en).join(' ; '), blocks: (L.blocks || []).map((b, i) => Object.assign({ i: i }, b)), rules: L.rules,
    sets: (L.sets || []).map((s, i) => EDIT(s) ? { i: i, kind: s.kind, title: s.title, help: s.help, items: s.items.map((it, j) => Object.assign({ j: j }, it)) } : null).filter(Boolean) };
}
if (cmd === 'export') {
  const MAX = 40000; let batch = [], size = 0, n = 0; fs.mkdirSync(A, { recursive: true });
  const flush = () => { if (!batch.length) return; n++; fs.writeFileSync(path.join(A, 'b' + String(n).padStart(3, '0') + '.json'), JSON.stringify(batch).replace(/\},\{"ch":/g, '},\n{"ch":').replace(/("blocks"|"rules"|"sets"|"intro"):/g, '\n $1:').replace(/\},\{"(i|j)":/g, '},\n  {"$1":')); batch = []; size = 0; };
  let band = ''; chapters().forEach(c => { if (c.band !== band) { flush(); band = c.band; } c.lessons.forEach(L => { const v = view(c, L), z = JSON.stringify(v).length; if (size + z > MAX) flush(); batch.push(v); size += z; }); });
  flush(); console.log(n + ' batches'); process.exit(0);
}
/* ---- checks ---- */
const st = s => String(s == null ? '' : s).replace(/<[^>]+>/g, '');
const DASH = /[—–―‒]|&mdash;|&ndash;|(^|\s)-(\s|$)/, TAG = /<(?!\/?(i|b|em|strong|u)>|br>|span class="ok">|\/span>)[^>]*>/;
const BAN = [[/dictionary (form|gives|has it|word)|(as|the way) the dictionary/i, 'say infinitive'], [/\b(does|do|doing|did) the (job|work|talking|lifting)\b|heavy lifting|(three|two|four) jobs|same job/i, 'metaphor: job or work'], [/\b(camera|zoom|anchor(s|ed|ing)?)\b/i, 'metaphor'],
  [/sends? (it|the question|that|the same)[a-z ]* back|sent back|hands? (it|the question|things?) (back|over)|turn(s|ing)? it (a)?round on/i, 'says what a line does'], [/you('ve| have)? (already )?met\b|you (already )?know\b.*(from|already)|you already know|you will (meet|hear|use|see) (it|this|them|that)|you'll (meet|hear|use) (it|this|them)|later in (the|this) course|on a verb day/i, 'talks about the course, not the Spanish'],
  [/what each line does|in spanish only|ready.made|chunks?\b/i, 'not in this voice'], [/never the wrong|hold on to|the trick|the secret|the whole (point|story)|that is (all|it)\.|that's (all|it)\./i, 'performance'], [/\bIn English you (would|build)\b/i, 'theory before use'], [/\b(the speaker|the learner|utterance|interlocutor|illocution|cataphor|anaphor)\w*/i, 'technical or stiff'], [/looks like (one|a mistake|an error)|looks (wrong|odd) but/i, 'made up problem'], [/whole (topic|thing) on one page/i, 'label']];
const SOFT = [[/\b(the|a|one|this) (move|frame|ladder|scale|lever|engine|workhorse|toolkit|recipe|weapon)\b|\bframes\b|\bmoves\b/i, 'metaphor?'], [/, not [a-z]+( [a-z]+){0,4}\.$/i, '"X, not Y" ending?'], [/\b(carries|softens|signals|lands|pins|stacks|nudges?|colours)\b/i, 'says what a line does?']];
const QBAD = /^what does .{0,60}\bdo( here)?\?|^what (is|are) (he|she|they|this line|it|the (man|woman|speaker|writer)) doing\?|^how (strong|polite|formal|direct|angry|serious|sure|firm|close) |which part of|what kind of (line|sentence|question|phrase)|what does (he|she|the \w+) want now|^¿/i;
const DIRECT = /^(say|ask|tell) (that|someone|them|him|her|you|your|the|a |hello|it|what|where|who|how|if|whether|for|about)|\byou are [A-Z]|send the question/i;
function lint(base, p) {
  const errs = [], warns = []; const ids = {}; base.forEach(v => { ids[v.id] = v; });
  Object.keys(p).forEach(id => {
    const v = ids[id], q = p[id], at = id + ': '; if (!v) { errs.push(at + 'no such lesson in this batch'); return; }
    const scan = (s, w, en) => { s = st(s); if (DASH.test(s)) errs.push(at + w + ' has a dash: ' + s.slice(0, 80)); if (!en) return; BAN.forEach(b => { const m = b[0].exec(s); if (m) errs.push(at + w + ' "' + m[0] + '" (' + b[1] + ')'); }); SOFT.forEach(b => { const m = b[0].exec(s); if (m) warns.push(at + w + ' "' + m[0].slice(0, 50) + '" ' + b[1]); }); };
    ['title', 'canDo', 'intro'].forEach(k => { if (q[k] != null) scan(q[k], k, true); });
    if (q.intro) { const n = q.intro.split(/\s+/).length; if (n > 55) errs.push(at + 'intro has ' + n + ' words, keep to 55'); }
    if (q.intro == null && st(v.intro).split(/\s+/).length > 45) errs.push(at + 'intro not rewritten');
    (q.rules || []).forEach(r => scan(r, 'rules', true)); if (q.rules && (q.rules.length > 5 || q.rules.length < 2 || !q.rules.length)) errs.push(at + 'rules: 2 to 5');
    const blk = (b, w) => {
      if (b.keep != null && b.t == null) { if (!v.blocks[b.keep]) errs.push(at + w + ' keep ' + b.keep + ' is not there'); else blk(Object.assign({}, v.blocks[b.keep]), w + ' (kept ' + b.keep + ')'); return; }
      const html = (h, x) => { const m = TAG.exec(h || ''); if (m) errs.push(at + x + ' tag ' + m[0]); if (!String(h || '').trim()) errs.push(at + x + ' is empty'); scan(h, x, true); };
      if (b.t === 'h') { if (!b.text) errs.push(at + w + ' empty heading'); scan(b.text, 'heading', true); } else if (b.t === 'p' || b.t === 'note' || b.t === 'model') { b.t === 'model' ? scan(b.html, w) : html(b.html, b.t); } else if (b.t === 'list') { if (!Array.isArray(b.items) || !b.items.length) errs.push(at + w + ' empty list'); else b.items.forEach(x => html(x, 'list')); }
      else if (b.t === 'ex') { (b.items || []).forEach(x => { if (!x.x || !x.en) errs.push(at + 'ex item needs x and en'); scan(x.x, 'ex'); scan(x.en, 'ex'); }); if (!(b.items || []).length) errs.push(at + 'empty ex'); } else if (b.t === 'table') { (b.rows || []).forEach(r => { r.forEach(c => scan(c, 'table', true)); if (b.head && b.head.length && r.length !== b.head.length) errs.push(at + 'table row length'); }); } else if (b.t === 'tabs') { (b.tabs || []).forEach(t => t.blocks.forEach(x => blk(x, 'tab'))); } else errs.push(at + w + ' unknown block ' + b.t);
    };
    if (!q.blocks) errs.push(at + 'blocks missing: list them all, {keep:i} for the ones left as they are');
    else { q.blocks.forEach((b, i) => blk(b, 'block ' + i)); const R2 = q.blocks.map(b => b.t == null && b.keep != null ? v.blocks[b.keep] || {} : b); R2.forEach((b, i) => { if (b.t === 'h' && (i === R2.length - 1)) errs.push(at + 'heading "' + b.text + '" has nothing under it'); if (b.t === 'h' && /watch out/i.test(b.text) && R2[i + 1] && R2[i + 1].t === 'list' && R2[i + 1].items.length > 3) errs.push(at + 'Watch out has more than 3'); }); }
    v.sets.forEach(s => { const ch = q.sets && q.sets[s.i]; if (ch === null) return; const items = ch && ch.items ? ch.items.map(it => it.keep != null ? Object.assign({}, s.items.find(x => x.j === it.keep) || (errs.push(at + 'set ' + s.i + ' keep ' + it.keep + ' is not there'), {}), it) : it) : s.items;
      if (!items.length) errs.push(at + 'set ' + s.i + ' is empty (use null to drop it)');
      if (ch) { scan(ch.title, 'set title', true); scan(ch.help, 'set help', true); }
      items.forEach((it, k) => { const w = 'set ' + s.i + ' item ' + k;
        if (s.kind === 'choose') { if (!Array.isArray(it.options) || it.options.length < 2 || new Set(it.options).size !== it.options.length || !(it.answer >= 0 && it.answer < it.options.length)) errs.push(at + w + ' options or answer'); if (!it.q && !it.x) errs.push(at + w + ' no question'); scan(it.q, w, true); (it.options || []).forEach(o => scan(o, w)); if (QBAD.test(it.q || '')) errs.push(at + w + ' question about what a line does, or not in English: ' + it.q); }
        if (s.kind === 'type') { if (!it.en || !it.x) errs.push(at + w + ' needs en and x'); scan(it.en, w); if (DIRECT.test(it.en || '')) warns.push(at + w + ' is a directive? ' + it.en); }
        if (s.kind === 'personal') { if (!it.prompt) errs.push(at + w + ' no prompt'); scan(it.prompt, w, true); (it.checks || []).forEach(c => scan(c.label, w + ' label', true)); }
        if (it.why) scan(it.why, w + ' why', true); }); });
  });
  base.forEach(v => { if (!p[v.id]) errs.push(v.id + ': missing from the patch'); });
  return { errs, warns };
}
if (cmd === 'check') {
  const base = JSON.parse(fs.readFileSync(A, 'utf8')), p = JSON.parse(fs.readFileSync(Bf, 'utf8')), r = lint(base, p);
  const bw = JSON.stringify(base.map(v => [v.intro, v.blocks])).split(/\s+/).length, nw = JSON.stringify(Object.keys(p).map(k => [p[k].intro, (p[k].blocks || []).map(b => b.t == null && b.keep != null ? (base.find(v => v.id === k) || { blocks: [] }).blocks[b.keep] : b)])).split(/\s+/).length;
  r.errs.forEach(e => console.log('ERROR ' + e)); r.warns.forEach(e => console.log('look  ' + e)); console.log(r.errs.length + ' errors, ' + r.warns.length + ' to look at; explanation words ' + bw + ' -> ' + nw); process.exit(r.errs.length ? 1 : 0);
}
/* ---- apply ---- */
if (cmd === 'apply') {
  const chs = chapters(), L = {}; chs.forEach(c => c.lessons.forEach(l => { L[c.id + '/' + l.id] = { c, l }; })); let n = 0, bad = 0; const touched = {}, outDir = R + 'tools/desk/src/es/voice/';
  fs.readdirSync(A).filter(f => /^b\d+\.json$/.test(f)).sort().forEach(f => {
    const pf = path.join(A, f.replace(/^b/, 'p')); if (!fs.existsSync(pf)) { console.log('no patch for ' + f); bad++; return; }
    const base = JSON.parse(fs.readFileSync(path.join(A, f), 'utf8')), p = JSON.parse(fs.readFileSync(pf, 'utf8')), r = lint(base, p); if (r.errs.length) { console.log(f + ': ' + r.errs.length + ' errors, left out'); r.errs.slice(0, 5).forEach(e => console.log('   ' + e)); bad++; return; }
    base.forEach(v => {
      const q = p[v.id], l = L[v.ch + '/' + v.id].l, o = JSON.parse(JSON.stringify(l)), noI = (x, k) => { const y = Object.assign({}, x); delete y[k]; return y; };
      ['title', 'canDo', 'intro', 'rules'].forEach(k => { if (q[k] != null) o[k] = q[k]; });
      if (q.words) { const rm = new Set(q.words.remove || []); o.words = (o.words || []).filter(w => !rm.has(w.x)); (q.words.set || []).forEach(w => { const e = o.words.find(x => x.x === w.x); if (e) Object.assign(e, w); else o.words.push(w); }); }
      if (q.blocks) o.blocks = q.blocks.map(b => b.t == null && b.keep != null ? l.blocks[b.keep] : b);
      const test = []; 
      if (q.sets) Object.keys(q.sets).forEach(i => { const s = o.sets[i], ch = q.sets[i]; if (!s) return; if (ch === null) { o.sets[i] = null; s.items.forEach(it => test.push([TK(it), null])); return; }
        if (ch.title) s.title = ch.title; if (ch.help) s.help = ch.help;
        if (ch.items) { const old = s.items, used = {}; s.items = ch.items.map(it => { if (it.keep == null) return it; used[it.keep] = 1; const nw = noI(Object.assign({}, old[it.keep], it), 'keep'); Object.keys(nw).forEach(k => { if (nw[k] === null) delete nw[k]; }); if (JSON.stringify(nw) !== JSON.stringify(old[it.keep])) test.push([TK(old[it.keep]), nw]); return nw; });
          const fresh = ch.items.filter(it => it.keep == null); old.forEach((it, j) => { if (!used[j]) test.push([TK(it), fresh.shift() || null]); }); } });
      o.sets = o.sets.filter(Boolean); if (test.length) o._test = test;
      touched[v.ch] = touched[v.ch] || {}; touched[v.ch][v.id] = o; n++;
    });
  });
  if (lang === 'es') { fs.mkdirSync(outDir, { recursive: true }); Object.keys(touched).forEach(c => { const f = outDir + c + '.json'; let cur = {}; try { cur = JSON.parse(fs.readFileSync(f, 'utf8')); } catch (e) { /* new */ } Object.keys(touched[c]).forEach(id => { const nw = touched[c][id]; if (cur[id] && cur[id]._test) nw._test = cur[id]._test.concat(nw._test || []); cur[id] = nw; }); fs.writeFileSync(f, JSON.stringify(cur, null, 1)); }); }
  else chs.forEach(c => { const t = touched[c.id]; if (!t) return; c.lessons = c.lessons.map(l => t[l.id] || l); const tm = []; Object.keys(t).forEach(id => (t[id]._test || []).forEach(x => tm.push(x))); c.lessons.forEach(l => delete l._test); applyTest(c, tm); const f = c._f; delete c._f; fs.writeFileSync(R + 'tools/desk/src/' + lang + '/' + f, JSON.stringify(c, null, 1)); });
  console.log(n + ' lessons applied, ' + bad + ' batches with problems'); process.exit(bad ? 1 : 0);
}
/* the unit test repeats some lesson items: same question and options */
function TK(it) { return st(it.q || it.en || it.x) + '|' + (it.options || [it.x]).join('|'); }
function applyTest(c, tm) { const m = new Map(tm); c.test = (c.test || []).map(it => { const k = TK(it); if (!m.has(k)) return it; const nw = m.get(k); if (!nw) return null; const o = Object.assign({}, nw, { kind: it.kind, lesson: it.lesson }); delete o.help; return o; }).filter(Boolean); }
module.exports = { applyTest };
