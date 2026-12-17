# Learner walk 1 of Áptaista (phone), 17 Dec 2026
A fresh tester who knows no Greek, screenshots only, no code. Screenshots: scratchpad walk-el/shots (not kept).

1. Today "Start here" sends a phone beginner to the desk ("Do this lesson on a computer first"), competing with Speak Pack 1 as the first step; it stays on "Letters 1" after all letters are ticked.
2. Pack 1 marks Χαίρετε wrong for "Goodbye." though the card teaches it as "Hello. Goodbye. (polite)".
3. Pack score: promises "10 questions, 80% right", ends "passed: 7 of 8" (Got it items not counted) without saying so.
4. First letter cards use untaught letters (αν, με, τι in step 1).
5. Rules card confusing and shown on three screens ("A miss takes two of the four away. A miss makes it one to practise again."); "Nothing is locked" but games say "Needs a little more first" without saying what.
6. Greek letter keys clipped (; and π), page 396 px wide on a 390 px screen.
7. Odd English: "Greek uses the more than English", "we know (or are knowing)", "the (one thing)", "Future, once", "talking to Kiosk owner".
8. Backup saves as "ptaista-backup-….json" (Á lost) and does not say where the file went.
9. Keyboard game: a wrong key's hint "Look for ο" in green; a Latin i accepted silently.
10. Layout: bottom buttons and answer cards 6 to 20 px off screen; tick overlaps answer text; MASCULINE and FEMININE run together; card transliterations misaligned.
11. Verb miss feedback does not say what the picked form means.
12. Settings says "voice, tones, backup" but has no voice setting; "Your level A1" after "I am new".
13. End screens: "Try again" biggest after 5 of 5; "Back to the conversation" and "Back" the same; "Play these again" and "Try again" unexplained; no word of praise on a pass.
14. Articles and cases "Read the card" does not cover a vocative question.
15. Level asked three times (I am new; I'm new to these letters; I can read some letters already).
16. Repeated text on letter screens ("th as in thin" twice, "not met yet" twice); θ listed among its own look-alikes.
Worked well: Pack 1's phrase list and Latin key; the letter round; the conversation, verb and grammar cards with irregular tabs.

## Fixed (17 Dec 2026)
Checked with Playwright at 360 and 390 px (no horizontal scroll on any screen touched); tests: test-ellinika, test-ellinika-app, test-abc, test-hoy, the other five app tests and test-round.
1. Today: with no lesson done on the desk it comes after Speak, Packs, Conversations, Phrases and Letters (just above Settings), never big or first, and reads "The full course, on a computer. It starts with Letters 1". Once a pack is passed or a letter met on the phone it names no lesson: "The full course, on a computer, when you want more than practice". Its screen says "The full course is on a computer, at:" (hoy.js: new `strings` and `newLine` options, defaults unchanged).
2. Packs never offer, as a wrong option, a phrase that shares a meaning with the right one (Χαίρετε is not offered against "Goodbye."; "Hello. Goodbye. (polite)" has one answer).
3. Pack start: "Pass with 80% right of the ones you tap. Say it questions are yours to mark and do not count."; the end says how many were counted and that the Say it ones were not.
4. The letter path starts with α ο κ τ, then ε ι μ, so every card word uses met letters only (κότα, κακάο, το, τα); every later step checked too.
5. The rules card ("How it works") rewritten plainly and shown once; the known rule is no longer repeated on the round's end or the chart. A game that cannot start says what it needs: "Needs two letters that look alike" or "Needs words made of your letters", and its page says which step opens it.
6. The Greek letter keys fit: the top row is ten equal keys (was fixed 30 px keys with 10 px gaps, 396 px wide).
7. English: "the article (the) more than English does", "we know" (no -ing for know, like, want, need and other state verbs), "the (neuter)", "Simple future", "Future continuous", "talking to the kiosk owner".
8. Backup file is aptaista-backup-<date>.json (accents taken off, also right for Ṭalāqa and Líofa), and the message says it is in Downloads (iPhone: Files, Downloads), or where it was shared.
9. Keyboard: "Look for ..." and the hinted key are no longer green; a Latin key taken for its Greek letter says so ("Your I key typed ι, the letter in that place on the keyboard here").
10. Full-height screens end at the bottom of the phone (the 20 px spiral band is allowed for); answer text keeps clear of the tick; card table headers are plain, wrapping labels; word rows on letter cards line up; letter feedback fits at 360 px.
11. A wrong verb form picked is explained: "You picked αφήνεις: you (one person) leave (or are leaving), the present."
12. Settings row reads "level, sound, keyboard, backup"; after "I am new" the level shows New (Settings: New (A1)), and the level picker offers "I am new" first.
13. Pack, conversation, lesson and letters test passes say "Well done." and make Next (next pack, next conversation not passed, next lesson, the games) the main button; "Try again" is now "The whole pack/conversation/lesson again"; a conversation has one Back ("Back to the conversation").
14. After a miss in a grammar or verb round, "Card: ..." opens that question's own card over the round (a vocative question opens the vocative card); Back returns to the question.
15. "I am new" on the first open is the answer for the letters too: no second "new or not" question and no "I can read some letters already" before the first letter.
16. A letter's card and page no longer repeat the sound line (θ: "th as in thin" once), a new letter says "not met yet" once, and "Easily mixed up with" lists only the other letters.
