# B1 questions in Irish brief (Dec 2026)

From B1 unit 10 on, the comprehension questions move into Irish, as in the TEG exams, with the English kept behind a button. You change only questions; nothing else in the units.

Read first: docs/irish/PLAN.md (language decisions), docs/desktop/VOICE-GUIDE.md, docs/irish/VERIFY.md, and points 1 and 4 of docs/irish/WRITER-BRIEF.md for what good Irish and good distractors mean here. Then read each of your unit files whole, so you know what the learner has been taught by then.

## In each of your units
Every question of `story`, `texts` and `hear`:
- `q` becomes Irish: plain, shorter and easier than the text it asks about, using question forms taught by B1 (Cad, Cé, Cén fáth, Cá, Conas, Cathain, Cé mhéad, An ...?, Cén t-alt ...?). Keep its meaning, so the keyed answer stays right.
- `en` holds the old English question, made exact for the new Irish if needed.
- For choose questions: `options` become Irish, in the same order (the answer index must not change), and `optionsEn` holds the English in that order. Options stay about the same length as each other; a distractor must stay wrong in Irish.
- Typed questions (with `accept`): `q` in Irish, `en` the English; `accept` already Irish: leave it.
- True or false items: options "Fíor" and "Bréagach", optionsEn "True" and "False".

## Checks
Edit with the Edit tool or small exact-replacement scripts; JSON with 1-space indent, keep it. Then `nice -n 15 node tools/desk/gate.js ga` (no errors in your chapters) and `nice -n 15 node tools/ga/verify.js --look <your files>` (every ERROR fixed or a real false alarm). Reread the new Irish once as a native reader and once as the learner.
Own scratch folder only. No subagents, commits, stash, push, other files. Report in under 80 words: anything you were unsure of, exact place.
