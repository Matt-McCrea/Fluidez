# Alphabet games (Svobodno and Ṭalāqa)

Asked for by Matthew, 1 Dec 2026: the apps whose language has another alphabet must let the learner PLAY with the alphabet, as games, to learn it. Until now the letters were a locked path of lessons and one exit test. The course stays; this adds free play around it.

## Rules
- Open from the first minute: reachable from first open, from Talk home, from the Script path and from the board, with no lock and no lesson needed first.
- English interface; names in English with the native word beside. No dashes as punctuation. No time estimates. No AI. No streaks, no nagging. Calm (10 questions) or against the clock (60 s, pauses when hidden), as in the other games. Reading rounds (script to sound or English) are allowed here: reading is the skill.
- No eternal reviews: a letter counts as known when it has been answered right in at least three different kinds of game and at least four times since its last miss. Known letters stop being served first and appear only as company; a miss makes it "learning" again. Nothing expires.
- Storage inside the app's own namespace (`svobodno.` / `talaqa.`). Old progress (bukvy / huruf lessons passed) is kept and counted: letters of passed lessons start as "learning" at least.
- Works with sound off (hear rounds are skipped or replaced when there is no clip or the sound is switched off), works offline, works with one thumb on a 360 px phone, and with mouse and keyboard.
- When every letter is known the main games open, exactly as if the exit test were passed (say so, once). The exit test stays as the quick way.

## The path (1 Dec 2026, after a tester who reads neither script)
- First open asks once: "I'm new to these letters" or "I know some" (tick them; they count as met).
- `data/abc.js` has `steps` (a few letters or a sound rule each, in teaching order) and `rules` (their cards). "Learn the next letters" is the first thing on the hub: cards, one a letter or rule, then a round. The next step comes when the last ten answers are eight right, over two kinds of game, and each new letter has been right once (a rule twice). Never when it goes badly; then the button is practice, with three options instead of four.
- Nothing is asked before its card: a round holds letters that are met, and Listen, Read, Spell, Look-alikes and Keyboard only words whose letters and sound rules (`cfg.rulesOf`) are met. Signs ask the meaning only. Read and Spell leave words that no rule explains until the path is walked, Spell for good. `tools/test-abc.js` plays learners at 20%, 70% and 100% and checks every question.
- A round always uses "the letters I have met" unless other letters are chosen; chosen letters that are new are shown on cards first, up to four, in the letter games.
- Course and games share progress: a lesson passed counts its letters and rules as met; all letters of a lesson known counts it as passed (`passed[n] = 'games'`, its rules are still shown). Every letter known, or the letters test, opens the word and grammar games.
- A round left half way is kept (`half`) and can be continued. Nothing is asked on leaving.
- Write shows numbered strokes and draws them slowly (`cfg.strokes`), and a line of words.

## The hub: Letters (Буквы / حُرُوف)
1. **Chart** of the whole alphabet: new, learning, known (shown by more than colour). Toggle: teaching order or alphabet order. Tap a letter: its sheet with sound button, name, how it is said, its shapes (Russian: capital, small, italic, handwritten; Arabic: alone, start, middle, end, with what joins), two or three example words with sound, the letters it is confused with (tap to hear both), and "Practise this letter" (a short round on it and its look-alikes).
2. **Which letters**: the ones I have met (the default), Weak ones, the lesson groups, tick your own on the chart, or All. Remembered. With fewer than 4 letters chosen, others that have been met join in.
3. **Games**, each a card with one plain line, and a big **Mix**:

| Game | What you do |
|---|---|
| Sounds | letter to sound and sound to letter |
| Listen | hear a letter or syllable, pick it; hear a word, pick the written word |
| Pairs | a board of 12 cards, tap the two that go together: letter and sound, capital and small, print and handwriting (ru), alone and joined form (ar), hard and soft vowel (ru), short and long (ar) |
| Look-alikes | quick choice between confusable letters and between words that differ by one of them (ш щ, и й н п, ь ъ ы, в б, с з э; ب ت ث ن ي, ج ح خ, د ذ ر ز, س ش, ص ض ط ظ, ع غ, ف ق, ه ة) |
| Read | read a word: how is it said; and "Signs": real words an English speaker can work out once the letters are read (метро, аптека, ресторан, Лондон; بنك, تلفون, لندن, بيتزا): pick what it is |
| Spell | hear or see the sound and the meaning, build the word from tiles |
| Take apart / Join up (ar) | a joined word: tap its letters in order; loose letters: pick the joined word |
| Keyboard | a drawn keyboard in the real layout (ЙЦУКЕН; Arabic 101): first find the letter, then type the word. Also accepts the device's own keyboard. Teaches where the keys are |
| Write | draw the letter with a finger or mouse: trace over a faint letter, then from memory. Marked by the app from the drawing (how much of the letter is covered, how much ink is outside, dots present for Arabic), gently, always showing the letter over the attempt, with "count it" for the learner's own judgement. Stroke hints in words where they matter (Arabic: right to left, dots last) |
| Vowels (ar) | short vowels, long against short, shadda, tanwin, sun letters |
| Stress and vowels (ru) | where the stress falls, what an unstressed о or е says, hard and soft partners, what ь and ъ do |
| Order | put letters in alphabet order (for the dictionary) |

## Content
More words than the course has: at least 120 sign/loan/place words per language for Read (graded by which letters they use so that they can be served from lesson 1), and the words of words.js that use only the chosen letters. Every word correct, stressed or vowelled, with an honest transliteration from the app's own text rules or by hand. Use recorded clips where they exist (data/audio.js); for new words make clips with the app's existing audio builder.
Russian handwriting: a Cyrillic script web font with an OFL licence, subset to Cyrillic, in russkiy/fonts with its licence; precached.

## Files
`russkiy/js/ru-abc.js`, `arabiya/js/ar-abc.js` (shared engine in `shared/abc.js` if it makes it simpler; it must then be in both service workers' lists), data `*/data/abc.js`, styles in the app's css, in the app's own theme (docs/app-themes.md). Tests in tools/test-russkiy-app.js / test-arabiya-app.js or new tools/test-abc.js. Bump caches with each app's bump-cache.
