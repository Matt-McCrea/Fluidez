# Round 1, fix: listening and speaking (method 2 and 11)

## Done
- **One listening and one speaking page in every unit** of Spanish A1 to B1 (48 units), Irish A1, French, Dutch, Russian, Arabic (12 each): 108 listening pieces, 108 speaking pages. 5 to 7 English questions each (facts and inference, right answer spread, never clearly the longest; read in samples by me), 5 to 7 prompts each (1 to 3 of them said or asked by the learner), hints hidden, models.
- A listening piece is one of the unit's recorded texts, taken out of Reading. Spanish sources: tools/desk/src/es/hear-talk/<unit>.json (build-es.js reads them). Others: parts `hear` and `talk` of chNN.json.
- **No new sound.** Every listening line (1,164) and every spoken prompt (363) has a clip in the built packs; first models recorded whole in 424 of 638 (Spanish 148 of 298: B1 lessons have no voices), the rest are read as text.
- Prompts recorded in an earlier unit and the three moved texts: new tools/desk/link-audio.js <lang> points the unit's sound map at the other unit's bundle (no bytes added). Run it after build-es / build; a full build-audio.py makes it unnecessary. It can be run again safely.
- **Finding 11** (tools/desk/src/es/hear-talk/_reading.json): "Mi clase de español" to a1-06, "En la recepción" to a1-07, "En la estación de policía" to a1-10; one longer library piece in each B1 unit (115 to 148 words, the longest that fit: the B1 library stops at 148) and one in a1-03, a1-15 to a1-17, a2-14 to a2-16 so that two stay in Reading; all story and text questions of a1-01 to a1-06 in English with options.
- Gate: A1 of the authored languages must have 1 listening and 1 speaking piece (texts 1 to 2); Spanish A1 to B1 must have both; a listening piece may not also be shown as a text; every listening line and spoken prompt must have a clip; a model is recorded whole or not at all.
- All six built (grammar, search, packs) and gated: PASS. test-desk-es, test-desk-core, check-models ga good. 14 pages looked at on screen (two per language), play and model work, no page errors.

## Needed elsewhere
1. **desk/core/pages.js, part:talk** (about line 706 and 716): prompts with role `ask` are often "Say that...", not questions, but the page says "Ask it out loud", "Hear a model question". Use `Say it out loud`, `Hear a model`, `See a model`, `Hear another way`, `See another way`. Prompts may be statements ("Estoy muy cansado."): "Hear the question" would be better as "Hear it", "Show the question" as "Show it".
2. desk/core: "Listen first, text hidden" switch on story pages (method 2b); say on the level page that B2 and C1 Spanish have no listening or speaking.
3. Docs: add link-audio.js to the rebuild line in docs/desktop/RECORD.md.
4. Spanish A1 "Una hermana mayor y un hermano pequeño" (to be re-recorded) is not used as a model; no prompt uses a line of that list.

## Skipped or left
- B2 and C1 Spanish: no recordings, out of scope.
- "Las seis" (que te mejores): recorded serial line, fits the story; left.
- Optional units a1-15 to a1-17, a2-14 to a2-16 have few recorded lines: their prompts come from earlier units.
- A2 Spanish has few recorded questions about the learner, so half of the prompts there are "Say that..." with a recorded model.
- New target language written: about 240 short model sentences (es 130, fr 38, nl 28, ga 20, ar 16, ru 11). Read once by me, by no native reader. They have no voice (text only); none needs one.
- p-u1-cafeteria (a1-01) is set in Madrid; not changed (recorded).
