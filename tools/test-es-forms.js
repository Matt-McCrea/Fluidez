// Spanish accepted answers written out in full: brackets multiply choices, and some combinations are wrong Spanish (tools/desk/es-forms.js has the rules).
// Also: Spain's words as the answer, hint or question; the phone's reasons quote the sentence; gaps with two right answers show the English.
// Run: nice -n 15 node tools/test-es-forms.js   (after tools/desk/build-es.js); with "list": every pattern with two choices that differ in gender or number, for a reader
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm'), R = path.join(__dirname, '..') + '/', S = R + 'tools/desk/src/es/';
global.window = global; global.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
global.document = { createElement: () => ({ style: {}, appendChild() {}, addEventListener() {}, classList: { add() {}, remove() {} } }), addEventListener() {} };
const units = []; global.Desk = { lang: null, chapter: c => units.push(c) };
const load = f => vm.runInThisContext(fs.readFileSync(R + f, 'utf8'), { filename: f });
['data/verbs.js', 'data/vocab.js', 'data/idioms.js', 'data/connectors.js', 'data/word-rank.js', 'js/lib.bundle.js', 'js/engine.js', 'js/checker.js', 'desk/es/data/words.js', 'desk/es/data/dict-extra.js', 'desk/es/proof.js', 'desk/es/data/lookup.js', 'desk/es/lookup.js', 'desk/es/lang.js'].forEach(load);
fs.readdirSync(R + 'desk/es/data/ch').filter(f => /^(a1|a2|b1|b2|c1)-\d/.test(f)).sort().forEach(f => load('desk/es/data/ch/' + f));
const { check } = require('./desk/es-forms'), L = window.ES_LANG; window.EsProof.build();
let fails = 0; const bad = m => { fails++; if (fails < 60) console.error('  FAIL ' + m); };
/* [a|b(c)] written out, to 4000 forms */
function full(p) {
  let i = 0; const prod = (a, b) => { const o = []; for (const x of a) for (const y of b) { o.push(x + y); if (o.length > 4000) return o; } return o; };
  const seq = close => { const br = [['']]; while (i < p.length) { const c = p[i++]; if (c === close) return br; const k = br.length - 1; if (c === '(') br[k] = prod(br[k], [''].concat(...seq(')'))); else if (c === '[') br[k] = prod(br[k], [].concat(...seq(']'))); else if (c === '|' && close === ']') br.push(['']); else br[k] = br[k].map(x => x + c); } return br; };
  return [].concat(...seq('')).map(x => x.replace(/\s+/g, ' ').replace(/ ([,.;:!?])/g, '$1').trim());
}
const forms = new Map(), pats = new Map(), items = [];
(function walk(o, id) {
  if (o == null || typeof o !== 'object') return; if (Array.isArray(o)) return o.forEach(v => walk(v, id));
  const lid = o.id || id;
  if (o.x && !/_{2,}/.test(o.q || '')) items.push(o);
  if (Array.isArray(o.alts)) { const gap = /_{2,}/.test(o.q || '') ? o.q : null; [o.x].concat(o.alts).forEach(a => { if (!a) return; pats.set(a, lid); full(a).forEach(f => forms.set(gap ? gap.replace(/_{2,}/, f) : f, lid)); }); }
  Object.keys(o).forEach(k => walk(o[k], lid));
})(units);
forms.forEach((id, f) => check(f).forEach(m => bad(id + ': ' + m + ' | ' + f)));
/* a pipe in round brackets is no choice: (por|durante) accepts "por|durante" */
pats.forEach((id, a) => { let b = a, c; do { c = b; b = b.replace(/\[[^[\]()]*\]/g, ''); } while (b !== c); if (/\([^()]*\|/.test(b)) bad(id + ': a choice needs square brackets: ' + a); });
if (forms.size < 60000) bad('only ' + forms.size + ' forms');

/* accepted once, never again: [the answer, what was accepted] */
[['Los domingos hago mercado y veo a mis amigos.', 'Los domingos hago mercado y veo con mis amigos.'], ['Señora Gómez, ¿usted es de Cali?', 'Doña Gómez, ¿usted es de Cali?'], ['¿Quiénes son esas personas?', '¿Quién es ellos?'], ['Los estudiantes son brasileños.', 'Los estudiantes son de brasileños.'],
  ['Mañana lloverá y tendremos que quedarnos en la casa.', 'Mañana lloverá y nos tendremos que quedarnos en la casa.'], ['No me gusta que la gente hable durante la película.', 'No me gusta que la gente habla durante la película.'], ['¿Las boletas? Las tiene Diego.', '¿Las boletas? Los tiene Diego.'],
  ['Todo depende de si confían en nosotros.', 'Todo depende de si confíen en nosotros.'], ['Aparenta menos años de los que tiene y es terco como una mula.', 'Aparenta menos años de los que tiene y es más terco como una mula.'], ['Ojalá pudiera quedarme, pero prefiero que vayas sin mí.', 'Ojalá pudiera quedarme, pero prefiero que fueras sin mí.'],
  ['La reunión es en la oficina de al lado y el jefe se puso pálido.', 'La reunión es en la oficina de al lado y el jefe se puso pálida.'], ['El apartamento perdió valor, pero los arreglos salieron baratos.', 'El apartamento perdió valor, pero los arreglos salieron baratas.'], ['No sabes lo cansados que estaban los niños.', 'No sabes lo cansados estaban los niños.'],
  ['Nadie habría podido prever las consecuencias.', 'Nadie habría podido previsto las consecuencias.'], ['¿Prefieres que nos veamos el viernes?', '¿Prefieres que nos viéramos el viernes?'], ['¿Podría decirme si este tren para en el aeropuerto?', '¿Me podría decirme si este tren para en el aeropuerto?'], ['Si bien es cierto que el precio subió, la calidad mejoró.', 'Si bien es cierto que los precios subió, la calidad mejoró.'],
  ['Juego fútbol los sábados.', 'Juego fútbol el sábado.'], ['¿No crees que es un poco tarde para llamar?', '¿No crees es un poco tarde para llamar?']
].forEach(([x, w]) => { const its = items.filter(i => i.x === x); if (!its.length) return bad('no item: ' + x); its.forEach(i => { if (L.grade(w, i).ok) bad('accepted again: ' + w); }); });

/* Spain's words and phrases may be accepted, but they are never the answer, the hint, the question or the text */
const SPAIN = /(?<!\p{L})(?:nada más (?:\p{L}+[aei]r(?!\p{L}))(?<!lugar)|(?:me|te|le|nos|les) pareció? ?fatal|me parece fatal|está fatal|se (?:me|te|le|nos|les) (?:da|dan|ha dado|han dado|\[dado\]) (?:bien|mal|fatal|\[dado\])|se (?:me|te|le|nos|les) han \[dado\]|tirad[oa] de precio|\[tirado\]|(?:un |\[)trasto|hacer servir|echar números|estupendamente|(?:un|el) desván|los deberes|una percha|¿a que (?:hoy|no|sí|te|es|está)|marrón|ordenador|todo recto|zumo|patatas?|enhorabuena|el móvil|coger el coche|aparcar|agujero en el estómago|vale, vale|qué guay|molar|ponerse de parto|hace falta que cojáis)(?!\p{L})/iu;
const lines = d => fs.readdirSync(S + d).filter(f => /\.txt$/.test(f)).forEach(f => fs.readFileSync(S + d + '/' + f, 'utf8').split('\n').forEach((l, i) => {
  l = l.trim(); if (!l || /^(?:\/\/|main:|check:|need|y |n |q )/.test(l)) return; let t = l;
  if (d === 'tests' || d === 'practice') { const m = /=> (.+)$/.exec(l); if (!m) return; t = m[1].split(' / ')[0]; } else if (d === 'units') { if (/ \| /.test(l)) t = l.split(' | ')[1].split(' / ')[0]; }
  else t = l.split(' | ')[0];
  if (/^(?:intent|brief|!)/.test(l)) return; const m = SPAIN.exec(t.replace(/¿A que no sabes/, '')); if (m) bad('Spain, as what the learner meets or must say: ' + d + '/' + f + ' ' + (i + 1) + ' | ' + m[0] + ' | ' + t.slice(0, 120));
}));
['talk', 'gap-texts', 'scenes', 'tests', 'practice', 'units'].forEach(lines);

/* in Colombia "qué pena" is "how embarrassing, sorry": never the answer for "what a shame" */
items.forEach(i => { if (/shame|pity/i.test(i.en || '') && [i.x].concat(i.alts || []).some(a => /qu[ée] pena/i.test(String(a)))) bad('qué pena for a shame: ' + i.x); });
/* the phone: a reason quotes words of its own sentence; a gap that takes both answers shows the English */
load('data/verb-gaps.js'); ['subj', 'pasados', 'porpara', 'pronombres', 'serestar'].forEach(k => load('data/gaps-' + k + '.js'));
const n = s => s.toLowerCase().replace(/[«»"“”¿¡.,;:!?]/g, ' ').replace(/\s+/g, ' ').trim();
window.VERB_GAPS.forEach(r => {
  const s = ' ' + n(r.q.replace('___', r.a).replace(/\([^)]*\)/g, '')) + ' ';
  ['w', 'we'].forEach(k => { for (const m of String(r[k]).matchAll(/"([^"]+)"/g)) if (!m[1].split('...').map(n).filter(Boolean).every(p => s.includes(' ' + p + ' '))) bad('reason of another sentence: ' + r.q + ' | ' + r[k]); });
  if (/^[A-Z][a-z' ]+ (?:still holds today|cuts into what|narrates events|bounds a finished|marks a present routine|marks a habit in the past|describes the scene)/.test(r.we)) bad('a cue put into English: ' + r.we);
  if (r.t === 'imperfecto' && /habit/.test(r.we) && !/(?<!\p{L})(?:antes|de (?:niñ|chic|chiq|peque|joven|adolesc|jóven)\p{L}*|cuando|siempre que|cada vez|época|años|entonces|mientras|aquell?\p{L}+|\p{L}+(?:aba|ía)[ns]?)(?!\p{L})/iu.test(r.q.replace(/\([^)]*\)/, ''))) bad('a habit with nothing that says it is past: ' + r.q);
});
window.ES_GAPS.forEach(r => {
  if (r.k === 'subj' && !r.s && /(?:dice|dicen) que (?:\p{L}+ ){0,3}___/iu.test(r.q)) bad('dice que takes both, show the English: ' + r.q);
  if (r.k === 'subj' && !r.s && r.o.some(o => /^que /.test(o))) bad('both right, show the English: ' + r.q);
  if (r.k === 'pasados' && !r.s && n(r.q).split(' ').length <= 3 && !/ayer|anoche|siempre|cuándo/i.test(r.q)) bad('too short to decide, show the English: ' + r.q);
  if (r.k === 'porpara' && /Por plus an infinitive gives/.test(r.w) && !/___ (?:no )?(?:\p{L}*[aeií]r)/u.test(r.q)) bad('reason of another sentence: ' + r.q + ' | ' + r.w);
});

/* what the grader makes of an answer itself (desk/es/lang.js, the reshaping): every answer of the course moved and turned into the other gender, sentence by sentence, through the same rules */
const X = L._reshape; let made = 0;
items.forEach(i => { if (typeof i.x !== 'string' || !i.en || /\n/.test(i.x)) return; String(L.expand(i.x)[0]).match(/[^.?!]+[.?!]*/g).forEach(sx => {
  if (check(sx).length) return; const fs2 = X.genderForms(sx, i.en).concat(X.clauseMoves(sx), X.phraseMoves(sx), X.subjectMoves(sx)); made += fs2.length;
  fs2.forEach(f => check(f).filter(m => !/^word twice/.test(m)).forEach(m => bad('made by the grader: ' + m + ' | ' + f + ' (from ' + sx + ')')));
}); });
if (made < 1500) bad('the grader made only ' + made + ' other orders and genders');
/* every wrong order found by the readers of round 4 (all 5,700 forms the grader makes, read by level) and the reviewer: refused, by lang.js and by the shared matcher (lib/match) alike */
JSON.parse(fs.readFileSync(R + 'tools/es/reorder-wrong.json', 'utf8')).forEach(([x, g]) => { if (L.grade(g, { x, en: '' }).ok) bad('wrong order accepted: ' + g + ' (for ' + x + ')'); });
/* right in another order or gender, and wrong: [the answer, English, typed, right?] */
[['Dijo que al día siguiente se iba para Medellín.', 'He said that the next day he was going to Medellín.', 'Dijo que se iba para Medellín al día siguiente.', 1], ['Si tuvieras que decidir hoy, ¿qué harías?', 'If you had to decide today, what would you do?', '¿Qué harías si tuvieras que decidir hoy?', 1],
  ['¡Para nada! Eso no fue lo que pasó.', "Not at all! That's not what happened.", '¡Para nada! No fue eso lo que pasó.', 1], ['Es el más barato de todos.', "It's the cheapest of all.", 'Es la más barata de todas.', 1], ['Es el más barato de todos.', "It's the cheapest of all.", 'Es la más barato de todos.', 0], ['Es el más barato de todos.', "It's the cheapest of all.", 'Es el más barata de todos.', 0],
  ['El abogado nos recordó que el contrato era largo.', 'The lawyer reminded us that the contract was long.', 'La abogada nos recordó que el contrato era largo.', 1], ['El abogado nos recordó que el contrato era largo.', 'The lawyer reminded us that the contract was long.', 'La abogada nos recordó que el contrato era larga.', 0],
  ['Tengo dos primos.', 'I have two cousins.', 'Tengo dos primas.', 1], ['Mi hermano es abogado.', 'My brother is a lawyer.', 'Mi hermano es abogada.', 0], ['No me gusta el frío.', "I don't like the cold.", 'No me gusta la fría.', 0],
  ['Dijo que al día siguiente se iba para Medellín.', 'He said that the next day he was going to Medellín.', 'Al día siguiente dijo que se iba para Medellín.', 0], ['Vivimos en la casa verde.', 'We live in the green house.', 'En la casa vivimos verde.', 0],
  ['¿Cuántas personas trabajan aquí?', 'How many people work here?', '¿Cuánta gente trabaja aquí?', 1], ['¿Cuántas personas trabajan aquí?', 'How many people work here?', '¿Cuánta gente trabajan aquí?', 0], ['De nada.', "You're welcome.", 'Por nada.', 1],
  ['Hola, soy Ana.', "Hello, I'm Ana.", 'Hola, mi nombre es Ana.', 1], ['No tengo ni la menor idea.', "I haven't the faintest idea.", 'No tengo la menor idea.', 1], ['Mi abuelo tiene ochenta años.', 'My grandfather is eighty.', 'Mi abuelo tiene ochenta.', 1]
].forEach(([x, en, g, ok]) => { if (!!L.grade(g, { x, en }).ok !== !!ok) bad((ok ? 'refused: ' : 'accepted: ') + g + ' (for ' + x + ')'); });

/* round 4: natural Colombian answers on the B2 and C1 pages, accepted; a real word the course does not list is never called misspelt */
[['¡Qué lástima! Podría haber ganado si no hubiera cometido ese error.', '¡Qué pesar! Habría podido ganar si no hubiera cometido ese error.'], ['Mi tío es un cansón: se pasa una hora hablando de sus estampillas.', 'Mi tío es un ladrillo: se pasa una hora hablando de sus estampillas.'], ['Es la gota que derramó el vaso: primero se me pinchó la llanta, y ahora esta lluvia.', 'Es la gota que rebosó la copa: primero se me pinchó la llanta, y ahora esta lluvia.'], ['Hace meses que no voy al médico.', 'Hace meses no voy al médico.'], ['El ascensor está fuera de servicio, así que tenemos que usar las escaleras.', 'El ascensor está dañado, entonces tenemos que usar las escaleras.']].forEach(([x, g]) => { const its = items.filter(i => i.x === x); if (!its.length) return bad('no item: ' + x); if (!its.some(i => L.grade(g, i).ok)) bad('refused: ' + g); });
{ const n = L.grade('Es la gota que rebosó la copa.', { x: 'Es la gota que derramó el vaso.', en: '' }).note; if (/spelling/i.test(n)) bad('a real word called misspelt: ' + n); }
/* round 4 (learner-es): the verb before the ending; the three test mistakes are refused with their reason, never "yours may be right" */
[['llamas', 'llama', /who does it/], ['llueva', 'llueve', /subjunctive/], ['hoteles', 'hotels', /-es/], ['restaurante', 'restaurant', /ends in -e/], ['estudian', 'estudiais', /vosotros/], ['estaba', 'estuvo', /other tense/], ['tampoco', 'también', /tampoco/], ['salgo', 'salo', /irregular/],
  ['Laura no habla francés y yo tampoco.', 'Laura no habla francés, y yo también.', /tampoco/], ['Al fondo hay una silla y una mesa.', 'Al fondo están una silla y una mesa.', /Hay/], ['¿Cómo está usted?', '¿Cómo estás usted?', /usted/], ['¿Cómo te llamas?', '¿Cómo te llama?', /who does it/], ['Salgo con mi hermana todos los días.', 'Salo con mi hermana todos los días.', /irregular/]
].forEach(([x, g, why]) => { const r = L.grade(g, { x, en: '' }); if (r.ok || !why.test(r.note || '') || /may be right/.test(r.note || '')) bad('reason: ' + g + ' (for ' + x + ') got "' + r.note + '"'); });
if (process.argv[2] === 'list') {
  const groups = p => [...p.matchAll(/\[([^[\]]*)\]/g)].map(m => m[1].split('|')), kind = g => { const w = new Set(g.join(' ').toLowerCase().split(/\s+/)); let k = ''; w.forEach(x => { if (/o$/.test(x) && w.has(x.slice(0, -1) + 'a') || /os$/.test(x) && w.has(x.slice(0, -2) + 'as')) k += 'g'; if (/s$/.test(x) && w.has(x.slice(0, -1))) k += 'n'; }); if ((w.has('el') || w.has('un')) && (w.has('la') || w.has('una'))) k += 'g'; if ((w.has('el') || w.has('la')) && (w.has('los') || w.has('las'))) k += 'n'; return k; };
  pats.forEach((id, a) => { const ks = groups(a).map(kind); if (ks.filter(k => /g/.test(k)).length > 1 || ks.filter(k => /n/.test(k)).length > 1) console.log(id + ' | ' + a); });
}
console.log(pats.size + ' patterns, ' + forms.size + ' forms');
console.log(fails ? fails + ' FAILED' : 'all good'); process.exit(fails ? 1 : 0);
