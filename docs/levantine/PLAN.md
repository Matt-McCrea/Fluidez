# Spoken Arabic of Amman, A1 to B2: the plan (13 Dec 2026)

The owner's decision: the main Arabic course is urban Jordanian Levantine as spoken in Amman, taught from A1, written in Arabic script with vowel marks and a Latin transliteration that fades by band. The Standard Arabic desk (`desk/ar`, sources `tools/desk/src/ar`) stays as a separate Standard Arabic reading course, opened once the learner reaches Levantine A2. Model for depth and shape: docs/arabic/PLAN.md and docs/arabic/research-levels.md, whose findings on vowel marks, transliteration, diglossia and the errors of English speakers are reused here and not repeated. House voice: docs/desktop/VOICE-GUIDE.md. Build contract: docs/desktop/SPEC.md. Sources are listed at the end, by tag. This file is the decision; the Owner decisions at the end are what it could not settle.

## Shape
60 units: A1 12, A2 16, B1 18, B2 14. Code `lev`, desk `desk/lev/`, sources `tools/desk/src/lev/ch01.json` to `ch60.json` (A2 unit n is ch(12+n), B1 unit n is ch(28+n), B2 unit n is ch(46+n)), ids `a1-01`..`a1-12`, `a2-01`..`a2-16`, `b1-01`..`b1-18`, `b2-01`..`b2-14`. Outlines `outline.json` (A1), `outline-a2.json`, `outline-b1.json`, `outline-b2.json` in the Irish shape (docs/desktop/OUTLINE-BRIEF-B2.md), every speaker with a sex and a q value (below), also in `meta.json` `speakers`.

Why these counts:
- **A1 12, A2 16, B1 18** as every other desk: the same ids, outline shape, gate counts and look pieces, and the research behind them holds for a spoken variety too (topics in two passes, room for the verb system, which in Levantine is as large as in Standard Arabic apart from moods and case).
- **B2 14, not 22.** B2 in a spoken variety is spoken B2: following talk radio, interviews and arguments, holding your own in a discussion, telling a long story, moving between registers. B2 reading and writing (press articles, essays, formal letters) are written in Standard Arabic in Amman, and they belong to the reading course, which the learner has been following since Levantine A2. What makes B2 Ammani speech hard is the educated spoken register (Standard words said with dialect grammar and sounds) and listening speed, and fourteen long units carry both. A further reason: the gated dialect data (Wiktionary's South Levantine entries, about 3,000 words [KAIKKI]) covers a vocabulary near the end of B1; B2 words in Amman are mostly Standard words said the Ammani way, which the lexicon derives by rule and the reading course teaches. Stopping at B1 is the alternative (Owner decisions).

The gate's unit list (`UNITS` in tools/desk/gate.js) gets `lev: { A2: 16, B1: 18, B2: 14 }`.

## Every unit
3 lessons (4 in units marked [4]), 1 story instalment, 2 texts, 1 hear, dictation, 1 translate paragraph, 1 there and back, 1 scene, 1 talk, 2 writing tasks, test. Shapes: SPEC.md. What differs from the other desks, because this is a spoken course:
- **Listening and speaking in every unit from A1 unit 1**: one hear and one talk in all 60 units (SPEC makes them optional at A1). A1 hear 60 to 160 words, A2 80 to 240, B1 150 to 380, B2 two: one 220 to 560 heard twice, one 250 to 400 heard once (`once: true`, kinds talk, interview, discussion, call-in).
- **Texts are what Ammanis read and write in dialect**: text messages and voice note transcripts, a family group chat, social posts and comments, a note on the fridge, a small ad, a recipe told by someone, a transcript of a radio call. The second text of A2 to B2 units may be a written Standard Arabic item (a sign, a form, a notice, a headline) with `fusha: true`, read for meaning and talked about in dialect: recognition only (Standard Arabic, below).
- **Writing** is what people write in dialect: messages, replies, posts, comments, a voice note script, a note to a neighbour, a toast. A1 30 to 80 words, A2 50 to 120, B1 80 to 180, B2 120 to 250. One task in each unit is a reply to a message in the unit's texts. Formal letters, essays and reports are not here: they are Standard Arabic writing and live in the reading course.
- **Scenes** are the core: 5 turns at A1, 5 to 7 at A2, 6 to 8 at B1 and B2, each turn with `require` checks for the key facts and the person spoken to (inta, inti, intu).
- **Talk**: 5 to 8 prompts; from B1 one prompt per unit is a short unprepared monologue with reasons, and from B2 one is a role play with a complication.
- **Questions** in English to B1 unit 9; from B1 unit 10 every question of story, texts and hear is in Ammani Arabic, simpler than the text, with `en` behind the button and `optionsEn` for choose questions (the MSA plan's rule, in dialect).
- **Back again**: from A2 unit 5, one set per unit (kind fix or gap) re-drills old points in new sentences: gender of address, agreement, the b- present against the bare form after biddi, lāzim and mumkin, mā against mish, the object endings.
- **Lessons**: the house rules (SPEC and the VOICE-GUIDE): intro of one to three sentences, the formula, lists, real mistakes only; every lesson has a type set, an About you item, a gap or order set and three questions on what a line means. One lesson per A1 unit may be script, pronunciation or set phrases.
- **Sizes** in the gate: `SZ.lev` copies SZ for A1 to B1 and has its own B2 row: story [400, 750], texts [2, 2], text [200, 500], listen [2, 2], hear [220, 560], hearQ [5, 12], writing [2, 2], test [20, 24].

## Language decisions (one place)

### Variety
Urban Ammani Arabic as spoken by people born in the city, the dialect Al-Wer calls a new dialect formed from Jordanian and urban Palestinian input over three generations and now stable [ALWER]. What the course models and the learner produces:
- **ق** said ʔ (glottal stop) by default. See q, below.
- **ث ذ ظ** said t, d, ḍ in everyday words (tlāte, dahab, ḍahr), s, z, ẓ in Standard loans (saqāfe), only as the lexicon gives them. Ammanis of both sexes use the stop forms more than the interdentals [ALWER].
- **ج** written j in Latin, said as the s of pleasure (ʒ) or as English j; women in Amman say ʒ almost always [ALWER]. Both are right; the voices decide what is heard.
- **k is never č**: the rural affrication (čēf) is lost in Amman [ALWER]. Recognition only, in the Voices of Jordan unit.
- **The feminine ending** is -e, but -a after back sounds (ḥ, ʕ, kh, gh, ʔ from ق, h, ṣ, ḍ, ṭ, ẓ, and r unless an i is near): ḥilwe, ṣaʕbe, but rāyḥa, jāmʕa [ALWER] [WIKT]. Written ة.
- **ē and ō** for the old diphthongs (bēt, yōm); ay and aw only where the lexicon keeps them.
- **The present prefix b-** with no y in the third person (biḥki, binuṭṭu) except the glottal verbs (byākul, byākhdu) [ALWER]. The bare present after biddi, lāzim, mumkin, raḥ and the like.
- **Plural gender**: one plural for men and women in pronouns, verbs and adjectives (intu, humme, rāḥu, ḥilwīn), as in Amman; the old feminine plurals (intin, rāḥin) are rural and recognition only [ALWER].
- **Endings**: -kum and -hum for your (plural) and their, not -ku and -kon, -hon [ALWER]; -o for his after a consonant (bēto).
- **Words**: the Ammani word first where Amman and Damascus or Beirut differ (hassa or halla for now as the lexicon finds them, biddi, ishi, kīf, shū, wēn, lēsh, ʔaddēsh, hēk, hāda, hāy, hadōl), the Syrian and Lebanese ones (ʕam as a progressive, hallaʔ, baddi, mni- for we) recognised and accepted, never taught as the main word. Every such choice is settled in the lexicon from gated data (Checking), not from memory.
- **English in Ammani speech** (okay, sorry, mīting, sēv) appears as Ammanis use it, in the texts and scenes of working life, glossed; never in place of a common Arabic word in a lesson.
- Nothing in the course is Standard Arabic unless marked `fusha: true` (Standard Arabic, below).

### q: what the course models
The research: in Amman historical q has two variants, ʔ and g. In the third generation, all women use ʔ consistently whatever their family's origin; men use both, and their choice depends on the setting and the person they speak to; younger Ammanis call ʔ "Ammani" and g "authentic Jordanian" [ALWER]. Al-Wer and Herin trace the same two variants across Jordan [ALWER-H]; Wiktionary's South Levantine entries transcribe ق as ʔ, with q only in learned words [WIKT]. Rural and Bedouin Jordanian dialects use g [WIKIJO].
The decision:
- **The learner says ʔ.** It is right for anyone in Amman, it is what every woman says, and a foreigner using g sounds like he is claiming a local identity.
- **Women in the cast say ʔ always.** Men say ʔ by default and g where Ammani men do: with family and friends from the older generation, in a few scenes marked in the outline. One man says g always: Abu Ṭāriq, who grew up in as-Salt.
- **Learned words keep q**: words taken from Standard Arabic that Ammanis say with q (the lexicon's `q: 'q'` list, from Wiktionary's transcriptions) [WIKT].
- **Typed answers take ʔ, g or q** for ق in every word: g is real Ammani speech, q is the letter.
- Each speaker in meta.json has `q: 'ʔ' | 'g' | 'mix'`; a line by a g speaker writes g in `tr`; the gate checks that tr and speaker agree, and a mix speaker's g lines are marked in the outline.
- A1 lesson 2 of unit 2 says it once, plainly: "ق is said ʔ in Amman, like the catch in uh-oh. Some men say g. In Standard Arabic it is q."

### Transliteration and how it fades
Every Arabic line in the sources carries `tr` at every band, A1 to B2: sentences, words, table cells that are Arabic, scene lines, talk models, options. What fades is what the page shows. Reason for keeping it in the data: the script with marks cannot show what an Ammani says. Kasra is i or e, ḍamma u or o, ي is ī, ē or y, و is ū, ō or w, ة is e, a or the -it before a noun, ق is ʔ, g or q, and the vowels of the article and the initial clusters are not written. The Latin is the only written record of the sound, and it is what the reader tool (Checking) compares with the script.

**The scheme** (the MSA desk's letters where they agree, Wiktionary's where Levantine needs more [WIKT]):

| Sound | Written | Example |
|---|---|---|
| glottal stop, from ق or hamza | ʔ | ʔahwe, saʔal |
| ʕ | ʕ | ʕind, baʕdēn |
| ḥ ṣ ḍ ṭ ẓ | dot under | ḥilu, ṣaḥḥ, ḍahr, ṭayyib |
| kh gh sh | two letters | khubiz, ghāli, shū |
| g, q | g, q | only for g speakers and learned words |
| j | j | jāmʕa |
| long vowels | ā ī ū ē ō | bēt, yōm, kbīr |
| short vowels | a i u e o | binti, ʔahwe, bōlis |
| doubled consonant | written twice | ṭayyib, ḥabbēt |
| v and p in loans | v, p | vīza, as the lexicon gives them |

- No ʔ at the start of a word (ana, ism, akh), as the vowel there always has one; ʔ is written inside and at the end of words (saʔal, ʔaʔall).
- The article and one letter prefixes take a hyphen (il-bēt, is-sayyāra, b-il-bēt, ʕa-l-bēt as said: ʕal-bēt, la-ʕammān, w-); the b- of the present and the object and possessive endings do not (biḥki, bēto, shiftak) [WIKT]. Epenthetic vowels are not written (khubz is written khubz, said khubiz; the lexicon decides).
- Sentences start with a small letter; names have a capital and are written as said (Ṭāriʔ, Ṭārig from a g speaker).
- Stress is not marked; the voice gives it.
- Text message digits (2 for ʔ, 3 for ʕ, 7 for ḥ, 5 for kh, 9 for ṣ, 6 for ṭ) are never shown, always accepted (Typed answers).
- The MSA desk writes ʿ and ʾ; the bridge page Levantine and Standard says that ʿ there is ʕ here and ʾ is ʔ. Reason for ʔ and ʕ here: the glottal stop is one of the commonest consonants in Ammani (every ق), so it must be as visible as a letter, and the two signs look like the 2 and 3 that Ammanis type.

**Fading, by band and part.** The setting "Show Latin letters" offers By level (default), Everywhere, Never.

| | Word lists, lesson tables and examples, look-up | Scenes, talk models, questions and options | Story, texts, hear transcripts, dictation answers | Exercises and tests (prompts and feedback) |
|---|---|---|---|---|
| A1 units 1 to 4 | shown, Latin above the script until the letters are taught (unit 4), then under | shown | shown | shown; Latin typed answers right |
| A1 units 5 to 12 | shown | shown | shown under each line | shown in feedback; not on read and pick items where it gives the answer away |
| A2 | shown | tap a line to show | tap a line to show; a switch on the page shows all | feedback only |
| B1 | word lists and new words only | tap | tap | feedback only |
| B2 | look-up only | tap | tap | feedback only |

"Tap a line to show" is a reading under the line on tap or hold, and it stays shown until the page is left; it is the desk's sound line (desk/core/sound.js) in a third mode. The look-up always gives a word's Latin, at every band, as a dictionary gives the pronunciation.

### Spelling in Arabic script
There is no standard spelling for any Arabic dialect [CODA]. Two serious conventions exist. CODA* spells every root letter as its Standard Arabic cognate (ق for ʔ and g, ث for t from θ) and keeps Standard patterns, for research use [CODA]; Palestinian CODA follows it with a list of exceptions [PCODA]. Wiktionary's South Levantine entries keep ق but write ت د ض for the inherited interdentals said as stops, keeping ث ذ ظ in learned words [WIKT]. The course follows Wiktionary, for three reasons: it is the gated data the lexicon is checked against, so the course spelling and the checker agree word for word; it writes what an Ammani says for the sounds that never vary in Amman (tlāte, kadab) while keeping one letter, ق, for the sound that does (ʔ or g), which is exactly the Ammani situation; and it is close to how Jordanians write dialect themselves. CODA* spellings are accepted in typed answers.

The rules, for every writer:
1. **ق** in every word that has it in Standard Arabic, whatever the speaker says (ʔ, g, q); **ء, أ, إ** only where the word has a hamza.
2. **ت د ض** for t, d, ḍ from old θ, ð, ð̣ (تلاتة, دهب, ضهر); **ث ذ ظ** kept in learned words (ثقافة, ذكرى) as the lexicon has them; **س ز** only where the lexicon writes them.
3. **ة** for the feminine ending however it is said (e, a), and for -it, -at before a noun.
4. **Long vowels written** (ا ي و) for ā ī ū ē ō; short vowels by marks. CODA*'s rule: prefer the letter to the mark [CODA].
5. **ه** for his after a consonant (بيته bēto); **ـوا** for they in the past (راحوا rāḥu), as CODA* keeps the Standard alif [CODA].
6. **Attached**: the b- of the present (بحكي), the ha- of this (هالبيت), ʕa- and la- with the article (عالبيت, لعمّان), w- and f-. **Separate**: رح for the future, ما and مش for not, يا.
7. **Word-initial hamza** on أ and إ where the word is shared with Standard Arabic (أنا, إنتَ, إحنا); CODA* makes it optional, so typed answers may leave it off.
8. **Alif maqṣūra** ى as in Standard Arabic where the lexicon writes it (حكى); the lexicon decides each word.
9. **English loans** in the spelling Jordanians use, from the lexicon (أوكي, سوري, ميتنغ).
10. **Numbers** in words in every line that has audio; digits only on signs, prices on a menu, phone numbers and timetables (the MSA desk's rule). Eastern digits on signs as in Amman, Western digits accepted in typed answers.
11. **Punctuation**: ، ؟ ؛ and the full stop, as the MSA desk.

**Vowel marks.** Every line in the sources is marked by the course's convention, so the gate can check it and the reader tool can compare it with tr:
- every consonant that has a short vowel after it carries the mark (fatḥa a, kasra i or e, ḍamma u or o); a consonant with no vowel carries sukūn, the first letter of a word-initial cluster too (كْتير ktīr, بْيوت byūt);
- no mark on the consonant before a long vowel letter (the letter shows the length, the Latin the quality: بيت bēt, كْبير kbīr), and none on ا و ي as long vowels;
- shadda always; the sun letter's shadda after ال, sukūn on the lām before a moon letter, no mark on the alif of ال;
- no mark on ة; the vowel before -it is marked (قَنّينِة ʔannīnit);
- the last letter of a word before a pause may stay bare.

What the page shows fades by band in what is read and stays in what teaches, as in the MSA plan:

| | Lessons, word lists, dictation, questions, scenes, talk, tests | Story, texts, hear transcripts, translate and back (Arabic side) | Messages, posts, signs, ads |
|---|---|---|---|
| A1, A2 | full | full | full at A1; bare at A2, tap to show |
| B1 | full | helping: shadda, plus full marks on the words of this unit's and the last unit's lists | bare |
| B2 | full | bare, tap or hold to show | bare |

Reason: Ammanis write dialect with no marks; reading a bare text message is a B1 skill. The code is the MSA desk's `Desk.lang.fade` with `AR.fade`, unchanged.

### Typed answers
Marks never count. Accepted, in every band:
- **Arabic script** in the course spelling or any of these variants: ق, أ, ء or ا for a ʔ that comes from ق, and گ, ڨ or ج for g; ث or ت, ذ or د, ظ or ض (CODA* and everyday spellings); ة or ه at the end; ى or ي; ـوا or ـو for they; ـه or ـو for his (بيته, بيتو); hamza seats or none; ع attached or separate or written على (عالبيت, ع البيت, على البيت); بـ with or without ي before the person (بحكي, بيحكي); رح, راح or ح for the future. These are folded before comparing, so none of them is even a near miss, except where the fold would make another word (the lexicon's list of clashes).
- **Latin letters** at every band, in any common way of writing them: with or without dots and lines; digits for ʔ ʕ ḥ kh ṣ ṭ; ʔ written as 2, ', a, q, g or left out; ʕ as 3, ' or left out; ē as e, ee, ei, ai or ay; ō as o, oo, ou or aw; doubled letters single; hyphens and spaces anywhere between parts of a word; a final h after -e or -a. The answer is compared with the line through the reader tool (Checking), which turns the marked script of every accepted answer into a pattern, so Latin needs no separate list of answers. The feedback always shows the line in script with its Latin.
- Reason for Latin at every band: Ammanis text in Latin letters as much as in Arabic letters, and the script is trained by reading (every line), the letters lessons, dictation and the reading course. The MSA plan's reason for refusing Latin from A2 (Roman letters blur q and k for English speakers [SHH15]) applies less here, since ق is ʔ in Amman.
- **Script only**: the letters lessons and their test items (A1 units 1 to 4), dictation from B1, and any item whose point is a spelling.
- **The same answer the other way round**: subject or no subject pronoun; word order where Ammani allows both; the plural or the feminine singular with plural things (il-byūt kbār, il-byūt kbīre); hassa or halla; ishi or shī; biddi or baddi; the progressive with or without ʕam.
- **Never accepted**: the wrong person or gender (a man's ending to a woman), the b- present where the bare form is needed (biddi baʔra), Standard Arabic forms (سوف, لن, لم, ليس, الذي, ماذا, أين, the case endings). An answer in Standard Arabic gets the note "That's Standard Arabic. In Amman people say ...", found by the lexicon's `msa` field. Egyptian forms get "That's Egyptian. In Amman people say ...".
- **Notes**: ق typed as g gets "Right. Many men in Amman say g here; ʔ is right for everyone."; a Syrian or Lebanese form gets "Right, and heard in Amman; people here mostly say ...".
- English prompts say who is spoken to and who speaks where the form depends on it: (to a woman), (to two people), (a woman speaking).

### Standard Arabic and Egyptian in this course
- **Standard Arabic** appears as Ammanis meet it: signs, forms, menus, notices, news headlines and newsreaders on the radio, and a sentence or two of a speech at B2. Those lines carry `fusha: true`, are written by the MSA desk's rules (full marks, case endings), voiced as Standard Arabic, checked by the gate's MSA rule (arCheck), never typed and never in writing checks. B1 unit 16 (Standard Arabic around you) and the bridge pages say what changes. Ammanis' educated spoken register (dialect grammar, Standard words) is taught for use at B2 unit 4.
- **Egyptian** is recognition only, from B1: Mona, the clinic's receptionist from Cairo, speaks Egyptian in some lines from B1 (her A1 and A2 lines are in words Cairo and Amman share); hear pieces of kind `dialect` (`dial: 'egy'`, with `lev`, the same in Ammani, and `en`) in B1 unit 15 and one in every third B2 unit; Egyptian forms are never typed and get a note if typed. Reason: Egyptian film and TV are everywhere in Amman and Egyptians are a large community there, so a learner hears it; producing it is another course.
- **Other dialects** (rural and Bedouin Jordanian with g and č, urban Palestinian with -kon, -hon and raised ā, Syrian with ʕam and hallaʔ): recognition, in the story (the cassettes, below) and the Voices of Jordan unit (B1 17); none is ever called wrong.

## A1, 12 units. Serial: "شَريط أبو طارِق" (Abu Ṭāriq's tape)
Each unit's third lesson in units 1 to 4 is the script; the script course is the MSA desk's A1 letters lessons (tables, shapes, joining) with Ammani words.
1 Hello, I'm Emma (marḥaba, ahlan, ahlēn and their replies; kīfak, kīfik, kīfkum; mnīḥ, mnīḥa, il-ḥamdilla; ana, inta, inti; shū ismak, shū ismik, ismi; yislamu, shukran, ʕafwan, maʕ is-salāme; script 1: fourteen letters, with Latin above). 2 Where from, what work (min wēn; nisba in -i, -iyye; huwwe, hiyye, iḥna, intu, humme; no word for is; jobs with -e for a woman; ق said ʔ; numbers 1 to 10; script 2). 3 Home (hāda, hāy, hadōl; the possessive endings -i -ak -ik -o -ha -na -kum -hum; fī and mā fī; wēn; jamb, ʕala, taḥt, fōʔ, ʔuddām, wara; script 3). 4 A coffee, please (biddi, biddak, biddik, bidna, biddkum, biddhum; ʕaṭīni, law samaḥt; ʔahwe, shāy, mayy; numbers 11 to 100; dīnār, ʔirsh, nuṣṣ, rubʕ; ʔaddēsh; script 4: the whole alphabet, hamza, ة, shadda, reading a menu). 5 Every day (the b- present of sound verbs in all persons; time words: kull yōm, iṣ-ṣubuḥ, bil-lēl, dāyman, ʔaḥyānan, abadan; mā with a verb, mish with an adjective or noun). 6 Getting around (hollow verbs in the present: brūḥ, bitrūḥ; orders: rūḥ, rūḥi, rūḥu, taʕāl, taʕāli, taʕālu, waʔʔif; yamīn, shmāl, dughri; ʕa- and la-; taxis, the circles of Amman, places by landmarks). 7 What it's like (adjectives with -e and the plural: kbīr, kbīre, kbār; ḥilu, ḥilwe, ḥilwīn; plural things with either agreement; akbar min, aḥla, aḥsan; ktīr, shway; colours). 8 Family (family words; abūy, akhūy, ukhti, immi; ʕind- for have; 3 to 10 with a plural noun; age: ʕumri, kam sane ʕumrak). 9 Plans (raḥ with the bare present; the bare present after biddi, lāzim, mumkin; days; the clock: is-sāʕa ʔaddēsh, tlāte w nuṣṣ, arbaʕa illa rubʕ; asking someone out and answering). 10 Yesterday (the past of sound and hollow verbs in all persons: katabt, katabti, katab, katbat, katabna, katabtu, katabu; ruḥt, rāḥ; mbāriḥ, il-usbūʕ il-māḍi). 11 At the market (mā with the past; object endings on verbs: shiftak, shiftik, shifto, shifitha; kīlo, nuṣṣ kīlo, ḥabbe; ghāli, rkhīṣ; fruit, vegetables, bread). 12 Come over (orders in full with the irregular ones: kul, khud, taʕāl; tfaḍḍal, tfaḍḍali, ṣaḥtēn, yislamu idēk, ahla w sahla; offering, insisting, refusing politely; A1 checkpoint).

Story. Emma, a physiotherapist from Bristol, comes to Amman for a year's contract at a small sports clinic and rents the ground floor flat of the family building of Abu Ṭāriq and Umm Ṭāriq in Jabal Amman. Umm Ṭāriq cooks for orders from her kitchen and talks to everyone; Abu Ṭāriq, a retired bus driver from as-Salt, drives Emma to work and corrects her Arabic with a g she never hears from anyone else; their granddaughter Jūd, nine, upstairs, teaches her the letters on the stairs. In the storeroom Emma finds a shoebox of cassettes labelled with years and bus stops. Abu Ṭāriq says it is old stuff. Jūd plays one on her father's old player: a woman's voice on a bus in 1994, telling the driver how to make maqlūbe. Last image: Ṭāriq, who works at a small radio station, listens to the end and says: this is radio.
Quarters: 1 to 4 arrival, the family, the flat, the café on the corner; 5 to 8 the clinic, getting around, Lina and Khālid, a family lunch; 9 to 12 plans, the storeroom, the market, the tape.

Cast (all new; why, under The story): Emma (إيمّا) f 30, physiotherapist from Bristol, learning Arabic, q ʔ; Umm Ṭāriq, Rula (رُلى) f 58, cook, Ammani, ʔ; Abu Ṭāriq, Nabīl (نَبيل) m 63, retired bus driver from as-Salt, g; Ṭāriq (طارِق, said Ṭāriʔ by most, Ṭārig by his father) m 34, sound engineer at a small radio station, mix; Hāla (هالة) f 32, his wife, a teacher, ʔ; Jūd (جود) f 9, their daughter, ʔ; Līna (لينا) f 27, Ṭāriq's sister, pharmacist, quick, mixes English, ʔ; Khālid (خالِد) m 36, Emma's colleague at the clinic, from Irbid, mix; Mona (مُنى) f 41, the clinic's receptionist, from Cairo, Egyptian from B1.

## A2, 16 units. Serial: "خطّ سبعة" (Line 7)
The Standard Arabic reading course opens with A2 unit 1.
1 When I was small (kān with the present for used to and was doing; childhood, the neighbourhood then and now). 2 Still, already, not yet (lissa, baʕd- with endings (baʕdni), khalaṣ, ṣār-li sane hōn; ʕam and ʕammāl to recognise; daily routines). 3 The one who (illi; the returning pronoun: il-bint illi shifitha; describing people and places). 4 He said that (ʔāl inno, ḥakā-li inno, saʔal iza; orders passed on: ʔal-li arūḥ; messages and voice notes). 5 Talk, forget, walk, come [4] (verbs ending in a vowel: ḥaka biḥki, nisi binsa, mishi bimshi, ʔara biʔra, ishtara; ija biji in every tense and order; akal byākul, akhad byākhud). 6 Love, put, answer (doubled verbs: ḥabb, ḥaṭṭ, radd, ẓall; verbs with their preposition: istanna, dawwar ʕala, ḥaka maʕ, each as the lexicon gives it). 7 Teach, try, help: Forms II and III [4] (ʕallam, jarrab, ghayyar, khallaṣ; sāʕad, ḥāwal, ʔābal; the verbal noun as a noun; work and the working day). 8 Learn, meet, each other: Forms V and VI (tʕallam, tʕarraf ʕala, tʔakhkhar; tsāʕadu, tfāhamu; baʕaḍ for each other; friends and neighbours). 9 Use, wait, get happy: Forms VII, VIII and X [4] (inbasaṭ, inkasar; ishtaghal, ijtamaʕ; istaʕmal, istanna; the passive sense of VII; the office, the phone company). 10 If (iza with the past and the present; law with kān for what is not true; weather, seasons, plans). 11 At the clinic (the body, pain: rāsi biwajjiʕni, ʕindi ḥarāra; taʕbān, mrīḍ; lāzim, mamnūʕ; the pharmacy: Lina's world, Emma's world). 12 Going, coming, knowing (active participles for is doing and has done: rāyiḥ, jāy, ʕārif, sākin, msāfir, māshi, ʔāʕid, mākil; with object endings). 13 The best (aḥsan wāḥid, akbar bēt, aḥsan ishi; aktar and aʔall; comparing places and prices). 14 How much is it (100 and up: miyye, mītēn, alf, alfēn; prices and haggling; ha- for this (hal-ʔamīṣ); clothes, sizes, taking things back). 15 What do you think (baftkir inno, ʕala rāyi, ana maʕak, bilʕaks, mish mitʔakkid; mabsūṭ, zaʕlān, ʔalʔān, mitḍāyiʔ; wallāhi and akīd for emphasis). 16 Telling it all (review: a story with ṣār, baʕdēn, fajʔa; a voice note, a story told at dinner; A2 checkpoint).

Story. Ṭāriq copies the cassettes to his laptop: forty tapes Abu Ṭāriq recorded on his bus, line 7 from Abdali to Ṣweileh, between 1988 and 2003, passengers telling him things on the long run. Each tape is a voice: a student from Irbid with g and č, a woman from Nablus with -kon, a Syrian tailor with ʕam and hallaʔ, an Egyptian builder, Abu Ṭāriq's own young voice. Thread one, the tapes: Emma and Jūd log them, Ṭāriq wants a series, Abu Ṭāriq will not say why he kept them. Thread two, Emma's year: the clinic, a patient who is an old footballer, a trip to as-Salt with Abu Ṭāriq where everyone says g, a weekend in Aqaba with Lina, Ramadan evenings at the family table as social life, Lina's job interviews. They meet when the maqlūbe woman of the first tape turns out to run a small restaurant in Jabal al-Ḥusein: Umm Ṭāriq knows the name, they go to eat, and she remembers the driver who recorded her. At the end of A2 the first episode goes out on Ṭāriq's station, with Abu Ṭāriq listening in the car.
Quarters: 1 to 4 the tapes copied, the family's past, gossip, messages; 5 to 8 the clinic, the footballer, as-Salt, the phone company; 9 to 12 Aqaba, illness, Ramadan, Lina's interviews; 13 to 16 the search, the restaurant, the episode.

## B1, 18 units. Serial: "على الهوا" (On air)
1 If only (law kunt ... kān; yā rēt; regrets). 2 Before, after, when, until (ʔabl ma, baʕd ma, lamma, la-ḥatta, kull ma). 3 So that, because (ʕashān, minshān, la- with the bare present, laʔinno, ʕashān hēk). 4 Nobody, nothing, everybody (ḥada, wala ḥada, wala ishi, kull, kull wāḥid, ayy, baʕḍ; mā, mish, wala, lā ... wala). 5 It got done (in- and t- passives: inʕamal, inbāʕ, tʔajjal; ʔālu for they say; forms and offices, the written Standard notice read aloud). 6 Maybe, must (bijūz, yimkin, mumkin, lāzim for must be, akīd, ʕala ma yibdo; guessing and deducing). 7 Asking nicely and complaining (mumkin, law samaḥt, iza bitrīd, bala zaḥme; complaints to the landlord, the phone company, a garage). 8 At work (meetings, calling in sick, asking for leave; Standard emails, Ammani talk, English words in the office). 9 Telling a story well (quoted speech: ʔal-li ..., ʔultillo ...; w- with a sentence for while (ija w-huwwe biḍḥak); ṣār with the present for started to). 10 Ways of saying you (ʕammo, khālto, ḥajje, ustāz, duktōr, bāsha, Abu and Umm with a son's name; mabrūk, ʕa-s-salāme, kull ʕām w inta b-khēr, and the replies). 11 Food and hospitality (mansaf, maqlūbe, makdūs; recipes with orders; invitations, insisting and refusing). 12 Travel in Jordan (Petra, Wadi Rum, the Dead Sea, Jerash, Ajloun; booking, buses; narrating a trip). 13 Phones and media (social media, voice notes, the radio; reported speech in full; dates). 14 Friends and family (friendship, engagements and weddings as social practice, quarrels and making up). 15 Egyptian on screen (recognition: Mona; ʕāyiz, dilwaʔti, ēh, fēn, ha- for the future, the -sh of not, ج as g; dialect hear piece). 16 Standard Arabic around you (recognition: signs, forms, headlines; how Ammanis read Standard aloud; the bridge pages). 17 Voices of Jordan (recognition: g and ʔ, č in the villages, Bedouin speech, urban Palestinian -kon and -hon, Syrian ʕam and hallaʔ; who says what, and none of it wrong). 18 Back over B1 (review; B1 checkpoint).

Story. The series is a success on a small station, and Ṭāriq gets a weekly slot: each week a tape, and the passenger found today. Thread one, the people: Emma joins the team on her days off; they trace the Irbid student (now a surgeon), the Nablus woman's son in Amman, and the Syrian tailor, who has died; his daughter brings his scissors to the studio. Mona, at the clinic, knows the Egyptian builder's village. Thread two, the family: Abu Ṭāriq's memory is going; Lina is offered a job in Dubai; Emma's contract ends and the clinic asks her to stay. They meet when tape 40, which nobody could play, is repaired: it is Abu Ṭāriq and Umm Ṭāriq in 1990 on an empty bus at night, before they were engaged. At the end of B1 Emma stays a second year, and Lina says no to Dubai, for now.
Quarters: 1 to 5 the slot, the first finds, Emma's double life; 6 to 9 the surgeon, the son, offices and complaints; 10 to 14 weddings, the tailor's daughter, a trip to Petra, the radio's money problems; 15 to 18 Mona and the builder, Abu Ṭāriq's illness, tape 40.

## B2, 14 units. Serial: "خطّ سبعة، الموسم التاني" (Line 7, season two)
1 Arguing a point (bin-nisbe ilī, min nāḥye tānye, ṣaḥīḥ bas, ana mish maʕak laʔinno; working from home). 2 Softening and hedging (mumkin akūn ghalṭān bas, ʕala ḥasab, bitʔūl inno; disagreeing politely at work). 3 Idioms and proverbs (common Jordanian idioms and proverbs, each attested in the lexicon's sources; what they mean and when people use them). 4 Educated spoken Arabic (dialect grammar with Standard words, as professionals talk on air and in meetings; Standard words said the Ammani way; switching register). 5 Talking about the news (a Standard news item heard on the radio, retold and discussed in dialect; reported speech in chains). 6 Money (salaries, rent, loans, prices; figures; complaining and negotiating). 7 Health and ethics (Emma's work: explaining a treatment, persuading, a hard conversation). 8 School and young people (the tawjīhi, choosing a university, family expectations). 9 Leaving and staying (work in the Gulf and abroad told as people's stories; kunt raḥ for was going to). 10 Humour (teasing, irony, jokes and nicknames; the tone of a line). 11 A city that changes (traffic, the rapid bus, old houses, new towers; describing change with ṣār). 12 Interviews and call-ins (follow-up questions, interrupting politely, keeping the floor: ṭayyib, istanna shway, khallīni akammil). 13 Telling a long story (a speech at a family event: an opening in Standard, the rest in dialect; suspense and timing). 14 Back over B2 (review; B2 checkpoint; what next).

Story. Season two is a call-in show, and Emma, now known to listeners as the English woman who talks like a Salṭi driver's lodger, co-hosts one segment on learning Arabic. Thread one, the show: callers bring their own tapes and stories; a row over whether the station should go online only; a guest who exaggerates; a prize nomination. Thread two, the family: Abu Ṭāriq's memory comes and goes, and the tapes become the way the family talks to him; Jūd records him for a school project; Lina starts her own pharmacy and argues with her bank; Khālid and Emma. They meet at the prize evening, where Jūd plays her recording of her grandfather telling, with every g, the story of tape 40. The end: line 7 still runs; Emma, on the bus, records a passenger.

### The story: why a fresh cast
The MSA desk's cast (Nora, Sami, Huda, Musa and the others in Jabal al-Luwaybda) stays in the reading course, and the Levantine course gets its own people. Reasons:
- The learner meets the Levantine story first and the MSA story from Levantine A2. A shared cast would either spoil the MSA serials (the postcards and Musa at A1, the bakery at A2) or contradict them, since the two would be written at different times by different writers.
- The MSA cast was made to speak Standard Arabic to each other at home, which the reading course needs and which no Ammani does; recasting them in dialect would leave the same people speaking two ways to the same neighbours across two courses.
- A spoken course needs a story about talk. The cassettes bring every kind of Jordanian and Arab voice into the course as recognition, through people the learner cares about, without the course ever teaching them.
- The two worlds can meet once, lightly, if the owner wants (a caller from Jabal al-Luwaybda in B2); otherwise not at all.

## Words
- **Sources, in this order**: (1) the lexicon (`tools/lev/src/lexicon.json`), whose entries are checked against Wiktionary's South Levantine Arabic entries [KAIKKI] [WIKT]; (2) the phone app's phrase bank and conversations (330 phrases, 300 with a shāmī column; 32 conversations), rewritten to Ammani (they lean Syrian and Lebanese now: ʕam 14 times, hallaʔ 7, baddi 9 in 570 Levantine lines); (3) the MSA desk's A1 word lists mapped to their Ammani words, so the bridge runs both ways; (4) frequency, from word counts of the Jordanian and Palestinian parts of the Shami corpus [SHAMI] (counts only, no text kept), checked against the Standard list in tools/ar/vendor for shared words; (5) the topic.
- **Not used**: the MADAR corpus and lexicon, though they include Amman and as-Salt [MADAR]: their licence allows internal research only and grants no right to modify. The commercial frequency dictionary [BP] is not copied. No course, textbook or grammar is copied; they are read for scope only [AAN] [LGLA] [ALMASRI].
- **New active words a unit**: A1 about 40 (470 in all), A2 about 44 (700, 1,170 with A1), B1 about 47 (850, 2,020), B2 about 50 (700, 2,720). Words of a known root in a taught pattern, and Standard words said the Ammani way at B2, are recognition words: glossed the first time, not counted.
- **Word entries**: `x` (marked script), `tr`, `en`; nouns with `pl` and `plTr` where the plural is broken; `g` only where the form does not show gender; verbs `x` past and `pr` present of huwwe with `prTr` (`"x": "حَكى", "tr": "ḥaka", "pr": "بِحْكي", "prTr": "biḥki"`), and their fixed preposition from A2; `msa` (the Standard word, marked) from A2, shown in the look-up and the bridge table.

## The checking tools to build (tools/lev/)
1. **Gated data**: `tools/lev/vendor/kaikki-ajp.jsonl`, the South Levantine Arabic extract from kaikki.org (about 3,000 words, 4,400 senses; verbs with conjugation forms and romanizations, for example حكى ḥaka, بحكي biḥki, حكيت ḥakēt, احكي iḥki) [KAIKKI]. Gitignored like kaikki-arabic.jsonl; a fetch script records the dump date. Wiktionary bases its South Levantine pronunciation on urban Jerusalem, "largely equivalent" to Amman's [WIKT]; the known Jerusalem and Amman differences (Variety, above) are applied as a short list of rules before comparing, never silently.
2. **The lexicon** (`src/lexicon.json`, built and checked by `lex.js`): every word the course uses, with x, tr, en, pos, root, gender, plural, verb class, `q` (ʔ, g or q for words with ق), `msa`, `egy` (where B1 and B2 need it), spelling variants, band, source and frequency rank. An entry is gated when Wiktionary has the word with the same consonants and a romanization the reader tool accepts for its marks, or when the native reader has signed it (`ok` with a note) for words Wiktionary lacks. The look-up, the word lists, the typed answer variants and the bridge table are all built from it.
3. **The verb conjugator** (`conj.js`, plain JS so the desk can share it): rule-based, from the past and present of huwwe and a class: sound (katab biktub, shirib bishrab, ʕirif biʕrif), hollow (rāḥ birūḥ, ṣār biṣīr, nām binām), ending in a vowel (ḥaka biḥki, nisi binsa), doubled (ḥabb biḥibb, ḥaṭṭ biḥuṭṭ), glottal (akal byākul, akhad byākhud), ija biji, assimilated, Forms II to X and the four letter verbs. Output for eight persons (ana, inta, inti, huwwe, hiyye, iḥna, intu, humme): past, bare present, b- present, future with raḥ, negative past and present, orders (inta, inti, intu), active participle (m, f, pl), passive participle where used, and the verbal noun (Form I from data). Checked by `check-verbs.js` against every conjugation table in the Wiktionary extract, after the Amman rules; each difference is fixed in the rules or listed in `src/verb-fix.json` with a reason and the native reader's sign-off. Written to `desk/lev/data/verbs.js` for the Verbs pages, the look-up and the drill, and to the phone app.
4. **The reader** (`read.js`, shared with the desk): turns a marked line into the set of Latin readings its letters allow (kasra i or e, ي ī ē or y, ق ʔ g or q, ة e a or -it, the article assimilated or not, initial clusters) and tests a `tr` against it. Used by the gate on every line, and by the desk to accept Latin answers.
5. **The voice spelling** (`say.js`): turns `tr` into an Arabic spelling that the neural voices read as Ammani (ʔ as أ or ء, g as گ if the listening check confirms it, ē and ō by their letters, the feminine -e as the check decides, the learned q as ق). Rules per voice, with a word list `src/say-fix.json` for the misreadings the listening check finds (Audio).
6. **The form check** (`forms-check.js`, as tools/ar/forms-check.js): every marked token of a unit is a lexicon word with its endings or a conjugator form; marks that differ inside a known word are flagged; a b- present after biddi, lāzim, mumkin, raḥ is flagged.
7. **The gate's language rules** (tools/desk/gate.js, branch `lev`):
   - every SENT, word and Arabic option has `tr` and every SENT `en`, at every band;
   - marks by the course convention on every line not `fusha` or `dial` (`levCheck`: every consonant with a short vowel or sukūn except before a long vowel letter and at a pause);
   - `tr` agrees with the script (read.js);
   - ق read as g only in lines of g or mix speakers (meta.json `q`), q only in lexicon learned words;
   - no Standard Arabic in dialect lines: a list of Standard words and forms (سوف, لن, لم, ليس, الذي, التي, هذا, هذه, ماذا, لماذا, أين, case and mood endings, tanwīn outside fixed phrases) is an error outside `fusha` lines and the fixed phrases the lexicon lists (أهلًا وسهلًا, شكرًا, عفوًا);
   - ث ذ ظ only in lexicon learned words;
   - `fusha: true` lines pass the MSA rule (arCheck) and have no tr requirement beyond A1;
   - `dial: 'egy'` lines only in hear pieces of kind `dialect` from B1, each with `lev` and `en`;
   - the same `x` with two different `tr` in one chapter is an error (the clip is keyed by `x`);
   - hear and talk in every unit; `SZ.lev`; `UNITS.lev`; no digits in lines with audio.
8. **check-models.js** for lev: every writing and personal model passes its own checks as written in script and as typed in Latin.

## Desk code and the adapter
A new desk, `desk/lev/`, built like `desk/ar/` and sharing its text library (`arabiya/js/ar-text.js` for `AR.strip`, `AR.loose`, `AR.fade`) and fonts.
1. **`desk/lev/index.html`, `manifest.json`, `sw.js`, `theme.css`, `rooms.js`, `look.js`**: a theme of its own, by docs/app-themes.md and the desk theme rules (culturally real, captioned pieces by unit and story): Jordanian embroidery, the stairs and stone houses of Jabal Amman, the old bus tickets and route boards of Amman, cassette labels for the story.
2. **`desk/lev/lang.js`**: `Desk.lite({ code: 'lev', name: 'Arabic (Amman)', bcp: 'ar-JO', dir: 'rtl', app: 'arabiya', glob: 'AR', text: window.AR, conj: lev verbs, ... })`, plus:
   - `fold` and `grade` for script with the variant table (Typed answers), the Standard and Egyptian notes from the lexicon, the ق as g note;
   - Latin answers through read.js patterns made from the marks of `x` and `alts` (no Latin answer lists in the data);
   - `check` for writing (`contains` and the scene `require` in either script, with w-, b-, la-, ʕa-, il- in front);
   - `fade` for marks by band (the MSA desk's function);
   - `sound(x)`: the Latin of a line from the unit's `tr`, then from the lexicon word by word; never computed from marks;
   - `latinMode(chapter, part)`: show, tap or off by the fading table;
   - two key bars: the Arabic letters, and ʔ ʕ ḥ ṣ ḍ ṭ ẓ ā ē ī ō ū for Latin;
   - `typeNote`: "Type in Arabic or Latin letters. Vowel marks, dots and lines are never needed; 2, 3, 7 and 5 are fine." For script only items: "Type in Arabic letters. Vowel marks are never needed."
3. **desk/core/sound.js**: a language may give `latinMode`; the setting's options become By level, Everywhere, Never; the new tap mode (a reading under the line on tap or hold, kept until the page is left; a "Show Latin" switch on reading pages). Russian and the MSA desk keep their behaviour.
4. **desk/core/lesson.js and pages.js**: the type note and whether dictation takes Latin are asked of the language by band (`L.typeNoteFor(band)`, `L.dictLatin(band)`); lines with `fusha` are spoken with the Standard voice and shown with full marks.
5. **tools/desk/build.js**: the lev branch (keepMarks as for ar; speakers with `q`); **audio-list.js** emits each line's `say` from say.js; **build-audio.py** uses `say` as the text sent to the voice while the clip key stays `x`; **build-packs.js** writes `arabiya/data/packs-lev.js`; **build-lookup** and **build-search** read the lexicon and conjugator.
6. **The MSA desk** (`desk/ar`): its home says it is the Standard Arabic reading course and links back to the Levantine desk; it shows the bridge unit first to a learner who comes from Levantine; its look-up adds "In Amman: ..." from the Levantine lexicon; its A2 and B1 dialect tables and pieces take their shāmī lines from the Levantine lexicon, so both desks say the same.

## Audio
**What was tested** (13 Dec 2026, scratch only, `tools/desk/scratch/plan-lev/audio/`, 30 clips): the free Edge read-aloud voices the desk already uses (edge-tts, no key), ar-JO Sana and Taim, ar-SY Amany, and the Saudi ar-SA Hamed as a Standard reference, on Ammani lines written two ways: with ق (قُلْتِلَّك ما بَعْرِف، قَهْوِة) and respelled with أ for the glottal stop (أُلْتِلَّك، أَهْوِة), and the words قال, آل, كال, گال. Clips of one voice were compared by their sound (MFCC with time warping) and by the time from the start of a word to voicing.
**Result**:
- Both Jordanian voices read ق as a stop with a burst, not as a glottal stop: قال has 45 ms of voiceless sound before the vowel in both voices, آل goes into the vowel in 10 ms (Taim), and قال differs from آل about as much as from كال. In whole sentences the ق and أ spellings sound clearly different in all four voices, by the same margin as in the Saudi Standard voice. The voices follow the letters: written Ammani spelling read aloud gives Standard q.
- گال starts voiced at once (5 ms in Sana), as a g would; this suggests گ gives g, to be confirmed by ear.
- Dialect lines with no ق or ث (بِدّي أَروح عَالبيت هَسّا) are read without trouble; vowel quality (ē, ō, the feminine -e) could not be measured.
- These are measurements, not listening. Before any voicing, the owner or the native reader listens to the clips above and to a panel of 40 lines (below).
**The decision**:
- Voices: ar-JO Sana and Taim for the cast and the learner's models, each also at a lower and a higher pitch and pace (the desk's `_var`, as for Irish and Russian), so the cast has six Jordanian voices. Characters by rank of lines as now; Abu Ṭāriq and Khālid get the lower male variant. Tape passengers from elsewhere may take ar-SY, ar-LB or ar-EG voices, which is right for them. `fusha` lines: ar-JO voices reading Standard; `egy` lines: ar-EG.
- The voice reads `say`, the respelling from `tr` (say.js), never the display spelling. The clip key stays the hash of `x`.
- Before any unit is voiced: a panel of 40 lines (every consonant and vowel of the scheme, ق as ʔ and g, the feminine -e and -a, ē and ō, initial clusters, doubled letters, numbers) in every say spelling worth trying; a native listener marks each; say.js and say-fix.json are set from the marks; the panel is rerun after any change of voice.
**Risks**:
- The Jordanian voices are trained for Standard Arabic as read in Jordan; Microsoft says its Arabic voices predict missing vowel marks with a model trained on a diacritics corpus [MSTTS], which may re-vowel dialect words the Standard way even when marked. The listening panel is the only defence.
- Two Jordanian voices only; variants of pitch and pace stretch them but do not make new people.
- No pronunciation control: edge-tts allows no phoneme markup, so a word the voice will not say right can only be respelled or left without audio.
- The read-aloud service is unofficial and may change or stop; clips are kept in tools/desk/vendor/lev so a built course never depends on it.
- Prosody: even with the right sounds, read lines may sound like Standard Arabic read aloud rather than talk.
- Size: the MSA desk's audio is 24 MB at 32 kbit; the Levantine desk with hear and talk in every unit will be larger, and the site is near its size limit. Budget 30 MB, 20 kbit AAC as for Irish if needed.
- Recorded native voices (allowed by the house rules) for the A1 word lists, scenes and talk models would remove most of the risk; see Owner decisions.

## The bridge to the Standard Arabic reading course
- **When**: the MSA desk opens from Levantine A2 unit 1. Below that, the Levantine desk does not link to it, and the MSA desk, opened directly, says "This is the Standard Arabic reading course. Most people start with spoken Arabic." with Open anyway and Go to spoken Arabic. Existing MSA progress is kept and never locked.
- **Pace**: the Levantine home shows a "Standard Arabic reading: next unit" card; suggested, not enforced: MSA A1 alongside Levantine A2, MSA A2 alongside B1, MSA B1 alongside B2, MSA B2 after.
- **A bridge unit in the MSA desk**, "From spoken to Standard" (`tools/desk/src/ar/bridge.json`, id `a1-00`, `bridge: true`, shown first to a learner who comes from Levantine, skippable for others; the gate checks it as a short unit):
  1. Sounds and letters: ق is q, ث th, ذ dh, ظ ẓ, as written; ay and aw where Amman says ē and ō; -a and -at for -e; every letter has its vowel.
  2. Endings: case and mood endings, tanwīn, the pausal form; why newsreaders sound different.
  3. The verb: no b-, yaktubu; sa- and sawfa for raḥ; lā, lam, lan, laysa for mā and mish; the dual and the feminine plural come back.
  4. Words that change: the commonest swaps (biddi and urīdu, shāf and raʾā, iḥna and naḥnu, hāda and hādhā, shū and mādhā, lēsh and limādhā, wēn and ayna, hassa and al-āna, ishi and shayʾ, ija and jāʾa, rāḥ and dhahaba), built from the lexicon's `msa` field, each pair in both lexicons.
  The MSA A1 letters lessons get "You know these from spoken Arabic" with a short check instead of the full lesson for these learners; units 1 to 4's Latin stays for others.
- **In the Levantine desk**: a grammar book group "Spoken and Standard" (about eight pages: sounds, endings, the verb, negation, the future, pronouns and this and that, question words, word swaps); the `msa` field in the look-up from A2; B1 unit 16 and the `fusha` items in texts.
- **In the MSA desk**: "In Amman: ..." in its look-up; its dialect pieces (A2 tables, B1 and B2 pieces) in the Levantine lexicon's Ammani; its Honest note on dialect changes to "Your spoken Arabic is the Levantine course; this course is for reading and writing Standard Arabic."

## The phone app's role (Ṭalāqa, arabiya/)
One app, two tracks: Ammani by default for new learners, Standard as the reading track; the learner's existing Standard progress stays as it is.
- **Today** (shared/hoy.js) from `packs-lev.js`, built from the Levantine desk, and from the MSA desk's packs once the learner reaches Levantine A2; the position comes from `desk.lev.prog`.
- **Kalimāt** from the Levantine lexicon (Ammani words with their Latin, audio by the same voices), **Afʿāl** from the conjugator (b- present, bare present after biddi, past, orders), **ʿIbārāt** with the shāmī column rewritten to Ammani (the current one leans Syrian and Lebanese) and Fuṣḥā and Maṣrī beside it; the speak first strand in Ammani.
- Typed answers in either script, by the desk's rules; every card asks for the Arabic (the house rule); learnt is permanent.
- Storage keys stay `talaqa.`, with the track in the item ids, so the two tracks never mix.

## Grammar book and rooms
- **Grammar book**, about 45 pages, one per topic, with verb tables from the conjugator and the irregular verb tabs at the end of every tense page (the house rule): Sounds and script (5: letters, marks, the Latin, ق and the Ammani sounds, the article), Verbs (16: past, b- present, bare present, future, orders, kān with the present, participles, verbal noun, the classes, Forms II to X, passives in in- and t-, verbs and their prepositions, ija, akal and akhad), Sentences (12: no is, fī, ʕind, negation, questions, illi, inno, iza and law, time clauses, purpose, reported speech, ṣār and lissa), Words (8: gender, plurals, agreement, possessive and object endings, this and that, numbers, comparison, address), Spoken and Standard (8, the bridge).
- **Rooms**: Letters (from the MSA desk), Verbs drill (conjugator), Say it (talk prompts and scene turns by topic), Three ways (Ammani, Standard, Egyptian side by side from the lexicon), Voices of Jordan (the tape pieces by variety), Latin off (a known text without its reading).
- **Checkpoints**: a1-12, a2-16, b1-18 and b2-14 end with a practice paper in the shape of the skills (listening heard once, reading of messages and posts, a reply, a role play and a monologue as talk prompts). No exam reports CEFR levels for spoken Levantine; the papers are ours. The level check (desk/core/level.js) draws from these bands.
- **Reading shelf**: two shelf chapters per band of dialect texts (chats, posts, a radio transcript, a comic strip's lines), questions in dialect from B1, different people from the serial.

## Honest notes (on the B2 home page and the checkpoint)
- This course teaches the Arabic people speak in Amman. People in Irbid, as-Salt, Damascus or Jerusalem will understand you; you will hear differences, and the course has shown you the main ones.
- Reading and writing serious Arabic (news, forms, books) is Standard Arabic: the reading course, which you can open from Levantine A2.
- A speaking partner is needed for the speaking part; where to find one (online exchanges, a tutor, Ammanis abroad).
- The voices are computer voices checked by a native listener; real speech is faster and messier. Real Jordanian radio and podcasts every week are part of the course.
- Politics, conflict and religious dispute are left out on purpose. Religion appears only as social practice (Ramadan evenings, greetings at feasts, condolences).

## Checking: how a writer looks up a form, and what the second reader watches for
**Looking up (local data, nothing online)**: a word, its plural, its Latin and its Standard word in the lexicon (`node tools/lev/lex.js find <word or Latin or English>`); a verb form in the conjugator (`node tools/lev/conj.js <past> <person> <tense>`); Wiktionary's own entry and table (`node tools/lev/lex.js wikt <word>`); a word not in the lexicon is added with its source and goes to the native reader. Idioms only where the lexicon's sources attest them; if neither the writer nor the second reader is sure, say it plainly.

**The second reader** (one reader per two or three units, not the writer) watches for:
- Standard Arabic in dialect lines: سوف, لن, ليس, الذي, هذا, ماذا, أين, case endings, Standard words where Amman has its own (يريد for biddo, يذهب for birūḥ, الآن for hassa), Standard word order with the verb first everywhere.
- Damascus and Beirut where Amman differs: ʕam as the main present, hallaʔ, baddi, mni- for we, -kon and -hon, shi for ishi; Egyptian where it does not belong.
- The b- present against the bare present (after biddi, lāzim, mumkin, raḥ, la-, ʕashān, ʔabl ma; kān with the present), the participle where Ammanis use it (ana rāyiḥ, not ana birūḥ, for I'm on my way).
- Gender of address all through a line (inta and inti, -ak and -ik, the order to a woman in -i), and the plural to two or more people.
- Agreement: adjectives in -e for women and feminine nouns; plural things with plural or feminine singular, used consistently within one sentence.
- Spelling by the rules above, marks by the convention, Latin by the scheme (the gate checks them; the reader checks what is natural).
- English shaped Ammani: a word for word "it is important to"; English prepositions on verbs (istanna with no preposition, dawwar ʕala, ḥaka maʕ); "have" as a verb (ʕind- instead); "is" as a word.
- Who says ʔ and who says g, scene by scene.
- Dialect voices on the tapes (from A2): a line a tape speaker says in another variety carries `dial: 'irbid' | 'nablus' | 'syria' | 'egypt'` and `amm: { x, tr }`, the same line in Ammani. It is recognition only: never typed, never asked in a test, and a note explains it the first time. The gate reads it like any line (marks, `tr` read by the reader: č is چ, written `č` in tr, g is گ) but exempts it from the Ammani-only rules (g from a speaker of ʔ, ث ذ ظ outside the lexicon, Standard words), checks `amm` as an ordinary Ammani line, and refuses the flag in A1. Egyptian (`dial: 'egy'`, with `lev` and `en`, in B1 and B2 dialect hear pieces) is unchanged; an Egyptian line with no flag is still an error. The tools take č: read.js reads چ as ch (typed: tsh, ts, c, k also), say.js spells it ت + ش for the voice.
- Everything the gate cannot see: what an Ammani of that age would really say, the right word for the moment, register with older people, facts about real places.

A native Ammani reader reads each band before its audio is made, signs the lexicon entries Wiktionary lacks, signs `verb-fix.json`, and listens to the voice panel. Without that reader, the Levantine course does not ship past the A1 pilot (Owner decisions).

## Order of work
1. Owner decisions below, at least 1 to 4.
2. Data: the Wiktionary extract and the Shami counts in tools/lev/vendor; the lexicon builder and its gate; the conjugator and its check against Wiktionary; read.js; say.js.
3. The voice panel: 40 lines, every say spelling worth trying, a native listener's marks; say.js set from them. If the voices fail, the decision on recorded voices comes before any unit is written for audio.
4. Desk code: `desk/lev/` from `desk/ar/`, lang.js, the Latin modes in sound.js, the lev branches in gate.js, build.js, audio-list.js, build-audio.py, build-packs.js, the look-up from the lexicon.
5. research-levels for Levantine (docs/levantine/research-levels.md, in the MSA one's shape): what the courses and grammars cover by level [AAN] [LGLA] [ALMASRI], what ACTFL says of speaking at each level, the frequency counts, and the native reader's notes; the unit lists above may move between units after it, the units stay.
6. A1 outline (`outline.json`: cast with q, setting, serial, style rules from this file), then two pilot units (a1-01 and a1-05), the native read, the voice of those two units, the owner's read on the desk.
7. A1 units 2 to 12 in writing order, gate, second reader, native read, audio; the phone track from A1.
8. The switch: Ṭalāqa's entry opens the Levantine desk; the MSA desk becomes the reading course with its home note.
9. A2 outline and units; with them the bridge unit in the MSA desk, the "In Amman" look-up and the MSA desk's dialect lines from the lexicon.
10. B1, then B2 (or stop at B1, Owner decisions), each band outline first, pilots, then the rest, as for the other desks.

## Sources
- [ALWER] Enam Al-Wer, "New-dialect formation: The Amman dialect", chapter 25 of Christopher Lucas and Stefano Manfredi (eds.), Arabic and contact-induced change, Language Science Press, 2020, doi 10.5281/zenodo.3744549: https://langsci-press.org/catalog/view/235/2545/1853-1 (q, interdentals, j, -e, -kum, the b- present, plural gender, three generations).
- [ALWER-H] Enam Al-Wer and Bruno Herin, "The lifecycle of Qaf in Jordan", Langage et société 138, 2011 (cited by [ALWER]; the full text was not read).
- [WIKT] Wiktionary, About Levantine Arabic (South Levantine: spelling, transcription, templates): https://en.wiktionary.org/wiki/Wiktionary:About_Levantine_Arabic
- [KAIKKI] kaikki.org, South Levantine Arabic, extracted from the English Wiktionary dump of 1 Oct 2026 (3,012 words, conjugations with romanizations): https://kaikki.org/dictionary/South%20Levantine%20Arabic/index.html ; example entry: https://kaikki.org/dictionary/South%20Levantine%20Arabic/meaning/%D8%AD/%D8%AD%D9%83/%D8%AD%D9%83%D9%89.html
- [CODA] Nizar Habash and others, "Unified Guidelines and Resources for Arabic Dialect Orthography" (CODA*), LREC 2018: https://aclanthology.org/L18-1574/ ; the first CODA, LREC 2012: https://aclanthology.org/L12-1328/
- [PCODA] Habash, Jarrar and others, Palestinian Arabic Conventional Orthography Guidelines, Birzeit University technical report: https://fada.birzeit.edu/bitstream/20.500.11889/4506/1/HR15.pdf
- [MADAR] Bouamor and others, "The MADAR Arabic Dialect Corpus and Lexicon", LREC 2018, and its licence: https://camel.abudhabi.nyu.edu/madar-parallel-corpus
- [SHAMI] Abu Kwaik and others, "Shami: A Corpus of Levantine Arabic Dialects", LREC 2018: https://aclanthology.org/L18-1576 ; data: https://github.com/GU-CLASP/shami-corpus (Apache 2.0 repository of tweets; counts only)
- [BP] Tim Buckwalter and Dilworth Parkinson, A Frequency Dictionary of Arabic, Routledge 2011: https://www.routledge.com/9780415444347
- [AAN] Munther Younes, Makda Weatherspoon and Maha Saliba Foster, Arabiyyat al-Naas, Part One, 2nd ed., Routledge 2023 (Levantine for speaking and MSA for reading together; A1 to A2 or B1): https://www.routledge.com/Arabiyyat-al-Naas-Part-One-An-Introductory-Course-in-Arabic/Younes-Weatherspoon-SalibaFoster/p/book/9781138492868
- [LGLA] Christopher Hitchcock with Elias Shakkour, A Learner's Grammar of Levantine Arabic, Georgetown University Press 2025 (North and South Levantine side by side): https://press.georgetown.edu/Book/A-Learners-Grammar-of-Levantine-Arabic
- [ALMASRI] Mohammad Al-Masri, Colloquial Arabic (Levantine), Routledge: https://www.routledge.com/Colloquial-Arabic-Levantine-The-Complete-Course-for-Beginners/Al-Masri/p/book/9780415726856
- [MSTTS] Microsoft, "Azure AI voices in Arabic: improved pronunciation", 24 Dec 2024: https://techcommunity.microsoft.com/blog/azure-ai-foundry-blog/azure-ai-voices-in-arabic-improved-pronunciation/4360306
- [WIKIJO] Wikipedia, Jordanian Arabic (secondary; demonstratives, pronouns, rural g): https://en.wikipedia.org/wiki/Jordanian_Arabic
- [SHH15] and the other studies on vowel marks, transliteration and diglossia: docs/arabic/research-levels.md, Links.
- Not read in full: Al-Wer's 2007 chapter on Amman and Al-Wer and Herin 2011; the courses and grammars above beyond their publishers' pages; the Shami corpus's Jordanian size.

## Owner decisions
1. **B2**: fourteen spoken B2 units as planned, or stop the Levantine course at B1 and let the reading course carry the rest.
2. **A native Ammani reader**: hire one for the lexicon, the verb fixes, each band's read and the voice panel. The plan does not ship past the A1 pilot without one.
3. **Voices**: after listening to the test clips in tools/desk/scratch/plan-lev/audio/ and the 40 line panel, neural voices with respelling, or recorded native voices for the A1 core (word lists, scenes, talk models) and neural for the rest.
4. **Names and addresses**: the Levantine desk as Ṭalāqa at `desk/lev/` with the MSA desk renamed (for example Ṭalāqa Fuṣḥā) at `desk/ar/`, or the other way round; where existing links to `desk/ar/` should land.
5. **The cast**: a fresh cast as argued, or the Jordan cast of the MSA desk, accepting the spoilers and the timeline work; and whether the two worlds meet once at B2.
6. **The lock**: the MSA desk opens from Levantine A2 with Open anyway for anyone (as planned), or a hard lock for new learners.
7. **Latin in writing at B1 and B2**: accepted as planned, or script only from B1 for writing tasks.

## Decided (13 Dec 2026)
1. B2: yes, 60 units, A1 to B2.
2. Native reader: agents only for now (agent readers plus the Wiktionary checks); a native Ammani reader comes later, before anything is called finished.
3. Voices (14 Dec): neural voices with say.js respelling (ʔ as a hamza letter, never ق); the owner did not need the panel. The default profile stands until the native reader listens; recorded native voices stay possible later for the A1 core.
4. Names: the Levantine desk is Ṭalāqa at `desk/lev/`; the Standard Arabic desk is renamed (Ṭalāqa Fuṣḥā) and stays at `desk/ar/`, where old links keep landing.
5. Cast: a fresh cast, as argued.
6. Lock: as planned (opens from Levantine A2, with Open anyway).
7. Latin in writing at B1 and B2: accepted, as planned.

## Data built (13 Dec 2026, step 2)
`tools/lev/` holds the tools (README.md there). The Wiktionary extract (3,467 entries) and Shami counts (Jordanian 122k and Palestinian 175k tokens, counts only) sit in the gitignored `tools/lev/vendor`. The lexicon has 3,299 entries, 3,180 gated (96.4%); the Shami counts reach only 1,663 words, so bands run A1 470, A2 700 and part of B1 (493), and B1 and B2 words must come from the hand list `src/lexicon-add.json`. The conjugator (`conj.js`) covers 1,100 Wiktionary verbs and agrees exactly with 95.0% of 29,700 table cells (98.8% when the vowel after the person prefix is allowed to differ, yiktub against yoktob, an Amman choice); the rest are short-vowel differences and Wiktionary's own typos, listed by `check-verbs.js --list`. `read.js` passes its checker on all 3,177 gated entries; `say.js` is built with profiles and waits for the voice panel. Still open: the native reader's sign-off on every Amman choice (we as bi-n-, Form I sound keeping its vowel before -i and -u), and the Arabic script of conjugated forms.

## Moves after research-levels (14 Dec 2026, step 5)
From docs/levantine/research-levels.md; the units stay, these points move or are added, and the band outlines follow this list over the unit lists above:
- lamma (when) from B1 2 to A2 1; laʔinno (because) from B1 3 to A1 12; ḥada and wala ishi from B1 4 to A1 11; the past of ija and "shū ṣār?" to A1 10; iza as a fixed phrase (iza bitrīd) from A2 10 to A1 9.
- Added: the noun dual (yōmēn, sintēn) in A1 8; zayy in A1 7; hōn in A1 3; ordinals in A1 6; ʕumri mā in B1 4.
- Negation with -š (baʕrafiš, fīš, mafīš): taught for recognition (a speaker or two use it), accepted in typed answers, never asked for.
- Levels: A1 to B2 here is ACTFL Novice High to Advanced Mid.
- Frequency: lex.js now adds a final ة spelled ه in the Shami counts (264 more words with a count; numbers 3 to 10 and feminine nouns now in the bands).

## The switch (15 Dec 2026, step 8 with the bridge of step 9)
- Ṭalāqa's entries open `desk/lev/`: the phone app's Today names the Levantine desk (`desk: 'lev'` in arabiya's Hoy settings, read by shared/hoy.js); README lists both desks. The Standard desk is Ṭalāqa Fuṣḥā (title, manifest, brand) and stays at `desk/ar/`.
- `desk/ar/reading.js`: someone new below Levantine A2 unit 1 (desk.lev.* in the browser) is told it is the reading course, with Open anyway and Go to spoken Arabic; existing desk.ar progress is never held back; everyone else sees the Honest note with a link back, and a learner from Levantine gets the bridge unit first (Skip it). The look-up adds "In Amman: ..." from `DESK_LOOKUP.amman` (build-lookup-lite.js ar, from the lexicon's msa field).
- `desk/lev/fusha-card.js`: from Levantine A2, Home shows "Standard Arabic reading: next unit" with the suggested pace.
- The bridge unit `tools/desk/src/ar/bridge.json` (a1-00, four lessons and a test of 12); build.js prepends it as optional and bridge, gate.js checks it as a short unit. The word swaps are the lexicon's msa field, with the Standard word for the sense set in `tools/lev/src/msa-fix.json` (applied by `lex.js build` and `lex.js msa`).
- Still to do: the MSA A2 and B1 dialect tables and pieces in the lexicon's Ammani; "You know these from spoken Arabic" for the MSA A1 letters lessons; the Honest note on the MSA B2 home and checkpoint.
