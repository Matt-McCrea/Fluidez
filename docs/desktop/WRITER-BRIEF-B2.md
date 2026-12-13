# Unit writer brief, A2 to B2 (French, Dutch, Russian, Arabic; Dec 2026)

You write whole units of a course for an adult English speaker alone at a desk. The Irish A2 to B2 units are the model for shape, economy and tone.

Read in full: docs/desktop/VOICE-GUIDE.md (how explanations and exercises must sound: the owner has rejected wordy, clever, AI-sounding text), docs/<dir>/PLAN.md (above all the language decisions and the Checking section), the style part of tools/desk/src/<code>/outline.json, your band's outline `outline-<band>.json` (serial, cast, style, all unit headings, your units in full and the two units before), docs/desktop/SPEC.md (shapes; hear, talk, fix, once, exam texts with gaps, questions with en and optionsEn included), SZ in tools/desk/gate.js, and the model unit tools/desk/src/ga/ch29.json whole (shape, economy, tone; ignore its Irish specifics). Read one A1 unit of your language (tools/desk/src/<code>/ch12.json) for its conventions (stress marks, vowel marks, speakers, glossing). If a unit of your band in your language has already been approved (the brief that sent you names it), read it too and match it.

Write `tools/desk/src/<code>/chNN.json` (A2 unit n = ch(12+n); B1 and B2 as the plan says).

In this order of importance:
1. **Correct, natural, standard language.** Every sentence one a careful native writer would leave alone. If unsure of an idiom, a preposition, a case or gender, a form: look it up with the tools the plan names (tools/<code>/lookup.js, the verb tables in desk/<code>/lang.js and the phone app's data/verbs.js, the Wiktionary extracts in tools/<code>/vendor); still unsure: write something else. Nothing translated from English word for word. English glosses exact and natural British English.
2. **Complete teaching.** The lesson holds every form, rule and exception in the outline's `teaches`, as: one to three sentence intro, formula, tables and lists with form and meaning side by side, examples, real mistakes only. Plain names. No stories about grammar, no metaphors, nothing said twice, nothing about the course.
3. **Only what has been taught**, the unit's words, or glossed words (story, texts and hear have `gloss` for the rest; at B1 and B2 gloss freely but not what was taught).
4. **Exercises**: every item has one right answer, or all right answers in alts (both word orders where both are right, both aspects where both fit, with and without optional words, the registers the plan accepts). Distractors are the mistakes learners make, about the same length as the answer, answer place spread evenly, right option not usually the longest. `why` is one short plain line. `fix` items: one planted mistake unless told otherwise, of a kind learners make. "type" items are plain English sentences. Choose questions ask what a line means or what you would say, never what a line does. Test items cover all lessons, with different sentences from the lessons.
5. **Story, texts, hear, scene, talk worth reading**: adult, warm, concrete, with people who want things; dialogue lines carry `s` (a name in tools/desk/src/<code>/meta.json speakers or your outline's cast; new speakers: list them in your report with f or m); hooks; no grammar parade. Texts are real text types. Hear texts are written to be heard: no headings, spoken style, the questions need understanding, at B1 and B2 some answers implied.
6. From B1 unit 10 on, every question of story, texts and hear is in the language (simpler than the text), with `en` (the English question) and, for choose questions, `optionsEn` in the same order; never ask for an answer in English. Hear pieces carry `"once": true` from B1 unit 10.
7. At B2, as docs/irish/B2-EXAM-BRIEF.md describes (read it): the second text is an exam text (`exam: true`, 6 to 8 paragraphs in the plan's length, 3 `gaps` and a distractor, 10 questions in that order), a second listening piece `<unit>-h2` (news in odd units, a talk with typed gaps in even), and a two-picture speaking prompt.
8. Writing models really fulfil their checks and show good language of the level; checks are lenient patterns that a good answer of another shape also passes.
Script and marks: Russian is written with stress marks on every word of every string and ё always (the desk fades them in reading at display, never in the data). Arabic is fully vowelled in every string (the desk fades them); transliteration `tr` only at A2 where the plan says.
Learner text: no em or en dashes, no spaced hyphens, no time estimates, English explanations.

Write the file with the Write tool in one go (about 60 to 120 KB), not with text-generating scripts. Then: `node tools/desk/build.js <code>` and `nice -n 15 node tools/desk/gate.js <code> --text` (no errors in your chapter; errors in chapters others are writing are not yours; --text skips the recording checks, as audio is made later), and every check tool the plan's Checking section names (for Russian `node tools/ru/stress.js` on your file). Then reread the file once as a native reader and once as the learner. Edits by the Edit tool or small exact-replacement scripts.
Own scratch folder only. No subagents, no commits, no stash, no push, no other files (except adding new speakers to meta.json if the plan allows writers to). Report in under 100 words: anything you were unsure of, exactly where, and new speakers.

## Lessons from the pilots
- Typed questions that want the language say "Answer in French." (Dutch, Russian, Arabic) and nothing else, on every desk.
- Rules must not contradict each other across the unit's lessons (the past "for news" in one lesson and "for questions" in another); read the three lessons side by side before you finish.
- The talk brief matches its prompts (do not say "answer in the past" when prompts are in the present).
- Gloss every split separable verb and every word the learner has not met, in story, texts and hear.
- Words taught as a pair in A1 (Dutch gezin and familie, and the like) keep their taught meanings.
- Lines that repeat facts of the story (translation, there and back, dictation, questions) must agree with the story exactly; a wrong option must not become true by another line.
- Gloss a chunk in every piece that uses it before it is taught, not only in the first.
- Accept the common natural variants in alts (all the usual ways to say sorry, thanks, both formal and informal where the prompt allows).
- Lesson intros say what is in the lesson, plainly; they never claim what the learner "can now do". Questions never use grammar words a learner could misread ("the second person" for the other speaker).
- French at A2: a bare "je ne lui ai pas encore dit" is spoken only; in writing give an object, since le lui comes at B1.
- Writing models are unsigned, or if signed by a story character they agree with every story fact (work times, places, who is whose sister).
- Every scene turn has `require` checks (the key facts, the register: tu or vous, ты or вы), tested so the models pass and wrong replies are refused. Russian: stress-mark the words in `require` lists too.
- If the outline's hear has two speakers, it is a conversation; that is fine at A2.
- Texts, hear and the scene bring new facts and situations; they do not retell the story (a detail should not come back four or five times in one unit).
- "Watch out" lines give only the wrong form and the right form, never the rule again.
- Help lines match their items ("the word in brackets" only where every item has one).
- Arabic: no vowel on a connecting alif (hamzat al-waṣl) mid-sentence, as A1 writes it.

## Lessons from the B1 pilots
- A fix item must be wrong before the fix: a sentence that is also right (a dated event in the perfect, an optional agreement) is not a fix item. Use déjà, la veille, a quand clause and the like to force the form.
- Copies of story lines in dictation, translation and there and back keep the story's tenses and facts word for word.
- Count every list (« J'ai cinq élèves » must name five) and check that every cause given really explains its result.
- At B1, gloss about 15 words in a story and recycle earlier words more.
- New facts about a character (a date, a relative, a past event) go in your report under "New facts", so the band reader can check them.
- The story of the end of the band before yours is in docs/<dir>/A2-END.md (and B1-END.md later); it wins over the outline where they differ.
- Never gloss a word that is active in an earlier unit (check the `words` of earlier units and outlines); a B1 story needs about 15 to 25 glosses, not 40.
- Lengths come from the plan and outline (Dutch B1 text 2: 300 to 420 words), not only from the gate's minimum.
- Real buildings and people: only dates and facts on record ("begonnen met de bouw in 1528", or the century). Tell legends as "volgens een oud verhaal" and give no verdict.
- Times, prices and places agree across the texts, the scene and the hear of a unit.
- Follow every style rule of your band's outline (Dutch: mark each talk prompt Short or Middle).
- Run `nice -n 15 node tools/desk/check-models.js <code>`: every writing and personal model in your units must pass its own checks, as written and as typed. `contains` matches whole words only; it also tests every scene accept answer against its turn's require, so list the forms a learner will write, or use a regex for a stem (страниц, музе). A model must reach its own minWords, counted by spaces.

## Lessons from the Russian B1 pilot
- stress.js flags each form once only: check every copy of a homograph or stressed plural (паспорта́, города́).
- A distractor must be wrong in its own sentence; typed accept lists hold only what the text says; alts keep every part of the English.
- Announcement and official verbs (прибыва́ем) stay out of personal messages; in a college or institute the teacher is преподава́тель.
- At B1 the hear piece is about 200 to 300 words, with order and match sets as well as choose; writing tasks follow the outline's word counts, and where it gives none, 100 to 180 words (never shorter than A2's last unit).
- Check facts within the unit (opening hours, times that add up) and keep the English tense the same as the Russian.

## Lessons from the Arabic B1 pilot
- Check every model and alt against the outline's "free from unit" list, small words too (قَدْ).
- A fact in a text stays true to its end: no قَطُّ that the next paragraph undoes.
- One name per minor character across a unit; reuse A2's words for A2 things (آلَةُ الْخِيَاطَةِ).
- After ؛ or a comma, a connecting alif has no vowel. Accept lists hold marked forms only; never add bare copies (the desk folds marks itself).
- An Arabic B1 unit of 140 to 145 KB is normal; trim only real repeats.

## Lessons from the French B2 pilot
- Count the words of every piece against the plan's range (French B2 h1 450 to 560), not only the gate's.
- At B2 every question in the unit is in the language, the lessons' and tests' questions on what a line means too (q in the language, en, optionsEn). Instructions, help lines, English sentences to translate and "You are in this situation" prompts stay English.
- Your language's PLAN decides what is heard once: French h1 is heard twice (no `once`), h2 once; where the plan is silent, the brief's rule stands.
- Paragraph questions paraphrase; they never repeat a paragraph's first words.
- Nothing before its unit, even in passing (le seul + subjunctive comes at French B2 5).
- The right option is not the longest; check each gap sentence against every hole and the distractor against all three.
- A speaker name that already belongs to another character gets a fuller name (Hélène Faivre, not Hélène).
- A table's language column holds only the language (the desk shows and speaks it as such); English rules go in their own column.

## Lessons from the Dutch B2 pilot
- Work out the years of a character's life as you write them (school routes, years abroad, ages): every year adds up.
- Check each formula in English against its own example (had + moeten + infinitive: Je had moeten bellen).
- Words an official body has dropped are taught as news usage, with the current official term beside them.
- A question never uses a word the piece does not say.
- Dutch B2: both hear pieces are heard once, as the Dutch PLAN says.
- Before you finish, check every choose set: in French B2 2 to 4 the right option was the longest about 41 times. A distractor about the real world must still be true (it fits no gap, but it is not false).

## Lessons from the Russian B2 pilot
- Test every scene model answer against its `require`: `contains` is whole-word, so list the case forms a learner writes (за́втраком, проду́кты).
- Patterns that detect a form (participles and the like) must also refuse look-alikes (бу́дущий, сле́дующий, настоя́щий): test each pattern against wrong texts.
- Try the distractor in every gap: "in winter" fits next to "in summer".
- Search any invented company, brand or product name before using it (the first Russian choice was a real snack maker); invented names stay plainly fictional.
- Talk prompts that ask for a stance name it in the English ("Reassure Emma ...", "Answer Gleb with doubt ...").
- Russian B2: the hotel company is «Я́сная бу́хта» (invented).
## Lessons from the Arabic B2 pilot
- Put every gap's answer into every other gap: a sentence with الْيَوْمَ fits after any paragraph set in the past, so tie it to a word only its own gap's neighbours give.
- Check the wording of questions and definitions against earlier word lists, as you would a gloss.
- Count years and generations from the text's own dates; drop "first" or "only" claims about real places.
- In require and check lists give one form per stem: the desk folds marks and hamza.
- Search the unit's models for each Watch out's wrong form (a model used الْأُسْرَةِ الْكَبِيرَةِ, which a lesson marks wrong).

- Dutch letters: never join "In afwachting van uw reactie," and "Met vriendelijke groet," on one line; end with a full sentence (Ik zie uw reactie graag tegemoet. / Ik hoop snel van u te horen.) or put each on its own line.

## Lessons from the B2 second readers
- Never mark as wrong what careful native writers commonly write (French basé sur, Dutch des te with the verb last, Arabic نَحْنُ الْمُوَقِّعِينَ, السِّعْرُ غَالٍ): teach the preferred form as the careful choice, and plant only real mistakes in fix items and distractors.
- Real-world figures (tariff dates, prices, fees, distances) only as on record for the story's year, or vaguer.
