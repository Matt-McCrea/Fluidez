# ui-phone, round r1: the six phone apps

Driven at 390x844, then 320x568, 430x932 and 844x390, Chromium phone emulation. Every juegos game, every gaeilge game (22), six games each in francais and nederlands, pack 1 / lesson 1 and all 23 letter games in russkiy and arabiya. Ranked by effect on learning.

## MAJOR

**1. A right answer is thrown away before it can teach.** All apps except the letter games.
juegos, calm round, Palabras: I polled the options after a right tap. Green at 60 ms, the next question already there at 210 ms. gaeilge, francais, nederlands: next question there within 700 ms. The learner never sees the whole sentence, its English or the reason. The English is hidden behind a link ("English", "ver en inglés"), so a learner who guesses right in "Bhí sí ___ codladh" never learns what it says. Many games have two or three options, so right guesses are common.
Fix: in calm mode a right answer shows the same panel as a wrong one (sentence completed, English, reason, speaker) and waits for Next. Keep the fast swap only for the clock mode.

**2. Lucky taps are counted as known.** juegos, home.
I tapped options by position, without reading, for six grammar rounds. Home then said "GRAMÁTICA 26 de 5.146, frases de gramática que ya sabes". The progress page says the same rule aloud: "Cuentan las palabras que has acertado al menos una vez"; gaeilge and francais have the same line. One right tap out of two options is not knowing, and it sits beside "known items leave for good". I did not test whether those 26 really never come back.
Fix: count an item as known only after a typed right answer, or after right taps on two different days. Until then show it as "met".

**3. Next jumps about and is often below the screen.** juegos, francais, nederlands.
After a wrong answer the Next button is 88 to 100 px wide, at the left edge, at y 505, 530, 607, 690, 730 or 750 from one question to the next. With francais Verbes at 320x568 it is at y 737; nederlands Werkwoorden y 770, no scroll: the learner sees red and green, and no way on and no reason. Landscape: juegos 519, nederlands 628, on a screen 390 high. In a browser tab on a 390 phone (about 660 px visible) juegos at 730 to 750 is hidden too. gaeilge scrolls it into view; the others do not.
Fix: use the letter games' layout everywhere: full width Next fixed at the bottom, reason panel just above it, answers in the lower half. Smallest change: full width sticky Next in all five.

**4. Answers sit in the top half, out of thumb reach.** All word, phrase, verb, grammar and Today screens, all six apps.
Answers run from y 200 to 500; the lower 40% is empty (juegos Verbos, Palabras; gaeilge Words; Today). The letter games put answers at 568 to 830 and feel far better. Same fix as 3.

**5. Irish on screen in French and Dutch.** francais, nederlands, any game, quick right answer.
The points flash reads "+68 luath" (francais Verbes) and "+51 luath" (nederlands Woorden, Zinnen). Irish app says "fast bonus", Russian and Arabic "fast".
Fix: "fast bonus" in all five.

**6. Juegos is in Spanish for a first day learner.** juegos.
"Haz esto ahora", "Chequeo semanal", "Tranquilo: sin reloj; la rapidez solo suma puntos", "¿Ya sabes español? Marca las que conoces", "La Revancha", "Volverán: una de cada cuatro preguntas sale de tus fallos", backup: all Spanish only at A1. Reasons, Today and conversation titles are in English, so screens mix. Against the "English names first" ruling. francais and nederlands also break it: Verbes / Werkwoorden large, English small, Aujourd'hui / Vandaag with no English at all, and "Niet of geen / Niet or geen" translates nothing. gaeilge does it right.
Fix: gaeilge's pattern in all three: English large, the foreign word small beside it.

**7. First open differs in all six, and juegos asks nothing.**
juegos drops the learner at A1 with no welcome and no level question. francais and nederlands open straight into test question 1 ("Mes cousins ___ (faire) du ski chaque hiver"), no name, no welcome, only way out a link at the bottom. gaeilge asks "Where are you starting?" in four plain rows with an optional test. russkiy and arabiya explain the two tabs.
Fix: gaeilge's welcome screen in juegos, francais, nederlands.

**8. Screens open part way down.** juegos, francais (seen), nederlands not checked. gaeilge is right.
Tapping a tense chip, a progress row, a conversation or "Elige tus frases" keeps the old scroll. juegos conversation "Ordering in a café": back button at y -208, the note and first line above the screen. francais tense card: opened 421 px down, in the middle of the table. "Frases que conoces": title and instructions off screen.
Fix: scroll to top on every change of screen, as gaeilge does.

**9. The counter runs ahead.** All five games apps.
Answer question 1 wrong: the header changes to "2 / 10" while question 1 and its reason are still on screen. The letter games keep "1 of 10".
Fix: raise it when the next question is drawn.

**10. Games above the level do not start at their lowest level.** gaeilge, at A1.
"It is done", tagged "B1 to B2": first question was B2 ("Ní ___ leis sin in aon tír eile"), second B1, third B2. Verbs at A1 with "All of them": past with dependent form (fhaca) at question 3. juegos Verbos at A1, "Todos los de tu nivel": commands and subjunctive options ("Doctor, ___ (ser) sincero conmigo", answer sea) in the first five questions, and the level tag rose from A1 to A2 after two wrong answers and none right.
Fix: start at the game's lowest level; never rise after a miss; at A1 "of your level" means the tenses taught by the learner's place in the course.

**11. "La Revancha" shows a code.** juegos, end of a grammar round with misses.
"gr:porpara: 6 fallos hasta ahora." and its button starts "60 segundos con eso".
Fix: print the game's name, "Por o para"; offer ten calm questions.

**12. The review list at the end hides misses.** juegos, gaeilge.
Round with 6 misses of 10: "PARA REVISAR" lists 4. Same in Ser o estar, Pronombres, Por o para and gaeilge Play. List all. In juegos the list and the Revancha card also touch both screen edges (no side margin).

**13. Missing accents are accepted and the word is then gone for good.** gaeilge, Words, Word test.
Typed "bi" for "be": counted as known at once and the next word came without showing "bí". The screen says right ones are never asked again.
Fix: accept, but show "bí, with the accent" and wait for a tap; better, ask it again later.

**14. The juegos home looks switched off.** juegos, after the first rounds.
The weekly check card appears and Hoy, Jugar and all tiles fade to about a third, though they still work. "Más tarde" does clear it, but a learner who wants a game sees a dead screen.
Fix: show the card, do not fade the rest.

**15. Clock and stop rules against the rulings.** All apps.
"Contrarreloj 60 s" / "Against the clock", shown on every set up screen, counts down on screen. In juegos it was the highlighted card on first use in Verbos, Palabras, Frases and Jugar. The weekly check says "Si fallas dos, paramos ahí". The rulings say no countdowns, and tests run as long as the learner likes.
Fix: at least make the calm card the highlighted one everywhere (other apps do) and drop the stop rule; whether the clock stays is for the owner.

**16. The home is far too long.** gaeilge 4,044 px (22 tiles, 43 chips), francais and nederlands about 2,250 px, juegos 2,130 px.
An A1 Irish beginner meets 13 games tagged A2 or higher and a wall of 43 grammar chips; Voice and Backup are under all of it, with the data credits. Tags repeat ("Prepositions" and "Which preposition", "Adjectives" and "Adjectives, more and most"). Solid and dashed level pills are not explained.
Fix: home = Today, Play, four main tiles, the games at the learner's level, then one row "All games" and one row "Progress" that open their own pages; Voice and Backup behind one settings button at the top.

## MINOR

17. Verbs, juegos set up: 15 tenses for an A1 learner; calm start at y 830 (below 844 with its second card at 934). Palabras, Frases the same. Put the start card fixed at the bottom.
18. The "?" beside each tense chip is 22 px wide in juegos, 3 px from the chip. Make it 44.
19. juegos "Marca las que conoces" (Palabras) opens a typed test of 6,351 words, not a list to tick. "hacer el chequeo" and "¿qué tiempos ya sé?" open the same check. Rename.
20. The word test has no Check button on screen, only the keyboard's Enter and "No la sé". With a keyboard up (430 px high) "No la sé" is half cut. Its nine accent keys wrap with one left over.
21. juegos tick lists: bare 20 px boxes and a 22 px search box at 13 px text (an iPhone zooms in on text under 16). Other screens are styled.
22. juegos: "Has marcado 1 palabra como sabidas"; "En total llevas 1" while the progress page said 7.
23. Blanks split over two lines in the weekly check ("Mañana nosotros ____ / __ (llevar)"). Keep the blank in one piece.
24. Today: "bus driver" offers "Ní siúinéir é." beside three nouns; keep words with words. In juegos the first answer wears a pink outline before any tap and looks chosen.
25. Level tags: "LLEGASTE A" is A2 after 40%. gaeilge's "Hardest level right" is clear; copy it.
26. Word answers when wrong give only "ANSWER bí" with a speaker and no example sentence (juegos, gaeilge, francais).
27. russkiy and arabiya: Backup, Today and voice are only on the Talk tab; the app remembers Script, so a letters learner has no way to them in sight. Dialect defaults to Shāmī, chosen inside pack 1 only.
28. arabiya and gaeilge: body text lies straight on the pattern (Script intro, data credits, group headings), harder to read than text in cards. A plain strip behind it.
29. Back button 36 to 38 px wide at the top left everywhere; francais and nederlands "Je ne sais pas" / "Weet ik niet" sit 7 px from the last answer.
30. 320 wide, nederlands home: "Play: a bit of everything" runs into the yellow block. Letters listen game in landscape: the second row of answers is cut off.

## Works well, keep
- The letter games: new letters shown first with sound and example, answers and Next at the bottom, mark and cross as well as colour, "You picked" beside the right one, "I can't hear it", games that wait until there are enough letters and say why, tracing, RTL chart. Best screens in the set and the pattern for the rest. They hold at 320.
- gaeilge: welcome, English first, reasons that say why, scroll to Next, warning "above your level, read the card first", back gesture from a round returns to the set up.
- No sideways scroll anywhere at 320, 390, 430 or 844 in any app. Answers are 44 px or taller everywhere. Each app has its own clear look.
- Tense and grammar cards; Today with a full width Next; conversations with a line by line speaker; backup says it never overwrites.

## Not checked
Sound itself, real iPhone keyboard and safe areas, word and grammar games of russkiy and arabiya (locked behind the letters test), typed questions inside ordinary rounds (none came up in my rounds), the last page of Today, pack 2 onwards, restoring a backup file, nederlands scroll on change of screen.
