# ling-ga, round r2: the Irish of Líofa

New reader. Checked against tools/ga/vendor/caighdean-2017.txt (CO) and Ó Dónaill (teanglann.ie).
**Read whole (14 units):** a2-06, a2-12, b1-02, b1-04, b1-07, b1-09, b1-12, b1-16, b2-02, b2-05, b2-09, b2-13 (but for the first lines of its test), b2-17, b2-20: lessons, stories, texts, hear, talk, scenes, models, tests, accepted answers.
**Round 1 material read:** hear and talk of a1-01 to a1-12; all A1 "About you" and new meaning questions; all Back again word gaps (199 items by my count); the conjugation tables of 29 verbs (the 11 irregular, 18 regular) against CO chapter 5; desk/ga/dialect.js whole, and 62 answers run through it; every accepted answer added to the phone phrases; the changed Watch outs and whys of ch13 to ch68 (skimmed).
**Phone:** 165 of the 1,860 items in src/briathra; key forms of all 200 verbs; 218 nouns (gender, genitive, plural, English).
**Not read:** tools/desk/src/ga/inline.json (says nobody read it one by one), the desk "Book" grammar pages, voices.

Counts: BLOCK 3, MAJOR 3, MINOR 6.

## BLOCK
1. **Phone, gaeilge/data/gaps-seimhiu.js (source tools/ga/src/seimhiu/art-*.json, options made by tools/ga/build-gaps.js): 37 items show a standard form as a wrong answer.** After sa, den, don the options are the séimhiú form, the urú form and the bare form, and the urú form is marked wrong, tapped or typed: `Tá an bhó sa ___ (páirc)` [pháirc, **bpáirc**, páirc]; `Tá mo mhála sa ___ (carr)` [charr, **gcarr**]; `Thug mé an t-airgead don ___ (fear)` [fhear, **bhfear**]; `Thit an t-úll den ___ (crann)` [chrann, **gcrann**]. CO 1.4, N.B.: "ceadaítear na roghanna seo a leanas: (a) urú ... i ndiaidh den agus don, e.g., den gcrann, don bhfear; (b) urú ... i ndiaidh sa, e.g., sa bpáirc, sa gcarr". These are the Caighdeán's own examples. The 58 items of the other kind (`ar an ___`, urú taught) do it right: séimhiú in x, never an option. Same here, in build-gaps.js: for sa (22), don (9), den (6), b c f g p: put the urú form in `x` and take it out of `o` (two options are enough). The two `san ___` items are right as they are (no urú after san). Not found in round 1.
2. **tools/desk/src/ga/ch67.json, b2-21-l2 (Connacht): the same form is the planted mistake.** Line 1322 `bad: Bhí an leabhar sa mbosca.` is wrong by nothing else; why "Sa puts séimhiú in the standard". Line 1185 Watch out: "Sa mbaile is Connacht. The standard is sa bhaile." The app's own Book says the opposite (grammar-part2.json 9105 and 20603: "sa bpáirc are also allowed"), and so does the new note in dialect.js. A learner who leaves a standard sentence alone is marked wrong.
   - 1322: replace by a real dialect form, e.g. bad `Bhí an leabhar sa mbosca aríst.`, x `Bhí an leabhar sa bhosca arís.`, alts `Bhí an leabhar sa mbosca arís.`, why `Aríst = arís. Sa mbosca is allowed in the standard too.`
   - 1185: `Sa mbaile is common in Connacht, and the standard allows it. This course writes sa bhaile.`
   - 4943 (test): add alts `Cad a bheidh sa bpota?`, `Céard a bheidh sa bpota?`; take the last part off the why.
   - Rows 1012 and 1017 and rule 1191: "(also allowed)". 3676 gloss `sa ngeimhreadh`: same.
   - docs/irish/CONSISTENCY.md ruling 10 ("sa mbaile style dialect only as 'not standard'") is the cause: make it "sa mbaile, don bhfear, den gcrann: allowed (CO 1.4 N.B.); never taught, never wrong, never an option".
3. **ch37.json line 1944 (b1-09-l3, fix, Back again): accepts a wrong form.** `bad: Má tá am agam, rachainn ann.` has alt `Má bheadh am agam, rachainn ann.` Má does not take the conditional; the unit is about exactly that ("It isn't so, so use dá"), and ch50 line 1939 and ch56 line 1830 plant `Má bheadh` as the mistake. Delete the alt.

## MAJOR
4. **desk/ga/dialect.js: "tig le" half done and wrongly labelled.** Only tig liom, tig leat, ní thig liom/leat/linn, an dtig liom/leat are known. Refused today (run): `Thig liom teacht`, `Tig léi teacht`, `An dtig libh teacht?`, `Ní thig leis teacht`. And the note says "not the standard one", but Ó Dónaill has it without any mark (tar: `Tig leis deoch a iompar`; cumas: "Tagann le, tig le, is able"). Make it SAME (nothing said) for tig, thig, ní thig, an dtig, nach dtig, go dtig + every form of le.
5. **dialect.js SAME: `cad ina thaobh a`, `cad ina thaobh ar` = cén fáth, but the form Munster uses, with go and gur, is refused**: `Cad ina thaobh go bhfuil tú anseo?`, `Cad ina thaobh gur imigh sé?` (run: wrong). The course itself accepts `Cad ina thaobh go bhfuil do lámh nimhneach?` (b1-12-l2) where somebody listed it. Add `['cad ina thaobh go', 'cén fáth a']`, `['cad ina thaobh gur', 'cén fáth ar']` (nach and nár stay as they are).
6. **tú as subject of the copula is the shown form in b1-04** (ruling 4; CO 8.2.2: thú "nuair is ainmní é ar lorg na faisnéise in abairt chopaileach"). ch32.json 1576 `An as Meiriceá tú?` and 3781 (test, keyed) `An as Contae Chiarraí tú?`, while a1-03 and b2-05 have `An dochtúir thú?`, `Cárb as thú?`. Make thú the shown form, tú the alt. (1576 is an example: `An as Meiriceá thú?`; check its clip.)

## MINOR
7. dialect.js note(): `' is a ' + w + ' form'` prints "tig leat is **a Ulster** form" for every Ulster entry (about 50). `(w === U ? ' is an ' : ' is a ')`.
8. dialect.js: `ceannacht` is labelled Munster. Ó Dónaill gives it with no region and it is the Cois Fharraige form (Learning Irish). Use X (no region).
9. dialect.js: the notes print names in small letters ("sa mbreatain is allowed too"). Take the words from the learner's own text, or leave the second half of the note out when the word has a capital.
10. ch37.json b1-09-l3 gap: the stem `___ thú, ní bheadh an t-airgead againn.` shows `Murach thú`, though the page teaches `Murach tú` and CO 8.2.3 has tú (ruling 4 names murach). Stem: `___ tú, ...`.
11. ch51.json 4573 (b2-05 test): `D'fhiafraigh sí cér ___ an mhainistir.` has the English "He asked". Make it "She asked".
12. ch66.json b2-20-l1 (type): keyed `ar mhise an fhoinse`, while the course writes `Ba mise an duine ab óige` (ch51 2840, grammar-part1 11032, ch45, ch52) and `dá mba mise thú`. CO has no example of either; show `ar mise` (it is already an alt) so that the course is one, and change the why.

## Round 1 findings, seen again
Fixed: 1, 2, 3, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 17, 18 (source read). 4 fixed on the phone, and on the desk no typed thú object is without its tú. 16 done the other way round, rightly. The 211 phrases with 355 new answers: all read, none wrong. The fixes brought in only 5 to 9 above (dialect.js); 1, 2 and 3 are older than round 1.

## Good, do not break
Verb tables: not one wrong form in 29 verbs, with ní, an, go, nach, the autonomous and the subjunctive. The A1 hear and talk pages and meaning questions: clean, natural, within the unit's words. Back again gaps: every sentence right, sensible extra answers (checked noun by noun with the article). Phone verbs, nouns and verb sentences: no error found. The B2 units on is, numbers, reported speech are exact (gurb/gurbh, beirt, dháréag, faoin gcéad, Meastar gur + autonomous). In the 14 units I found one wrong form accepted (3) and no wrong form shown apart from 6 and 10.
Doubted and cleared: `an teach a raibh mé ann`, `Is trua gur`, `fiú mura mbeidh`, `droch-chríoch`, `do-ghlanta`, `céad is fiche bád` (120), `triúr fear mór`, `an t-aonú lá is fiche`, `gurbh altra í`, `teach Mháire Mhór` (CO 4.3.4), `phós sí le` as a planted mistake (Ó Dónaill has only pósta le), `toimhdean`, `duimhche`, `lorgaíonn`.
