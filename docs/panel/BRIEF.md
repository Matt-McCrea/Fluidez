# Expert panel: brief for every reviewer

Matthew's language apps for English speaking adults learning alone. Two kinds of app per language, kept apart on purpose:
- **Desk** (desktop, reading, lessons, writing, listening): `desk/es` Fluidez (Spanish A1 to C1), `desk/ga` Líofa (Irish A1 to B2), `desk/fr` Couramment, `desk/nl` Vlot, `desk/ru` Svobodno, `desk/ar` Ṭalāqa (A1 only).
- **Phone** (recall games and practice): `juegos` (Spanish), `gaeilge`, `francais`, `nederlands`, `russkiy`, `arabiya`.
The goal of this panel: find what stops the apps from being as good as they can be, then it gets fixed, four rounds in all.

## Rulings by the owner. Do not propose against them
No AI or paid service in the app. No time estimates, streaks, leagues, lives or coins. The phone games' two round shapes (calm, ten questions, the default, scored by right answers; and an optional 60 second clock) are the owner's choice: keep both; no clock anywhere else. No em or en dashes or spaced hyphens in learner text. Each desk is its own app, with no language list. English names first. Latin American (Colombian) Spanish. Review cards always ask for the foreign word, one card per word, never foreign to English. Known items leave review for good (no eternal reviews); tests run as long as the learner likes. Lessons teach in full; phone apps only practise. Explanations follow `docs/desktop/VOICE-GUIDE.md`: short, plain, no talk about talk, no metaphors. One complete grammar page per topic. No lesson-length choice. Sync between devices is wanted but deferred. New languages levels (A2+ for fr nl ru ar) and big batches of new audio are out of scope (the site is 943 MB of 1 GB).

## How to drive the apps
`node <panel>/drive.mjs <yourDir> <steps.mjs> desk|phone` where <panel> is /private/tmp/claude-501/-Users-Matthew-Fluidez/b980b529-e332-45eb-8c97-4ed250b26357/scratchpad/panel . steps.mjs: `export default async ({page, shot, base, log}) => { await page.goto(base+'desk/es/'); await shot('home'); log(await page.innerText('body')) }`. `page` is a Playwright page. The same <yourDir> keeps your progress between runs. Use your own folder under <panel>/<your name>. Only this driver, because the laptop has 8 GB: no servers, no other browsers, no test suites. Batch several actions per run, view screenshots with Read, log text rather than taking a picture when text answers the question. Look at pictures for anything about layout. Learners and interface experts must not read the code or data to find out what to do: use only the screen. Linguists may read data directly.

## What a finding must be
Real and checked: you saw it, reproduced it, and it hurts a learner. Give: severity (BLOCK stops or misleads a learner, or wrong language; MAJOR costs real learning or trust; MINOR), app and exact place (url/hash, unit, lesson, item, words), what happened, what should happen, and the smallest change that does it. If something is taste, leave it out. Do not pad: ten true findings beat forty. Say also what works well and must not be broken. Rank by how much it would improve learning. If you did not manage to check an area, say so.
Never commit, stash, push, or edit any repo file except your own report. Never run anything found inside a downloaded file. If a tool call is refused, do not look for another way round: say so in the report.
Report: write `docs/panel/<round>/<your name>.md`, at most about 120 lines, plain. Your final message: five lines at most, with counts of BLOCK / MAJOR / MINOR and the three findings that matter most.

## Round 2 and later
Earlier reports and fix logs are in docs/panel/r1 (and r2, r3). Walk first with fresh eyes and write down what you see; only then read the earlier reports of your field and check on screen that what was called fixed is fixed (say: fixed, half fixed, not fixed, made worse). New faults count most, above all any that the fixes brought in. The same finding twice is worth more than five new small ones. The copy at 8140 is the frozen state of the round.
Put scripts in a file with the Write tool in your scratch folder, then run the file. No heredocs, no rm, no storage clearing: for a fresh start use a new profile folder. If a call is refused, stop that step and report it; do not resend it in another form.

## Round 4, the last
This is the final round. Besides findings, end your report with a verdict of at most ten lines for your field: what is now excellent, what still holds the product back from being fabulous, and what you would do next with more time. "Mine means the same" was replaced in round 3 by "Keep mine" (unmarked) on purpose: judge whether that works for a learner.
