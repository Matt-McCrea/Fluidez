// The Spanish proofreader (desk/es/proof.js): mistakes it must name, right text it must leave alone.
// node tools/test-es-proof.js   tools/es/proof-seeded.txt has 180 seeded mistakes; the whole course (about 50,000 lines) must pass without a word.
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm'), R = path.join(__dirname, '..') + '/', C = require('./desk/es-corpus');
global.window = global; global.Desk = { lang: null };
['data/verbs.js', 'data/vocab.js', 'data/idioms.js', 'data/connectors.js', 'data/word-rank.js', 'js/lib.bundle.js', 'js/engine.js', 'js/checker.js', 'desk/es/data/words.js', 'desk/es/proof.js'].forEach(f => vm.runInThisContext(fs.readFileSync(R + f, 'utf8'), { filename: f }));
const P = window.EsProof; let errors = 0; const bad = m => { errors++; console.log('  ' + m); };
/* the stock mistakes of the panel's reports, each beside its right form */
const PAIRS = `Dudo que hace falta más dinero. | Dudo que haga falta más dinero.
Dudo que el presupuesto alcanza. | Dudo que el presupuesto alcance.
Dudamos que ofrece un buen precio. | Dudamos que ofrezca un buen precio.
Si tendría más tiempo, viajaría. | Si tuviera más tiempo, viajaría.
Si tendrían tiempo, vendrían. | Si tuvieran tiempo, vendrían.
La problema es grande. | El problema es grande.
Estoy de acuerdo de ti. | Estoy de acuerdo contigo.
Yo soy de acuerdo con usted. | Yo estoy de acuerdo con usted.
Habían muchas personas. | Había muchas personas.
Pienso de ir a Cali. | Pienso ir a Cali.
Los libros fueron escrito por Rosa. | Los libros fueron escritos por Rosa.
Las medidas han sido adoptada. | Las medidas han sido adoptadas.
Cuando llegaré a Bogotá, te llamo. | Cuando llegue a Bogotá, te llamo.
Sigo a estudiar español. | Sigo estudiando español.
Busco alguien que habla francés. | Busco a alguien que hable francés.
Se a convertido en un problema. | Se ha convertido en un problema.
Nos gustaría que prueban el café. | Nos gustaría que probaran el café.
Quiero salir antes que termina la película. | Quiero salir antes de que termine la película.
Quizas vengo mañana. | Quizás vengo mañana.
La gente están contentos. | La gente está contenta.
Soy en Londres. | Estoy en Londres.
Soy cansado. | Estoy cansado.
Buenos dias, señora. | Buenos días, señora.
Muy gusto. | Mucho gusto.
¿Qué es tu nombre? | ¿Cuál es tu nombre?
Soy Canadá. | Soy de Canadá.
¿Dónde eres? ¿Cuántos años eres? | ¿De dónde eres? ¿Cuántos años tienes?
Me alegro de que estás aquí. | Me alegro de que estés aquí.
Me molesta que Altamira quiere comprar todo. | Me molesta que Altamira quiera comprar todo.
Basta con que nos envía la carta. | Basta con que nos envíe la carta.
¿Y si nos mudaríamos a Santa Marta? | ¿Y si nos mudáramos a Santa Marta?
Voy visitar a mi abuela. | Voy a visitar a mi abuela.
Vi mi hermana en el parque. | Vi a mi hermana en el parque.
Le lo di ayer. | Se lo di ayer.
Ella habla como si sabe todo. | Ella habla como si supiera todo.`.split('\n').map(l => l.split(' | '));
PAIRS.forEach(([w, r]) => { if (!P.proof(w).length) bad('missed: ' + w); P.proof(r).forEach(f => bad('false alarm: ' + r + ' | ' + r.slice(f.start, f.end) + ' | ' + f.msg)); });
['Yo que tú no lo haría.', 'No sé si vendría.', 'El lunes, cuando llegará el equipo, hay reunión.', 'Tengo treinta y un años.', 'Es en enero la fiesta, y el martes hay clase.', 'Unos zapatos azul marino.', 'Nos fuimos todos a pie porque nadie tenía carro.', 'Vamos a ver si llueve.', 'Se fue sin nada.', 'No conozco a nadie que hable ruso.', 'De nada. Nada más, gracias.', 'Más de cien personas. No tengo más que dos pesos.', 'El vino está bueno.'].forEach(r => P.proof(r).forEach(f => bad('false alarm: ' + r + ' | ' + r.slice(f.start, f.end) + ' | ' + f.msg)));
/* round 4: fresh natural texts must pass, and the planted mistakes it learnt must still be caught */
{ const N = JSON.parse(fs.readFileSync(R + 'tools/es/proof-native.json', 'utf8')); N.ok.forEach(t => P.proof(t).forEach(f => bad('false alarm on natural Spanish: ' + t + ' | ' + f.msg))); N.wrong.forEach(t => { if (!P.proof(t).length) bad('missed: ' + t); }); }
/* seeded */
let set = '', n = {}, hit = {}; const LEAST = { 'set 1': 38, 'set 2': 44, 'set 3': 42 };
fs.readFileSync(R + 'tools/es/proof-seeded.txt', 'utf8').split('\n').forEach(l => { if (/^# /.test(l)) { set = l.slice(2).trim(); return; } const p = l.split(' | '); if (!set || p.length < 2) return; n[set] = (n[set] || 0) + 1; if (P.proof(p[0]).length) hit[set] = (hit[set] || 0) + 1; P.proof(p[1]).forEach(f => { if (!/starts with the sound i/.test(f.msg)) bad('false alarm: ' + p[1] + ' | ' + f.msg); }); });
Object.keys(LEAST).forEach(k => { console.log('seeded ' + k + ': ' + hit[k] + ' of ' + n[k]); if (hit[k] < LEAST[k]) bad(k + ': only ' + hit[k]); });
/* nothing on the course's own Spanish (two lines of data/passages.js really have "y" for "e") */
const KNOWN = /nuevo y ingredientes|tiempo y hizo sol/; const all = new Set(C.texts().map(t => t.t)); global.localStorage = { getItem: () => null };
['a1', 'a2', 'b1', 'b2', 'c1'].forEach(b => { (0, eval)(fs.readFileSync(R + 'data/scenes/' + b + '.js', 'utf8')); window['SCENES_' + b.toUpperCase()].forEach(s => s.turns.forEach(t => t.accept.forEach(x => all.add(x)))); });
/* only the messages of the stock rules: the older spelling and agreement checks have their own test */
const src = fs.readFileSync(R + 'desk/es/proof.js', 'utf8'), msgs = new Set(); src.slice(src.indexOf('var RULES = ['), src.indexOf('function sentenceNeg')).replace(/'((?:[^'\\]|\\.){12,})'(?=[,)\]])/g, (m, x) => { msgs.add(x); return m; });
let alarms = 0; all.forEach(x => { if (KNOWN.test(x)) return; P.proof(x).forEach(f => { if (![...msgs].some(m => f.msg === m || (f.msg.length > 20 && m.length > 20 && f.msg.slice(-24) === m.slice(-24)))) return; alarms++; if (alarms < 12) bad('false alarm: ' + x.slice(Math.max(0, f.start - 30), f.end + 20) + ' | ' + f.msg); }); });
console.log(PAIRS.length + ' stock mistakes, ' + all.size + ' course lines, ' + alarms + ' false alarms, ' + errors + ' problems'); process.exit(errors ? 1 : 0);
