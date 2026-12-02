# Round 3 fixes: Today (learn finding 1, with 10)

Files: shared/hoy.js, tools/desk/build-packs.js, the six packs.js, tools/test-memory.js, tools/test-hoy.js.

## Fixed
1. **Which lesson new questions come from (1a).** `pickNew` no longer takes from the oldest and the newest lesson in turn. Each new question
   comes from the lesson asked least so far (of equals the newest), at most half a round from one lesson while others wait. A unit
   taken in at once is asked through in its first round or two; old lessons' remaining questions come evenly after.
2. **What a lesson gives the phone (1b).** build-packs: first the lesson's point, typed sentences and gaps, one from each set in turn, the
   last set first, spread over each set (first, middle, quarters); then choices; then lines up to 9 words, sentences put in order or
   put right (with English), and "Back again" sets. Then **at most 4 words** (was up to 8 first), first those no app list has and no
   chosen sentence holds. Written mixed: sentence, word, two sentences, word. Words are marked `v: 1`. A gap cued in English for an
   older word ("(deposit)", why "Deposit: éarlais.") counts as a word.
   Lessons with 4 or fewer questions that are not words: es 150 to 12 (C1 genre lessons whose lines are all over 9 words), ga 82 to 0,
   fr 7, nl 7, ru 15, ar 17 to 0. Share not words: es 51% to 68%, ga 48% to 67%, others 37 to 54% to 67%.
3. **One question, one card (10).** A word (same bare answer) or a line (same filled sentence) already given by an earlier lesson is left
   out: es 732 repeated short answers to 5 (each "Make it ...:" lines, different questions), ga 2, fr 2, nl 4, ru 6, ar 1 to 0.
   What is freed goes to sentences.
4. **No answer standing in another of its round.** buildRound skips a question whose answer shows in another of the round: a word
   or typed line anywhere in the other's text in the language; a gap or choice with the words either side of its hole (two gaps
   for "para" in different lines may stand together). The home button counts the round it will really give.
5. **Learners' records.** A question kept on is untouched (same key). A question that left a lesson because an earlier lesson has
   it: the one that stays carries the old key in `d` (keys read from the packs at git HEAD, the live ones; carried over at every
   rebuild), and hoy.js copies the record (finished first, else furthest on) the first time that lesson's questions are read.
   Questions cut from a lesson for other reasons keep their records in the store, unused; nothing is lost or reset.
6. **Irish gap options (asked by the ga-2 fixer, learner-ga MAJOR 10).** A gap cued by one Irish word in brackets, `bun an ___ (cnoc)`,
   offers only forms of that word: GA.shapes of the cue, the answer and GA_WORDS' genitive and plural. Fewer than three others: typed.
   An English cue or `(chuig, us)` keeps the old way. 592 cued gaps in the packs, 74 now typed.

## Tests
- test-memory part 2: of the questions asked first, 60% or more not words (all six: 66 to 68%); every lesson taken in asked within
  three rounds; no clash in any round; new: every unit of every course taken in at once, one round on days 0, 1, 3, 8: every lesson
  asked (es 97 units, ga 68, 12 each: none missed; 63 to 70% not words). Part 3: at most 4 words a lesson, half or more not words
  (lessons of 8 or more), no word first, no word or line given by two lessons. All passes; 60 day and 120 day results unchanged
  (finished 96 to 97%, misses next day 100%).
- test-hoy: one from each lesson newest first, least asked first, clash cases, a record moving with `d`, Irish gap forms.
- test-round passes. Seen on 8141 (drive.mjs): juegos A2 5.1 and gaeilge B2 5.1 rounds, no page errors.

## Left over
- es data/packs.js 1033 KB to 1399 KB (longer lines carry more alts).
- 12 es C1 lessons give 3 or 4 sentences only: their typed lines are all over 9 words.
- In part 4 of test-memory (not Today) ar now shows 252 sentences over 14 days late (0 this morning): from arabiya data changes of
  another fixer, not from these files; the test still passes.
- Irish gaps without a cue still take distractors from other answers of the unit (a word among particles: sealgaire beside Ar).
- Service worker caches: hoy.js and packs.js changed; the apps' sw.js versions are owned by others and need their usual bump.

No spoken lines changed.
