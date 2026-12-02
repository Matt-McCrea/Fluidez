'use strict';
// Spanish A1 to B1, one unit one piece: tools/desk/src/es/units/*.txt says which conversations, writing tasks and translation pages a unit has (format in a1.txt).
// build-es.js: place(chapter, api) with api.scene(id), api.writing(id, chapter); fits(unit, text, engine) says whether a Spanish line uses only forms taught by then.
const fs = require('fs'), path = require('path'), D = path.join(__dirname, 'src/es/units/');
function checkOf(v, at) {
  const m = /^(.+?) :: ([\s\S]+)$/.exec(v); if (!m) throw new Error(at + v); const label = m[1].trim(), r = m[2].trim();
  if (r[0] !== '@') { new RegExp(r, 'i'); return { type: 'regex', label: label, pattern: r }; }
  const w = r.slice(1).split(/\s+/), o = { type: w.shift(), label: label }; w.forEach(x => { const k = x.split('='); o[k[0]] = /^\d+$/.test(k[1]) ? +k[1] : k[1]; }); return o;
}
const UNITS = {};
fs.readdirSync(D).filter(f => /\.txt$/.test(f)).sort().forEach(f => {
  let u = null, cur = null, page = null;
  fs.readFileSync(D + f, 'utf8').split('\n').forEach((line, n) => {
    line = line.trim(); if (!line || /^\/\//.test(line)) return; const at = 'units/' + f + ' line ' + (n + 1) + ': '; let m;
    if ((m = /^## (\S+)$/.exec(line))) { if (UNITS[m[1]]) throw new Error(at + 'twice'); u = UNITS[m[1]] = { scenes: [], writing: [], tasks: [], edit: {}, pages: [] }; cur = page = null; return; }
    if (!u) throw new Error(at + line);
    if ((m = /^main: (.+)$/.exec(line))) { u.main = new RegExp(m[1], 'iu'); return; }
    if ((m = /^(scenes|writing):\s*(.*)$/.exec(line))) { u[m[1]] = m[2].split(/\s+/).filter(Boolean); u['has_' + m[1]] = true; return; }
    if ((m = /^task (\S+) \| (.+?) \| (\d+) (\d+)$/.exec(line))) { cur = { id: m[1], title: m[2], prompt: '', minWords: +m[3], maxWords: +m[4], checks: [], model: '' }; u.tasks.push(cur); page = null; return; }
    if ((m = /^edit: (\S+)$/.exec(line))) { cur = u.edit[m[1]] = { checks: [] }; page = null; return; }
    if ((m = /^page: (.+)$/.exec(line))) { page = { title: m[1], lines: [] }; u.pages.push(page); cur = null; return; }
    if (cur && (m = /^(title|prompt|model|check): (.+)$/.exec(line))) { if (m[1] === 'check') cur.checks.push(checkOf(m[2], at)); else cur[m[1]] = m[2].replace(/\\n/g, '\n'); return; }
    if (page) { const i = line.indexOf(' | '); if (i < 0) throw new Error(at + line); const a = line.slice(i + 3).split(' / ').map(x => x.trim()).filter(Boolean), x = expand1(a[0]); const o = { en: line.slice(0, i).trim(), x: x }; if (a.length > 1 || a[0] !== x) o.alts = a[0] !== x ? a : a.slice(1); page.lines.push(o); return; }
    throw new Error(at + line);
  });
});
// the first wording of a pattern: [a|b] is a, (words) stay out when they come after a space or at the start
function expand1(p) { return p.replace(/\[([^\]|]+)\|[^\]]*\]/g, '$1').replace(/\([^)]*\)/g, '').replace(/\s+/g, ' ').replace(/\s+([,.?!])/g, '$1').trim(); }
function place(ch, api) {
  const u = UNITS[ch.id]; if (!u) return; u.used = true;
  /* B2 and C1 units may give only their pages: what they leave out stays as built */
  const full = /^(?:a1|a2|b1)-/.test(ch.id);
  if (full || u.has_scenes) ch.scenes = u.scenes.map(api.scene);
  if (full || u.has_writing || u.tasks.length) ch.writing = u.tasks.map(t => Object.assign({}, t)).concat(u.writing.map(id => { const o = api.writing(id, ch), e = u.edit[id]; if (e) { if (e.title) o.title = e.title; if (e.prompt) o.prompt = e.prompt; if (e.model) o.model = e.model; if (e.checks.length) o.checks = e.checks; e.used = true; } return o; }));
  Object.keys(u.edit).forEach(id => { if (!u.edit[id].used) throw new Error('units ' + ch.id + ': edit of ' + id + ', which is not in the unit'); });
  if (full || u.pages.length) ch.translate = u.pages.map((p, i) => ({ id: ch.id + '-t' + (i + 1), title: p.title, intro: 'Write each sentence in Spanish, then check them all together. More than one wording can be right.', lines: p.lines.map(l => Object.assign({}, l, l.alts ? { alts: l.alts.slice() } : {})) }));
}
function done() {
  Object.keys(UNITS).forEach(id => { if (!UNITS[id].used) throw new Error('units: no unit ' + id); });
  const seen = {}; Object.keys(UNITS).forEach(id => UNITS[id].scenes.concat(UNITS[id].writing).forEach(x => { if (seen[x]) throw new Error('units: ' + x + ' is in ' + seen[x] + ' and ' + id); seen[x] = id; }));
}
/* C1 word lists hold no word that a list of A1 to B1 has with the same meaning, and none of the everyday words below (grammar lessons list them as examples) */
const PLAIN = /^(?:esto|ese|aquello|toma|tómala|cuando|donde|según|mientras|la verdad|el concierto|el examen|contestar|la mentira|el modelo|la ironía|el tono|el comentario|el esfuerzo|el local|el total|porque|uno)$/i;
function trimC1(all) {
  const bare = x => x.replace(/^(?:el|la|los|las)\s+/i, '').toLowerCase(), key = s => String(s).toLowerCase().replace(/\([^)]*\)/g, '').replace(/[^a-z ]/g, ' ').split(/ +/).filter(x => x.length > 2 && !/^(?:the|that|with|for|and|something|someone|not)$/.test(x)), had = {};
  all.forEach(c => { if (/^(?:a1|a2|b1)-/.test(c.id)) c.lessons.forEach(l => (l.words || []).forEach(w => { (had[bare(w.x)] = had[bare(w.x)] || []).push(...key(w.en)); })); });
  let n = 0; all.forEach(c => { if (/^c1-/.test(c.id)) c.lessons.forEach(l => { const keep = (l.words || []).filter(w => !(PLAIN.test(w.x) || (had[bare(w.x)] || []).some(k => key(w.en).includes(k)))); if (keep.length >= 3) { n += l.words.length - keep.length; l.words = keep; } }); });
  return n;
}
/* where each form is taught first */
const FIRST = { presente: 'a1-01', preterito: 'a1-05', imperativo: 'a1-12', imperfecto: 'a2-02', futuro: 'a2-11', condicional: 'a2-11', presubj: 'a2-12', impneg: 'a2-12', impsubj: 'b1-05' };
const EARLY = { 'a1-05': /^(?:era[sn]?|éramos|estaba[sn]?|estábamos|tenía[sn]?|teníamos|había|hacía)$/, 'a1-06': /^(?:gustaría|encantaría|podrías?|quería|quisiera|me|te)$/, 'a1-11': /^(?:sed|tome)$/, 'a2-09': /^(?:mejores?|preocupes?|vaya|descanses?|llueva)$/ };   // forms taught as words before their tense
const ord = u => (/^[a-c][12]/.exec(u)[0]) + u.slice(3);
const STRUCT = [
  ['a1-08', /(?<!\p{L})(?:he|has|hemos|han) (?:\p{L}+(?:ado|ido|ído)|hecho|dicho|visto|escrito|puesto|vuelto|abierto|roto)(?!\p{L})/iu, 'present perfect'],
  ['a1-06', /(?<!\p{L})(?:gusta|gustan|encanta|encantan)(?!\p{L})/iu, 'gustar'],
  ['a1-13', /(?<!\p{L})(?:creo|cree|creen|dice|dicen|sé) que(?!\p{L})/iu, 'creo que'],
  ['a2-01', /(?<!\p{L})hace (?:más o menos )?(?:un|una|dos|tres|cuatro|cinco|seis|siete|ocho|nueve|diez|\p{L}+) (?:años?|días?|semanas?|mes|meses|horas?|minutos)(?!\p{L})/iu, 'hace + time'],
  ['a2-04', /(?<!\p{L})(?:tan \p{L}+ como|tant[oa]s? (?:\p{L}+ )?como|(?:mejor|peor|mayor|menor) que)(?!\p{L})/iu, 'comparison'],
  ['a2-05', /(?<!\p{L})aunque(?!\p{L})/iu, 'aunque'], ['a2-05', /(?:^|[\s,¿])si \p{L}/u, 'si'],
  ['a2-06', /(?<!\p{L})(?:me|te|se|nos) (?:lo|la|los|las) \p{L}/iu, 'two pronouns'],
  ['b1-03', /(?<!\p{L})(?:había|habías|habíamos|habían) (?:ya |nunca )?(?:\p{L}+(?:ado|ido|ído)|hecho|dicho|visto|escrito|puesto|vuelto)(?!\p{L})/iu, 'past perfect'],
  ['b1-04', /(?<!\p{L})(?:para que|antes de que|sin que)(?!\p{L})/iu, 'para que'],
  ['b1-05', /(?<!\p{L})(?:haya|hayas|hayan|hayamos|habría|habrías|habríamos|habrían) (?:\p{L}+(?:ado|ido|ído)|hecho|dicho|visto|escrito|puesto|vuelto)(?!\p{L})/iu, 'haya, habría + participle'],
];
/* what a Spanish text uses that its unit has not reached: [] is good. Sure cases only: a form that could be something else is not reported. */
function later(unit, text, E) {
  const out = []; if (!/^(?:a1|a2|b1)/.test(unit)) return out; const U = ord(unit);
  const toks = String(text).toLowerCase().split(/[^\p{L}]+/u).filter(Boolean);
  toks.forEach((w, i) => {
    if (Object.keys(EARLY).some(k => ord(k) <= U && EARLY[k].test(w))) return;
    const a = E.analyzeToken(w).filter(x => x.accentExact); if (!a.length || a.some(x => !FIRST[x.tense] && x.tense !== 'imperativo')) return;
    if (a.every(x => ord(FIRST[x.tense]) > U)) {
      if (/^(?:el|la|un|una|los|las|mi|tu|su|este|esta|de|del|al|muy|más|otro|otra|cada|y|con|en|por|unos|unas|otros|otras|mucho|mucha|cosa|algún)$/.test(toks[i - 1] || '') || /^(?:nombre|cosa|cosas|cena|parte|cuenta|pregunta|fin|sal|calle|calles|mesa|once|cerca|ve|vete|perdona|perdone|disculpe|disculpa|oye|oiga|mira|mire|dime|diga|siga|pase|sea|vaya|tranquila?o?)$/.test(w)) return;
      out.push(w + ' (' + a[0].tense + ', ' + FIRST[a[0].tense] + ')');
    }
  });
  STRUCT.forEach(s => { if (ord(s[0]) > U) { const m = s[1].exec(text); if (m) out.push(m[0].trim() + ' (' + s[2] + ', ' + s[0] + ')'); } });
  return out;
}
module.exports = { UNITS, place, done, later, trimC1 };
