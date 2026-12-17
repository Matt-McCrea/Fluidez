# Greek writer notes (Áptaista desk)

## Lessons from the A1 pilots
- Where the outline gives two current forms, write the first and put the other in alts: αδερφός, αδερφή (accept αδελφός, αδελφή; PLAN "Decided" wins over any outline note), ακόμα, εννιά, χτες. Change every copy: table rows, lists, examples, models, scene accept lists, dictation.
- Keep every word of the outline's lesson lists and use each one at least once in its lesson. The unit total is 44 to 48 at A1 (8 to 16 a lesson); two words in one entry (η μαμά, ο μπαμπάς) count as one.
- Read the story, texts, hear and dictation side by side for facts. A character must not ask what an earlier scene has told them (Marina hears that Daniel is English, so next day she cannot ask if he is American).
- One name is one person in a unit: a writing model does not reuse a name from a text with other facts (Lisa the Chicago student is not also a New York doctor).
- Teach only what the outline gives the unit. What it puts later stays out (the plural with an extra syllable, καφέδες, is A2 9). Gloss a word from a later unit wherever it appears (Κυριακή before unit 6).
- A choose question has one answer from what it says. "A woman tells you her nationality" has no single answer; "An Englishwoman tells you" has one.
- English is plain and exact: "I'm an illustrator too", "Eleni included", "How old does Eleni think Rena is?". No "she" in a question unless the line says who she is.
- "Watch out" lines give the wrong form and the right form only, never the rule again.
- Speakers fit the line: a mother does not ask her own son «Τι κάνεις;» on the stairs. Every first person line, back pieces included, carries `s`. Chat messages avoid forms a learner cannot check (no «Χαχά»).

## Tools and format
- Avoid `\b` in regex checks: it does not treat Greek letters as word letters. Use `\s`, `\S` or start and end of text.
- Check Greek questions with `contains` on their key words (είσαι, κάνεις, πώς σας λένε), not `question`, until the tools agent's fix lands.
- In A1 units 1 to 4, put the sound line (`tr`) in brackets in choose questions, options, match items and gap English, as a1-01 does: «Γεια σας! (Ya sas!)», "Hello, Mrs Eleni! (Ya ___, kiría Eléni!)". Every gap item gets it, also those marked (polite) or (friend).

## From the A1 second readers
- A `tr` word corrected by hand is corrected in every copy, bracketed sound lines in `q` and `en` included (grep the old spelling: isitíryo, tetrádhyo, peryodhikó were left in places); check a glide against the Wiktionary IPA before changing it (Κυριακή is Kiryakí, /cirʝaˈci/).
- A gap right after τη(ν), στη(ν) or μη(ν) takes the final ν its keyed answer needs (Θέλω την ___ τσάντα, answer μπλε): the tools cannot see across the gap, so grep `τη ___` and `στη ___` by hand.

## From the A2 second readers
- Attest every "wrong" form (traps, Watch out, fix items, distractors) with `node tools/el/lookup.js --attest` before teaching it as wrong: the outline called «γεμάτο με σκόνη» wrong, and Tatoeba has «γεμάτο με έπιπλα».
- A word the outline does not list for your lesson may belong to another unit: grep the band outline before adding it (a2-02 listed τα λεφτά, which a2-03 teaches), and give every story a `recap` (a2-03 had none).
- A missing second accent is a fault only where μου, σου, του can't be the indirect object: «Το φόρεμα μου είναι στενό» is good Greek for "the dress is tight on me", which a2-06 teaches. So the bad line in a fix item takes a verb that rules that reading out (Πού είναι το φόρεμα μου;).
- Check every model, back piece and translation against the story clock and the band so far: a2-09 had Ifi write "Yesterday we took the train" and "tomorrow at nine" in one note, and a2-08 a writing model with the imperfect (δεν μπορούσα, A2 12); a form the lesson calls written (η οδός, αναχωρεί) appears only in its setting (στην οδό Ερμού, an announcement).
- An accept list for a typed gap takes only answers that fit the words round the gap: «Despoina will come to ___» accepted «την Αθήνα», «but not before ___» accepted «Αύγουστος» (a2-14); read every accept item into its sentence.

## Lessons from the A2 pilot
- An outline trap is not proof. A fix item's bad line must be wrong in every reading; if the "wrong" form is attested, teach the usual form as usual and accept the other.
- A choose distractor must be wrong in the situation given: «Πώς πήγες;» can mean "how did you do?", so it is no distractor for "How did it go?" (use «Πού πήγες;»).
- Watch out lines give errors learners make by analogy (*έβαξα from βάζω like παίζω, *θα έστειλω with the augment after θα), not forms nobody types (*βάζα).
- Don't gloss in story, texts or hear a form built from an active A1 word with the unit's own grammar (πούλησε from πουλάω, άρχισε from αρχίζω, οι γείτονες from ο γείτονας).
- A rule's examples must all fit its wording: "take off the ε" fails on χάλασα, which has none; say "take off any ε in front".
- Keep English possessives out of the Greek: «έμαθε εκεί τα ελληνικά του» for "learnt his Greek there" is better as «εκεί έμαθε ελληνικά».
- Type item alts: the stressed subject pronoun where it is natural (Αυτή είναι ηλεκτρολόγος), both polite imperatives where both are standard (φέρτε, φέρετε), and the common extra adverb (Βγήκαμε έξω στον κήπο).

## Lessons from the B1 pilot
- Use every word and phrase of the outline's lesson lists in that lesson's blocks or sets, not only in the test: b1-01 had ο αγρότης only in a test item and «τα παιδικά μου χρόνια» nowhere.
- Gloss every word of story, texts and hear that no earlier unit teaches, however plain it looks in English (τα γένια, beard).
- No comma before a defining που, in gap items too: "the sailor I spoke to" is «Ο ναύτης που του μίλησα», with no commas.
- Picture the sentence as well as parsing it: a lighthouse has one light («το φως ενός μακρινού φάρου», not «τα μακρινά φώτα ενός φάρου»).
- A correction in a hear must be clear the first time it's heard. «Της Ιρλανδίας ήταν» makes the listener supply the noun; «Στην Ιρλανδία ήταν» does not.
- One subject pronoun per clause: «Εγώ θα ήθελα κι εγώ» becomes «Θα ήθελα κι εγώ».
- After a change of topic in a model, name the subject again: «Πριν κατέβουμε, η κυρία μου έδωσε το τηλέφωνό της», not a bare «μου έδωσε» three sentences after the lady.
- The English follows English tense, not the Greek aorist: «έμαθα ότι έγινε κτηνίατρος» is "I found out that she had become a vet".
- A gap item's English says what its Greek says: «Η αποβίβαση έγινε στις έξι και μισή» is "Getting off the ship was at half past six", not "We got off".

## Lessons from the B2 pilot
- Try every other removal in an extra-word line: in «την ταυτότητα και ή το διαβατήριο» taking out ή also leaves good Greek. Write the line so only one word can go (είτε την ταυτότητα και είτε το διαβατήριο).
- A spoken-Greek doubling is no error: «θα σας το δείξει πού να αφήσετε» is fine in speech, so it can't be the extra word.
- Read every derivative option into the sentence: «Το αρχοντικό περιμένει κλειστό» also works, so swap in an option that can't (υπομένει).
- Use πάω and έρχομαι by where the speaker is: on Syros, Vasilis asks «Έχετε έρθει άλλη φορά στη Σύρο;», not «Έχετε πάει ποτέ στη Σύρο;».
- Models and role cards keep the unit's own rules: a wait that is over is «Περίμενα μισή ώρα», not «Έχω περιμένει».
- A rule about word order or use gives its common exceptions: σχεδόν, like ήδη, can come between έχω and the fixed form (Έχω σχεδόν τελειώσει). A reported-speech rule shown with a perfect says "a perfect or a past".
- Picture what each instruction means: a volunteer doesn't write on archive letters, and you can't knock at an empty office.
- A summary gap says what the text says: the column has «Κάποιοι φεύγουν», so the summary can't say Πολλοί.
- A word on the lesson list goes into that lesson's blocks or sets, not only into the story (μεταφράστρια, οι μεταφράσεις).

## From the B1 second readers
- The English of reported speech is natural English, not the Greek tense: «Μου είπε ότι θα έρθει αύριο» is "He told me he is coming tomorrow" (or "he would come"), never "he told me that he will come"; «Είπε ότι θα κάνει ό,τι μπορεί» is "He said he would do what he could" (b1-06 had both mixed).
- Alts and accept lists keep the final ν rule too: drop «Μη πεις», «να μη αργήσεις», «Μη αγγίξεις», «Ας μη το πούμε», «Θα βρεθεί, μη ανησυχείς» (b1-02 to b1-04 had all five); μην before a vowel and κ, π, τ, ξ, ψ, μπ, ντ, γκ, τσ, τζ, and grep `μη [αεηιουάέήίόύώκπτξψ]` in alts before you stop.
- The final ν rule cuts both ways in alts and accept lists: no extra ν before β, γ, δ, ζ, θ, λ, μ, ν, ρ, σ, φ, χ («από την Φωτεινή», «από την βροχή» in b1-08 and b1-10), and none missing before τ («Δε το περίμενα», b1-09); also grep `την [βγδζθλμνρσφχ]` and `δε [αεηιουάέήίόύώκπτξψ]` in alts and accept before you stop.
- Texts and models keep the course's own rulings, not only the unit's: b1-11's guide wrote «Αν θα δουλέψετε» while A2 and its own fix set teach αν + θα as wrong, and b1-13 wrote «Ναι μεν, είναι ακριβό, αλλά» (no comma after μεν when a clause follows; «Ναι μεν, αλλά...» alone keeps it); grep `[Αα]ν θα` (conditions, not reported questions) and `μεν,` before you stop.
- «τον» and «έναν» keep their ν always and «δεν» always, alts and accept lists included: b1-15 and b1-16 accepted «αντί για το γιατρό», «εκτός από το Μιχάλη», «το Ιούνιο», «το Σεπτέμβριο», «ένα χρόνο», «ένα καφέ», «Δε θα σου πω», while b1-14's Back again set teaches «Είδα το γιατρό» as wrong; grep `το [α-ω]+ό ` against masculine nouns and `ένα [α-ω]+ο ` in alts before you stop.
- A guess line with the wrong form is often a good line of another kind: «Πρέπει να φύγει νωρίς» is a fine duty (he has to leave early), so it can't be a fix item's bad line for "he must have left early". Pin it to the past with a time word (χτες, πριν από μία ώρα) so it is wrong in every reading (b1-17 had two).

## From the B2 second readers

- A fix item's bad line must fail under every meaning of its connective: «Αφού διαβάζουν» is good Greek as "since they read", «όπου» can mean "wherever", and a perfective with «κάθε φορά» can still be a fine request (b2-06, b2-07); read the bad line once as if it were the right one before you keep it.
- An extra-word line needs one removal only: in «έχει θα εγκριθεί» dropping έχει leaves good θα εγκριθεί, and in «Οι επιβάτες θα να ενημερωθούν» dropping θα leaves a good wish (b2-02, b2-03); delete each word in turn, and if a second removal reads well, add a word (ήδη, ότι) that rules it out.
- Exam text gap ids are Greek capitals Α, Β, Γ: the page prints the id as written, so a Latin "C" stands in the text while the question asks for κενό Γ (b2-11 to b2-13 all had A, B, C).
- A comparison must compare like with like: «το ενοίκιο είναι διπλάσιο από τον Φεβρουάριο» compares rent with a month and «ποιότητας από του σούπερ μάρκετ» drops the noun; write «από ό,τι τον Φεβρουάριο», «από αυτά του σούπερ μάρκετ» (b2-08, b2-09 had four).
- Summary gaps, talk models and exam distractors must match the text's facts exactly: a summary said «νέοι» where the report counted moped riders, a model answer misstated where the crashes happened, and a distractor the text only half contradicts («τις είχε ακούσει πρώτα στο Λονδίνο» beside «τις έμαθε από εκείνη») can fit a gap (b2-14, b2-16); check each against its source line.
- Count the genitives in anything that claims a number of them: a «four genitives» bad line had three, its alts kept three-genitive answers, and a model whose task allows two at most had three in a row (b2-17, b2-18); mark each του/της/των noun before you keep the line.
- An exam text that retells the story or prints practical details must agree with the facts and with itself: a news report had «λίγες αποδοκιμασίες» and applause «για αρκετά λεπτά» where the story has one boo, and a library notice gave weekday hours only beside a Saturday reading circle (b2-20, b2-21); check every count, time and opening hour against B2-FACTS.md and the rest of the text.
