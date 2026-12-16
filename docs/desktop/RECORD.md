# What was built (30 Nov 2026)

Matthew approved everything in `PLAN.md` except the sync server (wanted, not yet) and asked for it end to end. All work is on branch `next`.

## The shape
- Each desk is an app of its own (name, icon, manifest, address): `desk/es/` Fluidez, `desk/fr/` Couramment, `desk/nl/` Vlot, `desk/ru/` Svobodno, `desk/ar/` Ṭalāqa, `desk/ga/` Líofa. No page lists languages; `index.html` opens Fluidez. The earlier Spanish app is `clasico.html`. Old `?lesson=` links go to the desk.
- `desk/` is the desktop shell (contract: `SPEC.md`). `desk/core` is language-neutral; `desk/<lang>` holds the adapter, theme, data, audio and workbench rooms.
- Classic progress, starting band and journal are copied into the Spanish desk on first open (`desk/es/migrate.js`); nothing old is changed.

## Spanish desk
63 main chapters and 34 optional deeper ones (the 87 in the plan counted both, before long ones were split), 599 lessons, all 219 story instalments, all 818 passages (200 in chapters, the rest on library shelves), 40 new longer texts for A1 and A2, 186 scenes, 988 writing tasks including the 875 never imported before, dictation, translation, there and back, chapter tests. About 7,660 recordings. Proofreader: 19 flags in 21,722 correct sentences (0.09%); the seeded error test is 69 of 69 but the seeds were not blind.
Lesson bodies: about 2,130 corrections. Every opening and side rule was rewritten and then reviewed.

## French, Dutch, Russian, Arabic, Irish desks
12 A1 chapters each: 36 lessons, a serial, texts, dictation, translation, scenes, writing, tests; outline, writer, native-reader judge, gate. A fresh second read of four judged chapters (about 4,350 strings) found no wrong-language errors, 23 refused natural answers or second right answers, 3 overstated rules.

## Phone apps
- Hoy / Today card in all six, fed by the desk (`tools/desk/build-packs.js`, `shared/hoy.js`), by hand or by code (`B1 4.3`) on another device.
- Backup with merge in all six (`shared/backup.js`). Voices for words and phrases in Juegos, Líofa, Vlot, Couramment (`shared/voice.js`).
- Juegos: six grammar tiles, 260 more A1 verb sentences, half the download gone. New tiles: Прилагательные, Muṭābaqa, Ceisteanna, Er hem ze, Vergelijken, Questions, Comparer. Every new bank was read by a judge other than its writer (the multiple choice tiles blind).

## How to rebuild
- Spanish: edit sources, `npx tsx tools/split-data.ts`, `node tools/desk/build-es.js`, `node tools/desk/gate.js es`, `node tools/desk/build-packs.js es`.
- Others: edit `tools/desk/src/<lang>/chNN.json`, `node tools/desk/gate.js <lang>`, `node tools/desk/build.js <lang>`, `node tools/desk/build-packs.js <lang>`.
- Voices: `tools/ar/vendor/venv/bin/python tools/desk/build-audio.py <lang>` then the build again; phone words: `tools/build-word-audio.py <es|ga|nl|fr>`. Russian requests fail about 60% of the time; the script retries.
- Checks: `node tools/desk/crawl.mjs` opens every page of every desk (3,321); `tools/test-*.js`.
- After phone app or classic changes run the app's bump-cache.

## Redesign, 1 Dec 2026 (`REDESIGN.md`)
Two fresh testers, then two more, then one, walked Fluidez with real errands; every blocking point was fixed between rounds. Home says the one next step; Lessons is a numbered contents page with English titles and counts (no time estimates: Matthew's ruling); a unit page is a path with "x of y"; one search box finds words, verbs, tenses, grammar questions and lessons; Grammar is a reference book with one complete page per topic (74 Spanish pages; the other languages built from their cards plus 38 authored pages); Verbs shows every form. A step gets a full tick only when every answer is right, shown or self-accepted. Every lesson links to "the whole topic on one page".
Builds added: `tools/desk/build-grammar.js <lang>`, `tools/desk/build-search.js <lang>` (run after build-es / build). Sound falls back to the phone app's recordings, then the browser's voice. Desk audio is 32 kbit.

## Open
- Sync between devices (plan stage 5 B): not built, as asked. Until then each browser keeps its own work; the code and the backup file are the bridge.
- No human native speaker has read any of the new courses, banks or corrections.
- Spanish lesson practice scripts and the sentence bank were not part of the truth review.
- "Send to Juegos" for saved words works only as a list to copy until sync exists.
- The published site is large (about 845 MB; Pages allows 1 GB). More voices should go in their own repo.
- A2 and above for French, Dutch, Russian and Arabic (Irish reaches B2 since 1 Dec).

## The voice pass (1 Dec 2026)
Matthew highlighted five pages in the review copy (tools/review, docs/desktop/REVIEW.md; 28 marks, filed as review/es/round-1.json). The rules drawn from them are docs/desktop/VOICE-GUIDE.md. All 599 Spanish lessons and the 180 lessons of the other five desks were rewritten to it (writers' brief: VOICE-PASS.md, three model lessons: tools/desk/voice-gold.json), and the 97 Spanish unit titles, goals and can-do lists.
- Spanish: `tools/desk/src/es/voice/<unit>.json` holds whole lessons and wins over everything build-es.js makes from the old sources; `_unit` is the unit's title, goal and canDo; `_test` carries changed questions into the unit test. To change a Spanish lesson now, edit that file and run build-es.js, build-grammar.js es, build-search.js es, build-packs.js es.
- Others: edited in `tools/desk/src/<lang>/chNN.json`.
- Again for a next round: `node tools/desk/voice.js export <lang> <dir>`, write patches, `check`, `apply`; `node tools/review/new-round.js es` files the marks and opens the next round.
- New sentences only: `build-audio.py <lang> --add` puts them in a small extra bundle.
- Not rewritten: grammar pages (already plain), stories, texts, writing prompts, conversations, the phone apps' own text. No second reader went over the rewrites; samples were read in the main session.

## Irish to B2 and the alphabet games (1 Dec 2026)
- **Irish desk:** 68 units (A1 12, A2 16, B1 18, B2 22), 208 lessons, a listening piece and a speaking page in each new unit, find-the-mistake work, 98 grammar pages, ten practice rooms, an Irish proofreader (desk/ga/proof.js). Decisions docs/irish/PLAN.md, rulings CONSISTENCY.md, checker VERIFY.md, briefs beside them. Sources tools/desk/src/ga (outline-*.json, ch13 to ch68, grammar-part1/2.json).
- **Líofa:** 13 new grammar games, a card per topic, 3,540 words, 1,418 phrases, voices for phrases and A1 and A2 words.
- **How made:** outline, one Opus writer for two or three units, machine checks (gate, verify.js), a second Opus reader against the Caighdeán 2017 and Ó Dónaill, three consistency passes, two learner walks and their fixes.
- **Rebuild Irish:** build.js ga, build-grammar.js ga, build-search.js ga, build-packs.js ga, tools/ga/build-rooms.js, gate.js ga, check-models.js ga, build-audio.py ga (AAC 20 kbit), build.js ga again.
- **Rebuild Levantine (lev):** gate.js lev, build.js lev, tools/desk/build-lookup-lev.js (the Verbs page and look-up: the units' verbs first, from tools/lev/course-verbs.js), tools/lev/make-grammar.js (grammar and search sources from the lessons), tools/lev/build-rooms.js (rooms data and the irregular tabs), build-grammar.js lev, build-search.js lev, tools/test-desk-lev.js.
- **Alphabet games:** shared/abc.js with russkiy/js/ru-abc.js and arabiya/js/ar-abc.js; spec docs/alphabet-games.md; tools/test-abc.js.
- **Open:** no human native reader; one pass of each reader only; the site is about 940 MB of 1 GB, so further voices need their own repo or re-encoding; the spoken quarter needs a partner; dialect accents cannot be voiced; An Gramadóir not used.

After any desk build also run `node tools/desk/link-audio.js <lang>` (listening and speaking pages reuse recordings); Spanish look-up: `node tools/desk/build-lookup.js es`. Panel work: docs/panel/RECORD.md.

## Irish B2 exam work and reading shelf (6 Dec 2026)
A review against TEG B2 found reading and listening light; four fixes, written by Opus writers and read by a second Opus reader (briefs docs/irish/B2-EXAM-BRIEF.md, B1-QUESTIONS-BRIEF.md, SHELF-BRIEF.md).
- **Exam texts:** one text per B2 unit is 555 to 653 words (`exam: true`, numbered paragraphs), with three sentences taken out (`gaps`, shown as [A] ……) and 10 TEG-style questions: which paragraph, which sentence fills each gap (plus a distractor), detail, attitude, implied, a word matching a definition.
- **Listening:** a second piece in every B2 unit (`<unit>-h2`): news bulletins in odd units, a talk with typed gaps in even ones. Every listening piece from B1 unit 10 on is heard once until the answers are checked.
- **Questions in Irish** from B1 unit 10 on (story, texts, hear), English behind an "English" button (`en`, `optionsEn`). In "which word means" questions optionsEn repeat the Irish on purpose.
- **Reading shelf:** `tools/desk/src/ga/library-a1.json` to `library-b2.json`, 24 texts (7,035 words) in 11 shelves on the Reading page, covering thin TEG topics (house buying, Irish media, Gaeltacht courses, the car, faith, measurements). English titles in desk/ga/titles.js, pieces in desk/ga/look.js TEXTS. b2-13-l3 has a set on special plurals after numbers.
- **Code:** desk/core pages.js and lesson.js (paragraph numbers, gap marks, D.qEn), build.js reads library-*.json for any language, gate checks gaps, exam, optionsEn and shelves; verify.js checks Irish questions and shelf files.
- **Audio:** 1,450 new lines, 22 MB AAC (`build-audio.py ga --add`). The site is about 977 MiB of 1 GiB: little room is left for more voices.

## Varied voices, first-open tour, tense drill (6 Dec 2026)
- Voices: tools/desk/build-audio.py gives every desk a pool of voices. Recurring characters (named speakers in 2+ pieces, not narrators or generic roles) get a fixed voice by rank of lines; every other piece takes a voice by hash of its id, so listening moves between voices instead of one for a whole level. Spanish 7 LatAm pairs, Arabic 12 Mashriq/Gulf/Egypt pairs, French 3+3, Dutch Fenna/Colette/Maarten; Irish and Russian have two voices each, widened with pitch and pace variants (-12Hz -15%, +10Hz -5%). `--plan` is a dry run (per voice: cached, new). ABAIR's dialect voices for Irish: request drafted at docs/irish/ABAIR-REQUEST.md, not sent.
- The free edge voice service refuses one voice for hours after heavy use (Maarten, Dmitry on 6 Dec). A full run drops lines that fail, so gate before committing; a refused variant now falls back to the same voice at plain pitch. Russian followed on 9 Dec.
- Tour: desk/core/tour.js, once per desk on first open (stored 'toured'), walks down the rail with a lit cut-out, one stop per menu item; Settings has "Take the tour again". Skipped under webdriver unless ?tour=1. Test: tools/desk/test-tour.mjs.
- Tense drill: every tense page in Grammar ends with "Fill it in yourself": about 4 irregulars from the page's own "Irregular verbs" tabs and 4 regulars, typed, graded as the Verbs fill mode, "Another set" after Check. Test: tools/desk/test-drill.mjs.
- Unit page: "I already know this unit" ticks every part (lessons, reading, listening, writing, test), so Home moves on. Home's rule is kept as it was (Matthew: the newest lesson worked sets the place).
