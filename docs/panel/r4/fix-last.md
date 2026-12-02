# r4 fix log: last (learner-four, after fix-four and fix-phone)

## Fixed
- M1, M2 known mistakes, all six desks (desk/core/lesson.js, built at load per unit, cached): the wrong options of the unit's choices (gap choices filled
  into their sentence), its Watch out lines ("X is wrong", "..., not Y") and its lines to correct, each as the words that differ with the words beside
  them, and its reason. A typed answer (type, gap, order, fix, translation line, reading answer) that differs from the nearest right form by such a pair
  (same words, or the same two words of another form, or the same ending changed, with a word beside it the same) gets that reason on the first try and
  on the second, is wrong, and gets no Keep mine. A pair found with nothing beside it the same gives no reason but still no Keep mine. A reason is said
  only where it names one of the words. Gaps say their own reason when the word typed is a known wrong one, the same kind of small word, or another
  form (Le maison: "Maison is feminine, so la."; Elle ___ vingt ans, est: "Elle goes with a."; Ils ___, sont: "Ils goes with ont.").
  Checked: Je suis une assistante ici, Il n'a pas un ami, Ik ben van Ierland, A u vas? (тебя/вас), Ik heb niet een sleutel, De raam; Je suis Nina Walsh
  still gets Keep mine. Not used in conversations: there it refused 50 right replies of the scene tests (a free reply differs from its models in many places).
- Translation lines: the reason stays on the second try above the diff; Russian typed in Latin is diffed in Cyrillic (no "А у vas? тебя́?").
- m1 hints: a slip inside a word that ends as the model's (letre, apelles) is "check the spelling", not "how it ends"; a word whose accents alone differ
  says "Look at the accents" (fenetre); prenom gets "Prénom has é." from the unit's choice.
- M3 phone (shared/round.js, Round.noteFits): after a typed miss the item's note shows only where it speaks of what was typed (a word typed that it
  names; another form of the answer's word that it names, by word or ending; a small word for another; where it names a letter, that letter differs).
  Else "The answer is ...", and nothing after a slip. apelles, heeten, Ik heet Clare: plain answer; appelle, heett, Ik bent Clare: the note.
- M4 letter names (desk/core/pages.js accepted(), Desk.lang.letterNames in fr and nl lang.js): double vé, a, elle, esse, hache and dee, oo, ij, el, ee
  (also without accents, ypsilon, Griekse ij, the table's English sounds in Dutch) are the letters.
- M5 Arabic (desk/ar/lang.js Desk.lang.selfCheck, asked first by accepted()): where the models say anā with a word in ة, the same word without it, in
  either script, is refused: "You are a woman here, so jadīd is wrong. Words for people and adjectives add ة, said -a, for a woman: jadīda."
  The bubble under a Latin reply says "In Arabic letters:" only when the model is what was typed, else "A good version:".
- M6 nl unit 1 test: "We come from Zwolle" is now "She comes from Utrecht" (Zij komt), "They come from Ireland" is "He comes from Ireland" (Hij komt).
- m8 fr units 1 to 3 tests: three more pairs each (merci, oui, ici; une rue, un frère, un enfant; où, pourquoi, beaucoup), so no set of one pair.
- m10 conversations: a need another need says in full is listed once (say no / say no, not yes).
- m5 second half: after a right Latin answer in Arabic the line and its Listen button are the Arabic, not the Latin in large Arabic type.
- m6 Arabic About you: one Latin word may carry my, your, his (baiti, baytuna, baytak tick "your home").

## Tests added
test-frnl-desk (reasons and no Keep mine for the M1 and M2 lines, gap reasons, Keep mine kept for Je suis Nina Walsh, slip and accent hints),
test-frnl-scenes (letter names), test-lang-scenes (Nora's man's forms refused with the reason; тебя/вас), test-round (noteFits, 8 cases),
test-desk-core (no unit test with a set of one or two pairs to match).

## Checks
Green: test-frnl-desk 15731, test-frnl-scenes 1493, test-lang-scenes 14929 (0 right refused), test-es-scenes 21982, test-es-forms, test-desk-core 9164,
test-desk-es-extra, test-round 188, test-deal, test-arcade, test-hoy, the five *-app tests, test-francais, test-nederlands, test-russkiy, test-arabiya,
test-gaeilge. Rebuilt fr and nl (gate, build, build-packs, link-audio); phone caches bumped (juegos, fr, nl, ru, ar, ga). Seen at 8141: fr translation 1.1,
fr 2.3 gaps, fr conversation spelling, ar conversation 1 as Nora, ru translation 1.1, nl 3.1 gap; no page errors.

## Skipped, with reason
- Keep mine leaving the count (M1): kept means not marked, by design (round 3 ruling).
- M2 nl Bent je, Spreekt jij, jij werk, woond: no pair of the unit names these words, so they keep "Check the form of the verb"; a rule per ending is not data.

## Left over (other owners)
- shared/hoy.js (Today) shows it.w after every miss too: one line, `Round.noteFits(it.w, typed, answer)`, as round.js does.
- fr translation 1.1: "Je suis anglaise et je viens de Leeds." is right and not an alternative; "Qui c'est ?" for Who is it?
- nl unit 2 conversation brief: say "You are Clare Doyle" (scenes.txt). ar 2.2 heading "How is the said?" (al- missing). ru 1.3: no ? in the Latin of a statement.
- nederlands m9 (de foto only; bon soir one word). The Russian annotation puts "(ty, vas)" after a list of two words in a reason (core).

## New lines that need voices
nl a1-01 test: Zij komt uit Utrecht. / Hij komt uit Ierland.
