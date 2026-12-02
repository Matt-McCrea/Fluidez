# play-desk, round r3: every step of all six desks played again, with near-miss wrong answers

## What was played
Copy at 8140, real pages, drive.mjs, new profiles. Same scripts as r2, mended (inline sets, letters bar, sound lines, text speaking pages, gap texts, no second try without a change, texts of your own never locked). Every unit in the order of Next, optional and More reading too: es 197, ga 68, fr nl ru ar 12 each. No step missing, no driver error, no page error, no 404, no refused key. Reached the end of all six.

| | keyed answers | refused | plainly wrong | empty | alternates graded | refused | reopened, still right |
|---|---|---|---|---|---|---|---|
| es | 22,595 | 0 | 4,060 | 3,247 | 22,105 | 0 | 2,954 |
| ga | 18,116 | 0 | 2,961 | 2,448 | 10,150 | 0 | 2,293 |
| fr | 2,575 | 0 | 414 | 366 | 716 | 0 | 327 |
| nl | 2,589 | 0 | 418 | 374 | 1,043 | 0 | 332 |
| ru | 2,577 | 0 | 408 | 368 | 854 | 0 | 345 |
| ar | 2,518 | 0 | 407 | 355 | 6,240 | 0 | 275 |

Also, all six: level check of every level four times (keyed 30 of 30, empty 0, half, keyed), end pages, review on day +1, +2, +8, +31, buttons, four widths. All 13 levels: the key always right, nothing right with nothing (es B2 and C1 checks have no listening, those levels have no recordings). r2 for comparison: one refused key.

### Near misses (1 in 5 typed items, all variants marked by the page's own grader; one pressed in the page: 2,736)
Variants: one ending, gender word, tense or person of a verb, possessive, a word missing (small, content, "not"), an English word, a word of a third language. Tense and person could not be made for nl, ga, ar.

| | typed, gap, fix, translation: tried / accepted | "Mine means the same" on words of the language | on an English word put in (typed and translated) | conversations: tried / accepted |
|---|---|---|---|---|
| es | 10,056 / 6 | 0 of 8,119 | 50 of 1,268 | 16,016 / 6,448 |
| ga | 4,301 / 14 (all real dialect forms) | 0 of 1,775 | 88 of 428 | 5,762 / 1,698 |
| fr | 676 / 0 | 3 of 459 | 11 of 81 | 736 / 384 |
| nl | 524 / 0 | 1 of 318 | 6 of 77 | 619 / 285 |
| ru | 516 / 0 | 1 of 295 | 2 of 73 | 607 / 286 |
| ar | 448 / 0 | 0 of 234 | 1 of 80 | 582 / 175 |

Typed marking is now very clean. es accepted 6: three cues "(a man)" ignored (fault 9), `insinuanda` and `aprende hablando` for `Se aprende hablando` (fault 8), and `¡Qué maravilla que has venido!`, which people say. r2 fault 1: button on a cut sentence es 133/137, now 0 of 140; nonsense word es 132/132, now 0 of 133; ga 45/45 now 0 of 43.

## MAJOR

**1. Spanish: "Mine means the same" is offered for another sentence, and for a small word put in the wrong place.** Made worse than r2 (9 of 134 swaps then).
Another sentence of the same set: 81 of 346. First two words swapped: 80 of 242. Seen: `Estoy un poco cansado.` for "I speak a little Spanish."; `Siga derecho y gire a la derecha.` for "The library is opposite the park."; `Es un diccionario.` for "What's this?"; `la Hago comida y salgo con Diego.`; `qué ¿A hora empieza la clase?`; `de Dejó fumar`. Hint with it: "Much of it differs from the answer. Yours may be right too: show the answers and compare."; "Right words, different order: check where each one goes." One press counts it right. (ga 1 of 314, fr nl 0, ru 3 of 8 swaps, all free order.)
Cause: last line of `mineOk`, core/lesson.js: for es one word in common is enough (`toks(x)...indexOf(w) >= 0`), and `FIXORDER` leaves es out.
Change: es like the others (half of the content words of one form). And for es no button when only the order differs and a small word (article, preposition, que, me te se lo le, possessive) is not in front of the word it stood in front of. Do not offer "may be right too" with "Much of it differs" unless the button comes.

**2. Conversations accept a reply that says the opposite.** The word for "not" left out inside the sentence: es 83 of 267 accepted, ga 29 of 69, fr 8 of 8, nl 2 of 2, ru 1. Pressed in the page:
es `sc-u30-b` 5, "Tell her you are not angry": `Para nada. estoy bravo contigo. Hasta luego.`; `sc-u21-a` 6, "tell him not to worry": `Sí, sin problema. te preocupes.`; nl `a1-07-sc1`, "Say that you do not know Zutphen": `Nee, ik ken de stad goed.`; ga `b2-14-sc1`: "you won't put pressure": `ach chuirfidh mé aon bhrú air`; ru `a1-10-s1` "Say no": `Я зна́ю`. A good version stands under it, but the reply counts as done.
Cause: `covers` looks at content words only; not is a small word.
Change: when every accept, or every accept of this intent, has a negative (`NOT` in core.js, plus pas, plus the Irish verb forms) and the reply has none, it is not accepted. Where one accept has no negative, no rule. Same for a person word swapped: possessive reversed `No escribas tu nombre` for "not to write your name" (es 85, ga 56, fr 4, nl 7): if mi/tu (mon/ton, mijn/jouw, mo/do) differs from all accepts, refuse with "Check whose it is."

**3. Spanish conversation hints ask for verbs that are no verbs.** The hint list has verb lines taken from names and nouns. On screen: `a2-10 sc-u25-b` 2, "A hint": "Your reply needs: ... say younger; contar in the preterite ...; **mamar in the present, for he, she or usted**; tener in the imperfect ..."; `a1-01 sc-u01-a` 2: "give your name: Tomás; llamar in the present, for I; **tomar in the present, for you (tú)**"; `a1-04 sc-u05-c` 1: **casar in the present**.
42 of 1,263 verb lines: tomar from Tomás (14), casar from casa (9), cocinar from cocina (9), contar from cuenta (2), ayudar from ayuda (2), mamar from mamá (2), multar, animar from Ánimo, llenar, cortar (a1-13 sc-u14-b, from "audio corto"; 42 in all).
And the hint says "Your reply needs" of verbs the reply may leave out: the check only refuses a wrong form of them (`right || !wrong`).
Change: tools/es-scenes/forms.js: no line for a form that stands after an article, a possessive, de, en or por, or that is a name, or is a noun or adjective in that place; and in `hintFor` (pages.js) leave `verbOk` lines out of "Your reply needs", or say "If you use it: ...".

**4. Conversations accept a word of another language or a nonsense word.** English word in place of one word: es 680 of 1,134, fr 49 of 58, nl 45 of 57, ru 43 of 56, ar 35 of 58, ga 268 of 436 accepted: fr `Und, madame. Je suis Nina Walsh.` (pressed), es `Claro. Hoy today abierto.`, ga `Beidh an sailéad agam, starter ansin an t-uibheagán`. "A good version" is shown under all 259 pressed on screen, which is right; but the mistake is not marked at all. Word missing: es 717 of 1,133, fr 51 of 56. Wrong gender word: es 750 of 782, fr 32 of 32. Verb in a wrong tense: es 640 of 1,010 (wrong tense of a verb that a requirement names is refused), fr 27 of 34, ru 14 of 17.
A reply about something else: es 46 of 5,106, ga 11 of 2,518, nl 9 of 240, ru 8, fr 3, ar 1: nl `a1-05-sc1` and ru `a1-12-s1` of r2 fault 11 are not fixed; es `sc-u23-a` "¿Y qué tengo que hacer primero?" not fixed, `sc-u12-f` not fixed. Also es `a1-07 sc-u09-b` "Me acuesto a las diez, pero duermo muy poco" for "you don't sleep well", `sc-u47-a` "Son los vecinos quienes pelean por ella" for "Say it was Rosa who kept it alive"; fr `a1-01-sc1` "Bonjour, madame. Je m'appelle Nina Walsh." for "Spell your family name".
Change: one word that is in no dictionary and not in the course (`known`) gives a first refusal "“today” is not in the word list here."; the second try goes on. Half a sentence passes 164 of 1,123 (es): ask for the last content word of one accept too, when the reply is shorter than half of every accept.

**5. A right answer that is not listed is told it is wrong.** Every listed alternate was taken out of its list and then typed. Not accepted, no button: ga 2,859 of 3,652; fr 308 of 353; nl 387 of 462; ru 360 of 419; es 897 of 1,454; ar 83 of 120. By cause: nl 129 ze/zij, je/jij, we/wij; order only (nl 60, fr 55, ga 417, es 135, ru 188); a small word another way (ga 554, es 145); fr on/nous 43, est-ce que 48 ("it is not needed"); other verb (ga 222); numbers written in digits (fr `6 heures`, `1er mai`); comma or et.
They are told "another word is wanted there", "check who or what it is about", "it is not needed". The data lists many, so this bites only where the data has no line, but there it teaches a wrong thing.
Change, in the marking, not the button: (a) nl ze/zij, je/jij, we/wij and fr digits for numbers graded equal (a third of nl); (b) ru and es: a word that was only moved counts as "another form of the same word" in `couldBe` and `esForm` (x and y are the same word), so moving a verb or noun shuts the button, and moving a small word leaves it open: the wrong way round. Skip pairs where fold(x) is fold(y); (c) first hint for a sentence with only known words, where the difference is not a verb form, an article, an ending or a small word: "Not the answer in the book. If you think yours is right, show the answers and compare." and no "wanted there".

## MINOR
**6. English words count as known.** `known('hates')`, `known('shop')`, `known('time')`: es 50 of 1,268, ga 88 of 428, fr 11 of 81: "Il hates marcher.", "Tá sé have agam.", "Si tuviera time, iría." get the button and "Yours may be right too". `bag()` in tag.js reads `accept` of reading questions, which are English; `D.inCourse` then knows the word. Skip `accept` (and `alts`) of an item whose line is English (`D.guess(x) === 'en'`), and proper names of people for common words.
**7. Fix-it lines: "Yours may be right too" without the button.** ga 14 seen (b2-04-l1, b2-09-l3 ...), `mkFix` has no `canMine`. Either give it, or strip the words there as in gaps.
**8. Wrong word accepted, es:** `¿No estarás insinuanda que fui yo?` Right (c1-03, fn-pedir-con...), `aprende hablando.` for `Se aprende hablando.` (b1-11 gr-formas-no...). `es ¿Usted soltero o casado?` (a1-14-t1), `me Ellos recordaron que trajera` (b2-02-t1), `ya Tranquila, pasó.` (b2-04), `va Siempre de corbatín.` (c1-10), `siempre Casi almuerzo` (a1-07, r2 fault 12, not fixed), `sabrás Tú lo que haces` (c1-07): free order applied to a clitic or a subject before a comma. `¡Si yo no fui, fue` for `fue él!` (b2-17) and `Muy considerado, ¿no` for `¿no crees?` (c1-04): last word cut. `Dónde` in a gap for `donde` (b2-14 gr-relativo-donde-b2): Right with a warning, in the lesson on exactly that.
**9. "(to a man)", "(a man)" is not asked for:** es a1-11-t2 `eres austriaca`, b1-10-t1 `Estoy cansadísima`, b1-01 fn-certeza `Estoy totalmente segura` with "(a man speaking)" all Right.
**10. Reading questions with a short answer accept it with rubbish round it:** 19 in es, 19 in ga (a missing article is harmless): `el nieve`, `la parque`, `la próximo mes` for `el próximo mes`, `cuarenta und`, `with a of rope`; ar `Who will answerة Ramzi.` Two words: es "¿Cuánto duró? (tres palabras)" with `de media hora` for `menos de media hora`. Where the answer is two words or more, all have to be in the reply.
**11. Dictation ru, ar: "The model has another word where you wrote “zzkw”. Yours may be right too."** 13 of 25 (ru), 12 of 24 (ar) wrong lines in Latin letters. In dictation there is nothing to be right about. r2 fault 10 is done for the rest.
**12. Empty tile in French:** `a1-03` test "Tu as combien de clés ?" and `a1-09` test "Tu as déjà mangé ?" have `""` among the chips: a blank button that has to be used (in the level check too). Data.
**13. Raw markup** in es `a1-06` lesson nw-tiempo-libre-a1, intro: "with <i>me gusta</i> + infinitive". r2 fault 4 (12 in ga) is gone; the gate does not look at `intro`.
**14. Punctuation:** fr `a1-11-w1` still "Start with Madame, Monsieur,." (r2 fault 15); ar `a1-08` test "Answer: They know you. (to a group)."
**15. ru: possessive swap gets the button**, `Э́то твой друг Кекс.` for "my friend" (ru has no closed word list; fr nl ga have).

## r2 faults, checked on the new copy
1 button on cut, missing or nonsense words: **fixed**, es made worse in a new way (fault 1). 2 ga sound buttons: **fixed**, 36 of 53 shown at b1-07-l1, the rest hidden; phone recordings. 3 own text locked: **fixed**. 4 raw `<i>`: **fixed** in ga, one left in es. 5 models and checklists: **fixed**, no model flagged (r2 nine). 6 dictation mistakes: **fixed** (1, then 0). 7 sentence counts: **fixed**, none. 8 tiles: **fixed**. 9 "Read the English again": **fixed**, 0 (53). 10 "may be right" on nonsense: **fixed**, except dictation (fault 11). 11 conversations: **not fixed** nl, ru, es (fault 4). 12 `siempre Casi`: **not fixed**. 13 `Esto no lo mando`: **fixed**. 14: **fixed**. 15: **fixed** but for fr `a1-11-w1`. 16 gap for letters: **fixed**. 17 empty answer says "Write your reply first": **fixed**. 18 finished translation: **fixed**. 19: **half fixed**, says words are missing but these are the words of one reply of several. 20 choices: **fixed**, "Try another." first (reason after the second; 2 in fr of two options). 21: 49 pages of speaking in es without a recording, as the fix log says. 22 no English in es stories: open (owner).

## Checked and right
Counts, half ticks, Next (552 steps in es), "Finished", unit ends, Continue on Home, tests failed and retaken, level check result naming a unit, review: ten at a time, put right on a later day and gone. Letters bar, sound lines (3,658 ru, 2,346 ar: none empty, none with Cyrillic or Arabic left in, none that gives away a gap's word). Nothing wider than the window from 1440 to 600.

## Not covered
Recording, playing audio to the end, rooms, grammar, verbs, search. The button probe is blind to letters typed into a box (what it listed as dead was that).
