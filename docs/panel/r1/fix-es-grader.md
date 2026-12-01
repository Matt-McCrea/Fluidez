# fix-es-grader (round 1): ling-es B1 M3 M4, method 1 and 9

Fixed
- B1 desk/es/lang.js: the gloss look-up is gone. In its place `same()`: a closed hand list (aquí/acá, allí/allá but not más allá, todavía/aún, de repente/de pronto, da igual/lo mismo, apartamento, carro/auto/coche, bus, farmacia/droguería, pelo/cabello, completo/entero, salario/sueldo, manejar/conducir form for form, bravo/enojado/enfadado only after estar and the like, después de/luego de, por/en la mañana, anoche, próxima semana/que viene, me alegra/me alegro de, creo/pienso/me parece que, ¿puede/podría?). Both sides are brought to one form and the full matcher runs again. Pairs that change gender stay with lib/match (article and adjective checked there).
- M3: por favor first or last; en la casa = en casa (not before an adjective or que); a subject pronoun before its verb in any clause (agreement checked; with the English in hand also the person); identical answers always pass (the matcher refused "El alza expulsó..." against itself).
- Hints in the note: "The model has another word where you wrote X. Yours may be right too." only for real Spanish words; "The model does not have X."; agua and hambre no longer called masculine. The core's own hint (lesson.js) already says the same.
- Cue brackets read: (to a friend), (formal), (polite), (to a stranger), (to a group); (with regalar) switches the word list off.
- Alternatives: all 5,678 typed lines read (lessons, tests, translate). tools/desk/src/es/alts.json, keyed lesson id (or <unit>-t) then English cue: 4,516 cues in use, about 7,500 patterns. Merged in build-es.js (addAlts, before placeGaps, so tests filled from lessons get them too). Every form was run through the proofreader; forms that dodge a grammar lesson's tense were cut (73). On the translate lines the brackets are written out, because pages.js bestAlt shows alternatives raw.
- M4: exact translation accepted, and "amables", "amigas", "enojado" and all the M3 list.
- Method 9, proof.js: haber + a word that is no participle; rompido, escribido, ponido, veído...; mi amigos, mis perro; tu puedes; ayer, anoche, la semana pasada + present; es (muy) bueno, raro, triste... que + indicative, es una lástima que. 0 false alarms on 69,536 lines. Also: the word "constructor" crashed the proofreader (plain objects as maps), and "no dudo que", "¿No crees que...?" are no longer flagged.
- tools/test-es-grader.js: 37 wrong sentences refused, ten slips tried on every line of the course, 218 right alternatives, proofreader pairs, no false alarm on course Spanish. About 25 s. tools/test-desk-es.js passes; gate es passes.

Skipped
- "Yo tengo hecho": tengo hecho el trabajo is right Spanish; not a closed pattern.
- Single word gaps: only aquí/acá, todavía/aún, bus, apartamento, carro. Verb tables must not take conducir for manejar. Gaps themselves belong to the content fixer (gaps/*.txt).

Needed elsewhere (not my files)
- desk/core/lesson.js lines 115 and 166, desk/core/pages.js lines 871 and 883: pass the English, `{ x: it.x, alts: it.alts, tr: it.tr, en: it.en }` (l.en in pages). Without it the matcher cannot take the other forms of "you", plata for dinero, café for tinto, and cannot tell él from ella. Other languages ignore en.
- Content that is wrong:
  - practice/c1.txt: "nadie (ha) [reclamado|reclamó]" lets "ha reclamó" pass.
  - c1-11 "No sabes [el|la] hambre que tengo": drop la.
  - b2-03 "Si tú hubieras cocinado tú".
  - fn-saludar-c1 "Madam Minister": alternative "Señor ministro"; fn-agradecer-b2 "You're an angel": [hizo|hiciste] and [Usted es|Eres] mix; nt-disponibilidad-c1 "(a man writing)": alternative atenta; nt-importancia-c1 and nt-evaluacion-general-c1: portátil for "computer".

New lines needing voices: none.
