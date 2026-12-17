# Áptaista word data: how it is built

Generated from open data (English and Greek Wiktionary through kaikki, and the el_50k subtitle frequency list), then gated. Nothing in `ellinika/data/` is edited by hand: every fix lives in `tools/el/src/` with a reason attached.

## Commands

Run one at a time, under nice (8 GB laptop). Each script streams the big files line by line.

```
nice -n 15 node tools/el/extract.js         # kaikki-greek.jsonl -> vendor/cache-en.json, vendor/freq-lemmas.json
nice -n 15 node tools/el/build-verbs.js     # -> ellinika/data/verbs.js (EL_VERBS, EL_VERB_INDEX)
nice -n 15 node tools/el/build-words.js     # -> ellinika/data/words.js (EL_WORDS, EL_NUMBERS, EL_FUNCTION), nouns.js (EL_NOUNS, EL_ADJ)
nice -n 15 node tools/el/extract.js --el    # Greek Wiktionary -> vendor/cache-el.json, only for words now in the data
node tools/el/build-irregular.js            # -> ellinika/data/irregular.js (EL_IRREGULAR), prints the lists
node tools/el/gate.js [--warn]              # exit 1 on any failure
node tools/el/lookup.js γράφω πόλη μεγάλος  # our table beside both Wiktionaries, with disagreements
```

`extract.js --el` only matters for the -μένος participle fallback and for lookup.js; after it, run build-verbs again.

## Inputs

- `tools/el/vendor/kaikki-greek.jsonl` (English Wiktionary, Greek entries), the Greek Wiktionary dump extract, `el_50k.txt` frequency list.
- `tools/el/src/verbs-core.txt`: course-core verbs with band and gloss; these always get in.
- `tools/el/src/a1-essentials.txt`: words forced to A1 (family, days, months, time, food, colours, places, body, greetings, transport).
- `tools/el/src/function-words.json`: hand tables for articles, personal pronouns (strong and weak), possessives, demonstratives, ποιος / πόσος / τι, όλος, κάποιος, κανένας, καθένας, άλλος, relatives, reflexive, preposition plus article, numbers 1 to 1000 with gender forms, ordinals; about 125 headwords.
- `tools/el/src/overrides.json`: merges, excludes, drops, whole tables, model verbs, cell replacements, null-cell rules, glosses. Every entry carries `why`.

## Counts (16 Dec 2026)

- Verbs: 648 (skipped for no table: αντικαθιστώ, απεχθάνομαι). Classes: A about 386, B1 82, B2 79, deponent -ομαι 70, -άμαι 4, -ιέμαι 4, -ούμαι 6, irregular about 17.
- Words: 4,058 headwords: noun 2,391, verb 648, adj 589, adv 302, conj 29, pron 27, num 33, prep 19, intj 11, part 5, art 4. Bands A1 623, A2 798, B1 1,144, B2 1,493.
- nouns.js: 2,391 noun tables (nom, acc, gen, voc in each number; flags for indeclinable, singular-only, plural-only), 589 adjective tables (3 genders, 4 cases, 2 numbers, comparative and superlative where known).
- irregular.js: present 13, imperfect 15, aorist 133 (grouped: no simple past, past in -ηκα, new stem), dependent 18, imperative 11.
- Gate: 0 failures, 91 warnings (listed below).

## What the gate checks

Fails on: an empty or dash cell not flagged null by a rule in overrides; a polysyllable without exactly one tonos (or a monosyllable with one, beyond the allowed ones); Latin letters, final σ or non-final ς; Katharevousa verb endings; missing gloss; duplicate lemma. Warns on: aorist forms not stressed on the antepenult where the augment rule expects it, and noun genitive plurals whose stress differs from the expected rule.

The 91 warnings are real Greek, kept on purpose: internal augments in learned compounds (συμμετείχα, υπήρξα, προήλθαν) and colloquial genitive plurals that keep the stem stress (νούμερων, κοτόπουλων, σύννεφων) or learned ones (πτερύγων).

## Hand fixes, by kind

- Selection: contracted pairs merged (αγαπάω with αγαπώ, μιλάω with μιλώ; the other spelling stays as `la`), vulgar and Katharevousa-only verbs excluded, passives without their own meaning folded into the active, εύρω / ηύρα and ιδώ families dropped.
- Whole tables: πάω, πρέπει, πρόκειται, συμβαίνει, χιονίζω; months (singular only), μέρα, αυγό.
- Model verbs where the source table is thin: λυπάμαι like θυμάμαι, μεγαλώνω / σιδερώνω / μετανιώνω like ξαπλώνω, ξεπερνάω like περνάω, ξεφεύγω like φεύγω, λειτουργώ like θεωρώ.
- Imperfective-only verbs (είμαι, έχω, ξέρω, αξίζω, ανήκω, χρωστάω and others): no aorist, the dependent is the present (να έχω).
- Cells: περιμένω (aorist περίμενα, dependent περιμένω), επιμένω and other internal-augment aorists, κάθομαι imperative κάθισε with κάτσε, σηκώνομαι σήκω, -άρω loans (ρίσκαρα), double-accent source typos.
- Self-check fixes (40 verbs and 41 nouns and adjectives read through): gerunds that held the learned -ουσα participle (υπάρχοντας, αυξάνοντας, συμμετέχοντας, δρώντας and five more); αυξάνω imperfect αύξανα; υπάρχω plural υπήρχαμε, υπήρξαμε; everyday -τηκα passives for νομίζω, προστατεύω, απογοητεύω, συνοδεύω, διακινδυνεύω; -μένος forms removed from βγαίνω, μπαίνω, ανεβαίνω, κατεβαίνω (they belong to βγάζω etc.); no imperative for μπορώ, no continuous imperative for ξέρω; καλός καλύτερος / άριστος, γλυκός γλυκύτερος; πολύς genitive πολλού.
- Null cells, each by rule: no gerund for medio-passive lemmas; no continuous imperative singular for B2 and medio-passive verbs and a named list; simple imperative singular missing for a named list (να βρεθείς serves); -μένος participle null where neither Wiktionary has one; singular-only and plural-only nouns; genitive plurals not in use (diminutives, many feminines in -α / -η).

## Still uncertain

- Frequency ranks come from subtitles, lemmatised by Wiktionary form-of links: some nominalised adjectives and homographs land oddly (χρόνια read as χρόνιος was excluded by hand). Bands beyond the first 800 or so words are rank-only.
- Glosses past the core list and the hand gloss map are trimmed Wiktionary first senses; worth a read before they reach learners.
- The ppp null list trusts that both Wiktionaries lacking a -μένος form means none is in use.
- Learned verbs keep Wiktionary's choices where both are standard: -θηκα passives (ελέγχθηκα, καλύφθηκα, υποστηρίχθηκα), -εύσου imperatives (θεραπεύσου), ήμαστε / ήσαστε ahead of ήμασταν / ήσασταν, αγαπάνε ahead of αγαπούν (the other form is in `alt`).
- Spelling pairs: παππούς (ππ), αυγό beside αβγό, αδελφός rather than the spoken αδερφός as headword. A course writer may prefer the spoken forms.
- λέγομαι takes its aorist (ειπώθηκα) from λέω's passive; ξεφεύγω imperatives (ξέφυγε) are by hand; learned internal-augment imperatives (προτείνω, αποτυγχάνω, υποφέρω and others) are nulled rather than guessed.
- Comparatives are filled only where the table gives them; many adjectives have none yet.
- ποιος and the other function-word tables are hand-typed and gate-checked but not cross-checked against a grammar line by line.

## Second reading (16 Dec 2026)

A grammarian's and a learner's read of the A1 and A2 words, all 648 verbs, the function-word tables, the A1 and A2 noun and adjective tables, the top 150 verbs and every verb in irregular.js. Every fix is in `tools/el/src/` with its reason; rebuilt and gated (0 failures, 91 warnings, the same kept ones).

Builder changes (the fixes could not be said in overrides alone, so the builders learned four keys): `words.band` and `verbs.band` (move a word or verb to a band, `'word'` or `'word|pos'`; a word not yet in the list is added), `words.spoken` (the spoken spelling heads the entry, the other goes to the entry's new `alt` list), `words.alt` (other accepted spellings), and `adjSet.alt` (a hand adjective table brings its own alternatives, or none).

Fixes by kind:
- Verb glosses: 202 rewritten (everyday sense first, short, "to ..."): πετάω to throw (away); to fly, γίνομαι to become; to happen, χάνω to lose; to miss, φτάνω ... to be enough, παθαίνω, σβήνω, μαλώνω, κυκλοφορώ and others; Wiktionary doublets trimmed (to beseech, supplicate -> to beg, plead).
- Verb bands: 77 moved. Out of A1: σκοτώνω, κλέβω, σώζω, καταφέρνω, νοιάζομαι, υπόσχομαι, ελέγχω (B1); ρίχνω, πιάνω, πέφτω, πειράζω, συγχωρώ, πετάω, καλώ, σηκώνω, χτυπάω, εννοώ, σημαίνω (A2). Into A1: χρειάζομαι, σπουδάζω, φτάνω, αρχίζω, τελειώνω. B1 to A2: χρησιμοποιώ, προσέχω, αποφασίζω, συμφωνώ, εξηγώ, φαίνομαι, συνεχίζω, καπνίζω, ξαπλώνω, μεταφράζω and 15 more. Crime-drama verbs out of A2 (βιάζω B2; πολεμάω, κατηγορώ, εγκαταλείπω, αποκαλώ and 20 more B1). A1 now 57 verbs.
- Verb cells: 68 cells in 25 verbs. είμαι: ήμασταν, ήσασταν first (ήμαστε, ήσαστε accepted). παρακαλώ, εκτιμώ: their own -ώ present first (the -άω forms accepted). θυμίζω: the source misspelt the stem θυμήζ- in 10 cells. βοηθάω impf 3pl βοηθούσαν (not βοήθαγαν), συναντάω συνάντα, ακούω άκου first, προστατεύω προστάτεψα first, κάθομαι accepts έκατσα, να κάτσω. Nulled: 14 invented imperatives in -σου (πάρσου, αναφέρσου, αισθάνσου ...; φέρσου and συμπεριφέρσου kept), 3 learned participles (σεσημασμένος, υπεσχημένος, αναρωτημένος), the imperatives of αρέσω, αξίζω, μπορώ. υποψιάζομαι rebuilt as a deponent (its table was the unused active). σημαίνω loses its learned passive.
- Word glosses: about 790 set (937 hand glosses in all now): every A1 and A2 entry read; Wiktionary junk replaced (βλάκας, βλακεία, πλάσμα "blood plasma", λοχαγός, συγχρονισμός, αγορά "agora", παρασκευή, μετρητός), first senses corrected (χώρα country, γλώσσα language; tongue, διεύθυνση address, πρόταση sentence; proposal, αδύνατος thin; weak; impossible).
- Word bands: 801 moves. 356 everyday words forward to A1 and A2 (kitchen, bathroom, food, fruit, seasons, clothes, school, house, jobs, body, weather, animals, φέτος, πέρυσι, νόστιμος, όρεξη, χαίρετε ...). About 445 subtitle words back to B1 and B2 (όπλο, φυλακή, πτώμα, πράκτορας, δολοφόνος, σερίφης, λοχαγός, ναρκωτικό, δολάριο, δραχμή, απόδοση and συγχρονισμός, which are subtitle credits). Bands now A1 552, A2 642, B1 1,362, B2 1,521 (A1 and A2 together 1,194, against 1,421 before, of which far fewer are crime and war words).
- Added headwords: 20 or so that were missing (διακοπές, γυαλιά, Ελλάδα, Αθήνα as hand tables; γιαούρτι, σουβλάκι, πιπέρι, σκόρδο, αγγούρι, πιρούνι, περίπτερο, τετράδιο, περιοδικό, πολυκατοικία, πλάτη, κρύο, γλυκό ...). θείος (uncle), κύριος (Mr), μηχανικός (engineer) kept as nouns beside the adjective; αλήθεια split into noun (truth) and adverb (really?).
- Spellings: αδερφός, αδερφή, αδέρφι head their entries (αδελφός, αδελφή, αδέλφι accepted), αυγό heads (αβγό accepted). Excluded: άλογος (a misreading of άλογα), μαλάκα, παρασκευή, μετρητός, ελεύθερο, πράμα, the duplicate αβγό; dropped duplicates φίλος adj, κόκκινο, πράσινο, βράδυ adv.
- Function words: numbers in their spoken form first, as Κλικ στα Ελληνικά and speech have them: εφτά, οχτώ, εννιά, δεκαεφτά, δεκαοχτώ, δεκαεννιά, εφτακόσια, οχτακόσια (επτά, οκτώ, εννέα ... accepted); αυτός, που, μισός glosses. The article, personal pronouns (strong and weak), possessives, demonstratives, ποιος, πόσος, όλος, κάθε, κανένας, καθένας, relatives and numbers 1 to 1000 with gender were checked line by line against Τριανταφυλλίδης: no errors.
- Noun and adjective tables: the A1 and A2 tables were checked by rule (stress moving in the genitive of -ος nouns, -μα and -ος neuters, -ής/-ές/-άς/-ούς plurals in -ές and -δες, -ί neuters, indeclinables). Fixed: ξάδερφος genitive ξαδέρφου, ξαδέρφους; βαρύς rebuilt in the spoken -ιά forms (the table had learned βαρεία, βαρείς); βρώμικος and μικρός lose wrong feminine alternatives (βρώμικια, μικρά); παλιός comparative παλιότερος; κρύος gets κρυότερος. άνθρωπος, φοιτητής, καφές, παππούς, μάθημα, κράτος, πόλη, μπαμπάς, γονέας, πολύς, καλός were already right.

Decisions taken:
- αγαπάνε or αγαπούν: -άνε first for every -άω verb (the headword is αγαπάω, μιλάω, and Κλικ στα Ελληνικά prints -άνε); -ούν accepted. Verbs whose headword is -ώ (παρακαλώ, εκτιμώ, the B2 class) take -ούν first.
- ήμασταν, ήσασταν first; the medio-passive imperfect already had -όμασταν first, so the two now agree.
- Learned -θηκα passives (ελέγχθηκα, καλύφθηκα, επιλέχθηκα) stay first: they are what learners read in signs and news; the -τηκα forms are accepted.

Still unsure:
- Glosses and bands past A2 were only skimmed (the B1 and B2 lists are long); obvious junk among the B1 words that were promoted was fixed, the rest is still trimmed Wiktionary (εξέταση had "of plans", λόρδος, ταγματάρχης read like dictionary definitions).
- Numbers: whether a course writer wants εφτά, οχτώ, εννιά or the written επτά, οκτώ, εννέα first. Both are accepted; only the order changed.
- A2 is now smaller (642 with verbs); if the course needs about 800 A2 words, the next B1 words by rank are mostly ordinary and can be promoted after a read.
- The B1 verb aorists in -ευσα (θεράπευσα, απογοήτευσα, δημοσίευσα) were left as Wiktionary gives them; Τριανταφυλλίδης has -εψα for some (συνόδεψα).
- The app's word code still reads `w.ru` (copied from Svobodno): EL_WORDS entries are `el`, so the word games will see nothing until el-items.js is switched to `el` and the new `alt` lists.

## Grammar banks (17 Dec 2026)

The sentence banks behind the grammar tiles, built as in Svobodno: authored frames whose answer, options and accepted forms are computed from the app's data (verbs.js, nouns.js, words.js with EL_ADJ, the function words), never typed.

```
node tools/el/build-gaps.js            # build and gate all six banks, write ellinika/data/gaps-*.js
node tools/el/build-gaps.js --check    # gate only, write nothing
node tools/el/build-gaps.js --show ptoseis 60   # read 60 rows spread through a bank
node tools/el/build-gaps.js --warn     # list the warnings (three options, long sentences, duplicates)
node tools/el/bump-cache.js && node tools/test-ellinika.js && node tools/test-ellinika-app.js
```

Code: tools/el/gaps-lib.js (data loading, verb cells, the article and τη/την rule, enclitic double accents, numbers) and tools/el/build-gaps.js (one builder per bank, the gate, the writer). Frames: tools/el/src/<bank>/*.txt, fields split by `|`, `#` for comments. Every row has a band, a card key from tools/el/src/cards.json, English, a cue and a why line.

| bank | rows | A1 | A2 | B1 | B2 | frame fields |
|---|---|---|---|---|---|---|
| rimata (verbs in sentences) | 435 | 184 | 180 | 64 | 7 | band, tense, verb, person, sentence, English, why? |
| opsi (aspect) | 301 | 0 | 196 | 80 | 25 | band, kind (fut na neg imp past), verb, person, C or S, sentence, English, why? |
| ptoseis (articles and cases) | 393 | 181 | 152 | 38 | 22 | band, mode (art se indef np n), noun[/g], case number, sentence, English, card?, why? |
| antonymies (pronouns) | 302 | 83 | 158 | 47 | 14 | band, card, spec (verb form person clitic[+clitic] [particles], poss noun case num person, str person case), sentence, English, why? |
| epitheta (agreement, comparison) | 308 | 112 | 113 | 65 | 18 | band, adjective (cmp: or sup: in front), noun[/g] or -/g, case number, sentence, English, why? |
| arithmoi (numbers, time, dates, prices, ages) | 253 | 74 | 133 | 37 | 9 | band, card (arithmoi or ora), n g case, ord:n g case, month:Name or yr:n, sentence, English, why? |

Rimata rows join the computed verb rows (`lz`) in the Verbs game; their topic is the tense id. In opsi the cue names only the person, so the context words decide the aspect; only frames where one aspect alone is right are kept, and verbs whose two stems share a form (κάνω, περιμένω, πάω) are left out.

The gate fails a row when: the answer is not computed or not among the options; options repeat; fewer than three options; an accepted form is offered as wrong; any Greek word with the answer, any option or any accepted form fails EL.accentFaults; the answer stands elsewhere in the sentence; θα, να, δεν or μη(ν) is doubled; there are Latin letters or a dash; the band or card is unknown. Three options and sentences over 16 words are warnings (147 rows have three options, where no fourth real form exists, as η Γαλλία, της Γαλλίας, τη Γαλλία; the app test accepts three, as Svobodno's).

Rulings built in:
- τη or την by the rule (ν before a vowel and κ π τ ξ ψ γκ μπ ντ τσ τζ). Where the rule drops ν, την is also accepted; before κ π τ and the clusters, τη is also accepted; before a vowel only την. τον always; the colloquial το for τον is never offered.
- Masculine έναν stands only before a vowel or κ π τ ξ ψ μπ ντ γκ τσ τζ, so ένα is plainly wrong there.
- A weak pronoun after the blank leans on the answer: a word stressed on the third syllable from the end takes a second tonos (Τηλεφώνησέ μου, δάσκαλοί μας), by the el-text rule, in the answer, the options and the accepted forms.
- After a command both orders of two pronouns are accepted (δώσε μου το, δώσ' το μου); before the verb only μου το.
- Comparatives accept πιο + the adjective; superlatives are article + comparative or ο πιο.
- Ages with χρονών accept the neuter (είκοσι ενός or είκοσι ένα χρονών); compounds ending in 1 are used for ages only, never for masculine accusatives or dates (είκοσι έναν, είκοσι μία Μαρτίου vary in speech).
- Dates: στις + feminine number + month in the genitive (also the spoken Μάρτη, Μάη...); the first is την πρώτη. Years read as neuter after το.
- Numbers accept δυο, επτά, οκτώ, εννέα, μια, επτακόσια, οκτακόσια, εννεακόσια and the other written forms.

Data added for the banks: tools/el/src/names.json (people's names, bank use only) and noun tables in tools/el/src/overrides.json for Κρήτη, Κύπρος, Αγγλία, Γαλλία, Ιταλία, Γερμανία, Θεσσαλονίκη, Πειραιάς, Πάτρα, πορτοκαλάδα, λαϊκή, Ευρώπη (words rebuilt: 4089, gate 0 failures).

el-text.js accentFaults, open points: its enclitic check flags synizesis words (γάντια, χέρια, παπούτσια, καινούργιο, ήπιες), "το 1990" after an antepenult word, and a proclitic μου before a verb (frames were reworded round them); σκιά is flagged mono.

## Blind judging (17 Dec 2026)

Method as the Arabic app's. `node tools/el/make-blind.js` packs a sample into tools/el/judge/ (gitignored): every row of opsi and antonymies, 40% of the other four stratified by card key and band (seeded), each item with the sentence, the English, the cue and the options shuffled, never the answer, the accepted forms or the why line. The judge (a careful native editor's reading, without the keys) writes `<bank>-N.picks.json` with a pick, "also" for any other option that is right in that sentence, and "bad" for an unnatural sentence or a wrong English. `node tools/el/score-blind.js` counts a pick as agreeing when it is the answer or an accepted form, and lists every disagreement, second right option and bad item. Do not rebuild the banks between packing and scoring: ids are row positions.

Sample: 1,185 of 1,995 rows. Agreement on the pick:

| bank | judged | agree | second right options | bad items |
|---|---|---|---|---|
| rimata | 187 | 100% | 0 | 1 |
| opsi | 304 | 99.3% | 15 | 0 |
| ptoseis | 163 | 98.8% | 0 | 6 |
| antonymies | 302 | 99.3% | 0 | 10 |
| epitheta | 126 | 100% | 2 | 1 |
| arithmoi | 103 | 100% | 0 | 0 |
| all | 1,185 | 99.5% | 17 | 18 |

Fixes, by kind:
- Wrong keys (3): βλάπτει σοβαρά takes the accusative (την υγεία), not the genitive, so the frame became ο μεγαλύτερος εχθρός της υγείας; την άσκηση needs την έκανα, not το; τα ρέστα needs Κράτησέ τα.
- Weak pronoun of the wrong gender for its antecedent, no option right (3): τον δρόμο, τον κανόνα (masculine), την ομπρέλα (feminine).
- Aspect frames where both aspects are good Greek (12 of 17 flags): 3 dropped (μην ξεχνάς ποτέ από πού έρχεσαι, μην οδηγήσεις εσύ απόψε, μην ανησυχήσεις αν αργήσω); 9 reworded with a word that leaves one aspect (πάντα, συνέχεια, κάθε φορά, δύο φορές την εβδομάδα, ακόμα, πριν μπει, όταν κατέβεις, όταν πίνεις). The other 5 kept, the bank's reading the better one: Πες μου (not Λέγε μου), μην ανησυχείτε, μην υπογράψετε πριν..., Τηλεφωνείτε μας κάθε φορά, Μην αγγίζετε on a sign.
- Article doubled or missing (4): Οι περισσότεροι ___ and της νέας ___ with article options, Θα ξαναέρθουμε ___ without του, χωρίς ___ (bare ομπρέλα is the Greek).
- Unnatural sentence or English that does not match (10): δεν θέλησα (Greek says δεν ήθελα; now Η Μαρία δεν θέλησε, wouldn't), το χαμόγελο του προσώπου της, a waiter line after an unrelated sentence, a dialogue that answered a question with the same question, a dangling gerund, two clitics with no antecedent, Μου before a blank whose answer starts with μου, αυτές for unmarked them (now αυτούς), English "basic" for a superlative, Είστε έτοιμοι, παιδιά (έτοιμα is right too; now κύριοι).
- Code (build-gaps.js): masculine έναν before a consonant other than κ π τ ξ ψ and the clusters now accepts ένα (ένα μήνα was marked wrong), in ptoseis and arithmoi.
- Data (overrides.json): προτείνω's past was the learned προέτεινα only; it is now πρότεινα, with προέτεινα accepted.

After the fixes: opsi 301 rows, the banks 1,992; gate 0 failures; test-ellinika and test-ellinika-app pass.

## Audio (phone app)
- `node tools/el/audio-list.js` lists every text the app can play (letters and their lesson words, abc games' words, twins, homophones, syllables, examples; phrases with the speak packs' dialogue voices by cast; the 16 conversations' lines, the learner's side in the plain voice of its sex, the other side the variant; the 4,089 words as the app plays them, bare without article; gap sentences with the answer in place). Verb forms are not played (as Svobodno). 7,034 texts: 457 letter/abc, 3,847 words, about 770 phrases and conversation lines, 1,962 sentences.
- `nice -n 15 tools/ar/vendor/venv/bin/python tools/el/build-audio.py` (log tools/el/vendor/audio.log) makes each clip with edge-tts (el-GR Athina and Nestoras; plain voices for letters (slow), words and phrases by hash; dialogue speakers use pitch and pace variants f0, f1, m0, m1, m2 as in tools/desk/build-audio.py; 3 at a time, retries, falls back to the other voice, then the plain pitch), keeps them in tools/el/vendor/clips/ (resumable; clips under 1 KB are never kept or packed), packs 40 to a bundle (l-, w-, p-, s-<hash>.bin) into /Users/Matthew/fluidez-audio-el/phone/, writes phone/index.json and ellinika/data/audio.js (the full map, as Svobodno).
- Result: 7,034 clips, 0 failures, 96 MB (176 bundles), audio.js 530 KB. The repo /Users/Matthew/fluidez-audio-el is initialised on main (README.md, .nojekyll), no remote, not pushed. Every map offset was checked to start an mp3 frame. A live fetch check was not possible (el-audio.js has no base override).
