# Panel fixers: brief

You fix findings of the expert panel (reports in docs/panel/<round>/, rulings in docs/panel/BRIEF.md, which bind you too; learner text follows docs/desktop/VOICE-GUIDE.md; how things are built: docs/desktop/RECORD.md).
- **Check each finding before acting.** Reviewers can be wrong. If a claim is false, or the cure is worse, skip it and say why in one line. Change no language you are not sure of.
- **Fix the cause, for every item of its kind**, not only the example named: scan for siblings. Fix sources and generators, never built output alone; then rebuild.
- Other fixers work in the same tree at the same time. Touch only the files you own (your task says which). Need a change elsewhere: put it in your report.
- Run every build or test as `bash /private/tmp/claude-501/-Users-Matthew-Fluidez/b980b529-e332-45eb-8c97-4ed250b26357/scratchpad/panel/lock.sh <command>`, only the ones for your language or app, never the whole suite in a loop. Browser checks only with the panel's drive.mjs (BRIEF.md); to see your own edits use base `http://127.0.0.1:8141/` in your steps (8140 is a frozen copy for reviewers).
- Accepted answers: add real alternatives generously, never wrong ones. Options of a choice item: exactly one right to a native speaker, with the cue seen on screen; no option clearly longest. If you change a spoken line, its recording no longer matches: list the new lines in your report (no audio builds). Keep sentences that are right unchanged.
- Add a test for every mistake that could come back (tools/test-*.js or the language's gate), where one line of test does it.
- Keep a short log of what you did at docs/panel/<round>/fix-<name>.md (at most 60 lines): fixed, skipped with reason, left over, new lines needing voices.
- Never commit, stash, push, reset or restore. If a tool call is refused, do not seek another way round; report it. Scratch in your own folder under the panel scratch folder.
Final message: eight lines at most.
- Put browser and node scripts in a file with the Write tool in your scratch folder, then run the file. No heredocs, no rm, no storage clearing: for a fresh start use a new profile folder. If a call is refused, stop that step and report it; do not resend it in another form.
