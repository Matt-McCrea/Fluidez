# Checking Irish by machine

`node tools/ga/verify.js [--look] file.json ...` checks every Irish string of a desk chapter (or `--lines file.txt`). ERROR = almost surely wrong; `--look` adds the doubtful ones. `node tools/ga/lookup.js word ...` prints gender, cases, plurals, verb tables; `node tools/ga/lookup.js --attest "phrase"` counts a phrase in the Irish Wikipedia (404,000 sentences), the UD treebank (4,910) and Tatoeba (3,042) with examples. `node tools/ga/verify-recall.js` plants errors and counts what is caught.

Layers: every word in BuNaMo (171,000 forms, any legal mutation) or the GaelSpell list; mutation after particles, possessives, prepositions, article (by gender and case), numbers; verb form and its mutation; noun with adjective; genitive after verbal nouns with an and after compound prepositions. All written here in tools/ga; the outside sources are data only.

Data (in tools/ga/vendor, not committed, not published): BuNaMo and the frequency list (ODbL), GaelSpell list (GPL), UD_Irish-IDT (CC BY-SA 3.0), Tatoeba (CC BY), Vicipéid (CC BY-SA).

Not used: An Gramadóir (Kevin Scannell's checker). It is a program, not data, and running it was refused by the permission system on 1 Dec 2026. Allowing it would add a second opinion.

Cannot see: wrong meaning, wrong idiom, English-shaped sentences, wrong preposition after a verb (use --attest), gender or case where the form is ambiguous, word order, a real word in the wrong place.
