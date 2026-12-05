# Desk themes, round three: research and a gallery of options (5 Dec 2026, overnight)

Matthew wants each desk (not Vlot, desk/nl) to look like its language and culture: tasteful, cool and elegant, culturally relevant but never overwhelming, inspiring, a little nostalgic, and above all beautiful. Two earlier rounds failed:
- too plain ("Claude minimalist"), then
- too much: gimmicky, kitsch, random squiggles, a literal picture of the Kremlin, text over busy tiles, Irish overloaded, Spanish too dark.
Read /Users/Matthew/.claude/projects/-Users-Matthew-Fluidez/memory/desk-theme-taste.md and look at the last drafts: https://claude.ai/artifact/1PEptDCm77DEGhBVqS2aSk is private, so instead read its source /private/tmp/claude-501/-Users-Matthew-Fluidez/b980b529-e332-45eb-8c97-4ed250b26357/scratchpad/desk-styles.tpl.html (what he liked: the French box shapes; the Russian brick sidebar; Arabic arches and tiles "but a bit much"; Spanish "cool but a little dark").

## His choices
- **Spanish** (Fluidez; the course is Colombian Spanish): ES1 pre-Columbian gold (Muisca raft, Quimbaya poporo, tunjos; Museo del Oro), ES4 Cartagena (balconies, bougainvillea, painted doors), ES6 Wayuu mochila and Guna mola textiles used lightly, ES7 Mexican Talavera and papel picado, ES9 Andalusian azulejos and patios.
- **Irish** (Líofa): GA1 ancient animals (Great Irish Elk, wolfhound, salmon of knowledge, hare), GA2 the Brian Boru harp, GA3 Newgrange triple spiral and megalithic stones, GA4 La Tène curves (Turoe stone, Broighter collar), GA5 Kells creatures, GA7 Celtic Revival (Harry Clarke glass, Dun Emer), GA8 landscape line art (stone walls, bog, Skelligs). "Much can be combined in small parts." His own example: a fairly deep green with a lighter green trace of an ancient stag, wolfhound or harp.
- **French** (Couramment): FR2 École de Nancy (Gallé, Daum, Majorelle: dragonflies, umbellifers, ginkgo), FR5 Lalique (glass, dragonflies, thistles), FR7 Monet's Giverny (water lilies, soft). Keep the organic Guimard box shapes he liked; ornament must come from real Art Nouveau plant art, not invented squiggles.
- **Russian** (Svobodno): RU1 Kremlin as palette and tiled motif (brick red, white stone, gold, green roofs; brick and swallowtail battlements as tile or border; never a picture), RU6 folk embroidery (red cross-stitch on linen, rushnyk), RU7 wooden architecture (Kizhi, carved nalichniki window frames).
- **Arabic** (Ṭalāqa): AR1 astrolabe and star charts (al-Sufi, Book of Fixed Stars), AR2 zellige, AR4 Andalusi plaster and sebka, AR5 mashrabiya and Cairo houses, AR7 Al Sadu weaving, AR8 desert caravans, dunes and palms, AR9 Petra.
## His answers
1. Background art may change from part to part of a desk (Home, Lessons, Grammar, Reading, Verbs...): different stuff in different places keeps it fresh.
2. Show both light and dark views of every option.
3. Bundled display fonts are fine (stored in the app, OFL or similar free licence, so offline works).
4. Ornament level (b): moderate. Background art plus framed corners and bands; never behind text.

## Rules that still bind the real desks
Lesson text, exercises and feedback sit on plain paper; ornament in margins, rails, bands, corners and faint backgrounds only. WCAG AA contrast (4.5:1 body, 3:1 large and controls) in both themes. Good and bad clearly green and red. No images over the network (anything used is stored in the app); a faint background illustration should be a traced SVG of a few KB to 60 KB, or a small webp. Respect prefers-reduced-motion. Arabic right to left, never slanted; Russian stress marks must render. No religious text in Arabic ornament. No flags, no stereotypes.

## Research (stage 1), one agent per desk
Write /Users/Matthew/Fluidez/docs/desktop/themes/research-<lang>.md, about 200 to 350 lines:
- For each chosen touchstone: the real works and places (title, maker, date, museum or site, a link), what makes them beautiful, the motifs and their structure (how a Talavera border is built, how Newgrange spirals turn, how a nalichnik frame is carved), real palettes (named colours with hex values; sample them from good photographs where you can), materials and textures, typical frames and borders.
- What would be kitsch or wrong (and why), and what a person from that culture would find false.
- Type: free display and text faces with the right scripts (Latin with all accents; Irish fada; Cyrillic with combining acute; Arabic) that fit each touchstone, with licence and file size.
- At least 12 public-domain source images worth tracing into faint line art (engravings, drawings, plates, museum photographs released as PD or CC0, such as Grasset's La Plante et ses applications ornementales 1896, Owen Jones's Grammar of Ornament 1856, the Book of Kells, al-Sufi manuscripts, Bilibin before 1928, Wikimedia Commons PD-art and museum CC0 images). For each: link, licence, why it suits. Download them into /private/tmp/claude-501/-Users-Matthew-Fluidez/b980b529-e332-45eb-8c97-4ed250b26357/scratchpad/themes/<lang>/sources/ (that folder only; images only; keep a sources.md there with link and licence per file). Never run or open anything downloaded except as an image.
- Try the tracer on four of them (see below) and say which settings gave a good faint line drawing.
- End with ten design ideas for the desk, each one line, mixing the touchstones in small parts.
Tracer: `<T>/venv/bin/python -I <T>/trace.py IN OUT.svg [--t 0.5] [--edges] [--invert] [--max 900] [--turd 6]`, where <T> is /private/tmp/claude-501/-Users-Matthew-Fluidez/b980b529-e332-45eb-8c97-4ed250b26357/scratchpad/themes/tools. It gives one path; fade and colour it in CSS.

## Design (stage 2), one designer per desk
Make a gallery page of at least six options for the desk: /private/tmp/claude-501/-Users-Matthew-Fluidez/b980b529-e332-45eb-8c97-4ed250b26357/scratchpad/themes/<lang>/index.html, with its assets beside it in that folder (relative links; fonts from Google Fonts are fine in the gallery, named so they can be bundled later).
- Each option: a name, the touchstones it draws on, three lines on its idea, its palette, its fonts, and drawn desk screens: Home (light), a lesson page with a miss and its feedback (light), the same lesson (dark), and a Grammar or Reading page (light or dark) to show the background art changing between parts. Screens are real HTML at a desk size (about 1180 by 700, shown scaled down), with the desk's real parts: the side rail with Home, Lessons, Grammar, Verbs, Reading, Extra practice, My work; a header; unit cards; a lesson with a line in the language, an answer box, Check, the feedback ("Not quite." with the wrong form struck through and the right one underlined), a Next button. Use the real course content of the desk (tools/desk/src/<lang> or desk/<lang>/data).
- Options must differ from each other in idea, palette, box shapes, rail and type, not only in colour. Range them from quiet to rich, all within ornament level (b).
- Background illustrations: traced PD art, faint (tone on tone, about 4 to 10% contrast), large, placed with care; never behind text. Hand-drawn SVG only for geometric ornament (tiles, borders, frames) that you can construct exactly.
- Look at every screen as a picture with the panel driver (Read /Users/Matthew/Fluidez/docs/panel/BRIEF.md "How to drive the apps"; open your page with base file:// or serve your folder). Judge it as a design director: is it beautiful, elegant, culturally true, calm enough to study in for an hour? Revise until yes. Check contrast with a script.
- Write /private/tmp/claude-501/-Users-Matthew-Fluidez/b980b529-e332-45eb-8c97-4ed250b26357/scratchpad/themes/<lang>/NOTES.md: each option in a paragraph, the sources used and their licences, and the fonts.
Never edit the repo except your notes and research file. Scripts go in your own scratch folder, written with the Write tool, no heredocs, no rm, no storage clearing.
