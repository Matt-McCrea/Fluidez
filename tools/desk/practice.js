'use strict';
// Spanish: the practice sets (src/es/practice/*.txt) and the unit writing tasks (src/es/writing.txt).
// build-es.js calls place(chapter) after the gaps are in.
const fs = require('fs'), path = require('path'), D = path.join(__dirname, 'src/es/');
function checks(parts, at) {
  return parts.map(p => {
    const m = /^(.+?) :: ([\s\S]+)$/.exec(p); if (!m) throw new Error(at + 'check: ' + p);
    const label = m[1].trim(), r = m[2].trim(); if (r[0] !== '@') { new RegExp(r, 'i'); return { type: 'regex', label: label, pattern: r }; }
    const w = r.slice(1).split(/\s+/), o = { type: w.shift(), label: label };
    w.forEach(x => { const k = x.split('='); o[k[0]] = /^\d+$/.test(k[1]) ? +k[1] : k[1].replace(/_/g, ' '); }); return o;
  });
}
function parse(text, file) {
  const out = {}; let id = null;
  text.split('\n').forEach((line, n) => {
    line = line.trim(); if (!line || /^\/\//.test(line)) return; const at = file + ' line ' + (n + 1) + ': ';
    const h = /^# (\S+)$/.exec(line); if (h) { if (out[h[1]]) throw new Error(at + h[1] + ' twice'); id = h[1]; out[id] = { T: [], R: [], F: [], P: [] }; return; }
    const k = line[0], rest = line.slice(2); if (!id || !/^[TRFP] /.test(line)) throw new Error(at + line);
    if (k === 'P') { const p = rest.split(' || ').map(x => x.trim()); if (p.length < 3) throw new Error(at + 'P needs prompt, model and checks'); out[id].P.push({ prompt: p[0], checks: checks(p.slice(2), at), model: p[1].replace(/\\n/g, '\n') }); return; }
    const i = rest.indexOf(' => '); if (i < 0) throw new Error(at + line);
    let right = rest.slice(i + 4), why = ''; if (k === 'F') { const j = right.lastIndexOf(' | '); if (j < 0) throw new Error(at + 'F needs a reason'); why = right.slice(j + 3).trim(); right = right.slice(0, j); }
    const a = right.split(' / ').map(x => x.trim()); if (a.some(x => !x) || /[[\]|()]/.test(a[0])) throw new Error(at + 'answer: ' + line);
    const it = k === 'F' ? { bad: rest.slice(0, i).trim(), x: a[0] } : { en: rest.slice(0, i).trim(), x: a[0] };
    if (a.length > 1) it.alts = a.slice(1); if (why) it.why = why; out[id][k].push(it);
  });
  return out;
}
const PRACTICE = {}; ['a1', 'a2', 'b2', 'c1'].forEach(b => Object.assign(PRACTICE, parse(fs.readFileSync(D + 'practice/' + b + '.txt', 'utf8'), 'practice/' + b + '.txt')));
const SET = { T: ['type', 'Your turn', 'Write it in Spanish.'], R: ['type', 'Rewrite', 'Write the sentence again, as asked.'], F: ['fix', 'Correct it', 'Put the Spanish right.'], P: ['personal', 'In your own words'] };
function parseWriting(text) {
  const out = {}; let ch = null, cur = null;
  text.split('\n').forEach((line, n) => {
    line = line.trim(); if (!line || /^\/\//.test(line)) return; const at = 'writing.txt line ' + (n + 1) + ': '; let m;
    if ((m = /^## (\S+)$/.exec(line))) { if (out[m[1]]) throw new Error(at + 'twice'); ch = out[m[1]] = { keep: [], take: [], len: {}, tasks: [], edit: {} }; cur = null; return; }
    if ((m = /^task (\S+) \| (.+?) \| (\d+) (\d+)$/.exec(line))) { cur = { id: m[1], title: m[2], prompt: '', minWords: +m[3], maxWords: +m[4], checks: [], model: '', essay: true }; ch.tasks.push(cur); return; }
    if ((m = /^edit: (\S+)$/.exec(line))) { cur = ch.edit[m[1]] = {}; return; }
    if ((m = /^len: (\S+) (\d+) (\d+)$/.exec(line))) { ch.len[m[1]] = [+m[2], +m[3]]; return; }
    if (!(m = /^(keep|take|prompt|plan|model|check|swap): (.+)$/.exec(line))) throw new Error(at + line);
    if (m[1] === 'keep' || m[1] === 'take') { ch[m[1]] = m[2].split(/\s+/); return; }
    if (!cur) throw new Error(at + 'no task');
    if (m[1] === 'plan') cur.plan = m[2].split(' ; '); else if (m[1] === 'model') cur.model = m[2].replace(/\\n/g, '\n'); else if (m[1] === 'prompt') cur.prompt = m[2];
    else if (m[1] === 'check') cur.checks.push(checks([m[2]], at)[0]);
    else cur.swap = m[2].split(' ; ').map(x => { const p = x.split(' => '); if (p.length !== 2) throw new Error(at + x); return p; });
  });
  return out;
}
const WRITING = parseWriting(fs.readFileSync(D + 'writing.txt', 'utf8'));
const used = {};
function place(ch) {
  ch.lessons.forEach(l => {
    const p = PRACTICE[l.id]; if (!p) return; used[l.id] = 1;
    l.sets = l.sets.filter(s => !Object.keys(SET).some(k => SET[k][1] === s.title));
    Object.keys(SET).forEach(k => { if (!p[k].length) return; const s = { kind: SET[k][0], title: SET[k][1] }; if (SET[k][2]) s.help = SET[k][2]; s.items = p[k]; l.sets.push(s); });
  });
  const w = WRITING[ch.id]; if (!w) return;
  ch.writing.forEach(t => { spare[t.id] = t; });
  ch.writing = w.keep.map(id => { const t = ch.writing.find(x => x.id === id); if (!t) throw new Error('writing.txt ' + ch.id + ': no task ' + id); return t; });
}
const spare = {};
function done(all) {
  const no = Object.keys(PRACTICE).filter(id => !used[id]); if (no.length) throw new Error('practice for no lesson: ' + no.join(', '));
  all.forEach(ch => {
    const w = WRITING[ch.id]; if (!w) return; const at = 'writing.txt ' + ch.id + ': ';
    w.take.forEach(id => { if (!spare[id] || all.some(c => c.writing.some(t => t.id === id))) throw new Error(at + 'cannot take ' + id); ch.writing.push(spare[id]); });
    const get = id => { const t = ch.writing.find(x => x.id === id); if (!t) throw new Error(at + 'no task ' + id); return t; };
    Object.keys(w.len).forEach(id => { const t = get(id); t.minWords = w.len[id][0]; t.maxWords = w.len[id][1]; delete t.essay; });
    Object.keys(w.edit).forEach(id => { const t = get(id), e = w.edit[id]; if (e.prompt) t.prompt = e.prompt; if (e.plan) t.plan = e.plan; (e.swap || []).forEach(p => { if (t.model.indexOf(p[0]) < 0) throw new Error(at + 'not in the model: ' + p[0]); t.model = t.model.split(p[0]).join(p[1]); }); });
    ch.writing = w.tasks.concat(ch.writing);
  });
}
module.exports = { place, done, PRACTICE, WRITING };
