# learner-phone, round r1

Three phone learners, screen only, five simulated days each (Playwright clock, same profile): Spanish `juegos` (A2, set by hand), Dutch `nederlands` (placed B2), French `francais` (placed B2). Played Jugar/Speel/Jouer sessions of 10 on every day, plus Verbos, Palabras, Ser o estar, the Dutch word test, the French weekly check. My answers were part knowledge, part random (about 35% right in Spanish, 20 to 70% in Dutch and French), so "known items return" findings are about what the app does, not about my skill.

Counts: BLOCK 0, MAJOR 5, MINOR 6.

## MAJOR

1. **Level is not met: half of every mixed round is A1 single words, in all three apps, day after day.** Dutch and French placement gave 12 of 12 and "B2", then rounds opened with "Hi!", "Hello!", "I", "the", "a, an", "you", "Good morning." (nl) and "I", "from", "not", "have", "Help!", "the (m), him, it" (fr). Counted per 10: nl day1 6 of 9 at A1, fr day2 6, fr day3 6, es day1 6, es day5 6. A strong French speaker is asked for "je" on day 5. Spanish has no placement at all: opens at A1; I set A2 by hand and still got "Hi, how's it going?", "Good morning", "of, from", "thank you" on days 1, 2, 3, 4 and 5. Fix: placement credits what it proved (a 12 of 12 marks every A1 word and form as known, as the typed word test does), and mixed rounds draw from the player's band and one below, not from the bottom of the frequency list. Add the same 12 question placement to `juegos`.
2. **Distractors that are also correct, so a right answer is marked wrong.** Seen:
   - nl "Mijn opa ＿＿＿ (zullen) dat nooit begrijpen": zal accepted, zou refused (both fine).
   - fr "Je n'aime ＿＿＿ (cheese, wine)": "pas le fromage ni le vin" refused, "ni le fromage ni le vin" accepted.
   - fr "Tu ＿＿＿ (avoir/être) rentré le linge ?": "avais" refused, "as" accepted, no time cue.
   - fr "Il ＿＿＿ (s'agir) d'un malentendu": options all negated, "ne s'agit pas que" is grammatical.
   - fr "Les enfants ＿＿＿ grandir si vite": present vs imparfait, no cue.
   - es "Con tanto estudio, ＿＿＿ (pasar) el examen": pasarás accepted, pasarías refused.
   - es "Hace diez minutos ＿＿＿ (sonar) el timbre": sonó accepted, ha sonado refused.
   - es "Yo me ＿＿＿ (poner) a dieta desde el lunes": pondré accepted, pondría refused.
   An advanced learner loses trust fast. Fix: each stem needs one cue that rules out the others, or the distractor is dropped. A checker pass that lists, per stem, any option that also fits would find the rest. The feedback line (see "works well") would then be true.
3. **Irish text leaking into the Dutch app.** Word test (Vlot, Woorden, "Woordentest") heading reads "Triail focal"; the speed toast reads "+70 ×1.3 luath". Spanish shows "+53 rápido", so the strings are fine in es and fr but nl took the Irish ones. Fix: the nl strings for word-test title and "fast".
4. **Raw key shown to the learner.** Spanish results card "LA REVANCHA": "gr:serestar: 7 fallos hasta ahora." after a Ser o estar round (the Verbos ones read "Pretérito: 4 fallos", fine). Fix: map the grammar topic id to its tile name ("Ser o estar").
5. **The app does not tell you what to do next, and does it inconsistently.** The top card "Hoy" / "Vandaag" / "Aujourd'hui" says "Set where you are on the course" and opens a lesson picker (nl and fr list only A1 lessons although I am "B2"; es lists A1 to C1). It is a bookmark, not a plan. The real instruction, "Haz esto ahora: Chequeo semanal / Weekly check", only appears on day 2 in es, day 5 in nl and day 4 in fr (all say "this is your first check"), with no reason why it was not there before. Fix: show the check from day 1 (or after the first round) in every app; make the Hoy card say the one next thing ("Check your tenses", "Play a round", "Review 4 missed").

## MINOR

6. **Weak-spot nudge only in Spanish.** Spanish results end with "LA REVANCHA: Imperativo: 3 fallos, 60 segundos con eso" (delight). Dutch and French results show the missed list and "These come back" but no weakest-topic card, so a nl or fr learner can only find a weak area through the weekly check. Fix: same card in the other apps.
7. **Word test accepts only the first form.** nl Woordentest "you": "je" refused, shows "jij". "je" is the commonest form. Fix: accept je and jij (also check "it, the" and "a, an" glosses, which are ambiguous for a typed answer). The same test says "word 1 of 2 800" while the card says "the 100 commonest words", and an intermediate learner sees "WOORDEN 3 of 100": the numbers disagree.
8. **Typed-correct card came back.** fr "Help!" / "Au secours !": tapped right day 2, typed right day 3, typed again day 5. If typed right means learnt, it should have left; if it is a ladder, the card never says so. Please check against the rule.
9. **Function word cards are puzzles.** "the (m), him, it" -> le, "of, from" -> de, "I" with options je/y/aucun/personne. Hard to type, and the glosses are not the word. Fix: show a short phrase ("le chat") for function words.
10. **"Contrarreloj / Tegen de klok / Contre la montre: 60 s" and "60 segundos con eso" on the revancha card** are countdowns. Owner ruled against countdowns, so either confirm this exception or remove. I did not test it.
11. **Record celebrated at 20% right** ("Tu primer récord", "¡Récord! 97 más que antes" after 2 of 10 right). Speed and combo score rewards guessing fast. Fix: record text only when accuracy is also at or above the last round.

## Works well, must not break
- Spanish feedback after a wrong answer gives the rule in one line ("'ayer' and 'dos veces' fix a finished past event: preterite") with "en español" and translation. Best thing in the apps.
- "ver en inglés" peek, accent keys on typed cards, "Weet ik niet / Je ne sais pas: it is not a failure".
- Results screen: "PARA REVISAR" with the exact misses, "Volverán: una de cada cuatro preguntas".
- Home shows tile records, progress tiles (words, verbs by tense) that move day to day (es verbs known 6, 8, 9, 10, 11).
- Items answered right and tapped are not repeated in the same session; wrong ones come back (nl "zal" and fr "viviez", "perdu" returned and were scored right after).
- Weekly check: 3 sentences per tense, stops where you fail. Starts at Présent for a B2 learner (mild: could start at the tense nearest the level).

## Not checked
Audio and Conversaciones play; Frases mode (my tap missed it); Spanish weekly check; typed Palabras beyond 10 words; Contrarreloj; the 6-month recall rule (clock only moved five days); layout beyond one phone width (390 px), where nothing was cut off. French accuracy was partly random, so I did not test a learner who knows everything.
