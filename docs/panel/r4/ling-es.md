# ling-es, round 4. A Colombian editor, new here, on what round 3 wrote for Spanish

Read in full: the 98 B2 and C1 sentence pages (tools/desk/src/es/units/b2.txt, c1.txt, 686 lines, every alternative), the new conversations xs-b2-02 and xs-c1-07 and the other changed lines of scenes/extra.txt, the 26 new rules of desk/es/proof.js, round 3's fix logs and ling-es report.
Run by machine (node, the course's own files, scripts in my scratch folder panel/ling-es): the grader's form maker (desk/es/lang.js `_reshape`) over 700 random items (193 new forms, read one by one) and then over every item of the course (5,208 forms, searched for three kinds of break); every suspect typed into `ES_LANG.grade` with its real item; the proofreader over 40 correct texts and 40 planted errors of mine; 200 random phone verb rows with s:1 out of 514, and all 26 rows with s:1 and x.
I did not drive the screens. `src` = tools/desk/src/es/.

## What is right and must not be broken
- The B2 and C1 pages are good, living Colombian Spanish: plata, trancón, arriendo, la administración, cédula, portería, dio reversa, bájale al volumen, se le regó el vino, trasteo, tinto, ni de riesgos, ¿cómo así que...?, favor no fumar. English and Spanish match line for line. No first answer is wrong Spanish. The pages teach what their titles say.
- The two new conversations are natural and well argued (an older neighbour, usted; Vale and the cooperative, tú); the need gates are fair and the refusal cases are real mistakes.
- The grader's reordering mostly does what it promises: of 193 new forms I read, about 180 are right Spanish a Colombian would say.
- The proofreader catches every literal target: 28 of 28.
- Showing the English (s:1) on the phone settles the tense in nearly all 200 rows I read.

## BLOCK
**B1. The grader now makes wrong Spanish and marks it right** (desk/es/lang.js, subjectMoves 380, phraseMoves 318). All below were typed into `grade` with their own item: ACCEPT.
| item | model | accepted |
|---|---|---|
| a2-11-k1 | En cinco años tendré treinta y nueve. | Tendré treinta en cinco años y nueve. |
| nw-numeros-a1 | Vivo en la casa número ochenta y cuatro. | Vivo número ochenta en la casa y cuatro. |
| nw-medico-a2 | Sí, anoche tenía treinta y ocho y medio. | Sí, tenía treinta anoche y ocho y medio. |
| ch195 | Este ensayo es la carta cuarenta y ocho | Es la carta cuarenta este ensayo y ocho |
| nt-color-b2 | Esa película vieja está en blanco y negro. | Está en blanco esa película vieja y negro. |
| a1-03 | Mi profesora es alemana y muy simpática. | Es alemana mi profesora y muy simpática. |
| task-a2-repaso | Las casas eran pequeñas y blancas. | Eran pequeñas las casas y blancas. |
| b2-19 | Este pan está muy denso y un poco seco. | Está muy denso este pan y un poco seco. |
| nt-visibilidad-vision-c1 | La verdad salió a la luz mucho después. | La verdad salió después a la luz mucho. / Después la verdad salió a la luz mucho. |
| ch092 | Pero había empezado mucho antes. | Pero antes había empezado mucho. |
| fn-pedir-ayuda-b1 | ¿Me dejarías salir un poco antes hoy? | ¿Me dejarías salir antes hoy un poco? |
| dc-imperfecto-modal-c1 | ¿No eras tú el que iba a comprar las boletas? | ¿No eras tú el que las boletas iba a comprar? |
Learner-shaped ones too: "Me dormí viendo anoche una serie" (gr-se-cambio-significado-b1), "me moría a las cuatro de hambre" (task-c1-idiom), "Todos estuvieron al final de acuerdo".
The search over all 5,208 forms found about 25 of these kinds (8 degree words, about 12 pairs with y, 5 set phrases); test-es-forms.js does not see them because es-forms checks agreement and mood, not order.
Smallest change: (1) a number "treinta y nueve" and "blanco y negro" are one word for every move; (2) subjectMoves never puts the subject between two things joined by y unless both have a verb; (3) mucho, poco, un poco, bastante, muy + antes, después, tarde, temprano move as one; (4) nothing goes inside a verb chain (iba a comprar) or a set phrase (salir a la luz, de acuerdo, morirse de hambre, montar en bicicleta). Add the twelve lines above to test-es-forms.js as "accepted: wrong".

## MAJOR
**M1. "¡Qué pena!" is back as "What a shame", in pages written by the round 3 fix.** Round 3 (ling-es M2) asked for this out of the course: in Colombia "qué pena" is "how embarrassing, sorry", and c1-08 itself teaches "Me dio tanta pena que quería que me tragara la tierra". Same finding twice.
- src/units/b2.txt 52 "What a shame! He could have won..." first answer "¡Qué pena!" => "¡Qué lástima!" first; add "¡Qué pesar!" (refused now).
- src/units/b2.txt 66 "Qué pena que no le hayan dado el puesto." => "Qué lástima que..." first; add "Qué pesar que..." (refused now). Drop "qué pena" from b2-04's main regex.
**M2. Proofreader: false alarms on right Spanish** (desk/es/proof.js). 12 of my 39 natural correct sentences were flagged (I aimed at the rules' edges; the course text itself passes):
- 688 "más bien que" flags "Lo hizo más bien que mal" and "No es eso; es más bien que no tiene plata" (más bien = rather). => only when a noun or adjective follows: "es más bien que el otro".
- 700 "más mal" flags "El examen me salió más mal que bien" (a set phrase). => (?! que (?:nunca|bien)).
- 692 "felicitaciones para" flags "Felicitaciones para tu mamá" (para = to a person, right). => only before a noun of an event (ascenso, cumpleaños, trabajo, grado, matrimonio, bebé).
- 682, 683 "casa/oficina/banco es en" flags "La cita en el banco es en la tarde", "El almuerzo de la oficina es en un restaurante", "Mi casa es en realidad pequeña". The first two are what the course teaches: an event takes ser. => only at the start of a clause (the noun is the subject), and not before "realidad".
- 679 "es + number + años" flags "Es veinte años mayor que su esposa". => add mayor|menor to the lookahead.
- 696 "mucho bueno" flags "No hay mucho bueno en el menú". => drop bueno, buena, malo, mala from the list.
- 686 "tan gente" flags "Tu prima es tan gente" (Colombian: a kind person). => drop gente.
Catch rate on 40 planted errors: 34. All 28 literal targets caught; of 12 close variants 6 missed: "Mi abuela es noventa años", "Mi primo es veintiún años" (NUMW at 555 lacks trece to diecinueve, veintiuno to veintinueve, setenta, ochenta, noventa: an A1 learner's grandparents are eighty), "Mi tía es una secretaria", "Conocemos a Cuba", "Tenemos tan tareas", "El gimnasio es lejos". Smallest: complete NUMW.
**M3. Phone: the English is shown, and a form of another tense is still accepted** (data/verb-gaps.js; build: tools/build-verb-gaps.js 114). 12 past perfect rows show "had already ..." and accept the imperfect: 1529 hacías, 1530 hacíamos, 1531 hacían, 1539 veían, 1540 ponía, 1543 ponías, 1545 ponía, 1546 volvía, 1547 volvíamos, 1572 cubría, 1573 cubría, 1574 cubrías, 1575 cubrían ("ya ponía la mesa" = was already setting it). Also 1055 "aceptaría" for "will accept", 880 "serían" for "exactly five o'clock". => when s is set, drop x forms of another tense.
**M4. Phone: the future of a guess with a verb of action reads as a real future** (s:1 rows, the English says "must be ...ing"): 926 "Los niños no hacen ruido; verán una película", 928 "los vecinos bailarán", 1029 "todos comerán afuera", 972 "La nevera hace un ruido raro; se romperá" (= it will break; reason "a guess about the present" is false). => "___ (estar) viendo / bailando / comiendo" (estarán); 972: English "it's going to break", reason "a prediction".
**M5. When a right B2 or C1 answer is refused, the note blames the wrong thing.** 17 of 20 natural Colombian answers I typed on the B2/C1 pages were refused (Keep mine then saves the learner), and some notes mislead: "Estoy de acuerdo por completo..." gets "Look again at "de""; "la gota que rebosó la copa" (the Colombian form) gets ""rebosó" is not a Spanish word this course knows. Check the spelling"; "Mi tío es un cansón" gets "We had a different word" without "Yours may be right too". Add as alternatives: qué pesar (b2 52, 66), simple (b2 145), cansón, ladrillo (c1 66), rebosó la copa (c1-18), hace meses no voy (b2-05), más o menos (c1 464). For a real word the course does not list, say "Yours may be right too", never "check the spelling".

## MINOR
- Reasons of 23 phone rows quote English fragments that are not the sentence, some with the wrong person: "Tú escuchabas música mientras ___ (lavar)": "He was listening... while"; "Mientras nosotros ___ (esperar) el bus, empezó a caer una llovizna": "While... began links actions going on together" (it is an action in progress cut by another). All 23 end "links actions going on together". Also 730 "Valentina tenía un perro": "a habit" => "how things were"; 1705 anchors on "el mes anterior" instead of "recordó que". => quote the Spanish: "Escuchabas ... mientras: two things going on together: imperfect."
- 836 "Ya ___ (pasar) de las diez" wants pasaba, 843 "ya ___ de las nueve" wants pasaban: accept both in both (x).
- src/units/b2.txt 323 accepts "Sin sus lentes es ciega como un topo" (ser ciega = she is blind): delete. 278 "todo el mundo se para a escucharla": in Colombia pararse is stand up => se detiene.
- src/units/b2.txt 38, on the page "Indicative or subjunctive": accepts "no demuestran que el medicamento funciona": delete (the indicative says it does work).
- Regional first answers: b2.txt 145 "sosa" (the C1 test has "simple" first) => "desabrida" or "simple" first; c1.txt 66 "un plomo" is Rioplatense and Spain (also lesson dc-metaforas-c1) => "un cansón" first, plomo with a label; c1.txt 464 "así así" => "regular" first.
- c1.txt 146 "no hay de qué ponerse nervioso": not Spanish, delete. c1.txt 222 "Habló tanto, que nadie...": no comma before this que.
- Six alternatives written twice in b2.txt: 79, 90, 126, 128, 199, 201.
- scenes/extra.txt 1017, 1019 (xs-b2-02): "que no la vayan a usar", "pocos la usan" refer to el parqueadero => "lo".

## Round 3 fixes checked
- Spain words as answers (r3 M1): fixed in what I read; none in the new pages except sosa.
- Qué pena (r3 M2): fixed where named, made worse by the new B2 pages (M1 above).
- Two right answers on the phone (r3 B2): fixed by s:1; brings in M3.
- Reasons of another sentence (r3 B3): the quoted Spanish now stands in its sentence; the English fragments above were not in scope of that check.
- Wrong Spanish from brackets (r3 B1): I found none in the B2/C1 pages; the new wrong forms come from the reordering instead (B1 above).

## Keep mine
For Spanish it is the right tool: the B2 and C1 pages cannot list every right answer (17 of 20 of mine refused), and an unmarked close is honest. It works only if the note before it is fair; today it sometimes calls a real word misspelt (M5). It does not cover B1 above: the grader marks those wrong orders right, so Keep mine never appears.

## Not checked
The screens and audio; talk, gap-texts and tests changed in round 3 beyond the diff; the five gaps-* banks; 314 s:1 verb rows beyond my sample.

## Verdict
Excellent now: the B2 and C1 pages and the C1 models are real Colombian Spanish at the right level, and the conversations argue like people. The proofreader catches what it was built for, and the phone shows the English where Spanish alone cannot decide.
Holding it back: the grader's new freedom with word order has outrun its checks, and a course that marks "tendré treinta en cinco años y nueve" right loses a careful learner's trust faster than one that refuses ten right answers. Rules written from a list still false alarm on set phrases, and Colombian meaning (qué pena, pararse, plomo) slips back whenever new text is written.
Next, with more time: a fixed set of 200 wrong reorders and 200 right ones that every grader change must pass; a Colombian word list (qué pena, pararse, plomo, sosa) checked against every first answer at build; and every new rule of the proofreader run over a few hundred real sentences of native Colombian prose, not only the course's own lines.
