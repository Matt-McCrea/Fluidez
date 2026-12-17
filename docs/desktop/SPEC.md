# Desk: the build contract

Read this whole file before touching `desk/`. It is the single contract for the desktop shell, the chapter data and the phone link. Plan and reasons: `PLAN.md`.

House rules: plain ES5-style browser JS (no build step, no frameworks, no network calls except same-origin data and audio). Learner-facing text never contains an em dash, en dash or spaced hyphen. No AI in the app. Copy is plain and human. English interface in every language app. Use the phone-app memory of "no eternal reviews": nothing asks the same thing for ever. Spanish is Latin American (Colombia). Never `git stash`, never commit (the main session commits). Machine has 8 GB: prefix node with `nice -n 15`, no full test suites, one headless browser at a time and close it.

## Files
```
desk/core/core.js      window.Desk: util, store, router, loader, audio, sets registry   (main session owns)
desk/core/desk.css     all layout and components, themed by CSS variables               (main session owns)
desk/core/home.js      course page, chapter page, settings
desk/core/lesson.js    lesson page and exercise sets (Desk.sets renderers), chapter test
desk/core/pages.js     story, texts, listening (hear), dictation (listen), translation, scenes, speaking (talk), writing, My work
desk/core/dock.js      right pane: look-up, rules, notes; notebook screen; grammar index screen
desk/<lang>/index.html loads core + lang.js + data/course.js; chapters load on demand
desk/<lang>/lang.js    Desk.lang adapter for that language
desk/<lang>/data/course.js, data/ch/<id>.js, data/audio.js
desk/<lang>/audio/*.bin
tools/desk/            builders, gate, tests;  tools/desk/src/<lang>/ch01.json ... authored sources (not es)
shared/hoy.js          the phone "Today" round, used by all six practice apps
```
Langs: es fr nl ru ar ga. Practice apps: juegos francais nederlands russkiy arabiya gaeilge.

## Course and chapter data
`data/course.js`: `window.DESK_COURSE = {lang, name, chapters:[{id:'b1-04', band:'B1', n:4, title, goal, canDo:[..], lessons:[{id,title}], counts:{story,texts,dictation,translate,back,scenes,writing,test, hear?, talk?}, steps:[[part,id,title,te]]}]}`. Steps run lesson, story, texts, hear, listen, translate, scene, talk, write, test. n restarts in each band.

`data/ch/<id>.js`: one call `Desk.chapter({...})`:
```
{ id, band, n, title, goal, canDo:[..],
  lessons:[ LESSON ],
  story:[ TEXT ], texts:[ TEXT ],
  hear?:[ TEXT + {kind?, once?:true, twice?:true, speakersNote?} ],   // listening; optional in any chapter
  dictation:[ {id, title, lines:[SENT]} ],
  translate:[ {id, title, intro?, lines:[{en, x, alts?:[..], tr?}]} ],   // a coherent paragraph, 4 to 8 sentences
  back:[ {id, title, sents:[SENT]} ],                                      // there and back, 40 to 120 words of target text
  scenes:[ {id, title, brief, turns:[{npc, npcEn, intent, accept:[..], require?:[CHECK], tr?}]} ],
  talk?:[ {id, title, brief, prompts:[PROMPT]} ],                              // speaking; optional in any chapter
  writing:[ {id, title?, prompt, minWords, maxWords?, plan?:[..], checks:[CHECK], model, essay?:true} ],
  test:[ ITEM with kind ] }                                                // 15 to 25 items
```
SENT = `{x:'target sentence', en?, s?:'speaker name', tr?:'transliteration'}`
TEXT = `{id, title, band, paras:[[SENT,..],..], gloss:[{x,en}], questions:[{q, options:[..], answer:index} | {q, accept:[..]}], recap?}`
A story TEXT may have `recap` (English, shown above it as The story so far) and `cast:[[name, who]]`. A chapter may have `paper:{title, note, parts:[[label, what, part, id]]}`, listed on its unit page.
PROMPT = `{x, en, hints?:['target phrase',..], model:[SENT], model2?:[SENT], role?:'ask'|'answer', s?, tr?}`. An answer prompt (the usual one) is a question `x` in the target language, spoken by `s` (a speaker name, for the voice), with its English `en`. With `role:'ask'` there is no `x`: `en` is an English instruction ("Ask Nora where she is from.") and the model is the question to ask. A role card with both sides mixes the two.
A hear piece is heard whole with no text on the page (play, slow, or from any line by its number), questions are `{q, options, answer}` (also for True / False / Not said, which keep their order) or `{q, accept:[..]}` typed, wrong ones are tried once more, then "Show what was said" opens the transcript with English on demand, and settles what is still open. `kind` is news, report, talk, interview, conversation, discussion, message, messages or paper. `once`: the first listening plays whole, without slow, lines or replay; after the first Check (or Show what was said) everything opens. `twice` (Greek, from B1 unit 10, as the exam) is the same with exactly two whole plays: the page says "You can hear this twice", the second play is offered after the first, then nothing until the first Check; `once` and `twice` never together. `speakersNote` is one English phrase on who speaks. `gloss` appears with the transcript. Without any recording the page says so and the text can be read instead.
Authored chapters: A2, B1 and B2 have exactly 1 hear (words A2 80 to 240, B1 150 to 380, B2 220 to 560; 5 to 10 questions) and 1 talk (5 to 8 prompts); A1 may have one of each (hear 60 to 160 words). Recordings a learner makes on a talk page stay in memory on that page, are never stored or sent, and everything works without a microphone.
Part names: hear is Listening, talk is Speaking. A unit that has hear shows its dictation as Dictation; without hear it stays Listening (`Desk.partName(part, ch)`).
CHECK = `{label, type, ...}`. Language-neutral types every adapter must support through `Desk.check`: minWords {n}, maxWords {n}, minSentences {n}, contains {any:[..]} , containsAll {all:[..]}, question, regex {pattern, flags}. Spanish also passes its CHECKER constraint objects through untouched.

LESSON = `{id, title, canDo, intro, words:[{x,en,tr?}], blocks:[BLOCK], rules:['short rule for the side pane'], sets:[SET]}`
BLOCK types: `{t:'h',text}`, `{t:'p',html}`, `{t:'table',head:[..],rows:[[..]],targetCols?:[0]}`, `{t:'ex',items:[{x,en,tr?}]}`, `{t:'note',html}`, `{t:'tabs',tabs:[{label, blocks:[BLOCK]}]}`, `{t:'model',title,html}`, `{t:'list',items:[html]}`. html may use i b em strong br u span.ok only.
SET = `{kind, title, help?, items:[ITEM]}`. Kinds and items:
- `choose` `{q, x?, en?, options, answer, why?}`
- `type`   `{en, x, alts?, why?, tr?}` English shown, target typed
- `gap`    `{q with ___, x: answer, alts?, en?, why?}`
- `order`  `{en, x, chips?}` put words in order (chips default to x split on spaces)
- `match`  `{x,en}` pairs, 4 to 8 items, one board
- `personal` `{prompt, checks, model}`
- `fix`    `{bad, x, alts?, en?, why?}` a sentence (or short line) with one or more mistakes, already in the field, to be put right. Unchanged is not a try ("Nothing changed yet."). When the grader itself would accept `bad` (only an accent or a capital is wrong), the correction must be exact. Stays on the desk: the phone packs leave it out.
Test items are the same with `kind` on the item. `why` says the reason in one plain English line.

## window.Desk (core.js)
- `Desk.el(tag, cls, text)`, `Desk.html(tag, cls, html)`, `Desk.btn(label, cls, fn)`, `Desk.clear(node)`, `Desk.esc(s)`
- `Desk.screen(name, fn)`: register a screen; `fn(host, args)` renders. Routes: `#/` home, `#/ch/<id>` chapter, `#/ch/<id>/<part>/<itemId?>` with part lesson|story|texts|hear|listen|translate|scene|talk|write|test rendered by screens `part:lesson`, `part:story` etc. with `args {ch, item, id}`; `#/library`, `#/write`, `#/grammar/<lessonId?>`, `#/notes`, `#/settings`.
- `Desk.go(hash)`, `Desk.loadChapter(id)` -> Promise(chapter), `Desk.course()`
- Store: `Desk.get(key, def)`, `Desk.set(key, val)`, keys live under `desk.<lang>.`; `Desk.update(key, def, fn)`.
  Keys: `prog` {done:{'<ch>/<part>/<id>':ts}, last:hash, lastLesson:{ch,lesson,band,n,i}}, `ans` {setKey:[..]}, `notes` [{id,ts,ref,text}], `words` [{x,en,ts,ref}], `errs` [{ts,ref,q,x,given,rule}], `writing` [{id,task,ch,versions:[{ts,text}],again:ts|null,done}], `back` [{id,ch,en,ts,due,tries:[..],done}], `set` settings.
- `Desk.done(ch, part, id)`, `Desk.isDone(ch, part, id)`, `Desk.partStatus(ch)`. Finishing a lesson sets prog.lastLesson and writes it to `localStorage['desk.<lang>.prog']`, which the phone app on the same browser reads.
- `Desk.error({ref,q,x,given,rule})` adds to errs (cap 400).
- `Desk.dock.show(query)`, `Desk.dock.rules(list)`; `Desk.dock.ref(refString)` sets the notes context.
- `Desk.say(sent)` plays a SENT if there is a clip, returns a Promise; `Desk.hasAudio(x)`; `Desk.playAll(sents, onIndex)` -> {stop}; `Desk.stopAudio()`. Clip key = `Desk.hash(x)` (FNV-1a 32 bit over UTF-8 bytes, 8 hex). Clips load per chapter: `Desk.audio({<hash>:[bundle,off,len],...}, ['file.bin',..])` registered by data/audio/<ch>.js, loaded together with the chapter when `DESK_COURSE.audio` lists it.
- `Desk.target(x, opts)` returns a span of target-language text with lang/dir set and each word tappable (opens the dock look-up). Use it for all target text a learner reads. `opts.plain` skips tapping.
- `Desk.input(opts)` returns a target-language text input or textarea (`opts.area`, `opts.rows`) with accent support built in.
- `Desk.grade(given, {x, alts})` -> `{ok, near, note}`: calls Desk.lang.grade.
- `Desk.diff(given, x)` -> html showing word by word differences, `<ins>` missing, `<del>` extra.
- `Desk.setView(ch, set, setKey, onDone)` -> node (lesson.js): renders any SET, answers persisted under setKey. `Desk.setInst(ch, set, setKey, opts)` -> {node, tally, ...} for pages that build on a set (part hear uses it).
  Keys in `ans`: hear answers `<ch>/hear/<id>` and `hr/<ch>/hear/<id>` {open}; talk `tk/<ch>/talk/<id>` {said, order}.

## Desk.lang (lang.js in each language)
`{code, name, dir:'ltr'|'rtl', bcp:'fr-FR', practice:{url:'../../francais/', name:'Couramment'}, accents:['é',..], fold(s), grade(given,{x,alts}) , words(text)->[{w,start,end}], lookup(q)->[{x, en, info, table?:{head,rows}}] (max 12, may return a Promise), proof?(text)->[{start,end,msg}] or a Promise, proofNote? (what it looks at, said when nothing is flagged), levels? {A1:text}, base?(word) (a word without its mutation, for gap hints), check?(check,text)->{pass,detail}, voices?:{name:'f'|'m'}, strip?(x)}`
`practice.url` opens the phone app. An adapter may lazily load that practice app's data (`../../francais/data/words.js`) for look-up.
Near = right but for accents: shown as right with the accent pointed out, unless the language says the accent makes another form.

## Interaction rules
- Sets are worked as a whole: all items visible, Tab moves between blanks, one **Check** marks the whole set in place, wrong lines can be retried once, then **Show answers**. Answers persist, nothing is lost on leaving. A set is done when every item is right or shown.
- Enter moves to the next blank; Cmd/Ctrl+Enter checks; Cmd/Ctrl+K focuses look-up anywhere; Esc leaves a field.
- No timers, streaks, scores out of ten, confetti or session lengths.
- Wrong answers go to `Desk.error` with the rule or why.
- Accessibility: real buttons and labels, visible focus, aria-live on feedback.

## Authored chapter sources (fr nl ru ar ga)
`tools/desk/src/<lang>/ch01.json` in exactly the chapter shape above (ids `a1-01`...). Gate: `node tools/desk/gate.js <lang>`; build: `node tools/desk/build.js <lang>` writes course.js and data/ch. A1 course = 12 chapters. Each chapter: 3 lessons (one may be pronunciation, script or culture-free usage), 1 story instalment (continuing serial, 120 to 260 words growing through the course), 2 texts (60 to 160 words), 1 dictation (8 to 12 sentences, 3 to 9 words), 1 translate paragraph (5 to 7 lines), 1 back (40 to 90 words), 1 scene (5 turns), 2 writing tasks, 18 test items.
Each lesson: intro 40 to 90 words that explains to an English speaker with no knowledge of the language what they will be able to say and how it works; 8 to 14 words; blocks of 250 to 450 words in all with at least one table and one `ex` block; 3 to 4 sets with 6 to 10 items each, at least one `type` and one `gap` or `order`. Every sentence uses only what has been taught, what is in `words`, or is glossed. All SENT in story, texts and dictation carry `en`. ar and ru carry `tr`; ar is fully vowelled; ru is stress marked (U+0301).

## Phone link
`<app>/data/packs.js`: `window.PRACTICE_PACKS = {lang, chapters:[{id,band,n,title,lessons:[{id,title,items:[PITEM]}]}]}`; PITEM = `{k:'type'|'choose'|'gap', q, x?, a, alts?, o?:[..], w?, t?:[verb,tense]}`; 8 to 20 per lesson, type answers at most 6 words. Built by `tools/desk/build-packs.js` from chapter data. `shared/hoy.js` is self-contained: `Hoy.init({ns:'fluidez.', lang:'es', check(given,{x,alts}), host..})`. A lesson's pack comes back on day 0, 1, 3 and 8 and then never; an item typed right twice on different days is finished. Position: read from `localStorage['desk.<lang>.prog'].lastLesson` when present, else set by hand by band, chapter and lesson or by typing the code shown on the desk: `B1 4.3`.

## Rooms and lists
`Desk.rooms = [{id, title, blurb, kw:[search words], pages:[grammar page ids], render}]`: `kw` is for the top search, `pages` links the room and the grammar pages both ways. `Desk.courseRooms()` adds All the listening and All the speaking from the course steps. Irish proofreader: `desk/ga/proof.js`, test `node tools/ga/test-proof.js` (no alarms on the course's own Irish, every planted mistake caught).
