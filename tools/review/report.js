#!/usr/bin/env node
/* node tools/review/report.js <lang>   reads review/<lang>/marks.json (REVIEW_DIR overrides the folder), writes report.md next to it.
   Totals, what was read, every mark in full, and where each mark's text lives in the sources. */
'use strict';
var fs = require('fs'), path = require('path'), vm = require('vm');
var ROOT = path.resolve(__dirname, '..', '..');
var LANG = process.argv[2] || 'es';
var DIR = path.resolve(process.env.REVIEW_DIR || path.join(ROOT, 'review'));
var TYPES = { voice: 'Sounds wrong', cut: 'Needn’t be said', place: 'Wrong here', unclear: 'Confusing', wrong: 'Mistake', missing: 'Needs more', good: 'Good' };
var file = path.join(DIR, LANG, 'marks.json'), out = path.join(DIR, LANG, 'report.md');
if (!fs.existsSync(file)) { console.error('No marks yet: ' + file); process.exit(1); }
var data = JSON.parse(fs.readFileSync(file, 'utf8'));
var marks = (data.marks || []).filter(function (m) { return !m.deleted; });
var pages = data.pages || {};
function norm(s) { return String(s == null ? '' : s).replace(/\s+/g, ' ').trim(); }
function rel(f) { return path.relative(ROOT, f).split(path.sep).join('/'); }

/* ---------- course: part and level of every route ---------- */
var course = { chapters: [] };
try { var sb = { window: {} }; vm.runInNewContext(fs.readFileSync(path.join(ROOT, 'desk', LANG, 'data', 'course.js'), 'utf8'), sb); course = sb.window.DESK_COURSE || course; } catch (e) { /* the report still works without it */ }
function routeInfo(r) {
  var p = r.replace(/^#\/?/, '').split('/').filter(Boolean).map(function (x) { try { return decodeURIComponent(x); } catch (e) { return x; } });
  var out = { part: p[0] || 'home', level: '' };
  if (p[0] === 'ch') { out.part = p[2] || 'unit'; course.chapters.forEach(function (c) { if (c.id === p[1]) out.level = c.band; }); }
  return out;
}

/* ---------- counting ---------- */
function tally(list, f) { var t = {}; list.forEach(function (m) { var k = f(m); (Array.isArray(k) ? k : [k]).forEach(function (x) { if (x === '' || x == null) return; t[x] = (t[x] || 0) + 1; }); }); return t; }
function table(t, label) {
  var keys = Object.keys(t).sort(function (a, b) { return t[b] - t[a]; });
  if (!keys.length) return '_none_\n\n';
  return '| ' + label + ' | marks |\n|---|---|\n' + keys.map(function (k) { return '| ' + k + ' | ' + t[k] + ' |'; }).join('\n') + '\n\n';
}
function sentenceWith(block, quote) {
  var b = norm(block), q = norm(quote), i = b.indexOf(q);
  if (!q) return b;
  if (i < 0) return '«' + q + '»';
  var parts = b.split(/(?<=[.!?…؟])\s+/), pos = 0, hit = null;
  for (var k = 0; k < parts.length; k++) { var e = pos + parts[k].length; if (i >= pos && i < e + 1) { hit = { s: pos, t: parts[k] }; break; } pos = e + 1; }
  if (!hit || i + q.length > hit.s + hit.t.length) hit = { s: 0, t: b };
  var a = i - hit.s; return hit.t.slice(0, a) + '«' + q + '»' + hit.t.slice(a + q.length);
}

/* ---------- finding the source ---------- */
function decode(s) {
  return s.replace(/\\u([0-9a-fA-F]{4})/g, function (_, h) { return String.fromCharCode(parseInt(h, 16)); })
    .replace(/\\[nrt]/g, ' ').replace(/\\(['"\/\\])/g, '$1')
    .replace(/<[^>]*>/g, '').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'");
}
function listFiles() {
  var res = [];
  function walk(d, skipAudio) {
    var ents; try { ents = fs.readdirSync(d, { withFileTypes: true }); } catch (e) { return; }
    ents.forEach(function (e) {
      var f = path.join(d, e.name);
      if (e.isDirectory()) { if (e.name === 'audio' || e.name === 'vendor' || e.name === 'node_modules' || e.name === '__pycache__') return; walk(f); }
      else if (/\.(js|json|md|tsv|txt|html)$/.test(e.name)) { try { if (fs.statSync(f).size < 40e6) res.push(f); } catch (x) { /* skip */ } }
    });
  }
  /* app code first, so a string that lives in desk/core is never crowded out by data hits */
  ['desk/core', 'desk/' + LANG].forEach(function (d) { try { fs.readdirSync(path.join(ROOT, d)).forEach(function (n) { if (/\.(js|html)$/.test(n)) res.push(path.join(ROOT, d, n)); }); } catch (e) { /* none */ } });
  walk(path.join(ROOT, 'desk', LANG, 'data')); walk(path.join(ROOT, 'tools', 'desk', 'src', LANG));
  if (LANG === 'es') try { fs.readdirSync(path.join(ROOT, 'data')).forEach(function (n) { if (/\.js$/.test(n)) { var f = path.join(ROOT, 'data', n); if (fs.statSync(f).size < 40e6) res.push(f); } }); } catch (e) { /* none */ }
  return res;
}
function jsonPaths(text, needle) {
  var obj = null, found = [];
  try { var sb = { window: {}, Desk: { chapter: function (o) { obj = o; }, audio: function () { }, } }; vm.runInNewContext(text, sb, { timeout: 5000 }); if (!obj) { var k = Object.keys(sb.window)[0]; obj = k ? sb.window[k] : null; } } catch (e) { try { obj = JSON.parse(text); } catch (x) { obj = null; } }
  if (!obj) return found;
  (function walk(o, p) {
    if (found.length >= 2) return;
    if (typeof o === 'string') { if (norm(decode(o)).indexOf(needle) >= 0) found.push(p); return; }
    if (!o || typeof o !== 'object') return;
    var ks = Object.keys(o);
    for (var i = 0; i < ks.length; i++) { var v = o[ks[i]], seg = Array.isArray(o) ? '[' + (v && typeof v === 'object' && !Array.isArray(v) && (v.id || v.t || v.label) ? (v.id || v.t || v.label) + '#' + i : i) + ']' : '.' + ks[i]; walk(v, p + seg); }
  })(obj, '');
  return found;
}
function findSources() {
  var jobs = marks.filter(function (m) { return m.how !== 'page' && norm(m.quote); }).map(function (m) {
    var q = norm(m.quote), alt = null;
    if (q.length < 15 && m.block) { alt = norm(sentenceWith(m.block, m.quote).replace(/[«»]/g, '')); if (alt.length > 240) alt = alt.slice(0, 240); if (alt.length <= q.length) alt = null; }
    return { m: m, needles: [q].concat(alt ? [alt] : []), hits: [], via: '' };
  });
  listFiles().forEach(function (f) {
    var text; try { text = fs.readFileSync(f, 'utf8'); } catch (e) { return; }
    var lines = text.split('\n'), hay = '', starts = [];
    lines.forEach(function (l) { starts.push(hay.length); hay += decode(l).replace(/\s+/g, ' ') + ' '; });
    var inCore = /^desk\/core\//.test(rel(f)), single = lines.length < 6 && text.length > 5000;
    jobs.forEach(function (j) {
      j.needles.forEach(function (nd, ni) {
        if (j.hits.length >= 4 || (ni === 1 && j.hits.length)) return;
        var i = hay.indexOf(nd), n = 0;
        while (i >= 0 && n < 2 && j.hits.length < 4) {
          var lo = 0, hi = starts.length - 1; while (lo < hi) { var mid = (lo + hi + 1) >> 1; if (starts[mid] <= i) lo = mid; else hi = mid - 1; }
          var h = { file: rel(f), line: lo + 1, core: inCore, snippet: hay.slice(Math.max(0, i - 40), i + nd.length + 40).trim(), via: ni === 1 ? 'its sentence' : '' };
          if (single) { var pth = jsonPaths(text, nd); if (pth.length) h.path = pth.join(', '); }
          j.hits.push(h); n++; i = hay.indexOf(nd, i + nd.length);
        }
      });
    });
  });
  return jobs;
}

/* ---------- the report ---------- */
var L = [];
L.push('# Review report: ' + LANG, '');
L.push('Build ' + (data.build || '?') + '. Saved ' + (data.saved ? new Date(data.saved).toISOString() : '?') + '. ' + (data.finished ? 'Finished ' + new Date(data.finished).toISOString() + '.' : 'Not marked finished.'), '');
L.push(marks.length + ' marks on ' + Object.keys(tally(marks, function (m) { return m.route; })).length + ' pages.', '');
if (data.general) L.push('## In general', '', data.general, '');
L.push('## Totals', '');
L.push('By type', ''); L.push(table(tally(marks, function (m) { return TYPES[m.type] || m.type; }), 'type'));
L.push('By why', ''); L.push(table(tally(marks, function (m) { return m.why || []; }), 'why'));
L.push('By kind', ''); L.push(table(tally(marks, function (m) { return m.kind; }), 'kind'));
L.push('By extent', ''); L.push(table(tally(marks, function (m) { return m.extent; }), 'extent'));
L.push('By level', ''); L.push(table(tally(marks, function (m) { return m.level || 'no level'; }), 'level'));
L.push('By part', ''); L.push(table(tally(marks, function (m) { return m.part; }), 'part'));

L.push('## Pages read', '');
var rows = [], wordsBy = { part: {}, level: {} }, marksBy = { part: tally(marks, function (m) { return routeInfo(m.route).part; }), level: tally(marks, function (m) { return routeInfo(m.route).level || 'no level'; }) };
Object.keys(pages).forEach(function (r) {
  var p = pages[r], ri = routeInfo(r), read = p.blocks ? Math.round((p.words || 0) * Math.min(p.seen || 0, p.blocks) / p.blocks) : 0;
  rows.push({ r: r, title: p.title, opened: p.opened, secs: p.secs, blocks: p.blocks, seen: p.seen, words: p.words, read: read });
  wordsBy.part[ri.part] = (wordsBy.part[ri.part] || 0) + read; var lv = ri.level || 'no level'; wordsBy.level[lv] = (wordsBy.level[lv] || 0) + read;
});
if (rows.length) {
  L.push('| page | title | opened | seconds | blocks seen | words | words read |', '|---|---|---|---|---|---|---|');
  rows.sort(function (a, b) { return b.read - a.read; }).forEach(function (x) { L.push('| ' + x.r + ' | ' + (x.title || '') + ' | ' + x.opened + ' | ' + x.secs + ' | ' + Math.min(x.seen, x.blocks) + ' of ' + x.blocks + ' | ' + x.words + ' | ' + x.read + ' |'); });
  L.push('');
} else L.push('_No pages recorded._', '');
function per1000(label, byW, byM) {
  L.push('Marks per 1,000 words read, by ' + label, '');
  var keys = Object.keys(byW).sort();
  if (!keys.length) { L.push('_none_', ''); return; }
  L.push('| ' + label + ' | words read | marks | per 1,000 |', '|---|---|---|---|');
  keys.forEach(function (k) { var w = byW[k], n = byM[k] || 0; L.push('| ' + k + ' | ' + w + ' | ' + n + ' | ' + (w ? (n * 1000 / w).toFixed(1) : 'n/a') + ' |'); }); L.push('');
}
per1000('part', wordsBy.part, marksBy.part); per1000('level', wordsBy.level, marksBy.level);
L.push('Text on a page that was read and not marked counts as fine.', '');

var jobs = findSources(), jobOf = {}; jobs.forEach(function (j) { jobOf[j.m.id] = j; });
L.push('## Every mark', '');
Object.keys(TYPES).forEach(function (t) {
  var list = marks.filter(function (m) { return m.type === t; }); if (!list.length) return;
  L.push('### ' + TYPES[t] + ' (' + list.length + ')', '');
  list.forEach(function (m, i) {
    L.push('#### ' + (i + 1) + '. ' + (m.how === 'page' ? 'Whole page: ' + m.pageTitle : '“' + norm(m.quote).slice(0, 80) + (norm(m.quote).length > 80 ? '…' : '') + '”'), '');
    L.push('- Type: ' + TYPES[t] + (m.why && m.why.length ? '. Why: ' + m.why.join(', ') : '') + '. How marked: ' + m.how + '. Extent: ' + m.extent + '. Kind: ' + m.kind + '.');
    if (m.note) L.push('- Note: ' + m.note); if (m.better) L.push('- How I would say it: ' + m.better);
    L.push('- Page: ' + (m.pageTitle || '') + ' (' + m.route + ')' + (m.unit ? '. Unit ' + m.unit + (m.unitTitle ? ', ' + m.unitTitle : '') : '') + (m.level ? '. Level ' + m.level : '') + (m.itemTitle ? '. Item: ' + m.itemTitle : '') + '. Region ' + m.region + (m.tabOpen ? '. Tab: ' + m.tabOpen : '') + (m.answersShown ? '. Answers were shown' : '') + '.');
    if (m.heading) L.push('- Heading above: ' + m.heading);
    if (m.how !== 'page') L.push('- In its block: ' + sentenceWith(m.block || m.quote, m.quote));
    if (m.prevBlock) L.push('- Before it: ' + m.prevBlock); if (m.nextBlock) L.push('- After it: ' + m.nextBlock);
    var j = jobOf[m.id];
    if (j && j.hits.length) j.hits.forEach(function (h) { L.push('- Source: ' + h.file + ':' + h.line + (h.core ? ' (app code, desk/core)' : '') + (h.path ? ' at ' + h.path : '') + (h.via ? ' (found by ' + h.via + ')' : '') + '. “' + h.snippet.slice(0, 140) + '”'); });
    else if (j) L.push('- Source: not found');
    L.push('');
  });
});
var nf = jobs.filter(function (j) { return !j.hits.length; }), core = jobs.filter(function (j) { return j.hits.some(function (h) { return h.core; }); });
L.push('## Not found in the sources', '');
if (nf.length) nf.forEach(function (j) { L.push('- ' + TYPES[j.m.type] + ': “' + norm(j.m.quote).slice(0, 100) + '” on ' + j.m.route); }); else L.push('_Every quote was found._');
L.push('', '## Found in desk/core code', '');
if (core.length) core.forEach(function (j) { var h = j.hits.filter(function (x) { return x.core; })[0]; L.push('- “' + norm(j.m.quote).slice(0, 100) + '”: ' + h.file + ':' + h.line); }); else L.push('_None._');
L.push('');
fs.writeFileSync(out, L.join('\n'));
console.log('Wrote ' + out + ' (' + marks.length + ' marks, ' + nf.length + ' not found in the sources)');
