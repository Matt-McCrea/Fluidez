# fix-ru-ar, round r3 (ling-ru-ar)

All 30 findings checked in the data; all true, all fixed except where a line below says otherwise.

## Fixed
- B1 build-gaps.js: أَب, أَخ take ـُو before the endings (أَبُونَا, أَخُوهُ), options and explanation too. No other bank, card or lesson had the wrong form.
- M1 M2 m4 m5 desk/ar/lang.js: the t of -ata may go; the joining alif may be typed (ismuka, intaqala, alladhi; also after wa, bi-); -ka and -ki are named only when that vowel differs; -at only before a word that owns it; yom, bet, raas. Also al-jum3a (al-jumʿa is said too).
- M3 desk/ru/lang.js: -ий, дц (and тц), яи́чница. Sibling, worse than the report: the masculine also counted as the plural and the neuter (novyy for но́вые, siniy for си́нее, bolshoy for большо́е, khoroshiy for хоро́шее) and the app's own kharóshyy was refused. Fixed, every ending against every other.
- M4 ar-text.js: -tu -ta -ti of the past are kept everywhere, as on the desk. Nouns (bayt, waqt, bint, shūrt) are not touched; all words and all lines of both apps looked through.
- M5 prilag: rules in prilag.json and build-gaps.js, not a list: no мой after Я and no наш after Мы (твой, ваш, э́тот instead), Мы идём к only with people, Где not with good, bad, beautiful, interesting and the like, о not with food and furniture. 450 to 397 items; what went leaves its place empty, so all others stay as they were.
- M6 lists written anew from the rules; the only other lists with words that do not exist were these two. M7 the sentence is out.
- m1 also: their wife, their husband, our season, your star, her imperative, our vowel mark, my date, your lake. These are: tomatoes, bananas, oranges, trousers too.
- m2 and the Latin lists built on it. m3, m6, m7, m8 (لَمين written so; the other sounds follow the script; ma before a verb and fī; innahārda; desk يا رَيْت), m9, m10 (also أَجَبْتُ عَلَى رِسَالَتِكَ), m11 (cause: ـَات after آ), m12, m13, m14.
- m15 to m18. Sibling of m18: the runs of three and four in ar a1-04-1 and ru a1-10-l4 broken too.
- m19 (also the sibling Ма́ма, не забу́дь, приди́), "look" for four items, m20 "be liked" for all ten, 769 out, m21, m22.

## Skipped
- Мы приглаша́ем вас на на́шу сва́дьбу, Мы горди́мся на́шим сы́ном, Мы уви́дим на́ших друзе́й (glagoly, padezhi): said so; left.
- egy hanuwṣal: a usual sound, left.

## Tests added
- tools/ar/checks/latin.js, tools/ru/checks/latin.js: the report's lists, right and wrong, and all adjective endings. sounds.js: -ta, -ti, -tu, miʾa.
- tools/ar/checks/gaps-sane.js: أَخُوهُ, These are, owners; tools/ru/checks/gaps-sane.js (new): prilag, look, be liked, 21 About you answers, every word of a list exists.

## Checks
Gates ru and ar PASS (ar 6 old warnings), check-models 1006 / 0, test-desk-lookup 930 / 0, test-desk-core 8824, test-russkiy 14195 / 0, test-russkiy-app 3445 / 0 (1 failed before the cache bump, 0 in three runs since; russkiy/js/perf.js is being changed by another fixer: bump again last), test-arabiya 83739 / 0, test-arabiya-app 4339 / 0. bump-cache both (t4e99f4a8, te2300902). Not seen in the browser.

## Left over
- desk/ru and desk/ar sw.js have no bump tool: lang.js of both changed, sounds.js of ar.

## New lines needing voices (phone ar)
- lev: لَمين هاد؟
- msa: أَنَا أَجَبْتُ عَنْ رِسَالَتِكَ مُنْذُ قَلِيلٍ.
- msa: هُوَ يُجِيبُ عَنْ رَسَائِلِي بِسُرْعَةٍ دَائِمًا.
- msa: هٰذَا أَبُونَا
- msa: هٰذَا أَخُوهُ
Russian and the desks: none. The recordings of هٰذَا أَبُنَا and هٰذَا أَخُهُ can go.
