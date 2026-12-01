# Round 2, method (course design and language testing)

What I did. On screen: eleven level checks answered (seven by hand without the key, with natural answers: es A2 B1 B2 C1, ga A1 B1, fr A1; four by rule, as someone who knows the first units only: es A1 none, es A2 all but two slips, es B1 units 1 to 10, nl A1 units 1 to 9); lessons es a1-03 nw-numeros, a2-09 nw-medico, b2-17 dc-valores-ilocutivos, c1-12 concesivas, c1-20 nt-anticipacion, nl a1-07-l1, fr a1-06-l2, ga a1-08-l2 (typed answers given); unit tests es b1-04, c1-12, fr a1-09; listening es b1-06, ru a1-05; speaking es b1-06, ru a1-05; story es b1-06; unit pages and the level page. By script: all data of the six desks, the real level.js run 200 times per level and kind of learner.

## Level checks: do they place people rightly?
| check | person | result | right? |
|---|---|---|---|
| es B1, B2, C1 | above | 27, 28, 28 of 30, "start with the next level" | yes |
| es A2 | above | 26 of 30 (two of them my driver), next level | yes |
| ga A1, B1, fr A1 | above | 25 and 24 of 30 with the listening left out or guessed, 28; next level | yes |
| es A2 | knows it, two slips | 27, next level | yes |
| es A1 | knows nothing, guesses | 5 of 30, first unit | yes |
| es B1 | knows units 1 to 10 | 20 of 30, start at unit 10 | nearly (11) |
| nl A1 | knows units 1 to 9, one slip in unit 1 and one in unit 2 | 16 of 30, **"Start with the first unit"** | **no, unit 10** |
Good: natural answers are mostly taken (21 of my 27 typed sentences on B1 to C1, and every gap). The pass line works: people who know 84% pass in 87 to 94% of draws, people who know half never do.

## Findings, ranked by how much fixing them would improve learning

### 1. MAJOR. The level check sends people who know half or more of a level back to its start (all six desks)
core/level.js weakUnit takes the FIRST unit where it and the next one are under two thirds. Each unit has about two questions, so one slip in an early unit decides. Seen on screen: nl A1 (table above): units 4, 6, 7, 8, 9 all right, 10 to 12 all wrong, sent to unit 1. Simulated 200 times each (knows a unit: 95% of choices, 85% gaps, 75% typed right; does not: 45, 15, 10):
| knows | right unit | placed now, middle (lowest tenth) | with the rule below |
|---|---|---|---|
| es A1 11 of 14 | 12 | 7 (1) | 12 (10) |
| es B1 11 of 14 | 12 | 9 (3) | 12 (11) |
| es B2 9 of 12 | 10 | 6 (1) | 10 (9) |
| ga B1 14 of 18 | 15 | 6 (2) | 15 (13) |
| ga B2 17 of 22 | 18 | 5 (1) | 18 (15) |
| fr A1 9 of 12, nl 9 of 12 | 10 | 8 (2), 6 (1) | 10 (9), 10 (8) |
Smallest change (weakUnit only): for every possible start i add up, over all rows, log(p) if right and log(1-p) if wrong, with p = 0.85 for units before i and, from i on, 0.45 for choose and listening, 0.15 for gap and typed; take the best i. Never worse in any of the 13 checks. Also: (a) the five listening questions all come from one unit: give them no unit in this sum, and say in the result "Listening: 2 of 5", so a good reader with a weak ear is not sent to the unit the recording came from; (b) the sentence "The first questions you missed more often are from" becomes "From here on you missed more".

### 2. MAJOR. Spanish unit tests still ask what the lesson asked, and hardly ever ask for a sentence (r1 no. 6, second half: NOT FIXED)
Items the same as in the unit's own lessons: A1 202 of 401, A2 181 of 333, B1 215 of 326, B2 198 of 472, C1 264 of 542. Typed items: 24, 21, 15, 47, 62. Tests with no typed item at all: a1-01, a1-06, a1-15 to 17; a2-01, 04 to 07, 11 to 14, 16; **13 of 15 in B1 (all but b1-05, b1-15)**; b2-09, 10, 13 to 15, 17 to 23; c1-11 to 20, 23 to 25. I passed most of c1-12 by having done its lessons ("Whatever they say", "Not even if you paid me" are the same two clicks). The new practice sentences (609) were on purpose kept out of tests, so the B2/C1 tests did not get better.
Consequence for the checks: typed pool A1 11, A2 2, B1 0, B2 0, C1 0, so nearly every "Say it in Spanish" item in a check is a line of a back translation of the serial ("Is this offer good? No way! It's a trap.", "I don't want to help Altamira, you see what I mean?", "Doña Luz, the room is occupied; one moment, please."): chat, not the level's grammar. B1 check has only 5 choose items to draw from.
Smallest change: 6 typed sentences per unit (English cue, alts), written anew for the unit's structures, first in the tests named; they replace duplicate choose items. The check draws on them by itself.
Also inside one test the answer of one item stands in another, 26 times: c1-12 15 and 17 (de ahí que no viniera), c1-13 15 and 17, 19 and 20; c1-09 18 and 20; a1-02, a1-06, a1-14, a1-16, a1-17 (three), a2-04, a2-05, a2-08, a2-13, a2-15, a2-16 (three), b1-06, b1-07, b1-08, b1-13, b1-15, b2-07; nl nine (a1-01, 02, 03 x3, 04, 05, 06, 12), ru six, fr a1-12 1 and 13. Drop one of each; add a gate rule (same filled sentence twice in one test).

### 3. MAJOR. The four A1-only courses are not complete A1 courses: whole everyday fields are missing (fr, nl, ru, ar)
Looked for in every lesson's words, tables and examples:
- **French**: nothing on health or the body (tête, ventre, mal au, malade, médecin, pharmacie: none), clothes (2 words), ticket, bus, car, plane, hotel, booking, passport, form; hardly any jobs; bathroom, chicken, milk (1), bank, film.
- **Dutch**: no clothes at all (broek, jas, schoenen, kleren, maat: none), no chemist or medicine, no hotel, passport, form, car, bedroom, bathroom; meat, chicken, potato, lunch; film, sport. Months in one line of a1-12; no spring or autumn.
- **Russian**: **no month and no date at all** (января, июля: none), no clothes but платье, no chemist, medicine, temperature, hotel, passport, bedroom, bed, chair, bank, post office, leg, stomach; тысяча once.
- **Arabic**: no months and no seasons, no train, no shoes, trousers, coat (only قميص), no form or signature, no market, mosque, museum, film, music; 1000 barely.
Spanish got fourteen such lessons in round 1; Irish covers all of these by A2 (checked). Smallest change, no new language level: per course 3 to 4 short lessons in existing units, made like the Spanish nw- ones, with words already in stories and phone packs first: fr a1-04 jobs and filling in a form, a1-05 tickets and a hotel, a1-07 body, ill, at the chemist's, a1-10 clothes and sizes; nl a1-02 jobs, a1-08 clothes, a1-10 doctor and chemist, a1-11 hotel and forms, a1-12 months and dates; ru a1-08 months and dates, a1-06 clothes, a1-11 ill and chemist, a1-10 hotel and documents; ar a1-08 months and seasons, a1-09 clothes, a1-12 train, hotel, form. Until then the completion line "You know most of this level" is too much.

### 4. MAJOR. fr, nl, ru lessons never ask the learner to say something of their own, and almost never what a sentence means (r1 no. 12: fixed for Irish A1, NOT for these)
`personal` items: fr 0, nl 0, ru 0, ar 2, in 36 lessons each (Irish A1 now 36 of 36). Multiple choice that asks for meaning: fr 1 of 273 (35 of 36 lessons have none), nl 7 of 262 (31), ru 12 of 252 (29), ar 50 of 296 (16 of 36). In nl a1-07-l1 all six choices are four near-identical Dutch strings. In fr a1-06-l2 six of seven typed items are "Make it plural", so no sentence carries a wish of the learner's. Irish A2 to B2: 37 of 48, 36 of 54, 56 of 70 lessons have no own-words item either.
Change: as fix-ga-2 did: one "About you" item with two or three ticks per lesson, three choose items turned into "read and pick".

### 5. MAJOR. B1 Spanish listening and speaking are below B1
- Listening: 15 pieces, 104 words on average (longest 129), shorter than A2 (137, longest 303) and under half of Irish B1 (251). All are one written third-person paragraph; no piece has two speakers (A1 7, A2 7; Irish B1 12 of 18). b1-06 is announced as "A conversation. Some of it is a clinic receptionist and a patient": no one speaks in it. b1-12 "A person tells a friend": news-like report. Three use the future perfect, taught in b2-03 (b1-01 habrán visto, b1-06 habrá terminado, habrá durado, b1-10 habrán vivido).
- Speaking: model answers average 10.8 words (A2 8.5; Irish B1 26, B2 39); in 14 of 15 units no turn goes over 24 words, and 29 of 97 prompts are "ask or say this one line". A B1 candidate has to talk for a while about a subject; the course never asks for it.
Smallest change, no new sound: (a) every B1 serial chapter is voiced (1,952 of 1,952 lines) with named speakers: make the last story of each B1 unit (and A2) open with "Listen first, text hidden" switched on; put the questions before the text; (b) correct the two labels; (c) one long prompt at the end of each B1 speaking page: English task, four points to cover, a model of 70 to 100 words (text only), e.g. b1-03 "Tell a trip that went wrong", b1-04 "Advise a friend who wants to leave a job", b1-11 "Explain how your town has changed".
- Reading at B1 is still the easiest of three levels: texts 117 words (A2 162, B2 237). Half fixed from r1 no. 11.

### 6. MAJOR. The new Spanish lessons have little sound, where sound is the point
Example lines with the desk's own recording: 43 of 139 in the twelve new A1 lessons (other A1 lessons 337 of 411), 0 of 30 in the two A2 ones. Numbers: none of the "Counting" lines; "Sounds, and spelling your name": 11 of 26; the doctor's and the complaint conversation ("Play the conversation") not one line. The rest is whatever voice the browser has, on some computers none. The 235 lines are listed in r1/fix-es-a1-voices.txt: about 140 examples at 12 KB, under 2 MB. Not a big batch: build at least examples and dialogues of these 14. Add to nw-numeros and nw-numeros-grandes one set "Hear and write the figure" (prices and phone numbers are the A1 listening task): the numbers lessons have no such exercise.

### 7. MAJOR. What an A1 to B1 learner of Spanish still cannot do
Searched in all lessons (explanations, examples, words):
- A1: spouse, uncle and aunt, nephew, grandchild, in-laws: *esposo, marido, esposa, tío, tía, sobrino* are in no lesson's words (a1-04 nt-familia: add; it lists *el hermano menor* twice). Free time and sport: *nadar, bailar, deporte, cine* come only inside other examples; no lesson (add to a1-06 after gustar).
- A2: money: cash machine, account, withdraw, send money, change money: *cajero, retirar, cuenta* in no lesson before C1 (*cajero* only in an exercise of a1-12). Lost or stolen: *me robaron* only as a pronoun example in a2-06; no "report a loss". Phone and internet: *aplicación, descargar, contraseña* only wifi at the hotel. One short lesson each: a2-08 bank and phone shop, a2-03 lost and stolen.
- B1: work (what you do all day, interview, contract, boss) first at b2-09 as a letter; renting a flat; studies; environment and news only as b1-13 model text. Three topic lessons: b1-07 work, b1-10 renting, b1-13 news and environment.
- Extra units a1-16, a1-17, a2-14, a2-16: 8 lessons still have two multiple choice clicks only (gr-nombres-propios-b1, gr-genero-especial-b1, gr-numero-sustantivos-b1, gr-oraciones-actitud-hablante-a1, fn-silencio-a1, gr-articulo-anaforico-escuetos-b1, gr-nucleo-verbal-tipos-a2, gr-oraciones-simples-a2); 18 lessons of A1 and A2 have no own-words item. r1 no. 7 was done for B2 and C1 only.

### 8. MAJOR. B2 and C1 Spanish: reading, grammar and writing reach the level; speaking and listening do not exist, and exercise stays at the single sentence
Fixed well: every B2 and C1 lesson now has typed sentences, rewriting and own words; unit tasks ask for mediation, synthesis and register with the unit's own structures (c1-03, c1-05, c1-12, c1-20 read: right level). The level page says there is no listening or speaking.
What is left: (a) the typed set is five or six isolated sentences, often with the wanted word in brackets ("The doctor made an early diagnosis. (precoz)"), so the choice, which is what C1 tests, is made for the learner. 62 lessons have 9 to 11 items in all. Change: take the bracket out in the c1-17 to c1-26 vocabulary lessons where the lesson has several words to choose from, and accept all that fit; or one gap text of 80 words per unit with eight gaps and no list, from the unit's texts. (b) Speaking needs no recordings to prompt: B2 and C1 could have the same speaking pages with the prompt shown as text, model as text, own recording; 49 units have none. (c) No conversation in b2-13 to b2-23 and c1-22 to c1-26, b2-05. (d) The C1 check is B2 in difficulty (He got rich selling coffee; My sister was scared to death in the lift; historical present): 28 of 30 says nothing about C1. Draw at least 8 of its items from `rewrite` and `fix` sets and from text gaps, or call it "Most of C1's phrases".

### 9. MINOR
- "Right. Almost. Va a estar points forward in time…": three why-notes begin with Almost and are shown to a right answer: a1-08 test "___ a Cartagena el año pasado", a2-11 test "No contesta. ___ en casa", a2-12 test "No creo que Tomás ___ el café". Delete "Almost.".
- Right answers refused in checks: "This juice tastes of mango": *sabe a mango* (only *tiene sabor a*); "I've never seen so many people in my life": *Nunca he visto tanta gente en mi vida*; *superbonita* (b2-07's own lesson title is Superbonito) for "super pretty"; "Doña Luz, the room is occupied": *habitación*; "whiz": *un genio*; "Classes were suspended": *se suspendieron*, the better Spanish; "I'm sorry, but the bill is wrong. (formal, Colombia)": *Lo siento*; "The weather there is lovely": *muy bueno*; es b1-04 test "Could you open the window, please?": *Puedes* (hint calls it other form; the cue allows both: write "Could you (podrías)"). Irish B1: *Ligeadh abhaile é*; Irish A1 *Tosaímid ar a naoi* (taught: ag). French: *J'aime le café* for "I love coffee".
- es a2 check, "Which verb form does Spanish use for instructions: haz, corta, añade?" [indicative, subjunctive, imperative]: tests a term.
- b1-10 speaking, model 1: "He's tall and has short hair. She has blue eyes." one person, two sexes. Put He.
- fr gaps in tests without an English sentence: 32 of 53 ("Elle a ___ (finir) son travail"); ru 15 of 61.
- Words of fr, nl, ru lessons that come back in no later unit: about 28, 35 and 29 in a hundred.

- When one script fails to load (the shared server dropped js/engine.js once), Check in a Spanish gap or typed set does nothing at all: PAGEERROR "reading 'normalize'" (gaps) and proof.js line 118 "reading 'TENSES'", no mark and no message until the page is reloaded; the answers stay. Catch it and say "Part of the page did not load. Reload it." Same for a learner on a weak line.

## Round 1 findings, checked
1 right answers refused: FIXED for lessons (es type items with one form: 51% to 17% A1, 2% B1; 40 typed sentences with variants on nw-numeros, nw-medico, c1-12, c1-20, nl, ga, fr: none refused), small rest in 9. 2 listening and speaking A1 to B1 and four courses: FIXED, level low at B1 (5). 3 numbers and word fields: FIXED, with gaps (6, 7). 4 answer in brackets: FIXED (0 left). 5 Spanish cues: FIXED (0 test gaps without English). 6 level check: HALF (exists and good; placement 1, tests 2). 7 C1 index lessons: FIXED for B2 and C1, not A1 and A2. 8 writing tasks: FIXED. 9 proofreader: not retested beyond one page. 10 wrong speaker: fixed in the data. 11 reading B1: HALF. 12 Irish: FIXED; fr nl ru ar: NOT. 13: chips fixed, French *Prenez la première* not retried, a1-17 test 14 items now, a1-05 before a1-10 unchanged.

## Keep
Level check tone and unit by unit list; test that asks five older questions and names lessons to look at; hints that say "Yours may be right too"; listening pages with text hidden and numbered lines; speaking page (hear it, hints hidden, own recording); the fourteen lessons' order (read, match, check, gap, order, write, own words); C1 unit tasks.

## Not checked
Phone apps. Sound itself (no ears). Russian and Arabic lessons only as data plus one ru listening and speaking page. Irish B2 lessons. es a1-03 and a2-09: all choose and typed answers (12 of 12 typed, with variants) were graded right on screen; their gaps and the c1-12 Your turn set could not be, see the last MINOR.
