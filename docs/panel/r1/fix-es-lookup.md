# fix-es-lookup, round 1

## Fixed
- **Clicking a word, Spanish (ui-desk B2).** New resolver `desk/es/lookup.js` + data `desk/es/data/lookup.js`, built by `tools/desk/build-lookup.js` from the hand list `tools/desk/src/es/lookup.txt` (424 forms with their whole card list, 470 people and places, 1,521 added words, the verbs the main list lacks), people.json, word-rank.js, lib/engine/verbs.json and the course's glosses. A clicked word gives only its own cards: never words that begin alike, never English meanings. Order: function words by hand, the exact word, the verb forms by frequency, plurals and feminines, pronouns taken off (dámelo, viéndolo, vámonos, siéntese), -ito, -ísimo, -mente. Ambiguous forms (fue, como, para, sé, vino, sobre, vale, mañana, este) show both, likelier first. Names first when they are nearly always the name.
- Measured on all Spanish in desk/es (424,758 running words, 17,460 different): 135 running words without a card (0.03%, letters and English), plus 62 in names. Before: 2.3%, and wrong first cards for most function words. The 1,500 commonest read by hand twice and corrected; also every card found by pronouns, -ito, -mente, plural and accent rules.
- **Verbs look-up, any form (learner-es-upper 2).** he dicho, hubieran dicho, habría hablado, estoy comiendo, voy a ir, se lo he dado, me he levantado (levantarse), se me cayó (caerse), tengo que irme, hay que comer, fue escrito; gerunds, participles, the -se subjunctive, accents left out. The search box names the form ("he dicho" is present perfect, I). "to be" no longer gives beber; "por" no longer portarse. 698 more verbs have tables (medir, soler, caber, almorzar, mentir, reunir...).
- **Search.** `tools/desk/src/<lang>/search-keywords.json` (pages and pairs, read by build-grammar.js): a pair por/para stands for "por y para", "para or por", "por vs para", "difference between..." in the language and in English. 722 queries in `tools/desk/search-queries.txt` (es 162, nl 121, ga 117, fr 111, ar 106, ru 105): every one finds its grammar page among the first three, 708 as the first. Before: 80 were not first, most of those not found at all.
- **Clicking a word, fr nl ru ar ga.** New `desk/core/hand.js` (a new file, wraps Desk.lite; no other core file touched) + `desk/<lang>/data/lookup.js` from `tools/desk/src/<lang>/lookup.txt` (build-lookup-lite.js). Elided fr words (l', j', qu'), pronouns and articles, names and their Russian cases, Irish prepositional pronouns, verbal nouns and changed starts, Arabic prefixes, endings, dual and tanwin, vowels that tell words apart (من, مدرسة), persons of a shared form. Top 500 words read in each. Without a card: fr 0.29% (was 7.4%), nl 0.22% (5.2%), ru 0.20% (5.9%), ar 0.22% (9.1%), ga 0.26% (4.4%).
- Tests: `tools/test-desk-lookup.js` (930 checks, 25 s): first cards, share without a card, no card without a reason, verb phrases, tables of added verbs, all queries. test-desk-es.js loads the new files.

## Skipped
- The meaning of a word from the words round it (la before a verb): both meanings are shown, with when each is used.
- "dictionary absent for ser and estar" in search: the order of the groups is core's; with one word that is also in a grammar title the dictionary is drawn last (see below).

## For the owner of desk/core
- search.js STOP: add y e o u et ou en of и или و أو agus nó, "difference", "between" (the keywords cover the common pairs already).
- search.js line with `isTerm`: for one Spanish word that is an infinitive, draw Dictionary and Verbs first even when a grammar title has it (ser, estar).
- dock.js: nothing needed. lookup(q) reads the clicked `.w` from window.event; it also takes `lookup(q, {word: true})`.

## For others
- data/verbs.js and lib/engine know inscribir, suscribir, prescribir as regular participles (inscribido): the look-up has them right (inscrito), the phone engine may not.
- Irish: 396 running words (251 different, half of them letters, names and one-off forms) still have no card.
- After new chapters: run build-lookup.js (es) and the test; a name or word without a card goes in lookup.txt.

## New lines needing voices
None.
