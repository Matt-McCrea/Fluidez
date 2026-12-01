# fix-es-a1, round 1 (method finding 3 and the missing can-dos)

## Done
14 new lessons, each with explanation, word list, sound, examples, 6 read-and-pick, 8 to match, 5 to 7 typed (with alts), 3 to put in order, 6 gaps, 1 in your own words, 3 check-yourself, and 5 or 6 unit test questions that are not in the lesson.
| unit | lesson | after | why there |
|---|---|---|---|
| a1-02 | nw-deletrear-a1 sounds, letters, spelling a name, email | fn-pedir-informacion-a1 | ¿Cómo se escribe? is taught there |
| a1-03 | nw-numeros-a1 0 to 100, ages, phone numbers | gr-genero-adjetivo-a1 | before time (a1-07), prices (a1-10), ages in the family (a1-04) |
| a1-03 | nw-numeros-grandes-a1 100 to a million, prices, years | the one above | the note on 1.500,50 moved here |
| a1-04 | nw-profesiones-a1 jobs | nt-familia-a1 | |
| a1-07 | nw-clima-a1 weather | gr-gerundio-a2 | está lloviendo needs it |
| a1-09 | nw-ropa-a1 clothes, ponerse, quitarse | gn-describir-persona-a1 | llevar is taught there; shopping stays in a2-08 |
| a1-10 | nw-comida-a1 food, ordering a meal | gr-cuantificadores | before task-cafe |
| a1-11 | nw-drogueria-a1 body, chemist | fn-sensaciones-fisicas-b1 | doler is taught there, not again |
| a1-12 | nw-transporte-a1, nw-casa-a1 | nt-movimiento, gn-describir-lugar | |
| a1-14 | nw-hotel-a1, nw-formulario-a1 | gn-generos-escritos-a1 | |
| a2-08 | nw-reclamo-a2 complaint | gn-conversacion-transaccional-a2 | se lo (a2-06) and podría known |
| a2-09 | nw-medico-a2 doctor | fn-preguntar-estado-animo-a2 | |
- nt-cantidad-numerica-a1: now "How many, first and second, more and less"; no list of numbers, no thousands rule (both in the new lessons); lines unchanged, all voiced.
- Grammar page Numbers existed and is complete: added phone numbers, cuatro quinientos and the lessons; Pronunciation and Ages, prices, weather link to the new lessons.
- Unit can-do lists of the 11 units have a line for each new lesson (a1-03 one for both number lessons).

## How it is built
tools/desk/src/es/new/<unit>.json {canDo, lessons:[{after, lesson, test}]}, read by build-es.js (before the voice files, so voice.js can still change them). Not in data/course.js: that is generated, and the old app would need lesson files, graph nodes and days for them. Gaps: gaps/a1.txt and a2.txt, at the end. Search words: titles-new.json. Unit tests of these units may hold 5 more questions per new lesson (build-es.js, gate.js). Gate: an nw- lesson needs 4 test questions and all six kinds of exercise.

## Checks
build-es, grammar, search, packs, gate es PASS, validate-content valid, test-desk-es all good. 1,018 answers and alts put through the desk's own grader, every one accepted; proofreader flags none; voice.js word lists clean; models pass their checks. Numbers, letters and form lessons seen on screen. Packs: all 14 are in data/packs.js, 12 items each.

## Skipped
- Understanding an announcement (A2), listening and speaking: another fixer's (hear and talk).
- Longer titles for the units: their titles and goals still hold.

## Needed elsewhere
1. Voices: 220 new lines, 11 to 22 a lesson, in docs/panel/r1/fix-es-a1-voices.txt (build-audio.py es --add finds them itself).
2. Word look-up (build-lookup.js, another fixer's): run it again. Words of these lessons that a click did not find: deletrear, tilde, minúscula, mayúscula, hache, jota, equis, zeta, eñe, doscientas to novecientos, millones, contadora, cocinera, mesera, pensionado, aguacero, bloqueador, cucharada, zancudo, recargar, demorarse, arrendar, amoblado, disponibles, esfero, hinchado, incapacidad, penicilina.
3. bump-cache at the end (data/packs.js changed).
4. The unit a1-02 test has 26 questions and a1-03 34: a level check may draw on them.
