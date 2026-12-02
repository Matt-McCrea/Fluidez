# ling-ga, round r3: the Irish of Líofa

New reader. Checked against tools/ga/vendor/caighdean-2017.txt (CO) and Ó Dónaill (teanglann.ie).
**Read whole (12 units, none read whole before):** a2-01, a2-03, a2-07, a2-09, a2-14, a2-15, b1-01, b1-03, b1-06, b1-10, b1-15, b2-03: lessons, accepted answers, stories, texts, hear, talk, scenes, models, tests. **Nearly whole:** b2-06 and b2-10 (all but the last half of the test of b2-06), b2-16 (but the writing and test), b2-19 (but the last scene turns, writing and test). In the nine units from a2-14 on I did not read the comprehension questions, the glosses and the English of the long texts.
**Round 2:** the whole diff of tools/desk/src/ga; desk/ga/dialect.js (and 70 answers run through it); all 181 past habitual items with their reasons; about 75 of the 551 items that now show English.
**Grammar:** 34 pages (past-habitual, future, imperative, subjunctive, verb-groups, a-dheanamh, perfect, aspect, is-ea, liking, indirect-questions, free-relatives, if-clauses, concession-result, sequence-of-tenses, negation, gender, plurals, quantity, adjectives, comparison, emphatic, spelling-hyphens, word-formation, vocative, possessives, prep-other, clock, broad-slender; parts of grammar-words, very-too, directions, demonstratives and adverbs not reached).
**Phone:** 290 words, about 210 phrases; pattern scans (déag, euro, urú, séimhiú) over every string of desk and phone.

Counts: BLOCK 2, MAJOR 2, MINOR 6.

## BLOCK
1. **Phone, euro after 7 to 10: the right form is marked wrong, the wrong one is taught.** CO 9.3.1(i): "ní uraítear an focal euro, e.g., ocht euro; naoi euro". The app's own Book says it too (grammar-part2 13723 "Euro and cent never change"; 17144 "not euro, cent"). Older than round 1, not found in r1 or r2.
   - tools/ga/src/seimhiu/num-01.json 962 to 971 `Tá seacht ___ (euro) ar an mbord.`, 1062 to 1071 `Tá ocht ___ (euro) sa sparán.`, 1222 to 1231 `Cosnaíonn an ticéad deich ___ (euro).`: keyed `n-euro`, and `euro` is one of the wrong options (gaps-seimhiu.js 658, 668, 684). Smallest change: delete the three items, or put another noun in them (`seacht ___ (úll)`).
   - tools/ga/src/topic-cards.js 53: `*ocht n-euro*` to `*ocht n-úll*`. 56: `Tá seacht n-euro ar an mbord. = There are seven euro on the table.` to `Tá seacht n-úll ar an mbord. = There are seven apples on the table.` (cards.js 6645, 6691 are built from it).
   - A test: no phone or desk string has `n-euro`, `gcent`, `chent`, `t-euro`.
2. **tools/desk/src/ga/grammar-part1.json 15247 (free-relatives): `ní bhfaigheann sé suíochán` is not standard.** After ní, faigh takes urú only in the past, the future and the conditional (CO 10.4, note (a)); the Book's own negation page says so. A learner copies a wrong form from the page. Make it `An té a bhíonn déanach, ní fhaigheann sé suíochán.` It is the only one in the course (scanned).

## MAJOR
3. **déag after a vowel, wrong in what the learner hears and reads** (CO 9.3.1(f): dhéag after a vowel, "seachas i ndiaidh euro"). All strings scanned; these are the only ones:
   - ch49.json 2214 (b2-03 story) and 2540 (text): `ocht vóta déag ina choinne` to `ocht vóta dhéag ina choinne`.
   - ch19.json 2460 (a2-07 hear): `ceithre euro dhéag` to `ceithre euro déag` (as in ch28 2359, ch31 2440 and 3260, ch34 3444, and the Book).
   All three lines are in recorded parts: the two story and text lines and the hear line need their clips made again, or the old ones dropped. a2-07 teaches `Déag becomes dhéag after a noun that ends in a vowel` and prices in the same lesson: add `(not after euro: ceithre euro déag)` there (a2-07-l1, the line under the table), or the learner will write the wrong one.
4. **Phone, tools/ga/src/briathra/gnath-01.json 65, English hidden and a second option right:** `Nuair a ___ (bí, muid) ar saoire, d'ithimis uachtar reoite gach lá.` keyed `bhímis`, wrong option `bhíomar`. `Nuair a bhíomar ar saoire, d'ithimis ...` is perfect Irish (the app's own `nuair a bhíomar óg`). Only the hidden "Whenever" decides. The `gach lá` in the other clause made tenseOpen leave `s` off. Add `"s": 1`. Its three sisters (`Nuair a ___ (tar) Daid abhaile`, `(téigh, muid) go dtí an trá`, `(bí) sé ag cur báistí`) already show the English.

## MINOR
5. gnath-01.json 206 (`Cad a ___ (déan, tú)`, dhéantá) and 1314 (`An ___ (snámh, tú)`, snámhtá): the new reason ends `-teá means "you"`, but the word on screen ends in -tá. Make it `-tá means "you"`. (The other 131 rewritten reasons are right.)
6. grammar-part1.json 16068 (if-clauses): `No séimhiú after má on tá, deir, dúirt, fuair, déarfadh`. Má does not take the conditional (same page, and planted as a mistake in ch50 and ch56). Take out `, déarfadh`.
7. desk/ga/dialect.js: `Tá an cabhair anseo` is marked right for `Tá an cúnamh anseo`, with nothing said, and `Tá an cúnamh anseo` is refused for `Tá an chabhair anseo` (both run). Cabhair is feminine, cúnamh masculine: the WORDS swap does not change the article. Take cabhair/cúnamh out of WORDS when `an` stands before it. The other pairs have one gender.
8. dialect.js, `cén chaoi a`: only the regular forms are turned into `conas a`. Refused, run: `Cén chaoi ar éirigh leat?`, `Cén chaoi ar tháinig tú?`, `Cén chaoi a ndeachaigh tú ann?`, `a ndearna`, `a bhfuair`, `a bhfaca`. Few items need it today (b1-12-l2 lists its own). One line: ar + verb to `a` + past; ndeachaigh, ndearna, bhfaca, bhfuair, ndúirt to chuaigh, rinne, chonaic, fuair, dúirt.
9. dialect.js, `sul má` with the past: `sul má tháinig sé` is turned into `sula dtáinig sé` and refused for `sular tháinig sé` (run). Regular past and tháinig, thug, chuala: `sular` + séimhiú.
10. ch38.json 2531 (b1-10 text): `i mBoston`, everywhere else `i mBostún` (11 other places, and the gloss `Bostún=Boston`). One clip.

## Round 2 findings, seen again
1 to 3, 6 to 10, 12: fixed (source and bank read; sa, den, don items no longer offer the urú form). 4 and 5: the rows are in dialect.js and its test. 11 rightly skipped. The 160 new answers in the desk diff: all read, none wrong. New test items that replaced the repeated ones: all right. The new lines of b2-21 plant only what is not standard. What round 2 brought in wrong: 5, 7 and half of 4.

## Good, do not break
In the 12 units I found two wrong forms shown (3) and no wrong form keyed or accepted. Genitive units, b1-15 (autonomous), b1-10 and b2-06 (abstract nouns, ab and ba), b2-10 (tú a theacht, gan), b2-03 (chains, séimhiú on the second noun) are exact against CO. The wider right answers are sensible. The subjunctive, plural, adjective, vocative and possessive pages have not one wrong form. The past habitual reasons are now true.
Doubted and cleared: `uimhir fóin` (focloir.ie), `an séú lá`, `dhá imreoir` as a planted mistake (CO 9.4.1(a) has personal numbers), `gur maith leis an fear` (he likes the man), `Cé leis an bus`, `Níor iascaire` (níorbh), `d'fhaighteá`, `chun na Gaillimhe`, `ní bhfaigheadh` (conditional), `leas-phríomhoide`, `a lán éan`, `dá dheacra`, `Is rófhada atá sé agat`, `i roinn na leabharlann`.
