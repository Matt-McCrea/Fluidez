# fix-a1-fr-nl, round r2 (method.md findings 3 and 4, French and Dutch)

## Fixed
- **New lessons (9).** French: a1-04-l4 Jobs and forms, a1-05-l4 Tickets and a hotel, a1-07-l4 Ill, and at the chemist's, a1-10-l4 Clothes and sizes. Dutch (method.md lists five): a1-02-l4 Jobs, a1-08-l4 Clothes and sizes, a1-10-l4 The doctor and the chemist, a1-11-l4 A hotel and a form, a1-12-l4 Months, seasons and years. Each: 14 words, match, read and pick, gap, type, order (about 37 items), one About you; four new unit test items; a can-do line in the unit; search keywords.
- **About you in every lesson:** 40 of 40 French, 41 of 41 Dutch, two or three ticks, model passes its checks.
- **Meaning questions:** three choose items in each of the 72 old lessons are now a French or Dutch line with a question on what it means (213 items; sets renamed "Read and pick"); fr a1-09-l3 had no choose set and got one (6 items). Kept: the items that test a real English mistake.
- **fr a1-06-l2:** typed set is seven sentences of the learner's own (I'd like, can we pay, how much is it) and one "Make it plural"; its test item "Make it plural" is now "These apples are expensive."
- **English under gaps:** all test gaps (fr 32, nl 3) and all lesson gaps that lacked it (fr 161, nl 20); the one-word English cue in brackets went where the English line now says it.
- fr a1-02-l2 liaison items ask the question in full ("Do you link the words in ...?").
- **Gate (tools/desk/gate.js):** A1 units may have 3 or 4 lessons, 3 to 5 sets, 18 to 22 test items; fr and nl: every gap needs English, every lesson an About you item and three questions on the meaning of a line.

## Checked
Gate PASS fr, nl; check-models 385 of 385; test-francais 77,667, test-nederlands 52,921, both app tests, test-desk-core, test-desk-practice, test-hoy: all pass. Read again as a native teacher and as a beginner: names used against the serial changed (Karim, Joost, Samia), two Dutch alternatives that were wrong taken out (Ik was geboren; de derde oktober as the normal form).

## Skipped
- nl a1-12-l1 already teaches day and ordinal dates: the new a1-12-l4 takes months, seasons, years, beginning and end of a month.
- Milk, bank, film (fr), meat, potato, sport (nl): method.md names them as missing but lists no lesson for them.

## Left over
- tools/desk/audio-list.js does not list the line of a read and pick item (choose `x`): add it, or these lines keep the browser's voice (the loudspeaker button is shown).
- nl tests still hold six pairs inside one test (a1-01, 02, 03, 04, 06, 12): the other fixer's task.

## New lines needing voices
- Listed by audio-list.js and without a recording (words, examples, typed): fr 117, nl 135. Read and pick lines besides: fr 123, nl 110 (some are older). In all about 485.
