# fix-es-scenes, round 1

## Fixed
1. **Conversations (attention 1).** All 186 served scenes, 1,024 turns, read turn by turn. What a reply must say now stands in tools/es-scenes/*.txt (format at the head of lib.js); apply.js writes it into data/scenes/*.js (require, accept, intent, free). Each turn asks for 1 to 3 things by content, with every natural wording, accents and capitals free; labels are plain English and never the Spanish phrase unless the prompt names it. Five learner replies and two wrong ones a turn: tools/test-es-scenes.js runs 10,544 replies and models through the page's own accepted(), cut out of desk/core/pages.js. The five replies and the models are checked without the model list, so they prove the checks, not a match. 63 further replies I made up afterwards for 45 turns: 2 refused, both fixed. The old tú check read Tomás, disculpas, formas, siéntese as tú: replaced by a closed list of tú words. About 130 models that did not do what the prompt asks replaced; a few English prompts that named a form with no need, or the wrong sex, rewritten. Core has `t.free` (thank you).
   sc-u32-c first turn: all four refused replies of the report pass.
2. **B2 1 to 12, C1 1 to 10 picks (attention 7).** 1,083 items new of about 1,190: a situation and three good Spanish lines that differ in meaning or register, or an inference the taught phrase decides. Blind test by a second reader: 1,081 of 1,083 the same answer; 23 notes, 18 items changed (Spain phrases, a second right answer). Right answers at 356/369/358.
   Unit tests there: their picks were the old ones; now each lesson's last pick or two is taken out of the lesson and stands only in the test.
   Stories: all 50 of B2 (2 English, 5 Spanish) and 45 of C1 (all Spanish) have 7 questions, mostly on what is implied.
3. **Order of sets (attention 10)**, in build-es.js for every level: pick, gap, order, write, own words. "The present tense": 15 gaps, one for each person and ending.
4. **The story so far**: tools/desk/src/es/story-so-far.json, on ch039, ch083, ch125, ch175, nothing of the part being read.
   Other desks: the boxes told their own part. Each recap now stands one part later; missing ones written (fr 11, 12; ru 5 to 7; ar 5 to 7; ga 5 to 10; nl 2 to 12). ga A1 and a2-05, a2-06 had the same fault.
5. **A1 endings** (engage 7): fr (the third name is Théo's), nl (the red cupboard was for the dolls), ru (key 8 is the key of house 8, and now Emma's). Arabic already closes (the last card starts Nora's own game): left.
6. Asked for later: c1-05 Madam Minister (both), c1-23 atento, b2-11 usted/tú/ustedes apart, c1-24 and c1-25 portátil out, computadora in; "Si tú hubieras cocinado tú" was in data/bank/B2.js.
Test for 2 to 5: tools/test-es-exercises.js.

## Skipped
- A wrong reply that uses all the right words (who likes what swapped) cannot be refused by patterns: let through on purpose.
- Boxes "Last time" on every Spanish part: not asked, only the first of a level.
- Story contradictions (recorded lines, not language): Hernando at the café since 1980 (ch137, ch138) or 1984 (ch155, ch160); hotel of 8 floors (ch136) or 12 (ch155); Duarte 15 years (ch129) or 11 (ch141); marriage "nunca fue" (ch138) but a wife (ch165 on); Wilson Bermúdez (ch209) has a name of two others. For the owner.

## Needed elsewhere (lesson text, not exercise sets)
- Spain words without a label: c1-09 task-c1-precision (caer en picado, por los pelos, un frío que pela, embutidos, mozo in the model), c1-08 agujero en el estómago, perder los nervios, dar pena = be saddening, c1-06 and c1-03 Faltaría más, c1-02 he sabido por, No he entendido bien, c1-04 Ya, ya / Ya, claro / Pues vaya negocio, b2-09 gn-carta model (Barcelona, S. L., licenciada), deberes, zoo, Faltaría más; b2-08 recién + verb; b2-12 pasar sueño.
- b2-10 fn-introducir-nuevo-tema: "Particularmente, me interesa" glossed "I'm particularly interested"; "Yo iré, especialmente, el lunes".
- b2-11 fn-deseos: ¿Tienen previsto...?, ¿Qué están planeando...? labelled vosotros, Spain; they are ustedes.
- b2-09 gn-reclamacion: the model has Asunto after the greeting, the lesson says before. c1-02 task-c1-verbos model: supongo que ... lo habría intentado should be habrá. c1-05 Les / Los invitamos.
- c1-01 "está por terminar" also means "about to finish" in Colombia.
- bump-cache for clasico (data/scenes, data/story, data/bank changed).

## Voices
docs/panel/r1/fix-es-scenes-voices.txt: ends of fr, nl, ru (9 lines), one story line (Los tenía en la cabeza), and the new lesson lines. The lesson lines are many; leave them to the browser voice unless there is room.

Checks: build-es, gate es PASS, gates and builds fr nl ru ar ga PASS, grammar, search, packs; test-es-scenes, test-es-exercises, test-scenes, test-desk-es, test-reading-day, test-hoy, check-models es, split-data: all good.
