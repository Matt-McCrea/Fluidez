# Outline brief, A2 to B2 (French, Dutch, Russian, Arabic; Dec 2026)

One agent writes one band's outline for one language. The Irish outlines are the model: read docs/irish/OUTLINE-BRIEF.md and tools/desk/src/ga/outline-b1.json (shape, depth, how precise `teaches` is).

Read: docs/<dir>/PLAN.md (the decisions; the unit list and order are fixed, titles may be improved but stay plain English that says what you learn), docs/<dir>/research-levels.md (your band's sections and the closing checklist), docs/desktop/VOICE-GUIDE.md, docs/desktop/SPEC.md, `tools/desk/src/<code>/outline.json` (cast, setting, style, `later`, the shape of a chapter entry), any outline of an earlier band already written (`outline-a2.json`, `outline-b1.json`), and the gate sizes SZ in tools/desk/gate.js.

Write `tools/desk/src/<code>/outline-<band>.json` with the Write tool:
`{serial, cast:[additions, each with sex f or m], style:[additions to the A1 style rules for this band], chapters:[{id, n, title, goal, canDo:[4 or 5], exam:[topics and tasks of the band's exam covered], lessons:[3 (4 where the plan says) of {id, title, teaches: 'every form, rule and exception the lesson must contain, precise enough that the writer needs no other grammar book, with examples in the language', words:['18 or so: word (gender or aspect or root, as the language needs) = English'], phrases:[set phrases, verb + preposition or case government], traps:'real mistakes of English speakers, wrong then right'}], backAgain:'the old points this unit re-drills', story:'6 to 8 sentence synopsis of this instalment', texts:[{type, topic, what it recycles}], hear:{kind, topic, trick}, dictation, translate, back, scene:'situation, register, turns', talk:'topic and 6 prompts in English', writing:[tasks with text type and words], recycle}]}`.
Lesson ids `a2-05-l2`; other ids `-s1 -t1 -t2 -h1 -d1 -tr1 -b1 -sc1 -k1 -w1 -w2` (B2 adds `-h2`).

Quality:
- Dependency order respected word by word: nothing used before it is taught, except as a glossed chunk.
- Every example form checked in the local data the plan's Checking section names (verb tables in desk/<code>/lang.js and the phone app's data/verbs.js, Wiktionary extracts in tools/<code>/vendor); leave out what you cannot confirm.
- Words: active words come from the plan's word sources first (exam lists, frequency), then frequency. Check against outline.json and the earlier bands' outlines so no active word is introduced twice.
- Nothing shaped like English. Russian with stress marks and ё; Arabic fully vowelled in the outline.
- The story: a real plot with scenes, people who change, a hook each time, warm and adult, never a vehicle for grammar only. Real places named only where the plan says; facts about the real world only if certain.
- No dashes, no time estimates. JSON must parse (`node -e "JSON.parse(require('fs').readFileSync(f))"`).
Own scratch folder only. No subagents, no commits, no other files. Report in under 150 words: anything you were unsure of, and any change you made to the plan's unit list (there should be none without a strong reason).
