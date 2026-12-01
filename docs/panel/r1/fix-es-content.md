# fix-es-content, round 1 (Spanish desk content)

## Fixed
- **Gaps (B2, B4, B5, B6, M1, M2, M8, method 4 and 5).** Every gap of every lesson and unit test is now written by hand in tools/desk/src/es/gaps/a1.txt to c1.txt: sentence, answer, also right, English. build-es.js reads only that (no probes, no bank rows by a shared word); the gap sets are out of src/es/voice. 1,236 gaps, all with an English sentence. No bracket gives the answer (the build stops if one does), no Spanish grammar talk, Colombian words and places. The 39 off-topic sets are new sets of 6 to 10 gaps that practise the lesson, and their unit tests have 1 to 5 further ones that are not in the lesson. B6 rows: prompts closed by the English, or synonyms added. Unanswerable items (suspendida, techo, López) are gone or have alts.
- Unit tests: no bank sentences any more. Short tests are filled with the lessons' own typed sentences (3 to 14 words, on topic, with their alts). Last lessons of long units are no longer cut off: the second choose item of the fullest lesson goes first. a1-17 has 14 items (was 6), a2-16 19 (was 9); all others 18 to 24.
- B2, B4 also at the source (data/strand-lessons.js, re-split); the line "¿Cuántos años tienes? Son veinte" is gone.
- B3: a1-12 command tabs are decir, hacer, ir (vamos), poner, salir, ser, tener, venir, dar.
- M5: set deleted. M6: Spain labels and donde + subjunctive, Si hubiera sabido, con todas las camisas (c1-01, c1-12).
- M7: the 11 unrecorded story lines in b2.js, c1.js and the library passage a2-viajes-tren (Colombian clock; "cuarto para" forms accepted in sc-u09-a too). Reworded so that the dictation lists keep their recorded lines (checked: nothing recorded was lost).
- M8 rest: por-para examples in pesos and Colombia; Si te provoca.
- MINOR: vos in Cali and the Valle; hermano menor, ¿Hombres o mujeres?; en la mañana; hubiera aceptado; sentirse mal, pasar el examen; r after l, n, s; "If only" gap dropped with its set; ¿Para qué necesitas el computador? (computadora accepted).
- Method 10: each scene turn now has `s`: the speaker when the line named one (B2, C1: the name is taken out of the line), '' otherwise. Recorded A1 to B1 lines keep the name in the text.
- Method 13 Spanish: a1-01 "What's her name?" replaced by a question about Mucho gusto; "Toc, toc, toc", "No, no", "Bogotá, domingo" out of back translation; opening mark gap gone.
- Gate: a Spanish gap without English is an error.

## Skipped
- computadora in the stories: right everywhere in Latin America, most lines are recorded (A1 to B1), half a change would be worse.
- M4: the model of the Simón line is left to the other fixer (alts).
- B5 bank row (vivieren) stays: that row is about recognising the form; it is not in the desk any more.
- Lesson order, longer B1 texts, thin C1 lessons: other findings.
- a1-01 presente tabs keep haber (hay is taught there).

## Needed elsewhere
1. **desk/core/pages.js** (part:scene, function npc): use the turn's speaker, else the guess stays wrong:
   `var who = t.s != null ? t.s : speaker; if (who) { var sp = D.el('b', 'small', who + ':'); ...`
2. The alts merge must also reach out.test (type items copied from lessons): place it before placeGaps(out, c) in build-es.js, or on both.
3. juegos/sw.js and sw.js cache versions are stale (validate-content.js): bump-cache at the end.
4. js/lessons.js line 166 still lists haber, poder, querer as command tabs for the old app.

## To re-record (text NOT changed yet; change text and voice together)
| file | now | new |
|---|---|---|
| data/story/a1.js ch021 | A las seis menos cinco entra al café. | Faltando cinco para las seis entra al café. |
| data/story/a1.js ch022 | Tomás llega otra vez a las seis menos cinco, con cara de sueño. | Tomás llega otra vez faltando cinco para las seis, con cara de sueño. |
| data/story/a1.js ch022 (and dictation a1-08) | Jueves, ocho menos cinco. | Jueves, cinco para las ocho. |
| data/story/a1.js ch035 | A las doce menos cinco llegaron a la oficina del notario. | Faltando cinco para las doce llegaron a la oficina del notario. |
| data/scenes/a2.js sc-u15-a t1 | Mijo, son las ocho menos diez. ¿Usted está nervioso? Yo estoy muy tranquilo. | Mijo, faltan diez para las ocho. ¿Usted está nervioso? Yo estoy muy tranquilo. |
| voice/a1-04.json nt-familia-a1 | Sí, dos. Una hermana mayor y un hermano pequeño. (alone and after ¿Tienes hermanos?) | Sí, dos. Una hermana mayor y un hermano menor. (both lines) |
data/scenes/a1.js sc-u09-d t2 (llegas a las seis menos cinco) is never served: text only.

Checks: build-es, grammar, search, packs, gate es PASS; test-desk-es, scenes, aliases, arcade, reading-day, gloss, known all good; split-data up to date. tsx gate: its errors are old (dashes in apply.js, option lengths), none from this work.
