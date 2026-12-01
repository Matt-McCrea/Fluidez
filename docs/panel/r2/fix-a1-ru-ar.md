# fix-a1-ru-ar, round 2 (method 3 and 4 for Russian and Arabic, learner-ru-ar r1 no. 1 and 3)

Built: gate, build, link-audio, grammar, search, packs for ru and ar; bump-cache of both phones. Gates PASS, check-models 824 checks 0 failed, test-russkiy 14295, test-russkiy-app 3443, test-arabiya 53717, test-arabiya-app 4342, test-desk-core, test-hoy, test-memory all 0 failed (memory's is not mine, run as a check).

## Missing lessons (method 3), eight, each with a can-do line, 8 choose (4 and more on meaning), 8 gaps, 8 typed with alts, a match or order set, About you, 4 test items, keywords
- ru: a1-06-l4 Clothes, a1-08-l4 Months and dates (with thousands), a1-10-l4 At the hotel (booking, nights, form, bed, bedroom, chair, bank, post office), a1-11-l4 Ill, and at the chemist's.
- ar: a1-08-4 Months and seasons (both sets of month names, dates), a1-09-4 Clothes and bigger prices (market, 100 to 3000), a1-10-4 Out in the city (mosque, church, museum, bank, cinema, film, music, song; open and closed), a1-12-4 The train, the hotel, the form.
- Words from the phone lists and phrase packs (У меня́ бронь, Мо́жно приме́рить?, هَلْ عِنْدَكُمْ غُرْفَةٌ فَارِغَةٌ؟ ...). The shāmī and maṣrī cells are the packs' own lines where there is one.
- Sound lines are computed (RU.translit, AR.sentence) and read over.
- Grammar links: numbers, time, adjectives, dative (ru), numbers (ar) point to the new lessons too.

## Method 4
- About you in all 40 lessons of each desk (ar kept its two). Two or three ticks, lists generous, Arabic also with و; models pass, also typed without marks.
- Three or more choose items per lesson ask what a line means (Russian or Arabic line, English options). Replaced were near repeats of the same form; where a list was short, items were added. ru a1-04-l1 had no choose set: new one.
- Gate: `fr|nl` rule (About you, three questions on meaning) now covers ru and ar (one word in tools/desk/gate.js; the A1 limits there are the fr-nl fixer's).

## Letters on the Russian desk
- Units 1 and 2 (lessons 2 and 3, unit tests): choose options, match, gaps and tables with a letter not yet taught show the Latin reading; order sets there became gaps and a match; the two written-out conversations are now lines with sound, reading and English.
- The help says where Latin counts ("Type Russian letters, or the sounds in Latin letters").
- The three letters lessons and their test items take Russian letters only, and a Latin answer gets "Type it in Russian letters. The letters are under the box."
- Where Latin still counts, it is never silent: "Right. In Russian letters: Приве́т!" (desk/ru/lang.js).
- "Пока́! (Paká!)": the bracket is not said, so the recording is found (desk/ru/lang.js).
- Test: tools/ru/checks/letters-path.js (run by test-russkiy).

## Skipped
- learner-ru-ar 2 (split lesson 1): the letters lesson has 12 letters as before; splitting it moves lesson ids and saved work. The load is eased by two reading items only.
- Moving all letters before the greetings: forty letter exercises before hello; the Latin reading does it.

## Left over
- Units 1 and 2 scenes, dictation, back translation still show Russian lines with the Latin under them as before; not touched.
- The phone packs get the units 1 and 2 options with the Latin reading in brackets.
- desk/ru/sw.js and desk/ar/sw.js have no bump tool; lang.js of ru changed.
- tools/desk/src/*/outline.json does not name the new lessons (only the cast is read from it).

## New lines needing voices
docs/panel/r2/fix-a1-ru-ar-voices.txt: ru 206, ar 202 (new lessons' words, examples and read-and-pick lines; the meaning lines of the old lessons; the conversations of ru a1-01). build-audio.py <lang> --add finds them.
