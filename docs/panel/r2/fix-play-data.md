# fix-play-data (round r2)
Fixed
- 4: raw <i> in 12 Irish choose questions (ga ch63, ch64, inline.json; Irish line now in curly quotes). gate.js now errors on any tag in q, x, en, bad, prompt, model, why or options of any item, all six desks (only ga had any).
- 5 ga b2-12-l3: model had 4 sentences by the page's count (a full stop inside quotes does not split); one sentence added (ch58.json). check-models now counts as the page does.
- 5 es: eight one-sentence tasks had the default 15-word minimum. Added an explicit minWords (3 to 6) in data/writing.js, so max = 2 x min fits the model; w-question model now "¿Dónde vives ahora?". Phone grader also gets the minimum.
- check-models.js: every writing model meets its own minWords/maxWords field and checklist, all six languages (5385 checks, 0 failed).
Rebuilt: es (build-es, build-packs, link-audio), ga (build, build-packs, link-audio). Gates: ga, fr, nl, ru, ar pass; es has 1 error [a2-08] fewer than 4 test questions on nw-banco-celular-a2 (not from this work; es voice/test sources belong to another fixer).
Skipped (not my files / core): 1-3, 6-10, 14-20 core; 15 ga "Answer: A chairde,." is core stop(); 11, 12, 13 conversation/alternate data in es, nl, ru sources, 21 audio, 22 owner decision.
New spoken lines needing voices: none (writing models are not spoken).
