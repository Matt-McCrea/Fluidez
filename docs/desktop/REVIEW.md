# Review copy: a desk you can highlight

For Matthew's read-through. The same desk, served locally, with a highlighter on top. Marks are kept on disk with enough position data to find the source text later, then analysed to learn what "bad" looks like. Works for any desk language (`desk/<lang>/`), Spanish first. Nothing here reaches the live site's behaviour: the app files are never edited; the server injects two tags.

## Files (all in tools/review/)
- `serve.js`: node, no packages. Binds 127.0.0.1 port 8130. Static server for the repo root (Range support for audio, sane mime types, no path escape, no caching). For `desk/<lang>/index.html` (or `desk/<lang>/`) it injects `<link>`/`<script defer>` for `/tools/review/review.css` and `review.js` before `</head>`, and removes the service worker registration. `/` redirects to `/desk/es/`. `GET /__review/<lang>` returns the saved JSON; `PUT /__review/<lang>` saves it: check Host is 127.0.0.1/localhost:8130 and Origin same, lang is one of es fr nl ru ar ga, max 20 MB, valid JSON; write to `review/<lang>/marks.json` by temp file and rename; keep one copy a day `marks-YYYY-MM-DD.json`; refuse (409) a body whose `rev` is not saved rev + 1 so two tabs cannot overwrite each other (the client then reloads the saved set, merges by mark id with newest `edited` winning, deletions kept as tombstones, and saves again). If port 8130 already answers, print "already running" and just open the page. Opens the default browser unless `--no-open`.
- `Review Spanish.command`: executable, double click in Finder: cd to the repo, finds node (/opt/homebrew/bin, /usr/local/bin), runs serve.js.
- `review.css`, `review.js`: ES5 style vanilla like desk/core, one IIFE. All its own nodes live in one `<div id="rv">` on body and are excluded from anchoring. All class names prefixed `rv-`.
- `report.js <lang>`: prints the analysis file (below).
- `/review/` goes in .gitignore.

## Types of mark (id, label, key, what it means)
1 `voice` "Sounds wrong": the content is right, the way it is said is not. A word, a sentence or a whole section.
2 `cut` "Needn't be said": take it out.
3 `place` "Wrong here": does not fit the page: talks about what the reader cannot see, says what they can already see, wrong moment or order.
4 `unclear` "Confusing": I did not follow it.
5 `wrong` "Mistake": wrong fact, unnatural Spanish, bad translation, wrong answer.
6 `missing` "Needs more": something should be here and is not.
7 `good` "Good": keep it like this, do more of it.
Seven clearly different soft colours, dark enough text on top, also distinguishable by underline style.
Each mark also has optional `why` chips (several allowed; for voice: Stiff, Too chirpy, Lecturing, Wordy, Vague, Repeats itself, Says "you" wrongly, Sounds like AI; for cut: Obvious, Already said, Filler, Not my problem yet; for place: Not visible here, I can already see it, Too early, Too late, Belongs elsewhere; the rest none), an optional note, and for voice/unclear/wrong an optional "How I would say it" box. Marking must take one key or one click; everything else is optional and never blocks.

## Ways to mark
1. Select text anywhere in #app: a small palette appears by the selection with the seven types. Key 1 to 7 does the same (only when a selection exists and focus is not in a field). After marking, the palette turns into the small editor (chips, note, how I would say it, Delete, Done); Esc or clicking elsewhere closes it and keeps everything typed (save as you type).
2. Whole block: hovering a paragraph, note, list, list item, table, example list, conversation, exercise line, text, heading or button area shows a small handle at its left edge; clicking it selects the block and opens the palette. On a heading the handle takes the whole section: the heading up to the next heading of the same or higher level.
3. Option click on anything (also buttons, menu entries, labels, tabs): that element. Option click must not trigger the app.
4. Whole page: a "This page" button in the bar opens the palette for the page as a whole.
5. Pen: clicking a type in the bar holds that pen; every selection is then marked at once, with no palette. Click it again or Esc to put it down.
Clicking inside an existing mark (not on a link, button or field) opens its editor. Cmd/Ctrl+Z right after marking undoes the last mark when focus is not in a field.
A selection must not be broken by app code that re-renders; a plain click on a word must still do the app's own look-up.

## Bar and panel
A slim bar fixed along the bottom (give the body bottom padding so it hides nothing): the seven types with key number and count, "This page", "Show answers here", "Marks (n)", and "Saved" / "Not saved: is the review window still running?". The bar can be folded to a small tab. It must not be covered by or cover the app's accent bar, dock or footer buttons.
"Show answers here": opens what a reader would see only after answering, for review: for each exercise set on the page press its Check button and then Show answers; and open all tab panels one under the other (undo on leaving the page). It affects only this copy's own progress.
The panel (right side drawer): tabs "This page", "All marks" (grouped by page, filter by type, text search, click goes to the page and scrolls to the mark), "Where to read" and "I'm finished".
- Where to read: a ready-made sample so that Matthew does not need to read 600 lessons: computed from window.DESK_COURSE and window.DESK_GRAMMAR: Home, Lessons, one unit page; per level (A1 A2 B1 B2 C1) two lessons spread through the level, of different kinds by id prefix, and one each of story, text, listening, translation, writing, scene and test where they exist; six grammar pages of different groups; My work; Settings. Each shows read / marks count. Text above it: "You don't need to read everything. These pages cover every kind of writing in the app. Read anywhere else you like." Unmarked text on a page that was read counts as fine, so say that too.
- I'm finished: totals, a notes box "Anything in general?", a "I'm finished" button that sets `finished: timestamp` (can be reopened), then says "Saved. Tell Claude you're done." Plus "Download a copy".

## What is stored
`{lang, rev, saved, finished, general, build (DESK_COURSE.v), marks: [...], pages: {...}}`
mark: `{id, type, why[], note, better, made, edited, deleted?, how: 'text'|'block'|'section'|'element'|'page', route (location.hash), pageTitle (h1), unit, unitTitle, part, itemId, itemTitle, level, region: 'page'|'rail'|'dock'|'other', kind (closest: h p note li table th td ex conv q fb why intro button tab title text word other), heading (nearest heading above), quote (human text), raw (text as concatenated text nodes), start (offset in the region's concatenated text), before, after (60 characters raw each side), block (full text of the enclosing block), prevBlock, nextBlock (texts of the neighbouring blocks), extent: 'word'|'phrase'|'sentence'|'sentences'|'block'|'blocks'|'page', path (short css path), tabOpen, answersShown, vw (window width)}`
pages[route]: `{title, opened (times), secs (visible seconds, stop counting after 60 s without any input), blocks (number of text blocks), seen (number that were in view for 2 s or more), words, last}`: the measure of what was read.
Save 400 ms after a change; also keep a copy in localStorage `review.<lang>` and use it if the server is away, pushing it up when it returns.

## Drawing the marks
CSS Custom Highlight API (`CSS.highlights`, one Highlight per type): no DOM changes inside #app. Without it (old browser) outline the block instead. Text is anchored by searching `raw` in the region's concatenated text, choosing the occurrence whose before/after fit best, then nearest `start`. Re-anchor on route change and on DOM changes (MutationObserver on #app, debounced 120 ms, must not loop). Marks in rail or dock are looked for on every page; page marks only on their own route. A mark that cannot be found now (a closed tab, an unanswered exercise) stays in the panel as "not showing at the moment".

## report.js
Reads `review/<lang>/marks.json` and writes `review/<lang>/report.md`: totals by type, why, kind, extent, level, part; pages read with words read (words times seen/blocks) and marks per 1,000 words by part and by level; then every mark in full (type, why, note, better, quote, sentence in its block with the quote marked «», the heading, the page, neighbours) grouped by type; and for each one where its text lives in the source, by searching the desk data files and `tools/desk/src/<lang>` (and the old sources in `data/` for es) for the quote (tags and entities stripped, spaces normalised; try the block if the quote is short); `not found` goes to a list, and if the quote is in desk/core/*.js it says so.

## Rules
Text Matthew sees: plain, short, no em or en dashes, no time estimates. Vanilla JS, no dependencies. Never edit desk/ or any app file. Laptop has 8 GB: one headless browser at a time, close it.

## Rounds
`marks.json` carries `round`. `node tools/review/new-round.js <lang>` files the current marks as `round-N.json` and opens an empty round; a browser still holding an older round drops it on load, and the server refuses saves from an older round (503) until the page is reloaded.
