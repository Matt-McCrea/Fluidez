# ui, round 4: is it fabulous? Six desks, six phones, as a design director

Looked at pictures of: all six desk homes as new (1440) and as mid course (es B1, others after lessons), first lessons of all six from "I am new" with right and wrong answers, Show answers and Keep mine; es B1 unit 1 every step kind (story, reading, listening, dictation, translation, conversation with two replies, speaking, writing, unit test checked); ar A1 unit 5 test checked with Arabic and Latin answers; ar grammar, fr matching, ar practice at 720; homes and lessons at 1100 and 720; dark theme in es, ar, ru; all six phones at 390 as new (welcome, home, Play setup, a calm question, Words correction in es and fr, Packs in ru and ar) and at 320 as B1 (home, Today). Keyboard: fr lesson from the top, Practice jump, matching. Contrast measured by script on every text node of nine pages.

## Already excellent, do not touch
- The desk faces. Each desk now opens on a band in its phone's pattern (Juegos zigzag, Líofa cable, Couramment treillage, Vlot Mondrian, Svobodno scallops, Ṭalāqa strapwork) with the welcome word and sound, and "Lesson 1 in six words" fills the old empty right column. Fine at 1100 and 720, and in dark.
- One filled button per step: Check, Reply, Show answers are outlined; the step ends on a filled "Next: <step>"; the unit test hides "I have finished this" until it is checked.
- Previous and Next sit at x 923 and 1010 on all nine step kinds of a unit (measured): the frame no longer jumps.
- The second-try fix line: "Soy ~~del~~ de Toronto." in the reading face, right word underlined green, yours struck and muted. The best desk feedback so far.
- 720 header: one line, search behind a button; h1 at y 131 to 219 (was 315).
- Foreign words in the serif inside option buttons and typed boxes; matching on one row grid with numbered pairs; Arabic Latin now after the Arabic in grammar titles.
- Accessibility basics: skip link, a 2 px focus ring on every control tabbed, Practice moves focus to its heading, every input labelled (with its English), speakers named "Listen: bonjour", choices with aria-pressed. No text under 4.5:1 found on nine pages (light).
- Phones: homes, the correction card (sentence, sound, English, ✓ and ✗ marks, Next in one place), Packs with Latin under each line.

## Findings, ranked by how much they would lift learning

**1. MAJOR. "Keep mine" hides real mistakes, and does not look like a button.** es `#/ch/b1-01/test/test`, Fill the gap 2: typing "tuviera" for "Estará" offers Keep mine; pressing it gives "Kept, not marked" and the result drops that lesson from "To look at again" ("Saying what is possible", 3 of 3 became 2 of 3, "1 kept, not marked"). It is offered on every miss, plain wrong ones included (es a1-01 lesson gap "del" for "de"), and in every test (ar a1-05 test: 8 times). It is 14 px text with no visible border beside the speaker, so it reads as a caption; what it does is only in a hover title ("Leave this as you wrote it. It is not marked."), which keyboard, touch and screen reader users never get. For a learner who really wrote a good alternative it works; for a learner who is tired it is a quiet delete key for mistakes. Change: draw it as the outline button; put the meaning on the screen ("Keep mine, not marked"); in a test result, list kept items under "To look at again" marked "kept" instead of removing the lesson.

**2. MAJOR. A first miss speaks in two voices, and talks about a "model" the learner never saw.** es a1-01 `#/ch/a1-01/lesson/dlg-presentarse`: Your turn 3 "Soy en Canada" gets red "Not quite. Look at the second word: check the preposition." (good); Your turn 4 "¿Y usted?" (to a friend) gets plain black "Not the model's wording at the second word."; Fill the gap 2 "del" gets "Not the word in the model."; ar a1-01-1 Say it in Arabic "xx": "Not the model's wording at the first word." All four boxes have the same red edge, so the edge says wrong while the words say maybe. Change: every miss starts with the same "Not quite." head (D.missHead); replace "the model's wording" with what to do ("Look again at word 2."); keep the softer line only where the grader really may be wrong, and then without the red edge.

**3. MAJOR. In tests the right option is still unmarked (r3 1, half fixed).** es b1-01 test, Choose the right one 1: the chosen "No ✗" is marked, the right "Yes" button looks like the others; the answer is the 13 px line "Answer: **Yes**." under the row. Unanswered ones: "No answer. Answer: No." in 13 px. Same in ar a1-05 test. The phone marks the right option. Change: on check, give the right option the green edge and ✓ (as chosen right options already have); keep the line.

**4. MINOR, right to left. Arabic corrections sit on three different edges.** ar `#/ch/a1-05/test/test`, Fill the gap 1 to 5: the gap row is a 560 px block ending at x 925, the corrected line under it is right aligned to x 1037, and its Latin ("yarjiʿu"), the reason and Keep mine start at x 365. One item, three alignments; the eye has to find the fix line. Change: put `.fixline` of an rtl item in the same 560 px block as its gap row, Latin directly under the Arabic.

**5. MINOR. Desk conversations still have no speaker names (r3 11, half fixed).** es `#/ch/b1-01/scene/sc-u28-d`: Don Hernando's lines and the learner's own bubble carry no name; who speaks is only in a closed "Who is who". "Show the English" as a link and the spacing are fixed. Change: the 12 px accent name over every bubble, "You" over the learner's.

**6. MINOR. Phone question screens still half empty (r3 7, not fixed).** Juegos calm round: "How are you?" 20.8 px at y 136, options from y 543 on 844; Líofa "welcome" 24.8 px, options from y 551. Same in Words. Play setup: two buttons at the bottom, 350 px empty above. Change: a short cue at 34 px centred in the free space; sentences 26 px in all six.

**7. MINOR. Wide steps still break the one column.** es b1-01 translation: English cue at x 302, its box at x 800 to 1396, 500 px apart on one row; story: "The story so far" box runs to 1396 while its text stops at 1004, past Previous and Next at 1062. Change: translation rows as cue above box inside the 760 column; story boxes 760 wide.

**8. MINOR. Couramment phone: red means wrong and go.** francais Words, a wrong answer: "✗ Not this time" in red, then Next filled in the same red. The desk fixed this in r3 (Check outlined); the phone did not. Change: Next in ink or the green the other apps use on the correction card.

**9. MINOR, access. The desks ignore the device's dark setting.** With the system in dark mode all six desks open light; Settings offers only Light and Dark. Change: a third choice "Same as this device", the default.

**10. MINOR. 320 wide: Juegos still breaks a tile word (r3 13, half fixed).** Juegos B1 home: "Conversation / s" across two lines. Vlot's cut is fixed. Change: tile titles 15 px under 360 wide, `overflow-wrap: normal; hyphens: manual`.

**11. MINOR. Names and welcome lines disagree between desk and phone.** Phone headers "Свобо́дно Svobodno" and "طَلَاقَة Ṭalāqa" put the foreign script first; their desks say "Svobodno Свобо́дно", "Ṭalāqa طَلَاقَة". Phone welcomes: Líofa, Couramment, Vlot say "Learn and practise …", Juegos, Svobodno, Ṭalāqa "Practise …" (phones only practise). Change: Latin name first on the phone; "Practise … with short games" in all six.

**12. MINOR. Phone tiles at B1 carry noise and gaps.** Couramment: Phrases and Conversations have no French name while Verbes and Mots do. Juegos, Líofa, Couramment, Vlot: every grammar tile wears "A1 to C1" or "A1 to B2", which says nothing to a B1 learner (r3 noted, still there). Change: add "Phrases", "Conversations" names; drop the range or show it only when it excludes the learner's level.

**13. MINOR. Svobodno "The letters are under the box" when they are not.** ru a1-01-l1, Write it in Russian letters, "xx" in box 1: "Not quite. Type it in Russian letters. The letters are under the box." The letter keys show only under the focused box, so under box 1 there are none once you look. Change: "Click in the box: the letters appear under it."

**14. MINOR. Fluidez has two wordmarks.** Desk es: sidebar "Fluidez" in red serif, band "FLUIDEZ" in black spaced heavy capitals (the Juegos phone's mark). The other five desks use one face for their name in both places. Change: the band in the sidebar's serif, or the sidebar in the band's.

## Round 3 ui items, checked on screen
Fixed: 2 (one filled button, test finish held), 3 (faces), 4 (Arabic Latin in grammar), 6 (720 header), 8 (foreign face in buttons and boxes), 9 (matching), 12 (Arabic gap rows in a block; but see 4).
Half fixed: 1 (the second try and Show answers now show the full line; the first miss and test choices do not: 2, 3 above), 5 (Previous and Next steady; translation and story still wide: 7), 11 (5 above), 13 (Vlot fixed, Juegos not: 10).
Not fixed: 7 (6 above), the "A1 to C1" tile range (12).
Not checked: 10 (ru, ar phone ✓ ✗ on two line options), 14 (phone Verbs chips), 15 (Irish B2 word lists).
New with the fixes: Keep mine's look and its effect on test results (1); fix line edges in Arabic (4).

## Not checked
Real iPhone, screen reader, sound, browser zoom itself (720 stood in), dark in ga, fr, nl desks, desk lesson end with all right, C1 pages, phone round end screens, Talk packs played through.

## Verdict
Excellent now: the desks finally have faces; each of the twelve apps is a place of its own and they still read as one family. The step frame is calm (one filled button, steady Previous and Next), the second-try correction is as good as the phone's, and the keyboard and contrast basics are solid in all six desks.
Still holding it back: the moment of being wrong. On the desk a first miss can say "Not quite" with a reason, or "Not the model's wording" with none; a right option in a test is not shown; and Keep mine, unlabelled, lets a mistake vanish from the test's list. Learners judge an app by how it tells them they are wrong, and this is the one place where the desk is still not as clear as the phone.
Next, with more time: one miss block everywhere (head, reason, then the full line after the second try, right option marked), Keep mine as a real button whose kept items stay listed; then the phone question screens (big centred cue) and the last two layout gaps (translation rows, Arabic fix lines). After that it is fabulous.

Counts: 0 BLOCK, 3 MAJOR, 11 MINOR.
