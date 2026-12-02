'use strict';
// node tools/desk/build-es.js
// Converts the phone app's Spanish course into desk chapter data: desk/es/data/course.js and desk/es/data/ch/<id>.js
const fs = require('fs');
const { makeSandbox, R } = require('./lib-es');
const { writeAll } = require('./lib-out');
const { applyTest } = require('./voice');
const practice = require('./practice'), extra = require('./es-extra');
const tests = require('./es-tests');
const unitsOf = require('./es-units');   // A1 to B1: which conversations, writing and sentences a unit has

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
  const TN = { presente: 'present', preterito: 'preterite', imperfecto: 'imperfect', futuro: 'future', condicional: 'conditional', perfecto: 'present perfect', plusc: 'past perfect', presubj: 'present subjunctive', impsubj: 'past subjunctive', impaf: 'command form', impneg: 'negative command', condperf: 'conditional perfect', futperf: 'future perfect', perfsubj: 'present perfect subjunctive', pluscsubj: 'past perfect subjunctive' };
  const TX = { presente: 'hablo, como, vivo', preterito: 'hablé, comió, fui', imperfecto: 'hablaba, comía, era', futuro: 'hablaré, será', condicional: 'hablaría, sería', perfecto: 'he hablado, ha comido', plusc: 'había hablado, había ido', presubj: 'hable, coma, sea', impsubj: 'hablara, comiera, fuera' };
  const tname = x => TN[x] || x || 'right';
  const forms = () => { try { const f = E.conjugate(E.verbByInf(c.inf), c.tense), ps = E.personsFor(c.tense); const u = []; ps.forEach((p, i) => { const v = f[i]; if (v && !/vosotr/.test(p) && u.indexOf(v) < 0) u.push(v); }); return u.length ? ': ' + u.slice(0, 3).join(', ') : ''; } catch (e) { return ''; } };
  if (t === 'verbForm' || t === 'verbFormAny') return 'Use a form of ' + (c.inf || 'the verb') + ' in the ' + tname(c.tense) + forms();
  if (t === 'anyVerbInTense') return 'Use a verb in the ' + tname(c.tense) + (TX[c.tense] ? ', like ' + TX[c.tense] : '');
  if (t === 'avoidsAny') return 'Avoid: ' + (c.words || []).slice(0, 4).join(', ');
  if (t === 'person') return 'Use a verb for ' + c.person;
  if (t === 'avoidsPerson') return 'Do not use ' + c.person;
  if (t === 'verbType') return 'Use a verb that ends in -' + c.ending;
  if (t === 'distinctTenses') return 'Use at least ' + c.n + ' different tenses';
  if (t === 'connectorFrom') return ({ contraargumentativo: 'Use a linking phrase of contrast (sin embargo, no obstante, ahora bien)', consecutivo: 'Use a linking phrase of result (por lo tanto, así que, de ahí que)', aditivo: 'Use a linking phrase that adds (además, asimismo)', reformulador: 'Use a linking phrase that rephrases (es decir, o sea, en otras palabras)', estructurador: 'Use a linking phrase that orders your points (en primer lugar, por otra parte)', causal: 'Use a linking phrase of cause (ya que, puesto que, dado que)', conclusivo: 'Use a linking phrase that concludes (en conclusión, en definitiva)', atenuador: 'Soften a claim (en cierto modo, hasta cierto punto, al parecer)', comentador: 'Use a linking phrase that moves the topic on (pues bien, ahora bien, así las cosas)', focalizador: 'Put the weight on one thing (sobre todo, en particular, precisamente)', justificativo: 'Use a linking phrase of reason (ya que, puesto que, dado que)', concesivo: 'Use a linking phrase of concession (aunque, a pesar de que)', 'ordenador-inicio': 'Open with a phrase that starts the order (en primer lugar, para empezar)', 'ordenador-continuidad': 'Use a phrase that carries the order on (en segundo lugar, por otra parte)', 'ordenador-cierre': 'Close with a phrase that ends the order (por último, para terminar)', 'reformulador-explicativo': 'Use a phrase that rephrases (es decir, o sea)', 'reformulador-recapitulativo': 'Use a phrase that sums up (en resumen, en definitiva)', 'reformulador-rectificativo': 'Use a phrase that corrects (mejor dicho, más bien)', 'reformulador-distanciamiento': 'Use a phrase that brushes a detail aside (de todos modos, en cualquier caso)' })[c.class] || 'Use a linking phrase (sin embargo, además, por eso)';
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
function writingItem(w, c) { const o = writingItem0(w, c); if (WDROP[o.id]) o.checks = o.checks.filter(k => !WDROP[o.id].test(k.label)); if (WFACT[o.id]) o.prompt += ' ' + WFACT[o.id]; return plainer(o); }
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
  return { t: 'table', head: ['', inf], rows: persons.map((p, i) => [/^vosotr/.test(p) ? 'vosotros (Spain)' : p, forms[i]]), targetCols: [1] };
}
const SCRIPTS = {}; B.forEach(b => Object.assign(SCRIPTS, sb['SCRIPTS_' + b.toUpperCase()]));
// ---- what a lesson says must be on its page, in plain words
const momentLines = m => [].concat(...m.map(x => { const a = String(x.es).split('\n'), b = String(x.en || '').split('\n'); return a.map((l, i) => ({ x: plain(l), en: plain(b[i] || '') })); })).filter(o => o.x);
// The note after a phrase is kept when it says when, where or to whom the phrase is said. Register labels and grammar remarks are not.
const USE_NOTE = /(?:^|\s)tú(?![a-záéíóúñ])|\b(when|with (?:anyone|someone|an? (?:friend|stranger|person|group|child|customer|teacher|boss|doctor|waiter|colleague|woman|man|superior|neighbour|relative|letter|speech)|people|friends|strangers|older)|to (?:an? (?:friend|stranger|person|group|child|customer|teacher|boss|doctor|waiter|colleague|woman|man|superior|neighbour|relative|letter|speech)|anyone|someone|people|friends|strangers|your)|usted|ustedes|among|friends?|strangers?|older|after you|until|Spain|Colombia|Latin America|blunt|softer|softest|warmer|gentle|safe|rude|written|spoken|letters?|emails?|phone|at the (?:door|table|counter)|writing|speech|polite(?:ly)?|politer|formal|informal|casual|colloquial|standard|everyday|sympathetic|reluctance|reluctant|warm|intimate|firm|firmer|neutral|safest|sincere|joking|ironic|sarcastic)\b/i;
const NOT_NOTE = /[()]|\b(?:SN|[ABC][12])\b|subjun|indicat|infinit|particip|clause|clausula|antecedent|anaphor|cataphor|deic|clitic|imperfec|condicional|conditional|noun|adjective|verb\b|pronoun|agree|apposit|singular|plural|superlat|negation|nominal|lexical|ativo|ador\b|comentador|gustar.type|register|\+ /i;
const EN_WORD = /\b(?:the|an?|to|of|with|and|for|is|you|your|as|or|in|when|at|before|after|said|used|among|only)\b/i, ES_WORD = /[ñ¿¡]|\b(?:que|para|por|los|las|una|del|con|de|el|la|se|sin|como|sobre)\b/i;
const LABEL_WORD = /^(?:very|fairly|semi|more|the|standard|everyday|form|formal|informal|casual|neutral|written|spoken|polite|colloquial|and|or|usted|tú|ustedes)$/;
function withNote(en, note) {
  const n = plain(note || '').replace(/[.;]$/, '');
  if (!n || n.length > 95 || !USE_NOTE.test(n) || NOT_NOTE.test(n) || (ES_WORD.test(n) && !EN_WORD.test(n)) || n.toLowerCase().split(/[^a-záéíóúñ]+/).every(w => !w || LABEL_WORD.test(w))) return en;
  return en + ' (' + n + ')';
}
// Comparison tables stay out, except false friends and forms the lesson shows nowhere else.
const KEEP_TABLE = {
  'gr-cognados-a1': { after: 'Ten false friends', head: ['Spanish', 'What it means', 'Careful'] },
  'gr-numero-sustantivos-a1': { h: 'One and more than one', head: ['One / more than one', 'English', 'How'] },
  'gr-genero-adjetivo-a1': { h: 'The forms side by side', head: ['Masculine / feminine', 'English', 'How'] },
  'gr-posesivos-forma-a1': { h: 'The forms side by side', head: ['Spanish', 'English', 'Remember'], only: /^(?:mi libro \/|su casa|nuestra casa)/ },
  'gr-presente-irregular-a2': { h: 'The verbs in full', head: ['yo, tú, él or usted, nosotros, ellos or ustedes', 'English', 'What changes'] }
};
function keepTable(L, k) {
  return { t: 'table', head: k.head, rows: (L.contrasts || []).filter(c => !/^\s*\*/.test(c.es) && (!k.only || k.only.test(plain(c.es)))).map(c => [plain(c.es).replace(/\b\w*(?:éis|áis|ís), /g, ''), plain(c.en), inline(c.note || '')]), targetCols: [0] };
}
const EXTRA_TABLE = { 'gr-pronombre-sujeto-a1': { after: 'The forms', table: { t: 'table', head: ['English', 'Spanish'], rows: [['I', 'yo'], ['you (a friend)', 'tú'], ['he, she, you (polite)', 'él, ella, usted'], ['we', 'nosotros, nosotras'], ['they, you (all)', 'ellos, ellas, ustedes'], ['you (all), only in Spain', 'vosotros, vosotras']], targetCols: [1] } } };
const EXTRA_WORDS = {
  'dlg-presentarse': [['sí', 'yes'], ['por favor', 'please'], ['gracias', 'thank you'], ['el azúcar', 'the sugar'], ['aquí', 'here'], ['¡Qué bien!', 'Great!'], ['claro', 'of course'], ['perfecto', 'perfect'], ['aprender español', 'to learn Spanish'], ['practicar inglés', 'to practise English'], ['yo', 'I'], ['Canadá', 'Canada']],
  'gr-cognados-a1': [['el restaurante', 'the restaurant'], ['el café', 'the coffee; the café'], ['fantástico', 'fantastic'], ['es verdad', "that's true"], ['muy', 'very'], ['popular', 'popular'], ['y', 'and']],
  'nt-origen-a1': [['Irlanda', 'Ireland']],
  'fn-establecer-comunicacion-a1': [['Son las tres.', "It's three o'clock."], ['gracias', 'thank you']],
  'nt-familia-a1': [['la hermana mayor', 'the older sister'], ['el hermano pequeño', 'the little brother']]
};
const vosRows = bl => bl.map(b => b.t === 'table' ? Object.assign({}, b, { rows: b.rows.map(r => r.map((c, i) => i === 0 && /^vosotros$/i.test(plain(c)) ? 'vosotros (Spain)' : c)) }) : b);
// Plain words for text that comes from the openings, the scripts and the grammar notes: [what it says, what it should say]
const PLAIN_WORDS = [
  ['the ordinary form', 'the indicative'], ['The ordinary form', 'The indicative'], ['the ordinary verb', 'the indicative'],   // the phone scripts call the indicative the ordinary form
  ['Test: if you can ask what and answer with lo, it is a real object, not a periphrasis.', 'Test: if you can ask what and answer with lo, it is a real object, so the verbs are separate.'],
  ['a tonic pronoun used for emphasis', 'a pronoun such as a mí used for emphasis'],
  ['Use a dative pronoun and the article, not a possessive: Le cortaron', 'Use le or another indirect object pronoun and the article, not a possessive: Le cortaron'],
  ['A cleft such as A María fue a quien Juan vio ayer isolates one element as the new information.', 'A split sentence such as A María fue a quien Juan vio ayer picks out one part as the new information.'],
  ['A cleft isolates the new information', 'A split sentence picks out the new information'],
  ['Fronting, clefts, lo de and a doubled pronoun', 'Moving a word to the front, splitting the sentence, lo de and a doubled pronoun'],
  ['when several clitics stack up', 'when several pronouns stack up'], ['Clitic order is fixed', 'The order of the pronouns is fixed'],
  ['Explicative apposition sits between commas', 'An extra noun that only adds information sits between commas'], ['Without commas, apposition narrows the noun', 'Without commas, the second noun says which one'],
  ['In a past narrative use anaphoric time', 'In a story about the past, count from the story'],
  ['take the article and a dative pronoun: Me duele', 'take the article and me, te or le: Me duele'],
  ['This is deixis, and it depends on your position and your moment.', 'They depend on your position and your moment.'],
  ['a catalogue of periphrases with precise aspect', 'verb phrases that say exactly how an action goes'],
  ['Formal Spanish at C1 is not B2 politeness in longer words.', 'Formal Spanish is more than politeness in longer words.'], ['It has its own syntax', 'It has its own sentence patterns'],
  ['B2 argues to win. C1 argues to be right', 'An ordinary argument tries to win. This one tries to be right'], ['the concession built into the syntax', 'the concession built into the sentence'],
  ['Only clitics such as le may come between', 'Only small pronouns such as le may come between'], ['only clitics may intervene', 'only small pronouns may come between'],
  ['A predicative can hide behind the object', 'A second noun can describe the object'], ['The dative of interest asks for a delimited direct object', 'The extra me, te or se asks for a definite amount'],
  ['With a dative of interest the object must be delimited', 'With the extra me, te or se the object must be a definite amount'],
  ['A clitic can change meaning', 'A small pronoun can change meaning'], ['Sometimes the clitic is optional', 'Sometimes the pronoun is optional'],
  ['Deixis moves with the tense', 'Words of time and place move with the tense'], ['Deixis moves with it', 'Words of time and place move with it'], ['Deixis has to move with the tense', 'Words of time and place have to move with the tense'], ['Deictics shift too', 'Words of time, place and person shift too'],
  ['Deictic adverbs (', 'Adverbs of place ('], ['The definite article, deictic', 'The article'], ['Deictic: obvious from the situation', 'Obvious from the situation'],
  ['Deixis espacial (A2)', 'Aquí, ahí, allí'], ['Rematización (A2): posesión', 'Lo nuevo al final: posesión'], ['"Deixis am phantasma": narrating', 'Narrating'],
  ['precise words from the unit', 'precise words'], ['earlier in B2', 'in an earlier unit'],
  ['Nuestro and vuestro agree in gender and number: nuestra casa, nuestros libros.', 'Nuestro agrees in gender and number: nuestra casa, nuestros libros.'], ['nuestro (Spain: vuestro): agree for gender and number', 'nuestro agrees in gender and number'], ['(and Spain only <i>vuestro</i>) ', ''], ['(and Spain only vuestro) ', ''],
  ['In quiero, quieres, quiere, queremos, queréis, quieren, the vowel changes everywhere except nosotros and vosotros.', 'In quiero, quieres, quiere, queremos, quieren, the vowel changes everywhere except nosotros.'], ['in four of the six persons', 'in every person but nosotros'],
  ['never in nosotros or vosotros', 'never in nosotros'], ['(or in <i>vosotros</i>, used only in Spain)', ''], [' (or in vosotros, used only in Spain)', ''],
  ['In quiero/quieres/queremos, which two forms keep the vowel unchanged?', 'In quiero/quieres/queremos, which form keeps the vowel unchanged?'], ['nosotros and vosotros (Spain)', 'nosotros'], ['tener → tengo, tienes, tiene, tenemos, tenéis, tienen', 'tener → tengo, tienes, tiene, tenemos, tienen'],
  ['hemos, habéis, han', 'hemos, han'], ['hemos / habéis / han', 'hemos / han'], ['we have / you have / they have', 'we have / they, you (ustedes) have'], ['hablaremos / hablaréis / hablarán', 'hablaremos / hablarán'], ['we / you / they will speak', 'we / they, you (ustedes) will speak'],
  ['queremos, queréis, quieren', 'queremos, quieren'], ['those four make a boot shape around the two that stay regular', 'the forms that change make a boot shape around the one that stays regular'], ['nosotros untouched, and vosotros in Spain', 'nosotros untouched'],
  ['quiero, quieres, quiere, queremos, queréis, quieren', 'quiero, quieres, quiere, queremos, quieren'], ['<b>queremos</b>, <b>queréis</b>', '<b>queremos</b>'], ['queremos, queréis, ', 'queremos, '], ['gentilicio breaks the invariable-consonant rule', 'nationalities ending in a consonant add -a'], ['consonant ending: invariable', 'ends in a consonant: no change'], ['same exception, and loses', 'the same, and loses'], ['genuinely ambiguous without context', 'the context says which'], ['conozco, conoces, conoce, conocemos', 'conozco, conoces, conoce, conocemos, conocen'], ['No vayáis solos.', 'No vayan solos.'], ['(hemos, habéis, han)', '(hemos, han)'], ['(he, has, ha, hemos, habéis, han)', '(he, has, ha, hemos, han)'], ['in Spain formal writing in Spain keeps', 'formal writing in Spain keeps'],
  ['NO es una perífrasis?', 'NO es una unidad de dos verbos?'], ['in your own A2 writing', 'in your own writing'], ['check your own A2 writing', 'check your own writing'], ['likes and preferences at B1 depth', 'likes and preferences in some depth'], ['tastes, at B1 depth', 'tastes, in some depth'],
  ['Vosotros drops the r of the infinitive and adds d: hablad, comed.', 'Ustedes uses the same swap as usted, with n: hablen, coman.'], [' (Spain also has <i>hablad, comed</i>.)', ''], [' Vosotros = infinitive with -r → -d (hablad).', ''],
  ['no hablemos, no habléis, no hablen', 'no hablemos, no hablen'], ['(usted, nosotros, vosotros, ustedes)', '(usted, nosotros, ustedes)'], ['Group instructions: <i>No lleguéis tarde.</i>', 'Group instructions: <i>No lleguen tarde.</i>'],
  ['us / to you (vosotros, Spain) / to them', 'us / to them']
];
function plainer(o, key) {
  if (typeof o === 'string') { if (key === 'id' || key === 'pattern' || key === 'model' || key === 'flags') return o; PLAIN_WORDS.forEach(w => { if (o.indexOf(w[0]) >= 0) o = o.split(w[0]).join(w[1]); }); return o; }
  if (Array.isArray(o)) return o.map(v => plainer(v, key));
  if (o && typeof o === 'object') { const r = {}; Object.keys(o).forEach(k => { r[k] = plainer(o[k], k); }); return r; }
  return o;
}
// Facts a writing task needs that are told elsewhere in the story
const WFACT = {
  'w-u01-02': 'Vale is from Medellín and works in a café in La Candelaria.',
  'w-u03-11': "Vale's plan: thirty days and two million pesos. Don Hernando wants to watch football there on Sundays. You open on Saturday.",
  'w-u06-02': 'It was small, with a radio and four tables.',
  'w-u06-05': 'It had a jukebox (una máquina de discos), and your grandmother was thirty.',
  'w-u06-08': 'You told Mr Ruiz the truth, and Don Hernando was here too.',
  'w-u06-14': 'He was a happy man, and he had a new radio.',
  'w-u06-17': 'You wanted to change the record but could not, and you left the radio on the table.',
  'w-u20-02': 'Tomorrow: cloudy, rain in the afternoon. Sunday: sun, but a lot of wind.',
  'w-u29-08': 'Altamira wants to put up a big, expensive hotel where the old houses are.',
  'w-u30-06': 'Before, he was friendly and made jokes; now he is serious and hardly talks to anyone.',
  'w-u31-05': 'The story: a cold, rainy night in 1985, he was driving his taxi in the centre, the lights went out, and he stopped at the café, where Rosa had a candle and gave coffee to the taxi drivers.',
  'w-u31-07': 'He said that Rosa wrote to Joaquín every year, that she was afraid to send the letters, and that Joaquín left one night and never came back.',
  'w-u33-08': 'One place has an excellent kitchen, but it is far from the centre. Another is near, but has no kitchen.',
  'w-u38-02': 'The two old houses on Calle 11 were knocked down at night, and the man who signed the permits was suspended yesterday.',
  'w-u38-08': 'The case: two old houses in your neighbourhood were knocked down at night, and the man who gave the permits has been suspended.',
  'w-u39-08': 'The statement explains why the café matters: its history, the neighbours and the people who come every day.',
  'w-u41-10': 'They sent the whole block a letter with no explanation and want everyone to sign within a week.',
  'w-u41-12': 'She told you that Joaquín asked her that the family make peace. She asked you to come without a lawyer and to take good care of his blue notebook.',
  'w-u44-10': 'The facts: a National University study says the building went up in 1920 and keeps most of its design; the city archive says only three houses of that time are left on the street.',
  'w-u46-06': 'He denied signing any document and taking the offer. He admitted that he met someone from Altamira, that the offer was generous and that he hesitated for some days.',
  'w-u46-08': 'The rumours: the company has been talking to the owners for months; a spokesman says every offer is fair; a neighbour says the visits were not friendly; another was offered money to say nothing.',
  'w-u46-13': 'About forty people came, most around seven. Yesid missed the first part, came around eight and explained what had happened. Vale did not believe him. Don Hernando remembered the visit from Altamira, but not the date. The next meeting is at six.',
  'w-u46-02': 'The facts: it began at seven and over sixty people came; Altamira has bought two buildings on the block and people think it will soon make an offer for the others; everyone agreed not to talk to the buyers alone, and to ask a lawyer for help.',
  'w-u53-01': 'What you have heard: Altamira has bought almost the whole block; the owner of the hardware shop sold last week; Vale says the corner bakery has had a very good offer.',
  'w-u59-05': "The offer is for the corner building, almost double the last one, and the neighbours are divided.",
  'w-u60-09': 'The chapter about the taxi on the rainy night is exactly right; the best thing is his calm, teasing voice; the chapter about politicians is the weakest.'
};
const CH_TITLE = {
  'b2-11': 'Stories, people and places, again', 'b2-12': 'What you can do, remember and feel', 'b2-17': 'Pointing, hinting and set expressions', 'b2-18': 'The article, where English has none, part 2',
  'c1-04': 'Irony and what goes unsaid', 'c1-11': 'Holding a long text together', 'c1-12': 'Every kind of clause, part 1', 'c1-13': 'Every kind of clause, part 2', 'c1-14': 'Articles, gender and number for effect', 'c1-15': 'Nouns, adjectives and question words for effect', 'c1-16': 'Objects, pronouns and agreement',
  'c1-17': 'The senses, in a writer’s words', 'c1-18': 'Shape, size and state, in a writer’s words', 'c1-19': 'Space and movement, in depth', 'c1-20': 'When things happen', 'c1-21': 'How often and how long', 'c1-22': 'Quantity and degree', 'c1-23': 'Existence, certainty and events', 'c1-24': 'Judging well, part 1', 'c1-25': 'Judging well, part 2', 'c1-26': 'Verbs of thinking and saying'
};
// Each unit's goal, from its own lessons, where the course unit has none of its own or one goal served two units
const CH_GOAL = {
  'a1-03': 'I can use el and la, make plurals, make adjectives agree, and count.', 'a1-04': 'I can talk about my family, say what there is somewhere, and say what I want, can do and am going to do.',
  'a1-05': 'I can say what happened and when, and set the scene for it.', 'a1-06': 'I can say what I like and prefer, and agree or disagree with someone.', 'a1-07': 'I can tell the time, give a date, and describe my day from morning to night.',
  'a1-10': 'I can order food and drink, buy something, ask what it costs and pay.', 'a1-11': 'I can make plans to meet, and say what I need and how I feel.', 'a1-13': 'I can join short sentences with que and say where, when and how much.',
  'a2-01': 'I can tell what happened with the irregular pasts (tuve, pude, hice) and keep the order of events clear.', 'a2-02': 'I can describe how things were and what I used to do.', 'a2-04': 'I can compare people and things and say which I would pick.', 'a2-05': 'I can give reasons and conditions, advise someone, and propose something.',
  'a2-06': 'I can say who something is done to or for, and use two pronouns together: se lo.', 'a2-07': 'I can ask for something politely, and accept or turn down a request.', 'a2-08': 'I can shop for clothes, deal with a phone call and get something done.', 'a2-09': 'I can ask how someone is, and react to good and bad news.',
  'a2-10': 'I can describe a place and the people in it, and introduce someone.', 'a2-11': 'I can talk about my plans and the future, and say what I would do.', 'a2-12': 'I can say what I want someone else to do and what I hope will happen.', 'a2-13': 'I can write everyday texts a paragraph long and find my own mistakes.',
  'b1-01': 'I can give an opinion, say how sure I am, and agree or disagree with a reason.', 'b1-02': 'I can come down for or against something and put the other side.', 'b1-03': 'I can tell a longer story that reaches back before its own beginning.', 'b1-04': 'I can give advice, make plans, and say what will happen if something else does.',
  'b1-05': 'I can talk about what is not the case, and about what would have been.', 'b1-06': 'I can say how I feel and show that I know how someone else feels.', 'b1-07': 'I can say what I like other people to do, what I prefer, and what something is worth.', 'b1-08': 'I can ask for help, refuse without offence, give an order and forbid something.',
  'b1-09': 'I can keep a conversation going, interrupt politely, and handle a phone call.', 'b1-10': 'I can describe a person, a place and an object for a whole paragraph.', 'b1-11': 'I can join ideas with cause, result, concession and comparison.', 'b1-12': 'I can congratulate, wish well, apologise, warn and reproach gently.',
  'b1-13': 'I can write a letter and a composition, and give a talk.', 'b1-14': 'I can say how big something is, what it feels like, and what state it is in.',
  'b2-01': 'I can agree, disagree and judge at the right strength for the place I am in.', 'b2-02': 'I can build an argument with a thesis, a source, the other side and a reservation.', 'b2-03': 'I can talk about what would have happened, and guess at what probably did.', 'b2-04': 'I can express sadness, anger, surprise and relief with the right word rather than a loud one.',
  'b2-05': 'I can follow the news in Spanish, including Spanish from Spain, and say what I make of it.', 'b2-06': 'I can report what people said, and keep my distance from it.', 'b2-07': 'I can move the emphasis in a sentence without changing its words.', 'b2-08': 'I can describe objects, tastes and quantities exactly.',
  'b2-09': 'I can write a job application, a complaint and a formal request.', 'b2-10': 'I can manage a conversation where the other person and I want different things.', 'b2-11': 'I can tell a story in five stages, describe a person and a place, and give a talk.', 'b2-12': 'I can say what I am good at and what I remember, pick something out, and rewrite my work for another reader.',
  'b2-15': 'I can place an adverb so that it goes with the right word, and say how much exactly.', 'b2-18': 'I can use or leave out the article where it changes the meaning.', 'b2-21': 'I can say whether something is right, fitting, important or interesting.', 'b2-22': 'I can talk about success, value, usefulness, and what is real or pretended.',
  'c1-01': 'I can choose between the past, present and subjunctive tenses for effect.', 'c1-02': 'I can make guesses, say what must be done, give orders, and give or refuse permission.', 'c1-03': 'I can soften a claim, report it, or make it without owning it.', 'c1-04': 'I can recognise irony, doubt a claim, and hear what a question is really doing.',
  'c1-05': 'I can write a business letter and an academic text, and greet and take leave formally.', 'c1-06': 'I can write a complaint and a long composition, speak in public, and thank people formally.', 'c1-07': 'I can write an argumentative essay and link its steps.', 'c1-08': 'I can talk about feelings in the idioms Spanish speakers use.',
  'c1-09': 'I can be precise about a place, a moment and a change.', 'c1-10': 'I can write a review, describe people and places, and keep a listener with me.', 'c1-11': 'I can choose what a sentence puts first, and keep a long text clear about who or what it means.', 'c1-12': 'I can use every kind of clause of cause, comparison, concession, condition, result and place.',
  'c1-13': 'I can use clauses of purpose and time, noun clauses, and every relative pronoun.', 'c1-14': 'I can use articles, gender, plurals, demonstratives and possessives for effect.', 'c1-15': 'I can use nouns without an article, choose the right kind of adjective, and exclaim and ask in more ways.', 'c1-16': 'I can choose le or lo, make verbs agree in hard cases, and place adverbs well.',
  'c1-17': 'I can describe taste, smell, touch, sight and sound in the words a writer would choose.', 'c1-18': 'I can describe the state, age, size, shape and material of things in the words a writer would choose.', 'c1-20': 'I can say exactly when things happen, before, after, at once or late.', 'c1-21': 'I can say how often things happen, and how they begin, go on and end.',
  'c1-23': 'I can say what exists, what is certain, what is real and what is required.', 'c1-24': 'I can grade quality, interest, importance and correctness with the precise adjective.', 'c1-25': 'I can talk about value, success, usefulness, ability and ease with the precise word.', 'c1-26': 'I can report thought and speech with the verb that says how it was thought or said.'
};
function lessonBlocks(L) {
  const bl = [];
  if (L.moment && L.moment.length) { bl.push({ t: 'h', text: 'The conversation' }); bl.push({ t: 'ex', items: momentLines(L.moment) }); }
  const KT = KEEP_TABLE[L.id];
  (L.sections || []).forEach(s => {
    if (s.h) bl.push({ t: 'h', text: plain(s.h) }); htmlBlocks(s.html).forEach(b => bl.push(b));
    if (KT && KT.after && plain(s.h) === KT.after) bl.push(keepTable(L, KT));
    if (EXTRA_TABLE[L.id] && EXTRA_TABLE[L.id].after === plain(s.h)) bl.push(EXTRA_TABLE[L.id].table);
  });
  if (KT && !KT.after) { bl.push({ t: 'h', text: KT.h }); bl.push(keepTable(L, KT)); }
  if (L.exponents && L.exponents.length) {
    bl.push({ t: 'h', text: 'Ways to say it' });
    bl.push({ t: 'ex', items: L.exponents.map(e => ({ x: plain(e.es), en: withNote(plain(e.en), e.note) })) });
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
  return vosRows(bl);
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
  return sets;
}
function bankSets(c, L, n) {
  const rows = lessonRows(c, L).filter(r => r.k !== 'question');
  const sets = [];
  const withF = rows.filter(r => r.f && r.f.length === 2 && r.f[1] > r.f[0] && r.f[1] - r.f[0] <= 20 && wc(r.es) >= 4 && wc(r.es) <= 12);
  const ty = rows.filter(r => wc(r.es) >= 4 && wc(r.es) <= 11 && withF.indexOf(r) < 0 || withF.length < 4);
  if (ty.length >= 4) sets.push({ kind: 'type', title: 'Into Spanish', items: pick(ty, n).map(r => { const o = { en: r.en, x: r.es }; if (r.a && r.a.length) o.alts = r.a; return o; }) });
  return sets;
}
function buildLesson(c, L) {
  const sc = SCRIPTS[L.id] || SCRIPTS[Lessons.canon(L.id)];
  const sets = [];
  if (sc) {
    if (sc.readAndPick && sc.readAndPick.length) sets.push({ kind: 'choose', title: 'Read and pick', help: 'Read the Spanish and choose the answer.',
      items: sc.readAndPick.filter(r => r.options && r.answer >= 0 && r.answer < r.options.length && new Set(r.options.map(plain)).size === r.options.length).map(r => { const o = { q: plain(r.q), options: r.options.map(plain), answer: r.answer }; if (r.es) o.x = plainNL(r.es); if (r.why) o.why = plain(r.why); return o; }) });
    if (sc.yourTurn && sc.yourTurn.length) sets.push({ kind: 'type', title: 'Your turn', help: 'Write it in Spanish.', items: sc.yourTurn.map(y => { const o = { en: plain(y.en), x: plain(y.es) }; if (y.accept && y.accept.length) o.alts = y.accept.map(plain); return o; }) });
    if (sc.translate && sc.translate.length) sets.push({ kind: 'type', title: 'Translate', help: 'Put the English into Spanish.', items: sc.translate.map(y => { const o = { en: plain(y.en), x: plain(y.es) }; if (y.accept && y.accept.length) o.alts = y.accept.map(plain); return o; }) });
    if (sc.personal && sc.personal.prompt) sets.push({ kind: 'personal', title: 'In your own words', items: [{ prompt: plain(sc.personal.prompt), checks: mkChecks(sc.personal.constraints), model: plain(sc.personal.model) }] });
  }
  probeSets(L).forEach(s => sets.push(s));
  if (sets.filter(s => s.kind !== 'personal').length < 3) bankSets(c, L, 8).forEach(s => { if (sets.length < 6) sets.push(s); });
  const keys = []; const seenK = {};
  (L.keywords || []).forEach(k => { if (k.spain) return; const x = plain(k.es); if (!x || seenK[x]) return; seenK[x] = 1; keys.push({ x: x, en: plain(k.en) }); });
  (EXTRA_WORDS[L.id] || []).forEach(k => { if (!seenK[k[0]]) { seenK[k[0]] = 1; keys.push({ x: k[0], en: k[1] }); } });
  if (!keys.length) (L.examples || []).slice(0, 8).forEach(e => { const x = plain(e.es); if (x && !seenK[x]) { seenK[x] = 1; keys.push({ x: x, en: plain(e.en) }); } });
  if (!keys.length) (L.exponents || []).slice(0, 8).forEach(e => { const x = plain(e.es); if (x && !seenK[x]) { seenK[x] = 1; keys.push({ x: x, en: plain(e.en) }); } });
  const ov = OPEN[L.id] || {};   // rewritten openings and side rules: tools/desk/src/es/openings/*.json
  return plainer({ id: L.id, title: plain(L.title), canDo: plain(L.canDo || ''), intro: ov.intro || plain(L.summary), words: keys.slice(0, 30), blocks: lessonBlocks(L), rules: ov.rules || rulesFor(L, sc).filter(r => !/[:…]$/.test(r)), sets: sets.filter(s => s.items.length) });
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
const SOFAR = JSON.parse(fs.readFileSync(R + 'tools/desk/src/es/story-so-far.json', 'utf8'));   // first instalment of a level: what happened before it, never of it
function storyText(s) {
  let paras = [], qs = [], recap = SOFAR[s.id] || '';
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
const fnv = x => { let h = 0x811c9dc5; for (const y of Buffer.from(x, 'utf8')) h = Math.imul(h ^ y, 0x01000193) >>> 0; return h.toString(16).padStart(8, '0'); };
function recorded(id) { let m = null; try { require('vm').runInNewContext(fs.readFileSync(R + 'desk/es/data/audio/' + id + '.js', 'utf8'), { Desk: { audio: x => { m = x; } } }); } catch (e) { /* not recorded yet */ } return m; }
function dictationFor(c, stories, texts) {
  const pool = [];
  [stories, texts].forEach((arr, k) => {
    if (pool.length >= 12 && k) return;
    arr.forEach(t => { const cand = storySentences([t]).filter(s => { const n = wc(s.x); return n >= 3 && n <= 12 && /^[¿¡A-ZÁÉÍÓÚÑ]/.test(s.x) && /[.?!]$/.test(s.x) && !/["«»“”…:]/.test(s.x) && !/\d/.test(s.x) && !unitsOf.later(c.id, s.x, E).length; }); pick(cand, Math.ceil(14 / Math.max(1, arr.length)) + 2).forEach(s => pool.push(s)); });
  });
  const rec = recorded(c.id), lines = pick(pool, 12).filter(l => !rec || rec[fnv(l.x)]); if (lines.length < 8) return [];   // a line that waits for its recording is no dictation
  const src = stories[0] || texts[0];
  return [{ id: c.id + '-d1', title: 'Dictation: ' + (src ? src.title : c.title), lines: lines }];
}
function backFor(c, stories, texts) {
  const out = [];
  function excerpt(t) {
    // paragraph-aligned window of 50 to 120 words, starting near the middle-front
    const ps = t.paras; if (!ps.length) return null;
    const flat = []; ps.forEach(p => p.forEach(s => { if (!/^(\p{L}+), (lunes|martes|miércoles|jueves|viernes|sábado|domingo)\.$/u.test(s.x) && (wc(s.x) < 2 || new Set(norm(s.x).split(' ')).size > 1)) flat.push(s); }));   // no "Toc, toc, toc" to translate
    for (let start = 0; start < flat.length; start++) {
      let n = 0, j = start; const sents = [];
      while (j < flat.length && n + wc(flat[j].x) <= 120) { sents.push(flat[j]); n += wc(flat[j].x); j++; if (n >= 55 && /[.!?]$/.test(flat[j - 1].x)) break; }
      if (n >= 50 && n <= 120 && (start > 0 || true)) return sents;
    }
    return null;
  }
  /* A1 to B1: nothing to write back that a later unit teaches (the future perfect, hubiera + participle: B2) */
  const late = x => /^(?:a1|a2|b1)-/.test(c.id) && (unitsOf.later(c.id, x, E).length > 0 || /(?<!\p{L})(?:habré|habrás|habrá|habremos|habrán|hubiera|hubieras|hubiéramos|hubieran|hubiese|habría|habrías|habríamos|habrían) \p{L}+(?:ado|ido|ído|to|cho|so)(?!\p{L})/iu.test(x));
  [stories[0], texts[0], stories[1], texts[1]].forEach(t => { if (t && out.length < 2) { const s = excerpt(t); if (s && !s.some(z => late(z.x))) out.push({ id: c.id + '-b' + (out.length + 1), title: 'Back into Spanish: ' + t.title, sents: s }); } });
  return out;
}
const trUsed = {}, trRow = new Set();
const TR_SKIP = new Set(['nt-existencia-inexistencia-a2', 'nt-evaluacion-general-a1', 'nt-duracion-transcurso-a1', 'nt-conformidad-correccion-precision-b1', 'dc-valores-ilocutivos-c1', 'fn-estado-general-cosas-c1', 'fn-enfado-indignacion-b2', 'fn-miedo-nerviosismo-c1', 'gn-descriptiva-objetos-c1']);   // their bank rows train something else
const TR_INTRO = 'Write each sentence in Spanish, then check them all together. More than one wording can be right.';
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
  // first the rows that train what a lesson of this unit teaches, the rarest pattern first; the set is named after that lesson
  const idx = bankIdx[c.band], cand = [];
  c.lessonObjs.forEach(L => {
    const teach = (nodesOfLesson(L.id).teaches || []).filter(n => !/^l:/.test(n)); if (!teach.length || TR_SKIP.has(L.id)) return;
    const val = r => (r.t || []).reduce((m, n) => teach.indexOf(n) >= 0 ? Math.max(m, 1 / Math.log(3 + (idx[n] || []).length)) : m, 0);
    gl.forEach(g => {
      const rs = g.rows.filter(r => val(r) > 0); if (rs.length < 5) return;
      cand.push({ L: L, g: g, rows: rs, s: rs.reduce((a, r) => a + val(r), 0) / rs.length * (1 + Math.min(rs.length, 7) / 7) - (trUsed[g.k] || 0) * 0.15 });
    });
  });
  const doneL = new Set();
  cand.sort((a, b) => b.s - a.s).forEach(x => {
    if (paras.length >= 2 || doneL.has(x.L.id)) return;
    const rs = x.rows.filter(r => !used.has(r.id) && !trRow.has(r.id)); if (rs.length < 5) return;
    const w = window_(rs, rs.length >= 7 ? 7 : 5); w.forEach(r => { used.add(r.id); trRow.add(r.id); }); doneL.add(x.L.id); trUsed[x.g.k] = (trUsed[x.g.k] || 0) + 1;
    paras.push({ id: c.id + '-t' + (paras.length + 1), title: 'Sentences: ' + ((TITLES[x.L.id] || {}).t || plain(x.L.title)), intro: TR_INTRO, lines: w.map(r => { const o = { en: r.en, x: r.es }; if (r.a && r.a.length) o.alts = r.a; return o; }) });
  });
  for (const g of gl) {
    if (paras.length >= 2) break;
    const rs = g.rows.filter(r => !used.has(r.id) && !trRow.has(r.id)); if (rs.length < 5) continue;
    const w = window_(rs, rs.length >= 7 ? 7 : 5); w.forEach(r => used.add(r.id));
    paras.push({ id: c.id + '-t' + (paras.length + 1), title: 'Sentences: mixed practice', intro: TR_INTRO, lines: w.map(r => { const o = { en: r.en, x: r.es }; if (r.a && r.a.length) o.alts = r.a; return o; }) });
  }
  if (!paras.length && rows.length >= 5) {   // fall back: the closest run of consecutive rows from one source unit
    const byU = {}; rows.forEach(r => { (byU[unitOf(r)] = byU[unitOf(r)] || []).push(r); });
    const u = Object.keys(byU).sort((x, y) => byU[y].length - byU[x].length)[0];
    const rs = byU[u].sort((x, y) => seqOf(x) - seqOf(y)).concat(rows.filter(r => unitOf(r) !== u));
    const w = rs.length > 6 ? window_(byU[u].length >= 5 ? byU[u].sort((x, y) => seqOf(x) - seqOf(y)) : rs, 6) : rs;
    paras.push({ id: c.id + '-t1', title: 'Sentences: mixed practice', intro: TR_INTRO, lines: w.map(r => { const o = { en: r.en, x: r.es }; if (r.a && r.a.length) o.alts = r.a; return o; }) });
  }
  return paras;
}

// ---------------------------------------------------------------- scenes
// Who speaks: turn.s, only where the line itself names the speaker ("Mariana: Tomás, ..."). Empty means the page shows no name.
// The recorded lines (A1 to B1) keep the name in the text, as the recording says it.
const SPEAKS = /^(Mariana|Jhon Fredy|Hernando|Vale|Yesid|Eliécer|Marta|Secretario|Uribe|Camilo|Profesora Salazar|Estudiante|Señora Ortega|Lucía|Gloria|Beatriz|Funcionaria|Un taxista|Doña \p{Lu}\p{Ll}+|Locutor|Inés|Camila|Gerente|Conductor): (?=\S)/u;
function speakerOf(o, band) {
  o.s = ''; const m = SPEAKS.exec(o.npc); if (!m || !/^(B2|C1)$/.test(band)) return o;
  const en = /^([^:]{2,22}): /.exec(o.npcEn); o.npc = o.npc.slice(m[0].length); o.s = en ? en[1] : m[1]; if (en) o.npcEn = o.npcEn.slice(en[0].length); return o;
}
function sceneItem(s) {
  return { id: s.id, title: plain(s.title), brief: plain(s.brief), turns: s.turns.map(t => {
    const o = { npc: plain(t.npc), npcEn: plain(t.npcEn), intent: plain(t.intent), accept: (t.accept || []).map(plain) };
    if (t.require && t.require.length) o.require = mkChecks(t.require); if (t.free && o.require) o.free = true; return speakerOf(o, s.band);
  }) };
}

const SCENE_SRC = {}; require('../es-scenes/lib').files().forEach(f => Object.assign(SCENE_SRC, require('../es-scenes/lib').parse(f)));
const sceneById = id => {   // A1 to B1: with the tense, mood and person of the verbs (tools/es-scenes/forms.js)
  const s = SCENES.find(x => x.id === id); if (!s) throw new Error('no scene ' + id); const o = sceneItem(s);
  o.turns.forEach((t, i) => { const src = (SCENE_SRC[id] || {})[s.turns[i].id]; if (src) t.require = (t.require || []).concat(require('../es-scenes/forms').checks({ accept: t.accept, require: t.require || [], intent: t.intent }, src.y, E)); });
  return o;
};
const writingById = (id, c) => {
  const old = /^o-/.test(id) && oldTasks.find(t => 'o-' + t.id === id), rb = !old && [].concat(...Object.keys(RW).map(u => RW[u])).find(t => t.id === id); if (!old && !rb) throw new Error('no writing task ' + id);
  const o = writingItem(old ? { src: 'old', t: old } : { src: 'rebuild', t: rb }, c); if (WTITLE[o.id]) o.title = WTITLE[o.id]; return o;
};

// ---------------------------------------------------------------- tests
function norm(s) { return String(s).toLowerCase().replace(/[^a-záéíóúñü ]/g, '').replace(/\s+/g, ' ').trim(); }
const TERMS = /^Which verb form does Spanish use|^What are the three parts of|de qué verbo viene/;   // questions about a term, not about Spanish
function testFor(c, lessons, built) {
  const items = [], seen = new Set();
  const add = (it, lesson) => { const k = norm(it.q || it.x || it.en || ''); if (!k || seen.has(k)) return false; seen.add(k); it.lesson = lesson; items.push(plainer(it)); return true; };
  // probes: up to 2 per lesson
  c.lessonObjs.forEach(L => {
    let k = 0;
    (L.probes || []).filter(p => p.kind === 'mcq' && !TERMS.test(p.q) && p.options && p.answer >= 0 && p.answer < p.options.length && new Set(p.options.map(plain)).size === p.options.length).slice(0, 2).forEach(p => { if (k < 2 && add({ kind: 'choose', q: plain(p.q), options: p.options.map(plain), answer: p.answer }, L.id)) k++; });
  });
  // contrasts
  let ck = 0;
  c.lessonObjs.forEach(L => {
    const nd = nodesOfLesson(L.id), xs = (nd.teaches || []).concat(nd.uses || []).filter(n => /^x:/.test(n));
    xs.forEach(x => (contrastBy[x] || []).filter(i => i.options && i.answer >= 0 && i.answer < i.options.length && i.gap && !i.options.some(x => /vosotr/i.test(x)) && new Set(i.options).size === i.options.length).slice(0, 2).forEach(i => {
      if (ck >= 6) return; const q = i.es.slice(0, i.gap[0]) + '___' + i.es.slice(i.gap[1]);
      if (add({ kind: 'choose', q: plain(q), en: plain(i.en), options: i.options.map(plain), answer: i.answer, why: plain(i.why).replace(/^Almost\. /, '') }, L.id)) ck++;
    }));
  });
  // order: spread kinds
  items.sort((a, b) => (a.lesson === b.lesson ? 0 : c.ids.indexOf(a.lesson) - c.ids.indexOf(b.lesson)));
  return items;
}

// ---------------------------------------------------------------- gaps: every gap of the lessons and unit tests, tools/desk/src/es/gaps/<level>.txt
const GAPS = {};
B.forEach(b => {
  let id = null;
  fs.readFileSync(R + 'tools/desk/src/es/gaps/' + b + '.txt', 'utf8').split('\n').forEach((line, n) => {
    const at = 'gaps/' + b + '.txt line ' + (n + 1) + ': '; line = line.trim(); if (!line || /^\/\//.test(line)) return;
    const h = /^# (\S+)$/.exec(line); if (h) { if (GAPS[h[1]]) throw new Error(at + h[1] + ' twice'); id = h[1]; GAPS[id] = { L: [], T: [] }; return; }
    const m = /^(L|T) (.*?___.*?) => (.+?) \| (.+)$/.exec(line); if (!m || !id) throw new Error(at + line);
    const ans = m[3].split(' / ').map(x => x.trim()), it = { q: m[2], x: ans[0] }; if (ans.length > 1) it.alts = ans.slice(1); it.en = m[4];
    const hint = (/\(([^)]*)\)/.exec(it.q) || [])[1] || '';   // the bracket may name a verb, never give the answer
    if (hint && ans.some(x => norm(x) === norm(hint) || norm(hint).split(' ').indexOf(norm(x)) >= 0)) throw new Error(at + 'the bracket gives the answer: ' + line);
    m[1].split('').forEach(k => GAPS[id][k].push(Object.assign({}, it)));
  });
});
// the sets of a lesson go from easy to hard: pick, gap, order, write, own words
const SETRANK = { choose: 0, match: 0, gap: 1, order: 2, fix: 3, type: 3, personal: 4 };
const easyFirst = sets => sets.map((s, i) => [s, i]).sort((a, b) => (SETRANK[a[0].kind] == null ? 3 : SETRANK[a[0].kind]) - (SETRANK[b[0].kind] == null ? 3 : SETRANK[b[0].kind]) || a[1] - b[1]).map(x => x[0]);
// B2 1 to 12 and C1 1 to 10: the picks of the unit test are the lessons' own last ones, taken out of the lesson, so that the test asks something new
function testPicks(out) {
  if (!/^(b2-(0[1-9]|1[0-2])|c1-(0[1-9]|10))$/.test(out.id)) return;
  out.test = out.test.filter(i => i.kind !== 'choose');
  out.lessons.forEach(l => {
    const pick = (l.sets || []).filter(s => s.kind === 'choose'), n = pick.reduce((a, s) => a + s.items.length, 0); if (n < 7) return;
    const from = n >= 9 ? pick : pick.slice().sort((a, b) => b.items.length - a.items.length).slice(0, 1);
    l.sets = l.sets.map(s => { if (!from.includes(s) || s.items.length < 4) return s; out.test.push(Object.assign({}, s.items[s.items.length - 1], { kind: 'choose', lesson: l.id })); return Object.assign({}, s, { items: s.items.slice(0, -1) }); });
  });
}
function placeGaps(out, c) {
  testPicks(out);
  out.lessons.forEach(l => {
    l.sets = (l.sets || []).filter(s => s.kind !== 'gap'); const g = GAPS[l.id]; if (g) { g.used = 1; if (g.L.length) l.sets.push({ kind: 'gap', title: 'Fill the gap', items: g.L }); }
    l.sets = easyFirst(l.sets);
  });
}


// ---------------------------------------------------------------- more accepted answers: tools/desk/src/es/alts.json {lesson id or <unit>-t: {English cue: [answers]}}
const ALTS = JSON.parse(fs.readFileSync(R + 'tools/desk/src/es/alts.json', 'utf8')), altsUsed = new Set();
const expandAccept = new Function(fs.readFileSync(R + 'js/lib.bundle.js', 'utf8') + ';return LIB')().match.expandAccept;
function addAlts(out) {
  const put = (id, i) => {
    const a = (ALTS[id] || {})[i.en]; if (!a) return; altsUsed.add(id + '|' + i.en);
    const have = new Set([i.x].concat(i.alts || [])); i.alts = (i.alts || []).concat(a.filter(t => !have.has(t)));
  };
  out.lessons.forEach(l => (l.sets || []).forEach(s => { if (s.kind === 'type') s.items.forEach(i => put(l.id, i)); }));
  out.test.forEach(i => { if (i.kind === 'type') put(i.lesson, i); });
  /* the translation page compares with the answers as they stand, so there the brackets are written out */
  out.translate.forEach(p => p.lines.forEach(i => { put(out.id + '-t', i); if (i.alts) { const n = Math.ceil(60 / i.alts.length); i.alts = [...new Set([].concat(...i.alts.map(t => expandAccept(t).slice(0, n))))].filter(t => t !== i.x); } }));
}

// ---------------------------------------------------------------- assemble chapters
const OPEN = {}; try { fs.readdirSync(R + 'tools/desk/src/es/openings').filter(f => /\.json$/.test(f)).forEach(f => Object.assign(OPEN, JSON.parse(fs.readFileSync(R + 'tools/desk/src/es/openings/' + f, 'utf8')))); } catch (e) { /* none yet */ }
Object.keys(OPEN).forEach(k => { OPEN[k].intro = String(OPEN[k].intro).replace(/(?:Hold on to (?:this|one idea|this one idea|one thing)|The (?:one|key) (?:idea|thing)(?: to hold on to| to keep)?(?: is)?|Keep (?:this|one idea)(?: in mind)?|Remember|Remember this):\s+(\S)/g, (m, c) => c.toUpperCase()); });
const LONG = {}; try { fs.readdirSync(R + 'tools/desk/src/es/long').filter(f => /\.json$/.test(f)).forEach(f => JSON.parse(fs.readFileSync(R + 'tools/desk/src/es/long/' + f, 'utf8')).forEach(t => { const b = t.ch.slice(0, 2).toUpperCase(); (LONG[t.ch] = LONG[t.ch] || []).push({ id: t.id, title: t.title, band: b, paras: t.paras, gloss: t.gloss || [], questions: t.questions }); })); } catch (e) { /* none yet */ }
const jread = f => { try { return JSON.parse(fs.readFileSync(R + 'tools/desk/src/es/' + f, 'utf8')); } catch (e) { return null; } };
const TITLES = {}; [1, 2, 3, 4].forEach(i => Object.assign(TITLES, jread('titles-' + i + '.json') || {}));
const WTITLE = jread('writing-titles.json') || {};
const HEAD = jread('headings.json') || {}, TE = jread('te.json') || {};   // plain English headings; Spanish names for lessons whose own title is English
const plainHead = t => HEAD[t] || t;
const READING = jread('hear-talk/_reading.json');   // texts moved to a later unit, library pieces added to a unit, English questions for units 1 to 6
Object.keys(READING.add).forEach(u => READING.add[u].forEach(id => { if (!PASS[id]) throw new Error('no passage ' + id); passUsed[id] = 1; }));
function englishQs(t) { const q = READING.questions[t.id], o = READING.storyQ[t.id]; if (q) t.questions = q; if (o) t.questions[o[0]] = o[1]; return t; }
const AWAY = new Set(fs.readdirSync(R + 'tools/desk/src/es/hear-talk').filter(f => /^[abc]\d-/.test(f)).map(f => jread('hear-talk/' + f).hear).filter(h => h.unit).map(h => h.from));   // a recorded text of one unit (hear.unit) heard in another
const chapterOut = []; const aliases = {}; let lessonsConverted = 0;
const lessonOwner = {};
ordered.forEach(c => {
  const lessons = c.lessonObjs.map(L => { const l = uncapLesson(buildLesson(c, L)); l.blocks.forEach(b => { if (b.t === 'h') b.text = plainHead(b.text); }); l.rules = l.rules.map(plainHead); if (TITLES[L.id]) { l.te = TE[L.id] || l.title; l.title = TITLES[L.id].t; } lessonOwner[L.id] = c.id + '/' + L.id; lessonsConverted++; return l; });
  const stories = c.story.map(storyText).map(englishQs);
  // reading, listening and speaking: src/es/hear-talk (a listening piece is one of the unit's recorded texts, taken out of Reading)
  const HT = jread('hear-talk/' + c.id + '.json'), chosen = (LONG[c.id] || []).filter(t => !AWAY.has(t.id)).concat(chooseTexts(c).map(p => passageText(p, c.band)));
  const heard = HT && (HT.hear.unit ? LONG[HT.hear.unit] : chosen).find(t => t.id === HT.hear.from); if (HT && !heard) throw new Error(c.id + ': no text ' + HT.hear.from + ' for listening');
  const own = chosen.filter(t => t !== heard && !READING.move.some(m => m[0] === t.id && m[1] === c.id)).map(englishQs);   // recorded with this unit
  const texts = own.concat(READING.move.filter(m => m[2] === c.id).map(m => englishQs(passageText(PASS[m[0].slice(2)], c.band))), (READING.add[c.id] || []).map(id => passageText(PASS[id], c.band)));
  // writing
  let wr = c.writing.slice().sort((a, b) => (a.t.id < b.t.id ? -1 : 1));
  if (wr.length > 6) wr = pick(wr, 6);
  if (wr.length < 3) wr = wr.concat(oldTasksFor(c, 3 - wr.length));
  if ((c.band === 'B2' || c.band === 'C1') && !wr.some(w => (w.src === 'old' && w.t.type === 'essay') || (w.t.minWords || 0) >= 120)) {
    const es = oldTasks.filter(t => t.type === 'essay' && !usedOld[t.id] && LEVELBAND[t.level] === c.band).sort((a, b) => (c.themes.has(b.theme) ? 1 : 0) - (c.themes.has(a.theme) ? 1 : 0))[0];
    if (es) { usedOld[es.id] = 1; if (wr.length >= 6) wr.pop(); wr.push({ src: 'old', t: es }); }
  }
  const writing = wr.map(w => { const o = writingItem(w, c); if (WTITLE[o.id]) o.title = WTITLE[o.id]; return o; });
  const unitCanDo = []; c.units.forEach(u => (u.canDo || []).forEach(x => { if (unitCanDo.indexOf(x) < 0) unitCanDo.push(x); }));
  let canDo = c.split || c.band === 'C1' || unitCanDo.length > 8 ? c.lessonObjs.map(l => l.canDo).filter(Boolean).slice(0, 6) : unitCanDo;
  if (!canDo.length) canDo = c.lessonObjs.map(l => l.canDo).filter(Boolean).slice(0, 6);
  if (!canDo.length && CH_GOAL[c.id]) canDo = [CH_GOAL[c.id].replace(/^I can /, '').replace(/\.$/, '').replace(/\bmy\b/g, 'your')];
  if (!canDo.length) canDo = c.lessonObjs.map(l => 'work with ' + plain(l.title).toLowerCase()).slice(0, 6);
  const ch = {
    id: c.id, band: c.band, n: c.n, title: CH_TITLE[c.id] || plain(c.title), goal: CH_GOAL[c.id] || plain(c.units[0].goal || ''), canDo: plainer(canDo.map(plain)),
    lessons: lessons, story: stories, texts: texts, dictation: dictationFor(c, stories, own), translate: translateFor(c), back: backFor(c, stories, own),
    scenes: c.scenes.sort((a, b) => (a.id < b.id ? -1 : 1)).map(sceneItem), writing: writing, test: testFor(c, lessons)
  };
  if (c.deep) ch.optional = true;
  if (HT) { ch.hear = [{ id: c.id + '-h1', title: HT.hear.title, band: c.band, kind: HT.hear.kind, speakersNote: HT.hear.speakersNote, paras: heard.paras, gloss: heard.gloss, questions: HT.hear.questions }]; ch.talk = [HT.talk]; }
  unitsOf.place(ch, { scene: sceneById, writing: writingById });
  const out = deepClean(ch), V = jread('voice/' + c.id + '.json');   // the voice pass: whole lessons rewritten (tools/desk/voice.js, docs/desktop/VOICE-GUIDE.md)
  // lessons that are only in the desk: tools/desk/src/es/new/<unit>.json {canDo:[..], lessons:[{after, lesson, test:[..]}]}; their gaps are in gaps/<level>.txt
  const N = jread('new/' + c.id + '.json');
  if (N) {
    N.lessons.forEach(n => { const i = out.lessons.findIndex(l => l.id === n.after); if (i < 0) throw new Error('new/' + c.id + '.json: no lesson ' + n.after); out.lessons.splice(i + 1, 0, deepClean(n.lesson)); n.test.forEach(t => out.test.push(Object.assign({}, deepClean(t), { lesson: n.lesson.id }))); });
    c.ids = out.lessons.map(l => l.id); c.testMax = 24 + 5 * N.lessons.length;
  }
  if (V) {
    const tm = []; out.lessons = out.lessons.map(l => { const v = V[l.id]; if (!v) return l; (v._test || []).forEach(x => tm.push(x)); const o = Object.assign({}, v); delete o._test; return o; });
    applyTest(out, tm); if (V._unit) Object.assign(out, V._unit);
  }
  if (N) out.canDo = out.canDo.concat(N.canDo);
  addAlts(out);
  placeGaps(out, c);
  practice.place(out);
  tests.place(out, id => (GAPS[id] || {}).T || [], c.testMax || 24);
  extra.place(out);   // long speaking prompts, B2 and C1 speaking, gap texts, conversations: src/es/talk, gap-texts, scenes
  chapterOut.push(out);
});
practice.done(chapterOut); tests.done(); extra.done(); unitsOf.done(); console.log('C1 words known since B1 cut:', unitsOf.trimC1(chapterOut));
// the rest of the passages: library shelves by band and theme
(() => {
  const used = new Set(); chapterOut.forEach(c => c.texts.forEach(t => used.add(t.id))); chapterOut.forEach(c => { const h = jread('hear-talk/' + c.id + '.json'); if (h) used.add(h.hear.from); });
  const TH = {}; (sb.THEMES || []).forEach(t => { TH[t.id] = t.en || t.label || t.title || t.id; });
  const shelf = {}, gateBand = { 1: 'A1', 2: 'A2', 3: 'B1', 4: 'B1', 5: 'B2', 6: 'B2', 7: 'B2', 8: 'C1', 9: 'C1', 10: 'C1' };
  sb.PASSAGES.forEach(p => { if (used.has('p-' + p.id)) return; const b = p.cefr || gateBand[p.level] || 'B1', k = b + '|' + (p.theme || 'general'); (shelf[k] = shelf[k] || []).push(p); });
  Object.keys(shelf).sort().forEach(k => { const [b, th] = k.split('|');
    chapterOut.push(deepClean({ id: 'lib-' + b.toLowerCase() + '-' + th.replace(/[^a-z0-9]+/gi, '-').toLowerCase(), band: b, n: 0, library: true, title: TH[th] || (th === 'general' ? 'General' : th), goal: '', canDo: [], lessons: [], story: [], texts: shelf[k].map(p => passageText(p, b)), dictation: [], translate: [], back: [], scenes: [], writing: [], test: [] })); });
})();
// aliases
Object.keys(lessonOwner).forEach(id => { Lessons.idsOf(id).forEach(o => { if (o !== id) aliases[o] = lessonOwner[id]; }); });
Object.keys(sb.LESSON_ALIASES || {}).forEach(o => { const t = Lessons.canon(o); if (lessonOwner[t] && !aliases[o]) aliases[o] = lessonOwner[t]; });
// ids that days name but are aliases
sb.COURSE_DAYS.forEach(d => { if (d.lesson) { const L = Lessons.byId(d.lesson); if (L && lessonOwner[L.id] && d.lesson !== L.id) aliases[d.lesson] = lessonOwner[L.id]; } });

const noLesson = Object.keys(GAPS).filter(id => !GAPS[id].used); if (noLesson.length) throw new Error('gaps for no lesson: ' + noLesson.join(', '));
const sizes = writeAll('es', 'Fluidez', chapterOut, { aliases: aliases, course: { people: jread('people.json') || [] } });

// ---------------------------------------------------------------- report
console.log('alts', altsUsed.size, 'cues used,', Object.keys(ALTS).reduce((n, k) => n + Object.keys(ALTS[k]).length, 0) - altsUsed.size, 'no longer in the course');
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
