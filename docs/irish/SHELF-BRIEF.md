# Reading shelf brief (Dec 2026)

The Irish desk gets a graded reading shelf ("More reading" on the Reading page), as the Spanish desk has: texts outside the units, read for pleasure and practice, each with questions. They also fill topics TEG expects that the units barely touch.

Read first: docs/irish/WRITER-BRIEF.md (its rules on correct Irish, glossing, distractors and checks all apply), docs/desktop/VOICE-GUIDE.md, docs/irish/PLAN.md, docs/irish/research-levels.md (sections 3.2, 4.2, 5.3, 5.4 and the text sizes in 8.4), docs/irish/VERIFY.md, docs/desktop/SPEC.md (the TEXT shape). Look at two finished unit texts of your band for shape and level (A1 tools/desk/src/ga/ch06.json, A2 ch20.json, B1 ch36.json, B2 ch62.json), and at the band's outline (outline.json, outline-a2.json, outline-b1.json, outline-b2.json) so you use what has been taught by the end of that band and gloss the rest.

## What to write
One file per band, `tools/desk/src/ga/library-<band>.json` (library-a1.json, library-a2.json, library-b1.json, library-b2.json): a JSON array (1-space indent) of shelf chapters, one per theme:
`{ "id": "lib-b2-home", "band": "B2", "n": 0, "library": true, "title": "Home and area", "goal": "", "canDo": [], "lessons": [], "story": [], "texts": [TEXT, ...], "dictation": [], "translate": [], "back": [], "scenes": [], "writing": [], "test": [] }`
TEXT ids `lib-b2-home-1` and so on. Every sentence has `x` and `en`; `s` on dialogue lines; `gloss` for words not taught by then; `band` on each text.
Questions: 6 to 8 per text, choose (3 or 4 options) or typed with `accept`. A1 and A2: questions and options in English. B1 and B2: in Irish, simpler than the text, with `en` and `optionsEn` (same order). At B2 some answers are implied, not stated.
Sizes (words): A1 60 to 160, A2 110 to 260, B1 220 to 420, B2 500 to 720.
Real text types, adult, concrete, worth reading; different people and places from the course serials. Facts about the real world (dates, institutions, places) only when you are sure of them, and few; otherwise invent a place or person. No dashes, no time estimates.

### Texts to write
- **A1** (5): opening hours and signs in a town; a café menu with prices; a postcard from the Gaeltacht; an email to a host family; a week's weather card.
- **A2** (6): a summer Gaeltacht course brochure for adults (classes, bean an tí, céilí, prices); a recipe (brown bread); an evening's TV and radio guide in Irish (invented programmes on TG4 and Raidió na Gaeltachta); an email to a garage about a car that will not start; a blog post on a local festival; a small ad for a flat to rent.
- **B1** (6): a profile of a sean-nós singer (invented) before a competition; a review of a radio programme; a letter booking an adult course in the Gaeltacht and the reply; a pattern day at a holy well (turas) told by a local; the car test and the garage, an email exchange; a cookery column with fish.
- **B2** (7): buying a first house (mortgage, deposit, survey, the bank); broadband and working from home in the country; Irish-language media and why people use them (opinion column; real facts only if certain: Raidió na Gaeltachta began in 1972, TG4 in 1996 as Teilifís na Gaeilge); leaving and coming to Ireland (emigration and immigration, two people's stories); a restaurant review; renovating an old cottage, with measurements (troigh, orlach: "dhá throigh", "trí troithe", "seacht dtroithe", sizes in metres too; check every form with lookup.js and tools/ga/vendor/caighdean-2017.txt); faith and practice in Ireland today, from three people (balanced, respectful).
Group texts into 2 to 4 themed shelf chapters per band with short English titles (for example "Town and food", "Messages", "Home and area", "Media", "Work and money").

## Checks
Write each file with the Write tool. Then `nice -n 15 node tools/desk/gate.js ga` (no errors in your file) and `nice -n 15 node tools/ga/verify.js --look <your file>` (every ERROR fixed or a real false alarm, each doubtful one looked at). Reread once as a native reader and once as the learner.
Own scratch folder only. No subagents, commits, stash, push, other files. Report in under 100 words: anything unsure (exact place), speakers you used.
