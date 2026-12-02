# fix-ru-ar-2, round r3 (learner-ru-ar)

All findings checked in the data and on the desk at 8141; true unless a line below says otherwise.

## Fixed
- 1 (BLOCK) desk/ru/lang.js, desk/ar/lang.js: every lesson's "... is wrong" line is read (bad forms in script and Latin, the good form after it). An answer that holds the bad form, in Russian or Arabic letters or in Latin, gets that line ("Я говорю́ ру́сский is wrong. Say ..."; "لَا هُنَا (lā hunā) is wrong, say ..."), also inside a longer answer ("Эмма говорит английский и русский"). The line most fully in the answer wins; an Arabic bad form that is a right word without its vowels (كَانْتُ, كَانَتْ) counts only when typed with them. Measured on other items' answers: 0 false hits in 1,208.
- 1 "Right, but look at the spelling" is never given for another real word: мой for мои (й for и), говорить for говорит (ь), брать for брат. мой/мои, твой/твои, свой/свои get "For more than one, my is мои, not мой", in Latin too (eto moy knigi).
- 1 ar "al shams jamil" was Right: plain Latin answer keys lost what the word may drop; now jamil is refused ("check the vowels and the end"). Cause also refused khair and kursi (tanween with shadda).
- "Yours may be right too" gone from both Latin hint makers. Where two small words of one kind differ the hint names it (check the preposition: ana fi al-madina); ru and ar give core their small-word kinds, so Russian and Arabic letters get the same.
- 2 ar hints: hādhā/hādhihi and laysa/laysat named (Latin and script); "the letters are right" no longer when letters differ (dh h was read as one h); al- in the wrong place named: "No al- here. hādhā with al- after it is this …", "No al- on a word with an ending", "al- goes only on the last noun of the pair" (العائلتنا, الكتاب سامي, هدى الصاحبة البناية, hadha al-bayt); -ka/-ki "who it is" only on a word that takes an ending in a line about you (not hunāka, dhālika).
- 3 every Latin line the desk prints is taken, typed plainly: the reading under a line and each word's own reading are now patterns too (zhyvú, sichás, pazhálsta, da svidániya, f Tómski, itásh, padyést); ar plain Latin keys (khayr, kheir), kursī. Test: all printed lines of both desks (2,207 ru, 2,482 ar).
- 9 a right Latin answer in Arabic shows "In Arabic letters: <script> (<full Latin>)", then the sun-letter or -ka/-ki note. Unit 4 rule made one: 3.3 now says Latin still counts (it did).
- 10 ru 4 translation: "до́ма at home" added to the words of 4.1, so the help list shows it, not дома́ houses.
- 14 "я незнаю" gets "that is two words"; "паппа", "улитса" "check the spelling"; "sahlan" for wa sahlan "something is missing at the start"; the missing word is told before the spelling.
- 16 Polish and Czech letters (cz, sz, č, š, ž, ł) and Arabizi 9 and 6 read as sounds; hints quote what was typed (9aba7, not abah).
- 6 arabiya Verbs: at A1 only I, you (m, f), he, she, we; plurals and the two from A2; every note names its person's ending ("For they: يَـ and ـُونَ").
- 7 arabiya phrases: good morning and good evening and their replies in Shāmī and Maṣrī as said (ṣabāḥ il-khēr, ṣabāḥ in-nūr, masa l-khēr / masa il-khēr, masa n-nūr / masa in-nūr); notes no longer "Same everywhere"; the ahlan reply note names bika, fīk, bīk.
- 8 arabiya Pronouns: A1 asks the endings of desk 4.1 (my, your m and f, his, her, our), their from A2; no our/their with clothes; no your (f) wife; the rule line names -ki, -nā (A1) and -kum, -hum (A2). (their husband went in fix-ru-ar.)
- 11 arabiya Conversations: each of the 16 has a woman's version (id-f, "You (a woman)", Sara), every form to and of her feminine in fuṣḥā, Shāmī and Maṣrī; other lines byte for byte the same.
- 17 arabiya Vowels: the article items also say the word keeps its own vowels; the shadda is shown on a carrier (ـّ), not bare.

## Skipped
- 12 ru lesson 1.1 split: not done. Its id and number feed set keys, Today codes (A1 1.2 ...) and the phone packs; a split renumbers all of unit 1 and needs a migration in core. Ola managed; the phone path is already in steps.
- Russian Conversations: roles are plain "You", but meet, hotel and home have a man's name or form (Марк, заброни́ровал, нае́лся); left, as the task named Arabic only.

## Left over (other owners)
- 4 Russian Today repeats: a0d01785312943489. 5 "I can read it" undo and confirm: ae1a9c72e9019a1dd.
- 13 a Latin attempt in a Russian-letters box still costs a try; 15 a line marked Right keeps Right after it is changed: desk/core (lesson.js, pages.js).
- 14 conversation 4 echoes the model, not what was written (gde moy ofis as Где офис?): scenes (ae6506d4405eab0a1).
- 7 after a right answer the other dialects show script only: arabiya/js (the tr per dialect is in phrases.js). 17 screen reader reads the asterisks of notes: arabiya/js.
- arabiya now lists both versions of each conversation; a "you are a woman" choice would be a UI change in ar-convo.js.

## Tests added
- tools/ru/checks/watch.js, tools/ar/checks/watch.js: every Watch out bad form of every unit in script and Latin against its good form; the learner's answers above; every printed Latin line; Pronouns and Verbs at A1.

## Checks
Gates ru PASS, ar PASS (6 old warnings); check-models ru 470/0, ar 536/0; test-desk-core 8847 good; test-desk-lookup 930/0; test-russkiy 14216 passed; test-russkiy-app 3443/0; test-arabiya 83799/0; test-arabiya-app 4627/0. bump-cache ar t129b7f76, ru t131a00a5. Browser (8141, fresh profile): ru 4.3 мой, ru 4.2 русский, ar 3.2 lā hunā, ar 3.2 hunak kursi huna as above.

## New lines needing voices
- arabiya phrases, Shāmī and Maṣrī: sabah صَباح الخير, sabah_r صَباح النور, masa مَسا الخير, masa_r مَسا النور (8 lines; they played the fuṣḥā before).
- arabiya conversations: 122 dialect lines of the woman's versions, listed in docs/panel/r3/fix-ru-ar-2-voices.txt.
