# fix-ga, round r2

Checked in tools/ga/vendor/caighdean-2017.txt first: 1.4.1, 1.4 N.B. (p. 10), 1.7 (Córas an tSéimhithe), 5.1.10, 8.2.2, 8.2.3, 11 (cad ina thaobh, cad chuige).

## Fixed (ling-ga numbers)
1. True. CO 1.4 N.B.: urú in place of séimhiú after den, don and sa, so not on d or t. The cause was in three places, so one rule now: `GA.alsoDative`, `GA.central`, `GA.checkTyped` in gaeilge/js/ga-text.js. build-gaps.js passes every game through it (a noun right after the words, or a whole phrase such as sa bhaile): the form goes to `x` and out of `o`. 40 sa, den, don items.
   Siblings found and fixed:
   - masculine s- nouns, CO 1.7.4: `sa tsiopa`, `ag an tsiopa` were wrong options (4 items);
   - the find and fix game: `don bhfear` offered as wrong (games-lib.js, rule L);
   - treo, uimh, ceist: sa mbaile, sa nGearmáin, sa gceathrú haois, ar an tSatharn taken when typed;
   - reamh: `Cad é an Ghaeilge ___ bhfocal sin?` had `don` as a wrong option, kept out only by the old rule. The 12 others with don are wrong by the verb, and the English is on screen: kept;
   - phrases and every typed answer of the phone take sa mbaile, ar an bhord, ag an tsiopa (ga-items.js grade); a Ceartaigh line typed back with its own mistake is never right;
   - desk: 6 gaps did not take the urú (a2-09 den bord, a2-10 coill and capall, a2-12 cuisneoir, b2-19 freasúra, b2-22 chuid); 5 gaps with a masculine s- noun take ts (sliabh twice, séipéal, sruthán, séadchomhartha);
   - desk/ga/dialect.js takes ts of masculine nouns; `sa dteach` was noted as allowed, it is not (d, t): now "a Munster form, not the standard one"; the note for sa, den, don says "standard too";
   - verify.js called sa bpáirc an error; the Two nouns room names don bhfear too.
2. All as proposed. Same fault in the same unit (b2-21), where a planted line had nothing but standard words: `Amharc ar an fhear sin`, `Tá an ceol iontach maith`, `Cad ina thaobh go bhfuil sé déanach?`, `Tháinig Gráinne fosta`: replaced by lines with tchím, rinn, canathaobh, achan. "(both are standard)" on molann muid, bheadh muid, tig liom, fosta, iontach maith, cad chuige, cá huair, cad ina thaobh. Test line with iontach takes it. In this unit lang.js refused standard forms too (sa mbaile, muid, guthán): now only what the standard lacks is refused.
   Grammar book (Connacht and Munster tables): sa mbaile, don bhfear "(both allowed)". CONSISTENCY.md ruling 10 rewritten; PLAN.md, outline-b2, research-teaching follow it.
3. Alt deleted. No other line takes má + conditional.
4. tig, thig, ní thig, an dtig, nach dtig, go dtig, a thig with liom to leo and le: same, nothing said.
5. Added (go, gur); also canathaobh (Munster, with a note).
6. Both now thú, tú taken. No other copula question shows tú (only in alts).
7, 9. Fixed, and the learner's capitals are kept on both words (sa mBreatain, sa Bhreatain; Gaeilic, Gaeilge).
8. Fixed. 10. Fixed, with inline.json and outline-b1.
12. ar mise shown, mhise taken.

## Skipped
- 11: the line is `D'fhiafraigh sé cér ___` with "He asked". It is right. A scan of sé, sí against He, She in all 68 units found nothing.
- ar an tséú lá: CO 1.7.4 speaks of nouns; not added for ordinals.
- Adjective after a dative in Córas an tSéimhithe (ar an bhord mhór): no option or planted line uses it; not added to typed answers.

## For another owner
- gaeilge/js/ga-arcade.js 1228 (Today round): `window.GA.check(` to `window.GA.checkTyped(`, so that Today takes the same forms. Packs carry the new alts already.
- tools/ga/build-gaps.js says in a comment that rachadh siad is in the Caighdeán; it is not (5.1.10 has muid only). It is only taken when typed: left.

## Tests added (tools/ga/test-dialect.js, run by test-gaeilge.js)
No phone option or planted line, and no desk option or planted line, is a form that 1.4 N.B. or 1.7 allows; every desk gap after sa, den, don and ar an takes the other form; b2-21 plants nothing that is standard too; tig le, cad ina thaobh go, capitals, "an Ulster form".

## New lines that need voices
None: only gap, fix, typed and list lines changed.

## Checks
build, grammar, search, packs, link-audio, rooms, all phone gaps (0 rejected); gate ga PASS, check-models 1033/0, test-gaeilge 48,130/0 (test-dialect 31,890), test-gaeilge-app 3,023/0, test-proof as before, verify.js on the 11 changed chapters: 231 errors at HEAD, 231 now, none new. Cache lc7744f71. No browser check: no layout changed.
