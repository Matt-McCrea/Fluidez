# Modern Greek: research for the phone and desk themes (16 Dec 2026)

Brief: the Greek phone app and the Greek desk each need a look that is clearly Greek, drawn from named real art and history, ornate but restrained, easy to read, with real patterns and no tourist poster. The rules are those of docs/app-themes.md (phone: CSS only, system fonts, inline SVG, WCAG AA checked by script) and docs/desktop/THEMES-BUILD.md (desk: one engine in desk/core, captioned pieces by part, unit and story, bundled OFL fonts allowed, facts checked with the URL beside each piece). Matthew's taste notes are in docs/desktop/themes/LESSONS.md: he liked art along the foot of a page, a captioned piece in the corner of Reading, a shaped header on Home, corner pieces, a tall feature down the rail and a regal frame; he disliked all brown palettes, heavy night themes, science course sketches and one niche object carrying the whole app.

What to avoid for Greece in particular: white cubes with blue domes and sunsets, the Parthenon as a logo, the diner cup meander, the blue and white flag colours used as a scheme, Zorba dancing, olive sprigs everywhere, laurel wreaths and columns as clip art. Nothing about present day politics, borders or disputes. No national emblems (the flag, the coat of arms, the double headed eagle) and no religious figures or religious text: Byzantine sources give ornament only (borders, marble, floors), never saints.

Contrast figures below were computed with the WCAG formula by script (scratch `contrast.py`), not by eye. Every listed text colour passes 4.5:1 on the page and panel colours of its theme unless a note says otherwise; control edges pass 3:1.

## Greek on system fonts

Checked on this Mac (macOS 14) by reading each font's character map for monotonic Greek (άέήίόύώ, ς, ϊ, ΐ) and polytonic Greek (ἀ ἁ ὰ ῶ ῆ ᾳ ῥ):

| Font | Monotonic | Polytonic | iPhone | Mac | Windows |
|---|---|---|---|---|---|
| SF Pro (`system-ui`, `-apple-system`) | yes | no | system | system | no |
| New York (`ui-serif`, Safari only) | yes | no | system | system | no |
| Charter | yes | yes | system font | system font | no |
| Georgia | yes | no | system font | system font | yes |
| Baskerville | yes | yes | system font | system font | no |
| Palatino / Palatino Linotype | yes | yes | not confirmed | yes | yes (Palatino Linotype) |
| Times New Roman | yes | yes | not confirmed | yes | yes |
| Iowan Old Style | yes | yes | document support only | document support only | no |
| Cochin | yes | no | system font | system font | no |
| Didot, Optima, Gill Sans, Hoefler Text, Bodoni 72 | **no** | no | | | |
| Cambria | yes | yes | | | yes |
| Constantia | yes | no | | | yes |
| Avenir Next, Helvetica Neue | yes | Helvetica Neue only | system font | system font | no |

"Not confirmed" means the font was not in the part of Apple's list that could be read; check on a phone before relying on it. iPhone status from [Apple's system font list](https://developer.apple.com/fonts/system-fonts/) (Charter, Georgia, Baskerville, Cochin, Didot, Avenir Next, Helvetica Neue marked "iOS system font"; Iowan Old Style and Athelas marked "document support"). New York covers Latin, Greek and Cyrillic ([TDC 2019](https://tdc.org/?p=19754)). Windows: [Cambria](https://learn.microsoft.com/en-us/typography/font-list/cambria) has monotonic and polytonic Greek, [Constantia](https://learn.microsoft.com/en-us/typography/font-list/constantia) monotonic ([Tiro Typeworks](https://www.tiro.com/articles/microsoft-fonts)).

So **yes, a Greek capable system serif exists on all three**: Charter on iPhone and Mac (with polytonic, for the odd ancient line in a caption), Georgia on iPhone, Mac and Windows, Cambria and Palatino Linotype on Windows. A safe serif stack for Greek is `Charter, "Bitstream Charter", "Palatino Linotype", Palatino, Cambria, Georgia, serif`. Do **not** use Didot or Optima for Greek headings (Couramment's Didot stack would fall back glyph by glyph to another font in Greek, which looks broken). The system sans (`system-ui, -apple-system, "Segoe UI", Roboto, sans-serif`) is fine for Greek on every platform; Segoe UI and Roboto both carry Greek.

For the desk, which may bundle OFL fonts: the [Greek Font Society](https://en.wikipedia.org/wiki/Greek_Font_Society) (founded 1992) publishes most of its faces under the SIL Open Font License 1.1 ([GFS Didot OFL](https://fontlibrary.org/en/font/gfs-didot), [GFS Neohellenic OFL](https://rsync.rediris.es/mirror/tex-archive/fonts/greek/gfs/gfsneohellenic/doc/OFL.txt)). **GFS Didot** is drawn after Firmin Didot's Greek type of 1805; **GFS Neohellenic** is the New Hellenic type that Victor Scholderer chose for the Society for the Promotion of Hellenic Studies and Lanston Monotype cut in 1927 ([Fontsource](https://fontsource.org/fonts/gfs-neohellenic/about)). Both carry Latin as well. Subset to Latin plus Greek and Coptic (U+0370 to 03FF) and, only if a caption needs it, Greek Extended (U+1F00 to 1FFF). Check the reserved font name clause when subsetting (rename the subset or keep it unmodified per the OFL).

---

## Part 1a. Three phone themes

### P1. Akrotiri, the Room of the Lilies (recommended)

**Source.** The Spring Fresco (also the Lilies Fresco), from Room 2 of Building Delta at Akrotiri on Thera, painted before the eruption of about 1600 BC and now in the National Archaeological Museum, Athens: red lilies rising from rocks banded in red, yellow and blue, with black swallows in pairs over them, on white lime plaster ([World History Encyclopedia](https://www.worldhistory.org/image/3258/lilies-fresco-akrotiri/); [Akrotiri, Wikipedia](https://en.wikipedia.org/wiki/Akrotiri_(prehistoric_city))). The border pattern is the Aegean running spiral, which Evans recorded in the "spiral frieze of the bath room" by the Queen's Megaron and in the Hall of the Double Axes at Knossos, with a row of black dots following the inner bands ([Evans, Palace of Minos III, "spiral frieze of bath room"](https://digi.ub.uni-heidelberg.de/diglit/evans1930/0436); [Palace of Minos I, borders of the East Hall](https://digi.ub.uni-heidelberg.de/diglit/evans1921bd1/0414)).

**Feel.** Light, warm, bright and cheerful: the colours of the oldest landscape painting in Europe, not of Santorini postcards. Fun and bold enough for a games app without being loud.

**Palette (light).**
- `--bg #f5ecdd` (lime plaster), `--panel #fffaf1`, `--panel-2 #efe1c8`, `--border #d8c4a2` (decorative), control edges `#8f7a5e` (3.5:1 on bg).
- `--text #2a1e17` (13.8:1), `--muted #66513f` (6.4:1).
- `--accent #2f5d8a` Theran blue (5.9:1; white on it 6.9:1), `--accent-2 #3f74a6`.
- Lily red ochre `#a8432a` (5.1:1 on bg, white on it 6.0:1) for Jugar and the active state; ochre yellow `#d39a2f` for fills only (never text); `--gold #8a5f0e` for records (4.8:1 on bg, not on panel-2).
- Swallow black `#1f1a17` for the spiral dots and fine rules; leaf green `#3f6b3a`.
- good `#186b3c` (5.6:1 on bg, 5.1:1 on panel-2), bad `#b3261e` (5.6:1). Bad and the lily red are both red: keep the lily red off answer feedback, and use the Theran blue for focus and selection.
- Tile hues (edges, on cream): Jugar `#a8432a`, Verbos `#2f5d8a`, Palabras `#3f6b3a`, Frases `#8a5f0e`, Conversations `#6a4a8a` (a muted purple), others from the same five.

**Type.** Body `system-ui, -apple-system, "Segoe UI", Roboto, sans-serif`. Headings and the wordmark `Charter, "Bitstream Charter", "Palatino Linotype", Palatino, Georgia, serif`, weight 700, upright, no small caps or drop caps (Matthew's Líofa and Couramment rulings).

**Corners.** 16px on tiles and sheets, 999px on pills; the Jugar tile gets an uneven "rock" top edge: a clip path with three soft undulations like the banded rocks of the fresco (amplitude 6px).

**Patterns (inline SVG data URIs, generated by a `tools/el/make-pattern.js`).**
1. *Running spiral band* (under headers, across Jugar, along the top of the board under the notch): centres every 24 units on the band's midline; each unit is a double armed spiral (two Archimedean arms interleaved, rotated 180 degrees from each other), outer radius 8, inner radius 1.6, 1.25 turns per arm; arm one enters at the bottom of the coil and winds clockwise to the centre, arm two leaves the centre and exits at the top; a cubic S link joins the top of each coil to the bottom of the next (`C cx+9,cy-8 cx+15,cy+8 cx+24,cy+8`). Stroke Theran blue 1.2 units, round caps; a red ochre eye (r 1.3) in each centre; a row of black dots (r 0.45, every 2.2 units) following the inner turn, as in Evans' bath room frieze. Rendered and checked in scratch (`render/sp2.svg`).
2. *Rock bands* (body background only, two corners, at 6 to 8 percent): three or four undulating stripes, each the fresco's own sequence red, ochre, blue, with a thin dark edge, like the volcanic rocks under the lilies. Never behind text: cards and lesson text sit on solid panels.
3. A single pair of swallows, flat black, in the empty state and on the finish screen only, never repeated as wallpaper.

**Why it will not read as a tourist poster.** No white cubes, no blue domes, no sunset and no Parthenon. The island is shown as it was 3,600 years ago, in the fresco's own earth colours; the only pattern is a Bronze Age spiral drawn to Evans' record, and the only figure is a pair of swallows from the same wall.

### P2. Pyrgi xysta (Chios)

**Source.** The scratched façades of Pyrgi in southern Chios: a façade is plastered in two layers, the top layer whitewashed, and the white is scratched away with a lath, two point dividers and a fork to show the grey plaster below in strict bands of circles, squares and their combinations. The art is usually tied to the Genoese rule of Chios (1346 to 1566), and the complex patterns are thought to date from the mid 19th century ([Greek City Times, after Stathopoulou](https://greekcitytimes.com/2021/08/14/the-mathematical-masterminds-of-medieval-pyrgi/); [Pyrgi, Wikipedia](https://en.wikipedia.org/wiki/Pyrgi,_Greece)).

**Feel.** Crisp, graphic, black and white with one hot colour; a bold geometric board. It is the most "real pattern" of the three, because every motif is made with a ruler and compass.

**Palette (light).** `--bg #f3f2ee` (whitewash), `--panel #ffffff`, `--panel-2 #e6e4de`, `--border #4a4f55` (7.4:1), `--text #1e2226` (14.3:1), `--muted #545a60` (6.2:1); `--accent #2b3036` (scratched grey plaster, white on it 13.3:1); one hot colour, terracotta red `#b5342a` (5.4:1), for Jugar and the active state; `--gold #86620f`; good `#1d7a45`, bad `#b3261e`. The red and bad are close: give feedback an icon as well as colour, or move the hot colour to Chios mastic green `#3f6b3a`.

**Type.** Body system sans; headings `"Avenir Next", system-ui, sans-serif` 700 (Greek capable, plain and geometric like the walls).

**Corners.** 2px. Tiles and buttons have a 2px charcoal border, no shadow.

**Patterns.** Bands of xysta, each a strip 24 units tall, dark grey on white: (a) a row of semicircles, radius 6, on a 12 unit pitch, filled alternately; (b) a sawtooth of isosceles triangles 12 wide by 8 high, alternately filled; (c) circles of radius 5 on a 12 pitch with a square inscribed at 45 degrees (the compass and square combination the sources describe); (d) a row of four petal rosettes made of four arcs of the same radius drawn from the corners of a square. A different band heads each screen; the body background is a whisper of band (c) at 4 percent.

**Why it will not read as a tourist poster.** Pyrgi is a working village craft, not a beach; there is no blue and white, and the patterns come from the compass and lath, not from souvenir prints. Risk: black and white with a red accent is near Vlot's De Stijl in spirit; the curves keep it apart, but put them side by side before choosing.

### P3. Karagiozis, the lit screen

**Source.** The Greek shadow theatre, which dates back to the Ottoman era and is cousin to the Turkish Karagöz: flat figures are pressed against a white screen lit from behind. Traditional figures cast black shadows; later ones have holes covered with coloured silk or gels, so the shadows glow in colour. The Spathario Museum in Maroussi is named after the player Eugenios Spatharis ([Karagiozis, Wikipedia](https://en.wikipedia.org/wiki/Karagiozis)).

**Feel.** The most playful: a warm lit screen, black silhouettes, and colour only where light comes through the cut holes. Good for a games app, but the most likely of the three to drift into kitsch if the characters are drawn.

**Palette (light).** `--bg #fbefd4` (lamp lit cotton), `--panel #fffaf0`, `--panel-2 #f4e2bd`, `--border #2a211c`, `--text #241b15` (14.8:1), `--muted #5e4b3c` (7.2:1); the coloured gels: indigo `#2c3a8c` (accent, white on it 10.0:1), crimson `#a81e36`, leaf green `#276b40`, saffron `#e3a52a` (fills only); `--gold #8a5c00`; good `#1d7a45`, bad `#b3261e`.

**Type.** Body system sans; headings `ui-rounded, "SF Pro Rounded", system-ui, sans-serif` 800 (SF Pro Rounded carries Greek).

**Corners.** 12px with a soft glow shadow, as of light through the screen (`0 0 0 2px #2a211c, 0 6px 18px rgba(227,165,42,.35)`).

**Patterns.** *Cut holes*: the figures are pierced with rows of small holes and crescents that let light through. Draw a band of circles (r 1.4) every 6 units, with crescents (two arcs, r 3 and r 2.4, offset 0.8) between, in saffron light on an indigo strip, under headers and across Jugar. The screen's frame: a 6px dark proscenium line round Jugar with a striped valance of alternating indigo and crimson (8px stripes). Characters appear only as small flat silhouettes in empty states, drawn new, never copied from a living maker's figures.

**Why it will not read as a tourist poster.** It is a living folk theatre for children, not a souvenir; but keep characters out of the furniture, since a Karagiozis face on every tile would turn it into a theme park.

### Phone recommendation: P1, Akrotiri

It is light and warm like Matthew asked for in round two ("more fun and bold", "representative of their traditional cultures"), its palette (lime white, red ochre, Theran blue, ochre, swallow black) is unlike any of the five apps (Juegos' chiva colours, Líofa's green and gold, Ṭalāqa's lapis and gold, Svobodno's cobalt on porcelain, Vlot's primaries, Couramment's linen and madder), and its one pattern is a real Bronze Age border drawn to a published record. P2 is the strongest pattern but sits close to Vlot; P3 is the most fun but the most likely to turn into kitsch.

---

## Part 1b. Three desk themes

The desk can bundle fonts and art, so these are richer. All three keep lesson text on calm plain paper and put the art at the foot, in the corner of Reading, beside "In this lesson", on Home's shaped header and down the rail, as the other desks do.

### D1. The Iliou Melathron, Athens 1880 (recommended)

**Source.** The house Ernst Ziller built for Heinrich Schliemann in Athens, 1878 to 1880, in a Renaissance and neoclassical style with interiors after Pompeii: rooms painted with friezes on Trojan War themes and Greek mottos, and mosaic floors; the state bought it from Sophia Schliemann in 1927 and it has been the Numismatic Museum since 1998 ([Iliou Melathron, Wikipedia](https://en.wikipedia.org/wiki/Iliou_Melathron)). It is the meeting point of the desk's whole story: ancient Greece (Schliemann's Troy and Mycenae) as the new Greek state of the 19th century saw and rebuilt it, in the city that the learner's units are set in. The wider language is Athens neoclassicism: the Academy, University and National Library trilogy (Theophil Hansen designed the Academy in 1859, finished 1885: [Academy of Athens](https://en.wikipedia.org/wiki/Academy_of_Athens_(modern))), Ziller's town houses with their marble balconies, cast iron railings and terracotta antefixes.

**Feel.** A painted 19th century Athenian salon: marble white paper, a Pompeian red rail, black meander rules, ochre and olive accents. Regal but light.

**Palette.**
- Light: `--bg #f1ebe0` (Pentelic marble, warm), `--paper #fcf9f3`, `--side #e8dfcf`, `--line #d2c5b0`, `--ctl #7d7062` (4.1:1), `--ink #1f1c1a` (14.3:1), `--muted #5a524a` (6.5:1), Pompeian red `#8e2a23` (rail and headings, 7.1:1 on bg; white on it 8.4:1), olive `#4a5a36` (6.3:1), ochre `#c1923a` for bands and fills, ochre text `#7a5a14` (5.4:1), good `#2b6a3a`, bad `#b3261e`.
- Dark (a lamp lit room, not a night sky): `--bg #221f1c`, `--paper #2c2824`, `--side #36302b`, `--ink #eee6da` (13.3:1), `--muted #c2b6a6` (8.2:1), Pompeian `#e5938a`, ochre `#d9b264`, olive `#b4c48f`, `--ctl #a89a88`, good `#93d3a0`, bad `#ff9d8d`.
- Not all brown: the red rail, the black meander and the olive keep it lively.

**Type.** Headings and Greek reading text: bundled **GFS Didot** (OFL) for headings, **GFS Neohellenic** (OFL) for Greek running text; fallback `Charter, "Palatino Linotype", Palatino, Cambria, Georgia, serif`. Interface: system sans.

**Corners.** Square. Panels get a single black rule with an ochre rule inside (as a painted panel frame); Home's header is a low pediment (a triangle of 1:8 slope over a plain entablature); corner pieces are anthemion acroteria (a palmette of seven lobes standing on a pair of volutes, as on Ziller's roof lines).

**Patterns.**
1. *Meander, after the Dipylon Amphora* (Athens NAM 804, about 760 to 750 BC, whose friezes include meanders and key patterns: [Dipylon Amphora](https://en.wikipedia.org/wiki/Dipylon_Amphora)). A continuous key, drawn as the boundary between two interlocking hooked regions, so it never breaks: one period is `M0 3H2V11H10V5H6V7H8V9H4V3H10` (period 10 wide, 14 high, stroke width 1, square joins), repeated by translating 10 units; framing rules at y 1.5 and 12.5. Black on the ochre band, or ochre on the red rail. Rendered and checked in scratch (`render/m3.svg`). Use it as a rule under headings and along the rail, never as a field behind text.
2. *Anthemion frieze, of the kind carved on the Erechtheion* (check the exact band against a photograph of the north porch before drawing): alternating seven lobe palmette and three petal lotus, each pair joined by an S volute, period 40 units, height 18; ochre outline on paper at 30 percent for Home's header band.
3. *Pompeian panels*: the rail is a tall painted pilaster (the "tall feature"): Pompeian red ground, a thin ochre inner frame, a candelabrum stem of stacked acanthus cups down its centre, a meander band at its foot.
4. *Foot of Grammar*: a row of Athenian neoclassical house fronts (two storeys, three bays, a marble balcony on brackets, a pediment over the door, antefixes on the eaves), line drawn in ink at low weight, sitting on the page's foot rule, after the Plaka and Kerameikos street fronts in old photographs.

**Why it will not read as a tourist poster.** It is a real house and a real decade, with no Parthenon on a hill and no white and blue; the antique shows up the way Athenians of 1880 used it, painted inside a city house. The meander is the Geometric vase's own, not the diner cup's.

### D2. Hosios Loukas: marble and mosaic borders

**Source.** The monastery of Hosios Loukas in Boeotia, its katholikon tentatively dated 1011 to 1012, with the best preserved mosaics of the Middle Byzantine period, a World Heritage Site since 1990 with Daphni and Nea Moni ([Hosios Loukas, Wikipedia](https://en.wikipedia.org/wiki/Hosios_Loukas)). Use only the ornament: the marble revetment of the lower walls (book matched: slabs sawn from one block and opened like a book, so the veins mirror), the marble floors, and the mosaic border bands (sawtooth, stepped "rainbow" stripes shading from dark to light, and the guilloche of two twisted ribbons). These are the general vocabulary of Middle Byzantine church decoration; check each against photographs of the katholikon before drawing. No saints, no icons, no religious text.

**Palette.** Light: `--bg #f2eee6`, `--paper #fffdf8`, `--side #e7e0d2`, `--ink #1d2130` (13.8:1), `--muted #545868` (6.1:1), lapis `#23407a` (8.7:1), gold for rules and fills `#c4a04a`, gold text `#765610` (5.8:1), porphyry `#6e2a3a` (8.8:1), verde antico `#2d5c4c` (6.6:1), good `#2b6a3a`, bad `#b3261e`. Dark: lapis night is the obvious move and the one to avoid (heavy dark themes were disliked); keep dark warm grey `#25231f` with gold rules.

**Type.** GFS Didot headings; body system sans; Greek reading text in GFS Neohellenic.

**Corners.** Square panels; arched (semicircular) mounts for story pieces like a window of the katholikon.

**Patterns.** (1) Book matched marble on the rail: one marble vein drawing mirrored about the rail's centre line, light grey on white, 10 percent. (2) Guilloche: two ribbons, period 24, amplitude 6, crossing over and under, with a gold dot in each eye. (3) Rainbow band: five stripes in steps of one colour (lapis to sky to white), 2 units each, as a header rule. (4) Marble floor roundels: a quincunx (four circles round a fifth, joined by bands, the common Middle Byzantine floor figure) as Home's shaped header.

**Why not a tourist poster.** It is ornament, not the gold icons sold in Plaka shops; but lapis and gold sit near Ṭalāqa's riad and Svobodno's gilt, and the religious setting is a risk for a family pilot. Recommended only as a source of pieces (the monastery and its marbles), not as the whole desk.

### D3. Theophilos: the painted coffeehouse wall

**Source.** Theophilos Hatzimihail of Lesbos (born about 1870 at Vareia, died March 1934), the self taught painter of Greek characters, folklore and history (his Erotokritos and Arethousa of 1933 is among the pieces below), in flat bright colour; in 1965 the publisher Tériade gave a museum for his work at Vareia ([Theophilos, Wikipedia](https://en.wikipedia.org/wiki/Theophilos_Hatzimihail)). His works are in the public domain (he died more than 70 years ago).

**Palette.** Light: `--bg #f6f0e2` (lime wash), `--paper #fffbf2`, `--side #ebe1cb`, `--ink #1f1e1c` (14.7:1), `--muted #5a5249`, sky `#2a5d8f` (6.0:1), terracotta `#a3442a` (5.4:1), olive `#4b6b2e` (5.4:1), a bright painted frame yellow `#e6b73c` for fills, good `#2b6a3a`, bad `#b3261e`.

**Type.** GFS Neohellenic for headings and Greek; system sans for the interface.

**Corners.** Painted frames: a 6px coloured band with a darker inner line, rounded 4px, and small painted flower sprigs at the corners.

**Patterns.** A painted ribbon twisted round a rod (a spiral stripe, period 20, two colours) as the rail; a garland of five petal flowers along the foot.

**Why not a tourist poster.** Naive art is genuine and much loved in Greece, but across a whole desk it turns sweet quickly, and much of Theophilos' subject matter is fighters of the Revolution. Better as a source of pieces (several below) than as the frame.

### Desk recommendation: D1, the Iliou Melathron

It gives Matthew everything he liked in one coherent room: a regal frame (black and ochre rules on marble), a tall feature down the rail (the Pompeian pilaster), a shaped header (the pediment), corner pieces (the acroteria), a row of houses along the foot of Grammar, and captioned pieces that can range from the Bronze Age to the 1960s because Schliemann's house was itself a museum of all of it. Its palette (marble, Pompeian red, black, ochre, olive) is unlike the other desks (Svobodno's black and gold album, Couramment's République blue, Ṭalāqa's riad, Líofa's gold, Vlot's Compositie). It avoids every cliché in the list at the top, and its one pattern, the meander, is drawn from a named Geometric vase.

Pairing: the phone's Akrotiri and the desk's Iliou Melathron share the red ochre family and a warm white ground, so the two read as one Greek course without being the same look.

---

## Part 2. Captioned culture pieces for the desk (77, every one with a public domain or CC0 image)

**How they were checked (16 Dec 2026).**
- Captions: every date, number, person and place in a caption appears in the linked source. The Wikipedia texts were read in full by script and searched for each fact, and museum pages were read directly. Where a fact could not be confirmed it was cut, for example a height for the Dipylon Amphora or the number of sheets of Rigas's map. Before shipping, copy each source URL into `look.js` as a comment beside its piece, as THEMES-BUILD.md asks.
- Images: each licence below is the licence template on the Commons file page, read through the Commons API (`extmetadata.LicenseShortName`, the same text the file page shows). The count is 62 public domain and 15 CC0. "Released by the photographer" means a modern photograph that its author put in the public domain. Photographs of flat artworks (frescoes, mosaics, paintings) are public domain as PD-Art.
- The pieces are drawn as new flat SVG after the image, as the Russian desk's were ("no image copied or traced" in the strict sense, a faint line drawing after it). So even the few files with a weaker licence carry little risk; the weakest is flagged (Elytis).
- Captions are English, short, and give a checked fact rather than describing the picture. They use no dashes. Religious sites appear as places and dates, never as text or figures of saints. Nothing touches present day politics or borders: Hagia Sophia stays in 537, and Seferis is "born in Smyrna", with no more said.

**Suggested fixed pieces for the parts** (the `parts` map in look.js):

| Part | Piece |
|---|---|
| Home fallback | The Room of the Lilies |
| Lessons | The Iliou Melathron |
| Grammar | The Greek alphabet (with the row of Athenian house fronts along the foot) |
| Verbs | Linear B |
| Reading | Erotokritos (the 1713 title page), with Cavafy and Papadiamantis kept for stories |
| Extra practice | Antikythera mechanism |
| My work | Euclid's Elements |
| Settings | Tower of the Winds |

Units, stories and texts should be hand-set once the Greek course's units exist, so each piece fits its content and no two neighbouring units share one. The spread below (Bronze Age to the 1960s; islands, Crete, Athens, Thessaloniki, Epirus, the Peloponnese; food, music, science, literature) is wide enough for that.

### Bronze Age: Thera, Crete, Mycenae

1. **The Room of the Lilies**  
   Caption: Painted on Thera before the eruption of the 16th century BC, the Spring Fresco was uncovered in Room Delta 2 at Akrotiri in 1970.  
   Fact source: <https://en.wikipedia.org/wiki/Akrotiri_(prehistoric_city)>  
   Image: [Akrotiri Spring Fresco.jpg](https://commons.wikimedia.org/wiki/File:Akrotiri_Spring_Fresco.jpg), licence on the file page: **CC0**  
   Note: Museum photograph released CC0 by the photographer; flat wall painting, ideal for tracing.

2. **Dolphins of Knossos**  
   Caption: Arthur Evans began large scale excavations at Knossos in 1900. Later Greek tradition remembered its maze of rooms as the Labyrinth.  
   Fact source: <https://en.wikipedia.org/wiki/Knossos>  
   Image: [Heraklion — Dolphin fresco.jpg](https://commons.wikimedia.org/wiki/File:Heraklion_%E2%80%94_Dolphin_fresco.jpg), licence on the file page: **CC0**

3. **The Phaistos Disc**  
   Caption: Luigi Pernier found the clay disc at Phaistos on 3 July 1908. Its spiral text has 242 stamped signs of 45 kinds, still unread.  
   Fact source: <https://en.wikipedia.org/wiki/Phaistos_Disc>  
   Image: [Phaistos Disc — Side A.jpg](https://commons.wikimedia.org/wiki/File:Phaistos_Disc_%E2%80%94_Side_A.jpg), licence on the file page: **Public domain**; released by the photographer

4. **Mask of Agamemnon**  
   Caption: Heinrich Schliemann found this gold mask in Grave V of Grave Circle A at Mycenae in 1876.  
   Fact source: <https://en.wikipedia.org/wiki/Mask_of_Agamemnon>  
   Image: [Athens — Mask of Agamemnon.jpg](https://commons.wikimedia.org/wiki/File:Athens_%E2%80%94_Mask_of_Agamemnon.jpg), licence on the file page: **Public domain**; released by the photographer

5. **The Lion Gate**  
   Caption: Built around 1250 BC, the gate of Mycenae has the only relief described in the literature of classical antiquity. Mycenae and Tiryns joined the World Heritage List in 1999.  
   Fact source: <https://en.wikipedia.org/wiki/Lion_Gate> and <https://en.wikipedia.org/wiki/Mycenae>  
   Image: [Underwood & Underwood - The Lion Gate at Mycenae - Google Art Project.jpg](https://commons.wikimedia.org/wiki/File:Underwood_%26_Underwood_-_The_Lion_Gate_at_Mycenae_-_Google_Art_Project.jpg), licence on the file page: **Public domain**; stereograph, 1897


### Ancient Greece

6. **The François Vase**  
   Caption: Ergotimos made it and Kleitias painted it, about 570 BC. Its friezes hold 270 figures, 121 of them named.  
   Fact source: <https://en.wikipedia.org/wiki/Fran%C3%A7ois_Vase>  
   Image: [Ca. 1895-1920 drawing of the François Vase ca 575 BCE.jpg](https://commons.wikimedia.org/wiki/File:Ca._1895-1920_drawing_of_the_Fran%C3%A7ois_Vase_ca_575_BCE.jpg), licence on the file page: **Public domain**; drawing, about 1895 to 1920  
   Note: A line drawing already: the best tracing source in the list.

7. **Dionysus at sea**  
   Caption: Exekias signed this cup between 540 and 530 BC. Vines grow from the mast of Dionysus’s ship and dolphins swim below. It is in Munich.  
   Fact source: <https://en.wikipedia.org/wiki/Dionysus_Cup>  
   Image: [Exekias Dionysos Staatliche Antikensammlungen 2044 n2.jpg](https://commons.wikimedia.org/wiki/File:Exekias_Dionysos_Staatliche_Antikensammlungen_2044_n2.jpg), licence on the file page: **Public domain**

8. **The Charioteer of Delphi**  
   Caption: Found at Delphi in 1896, the bronze stands 1.8 m tall. It marks a chariot victory at the Pythian Games of 478 or 474 BC.  
   Fact source: <https://en.wikipedia.org/wiki/Charioteer_of_Delphi>  
   Image: [Aurige. Musée Delphes. Grèce.png](https://commons.wikimedia.org/wiki/File:Aurige._Mus%C3%A9e_Delphes._Gr%C3%A8ce.png), licence on the file page: **CC0**

9. **The Erechtheion**  
   Caption: Six maidens, the caryatids, carry the roof of its porch on the Acropolis. Work on the temple seems to have ended in 406 to 405 BC.  
   Fact source: <https://en.wikipedia.org/wiki/Erechtheion>  
   Image: [62. Athènes. Temple de Minerve Poliade (restauration numérique).jpg](https://commons.wikimedia.org/wiki/File:62._Ath%C3%A8nes._Temple_de_Minerve_Poliade_%28restauration_num%C3%A9rique%29.jpg), licence on the file page: **CC0**  
   Note: Girault de Prangey’s daguerreotype of 1842, the first photograph of the building (digital restoration).

10. **Tower of the Winds**  
   Caption: An octagon of Pentelic marble in the Roman Agora of Athens, with a relief of one of the eight winds on each face and eight sundials.  
   Fact source: <https://en.wikipedia.org/wiki/Tower_of_the_Winds>  
   Image: [Boreas, the north wind; is cold, fierce and stormy - Stuart James & Revett Nicholas - 1762.jpg](https://commons.wikimedia.org/wiki/File:Boreas,_the_north_wind%3B_is_cold,_fierce_and_stormy_-_Stuart_James_%26_Revett_Nicholas_-_1762.jpg), licence on the file page: **Public domain**; engraving, Stuart and Revett, 1762

11. **Song of Seikilos**  
   Caption: Carved on a grave pillar in the 1st or 2nd century AD and found at Tralles in 1883, it is the oldest complete song that survives with its music.  
   Fact source: <https://en.wikipedia.org/wiki/Seikilos_epitaph>  
   Image: [Epitaph of Seikilos, lyrics and ancient musical score-notation.png](https://commons.wikimedia.org/wiki/File:Epitaph_of_Seikilos,_lyrics_and_ancient_musical_score-notation.png), licence on the file page: **CC0**  
   Note: A transcription with the ancient letter notation; trace as a band of signs, never as text to read.

12. **Euclid’s Elements**  
   Caption: Erhard Ratdolt first printed the Elements in Venice in 1482. It is said to be second only to the Bible in the number of editions.  
   Fact source: <https://en.wikipedia.org/wiki/Euclid%27s_Elements>  
   Image: [Euclid Vat ms no 190 I prop 47.jpg](https://commons.wikimedia.org/wiki/File:Euclid_Vat_ms_no_190_I_prop_47.jpg), licence on the file page: **Public domain**; 9th century manuscript

13. **Measuring the Earth**  
   Caption: Eratosthenes compared the noon sun at Alexandria and Syene and reached about 250,000 stadia for the Earth’s circumference.  
   Fact source: <https://en.wikipedia.org/wiki/Eratosthenes>  
   Image: [Mappa di Eratostene.jpg](https://commons.wikimedia.org/wiki/File:Mappa_di_Eratostene.jpg), licence on the file page: **Public domain**; map after Eratosthenes, Bunbury 1883

14. **The Greek alphabet**  
   Caption: Adapted from Phoenician letters, it was the first known alphabet to write vowels as well as consonants. Greek has been written in it since the 8th century BC.  
   Fact source: <https://en.wikipedia.org/wiki/Greek_alphabet>  
   Image: [Bankes Homer - 2nd Century..JPG](https://commons.wikimedia.org/wiki/File:Bankes_Homer_-_2nd_Century..JPG), licence on the file page: **Public domain**; facsimile, 1903

15. **Victory of Samothrace**  
   Caption: Charles Champoiseau found her on Samothrace on 13 April 1863. She now stands in the Louvre.  
   Fact source: <https://en.wikipedia.org/wiki/Winged_Victory_of_Samothrace>  
   Image: [Victoire de Samothrace - Musee du Louvre - 20190812.jpg](https://commons.wikimedia.org/wiki/File:Victoire_de_Samothrace_-_Musee_du_Louvre_-_20190812.jpg), licence on the file page: **CC0**

16. **Aphrodite of Milos**  
   Caption: A farmer found the statue on Milos on 8 April 1820. It has been in the Louvre since 1821.  
   Fact source: <https://en.wikipedia.org/wiki/Venus_de_Milo>  
   Image: [Paris Louvre Venus de Milo Debay drawing.jpg](https://commons.wikimedia.org/wiki/File:Paris_Louvre_Venus_de_Milo_Debay_drawing.jpg), licence on the file page: **Public domain**; drawing, 1821

17. **Lions of Delos**  
   Caption: Shortly before 600 BC the people of Naxos dedicated a terrace of marble lions to Apollo on Delos. The island joined the World Heritage List in 1990.  
   Fact source: <https://en.wikipedia.org/wiki/Delos>  
   Image: [Carl Anton Joseph Rottmann 001.jpg](https://commons.wikimedia.org/wiki/File:Carl_Anton_Joseph_Rottmann_001.jpg), licence on the file page: **Public domain**; Carl Rottmann, 1847

18. **Antikythera mechanism**  
   Caption: Sponge divers from Symi found the wreck in 1900. The geared bronze device of the 2nd century BC is now in 82 fragments.  
   Fact source: <https://en.wikipedia.org/wiki/Antikythera_mechanism>  
   Image: [Antikythera Mechanism Gears & Inscriptions (28379344072).jpg](https://commons.wikimedia.org/wiki/File:Antikythera_Mechanism_Gears_%26_Inscriptions_%2828379344072%29.jpg), licence on the file page: **CC0**  
   Note: For line tracing the schematic File:Antikythera mechanism.svg (public domain) is easier.

19. **The Dipylon Amphora**  
   Caption: Painted around 760 to 750 BC and now in the National Archaeological Museum, Athens. Its meanders and key patterns define the Geometric style.  
   Fact source: <https://en.wikipedia.org/wiki/Dipylon_Amphora>  
   Image: [Vaso del Dipylon.jpg](https://commons.wikimedia.org/wiki/File:Vaso_del_Dipylon.jpg), licence on the file page: **CC0**  
   Note: The desk meander is drawn after this vase.

20. **Linear B**  
   Caption: Michael Ventris deciphered Linear B in 1952, building on the work of Alice Kober. The tablets turned out to be written in Greek.  
   Fact source: <https://en.wikipedia.org/wiki/Linear_B>  
   Image: [KN Sc 230.svg](https://commons.wikimedia.org/wiki/File:KN_Sc_230.svg), licence on the file page: **Public domain**; drawing of a Knossos tablet

21. **Theatre of Epidaurus**  
   Caption: Built about 340 to 300 BC, by Pausanias’s account to a design by Polykleitos the Younger, it seated 13,000 to 14,000 people.  
   Fact source: <https://en.wikipedia.org/wiki/Ancient_Theatre_of_Epidaurus>  
   Image: [Ancient Greek theater, Epidauros, Greece - DPLA - 39c1f294dc8f34a15845d1364c25cbb5 (page 1).jpg](https://commons.wikimedia.org/wiki/File:Ancient_Greek_theater,_Epidauros,_Greece_-_DPLA_-_39c1f294dc8f34a15845d1364c25cbb5_%28page_1%29.jpg), licence on the file page: **Public domain**; Nicholas Catsimpoolas, via DPLA


### Byzantium

22. **Hagia Sophia**  
   Caption: Isidore of Miletus and Anthemius of Tralles designed it for Justinian. Finished in 537, it had the largest interior space in the world.  
   Fact source: <https://en.wikipedia.org/wiki/Hagia_Sophia>  
   Image: [Centre de la galerie - Fossati Gaspard - 1852.jpg](https://commons.wikimedia.org/wiki/File:Centre_de_la_galerie_-_Fossati_Gaspard_-_1852.jpg), licence on the file page: **Public domain**; lithograph after Gaspare Fossati, 1852  
   Note: Caption stays in the 6th century; nothing about the building’s later or present status.

23. **Hosios Loukas**  
   Caption: Its main church, tentatively dated 1011 to 1012, keeps the best preserved mosaics of the Middle Byzantine period. A World Heritage Site since 1990.  
   Fact source: <https://en.wikipedia.org/wiki/Hosios_Loukas>  
   Image: [Hosios Loukas Crypt (west groin-vault).jpg](https://commons.wikimedia.org/wiki/File:Hosios_Loukas_Crypt_%28west_groin-vault%29.jpg), licence on the file page: **Public domain**; photograph of an 11th century mosaic; PD-Art  
   Note: Trace the ornament bands and vault shapes only, never the saints.

24. **Daphni**  
   Caption: The monastery west of Athens has mosaics of about 1100. It joined the World Heritage List in 1990 with Hosios Loukas and Nea Moni.  
   Fact source: <https://en.wikipedia.org/wiki/Daphni_Monastery> and <https://en.wikipedia.org/wiki/Hosios_Loukas>  
   Image: [Monastery of Daphni - Du Moncel Théodore - 1843.jpg](https://commons.wikimedia.org/wiki/File:Monastery_of_Daphni_-_Du_Moncel_Th%C3%A9odore_-_1843.jpg), licence on the file page: **Public domain**; lithograph, Du Moncel, 1843

25. **Nea Moni, Chios**  
   Caption: Constantine IX began the monastery after he became emperor in 1042. Its church was inaugurated in 1049.  
   Fact source: <https://en.wikipedia.org/wiki/Nea_Moni_of_Chios>  
   Image: [Nea Moni (plan of kafolikon).jpg](https://commons.wikimedia.org/wiki/File:Nea_Moni_%28plan_of_kafolikon%29.jpg), licence on the file page: **Public domain**; plan, James Fergusson, 1855  
   Note: A plan drawing: good as a faint line piece.

26. **Mount Athos**  
   Caption: The mountain rises to 2,033 m above its peninsula. Its monastic community joined the World Heritage List in 1988.  
   Fact source: <https://en.wikipedia.org/wiki/Mount_Athos>  
   Image: [Refectory in a Greek Monastery (Mount Athos).png](https://commons.wikimedia.org/wiki/File:Refectory_in_a_Greek_Monastery_%28Mount_Athos%29.png), licence on the file page: **Public domain**; Théodore Ralli, about 1885

27. **Meteora**  
   Caption: Twenty four monasteries were built on its rock pillars, mainly from the 14th century. Six still function.  
   Fact source: <https://en.wikipedia.org/wiki/Meteora>  
   Image: [General view of the principal monasteries of Meteora - Mahaffy John Pentland - 1890.jpg](https://commons.wikimedia.org/wiki/File:General_view_of_the_principal_monasteries_of_Meteora_-_Mahaffy_John_Pentland_-_1890.jpg), licence on the file page: **Public domain**; engraving, 1890

28. **Theophanes the Cretan**  
   Caption: The Cretan painter moved to Mount Athos before 1527 and painted the narthex of Saint Nicholas Anapafsas at Meteora.  
   Fact source: <https://en.wikipedia.org/wiki/Theophanes_the_Cretan>  
   Image: [Adam naming the animals - St. Nicholas Anapavsa Monastery, Meteora - Theophanes of Crete, 16th c..jpg](https://commons.wikimedia.org/wiki/File:Adam_naming_the_animals_-_St._Nicholas_Anapavsa_Monastery,_Meteora_-_Theophanes_of_Crete,_16th_c..jpg), licence on the file page: **Public domain**; 16th century fresco  
   Note: Adam naming the animals: the animals trace well; no saints.

29. **Mystras**  
   Caption: The Byzantine city of churches, palaces and a fortress was inscribed as a World Heritage Site in 1989.  
   Fact source: <https://en.wikipedia.org/wiki/Mystras>  
   Image: [MistraCoronelli1686.jpg](https://commons.wikimedia.org/wiki/File:MistraCoronelli1686.jpg), licence on the file page: **Public domain**; Coronelli, 1686

30. **Monemvasia**  
   Caption: Its name means single entrance: a 400 m sandy isthmus joins the rock to the land. The Italian form, Malvasia, named a wine.  
   Fact source: <https://en.wikipedia.org/wiki/Monemvasia>  
   Image: [De wit 1680 monemvasia b.jpg](https://commons.wikimedia.org/wiki/File:De_wit_1680_monemvasia_b.jpg), licence on the file page: **Public domain**; Frederik de Wit, 1680

31. **Patmos**  
   Caption: In 1088 Alexios I Komnenos gave Patmos to the monk Christodoulos, who built the monastery of Saint John. It joined the World Heritage List in 1999.  
   Fact source: <https://en.wikipedia.org/wiki/Monastery_of_Saint_John_the_Theologian>  
   Image: [Chora of Patmos1.jpg](https://commons.wikimedia.org/wiki/File:Chora_of_Patmos1.jpg), licence on the file page: **Public domain**; released by the photographer


### Venetian and Ottoman centuries

32. **El Greco’s Toledo**  
   Caption: Domenikos Theotokopoulos was born on Crete in 1541, settled in Toledo in 1577 and died there on 7 April 1614.  
   Fact source: <https://en.wikipedia.org/wiki/El_Greco>  
   Image: [El Greco View of Toledo.jpg](https://commons.wikimedia.org/wiki/File:El_Greco_View_of_Toledo.jpg), licence on the file page: **Public domain**

33. **Erotokritos**  
   Caption: Vitsentzos Kornaros’s romance of 10,012 rhymed fifteen syllable lines was first printed in Venice in 1713.  
   Fact source: <https://en.wikipedia.org/wiki/Erotokritos>  
   Image: [Erotokritos-1stEd-Venice1713.jpg](https://commons.wikimedia.org/wiki/File:Erotokritos-1stEd-Venice1713.jpg), licence on the file page: **Public domain**; title page, Venice 1713

34. **Corfu**  
   Caption: The name comes from the Byzantine Koryfo, city of the peaks. Its Venetian old town joined the World Heritage List in 2007.  
   Fact source: <https://en.wikipedia.org/wiki/Corfu>  
   Image: [Corfu Pinargenti 1573.jpg](https://commons.wikimedia.org/wiki/File:Corfu_Pinargenti_1573.jpg), licence on the file page: **Public domain**; Simon Pinargenti, 1573

35. **Rhodes of the Knights**  
   Caption: The Knights Hospitaller took Rhodes in 1306 to 1310 and built its high town. The medieval city joined the World Heritage List in 1988.  
   Fact source: <https://en.wikipedia.org/wiki/Rhodes> and <https://en.wikipedia.org/wiki/Medieval_City_of_Rhodes>  
   Image: [A small harbour in Rhodes.jpg](https://commons.wikimedia.org/wiki/File:A_small_harbour_in_Rhodes.jpg), licence on the file page: **Public domain**; 19th century

36. **Ambelakia**  
   Caption: In the late 18th century the cotton dyers of Ambelakia sold scarlet yarn as far as Vienna, Leipzig and Hamburg.  
   Fact source: <https://en.wikipedia.org/wiki/Ampelakia,_Larissa>  
   Image: [Stefanos Stournaras Ambelakia No6 c1910.jpg](https://commons.wikimedia.org/wiki/File:Stefanos_Stournaras_Ambelakia_No6_c1910.jpg), licence on the file page: **Public domain**; postcard, Stephanos Stournaras, about 1910  
   Note: The article is thinly cited: keep the caption this general.

37. **Kastoria**  
   Caption: On a promontory in Lake Orestiada, Kastoria is known for its Byzantine churches and its fur trade.  
   Fact source: <https://en.wikipedia.org/wiki/Kastoria>  
   Image: [Furriers in Kastoria, 2014-05, Pouliopoulis family (1).jpg](https://commons.wikimedia.org/wiki/File:Furriers_in_Kastoria,_2014-05,_Pouliopoulis_family_%281%29.jpg), licence on the file page: **Public domain**; released by the photographer, 2014

38. **Metsovo**  
   Caption: High in the Pindus between Ioannina and Meteora, Metsovo is the largest centre of Aromanian life in Greece.  
   Fact source: <https://en.wikipedia.org/wiki/Metsovo>  
   Image: [Metsovo, panorama od 1899.jpg](https://commons.wikimedia.org/wiki/File:Metsovo,_panorama_od_1899.jpg), licence on the file page: **Public domain**; Manakis brothers, 1899

39. **Zagori**  
   Caption: Its 46 villages were linked by mountain paths and arched stone bridges until roads came in the 1950s. UNESCO listed it in 2023.  
   Fact source: <https://en.wikipedia.org/wiki/Zagori>  
   Image: [Kokkoros kőhíd 02.jpg](https://commons.wikimedia.org/wiki/File:Kokkoros_k%C5%91h%C3%ADd_02.jpg), licence on the file page: **CC0**  
   Note: The Kokkoros bridge in Zagori (photographed 2025). Confirm the location on the file page before captioning it by name.

40. **Rigas’s great map**  
   Caption: Rigas Velestinlis published his Charta, a great map of Greece, in Vienna in 1797.  
   Fact source: <https://en.wikipedia.org/wiki/Rigas_Feraios>  
   Image: [Χάρτα του Ρήγα, Κύρια παράσταση και τίτλος, 1797.jpg](https://commons.wikimedia.org/wiki/File:%CE%A7%CE%AC%CF%81%CF%84%CE%B1_%CF%84%CE%BF%CF%85_%CE%A1%CE%AE%CE%B3%CE%B1,_%CE%9A%CF%8D%CF%81%CE%B9%CE%B1_%CF%80%CE%B1%CF%81%CE%AC%CF%83%CF%84%CE%B1%CF%83%CE%B7_%CE%BA%CE%B1%CE%B9_%CF%84%CE%AF%CF%84%CE%BB%CE%BF%CF%82,_1797.jpg), licence on the file page: **Public domain**; 1797

41. **The towers of the Mani**  
   Caption: Mani was once called Many-Towered Maina for its tower houses. It ends at Cape Matapan, the southernmost point of mainland Greece.  
   Fact source: <https://en.wikipedia.org/wiki/Mani_Peninsula>  
   Image: [Vathia Mani Greece.jpg](https://commons.wikimedia.org/wiki/File:Vathia_Mani_Greece.jpg), licence on the file page: **Public domain**; released by the photographer, 1996


### 1821 and the new state

42. **Bouboulina**  
   Caption: Born in 1771, she grew up on Spetses and armed her own ship, the Agamemnon, with 18 cannons.  
   Fact source: <https://en.wikipedia.org/wiki/Laskarina_Bouboulina>  
   Image: [Bouboulina Russian engraving 19th c.jpg](https://commons.wikimedia.org/wiki/File:Bouboulina_Russian_engraving_19th_c.jpg), licence on the file page: **Public domain**; 19th century engraving

43. **Byron at Missolonghi**  
   Caption: Byron spent £4,000 of his own money refitting the Greek fleet. He died of fever at Missolonghi on 19 April 1824.  
   Fact source: <https://en.wikipedia.org/wiki/Lord_Byron>  
   Image: [Lord Byron at Missolonghi.jpg](https://commons.wikimedia.org/wiki/File:Lord_Byron_at_Missolonghi.jpg), licence on the file page: **Public domain**; Theodoros Vryzakis, 1861

44. **Hymn to Liberty**  
   Caption: Dionysios Solomos of Zakynthos finished his Hymn to Liberty in May 1823. This edition appeared in 1825.  
   Fact source: <https://en.wikipedia.org/wiki/Dionysios_Solomos>  
   Image: [Ymnos Eis Tin Eleftherian.Book cover.1825.jpg](https://commons.wikimedia.org/wiki/File:Ymnos_Eis_Tin_Eleftherian.Book_cover.1825.jpg), licence on the file page: **Public domain**; 1825

45. **Nafplio**  
   Caption: The first capital of the modern Greek state, from 1827 to 1834. Palamidi above it was the last great Venetian fortress overseas.  
   Fact source: <https://en.wikipedia.org/wiki/Nafplio>  
   Image: [Peter von Hess - The Entry of King Othon of Greece into Nauplia - WGA11386.jpg](https://commons.wikimedia.org/wiki/File:Peter_von_Hess_-_The_Entry_of_King_Othon_of_Greece_into_Nauplia_-_WGA11386.jpg), licence on the file page: **Public domain**; Peter von Hess


### Modern Greece: Athens and the railways

46. **The Iliou Melathron**  
   Caption: Ernst Ziller built this house for Heinrich Schliemann in 1878 to 1880. Since 1998 it has held the Numismatic Museum.  
   Fact source: <https://en.wikipedia.org/wiki/Iliou_Melathron> and <https://en.wikipedia.org/wiki/Numismatic_Museum_of_Athens>  
   Image: [Athina - Iliou Melathron.JPG](https://commons.wikimedia.org/wiki/File:Athina_-_Iliou_Melathron.JPG), licence on the file page: **Public domain**; photograph, 1896  
   Note: The desk theme’s own source: use it on Home or Grammar.

47. **The Academy of Athens**  
   Caption: Theophil Hansen designed it in 1859, one of a trilogy with the University and the National Library. Simon Sinas paid for it; it was finished in 1885.  
   Fact source: <https://en.wikipedia.org/wiki/Academy_of_Athens_(modern)>  
   Image: [Academy of Athens, Greece.jpg](https://commons.wikimedia.org/wiki/File:Academy_of_Athens,_Greece.jpg), licence on the file page: **CC0**

48. **The marble stadium**  
   Caption: Rebuilt in Pentelic marble with George Averoff’s help, it hosted the first modern Olympics in 1896. It is the only stadium built entirely of marble.  
   Fact source: <https://en.wikipedia.org/wiki/Panathenaic_Stadium>  
   Image: [Panathenaic Stadium 1896 oppening.jpg](https://commons.wikimedia.org/wiki/File:Panathenaic_Stadium_1896_oppening.jpg), licence on the file page: **Public domain**; 1896

49. **Spyridon Louis**  
   Caption: A water carrier from Marousi, he won the first Olympic marathon in 1896, ahead of sixteen other runners.  
   Fact source: <https://en.wikipedia.org/wiki/Spyridon_Louis>  
   Image: [Spyridon Louis 1896.jpg](https://commons.wikimedia.org/wiki/File:Spyridon_Louis_1896.jpg), licence on the file page: **Public domain**; about 1896

50. **The Olympic Hymn**  
   Caption: Spyridon Samaras of Corfu set words by Kostis Palamas. It was first sung at the opening of the 1896 Games.  
   Fact source: <https://en.wikipedia.org/wiki/Spyridon_Samaras> and <https://en.wikipedia.org/wiki/Kostis_Palamas>  
   Image: [Commemorative album of 1896 Olympic Games - cover by E. Gilliéron.jpg](https://commons.wikimedia.org/wiki/File:Commemorative_album_of_1896_Olympic_Games_-_cover_by_E._Gilli%C3%A9ron.jpg), licence on the file page: **Public domain**; Émile Gilliéron, 1896

51. **The Corinth Canal**  
   Caption: Finished on 25 July 1893 after eleven years of work, the canal is 6.4 km long and 24.6 m wide at sea level.  
   Fact source: <https://en.wikipedia.org/wiki/Corinth_Canal>  
   Image: [Canal Maritime de Corinthe 1882.JPG](https://commons.wikimedia.org/wiki/File:Canal_Maritime_de_Corinthe_1882.JPG), licence on the file page: **Public domain**; 1882

52. **The rack railway to Kalavryta**  
   Caption: The 750 mm line opened on 10 March 1896. Where the gradient passes 10 percent, a cog wheel grips a toothed rail.  
   Fact source: <https://en.wikipedia.org/wiki/Diakopto%E2%80%93Kalavryta_railway>  
   Image: [Diakofto Kalavrita railway (1).jpg](https://commons.wikimedia.org/wiki/File:Diakofto_Kalavrita_railway_%281%29.jpg), licence on the file page: **Public domain**; released by the photographers, 2009

53. **The little train of Pelion**  
   Caption: Evaristo de Chirico, father of the painter Giorgio de Chirico, designed the 600 mm line. It reached Milies in 1903.  
   Fact source: <https://en.wikipedia.org/wiki/Pelion_railway>  
   Image: [Pelion Railway 1913-36m.jpg](https://commons.wikimedia.org/wiki/File:Pelion_Railway_1913-36m.jpg), licence on the file page: **Public domain**; postcard, Stephanos Stournaras, posted 1912

54. **Ermoupoli**  
   Caption: Founded in the 1820s by islanders who fled the war, it grew into the capital of Syros and of the Cyclades.  
   Fact source: <https://en.wikipedia.org/wiki/Ermoupoli> and <https://en.wikipedia.org/wiki/Syros>  
   Image: [Syros1904.jpg](https://commons.wikimedia.org/wiki/File:Syros1904.jpg), licence on the file page: **Public domain**; 1904


### Thessaloniki and the north

55. **The White Tower**  
   Caption: Built by the Ottomans after 1430, it is a drum 23 m across and 34 m high on the Thessaloniki waterfront.  
   Fact source: <https://en.wikipedia.org/wiki/White_Tower_of_Thessaloniki>  
   Image: [White tower 1912.jpg](https://commons.wikimedia.org/wiki/File:White_tower_1912.jpg), licence on the file page: **Public domain**; 1912

56. **The Arch of Galerius**  
   Caption: Raised in 298 to 299 AD and dedicated in 303, it was part of the emperor Galerius’s palace quarter in Thessaloniki.  
   Fact source: <https://en.wikipedia.org/wiki/Arch_of_Galerius_and_Rotunda>  
   Image: [Thessaloniki Galerius arch Serrieu.jpg](https://commons.wikimedia.org/wiki/File:Thessaloniki_Galerius_arch_Serrieu.jpg), licence on the file page: **Public domain**; Serrieu and Fauvel, 1831

57. **Frappé**  
   Caption: In 1957, at the Thessaloniki International Fair, Dimitris Vakondios shook instant coffee with cold water and ice.  
   Fact source: <https://en.wikipedia.org/wiki/Frapp%C3%A9_coffee> and <https://en.wikipedia.org/wiki/Thessaloniki_International_Fair>  
   Image: [Cafe-frape-glas-holztisch-unscharf.jpg](https://commons.wikimedia.org/wiki/File:Cafe-frape-glas-holztisch-unscharf.jpg), licence on the file page: **CC0**

58. **Mount Olympus**  
   Caption: Christos Kakkalos, Fred Boissonnas and Daniel Baud-Bovy first reached Mytikas, 2,918 m, on 2 August 1913.  
   Fact source: <https://en.wikipedia.org/wiki/Mount_Olympus>  
   Image: [Expedition to Mount Olympus of 1913.jpg](https://commons.wikimedia.org/wiki/File:Expedition_to_Mount_Olympus_of_1913.jpg), licence on the file page: **Public domain**; attributed to Frédéric Boissonnas, 2 August 1913


### Islands, Crete and the table

59. **Samaria Gorge**  
   Caption: It runs 16 km from 1,250 m down to the Libyan Sea. A national park since 1962, it shelters the Cretan kri-kri goat.  
   Fact source: <https://en.wikipedia.org/wiki/Samaria_Gorge>  
   Image: [Crete-Samaria.jpg](https://commons.wikimedia.org/wiki/File:Crete-Samaria.jpg), licence on the file page: **Public domain**; released by the photographer

60. **Chania**  
   Caption: The Venetians founded Canea on the site of ancient Kydonia in 1252. The lighthouse on the old harbour was built in 1864.  
   Fact source: <https://en.wikipedia.org/wiki/Chania>  
   Image: [(Venice) Le plan relief de la Forteresse de Canea (Ile de Crète) - 1608.jpg](https://commons.wikimedia.org/wiki/File:%28Venice%29_Le_plan_relief_de_la_Forteresse_de_Canea_%28Ile_de_Cr%C3%A8te%29_-_1608.jpg), licence on the file page: **Public domain**; photograph of a 1608 relief plan

61. **Hydra**  
   Caption: No wheeled vehicles are allowed on Hydra. Mules, horses, donkeys and water taxis carry everything.  
   Fact source: <https://en.wikipedia.org/wiki/Hydra_(island)>  
   Image: [Mules of Hydra.jpg](https://commons.wikimedia.org/wiki/File:Mules_of_Hydra.jpg), licence on the file page: **CC0**

62. **Skyros embroidery**  
   Caption: Silk on linen, with pink birds and winding leaves, worked on Skyros in the 16th or 17th century.  
   Fact source: <https://www.clevelandart.org/art/1927.373>  
   Image: [Greece, Sporades Islands, Skyros, 16th-17th century - Portion of a Bed Sheet or Valance - 1927.373 - Cleveland Museum of Art.tif](https://commons.wikimedia.org/wiki/File:Greece,_Sporades_Islands,_Skyros,_16th-17th_century_-_Portion_of_a_Bed_Sheet_or_Valance_-_1927.373_-_Cleveland_Museum_of_Art.tif), licence on the file page: **CC0**; Cleveland Museum of Art open access

63. **Mastic of Chios**  
   Caption: Known as the tears of Chios, the resin is grown in twenty four mastic villages on the island.  
   Fact source: <https://en.wikipedia.org/wiki/Mastic_(plant_resin)>  
   Image: [Μαστίχα.jpg](https://commons.wikimedia.org/wiki/File:%CE%9C%CE%B1%CF%83%CF%84%CE%AF%CF%87%CE%B1.jpg), licence on the file page: **CC0**

64. **Skyros and Rupert Brooke**  
   Caption: The English poet died aboard a hospital ship off Skyros on 23 April 1915 and is buried on the island.  
   Fact source: <https://en.wikipedia.org/wiki/Skyros>  
   Image: [Vue du village de St George de Skyros - Choiseul-gouffier Gabriel Florent Auguste De - 1782.jpg](https://commons.wikimedia.org/wiki/File:Vue_du_village_de_St_George_de_Skyros_-_Choiseul-gouffier_Gabriel_Florent_Auguste_De_-_1782.jpg), licence on the file page: **Public domain**; Choiseul-Gouffier, 1782

65. **Feta**  
   Caption: A protected designation of origin since 2002: made from sheep’s milk, with up to 30 percent goat’s milk.  
   Fact source: <https://en.wikipedia.org/wiki/Feta>  
   Image: [Greek feta.jpg](https://commons.wikimedia.org/wiki/File:Greek_feta.jpg), licence on the file page: **Public domain**; Jon Sullivan, 2006


### Painters, writers, music and science

66. **Theophilos**  
   Caption: The self taught painter of Lesbos died in March 1934. In 1965 the publisher Tériade gave a museum for his work at Vareia, where he was born.  
   Fact source: <https://en.wikipedia.org/wiki/Theophilos_Hatzimihail>  
   Image: [Erotokritos and Arethousa.jpg](https://commons.wikimedia.org/wiki/File:Erotokritos_and_Arethousa.jpg), licence on the file page: **Public domain**; Theophilos, 1933

67. **Learning by heart**  
   Caption: Nikolaos Gyzis of Tinos (1842 to 1901) studied in Munich and became the leading painter of the Munich School of Greek art.  
   Fact source: <https://en.wikipedia.org/wiki/Nikolaos_Gyzis>  
   Image: [Learning by heart by Nikolaus Gysis.jpg](https://commons.wikimedia.org/wiki/File:Learning_by_heart_by_Nikolaus_Gysis.jpg), licence on the file page: **Public domain**; 1883

68. **The carols**  
   Caption: Nikiforos Lytras, born on Tinos in 1832, painted children singing the kalanta in 1872.  
   Fact source: <https://en.wikipedia.org/wiki/Nikiforos_Lytras>  
   Image: [Lytras Nikiforos Carols.jpeg](https://commons.wikimedia.org/wiki/File:Lytras_Nikiforos_Carols.jpeg), licence on the file page: **Public domain**; 1872

69. **Cavafy**  
   Caption: Born in Alexandria in 1863, he died there on his 70th birthday, 29 April 1933. His canon has 154 poems.  
   Fact source: <https://en.wikipedia.org/wiki/Constantine_P._Cavafy>  
   Image: [Constantine Cavafy with cane and hat in hand Photograph dated 1896 Alexandria Egypt.jpg](https://commons.wikimedia.org/wiki/File:Constantine_Cavafy_with_cane_and_hat_in_hand_Photograph_dated_1896_Alexandria_Egypt.jpg), licence on the file page: **Public domain**; photograph, 1896

70. **Seferis**  
   Caption: Born in Smyrna, Giorgos Seferis won the Nobel Prize in Literature in 1963.  
   Fact source: <https://en.wikipedia.org/wiki/Giorgos_Seferis>  
   Image: [George Seferis.JPG](https://commons.wikimedia.org/wiki/File:George_Seferis.JPG), licence on the file page: **Public domain**; photograph, 1921

71. **Elytis**  
   Caption: Odysseas Elytis won the Nobel Prize in Literature in 1979. His Axion Esti is counted a monument of modern poetry.  
   Fact source: <https://en.wikipedia.org/wiki/Odysseas_Elytis>  
   Image: [Odysseas Elytis 1974.jpg](https://commons.wikimedia.org/wiki/File:Odysseas_Elytis_1974.jpg), licence on the file page: **Public domain**; as stated (Italian simple photograph, 1974  
   Note: Weakest licence in the list: Italian 20 year rule for simple photographs; not PD in the United States for certain. Prefer a different image (a book cover or a place) if in doubt.

72. **Kazantzakis**  
   Caption: Born in Heraklion in 1883, he wrote Zorba the Greek, published in 1946. His grave reads: I hope for nothing. I fear nothing. I am free.  
   Fact source: <https://en.wikipedia.org/wiki/Nikos_Kazantzakis>  
   Image: [Nikos Kazantzakis 1904.jpg](https://commons.wikimedia.org/wiki/File:Nikos_Kazantzakis_1904.jpg), licence on the file page: **Public domain**; photograph, 1904

73. **Papadiamantis**  
   Caption: Born on Skiathos in 1851, he set his stories on the island and in Athens, and died on Skiathos in 1911.  
   Fact source: <https://en.wikipedia.org/wiki/Alexandros_Papadiamantis>  
   Image: [Alexandros Papadiamantis.jpg](https://commons.wikimedia.org/wiki/File:Alexandros_Papadiamantis.jpg), licence on the file page: **Public domain**; photograph, 1908

74. **The Piraeus quartet**  
   Caption: Markos Vamvakaris, born on Syros in 1905, recorded his first rebetiko discs in 1932.  
   Fact source: <https://en.wikipedia.org/wiki/Markos_Vamvakaris>  
   Image: [The Famous Quartet of Pireaus about 1934.jpg](https://commons.wikimedia.org/wiki/File:The_Famous_Quartet_of_Pireaus_about_1934.jpg), licence on the file page: **Public domain**; photograph, about 1934

75. **The bouzouki**  
   Caption: Rebetiko players used a bouzouki of three pairs of strings. Manolis Chiotis made the four pair bouzouki popular in the 1950s.  
   Fact source: <https://en.wikipedia.org/wiki/Bouzouki>  
   Image: [Bouzouki 8 tuners 6 strings.JPG](https://commons.wikimedia.org/wiki/File:Bouzouki_8_tuners_6_strings.JPG), licence on the file page: **Public domain**; released by the photographer, 2009

76. **Theodorakis**  
   Caption: Mikis Theodorakis wrote more than 1,000 works, among them the score of Zorba the Greek in 1964.  
   Fact source: <https://en.wikipedia.org/wiki/Mikis_Theodorakis>  
   Image: [Griekse componinst Mikis Theodorakis in Nederland, Theodorakis in televisiestudi, Bestanddeelnr 925-3321.jpg](https://commons.wikimedia.org/wiki/File:Griekse_componinst_Mikis_Theodorakis_in_Nederland,_Theodorakis_in_televisiestudi,_Bestanddeelnr_925-3321.jpg), licence on the file page: **CC0**; Nationaal Archief, Anefo, 1972

77. **The Pap test**  
   Caption: Georgios Papanikolaou, born in Kymi in 1883, first reported in 1928 that cancer cells could be found in a simple smear.  
   Fact source: <https://en.wikipedia.org/wiki/Georgios_Papanikolaou>  
   Image: [Gnpapanikolaou.jpg](https://commons.wikimedia.org/wiki/File:Gnpapanikolaou.jpg), licence on the file page: **Public domain**; photograph, 1898 to 1904


**Wanted but without a verified free image (not counted above).**
- *Manos Hatzidakis*: the caption is checked ("His song for Never on Sunday (1960) won the Academy Award for Best Original Song", <https://en.wikipedia.org/wiki/Manos_Hatzidakis>), but the only public domain file found is his signature. Use a Piraeus harbour image instead if one turns up, or draw the piece from a general scene.
- *Bridge of Plaka*: the caption is checked ("Kostas Bekas finished it in 1866 with a 40 m arch. It fell in a flood on 1 February 2015 and was rebuilt by the summer of 2020", <https://en.wikipedia.org/wiki/Bridge_of_Plaka>), but no public domain or CC0 file was found. The Zagori piece above uses the Kokkoros bridge instead.
- *Karagiozis* figures, *Pyrgi xysta* façades and *Kazantzakis's grave*: no public domain or CC0 file was found in the Commons categories searched. Draw them from life references by hand, or leave them out.
- Other public domain or CC0 files found for later, with captions still to check: the Akrotiri Flotilla fresco (File:Minoan fresco, showing a fleet and settlement Akrotiri.jpg, public domain), the Saffron Gatherers (File:Saffron gatherersSantorini-3.jpg, public domain), the Cycladic harp player at the Getty (File:Male harp player of the early Spedos type - Getty Museum (85.AA.103).jpg, CC0), more Knossos frescoes photographed by Gleb Simonov (blue birds, blue monkeys, procession; all CC0), Stuart and Revett's eight winds (1762, public domain), Plüschow's Epidaurus (1890s, public domain), Stephanos Stournaras's Pelion and Thessaly postcards (about 1910, public domain), and Skyros embroideries in the Cleveland Museum of Art (CC0).

---

## Part 3. Icons

- **Phone app:** 🏺 (amphora, U+1F3FA) on Theran blue `#2f5d8a`. The emoji's terracotta and black read clearly on the blue, and no other app uses a mid blue grey (Vlot's tile is `#1d4fa8`, a much stronger blue). Alternative: 🫒 (olive, U+1FAD2) on lily red ochre `#a8432a`, but red is taken by Juegos and Couramment. Add the entry to `tools/make-icons.js` as the other apps do.
- **Desk:** the desks currently use their phone app's icon as favicon, so the desk takes 🏺 on `#2f5d8a` too. If a distinct desk icon is wanted: 🏺 on Pompeian red `#8e2a23`, tying it to the Iliou Melathron rail.
