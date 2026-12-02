# fix-ga, round r4

Sources: docs/panel/r4/ling-ga.md, play-desk.md 3, learner-ga.md (Irish parts). Each claim checked in tools/ga/vendor/caighdean-2017.txt (7.2.1 B, 7.2.2 A and B, 9.4.1) and Ó Dónaill on teanglann.ie (seol, dearmad).

## Fixed
- **2, 8 Conversations.** A "not" added to a positive answer: 265 turns whose models, y lines and English ask for nothing negative now refuse ní, níl, níor and the rest ($NEG in tools/lang-scenes/ga-*.txt; ní mór and ní foláir pass). Wrong person: not lines for the four turns named. Lenited alternatives (chabhair took no cabhair): need lines are now written plain, so every start is taken (525 lines; ché, dhá and the like stay as they are, since cé and dá are other words). The 8 refused replies now pass. Reviewer's own 239 replies: right refused 8 of 150 to 0, wrong accepted 11 of 89 to 0.
- **play-desk 3 Replies of another turn.** Was 133 of 7,383; the need lines of 44 turns now ask for their own content (a1-01 name: is mise, is ainm dom, atá orm; tá mé alone no longer counts). The 29 left fit their turn too and are y lines. tools/test-lang-scenes.js now refuses every other turn's model in each Irish turn unless a y line takes it.
- **learner-ga 5** a1-01: Is mise Sam. Cad is ainm duit? passes; Tá mé go maith is refused as a name.
- **4 Number hint chain.** proof.js: after tá, bhí ... only sé is skipped (it is he there). A plural after a number now gets its own message (people: triúr, ceathrar; else trí chapall, with the right start), so ceithre pháistí, trí chapaill, cúig chailíní are caught; trí after a verb of motion (through) is left alone.
- **5 Wrong alternatives** dropped: gur eisean, eaglais (an eaglais beag), Arbh tusa ... Ba mhé, gurb anseo, Ní hanseo, B'anseo. Ba fhaoiseamh: B'fhaoiseamh. Added gurbh for Dúirt sí ___ anseo a bhí (7.2.2 B(ii): gurbh before a vowel in the past).
- **Siblings by scan:** verify.js has new rules (gurb before é/í/iad/eisean, gur before adverbs and prepositions, ní with no h and ba with no b' there, b' before a noun in a vowel, arbh only before a vowel, an/sa + feminine sean- word). Over all 68 units they found one more: b1-06 back `an seanscoil`, now an tseanscoil. Seo/sin against this/that and tense against the English: also dropped Cad iad sin? (twice, and Céard iad sin?), an figiúr seo (b2-13), gach a raibh aige (b1-12), Bhí ... ní ba leimhe (b2-06 test).
- **6 Wrong forms and rules:** do Thomás, an t-éadan, sa tseanscoil, the le rule (le huair), the plural adjective rule (fir mhóra).
- **7 Munster:** cheannaís, d'imís, d'éirís, thosaís (not -íais); níor deineadh, dein, ná dein (ná déan), dheineadh (dhéanadh), ndeineadh.
- **9** Scríobh sé dom é and glaoigh ... amach no longer flagged; the go-adj hint uses the learner's own verb and person (Níl sé deacair).
- **10** watches(): every "is wrong" of a line, one-word ones too (Ceannfaidh, Téfaidh, tagfaidh, ithfidh); a form after a particle is not the warned form (Níor fhan mé was refused in a1-10).
- **11** an chaife (2); a raibh for "is ill" dropped. seol do: Ó Dónaill has only chuig (Litir a sheoladh chuig duine), so it stays the planted mistake and the two alts that took it are gone.
- **learner-ga 3, 4:** dialect.js takes tada, dada, faic for aon rud; an lá arna mhárach; go moch (no longer "misspelt"); ag spraoi; leacht cuimhneacháin; Connacht chuile shórt and gur mhaith léi a theacht with a note. Alts: Dia duit ar maidin, a Sheáin; dearmad den choinne, dearmad de (FGB); bhí sí ar dhuine de chúigear; an teach ba mhó a thaitin leis; in aice an locha.

## Skipped
- 1 slipIn, 3 Keep mine: desk/core, the other fixer's.
- D'oscailis (7): not sure it is a Munster form; d'osclaís is taken.
- learner-ga 1 (stock reason that blames a right word): the reason is shown by desk/core/lesson.js. desk/ga/lang.js now has `Desk.lang.whyFits(given, why)` (false when every Irish form the reason prescribes is already in the answer; tested); the core needs to call it before showing it.why.

## Left over (for the core fixer)
- Person in free replies: 446 of 689 swapped-person models still pass in Irish, because hardRe() in pages.js is '$^' for ga. The grader's "“agat” is “at you”. Who is meant here?" could refuse there.
- tools/test-lang-scenes.js: one line added after the n loop (the neighbour check, Irish only).

## Tests added
test-dialect.js (Munster, the new same-meaning words, 15 verify.js lines), test-proof.js (3 planted, 5 right, the go-adj hint), test-grade.js (one-word Watch outs, níor fhan mé, whyFits), y and n lines in tools/lang-scenes.

## New lines that need voices (the gate fails on the first until recorded)
- b1-13-k1 prompt 4 | Tá dealramh agam le m'athair: an t-éadan céanna agus na malaí céanna.
- a2-16 story | Thug Nóra an litir do Thomás.
- a2-11 story | Bhí siad i gceardlann ar dtús, agus ina dhiaidh sin ar sheilfeanna sa tseanscoil.
- b2-11 | Bhí feamainn ar an gcearnóg, smionagar gloine os comhair an chaife, agus bád iomlán i ngairdín an tsagairt.
- b2-11 | A Bhríd, tá cónaí ortsa os cionn an chaife.

## Checks
apply, build, grammar, search, packs, rooms, link-audio; gate ga 1 error (the recording above); check-models 1316/0; verify: no new error but the Watch out italic gur é Liam (shown as the mistake); test-dialect 34,717, test-proof 46 of 46 and 504 of 504, test-grade 14,497, test-lang-scenes ga 12,728/0, test-gaeilge 48,131/0, test-gaeilge-app 3,023/0. Cache l647f5a1b.
Process: one empty heredoc (no content, nothing written) was sent by mistake early on; nothing else.
