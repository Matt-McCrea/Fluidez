# fix-ga-2, round r2 (learner-ga, plus the repeated test items)

## Fixed
- **BLOCK 1, fadó.** 131 reasons in tools/ga/src/briathra/gnath-01.json and 2 in b2-01 said fadó or nuair a bhí mé óg calls for the habitual. Now: "Gach Domhnach": again and again, so the past habitual; else "Used to" is the past habitual. The card said it too. Cause behind it: the sentence does not settle the tense while the English is hidden. build-gaps.js `tenseOpen`: every verb and autonomous item with no word that settles its tense now shows the English at once (`s`): 551 of 1,936 (93 before), all tenses (MINOR 13 with it: gcuirfí and gcuirtí, Fágfar and Fágtar).
- **MAJOR 2 (grader part).** Right words with another start (Maidin maith, i Gaillimh, gur maith, a hanam) get a note, "Check how “maith” begins", which also takes the button away; the lesson's own Watch out sentence goes before it. The rest is the desk fixer's (he, she, is, go).
- **MAJOR 3.** The verbs were fetched by the first mark, so Munster forms and muid were only known at the second. lang.js fetches them when a unit opens or a box is entered. Lessons, tests, translations.
- **MAJOR 4.** 27 pairs (fear, féar; ait, áit; sean, séan; cead, céad; léite, leite ...) and 6 pairs of small words (ar, ár; mo, mó), when that is the only difference: wrong, "Look at the long marks: “fear” is another word (man)". Sean with a capital stays a slip. Hyphens: "look at the hyphen" (MINOR 12); ró-dheacair, ró ard, tsean-reilig are right with that note.
- **MAJOR 7.** Where from (is as, tá mé as), opinion (cheap, tá mé ag ceapadh, meas ...), and the same kind in 9 more lessons; a1-01-l2 wants a word and its adjective together (cold day fails).
- **MAJOR 8.** dialect.js: tá mé ag ceapadh, meas, síl, is dóigh liom (lines of three words or more only); lasmuigh, taobh amuigh, ag baile, deireanach, siúráilte, cruógach, cúnamh, cuidiú, de bharr go, mar go, casadh X orm, níor éirigh liom sa scrúdú, go dtiocfadh le, tuirse ort, cónaí orm, cónaím, cad é mar a, gach uile, emphatic forms (Is as Éirinn mise, Ní chreidimse), a chara after a greeting. With a note: dhen, dhon, dhe, dhíbh, léithi, goil, inseacht, amáireach, gabhfaidh and its forms, t'athair, castáil, ins an, sul má, thiocfas, hiompraíodh, im chónaí, bhfuilir, rabhais, dúras, ná feaca, scairt. Tá sé ina chócaire, Cócaire atá ann: right, "good Irish too. The pattern to learn here: Is cócaire é" (never ina with things). About 60 natural alternatives in the seven units.
  The learner's own 1,180 answers run again: about 145 refused before are right now, 5 forgiven before are wrong now (fear, féar, ait, áit), none other changed.
- **MINOR 17.** Proofreader: all ten named kinds (de Meitheamh, ar barr an, tine cnámh, thar an thine, Is maith leat é?, Dá bhfuil, an comhairle, na daoine óg, is fear liom, ag bailiú adhmad). Right lines: alarms as before (4).
- **Added by the coordinator.** b2-17-l2 in inline.json was put right by another fixer before I came (build passes). The 30 test items that repeated a lesson are rewritten (21 units); gate ga has 0 warnings, so line 257 of gate.js can drop `lang === 'ga' ||`.

## Skipped
- "Is ó Chorcaigh é", "Tá mé ó Shasana": the course and the dictionaries say as. san tsean-, Tógadh ina Mhoslamach, Nár leige Dia: not sure. Tá siopa ann, Mairim i: other meaning or place.
- crua for deacair: the other way round it would be wrong.
- MINOR 10, 11, 16, 18, 5, 6, 9, 14, 15: core or phone flow.

## For another owner
- gate.js line 257 (above). ga-items.js placement questions and ga-arcade drawCheck show `peek` behind a button: with `g.s` the English should show at once there too (one line each).

## New lines that need voices
None: test items are not recorded (audio-list.js), alternatives are read.

## Tests added
tools/ga/test-grade.js (in test-gaeilge.js): 14,300 marks: the pairs, hyphens, ina, starts, early loading, and over all 68 units no planted mistake or wrong option is marked right and no model refused. test-dialect.js: 30 new lines, no reason with fadó, open tenses show their English. test-proof.js: 10 new mistakes.

## Checks
build, grammar, search, packs, link-audio, rooms, all phone gaps (0 rejected), cards; gate ga PASS, 0 warnings; check-models 1,316/0; test-gaeilge 48,131/0 (test-dialect 33,936, test-grade 14,336); test-proof 38 of 38; verify.js on the 25 changed chapters against HEAD: none new. test-gaeilge-app 3,017 of 3,023: the six are end screen, home and conversation labels of the phone fixer's work in hand. Cache version must be bumped after him. No browser check: no layout changed.
