# fix-ga, round r3

Each claim checked in tools/ga/vendor/caighdean-2017.txt: 9.3.1(f), (h), (i), 9.3.2, 10.4 note (a), 10.6.3, 8336 (no t before euro). All ten findings are true.

## Fixed (ling-ga numbers)
1. The three items now ask for oráiste, eochair, punt; the card shows ocht n-úll, seacht n-úll, and says that euro and cent never change. build-gaps.js refuses euro or cent as a base.
   Sibling, not in the report: the desk proofreader told a learner that the right `seacht cent`, `trí cent` were wrong. Fixed. It now marks n-euro, gcent, t-euro.
2. ní fhaigheann. The cause of it passing: verify.js and proof.js took urú after ní on every form of faigh. Now only past, future, conditional. No other in the course.
3. The three lines, and a line in a2-07-l1. verify.js and proof.js have the rule of déag and dhéag (after a number from 1 to 9 and one word); over all 68 units they find no other.
4. The English shows (s). Cause: the word gach stood in the other clause. tenseOpen now reads only the when clause. No other item changed.
5. Both; and the same in 21 more reasons, where the ending named was not letter for letter the one on screen (-imis for bhímis, -fá for mbeifeá). build-gaps.js refuses it.
6. Taken out. No other má with a conditional.
7. cabhair and cúnamh: the article and the adjective now go with the word (an cúnamh mór is an chabhair mhór; an cabhair, an chúnamh, cabhair mór are refused). Both directions work.
8. cén chaoi ar, and a with every irregular verb, from the verb tables (also a ndeir, a mbeadh, a bhfaighidh). a rinne refused.
9. sul má with the past: sular, or sula for the six irregular verbs; sul má tá.
10. mBostún.

## Skipped
None. `an ceathrú lá déag` and the like (ordinals) are right and not touched.

## Tests added
test-dialect.js (run by test-gaeilge.js): 27 answers; no n-euro, gcent, chent, t-euro, ní bhfaigheann, má déarfadh in phone data, units or Book; a when clause with an open tense shows the English. test-proof.js: 5 mistakes caught, 8 right lines without alarm, no déag or euro alarm on any right line of the units. CONSISTENCY.md ruling 1.

## New lines that need voices
- a2-07-h1 | Fear | Agus seo duit do shóinseáil: ceithre euro déag.   (the gate fails on this one line until it is recorded)
- b2-03-s1 | | Cuireadh an rún chun vóta. Caoga vóta ar a shon, ocht vóta dhéag ina choinne. Glacadh leis an rún.
- b2-03-t1 | | Caoga vóta ar a shon, ocht vóta dhéag ina choinne.
- b1-10-t1 | | Bhí mac léi i mBostún, agus scríobhadh sé chuici gach mí.

## Checks
gaps (0 rejected), cards, build, grammar, search, packs, link-audio. gate ga: 1 error (the recording above). check-models 1316/0, test-gaeilge 48,131/0 (dialect all), test-gaeilge-app 3,023/0 (one run stopped by a timeout under load, the next clean), test-proof as before and 43 of 43. verify.js on the three changed chapters: 24 errors at HEAD, 21 now; with the new rules over all 68, no other. Cache l7b88192c.
