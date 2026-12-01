# Round 2, memory scientist

How: the real code in node for 120 days (shared/hoy.js, srs.js, ga-items.js and js/gameitems.js with real rounds through round.js, desk core.js, lesson.js and review.js, shared/abc.js), in Irish and Spanish. One store, so desk ticks reach the phone as they do in one browser.
Each day, unless said: one step of the course (about 3 lessons in 4 days), ten review questions on the desk, two Today rounds, one round each of Words, a grammar game and the mix.
Learners: always right; 80%; 50%; binge (seven days' work on each Sunday); gap (three weeks on, three off); and one who forgets by the standard FSRS curve (binge and gap also use it).
"R" is the mean chance, by that curve, of still knowing a thing on day 120. One seeded run where not said otherwise; differences under 0.01 mean nothing. Scripts: scratch folder `panel/memory2` (sim.js, today.js, sweep.js, sweep2.js, abc.js).

## Answers
- Retention: good for words (0.97 on words met). Weak for Today questions (0.64 to 0.74, against 0.88 when the queue is kept up with) and for desk mistakes (0.55).
- Load: Words, desk review and letters are bearable for everyone except the 50% learner on the desk. Today is not bearable at the pace the desk invites (finding 1).
- After a three week gap: words return 47 to 69 due, the game deals only those until they are done, then new ones, which is right. Desk review after a gap: 85 questions at most in one day, then back to 20 to 40. Today: no jump from the gap itself, because it was already full.
- Too often or never: no word more than 38 times in 120 days (50% learner; 35 at 80%, about 20 for the forgetting one), no Today question more than 13. Never: questions of lessons on the desk for a learner who makes no mistakes (finding 2).
- Desk review: well mixed (mistakes and lessons, kinds, units), finite (16 to 45 questions a day if you go on until it is empty), each question two or three times at most. Right.
- Known: honest. Words the board calls known on day 120 really are, 0.97 or 0.98 by the curve; 0.94 for the gap learner fifteen days into a gap, 0.93 for the 50% learner. Not honest for Today choices (finding 1, part ii).

## Findings

**1. MAJOR. Today, all six apps (`shared/hoy.js`): at a normal pace the queue only grows, and it makes late answers count for too little. The round 1 fix moved the fault from "never asked" to "asked once".**
On day 120, two rounds a day (20 questions), Irish / Spanish: always right 741 / 1058 waiting; 80% right 957 / 1211; forgetting learner 973 / 1243; 50% 1069 / 1288. Finished: 8% / 6% at 80%. Never asked 0 to 4%, 17% for the Spanish 50% learner (so `tools/test-memory.js` passes), but at one lesson a day 55 to 60% are asked exactly once. The second asking, due after one day, comes after 32 days (median) for the always right learner, and for the forgetting one the latest tenth after 67.
What keeps up: three lessons a week and four rounds a day, or one lesson a day and five to six rounds. Two rounds at three lessons a week hold only for the always right learner (80%: 321 / 278 waiting).
Cause: a question needs at least four askings a lesson of 12 makes 48, and a right answer after 30 days on the 1 day step still earns only the next step (4 days), so late answers do not shorten the queue.
Change A (`record`, the branch that moves a step), two parts together:
(i) credit the wait that happened: before `r.st = Math.min(3, r.st + 1)` put `if (gap != null) while (r.st < 3 && gap >= STEPS[r.st + 1]) r.st++;` and, if `r.st >= 3 && typed && gap >= STEPS[3]` then, `r.fin = td`. Nothing changes for a learner who is on time.
(ii) `how.choose ? r.st >= 1` becomes `how.choose ? r.st >= 2` (a choice: three right days, 1 and 4 apart, not two). Today a choice ends after two taps a day apart; by the curve R of such finished choices on day 120 is 0.70 to 0.87, of typed ones 0.93 to 0.97.
Means of three seeds, Today alone. Waiting on day 120, finished, R of every question met:

| run | now | with A |
|---|---|---|
| ga, 7 lessons a week, 4 rounds, forgetting | 745, 40%, 0.866 | 201, 81%, 0.896 |
| ga, 7/wk, 4 rounds, 80% | 903, 29%, 0.855 | 206, 74%, 0.893 |
| ga, 7/wk, 4 rounds, always right | 283, 70%, 0.904 | 42, 83%, 0.907 |
| ga, 7/wk, 4 rounds, 50% | 1324, 3%, 0.692 | 940, 30%, 0.714 |
| ga, 3/wk, 2 rounds, forgetting | 173, 62%, 0.895 | 40, 81%, 0.902 |
| ga, 3/wk, 2 rounds, 80% | 315, 38%, 0.884 | 92, 74%, 0.904 |
| ga, 3/wk, 2 rounds, 50% | 550, 5%, 0.726 | 345, 38%, 0.761 |
| ga, gap, 3/wk, 2 rounds | 99, 50%, 0.854 | 14, 62%, 0.866 |
| ga, binge, 3/wk, 7 rounds on Sunday | 510, 4%, 0.714 | 370, 28%, 0.736 |
| es, 7/wk, 4 rounds, forgetting | 587, 49%, 0.884 | 154, 77%, 0.904 |
| es, 7/wk, 4 rounds, 80% | 777, 34%, 0.870 | 158, 77%, 0.895 |
| es, 3/wk, 2 rounds, 80% | 283, 44%, 0.887 | 87, 74%, 0.903 |
| ru (36 lessons, then nothing new), 3/wk, 2 rounds, 80% | 14, 77%, 0.926 | 0, 98%, 0.894 |

The last row is the price: where the queue was clear anyway, a question ends with less practice (R lower by 0.014 for the forgetting learner, 0.032 at 80%). Every row where the course is still going on gains. Part (i) alone gives as much shortening but loses R for the always right learner (0.904 to 0.889); with (ii) it does not. A softer (i) that moves steps but never finishes leaves 344 to 577 waiting instead of 200: not enough.
Tried and not worth it: steps 2 and 10 (fewer waiting, R 0.855 against 0.895 at 3/wk), newest due first (R worse everywhere, 0.52 to 0.83), overdue against its own interval first (second asking sooner, more left waiting), fewer new questions when much is due (38 to 48% never asked), 8 questions a lesson (each better kept, but fewer things known in all: 736 against 867 of the pack at two rounds a day).
Change B: A does not empty the queue of someone who does a lesson a day and two rounds; nothing can at 20 questions. So do not show it as a debt. On the card and on Today: above 30, say "Questions to go over" without the number (`due1`, `dueN`, `fresh` and the line in `home`). The end of the round already says "Next ten". The text now is count + " questions to go over", so 957 after four months. (Text read in hoy.js, number from the run, not a photo.)
Add to the test: one lesson a day and four rounds, 80%: finished over 60%, median second asking within ten days.

**2. MAJOR. Desk, all six: a learner who makes no mistakes never gets a review. Half fixed (round 1, finding 5).**
Seen, desk/ga at 8140: A1 1.1 to 1.3 finished two days before, no mistakes: Home has no link to `#/review`; opened by hand it holds ten good questions. `goOver` (home.js) shows its button only when `mistakes().length`. Run: always right, shown on 0 of 120 days, 0 lesson questions asked. The spaced questions of 1, 7 and 30 days exist and cannot be reached.
Change: show the button also when a lesson finished a day or more ago still has due questions: "Go over earlier lessons" when there are no mistakes, the present words with a number when there are. (`D.review.lessons().length` with `due` is enough; the chapter need not be loaded: let the page say "Nothing to go over now".)
Evidence, ten a day, always right: R of the lesson questions 0.506 to 0.595 (Irish), 0.496 to 0.624 (Spanish). 80% and forgetting learners: no change (they see it already), queue never over 23.
Tried and not worth it: six mistakes and four lesson questions always (80% Irish: mistakes waiting 22 to 236); a mistake has to be right on two days (kept 0.55 to 0.83, but waiting 22 to 286 in Irish; R of all 0.526 to 0.541); newest mistake first (50% learner: R 0.479 to 0.423). Leave oldest first and once.

**3. MAJOR. Games, all six `srs.js`: the same late credit is missing. Sentences are still late: round 1, finding 9, half fixed.**
Run, 80%, Irish: 583 of 635 sentences due, 347 of them more than 14 days; forgetting 653 of 705, 421; gap 413 of 418, 391 (the fix log's 1 to 55 is 60 days of five rounds a day). A word at 2 days answered right after a three week gap comes back after 4 days.
Change in `place()` (each srs.js, and the box branch of js/srs.js): after `it.box = Math.min(it.box + 1, INTERVALS.length - 1)`: `if (it.reps > 1 && it.last != null) while (it.box < INTERVALS.length - 1 && INTERVALS[it.box + 1] <= td - it.last) it.box++;` (the call comes after `it.reps++`, before `it.last = td`). Learnt rules are untouched; box 9 still needs 180 days waited.

| run | sentences due / over 14 days now | with it | R of sentences | words due now | with it |
|---|---|---|---|---|---|
| ga 80% | 583 / 347 | 409 / 202 | 0.84 to 0.86 | 43 | 25 |
| ga forgetting | 653 / 421 | 511 / 323 | 0.79 to 0.81 | 21 | 22 |
| ga gap | 413 / 391 | 321 / 298 | 0.71 to 0.70 | 59 | 49 |
| es 80% | 158 / 23 | 122 / 19 | 0.94 to 0.93 | 77 | 45 |
| es forgetting | 122 / 42 | 56 / 5 | 0.92 to 0.96 | 15 | 16 |
| es gap | 123 / 81 | 105 / 58 | 0.87 to 0.88 | 58 | 56 |

Words kept stay at 0.97, and a little more new is met (es 80%: 167 to 170). This does not empty the sentences. They stay late because every miss adds a sentence never asked (`followUp`) and questions 4 and 8 add two more: preferring a due sentence of that topic when there is one takes Lenition from 298 due to 26 and from 156 late to 0, but the learner meets 351 sentences instead of 635. I do not recommend that: a new sentence tests the rule better, and the late count is never shown.
Cost of a miss: 2 boxes instead of 3 changed nothing but for the 80% learner's words due (ga 43 to 27, es 77 to 54), less than late credit. Leave 3.

**4. MINOR. Desk: the list of mistakes drops the oldest at 400 while the review asks the oldest first.** 50% learner: 307 waiting, 844 (Irish) and 21 (Spanish) dropped without a word, always the one that was next. Others: 0 lost, binge 21. Change: when full, drop the newest that is `fixed` first, then the oldest; or drop nothing that is not `fixed` under 800 entries. Not simulated beyond the counts: it only says who loses what.

**Alphabet games (ru, ar): leave them.** 120 days, three rounds a day: path walked by day 6 to 10, always right knows every letter by day 7 or 8; 95% by day 7 or 10, 90% by 36 and 69; 33 and 31 letters all asked, none forgotten. 80% (never better): 25 to 30 known at any time, never all at once, because one miss takes a known letter back to nothing. I tried two rights kept on a miss of a known letter: no difference at 80% with three rounds, so do not change it. A letter that is at 80% after 120 days is not known. The letters test opens the games for such a learner.

## Round 1 findings, now
1 fixed, 2 fixed, 4 fixed, 6 fixed, 7 fixed, 8 fixed, 10 fixed, 11 fixed, 12 fixed (known is honest, above). 3 half fixed (finding 1), 5 half fixed (finding 2), 9 half fixed (finding 3). Nothing made worse that I could find; leeches do come back, migration spreads the old lessons.

## Works well, keep
Due before new in Words, so a gap never piles up; a miss due tomorrow, three boxes; firm needs a second day; misses back once in the round; oldest mistake first and ten at a time; five older questions in a test (145 asked in 30 tests, never more than five); the desk review mixes kinds, units and ages; hand-over of Today words to Words.

## Order
1A with 3 (one idea, about ten lines in seven files), 2, 1B, 4.

## Not checked
Contrarreloj, conversations and listening; fr, nl, ru, ar games in node for 120 days (ru ran in Today only); sync. The phone was seen on first open only (gaeilge takes in 27 desk lessons of the same browser: 27 in its store, right); a Today round on screen was queued behind other browsers and not seen.

Note: other fixers changed course data and gaeilge/js/ga-items.js in the repo from 20:10, while my runs were going. All main runs were made before that; hoy.js, srs.js, round.js, review.js and core.js did not change. The Today tables of 20:15 to 20:35 read packs.js, which may differ by a few questions.
