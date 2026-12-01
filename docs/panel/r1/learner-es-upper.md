# r1 learner-es-upper (Sam, B1, then Noor, C1)

Driven on screen only: desk/es, then juegos on the phone viewport. Sam: B1 unit 1 (lesson 1, story 1, reading 1, translation 2, conversation 1, writing 1, unit test opened but not marked), grammar pages, search, verbs lookup, 8 phone Verbos questions. Noor: C1 unit 4 (lesson 1, story 1, reading 1, writing 5, listening and back-translation opened), Extra practice, proofreader, phone Frases and Subjuntivo. Not checked: audio, practice rooms played through, unit test marking, what "I already know the lessons" does, B1 unit 2, other C1 units.

## Counts
BLOCK 0, MAJOR 5, MINOR 6.

## MAJOR
1. Valid answers refused in typed exercises (Sam and Noor). Checker is a word-by-word compare with a "word N" hint, so natural alternatives are marked "Not quite" with misleading hints.
   - B1 u1 translation 2 "I bet Vale isn't leaving": "Apuesto a que Vale no se va." refused ("One word too many"), though apostar is the literal verb. Diff shown is garbled ("Apuesto a Seguro que").
   - Same page "I bet there's a debate today": "Seguro que hoy hay un debate." refused ("one word too many").
   - Same page "I bet I got something wrong": "Seguro que me equivoqué en algo." refused ("Check word 5"); the diff shows "en con algo".
   - B1 u1 lesson 1 "I don't think that's so serious": "No me parece que sea tan grave." refused as "a word is missing" (eso).
   - B1 u1 lesson 1 "We think it's better to meet tomorrow": "Pensamos que es mejor que nos veamos mañana." refused ("fifth word, another word fits better"), though it is correct.
   - C1 u4 lesson 1 "Yes, as punctual as ever": "Sí, tan puntual como siempre." refused. "gesture" rendered "lindo detalle" (very Colombian) refused. "nadie de la junta" and "una semana después de su inauguración" refused.
   A "Mine means the same" button rescues it, but a C1 learner will lose trust fast. Fix: accept a small list of alternates per item (apuesto a que, tan ... como, detalle for gesto, de/en), and say "another wording may also be right, compare" instead of pointing at a "wrong" word when the diff is large.
2. Verbs look-up says "any form" but fails on compound forms. "he dicho", "hubieran dicho", "habría hablado", "estoy comiendo" give "No verb found" (dijeron, hubieras, fui work). Exactly what Sam types when in doubt. Fix: strip a leading haber or estar form (and clitics like se me) and look up the last word.
3. Proofreader misses most real C1 errors. In a 97-word letter with planted errors it flagged only "me gusta las" and "no creo que es". Missed: "dudo que el presupuesto alcanza", "Si tendría más tiempo", "la problema", "estoy de acuerdo de ti", "ayer he ido" (wrong for Colombia). It does say it misses many, but "dudo que + indicative", "si + conditional" and "la problema" are the stock errors a C1 writer wants caught. Fix: add rules for dudo/niego que + indicative, si + condicional, article-noun gender for -ma nouns, estar de acuerdo + de.
4. Phone Frases ignores level. Level set to C1, Frases still opens with "Hi, how's it going?" and "Good morning" (A1) for 6 straight questions; Subjuntivo mixes A1/A2 ("Si hace sol, saldremos") with C1 items. Home says level sets where rounds start. A C1 learner will think the app is for beginners. Fix: Frases drawn from the player's band (and next), or a skip-ahead in the first round; mix games should weight to the set level.
5. Finding where to start has no real route for Sam. Home asks for a level, then B1 unit 1 is "next"; only "I already know the lessons in this unit" and a 14-unit chain of tests. The hint "try the test of the last unit of a level" is on the page, but nothing leads to it from the B1 card. Fix: on each level card add "Not sure? Take the B1 test" linking to b1-14 test; show the result as "start at unit N".

## MINOR
- B1 u1 reading "Las elecciones más reñidas" uses habrán votado, habrían generado, "sea cual sea" in unit 1 of B1. Glossed, but it is two levels above the unit.
- Unit test hints mix languages and jargon: "(as, eventual profession)", "(una persona)", "(futuro de probabilidad)". Pick English hints in plain words.
- Unit test "Estoy de acuerdo ___ Ana. (una persona)": hint is what makes it solvable; "___ no funciona el teléfono" (a lo mejor / es posible que / puede que) is a trick item.
- C1 "In your own words" checklist wants one of -ísimo, como siempre, cómo no, three dots. My "¡Vivan las personas inteligentes!", which the lesson itself teaches, did not count ("Still to cover"). Add the lesson's other markers.
- C1 u4 lesson 1 Words list saves "el tono" and "la ironía" at C1 (trivial); room for real vocabulary (nimiedad is good).
- B1 story 1 opens mid-saga with unexplained people (Rosa, doña Gloria) for a learner who starts at B1; no "so far" recap. Phone: Verbos "Todo este tiempo ... esperar": hemos or habíamos both plausible.

## Works well, do not break
- Grammar pages (por/para, preterite or imperfect, se, if-sentences): short, correct, Colombian notes, examples with translations. Best part of the app.
- Global search (⌘K) is very good: "llevo dos años", "se me cayó", "ojalá", "hace tiempo que" land on the right grammar page, lesson and verb.
- "Mine means the same" and "Show answers" in every exercise; "Compare with one good version".
- Conversation scenes catch an empty or off reply and tell you the missing form ("after es importante que, the verb changes").
- Writing: word count, checklist, model text, then a dated rewrite reminder in My work. Proofreader is honest about its limits.
- C1 lessons: ironía, imperfecto de cortesía, citas encubiertas, atenuación are real C1 content, with Colombian forms (bobadita). The C1 story (La caja de lata) is genuinely good fiction, with a joke that carries across the unit.
- Mix-ups room (about 50 contrasts such as me suena vs me acuerdo, sigo yendo vs dejé de ir) is rich and precise. It has no level labels or grouping by level, so Sam cannot pick his own.
- Phone Verbos: short explanations after each answer, English line, "ver en inglés"; bands mix so a B1 player is not stuck.
- Phone UI is Spanish with a few English leftovers ("Set where you are on the course").

Delighted: search, grammar pages, the story. Lost: where to start (Sam), the "Not quite" hints that were wrong. Bored: C1 phone Frases.
