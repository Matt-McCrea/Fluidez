# fix-phone, round r3 (play-phone, and the phone items of ui)

## Fixed
- B1 js/gameitems.js deckItem: a missed word (v:) or phrase (p:) comes back built by Palabras' or Frases' own builder (wordOf, phraseOf): its own level, options from its own list, every answer Frases takes; tapped until right once.
- B2 Russian: the reviewer's check ignored the cue. Glagoly and Vid show "live · you (polite, plural) · present" under every gap (seen on screen), Arabic afal too ("open · order, you (m)"), fr and nl the tense name, Irish the English (s). The real fault was Движение: its cue named only the person while the other tense stood among the options; tools/ru/build-gaps.js now adds the tense ("we · future"), rebuilt. Spanish: vgItem shows the English at once on rows with s: 1; the rows themselves are with the Spanish fixer (message sent with the reviewer's three and a scan).
- M1 (a) shared/round.js Round.byLevel: follow-ups and weak-topic picks (topicRow in fr nl ru ga ar, ofTopic in Juegos) share by level as the draw does; a "never asked" pick means never asked at the level. (b) Round.cap: misses in a row take the cap down one band at most, never below the level less one. (c) slotItem in all six: due sentences at 3, 6, 9 (and 1, 5, 10 when more than twenty wait), 4 and 8 a new sentence of the weakest topic, 2 and 7 a new one at the level: at most six old of ten. Juegos Verbs: a tense is weighed by the rows it has left that were not just dealt.
- M2 weak topic by share missed, at least four answers and two misses (all six); Round.full: no topic over three of ten in a round unless chosen (draw, slots, follow-ups, weak slot, revisits).
- M3 Irish start points in gaeilge/js/ga-items.js: gnath B1 10.1, coinn B1 8.1, saor B1 15.1; GAME_FROM for goi A2 1.1, rel A2 3.1, ma A2 4.1, aid A2 5.1, uimh A2 7.1, reamh A2 9.1, treo A2 10.1, va A2 12.1, gin A2 16.1, adh B1 5.2, saor B1 15.1 (titles of the desk's units checked). Spanish TENSE_FROM: plusc B1 3.1, impsubj B1 5.1, condperf B1 5.2, perfsubj B1 5.3, pluscsubj B2 3.1, futperf B2 3.2.
- M4 Juegos grindList: the first 250 words of the list are A1 at most, up to 800 A2 at most.
- m1 shared/abc.js: the reviewer's three lines applied as found in play-phone3/abcfix.js (look only with a look-alike set, listen asks the letter while one waits, a game may come twice when it is the only one). test-abc green in 11 runs of 11.
- m2 a right answer against the clock moves on, note or not (round.js).
- m3 typed phrases carry their four options in all six apps, so the second try in a round is tapped.
- m7 none of the learner's own phrases ready: "Your phrases are all done for today. They come back when they are due." (all six).
- m8 "Mine is right too" only on words and phrases (isPair).
- ui 10: ru and ar options in two lines get ✓ and ✗ at the end of the box (play.css); Sound settings in ru and ar are the shared switch rows; the letter hubs' Listen tile draws the speaker (abc.js). ui 13: Vlot's Play card: the red block grows to two lines under 380 px (seen at 320 and 390).

## Skipped
- ui "conversation titles English first": the phone apps already title every conversation by its English (c.en); the Spanish only titles are on the desk (ui 11, desk fixer).
- m4, m5 (Today, shared/hoy.js): not mine, see below.

## Tests added
- tools/test-deal.js (new): ten calm Verbs rounds per app and level, about three in four right: the level leads (at least half; es C1 35%, its C1 sentences are nearly all one tense), at most 15% two levels below, no tense over three of ten, at most six due of ten; byLevel, full, cap; a missed phrase tapped among phrases at its own level, typed with Frases' answers and options; the first 800 words at A2 or below.
- test-round.js: the cap floor is the level less one. test-arcade.js: the clock line.

## Measured (Verbs, ten rounds, % at A1 A2 B1 B2 C1)
es A2 10 88 2 | es B1 4 23 71 2 | es B2 0 4 33 60 3 | es C1 2 1 6 51 40 | ga A2 16 82 2 | ga B1 2 10 88 | ga B2 0 2 17 81
fr A2 9 83 8 | fr B1 0 14 86 | fr B2 (bank ends B1) 0 2 98 | nl A2 13 80 7 | nl B1 0 3 97 | ru A2 15 81 4 | ru B1 0 9 91 | ar A2 12 82 6 | ar B1 0 15 81 4.
Play measured too (not asserted): 55 to 88% at the level.

## Left over
- Irish bank (tools/ga): 49 gnath and 50 coinn rows are b A2; the desk teaches both in B1. Sent to the Irish fixer.
- Spanish verb gaps with two right tenses: sent to the Spanish fixer (s: 1 or a time word).
- m6 Juegos word options of another part of speech at B1: the word list has no part of speech beyond noun and verb; needs one in data/word-rank.js.
- m4, m5 to the Today fixer.

## Checks
Green: test-round 180, test-deal, test-memory, test-arcade, test-francais-app 1826, test-nederlands-app 1798, test-russkiy-app 3443, test-gaeilge-app 3023, test-arabiya-app 4339, test-russkiy, test-arabiya, test-francais, test-nederlands, test-abc (11 runs). test-gaeilge: 2 failures of the Irish fixer's (its new coinn check before its rebuild; desk a1-03-l2 Seo í Nóra). Caches bumped in all six; the Irish fixer bumps gaeilge again after its rebuild. Seen at 8141: Vlot home at 320 and 390, Russian marks.

## New lines needing voices
None.
