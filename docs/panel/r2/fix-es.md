# fix-es, round 2 (ling-es)

## Fixed
- **B1.** Rule 37 is an assert in lib/match/traps/rules.ts (es, son, fue, fueron + en / a after an event noun; matrimonio, charla, festival, entierro, velorio, bautizo, recital, ensayo, carnaval, reuniones added). The pass with a note is gone from traps/index.ts. Bundle rebuilt (npm run build:lib), clásico's cache bumped (tools/bump-cache.js: sw.js, js/perf.js). This ends default O9 of docs/swarm-audit/00-lead-rulings.md ("passes with a note"; a default, never ruled by the owner): four lessons say the sentence is wrong.
- **B2.** The nine patterns, and ten more found by scanning every alternative in full (the grader itself stops at 64): las beneficios, los ventajas, esta aviso, ese clase, varios clases / variedades; acerca de el, con respecto a el, respecto a el (5 patterns in voice/b2-01, b2-09); de + el que in a gap; tú (mismo|misma).
- **B3 to B6, M2** all. c1-02 also keeps a line for the conditional perfect (a result that didn't happen); its test option habría is habrá.
- **B4** no new sound: link-audio.js has a list SAME (new spelling, recorded spelling).
- **M1** all. Siblings: about 40 further word-list entries that were Spain's (every headword labelled Spain, and ordenador, deberes, todo recto, el segundo, escaparate, ¡Enhorabuena!, Vale., parquear "(Spain)", se me da bien, tumbado, del revés, el fallo, erre que erre, estar a tope, hasta arriba, un pimiento...) are now the Colombian word, the Spain one a note in the English ("... in Spain"); vosotros and Spain examples of b2-10, b2-11 in ustedes; Spanish subtitles of 19 lessons; euros in a1-10, b1-06, b1-11, c1-01.
- **M3** as proposed, also ch183 "pandebonos para la niña", ch176 "Así la recuerdo mejor" (me la acuerdo), bank rows u48-0369 (ocho pisos) and u26-0236 (desde 1978). The inspector is Néstor Quintero (voice map, look-up).
- **M4** the speaking models, all but three texts (below).
- **MINOR** all but those below. sc-u15-a clock too.
- A dictation never offers a line that waits for its recording (build-es.js).
- lang.js: "mi hermana le parece que" was turned into "cree que" and passed; now only a mi hermana le parece que is.

## Tests
- tools/test-es-grader.js: gender of article and noun in 77,000 accepted forms and gaps, written out in full; a el / de el in all forms and lines; no Spain word as a word to learn; event sentences; le parece without a. On the old data it finds every fault named above.
- tests/lib/match: event-estar fires, its neighbour (la clase está en inglés) is not named; 544 pass.

## Skipped
- alts c1-04-t "¿[Vas a llegar|¿Llegas]": each alternative has its own ¿, written out there is only one.
- "Con mucho gusto, y gracias por la ayuda" stays in sc-u49-a, where Mariana invites (gladly); deleted in sc-u56-a.
- The other Wilsons (B1 ch090, ch123, ch124, sc-u41-c): recorded.

## Left over
- data/gaps-serestar.js line 266 (phone bank, not mine; my edit was refused): "El café ___ cerrado por la policía." => "Anoche el café ___ cerrado por la policía." / "The café was closed by the police last night."
- ch012 (A1) says Hernando first came in 1979, ch116 and ch117 (B1) that the café opened and the house was bought in 1979 (A1 ch036: 1977). C1 hangs on 1978. Recorded; for the owner.
- app/content/story (the source of tools/story-import.ts) was not touched, as in round 1.
- Texts to change together with their voice: p-a1-viajes-hotel "el taxista ha vuelto al hotel" (volvió); p-cena-especial-vocab6 and the a2-15 prompt "¿Qué bebemos?" (¿Qué tomamos?; the gate asks for a recording of a prompt); p-planes-verano "los tiquetes de tren" (bus, and its question); a2-01, a2-02 lesson lines with Sevilla; voice/a1-04 "un hermano pequeño" (menor, round 1).

## New lines needing voices (text changed, recording no longer matches)
- ch021 Faltando cinco para las seis entra al café.
- ch022 Tomás llega otra vez faltando cinco para las seis, con cara de sueño. / Jueves, cinco para las ocho.
- ch035 Faltando cinco para las doce llegaron a la oficina del notario.
- ch094 Yo estaba enamorado de ella desde 1978.
- ch096 ¿A los setenta y dos años? / Rosa abrió su negocio a los cuarenta, con un hermano que no ayudaba. / Yo puedo emprender a los setenta y dos, con dos socios que sí.
- sc-u15-a Mijo, faltan diez para las ocho. ¿Usted está nervioso? Yo estoy muy tranquilo.
- a1-09 Este teléfono es pequeño y cuesta cien mil pesos. a1-10 ¿Cuánto cuestan estos zapatos? Cuestan ciento ochenta mil pesos. a1-11 ¿Te provoca un café? a1-12 ¿Dónde está el banco? Todo derecho, y está a la izquierda.
- Speaking models: a2-02 Nací en Cali. Allí pasé toda mi infancia. / Cuando era niño, vivía en Cali. b1-01 Buenos días. A mí también me parece muy mal. Es importante que la alcaldía la limpie. b1-11 Entonces nos vemos el sábado, ¿no? b1-12 Cuídate mucho.
Until then those story chapters are read without the listen-first step, and play skips the line.

Checks: split-data, build-es, grammar, search, lookup, packs, link-audio, gate es PASS, validate-content valid, test-es-grader, test-desk-es, test-es-scenes, test-desk-practice, test-desk-lookup, test-es-exercises, check-models, test-scenes, contrasts, natural, buildit, reading-day, gloss, aliases, placement, scripts-c1, hoy all good.
