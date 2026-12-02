# play-desk, round r4: all six desks played through again, with near misses and Keep mine

## What was played
Frozen copy at 8140, real pages, drive.mjs, fresh profiles. The r3 scripts, adapted: Next now ticks and leaves (checked where it lands and its label), Keep mine pressed on half of the lines missed twice (sets, translation lines, reading answers, unit tests), the new feedback markup, the four "From earlier units" questions played in every lesson that has them, the rebuilt conversation checks run from the page's own `accepted()` and `oddWord()`. Tense and person variants now made in all six (nl ott/ovt, ga láithreach/caite/fáistineach, ar māḍī/muḍāriʿ, plus a subject pronoun swap), negation dropped in all six (fr ne and pas both). Every unit in Next order, optional and More reading too: es 197, ga 68, fr nl ru ar 12 each. Reached the end of all six. No page error, no 404, no driver error, no step that did not load.

| | keyed answers | refused | plainly wrong | empty | alternates graded / refused | reopened, still right | Next pressed, landed right |
|---|---|---|---|---|---|---|---|
| es | 23,035 | 0 | 4,529 | 3,581 | 20,581 / 0 | 2,954 | 2,805 |
| ga | 17,107 | 0 | 3,084 | 2,549 | 9,164 / 0 | 2,293 | 1,188 |
| fr | 2,608 | 0 | 458 | 390 | 991 / 0 | 327 | 200 |
| nl | 2,516 | 0 | 451 | 399 | 1,177 / 0 | 332 | 200 |
| ru | 2,555 | 0 | 448 | 400 | 835 / 0 | 345 | 199 |
| ar | 2,472 | 0 | 438 | 386 | 6,300 / 0 | 275 | 200 |

Also, all six: level check of all 13 levels four times (key 30 of 30, empty 0, half, key), end pages, Mistakes page, review on day +1, +2, +8, +31, button probe, widths 1280 to 600. All as in r3: no key refused, nothing right with nothing, no overflow.

## Keep mine, judged for a learner
| | sets: offered / pressed | translation lines | reading answers | unit tests: offered (on nonsense) / pressed |
|---|---|---|---|---|
| es | 532 / 227 | 140 / 72 | 14 / 14 | 256 (84) / 85 |
| ga | 354 / 176 | 54 / 26 | 14 / 14 | 175 (74) / 49 |
| fr nl ru ar | 41-47 / 19-25 each | 4-10 / 2-4 | 2-3 | 22-30 / 8-11 each |
Every press: "Kept, not marked. One good version: ...", field locked, no colour, the status line "n kept, not marked", the entry gone from Mistakes, the set and the step finish, the test result "0 of 23 right. 3 kept, not marked." and kept lines not under "To look at again". Never offered on choices, tiles, matching or before the second miss (0 mismatches in 1,742 second misses). Mechanically it is right in all six.
For a learner it works where the first hint said nothing is known to be wrong: a right answer the data does not list is now rarely called wrong (table below), and Keep mine is then the honest way out. It does not work where the page has just named the fault: `fr a1-01-l3` "I am from Leeds", `Je es de Leeds.`: first "check the preposition", then `Je ~~es~~ suis de Leeds.` and Keep mine beside it; one press and the mistake is out of review for good. In unit tests it comes after the one Check, also on `zzkw blorp` (es 84 of 256 offers).

## Near misses (1 in 5 typed items and conversation turns; variants: ending, gender word, tense, person, possessive, "not" left out, a word left out, an English word, a word of a third language)
Typed lines, gaps, fix lines, translation lines and reading answers. "Named": the first hint says what kind of fault (verb form, ending, article, pronoun, preposition, spelling, word list). "Only where": "Not the model's wording at the third word." or "The model has a small word after ...".

| | tried / accepted | named / only where | tense and person: named | "not" left out: refused | 3rd-language word: only where | r3 accepted |
|---|---|---|---|---|---|---|
| es | 11,606 / 32 | 4,344 / 7,184 | 1,904 of 2,843 | 268 of 268 | 1,717 of 1,755 | 6 (+19 reading) |
| ga | 5,586 / 23 | 3,776 / 1,766 | 983 of 1,001 | 69 of 69 | 512 of 1,161 | 14 |
| fr | 713 / 0 | 441 / 268 | 173 of 173 | 7 of 7 | 69 of 136 | 0 |
| nl | 820 / 0 | 515 / 299 | 194 of 196 | 11 of 11 | 65 of 148 | 0 |
| ru | 576 / 1 | 246 / 327 | 80 of 80 | 8 of 8 | 141 of 142 | 0 |
| ar | 550 / 0 | 199 / 351 | 74 of 76 | 5 of 5 | 136 of 136 | 0 |
ga accepted: all dialect forms with their note (dhuit, comh, fhéin) or colloquial (Tá fhios agam). es accepted: 15 reading answers (fault 6), 17 lines (fault 5). The unnamed es tense/person cases are mostly my generator's (a "no" swapped for a verb); real wrong verb forms are named ("Check the verb ending: when does it happen?").

**A right answer the data does not list** (each alternate taken out of its list, then typed): tried / accepted / told only where / told a fault: es 1,974 / 411 / 1,326 / 237; ga 4,944 / 1,141 / 3,068 / 735; fr 488 / 0 / 419 / 69; nl 565 / 143 / 342 / 80; ru 455 / 0 / 434 / 21; ar 811 / 697 / 103 / 11. r3 (told wrong, no button): es 897, ga 2,859, fr 308, nl 387, ru 360, ar 83. r3 fault 5 is mostly fixed.

**Conversations** (simulated with the page's own check; tried / accepted, r3 in brackets, replies of other turns apart):
| | all variants | gender | tense | person | "not" inside the line | English word | 3rd-language word | half line | reply of another turn |
|---|---|---|---|---|---|---|---|---|---|
| es | 11,061 / 6,046 (10,910 / 6,402) | 752/775 (750/782) | 608/1,042 (640/1,010) | 672/1,070 (669) | 21 of 284 (83 of 267) | 363/1,134 (680) | 726/1,150 (724) | 164/1,137 (164) | 42/5,130 (46) |
| ga | 3,759 / 2,028 (3,244 / 1,687) | 115/120 sé/sí | 189/237 (none made) | 202/265 | 6 of 78 (29 of 69) | 109/438 (268) | 288/441 (284) | 71/434 | 39/2,518 (11) |
| fr | 504 / 229 (496 / 381) | 2/28 (32/32) | 25/36 (27/34) | 7/44 (27/34) | 0 of 6 (8 of 8) | 17/58 (49) | 38/59 (50) | 18/56 | 15/240 (3) |
| nl | 459 / 179 (379 / 276) | 2/14 | 29/43 | 5/43 | 0 of 2 (2) | 20/57 (45) | 30/58 (45) | 4/48 | 4/240 (9) |
| ru | 374 / 158 (367 / 278) | none | 13/17 (14/17) | 17/25 (16/19) | 0 of 7 (1) | 12/56 (43) | 25/59 (45) | 9/42 | 8/240 (8) |
| ar | 347 / 138 (342 / 174) | 1/1 | 5/7 | 6/8 | 0 of 2 | 13/58 (35) | 6/60 (27) | 6/47 | 2/240 (1) |
Pressed in the page (one turn in five): es 232 tried, 145 went on; ga 91, 51; fr nl ru ar 12 each, 4 or 5. The soft refusal of an odd word came once in all six.

## MAJOR (ranked by what it costs learning)

**1. Conversations: a reply with a real mistake goes on and is told "Another good version", with nothing marked. New in r3.** Of the near misses that went on in the page: es 102 of 145, ga 44 of 51, fr 4 of 5, nl 4 of 4, ru 4 of 5, ar 4 of 5 got "Another good version" (r3: all 167 got "A good version"). Seen: fr `a1-03-sc1` "Say you work in a school": `Oui, je travaille une école.`, under it "Another good version: Oui, je travaille dans une école." (picture: no mark on dans); fr `a1-11-s1` `Je ne pas aujourd'hui.`; es `a2-15 sc-u16-c` `Me parece un gran idea.`; es `a1-05 sc-u04-d` `¿Y a qué hora llegamos?` for "what time his grandson arrived"; es `a1-08 sc-u08-b` `contract todavía no he leído nada`; ga `b1-12-sc1` `Mar thit sé` for "she fell"; ga `a2-12-sc1` `An soup an t-anraith réidh?`. The learner reads "another" as "yours was good too".
Cause: `slipIn()` in pages.js counts as a slip only a proofreader note or one word that is another form of the model's word; a missing word, an extra "no", un/una, an English word are not slips.
Change: under a reply that is not one of the models, always "A good version:" with the marked difference (as for slips); keep "Another good version" only when the reply has no word outside the models and differs only in order or by a whole synonym phrase of another model.

**2. Conversations still let most near misses through in Spanish and Irish.** Table above: es wrong gender 97%, tense 58%, person 63%, a third-language word 63% (`¿Un tinto, avec?`, `alguna avec`), a word left out 63%; ga sé for sí 96%, tense 80%, person 76%. French improved most (gender 7%, person 16%, English 29%). With fault 1 the learner sees nothing. Change: run the form checks the typed lines already use (D.grade on the closest model clause: a word that is another form of the model's word at that place, or un/una, el/la, sé/sí) and refuse once with "Check the form of ..."; let `oddWord` treat a word in no list of the language as odd for es (avec, molto, und) and for ga (agora).

**3. The rebuilt checks accept a reply to another turn on the first conversations.** ga `a1-01-sc1` "say your name": `Tá mé go maith. Agus tusa?` goes on; ga `a1-02-sc1` "greet him and say how you are": `Tá mé i mo chónaí i mBaile an Chuain.`; ru `a1-04-sc1` "Say your name": `Я рабо́таю в саду́.` (pressed, picture: "Another good version: Я Э́мма."), also `Да, я живу́ в То́мске.`; es `a1-06 sc-u10-b` "Say you love it": `A don Hernando le gusta el jugo de naranja.`; fr `a1-07-sc1` "Say it is fine, or you cannot": `Oui, j'adore la musique !`. ga 39 of 2,518 (r3 11), fr 15 of 240 (r3 3). Cause: the `require` lines "say your name", "say it of yourself" match any "Tá mé ..." or "Я ...". Change: "say your name" needs is ainm dom / Is mise / меня зовут / Я + a name not in the word list; add the replies of the other turns of the same conversation as `not` lines (tools/lang-scenes, a test in test-lang-scenes).

**4. Keep mine discards a mistake the page has just named.** See the judgement above. Change: offer Keep mine only when the first hint was one of the "only where" kind (Not the model's wording, The model has another order / more / does not have), never after a named fault, and not in unit tests on a word in no list of the language. Where it is pressed after a named fault, keep the entry in Mistakes.

## MINOR
**5. Spanish typed lines: free order and cues still pass** (r3 faults 8, 9 not fixed): `insinuanda` Right (c1-03); `aprende hablando.` for `Se aprende hablando.` (b1-11); `trabajé Ayer hasta las nueve.` (a1-05 preterito); `no No, es caro.` (a1-06-t2); `es Ella médica` (b2-18-t1); `Soy enfermero.` for "(a woman)" (a1-04), `Soy soltero.` (a1-14); fix line `Juan es mi vecina.` Right (a1-16); `doscientos hectáreas` (c1-18); `Si tú fuera tú` (b2-10).
**6. Reading answers: a wrong article or ending round the short answer still counts** (r3 10, not fixed): es `la parque`, `las padres`, `el mitad`, `cinco añas`, `tres metras`, `cinco millones de` (es 15 of 86 tried); ru `On the wallа`.
**7. A word of a third language or of English gets no flag where the desk has no closed list:** es 1,717 of 1,755, ru 141 of 142, ar 136 of 136 get only "Not the model's wording at the second word." (`Und es mi hermana`, `Ключ в але`, `تَشْرَبُ coffee`). fr nl ga say "“pero” is not in the word list here" for half. With Keep mine this invites keeping it. Change: the same word-list line when the word is not in the course and not in the look-up (each desk has a look-up).
**8. nl ze/zij and je/jij are not graded equal** (fix-desk said they are; we/wij is): `Ze heet Willemien.` against `Zij heet Willemien.` false; `Hoe heet jij?` against `Hoe heet je?` false; told "check the pronoun" (34 right answers). fr on/nous likewise "check the pronoun" (42).
**9. "Next: <step>" on a step finished in the page does not go there:** it opens "Finished." with a second "Next" (es 620 lessons, 185 translations; every desk). Unfinished steps go at once with a toast. Either go on at once with the toast, or label the first button "Finish".
**10. Punctuation:** fr `a1-11-w1` "Start with Madame, Monsieur,." (r2 15, r3 14, not fixed).

## r3 faults, checked
1 button on other sentences and swaps: **fixed** (button gone; Keep mine instead). 2 "not" left out in conversations: **fixed** but es 21 of 284; possessive swapped: **half fixed** (es 60 of 145, ga 10 of 70). 3 verb hints from nouns: **fixed** (0 of 232 hints). 4 English and other words in conversations: **half fixed** (English halved; third-language words unchanged), nl a1-05 and ru a1-12 no longer seen; new other-turn cases (fault 3). 5 right answers not listed: **mostly fixed**, nl ze/zij not (fault 8). 6 English words known: **fixed** in effect (no button). 7 fix lines: **fixed** (Keep mine there). 8, 9: **not fixed**. 10: **not fixed**. 11 dictation "may be right": **fixed**. 12 empty tile: **fixed**. 13 raw markup: **fixed**. 14: **not fixed** for fr. 15: **fixed** (ru possessive refused).

## Checked and right
Next lands on the right step with the right label (4,792 presses), toasts plain, the unit test's main button held until checked, "Take the test" when lessons are done. "From earlier units": 4 questions in 698 lessons, all keyed right, outside the lesson count (es optional units have none, by the code). No "Mine means the same" or "may be right too" left anywhere. Feedback: no markup, no dashes, no codes; second misses show the marked line. Level checks, review (misses come back, put right go), unit ends, Home Continue as in r3.

## Not covered
Recording, audio to the end, rooms, grammar, verbs, search. The button probe is blind to the letter bars. Generator noise: some es "tense" variants swap a "no" (counted, but I judged by samples).

## Verdict
Excellent now: the courses play end to end with no key refused in 50,000 answers; Next flows; typed marking is strict and fair, a right answer outside the list is no longer called wrong, and real slips (verb form, ending, article) are named at the first miss in all six. Keep mine is clean in mechanics and honest where the page does not know.
Holding it back: conversations, where most Spanish and Irish slips still pass and are now praised as "Another good version"; Keep mine after a named fault and in tests lets a learner throw away exactly what review is for.
Next with more time: mark every accepted conversation reply against its model, run the typed form checks inside conversations, restrict Keep mine to "only where" hints, and add a word-list check for es ru ar.
