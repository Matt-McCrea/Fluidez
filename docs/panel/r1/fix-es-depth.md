# fix-es-depth, round 1 (method 7 and 8, Spanish B2 and C1)

## Fixed
- **Method 7.** All 90 B2 and C1 lessons that had no typed sentence (64 with two multiple choice items only, 26 that had since got a gap set) now have a practice set: 3 to 6 sentences to write (Your turn), 1 or 2 to rewrite, often 1 to correct, and 1 in your own words. 609 items, 90 personal tasks. Each main construction of the lesson is used at least once; every answer was read again with its other natural forms (2,971 accepted forms in all).
  Sources: tools/desk/src/es/practice/b2.txt, c1.txt. Builder: tools/desk/practice.js, two calls in build-es.js (after placeGaps, before the library shelves). The sets are added after the test is built, so the unit tests do not repeat them.
- **Method 8.** tools/desk/src/es/writing.txt decides the writing of every B2 and C1 unit.
  - 40 new unit tasks (all extra units, all C1 units, b2-02, b2-04, b2-11): English prompt, plan, length that fits, model, 5 to 7 checks that test the unit's own structures. C1: mediation (explain a text to a relative, report for a director who has not read it), synthesis of the unit's two texts, argument, register (two voices from the same facts, irony, formal submissions), reviews.
  - The short "o-" tasks (5 to 55 words, 60 of them) are out. c1-24, c1-25, c1-26 have a task each.
  - The 25 long essays of the old course stay, with brief and plan in English and Colombian words in the models (pesos, alcaldía, arriendo).
  - Story tasks of the main units: six became three or four, the ones that fit the unit; some moved one unit (an opinion letter to opinions, a complaint to formal writing), never earlier than the story allows. Texts and notes ask for 80 to 160 words (B2), 100 to 220 (C1).
- Gate: B2 and C1 units may have 1 to 6 writing tasks (was 3 to 6).
- New test tools/test-desk-practice.js: every answer and every accepted form passes the real grader and the proofreader; the sentence to correct or rewrite is not accepted as it stands; every model passes its checks and its length; an unrelated text does not pass any check; every B2 and C1 lesson has a typed set; every text named in a prompt is in the unit; no Spanish in prompts; no task under 80 words.

## Skipped
- Story tasks with 120 word messages: the models were not rewritten, only the lengths.
- B2 and C1 lessons that already had typed sentences: left as they are.

## Left over, for others
- desk/es/proof.js: "¿No crees que deberíamos...?" is flagged (After "No crees que" Spanish usually wants the subjunctive). A negative question that suggests something takes the indicative: skip the rule inside ¿ ?.
- tools/test-desk-es.js stops at desk/es/lang.js line 233 (K.cards of undefined), from a look-up edit in progress, not from this work; the seeded errors and false positives before that pass.
- rich matcher note: R items whose only change is an added subject pronoun cannot be checked (subjects are optional), so there are none.

## New lines needing voices
None. All new sentences are typed items and models; no recorded line changed.

Checks run: build-es, build-search es, build-packs es, gate es PASS (18 warnings, all old kinds), check-models 1717 checks 0 failed, test-desk-practice 0 failures; one lesson and one writing page seen on screen.
