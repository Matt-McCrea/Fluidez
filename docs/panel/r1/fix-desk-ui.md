# fix-desk-ui, round r1

New files: desk/core/level.js (level check), desk/core/qr.js (QR squares drawn in the page, read once with a reader), desk/es/titles.js and desk/ga/titles.js (English of 287 story titles; all six index.html changed). Tests in tools/test-desk-core.js (about 2,300 new checks). Seen at 8141 in es, ga, ar (fr, nl, ru for one thing each), 1440 and 1100, light and dark.

## Rules now in core (all languages)
- Order of steps: D.order. In a unit of more than four lessons the story stands after lesson 3 and again after lesson 6. Home, Next, Lessons and the unit page use one rule (D.nextIn, D.nextStep).
- Place: the last lesson done or gone on from, or the starting place chosen (D.startAt). Story, reading, extra steps and tests never move it.
- Unit done: lessons and test. Lesson done: everything answered, ticked without pressing the button; answers only shown do not count ("6 seen, not done by you"). Test under two thirds: half tick; nothing answered: no tick.
- Saved: prog.got ([answered, all] of a lesson, [right, all] of a test), set.startAt, set.visit, set.away.

## Fixed
- ui-desk M1 (no button where a mistake is named or a word is another form of the model's; half of the meaning words must be there; "Counted as yours"), M2, M4, M7 (Home under the main card, number beside My work, by the day and not the hour), M10 (gap texts, hints; "The model has another word where you wrote ...", method 1c), M11 (English cue on its own line). M3 in search.js (coordinator): joining words dropped, a verb first. Minor 1, 4, 5, 6, 7, 8 (a sheet at the foot under 1180 px), 9, 10, 11, 12, 13, 14, 15. Minor 2: left aligned, plain. Minor 3: no guessed speaker.
- attention 3 (half tick, other order of questions and options each time), 6, 9 (set.after and set.k in lesson.js; build.js line; ga rebuilt, gate PASS), 15, 16, 17. ga b1-06-l1, b2-08-l1, b1-01-l2, b2-01-l2 looked at: each inline set asks only what stands above it.
- engage 1, 5, 6, 8 (unit end, #/end/<level>), 9, 10 (D.holds: the accepted words together, in order, not denied; reading and listening), 11, 12 (phone page, link and lesson end carry #A1-1.1), 13, 14, 15, 19 (es, ga).
- method 6: #/check/<level>, about 30 (6 pick, 10 gap, 9 typed, 5 heard from one voiced piece), in Spanish filled up with Translation lines; no mistake kept, nothing ticked, another draw each time; linked from the first page, Lessons and Home.
- learner-es-upper 2 (he dicho, estoy comiendo), 5; learner-es-zero 4, 11; learner-fr-nl 3 (no "check the spelling" on a word of the course), 5, 9; learner-ga 1, 2 (journal: flags before keeping, and in the kept entry).
- fix-hear-talk: labels, level page line (any level without listening and speaking pages). Who is who above the story, closed.

## Skipped
- Mix-ups levels: the contrasts carry no level. The order there is desk/es/rooms.js.
- Ligeadh chip, guess of title language (fix-desk-core): one word; no safe rule.
- Level check for es B1 to C1 has few picks (5, 3, 0) until the tests get new ones: gaps and typed fill it.

## Left for others
- Phone: read #A1-1.1 at start (nothing reads it yet) and offer the place.
- Data: two Irish titles used twice (An doras buí, An cupán céanna). es proof: "Yo soy muy cansado" and "La problema" not flagged on 1 December, 19:05.
- docs/desktop/RECORD.md: rebuild line needs link-audio.js.
- tools/desk/crawl.mjs could also open #/check/<level> and #/end/<level> (opened by hand: es, ga, fr, nl, ru, ar).
- gaeilge/sw.js cache version must be bumped after the ga packs (tools/ga/bump-cache.js, see final message).
No new lines need voices.
