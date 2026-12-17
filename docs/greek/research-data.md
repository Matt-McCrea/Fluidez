# Greek data sources: research and assessment

Standard Modern Greek (language code el). Written 16 Dec 2026. Nothing here builds the app; it records what the open data can and cannot give us. Re-run with `sh tools/el/vendor-get.sh` then `nice -n 15 node --max-old-space-size=3500 tools/el/assess.js --samples`.

## 1. Sources fetched (tools/el/vendor/, gitignored, 675 MB in all)

| File | What it is | Licence | Size |
|---|---|---|---|
| kaikki-greek.jsonl | English Wiktionary, Greek entries, all parts of speech (kaikki.org/dictionary/Greek, extracted 30 Oct 2026, the "postprocessed" file, which kaikki marks deprecated but still serves; the Dutch build used the same kind of file) | CC BY-SA 4.0 (and GFDL), cite wiktextract | 221 MB, 949k senses, el entries: 47k nouns, 18k adjectives, 13.6k verbs |
| elwikt-greek.jsonl | Greek-language Wiktionary (el.wiktionary), Greek entries. The raw file is 1.1 GB, so it is stream-filtered by tools/el/filter-elwikt.js to Modern Greek verb, noun, adj, adv, num, pron and so on, slim fields, proper names dropped (they were 229 MB) | CC BY-SA 4.0 | 450 MB (raw 1.15 GB) |
| el_50k.txt | FrequencyWords el, 50k most frequent word forms from OpenSubtitles 2018, format "form count", not lemmatised | CC BY-SA 4.0 for the data (code MIT) | 1 MB |
| tatoeba-el-en.tsv | Tatoeba Greek sentences joined to their English translations by tools/el/join-tatoeba.js (columns: Greek id, Greek, English id, English). The join streams the 25 MB English file and keeps only linked ids | CC BY 2.0 FR, credit Tatoeba contributors | 3.2 MB, 32,386 pairs |

Notes on the two Wiktionaries. kaikki's "Greek" page under /dictionary/ is English Wiktionary; /elwiktionary/Greek is the Greek edition (the elwiktionary index page is a list of languages, there is no single Greek file with a different name). The Greek edition has far more headwords (about 133k nouns, 139k adjectives, 135k verbs, most of them bare form pages) but its entries are glossed in Greek, and as shown below its tables are thinner for the verbs we need.

## 2. Assessment method (tools/el/assess.js)

The 50k frequency list is lemmatised through English kaikki: a word that has its own table entry is its own lemma, a form page follows its `form_of` or `alt_of` link, and a word with no page falls back to a unique match among table forms. Function words (words that also have a pron, article, prep, conj, adv or particle entry) are skipped so that "τον" or "οι" do not become noun lemmas. Counts of every form of a lemma are summed, then the top 600 verbs and top 1,500 nouns and adjectives are taken (this gave 1,214 nouns and 286 adjectives, because ranking is by summed frequency; 38 percent of the tokens in the list map to a verb, noun or adjective lemma, the rest are function words, names, interjections and junk). The first verbs are είμαι, έχω, λέω, κάνω, ξέρω, θέλω, μπορώ, πηγαίνω, πρέπει, βλέπω, which looks right.

## 3. Coverage

### English Wiktionary (kaikki), 600 verbs
- 545 (91 percent) have a conjugation table (10 or more forms); 55 do not. Typical misses: μπορεί, έπρεπε, συμβαίνει, πειράζει, πρόκειται (impersonals), and a block of passive-only verbs headed by their own entry, for example βρίσκομαι, χάνομαι, ονομάζομαι, εμφανίζομαι, παντρεύομαι, γεννιέμαι, λυπάμαι, φαντάζομαι. Also μιλώ (see faults).
- Of the 545, 274 (50 percent) have every one of the 13 cells asked for; 323 (59 percent) have every active cell (everything except the medio-passive pair and the participle). Deponents (75, for example έρχομαι) were accepted with passive forms standing in for the active cells.
- Per cell (out of 545): present 510, imperfect 509, aorist 498, future continuous 513, future simple 500, subjunctive aorist 499, imperative continuous 409, imperative simple 490, perfect via aorist infinitive 400, medio-passive present 397, medio-passive aorist 395, past participle -μένος 316, gerund -οντας 481. The gaps are mostly real: many verbs have no passive, no -μένος participle (intransitives) or no continuous imperative (ξέρω), but the table does not say which are real gaps and which are omissions, so each needs a judge or a hand flag.

### English Wiktionary, 1,214 nouns
- 1,173 (97 percent) have a table. Gender is on the sense tags (masculine, feminine, neuter) for 1,170.
- 1,110 (91 percent) have nominative, genitive, accusative and vocative in singular and plural, all eight cells. 1,167 (96 percent) are complete once singular-only and plural-only nouns are allowed for.
- The 41 without tables are indeclinable loanwords (καφέ, ταξί, πάρτι, ραντεβού, σινεμά, μπαρ) plus παιδιά (a plural lemma entry with no table), κος and A.A. Indeclinables need a one-line hand table.

### English Wiktionary, 286 adjectives
- 278 (97 percent) have a table, and 278 have all three genders with nominative, genitive and accusative.
- Comparative and superlative forms are present for only 122 (43 percent); many adjectives legitimately have none, or only the periphrastic πιο + positive, which the tables do not mention. The rest (πρώην, ροζ, σούπερ, σέξι) are indeclinable.

### Greek Wiktionary (el.wikt)
- Verbs: only 406 of 600 (68 percent) have a table, and 140 (23 percent) have the full set of cells. Missing outright are many of the most frequent: θέλω, πρέπει, έρχομαι, γίνομαι, χρειάζομαι, μιλάω, κοιτάω, ζω, φέρω, δείχνω. These pages carry only a header line (past, passive and so on) with no table.
- Nouns: 1,134 of 1,214 with a table (93 percent), 1,074 (88 percent) with all eight cells, gender 1,130.
- Adjectives: 271 of 286 with a table (95 percent), 270 with three genders; comparatives are written in a header, only 4 found as tagged forms.
- Where a table exists it is richer than the English one in some ways (every person of the subjunctive, the future, the perfect, pluperfect and future perfect), and poorer in others (see tags).

## 4. Tag names as they appear

### English kaikki forms (verbs, nouns, adjectives)
Number and person: singular, plural, first-person, second-person, third-person.
Case: nominative, genitive, accusative, vocative (dative 13 times, dual 10, both historic).
Gender: masculine, feminine, neuter (also on sense tags for nouns, and as bare "feminine", "neuter" header forms for adjectives).
Degree: comparative, superlative (adjective tables carry comparative and superlative forms in the same row, so one row has four forms, for example "μεγαλύτερος, μεγαλύτεροι, μέγιστος, μέγιστοι"; split by the singular and plural tags).
Voice: active, passive. There is no "middle" tag, passive means the medio-passive. Deponents have only passive forms and a header form tagged `canonical` with the word "deponent" glued on ("έρχομαι deponent").
Aspect: imperfective, perfective, plus `progressive` and `continuative` on future rows.
Tense and mood, which is the awkward part. Greek tense names are not used; they are built from combinations:
- present: `active imperfective indicative present`
- imperfect: `imperfect imperfective indicative`
- aorist: `indicative past perfective` (the word "aorist" does not appear)
- subjunctive aorist: `dependent perfective indicative` (the single word `dependent` means the να-less dependent stem, the word `subjunctive` is not used on these rows)
- future continuous: `future imperfective indicative progressive` with the form "θα γράφω" (one row for first person singular only, the rest of the persons are not given)
- future simple: `future indicative perfective` ("θα γράψω", again first person singular only)
- imperative continuous / simple: `imperative imperfective` and `imperative perfective` (second person singular and plural)
- infinitive aorist (the απαρέμφατο, "γράψει", used with έχω for the perfect): `infinitive-aorist`
- gerund: `participle active present` ("γράφοντας"); `participle active past` holds the periphrasis "έχοντας γράψει"
- past participle: `participle passive past` ("γραμμένος, ‑η, ‑ο"); sometimes `participle passive perfect`
- Other: `perfect`, `subjunctive` (rare, 2,853 uses, mostly a text note), `alternative`, `informal`, `rare`, `archaic`, `dated`, `Katharevousa` (59), `literary`, `colloquial`, `dialectal`, `polytonic`, `indeclinable`, `misspelling`, plus junk tags `error-unrecognized-form` (386 forms) and `error-unknown-tag` (3), and structural rows tagged `canonical`, `romanization`, `table-tags`, `inflection-template`.

Form cells that hold several alternatives are separate form entries sharing the same tags (for example `θα γραφτώ`, `γραφώ`).

### Greek Wiktionary forms
Tags are English words derived from the Greek headings, with `raw_tags` holding the Greek text: present, imperfect, aorist, future, `future imperfect` (continuous future), `future perfect`, perfect, pluperfect, subjunctive, imperative, participle, infinitive, passive, `passive aorist`, `passive participle`, formal, plus the person and number tags. The same row holds active and passive forms together (first the active forms, then the passive), and the subjunctive row holds all the να forms of the continuous, the simple and the perfect together. Only the second-person singular and plural imperative are given, in one row each, mixing aspects and voices. Periphrastic perfects are listed as "έχω γράψει" and there are some junk rows ("type-b transitive" with strings like "έχω έχεις, έχει").

## 5. Faults seen

Both sources
- Alternatives are listed side by side with no ranking: έρθω and έλθω, γραφτώ and γραφώ, αγαπάμε and αγαπούμε. The app will need a rule for the first form (usually the commonest, but nothing says so), and for the Demotic one when Katharevousa variants are mixed in.
- Katharevousa and archaic forms are mixed into the tables, tagged only sometimes: είμαι has έναι, είμεθα, ήμεθα, ήσαν, έσο, έστε; λέω has λέγεσθε and ελέχθησαν; ευχαριστώ has ευχαριστείσθε, ευχαριστείτο; παρακαλώ has παρεκλήθη. There are 1,065 `archaic` and 59 `Katharevousa` tagged forms among the el entries, and 1,384 rare, archaic, dated or literary forms in the 545 tables checked. Filtering by those tags removes most, but not all, such forms.
- Alternative or old forms sit in the same cell as the modern form (γράφομε beside γράφουμε), tagged `rare` in English kaikki, untagged in the Greek edition.

English Wiktionary
- Placeholder cells hold a bare hyphen: 1,072 "-" forms in the 545 tables (passive imperatives, passive participles, and many "ερχόμαστε" informal cells). Every consumer must drop them.
- Junk strings in form fields: "Formed using present, dependent (for simple past), present perfect from above with a particle (να, ας)." and "Derivations: relative superlative..." (kept as a form with tags like `subjunctive` or none), stem pieces "‑ομε", "-όμαστε", "-όσαστε", and participles written as "γραμμένος, ‑η, ‑ο" (one form string, three genders; split on comma and strip the hyphen with a non-breaking hyphen U+2011).
- The future rows give only the first person ("θα γράφω") with the alternatives of the passive written without the particle ("θα γραφτώ, γραφώ": the particle is on the first alternative only). Persons for the future and subjunctive must be built from the present and dependent rows.
- Contracted verbs are split across two pages in places: μιλάω has a full table (117 forms) while μιλώ has 3 forms and a gloss "a more formal variant of μιλάω" that is not an `alt_of` link, so a lemmatiser counts it as a second verb. αγαπώ is correctly linked as `alt_of` αγαπάω. Expect a few dozen such pairs; the build must merge by hand list.
- Typing of lemmas is loose: ναι, όχι, γιατί, εγώ, έτσι are also typed as nouns (we skip those with a function-word entry), παιδιά is a noun lemma without a table, "κος", "A.A." and "σερ" are nouns.
- Stress: no wrong stress was found in the high-frequency tables. The only unstressed polysyllabic forms are real monosyllables (πεις, πει, πουν, δεις, δει, βρεις are written without a tonos because Greek does not mark a one-syllable word, and the words γιος, γιοι, γιων, χειρ count as two syllables by the vowel test but are one in speech with a glide), and a polytonic form πλοῖον. The tonos check therefore needs a monosyllable and glide exception list. Every polysyllable should carry exactly one tonos, which is a cheap gate to run on the whole table.
- Forms of the passive aorist with both τ and no τ (γράφτηκα, γράφηκα) are both listed; the common one is the -τηκα form for γράφω, but there is no marker.
- `participle passive perfect` and `participle passive past` are both used for the -μένος participle on different pages; the past participle for verbs with no -μένος form is simply absent.
- έχοντας γράψει is tagged as a participle past form of the active; it is a periphrasis and not a form the course should call "past participle".
- Deponents carry `passive` tags only, so a generic "active" lookup finds nothing; check `canonical` for "deponent".

Greek Wiktionary
- The table is missing for a third of the top 600 verbs, including θέλω and έρχομαι (see above).
- Active and passive forms share a cell with no tag, so they cannot be told apart except by the ending; "present first-person singular: γράφω, γράφομαι" is common. The imperative row mixes aspects and voices; the subjunctive row has up to 9 forms.
- A stray "/" appears as a form ("γράφηκα, /, γράφτηκα").
- Noun gender is found for 1,130 of the 1,214; glosses are in Greek.
- The same Katharevousa and variant issues apply; archaic forms are flagged less often than in English kaikki.

## 6. Other free Greek sources

| Source | What it gives | Licence | Verdict |
|---|---|---|---|
| Hunspell el_GR (LibreOffice dictionaries, el_GR.dic 10 MB, el_GR.aff 16 KB; elspell.math.upatras.gr) | stems with affix rules that generate the word forms (not counted here), one dictionary form plus a flag per stem; tonos is correct; no tags, no lemma gloss, the affix rules are a Katharevousa-aware spell checker, so it contains many unwanted old forms | MPL 1.1, GPL 2.0 or LGPL 2.1 (choose one; the README says so) | Good as a spell gate: every form we ship must be accepted by the dictionary (run with `hunspell -d el_GR -l` or nodehun). Not a table source. Rejection by it is a strong signal of a typo or stress error; acceptance does not prove modern usage. |
| UD Greek GDT (Universal Dependencies) | 2,521 sentences, 61,673 tokens, lemmas, UPOS, full morphological features (Tense, Aspect, VerbForm, Voice, Case, Gender) | CC BY-NC-SA 3.0 | NonCommercial, so not for the shipped app; fine as a private checking set (are the form and its features right, how common is each form). |
| UD Greek GUD | mixed modern text (size not checked), lemmas, features | CC BY-SA 4.0 | Usable. Small, but it gives real tagged forms for spot checks and could give example sentences; the share-alike licence matches Wiktionary. |
| Tatoeba (already fetched) | 32k Greek and English pairs | CC BY 2.0 FR | Use for example sentences after a gate (length, vocabulary within the learner's units, judge for naturalness). |
| Lexiko tis Koinis Neoellinikis (Triantafyllidis) | the standard dictionary and grammar of Demotic | not free for reuse (the Institute of Modern Greek Studies keeps the rights), online for reading only | Reference for hand rulings only, nothing copied. |
| el.wiktionary conjugation templates | the Greek edition computes tables from templates (el-κλίσ-'δένω', el-κλίσ-'δένομαι'); kaikki names the template on each entry as an `inflection-template` row | CC BY-SA 4.0 | Useful: the template name groups verbs by paradigm (for example everything "like δένω"), so a handful of paradigms checked by hand covers many verbs. Same for the nouns (el-nM-ος-οι-3b, el-κλίση-'λύση'). English kaikki does the same (el-conjug-1st, el-decl-adj). |
| OpenSubtitles frequency (hermitdave) | already fetched | see above | Frequency by form only; lemmatise as assess.js does. |
| Greek Wiktionary dump / wiktextract | raw wikitext | CC BY-SA 4.0 | Only if the filtered kaikki files lose something we need. |

Not checked and not fetched: GreekLex and the Hellenic National Corpus (licences not verified).

## 7. Recommendation

- Verbs: build from English kaikki (kaikki-greek.jsonl). 91 percent of the top 600 have a table, and the tags separate active from passive, aspect from tense, and give the dependent (subjunctive aorist) and imperative rows by number. Fill the future and subjunctive person rows by rule from the present and dependent rows (θα or να plus the form), and take the perfect forms from the aorist infinitive with έχω. Use the Greek edition only to cross-check a form (a form that both sources agree on is safe) and for the 55 verbs that English lacks if the Greek edition has them; it has them for few of the most frequent.
- Nouns: English kaikki again (97 percent with a table, gender on sense tags, 91 percent with all eight cells). Greek edition is the second opinion when the two disagree on a stress.
- Adjectives: English kaikki (97 percent with three genders). Comparatives exist for only 43 percent, so teach them as a short hand-written list of irregulars (καλός, κακός, μεγάλος, μικρός, πολύς) and use πιο + positive otherwise.
- Frequency: FrequencyWords el_50k, lemmatised by the assess.js method. It is subtitles, so it favours conversation and first and second person; for the course order the top lemmas should be reviewed by hand.
- Sentences: Tatoeba el-en, gated and judged.
- Spelling gate: hunspell el_GR on every shipped form.

Judges and gates to write (same pattern as nl): drop `-`, junk strings and error tags; drop forms with any of the tags archaic, Katharevousa, dated, literary, obsolete, polytonic, rare (keep rare only by hand ruling); keep the first form of each cell as the teaching form, others as accepted answers; one tonos per polysyllable; spelling accepted by el_GR; each person cell filled for the cells the lesson uses; contracted verbs merged (μιλάω with μιλώ).

## 8. Overriding errors by hand

Mirror the Dutch pattern: a small checked-in file, for example tools/el/overrides.json, read after the vendor data is loaded and before the gates. It should carry:
1. `lemma`: merges (μιλώ into μιλάω), forced pos, exclusions (ναι, όχι as nouns).
2. `forms`: for a lemma and a cell key (for example `aorist.3sg`), the exact list of forms to use, replacing the source cell. This is how to fix wrong stress, a missing passive, or to choose έλθω over έρθω.
3. `drop`: forms to remove from a cell (Katharevousa or alternative forms the source forgot to tag).
4. `tables`: a whole hand-written table for the 41 indeclinable nouns, the 55 verbs without a table (passive-only verbs by pattern from their active partner, impersonals) and for the irregular adjectives' comparatives.
5. `flags`: verbs that legitimately lack a passive, a -μένος participle or a continuous imperative, so that the gate treats an empty cell as correct rather than missing.
A `judge/` folder (gitignored) holds the judge output; accepted rulings go back into overrides.json so a rebuild never loses them.
