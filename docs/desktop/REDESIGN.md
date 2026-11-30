# Desk redesign after the learner walks (1 Dec 2026)

**Later ruling (Matthew, 1 Dec): no time estimates anywhere.** They were far off. Every mention of minutes or hours below is void; show counts of lessons and steps only.

Matthew: the apps must be separate, not one front page; how to reach the first lesson, a particular lesson, a tense or a grammar question is not intuitive; names hide things; it is not clear how many lessons a unit has. Two fresh testers (a beginner and a B1 returner) walked Fluidez and agreed. This file overrides SPEC.md where they differ. House rules of SPEC.md still hold (plain browser JS, no dashes in learner text, no timers, streaks, scores).

## Words on screen
Unit (not chapter), Lesson, Level (not band; "A1 beginner, A2 elementary, B1 intermediate, B2 upper intermediate, C1 advanced"). English first everywhere; the target-language name small beside it. No jargon: no OD, OI, clitic, periphrasis, deixis, exponent; grammar terms are the standard English ones (preterite, imperfect, present subjunctive, object pronoun).

## Separate apps
Each desk is its own app with its own name, icon, manifest and address; no links between languages. Names: Fluidez (es), Couramment (fr), Vlot (nl), Svobodno (ru), Ṭalāqa (ar), Líofa (ga). `/index.html` simply opens Fluidez (`desk/es/`); no language list anywhere. Phone link is always "Practise on your phone" and opens a page `#/phone` with the phone address, a QR code and, in plain English, what to tap and the code for the current lesson.

## Navigation (left, in this order)
Home · Lessons · Grammar · Verbs · Reading · Extra practice · My work · Settings, then "Practise on your phone". When inside a unit, the unit's contents follow below with numbers and counts: "Lessons 2 of 10", "Story 0 of 3".
Routes: `#/` Home, `#/lessons[/<level>]`, `#/grammar[/<pageId>]`, `#/verbs[/<inf>]`, `#/reading`, `#/practice[/<room>]` (old `#/workbench` redirects), `#/mywork[/writing|words|notes|mistakes]` (old `#/write`, `#/notes` redirect), `#/settings`, `#/phone`, `#/ch/...` unchanged (part names unchanged in code). `#/library` redirects to `#/reading`; old `#/grammar/<lessonId>` still opens the lesson.

## One search
A search box at the top of every page: "Search a word, a verb, a tense, a grammar question or a lesson" (Cmd/Ctrl+K). Results drop down in groups, best first, whole words only, any word order, accents ignored: **Grammar** (pages), **Lessons** (English title, unit number, level), **Verbs**, **Dictionary**. Matching uses titles in both languages, keywords, lesson goals and headings (`data/search.js`). Examples that must work: "por para", "used to", "if i had", "past tense", "personal a", "le lo", "poder preterite", "present subjunctive dormir", "telling the time", "travel". A dictionary result opens as a card in the right pane; a verb result opens `#/verbs/<inf>`. The right pane keeps: the word card (from clicking a word or search), rules of this page, notes. No second look-up box.

## Home
First visit: "Where would you like to start?" I am new / Choose my level (five levels with what each can do, in English) and a line on how it works (three sentences). Afterwards: **Next** card: unit, lesson number and name, minutes, one button; then "Unit N: your steps" with the next five steps; due rewrites; small link "You last looked at ...". Next always means the first undone step of the current unit, never the last page peeked at. Progress is "this unit: 3 of 24 steps" and "Level A1: 12 of 82 lessons".

## Lessons
Level tabs (opens on mine). Each unit is a row: number, title, goal, "10 lessons · 3 stories · about 5 hours", progress, and its numbered lessons listed with English title, small target title and tick; a filter box. Optional units after the rest under "Going deeper (optional)".

## Unit page
A path: Start or Continue button on top, "Unit 6 of 14 · 24 steps · about 5 hours · 3 done", what you will be able to do, "I already know this unit". Then numbered steps in groups with a one line caption and counts: Lessons; Story ("the café serial, part 7"); Reading ("separate texts on this theme, read what interests you"); Listening ("dictation: hear and write"); Translation; Conversation ("a written role play"); Writing; Unit test. Each step shows minutes and a tick. "Top to bottom works well; lessons first, the rest in any order."

## Lesson page
Header: Unit 6 · Lesson 2 of 10 · about 15 min, previous and next arrows at top and bottom. Title English, target small. Jump links: Explanation, Words, Practice. Words as a compact two column list with sound. vosotros rows hidden unless Settings "Show vosotros (Spain)". Every target sentence and word has a sound button (recorded, else the phone app's recording, else the browser's voice).
Finish: a summary panel before moving on: "14 of 19 right first time. 5 to look at: [Redo these]. Next: Lesson 3, ..., about 15 min." If exercises are unanswered: "3 exercises not answered. Go on anyway?" A lesson gets its tick only from this panel; unanswered ones show as "read, practice not finished" (half tick).

## Exercises
Chosen option neutral blue; red only for wrong. First Check on a wrong typed line shows a hint (a small word is missing; check the ending of the verb; accents only), not the answer; the second Check shows the corrections; then Show answers. Accents: accepted with a note unless the accent makes another word, then the note says both ("tu = your, tú = you"). Free translations: after the second miss "Compare with one good version" plus a button "Mine means the same", which counts it right. Long answer boxes grow. Checklists never squash.

## Reading, story
Story: text wide, right beside it "Words in this text" first, questions under the text. "Click any word for its meaning" line. Pace default 60/80/110/140/160 wpm by level. Reading page: level and topic chips, search title or topic, stories (the serial, in order) apart from texts.

## My work
Tabs Writing, Saved words, Notes, Mistakes ("Practise these": re-asks the mistakes as a set; each shows lesson name, my answer, the right one). Who is who: unit story, conversation and writing pages carry a closed "Who is who" list (`DESK_COURSE.people`).

## Data
- `course.js` lessons: `{id,title,te?,m}` (title English, te target-language title, m minutes); chapter `mins`, `steps`.
- `data/search.js`: `window.DESK_SEARCH = {lessons:[{id,ch,t,te,k:'goal and headings'}], pages:[...]}`, built by tools/desk/build-search.js.
- `data/grammar.js`: `window.DESK_GRAMMAR = {groups:[{title, pages:[{id,title,te,short,level,keywords:[..],blocks:[BLOCK],lessons:[lessonId],see:[pageId]}]}]}`. Verb tense group first. Built by tools/desk/build-grammar.js from each language's phone cards plus authored `tools/desk/src/<lang>/grammar.json`.
- `tools/desk/src/es/titles.json`: `{lessonId:{t:'English title', g?:'goal'}}`; `writing-titles.json`: `{taskId:'title'}`; `people.json`; `dict-extra.json` `[{x,en}]`.

## Core helpers (main session writes core.js, home.js, search.js, desk.css, index.html files; everyone may rely on these)
- `Desk.levelName('A1')` → "A1 beginner"; `Desk.unitName(c)` → "Unit 6" (optional units "Extra unit 2").
- `Desk.mins(part, item)` → minutes for a loaded item; `Desk.lessonTitle(l)` node: English title with the target title small.
- `Desk.stepHeader(host, c, part, item)` draws "Unit 6 · Lesson 2 of 10 · about 15 min" with previous / next links and the h1 (title English, target small). Use it at the top of every part page instead of your own tag and h1.
- `Desk.footer(c, part, id, opts)` as now plus `opts.check()` → `{left:number, what:'exercises', panel?:node}`: when left > 0 it asks "3 exercises are not answered. Go on anyway?"; going on marks the step half done (`Desk.half(c,part,id)`), otherwise `Desk.done`. `opts.summary()` → node shown before moving on.
- `Desk.sayBtn(x)` now nearly always returns a button (recorded clip, phone recording, browser voice); null only when no voice exists. `Desk.say(x)` follows the same chain. `Desk.hasAudio(x)` stays recorded desk clips only.
- `Desk.dock.card(entry)` shows a look-up result card in the right pane; `Desk.dock.show(word)` looks a word up and shows its cards. `Desk.dock.rules`, `Desk.dock.ref` unchanged.
- `Desk.setting(name)`; settings gain `vosotros` (false), `read`.
- CSS: `.btn`, `.opt[aria-pressed=true]` is neutral blue now, `.cards`, `.steps`, `.tabsbar button[aria-selected]`, `.chipsbar .chip2`, `.tick`, `.halftick`, `.words2` (two column word list), `.panel` (bordered box), `.kicker`. Ask for more in your report.
