# Desk themes: building the finals into the desks (5 Dec 2026)

Six rounds of drafts are done (THEMES-BRIEF*.md, themes/LESSONS.md, themes/research-<lang>.md). Matthew chose a final for every desk and said "send it": build them into the real desks so they ship.

T = /private/tmp/claude-501/-Users-Matthew-Fluidez/b980b529-e332-45eb-8c97-4ed250b26357/scratchpad/themes

| Desk | Final | Gallery (read its NOTES.md first) |
|---|---|---|
| ar Ṭalāqa | A, The Riad and Its Travels, as is | T/r5/ar (proposal A only) |
| es Fluidez | Verbena, 50 pieces, the picking table places6.js | T/r6/es (links round-five and round-four files) |
| fr Couramment | République with the **blue** rail (not the white-rail variant) | T/r6/fr |
| ru Svobodno | the towel on the gilt spine, with the printed headpiece on Reading | T/r6/ru (proposal 1, not the gilt variant) |
| ga Líofa | Ór na Bóinne: light as round five's proposal 3, dark = tuning 2 "Brass at rest" | T/r6/ga (palette in its NOTES) and T/r5/ga |
| nl Vlot | 1 Compositie, plus proposal 2's quay of gables with the moored kof, which Matthew loved: it goes along the foot of Grammar (its caption ties it to 't kofschip), and the polder band moves to the foot of the Lessons page, redrawn so it sits in Compositie's black rules and colours | T/r6/nl |

## One engine, in desk/core
`desk/core/look.js` and `desk/core/look.css`, loaded by every desk. Each desk gives only data and its own CSS:
- `desk/<lang>/look.js` calls `Desk.look.set({ pieces, units, stories, texts, parts, bands })`.
  - `pieces`: id to `{ title, caption, place, svg }`. Titles and captions are English, short, no dashes, facts checked (below). SVG is inline, decorative (`aria-hidden`), with no script, no external links and no text that a learner must read.
  - `units` (chapter id to piece id), `stories` (story item id), `texts` (text item id, and library chapters): hand-set so each fits its content, as the galleries did. Neighbouring units do not share a piece where the desk has enough.
  - `parts`: fixed pieces for Grammar, Verbs, Reading, Extra practice, My work, Lessons, Settings, Home's fallback.
  - `bands`: the foot bands, rail features and headpieces named in the gallery.
- The engine picks the piece for the page being shown (a story or text shows its own, any other page of a unit shows the unit's, Home shows the unit that is waiting, the parts show their fixed piece), sets `data-part`, `data-unit` and `data-piece` on body for the CSS, and puts the captioned piece where the desk's CSS and config say: Home's big spot or shaped header, beside "In this lesson", the corner of Reading, the foot of Grammar, the tall rail feature. Placement slots are the same for all desks; a desk turns each on or off and styles it.
- It must be robust: screens render after chapters load, the router clears the page, narrow windows (820 px and less) shrink or drop the art, print drops it, reduced motion has no animation, Arabic pages are right to left.

## What binds (from the briefs)
- Lesson text, answer boxes and feedback sit on calm plain paper. No text over art or busy pattern.
- WCAG AA for every text and control edge in light and dark; right and wrong clearly green and red.
- Fonts: OFL, bundled in `desk/<lang>/fonts/` (woff2, subset where it is large). No requests to any other host. Art is bundled (inline SVG or files in `desk/<lang>/look/`); the site is near GitHub Pages' 1 GB limit, so keep each desk's new files small (aim under 400 KB, say if more).
- Captions: every fact in a title or caption is checked against a reliable source (museum, UNESCO, encyclopedia, the work itself). Keep the URL beside each piece in `look.js` as a comment. Where a fact cannot be confirmed, say less rather than guess. No dashes in learner text.
- Arabic never slanted; Russian stress marks and Irish fadas render; Arabic transliteration keeps its macrons.
- No flags or national emblems (except the Republic motifs Matthew asked for in French), no religious text, nothing by artists still in copyright.

## Checks
- `node tools/test-desk-look.js` (new): every unit, story, text and part of every desk has a piece that exists; every piece has a title and caption without dashes; SVGs are clean.
- `node tools/test-desk-core.js` and the desk's own tests still pass; `node tools/desk/gate.js <lang>` passes.
- Through the panel driver (scratchpad panel/drive.mjs; browsers only through its queue): Home, a unit page, a lesson with a miss, Reading (a story and a text), Grammar, Verbs, Extra practice, My work and Settings, light and dark, at 1440 and at 1180 wide, and one at 800. Compare with the gallery's shots: it should look like the chosen final. Contrast checked on those pages. No console errors.

## Rules for agents
Work in the repo only on the files your task names; scratch files in your own folder under T/build/<task>/. Scripts with the Write tool, no heredocs, no rm, no storage clearing. Never commit, push or stash. Builds and browsers only through the locks and queue (`/tmp/fluidez-build.lock`, the panel driver). The laptop has 8 GB. If a command is refused, do not retry it another way; note it and go on.
