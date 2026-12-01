# ling-es, round 1. Spanish desk (Fluidez) and Juegos

Read: 59 lessons A1 to C1 in full, 26 grammar pages, 5 story instalments and 4 texts, 5 unit tests plus all 101 test gaps that give no English or no hint, all 495 lesson gaps, 370 random lesson items (170 typed, 200 choice), 220 verb and grammar gaps of the phone, 250 phone words, 120 phone phrases, 3 conversations. The real desk grader (desk/es/lang.js) was run in node on all 4,559 typed lesson items and 1,017 translation lines. `V/` = tools/desk/src/es/voice/.

## What is right and must not be broken
Grammar pages: of 26 read, no false rule. Explanations in the lessons are correct and plain. Colombian usage is real (regalar, qué pena, biche, pasito, trancón, varar). "Read and pick" and "Check yourself": in 200 random items no second right option. Stories are natural Bogotá Spanish. Phone: Spain words are tagged `sp` and kept out of the games. hubiera for habría, -se for -ra, clitics before or after, yo, accents and celular/teléfono are all accepted.

## BLOCK
**B1. The desk marks wrong Spanish as right and says "which means the same here".** desk/es/lang.js line 79 `synonyms()` (called in `grade0` line 64): one word may be swapped for any word that shares one English gloss, with no check of grammar, gender or sense. Hits every typed line of 3 words or more: lessons, unit tests, sentences, there and back. Measured:
- lo for le: 392 of 393 lesson items, 63 of 63 translation lines; le for lo: 138 of 138. "Lo dije la verdad", "¿Cuánto lo debo?", "Se le di a Diego" are "Right". This is the very point of a1-10 and a2-06.
- su for tu: 67 of 67, also where the prompt says (to a friend). mal/malo 31 of 31 ("hace malo tiempo"); vez/tiempo 56 of 56 ("¿Alguna tiempo has estado…?"); tiempo/hora ("¿A qué tiempo?"); desde/de 44 of 44; primer/primero 15 of 15; algún/alguno 4 of 4; frío/fría ("No me gusta el fría"); derecho/derecha ("¡No hay derecha!").
- Wrong gender: "por un amiga", "el jefa", "un escuela", "el plata", "Vivo en el habitación piso", "La encuentro es a mediodía". Wrong sense: "¿Vienes a mi partido?" (fiesta), "¿Qué cita es hoy?" (fecha), "Es de dinero" (plata, silver), "Qué vas a hacer el conclusión de semana", "Tengo poco vez", "si reunión las llaves".
- Through an alt it also lets a wrong article or si/sí pass ("la retraso", "solo sí me lo devuelves").
Fix: delete the gloss lookup. Keep a short hand list of true pairs, same gender, with the article checked: bus/autobús, celular/teléfono, carro/auto, completo/entero, cuarto/habitación (article must change too), pelo/cabello, farmacia/droguería. If unsure, remove the function: "Mine means the same" already covers the honest cases. Add a test with the sentences above, all must be refused.

**B2. a2-16 dc-tematizacion-a2** (V/a2-16.json gap; data/lessons/a2.js probe p:rematizaciona2:cloze): "¿Cuántos años tienes? ___ veinte." answer "Son"; "Tengo" is refused. Wrong Spanish. Use "¿Cuántos hay? ___ quince." => Son.

**B3. a1-12 gr-imperativo-forma-a2, "Irregular verbs in this tense"** (V/a1-12.json tabs): commands of *haber* (ha, hayamos, habed, hayan) and *poder* (puede, pueda…) do not exist; *querer* (quiere) is not a command anyone gives; *estar* "está" is only estate; *ir* nosotros must be "vamos" (the Grammar page has it right). Replace the tabs with decir, hacer, ir (nosotros vamos), poner, salir, ser, tener, venir, dar; drop haber, poder, querer.

**B4. c1-13 gr-sub-sustantivas-c1** gap and unit test (data/lessons/c1.js and data/strand-lessons.js p:subsustantivasC1:cloze): "Que no ___ el informe a tiempo implica que tendremos problemas" => entregaras. Tenses clash. Answer must be "entregues" (alt "hayas entregado"), hint "entregar, tú". It also contradicts its own lesson (que no hayas aprobado… implica).

**B5. b2-14 gr-quien-quienes-b2** gap: "Quienes ___ en la zona recibirán un aviso" (Those who live) => only "vivieren", an archaic form nothing teaches; "vivan" and "viven" refused. x = "vivan", alts "viven", "vivieren".

**B6. Gaps with two or more right answers, only one accepted.** Gaps have no "Mine means the same", so the learner is simply wrong. Same items sit in the unit tests. Sources: V/<unit>.json set "Fill the gap" and data/lessons/<band>.js probe (named where found).
| place | gap | accepted | also right: add, or fix the prompt |
|---|---|---|---|
| a1-03 afneg (p:afneg:cloze), test | No tengo carro. Yo ___. | tampoco | sí (taught in the same lesson). Write "(me neither)" |
| a1-04 posesivos (p:posdis:cloze), test | ¿Dónde está ___ teléfono? | mi | tu, su, el. Write "(my)" |
| a1-04 existencia, test | Luisa no ___ aquí. | está | vive, trabaja. Off topic in a hay lesson: "Luisa isn't here." |
| a1-01 establecer, test | ¡Ana! ¿___? | Sí | Qué, Dime, Aló. Drop |
| a1-04 dirigirse | Te presento a Laura. Hola, ___. | encantada | mucho gusto (what a1-01 teaches), un placer |
| a1-06 conectores (p:conectores:cloze), test | Hace frío hoy, ¿___? | no | verdad, cierto (the Colombian one) |
| a1-06 acuerdo, test | Este parque es muy bonito. Sí, muy ___. | bonito | lindo |
| a1-09 objeto (p:describirobjeto:cloze), test | El tomate ___ rojo. | es | está |
| a1-10 transaccional, test | Gracias. A usted. ___. | Adiós | Chao, Hasta luego, Buenas tardes. Drop |
| a1-12 localización (p:local:cloze), test | El museo ___ muy lejos. | está | queda, the everyday Colombian verb |
| a1-14 escribir (p:task-escribir-3), test | al final no ___ el sábado | puedo | voy, vengo. Write "(can)" |
| a2-07 acceder (p:acceder:cloze), test | Tienes que limpiar la cocina. ___, está bien. | Bueno | Listo, Dale, Claro, Sí, De acuerdo. Drop |
| a2-09 felicitar | He aprobado. ¡Qué ___! | bien | bueno, alegría, chévere; and "Pasé el examen" |
| a2-14 indefinido / escuetos | Te los devuelvo; Voy a ___ en el mercado | Te los; comprarla | Te las; comprarlo (English says only them, it) |
| b2-13, b2-14, b2-18 | especially; That's not true; so; acting up | sobre todo; Eso no es cierto; de modo que; anda | especialmente; Eso no es verdad, No es cierto; así que; funciona, está |

**B7. Phone, verb gaps (data/verb-gaps.js): 16 items with two right options.** t = perfsubj, "Cuando ya / Después de que ya / En cuanto / hasta que ya ___" with the present subjunctive offered as wrong: contestes, veamos, recojamos, coman, hables, paguemos, lean, cubramos, revise, enviemos, vuelvan, escribas, pongamos, digas, cenen, guardemos. "Cuando ya coman todos, sirvo el postre" is good Spanish. Replace that option by the pluperfect indicative (habían comido) or the infinitive. For "los acostamos" also remove han cenado (right as a habit). "Cuando ya ___ (poner) las decoraciones, llegan los invitados" / "By the time we've put up the decorations, the guests arrive" is not English or Spanish: rewrite or drop.
**B8. Phone, data/gaps-subj.js:** "Aunque ___ razón, no firmo." => tienes, tengas marked wrong, English "I admit it, you are right". The Grammar page itself says aunque + subjunctive also covers "a fact you brush aside". Drop, or make it "Aunque ___ razón ayer, no firmé" => tenías / tuvieras out.

## MAJOR
**M1. "Fill the gap" sets that do not practise their lesson.** About 35 lessons (those whose gaps carry English: a1-01 ser-estar, a1-03 gender-articles, a1-05 preterito, a1-15, a1-16, a2-14, b2-13 to b2-18, c1-09 nt-localizacion, c1-10, c1-12 to c1-16, c1-20, c1-25) take sentences from the bank by a shared word. Examples: gr-concordancia-sn-verbo-b2 has 8 gaps, none on agreement (sobre todo three times, habrá entendido); gr-articulo-definido-valores-b2 1 of 8; gr-nombres-propios-a1 0 of 8 (llegar tarde three times); gr-formas-no-personales-b2 "Dicho esto" 6 of 8; gr-articulo-definido-c1 "Lo bueno es" 7 of 8; gr-sub-adv-causales-c1 "Se puso una capa". The blank is often a fixed phrase the lesson never showed (Me entró una rabia; estar al tanto; como a la una). They also feed the unit tests (a2-09 test asks "Simón dice ___" buen provecho). Smallest change: delete those sets from V/ and from testFor in build-es.js; the typed sets already practise each lesson. Keep a1-05 preterito, b2-13 complementos (capaz de), c1-13 relativos.
**M2. 48 of 495 gaps print the answer as the hint**: "Desde mi punto de vista (desde)", "¡Qué ___! (asco)", "Tengo mis ___ (dudas)", "Doctor ___, tiene una visita. (López)", and the same line twice in fn-pedir-ayuda-b2. Others have grammar hints in Spanish, against the guide: "(no se nombra a nadie)", "(conjetura, futuro perfecto)", "(negación expletiva, sin valor negativo real)", "(locución final, tres letras)". Give the English of the sentence instead.
**M3. Natural answers refused in typed lines** ("Mine means the same" softens it in lessons, not in tests; the hint misleads: "¿Podría cerrar la ventana, por favor?" for a polite request gets "Check the verb ending: when does it happen?"). One grader rule each:
- por favor may stand first or last: only 7 of 29 accepted ("Por favor, más despacio").
- en casa = en la casa, a casa = a la casa after vivir, comer, estar, quedarse, ir: "Comemos en la casa", "Estamos en la casa" refused (a1-01), although the course itself prefers la casa.
- a subject pronoun in the second clause: "No creo que ella venga" gets "extra word: ella" though the English says she (a2-12).
- aquí/acá 34 of 65, todavía/aún 30 of 46 (position), de repente/de pronto 6 of 18, departamento 0 of 34 (auto and autobús pass), conducir 0 of 4, me da lo mismo 1 of 4, me alegro de/me alegra 1 of 3, bravo/enojado 2 of 8, después de/luego de 0.
Alts to add: a2-08 fn-preguntar-conocimiento "Have you been to Cartagena?": ¿Has estado en Cartagena?, ¿Has ido a Cartagena? (both are the model in a1-08). a1-10 "How much is it?": ¿Cuánto cuesta?, ¿Cuánto vale?. a2-09 "I got the job!": ¡Conseguí el trabajo!, ¡Me dieron el puesto!. a2-15, b2-22 "What's this for?": ¿Para qué es esto?. b1-06 "I'm glad I can help": Me alegra poder ayudar. a2-07 "pass me the salt": ¿Me puedes pasar la sal?, ¿Puedes pasarme la sal?, ¿Me das la sal? (also b1-10); "close the window": ¿Podría cerrar…?; "Would you mind waiting": ¿Le importaría esperar un momento?, ¿Podría esperar un momento?. a1-12 "Speak more slowly": más lento. b1-03: Finalmente dejó de fumar; Nos volvimos a ver dos años después; De repente todos empezaron a cantar; terminó después de medianoche. b1-05 "I was glad you called": Me alegré de que llamaras, Me alegró que me llamaras. a1-01 ser-estar: "My friends are very nice": amables, amigas; "angry": enojado.
**M4. a1-01 ser-estar "Into Spanish": "Simón is a very nervous bird." => "Simón es muy nervioso."** The exact translation "Simón es un pájaro muy nervioso" is refused. Make that the model.
**M5. c1-16 gr-pronombre-personal-c1 "Into Spanish"**: four items with nothing to do with the lesson and no alts (Parece que mi tía se murió de risa… refused). Delete the set.
**M6. c1-12 gr-sub-adv-condicionales-c1, c1-01 dc-imperfecto-modal-c1**: como + subjunctive as a threat, and "Si lo sé, no vengo", are given with no label. Both are Spain usage. Add: "mostly Spain; in Colombia donde + subjunctive: Donde llegue tarde, me voy" and "in Colombia Si hubiera sabido, no vengo". Same for "con la de camisas que tienes" (Colombia: con todas las camisas que tienes). The check question on como me echen should say (Spain).
**M7. Clock times in the stories are Spanish from Spain**, against the app's own page (un cuarto para las diez): data/story/a1.js (seis menos cinco twice, ocho menos cinco, doce menos cinco), b2.js (nueve menos diez twice, una menos diez, nueve menos cinco, seis menos cuarto), c1.js (seis menos diez, diez menos cuarto, seis menos cinco twice, once menos cuarto, once menos veinte). Correct to "cinco para las seis", "un cuarto para las diez", and check the line has audio before changing it.
**M8. Spain Spanish as the default in lesson gaps**: a2-05 "Bueno, vale, ___" (Bueno, listo); a2-04 "Cambiamos ___ piso" (de apartamento); b1-08 "¿Me ___ 5 euros? (dejar)" => ¿Me prestas cinco mil pesos?; b2-04 "¡Qué ___! (rollo)" => ¡Qué pereza!; b2-09 "echar una mano" => dar; "Alcánzame la sal, ___ (anda)" => porfa; b2-10 "Bueno, ___ (tirando)" => Ahí vamos; c1-16 "Si te apetece, toma" => Si te provoca; "¿Te has enterado" => ¿Te enteraste; Madrid, Zaragoza, Bilbao, Sevilla, Sra. Lodeiro, Katrin in A1 and A2 gaps and tests; por-para page uses euros and Madrid.
**M9. Phone, data/gaps-serestar.js A1 "El café ___ cerrado." => fue, "Someone closed the café."** Nobody says that and the passive is not A1. Make it B1: "El café ___ cerrado por la policía." => fue, "The café was closed by the police."
**M10. Phone, data/phrases.js**: "Perdón, señor" accepts "Disculpa, señor" (tú with señor): Disculpe, señor. "¿Puedo usar su baño? (formal)" accepts "tu baño": remove. "Me robaron la cartera" = wallet, alt bolso: in Colombia cartera is a handbag; use billetera, alt cartera, drop bolso. "¡Qué perfecto!" is not said: ¡Perfecto!. "Que lo pases bien": model "Que la pases bien", keep the other as alt.

## MINOR
- "computadora" 28 times in V/ and 66 in the stories, "computador" 7 and 6: Colombia says computador. Pick computador, accept the other.
- b2-05 gr-vosotros-espana-b2: vos in Colombia is also Cali and the Valle; add it.
- a1-04 nt-familia: the dialogue teaches hermano pequeño and then calls it Spain's; say hermano menor. "¿Chicos o chicas?" => ¿Hombres o mujeres?
- b1-07 gr-por-para-b1: parts of the day give only por la mañana; add "en Colombia also en la mañana" as the Grammar page does.
- b1-05 condperf: says nothing of hubiera aceptado, the commonest form in Colombia (accepted by the grader). Add one line.
- b1-04, b1-05: encontrarse mal, aprobar: give sentirse mal, pasar el examen first.
- Grammar page Pronunciation: r is also rolled after l, n, s (alrededor, Enrique).
- Phone words, data/word-rank.js: el egoísta = selfish (egoísta); la mija = daughter (mija, "my dear"); el parce (parce); el socorro = rescue, relief (help); el comando = commando (command, commando); la cartera = wallet (handbag; la billetera is there); zapatillas, aseos, apetecer, suspender (fail) need sp; prosa and sandalias lack their article; la colega (el or la colega).
- Phone, verb-gaps `we`: 108 explanations start with "Con …:" or "Pedido a / Advertencia a …" in an English sentence; and "Yo ___ la siesta… nadie me molesta" is explained with "nobody bothers him".
- Phone, ES_GAPS English that says more than the Spanish: "El director … y se jubiló" (in 2019), "se la repitió" (twice).
- b2-18 gap "¡Quién pudiera quedarse en la cama!": English should be "If only I could stay in bed!".

## Not checked
Scenes, writing tasks and their checklists, dictation, the 800 library passages beyond 4, the proofreader, tense cards beyond a glance, recorded audio. Nothing was changed in the repo except this file; a story line or lesson sentence that is altered needs its recording looked at.
