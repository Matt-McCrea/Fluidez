# Round 4 fix: unit ends, test options, Arabic correction lines (desk/core)

## Fixed
- learn 2, ticks the test has disproved. Cause: the unit end took out the lines of the three worst lessons only, and compared them with the unit's own can do list, whose wording never matches a lesson's (fr a1-05 "tell the time and the days of the week" against "tell the time, name the days and count to a hundred"), so nothing was taken out.
  Now a checked test keeps every question of the unit not right (wrong, empty or kept) by its ref, `prog.miss[unit]` (core.js `D.setMiss`, `D.missOf`; lesson.js `missMap`). `D.errorClear` takes a question out when it is answered right later (review, earlier questions in a lesson or test, the test again).
  Unit end (home.js `canBox`, `stillMissing`): nothing missing, the unit's list ticked under "What you can do now". Something missing: "What this unit teaches", one line per lesson, ticked, or a circle and "to look at again". "To look at again" lists every lesson still missing (not three), with "2 of 4 test questions to put right", and says the tick comes when they are right. The level end uses the same rule for each unit.
  Seen on screen at 8141: fr a1-05, l3 wrong 3 of 4: l3 unticked, the rest ticked; one put right, 2 of 4; all put right, unit list ticked. es c1-02, Answering requests 2 of 4 and Duties 1 of 4: both unticked, four ticked; then all ticked. A test checked before this change: the three lessons it named stay unticked until the test is taken again.
- ui 3, right option in tests and level checks: a choice gets a `rightOpt` (lesson.js); a test or level check marks the right option green with ✓ after a wrong answer, an empty one, and on reload. The "Answer:" line stays. Seen: es b1-01 test (empty: "Yes, there's proof ✓"), es B1 level check ("Your boss ✗", "Several people ✓"), ar a1-05 test.
- ui 4, Arabic correction lines: desk.css puts the corrected line of a right-to-left gap row in the row's own 560 px block, and its Latin right-aligned under it, in gaps and typed lines alike. Seen on ar a1-05 test: gap row, fix line and "yarjiʿu" end on one edge; typed lines the same on the box's edge. The English reason stays on the left.

## Test
- tools/test-desk-core.js: a test question put right later leaves `prog.miss`.

## Left over
- An empty test answer is not among the mistakes, so it comes back only at a week (questions of a lesson) or when the test is taken again; until then its lesson keeps no tick.
- Misses in "From earlier units" of a test do not take the tick off the earlier unit.
- The 560 px of the rtl row is set in desk/ar/theme.css; desk.css repeats the number.

## New lines needing voices
None.
