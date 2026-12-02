# ui, round 3: is it fabulous? Six desks, six phone apps, as a design director

Looked at pictures of: all six desk homes new and in use (1440), first lessons of all six from "I am new", every step kind of es B1 unit 5, ga B2 unit 3, ar, fr, nl, ru A1 unit 5 or 6, nav pages (es, ga, ar, nl), grammar and verb pages es and ar, dark theme in all six, "Larger", 1100 and 720 wide (720 stands in for 200% zoom). Six phones at 390 and 320 as "I am new" and as B1: welcome, home, Today, Verbs, Words, Phrases, Conversations, All games, Progress, Settings, a question and its correction in each, Talk packs and letter hubs in ru and ar. Keyboard: fr lesson, es gaps, ru test. Sizes and positions read from the page.

Verdict in one line: the phones are fabulous; the desks are correct, calm and tidy, but they look like a well kept manual, and the moment that matters most on the desk (being told you are wrong) is the weakest picture in the product.

## Already excellent, do not touch
- Phone homes, all six: each a place of its own (Juegos' blocks, Líofa's knotwork, Vlot's Mondrian, Ṭalāqa's arch), one big card, then tiles. Best screens in the product.
- Phone correction card: the whole sentence in 20 px bold with the answer underlined, English under it, one line of reason, Next always in the same spot. Phone conversations (name over the line, speaker in its own column, English under).
- Ṭalāqa and Svobodno letter hubs and "Learn" cards; the Pack screens with Latin under every line.
- Desk: es verb page (tener, nine tables, stem letters marked); story page (18 px serif, speaker names in the accent colour, 63 characters a line); grammar page with its boxed short answer; unit page with "Next" card and counted steps; unit test result grouped by lesson; dark theme in all six (better than light in ar and ru).

## Findings, ranked by how much they would lift the product

**1. MAJOR. Desk feedback: the right answer is the smallest thing on the page, in the error colour.** es `#/ch/b1-05/test/test`, `#/ch/a1-01/lesson/dlg-presentarse`, every desk. "Not quite. Answer: viviera." is 13 px in #a3261c under a 17 px box; "Answer: were." 13 px bold red. In Fluidez and Couramment the Check button is the same red (#b0222a), so red means both "do it" and "wrong". The phone already shows how: whole sentence, answer underlined. Change: under a miss, line 1 "Not quite" 13 px red; line 2 the full sentence 17 px serif ink with the right form underlined in green (#1f7a4d), the learner's word struck through beside it; reason 14 px. Right answers keep the 13 px green line. Same block in tests, gaps, translations, dictation.

**2. MAJOR. Six to nine filled buttons per lesson; on a test the wrong one ends it.** es impsubj: 4 Check + "I have finished this" all filled red; ga b2-03 l1: 8 + 1; fr a1-06 l1: 5 + 1. Unit test (es b1-05, ru a1-06, fr a1-12): "Check my answers" and "I have finished this" are both filled, 110 px apart; pressing the second first gives "18 questions are not answered" with "Go on anyway" filled, and the test is left unmarked. Change: Check becomes the outlined style (1 px ink, as Show answers); one filled button per screen, the last one. On tests, hide "I have finished this" until the test has been checked.

**3. MAJOR. The desks have no face.** First screen of fr, nl, ru, ar: a heading, two boxes and a link, content ends at y 475, the right 340 px (x 1054 to 1392) empty, no word of the language anywhere; the Arabic desk shows no Arabic letter before lesson 1 opens. The same app on the phone is a place you want to be in. Change: a 160 px band at the top of desk Home and Lessons in the phone's own pattern and colours (same SVG), with the name in both scripts as the phone has it ("Ṭalāqa طَلَاقَة", "Svobodno Свобо́дно"); in the empty right column, "Lesson 1 in six words": six words with sound. Ṭalāqa's sidebar is cold grey rgb(230,231,230) on warm paper rgb(243,240,230): make it the paper's own tint (#ebe4d2), as every other desk does.

**4. MAJOR, right to left. Arabic and its Latin are glued and reordered.** `desk/ar/#/grammar` (all 18 entries), grammar titles, verb page h1, "When to use it" lines. The Latin is added inside the right-to-left span (`.sndi` with `data-snd`), so it lands left of the Arabic with no space, "(kataba)كَتَبَ", and long ones break through the Arabic: "(al-muḍāriʿu wa nafyuhu" Arabic "wa l-mustaqbal)" on the next line; "(al-mabnī li-l-" Arabic "majhūl)". Change: render `<bdi lang=ar>…</bdi>` then a separate left-to-right `<span class=tr>(kataba)</span>` after it, a 0.3 em space, `white-space:nowrap` on the Latin.

**5. MAJOR. The page frame moves under the learner.** At 1440 the column's right edge is 1052 on lessons (dock open), 1226 on unit, listening, conversation, test, 1386 on story, translation and the nav pages: Previous and Next jump 334 px between steps of one unit. The dock opens on every lesson with an empty 145 px notes box. The end of a step offers "I have finished this" and "Back to the unit", never what comes next. Change: one column, 760 px of text, Previous and Next fixed at its right edge; dock closed by default (Notes in the top bar already opens it); at the end of every step a filled "Next: Story, Hello, Bogotá" in place of "I have finished this" (marking done on the way).

**6. MAJOR, zoom. At 720 wide (200%) the header eats the screen.** Home, Settings, Verbs, Grammar: name, nav, a full width "Practise on your phone" and search take 271 of 450 px; the title starts at y 315. Lessons 140 px. The word sheet at 720 takes 207 of 450. Change below 900 px: drop the phone button from the header (Home lists it), name and nav on one line, search as a 40 px button that opens; header at most 100 px; word sheet at most 40% of the height.

**7. MINOR. Phone question screens are half empty.** Words: the cue "life" is 20.8 px at y 136, answers start at y 543; 380 px of nothing on a 844 screen; after an answer it is the same. Juegos sets every question at 20.8 px, the other five at 24.8. Change: a one or two word cue at 34 px, centred in the space between the bar and the answers; sentences 26 px in all six.

**8. MINOR. Desk type: foreign words change face between question and answer.** Stems, stories, words lists are in the serif; the answer buttons ("Je mange du pain", "Soy de Canadá."), every typed box and the form tables in lessons (hablara, comiera) are in system-ui; in fr Match the English answers are in the serif. Change: anything with a foreign `lang` in the serif at 17 px, inside buttons and inputs too; English always in the interface face.

**9. MINOR. Matching exercise (fr, ru, ar, nl lesson 1) does not line up.** fr a1-01-l1: left items every 63 px, right every 49 px, so no pair sits on one line; each item starts with a stray "·" that turns into a 8 px letter (A, C, G) once joined; the wrong one reads "G ça va ? ×" in red. Change: two equal columns on one 48 px row grid; a joined pair shares a fill colour and a 20 px number disc; no dot before unjoined items.

**10. MINOR. Svobodno and Ṭalāqa phone corrections rely on colour.** Verbs, Words and Speak rounds: the chosen and right options are pink and green with no ✗ and ✓; the other four apps mark them. Same two apps: Settings uses filled pills "Play the answer after each question: on" (2 px apart) where the others have switches, and the letter hubs' "Listen" tile is the grey 🔊 emoji (r2 10 and 25, half fixed). Change: the shared marks, switch rows and drawn icon.

**11. MINOR. Desk conversation looks unfinished beside the phone's.** es b1-05 `scene/sc-u40-a`: name glued into the line ("Yesid: Tú eres…"), the speaker alone on its own line, "English" as 12 px plain text, Reply 8 px under the box, 60% of the screen empty. Titles are Spanish only ("Un barco propio", six per unit, also in the sidebar; "Dictation from the story Pagos en tintos"), against English first. Change: the phone bubble (name 12 px above, speaker in a right column, English line under on tap), English title with the Spanish under, 16 px between box and Reply.

**12. MINOR, right to left. Arabic gap rows are read across the whole page.** ar a1-05-1 Practice: English cue at x 365, the Arabic line right aligned ending at x 1027, 660 px apart. Change: in `[dir=rtl]` items, a block of at most 560 px, English above aligned with it.

**13. MINOR. 320 wide: two cuts.** Vlot B1 home: "A bit of everything" is cut in half by the black line of the Play card. Juegos B1 home: "Conversation / s" broken in the tile title. Change: Vlot label block grows with its text; tile titles 15 px below 360 wide with no break inside a word.

**14. MINOR. Phone Verbs setup is a field of chips.** juegos: 17 tenses, each chip followed by its own "?" chip of the same weight, 34 targets in ragged rows, starting under the fold at 844. Change: one 48 px row per tense: name, foreign name small, and a quiet "card" link at the right edge; selected rows tinted.

**15. MINOR. Irish word lists collide at B2.** ga b2-03 l1 Words: the speaker of "leaschathaoirleach" lies on "vice chairperson"; rows have three different heights in one line. Change: word and speaker as one unbreakable pair, the English column starts after it (min 40%), grammar note on a full line under both.

Outside my field, passed on: es b1-05 unit test, Fill the gap 7 to 9 (venir, ser, salir): typing "tuviera" gets "The model has another word… Yours may be right too", where a wrong verb was given.

## Round 2 ui items, checked on screen
Fixed: 1 (letters in the page, under the box), 2 (Latin and size in Ṭalāqa Today and packs), 3 italic (none seen), 4 (Practice moves focus to its heading), 5 (Esc closes the sheet; Notes in the top bar, floating button gone), 6 (letter tables large), 7 (smallest phone text 12.5 px), 8 (five sizes 12.5, 14, 16, 18, 22 plus 32.8 title; one left edge, 302), 9 (English above the letters panel), 12 for "I am new" (Today only; at B1 every tile still reads "A1 to C1"), minors 2, 3, 4 (one filled button, "1 of 8"), 9, 11, 13, phone 18, 21 (green panel in ru), 22, 26.
Half fixed: 10 and 25 (see 10 above), minor 1 English first (conversation titles still Spanish only, see 11), phone 17 (Vlot 320 cut, see 13), 3's grammar heading now left but new bidi fault (4).
Not checked: 11 (author note), phone vowels game size, minor 15 (grey "left empty").

## Not checked
Real iPhone, screen reader, sound, 200% browser zoom itself (720 wide stood in), a phone round to its end screen (the driver queue was long and my loop stopped early), the desk lesson end with all right, C1 pages, fr and nl grammar pages.

Counts: 0 BLOCK, 6 MAJOR, 9 MINOR.
