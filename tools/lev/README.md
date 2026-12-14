# tools/lev: data and checking tools for the Levantine (Amman) course

Plan: docs/levantine/PLAN.md (Checking, Order of work step 2). Plain Node, no dependencies. Everything reads `vendor/` (gitignored) and `src/` (committed).

| Tool | Run | What it does |
|---|---|---|
| `vendor-get.sh` | `sh tools/lev/vendor-get.sh` | Downloads the kaikki.org South Levantine Arabic extract (`vendor/kaikki-ajp.jsonl`, date in `kaikki-ajp.date`) and the Jordanian and Palestinian parts of the Shami corpus, counts the words with `shami-counts.js` into `vendor/shami-counts.json`, and deletes the corpus text (counts only). |
| `lex.js` | `node tools/lev/lex.js build` | Builds `src/lexicon.json` from Wiktionary and the counts: marked script, Latin, English, plural, feminine, verb form and present, q, Standard cognate, rank and band. Hand-added words go in `src/lexicon-add.json` (same fields, `ok` for the native reader's note). |
| | `node tools/lev/lex.js check [--warn]` | The gate: counts, which entries the reader accepts (gated), homographs, errors (exit 1). |
| | `node tools/lev/lex.js find <text>` / `wikt <word>` | Look up a word by script, Latin or English; show Wiktionary's own entry and verb table. |
| `conj.js` | `node tools/lev/conj.js katab biktub I` | The rule-based conjugator: past, bare present, b- present, future, orders, active participle for eight persons. Shared with the desk (`window.LevConj`). |
| `check-verbs.js` | `node tools/lev/check-verbs.js [--list] [--out file]` | Conjugates every Wiktionary verb with a table and compares each cell: same, colour (prefix vowel), short vowel, shape. `src/verb-fix.json` holds input corrections, irregular verbs cell by cell, and accepted differences (each needs the native reader). |
| `build-verbs.js` | `node tools/lev/build-verbs.js` | Writes `src/verbs.json`, the conjugated forms of every lexicon verb, in Latin. |
| `read.js` | `require('./read.js')` | The reader: `matches(x, tr)` (strict), `matches(x, tr, {loose: true})` (typed answers), `readings(x)`, `pattern`, `markFrom(bareScript, tr)`, `normTr`, `fold`. Shared with the desk (`window.LevRead`). |
| `check-read.js` | `node tools/lev/check-read.js` | Fixed cases from the plan, then the whole lexicon: every gated entry reads as its Latin, the loose fold accepts it, the marks can be rebuilt from the Latin. |
| `say.js` | `node tools/lev/say.js ʔahwe [--profile=eAsHa]` | The voice spelling: tr to Arabic for the neural voices (ʔ as a hamza letter, never ق). Profiles carry the choices the listening panel has still to make. Misreadings go in `src/say-fix.json`. |
| `check-say.js` | `node tools/lev/check-say.js [--profile=name] [--list]` | Every spelling must be a legal reading of its tr, and never use ق (but a learned q), ث or ذ. It cannot hear a voice. |

Order for a fresh checkout: `vendor-get.sh`, `lex.js build`, `lex.js check`, `check-read.js`, `check-verbs.js`, `check-say.js`.

Open until a native reader and the voice panel (PLAN decisions 2 and 3): `ok` on hand entries, `signed` in verb-fix.json, the say.js profile, the Amman rules that are applied by the check as folds (we is bi-n-, bit- and bt- one, e and o as i and u) rather than confirmed.

Dialect voices (A2 on): a line a tape speaker says in another variety is `{ x, tr, en, dial: 'irbid' | 'nablus' | 'syria' | 'egypt', amm: { x, tr } }` (amm is the same line in Ammani). The gate (tools/desk/gate.js, levLine) reads x and tr with read.js, skips the Ammani-only rules, checks amm as an Ammani line, and refuses the flag in A1. č is written چ in x and `č` in tr (read.js: ch, and typed tsh, ts, c, k; say.js: ت + ش). The older `dial: 'egy'` pieces (lev and en) are unchanged. Presents corrected by hand (ḥabb biḥibb, ittaṣal bittiṣil, ʕimil biʕmal) are in src/verb-fix.json, which lex.js and build-verbs.js both apply.

Dialect flags, all shapes: recognition lines `{ x, tr, en, dial, amm: { x, tr } }` with dial `irbid`, `nablus`, `syria`, `egypt` (from A2) or `bedu`, `karak` (from B1; refused in A1 and A2). Bedouin and Karak g (گ or ق read g) and č (چ) read as in Irbid. A hear piece of kind `dialect` in B1 or B2 (b1-15) whose lines are Egyptian uses `{ dial: 'egy', x, tr, lev, en }`: lev is the Ammani rendering, en the English; the gate checks only that lev and en are present, and refuses `egy` in a story or text. Egyptian in a story, text or scene is `dial: 'egypt'` with `amm`.
