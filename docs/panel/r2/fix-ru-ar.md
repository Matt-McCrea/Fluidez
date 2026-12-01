# fix-ru-ar, round 2 (ling-ru-ar)

Rebuilt: words, cards, phrases, gaps of both phones, desk build, link-audio, grammar, search, packs ru ar, bump-cache.

## Fixed
- B1 `arabiya/js/ar-text.js`: translit written anew. Small alif, silent alif of ـُوا and ـَوْا, وَ فَ بِ لِ كَ سَ split off (wa l-, bi-ḍ-, li-l-, sa-), joining alif i or nothing after a vowel, ة after alif, ة in a pair (ghurfat nawm), hamza with no mark, Allah, alladhī, ulāʾika, bismi. New `AR.sentence`: endings inside a line, pause forms at its stops, l- after a vowel, as on the desk. Checked on all words, 11101 verb forms, 330 phrases, cards, and 2294 desk pairs (left over: one word gaps shown out of their line, and desk inconsistencies). Compared with the desk's hand sounds, real differences: none.
- B1 dialects: 223 shāmī and 223 maṣrī lines written by hand in speak.json; build-phrases refuses a dialect line without one; ar-items never computes a dialect line and leaves a phrase without one out of talk. Standard line of every phrase is now computed (m9 mā smuka, min faḍlika everywhere). Everyday dialect words in the notes are in a small hand list.
- B2 `russkiy/js/ru-text.js`: stems by rule (сегодняшн, чувств, солнц, сердц, помощн, скучн, нарочн, яичниц, ндск, стск, loan э), ничто, зж сш жж, ьо, стч, пятьдесят, из-за, про, радио. Desk text followed (19 lines).
- Tests: tools/ar/checks/sounds.js 727 pairs (MSA, shāmī, maṣrī), tools/ru/checks/sounds.js 253 pairs (test-russkiy now runs tools/ru/checks).
- M1 drops with ё; M2 (and cue "speak" or "talk" for ten siblings); kin numbers under ten, ребёнок too (m10).
- M3 `desk/ar/lang.js`: fold takes hamza-less Arabic and ه for ة in writing lists, scene replies, word comparison and the level check; typed exercises still name the slip. Regex lists too.
- M4 all named lists, and the siblings of both courses (about 60 lists); every Arabic list word also with و and, where indefinite, as an object.
- M5 ? put on the Latin replies, and a question is now also one with a question word.
- M6 broken Latin alternatives removed, right ones added for 21 items (full, pause and al- spellings).
- M7 cues "used to, was doing" and "present"; no سَـ option for kana.
- check-models.js folds as the page does, and tries each ru and ar model as people type it: 450 checks, 0 failed.
- m1, m2 (model sounds, glosses of units 7 to 12 ar, 7 to 9 ru), m3 (the sound map re-keyed, nothing to record), m5 to m10, m11 (no impossible spelling offered), m12, m14, m15.
- m4: the first line is now the recorded "Вчера́ я была́ на рабо́те." and a recorded last line keeps the length; question 1 and 2 follow. No new voice.
- m13: word-merge.json, 77 words one card. The phone already showed one card per spelling, but hid the second meaning (husband behind pair): now both meanings stand on it.

## Skipped
- m1 "bis malaká": before м без keeps its voice, biz malaká (bis sákhara is right).
- m9 cant_today: the data already has مَقْدَرْش.
- Sound lines of exercises in Russian units 7 to 12: left out on purpose there, help fades.
- бульо́н "bulʹyón": is written bulyón, as simyá and pyut are.

## Left over
- ar-speak.js has its own trOf that would compute a dialect line if one were missing (the build refuses that now): same three lines as ar-items trOf would be cleaner.
- Not seen in the browser: every slot was taken; the fold, question and grade changes were run in node with the real lite.js and lang.js.
- desk sw.js of ar and ru have no bump tool: lang.js changed.

## New lines needing voices
- desk ru a1-06-k1: Я хочу́ си́нюю.
- phone ar, maṣrī: لِيه تَعَبْت نَفْسَك؟
- phone ru gaps: Ти́ше, О́льга говори́т по-англи́йски по телефо́ну. Ребя́та, не забу́дьте, приди́те за́втра в де́вять. Ле́том мы с А́нной ча́сто заходи́ли к О́льге. New number lines of бра́т, сестра́, ребёнок under ten.
