# r1 fix log, fr-nl

## Fixed (sources, then rebuilt: gaps, cards, phrases, desk build/grammar/search/packs, bump-cache; gate PASS; test-francais, test-nederlands and both app tests pass)
- B1 B2 B3 B4 desk/nl/lang.js: separable verbs split in main clauses (bel op, belde op, bel op!, belt u op!), u command takes the u present (gaat u, staat u, weest u), let's = laten we + infinitive, u bent gegaan; no command row for mogen kunnen moeten willen zullen.
- B5 B6 desk/fr/lang.js: reflexive verbs show me te se (m' t' s'), perfect me suis levé(e), commands lève-toi levons-nous levez-vous, participle se levant; j' and que j' before a vowel; vous allé(e)(s).
- B7 desk/fr/rooms.js: Accord uses bel, nouvel, vieil before a masculine singular vowel noun.
- B8 tools/nl/build-gaps.js: u never accepts the inverted jij form (hebt, wilt, kunt still do).
- B9 tools/nl/gaps-lib.js: 't kofschip looks at the letter before -en of the infinitive (reizen: z, so -de). tools/fr/gaps-lib.js: nous and vous subjunctive note names the nous stem. nl card modaal tip rewritten.
- M1 (part) francais/js/fr-items.js, nederlands/js/nl-items.js: every verb gap item (and level test item) now carries `sub` = tense name (Present, Imperfect, Perfect, Past perfect, Near future ...). The desk of the English peek button is replaced by the tense name in rounds (English still shows after the answer).
- M2 marker lists: nl ott keeps nu, vandaag, morgen; fr imp drops souvent, toujours.
- M3 nl dimpl (40 items): `(hond, little)`. M4 fr ne ... que (28 items): `(boire, only)` or `___ (only)`; autres: `(fumer, never)`, `(boire, never)`.
- M6 nl: meer replaced by lief (ch08 set and test); ch09 test waren replaced by heeft. M5: the three items already carry the English line, no change.
- M7 M8 M9 M10 M11 and the MINOR accepts: alts added in ch03 (is), ch05, ch06, ch07, ch08, ch09, ch10, ch11, ch12 (nl) and ch03 ch05 ch06 ch07 ch08 ch09 ch10 ch11 ch12 (fr), 66 items; nl overleden alts and a note under the a1-09-l3 table.
- Method 13: all 331 word-order items (sets and tests) now have `chips`: lower-case first word (names kept), no final . ? ! (French standalone ? dropped). The grader already ignores case and stops.
- MINOR: nl lopend before te voet (ch07), Wat zijn uw klachten? for Wat mankeert u? (ch10 list and scene), card hz example (zijn naam), gaps-geen options (gisteren geen, vandaag geen), gaps-verg meeste and liefste accepted, wifiwachtwoord, fr phrase notes (en fait, raccompagne), fr cards (si (if), sixty-nine), fr ch05 aux magasins now aux musées, ch12 model parce qu'elle est revenue, ch03 It has come from Nantes. Se lever takes être (note).
- Tests: tools/test-nederlands.js and tools/test-francais.js each got a "panel round 1" block (u forms, notes, brackets, desk verb tables, chips).

## Not done
- tools/convos/fr.json (not mine): C'est à pied? -> On peut y aller à pied ? ; Je peux lui laisser un message? -> Tu veux lui laisser un message ? ; rue Victor-Hugo ; Bonne soirée, madame -> Have a good evening. ; space before ! and ?.
- M1 level test and weekly check show the tense only if the arcade files print it (see report).
- Not looked at: words.js, packs.js beyond rebuild.

## New or changed spoken lines (no audio built)
nl: Zij gaat lopend naar het station. (ch07 example and set). Wat zijn uw klachten? (ch10 scene). Wat is het wifiwachtwoord? (spelling only, same sound).
fr: Elles vont aux musées. Il prend le tram et va au musée. (alt only). Samia va aux musées à pied. (ch05 dictation). Nous allons ___ musées (question only).
