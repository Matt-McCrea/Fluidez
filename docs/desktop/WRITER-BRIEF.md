# Chapter writer brief
You write a run of chapters of one A1 desktop course. Read: docs/desktop/SPEC.md (the whole "Course and chapter data" and "Authored chapter sources" sections; shape is exact), then `tools/desk/src/<lang>/outline.json` (all of it: setting, cast, style, every chapter, so you know what is taught before and after yours).

Write one file per chapter: `tools/desk/src/<lang>/ch01.json` etc. Write each file in a small node or python script if that keeps quoting safe, then delete the script. Then run `nice -n 15 node tools/desk/gate.js <lang>` (if the tool does not exist yet, at least parse the JSON and check counts yourself) and fix every error in your chapters.

Quality bar, in this order:
1. **Correct, natural language.** Every sentence is one a careful native speaker would write. If unsure, use a construction you are sure of. Never bend a sentence to fit a word limit. Every `en` is the exact meaning of its sentence.
2. **Teaching an English speaker who knows nothing.** The intro says what they will be able to do and how the thing works, plainly. Blocks explain one point at a time, each with a table or examples, then the trap. No jargon without saying what it means. No filler, no "you can't go wrong", no "in this lesson we will".
3. **Self-contained.** Only what has been taught, the chapter's words, or glossed words.
4. **Sets with one right answer.** Type items accept every natural equivalent in `alts` (pronoun kept or dropped, contractions, word order). Choose options are the same length and type, all plausible, the answer not always in the same place (spread evenly), and never answerable from names, numbers or cognates. A gap has exactly one fitting answer or lists them all. `why` gives the reason.
5. **Story people want to read on.** Scenes, dialogue, a hook at the end. Dialogue lines carry `s`. Questions test understanding, not matching words.
6. Writing checks must be passed by the model answer. Scene `accept` lists hold 3 natural replies each.
No em dash, en dash or spaced hyphen anywhere. Do not commit. Stay in your own chapter files. Reply in under 80 words.
