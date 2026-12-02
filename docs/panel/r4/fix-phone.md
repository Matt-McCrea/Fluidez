# fix-phone, round r4 (play-phone)

## Fixed
- M1 Juegos Verbs at C1 (js/gameitems.js, shared/round.js). Cause checked: 150 of 175 C1 rows are pluscsubj, the three-of-ten cap stopped it and the
  free places went to tenses that end at B1. Now (a) Round.full takes o.grind.wide = { key: share }: in Verbos a tense that is 60% or more of the
  learner's level (only es C1 pluscsubj) may take half a round, and is weighed three times; (b) a tense whose rows end two levels below waits while a
  nearer one has room (B2 before B1); (c) the weak-topic slot skips a topic whose sentences end two levels below (farBelow).
  Measured as the panel played (Play then Verbs, days 0 1 2 6 7 8 13 14 18, six seeds, 540 Verbs questions):
  before C1 29%, B1 and below 18%; after C1 49%, B1 and below 8%, B2 43%. Verbs alone (test-deal): C1 70%, B1 and below 3%. B2 and other apps unchanged.
- m1, m2 Today options (shared/hoy.js optionsFor). Options are compared without stress marks (было, бы́ло are one); a wrong option must be of the
  answer's kind: a piece of a word (ко___) only among pieces, a question only among questions, a sentence (English with capital and stop) only among
  sentences, the same word count up to three words, the same capital, no ¿ ? ! . in a one-word gap, no one-letter option for an answer of three letters
  or more; forms of the gap's own word take the answer's capital (Está at the start, está inside); a gap cued in English first takes answers of other
  English-cued gaps; where the unit has too few of the kind, the 30 lessons before it are used, nearest first.
  Sweep of every Today question with each app's checker (three draws each): questions among non-questions es 954, ga 284, fr 39, nl 66, ru 97, ar 70
  to 0; letters among words and words among letters to the short-word cases only (на / в); same word twice by stress 0. Questions that keep
  options: es 6793 of 7020 (was 6836), ga 2399 of 2496, fr 466 of 480, nl 487 of 492, ru 464 of 479, ar 468 of 478; the rest are typed.
  The pack builder needed no change: the kind is read from the question itself.
- m3 Today end screen: "Right:" then one line each, the whole sentence with the gap filled and its stops (as "Look again at these").
  The games' end screen (Round "Right:", "New today:") does the same as soon as one answer has a comma or four words.
- m4 "Mine is right too" is gone; the desk's "Keep mine" (shared/round.js, juegos/round.js keep: true): only on a typed phrase of two words or
  more, the answer two words or more, result wrong (not "almost"), not a word of the list that means something else, every word one of the answer's
  or of the language's (GI.keepOk: word and phrase lists, verb sentences). Pressed: the miss is taken back (record as before, due tomorrow at the
  latest), out of the round's misses, relearning and the mistakes list; the panel then says only "Kept, not marked", the learner's line, "One good
  version: ...", "It comes back tomorrow." Never right: Juegos no longer reads js/accepted.js (old claims included); the classic app keeps its own.
- m5 Juegos Words options of one kind (js/gameitems.js wordShape): the word list has no part of speech, so a kind is read from the Spanish and the first
  sense of its English: noun with article, noun without, adverb, adjective, preposition, number, day or month, function word, phrase; options of
  the answer's kind first (theme, near the rank, then the whole list), another kind only where the list has too few. debajo adv, vacío adj,
  vacaciones bare noun, el/la amante noun. B1 and A2 Words rounds, 120 questions each: 0 with options of two kinds.

## Skipped
- m1 "no one-letter decoy for an answer of two letters" as written: it would drop в among на; the letters came from the letter lessons' gaps
  (ко___), now kept apart by kind, and a one-letter option is refused only for answers of three letters or more.
- Seen once (ar B2 Verbs four passives): not reproduced in test-deal (ar tops at three).

## Tests added
- test-deal: Spanish C1 Verbs after Play on the panel's days: C1 at least 40%, B1 and below at most 15% (failed before); the C1 tense at most half a
  round; es C1 level share 0.35 to 0.45; Words kinds and B1 Words rounds of one kind; Keep mine: not for gibberish, offered for a Spanish line,
  the panel says one thing, no lapse, back tomorrow, never right afterwards.
- test-hoy: no option twice by its stress mark, no letter among prepositions, no word among letters, a question only among questions, a word only
  among words, a sentence only among sentences (40 failures on the old hoy.js).

- test-arcade: the C1 default Verbos set reaches pluscsubj, impsubj and presubj and no longer the A1 present (the rule changed on purpose).

## Checks
Green: test-deal 303, test-hoy 274, test-round 180, test-memory 32436, test-arcade 2547, the five *-app tests, test-russkiy, test-arabiya,
test-francais, test-nederlands, test-gaeilge. Caches bumped (juegos and root, fr, nl, ru, ar; ga was already fresh). Seen at 8141 (drive.mjs, 390 px):
Today from juegos A2 5.7 and russkiy A1 6.4, options and end screen, "Right:" one per line, no page error.

## Left over
- Today decoys of the same shape can still be another part of speech where nothing tells them apart (ga "(them)": fúthu among nouns cued in English;
  ru на among до́ма). A part of speech in the packs (tools/desk/build-packs.js from the desk's word lists) would settle it.
- Spanish C1 still needs more C1 rows in other tenses (condperf 16, impsubj 8): Spanish fixer's data.

## New lines needing voices
None.
