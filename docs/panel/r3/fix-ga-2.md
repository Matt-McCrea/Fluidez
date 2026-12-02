# fix-ga-2, round r3 (learner-ga)

Checked against the learner's own typed answers (1,648 replayed through the grader, scratch ga2-r3/replay.js) and the three dialect pages of the grammar book.

## Fixed
- BLOCK 1 "Mine means the same": the button is being replaced by "Keep mine" in core (desk fixer). Here: good answers that it used to rescue are now accepted (below), and a wrong person gets a true hint: "“dom” is “to me”. Who is meant here?" (all seven forms of eleven prepositions), and the particles níor, ní, gur, go, nár, nach, ar, an by name.
- BLOCK 2 Astráil: lesson a1-02-l2 now says that a country with an keeps it (as an Astráil, as an bhFrainc, as an mBreatain Bheag, as an Nua-Shéalainn, as Ceanada). The scene and the About you box are the scenes fixer's: told.
- 3 misspelt: Desk.lang.known now knows every Irish word the 68 units write (GA_ROOMS.forms, built by build-rooms.js), every verb-table form with its start, and every dialect form; the core hint no longer calls them misspelt.
- 4 glued Watch out: lang.js finds the one Watch out line that holds the learner's words and shows that line whole (watch lines split at br).
- 5 small word named: "The a for speaking to someone is missing before Róisín", "The question word an is missing at the start", "“go” is missing before “maith”", or where.
- 6 dialect room accepted everywhere, combined, in gaps: Munster -is/-ís, -amair, -adar, present -ir/-id, future -fair, do + past, dein- with every particle and ending (now a Munster form with a note, as Deineadh), feaca, thánag, chugham, chughainn, roimis an, éinne, tá's, théis, age baile, tigh, ana-, ar an dtraein (urú on d, t after ar an, as an, leis an, ón ... ; not ag an, chuig an, which the course plants as mistakes), ná + irregular (ná deachaigh), a chlos (same), cloisint with its starts; Connacht iontub, uathub, 'am, fata, gasúr ...; the Ulster words of the page. A one-word form also takes its séimhiú and urú. A gap is marked in its sentence, so phósadar, ndeachadar, ólais, chugham are right with a note; a pronoun after the gap may go. test-dialect.js checks every row of the three pages and 37 learner lines.
- 7 good Irish refused: 97 alternatives from the learner's answers (Cailleadh ... fadó, Ar bhain tú taitneamh ... Bhain, in aice na scoile, le taobh na scoile, an bhliain seo caite, anuas den chathaoir, neart tacaíochta, formhór mhuintir an bhaile, tar éis an Ghorta Mhóir, I gCorcaigh a rugadh mé ..., ag súil go mór le ...); rules: is for agus between words, ar a cúig for ag a cúig, a chlog after the hour, an bhliain seo caite for anuraidh, Sin Eoin for Sin é Eoin. Items with the same Irish and English now share their alternatives (635 added), and a line of several sentences takes each sentence as the unit takes it elsewhere (lessons and translations agree).
- 9 proofreader: every Watch out mistake of the 68 units (504 phrases, built into GA_ROOMS.watch) is found with the lesson's own line, and 16 patterns generalise the listed ones (Is mé dalta, Is X sí, as Éire, an deacair, go sásta, go dtí an bhanc, sé páistí, m'd, íoc do, scríobh ... dom, glaoigh without ar, Mharaíodh í, í a feiceáil, na bpáiste, beirt fir, na muintir, go chonacthas asks for the form after go). In A1 and A2 a word outside the course is asked about: "“Gaelige” is not in this course. Is it spelt right? The course has Gaeilge." Right lines of the units: no new alarm (4 old ones in the 1907 text of b2-21-t2).
- 12 silent Right: a right form the course does not write (ar an bhord, roimh an chruinniú, sa mbaile) now says so; "i Ngaillimh" gets "look at the capital".
- 14 two reasons rewritten (a1-04 Cad atá ar siúl agat, b1-15 Conas a dhéantar).
- 19 mutations room: a noun typed with its article gets "leave out an".
- Phone (play-phone M3): 99 briathra rows of gnath and coinn raised from A2 to B1; test added.

## Skipped
- `phósadar Seán agus Máire`: a synthetic form with a noun subject is wrong in Munster too.
- `ná freagair sé` for nár fhreagair: Munster keeps nár before a regular past; not sure enough.
- `uatha`, `chúthu`: not in the dialect pages or Ó Dónaill as such.
- `ag an ndoras`, `chuig an ndochtúir`: the course plants them as mistakes (a1-04-l2, a2-09-l1, a2-10-l2); left refused.

## Sent to others
- Today gap options (10): today fixer, done in shared/hoy.js. MINOR 17, 18 (first words of A1 day 1, B1 Play level) are phone pack and game code: not mine.
- Level check (8), repeated test lines (15), home page (20): desk fixer, done in core.
- Conversations (11), About you (13), Astráil in the scene: scenes fixer.

## New lines needing voices
None: no spoken line changed (the a1-02-l2 change is a rule paragraph).

## Checks
build ga, grammar, search, packs, link-audio, build-rooms, build-gaps briathra (1722 kept, 0 rejected), check-models 1316/0, gate ga: 1 error, the old unrecorded line a2-07-h1 (fix-ga). verify.js on ch02, ch04, ch43: only the Watch out examples and old lines. test-dialect 34,674/0, test-proof 504 of 504 Watch outs, 43 of 43 planted, 4 old alarms, test-grade 14,488/0, test-gaeilge 48,131/0, test-gaeilge-app 3,023/0. Cache lf7562003 (fresh). On 8141: the hints, dialect notes, gap and proofreader lines above seen in the page.
