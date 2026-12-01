# fix-desk-core, round r1 (access desk findings, memory 5 and 6, method 13 chips, method 2b)

New files: desk/core/tag.js (languages, words by keyboard, status line, focus), desk/core/review.js (#/review and older questions in tests), tools/test-desk-core.js (6,300 checks, no browser). Both new core files are in all six index.html.
Checked in a browser at 8141 in es, ar, ru, ga (nl, fr for one thing each): letters bar, gaps and word order, skip, page change, status lines, word look-up, search, dock, review over two days, tests, story switch, scenes, hearing page, 1440, 1024, 720 and 320 wide. crawl es, ar, ru, ga, nl: 0 problems.

## Fixed (access)
- B1 A whole alphabet (ru, ar) stands in the page under the field; moving it does not move the field; it stays until another field is used, so it never shifts a button being clicked. Short alphabets float as before and are never hidden. es, ga, ru, ar lessons at four widths: shown for every field.
- B2 Gap sentences carry dir and lang; an English cue in brackets is English and left to right. B3 order bank and answer run right to left. Dutch word frame room: places are buttons (they could not be reached by key) and the first word is in small letters.
- B4, M3 Skip is a button in core, in all six; title and focus go to the h1 on each page change (not the first load; not if the page put the focus in a field).
- M4, M5 Summary and feedback are not live. One status line a set ("2 of 8 right. Look at 1 and 4."); aria-invalid and aria-describedby on fields and option groups; match says "Not this one."; translation the same; conversation adds only new bubbles.
- M6 Cyrillic and Arabic: every run is wrapped after render, on any page (0 untagged on 14 pages checked). es, ga, fr, nl: options, words in explanations, rule lines, tables, speakers, answers, story titles, gap text by a rule (the unit's own words against its English). Spellings of sounds and mixed patterns ("estar a + price") stay untagged.
- M7 One Tab stop a paragraph or list, arrows, Enter; the answer is spoken by one status line. The help line says so.
- M8 --ctl in every theme, light and dark (3.27 or more; tested). Líofa's name in the dark (minor 11).
- M9 at 820 px and less the unit menu is hidden: the h1 is at 206 to 218 px (was 749 to 929 for the lesson).
- Minor 1, 2, 3, 4, 5, 10, 11, 13, 14. Minor 2 also by a general rule: if a key press takes away the thing that had the focus, the nearest control gets it. Minor 5: "Show the text" from the start on every hearing page; the answers stay open.
## Fixed (memory)
- 5 Home: "Go over N from earlier lessons" when mistakes of an earlier day wait; ten at a time, mistakes first, then typed and gap items of lessons finished 1, 7 and 30 days ago, mixed; right at two reviews: not asked again (store `rev`, in backups). Unit tests: five from the unit before and the unit four before, with their own lesson links, the same five until the test is taken again.
- 6 Right the same day: kept ("Put right in the lesson. It will be asked again."); right on a later day: gone; "Mine means the same": gone at once. Practise takes the oldest twelve, then Next twelve. Mistakes of pairs come back English to foreign; translation and conversation mistakes keep their other answers; questions on a text or recording are not asked without it.
- 4 prog.knew for "I already know" (prog.done a number, lastLesson not moved, backups unite it); the phone page line; saved words line.
## Fixed (others)
- Chips (method 13): small letters, no final mark, also inside an item of two sentences; names keep their capital (names of the course, and words with a capital inside sentences more often than without). All 1,214 items checked.
- "Listen first, text hidden" on every story whose sentences are all voiced; remembered, but a finished story opens with its text.
- Scene turns: `s` is used, never printed twice; `free` turns rely on their require list (only if they have one). sc-u10-a and sc-u58-b seen.

## Not done
- One Irish chip (Ligeadh) still shows a capital: its unit has it with a capital inside a sentence only.
- `D.hintFor` wording (method 1c) left to the grader fixer. The look-up of "Tomás" gives tomar (es lang.js).
- Whether a story or text title is English is guessed from English words: a title with none of the known words would be read as the course language.
No new spoken lines.
Tests: test-desk-core, test-desk-es, test-hoy, test-gaeilge, test-nederlands, test-francais, test-russkiy pass; test-es-scenes fails only because data/scenes was behind tools/es-scenes (scenes fixer at work). crawl es 2624 pages, ga 1207, ar 201, ru 196, nl 214: 0 problems.
