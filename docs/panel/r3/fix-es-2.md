# fix-es-2, round 3 (learner-es: language and data; learn.md: Spanish data)

## Fixed
- **B1, right answers refused: a general rule, not a list** (desk/es/lang.js, "the same words in another order; the other gender"). The grader now makes forms from the model and compares, so only the model with whole pieces moved can pass:
  - a clause of si, cuando, aunque, mientras, apenas, al/para + infinitive... first or last (also with a question: ¿Qué harías si tuvieras que decidir hoy?);
  - a time or place phrase (al día siguiente, el domingo por la mañana, en Bogotá, hace dos años, a las ocho...) at either end of its own clause or next to its verb, never out of an infinitive's clause, never between a question word and its verb, never off a noun (una panadería en Manizales);
  - the subject after or before its verb with verbs like llegar, gustar, ser + adjective (llegó el bus; no fue eso lo que pasó);
  - a person the English names with no gender (the lawyer, my cousins, the president, five grandchildren) in the feminine, with what agrees; "the cheapest one", "the other one", "the new one", "it" (lo) in the feminine when no noun says what it is. Not when the English says he, she, a man, a name, (the jacket).
  - Closed pairs only where the English asks for them: mi nombre es / me llamo / soy Ana; (ni) la menor idea, ni idea; de nada, por nada, con gusto, a la orden; (estoy, todo) bien; dejar claro / aclarar form for form; la misma cosa / lo mismo; cuánta gente trabaja / cuántas personas trabajan; demora / retraso; afuera / fuera; esto es / es; ochenta (años); te veo / nos vemos / hasta; cuidar de / a; por si acaso; a lo mejor me equivoco / puede que me equivoque; aquí cerca / por aquí; otro / uno más grande; salió herido / se lastimó; ¿me repites? / ¿puedes repetir(lo)?; te lo advertí / te advertí.
  - Checked: tools/test-es-forms.js runs the es-forms rules over every form the grader makes from every answer of the course (3,700 orders and 550 genders, read by eye in samples of 100 to 300; about 40 wrong kinds found and closed), plus 20 right and wrong cases. test-es-grader, es-tests (660 questions, the wrong ones still refused) and es-scenes pass.
  - Data: c1-03 aclaró without me, b2-06 se iba / iba para, mamá pregunta si, me recordó llamar, esa broma, por lo visto volvieron a aplazar, preaviso, en caso de que el vuelo fuera cancelado, Insistió en que las fechas fueran revisadas, ¿Cómo está la sopa? Está rica, En Bogotá hace más frío; tests: la mía es la de la cinta roja, ¿has oído que cierran el teatro?, el del centro, es de las que siempre saben.
- **M1** "más is masculine": a hint never gives a gender to a word that is not a noun. Both genders pass as above.
- **M2 hints**: two verbs swapped; gaps: the article, ser or estar, near or far, an ending, a yo form built like a regular verb (salo, haco); si with the conditional; which past (había + participle); accents that change the word (como esta usted; tú/tu, dónde/donde and the rest say why); not a Spanish word (malgrado); doler and gustar.
- **B3, MINOR 1** proofreader (desk/es/proof.js): 26 new rules (es 80 años, es un abogado, mi casa es en, no sé Lisboa, conozco a Roma, anos, tan fotos, prefiero mío, más bien que, que te mejoras, no se preocupas, tengo muy frío, felicitaciones para, don López, mi apartamento hay, ¿Cuyo...?, mucho popular, ¿cómo mucho?, azules ojos, muy enorme, más mal, la playa es lejos, me se, insistió para que, vino en mente). 0 false alarms on 50,000 course lines; seeded sets 41, 46, 45 of 60.
- **M4** B2 and C1 sentence pages written new: tools/desk/src/es/units/b2.txt, c1.txt (98 pages, 686 lines, two Sonnet writers, all read here, 20 lines changed); es-units.js lets B2/C1 give pages only. test-es-units checks them too (7 lines, ≤2 lines a phrase, every answer graded and proofread, the unit's own structure).
- **M5** b2-02: new conversation xs-b2-02 (an argument with a neighbour) and task u-b2-02b; the corner-shop conversation to b2-01; noticeboard to b2-16, pastries and the offer to b2-03. c1-07: the three grief conversations to c1-08, new argued one xs-c1-07. c1-03 la pobre de Vale to c1-14.
- **M6** a1-01 to a1-04 tests: enferma, hermano, viernes, idiomas, idioma, parques, manejar swapped for words met.
- **M8** a1-01: Querido Antonio: with a colon, and the examples.
- **MINOR** 2 Encantada ticks; 8 tres veces al día; 9 hermano menor once; 11 es de las que.
- **B4 phone**: "___ en la tarde." dropped (its si half never existed: a forecast against si, both right); 6 false reasons put right (Le recomiendo, busca a un señor que viva...). Negative commands: the no stands outside the gap in all 185 rows, the gap keeps three choices, typed "no suelten" passes. Verb bank: 514 rows with no time word and two right tenses get s: 1 (phone fixer's request). "Propuesta a un grupo:" English reasons.
- **learn.md 4** B1 Back into Spanish: a text that writes a later form (future perfect, hubiera + participle, impsubj too early) is not chosen (build-es.js backFor); nine went. **15** b1-04-t1 takes the present (cancelamos, ¿qué tal si...).

## Skipped
- "Could you open (polite) (poder)" Puede: the cue says could, the lesson's point. "Nunca conoceríamos": conditional of the present for a past. "Dijo al día siguiente que..." changes the meaning: still refused, on purpose.
- learn.md 11: said and checked already agree in all task lessons (counted).

## Left over
- learn.md 6 (A2 and B1 translation lines printed in their lessons), 12 (unused listed words), 13 (b1-04 events): content too large for this round.
- MINOR 4 (andé, conducí in look-up: desk/es/lookup.js), 5 (search for phrases), 7 (maldito, first verb voy: phone dealing), 10 (a1-02 reading 2): not mine or need content.
- B1 (1) button after the second miss, B2 (one filter for tests): desk core.
- Readings p-elecciones-renidas and the other eight keep their future perfect (recorded): reading only, nothing to write.

## New lines needing voices
docs/panel/r3/fix-es-2-voices.txt (8 conversation lines, 1 lesson line).

Checks: split-data, build-es, grammar, search, lookup, packs, link-audio, gate es PASS; build-gaps and verb-gaps --check, es-units, es-scenes, es-grader, es-forms, es-tests, es-proof, desk-es, desk-es-extra, es-exercises, desk-practice, hoy, reading-day, arcade, round, check-models, validate-content all good. bump-cache juegos jd279f535.
