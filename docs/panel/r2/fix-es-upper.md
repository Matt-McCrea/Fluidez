# fix-es-upper, round 2 (method 5, 7, 8 a to c)

## Fixed
- **5 a** build: the last story of each A2 and B1 unit carries `listenFirst: true` (core already opens it with the text hidden).
- **5 b** The three listening pieces with the future perfect are replaced by voiced ones: b1-01 Yuli's talk (307 words, from a2-13), b1-06 "Para que el paciente mejore", b1-10 the Comuna 13 report (312 words, from a2-10). Seven English questions each. The old ones are reading texts of b2-05 and b2-03, where the tense is taught. `hear.unit` in hear-talk/*.json takes a recorded text of another unit (link-audio finds its clips, no new sound). a2-03, a2-10, b1-06 got a library text. Labels put right: a2-13, b1-06, b1-09, b1-12.
- **5 c** One long prompt (points in the prompt, hints, model of 77 to 107 words with English) at the end of all 31 A2 and B1 speaking pages: src/es/talk/a2.txt, b1.txt. Only grammar of the unit or earlier.
- **7** Seven full lessons, after checking that their words were in no lesson's list: nw-parientes-a1 (a1-04), nw-tiempo-libre-a1 (a1-06), nw-perdida-a2 (a2-03), nw-banco-celular-a2 (a2-08), nw-trabajo-b1 (b1-07), nw-arriendo-b1 (b1-10), nw-noticias-b1 (b1-13). Each with dialogue, 8 gaps, 3 further test questions, search words.
- **8 a** 76 cues of the c1-17 to c1-26 practice no longer name the Spanish word in a bracket; all natural fits accepted (about 400 more forms; kept within 48 a pattern). Brackets that say who is spoken to stay. One bracket in voice/c1-26 too, its alts.json key moved with it.
- **8 a** One text with eight gaps (69 to 104 words, no list, no brackets) at the end of the last lesson of all 49 B2 and C1 units: src/es/gap-texts.
- **8 b** A speaking page in all 49 B2 and C1 units: two questions to answer, one thing to say, one long answer (models of 100 to 132 words), text only, own recording: src/es/talk/b2.txt, c1.txt. Seen on screen: the page handles prompts without sound ("See a model").
- **8 c** A conversation for every B2 and C1 unit without one (17), and for b1-08 and b1-10: src/es/scenes/extra.txt, with replies that must and must not pass.
- Builder: tools/desk/es-extra.js (talk, gap texts, conversations, listenFirst), few lines in build-es.js.
- Test: tools/test-desk-es-extra.js: 2,153 replies, answers and models through the page's own grader, conversation code and proofreader; lengths; no bracket with the Spanish word; new lessons' answers.

Second reading as an editor: about 40 lines changed (este and aquel, estar por, ha quedado, dar abasto, a medida que, regionless words).

## Skipped
- Future perfect in early B1 *reading* texts (b1-01, 04, 05, 07 to 09, 11): the finding is about listening; they are recorded.
- c1-01 to c1-16 brackets: they name the structure to be practised, not a word among several.
- Gap brackets that give a verb for its form (c1-25 constituir, presentar).
- English under the B2 and C1 models: stories and texts of those levels have none either; every word can be clicked.
- Conversations for a1-01 and a1-02: no grammar to hold one yet.
- 8 d (C1 check): tests and level check belong to others.

## Needed elsewhere
1. desk/core/pages.js part:talk: "Say it out loud, then hear a model" and the two microphone messages say "hear the model" where no model has sound: "then see a model".
2. desk/core/home.js line about levels without listening: it asks for "no hear and no talk", so it disappears now; say only what is true of listening.
3. desk/es/proof.js: "Yo que tú no lo haría" is flagged (tú + haría); "morral", "botado", "potrero" are called misspelled.
4. The gap text is an ordinary gap set; a set flag to show it as running text would be nicer (desk/core/lesson.js): items in order, set title "A text with eight gaps: ...".
5. build-lookup.js es: run again (new words: arrendamiento, inmobiliaria, gotera, plomero, consignar, sim card...). bump-cache (data/packs.js changed).

## Voices
docs/panel/r2/fix-es-upper-voices.txt: 98 example and dialogue lines of the seven lessons and 8 lines of the two B1 conversations. Nothing recorded changed. All the rest is text on purpose.
