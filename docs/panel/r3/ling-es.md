# ling-es, round 3. A Colombian editor, new here, on what round 2 wrote

Read in full: the 660 test questions; units a1, a2, b1 (writing tasks, models, checks, sentence pages); talk b2 and c1 (49 pages); gap-texts (49); scenes a1 and extra (20 conversations); new/ family and jobs, free time, lost and stolen, bank and phone, work, renting, news; practice a1 and a2. Sampled: 188 story questions (93 B2, 95 C1); 195 sentences of the five gaps-* banks, then by eye every short one (about 200) that has no English shown; 75 verb gaps and, by machine, the reasons of 691. Every line under B1 and the refusals were typed into the desk's own grader (node, the built units).
`src` = tools/desk/src/es/. File:line are of the sources.

## What is right and must not be broken
The C1 models and gap texts are the best learner Spanish I have read: Bogotá, funny, exact. Questions and answers are true, the English is good. No wrong Spanish stands as a model answer in any of the 660 tests. Story questions: one bad option in 188. The r2 faults I looked up (15) are fixed; only leftover: voice/c1-08.json 435 "un agujero en el estómago" => "un hueco".

## BLOCK
**B1. The new alternatives accept wrong Spanish (all tried, all marked right).** The brackets multiply: two choices in one answer that must agree, or a word that only some choices need. Write each as two alternatives.
| file:line | accepted | change |
|---|---|---|
| tests/a1 26 | veo con mis amigos / me veo a mis amigos | (me) veo [a\|con] => [veo a\|me veo con] |
| tests/a1 38; practice/a1 23 | Doña Gómez; don Ruiz | delete both (doña and don take the first name) |
| tests/a1 71 | He visto esta película (that film) | drop esta |
| tests/a1 76 | tiene la barba | drop (la) |
| tests/a1 144 | ¿Quién es ellos? / ¿Quiénes es esa gente? | ¿Quiénes son [esas personas\|esos\|ellos]? / ¿Quién es esa gente? |
| practice/a1 5 | Los estudiantes son de brasileños / son Brasil | son [brasileños\|de Brasil] |
| tests/a2 89 | nos tendremos que quedarnos | drop "nos tendremos" in the first pattern |
| tests/a2 99 (a subjunctive lesson) | No me gusta que la gente habla / cuando la gente hable | No me gusta [que la gente hable\|cuando la gente habla] |
| tests/a2 116 | Vino como treinta personas | delete |
| tests/a2 136 | ¿Las boletas? Los tiene Diego | one alternative for Las boletas, one for Los tiquetes |
| tests/b2 4 | la mayor parte lo que dice | [la mayor parte de\|la mayoría de\|casi todo] lo que |
| tests/b2 24 | A lo mejor hayan perdido | take A lo mejor out of the first list |
| tests/b2 34 | me da tristeza que se va | delete |
| tests/b2 74 | una hora más antes | drop (más) |
| tests/b2 75 | depende de si confíen / de que confían | de [si confían\|que confíen] |
| tests/b2 76 | no tienes que te disculpes / no hace falta que disculparte | take "hace falta que" and "te disculpes" out of the lists |
| tests/b2 90 | más terco como / tan terco que una mula | [terco como\|tan terco como\|más terco que] |
| tests/b2 94 | prefiero que fueras | [prefiero que (te) vayas\|preferiría que (te) fueras] |
| tests/b2 123 | Los dos buses te lleva / lleva en el centro | split singular and plural; [lleva al\|deja en el] |
| tests/b2 128 | el jefe se puso pálida | el jefe ... pálido / la jefa ... pálida |
| tests/b2 134, 140, 143 | Llévese ... no vuelvas; por eso tan feo, te pagaste cuánto; ¿me lo puedes llevar a tu hermana? | delete |
| tests/b2 188 | los arreglos salieron baratas | split |
| tests/c1 6 | grosero por irse | drop "por irse" |
| tests/c1 23 | el asunto es delicada | split |
| tests/c1 94 | lo cansados estaban / qué tan cansados que estaban | [lo cansados que\|qué tan cansados] estaban |
| tests/c1 95 | Si alguien merece el premio, es a tu hermana | drop "es a" |
| tests/c1 156 | en la primera puesta (= first wearing) | [lavada] |
| tests/c1 182 | podía haber prever / habría podido previsto | [habría podido\|hubiera podido] prever / [podía\|podría\|pudo] haber previsto |
| tests/b1 57 | Prefieres que nos viéramos | [Prefieres que nos veamos\|Preferirías que nos viéramos] |
| new/a1-06 Your turn 1 and 4 | Juego fútbol el sábado (on Saturdays), Vamos al cine el viernes (on Fridays) | delete both: the lesson teaches los sábados |
| new/b1-07:468 | Le mandé ... a cuatro empresas | Les mandé, Les envié |
| units/a1 479 | Hay un accidente (There was) | Hubo only |
| units/a2 117 | mi hermana es más grande (older; here = bigger) | delete |
| gap-texts/b2 11, 100 | agradeceré que me avisara; lo mejor es que hablara | delete agradeceré, es |
Guard: in test-es-tests.js, print for review every alternative that holds two choices that differ in gender or number (tests/b2 128 is the model); a 15 line script of mine listed 18 such lines, so the review is short.

**B2. Phone: two right answers, and the English is hidden.** In Juegos the English stays behind "ver en inglés" unless the row has s:1 (gameround.js 812), so the Spanish must decide. In these it does not; Colombians say both. Set s:1 (or drop): gaps-subj "Cuando ___ la abogada, empezamos." (llegue is right), "Mi mamá dice que ___ mucho.", "Mi papá dice que ___ mucho." (trabaje = tells me to), "Vale dice que ___ mañana." (vengas), "___ en la tarde." (Llueve). gaps-pasados "___ una arepa." and "___ arepas." (the same gap, Comí and Comía swapped), "___ cuando salimos.", "___ aquí diez años.", "Hoy ___ al banco." and "¿Ya ___?" (both forms are right everywhere: accept both, x), "___ a pedirle un favor.". gaps-porpara "Aprendo español ___ en Bogotá.", "Aprendo español ___ con Rosa.". gaps-pronombres "___ café abre a las seis.", "¿Es ___ café?", "Hernando habla de ___ nietos.", "___ cine." gaps-serestar "¿___ abierta la panadería?". verb-gaps A2: "El domingo por la noche yo ___ (volver) a Barranquilla." (volví, vuelvo; the reason says "points to the future") => "El próximo domingo"; "El domingo nosotros ___ (jugar)" same; "Todos los veranos mis primos ___ (venir)" => begin "Cuando éramos niños, todos los veranos"; "Los domingos, después de misa, toda la familia ___ (comer)" => "Antes, los domingos"; "En la finca de mis abuelos, nosotros ___ (comer)" => "De niños, en la finca".
**B3. Phone: reasons that explain another sentence.** subj "___ en la tarde." => "After si the verb stays in the present" (no si). pasados "___ a pedirle un favor." answer Vengo, reason "The imperfect is a polite way to ask". porpara, five rows such as "por el tráfico": "Por plus an infinitive gives the cause" => "Por gives the cause." verb-gaps: the reason quotes words that are not in the sentence, in English as well: "Entraste, ___ a todos y te sentaste": "He arrived... he sat down"; "Yo abrí la puerta"; "Los profesores entraron"; "Saqué las llaves"; "Leíste la carta"; "Ana y yo bajábamos"; "Mi hija ___ las clases" ("así que yo también madrugo"); "Yo ___ la siesta" ("y nadie lo molesta"); "Mi mamá ___ las papas" ("Porque dice"); "Los fines de semana yo ___ hasta la finca" ("y yo lo acompaño"); "De adolescente, tú ___" ("when she was a teenager"). About 100 more put the Spanish cue into English ("Since when still holds today: it takes the present", "A week and she left bounds a finished period", "They ate... they went to bed narrates events"): quote the Spanish and say it plainly, "Comieron and se acostaron tell one event after another: preterite."
**B4. A correction with nothing to correct.** practice/a2 45 "Encontré un hotel barato. Un cuarto tenía vista al mar, el único que quedaba." is good Spanish. => "Compré un carro usado. Un motor estaba dañado. => Compré un carro usado. El motor estaba dañado."

## MAJOR
**M1. Spain again, as what you must write or say.** The lessons label these as Spain's; the new pages use them as the answer, the hint or the question.
- "nada más + infinitive" (c1-20: "mostly in Spain"): gap-texts/c1 c1-20 "[Nada] más oscurecer" => "[Apenas/Cuando] oscureció, aplaudió hasta el cura."; talk/b2 b2-16 "¿Qué haces nada más llegar a la casa?", hint => "¿Qué haces apenas llegas a la casa?", "apenas"; talk/c1 c1-20 "Nada más entrar a la reunión" => "Apenas entró a la reunión".
- "me parece fatal": units/b1 50 (use me parece fatal que) => (use me parece terrible que); talk/b2 b2-01 hint and model => "Me parece terrible que". 
- "se me da bien" (b1-08: "in Spain"): tests/b2 77 first answer => "Es buena para los idiomas, pero..."; talk/b2 b2-09 question, hints, model => "¿Para qué es bueno y para qué no?", "Soy bueno para / Se me facilita / Se me dificultan"; gap-texts/b2 b2-12 "Siempre se me han [dado] bien los números" => "Siempre se me han [facilitado] los números"; talk/b2 b2-12, c1-25 same phrase. b2-12's own lesson teaches it without the label: add it.
- "tirado de precio", "trasto" (c1-25: "the same in Spain"; un trasto in Colombia is nothing): gap-texts/c1 c1-25 => "El carro estaba [regalado/baratísimo]"; "[una chatarra]" ("A la semana resultó ser una [chatarra]"); talk/c1 c1-25 => "Estaba regalado", "resultó ser una chatarra"; scenes c1-25 "el motor es un trasto" => "una chatarra".
- "hacer servir las cosas" (talk/b2 b2-23, end of the model) is not Spanish outside Catalonia => "que sepa poner a servir las cosas otra vez". talk/c1 c1-03 "echar números" => "hacer cuentas". b2-10 "estoy estupendamente" => "estoy de maravilla". b2-11 "un desván" => "un altillo". gap-texts/c1 c1-07 "si los deberes" => "si las tareas". gap-texts/b2 b2-19 "una percha" => "un gancho". scenes b2-17 "¿A que hoy hay muchos buses" => "¿Cierto que hoy hay muchos buses". units/a1 254 "de color marrón" => "de color café".
- First answers "Quería medio kilo", "Quería un tiquete" (tests/a1-10, units/a1 294) => "Quisiera" (Quería stays as an alternative).
**M2. Qué pena is not condolence here.** It is "I'm embarrassed, sorry to trouble you", as a2-08 itself teaches. units/a2 255 "I'm sorry. What a shame! => ¡Qué pena!" => "¡Qué lástima!" (alt pesar); task n-a2-09-a model "Luis, qué pena: que te mejores" => "Luis, qué pesar:", its check label too; tests/a2 78 (the dog) delete both "Qué pena". units/b1 "Es una pena que no puedas venir" => "Es una lástima" first.
**M3. A building with ser.** new/a2-03 "¿Dónde es la oficina de objetos perdidos?", while A1 marks "El hospital es en el centro" as a mistake => "¿Dónde queda la oficina de objetos perdidos?" (unrecorded line, or keep the voice of the first half).
**M4. "de parte de mamá"** (new/a1-04:653, a headword and so a card) is "from mum". => "por parte de mamá".
**M5. Natural answers refused (tried, or the only listed word).**
- gap-texts/b2 b2-12 "al minuto se me [olvidó/ha olvidado]": after "me presentan" one says "olvida": add. b2-13 "El señor [del] bigote": add "de" (tests accept both). b2-19 empapado, b2-12 agotado, cansado: the narrator may be a woman: add -a. b2-18 "cansado" in the text is fixed, fine.
- gap-texts/c1 c1-10 [insólito] for "unusual": add inusual, extraordinario. c1-12 "[ya/dado] que": add puesto, which the unit teaches. c1-13 "hasta que los hijos se [fueran]": add fueron, marcharon (a fact: just as right, and one tense that learners know). c1-19 "Se oyó una sacudida": a jolt is felt => "Se sintió".
- tests/c1 91 "perfectly relaxed": relajados, relajadas missing. tests/c1 46, 149 "en ___": add contraste. c1-25 "sacamos ___": add jugo.
- units/a1 225 (a1-08) "I've worked a lot this morning": "Esta mañana trabajé mucho" refused, though the next lines take hiciste, escribieron and it is what Bogotá says: add. units/a2 220 "(a radio)": "La compré ..." refused; a2-15's model says una radio: add.
- tests/a2 22: "iba caminando para la casa", "iba para mi casa" refused: add para; first answer "iba caminando a casa". tests/a2-02 "cocinaba sopa"; tests/a1-11 "¿Qué te gustaría comer?"; tests/a1-14 elevador; tests/b1 128 "¡Ojalá sean muy felices!", "¡Que sean muy felices los dos!" (the only one with no second answer).
- "Mil gracias por el café" is refused with: We had a different word where you wrote "1000". (lib/match/canon.ts turns mil into 1000 and shows it.) Accept mil gracias for muchas gracias; show the learner's own word in hints.
**M6. Word lists that disagree.** new/b1-07 teaches jubilarse alone; A1 teaches pensionado "(Colombia. Elsewhere jubilado)" => add pensionarse as the headword, jubilarse (elsewhere).

## MINOR
- tests/a2 39 "I need the report for Friday, but I walk through the park to relax": nonsense => "I walk through the park to get to work. => Camino por el parque para llegar al trabajo." tests/a1-06 to c1 otherwise fine; tests/b2-18 "Did you hear about Marcela's job? Unemployment is a serious problem." => drop the second half.
- units/a1 41 "How much money is it? => ¿Cuánto dinero es?" nobody says it => "How much is it? => ¿Cuánto es?" (also refused now). units/a1 66 model "No necesito teléfonos." => "No necesito más sillas."; "un diccionario español" => "de español".
- tests/b1 7 "too high": first answer "muy altos" => "demasiado altos". tests/c1 133: first answer "de verde oscuro", "de gris claro". tests/c1 10 "sin dejar la razón" => "sin dejar razón". tests/c1 210 (se) with está, terminó gives "se está la plata": drop (se). tests/b2-19 "muralla" for wall: delete. tests/a2 85 "ocupado" for free: delete.
- English: units/a1 191 "I'm calling you tomorrow because today I can't" => "I'll call you tomorrow because I can't today."; a1-10 "The room measures four metres" => "is four metres long"; units/a2 383 "Try it another time" => "Try it again"; new/a2-08 English "gigas" => "gigabytes"; new/b1-10 options "You pay for water and light apart" => "You pay for water and electricity separately", "Someone who answers for you" => "Someone who guarantees the rent"; new/b1-13 canDo "the weather disasters" => "natural disasters"; practice/a1 68 "The kings of Spain" => "The king and queen of Spain"; tests/c1-25 "klutz" => "clumsy". Phone: "Take her to sleep" => "Take her to bed"; pronombres reason "Finding lands straight on the stop / bag" => "Encontrar takes lo or la."; "Aún no llegó" => "Aún no ha llegado".
- Phone English is American (mom, neighbor, canceled, soccer), the desk is British.
- Story ch212 question 10, right option "Las borra, mira dibujo" => "Las borra y mira el dibujo". ch160 question 10 "Rosa's Sunday dish, on Tuesday" => "It is Rosa's Sunday dish, and it is Tuesday".
- new/a1-06 check "when" takes any los or las: => los (lunes ... domingos|fines), el sábado, por la. 
- scenes c1-26 "the cow was his": no cow before it; add to the brief "(the farm had one cow, your father's)". talk/c1 c1-09 "los precios que encarecieron" => "que se dispararon".
- a1-16 task b (two people and a favourite colour) and a1-03 task b (ten things for the class) are dull: let the learner describe a real colleague, and pack for a real trip.

## Not checked
Audio by ear; the pages on screen; A2 and B1 stories; about 1,400 of the 1,800 gaps-* rows and 3,300 verb gaps beyond the machine's check of reasons; talk a2, b1.
