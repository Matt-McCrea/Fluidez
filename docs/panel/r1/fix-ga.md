# fix-ga, round r1

## Fixed (ling-ga numbers)
1. ch58 `beirt sagart`. Sibling: an accepted `beirt dheartháireacha` in ch45 removed. Test added.
2. ceart `go ceann seachtaine` without eile. 3. ceart line and grammar row on `aithne mhaith ar Chorcaigh` deleted.
4. Most of it was already done: `Táim`, `Nílim`, `Céard` were in the built alts (the reviewer's 39 phrases all have Táim). Really missing and now made by build-phrases.js: Cá mhéad, tú for thú (not Maith thú), Táimid/Tá muid, Nílimid/Níl muid, an bhfuilim. Also in GA.check (phone and desk): tá a fhios = tá fhios, tá mé = táim, níl mé = nílim, bhfuil mé, atá mé, tá muid = táimid (and níl, bhfuil, atá), cé mhéad = cá mhéad. No `bad` line of the course is accepted because of it.
5. All listed alts, and I read the typed phrases of every theme (the wishes, work and proverb lists only where they had no alt): 211 phrases got 355 more answers.
6 to 12, 14, 15, 17, 18 as proposed (14: typed only, `go mbeadh` was never an option). 8 also on the phone game.
13. ch33 Watch out, and its choose option `Cad atá tú ag déanamh?` (it is said) replaced.
16. Done the other way round: B'é, b'í, b'iad are about a fifth of all uses in the corpora (2,076 against 7,575), so they stay accepted when typed, and ch25 now says "not standard" and no longer offers it as a wrong option. Ruling written into CONSISTENCY.md.
Sibling of 13 and 16: ch36 `An mbeadh tú?` "is wrong" became "not standard" (ch42 accepts it). ch20 offered `Tá brón orm, tá mé déanach` as wrong while the phone teaches it: option replaced.
Phrase `Comhghairdeas leis an leanbh nua` congratulates the baby: now `faoin leanbh nua` (Ó Dónaill: comhghairdeas le duine faoi rud).

## Why lines
8,954 in the course, 6,852 different: all of ch13 to ch68 read, and ch01 to ch12 but for the last few; those of ch13 up that name a form not in their item (801) read with the item. 97 mangled ones corrected (63 kinds): "Le means still going on", "Íteá means two syllables", "Mise means emphatic", "Nitear means nigh", "Verbs in bh take fa", "The phrase is magadh goes with", "so it is saibhir, saibhre", "Cosnóidh, chosnódh." and so on. Test added. I saw no why with a false rule except `facthas` (fhacthas) and "People counted with ceathrar are in the plural".
Scan of every Watch out, `bad` and wrong option against every accepted answer: the contradictions above were the only ones.

## method.md section 13, Irish
- `Tá fhios agam`, `Níl páiste ar bith aici` and kin (ar bith forms in 12 typed items), `lá arna mhárach` and `an lá ina dhiaidh sin` in every typed item with "the next day".
- Back again words: 197 gap items in units b1-04 to b2-22 (mostly two a lesson), each a word three units back (the last unit takes from six back) that no later unit used, in a sentence of the course already checked; the bracket gives the English. Not all words could be taken (set size limit 12, five sets a lesson).
- Word order chips (capitals, full stop): desk/core, not mine.

## Found on the way
tools/desk/build-grammar.js ga had been failing since the phone got its topic cards (it named two renamed cards), and would have added 89 card pages to the book. The authored pages now claim every card in `replaces`: 98 pages as before, card ids open the right page.

## Skipped or left over
- 4: "39 phrases have no Táim", false (see above).
- outline-b2.json still lists aithne/eolas as a pair: not learner text.
- Shared builder warns "has no group" for replaced cards: harmless.

## New lines that need voices (phone phrases)
`Tá fiabhras ard orm.` `Tá géarchéim thithíochta ann.` `Comhghairdeas faoi do phósadh!` `Comhghairdeas faoin leanbh nua!` No desk line that is voiced changed (gap and fix lines have no recordings).

## Checks
No browser check: 30 drivers were in the queue, so I stopped mine. The new gap sets are of a kind already in use.
gate ga PASS, check-models 940/0, test-gaeilge 48,127/0 (new block "panel r1"), test-gaeilge-app 3,007/0, test-hoy OK, test-proof as before, verify.js: no new errors against HEAD (it caught two of my alts, corrected). Desk, grammar, search, packs, rooms, phone banks rebuilt; cache ldc585184.
