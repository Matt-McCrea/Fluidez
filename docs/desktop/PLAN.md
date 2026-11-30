# Desktop for learning, phone for practice (30 Nov 2026)

Plan only: nothing here is built. Written from four read-only audits, a drive of every app at 1440 x 900, and node counts of the data. Estimates are marked as such. Where two audits disagreed I checked the code.

## 1. The verdict

**The split is right, and Spanish is closer to it than it looks.** Fluidez already has the content of a desktop course. What it has wrong is the shape: a phone session, one card at a time, 840px wide, spending much of its time on things Juegos does better.

Five findings decide the plan:

1. **About a third of the Spanish course is practice days.** Of 640 days, 405 carry a lesson; 63 are drill days and 142 review days, with no lesson. Those 205 belong to the phone.
2. **The course is already 87 chapters in disguise.** "Ask, count, want (1 of 6)" to "(6 of 6)" is one chapter cut up to make phone-sized weeks. Merge the numbered parts and you get A1 16, A2 16, B1 15, B2 21, C1 19 chapters, most with 4 to 11 lessons. Nothing needs to be re-sequenced.
3. **Reading, writing and listening are the weak half.** A1 and A2 passages have a median of 65 and 75 words. Only one of the 640 days names its own writing task. There is no listening work at all. And the story, the best reading in the app, is mostly hidden in a library tab.
4. **The two apps do not know about each other.** Juegos has no idea what was taught today, and 1,860 of the 2,905 lesson keywords are in neither its words nor its phrases (1,639 of them are multi-word phrases). That missing link is the most valuable thing to build.
5. **Nothing crosses devices.** All progress is in one browser's localStorage. Fluidez has a manual backup file; the five other apps have no export at all, so a cleared browser loses everything. On separate devices this must be solved first.

## 2. The rule for what goes where

> If it can be answered in under ten seconds without looking anything up, it is **practice** and belongs on the phone. If it needs a page, a paragraph, headphones or a reference beside it, it is **learning** and belongs on the desktop.

| | Desktop (Fluidez) | Phone (Juegos) |
|---|---|---|
| Job | Understand, read, listen, write, translate at length | Recall fast, until it is automatic |
| Unit of work | A chapter, with pages you work through | A round |
| Owns | Lessons, story, texts, dictation, writing, reference, notebook, chapter test | Words, verb forms, short phrases, two-way grammar choices, conversations |
| Spaced review | None of single words or forms. It brings back *your own writing and translations* | All of it |
| Corrects by | Whole exercise sets, line by line, with the rule beside them | Item by item |

Consequences worth stating plainly:
- **Desktop has no review queue, no streak, no league and no games tab.** A desk with no phone beside it can still open Juegos in a browser tab.
- **The phone has no lessons**, only the tense cards and a short grammar card per tile. "Teach me this properly" links go to the desktop.

## 3. The Spanish desktop

### The workspace
Three panes that stay put. The page never disappears when you need to look something up.

```
+---------------+--------------------------------------------+---------------------+
| B1 · 4        | Dar y pedir una opinión                    | CONSULTAR     (⌘K)  |
| What I think  |                                            | [ tengas          ] |
|               | explanation, full measure, tables beside   | tener, pres. subj.  |
| ● Lesson 1    | the text they explain                      | yo tenga  tú tengas |
| ● Lesson 2    |                                            |---------------------|
| ○ Story       | Exercise A   1 ______  2 ______  3 ______  | RULES IN THIS PAGE  |
| ○ Listening   |              4 ______  5 ______  6 ______  | no creo que + subj. |
| ○ Translation |              [ Check all ]                 |---------------------|
| ○ Writing     |                                            | MY NOTES            |
| ○ Test        | Exercise B ...                             | ...                 |
+---------------+--------------------------------------------+---------------------+
```

Navigation down the left: **Curso, Historia, Biblioteca, Escribir, Gramática, Cuaderno, Ajustes**. Keyboard first: accents without leaving the keys, Enter to move on, ⌘K to look up from anywhere, Tab between blanks. Below 900px wide it becomes a reader with a link to Juegos, not a squeezed workbook.

### A chapter
Each of the 87 chapters has the same parts, done over as many sittings as you like. The place is saved continuously and there is no length choice and no stop button.

| Part | What it is | From what we have |
|---|---|---|
| 1. Lessons (4 to 11) | The **full lesson** as the teaching, then its practice as **sets on the page**: choose, your turn, translate, personal sentence | 405 lessons and 572 practice scripts. Nothing new to write |
| 2. Story | The chapter's instalments of the serial, with look-up, then questions beside the text | 219 instalments, 82,800 words |
| 3. Texts | Two or three passages on the theme, side by side, graded by how much you know | 818 passages, 123,000 words |
| 4. Listening | Story with the text hidden, then **dictation** sentence by sentence, marked to the letter | New audio, existing text |
| 5. Translation workshop | A full paragraph into Spanish, and **there and back** (below) | Bank of 72,100 sentence pairs, passage models |
| 6. Scene | The written role-play | 270 scenes, about 186 playable |
| 7. Writing | A task for this chapter, in a real editor | 732 tasks, plus **875 chapter-keyed tasks written for the rebuild and never brought across** (`app/content/writing`) |
| 8. Test | One sitting, all skills, replaces the optional unit check | Contrasts, bank, unitcheck |

### New things only a desk makes possible
In order of value:

1. **There and back.** Translate a paragraph of Spanish you have read into English. Days later you are given your own English and write the Spanish back. The app shows the two versions side by side with the differences marked. It is exact, needs no AI, and is the strongest use of translation at every level.
2. **Dictation and listening.** Nothing else trains the ear, and the marking is simple.
3. **A proofreader built from the engine.** Today the checker confirms that a task's constraints are met; a nonsense reply can pass. The engine and tagger can also flag, inside the editor: forms that do not exist, missing accents, article, noun and adjective disagreement, wrong ser or estar with known adjectives, indicative after a known subjunctive trigger. It would say "look again", never give a score, and must be tuned to stay quiet when unsure.
4. **Rewriting.** Every paragraph and essay comes back once, some days later, with your own draft, the model and the flags.
5. **Cuaderno.** Notes on any lesson, words saved from reading (no 3 a day cap), your errors grouped by rule, everything you have written, and one button: **send to Juegos**.
6. **De corrido.** The rebuild's paced re-reading (`Corrido.tsx`), for speed, from A2 up.

### Keep, move, cut

| In Fluidez now | Verdict |
|---|---|
| Full lessons, scripts, story, passages, scenes, essays, rubrics, look-up, deep dives, Suena natural, writing journal, placement | **Keep**, relaid for a desk |
| Review stage, Nuevo hoy, drill days, review days, verb and vocab days, word-bank and cloze drills, build-the-sentence chips | **Move**: Juegos owns these. Cloze stays only as a set inside a lesson |
| Jugar tab, league, Reto de hoy, quick drills, flashcards, "five minutes" | **Cut from desktop**. Juegos keeps the useful ones |
| Streak, SRS boxes, heatmap | **Replace** with a can-do list by chapter, words read, texts written |
| Recursos, capture.js (no caller found) | **Cut** |
| 10 minute stop, 3 word cap, 840px column, B1+ labels half Spanish, half English | **Cut or fix** |

### Content faults the desktop will expose
- **"Nuevo hoy" is not tied to the lesson.** B1 day 1 teaches giving an opinion and offers *cinco, la pantalla, el pie, mucho, la casa*. The chapter's word list should come from the lesson keywords.
- **Some lessons open on an answer to a question nobody asked** ("No creo que tengas razón takes the subjunctive after it, and not because doubt itself demands one"). On a full page the opening paragraph is the first impression. All 405 need an editing pass.
- **A1 and A2 texts are too short for a desk.** Story instalments (median 163 and 241 words) carry it; about 40 longer passages are needed for A1 and A2.
- **Some keywords are Spain Spanish** (*andando, estar enfadado con, liarse*) against the Latin American ruling.
- The upper band rule (few, long lessons) suits a desk. C1 chapters of 17 and 18 lessons should be split or merged into longer lessons.

## 4. Juegos: what to add, fix and drop

### Add
1. **Hoy, the link.** A card at the top: "Practise what you learnt: *Dar y pedir una opinión*". Ten questions from that lesson's words, phrases, tense and grammar contrasts, returning for a few days. Each of the 405 lessons needs a small generated **practice pack**; the 1,860 missing keywords become phrases or words through the existing gate.
2. **Taught tenses, not band tenses.** Verbos should follow the course when there is one, the band when there is not.
3. **Grammar tiles.** Juegos is the only one of the six apps without them. Four to start, all with content already written in `data/contrasts`:

| Tile | Items now | Needed |
|---|---|---|
| **Ser o estar** (with hay, tener) | about 147 | top up to 300 |
| **Pretérito o imperfecto** | about 65 | 300 |
| **Pronombres** (lo, le, se, gustar, dale) | 69, plus thousands of tagged sentences to cut gaps from | 350 |
| **Subjuntivo o indicativo** | about 227 | 300 |

   Then **Por o para** (100 items), and **El o la** for A1 (3,693 nouns, generator exists). For comparison the other apps' banks mostly run from 240 to 1,200 items. Commands with attached pronouns, an open gap since November, go in Pronombres.
4. **A1 verb sentences.** There are 90, against about 400 to 940 for A1 in four of the other apps (Russian has 192). 250 more present tense. Also give A1 the 52 command sentences it has and never deals.
5. **Voice on words and phrases**, as in Arabic and Russian. Needs your yes (section 7).

### Fix or drop
- **data/game-index.js**: 2.3 MB, half the app's download, and the audit found no shelf game that needs it. Drop after a test run.
- **Liga is broken.** The Supabase address in js/liga.js does not exist any more (DNS says no such host, 30 Nov). Juegos hides it, but Fluidez still shows the join form. Remove it, or revive it on the new sync server.
- Remove study.js and hidden games. Bring back **Uno u otro** (it becomes the grammar tiles); leave the rest buried.

## 5. The link between the two

| Stage | What | Effort |
|---|---|---|
| A. **Course position** | Juegos gets a "where are you on the course?" setting, set by hand or with a short code shown on the desktop. No server. Because all content ships with both apps, the position alone is enough to build Hoy | Small |
| B. **Sync** | A pairing code joins a phone and a desk. Progress merges both ways, so phone misses come back as "Before you start, look again at..." on the desk | Medium |
| C. **Backup everywhere** | The same code gives all six apps a backup; plus an export file in the five that have none | Small once B exists |

Notes for B:
- **Merge, never overwrite.** Per card, the later review wins; learnt and un-learnt by date; lists are unions; writing keeps both versions.
- **A QR code is not enough.** On an iPhone a scanned link opens in Safari, which keeps separate storage from an app saved to the Home Screen, so a typed code is safer.
- **Server:** I recommend a small Cloudflare Worker with a database, one row per learner and app, no accounts, no email. Supabase would also work, but the last project has gone, probably from disuse (not confirmed), which is the wrong property for a backup.

## 6. The other five languages

### Where they stand
All five are good practice apps and none has a course. Only Arabic and Russian teach anything in order, and only the script. Cards are reference notes (85 to 182 words of prose). None has a single reading passage or writing task. Conversations are 10 to 12 per language, reaching B1 (Arabic A2).

| | Words | Verbs | Phrases | Gap items | Cards | Audio | Reach |
|---|---|---|---|---|---|---|---|
| Couramment (French) | 2,810 | 300 | 693 | 3,340 | 22 | conversations | B1 |
| Vlot (Dutch) | 2,800 | 250 | 651 | 3,220 | 22 | conversations | B1 |
| Líofa (Irish) | 2,561 | 160 | 706 | 4,364 | 18 | conversations | B1, some B2 |
| Ṭalāqa (Arabic) | 2,512 | 148 | 330 | 4,588 | 22 | everything but sentences | A2 to B1 |
| Svobodno (Russian) | 3,177 | 200 | 161 | 1,975 | 9 | everything but sentences | A2 to B1 |

### The same desktop, different rooms
One shell serves every language: three panes, the eight chapter parts, the notebook, look-up from that app's own verbs and words, the same Hoy link. Each language then gets one or two rooms of its own, because what is hard differs:

| Language | Its own rooms | Grammar with no card or game yet, so the course must teach it first |
|---|---|---|
| **French** | **La dictée**: French spelling and sound are the problem, and dictation is the national answer to it. **Accord**: whole-sentence agreement | Questions, qui/que/dont/où, si clauses, comparison, passive, depuis/pendant/il y a, reported speech |
| **Dutch** | **Zinsbouw**: take a sentence apart and rebuild it (verb second, verb last, separable verbs) | Comparison, die/dat/waar, passive, er and waar with prepositions, aan het |
| **Russian** | **Падежи table room**: any noun, all 12 forms, from the 1,574 paradigms already there. **Verbs of motion map** and aspect pairs side by side. Texts with stress marks that fade | Adjective and pronoun endings, genitive plural, который, чтобы, мне нужно, prefixed motion, comparison |
| **Arabic** | **Root and pattern table**: one root across forms I to X. **Vowels off**: the same text with, half and without vowels. **Three voices**: MSA, shāmī, maṣrī side by side. Handwriting sheets to print | Case endings, agreement, relative clauses, أنّ/إنّ, participles and masdar, comparison, conditions |
| **Irish** | **Mutation workbench**: change the word before and see the noun change and why. **Sounds and spelling**: broad and slender with audio. Copula workshop | Plurals and declension, the genitive as practice, relative clauses, comparison, má/dá, reported speech, ná, time and dates |

### Practice app fixes, by language
- **Svobodno is thinnest by far**: phrases 161 to about 600, sentences 1,975 to about 3,500, cards 9 to about 20, B1 phrases from zero, levels on verbs, an adjective and pronoun tile.
- **Ṭalāqa**: A1 is thin outside verbs and pronouns (roots, plurals and vowels all begin at A2); add an agreement tile; B1 conversations.
- **Líofa**: genitive and numbers have cards but no game; 160 verbs to 250; a question word and time tile; the first native read-through matters most here.
- **Vlot and Couramment**: B2 is nearly empty and can wait; add comparison and questions (French), and er with pronouns (Dutch).
- **Vlot, Couramment, Líofa**: no voice on words or phrases. Arabic and Russian have it and are better for it.
- **All five**: no export or backup. All six apps need a native read-through.

### What a course costs to write
A first **A1 course** per language, sized on the Spanish one (estimate): 12 chapters, about 40 lessons, 12 story instalments of 150 to 250 words, 24 short texts, 12 dictations, 24 writing tasks, 12 scenes. Sentences for exercises come mostly from the 2,000 to 4,600 gap items that already exist, with their English and a "why". The story is new in each language and set where it is spoken.

**Order I suggest:** French (best voices, easiest to check, dictation shows the idea off), Russian (words already voiced, only full noun engine, thinnest app so it gains most), Arabic, Dutch, Irish. If you are actively learning one of them, that one goes first.

## 7. Under the bonnet
- **New folder `desk/`**: a language-neutral shell plus one folder per language. Plain JS like the rest, TypeScript engines in `lib/` as now. Spanish lives at `desk/es/` while it is built, then replaces the root app.
- **Nobody loses their place.** The root app and family pilot stay untouched until the desk covers all five bands. A learner's day number maps to a chapter and lesson on first open; their cards stay where Juegos already reads them.
- **`shared/` first.** Six copies of the score, review, error log and voice code differ by 4 to 12 lines (Spanish Juegos shares with Fluidez instead). Sync should be written once, not six times. The round, arcade and item code stays per app for now: it differs more and works.
- **Audio:** voicing the story is about 10 hours and 210 MB; A1 to B1 alone is about 80 MB; passages another 310 MB (estimates at the current clip quality). Too much for this repo, which already publishes the Arabic and Russian audio. Put it in its own repo and stream it.

## 8. Stages

| | What | Done when | Size |
|---|---|---|---|
| **0** | Drop game-index, hide Liga, export button in five apps, `shared/` extracted | all test suites pass; Juegos under 2.5 MB | S |
| **1** | **The link, version A**: practice packs for A1 to B1 lessons, Hoy card, course position, taught tenses | you finish a lesson and the phone drills that lesson | M |
| **2** | **Desk shell and one whole Spanish chapter** (B1 "What I think"), all eight parts, real content | you do that chapter and say yes or no to the shape | M |
| **3** | All 87 chapters, 875 writing tasks imported, notebook, there and back, position mapping | a drive of one chapter per band is clean | L |
| **4** | Juegos grammar tiles and A1 sentences | four tiles, 300+ judged items each | M |
| **5** | Sync and backup, all six apps | phone and desk agree after both are used offline | M |
| **6** | Audio A1 to B1, dictation; proofreader | dictation in 47 chapters; proofreader silent on every model answer | L |
| **7** | Desk becomes the root app; old one retired | pilot learners moved | S |
| **8** | Second language: A1 course and its own rooms, plus its practice fixes | you do three chapters of it | L, then repeat |

**Stage 2 is the decision point.** Everything after it copies its shape, so I would rather you reject one chapter than 87.

## 9. Decisions for you

1. **Voices beyond the conversations** (story, dictation, words in Juegos, Líofa, Vlot, Couramment)? My view: yes. It changes the November ruling, so I have not assumed it.
2. **A sync server?** My view: yes, at stage 5. Needs a free Cloudflare account in your name. Without it the course position code still works, but nothing is backed up.
3. **Which chapter first?** My view: B1, as you can judge it as a learner, with A1 chapter 1 straight after for beginners.
4. **Which language after Spanish?** My view: French, unless you are studying another.
5. **Liga:** remove, or revive on the sync server? My view: remove.
6. **Phone-only learners in the pilot:** keep the current app at its address for them, or point them to Juegos? My view: keep it until stage 7, then ask them.
