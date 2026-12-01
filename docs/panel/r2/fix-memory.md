# Round 2 fixes: memory

How: frozen copy of code and data, the reviewer's sim.js and today.js (scratch `panel/memfix`), seeds 1 to 3, before and after. R is the chance by the curve of still knowing a thing on day 120.

## Fixed
1. **Today (`shared/hoy.js`), finding 1.** A choice ends on its third right day. Late credit as proposed, but only while more than 60 questions are due (`LONG`). Ungated (the proposal) it lost recall where the queue was clear anyway: ru, forgetting learner, R 0.890 to 0.876; gated 0.894. Waiting and R, before / proposal / gated:

| run | before | proposal | gated (in) |
|---|---|---|---|
| ga 7 a week, 4 rounds, forgetting | 745, 0.866 | 201, 0.896 | 199, 0.897 |
| ga 7/4, 80% | 903, 0.855 | 206, 0.893 | 200, 0.894 |
| ga 7/4, 50% | 1324, 0.692 | 940, 0.714 | 937, 0.717 |
| ga 3/2, forgetting | 173, 0.895 | 40, 0.902 | 66, 0.910 |
| ga 3/2, 80% | 315, 0.884 | 92, 0.904 | 90, 0.909 |
| ga 3/2, always right | 7, 0.884 | 20, 0.897 | 20, 0.897 |
| ga 7/2, always right | 1235, 0.730 | 688, 0.767 | 688, 0.767 |
| es 7/4, 80% | 777, 0.870 | 158, 0.895 | 178, 0.893 |
| es 3/2, forgetting | 127, 0.892 | 45, 0.899 | 60, 0.910 |
| es 3/2, 80% | 283, 0.887 | 87, 0.903 | 90, 0.907 |
| ga gap 3/2 | 99, 0.854 | 14, 0.866 | 45, 0.871 |
| ga binge | 510, 0.714 | 370, 0.736 | 369, 0.740 |
| ru 3/2, forgetting | 0, 0.890 | 0, 0.876 | 0, 0.894 |
| ru 3/2, 80% | 14, 0.926 | 0, 0.894 | 0, 0.902 (asked a day 19.4 to 16.9) |

   All 32 rows gain or stay, but the last: there it still costs 0.024 of recall (after the end of a course of 36 lessons; the proposal cost 0.032). Also tried: gates of 20, 40, 80, 100 and 150 due, finishing only at a higher gate, steps without finishing (577 waiting), choice alone (no shortening), 24 days for finishing: none better over all rows.
2. **The card and Today**: above 30, "Questions to go over", no number. Desk Home the same (a 50% learner saw "Go over 391").
3. **Six `srs.js`, finding 3**: late credit as proposed. Sentences due (over 14 days late), means of three seeds: ga 80% 595 (365) to 443 (232), R 0.823 to 0.847; ga forgetting 646 (414) to 512 (329), 0.780 to 0.803; ga gap 393 (370) to 309 (278), 0.717 to 0.713 (noise); es 80% 170 to 124, 0.920 both; es forgetting 144 to 108, 0.907 to 0.923; es gap 128 to 97, 0.870 to 0.895. Words due ga 80% 49 to 33, es 80% 85 to 48, R 0.967 to 0.970 and 0.960 to 0.970. Other words unchanged. In js/srs.js it is the branch without FSRS.
4. **Desk review, finding 2** (`review.js`, `home.js`): the button shows whenever a lesson may have due questions (`D.review.lessonsDue`), without loading units. When the page finds nothing, that day is kept (`rv/none`) and the button stays away until a lesson reaches its next age (1, 7, 30 days) or a question asked that day may be due again. The empty page says when questions come. Always right, ga, ten a day: R 0.505 to 0.596, 0 to 1190 lesson questions. es 0.496 to 0.623. 80% unchanged. Seen on screen (desk/ga): button and ten questions.
5. **Mistakes list, finding 4** (`core.js` `D.capErrors`, also for a restored backup): over 400 the newest put right go first; nothing that waits is dropped under 800. ga 50%: waiting mistakes dropped 375 to 0, longest list 499, R 0.480 to 0.488; es 15 to 0.

## Tests
`tools/test-memory.js`: late credit of each srs.js; 120 days at a lesson and four rounds (finished over 60%, second asking within ten days, under 350 waiting, three seeds, es and ga); new part 5, the desk's review and full list. `tools/test-hoy.js`: choice on three days, late credit with long and short queue, words of the card.

## Left
Recall at a lesson a day and two rounds (0.61 to 0.65 at 80%): nothing in the schedule can help, 20 questions are too few. Alphabet games, cost of a miss, order of mistakes: left, as the reviewer says. Finished choices stay finished (no migration).
No spoken lines changed.
