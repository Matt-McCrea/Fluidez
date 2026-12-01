# r2 fix log, fr-nl

## Fixed (sources, then rebuilt: verbs, words, gaps, phrases, cards, irregular, convos, desk build/grammar/search/look-up/packs/link-audio, bump-cache; gates PASS; test-francais, test-nederlands, both app tests, test-desk-core pass)
- B1 B3 M-desk verbs: desk/fr/lang.js and desk/nl/lang.js wrap the grader: a printed cell (allé(e), allé(e)(s), assis(es), X (or Y), heb gelopen (or ben)) accepts each form a learner types, wrong agreement stays wrong. No change in desk/core. New second forms printed: paie (or paye), m’assieds (or m’assois), u heeft (or hebt), jij kunt/wilt/zult (or kan, wil, zal), wilde (or wou), houd/rijd/snijd (or hou, rij, snij), joeg (or jaagde), verried (or verraadde). The six être or avoir verbs print both and the head says: with an object it takes avoir. se rappeler: no agreement.
- B2 falloir, pleuvoir: only il in every tense; no -ant form for falloir. B4 zullen: no perfect, no participle. B5 gedragen, herinneren with me, je, zich, ons. MINOR: heads can, must, may, shall; no ik and no command for gebeuren, lukken, schelen, blijken, kosten, duren, klinken, betekenen; no command for heten, hoeven, lijken.
- B6 B7 M1 M2 (tools/fr/gaps-lib.js, 336 notes changed): the helper comes from the verb, not from the sentence (\b fails before é, the cause); with être the note says what it agrees with; mangions, voyagiez explained; regular -re verbs; -er verbs whose stem changes say so; se souvenir named in full; pour que alone, else the whole clause; ouvre no longer irregular; si after the gap and s'il seen; falloir and pleuvoir: only il; rester no longer a verb of movement; no note says a thing twice.
- M3 M4 M15 (tools/nl): one line per note; Zij is ___ klaar; separable verbs judged on the verb part (opbelde, aankomt); zijn, kunnen, mogen, willen no longer called the stem; weet, zit: the stem ends in t already.
- Found on the way: 4 French gap items without elision (te écris, que elle, que au, que une): sentences changed; both gates now refuse missed elision (fr), a note that is a list, a doubled note.
- M5, M7, M8 (plus 37 more real orders; same sentence, same orders everywhere), M10, M11 and about 85 more raw dictionary glosses (or = gold, chiffre, rentrée, cassette, haai, pijl, huisdier ...), months and golf without a plural, het water: wateren, M12, M13, M14 (all 106 lines spaced), M16 (de and het from words.js; plural, two-gender and verb homographs left alone; spijt, tijd), M17 (and the verb after ne, me, le ...).
- M6: alts on dictation lines are now only other spellings of the same sounds (20 lines; more than the six named: Elles travaillent, Ils n'habitent, Parlent-elles ...). The page sends only the line, so the French adapter reads them from the open unit. La dictée room compares with the spelling written.
- Writing check: run over 7,080 French and 7,037 Dutch sentences, no false flag (was 10 and 10).
- MINOR: the two prompts with a friend, to a woman, his mother, watchmaker, Interviewer (and meta.json), belt, vivre without e, courtyard.
- Tests: "panel round 2" blocks in tools/test-francais.js and tools/test-nederlands.js (every verb, every cell, against FR.form and NL.form through the real grader; writing check over all lines; notes; spacing; glosses; orders; dictation alts).

## Skipped
- M9: the test line reads (to a friend), so u is rightly refused there.
- M6 a1-05 line itself kept (its recording sounds the same as au musée), both spellings accepted.
- Recorded lines that are correct but could be better (fr a1-04-h1 n'achète rien, Il pose; nl a1-07-h1 op het station, a1-12-h1 Laat even weten, a1-03-k1, a1-09-k1): a listening page is voiced whole or not at all, so only with the next audio run.
- Monsieur Petit, Monsieur Morel capitals in the fr listening pages: same reason (needs fr entries in SAME of tools/desk/link-audio.js).
- Elles vont aux musées (a1-05 transformation): right French, kept.

## Left over
- No browser slot: the Fill it in page itself was not clicked; the real grader and adapter were run in node (tests), core/verbs.js is unchanged.
- If desk/core/pages.js 488 passes alts: line.alts, the adapter's sameSound can go.
- tools/test-francais-app.js 945 lets the two conversation lines below wait for a voice.

## New lines for voices
- fr desk: a1-12 story: C'est mon nom ! Je l'ai écrit samedi. / Alors, il y a trois horlogers dans cette maison ! / Et elle sourit. a1-01 speaking: Je suis professeur. Et vous ? a1-02 speaking: Il y a une cour.
- nl desk: a1-12 story: Dat was voor onze poppen. Het staat bij mij in de keuken. / Nu weet Clare alles. Willemien snijdt de taart, en Mosterd krijgt ook een stukje.
- fr conversations (old clips taken out): fr-way#3 Tout droit, puis à gauche. On peut y aller à pied ? / fr-phone#4 Vers sept heures, je crois. Tu veux lui laisser un message ?
- fr words: l'or.
- Other speaking models still without a voice (from r1): fr a1-04, a1-10, a1-11, a1-12; nl a1-03, a1-12.
