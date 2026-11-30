'use strict';
// node tools/desk/build-es.js
// Converts the phone app's Spanish course into desk chapter data: desk/es/data/course.js and desk/es/data/ch/<id>.js
const fs = require('fs');
const { makeSandbox, R } = require('./lib-es');
const { writeAll } = require('./lib-out');

const B = ['a1', 'a2', 'b1', 'b2', 'c1'], BANDS = ['A1', 'A2', 'B1', 'B2', 'C1'];
const sb = makeSandbox(['data/lessons/index.js', 'data/taxonomy.js', 'data/connectors.js', 'data/rubrics.js', 'data/verbs.js', 'data/vocab.js', 'data/idioms.js',
  'data/grammar-docs.js', 'data/grammar.js'].concat(B.map(b => 'data/lessons/' + b + '.js'),
  ['data/course.js', 'data/lesson-aliases.js', 'data/graph.js', 'data/lesson-nodes.js', 'js/lib.bundle.js', 'js/engine.js', 'js/lessons.js', 'data/passages.js', 'data/writing.js',
    'data/story/index.js', 'data/scenes/index.js', 'data/contrasts/index.js', 'data/contrasts/items.js'],
  B.map(b => 'data/scripts/' + b + '.js'), B.map(b => 'data/story/' + b + '.js'), B.map(b => 'data/scenes/' + b + '.js'),
  BANDS.map(b => 'data/bank/' + b + '.js')));
const E = sb.ENGINE, Lessons = sb.Lessons, NODES = sb.LESSON_NODES;
const report = { dropped: [], notes: [] };

// ---------------------------------------------------------------- text helpers
function nodash(s) {
  if (typeof s !== 'string') return s;
  s = s.replace(/&mdash;|&ndash;|&#8212;|&#8211;/g, '\u2014');
  if (/^\s*[\u2014\u2013\u2015\u2012-]\s*$/.test(s)) return '';
  s = s.replace(/(^|\n)\s*[\u2014\u2013\u2015\u2012]+\s*/g, '$1')
    .replace(/(\d)\s*[\u2014\u2013\u2015\u2012]\s*(\d)/g, '$1 to $2')
    .replace(/\s*[\u2014\u2013\u2015\u2012]+\s*/g, ', ')
    .replace(/\s+-\s+/g, ', ').replace(/\s+-$/, '').replace(/^-\s+/, '')
    .replace(/,\s*,/g, ',').replace(/,\s*([.!?;:])/g, '$1').replace(/,\s*$/, '').replace(/^\s*,\s*/, '');
  return s;
}
function plain(s) {
  return nodash(String(s == null ? '' : s).replace(/<br\s*\/?>/gi, ' ').replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>')
    .replace(/\*\*?([^*]+)\*\*?/g, '$1').replace(/\s+/g, ' ').trim());
}
function plainNL(s) { return String(s == null ? '' : s).split('\n').map(plain).filter(Boolean).join('\n'); }
const ALLOWED = { i: 1, b: 1, em: 1, strong: 1, u: 1, br: 1, span: 1 };
function inline(html) {   // keep i b em strong br u span.ok, drop everything else
  let s = String(html == null ? '' : html);
  s = s.replace(/\*\*([^*\n]+)\*\*/g, '<b>$1</b>').replace(/\*([^*\n]+)\*/g, '<i>$1</i>');
  s = s.replace(/<\/?(p|div|li|tr|h[1-6]|blockquote)[^>]*>/gi, ' ');
  s = s.replace(/<(\/?)([a-z0-9]+)([^>]*)>/gi, (m, slash, tag, attrs) => {
    tag = tag.toLowerCase();
    if (tag === 'code') return slash ? '</i>' : '<i>';
    if (!ALLOWED[tag]) return '';
    if (tag === 'span') return slash ? '</span>' : (/class="[^"]*\bok\b/.test(attrs) ? '<span class="ok">' : '<span>');
    if (tag === 'br') return '<br>';
    return '<' + slash + tag + '>';
  });
  // balance spans
  const o = (s.match(/<span/g) || []).length, c = (s.match(/<\/span>/g) || []).length;
  if (o > c) s += '</span>'.repeat(o - c);
  if (c > o) s = s.replace(/<\/span>/g, (m) => (c-- > o ? '' : m));
  return nodash(s.replace(/&nbsp;/g, ' ').replace(/[ \t\r\n]+/g, ' ').trim());
}
function htmlBlocks(html) {
  const out = [];
  html = String(html || '');
  function pushP(chunk) {
    chunk.split(/<\/p>|<br\s*\/?>\s*<br\s*\/?>|\n\s*\n/i).forEach(x => { const t = inline(x); if (plain(t)) out.push({ t: 'p', html: t }); });
  }
  function cells(row) { const r = []; row.replace(/<t([hd])([^>]*)>([\s\S]*?)<\/t[hd]>/gi, (m, k, a, c) => { r.push({ k: k.toLowerCase(), a: a, c: inline(c) }); return ''; }); return r; }
  const re = /<table[\s\S]*?<\/table>|<ul[\s\S]*?<\/ul>|<ol[\s\S]*?<\/ol>/gi;
  let last = 0, m;
  while ((m = re.exec(html))) {
    pushP(html.slice(last, m.index)); last = re.lastIndex;
    const tag = m[0];
    if (/^<table/i.test(tag)) {
      const rows = []; tag.replace(/<tr[^>]*>([\s\S]*?)<\/tr>/gi, (mm, r) => { const cs = cells(r); if (cs.length) rows.push(cs); return ''; });
      if (!rows.length) continue;
      let head = null;
      if (rows[0].every(c => c.k === 'h')) head = rows.shift().map(c => c.c);
      const w = Math.max(head ? head.length : 0, ...rows.map(r => r.length));
      if (!head) head = new Array(w).fill('');
      while (head.length < w) head.push('');
      const body = rows.map(r => { const a = r.map(c => c.c); while (a.length < w) a.push(''); return a; });
      const blk = { t: 'table', head: head, rows: body };
      if (rows.length && rows.every(r => r[0] && /class="[^"]*\bes\b/.test(r[0].a))) blk.targetCols = [0];
      out.push(blk);
    } else {
      const items = []; tag.replace(/<li[^>]*>([\s\S]*?)<\/li>/gi, (mm, c) => { const t = inline(c); if (plain(t)) items.push(t); return ''; });
      if (items.length) out.push({ t: 'list', items: items });
    }
  }
  pushP(html.slice(last));
  return out;
}

// ---- sentence splitting
const ABBR = new Set(['sr', 'sra', 'srta', 'dr', 'dra', 'ud', 'uds', 'vs', 'pág', 'págs', 'núm', 'av', 'ee', 'aprox', 'cap', 'lic', 'ing', 'prof', 'tel', 'dpto', 'art', 'fig', 'vol', 'mr', 'mrs']);
function splitSentences(line) {
  const out = []; const s = String(line).trim(); const n = s.length; let start = 0;
  for (let i = 0; i < n; i++) {
    const c = s[i];
    if (c !== '.' && c !== '!' && c !== '?' && c !== '\u2026') continue;
    let j = i;
    while (j + 1 < n && /[.!?\u2026]/.test(s[j + 1])) j++;
    while (j + 1 < n && /["\u201d\u00bb\u2019)\]']/.test(s[j + 1])) j++;
    const rest = s.slice(j + 1), m = /^\s+/.exec(rest);
    const atEnd = j + 1 >= n;
    if (atEnd || (m && /^[A-ZÁÉÍÓÚÑÜ¿¡«"\u201c0-9]/.test(rest.slice(m[0].length)))) {
      if (!atEnd && c === '.' && j === i) {
        const w = /([A-Za-zÁÉÍÓÚÑáéíóúñü]+)$/.exec(s.slice(start, i)); const word = w ? w[1] : '';
        if ((word && ABBR.has(word.toLowerCase())) || /^[A-ZÁÉÍÓÚÑ]$/.test(word) || /\d$/.test(s.slice(start, i)) && /^\s*\d/.test(rest) && false) { i = j; continue; }
      }
      const t = s.slice(start, j + 1).trim(); if (t) out.push(t);
      start = j + 1;
    }
    i = j;
  }
  const t = s.slice(start).trim(); if (t) out.push(t);
  return out;
}
const SPK = /^([A-ZÁÉÍÓÚÑ][A-Za-zÁÉÍÓÚÑáéíóúñü.'\u2019]*(?: [A-ZÁÉÍÓÚÑa-zñ][A-Za-zÁÉÍÓÚÑáéíóúñü.'\u2019]*)?):\s+(\S[\s\S]*)$/;
function lineSents(line) {
  line = String(line).trim(); if (!line) return [];
  let sp = null; const m = SPK.exec(line);
  if (m && m[1].split(' ').length <= 2 && !/^(Nota|Ojo|Tip|Ej|Ejemplo)$/i.test(m[1])) { sp = m[1]; line = m[2]; }
  return splitSentences(nodash(line)).map(x => { const o = { x: x }; if (sp) o.s = sp; return o; }).filter(o => o.x);
}
function paraSents(text) {   // paras: array of arrays of SENT, one paragraph per line
  return String(text || '').split('\n').map(lineSents).filter(p => p.length);
}
const wc = x => String(x).split(/\s+/).filter(Boolean).length;
function pick(arr, k) {   // k evenly spaced items
  if (arr.length <= k) return arr.slice();
  const out = []; for (let i = 0; i < k; i++) out.push(arr[Math.floor((i + 0.5) * arr.length / k)]);
  return out;
}
const KEEPCAPS = /^(?:[IVXLC]+|ADN|ARN|GPS|VIH|FDI|DIY|CRISPR|DNI|USB|ONU|EPS|IVA|IPC|PIB|ONG|UCI|SMS|PDF|CEO|RAE|NASA|OMS|UNESCO|OTAN|FARC|DANE|ICBF|SENA|TLC|VPN|LED|MAYÚSCULAS|FM|AM|TV|PC|WC|BBC|USA|EEUU)$/;
function uncap(t) {
  return String(t).replace(/(?<![\p{L}\d])\p{Lu}{3,}(?![\p{L}\d])/gu, (w, at, all) => {
    if (KEEPCAPS.test(w) || /\p{Lu}{3,}[ .,]+$/u.test(all.slice(Math.max(0, at - 25), at)) || /^[ .,]+\p{Lu}{3,}(?!\p{Ll})/u.test(all.slice(at + w.length))) return w;
    const l = w.toLowerCase(), before = all.slice(0, at).replace(/<[^>]+>/g, '').trim();
    return !before || /[.!?:]$/.test(before) && !/:$/.test(before) ? l[0].toUpperCase() + l.slice(1) : l;
  });
}
function uncapLesson(l) {
  l.intro = uncap(l.intro); l.rules = (l.rules || []).map(uncap); l.canDo = uncap(l.canDo || '');
  l.blocks.forEach(b => { if (b.html && b.t !== 'model') b.html = uncap(b.html); if (b.text) b.text = uncap(b.text); if (b.t === 'list') b.items = b.items.map(uncap); });
  (l.sets || []).forEach(s => s.items.forEach(i => { if (i.why) i.why = uncap(i.why); }));
  return l;
}
function deepClean(o, key) {
  if (typeof o === 'string') return (key === 'pattern' || key === 'flags' || key === 'id') ? o : nodash(o);
  if (Array.isArray(o)) return o.map(v => deepClean(v, key));
  if (o && typeof o === 'object') { const r = {}; Object.keys(o).forEach(k => { if (k === 'alts' && Array.isArray(o[k]) && !o[k].length) return; r[k] = deepClean(o[k], k); }); return r; }
  return o;
}
function labelFor(c) {
  const t = c.type;
  if (t === 'minWords') return 'Write at least ' + c.n + ' words';
  if (t === 'maxWords') return 'Keep it to ' + c.n + ' words or fewer';
  if (t === 'minSentences') return 'Write at least ' + c.n + ' sentences';
  if (t === 'containsAny' || t === 'contains') return 'Use one of: ' + (c.words || c.any || []).slice(0, 4).join(', ');
  if (t === 'containsAll') return 'Use all of: ' + (c.all || c.words || []).slice(0, 4).join(', ');
  if (t === 'containsWord') return 'Use the word ' + (c.word || c.w || '');
  if (t === 'question') return 'Ask a question';
  if (t === 'negation') return 'Use a negative';
  if (t === 'verbForm') return 'Use ' + (c.inf || 'the verb') + ' in the ' + (c.tense || '') + ' form';
  if (t === 'anyVerbInTense') return 'Use a verb in the ' + (c.tense || '') + ' tense';
  if (t === 'avoidsAny') return 'Avoid: ' + (c.words || []).slice(0, 4).join(', ');
  const TN = { presente: 'present', preterito: 'preterite', imperfecto: 'imperfect', futuro: 'future', condicional: 'conditional', perfecto: 'perfect', presubj: 'present subjunctive', impsubj: 'imperfect subjunctive' };
  if (t === 'person') return 'Write it about ' + c.person;
  if (t === 'avoidsPerson') return 'Do not use ' + c.person;
  if (t === 'verbType') return 'Use a verb that ends in -' + c.ending;
  if (t === 'verbFormAny') return 'Use ' + c.inf + ' in the ' + (TN[c.tense] || c.tense);
  if (t === 'distinctTenses') return 'Use at least ' + c.n + ' different tenses';
  if (t === 'connectorFrom') return ({ contraargumentativo: 'Use a linking phrase of contrast (sin embargo, no obstante, ahora bien)', consecutivo: 'Use a linking phrase of result (por lo tanto, así que, de ahí que)', aditivo: 'Use a linking phrase that adds (además, asimismo)', reformulador: 'Use a linking phrase that rephrases (es decir, o sea, en otras palabras)', estructurador: 'Use a linking phrase that orders your points (en primer lugar, por otra parte)', causal: 'Use a linking phrase of cause (ya que, puesto que, dado que)', conclusivo: 'Use a linking phrase that concludes (en conclusión, en definitiva)', atenuador: 'Soften a claim (en cierto modo, hasta cierto punto, al parecer)', comentador: 'Use a linking phrase that moves the topic on (pues bien, ahora bien, así las cosas)', focalizador: 'Put the weight on one thing (sobre todo, en particular, precisamente)', justificativo: 'Use a linking phrase of reason (ya que, puesto que, dado que)', concesivo: 'Use a linking phrase of concession (aunque, a pesar de que)' })[c.class] || 'Use a linking phrase (' + String(c.class || 'any kind') + ')';
  if (t === 'subjunctiveAfter') return 'Use the subjunctive after ' + (c.trigger || 'a phrase that asks for it');
  if (t === 'sePassive') return 'Use se for what is done (se venden, se habla)';
  return '';
}
function mkChecks(cs) {
  return (cs || []).map(c => { const o = Object.assign({}, c); o.label = plain(c.label) || labelFor(c); return o; }).filter(o => o.label);
}

// ---------------------------------------------------------------- course structure
const base = t => t.replace(/\s*\(\d+ of \d+\)\s*$/, '').trim();
const chaps = []; let cur = null;
sb.COURSE.forEach(u => {
  const deep = !!u.optional || /^deep-/.test(u.unit), b = base(u.title);
  if (cur && !deep && cur.band === u.band && cur.base === b && !cur.deep && !/^(a1|a2)-u\d/.test(u.unit)) cur.units.push(u);
  else { cur = { band: u.band, base: b, deep: deep, units: [u] }; chaps.push(cur); }
});
// lessons per chapter, deduped globally
const seenLesson = {}; const lessonsDropped = [];
chaps.forEach(c => {
  c.ids = []; c.passages = []; c.verbDays = 0;
  c.units.forEach(u => u.days.forEach(d => {
    if (d.passage && c.passages.indexOf(d.passage) < 0) c.passages.push(d.passage);
    if (d.verbs) c.verbDays++;
    if (!d.lesson) return;
    const L = Lessons.byId(d.lesson);
    if (!L) { lessonsDropped.push(d.lesson + ' (not found)'); return; }
    if (seenLesson[L.id]) { if (seenLesson[L.id] !== c) lessonsDropped.push(L.id + ' (repeat, kept in first chapter)'); return; }
    seenLesson[L.id] = c; c.ids.push(L.id);
  }));
});
const live = chaps.filter(c => c.ids.length);
chaps.filter(c => !c.ids.length).forEach(c => report.notes.push('chapter with no lessons dropped: ' + c.base));
// split big ones
const parts = [];
live.forEach(c => {
  if (c.ids.length <= 10) { parts.push(Object.assign({}, c, { title: c.base, split: false })); return; }
  const k = Math.ceil(c.ids.length / 10); const per = c.ids.length / k;
  for (let i = 0; i < k; i++) {
    const ids = c.ids.slice(Math.round(i * per), Math.round((i + 1) * per));
    parts.push(Object.assign({}, c, { ids: ids, title: c.base + ', part ' + (i + 1), split: true, passages: i === 0 ? c.passages : [], partNo: i }));
  }
});
// distribute passages of split chapters by their day order: re-derive per part from lessons' days
parts.forEach(p => {
  if (!p.split) return;
  p.passages = [];
  p.units.forEach(u => u.days.forEach(d => {
    if (!d.passage) return;
    const L = d.lesson && Lessons.byId(d.lesson);
    if (L ? p.ids.indexOf(L.id) >= 0 : p.partNo === 0) { if (p.passages.indexOf(d.passage) < 0) p.passages.push(d.passage); }
  }));
});
// order: per band, main first then deep; ids
const ordered = [];
BANDS.forEach(b => {
  const mine = parts.filter(p => p.band === b); const main = mine.filter(p => !p.deep), deep = mine.filter(p => p.deep);
  main.concat(deep).forEach((p, i) => { p.n = i + 1; p.id = b.toLowerCase() + '-' + String(i + 1).padStart(2, '0'); ordered.push(p); });
});

// ---------------------------------------------------------------- node sets
function nodesOfLesson(id) {
  const n = NODES[id] || NODES[Lessons.canon(id)] || { teaches: [], uses: [] };
  return n;
}
ordered.forEach(c => {
  c.teach = new Set(); c.use = new Set();
  c.ids.forEach(id => { const n = nodesOfLesson(id); (n.teaches || []).forEach(x => c.teach.add(x)); (n.uses || []).forEach(x => { if (!/^l:/.test(x)) c.use.add(x); }); });
  c.lessonObjs = c.ids.map(id => Lessons.byId(id));
  c.themes = new Set(c.lessonObjs.map(l => l.theme).filter(Boolean));
  c.tenses = new Set(); c.lessonObjs.forEach(l => { if (l.tense) c.tenses.add(l.tense); });
  c.story = []; c.scenes = []; c.writing = [];
});
function overlap(nodes, c) {
  let s = 0; nodes.forEach(n => { if (/^l:/.test(n)) return; if (c.teach.has(n)) s += 2; else if (c.use.has(n)) s += 0.15; });
  return s;
}
const UNITS = {}; fs.readdirSync(R + 'app/content/units').forEach(f => { const d = JSON.parse(fs.readFileSync(R + 'app/content/units/' + f, 'utf8')); UNITS[d.id] = d; });
const unitNodes = {}; Object.keys(UNITS).forEach(u => { const s = new Set(); (UNITS[u].days || []).forEach(d => (d.focus || []).concat(d.chunks || []).forEach(x => s.add(x))); unitNodes[u] = s; });

// ---------------------------------------------------------------- story assignment (monotonic DP per band)
const STORIES = [].concat(...B.map(b => sb['STORY_' + b.toUpperCase()]));
BANDS.forEach(b => {
  const cs = ordered.filter(c => c.band === b && !c.deep), st = STORIES.filter(s => s.band === b).sort((x, y) => x.n - y.n);
  const S = st.length, C = cs.length; if (!S || !C) return;
  const score = (i, c) => {
    const nodes = new Set((st[i].requires || []).concat([...(unitNodes[st[i].unit] || [])]));
    const raw = overlap(nodes, cs[c]); return Math.min(2, raw / Math.sqrt(1 + nodes.size / 8));
  };
  const exp = i => (i + 0.5) * C / S - 0.5, NEG = -1e9;
  const dp = [], bk = [];
  for (let i = 0; i < S; i++) {
    dp.push(new Array(C).fill(NEG)); bk.push(new Array(C).fill(-1));
    for (let c = 0; c < C; c++) {
      const sc = score(i, c) - 3 * Math.abs(c - exp(i));
      if (i === 0) { if (c === 0 || S < C) { dp[i][c] = sc; } continue; }
      let best = NEG, from = -1;
      const lo = S >= C ? c - 1 : 0;
      for (let p = Math.max(0, lo); p <= c; p++) if (dp[i - 1][p] > best) { best = dp[i - 1][p]; from = p; }
      if (best > NEG / 2) { dp[i][c] = best + sc; bk[i][c] = from; }
    }
  }
  let c = S >= C ? C - 1 : dp[S - 1].indexOf(Math.max(...dp[S - 1]));
  for (let i = S - 1; i >= 0; i--) { cs[c].story.unshift(st[i]); c = bk[i][c]; if (c < 0) c = 0; }
});
const unitChapters = {};   // uNN -> [chapter]
ordered.forEach(c => c.story.forEach(s => { (unitChapters[s.unit] = unitChapters[s.unit] || []); if (unitChapters[s.unit].indexOf(c) < 0) unitChapters[s.unit].push(c); }));
function nearestChapters(unit, band) {
  if (unitChapters[unit]) return unitChapters[unit];
  const cs = ordered.filter(c => c.band === band && !c.deep); if (!cs.length) return [];
  const us = Object.keys(UNITS).filter(u => UNITS[u].band === band).sort(); const i = Math.max(0, us.indexOf(unit));
  return [cs[Math.min(cs.length - 1, Math.floor(i * cs.length / Math.max(1, us.length)))]];
}

// ---------------------------------------------------------------- scenes
const SCENES = [].concat(...B.map(b => sb['SCENES_' + b.toUpperCase()]));
let scenesIn = 0;
SCENES.forEach(s => { if (s.review) { report.dropped.push('scene ' + s.id + ' (marked review: needs rewriting)'); return; } if (s.d === null || s.d === undefined) { report.dropped.push('scene ' + s.id + ' (never served in the phone app)'); return; } scenesIn++; });
SCENES.filter(s => !s.review && s.d !== null && s.d !== undefined).forEach(s => {
  const cands = nearestChapters(s.unit, s.band).concat(ordered.filter(c => c.band === s.band && c.deep));
  let best = null, bs = -1e9;
  cands.forEach(c => { const sc = overlap(new Set(s.r || []), c) - 1.0 * c.scenes.length - (c.deep ? 1.5 : 0); if (sc > bs) { bs = sc; best = c; } });
  if (best) best.scenes.push(s);
});

// ---------------------------------------------------------------- writing (rebuild tasks + old tasks)
const RW = {}; fs.readdirSync(R + 'app/content/writing').forEach(f => { const a = JSON.parse(fs.readFileSync(R + 'app/content/writing/' + f, 'utf8')); a.forEach(t => { (RW[t.unit] = RW[t.unit] || []).push(t); }); });
let rwIn = 0;
Object.keys(RW).forEach(u => {
  const band = UNITS[u] && UNITS[u].band; if (!band) return;
  const cands = nearestChapters(u, band);
  RW[u].forEach(t => {
    const nodes = new Set([t.focus].concat(t.requires || []).filter(Boolean));
    let best = null, bs = -1e9;
    cands.forEach(c => { const sc = overlap(nodes, c) - 0.9 * c.writing.length; if (sc > bs) { bs = sc; best = c; } });
    if (best) { best.writing.push({ src: 'rebuild', t: t }); rwIn++; }
  });
});
const LEVELBAND = {}; sb.LEVELS.forEach(l => l.levels.forEach(n => { LEVELBAND[n] = l.code; }));
const oldTasks = sb.WRITING_TASKS.filter(t => /^(write|paragraph|essay)$/.test(t.type));
const usedOld = {};
function oldTasksFor(c, need) {
  const tenseSet = c.tenses;
  const sc = oldTasks.filter(t => !usedOld[t.id] && LEVELBAND[t.level] === c.band).map(t => {
    let s = 0; if (c.themes.has(t.theme)) s += 3;
    (t.constraints || []).forEach(k => { if (k.tense && tenseSet.has(k.tense)) s += 2; });
    return { t: t, s: s };
  }).sort((a, b) => b.s - a.s).filter((x, i) => x.s > 0 || c.deep).slice(0, need);
  sc.forEach(x => { usedOld[x.t.id] = 1; });
  return sc.map(x => ({ src: 'old', t: x.t }));
}
function shortTitle(prompt) {
  const first = plain(prompt).split(/[.!?:]/)[0].trim(), ws = first.split(' ');
  if (ws.length <= 9) return first;
  let t = ws.slice(0, 8).join(' ').replace(/[,;]$/, ''); t = t.replace(/ (a|an|the|and|or|of|to|in|on|for|with|that|you|your|by|is|at|about|his|her|le|de|que|el|la)$/i, '');
  return t + '…';
}
const WDROP = { 'w-u08-02': /nunca he probado/, 'w-u08-16': /he montado/, 'w-u09-08': /soler/, 'w-u43-11': /hubiera/, 'w-u43-04': /hubiera/ };   // checks the checker cannot see in the model answer
function writingItem(w, c) { const o = writingItem0(w, c); if (WDROP[o.id]) o.checks = o.checks.filter(k => !WDROP[o.id].test(k.label)); return o; }
function writingItem0(w, c) {
  const t = w.t;
  if (w.src === 'rebuild') {
    const essay = (c.band === 'B2' || c.band === 'C1') && (t.minWords || 0) >= 120;
    const o = { id: t.id, title: shortTitle(t.prompt), prompt: plain(t.prompt), minWords: t.minWords || 40, maxWords: t.maxWords, checks: mkChecks(t.constraints), model: plain(t.model) };
    if (!o.maxWords) delete o.maxWords; if (essay) o.essay = true; return o;
  }
  const mw = ((t.constraints || []).find(k => k.type === 'minWords') || {}).n || (t.type === 'essay' ? 150 : t.type === 'paragraph' ? 40 : 15);
  const o = { id: 'o-' + t.id, prompt: plain(t.prompt + (t.brief ? ' ' + t.brief : '')), minWords: mw, maxWords: Math.round(mw * 2), checks: mkChecks(t.constraints), model: plain((t.models || [''])[0]) };
  o.title = shortTitle(t.prompt);
  if (t.plan) o.plan = t.plan.map(plain);
  if (t.type === 'essay' && (c.band === 'B2' || c.band === 'C1')) o.essay = true;
  return o;
}

// ---------------------------------------------------------------- bank, contrasts, passages indexes
const bankIdx = {};   // band -> node -> rows
const okRow = r => r.es && r.en && wc(r.es) >= 3 && wc(r.es) <= 18 && !/[\u2014\u2013]|\s-\s/.test(r.es + r.en) && !/\d/.test(r.es);
BANDS.forEach(b => {
  const rows = sb['BANK_' + b], idx = {}; bankIdx[b] = idx;
  rows.forEach(r => { if (!okRow(r)) return; (r.t || []).forEach(n => { (idx[n] = idx[n] || []).push(r); }); });
});
const seqOf = r => parseInt((/-(\d+)$/.exec(r.id) || [0, 0])[1], 10);
const unitOf = r => r.id.split('-')[0];
function nodeList(c, L) {
  const nd = nodesOfLesson(L.id); let nodes = (nd.teaches || []).filter(x => !/^l:/.test(x));
  const idx = bankIdx[c.band];
  const rowsN = n => (idx[n] || []).length;
  if (nodes.reduce((a, n) => a + rowsN(n), 0) < 40) {
    const extra = (nd.uses || []).filter(x => /^[gpx]:/.test(x) && rowsN(x) >= 8).sort((a, b) => rowsN(a) - rowsN(b)).slice(0, 5);
    nodes = nodes.concat(extra);
  }
  return nodes;
}
const bankAll = {}; BANDS.forEach(b => { bankAll[b] = sb['BANK_' + b].filter(okRow).map(r => ({ r: r, n: ' ' + r.es.toLowerCase().replace(/[^a-záéíóúñü ]/g, ' ').replace(/\s+/g, ' ') + ' ' })); });
const lrCache = {};
function lessonRows(c, L) {
  const key = c.band + '|' + L.id; if (lrCache[key]) return lrCache[key];
  const seen = new Set(), out = [];
  const add = r => { if (!seen.has(r.id)) { seen.add(r.id); out.push(r); } };
  bankFor(c, nodeList(c, L)).forEach(add);
  if (out.length < 12) {
    const kws = (L.keywords || []).map(k => String(k.es).toLowerCase().replace(/[^a-záéíóúñü ]/g, ' ').replace(/\s+/g, ' ').trim()).filter(k => k.length >= 4 && k.split(' ').length <= 3);
    kws.forEach(k => { let got = 0; const needle = ' ' + k + ' '; for (const o of bankAll[c.band]) { if (o.n.indexOf(needle) >= 0) { add(o.r); if (++got >= 8) break; } } });
  }
  return (lrCache[key] = out);
}
function bankFor(c, nodes) {
  const idx = bankIdx[c.band], seen = new Set(), out = [];
  nodes.forEach(n => (idx[n] || []).forEach(r => { if (!seen.has(r.id)) { seen.add(r.id); out.push(r); } }));
  return out;
}
const contrastBy = {}; sb.CONTRAST_ITEMS.forEach(i => { (contrastBy[i.x] = contrastBy[i.x] || []).push(i); });
const PASS = {}; sb.PASSAGES.forEach(p => { PASS[p.id] = p; });
const passUsed = {};

// ---------------------------------------------------------------- lessons
const CONJ = n => n;
function conjTable(inf, tk) {
  const v = E.verbByInf(inf); if (!v) return null;
  const persons = E.personsFor(tk), forms = E.conjugate(v, tk);
  return { t: 'table', head: ['', inf], rows: persons.map((p, i) => [p, forms[i]]), targetCols: [1] };
}
const SCRIPTS = {}; B.forEach(b => Object.assign(SCRIPTS, sb['SCRIPTS_' + b.toUpperCase()]));
function lessonBlocks(L) {
  const bl = [];
  (L.sections || []).forEach(s => { if (s.h) bl.push({ t: 'h', text: plain(s.h) }); htmlBlocks(s.html).forEach(b => bl.push(b)); });
  if (L.exponents && L.exponents.length) {
    bl.push({ t: 'h', text: 'Ways to say it' });
    bl.push({ t: 'ex', items: L.exponents.map(e => ({ x: plain(e.es), en: plain(e.en) })) });
  }
  if (L.moves && L.moves.length) {
    bl.push({ t: 'h', text: 'How the text is built' });
    L.moves.forEach((m, i) => { bl.push({ t: 'h', text: (i + 1) + '. ' + plain(m.h) }); htmlBlocks(m.html).forEach(b => bl.push(b)); });
  }
  if (L.model && L.model.text) bl.push({ t: 'model', title: plain(L.model.title || 'A model'), html: htmlBlocks(L.model.text).map(b => b.t === 'p' ? b.html : '').filter(Boolean).join('<br><br>') || inline(L.model.text) });
  if (L.checklist && L.checklist.length) { bl.push({ t: 'h', text: 'Before you send it' }); bl.push({ t: 'list', items: L.checklist.map(inline) }); }
  if (L.pitfalls && L.pitfalls.length) { bl.push({ t: 'h', text: 'Watch out' }); bl.push({ t: 'list', items: L.pitfalls.map(inline) }); }
  if (L.examples && L.examples.length) { bl.push({ t: 'h', text: 'In use' }); bl.push({ t: 'ex', items: L.examples.map(e => ({ x: plain(e.es), en: plain(e.en) })) }); }
  if (L.conjTabs && L.conjTabs.verbs && L.conjTabs.verbs.length) {
    const tabs = L.conjTabs.verbs.map(inf => { const t = conjTable(inf, L.conjTabs.tense); return t ? { label: inf, blocks: [t] } : null; }).filter(Boolean);
    if (tabs.length) { bl.push({ t: 'h', text: 'Irregular verbs in this tense' }); bl.push({ t: 'tabs', tabs: tabs }); }
  }
  return bl;
}
function rulesFor(L, sc) {
  const out = [], push = t => { t = plain(t); if (!t) return; if (t.length > 150) { const cut = t.slice(0, 150); t = cut.replace(/[^.!?]*$/, '') || cut.replace(/\s\S*$/, '') + '...'; } if (t.length > 4 && out.indexOf(t) < 0 && out.length < 5) out.push(t); };
  if (sc && sc.rule) sc.rule.split('\n').map(plain).filter(x => x.length > 12).slice(0, 3).forEach(push);
  (L.pitfalls || []).slice(0, 2).forEach(p => push(p));
  if (out.length < 2) (L.sections || []).forEach(s => { if (s.h && out.length < 4) push(s.h); });
  if (out.length < 2 && L.canDo) push('You can now: ' + L.canDo);
  return out;
}
function probeSets(L) {
  const sets = [], ps = L.probes || [];
  const mcq = ps.filter(p => p.kind === 'mcq' && p.options && p.options.length > 1 && p.answer >= 0 && p.answer < p.options.length && new Set(p.options.map(plain)).size === p.options.length).slice(0, 6);
  if (mcq.length >= 2) sets.push({ kind: 'choose', title: 'Check yourself', items: mcq.map(p => ({ q: plain(p.q), options: p.options.map(plain), answer: p.answer })) });
  const cl = ps.filter(p => p.kind === 'cloze' && /___/.test(p.text) && p.accept && p.accept.length).slice(0, 6);
  if (cl.length >= 2) sets.push({ kind: 'gap', title: 'Fill the gap', items: cl.map(p => ({ q: plain(p.text), x: plain(p.accept[0]), alts: p.accept.slice(1).map(plain) })) });
  return sets;
}
function bankSets(c, L, n) {
  const rows = lessonRows(c, L).filter(r => r.k !== 'question');
  const sets = [];
  const withF = rows.filter(r => r.f && r.f.length === 2 && r.f[1] > r.f[0] && r.f[1] - r.f[0] <= 20 && wc(r.es) >= 4 && wc(r.es) <= 12);
  if (withF.length >= 4) sets.push({ kind: 'gap', title: 'Fill the gap', items: pick(withF, n).map(r => ({ q: r.es.slice(0, r.f[0]) + '___' + r.es.slice(r.f[1]), x: r.es.slice(r.f[0], r.f[1]), en: r.en })) });
  const ty = rows.filter(r => wc(r.es) >= 4 && wc(r.es) <= 11 && withF.indexOf(r) < 0 || withF.length < 4);
  if (ty.length >= 4) sets.push({ kind: 'type', title: 'Into Spanish', items: pick(ty, n).map(r => { const o = { en: r.en, x: r.es }; if (r.a && r.a.length) o.alts = r.a; return o; }) });
  return sets;
}
function buildLesson(c, L) {
  const sc = SCRIPTS[L.id] || SCRIPTS[Lessons.canon(L.id)];
  const sets = [];
  if (sc) {
    if (sc.readAndPick && sc.readAndPick.length) sets.push({ kind: 'choose', title: 'Read and pick', help: 'Choose the answer the Spanish supports.',
      items: sc.readAndPick.filter(r => r.options && r.answer >= 0 && r.answer < r.options.length && new Set(r.options.map(plain)).size === r.options.length).map(r => { const o = { q: plain(r.q), options: r.options.map(plain), answer: r.answer }; if (r.es) o.x = plainNL(r.es); if (r.why) o.why = plain(r.why); return o; }) });
    if (sc.yourTurn && sc.yourTurn.length) sets.push({ kind: 'type', title: 'Your turn', help: 'Write it in Spanish.', items: sc.yourTurn.map(y => { const o = { en: plain(y.en), x: plain(y.es) }; if (y.accept && y.accept.length) o.alts = y.accept.map(plain); return o; }) });
    if (sc.translate && sc.translate.length) sets.push({ kind: 'type', title: 'Translate', help: 'Put the English into Spanish.', items: sc.translate.map(y => { const o = { en: plain(y.en), x: plain(y.es) }; if (y.accept && y.accept.length) o.alts = y.accept.map(plain); return o; }) });
    if (sc.personal && sc.personal.prompt) sets.push({ kind: 'personal', title: 'In your own words', items: [{ prompt: plain(sc.personal.prompt), checks: mkChecks(sc.personal.constraints), model: plain(sc.personal.model) }] });
  }
  probeSets(L).forEach(s => sets.push(s));
  if (sets.filter(s => s.kind !== 'personal').length < 3) bankSets(c, L, 8).forEach(s => { if (sets.length < 6) sets.push(s); });
  const keys = []; const seenK = {};
  (L.keywords || []).forEach(k => { if (k.spain) return; const x = plain(k.es); if (!x || seenK[x]) return; seenK[x] = 1; keys.push({ x: x, en: plain(k.en) }); });
  if (!keys.length) (L.examples || []).slice(0, 8).forEach(e => { const x = plain(e.es); if (x && !seenK[x]) { seenK[x] = 1; keys.push({ x: x, en: plain(e.en) }); } });
  if (!keys.length) (L.exponents || []).slice(0, 8).forEach(e => { const x = plain(e.es); if (x && !seenK[x]) { seenK[x] = 1; keys.push({ x: x, en: plain(e.en) }); } });
  const ov = OPEN[L.id] || {};   // rewritten openings and side rules: tools/desk/src/es/openings/*.json
  return { id: L.id, title: plain(L.title), canDo: plain(L.canDo || ''), intro: ov.intro || plain(L.summary), words: keys.slice(0, 30), blocks: lessonBlocks(L), rules: ov.rules || rulesFor(L, sc).filter(r => !/[:…]$/.test(r)), sets: sets.filter(s => s.items.length) };
}

// ---------------------------------------------------------------- texts
function textFromParas(id, title, band, paras, gloss, questions, recap) {
  const t = { id: id, title: plain(title), band: band, paras: paras, gloss: gloss, questions: questions };
  if (recap) t.recap = plain(recap); return t;
}
function mapQs(qs) {
  return (qs || []).map(q => {
    if (q.options && q.answer >= 0 && q.answer < q.options.length) return { q: plain(q.q), options: q.options.map(plain), answer: q.answer };
    if (q.accept && q.accept.length && (q.type === 'short' || !q.type)) return { q: plain(q.q), accept: q.accept.map(plain) };
    return null;
  }).filter(Boolean);
}
function storyText(s) {
  let paras = [], qs = [], recap = '';
  s.parts.forEach(p => { paras = paras.concat(paraSents(p.text)); qs = qs.concat(p.questions || []); if (p.recap) recap = p.recap; });
  const gloss = (s.gloss || []).map(g => ({ x: plain(g.es), en: plain(g.en) })).filter(g => g.x && g.en);
  return textFromParas(s.id, s.title, s.band, paras, gloss, mapQs(qs), recap);
}
function passageText(p, band) {
  return textFromParas('p-' + p.id, p.title || p.id, band, paraSents(p.text), (p.gloss || []).map(g => ({ x: plain(g.es), en: plain(g.en) })).filter(g => g.x && g.en), mapQs(p.questions));
}
const pw = p => wc(p.text);
function chooseTexts(c) {
  const att = c.passages.map(id => PASS[id]).filter(Boolean);
  const seen = {}, uniq = []; att.forEach(p => { if (!seen[p.id]) { seen[p.id] = 1; uniq.push(p); } });
  const rank = uniq.map((p, i) => ({ p: p, s: ((p.tenses || []).some(t => c.tenses.has(t)) ? 2 : 0) + (pw(p) >= 60 ? 1 : 0) + (c.themes.has(p.theme) ? 1 : 0) - i * 0.01 })).sort((a, b) => b.s - a.s);
  let chosen = rank.slice(0, 6).map(x => x.p);
  if (chosen.length < 2) {
    const themes = new Set(chosen.map(p => p.theme).concat([...c.themes]));
    const lv = sb.LEVELS.find(l => l.code === c.band).levels;
    const extra = sb.PASSAGES.filter(p => !seen[p.id] && !passUsed[p.id] && lv.indexOf(p.level) >= 0).map(p => ({ p: p, s: (themes.has(p.theme) ? 2 : 0) + ((p.tenses || []).some(t => c.tenses.has(t)) ? 2 : 0) + (pw(p) >= 50 ? 1 : 0) })).sort((a, b) => b.s - a.s);
    for (let i = 0; chosen.length < 2 && i < extra.length; i++) chosen.push(extra[i].p);
  }
  chosen.forEach(p => { passUsed[p.id] = 1; });
  return chosen;
}

// ---------------------------------------------------------------- dictation, back, translate
function storySentences(texts) { const out = []; texts.forEach(t => t.paras.forEach(p => p.forEach(s => out.push(s)))); return out; }
function dictationFor(c, stories, texts) {
  const pool = [];
  [stories, texts].forEach((arr, k) => {
    if (pool.length >= 12 && k) return;
    arr.forEach(t => { const cand = storySentences([t]).filter(s => { const n = wc(s.x); return n >= 3 && n <= 12 && /^[¿¡A-ZÁÉÍÓÚÑ]/.test(s.x) && /[.?!]$/.test(s.x) && !/["«»“”…:]/.test(s.x) && !/\d/.test(s.x); }); pick(cand, Math.ceil(14 / Math.max(1, arr.length)) + 2).forEach(s => pool.push(s)); });
  });
  const lines = pick(pool, 12); if (lines.length < 8) return [];
  const src = stories[0] || texts[0];
  return [{ id: c.id + '-d1', title: 'Dictation: ' + (src ? src.title : c.title), lines: lines }];
}
function backFor(c, stories, texts) {
  const out = [];
  function excerpt(t) {
    // paragraph-aligned window of 50 to 120 words, starting near the middle-front
    const ps = t.paras; if (!ps.length) return null;
    const flat = []; ps.forEach(p => p.forEach(s => flat.push(s)));
    for (let start = 0; start < flat.length; start++) {
      let n = 0, j = start; const sents = [];
      while (j < flat.length && n + wc(flat[j].x) <= 120) { sents.push(flat[j]); n += wc(flat[j].x); j++; if (n >= 55 && /[.!?]$/.test(flat[j - 1].x)) break; }
      if (n >= 50 && n <= 120 && (start > 0 || true)) return sents;
    }
    return null;
  }
  [stories[0], texts[0], stories[1], texts[1]].forEach(t => { if (t && out.length < 2) { const s = excerpt(t); if (s) out.push({ id: c.id + '-b' + (out.length + 1), title: 'Back into Spanish: ' + t.title, sents: s }); } });
  return out;
}
function translateFor(c) {
  const seenR = new Set(); let all = []; c.lessonObjs.forEach(L => lessonRows(c, L).forEach(r => { if (!seenR.has(r.id)) { seenR.add(r.id); all.push(r); } }));
  const rows = all.filter(r => r.k !== 'question' && wc(r.es) >= 4 && wc(r.es) <= 16 && wc(r.en) >= 3);
  const groups = {};
  rows.forEach(r => { const k = unitOf(r) + '|' + r.th; (groups[k] = groups[k] || []).push(r); });
  const gl = Object.keys(groups).map(k => ({ k: k, rows: groups[k].sort((a, b) => seqOf(a) - seqOf(b)) })).sort((a, b) => b.rows.length - a.rows.length);
  const paras = [];
  function window_(rs, size) {
    if (rs.length <= size) return rs;
    let bestI = 0, bestSpan = 1e9; for (let i = 0; i + size <= rs.length; i++) { const span = seqOf(rs[i + size - 1]) - seqOf(rs[i]); if (span < bestSpan) { bestSpan = span; bestI = i; } }
    return rs.slice(bestI, bestI + size);
  }
  const used = new Set();
  for (const g of gl) {
    if (paras.length >= 2) break;
    const rs = g.rows.filter(r => !used.has(r.id)); if (rs.length < 5) continue;
    const w = window_(rs, rs.length >= 7 ? 7 : 5); w.forEach(r => used.add(r.id));
    paras.push({ id: c.id + '-t' + (paras.length + 1), title: 'Sentences: ' + g.k.split('|')[1], lines: w.map(r => { const o = { en: r.en, x: r.es }; if (r.a && r.a.length) o.alts = r.a; return o; }) });
  }
  if (!paras.length && rows.length >= 5) {   // fall back: the closest run of consecutive rows from one source unit
    const byU = {}; rows.forEach(r => { (byU[unitOf(r)] = byU[unitOf(r)] || []).push(r); });
    const u = Object.keys(byU).sort((x, y) => byU[y].length - byU[x].length)[0];
    const rs = byU[u].sort((x, y) => seqOf(x) - seqOf(y)).concat(rows.filter(r => unitOf(r) !== u));
    const w = rs.length > 6 ? window_(byU[u].length >= 5 ? byU[u].sort((x, y) => seqOf(x) - seqOf(y)) : rs, 6) : rs;
    paras.push({ id: c.id + '-t1', title: 'Sentences: ' + (w[0].th || c.title), lines: w.map(r => { const o = { en: r.en, x: r.es }; if (r.a && r.a.length) o.alts = r.a; return o; }) });
  }
  return paras;
}

// ---------------------------------------------------------------- scenes
function sceneItem(s) {
  return { id: s.id, title: plain(s.title), brief: plain(s.brief), turns: s.turns.map(t => {
    const o = { npc: plain(t.npc), npcEn: plain(t.npcEn), intent: plain(t.intent), accept: (t.accept || []).map(plain) };
    if (t.require && t.require.length) o.require = mkChecks(t.require); return o;
  }) };
}

// ---------------------------------------------------------------- tests
function norm(s) { return String(s).toLowerCase().replace(/[^a-záéíóúñü ]/g, '').replace(/\s+/g, ' ').trim(); }
function testFor(c, lessons, built) {
  const items = [], seen = new Set();
  const add = (it, lesson) => { const k = norm(it.q || it.x || it.en || ''); if (!k || seen.has(k)) return false; seen.add(k); it.lesson = lesson; items.push(it); return true; };
  // probes: up to 2 per lesson
  c.lessonObjs.forEach(L => {
    let k = 0;
    (L.probes || []).filter(p => p.kind === 'mcq' && p.options && p.answer >= 0 && p.answer < p.options.length && new Set(p.options.map(plain)).size === p.options.length).slice(0, 2).forEach(p => { if (k < 2 && add({ kind: 'choose', q: plain(p.q), options: p.options.map(plain), answer: p.answer }, L.id)) k++; });
    (L.probes || []).filter(p => p.kind === 'cloze' && /___/.test(p.text) && p.accept && p.accept.length).slice(0, 1).forEach(p => { add({ kind: 'gap', q: plain(p.text), x: plain(p.accept[0]), alts: p.accept.slice(1).map(plain) }, L.id); });
  });
  // contrasts
  let ck = 0;
  c.lessonObjs.forEach(L => {
    const nd = nodesOfLesson(L.id), xs = (nd.teaches || []).concat(nd.uses || []).filter(n => /^x:/.test(n));
    xs.forEach(x => (contrastBy[x] || []).filter(i => i.options && i.answer >= 0 && i.answer < i.options.length && i.gap && new Set(i.options).size === i.options.length).slice(0, 2).forEach(i => {
      if (ck >= 6) return; const q = i.es.slice(0, i.gap[0]) + '___' + i.es.slice(i.gap[1]);
      if (add({ kind: 'choose', q: plain(q), en: plain(i.en), options: i.options.map(plain), answer: i.answer, why: plain(i.why) }, L.id)) ck++;
    }));
  });
  // bank per lesson
  const perLesson = c.lessonObjs.map(L => ({ L: L, rows: lessonRows(c, L).filter(r => r.k !== 'question' && wc(r.es) >= 4 && wc(r.es) <= 12) }));
  let guard = 0;
  while (items.length < 20 && guard++ < 80) {
    let progressed = false;
    perLesson.forEach((pl, i) => {
      if (items.length >= 22) return;
      const rows = pl.rows; if (!rows.length) return;
      const pos = (pl.pos = (pl.pos || 0)); if (pos >= rows.length) return;
      const r = rows[Math.floor((pos * 7919 + i * 31) % rows.length)]; pl.pos++;
      let it;
      if (r.f && r.f.length === 2 && r.f[1] > r.f[0] && r.f[1] - r.f[0] <= 20 && pos % 2 === 0) it = { kind: 'gap', q: r.es.slice(0, r.f[0]) + '___' + r.es.slice(r.f[1]), x: r.es.slice(r.f[0], r.f[1]), en: r.en };
      else { it = { kind: 'type', en: r.en, x: r.es }; if (r.a && r.a.length) it.alts = r.a; }
      if (add(it, pl.L.id)) progressed = true;
    });
    if (!progressed && perLesson.every(pl => !pl.rows.length || pl.pos >= pl.rows.length)) break;
  }
  // order: spread kinds
  items.sort((a, b) => (a.lesson === b.lesson ? 0 : c.ids.indexOf(a.lesson) - c.ids.indexOf(b.lesson)));
  return items.slice(0, 24);
}

// ---------------------------------------------------------------- assemble chapters
const OPEN = {}; try { fs.readdirSync(R + 'tools/desk/src/es/openings').filter(f => /\.json$/.test(f)).forEach(f => Object.assign(OPEN, JSON.parse(fs.readFileSync(R + 'tools/desk/src/es/openings/' + f, 'utf8')))); } catch (e) { /* none yet */ }
Object.keys(OPEN).forEach(k => { OPEN[k].intro = String(OPEN[k].intro).replace(/(?:Hold on to (?:this|one idea|this one idea|one thing)|The (?:one|key) (?:idea|thing)(?: to hold on to| to keep)?(?: is)?|Keep (?:this|one idea)(?: in mind)?|Remember|Remember this):\s+(\S)/g, (m, c) => c.toUpperCase()); });
const LONG = {}; try { fs.readdirSync(R + 'tools/desk/src/es/long').filter(f => /\.json$/.test(f)).forEach(f => JSON.parse(fs.readFileSync(R + 'tools/desk/src/es/long/' + f, 'utf8')).forEach(t => { const b = t.ch.slice(0, 2).toUpperCase(); (LONG[t.ch] = LONG[t.ch] || []).push({ id: t.id, title: t.title, band: b, paras: t.paras, gloss: t.gloss || [], questions: t.questions }); })); } catch (e) { /* none yet */ }
const chapterOut = []; const aliases = {}; let lessonsConverted = 0;
const lessonOwner = {};
ordered.forEach(c => {
  const lessons = c.lessonObjs.map(L => { const l = uncapLesson(buildLesson(c, L)); lessonOwner[L.id] = c.id + '/' + L.id; lessonsConverted++; return l; });
  const stories = c.story.map(storyText);
  const texts = (LONG[c.id] || []).concat(chooseTexts(c).map(p => passageText(p, c.band)));
  // writing
  let wr = c.writing.slice().sort((a, b) => (a.t.id < b.t.id ? -1 : 1));
  if (wr.length > 6) wr = pick(wr, 6);
  if (wr.length < 3) wr = wr.concat(oldTasksFor(c, 3 - wr.length));
  if ((c.band === 'B2' || c.band === 'C1') && !wr.some(w => (w.src === 'old' && w.t.type === 'essay') || (w.t.minWords || 0) >= 120)) {
    const es = oldTasks.filter(t => t.type === 'essay' && !usedOld[t.id] && LEVELBAND[t.level] === c.band).sort((a, b) => (c.themes.has(b.theme) ? 1 : 0) - (c.themes.has(a.theme) ? 1 : 0))[0];
    if (es) { usedOld[es.id] = 1; if (wr.length >= 6) wr.pop(); wr.push({ src: 'old', t: es }); }
  }
  const writing = wr.map(w => writingItem(w, c));
  const unitCanDo = []; c.units.forEach(u => (u.canDo || []).forEach(x => { if (unitCanDo.indexOf(x) < 0) unitCanDo.push(x); }));
  let canDo = c.split || unitCanDo.length > 8 ? c.lessonObjs.map(l => l.canDo).filter(Boolean).slice(0, 6) : unitCanDo;
  if (!canDo.length) canDo = c.lessonObjs.map(l => l.canDo).filter(Boolean).slice(0, 6);
  if (!canDo.length) canDo = c.lessonObjs.map(l => 'work with ' + plain(l.title).toLowerCase()).slice(0, 6);
  const ch = {
    id: c.id, band: c.band, n: c.n, title: plain(c.title), goal: plain(c.units[0].goal || ''), canDo: canDo.map(plain),
    lessons: lessons, story: stories, texts: texts, dictation: dictationFor(c, stories, texts), translate: translateFor(c), back: backFor(c, stories, texts),
    scenes: c.scenes.sort((a, b) => (a.id < b.id ? -1 : 1)).map(sceneItem), writing: writing, test: testFor(c, lessons)
  };
  if (c.deep) ch.optional = true;
  chapterOut.push(deepClean(ch));
});
// the rest of the passages: library shelves by band and theme
(() => {
  const used = new Set(); chapterOut.forEach(c => c.texts.forEach(t => used.add(t.id)));
  const TH = {}; (sb.THEMES || []).forEach(t => { TH[t.id] = t.en || t.label || t.title || t.id; });
  const shelf = {}, gateBand = { 1: 'A1', 2: 'A2', 3: 'B1', 4: 'B1', 5: 'B2', 6: 'B2', 7: 'B2', 8: 'C1', 9: 'C1', 10: 'C1' };
  sb.PASSAGES.forEach(p => { if (used.has('p-' + p.id)) return; const b = p.cefr || gateBand[p.level] || 'B1', k = b + '|' + (p.theme || 'general'); (shelf[k] = shelf[k] || []).push(p); });
  Object.keys(shelf).sort().forEach(k => { const [b, th] = k.split('|');
    chapterOut.push(deepClean({ id: 'lib-' + b.toLowerCase() + '-' + th.replace(/[^a-z0-9]+/gi, '-').toLowerCase(), band: b, n: 0, library: true, title: TH[th] || th, goal: '', canDo: [], lessons: [], story: [], texts: shelf[k].map(p => passageText(p, b)), dictation: [], translate: [], back: [], scenes: [], writing: [], test: [] })); });
})();
// aliases
Object.keys(lessonOwner).forEach(id => { Lessons.idsOf(id).forEach(o => { if (o !== id) aliases[o] = lessonOwner[id]; }); });
Object.keys(sb.LESSON_ALIASES || {}).forEach(o => { const t = Lessons.canon(o); if (lessonOwner[t] && !aliases[o]) aliases[o] = lessonOwner[t]; });
// ids that days name but are aliases
sb.COURSE_DAYS.forEach(d => { if (d.lesson) { const L = Lessons.byId(d.lesson); if (L && lessonOwner[L.id] && d.lesson !== L.id) aliases[d.lesson] = lessonOwner[L.id]; } });

const sizes = writeAll('es', 'Fluidez', chapterOut, { aliases: aliases });

// ---------------------------------------------------------------- report
const med = a => { const s = a.slice().sort((x, y) => x - y); return s[Math.floor(s.length / 2)]; };
const stat = f => { const a = chapterOut.map(f); return a.length ? Math.min(...a) + '/' + med(a) + '/' + Math.max(...a) : '-'; };
console.log('chapters per band:', BANDS.map(b => b + '=' + chapterOut.filter(c => c.band === b).length).join(' '), 'total', chapterOut.length);
['lessons', 'story', 'texts', 'dictation', 'translate', 'back', 'scenes', 'writing', 'test'].forEach(k => console.log('  ' + k + ' min/median/max', stat(c => c[k].length)));
console.log('lessons converted', lessonsConverted, 'of 405; dropped lessons', lessonsDropped.length, lessonsDropped.slice(0, 10).join('; '));
console.log('stories', chapterOut.reduce((n, c) => n + c.story.length, 0), 'of', STORIES.length, '| scenes', chapterOut.reduce((n, c) => n + c.scenes.length, 0), 'of', SCENES.length,
  '| rebuild writing', rwIn, '| old writing used', Object.keys(usedOld).length, '| aliases', Object.keys(aliases).length);
console.log('scenes dropped', report.dropped.length, '; notes', report.notes.join('; '));
const big = Object.keys(sizes).filter(k => sizes[k] > 400 * 1024); console.log('files over 400KB:', big.map(k => k + ' ' + sizes[k]).join(', ') || 'none', '| max', Math.max(...Object.values(sizes)));
fs.writeFileSync(R + 'tools/desk/.build-es-report.json', JSON.stringify(report, null, 1));
