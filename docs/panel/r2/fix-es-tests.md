# fix-es-tests, round 2 (method 2, 8d data, 9, last bullet of 7)

## Fixed
- **2, Spanish.** 660 test questions written for the tests alone, 97 units, six or more each (src/es/tests/a1.txt to c1.txt; read by tools/desk/es-tests.js, called from build-es.js after the practice sets). English cue, alternatives (16,316 accepted forms, all put through the grader and the proofreader; long patterns are split so that the grader's limit of 64 forms never cuts one). Compared with every line of every lesson (exact and near), with the translation lines and with each other.
  C1: 4 translations, a rewrite, a correction and a gap in a short text per unit.
- What a test may hold is now decided in one place (es-tests.js): own questions first; a question that a lesson asks is out; one whose answer stands in another is out; over the limit multiple choice goes first; under 18, or with fewer than 3 picks, the last pick of a lesson that has five or more is asked in the test instead of the lesson. No lesson sentences as filling any more. Tests hold 16 or more (gate: was 18).
  Typed (with corrections): A1 24 to 123, A2 21 to 108, B1 15 to 107, B2 47 to 152, C1 62 to 164. Same as in a lesson: A1 202, A2 181, B1 215, B2 198, C1 264 to 0. B1 level check pool has 71 picks (5) and 107 typed (0).
- 79 gaps stood in a lesson and its test (LT in gaps/*.txt): lesson only now, and LT is no longer allowed.
- **nl, ru, fr.** 180 test items rewritten (same structure, other sentence; new reasons where the old one no longer held; ru with stress and transliteration). Nl: 8 pairs that gave each other away.
- **Gate, six languages** (tools/desk/test-items.js): no sentence twice in one test; no question a lesson of the unit asks word for word. Single words, sounds and two-word phrases (Спасибо) may come back. Irish (30) and Arabic (6) still have repeats: a warning there, an error for es, nl, ru, fr.
- **8d, data.** Own C1 questions carry `from`: 'rewrite' (28), 'fix' (26), 'text' (26 gaps, kind gap).
- **9.** Almost. cut from reasons in the desk (the phone keeps it). Accepted: sabe a mango; Nunca he visto tanta gente en mi vida; superbonita; habitación, salón, cuarto; un genio; se suspendieron; Lo siento; muy bueno; ga Ligeadh abhaile é and ar a naoi; fr J'aime le café. Out: the imperative question, the parts of a talk, ¿de qué verbo viene fui? b1-04 gap says (poder, conditional). b1-10 model and the fr and ru gaps without English were already right when I came.
- **7, last bullet.** The 18 A1 and A2 lessons without own words, the 8 two-click ones among them: 4 or 5 typed sentences, 2 corrections, one task in your own words each (practice/a1.txt, a2.txt). test-desk-practice covers them.
- Tests: tools/test-es-tests.js (new), test-desk-practice, test-desk-es, test-es-exercises, test-desk-core pass; gates pass in all six.

## Skipped
- 9, "words that come back in no later unit": a count, no single fault.

## Needed elsewhere
1. desk/core/level.js: C1 should draw at least 8 of its items with item.from (rewrite and fix come with the typed, text with the gaps); its set title is "Say it in Spanish" although a rewrite may be in it.
2. desk/core/lesson.js or desk/es: the last bullet of 9 (a script that did not load): catch the grader's error and say "Part of the page did not load. Reload it." Not my files.
3. test-es-grader: 2 left, not mine: "el chef" (a word the noun list has as feminine) in gap-texts/b2.txt, and "la aspecto" (nt-cualidad-general-c1).
4. ga, ar: the repeats above. `node tools/desk/build.js ga` stops at inline.json b2-17-l2 (no item rothaí): someone's edit in progress; my two Irish alternatives are in the sources, not yet built.
5. A question of a new nw- lesson that repeats the lesson is left out of the test; each nw- lesson needs four that do not (the gate says so).

No new lines need voices.
