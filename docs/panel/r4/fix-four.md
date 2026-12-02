# r4 fix log: four (ling-four, plus learn 1, ui 1 and 2, play-desk 1, 2, 4, 8, ling-ga BLOCK, fix-ga asks)

## Fixed
- B1 conversations, all six desks (desk/core/pages.js accepted()): a reply that passes the content checks is now graded for form: the unit's Watch out (ru, ar: word for word in one clause; D.watchOut where loaded), the writing check (refuses in fr nl ga; shown only in es, whose proofreader flags 5 right replies), and D.grade against the models, whole and clause by clause (another form of the word, the pronoun, -ka/-ki, hādhā/hādhihi, the person of the verb, the feminine -a, "Who is meant here?"), and the typed-line hint on a clause that is a model clause with one word changed (verb form, article). A named fault refuses with "Not quite. <note>"; a softer note shows under the bubble. Russian in Latin letters is also checked through its Cyrillic reading.
- The Irish writing check answers later: the reply now waits for it (accepted() returns a promise in `wait`; reply() and the bubble use it). Spelling-only flags are not faults in a free reply.
- Bubble under a reply (play-desk 1): never "Another good version"; "The model says:" with the differences marked, and the note under it.
- ru lang.js: scriptNote picks the model with most words in place, names the pronoun (я for меня), two words in other forms, an ending on a name (для Антон, с Тима, в саде); like() needs the whole word in Latin (M3: ya khochu eta knigu no longer gets the хо́лодно line); watch in conversations only on the mistake word for word.
- ar lang.js: the person of the verb (tadhhab for adhhab, script and Latin), the feminine -a (saghira), -ka/-ki in Latin without "you" in the line, the vowel of -ka/-ki written in script (مِنْ فَضْلِكِ to a man); hādhā note only before the noun it goes with.
- Scene data: ru-a1.txt and ar-a1.txt have every wrong reply of the report as `n` (26), not lines for бутылку воды and the woman's forms in a1-09, need "the grocery" (ar a1-12 t4); ru a1-09 brief "You are Emma", models были/видела/работала (m3); хочешь accepted (m1). fr/nl scenes.txt: m1 and m2 all fixed (papa, a bare room answer, tu restes, bare Non, aimer pas de, terug kom, in de Brink, thanks needed).
- Irish (coordinator): Tá mé Nina, Is mé múinteoir, Tá sí ina chónaí i Gaillimh are `n` in ga-a1.txt and refused. 18 Irish y lines the proofreader rightly flagged were put right (Ní dhearna, an chasacht, Is mise máthair, Cé atá, d'uimhir, deich n-alt, roimh mheán, níos lú, na fidle, faoi shonraí, Ní fhaca, le hasma, m'fhón, roimh an ngeimhreadh, go ndeachaigh; ag rá an rud céanna reworded).
- M1 phrase rules: est-ce que only before a clause with its verb before any comma, never on Vous êtes ?; no "toi qui" to vous; no On peut me; no command kept in tu form with s'il vous plaît; vous êtes + plural stays; madame, monsieur, a waiter or a ticket clerk stay vous; Rendez-vous is no command. nl: volgens/met mij never me; commands with je or u skipped (Maak je geen zorgen, Doe je jas aan, Zegt u het maar); voor je + noun gives uw. Each rules file exports bad(), applied to its own output and tested over all data in tools/test-frnl-desk.js. All 1,228 fr and 552 nl generated alternatives were printed and read; what that reading found wrong is fixed (Tu es ouverts, Rends-toi, tu with madame, Attends, laissez-moi, s'il te plaît to a waiter, Est-ce que ça roule, voor u gastvrijheid). Hand alternatives dropped: Adieu, moins quart, salle de bain, Désolé ?, Un aller simple Lyon, billet simple, Tu as une adresse mail ?; nl Lang zal hij leven.
- M2 and learn 1 Keep mine (lesson.js, pages.js): only after the second miss, never in unit tests or level checks, never on gaps or one word, never after a named fault or with a word in no list (D.keepOk); a kept line stays in Mistakes, so review asks it again. Outlined button with the line "Keep your wording. It is not marked; we will ask it again later." Tested in tools/test-desk-core.js.
- ui 2: every first miss starts "Not quite."; "Not the model's wording at X" is said "The model words it differently at X" (typed lines, translation lines, reading answers, conversations).
- M4 proofreaders: all named misses caught (fr très gentil, Les enfants joue dans, Hier, nous avons parti; nl dat hij woont in Gent, Zaterdag ik ga, kinders, Het kosten, vind ... interessante, een mooi molen, a second participle after en, geëten); m6 "Mijn zus en ik gaat" now says "Two people". Zero false flags on all course lines and the right sets; three right texts added to tools/nl/src/proof-set.json.
- play-desk 8: nl ze/zij, je/jij, we/wij as subject are the same answer (desk/nl/lang.js).
- fix-ga: lesson.js asks Desk.lang.whyFits before showing it.why beside a wrong answer.
- Tests: tools/test-lang-scenes.js sets the scene's chapter (Watch out counts), loads the Irish proofreader and lesson.js, waits for async checks; the three scene tests load lesson.js; notes print with REFUSED.

## Measured (play-desk r4 near misses in conversations, accepted before -> now)
ru ending 27->0, person 17->2, tense 13->2; ar person 6->2, tense 5->2, gender 1->0; fr tense 25->9, person 7->5; nl tense 29->6, person 5->0. Right replies refused on the scene tests: 0 in all six (ru 415, ar 435, ga 2678, fr+nl 1489 checks, es 21982).

## Skipped, with reason
- Third-language words in es/ru/ar conversations: the word lists in reach (EsProof.known) call 488 of 5,265 right Spanish replies unknown (doña, jamás, todavía); ru/ar only flag a Latin word inside a script reply.
- Reviewer's other alternatives judged right: payer en carte, Excusez-moi du retard, met vakantie, Wat krijg je van me, Het spijt mij zo.
- m4, m5 (Arabic Latin hint wording, refused spellings): not in this task.

## Left over (other owners)
- core.js: "Next:" on a finished step (play-desk 9).
- ga lang.js watchLine matches "fhan mé" inside "Níor fhan mé"; the Irish grade's own Watch out notes are taken as faults only through the proofreader there.

## New lines that need voices (conversation models)
ru a1-09-s1: Там я ви́дела Анто́на. / Я рабо́тала весь день. / Весь день я рабо́тала.
nl a1-10-sc1: Ja, ik kan vandaag om vier uur komen. Dank u wel.
