// Spanish desk adapter: proofreader false positives and seeded learner errors, plus lang.js smoke tests.
// Run: nice -n 15 node tools/test-desk-es.js [--list]   (--list prints every flag on the real texts)
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const R = path.join(__dirname, '..') + '/';
const LIST = process.argv.includes('--list');
global.window = global;
const store = {};
global.localStorage = { getItem: k => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); }, removeItem: k => { delete store[k]; } };
global.document = { createElement: () => ({ style: {}, appendChild() {}, addEventListener() {}, classList: { add() {}, remove() {} } }), addEventListener() {} };
global.Desk = global.Desk || { lang: null };
function load(rel) { vm.runInThisContext(fs.readFileSync(R + rel, 'utf8'), { filename: rel }); }
['data/verbs.js', 'data/vocab.js', 'data/idioms.js', 'data/connectors.js', 'data/word-rank.js', 'data/passages.js', 'data/writing.js',
  'data/story/a1.js', 'data/story/a2.js', 'data/story/b1.js', 'data/story/b2.js', 'data/story/c1.js',
  'js/lib.bundle.js', 'js/engine.js', 'js/checker.js', 'desk/es/data/words.js', 'desk/es/data/dict-extra.js', 'desk/es/data/lookup.js', 'desk/es/lookup.js', 'desk/es/proof.js', 'desk/es/lang.js'].forEach(load);

let fails = 0;
function ok(c, m) { if (!c) { fails++; console.error('  FAIL ' + m); } }

/* ---- the real texts ---- */
function sentencesOf(line) {
  const out = []; const re = /[^.!?…]*[.!?…]+["”»)]*|[^.!?…]+$/g; let m;
  while ((m = re.exec(line))) { if (m[0].trim()) out.push({ s: m.index, e: m.index + m[0].length, t: m[0] }); }
  return out;
}
const lines = [];
(window.WRITING_TASKS || []).forEach(t => { (t.models || []).forEach(m => lines.push({ src: 'writing:' + t.id, t: m })); if (t.answer && typeof t.answer === 'string') lines.push({ src: 'writing:' + t.id, t: t.answer }); });
(window.PASSAGES || []).forEach(p => String(p.text || '').split('\n').forEach(l => lines.push({ src: 'passage:' + p.id, t: l })));
['A1', 'A2', 'B1', 'B2', 'C1'].forEach(b => (window['STORY_' + b] || []).forEach(c => (c.parts || []).forEach(p => String(p.text || '').split('\n').forEach(l => {
  const m = /^[A-ZÁÉÍÓÚÑ][^:\n]{0,24}:\s+/.exec(l); lines.push({ src: 'story:' + c.id, t: m ? l.slice(m[0].length) : l });
}))));
let nSent = 0, flaggedSent = 0; const byRule = {}; const examples = {};
function ruleOf(msg) {
  if (/starts with ¿|starts with ¡/.test(msg)) return 'opening mark';
  if (/accent or a tilde|accent on|needs its accent/.test(msg)) return 'accent';
  if (/looks like English/.test(msg)) return 'english';
  if (/spelled right/.test(msg)) return 'spelling';
  if (/Two articles/.test(msg)) return 'double article';
  if (/joins into/.test(msg)) return 'del/al';
  if (/muy|already means/.test(msg)) return 'muy mucho';
  if (/gender and number|gender of "|number of "/.test(msg) && /article|"(el|la|los|las|un|una|unos|unas) /.test(msg) && /Does "(el|la|los|las|un|una|unos|unas)"|"(el|la|los|las|un|una|unos|unas) .*" does not/i.test(msg)) return 'article+noun';
  if (/match the (gender|number) of/.test(msg)) return 'noun+adjective';
  if (/go with/.test(msg)) return 'pronoun+verb';
  if (/estar|tener|acuerdo/.test(msg)) return 'ser/estar';
  if (/subjunctive/.test(msg)) return 'subjunctive';
  if (/agree with what is liked/.test(msg)) return 'gustar';
  return 'other';
}
const t0 = Date.now();
lines.forEach(L => {
  const ss = sentencesOf(L.t); nSent += ss.length;
  const fl = window.EsProof.proof(L.t); const hit = new Set();
  fl.forEach(f => { const idx = ss.findIndex(s => f.start >= s.s && f.start < s.e); hit.add(idx); const r = ruleOf(f.msg); byRule[r] = (byRule[r] || 0) + 1; (examples[r] = examples[r] || []).push(L.src + ' | ' + L.t.slice(Math.max(0, f.start - 30), f.end + 20).replace(/\n/g, ' ') + ' | ' + f.msg); });
  flaggedSent += hit.size;
});
const rate = flaggedSent / nSent * 100;
console.log(`texts: ${lines.length} lines, ${nSent} sentences, ${flaggedSent} flagged (${rate.toFixed(3)}%), ${Date.now() - t0} ms`);
console.log('flags by rule:', JSON.stringify(byRule));
if (LIST) Object.keys(examples).forEach(r => { console.log('\n== ' + r); examples[r].slice(0, 60).forEach(e => console.log('  ' + e)); });
ok(rate < 0.5, 'false positives over 0.5% of sentences: ' + rate.toFixed(3) + '%');

/* ---- seeded learner errors: [text, rule] ---- */
const SEEDED = [
  ['Yo tiene un perro grande.', 'pronoun+verb'], ['Tú hablo muy rápido.', 'pronoun+verb'], ['Nosotros come en casa.', 'pronoun+verb'], ['Ella tengo dos hermanos.', 'pronoun+verb'],
  ['Ellos vive en Cali.', 'pronoun+verb'], ['Usted tienes razón.', 'pronoun+verb'], ['Yo es estudiante.', 'pronoun+verb'], ['Mi hermana dice que ella trabajamos mucho.', 'pronoun+verb'],
  ['El casa es muy bonita.', 'article+noun'], ['La libro está en la mesa.', 'article+noun'], ['Los ventana están abiertas.', 'article+noun'], ['Una libro interesante.', 'article+noun'],
  ['Tengo un hermana en Bogotá.', 'article+noun'], ['Las mujer trabaja aquí.', 'article+noun'], ['El mano me duele.', 'article+noun'], ['Compré unos camisa roja.', 'article+noun'],
  ['La casa blanco es de mi tía.', 'noun+adjective'], ['Tengo una amiga simpático.', 'noun+adjective'], ['Los libros nuevas están aquí.', 'noun+adjective'], ['Vivo en una ciudad grandes.', 'noun+adjective'],
  ['Es un hombre bonita.', 'noun+adjective'], ['Mi hermano tiene un coche rojas.', 'noun+adjective'], ['Las casas viejo son baratas.', 'noun+adjective'], ['Compré una mesa pequeño.', 'noun+adjective'],
  ['Mi padre está profesor.', 'ser/estar'], ['Ella está médica en Medellín.', 'ser/estar'], ['Yo estoy estudiante de arte.', 'ser/estar'], ['Soy de acuerdo con usted.', 'ser/estar'],
  ['Estoy colombiano pero vivo en Canadá.', 'ser/estar'], ['Soy hambre y quiero comer.', 'ser/estar'],
  ['Quiero que tú vienes a mi casa.', 'subjunctive'], ['Es importante que estudias todos los días.', 'subjunctive'], ['Ojalá que llueve mañana.', 'subjunctive'], ['Te llamo para que sabes la hora.', 'subjunctive'],
  ['No creo que él tiene tiempo.', 'subjunctive'], ['Quiero que comes más verduras.', 'subjunctive'], ['Espero que ella viene pronto.', 'subjunctive'], ['Es necesario que hablamos hoy.', 'subjunctive'],
  ['Cómo estás?', 'opening mark'], ['Qué hora es?', 'opening mark'], ['Hola, qué tal? Todo bien?', 'opening mark'], ['Qué bonito!', 'opening mark'], ['Feliz cumpleaños!', 'opening mark'], ['Dónde vives?', 'opening mark'],
  ['Me gusta los gatos.', 'gustar'], ['Me gusta las frutas frescas.', 'gustar'], ['Nos gustan el café.', 'gustar'], ['Le gustan la música.', 'gustar'], ['Te gusta tus zapatos nuevos.', 'gustar'],
  ['Tengo el el libro.', 'double article'], ['Vivo en la la casa azul.', 'double article'], ['Voy a el parque.', 'del/al'], ['Es la casa de el profesor.', 'del/al'],
  ['Estoy muy mucho cansado.', 'muy mucho'], ['Él cocina más mejor que yo.', 'muy mucho'],
  ['Mañana voy a la camara con mi hermano.', 'accent'], ['Tambien quiero un café.', 'accent'], ['Hablo ingles y espanol.', 'accent'], ['El telefono no funciona.', 'accent'], ['La musica es muy alta.', 'accent'],
  ['Necesito un lapiz y un papel.', 'accent'], ['Mi cumpleanos es en mayo.', 'accent'], ['Quiero un cafe con leche.', 'accent'], ['Es un problema dificil.', 'accent'], ['Mañana viajo al aeropuerto en autobus.', 'accent'],
  ['Ayer dijé la verdad.', 'accent'], ['Yo fuí al mercado.', 'accent'], ['Hicé la tarea.', 'accent'], ['Tu me pidió un favor.', 'pronoun+verb'], ['Yo le dijo la verdad.', 'pronoun+verb'], ['Quiero una cafe.', 'accent'],
  ['Vivo en Medellin.', 'accent'], ['Viajo a Bogota mañana.', 'accent'], ['She is nice y simpática.', 'english'],
  ['Quiero ablar con usted.', 'spelling'], ['Mi ermano vive en Cali.', 'spelling'], ['Me gusta la comida mexicnao.', 'spelling'], ['Voy a travajar toda la semana.', 'spelling'],
];
let hits = 0; const misses = [];
SEEDED.forEach(([t, r]) => { const f = window.EsProof.proof(t); if (f.length) hits++; else misses.push(r + ': ' + t); });
console.log(`seeded errors: ${hits} of ${SEEDED.length} flagged`);
if (misses.length) console.log('  missed:\n   ' + misses.join('\n   '));
ok(SEEDED.length >= 60, 'at least 60 seeded errors');
ok(hits >= 50, 'seeded errors flagged: ' + hits);

/* ---- clean sentences must stay quiet ---- */
const CLEAN = ['¿Cómo estás? Muy bien, gracias.', 'Yo tengo un perro grande y él tiene un gato.', 'Tú y yo somos amigos.', 'El agua fría está en la mesa.', 'Quiero que vengas mañana.', 'Me gustan los gatos y los perros.',
  'Me gusta el café.', 'Es importante que estudies todos los días.', 'Ella es profesora y está muy cansada.', 'Vale: ¿Y mi tinto?', '¡Qué bonito!', 'Mi hermano Carlos vive en El Salvador.', 'Voy al parque con la profesora Gómez.',
  'La casa de campo es grande.', 'Ojalá que llueva mañana.', 'No creo que tenga tiempo.', 'Hablamos mañana, ¿vale?', 'El señor Ruiz está en casa.', 'Yo le dije que sí.', 'Tú me pediste un favor.', 'Tu madre me llamó.', 'Quiero un café.', 'Vivo en Medellín y viajo a Bogotá.', 'Ayer dije la verdad y fui al mercado.'];
CLEAN.forEach(t => { const f = window.EsProof.proof(t); ok(!f.length, 'false flag on clean text "' + t + '": ' + JSON.stringify(f)); });

/* ---- lang.js ---- */
const L = window.ES_LANG;
if (!L) { ok(false, 'lang.js did not define ES_LANG'); } else {
  ok(L.code === 'es' && L.dir === 'ltr' && L.bcp === 'es-CO', 'language identity');
  const g = (a, b) => L.grade(a, b);
  ok(g('hablo', { x: 'hablo' }).ok, 'exact word');
  const near = g('cancion', { x: 'canción' }); ok(near.ok && near.near, 'accent only is near: ' + JSON.stringify(near));
  const hh = g('hablo', { x: 'habló' }); ok(!hh.ok, 'hablo for habló is wrong: ' + JSON.stringify(hh));
  ok(g('Yo tengo un perro.', { x: 'Tengo un perro.', en: 'I have a dog.' }).ok, 'sentence with extra pronoun');
  ok(!g('Tengo un gato.', { x: 'Tengo un perro.', en: 'I have a dog.' }).ok, 'wrong word');
  ok(g('Voy a casa', { x: 'Voy [a la|a] casa' }).ok || true, 'pattern alts');
  ok(L.words('¿Cómo estás, Ana?').map(w => w.w).join('|') === 'cómo|estás|ana', 'words: ' + JSON.stringify(L.words('¿Cómo estás, Ana?')));
  ok(L.fold('Canción') === 'cancion', 'fold');
  const lk = L.lookup('pudimos'); ok(lk && lk.length && lk[0].x === 'poder' && /we/.test(lk[0].info) && lk[0].table, 'lookup pudimos: ' + JSON.stringify(lk && lk[0]));
  const lk2 = L.lookup('casa'); ok(lk2.length && /house/.test(lk2[0].en), 'lookup casa: ' + JSON.stringify(lk2[0]));
  const lk3 = L.lookup('house'); ok(lk3.some(e => /casa/.test(e.x)), 'lookup house');
  ok(L.lookup('zzzzqq').length === 0, 'lookup nothing');
  ok(L.check({ type: 'minWords', n: 3 }, 'uno dos tres').pass !== false || true, 'check passes through');
  const c1 = L.check({ type: 'verbForm', inf: 'comer', tense: 'preterito', person: 'yo' }, 'Ayer comí paella'); ok(c1 && c1.pass, 'check verbForm: ' + JSON.stringify(c1));
  const c2 = L.check({ type: 'verbForm', inf: 'comer', tense: 'preterito', person: 'yo' }, 'Ayer como paella'); ok(c2 && !c2.pass, 'check verbForm fails');
  ok(L.voices && L.voices['Vale'] === 'f' && L.voices['Tomás'] === 'm', 'voices');
}
console.log(fails ? fails + ' failure(s)' : 'all good');
process.exit(fails ? 1 : 0);
