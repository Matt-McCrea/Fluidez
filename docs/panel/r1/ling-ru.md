# ling-ru, round 1: Russian (Svobodno desk and phone)

Read in full: `tools/desk/src/ru` ch01 to ch12 (lessons, sets, stories, texts, dictation, translate, back, scenes, writing, tests), `grammar.json`; `russkiy/data` abc, letters, conversations, speak, cards, gaps-vid, gaps-dvizhenie, phrases (bar about 8 lines), words 1 to about 3000; one in three of padezhi, one in nine or more of chisla, prilag, glagoly (all its present items that name no time); verbs.js. Code read only for what the learner sees: `ru-text.js` (translit), `ru-abc.js`.
Not checked: sound clips, `outline.json`, the rest of the sampled banks, screens. `nouns.js` is build input only, not judged.
Build: phone data is generated, so change `tools/ru/src/*` (word-fix.json, phrases.txt, cards.json, vid, dvizhenie, glagoly, prilag) or `russkiy/js/ru-text.js` and rebuild. Desk data is `tools/desk/src/ru/chNN.json`.
BLOCK 16, MAJOR 19, MINOR 23 (numbered below). Ranked inside each part by gain for learners.

## BLOCK
B1. Pronunciation line of adverbs in -го. `russkiy/js/ru-text.js` line `/[оеё]го$/` turns г into в in words where it is g: много shows "mnóva", немного "nimnóva", дорого "dórava" (and недорого), строго "stróva". Seen in phrases govoryu_nemnogo, dorogo, eto_slishkom_dorogo, pomoemu_eto_slishkom_dorogo, zdes_mnogo_interesnykh_mest, u_menya_mnogo_del, ya_govoryu_poangliyski_i_nemnogo_pofra, conversations taxi and work, the words много, немного, строго, and the letter games' "how is it said". Fix: skip a list много, немного, намного, дорого, недорого, строго, убого (and дорого́го is fine). Result mnóga, nimnóga, dóraga, stróga. The desk has nimnóga already.
B2. Pronunciation of prepositions before a vowel, sonorant, в or a voiced consonant. Phone: "Ya is Ánglii", "Ya is Amériki", "f Lóndani", "f Maskvé", "f Rassíi", "F aerapórt", "f ótpuski", "f nómir", "Ras f nidélyu", "f denʹ", "F gastínitsu", "f vósimʹ", "is dóma". Right: iz Ánglii, v Lóndani, v Maskvé, v aerapórt, v denʹ, v gastínitsu, iz dóma. Over 35 lines in phrases.js and conversations.js. Cause: translit devoices в, из, без, под, над, через, от, об, перед as if they ended a phrase. Fix in `translit()`: for these words look at the first letter of the next word; devoice only before п ф к т ш с х ц ч щ; also под, над, от, об, без, через unstressed (под окном "pad aknóm"). The desk is right (v basséyn, iz Ómska).
B3. `words.js` via `word-fix.json`, wrong stress or wrong word, all A2 or common: "во́лна" should be волна́; "пахну́ть" = smell should be па́хнуть; "по́лчаса" should be полчаса́; "поло́к" = shelf should be по́лка; "сведе́ние" = information should be све́дение.
B4. `words.js` "подру́га" = "girlfriend". It is a (female) friend; a girlfriend is девушка. Phrases eto_moya_podruga has it right.
B5. ch12 a1-12-l1, stress of помочь: "помогу́, помо́жешь, помогу́т" in WORDS, in the perfective future table (last column) and the form list. They: помо́гут. (Phone verbs.js is right.) Replace помогу́т by помо́гут everywhere in ch12 and fix tr.
B6. `russkiy/data/cards.js` card pronouns, how: "The accusative and the genitive are the same for every pronoun except она́ (её)" is false, её is both. Write: "The accusative and the genitive are the same for every pronoun."
B7. `cards.js` card prilag, how: "After г к х ж ш щ ч the endings are spelt with и and е". False: ру́сское, большо́е, ру́сского. Write: "After г к х ж ш щ ч write и, not ы: ру́сские. After ж ш щ ч an unstressed о becomes е: хоро́шее, but большо́е."
B8. phrase ne_za_chto: "Не за что." tr "Ni za shto". Said like that it is "Ни за что", no way. Write "Не́ за что.", tr "Né za shta." (conversation metro has the stress, its tr should be "Né za shta").
B9. vid item "Обы́чно я ___ в семь, но вчера́ про́спал" (tools/ru/src/vid/past.json:403 "про'спал"): проспа́л.
B10. ch12, two answers right and one marked wrong. No English is shown in these choose sets.
 - a1-12-l1 "Which future?" item 1 "За́втра я ___ письмо́ Ли́де": бу́ду писа́ть is right too. Options: бу́ду написа́ть | *напишу́ | написа́л.
 - a1-12-l1 item 5 "Что ты ___ за́втра ве́чером?": сде́лаешь is possible. Use сде́лал.
 - test "За́втра я ___ письмо́": бу́ду писа́ть right. Use бу́ду написа́ть.
 - a1-12-l3 item 0 "Ли́дия ___ в суббо́ту": all three fit. Write "Ли́дия ___ в суббо́ту на по́езде. (will arrive)".
 - l3 item 1 "Вчера́ Ве́ра ___ на рабо́ту": пришла́ fits. Add "(left for work)".
 - l3 item 2 "Они́ ___ из О́мска на по́езде": уе́хали fits. Add "(arrived)".
 - l3 item 3 "Я иду́ ___ вокза́ла": от fits. Options: из | *с | к.
 - l3 item 6 "___ в сад!": Пое́дем fits. Add "(on foot)".
 - test "Анто́н ___ из О́мска": уе́дет fits. Add "(will arrive)".
B11. ch10, same fault.
 - a1-10-l3 "Pick the right word" item 0 "как ___ до вокза́ла?": дое́хать fits. Add пешко́м: "как ___ до вокза́ла пешко́м?"
 - a1-10-l1 item 0 "___ ты идёшь?" and test "___ вы идёте?": Отку́да fits. Add "(where to)".
 - a1-10-l1 item 6 and test "Ты идёшь ___?": туда́ fits. Add "(home)".
 - a1-10-l2 item 2 "Вчера́ она́ ___ в теа́тр" and test "Вчера́ он ___ в теа́тр": шла, е́хала, шёл, е́хал fit. Add "(went and came back, on foot)".
 - a1-10-l2 item 6: хотя́т в бассе́йн fits. Use хо́дит in place of хотя́т.
B12. ch11. a1-11-l2 item 4 "Э́то письмо́ ___": Ве́ре ("for Vera") fits. Add "(from Vera)". a1-11-l3 item 5 "___ взять ключ?": all three fit, add "(may I)". Item 1 "Мне ___ позвони́ть Ве́ре": add "(I need to)". Item 0: add "(must not)".
B13. dvizhenie, two right options, English is hidden behind a button: "Обеща́ю, я ___ в бассе́йн ка́ждую неде́лю" (бу́ду е́здить), "Когда́ мы бу́дем жить на да́че, мы ___ в лес ка́ждый день" (бу́дем е́здить), "Мы ___ домо́й по у́лице и разгова́ривали" (е́хали), "Когда́ Ма́ша ___ на рабо́ту, она́ уви́дела ава́рию" (шла), "Гид ___ тури́стов в музе́й" (во́дит), "Де́вочка ___ соба́ку в парк" (во́дит), "Э́тот грузови́к ___ хлеб в магази́ны" (везёт), "Ты ___ бы́стро, как спортсме́н" (бежи́шь), "Ма́ша, ___ в шко́лу пешко́м, э́то поле́зно" (иди́). Add пешко́м, на маши́не, Смотри́ or ка́ждый день as fits, or swap the distractor for a wrong person.
B14. vid, two right: "Когда́ ты придёшь, мы ___" (поу́жинаем), "…я ___ посу́ду" (помо́ю), "…я ___ обе́д" (пригото́влю), "Когда́ ты позвони́шь, я ___ газе́ту" (прочита́ю). Rewrite "Когда́ ты придёшь, мы ещё ___" etc., or swap the perfective of the same person for another person's form.
B15. glagoly, present: 108 of 215 items name no time, and other tenses of the same person are options, so several fit ("Почему́ вы мне не ___?" ве́рите, ве́рили, пове́рите, бу́дете ве́рить; "Где вы ___? В це́нтре?"; "Мы ___ вас на на́шу сва́дьбу"; "Мы ___ но́вую кварти́ру"; "Ско́лько вы ___ за кварти́ру?"; "Врач ___ мне бо́льше гуля́ть"; "Что ты ___ сего́дня ве́чером?"). The cue says only "believe · you". One fix in build-gaps.js: put the tense in the cue as vid does ("believe · you · present"), all tenses.
B16. ch08 a1-08-l1: "After ско́лько and мно́го, use the same form as after five" straight after "пять люде́й is wrong, say пять челове́к" makes learners say "много человек". Add: "мно́го люде́й, but ско́лько челове́к. Things you don't count are singular: мно́го воды́, ско́лько вре́мени." Same gap on phone card genpl (table gives only челове́к, люде́й, text says "numbers from five up"): add "пять челове́к".

## MAJOR
M1. Letter hint false: д "in italics looks like g". Russian italic д looks like ∂; only handwritten д looks like g. `letters.js` letter d, lesson 7 card; `abc.js` HAND.d and RULES.hand; ch03 a1-03-l1 NOTE. Write: "By hand д looks like an English g. In italics it looks like a curly d."
M2. ch03 a1-03-l1 "И never adds a y." It does after ь: чьи (taught in unit 2) is chyi. Write "И adds a y only after ь: чьи is chyi." Same in letters.js lesson 5 card ("The second of each pair adds a y"): "all but и".
M3. ь before a vowel is taught nowhere on the phone, though компью́тер, семья́ are asked. RULES.soft: add "Before a vowel it also keeps that vowel's y: семья́ simyá." Lesson 6 card too. (ch03 says it in half a line.)
M4. translit, other sound errors shown as fact (`ru-text.js` WORDS): по- hyphen words "po-rússki" → pa-rússki; что-то "shto-to" → shtó-ta, что-нибудь shtó-nibutʹ, когда-нибудь; мягкий myákkiy → myákhkiy, лёгкий lyókhkiy, легко likhkó; сердце sérttsy → sértse; поздно pózna, поздний pózniy; drop т in -стн-: честный chésnyy, местный mésnyy, известный izvésnyy, грустный grúsnyy, радостный rádasnyy, частный chásnyy; сервер sérvir → sérver (abc.js add a 4th field); супермаркет supirmárkit → supermárkit.
M5. ch04: "что вы де́лаете?" taught as "what do you do" (WORDS of l1, text a1-04-t2 para 2 "А вы? Что вы де́лаете? = And you? What do you do?", model of w1). As a question about a job this is English. Gloss it "what are you doing?" only, and in t2 and the model use "А вы? Где вы рабо́таете?". (Phone kem_vy_rabotaete is right.)
M6. ch10 right answers refused because the English does not say on foot: a1-10-l1 type 1 "I am going home" refuse "Я е́ду домо́й"; l2 type 0 library "Я е́зжу в библиоте́ку ка́ждый день", type 1 museum "Вчера́ мы е́здили в музе́й", type 5 pool "Иногда́ я е́зжу в бассе́йн"; test "Once a week we go to the pool" (е́здим). ch11 l3 type 0 "I need to go home": е́хать. Add "(on foot)" to the English, or add the alts.
M7. ch12 a1-12-l3 type 4 "Let's go! (on foot)" refuses "Пошли́!", the commonest, and in the phone's first phrases. Add. Type 5 "See you!": add "Уви́димся!", "Пока́!". Type 1: add "Приходи́те к нам!".
M8. ch10 a1-10-l3 type 5 "Look, Tima!" refuses "Смотри́, Ти́ма!" / "Ти́ма, смотри́!". Add.
M9. ch11 l1 type 3 and test "How old are you?": add "Вам ско́лько лет?", "Тебе́ ско́лько лет?".
M10. ch06 scene a1-06-sc1 turn 2 (which colour lamp): natural answers missing: add "Бе́лую, пожа́луйста.", "Си́нюю, пожа́луйста.", "Я хочу́ бе́лую ла́мпу.", "Я хочу́ си́нюю ла́мпу."
M11. ch08 can-do "count to a thousand" but the hundreds table skips 400, 600, 700, 800, 900: четы́реста, шестьсо́т, семьсо́т, восемьсо́т, девятьсо́т. Add the rows.
M12. prilag bank: sentences nobody says: "Мы говори́м о люби́мых бра́тьях", "Где чёрный биле́т?", "Мы идём к моему́ рестора́ну" (= towards), "Где ру́сский парк?", "Мы дово́льны чи́стой крова́тью", "Где дешёвый чай?", "Я ви́жу люби́мый магази́н". Drop all 18 "favourite" items unless with мой, "к" + thing glossed "going over to", and the colour or clean pairs that are not natural (prilag-drop.json).
M13. dvizhenie "пешко́м" items, unnatural Russian or broken English: "Yesterday I went to the museum and got very tired on foot", "came back without bread on foot", "went on a tour of the Kremlin on foot", "We used to go to this restaurant often on foot", "to pick mushrooms on foot". English: "Yesterday I walked to the museum and got very tired", "I walked to the shop, but came back without bread", "We often used to walk to this restaurant". Russian: "За́втра па́па ___ на рабо́ту пешко́м ра́но" → "За́втра па́па ра́но ___ на рабо́ту, пешко́м"; "___ на ле́кцию пешко́м и опозда́ли" drop.
M14. dvizhenie answers "езжа́й", "езжа́йте" (2 items) and verbs е́хать imperative: substandard. The desk teaches поезжа́йте. Use поезжа́й, поезжа́йте.
M15. `words.js` wrong or misleading English: потому́ "because" → потому́ что (потому alone is "that's why"); выходно́й "day off, exit" → day off; охра́на "security guard" → security, guards; сто́ящий "worth, standing" → worthwhile; шампа́нский adj. "champagne" → шампа́нское; вряд "unlikely" → вряд ли; ра́да "glad" → glad (a woman); прекра́сно "perfectly" → wonderfully; интере́сно "interestingly" → interesting (it is); во́лга → Во́лга.
M16. speak.js lesson 7 dialogue: the seller line is u_vas_est ("Do you have bread?") answered "I'm just looking". Remove that line or give it to the customer and drop ya_prosto_smotryu.
M17. ch12 a1-12-l2 rule of the instrumental omits feminine ь: "-ью" (с до́черью, ночью; the unit 6 story has за две́рью). Add a line.
M18. ch06 a1-06-l1: "-ий after к and ш" and "-ее after ш" are incomplete (хоро́ший only). Write "-ий after г к х ж ш щ ч" and "unstressed -ее after ж ш щ ч", as the same list already does for the plural.
M19. ch09 a1-09-l2 and story: rule "Что вы де́лали? Answer with the imperfective" too strict; write "usually" (Я написа́л письмо́ is a fine answer). RULES "Perfective with уже" : "уже́ with a result".

## MINOR
- abc/letters: unstressed э is said i or y: эта́ж "etásh" → itásh (ch03 a1-03-l1 table and tr; ru-text case 'э').
- abc evow "the consonant goes soft": тест, те́ннис, стресс, кафе́, оте́ль, моде́ль, интерне́т are hard. Add to RULES.evow one line: "In some foreign words it stays hard: тест, кафе́."
- "kanyéshna", "zdrástvuytye", "lyésnitsa", "shchástye" use ye where the rest of the app writes e for a soft e (net, kak dilá). Make them kanéshna, zdrástvuyti, lésnitsa (ru-text WORDS, ch11 l3 NOTE, phrases konechno, zdravstvuyte notes).
- phrase est_chtoto_podeshevle "что́-нибу́дь" has two stresses: что́-нибудь (also the alts).
- "на ча́й" in 4 gap items: на чай. No mark on a one-vowel word.
- vid 152 "Мы получи́ли все ва́ши сове́ты": все ва́ши пи́сьма (English "all your letters").
- vid cues: "throw · he" for бро́сить кури́ть and броса́ть рабо́ту: "quit". "decide" for реша́ть зада́чу: "solve".
- ch10 t1, scene turn 4, w1 model: "трамва́й е́дет до": идёт, as ch12 itself teaches for trains and buses.
- ch09 story, texts t2, translate 6: "И вдруг её не́ было" is not idiomatic. "И вдруг её уже́ не́ было" (accept both).
- ch09 story "Для чего́ он?" about a key: "От чего́ он?" (ch08 has ключ от ка́меры).
- ch09 plan lines w1, w2 mix Russian "и́ли" into English: "or".
- ch07 to ch12 tests still say "the form after нет", "the new form", "he-word", "A he doer", "finished verb": the lessons say genitive, masculine, perfective.
- ch04 l2: "писа́ть has the endings of рабо́тать" but пишу́, пи́шут have у, ут. Add "(у, ут after the ш)".
- ch01 l3 order 1, 2: "Э́то кто", "Э́то что" are right (the type set takes them). Add alts.
- ch03 story and scene: "ваш стол", "Мой стол" in an office = desk, not table.
- ch07 story, text: the postmark gives the town, not the stamp: English "postmark", Russian "штемпель", or leave ма́рка and say "on the stamp it says".
- ch05 scene, story: "Что вы хоти́те?" from a waiter is blunt; "Что бу́дете зака́зывать?" (phone) or "Что вам?".
- desk ch02 l1 and phone: борщ "shch, a long soft sh" good; say once that "shch" is only a spelling, no ch is heard.
- words.js American "mom", "apartment", "ton" against British mum, flat, tonne.
- words.js "кот" tomcat, "ко́шка" she-cat: "cat (male)", "cat".
- words.js боти́нок "shoe": "boot, shoe".
- chisla "Э́то 25 ___ (брат)", "Всего́ 31 сестра́": drop kinship with Э́то, Всего́.
- glagoly "Ма́ма, ___ за́втра в шесть, пожа́луйста" приди́: an invitation is приходи́. Use "не забу́дь, ___" or change.

## Works well, keep
Desk: rules, stress marks, gender, cases, aspect explanations, вы and ты, stories and dictations are clean; about 600 desk sentences read, the only wrong stress found is помогут. Desk grammar pages are accurate and rich (genitive plural, aspect, motion tables). Conversations are natural Russian. padezhi and vid are well built. Letter sound examples (father, skin, stop, loch, full, pleasure, yard, yonder, n of new) are right for British ears; twins and signs are well chosen; the stress, weak vowel and final voicing rules are right.
