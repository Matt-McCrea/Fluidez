# fix-ar, round 1 (ling-ar)

Tests: test-arabiya.js 35324 passed, test-arabiya-app.js 4362 checks, test-abc.js (Arabic part, run as `ar`) 384188 checks, desk gate ar PASS. New check tools/ar/checks/gaps-sane.js. Built: verbs, words, cards, phrases, convos ar, gaps, desk build, grammar, search, packs, bump-cache.

## Fixed (at the generator or source)
- B1 damair poss (build-gaps.js): هٰذِهِ for feminine nouns, plural English "These are", joining alif loses its vowel after هٰذَا, خَطَؤُنَا / خَطَئِي, nonsense nouns dropped (NO_POSS, NO_POSS_I; also collectives eggs, onions, apples, vegetables). Item carries `n`.
- B2 jumu: wrong options never real plurals. List in tools/ar/src/plural-ok.json (at: ـَات, un: ـُونَ), rule for people words (adjectives, nisba, agent patterns); those plurals are accepted typed (x). Collectives (نَخْلَة / نَخِيل, دَجَاجَة / دَجَاج...) left out. Siblings the reviewer missed added (كَبِير, سَعِيد, كِتَاب, مَكَان, عَمَل, جَوَاب...).
- M1: plural ending written ـُون in options everywhere (no tell); impossible spellings gone (stem helper, no fakes for ى ا ء words).
- M2: afal cue says "passive, past/present" and "order, you (m)".
- M3: ـَتْ / final sukūn before ال or a joining alif becomes ـَتِ / ـِ / ـُمُ (generator `elide`), 112 answers.
- M4: build-verbs.py: doubled verbs jussive يَرُدَّ, يُحِبَّ, يَهْتَمَّ, يَسْتَمِرَّ; orders رُدَّ, أَحِبَّ, اِهْتَمَّ; 679 takes يَرْدُدْ typed (x).
- M5: desk a1-12-1 paragraph and rule (أَرْسِلْ, سِرْ, قُلْ); phone card amr.
- M6: جَاءَ orders are تَعَالَ, تَعَالَيْ, تَعَالَوْا, تَعَالَيْنَ, تَعَالَيَا (verbs.js, so gaps 147/170/187 follow).
- M7: desk a1-01-3 paragraph; letters.js lesson 9 (line and word اِسْم).
- M8: ch11 translate "every week" takes كَانَ يُرْسِلُ; models a1-10-w2, a1-12-w2 changed to non-habit sentences. Story lines left (they have audio).
- m1: رَجَعَ / عَادَ, يَسْكُنُ / يَعِيشُ, أَذْهَبُ, اِمْشِي, اِرْكَبِي, الْمُعَلِّمُ added as alts (Arabic and Latin) on every typed item of ch01 to ch12 with such a verb (124 alts, 13 items).
- m2 ch03 fronted place; m3 ch09 row now فَوَاعِل (outline too); m4 ch09 scene أفضل; m5, m6, m7 (X: اِسْتَأْذَنَ; مَدْرَس cell empty) cards; m8 sukūn on تُمْ in verbs.js (gaps follow); m9 small alif of the demonstratives in all afal frames (dagger()), sukūn of الْ in the four named words.
- m10 words.js `alt` tanwin forms (غَالٍ, نَادٍ, مُحَامٍ...) and jumu x (أَيْدٍ, مَقَاهٍ...); gloss note not added.
- m11 jidhr: no option that shares a gloss word with the answer; glosses مُتَأَخِّرًا "late (how you arrive)", إِفْطَار "iftar", قُرْبَ "near (before a noun)".
- m12 harakat دُوَار: دَوَار not offered, دُوَّار instead. m13 phrases (who_that مين هَداك, biḥki, يا رَيْت, condolences أَجْرَكَ and note, يُهَنِّئُكَ, مُبَارَكٌ note). m14 convos (تْفَرَّج, مَسَاءُ, اِقْعُد). m15 آه / إيه (desk table and outline). m16 kaf say line; translit drops ʾ after the article (al-ab); rice spelled أَرُزّ in afal frames. m17 pl رِحْلَات. m18 three majhul frames dropped.

## Skipped
- m18 يُزَارُ: right and common (the museum is visited), kept.
- m10 gloss note on غَالِي: accepted typed only.
- The other 26 words with a moon letter after ال and no sukūn (القَاهِرَة, المَغْرِب...): changing them breaks their recordings; do with the next voice build (rule: moon letter after ال gets ْ).

## Left over, for others
- test-abc.js stops on russkiy/data/letters.js line 103 (apostrophe in a single-quoted string, not mine); Arabic part passes when run alone.
- desk/ar/sw.js has no bump tool I know of.

## New lines needing voices
phones: مين هَداك؟ (lev); يا رَيْت! (lev, egy); اللّٰهُ يُهَنِّئُكَ; عَظَّمَ اللّٰهُ أَجْرَكَ; conversations: أَهْلا وسَهْلا! تْفَضَّل، تْفَرَّج. (lev); لَيْش تْكَلَّفْت؟ تْفَضَّل اِقْعُد. (lev); مَسَاءُ الْخَيْرِ. اِشْتَرَيْتُ هٰذَا الْقَمِيصَ مِنْ هُنَا قَبْلَ يَوْمَيْنِ.; مَسَاءُ النُّورِ. مَا الْمُشْكِلَةُ فِيهِ?; words: رَئِيس الْوُزَرَاء, الْأُمَم الْمُتَّحِدَة, الْأُرْدُنّ (الْيَمَن has one). Desk: the shāmī cell آه / إيه in a1-01-1 if cells are voiced.
