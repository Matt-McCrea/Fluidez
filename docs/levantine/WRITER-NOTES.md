# Levantine writers: notes from the pilots (14 Dec 2026)

Models: tools/desk/src/lev/ch01.json (before the letters: Latin leads) and ch05.json (after them: script leads), both second-read. Read both before writing.

Rulings from the second reader (apply them; open points go to docs/levantine/NATIVE-QUEUE.md, one line each):
- ʕimil has present biʕmal (CiCiC with ʕ goes CCaC in Jordan); trust the conjugator after verb-fix.json.
- The present prefix vowel is bi- (bidrus, biskun, biṭbukh); typed budrus, bodros are accepted by the reader.
- ـوا ends the plural in every tense (راحوا, بِدْرْسوا); typed ـو accepted.
- walaw is the taught reply to shukran; ʕafwan is named beside it.
- yaʕṭīk / yaʕṭīki / yaʕṭīkum il-ʕāfye, reply ʔalla yʕāfīk / yʕāfīki / yʕāfīkum; only to someone working.
- yā ḥabāybi, not ḥabāyibi.
- -š negation (baʕrafiš, fīš): recognition only, never asked for.
- A rule stated as "never" or "always" must stay true for the whole course; say "for these verbs" when it is.
- Every writing, personal and scene model needs modelTr / acceptTr so check-models tests it as typed Latin.
- Letters-lesson type and gap items carry script: true.
- Hand-entry words (lexicon-add.json, ok null) may be used; add a missing everyday word there only with a reader check, and list it.
- Story facts: read docs/levantine/A1-FACTS.md before writing and append the new facts your unit fixes (ages, places, relatives, dates), one line per unit.

## From A2 (14 Dec 2026)
- Dialect voices on the tapes are recognition lines: `{ x, tr, en, dial: 'irbid'|'nablus'|'syria'|'egypt', amm: { x, tr } }`, allowed from A2. Never asked for in typed answers; the Ammani equivalent is what is taught. Irbid č: چ in x, č in tr.
- Read docs/levantine/A1-END.md (what A2 may assume) and append your unit's facts to docs/levantine/A2-FACTS.md (create it if absent), one line per unit.
- Read the A2 pilot ch13.json (second-read) as the A2 model, and the timeline line in A2-FACTS (Abu Ṭāriq drove 1982 to 2012; tapes only from line 7, 1988 to 2003; Ṭāriq born about 1992).
- "Not before its unit" covers models, back lines and test items too: positive lissa (still), illi, inno only from their units; use barḍo before a2-02.
- il-kull takes a plural verb, idioms included.
- After kān ʕind- or kān fī with a feminine noun, accept kānat as an alt.
- bi- before y is written bi- (بِيومين bi-yōmēn).
- Keep a unit's later-lesson words out of its earlier lessons' items.
- Bare presents of verbs ending in a vowel (yiḥki, yiṣḥa) may be used before a2-05, built from the A1 b- forms; a2-05 teaches them as a class.
- An everyday word the lexicon gives with q (ḥadīqa) is said with ʔ in Amman: write ق in x, ʔ in tr (ḥadīʔa), and queue it.
- his father, his brother: abū, akhū (أَبوه, أَخوه), as A1 teaches; never abūh.
- Words in every speaker's lines (shopkeepers, neighbours, scene partners) must be taught or glossed too.
- When the gate says a test repeats a lesson item, change the sentence, not its spelling.
- Abu Ṭāriq never plays the radio, models included.
- farīʔ (team) in plain lines, farīg only from g speakers; zakkar (remind) is written ذَكَّر; ʕashr (not ʕashar) before a plural noun; ē and ō with no mark on the letter before (ليش lēsh); ʔ after il- in tr where the word starts with a hamza (il-ʔarḍ, il-ʔakil).
- A written post or message follows its writer's own q (ʕAwni writes as he speaks: ʔ).
- The present prefix of you/she is spelled بِتِـ (bitimshi), never بْتِـ. Aqaba is il-ʕAʔabe. A Standard text is named in its Ammani frame line (bil-fuṣḥa) and flagged per line only. "w- + clause" for while waits for B1 9; before that use lamma kunna + bare present. Wrong options in choose items must be wrong to an Ammani.
- The b- present is never spelled بِيـ; the you/she prefix keeps بِتـ before vowels and in Form V too (bitākul, bitīji, bititjammaʕ). A replayed tape uses its exact earlier lines. Emma says abūk to Ṭāriq about his father, not bāba. azghar, not aṣghar. Habits take the b- present (binirjaʕ kull sane).

## From B1 (14 Dec 2026, from the b1-01 pilot read)
- Model: ch29.json (second-read). Read docs/levantine/A2-END.md and the A2 word lists before teaching anything: lōla, yā rēt, baṭṭal + present, ḥatta, ʕashānak and more are already taught; build on them without "in A2 you met".
- mā with biddi and ʕind- in every line; zayy, not mitil; honāk.
- Verb forms from the conjugator (biʕrifu, bitiʕrifi, sabaḥt, saʔlatni, bastanna, āji). An order with an object takes -h after a long vowel (la tḍayyʕūh).
- law only for what is not so; a real if takes iza. ʕala bāli is never "I think" (I feel like; kān ʕala bāli, I'd been meaning to). yā rēt with an ending takes a past verb or a place.
- Hear kinds only from gate.js's list (not radio, voice message, phone call: use talk, interview, news, message, conversation).
- Check every "a week ago", "next Thursday" against the unit's own order of days. Ages: Abu Jamīl born about 1956, Abu Ṭāriq about 1963.
- Questions stay in English to B1 unit 9; from B1 unit 10 every story, text and hear question is in Ammani Arabic with en behind the button and optionsEn in the same order.
- Story facts: append to docs/levantine/B1-FACTS.md.
- بِتِـ in negatives too (mā bitiʔdar). Object -h in the Latin after a long vowel (baʕṭīh, khallīh). A verb keeps its stem vowel before an ending (biʕrifo). ir-riyāḍa until b1-03 teaches tamārīn. At b1-02 Emma has been in Amman about six months.

- 14 Dec, tools: -ing loans (ميتنغ mīting, ماركتنغ) now pass read.js and may go in x/tr lines; learned verbs with q are written with ʔ in tr (iʔtaraḥ, nāʔash, istaʔāl); the gate flags only q in tr.
- 14 Dec, reader of b1-05 to 07: ʔ also before إ/أ office words after the article or a prefix (il-ʔiʕlān, bi-ʔadab, il-ʔaʔlām), but il-iqāme stays as the lexicon has it; shughl, ʕumr, ism, numrti; "we" in the present is bi-n- written bin- (binrūḥ), never bn-; walaw is never a wrong option; no "(A2)" or "you met it in b1-xx" in lesson text; ṣār + present waits for b1-09.
- 14 Dec, reader of b1-08 to 10: ʔ after every prefix (w-ʔiḥna, w-ʔinti, il-ʔawwal); after a conjunction write ma, not mā (baʕd ma, la-ḥadd ma); the weekend in Jordan is Friday and Saturday, Sunday is a working day; check every recap against the facts of the unit before.
- 14 Dec, reader of b1-11 to 13: laʔinn, never li-ʔinn; hassa in Ammani lines (hallaʔ only in Syrian or Nablus dialect lines); khams daʔāyiʔ, ʕashr daʔāyiʔ; sitto; shubbāk; tāni yōm for "the next day" in the past, never bukra; internet is إِنْتِرْنِت; a word used in exercises must be in a lesson word list first (ṣabb was missed).
- 14 Dec, reader of b1-14 to 16: Imm Ṭāriʔ (إِمّ), never ʔumm, in Arabic lines; biti- for the you/she prefix everywhere; -hum and -kum, never -hin; il-kull takes the plural verb (il-kull bisʔalu); Standard test items carry fusha: true; Līna works for a pharmacy chain, and the Dubai offer is from its Dubai branch; yā rēt alone is not a reaction to good news.
- 14 Dec, reader of b1-17 and 18: msajjil (مْسَجِّل); g speakers say g in learned q words too (mawgif, garār); no yā rēt with a pronoun ending plus a b- present (yā rēt tshūfi); band-end tests cover the whole band; Rula's word on the tape is never written as an option.

## From the B2 pilot (b2-01, 14 Dec)

1. Step up in size: story 550 to 700 words, h1 350 to 500, h2 at least 270 (the pilot sat at the floors).
2. biti- and bin- in every present, negatives and options included (mā bitiʔdar, binīji); baʕḍ, khams and sabʕ before a noun, tabaʕt, azghar, zghīr.
3. Every verb form from conj.js (bitrik, batrik; ittafaʔu with a plural subject).
4. Check every word in models, options and other speakers' lines against the word lists; gloss or drop what is not taught (the pilot had mablagh, ḥijje, ahāli, ʕālaj untaught).
5. Talk prompts are marked Monologue:, Role play: (with a complication) and Argue:. Role plays fit Emma's week (Saturday shift; Wednesday off).
6. Before a noun write inno (inno il-), not inn il-; accept maʕ inn as an alternative. No exam text at B2 (texts 2, as gate SZ has it). mazbūṭ with z; lawyer is mḥāmi.

## From the B2 second reads

- b2-05/b2-06: a word listed in a later lesson must not appear in an earlier one (ajār, mālik); keep inno before a noun in options too, and il-kull with a plural verb.
- b2-02 to b2-04: object -h after a long vowel also with fī (fīh), tʔūlīh, iyyāh, biʔūlūh; aʔullak / aʔullik for "tell you"; check every studio day and weekday against B2-FACTS (studio Tuesday to Thursday).
- b2-07 to b2-09: no word from a later unit's list in models (amān, jabar, mihne leaked back); Ammani and amm lines say shughl, honāk (هُناك), tzawwaj, mushkile, bitiwṣal, never shughul, hnāk, itjawwaz; the -h of yibnīh, khallāh, tʔūlīh shows in tr when x has ـيه / ـاه.
- b2-10 to b2-12: biz-zabṭ and waṣfe leaked back from later lists; biti- also after w- (w-bitishtghil); inno before a noun in every option and hint; Imm Ṭāriʔ (إِمّ) in written posts too; kizib is bikzab; Fayrūz with فَيْروز; talk models carried most untaught words (khārūf, iʕāʔa, inglīzi, maktabe, warra).
- b2-13/b2-14: no biyi- (بِيِـ) presents, no bt-/bn-; ʕirif goes tiʕrifu, niʕrif; sakat, fuzna, bakēt, aʕṭa (not ʕaṭa), ʔabl, ʔuddām, tumm, talāt before a noun; never invent a backstory (Hāla is a teacher, Tom is married): check A1-FACTS first.
