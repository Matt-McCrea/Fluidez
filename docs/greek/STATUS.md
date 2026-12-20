# Greek (Áptaista): decisions and status

Started 16 Dec 2026 at Matthew's request: "the same sort of thing" as the other languages, for Modern Greek, phone app and desk, the alphabet learnt as in Arabic and Russian, Greek specifics for English speakers. Run without stopping; tell him when it is done.

## Decisions (defaults; Matthew can change any)
- **Language:** Standard Modern Greek (Athens), monotonic spelling. Pitched at a complete beginner, desk to B2.
- **Name:** Áptaista, Άπταιστα ("fluently", as in μιλάει άπταιστα ελληνικά).
- **Phone app:** `ellinika/`, modelled on Svobodno (`russkiy/`): speak first strand (phrases in Latin first, script fading in) beside the letters course and the alphabet games; the board opens when every letter is known or the letters test is passed. Storage keys start `aptaista.`; caches `aptaista-<ver>` and `aptaista-audio`. Typing uses the phone's own keyboard in a plain box; the app's letter keys only behind a "Letter keys" toggle.
- **Desk:** `desk/el`, language code `el`, modelled on `desk/ru` (Desk.lite with the phone app's data). A1 to B2.
- **Script rules:** `ellinika/js/el-text.js`, same API as `russkiy/js/ru-text.js`. Greek writes the tonos, so there is no stress fade: every learner line carries its tonos, always. Typed answers: a missing or misplaced tonos is a near miss ("Right, but the accent goes on ...") unless it spells another word (πότε/ποτέ, πού/που, ή/η, γέρος/γερός); a final σ typed for ς is accepted silently; Latin typing is not accepted for answers after the letters are known.
- **Transliteration:** phonetic, for speaking, as in docs/greek/research-script.md section 2 (kaliméra, efkharistó, héri, ya su).
- **Listening:** allowed, neural voices el-GR Athina and Nestoras (with pitch variants for more voices). No AI, no speech recognition; speaking is self-marked and never counts as learnt.
- **Audio hosting:** the site is at the 1 GB Pages limit, so all Greek audio (phone and desk) is served from a new repo `fluidez-audio-el` (GitHub Pages, AAC 20 kbit for the desk, as the other desks).
- **Handwriting font:** Playpen Sans (OFL), Greek subset, `ellinika/fonts/hand.woff2` with its licence.

## Research
- docs/greek/research-data.md: sources (kaikki English and Greek Wiktionary, FrequencyWords, Tatoeba), coverage, faults.
- docs/greek/research-script.md: letters course, transliteration, sign words, look-alikes, keyboard, font, first phrases.
- docs/greek/research-levels.md: the exam and levels; plan docs/greek/PLAN.md (70 units: A1 12, A2 18, B1 18, B2 22).
- docs/greek/research-theme.md: looks (pending).

## Status
- 16 Dec: research data and script done; word data being built (tools/el, docs/greek/data-build.md).
- 16 Dec: word data built and second-read (648 verbs, 4,058 headwords; docs/greek/data-build.md). el-text.js, letters course, alphabet games config, speak packs, hand font done (tools/test-ellinika.js). Cards written (tools/el/src/cards.json, 33). Running: phone shell port, desk code (desk/el), A1 outline, phrases, theme research.
- 16 Dec: LOCAL commit 35927b56 (desk/core/lite.js passes audioBase: live fr and ar desks lost recordings since 0d276442). Push was refused by the permission check; ask Matthew.
- 17 Dec: phone app themed (Akrotiri, docs/app-themes.md), desk shell and look (Iliou Melathron, 54 pieces; rebuild scripts tools/el/look/), desk tools for el (gate sizes, accentFaults enclitic, spell.js, lookup --attest, twice mode, Latin keys only for Greek answers, `none` check). A1 pilots a1-01 and a1-05 written and second-read; WRITER-NOTES.md. Workflow el-a1-units (wf_59e2e144-b36) writes a1-02..04, 06..12 with second readers and the band reader. A2 outline being written. Grammar banks being written.
- 17 Dec: phone conversations (16) and phone audio (7,034 clips, 96 MB) done; audio repo /Users/Matthew/fluidez-audio-el committed locally (a5a0003). Creating the GitHub repo was refused by the permission check: needs Matthew (gh repo create Matt-McCrea/fluidez-audio-el --public, push, Pages from main).
- 17 Dec: A1 and A2 desk complete (local commits 7f5ddf0d, 7e62f16e); outlines for A2, B1, B2 committed (a74d6d26). B1 pilot done; workflow el-b1-units (wf_9443549e-640) writes b1-02..18 with readers and band reader; workflow el-b2-pilot (wf_88017ba9-dba) writes b2-01. Desk audio build running (tools/desk/scratch/el-audio/audio-el.log). After B1 and the B2 pilot: B2 workflow, then infrastructure (grammar book groups and pages, look-up cards, rooms, reading shelf, look tables for stories), then the final audio, learner walk, full tests.
- 17 Dec: B1 and B2 written, second-read and band-read (f481a16d, fef6097e): 70 units, 3,339 headwords, gate 0 warnings, check-models 9,600 checks, spell.js 0 unknown. Phone walk (docs/greek/WALK-PHONE-1.md, 16 items) and desk walk (WALK-DESK-1.md, 34 items) fixed (71354cbd, 18d77c4e). Left as decisions: Previous and Next stay inside a unit as on every desk; exam practice stays inside the B1 and B2 units (no exam corner).
- Open for a native reader: docs/greek/NATIVE-QUEUE.md. Nothing has been read by a native Greek speaker yet.
- 20 Dec: live (next and main, 27fd9812); audio repo Matt-McCrea/fluidez-audio-el public, Pages from main. After every desk audio build run `node tools/desk/build.js el`: the course index names the units with recordings, and without it B1 and B2 stayed silent (test-desk-el checks this now).

## Rebuild the desk
Run these after units are written or the phone data changes (both read desk/el/data/ch, so build the units first):
- `node tools/el/build-desk-pages.js` writes desk/el/data/lookup.js: names, function words and forms of unit words that the phone data has no card for (`--left` lists the running words still without a card; tools/test-desk-lookup.js wants under 1 in 100). The verb, noun and adjective cards and the Verbs page come from ellinika/data through desk/el/lang.js.
- `node tools/el/build-rooms.js` writes desk/el/data-rooms.js for the seven practice rooms of desk/el/rooms.js (Articles and cases, Aspect, Pronouns, Verbs, Numbers, Find the mistakes, Sounds and spelling), computed from ellinika/data, the gaps-*.js banks and the units' fix sets and lines.
