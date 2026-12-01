# ui, round 2: design and access, six desks and six phone apps

Looked at pictures of: all six desks at 1440 (home new and used, nav pages, lesson, verb and grammar pages; every kind of step in es B1, ga B2, ru and ar A1; practice rooms), es, ga, ru, ar, nl at 1100, es and ar dark and "Larger"; six phones at 390 and 320, two in landscape. Keyboard only: es, nl and fr desks, francais and gaeilge rounds. Pixel sizes and overlaps were read from the page. Overall: calm, consistent, and one family now. The phones are a great step up from r1. What I would be ashamed of is items 1 to 5.

## BLOCK

**1. The accent bar hides the task, in nearly every Spanish conversation (new kind of fault, desk).**
`desk/es/#/ch/b1-05/scene/...` "The list": the page opens with the box focused, and the floating á é í bar lies on the line "Your turn: Say yes, you're still working on the list". You read "...st, and ask him with usted to give you a hand." 21 of 24 scenes (A1 to C1, nine units) at 1440, also at 1100, and still so after Reply. fr a1-04: after the first reply the bar sits on the other speaker's bubble.
Elsewhere, tabbing through the boxes: es a1-01 `presente` 13 of 14 boxes covered (their own English cue, "I speak Spanish every day", or the next one), es b1-05 test 11 of 14 (13 at 1100: the next prompt), nl a1-04 l2 7 of 14 (the instruction), fr a1-04 l1 5, ga b1-04 test 5 of 14.
Fix: never float it. ru and ar already put the letters in the page under the box: do the same for es, ga, fr, nl, one row, directly under the focused box (under its English cue where there is one, see 9).

**2. Ṭalāqa phone: the biggest card on the first screen cannot be read by a beginner.**
arabiya, "I am new", home, Today, Start. "good morning" with four answers in Arabic letters only: صَبَاحُ الْخَيْرِ, صَبَاحُ النُّورِ, أَهْلًا وَسَهْلًا, مَسَاءُ الْخَيْرِ. No Latin, no sound, in the answers or in the correction ("Not this time. مَرْحَبًا hello"). The desk starts letters in lesson 3, and the Talk tab beside it shows Latin everywhere. The Arabic is also about 17 px with full vowel marks, half the size of the other games; in the correction it lies far right, English far left. Only a gap cue showed Latin ("ṣabāḥu ___").
Fix: in Today show the Latin under each Arabic answer and in the correction (the Speak rounds do it) until the letters are known; Arabic at the size of the round screens; a speaker in the correction, as in the other rounds.

## MAJOR

**3. Arabic is slanted on every grammar page.** `desk/ar/#/grammar/...`: 351 pieces of Arabic set in italic on 18 of 18 pages, also 7 pieces in 6 of 12 lessons I opened. Arabic has no italic: it is a machine slant, and it bends letters and vowel marks for people still learning them. "The past: did, was, used to", When to use it, all four lines. Fix: `font-style: normal` (and the accent colour instead) on any `[lang=ar]` in em, i, and the same for lists of examples.
On the same pages the Arabic name of the page is thrown to the far right of the screen, alone on its line, while everything else is on the left (الماضي at the right edge). Fix: inline after the English or left under it.

**4. Desk: Explanation, Words, Practice scroll but leave the keyboard behind.** es lesson 1: Tab to Practice, Enter. The page moves down 2,900 px; focus stays on the button; the next Tab jumps back up to "Play the conversation". The keyboard learner must Tab through every line of the explanation and every Save to reach the first question, so the buttons are no use to them. Fix: focus the target heading (tabindex -1), as "Skip to the page" does.

**5. 1100 wide: the word sheet takes nearly half of the page, hides the end, and Esc does not close it.** es a1-01 story ch001: click Bogotá. Sheet from y 430 of 800 for one line of meaning plus a notes box. Scrolled to the very end, the answers to question 5, and the finish button, are under it. Esc leaves it open (three tries). Fix: Esc closes it and returns to the word; bottom padding equal to the sheet while open; no notes box in the sheet when it was opened by a word.
With it closed, the filled red or blue "Word and notes" button floats over the bottom right of every page, also Home, Settings, Verbs and Lessons where it has no use, over text (tendrá in the tener table, the Erase warning), and is as loud as Start. Fix: put the quiet "Notes" button back in the top bar at this width; there is room.

**6. Arabic letters are taught at text size.** `desk/ar/#/ch/a1-01/lesson/a1-01-3` "Fourteen letters": each shape is 20 px, the dots 2 px, in rows 56 px high that are two thirds empty; ب ت ث ن differ only by dots. Same on the phone: game Vowels, four answers that differ by one mark 3 px wide (النَّافِذَةُ, النِّافِذَةُ...), 22 px type in 76 px boxes. Fix: 36 px in letter tables, 32 px in the answers of Vowels.

**7. Phone: type too small to read is everywhere beside the English.** juegos Words setup, measured: label "Tema" 7.3 px, "Theme" 9.9 px, 20 chip words ("El cuerpo") 9.9 px; home "Jugar", "Imir", "Игра́ть", "اِلْعَبْ" 10 px, level tags 11.2 px. The foreign word is the part worth learning. Fix: floor of 12 px, 13 for Arabic with marks; write the foreign name in the Play card as in the Today card.

**8. No type scale and no common left edge on the desk.** One lesson page (es `presente`) uses 14 sizes: 12.2, 12.5, 13.6, 13.9, 14.4, 14.7, 15.0, 15.2, 16, 17.3, 17.6, 17.9, 21.6, 22.4, 32.8; six of them differ by under 0.6 px, so nothing reads as a level. The lead paragraph is larger than the text of every section below it. Left edge of the title: Home, unit, My work, Settings, Practice 382; Lessons, Grammar, Verbs, Reading, story 302; lesson 296; the search box 345. The page jumps 80 px sideways between Home and Lessons, and the search box lines up with neither. Fix: five text sizes (12.5, 14, 16, 18, 22) plus the title; one left edge of 302 for all pages, search box included.

**9. Arabic and Russian: the letters panel comes between the sentence and its English.** ar a1-03-1, first gap: three rows of 37 keys (130 px) push "Where is the key?" under the panel, so the learner types without the question in sight. Fix: English cue above the panel (best: above the gap, always).

**10. Conversation bubbles on the phone: the speaker lies on the words.** arabiya and juegos "Ordering in a café": the button sits in the top right corner, exactly where an Arabic line begins (touches مَسا, فِنْجان, بَدَّك) and on the "?" of "¿Algo más?". It is also the grey 3D emoji, which looks foreign in all themes; rounds use a drawn icon in the app's colour. russkiy and arabiya show the emoji in packs, corrections and the letter games too. Fix: the drawn icon everywhere, on the name line (left for Arabic), with its own column.

**11. A note to the author is shown to learners.** juegos, Phrases, "How are you?", answer "¿Cómo estás?": under Right it says "Add (formal) in the English to ask for the usted form." Fix: take it out; look for others of the kind.

**12. "Games at your level" for an A1 beginner.** juegos, I am new: second and third tile are Preterite or imperfect and Subjunctive or indicative, tagged "A1 to C1"; first question of the former: "¿Cuándo ___? has ido / fuiste". Le or la: "Il a mal à ___ œil gauche". Fix: before the first unit with that grammar, show such games only under All games.

## MINOR

Desk
1. English names first: Reading in nl has Dutch titles in rows 1 to 3 (Een kaart zonder naam) and English after; es story titles Spanish first with English small under; es and ga reading texts no English at all ("Cad atá ag teastáil ó Bhaile an Chuain?"); rooms "Zinsbouw", "Scheidbare werkwoorden", "La dictée", "Accord". Phone, juegos levels: "A1 · Acceso, Plataforma, Umbral, Avanzado, Dominio" (the other five say beginner, elementary).
2. Same lesson, two numbers: Home counts the story in ("4 Story, 5 Greeting people"), unit and sidebar say Greeting people is 4.
3. Translation page: two instructions one under the other that disagree ("Check gives a hint first", "check them all together"; the button is Check all). English prompts there are in the serif used for the foreign language (also nl Zinsbouw).
4. Speaking: three paragraphs in three sizes, then ten buttons in six rows, Show hints smaller than its neighbours, three filled buttons at once (Hear it, I said it, I have finished this), and "7 prompts" where it should say "1 of 7". Put Hear and Show in one row, Your answer in one row, one filled button.
5. Story and reading: two grey notes (Read at a pace, Click any word) between the buttons and the text, one with keyboard instructions for all. One line; the rest in a title or help. "Words in this text" starts lower than the text in every language.
6. Writing and My work: 60 to 80 px of nothing between the task and the box; Checklist starts above the box.
7. Cramped pairs: Home "Level A1 beginner" and "You were last looking at" stuck to the button above; Settings "Text size" touching the Theme buttons. "Choose another lesson", "Back to the unit" look like plain text, not links.
8. Settings: browser's own "Choose File, No file chosen" and blue radio dots in red, green and square themes.
9. Tables: cells hang from the top, so with Arabic the Latin and English stand 10 px higher than the Arabic of the same row (letters, greetings, verb pages, grammar). `vertical-align: middle` or baseline. Arabic words list: four narrow columns twice; speaker drops to a line of its own; also es "¿Cómo te llamas?". No-break before the speaker; one column of words in ar.
10. Russian stress mark stands after its letter in bold names ("Ве́ра", "Анто́н" in stories) and in the Verbs search example ("сказа́ть"): the interface font has no such mark. Use the reading font.
11. Verb pages: "Fill it in" and "About this tense" wrap differently over each table, so tables in one row start at different heights (ru Past, nl all). Put the links under the table. ar: tense names left over two tables, right over the third.
12. Grammar index: every description is cut with "..." in mid sentence. ar first lesson: the Three kinds of Arabic table has no Latin. "Words that may help" (ar translate) is one string with = signs that breaks between a word and its meaning: make it a list.
13. "Larger" at 1100: "Practise on your phone" sticks out of the sidebar, cut by the line.
14. Vlot: accent bar rounded in a square theme. First page (es, ga): "Not sure? Take a level check" stands between "Or choose your level" and the levels.
15. Checking a set with one answer prints "You left this empty." in red 12 times, boxes red. Grey for empty.
16. es Mix-ups opens with "A hunch vs a formal possibility"; por and para still not near the top.

Phone
17. Touching: juegos "Take the short test" on the C1 card; Phrases "Choose your own phrases" on the last chip row (fr, nl); welcome "You can change it any time" on the last card (all but Irish). Vlot Play text sits on the black line. "First letters and little wordsAn chéad litir": no space (Irish All games).
18. "12 questions to go over" for someone who has done nothing; its button says ten.
19. Conversation rows "A1 · you": nobody can know it means tú. Write "informal".
20. francais correction prints "Il a mal à l' œil": no space after the apostrophe.
21. "Right" panel is amber in juegos and pale blue in Russian; green in the other four.
22. Russian and Arabic rounds: question centred, its hint and English link left, answers centred; others all left. Russian answers are in another typeface than the question.
23. Word test with the keyboard up (430 high): accent keys half under Check, "de 🔊" half under Next.
24. Text straight on the pattern: ar welcome and dialect note, ga and fr section notes. Plain strip behind it.
25. Settings "Voice: on" and "Game tones: on" look like the rows that open a page. A switch. Progress: 15 to 40 equal grey chips with equal dots and no key.
26. On opening a screen focus falls to the page body (nl, fr): the screen name is not spoken. Focus its title.

## Round 1 findings, checked on screen
- access B1 letters bar ru, ar: fixed (in page; see 9). B2, B3, ui-desk B3 gaps right to left: fixed (a1-03-1). B4 skip link: fixed (worked in es; present in all six). M1 rounds: fixed (an answer focuses Next, Enter goes on, the next question takes focus, verdict in a status line). M2, M3, M4, M5, M6: not checked. M7 words by keyboard: fixed at 1440; at 1100 see 5. M8 box borders: fixed to the eye, not measured. M9 and true 200% zoom: not checked. Minor 1 accent keys reachable: fixed, one Tab stop. 
- ui-desk B2 word meanings: la, está, Bogotá right. M3 search: "por para", "estar", "tuviera" right. M4 test result: fixed and good. Minor 1 anchors: position fixed, focus not (4). Minor 2: half. Minor 8: half, made worse at the end of the page (5). Minor 9: fixed. Minor 10: half (3, 9). Minor 12: half (Copula room still lists links). Minor 13: restore still the bare file button. Minor 14: "left empty" in sets, not fixed.
- ui-phone 1, 3, 4, 6 (but level names), 7, 8, 9, 16, 18, 20 (half, see 23): fixed as seen. 2, 5, 11, 13, 14, 15, 17, 19, 22, 23, 27, 29: not checked or not met again. 10: half (12). 12: end list lists misses (short round only). 21, 24, 25: not checked. 26: half (words still give no sentence). 28: half (24). 30: fixed.
- M8 and the whole phone layout hold at 320: no sideways scroll in any app, setup, question or correction.

## Works well, keep
One home pattern per family: one clear card, then small choices. Calm colours, each app its own place, themes hold in dark and in "Larger". Phone rounds: full sentence, English, reason, full width Next always in the same place; 320 wide is as good as 390. Setup screens with the start fixed at the foot. Unit test result grouped by lesson. Unit page and sidebar counts. Search. Empty states in My work are plain and say what to do. Focus ring always visible, no keyboard trap. Welcome screens.

## Not checked
Real iPhone and real screen reader, sound, recording, 200% browser zoom, fr and nl desks beyond a lesson, test, grammar index and rooms, C1 exercises, the 60 second round to its end, letter games in play, a full ten question round to its end (my script left early), weekly check, word tick lists. The laptop's queue was long, so some pages were opened once.
Counts: 2 BLOCK, 10 MAJOR, 26 MINOR.
