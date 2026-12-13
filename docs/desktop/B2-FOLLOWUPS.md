# Follow-ups from the A2 to B2 writing (Dec 2026)

Small items found by writers and readers, to do in the next code round.

- French verb data: add éteindre (taught in fr a2-14 with forms written by hand), ranger, déménager, accueillir, interrompre.
- Dutch verb data: optreden is in tools/nl/src/verb-aux.json as z (always zijn); perform takes heeft or is, so it likely belongs under hz.
- Arabic verb data: add نَشَأَ يَنْشَأُ and رَنَّ يَرِنُّ.
- Arabic desk: honour `"bare": true` on a text (always shown without marks, signs and menus); the A2 "without marks" second reading of the story.
- tools/ar/forms-check.js: skip the shāmī and maṣrī columns of dialect tables; false alarms on كُلّ with a vowel after the shadda.
- tools/ru/stress.js: false alarms on ending fragments (-ете, -ава-).
- Spanish B2 and C1 units have no listening page and unrecorded speaking prompts (gate HEARD excludes es B2).
- Phone apps: verb files grew (francais 397 KB, russkiy 355 KB, arabiya 669 KB); split desk-only tenses (passé simple, imparfait du subjonctif) out of what the phone loads.
- Phone word lists: francais/data/words.js has only 310 B2 words; after the desks are written, add the outlines' active words (A2 to B2) to each phone app's word list, for all four languages.
- Audio stage: add role names used as speakers to GENERIC in build-audio.py (ar: Plumber, Manager, Baker, Journalist, Trainer, Shop assistant, Customer, Receptionist, Clerk, Cook, Newsreader, Pharmacist, Interviewer, Reporter, Secretary, Announcer, Assistant; a role that is m in one unit and f in another needs its sex per piece or two names; ru: Веду́щий, Ди́ктор, Хиру́рг, Води́тель, Спаса́тель, Консульта́нт; nl: Gids; and any later ones), so each piece gets its own voice.
- French verbs (from the B2 pilot): repartir needs its helper checked, se rendre en, and verbs missing from francais/data/verbs.js; GENERIC role names for audio: Présentatrice, Invitée.
- French verb-aux: remonter and repartir take être without an object (tools/fr/src/verb-aux.json).
- Desk feature: hear pieces cannot hold order or match sets (only choose and typed questions); the Russian B1 plan wanted them.
- Desk feature: a "read aloud" talk prompt that shows a paragraph bare and plays its recording after the learner has read it (Russian B2 talk prompt 1, ch49).
- Dutch B2 story: the outline's water board election falls in March 2028, but real ones are 2027 and 2031 (Matthew to decide: keep as fiction, or move the plot to another kind of vote).
