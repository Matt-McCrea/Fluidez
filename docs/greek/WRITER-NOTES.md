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
