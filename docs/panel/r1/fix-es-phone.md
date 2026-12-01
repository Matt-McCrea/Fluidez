# es-phone fix log, round r1

Fixed (sources, then rebuilt: build-verb-gaps, es/build-gaps, phrases build + build-phrases, build-frequency, bump-cache juegos)
- B7 tools/verbgaps/raw/perfsubj.json: the "cuando / en cuanto / después de que / hasta que ya" items no longer offer the present subjunctive (right Spanish) or the perfect indicative (right as a habit) as wrong; they offer the pluperfect indicative, the pluperfect subjunctive and the future perfect. The "para + date" items (11) and "Cuando llegue el taxi, espero que ya ___" also lost the present subjunctive (pague, hagas are right there). "También vale el presente de subjuntivo" notes removed. "Cuando ya ___ (poner) las decoraciones" rewritten: "avisamos a los invitados" / "Once we've put up the decorations, we'll let the guests know."
- B8: "Aunque ___ razón, no firmo." dropped (both answers right).
- M9: "El café ___ cerrado." (fue and estaba) dropped; authored B1 "El café ___ cerrado por la policía." => fue (tools/es/src/gaps/serestar.json).
- M10 tools/phrases/src: Perdón, señor alt Disculpe, señor; ¿Puedo usar su baño? no alt; Me robaron la billetera (alt cartera); ¡Perfecto!; Que la pases bien (alts Que lo pases bien, Que lo disfrutes).
- MINOR verb gaps: "Con ...:" now "With ...:"; "Pedido a / Advertencia a X" now "Said to X" with X in English (66 impneg items); siesta item why_en fixed.
- MINOR ES_GAPS English: "retired in 2019" and "twice" removed.
- MINOR word-rank (tools/freq/glosses.json, overrides.json): egoísta = selfish person; mija, parce, socorro = help, comando, cartera = handbag, la colega note; zapatillas, aseos, apetecer marked Spain (sp); suspender = to suspend (the fail sense left only in the phrases, which glosses cannot reach); la prosa, las sandalias.
- Siblings: tools/es/src/gaps/drop.json (61 sentences) drops items where the gap alone allows two right answers: mood after cuando / mientras / aunque / cada vez que, relatives (hay un café que abre/abra), mixed conditionals (Si yo fuera tú, habría hablado), preterite vs imperfect without cue (empezaba a llover, miré la puerta, vine a ver), ser vs estar with adjectives taking both (serio, nervioso, rico, grande, muy lista, tranquila, Bogotá fría, la clase está en), por vs para (por no llegar, por la mañana, por siempre, estar para colgar, falta por terminar), possessive vs article with body parts, unspecified-gender pronouns (Le/La llamé, Préstame/Préstamelo, Cómprame/Cómpramelo). Also "sé" option replaced by "supiera" in "Te aviso en cuanto ___".
- Test: tools/test-arcade.js new block (dropped sentences stay out, perfsubj options, no Spanish at the start of explanations, the five phrases).

Skipped / left over
- Items whose English is only a peek hint but where a second answer is possible (e.g. perfsubj "Dudo que ya ___" with present subjunctive offered as wrong) left: the tense meaning differs and the English shows after the answer.
- b2-18 "¡Quién pudiera quedarse en la cama!", computador/computadora, and all desk MINOR items: desk files, not mine.
- Phrases with "suspender un examen oral" etc. still say fail; phrase glosses are not overridable from glosses.json.

New lines needing voices: ¡Perfecto! ; Me robaron la billetera ; Que la pases bien. Rewritten verb-gap sentence (probably unvoiced): Cuando ya hayamos puesto las decoraciones, avisamos a los invitados.
