# fix-ga-2, round r1

## Fixed
- **ui-desk B1 (verb pages).** Cause: lang.js printed the phone's forms, which are stored without séimhiú. New desk/ga/verb-tables.js builds every table with ga-text.js (the engine of Verbs in sentences): statement, ní, an, go, nach in each tense; every person after ní and after an, go, nach for bí, déan, faigh, feic, téigh; bíonn; all persons of the command; present subjunctive (desk/ga/data-verbs.js from BuNaMo, tools/ga/build-verb-more.js; two BuNaMo slips put right from the Caighdeán: abraítear, go rabhthar). Fill it in also takes the pronoun, muid, táim, dhein, cluin. The small table in look-up too.
  Test tools/ga/test-verb-tables.js: 200 verbs, 38,441 checks: against the phone's data, a second writing of the mutation rules, and the Caighdeán's eleven irregular tables.
- **ui-desk M3 (Irish part).** Verb search and look-up know bhí, raibh, faca, d'ól; "to go" gives téigh first. Order of groups in search is core.
- **ui-desk M8.** Quiz shows "a (their) + leath"; the rule comes after the second miss.
- **ui-desk M10 (b1-18-w1).** Favour check widened, its phrases named; 14 other checks got céard, cén uair, libh, táim and the like.
- **learner-ga MAJOR 1.** desk/ga/dialect.js: rabh, bhíos, chuireadar, daofa, chím, sa mbaile, ar an bhord, muid, cha, bomaite and about 180 more are right with a note; céard, cluin, dhein, scairt (with cuir), fabhar, guthán, fosta are right with no note (both are ordinary words). muid and ar an bhord are standard (Caighdeán 5.1.10, 1.7), so their note says "standard too" and they are taken everywhere, as docs/irish rules; only unit b2-21 (put dialect into the standard) refuses, with the note. Test tools/ga/test-dialect.js also runs every planted mistake and wrong option of the course through it. It found one option that the Caighdeán allows (a2-09 den gcathaoir): replaced.
- **learner-ga MAJOR 2.** Proofreader: English words (so, but, job), Tá cat agam mór, Is mé an-, dul go an. No new alarm in 19,105 right lines.
- **method 12.** 34 A1 lessons got one "About you" item (two had one); 90 choose items are now questions on meaning, at least three in every lesson (18 were there). gate.js: personal sets do not count in the limit of sets (one line; it is the Irish gate too).
- Tests run from test-gaeilge.js through tools/ga/checks/desk.js.

## attention 9: data ready, two small changes in files of others
tools/desk/src/ga/inline.json (122 of 124 B1 and B2 lessons, one to three pieces each, first piece as soon as three items need only what was read; not read one by one, but a sample was, and the test holds) and tools/ga/inline.js.
1. tools/desk/build.js, end of the `lang === 'ga'` line: `const I = require('../ga/inline'); chapters.forEach(c => I.apply(c));`
2. desk/core/lesson.js: `var bl = D.renderBlocks(L.blocks), kids = [].slice.call(bl.children); exp.appendChild(bl);` and in sets.forEach: key `c.id + '/' + L.id + '/' + (s.k != null ? s.k : i)`, and `if (s.after != null) bl.insertBefore(inst.node, kids[s.after] || null); else ps.appendChild(inst.node);`. Better with the Words list before the explanation when a lesson has such pieces.
Without 2 the pieces stand first in Practice: harmless.

## Skipped
- learner-ga: "Bhí an aimsir go dona" and "fán" are right Irish; cóisir after ag déanamh is not safe to flag. "Tá Is mé" diff and the journal showing nothing: core (pages.js calls the proofreader only after four words and a pause). Sounds 2 with a Mháire: taught and drilled together in all four sets; moving it means two new lessons, for a MINOR. Phone points: phone fixers.
- ui-desk 11, 12 (About this tense, folded links): core.

## New lines that need voices
None (meaning questions use lines of the lesson; models of "About you" are read, not heard).

## Checks
All Irish builds; gate PASS; check-models 1033/0; test-gaeilge 48,130/0; test-proof 28 of 28. test-gaeilge-app fails in gaeilge/js/gameround.js (Round undefined): another fixer's work in hand. Seen on screen: bí, faigh, Fill it in, mutations quiz, a1-07-l1.
