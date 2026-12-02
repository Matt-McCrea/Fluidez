# ling-ru-ar, round 3: Russian (Svobodno) and Arabic (Ṭalāqa)

Read in full: the eight new lessons and their 32 test items; all 80 About you items (prompt, lists, model); all meaning items of the Russian lessons and the new ones of the Arabic (78) with sound and options; every other changed line of `tools/desk/src/ru` and `ar` and of `tools/ru`, `tools/ar` (JSON diff e24b4633 to c17015e7, 440 lines; the long lists of Latin alternatives only by a script); all 330 Arabic phrases with all 446 hand-written shāmī and maṣrī sounds; all 205 of `desk/ar/sounds.js`; `RU.translit` on 210 phrases (290 to 499) and about 450 hard words; `AR.sentence` on 330 phrases and about 440 words.
Latin: 204 Russian and 199 Arabic answers of mine through the real lang.js (node, lite-run), plus every feminine word and every joining alif of the typed Arabic course.
Phone items (r1 and r2 name counts, not items, so a few may be read twice): Russian 412 (glagoly 198, prilag 113, padezhi 68, chisla 33) and 416 words; Arabic 420 (afal 112, jumu 90, mutabaqa 66, damair 42, jidhr 52, harakat 65) and 221 words.
On screen (8140): only M7 and the text of m2, because the driver's queue was 20 long. The rest is from the data and from the app's own code run in node; the About you ticks from D.check (whole words) and the lists.
Numbers are positions in the file's array, from 0.

BLOCK 1, MAJOR 7, MINOR 22

## BLOCK

B1. `arabiya/data/gaps-damair.js` (tools/ar/build-gaps.js, damair poss): the wrong form of brother and father is the right answer, and it is recorded. 185 هٰذَا ___ "his brother" wants أَخُهُ; right is أَخُوهُ. 135 "our father" wants أَبُنَا; right is أَبُونَا. 184 (my brother) has أَخُكُمْ, أَخُهُ, أَخُكِ as options. The phone's own card and desk a1-04-1 teach أَخُوكَ, so the game refuses what the lesson teaches (أَبُوهُمْ, أَخُوهَا stand right elsewhere on the phone). Change: for أَب and أَخ use أَبُو / أَخُو + كَ كِ هُ هَا نَا كُمْ هُمْ (my: أَبِي, أَخِي); explanation "أَب and أَخ take a long ū before the ending: أَخُوهُ." Rebuild audio keys of the two lines.

## MAJOR

M1. `desk/ar/lang.js` ending(): a feminine word in -ata is refused when typed without the t, though "the last vowels are never needed". Cause: `/^(.*a)(t[aiu]n?)?$/` is greedy, so for "qahwata" the group takes everything and the t is demanded (-atu, -ati, -atun are fine). Reproduced: "uridu al-qahwa al-barida" for أُرِيدُ الْقَهْوَةَ الْبَارِدَةَ: NO, "al-qahwa: check the spelling". In the course now: a1-06-3 type 7 "khamsa ashara dinaran", a1-09-tr 3, a1-10-4 type 4 "dafaa khamsa dananir", a1-10-tr1 line 0 "rakibna l-hafila ila s-Salti amsi", a1-10-d1 line 1; and every scene reply and writing list, which have no Latin list. Other items pass only because somebody listed the spelling. Change: `/^(.*?a)(t[aiu]n?)?$/`. Put "uridu al-qahwa" and "khamsa ashara" in tools/ar/checks/latin.js.

M2. Same file: the joining alif. "ma ismuka" is refused wherever it is not listed, and the reason is false: "-ka is to a man, -ki is to a woman" (the ending was right). Reproduced: مَا اسْمُكَ؟ as a plain line; in the course a1-01-d line 8 "ismi Nura. ma ismuki?", a1-08-tr 2 "yarifu l-jiranu ismahu", a1-11-tr1 line 2 "thumma intaqala", a1-12-1 type 5 "uktubi ismaka". Change: in word(), where the Arabic word starts with ا that is not the article, allow `[iu]?` before the first letter. The -ka / -ki reason only when the vowel after k differs.

M3. `desk/ru/lang.js` pat(), units 1 to 6, where the adjective endings are the lesson:
 - taken as right: "khoroshee" for хоро́ший, "eto khoroshee dom" for Э́то хоро́ший дом, "sinee" for си́ний, "malenkee" for ма́ленький. The neuter typed letter by letter counts as the masculine (и may be ee and й may go). Change: no ee for и before й.
 - refused: "russky", "malenky", "kharoshy", "lyogky" for -ий, the way English writes these words (novy for но́вый is taken). Change: final ий is `(?:iy|ij|ii|i|y)`.
 - refused: "dvatsat", "tritsat", "odinatsat", "dvacat". Change: д before ц `d?` or `t?`, in and after дц `(?:ts|c|tz)`; the double н of оди́ннадцать may be one (it is), so only дц is missing.
 - refused: "yaishnitsa" (the app's own sound has sh): add чн of яи́чница as /^ч(?:но|на|ни)/.

M4. `arabiya/js/ar-text.js` pausal(): the -ta and -ti of the past fall off, so the sound no longer tells a man from a woman. Phrases 22 `law_samaht` and 23 `law_samahti` both show "law samaḥt" under "to a man" and "to a woman". Also "mādhā faʿalt?", "hal fahimt?", "ayna kunt?" for both. The desk keeps them by hand ("limādhā ḍaḥikta?", "limādhā ḍaḥikti?", "rajaʿta?", and -tu: "wa ḍaḥiktu."), as round 2 kept smuka. Change: keep a final short vowel after ـْت of a verb (letter ت with fatḥa or kasra, not ة, word over 3 letters). Then shabiʿt, taʾakhkhart ("I", -tu) either way, but one way: the desk has -tu.

M5. `gaps-prilag.js` (tools/ru/src/prilag, frames × nouns): sentences no Russian says, after two rounds. r1 M12 named six and six were dropped; the frames still make them.
 - "Мы идём к" + place means towards: 288 298 317 320 327 337 339 363 364 370 371 379. Give that frame to people only.
 - мой, наш where Russian needs свой, the exact mistake of English speakers: 6 7 25 32 83 139 155 156 238 272 313 339 340 356 368 389 390 413 414 431 447 (Я звоню́ моему́ дру́гу, Я ви́жу мой суп, Я о́чень люблю́ моё мя́со, Мы дово́льны на́шей страно́й). Use no мой after Я and no наш after Мы in the same frame; take твой, ваш, э́тот.
 - nonsense: Где with 9 65 168 297 310 323 380 (Где холо́дная страна́?, Где ста́рые города́?, Где краси́вый брат?); Мы говори́м о with 161 165 271 372 389 406 410 414 417 423 424 431 437 444 (о чи́стых стола́х, о тёплой воде́); 45 Здесь нет плохо́го ма́льчика, 201 нет дли́нной ша́пки, 365 Я ви́жу тёмные вокза́лы, 373 Я о́чень люблю́ больши́е ба́нки. Add to prilag-drop.json, or mark nouns "not with Где", "not with о".

M6. `tools/desk/src/ru/ch06.json`, About you of a1-06-l1 and a1-06-l2: the list of adjective forms was made by a machine and holds words that do not exist: большый, хорошый, хорошое, плохый, синый, синая, синое, синую, белий, новий, новие, красивий, чёрние, красняя, голубяя. "Мой дом большый. Кухня синая." is ticked, "Я ви́жу си́нюю ча́шку" is not (синюю, большие is there). In l2 the label "a colour" is ticked by новый, интересный, молодой. Change: write the real forms (hard, and after г к х ж ш щ ч и; си́ний soft: синий синяя синее синие синюю синей), and in l2 colours only.

M7. `tools/desk/src/ar/ch08.json` a1-08-4, p after the table: "Month names never end in -n." Five in the table end in -n (كَانُون, نَيْسَان, حَزِيرَان, تِشْرِين). Write "Month names take no -n at the end: <b>فِي مَارِس</b>, not فِي مَارِسٍ" or leave it out.

## MINOR

m1. damair poss nonsense left (r2 m10 named others): 282 to 284 سُورِيَّتُهُمْ "their Syria", 273 274 لُبْنَان, 293 إِنْسَانُنَا "our human being", 302 303 شَمَالِي "my north", 287 جَنُوب, 288 to 290 شَرْق, 253 to 255 سَحَابَة. Add to NO_POSS. 238 239 "This is his potatoes": "These are".
m2. `AR.translit` of مِائَة is "miāʾa", خَمْسُمِائَة "khamsumiāʾa" (miʾa): a1-09-4 says of it "The sound is the same", and with the setting "Everywhere" the reading beside it says otherwise. Rule: مائ is miʾ. The Latin alternatives of type 6 built on it (khamsumiāʾati, khamsumiaa junayh, khams miaa junayh) should go.
m3. Broken Latin alternative, same fault as r2 M6: a1-12-4 type 3 "miftah l-ghurf min fadlika", "miftah al-ghurf min fadlika": ghurfa. The check of the whole course found no other.
m4. Latin Arabic: the plural typed for the singular is taken: "indi sayyarat", "tawilat", "muhandisat" for سَيَّارَةٌ, طَاوِلَةٌ, مُهَنْدِسَةٌ. Take -at only where another word follows.
m5. Latin Arabic refused: "yom" for يَوْم, "bet" for بَيْت, "raas" for رَأْس (aʾ may be aa). yom al-jum3a is how everyone types it. Add o to aw, e to ay, and a second a before ʾ.
m6. `desk/ar/sounds.js` and phrases 160: هَلَّق "halla": hallaʾ (ق is ʾ, as in ʾaddēsh).
m7. Phrase 135 shāmī طاوْلِة لَشَخْصين "ṭāwlit la-shakhṣēn": -it is only before a noun it owns; ṭāwle la-shakhṣēn.
m8. Script and sound disagree, shāmī: 98 لِمين "la-mīn" (write لَمين), 41 مُشْكِلة "mushkle" (mushkile), 286 مِنوصَل "mnūṣal" (minūṣal), desk يا رِيت "ya rēt" (the phone has رَيْت). ما is mā in "mā baʿrif", "mā fī" and ma in "ma bḥibbu", "ma fī" (225): one way. النَّهارْدَه is innahārda and, desk a1-08-4, in-naharda.
m9. Phrase 241 shāmī alternative أنا موافق is "I agree", not "You're right": remove.
m10. Afal 1833 يُجِيبُ عَلَى رَسَائِلِي: عَنْ, as 733 and 2295 have.
m11. jumu 641 option مِرْآَات is a spelling Arabic does not have: مِرْآت or drop.
m12. a1-09-4 choose 2 needs مِئَتَيْ (after بِ) and the lesson gives only مِئَتَانِ, مِئَتَا. Add a line: after بِ, مِئَتَيْ and أَلْفَيْ.
m13. a1-12-4 ex 3 "at the second platform": "on platform two"; the options say "at platform one". Write "on platform" in all.
m14. a1-12-4 About you: أنا بريطانية and أنا مهندسة, what units 1 and 2 teach, tick nothing (only أنا من, أعمل, جنسيتي, مهنتي). Add نا-forms: "أنا مهندس(ة)", "أنا طالب(ة)", "أنا مدرس(ة)", "أنا بريطاني(ة)"; or a regex أنا plus a word.
m15. Russian a1-10-l4 About you "nights": день ticks on "Добрый день!". Remove день.
m16. Russian About you lists too short: a1-08-l2 time (в де́вять, в шесть, as its own item 5 says; add the hours and полови́на); a1-07-l1 "someone else has" only у него, у неё, у нас, у них, though the prompt says a friend or your family (у Ве́ры, у моего́ дру́га): use a regex у + word; a1-12-l3 invite пойдёмте, давай, давайте, and увидимся; a1-09-l2 got done позвони́л(а), встре́тил(а), поза́втракал(а).
m17. Russian a1-03-l3 "where the thing is" is ticked by the в of "Я живу́ в"; a1-06-l4 "now, with в" by any в. Ask for two в or на (regex), and for сейчас or сегодня.
m18. a1-06-l4 Read and pick: the right answer of items 0 to 3 is the last option four times running, and the options are not shuffled. Move two.
m19. glagoly 265 Ребя́та, не забу́дьте, приди́те за́втра в де́вять: not said (не забу́дьте прийти́). It was round 2's way out; drop the item. 541 посмотре́ла в окно́: cue "look", not "watch".
m20. glagoly 769 Где мы сиди́м? Здесь хорошо́? ("Is it good here?") and 45, 341 "please · he", "please · it": 769 drop; понра́вится, понра́вилось cue "be liked".
m21. words.js отли́чно "splendidly": "great, excellently" (a first-weeks word). матро́с "deckhand": sailor.
m22. a1-10-l4 alternatives of "Where is the post office?" and a1-11-l4 of "Where is the chemist's?": add Где по́чта нахо́дится?, Где апте́ка нахо́дится? a1-11-l4 "I feel ill": add Мне нехорошо́.

## Round 2 checked
Fixed: B1 (both Arabic sound lines and dialect lines), B2, M1, M2, M4 (lists), M5, M6, M7, m1 to m6, m11, m12, m14. Half fixed: M3 (Latin, M1 above), m10 (m1 above), m13 (done; real pairs stay). Made worse: nothing taught; new faults of the fixes are M1, M2, M3, M4, M6, M7, m2, m3.

## Works well, keep
- The eight lessons: Russian and Arabic, stress, vowelling, case and number agreement, and the sound lines are right in every sentence but those above; level and order fit, the shāmī and maṣrī cells are real speech.
- Meaning items: one right answer in all of them. `RU.translit` had no wrong word in 210 phrases and 450 hard words; the 446 dialect sounds are right but six.
- Latin, my spellings: Russian 102 of 107 loose ones pass, 89 of 97 wrong ones are refused; Arabic 84 of 92 and 103 of 105. Case, agreement, plural and verb banks: one right answer each.
