// Spanish A1 to B1: each unit is one piece (tools/desk/src/es/units, tools/desk/es-units.js). Conversations, writing, sentences and dictation use only what the unit
// and earlier ones teach; a translation page has at most two lines of one phrase; the unit's own structure is practised in at least two of the four.
// node tools/test-es-units.js   (after build-es.js; reads desk/es/data)
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm'), R = path.join(__dirname, '..') + '/';
global.window = global; global.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
global.document = { createElement: () => ({ style: {}, appendChild() {}, addEventListener() {}, classList: { add() {}, remove() {} } }), addEventListener() {} };
global.Desk = { lang: null };
['data/verbs.js', 'data/vocab.js', 'data/idioms.js', 'data/connectors.js', 'data/word-rank.js', 'js/lib.bundle.js', 'js/engine.js', 'js/checker.js', 'desk/es/data/words.js', 'desk/es/proof.js', 'desk/es/lang.js'].forEach(f => vm.runInThisContext(fs.readFileSync(R + f, 'utf8'), { filename: f }));
const D = global.Desk; D.lang = window.ES_LANG; const L = D.lang, E = window.ENGINE, U = require('./desk/es-units'), M = window.LIB.match;
let errors = 0, n = 0; const bad = m => { errors++; console.log('  ' + m); };
const chapters = {}; fs.readdirSync(R + 'desk/es/data/ch').filter(f => /^(a1|a2|b1|b2|c1)-\d\d\.js$/.test(f)).forEach(f => vm.runInNewContext(fs.readFileSync(R + 'desk/es/data/ch/' + f, 'utf8'), { Desk: { chapter: c => { chapters[c.id] = c; } } }));
const norm = s => String(s).toLowerCase().replace(/[^\p{L}\d ]/gu, ' ').replace(/\s+/g, ' ').trim();
const SMALL = /^(?:el|la|los|las|un|una|unos|unas|de|del|al|a|en|y|o|que|no|mi|mis|tu|tus|su|sus|me|te|se|le|les|lo|nos|es|son|por|para|con|muy|más|mucho|mucha|hay|está|están|qué|yo|tiene|tengo|usted|si|hoy|ya|cómo|dónde|cuánto|por favor|gracias)$/;
Object.keys(chapters).sort().forEach(id => {
  const c = chapters[id], u = U.UNITS[id]; if (!u) { bad(id + ': not in src/es/units'); return; }
  const early = (where, x) => U.later(id, x, E).forEach(f => bad(id + ' ' + where + ': ' + f + ' is not taught yet: ' + String(x).slice(0, 90)));
  const upper = /^(?:b2|c1)-/.test(id);
  /* conversations: what the learner is asked to say has a model with nothing new in it */
  if (!upper) c.scenes.forEach(s => s.turns.forEach(t => { const f = t.accept.map(x => U.later(id, x, E)); if (f.length && f.every(x => x.length)) bad(id + ' ' + s.id + ': every model needs ' + f[0].join(', ') + ': ' + t.intent); }));
  if (!upper) c.writing.forEach(w => { early('writing ' + w.id, w.model); if (!w.prompt || !w.model) bad(id + ' ' + w.id + ': no prompt or model'); w.checks.forEach(k => { n++; if (!L.check(k, w.model).pass) bad(id + ' ' + w.id + ': the model fails "' + k.label + '"'); });
    const len = w.model.split(/\s+/).length; if (/^n-/.test(w.id) && (len < w.minWords || len > w.maxWords)) bad(id + ' ' + w.id + ': the model has ' + len + ' words'); if (/^n-/.test(w.id)) window.EsProof.proof(w.model).forEach(f => bad(id + ' ' + w.id + ': proofreader: ' + w.model.slice(f.start, f.end) + ': ' + f.msg)); });
  if (upper && c.translate.length !== 2) bad(id + ': ' + c.translate.length + ' pages of sentences');
  if (!upper && c.writing.length < (c.optional ? 2 : 3)) bad(id + ': ' + c.writing.length + ' writing tasks');
  if (!upper) c.dictation.forEach(d => d.lines.forEach(l => early('dictation', l.x)));
  /* sentences */
  c.translate.forEach(p => {
    if (p.lines.length !== 7) bad(id + ' "' + p.title + '": ' + p.lines.length + ' lines');
    const grams = {}; p.lines.forEach(l => {
      early('sentences', l.x); const forms = [l.x].concat(...(l.alts || []).map(a => M.expandAccept(a)));
      if (/[[\]|()]/.test(l.x)) bad(id + ': answer ' + l.x); forms.forEach(f => { n++; if (/[[\]|()]|^\W*$|(?<!\p{L})(\p{L}+) \1(?!\p{L})/u.test(f.replace(/café café|así así/gi, ''))) bad(id + ': form "' + f + '"'); if (!L.grade(f, l).ok) bad(id + ': "' + f + '" is refused for "' + l.en + '": ' + L.grade(f, l).note); window.EsProof.proof(f).forEach(k => bad(id + ': proofreader in "' + f + '": ' + f.slice(k.start, k.end) + ': ' + k.msg)); });
      const w = norm(l.x).split(' '), seen = {}; for (let i = 0; i < w.length - 1; i++) { const g = w[i] + ' ' + w[i + 1]; if (!(SMALL.test(w[i]) && SMALL.test(w[i + 1])) && !seen[g]) { seen[g] = 1; grams[g] = (grams[g] || 0) + 1; } }
    });
    Object.keys(grams).forEach(g => { if (grams[g] > 2) bad(id + ' "' + p.title + '": "' + g + '" in ' + grams[g] + ' lines'); });
  });
  /* the unit's own structure */
  if (!u.main) { bad(id + ': no main'); return; }
  if (upper) { if (c.translate.reduce((n, p) => n + p.lines.filter(l => u.main.test(l.x)).length, 0) < 3) bad(id + ': the unit\'s own structure is in fewer than 3 sentences'); return; }
  const hits = { conversations: c.scenes.some(s => s.turns.filter(t => t.accept.some(x => u.main.test(x))).length >= 2), writing: c.writing.some(w => u.main.test(w.model)), sentences: c.translate.some(p => p.lines.filter(l => u.main.test(l.x)).length >= 3), dictation: c.dictation.some(d => d.lines.filter(l => u.main.test(l.x)).length >= 2) };
  if (Object.values(hits).filter(Boolean).length < 2 || !hits.sentences || !hits.writing) bad(id + ': the unit\'s own structure is missing from ' + Object.keys(hits).filter(k => !hits[k]).join(', '));
});
/* a sentence asked twice, or asked already word for word in a lesson or a test */
const seen = {}; Object.keys(chapters).sort().forEach(id => chapters[id].translate.forEach(p => p.lines.forEach(l => { const k = norm(l.x); if (seen[k]) bad(id + ': "' + l.x + '" is also in ' + seen[k]); seen[k] = id; })));
/* a verb that only a later unit gives is found */
[['a1-03', 'Viví en Bogotá tres meses.'], ['a1-05', 'De niño jugaba en la calle.'], ['a1-11', 'Antes cantaba y hacía buñuelos.'], ['a2-03', 'Mañana iré al banco.'], ['a2-11', 'Quiero que vengas.'], ['b1-03', 'Si tuviera plata, viajaría.'], ['b1-04', 'Me alegra que haya llegado.'], ['a2-01', 'Aunque llueve, salgo.']].forEach(t => { if (!U.later(t[0], t[1], E).length) bad('not found as too early in ' + t[0] + ': ' + t[1]); });
[['a1-05', 'Era tarde y había mucha gente.'], ['a1-06', 'Me gustaría una mesa.'], ['b1-05', 'Si fuera rico, no trabajaría.'], ['a1-01', 'Buenos días, soy Ana.']].forEach(t => { const f = U.later(t[0], t[1], E); if (f.length) bad('wrongly too early in ' + t[0] + ': ' + t[1] + ' ' + f); });
console.log(Object.keys(chapters).length + ' units, ' + n + ' checks and forms, ' + errors + ' problems'); process.exit(errors ? 1 : 0);
