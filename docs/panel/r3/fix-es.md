# fix-es, round 3 (ling-es)

## Fixed
- **B1, the cause.** tools/desk/es-forms.js: rules for an answer written out in full (mood after triggers, tense after a wish, subject and verb, predicate adjective, pronoun of a fronted noun, pronoun twice, tener que / hay que / haber / modal without its infinitive or participle, tú with usted, missing or extra de and que, comparisons, the same small word twice). About 100,000 forms from alts.json, tests, practice, units, gaps, gap-texts, new and voice went through them; the first run found the report's faults and six of their kind (b1 76, c1 76, b2 17, c1-20 "se tiene que ponerse", a2 89, "se debe lavarse").
  Read by eye: every bracketed answer of tests (553 with two choices or more) and practice (294), every gap and gap text with more than one answer, and by two readers all 2,256 patterns of alts and voice that have more than 12 forms or that the checker cannot judge. 103 lines of tests changed, 17 of practice, 53 patterns of alts and voice split (list: Aquí está sus vueltas, un/una, tú and usted in one line, "las hizo ... quienquiera que diseñó"); gaps: "conque que", "De todas modos", "el compañero de que".
  Found on the way: a pipe in round brackets, (su|la), is no choice (3 places).
- **B2, B3.** build-gaps.js decides what has two right answers and shows the English (dice que; prefiero / que se quede; busco un ... que; ¿hay alguien que; si fuera / si hubiera sido); src/gaps/patch.json for single rows (39, the report's and 20 siblings after reading all 1,600 rows of the five banks). fui / he ido and comiste / has comido both right. Reasons: porpara and "lands straight on" made from the sentence. Verb gaps: ten sentences now say that they are past (or which Sunday); about 780 rows have a new reason, so that every quoted word stands in its sentence and is Spanish ("Desde hace diez años": it is still going on, so the present).
- **B4** and all of **M1 to M6**. M1 siblings: practice, gaps c1 464, talk c1 345, b2 169; "me parece terrible" also in the lessons b1-02, b2-01, b1-12 (not recorded); b2-12 and c1-25 teach se me facilita with the Spain label; a1-06 check; b1-07 pensionarse throughout. M5 mil gracias in the grader (lang.js), and a hint shows the learner's word, not "1000".
- **MINOR** all but below. Phone gaps and verb gaps: British spelling at build (mum, neighbour, football).
- Conversations and tasks: cow in the brief of c1-26; a1-03 b and a1-16 b are about a real trip and a real colleague.

## Tests
tools/test-es-forms.js (new): the rules over 90,600 built forms, 19 sentences that were accepted, Spain's words in talk, gap texts, conversations and first answers, reasons that quote their own sentence, gaps that need the English. `list` prints patterns with two choices of gender or number for a reader.

## Skipped
- "un agujero en el estómago", voice/c1-08 435: it is the key that finds the old question, never shown.
- tests/b1 111, c1 90 "me encantaría que vengas": said all over Latin America.
- a1 66 "diccionario español": the task is a new one.
- American English in the rest of the phone data (words, phrases, sentence bank): not part of these banks' build; needs one list for all.
- el desván stays in b2-11 (labelled, recorded); "La parte teórica le salió fatal" is general Spanish.

## Left over
- app/content/story/ch212.json and ch160 (old import source) keep the old options; data/story is what is served.
- Not covered by any rule: choices that are right Spanish but mean something else. The readers looked for it; small patterns (12 forms or fewer, one choice) were only machine checked.

## New lines needing voices
None (audio-list.js: no line without a recording; the changed ones are text, B1 lessons and B2 or C1 pages, which have no sound).

Checks: split-data, build-es, grammar, search, lookup, packs, link-audio, gate es PASS; es-forms, es-tests, es-grader, es-proof, es-scenes, es-units, es-exercises, desk-es, desk-es-extra, desk-practice, check-models, contrasts, scenes, natural, hoy, reading-day, arcade, round, validate-content, both --check all good. bump-cache juegos jb38848c6.
