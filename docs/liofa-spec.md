# Líofa spec (gaeilge/)

Líofa is Juegos (juegos/, js/arcade.js) rebuilt for Irish: a self-contained app in `gaeilge/`, served at `/Fluidez/gaeilge/`. Standard: An Caighdeán Oifigiúil. Learner: a complete beginner, so English explains and Irish is one tap away until B1. Plan: /Users/Matthew/.claude/plans/ok-crazy-thought-but-splendid-waffle.md.

## Rules carried over from Fluidez
- Every card asks for the Irish (English prompt, Irish answer). Never Irish to English.
- Tap first (4 options); an item answered right once comes back typed.
- Learnt is permanent: typed right on first sight, or recalled right 180+ days after the previous review. A miss un-learns. A right tap never counts on first sight. No eternal reviews.
- No dashes in prose (the hyphen inside n-/t- forms like n-ól, t-uisce is spelling, and allowed). No listening, no AI in the app.
- Rounds: **Go réidh** (10 questions, no clock) and **In aghaidh an chloig** (60 s, pauses when hidden).
- Storage keys start `liofa.`, never `fluidez.` (same origin as the Spanish app).

## Board
Big **Imir** (mix: verbs, words, phrases 10%, grammar 20 to 40% by level; misses and due first). Row: **Briathra** (verbs in sentences), **Focail** (words), **Frásaí** (phrases). Grammar row: **Séimhiú agus urú**, **Forainmneacha**, **Tá nó Is**, **Freagair**, **Ceisteanna**. Each label in Irish with a small English line under it.

Look since 14 Nov 2026: the light manuscript theme in docs/app-themes.md (the hues and palette first listed here are replaced).

## The thirteen grammar games to B2 (1 Dec 2026)
Under English headings on the board, each with its bands: rel (A nó ar), goi (Go, gur, nach, nár), ma, gin (An Ginideach), aid, uimh, adh (Á dhéanamh), va (Déanta agam), saor, cop, reamh, treo, ceart (find and fix). Sources `tools/ga/src/games/<kind>.txt`, one line an item, the form computed by `tools/ga/games-lib.js` (specs at its head) from BuNaMo or the hand tables there, vetted against An Caighdeán 2017; `build-gaps.js` refuses a line whose finished sentence `verify.js` faults (`--look` prints the doubtful). Extra fields: `id` (a row that moved from seimhiu or briathra keeps its old id), `s` (the meaning decides, so the English shows at once), and in ceart `bad` and `at` (the wrong chunk and the words before it; q is the wrong sentence, a the repair). Units: each game is one unit on the weekly check and the level ladder (`need: 40`), its topics (`sub`) are chips and cards. Mix: grammar 20% at A1, 25, 35, 40% at B2, among games with sentences at or below the level (those at the level count three times). Ceartaigh is played in two steps: tap the mistake, then choose or type the repair.

## Bands
A1, A2, B1, B2. Placement on first open sets the band (Profile equivalent in `liofa.profile`).

## Data files (gaeilge/data/, all generated, each sets a window global)

### verbs.js: `window.GA_VERBS`
Built by tools/ga/build-verbs.js from BuNaMo. `{ v, en, vn, va, r, b, f: { tense: { person: [indep, dep|0, syn] } } }`, forms unmutated. Tenses: `lait` present, `gnathlait` (bí only: bíonn), `caite` past, `fhaist` future, `coinn` conditional, `gnath` past habitual, `ord` imperative. Persons: `me tu se si muid sibh siad saor`. `syn` = 1 when the person is inside the verb (déanaim, rinneamar, dhéanfainn): the sentence then shows no pronoun. gaeilge/js/ga-text.js `GA.formAfter(particle, verb, tense, person)` gives the mutated gap word.

### The GAP banks: `window.GA_BANK` (one array, every grammar tile)
Each file pushes into it: `(window.GA_BANK = window.GA_BANK || []).push(...)`. One shape for all six kinds:

```
{ k:  'briathra' | 'seimhiu' | 'forainm' | 'tais' | 'freagair' | 'ceist',
  q:  "Inné ___ (feic) mé an madra.",   // one ___ gap; the cue in brackets after it
  a:  "chonaic",                       // the answer (gate-computed where it can be)
  x:  ["..."],                         // other accepted answers when typed (optional)
  o:  ["chonaic", "feicim", "feicfidh", "fhaca"],   // 4 options incl. a, all real Irish
  e:  "Yesterday I saw the dog.",      // English of the whole sentence (one tap away)
  w:  "Inné: the past. Past forms take séimhiú.",   // why, English, under 110 chars
  wg: "Inné: an aimsir chaite.",       // why, Irish (optional)
  b:  'A1',                            // band
  t:  'caite',                         // topic: tense key for briathra, rule key otherwise
  v, p, pt                             // briathra only: verb, person, particle before the gap
}
```
Topic keys by kind:
- briathra: the tense keys above, plus `saor` (autonomous, any tense; t='saor', tense in `tt`) and `ag` (ag + verbal noun).
- seimhiu: `poss` (mo/do/a/ár/bhur/a), `art` (an + noun, an t-, an ts, na h-), `prep` (ar, de, do, faoi, ó... ; i; ar an, ag an...), `num` (1 to 6 lenite, 7 to 10 eclipse), `adj` (adjective after feminine noun), `verb` (ní, an, go, nach, má, dá, a), `h` (h-prefix: a hathair, go hálainn, le hÉirinn), `gin` (genitive, computed from words.js `gs` and the article before the gap; no plural is ever a wrong option after na).
- forainm: the preposition (`ag`, `ar`, `le`, `do`, `ó`, `chuig`, `as`, `de`, `faoi`, `i`, `roimh`, `thar`, `trí`, `um`).
- tais: `is` (copula), `ta` (bí), `ba` (copula past/conditional), `ea` (is ea / ní hea), `mo` (i mo + noun).
- freagair: `bi`, `verb`, `cop`. The q is the question, a gap and a cue, e.g. `"An bhfaca tú é? ___ (yes)"`, a is the echo answer (`"Chonaic"` / `"Ní fhaca"`).
- ceist (Ceisteanna): `qw` question words, `cen` cén + noun, `cbri` the verb after a question word, `clog` the clock, `la` days, `data` dates and months, `fad` numbers with bliain, seachtain, uair, lá, mí, oíche. Built by tools/ga/ceist-lib.js: answers computed, regional forms (céard, i ndiaidh, ar an Chéadaoin) accepted when typed and never offered.

### words.js: `window.GA_WORDS`
`{ ga, en, g ('m'|'f'|absent), pl (plural, optional), th (theme), b (band), r (rank, 1 = commonest), pos ('n'|'v'|'adj'|'adv'|'prep'|'x') }`. Play: English shown, Irish asked; tap (4 Irish words of the same theme and band) then typed. Typed accepts the bare word. Gender shown on the correction ("cailín, masculine").

### phrases.js: `window.GA_PHRASES`
`{ ga, en, alt [], th, b, t (tier 1 to 3), n (note, optional) }`. Typed at 6 words or fewer, chips at 7 or 8, tapped until right once.

### cards.js: `window.GA_CARDS` (the little pages)
`{ key: { kind: 'tense'|'grammar', topic, name: {ga, en}, when: [{ga, en}], how: {ga, en}, table: { head: [...], rows: [[...]] }, ex: [{ga, en}], tip: {ga, en} } }`. One per tense key, `saor`, `ag`, `dep` (dependent forms), `seimhiu`, `uru`, `prefix` (t and h), `copail`, `forainm`, `freagair`, `ginideach`, `uimhreacha`, `ceist`, `clog`, `laethanta`, `fad`. Card text: `*word*` marks Irish inside English.

## Gate (tools/ga/checks/*.js, run by node tools/test-gaeilge.js)
Every GAP item: exactly one `___`; a is among o; o has 4 distinct entries; no dashes in q/e/w; q 3 to 12 words; band valid. Briathra: `a === GA.formAfter(pt, verb, tense, p)` and the word before the gap is `GA.particleWord(pt, ...)` when pt is set; for a synthetic person no pronoun follows the gap, for an analytic one the pronoun does. Séimhiú: a recomputed from the base in brackets and the rule. Words: no duplicates of `ga`; gender present on nouns.
