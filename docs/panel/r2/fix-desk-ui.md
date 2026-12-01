# Round 2 fixes: desk-ui (desk/core, index.html, theme.css, titles.js)

## Fixed
- **ui 1, 9:** the letters stand in the page under the box (under the sentence of a gap), one row, every language; nothing floats any more. English of a gap above the sentence. Writing box: letters under it.
- **ui 3, 6, minor 9:** Arabic never slanted (colour instead); name of a grammar page under its title at the left; letter tables 36 px; Arabic choices 22 px; cells stand on one line; one column of words; the speaker stays with the last word.
- **ui 4:** Explanation, Words, Practice move the focus. **ui 5:** word sheet: Esc closes and goes back to the word, page gets room under it, only the word in it, verb table beside the meaning; Notes button in the top bar; floating button gone.
- **ui 8:** five text sizes plus the title; one left edge for all pages and the search box.
- **Minor:** 1 English first for stories and texts in lists, pages, sidebar, buttons (titles.js: es 219 unit texts, ga 125, nl 3 added); 2 one number a lesson; 3 one instruction, English prompts in the interface face; 4 Speaking: "1 of 7", two rows, one filled button; 5 one line; 6; 7; 8 (file button, radio colour); 10 Russian in the reading face; 11 verb links under the table; 12 whole first sentence, help words as a list; 13; 14; 15 grey "Left empty."
- **engage 3:** words of a text closed ("Words in this text, 18"). **6:** Home starts at the next step; "Started, not finished: 8 steps"; after a weak test its mark and up to three lessons. **8** Check without a change costs no try. **9** own words: "Still to cover", never locked, half tick until covered or the model is seen. **10** last line of the part read. **15** "This page did not load" with a button.
- **method 1:** weakUnit as proposed, listening apart ("Listening: 2 of 5"), new sentence; under a third the level below is the main button. C1 check: 9 items with `from`, "Write it", "Rewrite it". **9:** a script that does not load: red line with Reload (all six index.html); Check says so too; first check waits for the word data.
- **learner-fr-nl B1:** `strictAccents` on set or item, or a set that says "accent letter", "every fada", "with(out) a fada", or an answer of one or two accented letters; French word data now loads after the first page, so a/à, ou/où, ferme/fermé are wrong in sentences too; Irish fear/féar in short answers. **B2:** under every reply that is no model "A good version", marked; a number asked for is needed. **M1:** below. m1 hints name article, verb, pronoun, whose.
- **"Mine means the same" / "may be right" (play-desk 1, 10, learner-ga 2, learner-es B1, fr-nl M1):** never when a content word is missing or extra, a word is in no dictionary, only small words or (fr nl ga ar) only order differ, small closed words differ (fr nl ga), another form of the same verb, ser/estar/tener/haber changed for one another, tú/usted against the cue, a lesson's "is wrong" line or fix item, or the proofreader finds something. Else offered on the first miss, in translations too. Hints give the "is wrong" line's own rule.
- **play-desk:** 2 sound buttons only with a clip, a phone recording or a voice (unknown ones stay hidden until known); 3; 6; 7; 8; 9; 10; 11 two thirds, all of two; 13; 14; 15; 16; 17; 18; 19; 20.
- **learner-ga** 3 (word data loaded, Check waits for it), 4, 9 (level check), 10, 18. **learner-ru** 3, 4, 5, 18. **learner-ar** M2 (Latin after an answer, where the item has tr), Latin typed left to right. **learner-es** B4 (tuvé: "closest form: tuve, no accent"; not taken in Fill it in, rooms, gaps), minor 12.
- `listenFirst: true` on a story opens it with the text hidden. Five hooks for ru-ar-2 (sound.js).

## Tests
test-desk-core: placing, strict accents, dots, 13 French and Dutch mistakes never "may be right", accents that make another word, no floating bar, five sizes, closed word list, lost script. crawl: #/check, #/end, #/review for every level, slanted Arabic, floating bar.

## Skipped
- engage 3, "Altamira" and others that give the next part away: story data. engage 5, learner-es minor 7: the review lines are the memory fixer's.
- play-desk 12, learner-es B2, B3, M3 (accent plus pronoun, clause order, categories): desk/es/lang.js or data. play-desk 21, 22: no change. ui 16: order of es Mix-ups is in desk/es/rooms.js.
- learner-es M4 "Words that may help" from words not met: needs a list of what each unit has taught; build step.
- learner-ru 19 (search "privet"): search data has no sounds.

## For others
- Room names in Dutch and French (desk/nl/rooms.js 139, 140; desk/fr/rooms.js 102, 103): Word order, Separable verbs, Dictation, Agreement.
- 618 Spanish library texts have no English title yet (desk/es/titles.js).
- test-memory: 4 failures in the phone rounds (ga fr nl ar: due items a median of 4 days late), not desk files.
No spoken lines changed.
