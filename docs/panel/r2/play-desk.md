# play-desk, round r2: every step of all six desks played by script

## What was played
Copy at 8140, real pages, drive.mjs, one profile per course (fr, nl, es own profiles; ru, ar, ga one profile, own stores). Every unit from first to last, in the order of Next, optional units and "More reading" too.
es 197 units (2,254 steps), ga 68 (1,019), fr nl ru ar 12 each (168 each). Nothing skipped, no step that never loads, no driver errors, no page errors, no 404. Reached the end of all six courses.

| | keyed answers put in | refused | plainly wrong | empty | alternates graded | reopened and still right |
|---|---|---|---|---|---|---|
| es | 22,097 | 0 | 4,320 | 2,898 | 24,260 | 2,768 |
| ga | 18,176 | 1 (fault 5) | 3,268 | 2,322 | 10,100 | 2,293 |
| fr | 2,330 | 0 | 414 | 313 | 581 | 280 |
| nl | 2,242 | 0 | 405 | 306 | 907 | 272 |
| ru | 2,216 | 0 | 405 | 305 | 698 | 277 |
| ar | 2,234 | 0 | 401 | 307 | 5,391 | 260 |

Also: level check of every level four times (keyed, empty, half wrong, keyed), end page of every level, review on day +1, +2, +8, +31, My work mistakes, unit tests failed on purpose in one unit of three and retaken, a button probe on first, middle and last unit of fr nl ru ar ga es, width 1280 to 600 on a sample. Microphone not tried; sound was not listened to (clip files: 31,289 entries, all inside their files).
All alternates are accepted. Keyed lines without capitals and marks are accepted. No test or level check refused its key.
Scripts and logs: scratchpad panel/play-desk (play.js, play2.js, all.mjs, out-*.ndjson, hints-*.ndjson).

## MAJOR

**1. "Mine means the same" is offered for a sentence with a word missing or a nonsense word in it, and then counts it as right. All six.**
Fresh profile, fr `a1-01/lesson/a1-01-l3`: "I am from Leeds." answer `Je suis de`, Check: "Not quite. Something is missing at the end. **Mine means the same**". One press: "Counted as yours." The mistake is dropped and the lesson ticks.
Typed lines, first Check, button shown / tried:
| | last word cut | a middle word cut | one word replaced by "zzkw" | first two words swapped |
|---|---|---|---|---|
| es | 133/137 | 111/111 | 132/132 | 9/134 |
| ga | 45/45 | 54/54 | 49/49 | 41/42 |
| fr | 37/38 | not tried | not tried | not tried |
| nl | 39/44 | | | |
| ru + ar | 6/6 | 1/1 | 4/4 | 4/4 |
Examples: es `La zzkw que tengo es de Cali.`, `Somos zzkw en mi familia.`, `Mañana van a`; ga `An bhfuil an zzkw istigh?`, `ag Bhíomar tórramh a dearthár`; ar `أَنَا فِي zzkw دِينَا.`
Cause: `OPEN` in core/lesson.js counts "Something is missing", "A word is missing", "The model has another word", "We had a different word" and "The words are right, but not in this order" as "nothing known to be wrong", and half of the words is enough.
Smallest change: not offered (a) when the hint says words are missing and a missing word is a content word (or the last word of the line is a small word such as de, a, uit, ag), (b) when a word of the answer is neither in the course words nor the look-up, (c) ga and ar only (es and ru have a free order): when only the order differs. Keep it where one known word stands for another.

**2. Líofa: half of the sound buttons have no sound.** 19,104 of 39,432 buttons met have no clip (9,578 different lines; 330 of 9,908 are in the phone's audio). The machine has 157 browser voices, none Irish. `ga b1-07/lesson/b1-07-l1`: 26 of 53 buttons; `a1-01-l1`: "Slán", "Nina is ainm dom.", "Cad is ainm dó?": the press says "There is no recording for this yet." Mostly feedback of typed, gap and choose lines, and word lists.
Cause: `D.canSay` says yes whenever the course has a phone audio file, without looking the line up.
Smallest change: `canSay` true only for a clip, a line found in the phone map (load it at start), or a browser voice of the language. No new audio needed.
The other five use the browser's voice for lines with no clip (buttons without a clip: es 85%, fr 43, nl 32, ru 37, ar 48). On a machine with no such voice those buttons fail in the same way; same change.

**3. Your own text in a lesson is locked after the second Check.** ga `b2-12/lesson/b2-12-l3` "A custom you know", and by the code every `personal` set (es 595, ga 79, ar 2): write one sentence, Check ("Still to cover: ..."), add a sentence, Check: the box is disabled for good, "These lines did not work out. Use Show answers to see them." "Redo these" leaves free texts out, so the summary says "One text of your own still has something to cover" and it can never be covered.
Smallest change: no lock on `u.free`, and for it the status line "Add what is missing, then check again."

**4. Raw markup in 12 Irish questions.** `What is a <i>rothaí</i>?` on the page. `b2-17` l2 (3), l3 (2), test (2); `b2-18` l1 (1), l2 (2), l3 (1), test (1). Choose questions are plain text. Take the tags out (or put the Irish sentence in `x`), and add a check to the tests for `<` in q.

**5. A model fails its own checklist.**
- ga `b2-12/lesson/b2-12-l3`: the model has fewer sentences than "At least five sentences".
- es writing, "At least 15 words" and a shorter model: `a1-15/o-w-habit`, `a1-16/o-w-morning-routine`, `a1-17/o-w-question`, `a1-17/o-w-negation`, `a1-17/o-w-past-trip`, `a2-14/o-w-childhood-habit`, `a2-16/o-w-family-life-vocab-relationships`, `b1-15/o-w-want`. Someone who writes as much as the model gets "Before you finish" and a half tick, and the unit stays "Still open". Lower the number or lengthen the model.

## MINOR
**6. Dictation and There and back mistakes never leave My work.** nl, fresh: line 1 wrong, then right ("Right."): errs 1 before, 1 after. The page `listen` and `back` call D.error and never D.errorClear; these entries have no kind, so review never asks them. After a whole course 27 to 34 stay in each language (nl 24 dictation, 6 listening shown, 2 back). Smallest change: errorClear when the line is put right, when the back text matches, and (listening) when shown. Against "known items leave for good".
**7. There and back counts sentences wrongly.** 35 texts (es 16, ga 6, ru 4, fr 3, nl 3, ar 3), worst in A1 unit 1: the text copied exactly with one word changed gives "You wrote 13 sentences and the text has 8, so the whole text is compared at once" (fr `a1-01-b1`; ru 21 against 10). An entry of the data holds several sentences or a piece of one. Smallest change: split the text's own entries with the same `sentences()` before comparing the number.
**8. Word tiles: hints that are not true of tiles.** "The model has another word where you wrote ...", "Much of it differs from the model. Yours may be right too: show the answers and compare." 146 of 265 wrong orders (ga 86/149, fr 24/39, nl 20/31, ar 8, ru 7, es 1) although the words are given. Say "Not all the words are used yet." or "Look at the order from the third word on."
**9. Reading questions say "Read the English again" where there is no English.** "Not quite. The model uses other words. Read the English again. Look at the text again." 53 seen (ga 25, es 20, fr 4, nl 2, ru 2). Leave that sentence out there. A question of one word answered wrong gets "Yours may be right too" as well.
**10. Nonsense called possibly right.** "The model has another word where you wrote "zzkw". Yours may be right too." ga 60, es 25, fr 3, ru 3, nl 2, ar 2. Add "may be right too" only when the word is known to the look-up.
**11. Wrong replies accepted in conversations (4 of about 335 tried).** nl `a1-05-sc1` "Een klein broodje, graag." for "yes, a roll with cheese"; ru `a1-12-s1` "Приве́т, Анто́н! Приходи́ в го́сти в суббо́ту!" for "Say see you"; es `sc-u12-f` "... porque había un hombre en el café" counts as offering a coffee; es `sc-u23-a` "¿Y qué tengo que hacer primero?" for "Ask which ones they are". Turns with no require list need only half of the words of any one reply: ask for two thirds, and for all when the reply has two.
**12. Wrong word order accepted.** es `a1-07/nt-frecuencia-a1`: "siempre Casi almuerzo en la casa." Right. (Casi siempre must stay together.) The other swaps accepted were possible Spanish or Russian, or a harmless comma (`a1-04-t1` "mañana Bueno, voy ...").
**13. Dictation forgives a word that was said.** es `b2-03-d1`: "Esto no lo mando" accepted for "Esto no lo mando yo." Pronoun freedom of the grader should be off in dictation. es `b2-19/nt-visibilidad-vision-b2`: the alternate "Es ciego de nacimiento." leaves out "completely".
**14. Show answers on a choice has no full stop.** "Answer: hecha Hecha matches la mesa.", "Answer: groter Groot, groter: oo becomes o.", ru "Answer: сестра́ (sister) сестра́: с е с т р а." Every choice with a reason, all six (`reveal` in mkChoose does not use `stop()`); gap and type `reveal` too when the line has no end mark.
**15. Doubled punctuation.** "is in Unit 11, How long?." under a story when the next unit's title ends in ? or ! (13 unit titles: es 2, ga 4, fr 1, nl 1, ru 3, ar 2); checklist labels in "Still to cover: ... ¿cómo se dice…?.", "¿Me lo puede cambiar?.", "Estimado señor…:." (es 11 lessons); ga tests "Answer: A chairde,." (b1-04, b2-04, b2-22); fr `a1-11-w1` "Start with Madame, Monsieur,.". Use D.dot in pages.js (storyBtn) and in mkPersonal; `dot`/`stop` should not add a stop after ? ! , : …
**16. A gap for letters is called a word.** "The gap takes one word. Try another.", "Another word is wanted here." when the gap is a letter or an ending: fr é, Ç, er, ez; ru с, т, ем, ту; ar ج. If the gap touches a letter in q: "Other letters are wanted here."
**17. Nothing happens on an empty answer** (426 tries): Reply in a conversation, Check on a typed reading question. Line translation says only the number left. Everywhere else there is a sentence. Use "Write your reply first."
**18. A finished translation keeps "Check all" and "Show answers" that do nothing** (all six).
**19. Scene feedback:** "A word that is missing: Oui, anglaise." for two or three words (fr 9/12, nl 8/11, ru 7/11) and they are the words of one reply of several; "Your reply is missing: uses de" (fr a1-04).
**20. Choices give the answer with the first miss.** 1,181 of 1,363 wrong first choices show the reason at once ("Not quite. A woman is anglaise."), so the second try is a copy. Reason after the second, or when right.
**21. Speaking:** model answers without a recording while the rest has one: es 197 lines (15 pages have none on the first prompt), ga 17, fr 14, ru 12, ar 5, nl 4. The page then says "See a model", which is honest.
**22. Spanish only: none of the 433 stories and texts has English** (Show English is there in the five other desks). A1 readers have the word look-up only. No audio needed; big job, for the owner to weigh.

## Checked and right
- Footers: with nothing done "N exercises are not answered"; when done "Finished.", Next goes to the right step (933 pressed), half ticks go when done. After every unit: all ticks, counts, rail, "Unit N is done", next unit, Home's Continue on the first step of the next unit; only fault 5 left anything open. End of level and course right.
- Tests: failed, half tick; retaken, full tick; questions from earlier units come in (es 480), graded; result lists the lessons.
- Level checks: 30 of 30 with the key at all 13 levels, 0 with nothing, and at half the result names a unit; nothing ticked.
- Review: mistakes of an earlier day only, ten at a time, count on Home right, put right on a later day is gone, misses come back next day. "Nothing to go over" reached by none of the profiles in the rounds played.
- Feedback: no undefined, no codes, no dashes, no foreign language where English is due, no repeated sentence. First hints never give a typed answer away.
- No page wider than the window from 1440 to 600. Store of a finished Spanish course: 1.9 million characters, saved without trouble.
- Reopened lessons keep all answers.

Not covered: recording, playing audio to the end (once-only listening tried without hearing), rooms, grammar, verbs, search.
