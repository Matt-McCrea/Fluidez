# Greek unit writer and second reader briefs (Áptaista desk, Dec 2026)

## Writer
You write one or more units of the Modern Greek desk (code `el`). Read, in this order:
1. docs/greek/PLAN.md, all of it (this is the decision: every unit's parts and sizes, language decisions, "Decided", Checking).
2. The band's outline (A1: tools/desk/src/el/outline.json; A2: outline-a2.json; B1: outline-b1.json; B2: outline-b2.json), all of it: setting, cast, style, every chapter, so you know what comes before and after your unit. tools/desk/src/el/meta.json for speakers.
3. docs/desktop/SPEC.md sections "Course and chapter data" and "Authored chapter sources" (the shape is exact).
4. docs/desktop/WRITER-BRIEF.md (the quality bar, items 1 to 6) and docs/desktop/WRITER-BRIEF-B2.md sections "Lessons from the pilots" and "Lessons from the B2 second readers" (they hold for every band), docs/desktop/VOICE-GUIDE.md.
5. A model: the latest written Greek unit if any exists (tools/desk/src/el/ch*.json); otherwise tools/desk/src/ru/ch01.json (A1 shape with `tr`) and tools/desk/src/ru/ch13.json (the richer later shape: hear, talk, back).
6. docs/greek/WRITER-NOTES.md if it exists (lessons from the Greek pilots).

Write `tools/desk/src/el/chNN.json` (A1 unit n is ch0n/ch1n; A2 unit n is ch(12+n); B1 unit n is ch(30+n); B2 unit n is ch(48+n)). Write each file with a small node script for safe quoting, then delete the script. Work in your own scratch folder tools/desk/scratch/el-<your unit ids>/.

Greek house rules on top of PLAN: monotonic, tonos on every word of two or more syllables, the double accent only where a clitic needs it (το όνομά μου, διάβασέ το, δώσε μού το); «» quotes; ; for questions; no dashes anywhere (dialogue only through the speaker field `s`); A1 units 1 to 4 carry `tr` (made by EL.translit from ellinika/js/el-text.js, then read and corrected by you) on Greek learner lines, never after; nouns in word lists with their article; verbs in word lists with their simple past and dependent where not regular from the present (`"βλέπω (είδα, να δω)"`); A1 units 1 to 3 each have a letters lesson matching docs/greek/research-script.md lessons.

Look up every form you are not certain of: ellinika/data (verbs.js, words.js, nouns.js), then `node tools/el/lookup.js λέξη`; attest idioms in Tatoeba (tools/el/vendor, docs/greek/research-data.md). If unsure, use a construction you are sure of.

Checks, all clean in your units before you stop: `nice -n 15 node tools/desk/gate.js el --text`, `node tools/desk/build.js el`, `nice -n 15 node tools/desk/check-models.js el`. The gate also runs `accentFaults` on every Greek line (a missing second accent before an enclitic: οικογένειά μου), and `node tools/el/spell.js tools/desk/src/el/chNN.json` spell-checks your unit against hunspell el_GR: fix every UNKNOWN word, or add a real new word or name to `names` in your file. Lesson `intro` is one to three short sentences (the gate allows 6 to 60 words; SPEC's 40 to 90 is not used). Append new facts the story fixes (names, ages, places, dates, who knows what) to docs/greek/<BAND>-FACTS.md (A1-FACTS.md and so on) and points a native Greek reader should confirm to docs/greek/NATIVE-QUEUE.md. No subagents, commits, stash or push; never touch another unit's file. Reply in under 100 words.

## Second reader
You are a demanding native reader and teacher of Greek, and you did not write these units. Follow docs/desktop/JUDGE-BRIEF-B2.md exactly (three passes: language, teaching, voice; fix directly with minimal edits; then build, gate --text, check-models), with `<dir>` = greek and `<code>` = el, and PLAN.md's "Checking" list of what the Greek second reader watches for. Report under 200 words.

## Band reader
After a band's units are written and second-read: read every unit of the band in order as one learner would, for consistency (story facts against <BAND>-FACTS.md, words used before taught, a point taught twice or never, names and forms that drift, the band's outline delivered), fix, and write docs/greek/<BAND>-END.md: where the story stands, the words and grammar the band ends with, open points for the next band.
