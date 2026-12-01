# Round 2 fixes: phone apps (phone-ui)

Sources: ui.md, engage.md, learner-fr-nl.md, learner-ru.md, learner-ar.md, learner-ga.md, play-phone.md (phone parts).

## Fixed
- **play-phone B1** misses in juegos come from their bank row (English, reason, level). **B2, m4** reasons follow the verb of the answer (tools/es/build-gaps.js); places have their subject in the sentence; line 266 "Anoche el café ___". **B3, B4** English in conversations and points.
- **M1 (and fr-nl M2)** the highest level up to the learner's that a bank has leads (65, then 16, 3, 1); one miss never goes under one level below. Verb rounds at B2, 300 questions: es 67% B2, 26% B1; ga 67, 25; ar 63, 28; fr and nl (bank ends at B1) 70% B1; ru 74% B1. A level that the test vouches for: verbs typed at once.
- **M2** no old misses in a round with a chosen tense or topic. **M3** a chosen phrase topic is dealt whatever its level (no empty topic in six apps). **M4** nothing twice in a calm round but the retry (287 topic rounds, 0 repeats, 8 end short); topics of a game take turns. **M5** answers that differ by marks only are tapped. **M6** Russian cards with one sentence have their own ids (old shared ones are left). **M7** the check says "Got 12 of 27 topics" and "topic 3 of 27". **M8** an option the checker takes is never a wrong choice. m1 (no synonyms in Today), m3, m5, m6, m7, m8, m9 (word test in ru and ar), m10, m11 (English shown when typed without a cue).
- **engage 1** places 3, 6, 9 for new words and phrases (in Play the 2nd, 5th, 8th of each kind); with over 20 waiting two of ten, over 40 one. test-memory passes as it was: due ones a median of 2 days late in all six (with three always kept: 4 to 6).
- **engage 2, fr-nl M7, M8** the learner's place is a ceiling: tables of what the desk teaches where (TENSE_FROM, GAME_FROM, TAG_FROM, VERB_FROM; Round.past). At the very start: words of lesson 1 first, greetings first, at most two verbs and none before the desk has had one; wrong forms are the same verb's present; English shown.
- **"I am new" in every app**: no place, nothing to go over. Today: "Start here. Lesson 1", the desk's address, the lesson's words with sound (and Latin), "I have done lesson 1". ru and ar: Talk or Letters come first. The place picker opens at the level chosen; above the course's last level the card stays away.
- **Counts**: Today counts due ones only and goes down; Play has no number; "Start: 2 questions". Today: a line of three words or more is put in order (chips), a gap has the other forms of its word, "I don't know" when tapping, Latin and a speaker in ru and ar until the letters are known.
- **Round ends**: right in this round, what is known and how much more, when it comes back, finished for good; at 9 or 10 right one step on ("Next: Phrases"), "Ten more" second. Today: "That is enough for now", this lesson 10 of 12.
- **Phrases (fr-nl B3)**: Round.ask and alsoRight: a card takes every phrase that asks the same, Hello and Hi, Goodbye and Bye, Thanks and Thank you are one; never a wrong choice of each other. fr and nl: 33 more alternatives, tags (polite), (informal) where two cards were one; the builders reject the same English twice. Order of play: greetings before emergencies and weather. Author's note out.
- **Levels**: "Games at your level" is at most five, those missed lately first; Progress row shows the fullest count.
- **ui**: Arabic size and Latin (2, 6), 12 px floor (7), drawn speaker everywhere and on the name line (10), 11, 12, 17 to 26 (switches, key of the dots, green panel, left edge, plain strips, focus on titles, l'eau, "you" gone from rows, word test and level test on short screens).
- **Letters (ru, ar)**: a known letter falls only when missed in two kinds of game; a miss takes two of four right answers, not all; handwriting misses never count against print; all met: "Take the letters test" or the word games, on the hub, at a round's end and at home; the test sets no level, stress items are heard, no words the path does not teach; italics shown; ы and р explained; "I can't" in Trace; half round dropped; titles show the letter; hub with no letters has only Learn. Talk: "How to read the Latin letters", "I know these phrases", the level test says it is in letters; notes of Phrases romanised; trOf of ar-speak as in ar-items.
- learner-es M8, B1 (phone): new words at B2 and C1 start above the first thousand; Si / Sí out of the subjunctive game; "Mine is right too" is not offered for another word of the list.
- Conversations: never the line just said among the choices. ga Today uses checkTyped.

## Skipped
- Function words with a phrase on the card, pairs of Russian adjectives' reasons (ru 25), woman's lines in Talk (ar M12): data work. ru 14 other sign for ы: would touch every sound line; a line on the card instead. ru 23 done by full marks in the test.
- tools/ga/build-phrases.js: one line changed (order of play) before tools/ga was closed to me.
- "fadó" and other Irish bank faults (ga 1, 13): tools/ga is the Irish fixer's.

## Left for others
- Desk packs: es B1 fn-pedir-ayuda "to park (Spain)" = parquear (should be aparcar); ga 1.1 links p:A chara. (B2 phrases are no longer dealt to A1 from links).
- ga lesson 1.1: thank you, please, goodbye are not among its twelve questions (pack builder).
- El o la makes odd questions of abstract nouns ("Necesito una seguridad").

## Tests
test-round (keepNew, past, ask, alsoRight, clash, banks), test-hoy (options, order, codes, new learner), test-abc, test-arcade and the five app tests brought to the new rules; all phone tests, test-memory and validate-content pass. Pictures at 390 and 320 of all six.

## Process
Two Bash calls were refused as possible removals (heredocs with browser scripts; one held localStorage.clear in a scrap page). Nothing was deleted; the scripts were written with the Write tool and the clear left out. New lines needing voices: none.
