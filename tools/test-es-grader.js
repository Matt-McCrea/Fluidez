// Spanish desk grader (desk/es/lang.js): wrong sentences it must refuse, right ones it must take, and the closed patterns of the proofreader.
// Run: nice -n 15 node tools/test-es-grader.js   (reads the built units; run tools/desk/build-es.js first)
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const R = path.join(__dirname, '..') + '/';
global.window = global;
global.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
global.document = { createElement: () => ({ style: {}, appendChild() {}, addEventListener() {}, classList: { add() {}, remove() {} } }), addEventListener() {} };
const units = [];
global.Desk = { lang: null, chapter: c => units.push(c) };
['data/verbs.js', 'data/vocab.js', 'data/idioms.js', 'data/connectors.js', 'data/word-rank.js', 'js/lib.bundle.js', 'js/engine.js', 'js/checker.js', 'desk/es/data/words.js',
  'desk/es/data/dict-extra.js', 'desk/es/proof.js', 'desk/es/lang.js'].forEach(f => vm.runInThisContext(fs.readFileSync(R + f, 'utf8'), { filename: f }));
fs.readdirSync(R + 'desk/es/data/ch').filter(f => /^(a1|a2|b1|b2|c1)-\d/.test(f)).sort().forEach(f => vm.runInThisContext(fs.readFileSync(R + 'desk/es/data/ch/' + f, 'utf8'), { filename: f }));
const L = window.ES_LANG;
let fails = 0, nWrong = 0, nRight = 0;
function bad(m) { fails++; console.error('  FAIL ' + m); }

/* ---- wrong Spanish: [model, what was typed, English] ---- */
const WRONG = [
  ['La fiesta es en mi casa.', 'La fiesta está en mi casa.', 'The party is at my place.'], ['El concierto fue en el parque.', 'El concierto estuvo en el parque.', 'The concert was in the park.'], ['La reunión es en la oficina.', 'La reunión está en la oficina.', 'The meeting is in the office.'], ['La boda es en Cali.', 'La boda está en Cali.', 'The wedding is in Cali.'],
  ['A mi hermana le parece que apesta.', 'Mi hermana le parece que apesta.', 'My sister thinks it stinks.'], ['Mi hermana piensa que apesta.', 'Mi hermana le parece que apesta.', 'My sister thinks it stinks.'],
  ['Le dije la verdad.', 'Lo dije la verdad.', 'I told him the truth.'], ['¿Cuánto le debo?', '¿Cuánto lo debo?', 'How much do I owe you? (formal)'], ['Se lo di a Diego.', 'Se le di a Diego.', 'I gave it to Diego.'],
  ['Lo vi en el parque.', 'Le di en el parque.', 'I saw him in the park.'], ['¿Cuál es tu nombre?', '¿Cuál es su nombre?', "What's your name? (to a friend)"], ['Me gusta tu casa.', 'Me gusta su casa.', 'I like your house. (to a friend)'],
  ['Hace mal tiempo.', 'Hace malo tiempo.', 'The weather is bad.'], ['¿Alguna vez has estado en Cali?', '¿Alguna tiempo has estado en Cali?', 'Have you ever been to Cali? (to a friend)'], ['¿A qué hora llegas?', '¿A qué tiempo llegas?', 'What time do you arrive? (to a friend)'],
  ['Vivo aquí desde enero.', 'Vivo aquí de enero.', "I've lived here since January."], ['Es mi primer día.', 'Es mi primero día.', "It's my first day."], ['¿Hay algún problema?', '¿Hay alguno problema?', 'Is there a problem?'],
  ['No me gusta el frío.', 'No me gusta el fría.', "I don't like the cold."], ['¡No hay derecho!', '¡No hay derecha!', "It's not right!"], ['Pregunté por un amigo.', 'Pregunté por un amiga.', 'I asked about a friend.'], ['Hablé con el jefe.', 'Hablé con el jefa.', 'I talked to the boss.'],
  ['Trabajo en un colegio.', 'Trabajo en un escuela.', 'I work at a school.'], ['Aquí está el dinero.', 'Aquí está el plata.', 'Here is the money.'], ['Vivo en el segundo piso.', 'Vivo en el habitación piso.', 'I live on the second floor.'], ['El encuentro es a mediodía.', 'La encuentro es a mediodía.', 'The meeting is at noon.'],
  ['¿Vienes a mi fiesta?', '¿Vienes a mi partido?', 'Are you coming to my party? (to a friend)'], ['¿Qué fecha es hoy?', '¿Qué cita es hoy?', "What's the date today?"], ['Es de plata.', 'Es de dinero.', "It's made of silver."], ['Qué vas a hacer el fin de semana', 'Qué vas a hacer el conclusión de semana', 'What are you going to do at the weekend? (to a friend)'],
  ['Tengo poco tiempo.', 'Tengo poco vez.', 'I have little time.'], ['si encuentro las llaves', 'si reunión las llaves', 'if I find the keys'], ['El retraso fue largo.', 'La retraso fue largo.', 'The delay was long.'], ['Te lo presto solo si me lo devuelves.', 'Te lo presto solo sí me lo devuelves.', "I'll lend it to you only if you give it back. (to a friend)"],
  ['Vivo en un cuarto pequeño.', 'Vivo en un habitación pequeño.', 'I live in a small room.'], ['No creo que venga.', 'No creo que él venga.', "I don't think she's coming."], ['Vive solo.', 'Vive solamente.', 'He lives alone.'], ['Compré la casa blanca.', 'Compré casa blanca.', 'I bought the white house.'], ['Pasa por favor.', 'Pasa.', 'Come in, please. (to a friend)'],
  ['¿Cómo te llamas?', '¿Cómo se llama?', "What's your name? (to a friend)"], ['Cierra la puerta, por favor.', 'Cierra la por favor puerta.', 'Close the door, please. (to a friend)'], ['Está muy bravo.', 'Está muy brava.', "He's very angry."], ['Voy más allá.', 'Voy más allí.', "I'm going further."]
];
WRONG.forEach(([x, g, en]) => { nWrong++; [{ x, en }, { x }].forEach((it, k) => { if (k && /friend|she's/.test(en)) return; const r = L.grade(g, it); if (r.ok) bad('accepted: "' + g + '" for "' + x + '" ' + r.note); }); if (!L.grade(x, { x, en }).ok) bad('model refused: ' + x); });
/* the same slips in every line of the course: none may pass (a few are right Spanish: lo, le aburren; to usted lo, le ayudo, los, les invitamos) */
const items = []; units.forEach(c => { c.lessons.forEach(l => (l.sets || []).forEach(s => { if (s.kind === 'type') s.items.forEach(i => items.push([l.id, i])); })); c.translate.forEach(p => p.lines.forEach(i => items.push([c.id + '-t', i]))); });
[['le', 'lo', 8], ['lo', 'le', 8], ['mal', 'malo', 0], ['vez', 'tiempo', 0], ['hora', 'tiempo', 0], ['primer', 'primero', 0], ['algún', 'alguno', 0], ['la', 'el', 4], ['una', 'un', 4], ['si', 'sí', 0]].forEach(([a, b, max]) => {
  const re = new RegExp('(?<![\\p{L}])' + a + '(?![\\p{L}])', 'iu'); let n = 0, hit = 0, first = '';
  items.forEach(([, i]) => { if (!re.test(i.x) || /[[|]/.test(i.x)) return; n++; const g = i.x.replace(re, b); if (L.grade(g, i).ok) { hit++; first = first || g; } });
  if (hit > max) bad(a + ' > ' + b + ': ' + hit + ' of ' + n + ' accepted, as in "' + first + '"');
});

if (!L.grade('Les invitamos a solicitar una muestra gratuita.', { x: 'Los invitamos a solicitar una muestra gratuita.', en: 'We invite you to request a free sample.' }).ok) bad('les invitamos is taught as right too');

/* ---- right Spanish for items of the course: [lesson, English, what was typed] ---- */
const RIGHT = [
  ["fn-dar-opinion-b1","I think you're wrong. (to a friend)","Pienso que te equivocas."],
  ["fn-dar-opinion-b1","I don't think you're right. (to a friend)","No pienso que tengas razón."],
  ["fn-dar-opinion-b1","We think it's better to meet tomorrow.","Nos parece que es mejor vernos mañana."],
  ["fn-dar-opinion-b1","We don't think it's a good idea.","No nos parece que sea una buena idea."],
  ["fn-dar-opinion-b1","I think it's expensive, but I don't think it's bad.","Pienso que es caro, pero no pienso que sea malo."],
  ["preterito","Did you go out last night? (to a friend)","¿Saliste ayer por la noche?"],
  ["preterito","I was at home all day.","Pasé todo el día en casa."],
  ["presente","We eat at home.","Comemos en la casa."],
  ["ser-estar","We're at home.","Estamos en la casa."],
  ["gr-preterito-perfecto-a2","Have you been to Cartagena? (to a friend)","¿Has estado en Cartagena?"],
  ["gr-preterito-perfecto-a2","Have you been to Cartagena? (to a friend)","¿Has ido a Cartagena?"],
  ["gn-conversacion-transaccional-a1","How much is it?","¿Cuánto cuesta?"],
  ["gn-conversacion-transaccional-a1","How much is it?","¿Cuánto vale?"],
  ["fn-felicitar-a2","I got the job!","¡Conseguí el trabajo!"],
  ["fn-felicitar-a2","I got the job!","¡Me dieron el puesto!"],
  ["gn-describir-objeto-a2","What's this for?","¿Para qué es esto?"],
  ["fn-me-alegro-b1","I'm glad I can help.","Me alegra poder ayudar."],
  ["gr-pronombres-me-te-nos-a1","Can you pass me the salt? (to a friend)","¿Me puedes pasar la sal?"],
  ["gr-pronombres-me-te-nos-a1","Can you pass me the salt? (to a friend)","¿Puedes pasarme la sal?"],
  ["fn-pedir-ayuda-b1","Will you pass me the salt? (to a friend)","¿Me das la sal?"],
  ["fn-atenuar-orden-a2","Can you close the window, please? (polite)","¿Podría cerrar la ventana, por favor?"],
  ["fn-atenuar-orden-a2","Would you mind waiting a moment? (polite)","¿Le importaría esperar un momento?"],
  ["fn-atenuar-orden-a2","Would you mind waiting a moment? (polite)","¿Podría esperar un momento?"],
  ["gr-imperativo-forma-a2","Speak more slowly, please. (formal)","Por favor, hable más lento."],
  ["nt-ciclo-accion-b1","He finally stopped smoking.","Finalmente dejó de fumar."],
  ["nt-ciclo-accion-b1","We saw each other again two years later.","Nos volvimos a ver dos años después."],
  ["nt-ciclo-accion-b1","Suddenly everybody started singing.","De repente todos empezaron a cantar."],
  ["impsubj","I was glad you called. (to a friend)","Me alegré de que llamaras."],
  ["impsubj","I was glad you called. (to a friend)","Me alegró que me llamaras."],
  ["ser-estar","My friends are very nice.","Mis amigos son muy amables."],
  ["ser-estar","My friends are very nice.","Mis amigas son muy simpáticas."],
  ["ser-estar","Hernando is calm, but today he's angry.","Hernando es tranquilo, pero hoy está enojado."],
  ["ser-estar","Simón is a very nervous bird.","Simón es un pájaro muy nervioso."],
  ["nt-textura-acabado-b2","The wood is rough to the touch.","La madera es rugosa al tacto."],
  ["dlg-presentarse","What's your name? (to a friend)","¿Cuál es tu nombre?"],
  ["a1-01-t","OK, see you on Monday.","Listo, nos vemos el lunes."],
  ["gender-articles","I don't understand the customers' names.","No comprendo los nombres de los clientes."],
  ["gr-posesivos-forma-a1","Whose is this?","¿De quién es?"],
  ["a1-04-t","Learning to listen is the most important thing.","Lo más importante es aprender a escuchar."],
  ["gr-demostrativos-distribucion-a1","That building over there is a hotel.","Aquel edificio de allá es un hotel."],
  ["a1-06-t","How good the ajiaco is today!","¡Qué delicioso está el ajiaco hoy!"],
  ["a1-07-t","Bye, Vale. I have to go.","Adiós, Vale. Tengo que irme."],
  ["gn-describir-persona-a1","She has blue eyes.","Sus ojos son azules."],
  ["gn-conversacion-transaccional-a1","Here you are. (polite)","Tenga."],
  ["a1-10-t","That's a lot of work.","Es mucho trabajo."],
  ["task-pedir","I have to work on Sunday.","El domingo debo trabajar."],
  ["gr-imperativo-forma-a2","Leave early and catch the bus at the corner. (to a friend)","Sal temprano y agarra el bus en la esquina."],
  ["a1-12-t","The woman at reception brought me a towel.","La mujer de la recepción me trajo una toalla."],
  ["task-revisar","There are two black cats in the garden.","En el jardín hay dos gatos negros."],
  ["a1-16-t","Sorry I'm late, I lost my keys.","Disculpa por llegar tarde, se me perdieron las llaves."],
  ["a2-01-t","Rosa died a few months ago.","Rosa murió hace unos meses."],
  ["gn-narrar-anecdota-a2","Once I missed the last bus.","Una vez se me fue el último bus."],
  ["gr-comparativos-a2","My sister is as tall as me.","Mi hermana es igual de alta que yo."],
  ["nt-cualidad-material-a2","Laura changed jobs in January.","Laura cambió de empleo en enero."],
  ["gr-causales-a2","Since I didn't have your number, I couldn't call you. (to a friend)","Como no tenía tu teléfono, no te pude llamar."],
  ["fn-aconsejar-a2","Eat something. You're very pale. (to a friend)","Come algo. Te ves muy pálido."],
  ["a2-05-t","For someone young, Mariana works a lot.","Para alguien joven, Mariana trabaja mucho."],
  ["gr-posesivo-dativo-b1","I dropped my phone and the screen broke.","Se me cayó el celular y se me quebró la pantalla."],
  ["fn-atenuar-orden-a2","Can you pass me the salt? (to a friend)","¿Me podrías pasar la sal?"],
  ["fn-rechazar-b1","No, thanks a lot, but I can't.","No, muchísimas gracias, pero no puedo."],
  ["a2-07-t","Please wait for me a moment. (formal)","Hágame el favor de esperarme un momento."],
  ["fn-responder-telefono-a2","Is Mrs Gómez there?","¿Se encuentra la señora Gómez?"],
  ["a2-08-t","How many instalments, twelve or six?","¿En cuántas cuotas, doce o seis?"],
  ["gr-formulas-subjuntivo-a2","All the best! (to a friend)","¡Te deseo lo mejor!"],
  ["task-a2-animo","They raised my pay, but my hours too.","Me aumentaron el sueldo, pero también las horas."],
  ["gn-describir-lugar-a2","At the back there's a small balcony.","Al fondo hay un balcón chiquito."],
  ["a2-10-t","The weather there is lovely.","Allí el clima es delicioso."],
  ["fn-expresar-planes-b1","Are you planning to go to the meeting? (to a friend)","¿Tienes pensado ir a la reunión?"],
  ["gr-modalidad-b1","Is Carlos coming tomorrow? Probably.","¿Va a venir Carlos mañana? Probablemente."],
  ["gr-presente-subjuntivo-b1","I don't think it's that hard.","No creo que sea tan duro."],
  ["fn-espero-esperanza-b1","I'm confident everything will turn out fine.","Estoy segura de que todo saldrá bien."],
  ["gn-generos-escritos-a2","Flat for rent in Chapinero.","Se alquila un apartamento en Chapinero."],
  ["task-a2-escribir","The food was delicious, but the service was slow.","La comida estuvo rica, pero el servicio fue lento."],
  ["a2-13-t","I'm going to show you the back room.","Voy a mostrarles el cuarto del fondo."],
  ["a2-15-t","They swapped my seat for a window one.","Me cambiaron el asiento por uno junto a la ventana."],
  ["gr-ser-impersonal-b1","It's early, the shops aren't open yet.","Es temprano, los almacenes todavía no abren."],
  ["nt-conformidad-correccion-precision-b1","You have to check over the text before sending it.","Tienes que repasar el texto antes de enviarlo."],
  ["fn-aprobacion-desaprobacion-b1","It's good to help others.","Está bien ayudar a otras personas."],
  ["fn-mostrar-escepticismo-b1","Maybe, but I doubt they know.","Tal vez, pero dudo que sepan."],
  ["b1-02-t","The price doesn't convince me.","El precio no me convence."],
  ["gr-pasados-repaso-b1","When we got to the cinema, the film had already started.","Cuando llegamos al cine, la película ya había arrancado."],
  ["dc-mantenimiento-referente-b1","You think he's wrong, but I don't think so. (to a friend)","Tú piensas que se equivoca, pero yo no lo creo."],
  ["nt-tiempo-referencias-futuro-pasado-presente-b1","I worked in Medellín for two years.","Estuve trabajando dos años en Medellín."],
  ["b1-03-t","I did not find the keys I had left in the kitchen.","No encontré las llaves que había puesto en la cocina."],
  ["gr-temporales-b1","When you get here, call me. (to a friend)","Cuando llegues aquí, me llamas."],
  ["dc-atenuacion-b1","Could you help me, please? (polite)","¿Me puede ayudar, por favor?"],
  ["fn-proponer-sugerir-b1","Let's go to the movies!","¡Vámonos al cine!"],
  ["task-b1-consejo","Relax, everything is going to turn out fine. (to a friend)","Relájate, todo va a estar bien."],
  ["condperf","Without the traffic jam, we would have arrived on time.","Sin el embotellamiento, habríamos llegado a tiempo."],
  ["b1-05-t","I wish you had more time for me. (to a friend)","Ojalá tuvieras más tiempo para mí."],
  ["fn-me-alegro-b1","We're pleased that you accept our proposal. (polite)","Nos alegra que acepten nuestra propuesta."],
  ["fn-empatia-b1","I completely understand that you need time. (to a friend)","Entiendo perfectamente que necesites tiempo."],
  ["b1-06-t","Well, these things happen in a café.","Pues, son cosas que pasan en un café."],
  ["nt-evaluacion-valor-b1","What are the tomatoes going for today?","¿A cuánto está el tomate hoy?"],
  ["nt-exito-utilidad-importancia-b1","That doesn't matter.","Eso no importa."],
  ["b1-07-t","What I like most about my job is the people.","Lo que más me gusta de mi trabajo son las personas."],
  ["dc-atenuacion-1apersona-a2","Can you pay by card here?","¿Aquí se puede pagar con tarjeta?"],
  ["fn-prohibir-b1","Dogs aren't allowed in.","No se admiten perros."],
  ["task-b1-pedir","You can't smoke here. It's just that there are children.","Aquí no se permite fumar. Es que hay niños."],
  ["fn-interrumpir-b1","Sorry to interrupt you, but it's urgent. (to a man you call usted)","Perdone la interrupción, pero es urgente."],
  ["fn-pedir-informacion-b1","Excuse me, do you know if this bus goes downtown? (to someone you call usted)","Perdone, ¿sabe si este bus va al centro?"],
  ["gn-generos-orales-b1","Sorry to bother you, ladies and gentlemen.","Perdón por la molestia, damas y caballeros."],
  ["gn-describir-persona-b1","I think he was better before.","Creo que estaba mejor antes."],
  ["dc-intensificacion-discurso-b1","I called, I wrote, I insisted... and nothing.","Llamé, escribí, insistí... y nada de nada."],
  ["nt-edad-vejez-b1","How old are you turning this year? (to a friend)","¿Cuántos años cumplirás este año?"],
  ["b1-10-t","The boy fell and hit his head.","El niño se cayó y se pegó en la cabeza."],
  ["gr-consecutivas-b1","So, are you coming in the end or not? (to a friend)","Pues, ¿finalmente vas a venir o no?"],
  ["nt-cantidad-numerica-relativa-b1","Almost nobody knew the answer.","Casi nadie conocía la respuesta."],
  ["b1-11-t","Rates went up by twelve percent.","Las tarifas aumentaron en un doce por ciento."],
  ["fn-buenos-deseos-b1","Good luck with the exam! (to a friend)","¡Buena suerte en el examen!"],
  ["fn-responder-disculpa-b1","It doesn't matter, really.","No pasa nada, en serio."],
  ["task-b1-cortesia","Congratulations on the prize! You deserve it. (to a friend)","¡Felicidades por tu premio! Te lo mereces."],
  ["gn-composicion-escrita-b1","So anyway, we didn't go.","El caso es que no fuimos."],
  ["gn-presentacion-publica-b1","Good morning, everyone, and thank you for being here.","Buenos días a todos, gracias por estar aquí."],
  ["gn-generos-escritos-b1","For sale: nearly new bike. Good price.","Vendo bici casi nueva. Buen precio."],
  ["nt-medidas-tamano-superficie-b1","Five people fit in this car.","En este carro entran cinco personas."],
  ["nt-existencia-disponibilidad-b1","The bus is full, but there's a free seat.","El bus está lleno, pero queda un puesto libre."],
  ["b1-14-t","Your perfume smells nice.","Tu perfume huele muy rico."],
  ["fn-destacar-elemento-b1","In particular, watch out for the second paragraph. (to a friend)","Especialmente, ojo con el segundo párrafo."],
  ["dc-atenuacion-b2","One does what one can.","Hace uno lo que puede."],
  ["fn-aprobacion-desaprobacion-b2","You should have bought less milk; it's going to go bad.","Tendrías que haber comprado menos leche; se va a echar a perder."],
  ["gn-argumentativa-b2","That said, we would need to talk to the neighbours.","Ahora bien, habría que hablar con los vecinos."],
  ["gr-adverbios-evaluativos-b2","He explained it calmly and clearly.","Lo explicó tranquilamente y con claridad."],
  ["b2-02-t","My boss told me not to be late.","Mi jefe me dijo que no fuera a llegar tarde."],
  ["futperf","Who can have left this cup here?","¿Quién habrá puesto esta taza aquí?"],
  ["task-b2-hipotesis","It would have been better to wait.","Habría sido preferible esperar."],
  ["fn-enfado-indignacion-b2","I can't stand being interrupted.","No aguanto cuando me interrumpen."],
  ["fn-sorpresa-extraneza-b2","It's incredible that he had time to do it all.","Es increíble que le haya dado tiempo de hacerlo todo."],
  ["task-b2-emocion","It's not that it outrages me, but it leaves a bad taste.","No es que me indigne, pero me queda un mal sabor."],
  ["gr-vosotros-espana-b2","Take the metro and we'll meet at the station. (to a group, the Colombian way of saying Coged el metro)","Agarren el metro y nos encontramos en la estación."],
  ["nt-localizacion-tiempo-b2","I've been studying Spanish for two years.","Hace dos años que estudio español."],
  ["b2-05-t","It is worth noting that the figure fell this year.","Vale la pena señalar que la cifra disminuyó este año."],
  ["nt-expresion-verbal-b2","The text concludes with a personal reflection.","El texto finaliza con una reflexión personal."],
  ["fn-dar-informacion-b2","I changed schools because my parents moved to Cali.","Me cambié de colegio porque mis papás se mudaron a Cali."],
  ["task-b2-citar","She merely replied that she would look at it.","Se limitó a contestar que lo revisaría."],
  ["dc-focalizacion-b2","I'm interested in history, especially this century's.","Me interesa la historia, principalmente la de este siglo."],
  ["dc-negacion-b2","I just don't feel like it. (blunt)","Simplemente no tengo ganas."],
  ["dc-entonacion-b2","I told you not to touch it.","Te dije que no lo toques."],
  ["gn-generos-escritos-b2","Among the disadvantages, the start-up costs stand out.","Entre las desventajas destacan los costos de arranque."],
  ["nt-capacidad-competencia-b2","I know the poem by heart.","Sé el poema de memoria."],
  ["fn-solicitar-comienzo-relato-b2","Oh well, what can you do.","Bueno, qué se le va a hacer."],
  ["fn-saludar-responder-b2","Come in, make yourselves at home.","Sigan, siéntanse como en su casa."],
  ["task-b2-conversar","Which would you rather, delay or cut? (to a friend)","¿Qué prefieres, retrasar o recortar?"],
  ["gn-descriptiva-lugares-b2","There was a veranda full of flowers around the courtyard.","Alrededor del patio había un corredor lleno de flores."],
  ["b2-11-t","Let's keep our fingers crossed that it goes well.","Vamos a cruzar los dedos para que salga bien."],
  ["fn-sensaciones-fisicas-b2","We were terribly cold that night.","Aquella noche tuvimos muchísimo frío."],
  ["task-b2-repaso","Formal is not the same as pompous.","Formal no es igual que pomposo."],
  ["b2-14-t","We'll hire whoever you recommend. (to a friend)","Contrataremos a la persona que recomiendes."],
  ["b2-18-t","Hernando's trip to Medellín went well.","El viaje de Hernando a Medellín resultó bien."],
  ["nt-formas-figuras-b2","The bridge forms a perfect arch.","El puente hace un arco perfecto."],
  ["nt-limpieza-b2","Getting that red wine stain out won't be easy.","No va a ser fácil sacar esa mancha de vino tinto."],
  ["nt-orientacion-direccion-b2","Go straight on and it's at the end, on the left. (formal)","Siga todo derecho y queda al fondo, a mano izquierda."],
  ["nt-posicion-relativa-b2","The table is in the middle of the living room.","La mesa está en el medio de la sala."],
  ["nt-movimiento-estabilidad-b2","He left without saying goodbye.","Se fue sin decir adiós."],
  ["nt-correccion-precision-b2","I got the address wrong.","Me equivoqué en la dirección."],
  ["nt-cualidad-general-b2","The building is characterised by its brick façade.","El edificio se distingue por su fachada de ladrillo."],
  ["nt-realidad-ficcion-b2","The concept is too abstract to explain like that.","El concepto es demasiado abstracto para explicarlo de esa manera."],
  ["nt-utilidad-uso-b2","The oven broke down yesterday.","El horno se averió ayer."],
  ["nt-necesidad-contingencia-b2","What a coincidence!","¡Qué coincidencia!"],
  ["nt-acontecimiento-b2","What a coincidence running into you here!","¡Qué coincidencia encontrarte aquí!"],
  ["nt-simultaneidad-b2","He cooks and listens to music at the same time.","Cocina mientras escucha música."],
  ["nt-disponibilidad-b2","We're ten chairs short.","Nos hacen falta diez sillas."],
  ["dc-imperfecto-modal-c1","Oh, you were here! I thought you'd already left for the airport.","¡Ah, estabas aquí! Pensé que ya te habías ido para el aeropuerto."],
  ["c1-01-t","If so, we'd have to repeat the vote.","En ese caso, tendríamos que repetir la votación."],
  ["fn-orden-instruccion-c1","Would you print this for me, please. (to a colleague you call usted)","¿Me puede imprimir esto, por favor?"],
  ["task-c1-verbos","I suppose someone must have tried.","Imagino que alguien lo debió de intentar."],
  ["dc-atenuacion-dialogica-c1","That's not exactly it; the thing is, I need it for tomorrow.","No es exactamente eso, es que lo necesito para mañana."],
  ["c1-03-t","In relation to the notice, we are aware that it arrived late.","Con respecto al aviso, sabemos de que llegó tarde."],
  ["fn-sorpresa-admiracion-c1","I'm surprised nobody has noticed.","Me extraña que nadie se haya dado cuenta."],
  ["gn-trabajo-academico-c1","This paper focuses on error correction.","Este trabajo se enfoca en la corrección de errores."],
  ["c1-05-t","With nothing further to add, I send you my regards.","Sin otro particular, les saludo cordialmente."],
  ["gn-presentacion-publica-c2","Thank you very much for your attention.","Les agradezco mucho su atención."],
  ["gn-argumentativa-conectores-c1","I confess that my approach may seem harsh.","Reconozco que mi planteamiento puede parecer duro."],
  ["c1-07-t","Although I feel great relief, an enormous sadness also came over me.","A pesar de que siento mucho alivio, también me entró una tristeza enorme."],
  ["fn-miedo-nerviosismo-c1","When I heard footsteps in the empty house, I got goosebumps.","Cuando escuché pasos en la casa vacía, se me erizó la piel."],
  ["c1-08-t","I have his surname on the tip of my tongue, but it won't come.","Tengo su apellido en la punta de la lengua, pero no me viene."],
  ["c1-09-t","I didn't know that phrase could have a double meaning, I swear.","no sabía que esa frase podía tener un doble sentido, te lo juro."],
  ["gn-descriptiva-lugares-c1","The veranda looks out onto the coffee plantation.","La terraza mira al cafetal."],
  ["c1-10-t","The street was closed because of a student protest.","La calle fue cerrada a causa de una protesta estudiantil."],
  ["c1-13-t","Hernando gets angry with everyone when he loses.","Hernando se molesta con todos cuando pierde."],
  ["nt-sabor-c1","The rice is bland, it needs salt.","El arroz está soso, necesita sal."],
  ["nt-consistencia-resistencia-c1","The chocolate melted in the car.","El chocolate se fundió en el carro."],
  ["nt-posicion-absoluta-c1","The floor is uneven.","El suelo está desnivelado."],
  ["nt-simultaneidad-c1","The moment I got off the bus, I realised my bag was open.","Al bajarme del bus, me di cuenta de que tenía el bolso abierto."],
  ["nt-proporcion-c1","Each one pays in proportion to his room.","Cada uno paga proporcionalmente a su habitación."],
  ["nt-existencia-inexistencia-c1","There was hardly anyone there.","Ahí casi no había nadie."],
  ["nt-necesidad-obligacion-c1","The oven is essential.","El horno es fundamental."],
  ["c1-24-t","With nothing further to add, I remain yours sincerely.","Sin nada más que agregar, me despido cordialmente."],
  ["nt-capacidad-competencia-c1","Nobody can beat her.","Nadie la supera."]
];
const find = (l, en) => (items.filter(r => r[0] === l && r[1].en === en)[0] || [])[1];
RIGHT.forEach(([l, en, g]) => { const it = find(l, en); if (!it) { console.log('  gone: ' + l + ' | ' + en); return; } nRight++; const r = L.grade(g, it); if (!r.ok) bad('refused: "' + g + '" for "' + en + '" (' + it.x + ') ' + r.note); });
/* ---- right Spanish by the closed list of equal words: [model, typed, English] ---- */
const SAME = [
  ['Mi hermana piensa que apesta.', 'A mi hermana le parece que apesta.', 'My sister thinks it stinks.'], ['Pienso que es tarde, pero mi jefe cree que no.', 'Me parece que es tarde, pero a mi jefe le parece que no.', "I think it's late, but my boss doesn't think so."],
  ['Ven aquí.', 'Ven acá.', 'Come here. (to a friend)'], ['Todavía no ha llegado.', 'Aún no ha llegado.', "He hasn't arrived yet."], ['De repente empezó a llover.', 'De pronto empezó a llover.', 'Suddenly it started to rain.'], ['Vivo en un apartamento.', 'Vivo en un departamento.', 'I live in a flat.'],
  ['Vamos en bus.', 'Vamos en autobús.', 'We go by bus.'], ['Perdí mi celular.', 'Perdí mi teléfono.', 'I lost my phone.'], ['Tengo un carro rojo.', 'Tengo un auto rojo.', 'I have a red car.'], ['No sé manejar.', 'No sé conducir.', "I can't drive."], ['Ella maneja muy bien.', 'Ella conduce muy bien.', 'She drives very well.'],
  ['Me da igual.', 'Me da lo mismo.', "I don't mind."], ['Está muy brava conmigo.', 'Está muy enojada conmigo.', "She's very angry with me."], ['Nos vemos después de la clase.', 'Nos vemos luego de la clase.', 'See you after the class.'], ['Comemos en casa.', 'Comemos en la casa.', 'We eat at home.'], ['Me voy a casa.', 'Me voy a la casa.', "I'm going home."],
  ['Por favor, más despacio.', 'Más despacio, por favor.', 'More slowly, please.'], ['Un tinto, por favor.', 'Por favor, un tinto.', 'A black coffee, please.'], ['No creo que venga.', 'No creo que ella venga.', "I don't think she's coming."], ['Creo que no puede.', 'Yo creo que él no puede.', "I think he can't."], ['Creo que te equivocas.', 'Pienso que te equivocas.', "I think you're wrong. (to a friend)"],
  ['Me parece que es tarde.', 'Creo que es tarde.', "I think it's late."], ['Me alegro de verte.', 'Me alegra verte.', "I'm glad to see you. (to a friend)"], ['Fui a la farmacia.', 'Fui a la droguería.', 'I went to the chemist.'], ['El día completo.', 'El día entero.', 'The whole day.'], ['Trabajo por la mañana.', 'Trabajo en la mañana.', 'I work in the morning.'],
  ['Nos vemos la próxima semana.', 'Nos vemos la semana que viene.', 'See you next week.'], ['¿Puede abrir la ventana?', '¿Podría abrir la ventana?', 'Can you open the window? (polite)'], ['Solo quiero agua.', 'Solamente quiero agua.', 'I only want water.'], ['Tiene el pelo corto.', 'Tiene el cabello corto.', 'He has short hair.'], ['Vivo en un cuarto pequeño.', 'Vivo en una habitación pequeña.', 'I live in a small room.']
];
SAME.forEach(([x, g, en]) => { nRight++; const r = L.grade(g, { x, en }); if (!r.ok) bad('refused: "' + g + '" for "' + x + '" ' + r.note); });
if (nRight < 150) bad('only ' + nRight + ' right alternatives left');
/* every answer the course lists is taken */
let listed = 0; items.forEach(([l, i]) => { if ((listed++) % 7) return; [i.x].concat(i.alts || []).forEach(a => { const e = L.expand(a), g = e[e.length - 1]; if (!L.grade(g, i).ok) bad('listed answer refused: ' + l + ' "' + g + '"'); }); });

/* ---- proofreader: flagged, and the right form beside it not ---- */
const PROOF = [
  ['Yo había rompido el plato.', 'Yo había roto el plato.'], ['Ella había limpié la cocina.', 'Ella había limpiado la cocina.'], ['He escribido una carta.', 'He escrito una carta.'], ['Nos hemos ponido tristes.', 'Nos hemos puesto tristes.'], ['Han veído la película.', 'Han visto la película.'], ['Le he decido la verdad.', 'Le he dicho la verdad.'],
  ['Ya han volvido.', 'Ya han vuelto.'], ['Han abrido la puerta.', 'Han abierto la puerta.'], ['He comer mucho.', 'He comido mucho.'], ['Hemos hacido la tarea.', 'Hemos hecho la tarea.'], ['mi amigos son buenos', 'mis amigos son buenos'], ['su hermanas viven aquí', 'sus hermanas viven aquí'], ['mis perro es grande', 'mi perro es grande'],
  ['Creo que tu puedes venir.', 'Creo que tú puedes venir.'], ['Ayer yo voy al parque.', 'Ayer yo fui al parque.'], ['La semana pasada voy a Cali.', 'La semana pasada fui a Cali.'], ['Anoche mi hermana come pizza.', 'Anoche mi hermana comió pizza.'], ['Es muy bueno que tú eres feliz.', 'Es muy bueno que tú seas feliz.'], ['Es raro que no llega.', 'Es raro que no llegue.'],
  ['', 'El constructor no vino. Ayer comí bien. Había camas. He de irme. El haya es un árbol. Desde ayer tengo fiebre. Decido yo.'], ['', 'Ayer estoy en la fila del banco y se me acerca un señor.'], ['', 'Es tan importante que no duermo.'], ['', 'No dudo que tienes razón.'], ['', '¿No crees que debemos llamarlo?'], ['', 'Es claro que tienes razón. Tu comida es rica. A mí cosas así me gustan.']
];
PROOF.forEach(([w, r]) => { if (w && !window.EsProof.proof(w).length) bad('proofreader missed: ' + w); window.EsProof.proof(r).forEach(f => bad('proofreader false alarm: ' + r + ' | ' + f.msg)); });
/* no false alarm of those patterns on anything the course says */
const CLOSED = /^After ".*" comes the -ado|form of this verb is irregular|participle of "decir"|\(one or many\)\? Look again\.$|the verb is in the past/, NUM = /^Does "\S+" match the/;
const said = new Set(); (function walk(o, k) { if (o == null) return; if (Array.isArray(o)) { o.forEach(v => walk(v, k)); return; } if (typeof o === 'object') { Object.keys(o).forEach(j => walk(o[j], j)); return; } if (typeof o === 'string' && /^(x|model|npc|accept)$/.test(k)) L.expand(o).slice(0, 2).forEach(y => said.add(y)); })(units);
let alarms = 0; said.forEach(t => window.EsProof.proof(t).forEach(f => { if (CLOSED.test(f.msg) && !NUM.test(f.msg)) { alarms++; if (alarms < 10) bad('false alarm: ' + t.slice(Math.max(0, f.start - 30), f.end + 20) + ' | ' + f.msg); } }));

/* ---- gender: in every accepted form, in all its written-out alternatives, the article agrees with its noun (una [queja|reclamo] accepts "una reclamo") ---- */
window.EsProof.build();
const NOUN = window.EsProof._.NOUN, ART = { el: 'm', un: 'm', los: 'm', unos: 'm', del: 'm', al: 'm', este: 'm', ese: 'm', aquel: 'm', estos: 'm', esos: 'm', varios: 'm', la: 'f', una: 'f', las: 'f', unas: 'f', esta: 'f', esa: 'f', aquella: 'f', estas: 'f', esas: 'f', varias: 'f' };
const EL_F = /^(?:agua|águila|ala|alba|alma|alza|ama|ancla|área|arma|arpa|asma|aula|ave|acta|habla|hacha|hada|hambre)$/, BOTH = /^(?:azul|verde|gerente|agente|concejal|cura|radio|fiera|bebé|paciente|testigo|culpable|principiante|juez|máquina|gallina|es|mil|grande|menor|doble|final|total|menos|cuales|no|sí|la|las|los|a|y|o|que|era|duda|abajo|uno|dos|tres|cuatro|cinco|seis|siete|ocho|nueve|diez|once|doce|quince|veinte|veintitrés|treinta|\p{L}+[ie]nta)$/u;
/* la envío, los perdí: the pronoun and its verb */
const PRON = /^(?:la|los|las) (?:voy|vas|va|vamos|van|encuentro|envío|leo|paso|pago|saludo|lea|vi|perdí|espera|cuenta|cambia|llamo|llevo|recuerdo|cobro|uso|vea|llamé|he|ha|han)$/;
/* [a|b(c)] written out in full, to 4000 forms (the grader stops at 64) */
function full(p) {
  let i = 0; const cap = a => a.length > 4000 ? a.slice(0, 4000) : a, prod = (a, b) => { const o = []; for (const x of a) for (const y of b) { o.push(x + y); if (o.length > 4000) return o; } return o; };
  const seq = close => { const br = [['']]; while (i < p.length) { const c = p[i++]; if (c === close) return br; const k = br.length - 1; if (c === '(') br[k] = prod(br[k], [''].concat(...seq(')'))); else if (c === '[') br[k] = prod(br[k], [].concat(...seq(']'))); else if (c === '|' && close === ']') br.push(['']); else br[k] = br[k].map(x => x + c); } return br; };
  return cap([].concat(...seq(''))).map(x => x.replace(/\s+/g, ' ').trim());
}
const forms = new Map(), models = []; (function walk(o, k, id) {
  if (o == null) return; if (Array.isArray(o)) { o.forEach(v => walk(v, k, id)); return; } if (typeof o === 'object') {
    const gap = [o.q, o.en].find(t => /_{2,}/.test(t || '')); if (gap && o.x) [o.x].concat(o.alts || []).forEach(y => forms.set(gap.replace(/_{2,}/, y), id));   // a gap with each of its answers in it
    Object.keys(o).forEach(j => walk(o[j], j, o.id || id)); return;
  }
  if (typeof o !== 'string') return; if (k === 'alts' || k === 'accept') full(o).forEach(y => forms.set(y, id)); else if (k === 'x' || k === 'npc') models.push(o);
})(units);
const count = Object.create(null); models.forEach(t => t.toLowerCase().replace(/(?<!\p{L})(el|la|un|una|los|las|del|al) (\p{L}+)/gu, (m, d, n) => { const c = count[n] = count[n] || { m: 0, f: 0 }; c[ART[d]]++; return m; }));
function genderOf(n) {
  if (BOTH.test(n)) return null; const o = NOUN[n]; if (o && o.g && !o.person) return o.g;
  if (n.length > 5 && /(?:ción|sión|dad|tad|tud|umbre)$/.test(n)) return 'f'; if (n.length > 5 && /(?:aje|ismo)$/.test(n)) return 'm';
  const c = count[n]; if (!c || c.m + c.f < 2) return null; return c.m >= 0.85 * (c.m + c.f) ? 'm' : c.f >= 0.85 * (c.m + c.f) ? 'f' : null;
}
let gForms = 0; const gSeen = new Set(); forms.forEach((id, t) => {
  gForms++; const s = t.toLowerCase();
  for (const m of s.matchAll(/(?<!\p{L})(\p{L}+) (?=(\p{L}+))/gu)) { const d = m[1], n = m[2]; if (!ART[d]) continue; const g = genderOf(n); if (!g || g === ART[d] || (EL_F.test(n) && /^(?:el|un|del|al|ese|este|aquel)$/.test(d) && !/^(?:ese|este|aquel)$/.test(d)) || PRON.test(d + ' ' + n) || gSeen.has(id + d + n)) continue; gSeen.add(id + d + n); bad('gender: "' + d + ' ' + n + '" in an accepted form of ' + id + ': ' + t); }
  const ael = /(?<!\p{L})(?:a|de) el (?=\p{Ll})/u.exec(t); if (ael && !gSeen.has(id + 'ael')) { gSeen.add(id + 'ael'); bad('a el or de el (al, del) in an accepted form of ' + id + ': ' + t); }
});
models.forEach(t => { if (/(?<!\p{L})(?:a|de) el (?=\p{Ll})/u.test(t)) bad('a el or de el (al, del): ' + t); });
if (gForms < 60000) bad('only ' + gForms + ' accepted forms checked for gender');
/* Colombian words are the ones to learn: a word list has no word that is only Spain's (a note in the English may name it) */
const SPAIN = /^(?:faltaría más\.?|¿a que sí\?|ya, claro\.?|por los pelos|ganar por los pelos|en hora|caer en picado|un frío que pela(?:ba)?|estar como un flan|perder los nervios|ser un hacha|ser un manitas|ser un manazas|soy patoso para…|soy un hacha en…|el ordenador|los deberes|el euro|todo recto|el importe|el fallo|tumbado|el escaparate|erre que erre|¡enhorabuena!|vale\.)$/i;
units.forEach(c => c.lessons.forEach(l => l.id === 'gr-vosotros-espana-b2' || (l.words || []).forEach(w => { if (SPAIN.test(w.x) || /\((?:[a-z]+, )?(?:mostly |mainly |more common in )?Spain\b/.test(w.en)) bad('a word of Spain as the word to learn: ' + l.id + ' | ' + w.x + ' | ' + w.en); })));

console.log(nWrong + ' wrong sentences, ' + nRight + ' right alternatives, ' + items.length + ' typed items, ' + said.size + ' course lines proofread');
console.log(fails ? fails + ' FAILED' : 'all good');
process.exit(fails ? 1 : 0);
