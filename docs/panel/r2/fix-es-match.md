# fix-es-match, round 2 (learner-es 2, 3, B2, B3, M1, M2, M4, M5 for A1 to B1, M6)

## Fixed
- **Every unit A1 to B1 is one piece (M1, M5).** New source tools/desk/src/es/units/a1.txt, a2.txt, b1.txt (format at the head of a1.txt; read by tools/desk/es-units.js, called by build-es.js): for each of the 48 units its conversations, writing tasks and pages of sentences, plus the pattern (`main:`) of what the unit is about. This file is the table asked for.
  - Conversations: all 126 served ones placed by what their lines need. 101 moved (weekend talk to a1-05 and a2-01, childhood to a2-02, clothes and bank to a2-08, condolences and health to a2-09, quiero que to a2-12, feelings to b1-06, si tuviera to b1-05, causes to b1-11). Five that stood in the data but were never shown now open a1-01, a1-02, a1-06 (two) and b1-09; three new ones for a1-03, a1-11, a1-14 (src/es/scenes/a1.txt). 13 prompts and models no longer need a later form. None: a1-16, a1-17, a2-16, b1-15 (extra units).
  - Writing: 134 tasks moved to the unit that teaches their checklist, 87 of 267 left out, 53 new (prompt, model, checks) for units that had none on their own subject.
  - Sentences: all pages written anew: 89 pages of seven, 623 lines with their other right answers, from seven structures of the unit. No word pair stands in more than two lines of a page; no line comes twice in the course.
  - Dictation: only lines of the unit's stories with forms taught by then.
  - Recordings: link-audio.js now follows conversation lines.
- **Conversations ask for tense, mood and person (M2).** tools/es-scenes/forms.js works out from the models and the right replies of a turn which forms of its verbs are right; check `verbOk` in desk/es/lang.js. "Muy bien pero trabajo mucho" => Still needed: trabajar in the preterite, for I. After quiero que, me molesta que, no...: only the subjunctive. The core shows "A good version" under every reply and models after two misses; carry on stays. Test: models with the verb in the wrong form, refused: present for past 340 of 350, indicative for subjunctive 141 of 154; all 21,170 right replies pass.
- **B2, B3.** a1-01 cue "(you're holding it)", ¿Esto qué es? too. Les / los invitamos (and saludar, felicitar, ayudar, atender, esperar to usted) count the same; the c1-05 checklist takes les.
- **M4.** Every typed line of A1 compared with all words met by then: 29 rewritten with known words (a1-01, 03, 04, 06, 07, 09, 10, 11, 13); the preterite line and picks of a1-03 are gone.
- **C1 words.** 84 words of C1 lists that A1 to B1 already teach with the same meaning, or everyday words of grammar lessons (cuando, esto, el examen, la ironía, el tono), are cut at build (trimC1). 3 or more stay in each list.
- **M6 proofreader.** About 120 new rules (desk/es/proof.js, RULES and stock()): all errors of both reports, si + would or future, cuando + future, every subjunctive trigger with a subject between, -ma nouns, gente, habían, a/ha, participles after ser, verb + preposition, ser/estar place and state, subject and verb number, regular endings on irregular verbs (hací, poderán), y/e, o/u, calques. More common nouns known.
  Honest figure: three sets of 60 mistakes written by someone who had not seen the rules. On first sight: set 1 17 of 60 (8 of its lines are no mistake), set 2 22 of 60 after the rules of the reports, set 3 **32 of 60 (53%)**, when the rules were nearly done; the proofreader of this morning: 8, 8, 11. After rules learned from them: 40, 46, 44 (no longer blind). False alarms on 49,720 course lines: 0 new, and the 27 old spelling and gender ones are gone (pagare, considerare and one ¿ stay). tools/es/proof-seeded.txt, tools/test-es-proof.js.
  Not caught, on purpose: what needs the context (por/para, estaba/estuvo), order of adjectives, muy rápida as an adverb.
- "Yo que tú no lo haría", morral, botado, potrero are no longer flagged.
- practice/c1.txt accepted "y inmediatamente", "mucha gente piensan", "la pintura fue valorado": gone.
- tools/test-es-scenes.js was behind desk/core/pages.js (coverage is now covers): repaired.

## Tests
tools/test-es-units.js (new: nothing too early in conversations, writing, sentences, dictation; every answer accepted, no proofreader flag; own structure in at least two places and always in writing and sentences), tools/test-es-proof.js (new), test-es-scenes, test-es-grader.

## Skipped
- A wrong tense of a verb that no model has passes (the content check alone).
- B1 of the report ("Yours may be right too", the button): desk/core/lesson.js, others are on it.
- Conversations for the four extra units above.

## Needed elsewhere
1. data/passages.js: "un horno nuevo y ingredientes" => e ingredientes (line 6581); "Hizo buen tiempo y hizo sol" => e hizo sol (14478). Recorded.
2. B2 and C1 pages of sentences still come from the phone bank (c1-05 "With nothing further to add" seven times): write them like src/es/units.
3. Progress of a moved step stands under its old unit (a done conversation of a1-03 shows as not done in a1-05).
4. c1-05 model letter: empaque, "Quedamos atentos" (B3, second half) is lesson text.
5. Phone packs and bump-cache: run again (data/scenes changed).
6. test-desk-lookup: 10 failures, all ru and ar, not from here.

## Voices
docs/panel/r2/fix-es-match-voices.txt: 45 conversation lines and 29 A1 exercise lines. Writing and sentences need none.

Checks: build-es, grammar, search, lookup, link-audio, gate es PASS (4 warnings: two writing tasks in the extra units), es-units, es-proof, es-scenes, scenes, desk-es (78 of 78), desk-es-extra, desk-practice, es-exercises, es-grader, es-tests, hoy, reading-day, check-models es: all good.
