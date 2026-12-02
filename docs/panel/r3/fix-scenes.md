# fix-scenes, round r3: conversations, About you and writing checks of ga, ru, ar

Cause, as ling-fr-nl B1 and B2 found for fr and nl: turns without `free` fell back to "covers half the words of a model", and most had no or weak `require`. So right replies in other words were refused and replies that said the opposite passed.

## Fixed
- Every turn of every conversation: ga 444 turns (all 68 units), ru 60, ar 60. Each turn is now `free` with `require` by content: 1 to 4 things it asks for, every natural wording (all three Irish dialects, synonyms, short answers), and `not` lines for the opposite, the wrong person or tense where the turn names it, and the unit's typical slip (tú for vous in ru, feminine for masculine in ar, ní for tá in ga).
- Source: tools/lang-scenes/{ga-a1,ga-a2,ga-b1,ga-b2-a,ga-b2-b,ru-a1,ar-a1}.txt (format in lib.js; Irish mutations and long marks free on every word, Russian stress and ё free, Arabic written with vowels so Latin can be matched). tools/lang-scenes/apply.js writes them into tools/desk/src/<lang>/chNN.json.
- desk/ru/lang.js and desk/ar/lang.js: check type `none` (a reply must not say it; ru through the Latin-to-Cyrillic reading). desk/ar/lang.js: type `say`, a phrase in either script with wa, fa, bi, li, al before it and the case ending free in Latin.
- Five right and three wrong replies a turn (ga 2,640 and 1,332; ru 414 and 180; ar 435 and 180), each right reply passing both the checks alone and the page as it is (with models), in tools/test-lang-scenes.js, which runs the page's own accepted() and D.check cut out of desk/core.
- About you and writing: 45 tasks (15 a language), two natural texts each by a writer who did not see the checks (tools/lang-scenes/texts.txt). Lists widened where they refused: ga opinion lists in 14 items (cheapaim, shílim, measaim and the rest), what you do, when, dates in digits, genitive after comhair/aice/na, need (de dhíth), nearly (beagnach, dóbair), withdraw, proverbs, examples; ru a season you like (нравится), two infinitives after люблю also in Latin; ar there is (يوجد, في شارعي), every day, sometimes, many, few (also in Latin), together (معا), letter openings, reasons. ar a1-12-w2 prompt now asks for the reason its list checks.

## Rates, before (sources of HEAD, page code of today) and after
| | right refused | wrong accepted | own texts with a check unticked |
| ga | 1378 of 2640 (52%) to 0 | 194 of 1332 (15%) to 0 | 15 of 30 to 1 |
| ru | 66 of 414 (16%) to 0 | 75 of 180 (42%) to 0 | 3 of 30 to 1 |
| ar | 91 of 435 (21%) to 0 | 28 of 180 (16%) to 0 | 11 of 30 to 4 |
The texts still unticked are meant to be: a task that names a form the text does not use (autonomous form, a reason with لأن), Привет and тебя to a stranger, lines without full stops ("f" lines in texts.txt test that they stay so).
Held out: 150 turns answered by another writer who saw no checks (2 right, 1 wrong each). Before: ga 58 of 180 right refused (32%), 5 of 90 wrong passed; ru 2 of 60, 2 of 30; ar 3 of 60, 2 of 30. With the new checks, before looking at these: ga 13 of 180 (7%), 2 of 90; ru 0, 0; ar 0, 1. Those 16 fixed (run: --extra <file>).

## Skipped
- A reply with all the right words but who does what swapped cannot be refused by patterns (ga b2-06 t7, b2-10 t5): let through on purpose.
- ga b1-04 t2 (any surname): markers and common names only; a bare rare surname may be refused.

## Needed elsewhere
- desk/core/pages.js accepted(): the new "a word for not" and "whose it is" rules also run on free turns; three right Irish replies were refused by them (b1-08 t2, b1-09 t7, b2-19 t3); I added those as models. Skipping them where `t.free && req.length` would be safer.
- desk/ga/lang.js starts(): add "Not the " to the list of hintFor openings (asked by the desk core fixer; not my file).
- learner-ga (from ga-2): keep what was said earlier in the same turn of a conversation (core, pages.js), the note on `as Astráil` (a1-02-l2, a lesson line). Done here: a1-02 t2 and the a1-02-l2 ticks take is as, as, ó, ón + any place; a1-02-l3 takes an-deacair, éasca and the like.

## Checks
Rebuilt in RECORD order: ga build, grammar, search, packs, rooms, gate (1 error, the a2-07-h1 recording of fix-ga, not mine), link-audio; ru and ar gate PASS, build, packs, link-audio. check-models ga ru ar 2322 / 0. test-lang-scenes 7443 / 0. test-desk-lookup 930 / 0. test-desk-core 1 fail, desk/core/sound.js (another fixer's, not touched here).

## Voices
None: no spoken line changed (models are not voiced).
