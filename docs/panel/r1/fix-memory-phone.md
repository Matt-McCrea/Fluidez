# Round 1, fix: memory on the phone (findings 1 to 4 and 7 to 12 of memory.md)

All ten claims checked in the code; all true. Tests: `tools/test-memory.js` (new; six apps, about a minute), `tools/test-hoy.js`, `tools/test-abc.js`, one line of `tools/test-arcade.js`.

## Fixed
- **1** `js/srs.js` (Juegos, no bundle) and the five other `srs.js`: a second right on one day, or a right before half the interval, leaves box and due alone. FSRS branch (clasico) untouched.
- **2** Every answer is graded in the six `gameround.js`. Miss: box - 3, due tomorrow; more misses the same day cost nothing more; timeout = unsure, no lapse. Leech rule (3 days) kept. "Eso también vale" now takes the lapse back (`SRS.restore`).
- Found on the way: in Juegos the schema migration ran at every load and pushed every due leech on again (marker '4L' now); rule (b) read a stale FSRS date after Juegos reviews; learnt verb sentences were still dealt (`bankItem`).
- **3, 7, 8 (Today)** `shared/hoy.js`: every question has its own record `{st, due, last, m, lm, fin}`. 1, 4, 12 days, then typed right = finished; also typed right at first sight, right after 180 days, a choice right on two days. Miss: once more at the end of the round, due tomorrow, one step back. Round: misses, due, then 4 new (6 or 7 when many wait), from the oldest and the newest lesson in turn. "Next ten" while anything waits; finished questions never asked. Choices never typed.
- Migration: old lesson records keep `start`; old items `{tap, tr, miss}` become steps, finished stays finished, due days spread over ten days; questions a closed lesson never asked come back as new. Read on every load, so an old backup imported later works. Tested, stable on a second load.
- **4 (phone side)** A new place takes in all lessons since the last place (up to 40; a longer jump is a change of place), the first place the earlier lessons of its unit, the desk in the same browser every lesson ticked (first time: last 30 days). Left out: lessons with `prog.knew[key]`, and old ticks of one unit made within 1.5 seconds of each other ("I already know").
- **8 (games)** Calm rounds: a missed word or phrase returns four questions later, tapped where it has options, outside count and score; what is left over comes at the end. A missed sentence is followed two questions later by another of its topic. Not in conversations (own dealer), not against the clock.
- **9** `slotItem` in the six item files: questions 3, 6, 9 most overdue (all but 4 when over 20 overdue); 4 and 8 a fresh sentence of the weakest topic of 14 days; revisit deck at 5 and 10, tapped then typed. The mix: 3, 6, 9 due, 8 weak, 10 revisit, so words keep their share.
- **10** Packs: tails of nouns stripped, first form of "стол, на столе́", pairs "un voisin / une voisine" accepted either way, words that are in no phone list first (8 of 12), question `i` and lesson `w` = app word ids. Answering a word in Today enrols it for tomorrow; saved desk words too; words of lessons reached come before other new words, latest lesson first, whatever their band.
- **11** `shared/abc.js`: a letter needs rights on two days (`e.d`, `e.ld`); letters only waiting for the day are dealt last. Old known letters stay known.
- **12** `firmCard` in coverage counts: right on a second day (`r1`, `r2`) or learnt. Old records count as they did. Tap or type still by `knownCard`.

## Numbers (tests, 80% right, 60 days)
Never asked at one lesson and two rounds a day: es 1.8%, ga 1.9%, fr nl ru ar 0%; three lessons and as many rounds as wait: 0%. Every miss asked the next day. All questions end. Sentences over 14 days late after 60 days: 1 to 55 (the report counted 366 to 425 overdue at all, so not the same measure).
Choices dropped because they ask for English: es 2490 of 3903 (before the cap), ga 116, ar 82, ru 21, nl 19, fr 14.

## Different from the report, on purpose
- 10(a) "lim.word 12" with a cap of 12 would leave no sentences; words already in the games take the rest of the places instead of the first.
- New slots grow from 4 to 6 or 7 when many wait: with 4, a third was never asked at one lesson a day.
- Stored boxes blown up by earlier one-sitting play are not cut back: no record tells them from real ones.

## Left for others
- Desk, 4: Phone page line, exactly "The code covers every lesson since your last code." `D.done` from the "I already know the lessons in this unit" button must set `prog.knew[ch + '/lesson/' + id] = 1` (keep `prog.done` a number) and not move `prog.lastLesson`; `mergeKey` in home.js should union `knew`; un-ticking should delete it.
- Desk, 10: "Practise on your phone" beside saved words may say that saved words come up in the phone's Words game (same browser only).
- docs/alphabet-games.md: "known" now also needs two days.
- Packs still thin: three Spanish lessons with 1 to 3 questions (gr-nombres-propios-b1, gr-genero-especial-b1, gr-numero-sustantivos-b1), because their choices ask for English.

## New lines needing voices
None.
