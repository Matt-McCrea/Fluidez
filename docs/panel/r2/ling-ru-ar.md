# ling-ru-ar, round 2: Russian (Svobodno) and Arabic (Ṭalāqa)

Read in full: every `hear` and `talk` page of `tools/desk/src/ru` and `ar` (24 + 24 pages, text, English, sounds, questions, models); every other line round 1 changed there (by a JSON diff, 420 lines) and all of `tools/ru`, `tools/ar` in e24b4633; all writing prompts, models and checks of both courses. Sounds: 250 Russian phrases plus 230 hard words and word pairs run through `ru-text.js`; all 330 Arabic phrases (MSA, shāmī, maṣrī) through `ar-text.js`. 510 Russian words (177 after number 3000, 333 before), 430 Arabic words. Banks: Russian padezhi about 270 of 403, prilag 226 of 452, chisla 144, glagoly 198; Arabic afal 300, mutabaqa 130, harakat 100, jidhr 90, jumu 150, damair 40. Run on screen (8140): 10108 checks by Desk.check and Desk.grade.
Not checked: sound clips, `rooms.js`, packs, the vid and dvizhenie banks beyond the round 1 changes, letter games on screen. The phone phrase cards were read through their own code (ARItems.trOf), not photographed.

## Asked: do the desk writing checks fail for a learner? No
check-models.js is wrong, the page is right. `desk/core/core.js` D.check folds both sides (marks off, whole words). Every writing model and every "in your own words" model passes its own checks on the page as printed, with no marks, in lower case, and in Russian with е for ё: Russian 1760 checks, 0 failures; Arabic 0 failures with marks or without. check-models.js line "contains" uses `t.includes(x)` with no folding, so it reports 9 (ru) and 19 (ar) false failures. Change: load the app's text file there and fold both sides. Until then nobody can see a real failure in it.
But three real faults of the same checks are M3, M4 and M5 below.

BLOCK 2, MAJOR 7, MINOR 15

## BLOCK

B1. `arabiya/js/ar-text.js` translit(): wrong sounds, shown as the sound of a word or phrase and, in talk mode (`ar-items.js` trOf, talkPhrase; `ar-speak.js`), given as the answer. 250 of 330 MSA phrases and 223 shāmī and 223 maṣrī lines have no hand-written `tr`, so they all use it. What it prints, and what is right:
 - small alif ٰ is ignored: هٰذَا "hdhā" (hādhā), هٰذِهِ "hdhihi" (hādhihi), ذٰلِكَ "dhlika" (dhālika), لٰكِنْ "lkin" (lākin), هٰؤُلَاءِ "hʾulāʾi", أُولٰئِكَ "ūlʾika", اللّٰه "al-lh" (allāh), الْحَمْدُ لِلّٰهِ "al-ḥamdu lillhi" (al-ḥamdu lillāh). In words.js 11 A1 and A2 words (the first words of the course), in phrases 54 places.
 - the silent alif of ـُوا and ـَوْا is read: كَتَبُوا "katabūā" (katabū), كَانُوا "kānūā", تَعَالَوْا "taʿālawā" (taʿālaw). 988 forms of 11101 in verbs.js, seen on the desk verb page #/verbs/كَتَبَ (they (men): katabūā) and on the phone (card اِجْلِسُوا "ijlisūā").
 - the article after و ف ب ك: بِالضَّبْطِ "biālḍḍabṭi" (bi-ḍ-ḍabṭ), بِالْبَرْدِ "biālbardi", وَالْمِفْتَاحُ "wālmiftāḥu", وَالشِّفَاءِ "wālshshifāʾi" (wa sh-shifāʾ). Words بِالتَّأْكِيد, بِالضَّبْط, بِالْمِئَة, بِالْإِضَافَة.
 - joining alif with no vowel: مَا اسْمُكَ "mā asmuka" (mā smuka), شُو اسْمِك "shū asmik" (shū ismik), ابْن "abn" (ibn).
 - ة after alif: حَيَاة "ḥayāa" (ḥayāh or ḥayā), صَلَاة, قَنَاة, فَتَاة, أَدَاة, زَكَاة, مُبَارَاة, مِرْآة and 12 more.
 - hamza written with no vowel, as in all dialect lines, disappears: أنا "nā" (ana), إنْتَ "nta" (inta), إنْجْليزي "njlīzī", إمْتى "mtā", أَسْأَل fine but إسْأَل "sʾal". 34 shāmī and 46 maṣrī lines.
 - dialect vowels: وين "wīn" (wēn), فين "fīn" (fēn), إيه "yh" (ēh), لِيه "līh" (lēh), هون "hūn" (hōn), جوزي "jūzī" (jōzi), تَكْييف "takīīf" (takyīf), بِرَأْيي "biraʾīī". Maṣrī ج is g (27 lines, "jūzī" for gōzi) and ق is ʾ in both (33 and 38 lines: قَدّيش "qaddīsh" while the next phrase has "ʾaddēsh").
 - all case endings are kept in MSA phrases ("surirtu biliqāʾika", "qahwatun min faḍlika") while the hand-written ones drop them at a pause ("qahwa, min faḍlak").
 Change: (1) code: a letter with ٰ gives ā; final وا gives ū, ـَوْا aw; split و ف ب ك ل from ال and write "wa l-", "bi-l-" with sun letters; اسْم ابْن اثْنَان with bare ا give i, or nothing after a vowel; ة after ا gives nothing; أ and إ with no mark give a and i; (2) dialect lines cannot be computed: hand write `tr.lev` and `tr.egy` for the 223 lines (speak.json already has the form), and where there is none show no sound line and leave the phrase out of talk mode.

B2. `russkiy/js/ru-text.js` translit(), wrong sounds still left after round 1 (words taught as such): сего́дняшний "sigódnishniy" (sivódnishniy); ничто́ "nichtó" (nishtó); чу́вствуйте, чу́вствую, почу́вствовать "chúfst..." (chúst..., the first в is silent in every form, the list holds only чувство); со́лнца, со́лнцем "sólntsa" (sóntsa) and се́рдца, се́рдцем "sérttsa" (sértsa), the list holds only the first form; ье, ьо: батальо́н, бульо́н, почтальо́н "batalón, bulón, pachtalón" (batalʹyón, bulʹyón, pachtalʹyón), the y is lost; помо́щник "pamóshchnik" (pamóshnik); ску́чный "skúchnyy" (skúshnyy, as ску́чно skúshna); наро́чно, яи́чница with shn.
 Also зж and сш, жж said as one long sound: е́зжу "yézzhu" (yézhzhu), приезжа́ть, уезжа́ть "priyizzhátʹ" (priyizhzhátʹ), по́зже "pózzhy" (pózhzhy), безжа́лостный; сшить, вы́сший, сумасше́дший, происше́ствие "ssh" (shsh).
 Same in the desk text: `ch07.json` a1-07-h1 para 6 "sólntsa" (ch06 has sóntse), `ch10.json` yézzhu 4 times, payizzháyti once, `ch12.json` and `outline.json` priyizzháyti, yézzhu.

## MAJOR

M1. Round 1 drop not done, `tools/ru/build-gaps.js` line 293: `PDROP.has(q + '|' + RU.strip(a))`, and RU.strip turns ё into е, so the two entries with ё in `prilag-drop.json` never match. Still in the bank: prilag 233 Где чёрный биле́т?, 393 Где дешёвый чай? Change: strip both sides when the set is built. (русский парк and чистой are dropped.)

M2. `tools/ru/src/glagoly/pres.json` line 1302 (bank 773): О́льга говори́т по-англи́йски на телефо́не. Wrong Russian: по телефо́ну. Cue "say" there and at 677 (Я говорю́ по телефо́ну): cue "speak".
 `tools/ru/src/glagoly/imp.json` line 1036 (bank 265) Ребя́та, ___ за́втра в де́вять, wants приди́те and refuses приходи́те, which is what one says. Change: give приходи́те as `x` or the frame "не забу́дьте, ...", as round 1 did for Ма́ма. Bank 437 Вчера́ мы с А́нной ___ к О́льге: зашли́ is as right as заходи́ли.

M3. Arabic with no hamza or with ه for ة (how most people type) is accepted by every typed exercise and dictation, but not by the writing checks or by a scene reply that is not word for word one of the listed ones. On the page with ا for أ: a1-05-w1 "an I verb", a1-06-w2 like, want and أن, a1-09-w1 and w2 "a comparison" stay empty; a1-08-w1, w2 "a clock time" with الساعه. Change: in D.check compare with `AR.loose` for Arabic (Desk.lang.bare), not only fold.

M4. Writing checks whose list is too short: right answers stay unticked (tried on the page and not ticked: два литра, в час, недалеко and две минуты, год, придут, приготовила, يوم الخميس, السنة الماضية, اركبي and امشي; the rest read from the lists):
 - ru `ch08` a1-08-w1 amount: only литр, килогра́мм, кусо́к. Add ли́тра, ли́тров, килогра́мма, килогра́ммов, кило́, полкило́, гра́ммов, куска́, буты́лку, буты́лки, буты́лок, стака́н. "Два ли́тра молока́" fails, and it is the lesson.
 - ru a1-08-w2 time: add час. ru a1-10-w1 how far: недалеко́, мину́ты, мину́ту ("Э́то недалеко́", the model's own word, is not matched; the model passes on мину́т). ru a1-11-w1 age: год. ru a1-12-w1 future: приду́т, придёте, прие́дут, прие́ду, приду́, уе́дут. ru a1-09-w1 finished action: пригото́вил(а), позвони́л(а), прочита́ли and купи́ли, пошёл, пошла́. ru a1-06-w1 colour: the accusative бе́лую, си́нюю, чёрную.
 - ar `ch10` a1-10-w1 "says when": only Friday, Saturday, Sunday, أَمْسِ, الْمَاضِيَ. Add الِاثْنَيْنِ, الثُّلَاثَاءِ, الْأَرْبِعَاءِ, الْخَمِيسِ, الْمَاضِيَةِ, الْمَاضِي, قَبْلَ.
 - ar `ch12` a1-12-w1 directions: اِمْشِ, اِمْشِي, اِرْكَبْ, اِرْكَبِي, اِذْهَبِي, اِنْزِلِي (round 1 accepts these in the exercises, not here).

M5. Arabic scene `a1-09-sc` turn 2, replies 3 and on (all the Latin ones): the label "A question" is asked for, and the listed Latin replies have no question mark, so any variation of them is refused for the mark. Put ? on them or drop that check for a reply with hal or bi-kam.

M6. Alternatives round 1 added are refused in the Latin spelling the course uses. On the page: a1-10-3 item 3 "baʿda dhālika ʿudnā ilā ʿAmmān" NO (with rajaʿnā OK), "bada dhalika udna ila amman" NO; a1-10-tr1 line 6 "akhīran ʿudnā ilā ʿAmmān fī l-masāʾ" NO; a1-05-1 item 5 "yaudu min al-amal" NO ("yaʿūdu mina l-ʿamal" is taken). Cause: they were made with AR.translit: "baʿda dhlika" 9 times (small alif lost), "fī al-masāʾi" only, and short forms that nobody writes ("bad dhlik udn", "huw yaud", "sam yaish", "kan ramz"). Change: make the Latin alternatives from the course's own spelling (full form inside the sentence, pause form at the end, l- after a vowel), plain letters too. Files ch05, ch07, ch08, ch10, ch11, ch12, items in fix-ar m1.

M7. arabiya/data/gaps-afal.js, `kana` (180 of 181 items) and `mudari` (595, 109 with الْآنَ): the cue names no tense ("watch · I") and the wrong options hold the سَـ future, which makes a right sentence: كُنْتَ سَتَعْمَلُ (you were going to work), أَنَا سَأَدْرُسُ ... الْآنَ, سَتَنْتَظِرِينَ أَخَاكِ كُلَّ يَوْمٍ. The English is behind a tap. Round 1 gave the passive and the order a tense. Change in build-gaps.js: cue "used to, was ...ing" for kana, "present" for mudari, and for kana no سَـ option.

## MINOR

m1. Hear and talk sounds not in the course's spelling. ru ch02 a1-02-k1 model2 "rúskaya" (rússkaya); ch03 k1 "kúkhnye" (kúkhni); ch11 k1 "mnye" (mne), "lyet" twice (let), "dvátsatʹ" (dváttsatʹ), ch12 k1 "byez malaká" (bis malaká). ar ch03 k1 model and model2 of prompt 2 "bāb ʿalā" (bābun ʿalā), ch05 k1 "wa-ashrabu" (wa ashrabu).
m2. No sound line at all on 18 of 96 Russian and 9 of 84 Arabic talk models (ru k1 of units 1 to 4, 6, 8, 9; ar k1 of 7, 9, 10, 11), next to models that have one. The glosses of Arabic units 7 to 12 (83) and Russian 7 to 9 (17) have none either, though their texts do.
m3. ru ch08 a1-08-h1: every line of the talk is in « », with the speaker's name before it, also in the sound and English lines. No other talk has them. Remove.
m4. ru ch09 a1-09-h1: she worked in the garden all day (весь день), read and wrote there, and in the afternoon was in the shop. Write рабо́тала в саду́ у́тром, or drop весь день. Question 2 "first in the garden" hangs on it.
m5. ru ch09 k1 prompt 2 model Я чита́л кни́гу = "I was reading the book": "I read a book". ru ch06 k1 prompt 2: one asks for a lamp and the models are Я хочу́ си́ний цвет, Бе́лый цвет: give Я хочу́ си́нюю (as the scene now accepts).
m6. ru ch06 h1 speakersNote "writes a friend": writes to a friend. ch10 h1 "I drive a lot by car": I drive a lot.
m7. ru padezhi (prep) bank 56 Мы весь ве́чер говори́ли о пого́де: English lacks "all evening".
m8. ar ch06 k1 prompt 1 تَفَضَّلِي. مَاذَا تُرِيدِينَ is the waiter asking, "Please, go ahead" (or "Yes, please"), not "Here you are". ar ch08 k1 prompt 3 "whether he will visit you" wants سَتَزُورُنَا us: "visit you and your family".
m9. phrases.json: maṣrī `shouldnt_have` لِيه تِعِبْت نَفْسَك: تَعَبْت (tiʿibt is I got tired). maṣrī `cant_today` مَقَدَرْش: مَقْدَرْش. MSA sound `ismak` "mā smuk" drops the very vowel that tells a man from a woman, while `kayf_f` keeps it: mā smuka.
m10. damair poss: nonsense left after round 1: هٰذَا شَخْصُهُ (his person), وَجْهُنَا, يَدُنَا (our face, our hand), نَارُهَا, جَبَلِي, أَسَدُهَا, رِيَاضِيَّاتُهُمْ. Add to NO_POSS; parts of the body not with our, their. chisla: "У меня́ 103 сестры́", "52 ребёнка" (37, 167): `kin` still lets big numbers after У меня́; keep kin under 10.
m11. harakat: 30 items have an option no Arabic is ever written with, so it can be struck out unread: kasra on أ (أِمّ, أِنْتِ, أِنَّ, أِكَلَ, أِرْسَلَ) and kasra or ḍamma before alif (عِالِم, عُادَةً, شِاهَدَ, عِامّ). Items 2 3 6 7 16 17 26 27 33 34 51 to 56 81 82 97 98 113 119 120 134 135 138 139 150 154 162.
m12. jumu wrong options that are said: 772 مِقْلَمَات, 618 تَقْلِيدَات. Add مِقْلَمَة, تَقْلِيد to plural-ok.json.
m13. words.js Arabic: about 100 words stand two or three times with the same spelling and meaning (سَاعَة watch / clock / hour, clock, watch; صَحِيح three times; إِجَازَة three times; رَئِيس, تَارِيخ, عِيد, مُعَلِّم, طَبِيب, هَادِئ, شَاطِئ, سَمَكَة, دَجَاجَة ...). The ruling is one card per word. Merge the ones with the same meaning (رَبِيع, كَثِير, عَرَبِيّ, صُورَة, قَدِيم, خَطَأ, فَاتُورَة ...); keep real pairs (زَوْج, فَصْل, قَرْن, جِلْد, خَطّ).
m14. words.js: غَالِي and غَالٍ both "expensive", one card each: keep one.
m15. Russian words: ко́рпус "body, hull" is first "building, block (of a site)"; оте́чественный "patriotic, native": "domestic, made at home". Stress of the 510 words: all right.

## Round 1 checked
Fixed: помо́гут, не́ за что, волна́ and the other stresses, много with g, the prepositions, четы́реста to девятьсо́т, идёт for trams, уже́ не́ было, она/её card, هٰذِهِ before feminine nouns, real plurals no longer wrong (two left, m12), passive and order cues, doubled verbs, تَعَالَ, رِحْلَات, أَرُزّ, the recaps. Half fixed: the prilag drops (M1), تَـ words (M6), the sound rules (B1, B2). Nothing made worse in what is taught.

## Works well, keep
Russian and Arabic of the 48 hear and talk pages is natural, at level and consistent with the stories; questions test the meaning and only one answer is right. Case, agreement and plural items of both languages read here have one right answer each. Vowelling of the 430 Arabic words and the banks is right. The page's checker (marks and ё free) is right.
