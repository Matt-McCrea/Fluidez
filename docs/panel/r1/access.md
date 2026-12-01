# Round 1, access: keyboard, screen reader, contrast, zoom, script input

Driven with the panel driver (desk 1440x900, 1280x720, 1024x768, 720x450 = 200% zoom, 320 wide; phone 390x844). Contrast was computed from the page for every text node on home, lessons, grammar, verbs, reading, practice, my work, phone, and the first lesson, story, text, listen, translate, scene, write and test page of all six desks, light and dark, and on the phone boards and some rounds. Code was read only to confirm causes.

## BLOCK

**B1. Svobodno and Ṭalāqa desks: the letters bar never appears.** Focus any answer field. Arabic: 56 of 56 fields, Russian: 43 of 43, at all three desk sizes. `desk/ru/#/ch/a1-01/lesson/a1-01-l1`, "Say it in Russian. Type the word in Russian letters." With no Russian keyboard the learner cannot answer the first lesson. Arabic also takes Latin spelling, but "Write the word" (a1-01-3) asks for letters. Spanish and Irish: 0 of 17 missing.
Cause: `placeBar` in `desk/core/core.js` hides the bar when it finds no free rectangle. 33 to 40 keys in one row (up to 92vw) never fits.
Fix: for a long alphabet do not float it. Put the bar in the page under the focused field (a row after the field, `max-width:100%`, wrapping). At the least, never set `visibility:hidden`: use the spot with the least overlap below the field.

**B2. Ṭalāqa desk: gap sentences run left to right.** `desk/ar/#/ch/a1-03/lesson/a1-03-1`, "One word is missing" 2: the screen shows البطاقة at the left, then the box, then الصندوق at the right. Read right to left it says "the box ___ the card" for "The card is in the box". Also `a1-01-1` "Finish the phrase" 1 to 7 (ṣabāḥu ___ shows the box before the word). 250 gap items in the course.
Cause: `lesson.js` about line 187: the `div.q` has no `dir`; each half is its own rtl span.
Fix: set `dir` and `lang` of the target language on that `div.q` (English cue lines stay ltr). Check the same in `pages.js`, test and rooms, anywhere a sentence is split around an input.

**B3. Ṭalāqa desk: "Put the words in order" builds the sentence left to right.** `desk/ar/#/ch/a1-03/lesson/a1-03-3`, help says "Build each sentence from the right." Pressing الكتاب, على, المكتب puts them at x=366, 436, 488 and it is marked "Right". Read as Arabic it says "the desk on the book". 73 items.
Fix: `bank.dir = out.dir = D.lang.dir` in `mkOrder` (`lesson.js`), and the same for `.slots` and `.chips` in rooms.

**B4. Fluidez desk: "Skip to the page" destroys the page.** First Tab stop on every page. Press Enter: the address becomes `#page`, the lesson is replaced by "Nothing here yet." The router takes `#page` as a screen.
Fix: make it a button that focuses `#page` (tabindex -1), in core, for all six desks (see M3).

## MAJOR

**M1. Phone rounds say nothing to a screen reader.** `gaeilge` Lenition and eclipsis and Words, `juegos` Ser o estar and Palabras: 0 live regions during the round; after a wrong answer nothing is announced, focus stays on the pressed option, and the correction is further down. Right answers move on in 170 ms, silently, and focus falls to the page body, so each question costs 2 to 3 Tabs from the top again. The alphabet games and Hoy move focus to Next, so "Next" is spoken and the verdict is not.
Fix in each `gameround.js` (and `shared/abc.js`, `shared/hoy.js`): one hidden `role=status` line in the shell: "Right." or "Wrong. Answer: phionta. Reason." A wrong answer focuses Next; a new tapped question focuses the prompt (tabindex -1). Do not move focus in typed rounds, the keyboard would drop.

**M2. Enter hits the wrong thing during a correction.** Same games, all `gameround.js` copies. Focus the speaker button in the correction and press Enter: the sound is not asked for, the correction closes and the next question comes. Focus ✕ "Leave the round" and press Enter: you stay in the round and lose the correction. Reproduced in gaeilge and juegos.
Fix in `onKey`: return if `document.activeElement` is a button, link or input other than the typing box or `document.body`. The wrong option just pressed must count as body: focus Next (M1) solves it.

**M3. Desks: each page change leaves a keyboard user at the top with no word said.** After Next, focus is on the body, the title is still "Fluidez: Spanish" (the same on every page of a desk), nothing is announced. Reaching the lesson takes 31 Tabs in `es` a1-01. No skip link in ga, fr, nl, ru, ar.
Fix in `route()`: after drawing, set `document.title` to the page's h1 and the app name, and focus the h1 (tabindex -1, no outline, `preventScroll`). Skip the focus on first load. Then B4's button in all six.

**M4. Desks: the lesson summary is re-announced at every key.** `sumNode` in `lesson.js` is `aria-live` and is rebuilt on each change. Typing 17 letters made 144 live changes of "How this lesson went, 5 of 27 done...". Each choice does it too. Nobody can work with a screen reader on that.
Fix: remove `aria-live` from `sumNode`.

**M5. Desks: verdicts are not tied to their question.** Check speaks a run of "Not quite. You left this empty. Right." with no numbers. Going back to a wrong field says nothing. A wrong match is only a ✗: its feedback line stays empty.
Fix: `.fb` not live; the set's one status line says "2 of 5 right. Look at 1, 3 and 4." Give each field or option group `aria-invalid` and `aria-describedby` the `.fb` id. Match: feedback text "Not this one."

**M6. Foreign text is read with an English voice, English with a foreign voice.**
Desks, all six: choice options (`.opt`) are not tagged. "Dia is Muire duit", "Goedenavond", "صباح النور" are `lang=en`. Also every `<b>` word in explanations, rule lines, model dialogues, speaker names, headings, grammar lists, reading titles and "Answer: ..." feedback.
Phone: `juegos`, `gaeilge`, `francais`, `nederlands` are `<html lang="es|ga|fr|nl">` while most or all of their text is English: "Learn and practise Irish with short games" is read in Irish, and Android offers to translate the page. In `juegos` the English glosses are untagged too.
Fix: phone `html lang="en"` (juegos stays es only as long as its interface is Spanish), `lang` on prompt, options, chips, input and answer in `gameround.js`. Desk: `lang`/`dir` on an option from a data flag or a rule; for ru and ar one helper (as `UI.mixed` in arabiya) that wraps each Cyrillic or Arabic run after render. That also gives these runs the reading font: in the Svobodno rules column the stress mark now stands after the letter ("Москва ́is"), and Arabic in explanations is too small to see the vowel marks.

**M7. Desks: looking up a word needs a mouse.** "Click any word for its meaning": the words are spans with no tabindex and no key (105 on `es` p-u1-cafeteria). Fix: one Tab stop per paragraph, arrow keys move from word to word, Enter looks up, the answer goes to a status region. The search box stays as the other way.

**M8. Desks: answer boxes can hardly be seen (1.4.11 asks 3:1).** Border against what is around it, light / dark: ga 1.64 / 1.66, fr 1.57 / 1.46, ru 1.71 / 1.71, ar 1.70 / 1.68, nl dark 2.44 (nl light 17.4). Fill against page 1.0 to 1.4. `es` is done right (3.9 / 4.1) through `--ctl`.
Fix: move `--ctl` and `.field,.btn,button{border-color:var(--ctl)}` from `desk/es/theme.css` to `core/desk.css`, with a value per theme.

**M9. Desks at 200% zoom: two screens of menu before each lesson.** 720x450: the lesson starts at y=929 in `es` a1-01 (749 in ar), on each page, as each page scrolls to the top. Fix: at 820 px and less hide `.chnav` or fold it in a closed `details`; the "Previous / Next" bar is already there.

## MINOR

1. The accent keys of the desk bar (tabindex -1) and of the phone bar listen to `mousedown` only, so keyboard, switch and voice control cannot use them. Add `click` (with `detail === 0`) and let them take focus.
2. Focus drops to the body after: Show answers, the last word in "Put the words in order", "Check my answers" in a unit test (result is off screen below), "I have finished this" when the lesson is complete (this last one from the code: the button is hidden). Move it to the status line, the result heading, the panel button.
3. Under 1181 px the closed side column can still be reached by Tab (Close, "Notes for this page" off screen). `visibility:hidden` until `.open`. The "Word and notes" button covers Save buttons while tabbing: `scroll-padding-bottom:70px`.
4. Search has `role=combobox` but no `aria-controls`, list roles or `aria-activedescendant`; arrow keys are silent.
5. Listening steps (`ga` a2-01 hear): a deaf learner must press Check on empty answers before "Show what was said" exists. Show the button from the start. The other listen and speaking pages have "Show the text" already.
6. `gaeilge`: reduced motion is not respected (shake .3 s, rise .9 s, urgent clock): its rule aims at `.g-round`, the round is `.g-shell`. The other five are right. Copy the `*` rule.
7. `juegos`, `gaeilge`, `francais`, `nederlands`: the game tones cannot be switched off ("Voice: off" leaves them). russkiy and arabiya have "Game tones". `GS.setSilent` exists, no button calls it.
8. "Voice: on" has `aria-pressed=false`, "Voice: off" true. Drop `aria-pressed`.
9. Hoy "Where are you on the course?": three selects and the code box have no name (label not linked). Muted labels 4.14:1 on francais.
10. 320 px (400% zoom): lessons scroll sideways, 348 px, from `.words2 minmax(330px,1fr)`. Use `minmax(min(330px,100%),1fr)`.
11. Líofa desk, dark: the name "Líofa" is 1.55:1 (`.brand b` fixed colour).
12. russkiy and arabiya Speak: "locked: pass pack 1 first" is 2.07:1 and 2.70:1 (opacity). It is the text that says what to do. Keep it full strength.
13. Gap boxes are named "Missing word for: <English>": the sentence with the gap is not heard. Add it to the name.
14. Unit tests: "Answer: Bonjour, madame..", "Enchantée..", "s'il vous plaît." : double full stops (`answerHtml` adds one; `D.dot` exists).
15. Phone round counter shows "2 / 10" while the correction of question 1 is open.

## Works, do not break
- Text contrast: no failure in six desks in light and dark (one brand name apart), in the boards, or in the gaeilge, juegos and alphabet screens measured.
- Focus ring clear on every stop seen. Every desk control has a name. No keyboard trap. No desk sound plays unasked; phone voices only after an answer.
- A desk lesson can be worked whole by keyboard: Enter moves from field to field, ⌘K, arrow keys in tabs (code), order and match by Enter. Match says its pair in the label.
- "Right" and "Not quite" are words, not only colour. Text size (Normal to Larger) scales everything. 200% and 320 px stay in one column, except MINOR 10. Phone boards hold at 320 px with 200% text.
- Arabic answer fields are rtl, with the Arabic font; options with Arabic and Latin keep their order. arabiya and russkiy tag their native text well (one Hoy label apart).

## Not checked
No real screen reader (names, roles and live changes read from the page). No Windows high contrast. Phone: typed rounds with Cyrillic or Arabic, conversations, Speak rounds, the drawing games by keyboard, and a round to its end were not driven. fr and nl rounds: code only. Grammar pages, rooms and writing: contrast and lang only.
