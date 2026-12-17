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
