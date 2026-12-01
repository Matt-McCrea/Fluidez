# ui-desk, round 1: the desks on screen

Driven at 1440x900, 1100x800, 1920x1080: es and ga in depth, ar in depth, nl through one unit, fr and ru only for story recaps and word clicks. Everything below was seen on screen. Ranked by what it costs learning.

## BLOCK

**B1. Irish verb pages give wrong forms, and Fill it in marks the right ones wrong.**
Where: `desk/ga/#/verbs/<verb>`, checked on bí, cuir, déan, ól, téigh, fág, ceannaigh, abair. Past, Conditional and Past habitual have no séimhiú and no d'.
Seen: bí Past "mé bí, muid bíomar, saor bíothas"; cuir Past "cuir"; ól Past "ól" (should be d'ól); fág "fág" (d'fhág); téigh "cuaigh, cuamar"; Conditional "beinn, cuirfinn, déanfainn". No note on the page says a change is left out. I pressed Fill it in on bí Past, typed bhí, bhí, bhí, bhí, bhíomar, bhí, bhí, bhíothas, pressed Check: all eight "Not yet". The grammar book and Verbs in sentences have it right, so the app contradicts itself.
Fix: build these three tenses with the mutation engine Verbs in sentences already uses (the past impersonal of regular verbs stays unmutated: cuireadh, óladh, but bhíothas, chuathas do change); make the gate compare verb pages with that room.

**B2. Spanish: "Click any word for its meaning" gives wrong meanings for the commonest words, in the very first story.**
Where: `desk/es/#/ch/a1-01/story/ch001` and ch002 (same lookup in lessons). Seen, first result shown:
de: decir, descubrir, dejar. la: "el/la mártir: the, feminine", then lavar. el: "el/la mártir: martyr", then elegir. él: elegir. en: entender. y: "Nothing found". mi: "E (musical note)". su: subir. me: meter. un: unir. por: portarse. ay: ayudar. don: donar. favor: favorecer. Right first but with unrelated verbs and full tables under it: sí (significar, situar, silbar), no (nombrar, notificar), del (delegar), es (estar, escribir).
Fix: (1) never use prefix matching for a clicked word, only exact form and lemma; (2) add a small hand list of function words (el la los las un una de en y o a al por con me te se le lo mi tu su él que si); (3) same rule for other desks: fr l', qu', c' find nothing, and "Théo" gives théorie.

**B3. Arabic gaps and word order run left to right.**
Where: every gap set, e.g. `desk/ar/#/ch/a1-03/lesson/a1-03-1` One word is missing; `a1-01-3` Put in the missing letter; the test of a1-03, Put the words in order.
Seen: for "al-biṭāqatu ___ ṣ-ṣundūq" the first word is on the left, the gap in the middle, the last word on the right. "Where is the key?" has its gap at the left end, so read right to left it is "the key? ___". In Letters 1, "door" shows ب ا with the gap on the right, so the missing last letter is asked for at the start. Order chips placed one after another also fill from the left. The rule beside the exercise says "Read from right to left."
Fix: `dir="rtl"` on the whole gap line and on both chip rows, aligned right.

## MAJOR

**M1. "Mine means the same" turns any mistake into "Right".** es lesson 1, Your turn 3: "Estoy de Canada" gets "We used the other one here: ser or estar?", shows the answer Soy de Canadá, and offers the button. Pressed: green, "Counted as right", and it counts in "right first time". ga: offered for "tá mé" against a ten word sentence. ar: offered for مرحبا against "I am from the city".
Fix: offer it only when no known error was diagnosed and most content words match; say "Counted as yours" and leave it out of "right first time".

**M2. "Redo these" destroys work and falsifies the result.** es lesson 1: 11 of 17 done, 5 to look at. Redo these wiped my In your own words text (empty on reload, "Nothing yet" in My work), reset items I had not got wrong, and after filling in known answers the panel and the Finished box said "17 of 17 done, 17 right first time."
Fix: redo only wrong items, never clear free writing, keep the first attempt and say "right after a second try".

**M3. Search ranks badly and prefix matching puts junk on top.** (es) "por y para": the grammar page For: por or para is not in the results; Enter opens Infinitive or -ing. "por para" finds it. "ser" and "estar": the verb is the last group (for estar below the fold), the dictionary is absent. "to be": verb group is beber, besar, besarse. "past tense": verb "tener to have. ten". Verbs page "to go": gobernar, gozar, then ir. (ga) "bhí" and "tá" give only grammar first, no bí; "to go" gives no téigh in first place.
Fix: drop "y, o, and, or, to, the" from the query; exact word or exact verb form always first; match English meanings on whole words only, from the start of the gloss.

**M4. Unit test teaches nothing about gaps left empty, and some gaps cannot be answered.** `es a1-01 test`: unanswered gaps say only "No answer.", never the answer; To look at again then lists 17 lines each starting "Look again at:". Unanswerable items: "¡Ana! ¿___?", "Esto ___ Venezuela.", "Gracias ___ la ayuda." have no English or verb. After 7 of 24 the sidebar shows a green 1 of 1 and the step counts as done. Wrong answers print "Answer: Mucho gusto.." and "¿Y tú?." with an extra full stop.
Fix: show the answer for empty items; English under every test gap (ga, nl, ar do this); group the list by lesson, lesson first, with the count; print the score beside the test in the sidebar; drop the added stop.

**M5. Sentence translation is one phrase five to seven times (es).** a1-01-t1 is five versions of "See you on Monday" for the lesson on starting and ending a conversation. b2-04-t1 is "not bad at all" seven times; b2-04-t2, titled Expressing sadness, disappointment and regret, is "Thank goodness" seven times. Nos vemos el lunes is "Not quite. One word too many." on the first check under a line that says more than one wording can be right.
Fix: one sentence per phrase of the lesson, at most two per phrase; word count hints only when the words used match; accept nos vemos.

**M6. "The story so far" tells the chapter you are about to read.** ar a1-02, a1-03; fr a1-02 to a1-04; ru a1-02, a1-03. E.g. ar 3: "Flat seven is behind a locked door on the roof, and the sea in the picture is in Alexandria", both first said in chapter 3 and asked in questions 1 to 3. ru 2 gives the answers to all five questions. Open by default, above the text.
Fix: show the recap of the previous chapter (move each recap one chapter later).

**M7. Work that is due is not on Home.** es: wrote a text ("Write it again on 4 December... It will wait for you in My work") and saved a Back into Spanish. On 4 December Home shows neither, only "Started, not finished". Both sit in My work, Writing, under Due, where a learner has no reason to look.
Fix: a line on Home under the main card: "Ready to write again: ..." with the button, and a number beside My work.

**M8. Irish Mutations quiz asks an unanswerable question.** `ga/#/practice/mutations`, Quiz me: "a + abairt", "a + leath", "a + seanmháthair" with no his, her or their. The explanation then says "After a meaning their". Wrong answers get only "Not yet."
Fix: "a (their) + leath", as Work it out already writes it; give the rule after a second miss.

**M9. Arabic has no way to type letters.** es and ga show a letter bar on focus; ar showed none in lessons, letters, scenes, dictation. Letters 1 says "One letter is missing. Type it." A beginner on an English keyboard cannot.
Fix: a bar with the 28 letters (for letter lessons, only the letters taught so far).

**M10. Feedback that says something untrue or unclear.** es lesson 1 gap "Mucho ___": "gusta" gets "Right verb, other form: gusta is present, he, she" (gusto is a noun here); saved in Mistakes too. "Estoy" gets "check the spelling". ga and nl: "The gap takes one word, and another one." reads as two words. ga writing b1-18-w1: "An féidir leat bia a thabhairt?" does not tick Ask a favour, and unlike the other lines that one lists no phrases.
Fix: verb form hint only when the answer is a form of the same verb; "The gap takes one word. Try another."; list and widen the accepted phrases.

**M11. English hints inside Spanish gaps are clickable Spanish.** es Fill the gap: "(Nice to meet you.)" is marked Spanish; clicking Nice opens "el simpático, masculine noun", hace buen tiempo and three more. It is also read in a Spanish voice by a screen reader.
Fix: English on its own line, as ga, nl and ar do.

## MINOR

1. Explanation, Words, Practice buttons: the target heading (and the first row of words, hola and buenos días) ends up under the fixed search bar. Add scroll margin of the header height. Same for the test: after Check it scrolls with the result heading at the bottom edge.
2. Mix-ups index: wrapped links are centred and one line links are left aligned, all red and underlined; no levels; first entry is "A hunch vs a formal possibility". Left align, level tag, por and para first.
3. Scene names with two words split: es b2-04 La noche antes shows "Don:" and then "Hernando: Buenas noches, joven."
4. Unit page says "First: Saying hello" with the tag next on lesson 1 while Home and Lessons say next is lesson 2 (lesson 1 half done).
5. Go on box: "6 exercises are not finished", Stay here does nothing but close; it should go to the first unfinished one. After Show answers those items still count as not answered.
6. My work journal: Keep this entry empties the box, but on the next visit the same text is back in it. "Due" holds pieces not yet due. Mix-up mistakes are labelled "Earlier mistake" with no Open.
7. Verbs index is one column of 60 links using a third of the page; use three columns. Dutch glosses: "to must", "to shall", "to can".
8. At 1100 the word panel covers the English column; "Word and notes" stays on top of the open panel and over page text (hides table cells); each word has its own Close under the panel's Close. A shadow of the closed panel shows on the right edge.
9. At 1440 pages with nothing but an empty notes box (story, writing, Back into Spanish) give it 340 px, leaving 430 px for the text and 286 px for "Your English". Closed by default when there are no rules; Notes opens it.
10. Arabic: tables mix left aligned Arabic (lessons) and right aligned (verbs, root table) under left aligned headers; verb pages have no Latin spelling, which an A1 reader needs; Latin text inside Arabic blocks (Show English, "three letters carry the idea") falls back to Times; the Vowels off sentences stop at 60 percent of the card.
11. "About this tense" is missing on verb pages opened directly by address, present when reached from another page.
12. Practice rooms put 8 to 16 grammar links above the tool (ga Verbs in sentences: seven lines); fold them.
13. Hover and neutral notices in es use the pink of wrong answers. ⌘K sits off centre in the search box. File restore is an unlabelled "Choose File".
14. Match set (nl) shows a cross after each left word before anything is joined, and "You left this empty." eight times.
15. Lessons filter: "subjunctive" at A1 says no match; add links to the levels that have it.

## Works well, keep
- One frame in all six desks; sidebar with unit contents and counts; Home with one clear next step, last page and half done step. Coming back next day is clear.
- Set checking: first a hint, then the corrected words, then Show answers; answers and text survive a reload. Letter bar beside the field (es, ga).
- Story page: text beside glosses, questions allow a second try. Irish listening (play from any line, script after Check) and speaking (question, hints, record, model, said or later) are the best screens here.
- Irish practice rooms and grammar pages: short answer first, contents chips, tables. Spanish verb pages with irregular letters marked. Dictation differences. Honest proofreader note. Dark theme and Larger text hold at 1440. 1920 is fine. No sideways scroll at 1100 or 1440 on any page I opened. Nothing threw a script error.

## Not checked
Sound quality, recording, backup and restore, erase, printing, phone width, Russian and French beyond stories, C1, and Irish A1 lessons. The Esc then reload at 1920 drew a red frame around the page; I could not repeat it, so it is not counted.
Counts: 3 BLOCK, 11 MAJOR, 15 MINOR.
