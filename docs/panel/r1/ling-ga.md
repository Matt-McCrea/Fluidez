# ling-ga, round r1: the Irish of Líofa (desk and phone)

Read: units b2-14, b2-18 whole; b2-22 and a1-11 nearly whole; the lessons (about half the unit) of b2-21, b2-15, b2-11, b2-08, b1-18, b1-14, b1-11, a2-10. Plus every "Watch out" line of the course and every `bad` fix item of units 43 to 68. Grammar: 32 pages. Phone: about 1,000 phrases, about 1,500 game items (ceart, cop, gin, ma, rel, reamh, treo, aid, uimh in full, the rest sampled).
Not read: stories, talk and scenes of units 1 to 10 and 12 to 41 (except those above), the word lists, seimhiu and briathra banks beyond a sample, audio.
Checked against caighdean-2017.txt, BuNaMo, the corpora, Ó Dónaill (teanglann.ie) and focloir.ie. I also ran my own pattern scans (numbers, urú, séimhiú, h, gur/gurb, beirt, má + future, nuair + dependent and others) over every Irish string.

## BLOCK (wrong Irish keyed as right, or right Irish called wrong)
1. tools/desk/src/ga/ch58.json line 2044 (b2-12-l3, fix item): keyed `Bíonn beirt shagart ag éisteacht leo an chéad oíche.` Beirt does not lenite d, t, s (Caighdeán 9.4: "beirt drumadóirí, beirt saighdiúirí"); the app's own page counting-people has `beirt sagart`. Change x to `Bíonn beirt sagart ag éisteacht leo an chéad oíche.` A learner who types the right form is marked wrong today.
2. tools/ga/src/games/ceart.txt line 72: `Beidh siad anseo [le seachtain > go ceann seachtaine ~ go ceann seachtain, i gceann seachtain] eile.` With eile after it, `go ceann seachtain eile` is what CONSISTENCY ruling 7 requires (`go ceann mí eile`), and here it is offered as wrong. Drop `eile` so that the item is clean: `Beidh siad anseo [le seachtain > go ceann seachtaine ~ go ceann seachtain, i gceann seachtain]. | They'll be here for a week. | From now on: go ceann and the genitive. | x=ar feadh seachtaine | s=3.77`. Rebuild gaps-ceart.js. (The other lines with go ceann are right.)
3. `aithne mhaith ar Chorcaigh` is called wrong in two places and accepted in three. Called wrong: tools/ga/src/games/ceart.txt line 64 (`Aithne is for people; eolas for places`) and tools/desk/src/ga/grammar-part2.json line 20054 (english-shaped, Prepositions table). Accepted: ch61.json line 4655, ch68.json line 1485, phrases/set_phrases.json line 31 (`Tá aithne mhaith agam ar an áit`). Tatoeba has `Tá aithne mhaith agam ar an bpáirt seo den chathair`; Ó Dónaill has `Tá aithne na tíre aige`. It is only less usual. Delete ceart line 64 and the grammar row (ruling 13).

## MAJOR
4. Phone, typed phrases (ga-items.js 409: known phrases of up to 6 words are typed, checked only against `ga` + `alt`; GA.check has no variants). Ordinary standard forms are refused unless somebody listed them one by one, and that was done unevenly. I ran GA.check: `Táim` for `Tá mé`, `Céard` for `Cad`, `Cá mhéad` for `Cé mhéad`, `Feicfidh mé tú` for `thú` all come back "wrong" where not listed. 39 phrases that begin `Tá mé` have no `Táim` (for example `Tá mé fliuch go craiceann.`), 3 of the `Cé mhéad` ones have no `Cá mhéad`, 9 with object `thú` do not take `tú` (Feicfidh mé (go luath, amárach, ar ball, Dé hAoine) thú; Cár rugadh thú; Cathain a rugadh thú; Níor chuala mé i gceart thú; Airím uaim thú), though other common forms are to stay accepted (first lines of CONSISTENCY.md). Smallest change, one place, in build-phrases.js: add to `alt` automatically Tá mé/Táim, Níl mé/Nílim, An bhfuil mé/An bhfuilim, Táimid/Tá muid, -imid/muid where listed, Cad/Céard, Cé mhéad/Cá mhéad, final or object thú/tú (accept only, the shown answer stays).
5. Phone, natural full answers refused (checked with GA.check, all "wrong"). Add to `alt`:
   - mothu.json `Tá mé ag tnúth leis.` (looking forward): `Tá mé ag súil leis.`, `Táim ag súil leis.` (the app's own pages teach ag súil le for this). Same for `Tá mé ag tnúth go mór leis.`: `Tá mé ag súil go mór leis.`
   - mothu.json `Tá sé ag cur isteach orm.` (bothering me): `Tá sé ag cur as dom.` (taught in a b2 unit and accepted in comhra.json)
   - mothu.json `Tá mé ar bís.` (excited): `Tá sceitimíní orm.`
   - mothu.json `Cé acu is fearr leat?`: `Cén ceann is fearr leat?`, `Cé acu ceann is fearr leat?` (the second is in b1-14)
   - mothu.json `Ní féidir liom é a sheasamh.`: `Níl mé in ann é a sheasamh.`, `Ní thig liom é a sheasamh.`
   - mothu.json `Tá áthas orm.` (I'm happy): `Tá mé áthasach.`
   - mothu.json `Is aoibhinn liom é.` (I really love it): `Is breá liom é.`
   - comhra.json `Go díreach.`: `Díreach.`; `Ar ndóigh.`: `Dar ndóigh.`; `Mise freisin.`: `Mise leis.`
   - baile.json `Tá mé lán.`: `Tá mé sách.`, `Tá mo sháith ite agam.`; `Tá an leanbh ina chodladh.`: `Tá an babaí ina chodladh.`
   - cabhair.json `Tá pian i mo bholg.`: `Tá tinneas boilg orm.`; `Cad a tharla?`: `Cad é a tharla?`
   - rang.json `An féidir leat é sin a rá arís?`: `An bhféadfá é sin a rá arís?`; `Tá sé deacair.`: `Tá sé doiligh.`
   - siopa.json / cabhair.json: the Cé mhéad ones as in 4.
   - ceiliuradh.json `Comhghairdeas ar do phósadh!`: `Comhghairdeas faoi do phósadh!` (focloir.ie has faoi: `comhghairdeas faoi shaolú bhur mic`; better make this the shown form when it can be voiced)
6. mothu.json `Tá sé uafásach.` (It's awful): the app's adjectives page says this adjective takes go: `go huafásach (awful)`. The phrase contradicts it and refuses `Tá sé go huafásach.` Smallest change: add alt `Tá sé go huafásach.`
7. Explanation mangled by an automatic rewrite, four times: `"why": "In the present, use i láthair."` for "present" meaning "there". ch42.json 1778, ch49.json 1782, 1861, 3796. A learner reads it as a rule about the present tense, and three of the four sentences are in the past. Change all to `Present, at a place, is i láthair.`
8. Phone, `géarchéim tithíochta`: ruling 8 and the desk have `géarchéim thithíochta` (Caighdeán 10.2.7: feminine noun ending in m, so séimhiú on t). phrases/news_and_society.json line 69: ga `Tá géarchéim thithíochta ann.`, alt `Tá géarchéim tithíochta ann.`; games/va.txt line 57: `Tá géarchéim thithíochta [va cruthaigh] ag an easpa pleanála.` One voice clip to redo or drop (phrase).
9. cabhair.json line 82 `Tá teocht ard agam.` (I have a high temperature) is English word for word; focloir.ie has `bhí fiabhras uirthi, bhí a teocht ard`, Ó Dónaill has no such use with ag. Make ga `Tá fiabhras ard orm.`, alt `Tá mo theocht ard.`, `Tá fiabhras orm.`

## MINOR
10. linking.json line 22: alt `Nuair a bhínn óg.` is accepted on the phone but ch38.json 411 (Watch out) and 1934 (`bad`) call it wrong. No example in the corpora. Delete the alt.
11. ch67.json line 1090 (b2-21-l2): `In Cois Fharraige the th between vowels is not heard: bóthar, oíche.` Oíche has ch, not th. Change the examples to `bóthar, máthair`.
12. ch04.json line 596 (a1-04-l2): `In the is always sa or san` is a false rule (sna in the plural, taught later). Say `In the, for one thing, is sa or san: sa bhosca.`
13. ch33 b1-05-l2 Watch out: `Cad atá tú ag déanamh? is not standard: Cad atá á dhéanamh agat?`, while the verbal-noun page says `Cad atá tú ag déanamh? is also said` and gives `Cad atá tú a dhéanamh?` as the rule. The learner does not meet that second standard form in the lesson. Change the line to: `Cad atá tú ag déanamh? is said, but write Cad atá á dhéanamh agat? or Cad atá tú a dhéanamh?`
14. games/rel.txt, `Níl aon chúis ann [ai bí coinn] eagla ort.`: after cúis `go mbeadh` is just as natural and is refused. Add x=`go mbeadh`.
15. news_and_society.json line 58: alt `Tá an ceart agam vótáil.` though ch54 Watch out says `Tá an ceart agat` means you're right and the right to do is `tá sé de cheart agat`. Delete the alt.
16. games/cop.txt accepts `b'` before é and í (`B'é Pól an buaiteoir`, two lines with x=b') while ch25 (a2-13-l1) calls `B'é Peadar a hathair` wrong. Ó Dónaill sides with the desk (ba stays before é, í, iad, ea). Delete x=b' from the two lines with é and í.
17. games/reamh.txt `Tá cúram na clainne [ar si].` (She has the care of the family): right (Ó Dónaill: cúram ruda a bheith ort), but `aici` also fits the English. Add x=aici.
18. docs/irish/CONSISTENCY.md ruling 13, last line, says tar éis gur is not standard for "although". Ó Dónaill has exactly that: `Tar éis gur crosadh air é, even though he had been forbidden`. The learner text is right (pages time-clauses and english-shaped); correct only the ruling, so nobody "fixes" those pages.

## Checked and good, do not break
Verb tables (autonomous, subjunctive, conditional, habitual), copula tables (7.2), genitive pages with 3.3.10 and 10.2.7, numbers and people, dates, place names and surnames, verb + preposition lists, the three dialect lessons, the treo and ma games, the fix items of B2 and the long B2 texts. The Irish is at a high standard: after about 100,000 words I found one wrong form keyed. The weak point is not the rules but the phone's typed answers (4 and 5).
Some things I doubted and cleared: `timpeall an chúinne`, `Tá ailléirge orm le cnónna` (both focloir.ie), `Ar dheis Dé`, `tiomáint faoi mheisce` as a wrong option (not in Ó Dónaill), `Is fearr déanach ná choíche`, dhá mhíle dhéag, fiche a haon cat, trí déag míle, cúig theach tábhairne dhéag, beirt with an adjective.
