# fix-ru, round 1 (Russian, Svobodno desk and phone)

Rebuilt: build-words, build-verbs, build-gaps, build-phrases, build-cards, build-convos ru, desk build/grammar/search/packs ru, gate ru (PASS), bump-cache (t9fc0cc4e). Tests: test-russkiy 9621 passed, test-russkiy-app 3455, test-abc ru 377609, all 0 failed.

## Fixed
- B1, B2, M4 at the cause, `russkiy/js/ru-text.js`: adverbs in -го keep g (list); в, к, с, из, без, под, над, от, об, до, по, во, со, ко, о, не are said with the next word (v Ánglii, f Maskvé, iz dóma, pad aknóm, bis sákhara, g dómu), also before a number or "..." (da 17); по-, -то, -нибудь, -либо hyphen words (pa-rússki, shtó-ta); гк гч = khk khch (myákhkiy, likhkó); silent д/т in здн, стн, стл; first unstressed э = i (itásh); сердце, шестьдесят, шестьсот, кое-что special; ye spellings (kanéshna, zdrástvuyti, lésnitsa); не́ было = né byla; a mark on a one-vowel word is kept (Né za shta). RU.unstressed no longer wants a mark on -нибудь (что́-нибудь). 80 new certain pairs in tools/test-russkiy.js.
- Desk tr (79 lines) re-derived from translit with a scratch script; phone phrases, conversations, letter games follow.
- B3 B4 M15 (word-fix.json): волна́, па́хнуть, полчаса́, по́лка, све́дение, Во́лга; подру́га friend (female); mum, flat, tonne; кот cat (male), ко́шка cat; boot, shoe; glosses of потому́, выходно́й, охра́на, стоящий, шампа́нский, вряд, ра́да, прекра́сно, интере́сно.
- B5 помо́гут (ch12); B6 B7 B16 phone cards (cards.json); B8 Не́ за что; B9 проспа́л; B16 ch08 (мно́го люде́й, ско́лько челове́к, uncountables).
- B10 B11 B12 M6 to M9: swapped the distractors the report named (ch12 l1, test, l3 item 3; ch10 l2 item 6), "(on foot)" added to the English of the on-foot items, alts Пошли́!, Уви́димся!, Пока́!, Приходи́те к нам!, Смотри́, Ти́ма!, Вам/Тебе́ ско́лько лет?
- B13 M13 M14: dvizhenie frames given пешко́м, на маши́не, сейча́с, смотри́, ка́ждый день; English made natural; one item dropped; ехать imperative is now поезжа́й, поезжа́йте (verb-fix.json).
- B14: vid "np" frames offer another person's perfective, not the same person's. B15: every glagoly cue names the tense (also per-frame cue: quit, solve).
- M1 to M3, M5, M10, M11, M17 to M19, minors: д by hand g, in italics curly (letters, abc, ch03); и adds y only after ь; ь before a vowel; evow hard foreign words; ch04 что вы де́лаете = what are you doing (t2 and model use Где вы рабо́таете?); lamp answers; hundreds 400 to 900; -ью; -ий/-ее lists; usually imperfective; "вдруг её уже́ не́ было"; От чего́ он; or in plan lines; test wording (genitive, masculine, perfective); писа́ть endings; ch01 alts; desk not table; трамва́й идёт; waiter Что бу́дете зака́зывать?; shch spelling only; на чай; все ва́ши пи́сьма; что́-нибудь; kin dropped from Э́то and Всего́ frames; all "favourite" prilag items dropped, 4 odd pairs dropped, goto frame English "heading to"; invitation Ма́ма, не забу́дь, ___; speak lesson 7 dialogue (seller line removed).

## Skipped
- B10 to B12 in part: the English is shown under every choose item (lesson.js mkChoose), so most "two right" claims were already settled by the visible English; only the distractor swaps above were needed.
- сервер sérvir, супермаркет supirmárkit: the reduced vowel is the standard reading ([ˈsʲervʲɪr]); the 4th field not added.
- через, перед, shchástye: left as they were (not certain of a change).
- ch07 postmark: kept ма́рка, English now says "on it it says ...omsk".

## Left over
- Voices needed (desk): А вы? Где вы рабо́таете? (ch04 t2); Здра́вствуйте! Что бу́дете зака́зывать? (ch05 story and scene); И вдруг её уже́ не́ было (ch09 story) and the t2 line "...а пото́м вдруг её уже́ не́ было"; Ключ был в ча́йнике. От чего́ он?; ch10 "трамва́й но́мер три идёт до остано́вки «Сад»" and the scene line "Трамва́й но́мер три идёт до са́да."; new table cells (400 to 900, с до́черью).
- Voices needed (phone): волна́, па́хнуть, полчаса́, по́лка, све́дение, Во́лга; Есть что́-нибудь подеше́вле?
- tools/convos/ru.json not touched (rebuilt only).
