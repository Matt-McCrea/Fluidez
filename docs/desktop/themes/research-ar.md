# Ṭalāqa desk: theme research (stage 1)

Brief: docs/desktop/THEMES-BRIEF-2.md. Touchstones chosen by Matthew: AR1 astrolabe and star charts (al-Sufi, Book of Fixed Stars), AR2 zellige, AR4 Andalusi plaster and sebka, AR5 mashrabiya and Cairo houses, AR7 Al Sadu weaving, AR8 desert caravans, dunes and palms, AR9 Petra. His note on round two: "arches and tiles, but a bit much". Written 5 Dec 2026.

Sources and licences in full: `<scratch>/themes/ar/sources/sources.md`. Test traces: `<scratch>/themes/ar/traces/` (preview.html, crops/). Scripts: `<scratch>/themes/ar-scripts/`. (`<scratch>` = /private/tmp/claude-501/-Users-Matthew-Fluidez/b980b529-e332-45eb-8c97-4ed250b26357/scratchpad.)

Marks on colours: (s) sampled here from a source image (median-cut and max-coverage quantising of a crop); (a) approximate, from published descriptions and photographs I know, not sampled (check against a photo before final use); (d) derived for the interface from (s) colours, with WCAG contrast worked out.

## Two threads that tie the seven together

The seven touchstones fall into two families, and a desk reads as one place if each part draws on one family at a time.

- **The road under the stars** (AR1, AR7, AR8, AR9). Al-Sufi's book (964) is not only Ptolemy in Arabic: it records beside each Greek figure the old Bedouin star names (the anwāʾ lore used to tell seasons and to travel by night). The people who used those names lived in black goat-hair tents woven in Sadu; their caravans carried frankincense and myrrh along the incense road, and Petra was the Nabataean hub of that road. So stars, tent weaving, the caravan and Petra are one true story, not a collage.
- **The courtyard house** (AR2, AR4, AR5). Cut-tile dados below, carved plaster above, turned-wood screens at the windows: the same three layers appear in Nasrid Granada (alicatado, yesería), in Fez (zellige, gebs, carved cedar) and in Ottoman-period Cairo houses (marble and tile below, plaster, mashrabiya). Owen Jones drew exactly this layering at the Alhambra.

A gift for learners in the first family: many star names in English are Arabic. Deneb is dhanab (tail) of al-Dajāja, the hen (Cygnus, the figure traced below); Altair is al-nasr al-ṭāʾir, the flying eagle; Vega al-nasr al-wāqiʿ, the swooping eagle; Aldebaran al-dabarān, the follower; Betelgeuse from yad al-jawzāʾ; Rigel from rijl, foot; Fomalhaut fam al-ḥūt, the fish's mouth; Enif anf, nose, and Markab, saddle, in Pegasus. The words azimuth (al-sumūt) and zenith (samt al-raʾs) came into Europe on astrolabes.

## AR1: astrolabe and the Book of Fixed Stars

**Real works.**
- ʿAbd al-Raḥmān al-Ṣūfī (903 to 986), *Kitāb ṣuwar al-kawākib al-thābita*, written c. 964 at the Buyid court in Persia, in Arabic. Each of the 48 constellations is drawn twice, as seen in the sky and as seen on a celestial globe (mirror image), with the stars as dots and a table of magnitudes.
- Copy used here: The Met 13.160.10, late 15th century, Iran, ink and gold on paper, 137 images, Open Access CC0 (https://www.metmuseum.org/art/collection/search/446297). Fine brown-black pen line, stars as red ochre dots, red titles in boxes. A second Met copy, 18th century, 452744, also CC0.
- The oldest dated copy, Bodleian MS. Marsh 144 (colophon 1009 to 1010, though a Bodleian blog notes the date is doubted and it may be over 150 years later): Digital Bodleian terms are CC BY-NC 4.0. Commons carries some of its pages as CC BY 4.0 or PD, which conflicts with the library's terms. Do not use it in the app; use the Met copy.
- BnF Arabe 5036, the copy made for Ulugh Beg, Samarkand c. 1430 to 1440 (Commons PD-Art, Gallica terms non-commercial). Beautiful, but the Met copy is cleaner in licence.
- Astrolabe of al-Ashraf ʿUmar ibn Yūsuf, Rasulid sultan of Yemen, dated 690 AH / 1291 CE, brass cast and hammered, pierced, chased, inlaid with silver; The Met 91.1.535a–h, CC0 (https://www.metmuseum.org/art/collection/search/444408). The sultan himself wrote a treatise on making astrolabes. This is the Arab astrolabe to cite.
- Planispheric astrolabe by Muḥammad Zamān, Mashhad, 1654 to 1655, The Met 63.166a–j, CC0: Persian, so palette reference only; Safavid astrolabes often carry religious invocations on the throne, another reason not to trace it.

**What makes them beautiful.** The manuscript figures are drawn with one confident pen line and almost no shading, so they trace as line art without loss; the red stars float on the figure like a second layer. The astrolabe rete (al-ʿankabūt, the spider) is openwork: a ring for the ecliptic, curving leaf-shaped pointers that end at named stars, all inside the limb with its degree scale.

**Structure.**
- Astrolabe: the mother (umm) with a raised rim (limb) graduated in degrees; plates (ṣafāʾiḥ) engraved with almucantars (muqanṭarāt, circles of equal altitude) and azimuth lines; the rete on top; a sighting rule (ʿiḍāda) on the back; the throne (kursī) at the top with a shackle and ring. For ornament: concentric rings, a ticked scale (every degree short, every five longer, every ten long), and an off-centre ecliptic circle. All exactly constructible in SVG, no tracing needed.
- Constellation page: a figure in a square field, stars as dots, a red boxed title above. Use the figure only, never the title or star labels (crop them away; see tracer).

**Palette, al-Sufi and brass.**
- Manuscript paper #DCC9AD (s), #D1BD9D (s), foxing #B49979 (s).
- Ink, brown-black #6B503A (s); interface ink #2A1F17 (d), 13.9:1 on #F6EEDF.
- Star red (red ochre dots) #AA6450 (s), #D37553 (s); interface accent #A4473A (d), 5.1:1 on #F6EEDF.
- Rasulid brass #BA8C5A (s), #D2B468 (s), shadow #775A3E (s), highlight #F2C576 (s). Brass #8C6A2E (d) is only 4.3:1 on paper: rules and large type only, not body text.
- Night (for dark views): #15233B (d); on it parchment #E9DDC4 11.7:1, brass #D9B46A 8.0:1, star red #E08A6E 6.0:1.

## AR2: zellige (and Nasrid alicatado)

**Real works and places.** Zellige (al-zullayj) is Moroccan cut-tile mosaic: glazed terracotta squares are fired, then each piece is chipped to shape by a maʿallem with a sharp hammer, and the pieces are laid face down and backed with mortar. Places: the Bou Inania and al-Attarine madrasas in Fez (Marinid, 14th century), the Saadian tombs in Marrakesh, the Dar Batha museum in Fez. In al-Andalus the same craft is called alicatado: the dados of the Alhambra (Patio de Comares, Sala de Embajadores, Sala de las Dos Hermanas). Owen Jones and Jules Goury drew them in colour in *Plans, elevations, sections and details of the Alhambra* (London, 1836 to 1845), vol. 1 pl. "dado mosaics" (downloaded, PD), and Jones repeated them in *The Grammar of Ornament* (1856), Moresque plates XXXIX to XLIII.

**What makes it beautiful.** Each piece is hand cut, so glazes vary and edges are slightly irregular; the eye sees a perfect geometry made of imperfect parts. The palette is small. The great fields grow outward from one central star.

**Structure.** A star of 8, 12, 16 or 24 points sits at the centre of a field; strapwork lines run from its points and meet neighbouring stars, leaving kite, dart and "bow-tie" pieces between. On a dado the field ends in a straight border band and a top band, often a narrow merlon or chevron row. In the Alhambra the dado fields are often bands of interlaced strap in one colour over a field of another.

**Palette.**
- Jones's dado plate (s): ground cream #CCC39D, cobalt-black #07152F, copper green #064128 and #185442, honey #B98E07, olive #46622D.
- Historical Fez glazes (a, five or six only): tin white #F2EEE4, manganese black #1E1B1A, cobalt blue #1F4E8C, copper green #2F7A5A, honey yellow #C9922E; turquoise and a red-brown came later.
- Interface: zellige green #1F5A45 (d) 7.0:1 on paper; cobalt #1D3F73 (d) 9.1:1.

## AR4: Andalusi plaster and sebka

**Real works and places.** Sebka (from shabaka, net) is the Almohad lozenge net: a mesh of lozenges made by interlaced lobed arches that spring from small blind arcades. It covers the upper shafts of the Giralda in Seville (minaret of the Almohad great mosque, 1184 to 1198), the Kutubiyya minaret in Marrakesh and the Hassan Tower in Rabat, and it survives as plaster in the Patio del Yeso of the Alcázar of Seville. The Nasrids carried it into carved plaster (yesería) at the Alhambra, where Jones recorded several diapers of lobed lozenges (downloaded: vol. 2 pages 15 and 79). Plaster arch spandrels and the column-and-arch arcade of the Patio de los Leones are engraved in line in Jones and Goury vol. 1 (downloaded: plates 1,4 and 1,12).

**What makes it beautiful.** A light net over a large wall: one idea at large scale, so it reads from far, and fine carving inside each cell reads from near. Jones argued the plaster was painted in primaries (blue in the hollows, red on the next plane, gold on the raised surface); time has left it ivory.

**Structure.**
- Sebka: lozenges formed where two families of lobed arches cross; each lozenge has a lobed top and bottom and straight or lobed sides. On the Giralda each face has a panel of sebka above blind polylobed arches on small columns. As ornament: a light diagonal lattice with small trefoil or cinquefoil lobes at the crossings.
- Arch: Nasrid arches are round or stilted with a plaster "curtain" of muqarnas or lobes inside, on slim marble columns with cubic capitals. The horseshoe arch is earlier (Umayyad Córdoba).
- Inscriptions run as bands around every Nasrid room (Ibn Zamrak's poems, but also Qurʾānic verses and the Nasrid motto wa-lā ghāliba illā Allāh, "there is no victor but God"). Never trace a band of writing; see kitsch list.

**Palette.**
- Jones's painted plaster (s): gold-olive #453900, deep green #253722, ultramarine #02365D and navy #011636, red #AE2F20 and #9E080F, cream #E7DCB5.
- Raw plaster as it is now (a): ivory #EDE4D3, shadow #C9BBA3. Giralda brick (a): #C98F64, #A86E4A.
- The Cleveland Museum of Art's Nasrid silk curtain from the Alhambra (1982.16, CC0, 14th century) shows the court palette in textile (s): crimson #AB2745, oxblood #651D22, gold-brown #8D5A20, gold #BD8738, sage green #4D5D48. It carries the Nasrid motto in its bands: palette only.

## AR5: mashrabiya and Cairo houses

**Real works and places.** Cairo houses of the Ottoman period: Bayt al-Suhaymi in al-Darb al-Asfar (1648, enlarged 1796), Bayt al-Kritliyya (the Gayer-Anderson Museum, 1540 and 1631), Bayt al-Razzaz. Mashrabiyas project over the street on corbels and line the qāʿa (reception hall) and the maqʿad (loggia). Museum pieces used here: The Met 10.26.1, mashrabiya screen, Egypt, 18th to 19th century (CC0), and 11.86.1a–c, mashrabiyya screens, Egypt, 15th to 16th century (CC0); a Maison Bonfils albumen photograph, "Caire. Détails de moucharabis" (Library of Congress, no known restrictions), showing a whole bay with arched openings at the top. Prisse d'Avennes's *L'Art arabe d'après les monuments du Kaire* (Paris, 1869 to 1877, 200 plates) is the classic record; its plates are PD but the scans I found sit behind Gallica, QDL or NYPL terms or bot blocks, so I used the Met and Bonfils instead.

**What makes it beautiful.** Light: the screen turns a hard sun into a soft spotted light, and from inside you see out without being seen. The lattice is small turned pieces of wood (spindles and beads) set into polygonal joints, often at 45 degrees, with no nails (Met, V&A). Patterns: plain hexagonal mesh; kanāʾisī ("church") with long narrow balusters set vertically; ṣahrīgī ("cistern") with large balusters in a wide mesh, usually in the upper part (Wikipedia, "Mashrabiya"; regional names vary). Later screens may hold a figure such as a medallion or a pair of gazelles (Met 456288) inside the mesh.

**Structure for the desk.** A grid of beads joined by short spindles at 45 degrees: exactly constructible as an SVG pattern tile (one bead, four half spindles). A bay: a rectangular box on corbels, panels of fine mesh below, larger mesh and small arched openings above, a carved cornice. This is a frame shape (a rail or a header box), not a background picture.

**Palette.**
- Met screen wood (s): #573C2A, #6E503A, #38261A, #82664E, dust grey #928171.
- Bonfils albumen sepia (s): #6E603D, #4C3418, #1D0F0F.
- Interface: wood #6E503A (d) 6.3:1 on paper; parchment #F6EEDF on wood #573C2A 8.7:1 (a rail can be wood with light text).

## AR7: Al Sadu weaving

**What and where.** Sadu is the warp-faced weaving of Bedouin women of the Arabian Peninsula, made on a horizontal ground loom in long narrow strips that are sewn together: tents of black goat hair, the ibjad (the ornate divider between the men's and women's sides of the tent), cushions and camel trappings. UNESCO: UAE 2011 (Urgent Safeguarding; moved to the Representative List 2025); Saudi Arabia and Kuwait 2020; Qatar joined 2025. In Kuwait the Al Sadu Society (project begun 1978, a weavers' cooperative after 1991) runs Sadu House (Bayt al-Sadu) in Kuwait City. The standard book is Altaf Salem Al-Ali Al-Sabah, *Ibjad: Ornate Tent Dividers and Weavings of the Kuwait Desert* (2006).

**Motifs and structure.** Patterns come only from the warp, so every motif is built of small steps, and the design runs in long bands parallel to the strip.
- Border and semi-border bands taught first (from the 2018 study "The Pictographic Codes in Al-Sadu Weavings of Kuwait", Egyptian Int. Design Journal): Hubub (seeds), Dealla (ribs), Eein (eye), Dhurs El Khail (horse's teeth) and Uwairjan (lines of triangles facing each other), in the paper's own spellings (in Arabic roughly ḥubūb, ḍalʿ, ʿayn, ḍurs al-khayl, ʿuwairjān). The paper names but does not draw them; the shapes usually shown are small dots or seeds, thin bars, small lozenges, alternating checks, and facing triangles.
- The shajarah ("tree") is the long central panel where the advanced motifs go; weavers also use the word for the patterned band itself (Aramco World, 2025).
- Other motifs named in sources: combs, camel brands (wasm), stars, dunes, the jewellery of women.

**Palette (a; no PD image to sample).** Goat-hair black #1F1A17, undyed white #EDE4D3, madder red #9B2A22, orange #C9622A, camel brown #8A6A4A, beige #CDB48F; green in small amounts (#3E6B4A). Natural dyes cited: madder, safflower, henna, saffron. Bright chemical reds and oranges arrived later and are now normal.

**Rights.** No public-domain Sadu images worth using: museum photographs I found are not open, and the two CC0 Commons files are a room and a piece of doubtful origin. Sadu motifs are geometric and should be constructed by hand in SVG (a 1-pixel step grid), named and credited as "after Sadu border motifs", never copied from a living weaver's piece. The Al Sadu Society works on IP protection for the craft (WIPO Magazine): keep it to the traditional border vocabulary, small and respectful.

## AR8: desert caravans, dunes and palms

**Real works.**
- Yaḥyā ibn Maḥmūd al-Wāsiṭī, *Maqāmāt* of al-Ḥarīrī, Baghdad 1237, BnF Arabe 5847: the great Arab painted manuscript, with camels, caravans and a famous herd of camels. The Commons file I downloaded (al-Wāsiṭī 005) is the pilgrims' caravan with the maḥmal: a religious scene, so do not use it; a single camel from the camel-herd page would be fine.
- Date palm: Phoenix dactylifera plate from G. H. von Schubert, *Naturgeschichte des Pflanzenreichs* (1887), Commons PD; many 19th-century botanical plates exist (NYPL scans, PD).
- Real dunes are best drawn as a few long curves, not traced.

**What makes it beautiful.** The palm frond's ribs fanning from a stem, a caravan as a small line of figures in a large empty space. Size is the point: small, low, far away.

**Palette (a).** Dune sand #E3C9A0, dune shadow #C99A63, palm green #5E6B3A, and the dusk purple #7A3F6E of round two is the cliché sunset: keep the desert at noon or under starlight instead.

## AR9: Petra

**What and where.** Raqmu, the Nabataean capital, carved into Umm Ishrin sandstone in southern Jordan, a UNESCO site since 1985. Al-Khazneh (the Treasury, 1st century CE, a royal tomb) and Ad-Deir (the Monastery, 1st century CE) are the great façades; the Street of Façades holds rows of smaller tombs crowned with crow-step (stepped merlon) reliefs. The Bdul and other Bedouin always knew it; Burckhardt reached it in 1812, Laborde published the first plates (*Voyage de l'Arabie Pétrée*, 1830), and David Roberts drew it in March 1839 (lithographs by Louis Haghe in *The Holy Land, Syria, Idumea, Arabia, Egypt & Nubia*, 1842 to 1849). Cleveland Museum of Art holds Roberts's Petra plates as CC0 (El Deir 1927.141, Eastern End of the Valley 1927.127, and more).

**What makes it beautiful.** Classical architecture cut, not built, so the façade and the cliff are one stone; the banded rock (rose, ochre, violet, white) runs through the columns.

**Motifs and structure.** The Nabataean crow-step: two half-staircases of three or four steps facing each other, repeated in a row as a crown on a tomb. It is a simple, exact, very Petra border, as good as a battlement. The Nabataean "horned" capital (a plain block with corner horns) and the tholos with an urn (Khazneh, Deir) are recognisable at small size.

**Palette.**
- Roberts's lithograph tints (s): #D5C4AB, #D8C8B0, #B09F89, #877C6C, cliffs #7E7567, #5C574D.
- Real sandstone (a): rose #C98B78, deep rose #A0594B (4.5:1 on paper, large text only), ochre band #D4A26A, violet band #7D5A6A, white band #E8DCCB.

## What would be kitsch or false

- **Orientalist painting** (Gérôme, Lewis's harem scenes, slave markets, "Arabian Nights" pictures, belly dancers, odalisques). It is a European fantasy, often demeaning; an Arab learner would read it as the outsider's gaze. Roberts is the edge of acceptable: use his architecture only, never his figures.
- **Sunset camel silhouettes, crescent moons, palm-and-pyramid clip art, Aladdin domes, lamps and flying carpets.** The round-two caravan at dusk was in this territory.
- **Religious things as decoration:** Qurʾānic verses, the basmala, the Nasrid motto, any text band copied from a mosque or palace wall, the mihrab niche as a box shape (round two set the lesson "inside a tiled arch frame like a mihrab niche": do not repeat), minarets, the Kaaba, pilgrimage scenes (the al-Wāsiṭī caravan), prayer-rug layouts. Also the hamsa and the blue evil-eye bead: folk, not to be sold as culture.
- **Fake Arabic:** Latin letters dressed as Arabic ("Ali Baba" faces, Papyrus), Arabic set left to right or with letters unjoined (a sign the renderer lacks shaping), mirrored text, slanted or "italic" Arabic, Kufic used for body text. A reader of Arabic spots all of these at once.
- **Mixing other cultures as "Arab":** Persian tile (Isfahan blue-and-yellow haft rangi), Iznik tulips, Mughal jali and the Taj Mahal, the Mashhad astrolabe's Persian inscriptions. The al-Sufi copy used is Iranian, but the book is Arabic science and the figures carry no Persian text once the labels are cropped.
- **Politics:** no flags, no keffiyeh pattern (it is a political symbol for many), no maps with borders, no Gulf skyscrapers.
- **Zellige everywhere.** Tile behind text, or tile as the page, is what made round two "a bit much". Tile belongs in a thin band, a sill or a corner, at the scale of a real dado: below, not around.
- **The stereotype of one Arab world.** The course teaches MSA with Levantine and Egyptian phrases: Andalus, Cairo, Petra and the Gulf are all fair, but each motif should be shown as from where it is from (a small caption in an About panel would help).

## Type

The course uses these characters: the Arabic letters with hamza forms, ʾalif waṣla, dagger alif (U+0670), tatweel, the eight harakat (U+064B to U+0652), Arabic-Indic digits, ، and ؟; transliteration uses ā ī ū ʿ (U+02BF) ʾ (U+02BE) ḥ ṣ ḍ ṭ ẓ. The desk now bundles Noto Naskh Arabic (Arabic subset, 94 KB, OFL). I fetched every candidate from Google Fonts and checked its cmap with fontTools (`ar-scripts/fonts.py`). All are SIL OFL 1.1 (google/fonts ofl/ folder). Sizes are woff2 per weight for Google's subsets.

| Face | Role | Designer | Arabic subset 400/700 | Latin + latin-ext | Missing |
|---|---|---|---|---|---|
| Amiri | text naskh, classical (revival of the Bulaq / Amiriya Press type, Cairo, early 20th c.) | Khaled Hosny | 105 / 97 KB | 19 + 10 KB | none: Latin covers all transliteration |
| Markazi Text | text naskh, calm, moderate contrast; screen friendly | Borna Izadpanah, Fiona Ross; Latin Florian Runge | 40 / 40 KB | 24 + 24 KB | none |
| Noto Naskh Arabic | current text face | Google | 91 / 91 KB | 19 + 10 KB | Latin lacks ʿ ʾ and underdots |
| Scheherazade New | text naskh, very open vowels (SIL) | SIL | 77 / 87 KB | 13 + 2 KB | Latin lacks macrons and underdots |
| Reem Kufi | display Kufi, early Kufic on the Fatimid grid | Khaled Hosny; Latin Santiago Orozco | 12 / 12 KB | 19 + 16 KB | Latin lacks ʿ ʾ and underdots |
| Qahiri | display Kufi, named after Cairo, after Mohammad Abdul Qadir | Khaled Hosny | 6 KB (400 only) | 2 KB | no Latin to speak of |
| Kufam | display Kufi from 7th-c. inscriptions, bilingual | Wael Morcos; Latin Artur Schmal | 43 / 43 KB | 28 + 19 KB | none |
| El Messiri | modern display, naskh roots | Mohamed Gaber | 21 / 21 KB | 23 + 3 KB | Latin lacks transliteration |
| Aref Ruqaa | display ruqʿa (everyday handwriting) | Abdullah Aref, Khaled Hosny | 37 / 44 KB | 14 + 1 KB | Latin lacks transliteration |
| Readex Pro | sans, bilingual, UI | Thomas Jockin, Nadine Chahine and others | 22 / 22 KB | 30 + 27 KB | none |

Latin partners with full transliteration (ā ʿ ḥ ṣ ḍ ṭ ẓ): Spectral (13 + 12 KB, a light screen serif), Gentium Book Plus (14 + 39 KB, the scholars' transliteration face), Literata (38 + 31 KB), Alegreya (42 + 37 KB), Cormorant Garamond (display only), EB Garamond (43 + 111 KB, heavy).

Fit to touchstones: Amiri for the courtyard family (Cairo press, Andalus books); Markazi for long reading at the desk; Reem Kufi or Qahiri for short Arabic titles in the star and Petra family (Kufic is the script of early inscriptions, coins and Fatimid Cairo); Kufam where a Kufic title must sit with Latin in one face. Notes: Arabic never slants (emphasis by weight or colour); allow line-height about 1.9 for fully vowelled text; Reem Kufi and Qahiri are for a few words, never for an answer box or feedback; pair a Kufic Arabic title with a Latin title in Spectral or Gentium, never with the Kufi face's own Latin when the title has transliteration.

## Public-domain sources worth tracing

All downloaded into `<scratch>/themes/ar/sources/` except where noted. Licence: CC0 = museum release; PD = out of copyright, faithful scan.

1. The Met 13.160.10, al-Sufi, late 15th c., al-Dajāja (Cygnus), DP232492. CC0. One clean pen figure with red stars; traced well (below). The best background figure for Home or My work.
2. Same, al-Faras (Pegasus forepart), DP232518. CC0. Strong horse head and mane; star labels sit inside the figure, so it needs hand clean-up.
3. Same, al-Mīzān (Libra), DP232533. CC0. Two pans on cords, simple and symmetrical: a good corner piece.
4. Same, al-Shujāʿ (Hydra), DP232482. CC0. A long snake of stars: a natural horizontal band.
5. The Met 91.1.535a–h, Rasulid astrolabe, Yemen 1291. CC0. Reference for a hand-built rete and limb scale (photographs of brass do not trace).
6. The Met 10.26.1 and 11.86.1a–c, mashrabiya screens, Egypt. CC0. Reference for a constructed lattice; traced, the mesh is too dense (below).
7. Maison Bonfils, "Caire. Détails de moucharabis" (LoC, no known restrictions; Commons). The outline of a whole bay window: a frame shape for a rail top or header.
8. Jules Bourgoin, *Les éléments de l'art arabe: le trait des entrelacs* (Paris, 1879), Internet Archive gri_33125012261786 (Getty), NOT_IN_COPYRIGHT. 190 plates of pure line geometry from Cairo; pages n072, n240, n312 downloaded. Ideal: the patterns are already line drawings, and the constructions are given so they can be rebuilt exactly.
9. Owen Jones and Jules Goury, Alhambra, vol. 1 plate 1,12, line elevation of the Patio de los Leones arcade. PD. Reference for exact arch proportions.
10. Same, plate 1,4, arch and plaster spandrel. PD. Reference for a corner piece.
11. Same, vol. 2 page 79, lobed lozenge diaper (sebka type), and page 15. PD. The source of a sebka net drawn by hand.
12. Same, vol. 1 plate 1,33, dado mosaics in colour. PD. Palette and the border bands of alicatado.
13. Same, vol. 2 page 195, star interlace panel. PD. A 16-point star field.
14. David Roberts, *El Deir, Petra* (1839), Cleveland 1927.141. CC0. Façade silhouette (see tracer); also 1927.127 *Petra, Eastern End of the Valley*, CC0.
15. David Roberts, *El Khasne, Petra* (LoC LCCN 2002717540, PD; Commons). Not downloaded (rate limits); the Wellcome copies on Commons are CC BY 4.0, so use the LoC one.
16. G. H. von Schubert, *Naturgeschichte des Pflanzenreichs* (1887), Phoenix dactylifera. PD. A palm for a rail foot.
17. Owen Jones, *The Grammar of Ornament* (1856/1868), Moresque plate XLIII (mosaics), Commons PD 300 ppi file. Not downloaded (rate limits).
18. Léon de Laborde, *Voyage de l'Arabie Pétrée* (1830): PD plates, the first of Petra; scans on Gallica (terms) and Commons; not downloaded.

Avoid: Bodleian Marsh 144 (CC BY-NC); Wellcome lithographs (CC BY 4.0, fine but needs credit; LoC/Cleveland copies are freer); Rawpixel versions of PD plates on Commons (CC BY-SA, a new licence on an old work: use the original scan); the al-Wāsiṭī pilgrims' caravan and the Cleveland Nasrid curtain bands (religious content).

## Tracer results

Tracer: `tools/trace.py`. Lesson one: old paper is not white, so a straight brightness threshold either loses the fine pen line or prints the stains. I first flattened each crop (divide by a 40-pixel blur of itself, then autocontrast; `ar-scripts/tracework2.py`) and then traced. Settings, sizes and verdicts (`<scratch>/themes/ar/traces/`):

- **al-Sufi Cygnus** (Met CC0), labels cropped away (crop 0.12,0.19 to 0.86,0.985), flattened: `--t 0.55 --turd 18 --max 800` gives `sufi_cygnus_final.svg`, 54 KB, 123 shapes: a clean, delicate line drawing with the stars as small dots. At 8 to 10% on parchment and 12% inverted on night blue it reads as a ghost of the manuscript. Best result. Without flattening, `--t 0.45` lost half the lines; `--t 0.30` kept only fragments.
- **al-Sufi Pegasus**: flattened, `--t 0.58 --turd 18 --max 800`, 84 KB: strong, but the Arabic star labels inside the figure come with it. Use only after erasing those words in the crop.
- **Bourgoin 1879 plate n312** (12-point rosettes): flattened, `--t 0.70 --turd 6 --max 900`, 104 KB, a crisp full-plate field (at `--max 1200` and no flattening, `--t 0.75`, 122 KB, also clean). Cutting one repeat by autocorrelation failed: the 12-fold field repeats on a rhombic lattice, so a rectangular tile shows seams. Verdict: for repeats, rebuild the pattern exactly in SVG from Bourgoin's construction; use the trace only as a single large faint panel.
- **Owen Jones, Patio de los Leones arcade** (plate 1,12): flattened `--t 0.55`, 207 KB, or `--t 0.45`, 43 KB. The fine plaster engraving turns to noise. Verdict: do not trace engraved plaster; take the arch proportions and draw the outline by hand.
- **Roberts, El Deir**: `--edges` gave nothing (soft tonal lithograph); my own edge map also failed. A blurred, autocontrasted crop of the façade at `--t 0.30 --turd 25 --max 800` (61 KB) gives a woodcut-like silhouette of the urn, pediment and columns, recognisable but blotchy. Usable at 5 to 6% as a far, soft shape; for line art, draw the façade outline by hand.
- **Met mashrabiya 11.86.1** (white background photo): `--t 0.45 --max 700`, 100 KB: a dense dark mesh. At 9% it is an attractive texture band, but too heavy. Verdict: construct the bead-and-spindle tile in SVG (a few hundred bytes).

Rule of thumb for this desk: trace drawings that were made as line (al-Sufi, Bourgoin); construct geometry (zellige, sebka, mashrabiya, Sadu, crow-steps, astrolabe); never trace photographs of brass, wood or plaster.

## Where each motif can live (background art may change by part)

- Home: al-Sufi Cygnus, large and faint in the right margin; astrolabe limb scale as the header rule.
- Lessons: unit cards with a Petra crow-step crown or a plain round arch top; zellige only as a 6 to 8 px sill.
- Grammar: Bourgoin interlace, faint, in the margin only (grammar as structure).
- Verbs: sebka net band at the top of the table area.
- Reading: mashrabiya lattice in the rail, as if the page were the lit room behind the screen.
- Extra practice: Sadu border band as the progress rule.
- My work: a star map where learnt words are stars; the night view uses al-Sufi figures.

## Notes for dark views

Night blue #15233B (al-Sufi sky) or wood #2B1D14 (mashrabiya at night) as grounds; traced art inverted to parchment at 10 to 12%; brass #D9B46A for rules; good green #7BC59A (7.7:1) and bad red #F08A80 (6.5:1) on night blue. In light views, good #1F5A45 (7.0:1) and bad #B3261E (5.7:1) on #F6EEDF stay clearly green and red; avoid #2E7D4F for text (4.4:1).

## Ten design ideas

1. "Al-Sufi's night": dark Home on #15233B with the traced Cygnus at 10% and its stars picked out in faint red ochre; learnt items in My work light up as stars.
2. "The astrolabe rail": a brass side rail whose edge is a degree scale (ticks every 1, 5, 10), the active item marked by a rete pointer; plain parchment content.
3. "Bulaq page": Amiri text on warm paper, a single Bourgoin interlace panel at 5% in the Grammar margin, nothing else.
4. "Courtyard": below the content a thin alicatado dado (one band, five glazes), above it plain plaster ivory, and a sebka net only in the Verbs header.
5. "Window in Cairo": a dark wood rail drawn as a mashrabiya with constructed bead-and-spindle lattice, parchment text on wood (8.7:1); Reading page as the lit room.
6. "Incense road": unit cards crowned with Nabataean crow-steps in rose sandstone, a faint El Deir silhouette at 5% on the Reading page only.
7. "Tent and stars": Sadu border bands (Uwairjan triangles, Dhurs El Khail checks) as progress bars and section rules in black, white and madder, with the al-Sufi figures as the night sky above.
8. "Kufic rim": unit titles in Reem Kufi or Qahiri (a few words), Latin in Spectral, an astrolabe ring as the brand mark; everything else quiet.
9. "Palm and well": a traced date palm at the foot of the rail, dune lines as two long curves in the footer, desert at noon not sunset.
10. "Changing rooms": each desk part keeps one family (stars for Home and My work, courtyard for Grammar and Verbs, road for Reading and Extra practice), so variety comes from place, not from piling motifs together.

## Design-stage notes (5 Dec 2026)

- DP232482 is al-Tinnīn (Draco, the Dragon): its red title box reads صورة التنين. It is not al-Shujāʿ (Hydra) as listed above.
- Better al-Ṣūfī traces come from splitting the layers: pen line from the flattened paper (ink below 0.80 after a 0.9 px blur), red-ochre stars by hue and saturation, labels erased by hand-placed rectangles; 35 to 38 KB per figure (10 to 12 KB gzipped). The Eagle (al-ʿUqāb, Aquila, DP232508, CC0) was added. Scripts: scratch themes/ar-design/sufi.py and bourgoin.py.
- Transliteration faces, checked in the browser: Gentium Book Plus's Google subset lacks ʿ and ʾ; Spectral and Literata have them but tiny or widely spaced; Amiri, Alegreya, Markazi Text, Readex Pro and Kufam set them clearly.
- The design gallery and its notes: scratch themes/ar/index.html and themes/ar/NOTES.md.


## Round five: pieces from across the Arabic-speaking world (5 Dec 2026)

Brief: Matthew's verdict on round four (the Riad of Fez "incredible, maybe the best"; the coloured-glass window "just wow", for its side arch and its caption) asked for something built on the Riad, hung with pieces from many Arabic-speaking countries and from the shared history of the caliphates and emirates, each culturally important, interesting and beautiful, each with a small caption. Gallery: `<scratch>/themes/r5/ar/index.html`; drawings in `r5/ar/pieces.js`, sources and kitsch notes in `r5/ar/sources.js`, notes in `r5/ar/NOTES.md`.

**Method.** Every piece is a flat, crisp SVG on a 240 by 300 canvas, constructed by hand after the source named (proportions and motifs taken from it, nothing traced), except al-Ṣūfī's Hen, which is round three's trace of the Met's CC0 manuscript laid in gold on lapis. Where the only good images of a place are in-copyright photographs, they were used as reference only; a drawing of a building is a new work. Captions are about twenty words: the place and date first, then what it is and why it matters. Colours are the piece's own (a), from the research above (s), or read from the source.

**Spread.** Morocco, al-Andalus, Egypt, Syria, Lebanon, Jordan (twice: Petra, and as-Salt for the story set there), Iraq, Yemen, Oman, Saudi Arabia, Kuwait (Sadu, shared with Saudi Arabia and Qatar), the UAE, Tunisia, Sudan and southern Egypt (Nubia), Mauritania, and three pieces of the shared history (al-Jazari, al-Idrisi, al-Ṣūfī: one piece of astronomy among many).

### 1. Al-Khazneh, Petra
- **Place or work:** Petra (Raqmu), Jordan, Nabataean, 1st century CE. [UNESCO World Heritage 326, Petra](https://whc.unesco.org/en/list/326)
- **Source used:** [David Roberts, Petra lithographs (Louis Haghe, 1842 to 1849), Library of Congress, e.g. "Petra March 8th 1839"](https://www.loc.gov/pictures/item/2002717542/) (public domain (no known restrictions)); [Round three research: Roberts, El Deir, Cleveland Museum of Art 1927.141](https://www.clevelandart.org/art/1927.141) (CC0)
- **Drawn:** Constructed by hand: the two orders, pediments, tholos and urn in proportion to the façade; no tracing.
- **Palette:** Rose sandstone #C98B78, Façade #E3AA8E, Ochre band #D4A26A, Violet band #7D5A6A, Shadow #8E4A3E, White band #E8DCCB
- **Caption:** "Al-Khazneh, Petra, 1st century CE: a Nabataean royal tomb cut whole from the rose sandstone cliff, not built."
- **Used for:** Unit 1, Hello, my name is
- **Kitsch:** Indiana Jones, camels and Bedouin posed in front, a sunset glow; Roberts's figures; any "lost city" framing. The Bdul always knew it.

### 2. A mashrabiya, Cairo
- **Place or work:** Bayt al-Suhaymi, al-Darb al-Asfar, Cairo, Egypt, 1648, enlarged 1796. [Bayt al-Suhaymi (Wikipedia)](https://en.wikipedia.org/wiki/Bayt_Al-Suhaymi)
- **Source used:** [The Met 10.26.1 and 11.86.1, mashrabiya screens, Egypt](https://www.metmuseum.org/art/collection/search/445978) (CC0); [Maison Bonfils, "Caire. Détails de moucharabis", Library of Congress](https://commons.wikimedia.org/wiki/File:Caire._D%C3%A9tails_de_Moucharabis_-_Bonfils._LCCN2004668075.jpg) (no known restrictions)
- **Drawn:** Constructed: round three's bead-and-spindle lattice, three qamariyya windows of eight-point glass, stone corbels.
- **Palette:** Limestone #E4D5B7, Turned wood #6E503A, Dark wood #3A2618, Lit lattice #E9C98E, Cobalt glass #2556A3, Ruby glass #B03A35, Green glass #3E8E4E
- **Caption:** "A mashrabiya bay, Bayt al-Suhaymi, Cairo, 1648: turned wood to let the breeze in and the household see out unseen."
- **Used for:** Unit 2, What is this?
- **Kitsch:** A veiled woman peering out ("harem window"), lanterns, the pyramids through the window.

### 3. The Round City, Baghdad
- **Place or work:** Madinat al-Salam, Baghdad, Iraq, Abbasid, founded 762. [Round city of Baghdad (Wikipedia)](https://en.wikipedia.org/wiki/Round_city_of_Baghdad)
- **Source used:** [Guy Le Strange, Baghdad during the Abbasid Caliphate (Oxford, 1900), plans after al-Yaʿqūbī and al-Khaṭīb al-Baghdādī](https://archive.org/details/bub_gb_rdcoAAAAYAAJ) (public domain)
- **Drawn:** Constructed from the written plan: moat, outer and main walls, the ring of houses, four gates with their domed rooms, the palace and its green dome. The mosque beside the palace is left out.
- **Palette:** Parchment #EDE2C8, Mud brick #A8693F, Fired brick #8C4F2F, Houses #D9B98C, Moat and Tigris #4F8FA6, Green dome #2F7A5A, Gold #C9922E
- **Caption:** "Madinat al-Salam, Baghdad, founded 762: the Abbasid round city, four gates, two walls, the caliph's green dome at the centre."
- **Used for:** Unit 3, Where is it?
- **Kitsch:** Arabian Nights Baghdad: minarets, flying carpets, Aladdin domes; any modern war imagery.

### 4. A triple-arch house, Beirut
- **Place or work:** Zuqaq al-Blat and Achrafieh, Beirut, Lebanon, about 1860 to 1920. [Ziade Palace, Zuqaq al-Blat (Wikipedia)](https://en.wikipedia.org/wiki/Ziade_Palace)
- **Source used:** [Friedrich Ragette, Architecture in Lebanon (1974): the central-hall house; photographs of Zuqaq al-Blat and Achrafieh houses (reference only)](https://en.wikipedia.org/wiki/Liwan) (text reference)
- **Drawn:** Constructed elevation of the type: hipped Marseille-tile roof, triple pointed arcade with coloured fanlights, iron balcony, green shutters.
- **Palette:** Sandstone #E5C99A, Marseille tile #B5482F, Shutter green #3E6B4A, Marble #F7F3EA, Cobalt glass #2556A3, Amber glass #D9A43A, Ruby glass #B03A35
- **Caption:** "A central-hall house, Beirut, 1860s to 1920s: three pointed arches light the hall; the red roof tiles came from Marseille."
- **Used for:** Unit 4, My family, my things
- **Kitsch:** Ruins, bullet holes or skyline cranes (politics); a cedar tree as the emblem (the flag).

### 5. Al Sadu weaving
- **Place or work:** Kuwait, Saudi Arabia and Qatar (Sadu House, Kuwait City), a living craft. [UNESCO ICH 01586, Traditional weaving of Al Sadu](https://ich.unesco.org/en/RL/01586)
- **Source used:** [Al-Sabah, Ibjad: Ornate Tent Dividers and Weavings of the Kuwait Desert (2006); border motifs named in "The Pictographic Codes in Al-Sadu Weavings of Kuwait" (2018)](https://en.wikipedia.org/wiki/Al_Sadu) (motif vocabulary only)
- **Drawn:** Constructed on a two-pixel warp grid from the traditional border vocabulary (checks, seeds, facing triangles, the shajara of lozenges); no living weaver's piece is copied.
- **Palette:** Goat-hair black #1F1A17, Undyed white #EDE4D3, Madder red #9B2A22, Orange #C9622A, Camel #8A6A4A, Green #3E6B4A
- **Caption:** "Al Sadu, Kuwait and Arabia: Bedouin women weave tent strips on a ground loom, and every motif is built from the warp."
- **Used for:** Unit 5, Every day
- **Kitsch:** A tent with a camel and a coffee pot by a fire; "Bedouin" as costume.

### 6. Ablaq, Damascus
- **Place or work:** Azm Palace and the courtyard houses of old Damascus, Syria, 1749 to 1750. [Azm Palace (Wikipedia)](https://en.wikipedia.org/wiki/Azm_Palace)
- **Source used:** [Ancient City of Damascus, UNESCO World Heritage 20](https://whc.unesco.org/en/list/20) (reference); [The Met 1970.170, the Damascus Room (1707), for the colours of painted ʿajamī rooms (its poems are not used)](https://www.metmuseum.org/toah/works-of-art/1970.170) (reference)
- **Drawn:** Constructed: ablaq courses, a relieving arch of alternating voussoirs, a joggled lintel, an inlaid star, a studded door and a lemon tree.
- **Palette:** Limestone #EDE3CF, Basalt #2E2C2E, Ochre stone #D6A65C, Door green #2F4F3E, Lemon leaf #4E7A3A, Lemon #E8C33A, Inlay red #A8392C
- **Caption:** "A Damascus courtyard, as at the Azm Palace, 1750: ablaq walls of black basalt and pale limestone, keyed stones over the door."
- **Used for:** Unit 6, At the café
- **Kitsch:** Souvenir mosaic boxes, a hookah and a fez; any war ruin.

### 7. Bou Inania, Fez
- **Place or work:** Madrasa Bou Inania, Fez, Morocco, Marinid, 1350 to 1355. [Bou Inania Madrasa, Fez (Wikipedia)](https://en.wikipedia.org/wiki/Bou_Inania_Madrasa_(Fez))
- **Source used:** [Medina of Fez, UNESCO World Heritage 170](https://whc.unesco.org/en/list/170) (reference); [Owen Jones and Jules Goury, Alhambra (1836 to 1845), dado plate and lozenge net, for the colours and the sebka](https://commons.wikimedia.org/wiki/Category:Plans,_elevations,_sections_and_details_of_the_Alhambra) (public domain)
- **Drawn:** Constructed: green tile eave, carved cedar with corbels, lobed sebka in plaster, a plain strap band where the madrasa has its inscription, an exact eight-point zellige dado.
- **Palette:** Tin white #F2EEE4, Cobalt #1F4E8C, Copper green #2F7A5A, Honey #C9922E, Manganese black #1E1B1A, Plaster #EFE6D3, Cedar #8A5A32
- **Caption:** "Madrasa Bou Inania, Fez, 1350s: zellige below, carved plaster above, cedar and green tile on top. Here without its writing."
- **Used for:** Unit 7, What it is like; also the shell of every proposal
- **Kitsch:** Copying the inscription band (it is religious text); tile everywhere; "Moroccan lamp" clichés.

### 8. Al-Jazari's elephant clock
- **Place or work:** Amid (Diyarbakır), for the Artuqid court; this copy Syria or Iraq, treatise 1206, copy 1315. [The Met 57.51.23, "The Elephant Clock", folio of al-Jazari, 1315](https://www.metmuseum.org/art/collection/search/451402)
- **Source used:** [The Met 57.51.23 (the folio itself)](https://www.metmuseum.org/art/collection/search/451402) (public domain (Met Open Access))
- **Drawn:** Drawn by hand after the folio, simplified to flat colour: elephant, saddle cloth, the scribe's pavilion, dome, bird and driver.
- **Palette:** Paper #F0E4C8, Elephant grey-blue #8FA7B8, Vermilion #C2412F, Gold #C9922E, Lapis #2556A3, Verdigris #3E8E6E, Ink #2E2620
- **Caption:** "Al-Jazari's elephant clock, 1206: from his Book of Ingenious Mechanical Devices. Every half hour the bird whistled and the driver struck."
- **Used for:** Unit 8, Days and plans (it tells the time)
- **Kitsch:** "Steampunk" gears, a cartoon elephant; claiming it as the first robot.

### 9. A ghanja, Sur
- **Place or work:** The dhow yards of Sur, Oman, built into the 20th century. [Ghanjah (Wikipedia)](https://en.wikipedia.org/wiki/Ghanjah)
- **Source used:** [Photographs of ghanja and baghla dhows of Sur, and the Sur maritime yards (reference only)](https://en.wikipedia.org/wiki/Sur,_Oman) (reference)
- **Drawn:** Constructed: raked stem, high carved transom with its gallery windows, lateen main and mizzen sails, a calm sea in flat bands.
- **Palette:** Sea air #E6EDEA, Teak #8A5A32, Teak light #C69C6D, Cotton sail #F3E8CF, Sea #2B8A8F, Deep sea #1F6F78, Rope #5E4630
- **Caption:** "A ghanja, Sur, Oman: teak dhows built on the beach by eye, sailing the monsoon winds to India and East Africa."
- **Used for:** Unit 9, Shopping and comparing (trade)
- **Kitsch:** A sunset sail, a pearl diver with a knife in his teeth, Sindbad.

### 10. Tower houses, Sanaa
- **Place or work:** The Old City of Sanaa, Yemen, houses of the 17th to 20th centuries on older ground. [UNESCO World Heritage 385, Old City of Sanaa](https://whc.unesco.org/en/list/385)
- **Source used:** [Old City of Sanaa, UNESCO; photographs of tower houses (reference only)](https://whc.unesco.org/en/list/385) (reference)
- **Drawn:** Constructed: two tower houses, basalt base, brick storeys, white gypsum frames and zigzag friezes, crenellated parapets, half-round qamariya fanlights in alabaster and five glass colours.
- **Palette:** Brick #9A5F3E, Basalt #5E5048, Gypsum white #F7F3EA, Alabaster #E9DDBF, Ruby glass #B03A35, Cobalt glass #2556A3, Green glass #3E8E4E, Amber glass #D9A43A
- **Caption:** "Tower houses, old Sanaa, Yemen: brick on dark stone, edged with white gypsum, with qamariya fanlights of alabaster and coloured glass."
- **Used for:** Unit 10, What happened
- **Kitsch:** Jambiya daggers and qat as "colour"; any war damage.

### 11. A painted house, Nubia
- **Place or work:** Nubian villages by the Nile, from Aswan to Wadi Halfa (Sudan and Egypt), 1920s to 1964. [Aramco World, "The Decorated Houses of Nubia" (2006)](https://archive.aramcoworld.com/issue/200604/the.decorated.houses.of.nubia.htm)
- **Source used:** [Marian Wenzel, House Decoration in Nubia (Duckworth, 1972): motif vocabulary of painted gateways and set-in plates](https://www.abingdon.gov.uk/abingdon_people/marian-wenzel) (in copyright, reference only)
- **Drawn:** Constructed from the type: mud-plastered wall, stepped parapet with pierced triangles, round-headed gateway in bands of painted triangles, three plates set in the wall.
- **Palette:** Mud plaster #E9D6AE, Whitewash #F6F0E2, Door blue #2F6FA0, Red earth #B03A35, Ochre #D9A43A, Green #3E8E4E, Sand #D8BF8E
- **Caption:** "A Nubian house by the Nile, 1920s to 1964: painted gateways and set-in plates. Most of these villages now lie under Lake Nasser."
- **Used for:** Unit 11, It did not happen
- **Kitsch:** The tourist-village look (crocodiles, painted camels); "African" pattern clip art.

### 12. A door, Sidi Bou Said
- **Place or work:** Sidi Bou Said, above the Gulf of Tunis, Tunisia, houses of the 18th to 20th centuries. [Sidi Bou Said (Wikipedia)](https://en.wikipedia.org/wiki/Sidi_Bou_Said)
- **Source used:** [Photographs of the studded doors and kadhel frames of Sidi Bou Said (reference only)](https://en.wikipedia.org/wiki/Sidi_Bou_Said) (reference)
- **Drawn:** Constructed: round-headed stone frame with a cable band, blue door, nail heads set in a border, two arches, an eight-point star and two diamonds.
- **Palette:** Lime white #F7F5F0, Sidi Bou Said blue #1E5AA8, Nail black #1B1B1F, Kadhel stone #D9C7A0, Stone shadow #B8A57E
- **Caption:** "A door in Sidi Bou Said, Tunisia: blue wood set with black nail heads in arches and stars, in a frame of carved stone."
- **Used for:** Unit 12, Come and visit
- **Kitsch:** Bougainvillea and birdcage postcards, the hamsa door-knocker as a charm.

### 13. Al-Idrisi's world map
- **Place or work:** Made in Palermo for Roger II of Sicily, 1154 (Nuzhat al-mushtāq). [Library of Congress, al-Idrisi's world map, 1154 (blog)](https://blogs.loc.gov/maps/2022/01/al-idrisis-masterpiece-of-medieval-geography/)
- **Source used:** [Konrad Miller, Charta Rogeriana (Stuttgart, 1928), Library of Congress](https://www.loc.gov/item/2007626789/) (public domain (Miller died 1933)); [Bodleian MS. Pococke 375, the round map (reference only)](https://www.cabinet.ox.ac.uk/node/9746) (Bodleian terms)
- **Drawn:** Drawn by hand after the round map, simplified: the encircling ocean, south at the top, the Indian Ocean and the Mediterranean, the Nile from the Mountains of the Moon, mountain chains as coloured humps.
- **Palette:** Parchment #EEE2C6, Encircling ocean #3E7C8C, Land #E3C68A, Seas #5B95A6, Mountains #9B5A3A, Violet hills #7D5A6A, Gold #C9922E
- **Caption:** "Al-Idrisi's world map, Palermo, 1154: made for Roger II of Sicily, with south at the top and the ocean all round."
- **Used for:** Story of unit 8, "A plan on a menu" (Musa the map maker and the old maps)
- **Kitsch:** A "pirate map" with a compass rose and sea monsters; modern borders (politics).

### 14. Al-Ṣūfī's Hen
- **Place or work:** Kitāb ṣuwar al-kawākib al-thābita, written at the Buyid court, c. 964; this copy late 15th century. [The Met 13.160.10, Book of the Fixed Stars](https://www.metmuseum.org/art/collection/search/446297)
- **Source used:** [The Met 13.160.10, al-Dajāja (DP232492)](https://www.metmuseum.org/art/collection/search/446297) (CC0)
- **Drawn:** Round three's trace of the pen line and the red stars (scratch themes/ar-design/sufi.py), labels erased, in a jadwal frame of lapis, gold and red.
- **Palette:** Paper #EFE2C6, Pen ink #4A3628, Star red #B5513C, Frame gold #C9922E, Frame lapis #1F3B73
- **Caption:** "Al-Ṣūfī's Hen, 964: al-Dajāja (our Swan), from the Book of the Fixed Stars. Its tail star is still Deneb, from dhanab, tail."
- **Used for:** Grammar
- **Kitsch:** Zodiac and horoscope imagery; a crescent moon and stars.

### 15. A library, Chinguetti
- **Place or work:** Chinguetti, Adrar, Mauritania (Ksour of Ouadane, Chinguetti, Tichitt and Oualata), family libraries kept since the 13th to 19th centuries. [UNESCO World Heritage 750, Ksour of Ouadane, Chinguetti, Tichitt and Oualata](https://whc.unesco.org/en/list/750)
- **Source used:** [Photographs of the family libraries of Chinguetti (reference only)](https://en.wikipedia.org/wiki/Chinguetti) (reference)
- **Drawn:** Constructed: dry-stone coursing, a palm-wood cupboard with three shelves of leather-bound manuscripts, one door leaf open. No page is shown, so no text.
- **Palette:** Red stone #B97848, Stone light #C98E5E, Mortar #8A5634, Palm wood #6E4A2E, Leather red #9B2A22, Leather ochre #C98E3A, Leather green #4D5D48
- **Caption:** "A family library, Chinguetti, Mauritania: manuscripts of law, astronomy and poetry, kept for centuries in leather behind palm-wood doors."
- **Used for:** My work
- **Kitsch:** Sand burying a ruin, Tuareg in blue as decoration; open pages of a Qurʾān.

### 16. A barjeel, Dubai
- **Place or work:** Al Fahidi (Bastakiya), Dubai, UAE, late 19th to mid 20th century. [Dubai Culture, Al Fahidi Historical Neighbourhood](https://dubaiculture.gov.ae/en/attractions/heritage-sites/al-fahidi-historical-neighbourhood/)
- **Source used:** [Photographs of the Al Fahidi wind towers (reference only)](https://dubaiculture.gov.ae/en/attractions/heritage-sites/al-fahidi-historical-neighbourhood/) (reference)
- **Drawn:** Constructed: coral-stone house with mangrove poles, gypsum window screens, the square tower with its louvred openings and crenellated crown.
- **Palette:** Coral stone #E6D3AE, Gypsum #F4EDDD, Teak #7A5232, Mangrove pole #6E5A44, Shade #B49C74, Sky #E9EEEC
- **Caption:** "A barjeel, Al Fahidi, Dubai: the open tower catches the breeze from any side and sends it down into the room below."
- **Used for:** Extra practice
- **Kitsch:** The skyline, the Burj, oil and gold (all out of place in a language course). Note: the towers came with merchants from the Gulf's Persian coast; the caption does not claim otherwise.

### 17. Al-Qaṭṭ al-ʿAsīrī
- **Place or work:** Asir, south-west Saudi Arabia (Abha, Rijal Almaʿ), a living art of women. [UNESCO ICH 01261, Al-Qatt Al-Asiri](https://ich.unesco.org/en/RL/01261)
- **Source used:** [UNESCO ICH 01261 and its photographs; Ithra, "Art by women for all" (reference only)](https://ithraeyat.ithra.com/editions/threads/art-by-women-for-all-al-qatt-al-asiri) (reference)
- **Drawn:** Constructed from the traditional vocabulary of bands: triangles, lines, checks, steps and a red dado; no single house is copied.
- **Palette:** Gypsum white #F6F1E6, Red #C8312B, Yellow #F0B323, Green #2E8B4E, Blue #2F64B8, Black #1E1B1A, Orange #E0702A
- **Caption:** "Al-Qaṭṭ al-ʿAsīrī, Asir, Saudi Arabia: women paint the guest room's walls in bright bands of triangles, steps and lines."
- **Used for:** Verbs (and C's Grammar frieze)
- **Kitsch:** Treating it as "tribal"; neon colours beyond the real ones.

### 18. The Court of the Lions
- **Place or work:** The Alhambra, Granada (al-Andalus), Spain, Nasrid, 1370s, under Muhammad V. [UNESCO World Heritage 314, Alhambra, Generalife and Albayzín, Granada](https://whc.unesco.org/en/list/314)
- **Source used:** [Owen Jones and Jules Goury, Alhambra, vol. 1 pl. 12, the arcade of the Court of the Lions](https://commons.wikimedia.org/wiki/Category:Plans,_elevations,_sections_and_details_of_the_Alhambra) (public domain)
- **Drawn:** Constructed after the plate: tile eave, three tiers of muqarnas cells painted in Jones's blue, red and gold, sebka spandrels, lobed arches on paired marble columns.
- **Palette:** Plaster #EFE6D3, Ultramarine #1F4E8C, Vermilion #AE2F20, Gold #C9922E, Marble #F7F3EA, Shade #3D5068, Roof tile #A8553A
- **Caption:** "The Court of the Lions, the Alhambra, Granada, 1370s: slim marble columns under carved plaster, painted, as Owen Jones found, in blue, red and gold."
- **Used for:** Verbs
- **Kitsch:** The Nasrid motto or any inscription band; the lions turned into a logo; Orientalist harem scenes.

### 19. As-Salt
- **Place or work:** As-Salt, Balqa, Jordan, 1860s to 1920s. [UNESCO World Heritage 689, As-Salt, the Place of Tolerance and Urban Hospitality](https://whc.unesco.org/en/list/689)
- **Source used:** [Photographs of the yellow-stone houses of as-Salt (reference only)](https://whc.unesco.org/en/list/689) (reference)
- **Drawn:** Constructed: houses of honey limestone stepping up two hills, triple arched windows on slim colonnettes, the stairs between.
- **Palette:** Honey limestone #E2C27E, Stone shadow #C9A35E, Hill #B9A46E, Window green #4F7F7A, Glass #A9C3C0, Shutter #2F5F5A
- **Caption:** "As-Salt, Jordan, 1860s to 1920s: houses of honey-yellow stone with tall triple-arched windows, stepping up the hillsides."
- **Used for:** Story of unit 10, "In the garden" (the trip to as-Salt)
- **Kitsch:** A postcard panorama with a flag on the hill.

### Considered and held back
- **Palestinian tatreez.** Beautiful and asked for, but every well-known layout belongs to a town or village, and the brief says never to copy one; a generic sampler of cross-stitch would be colour and technique only and would read weaker than Sadu, which already carries the textile thread. If wanted later: red silk cross-stitch on undyed linen, a band of small generic diamonds, credited as technique (UNESCO Representative List, 2021), never a named village's panel.
- **The Mzab valley (Ghardaïa).** Its silhouette is crowned by the mosque's minaret; drawn without it, it looks wrong. Beni Isguen's houses alone could work in a later round.
- **Hegra (Qaṣr al-Farīd).** A strong Saudi piece, but next to Petra it repeats the Nabataean idea; its crow-step crown is kept for C's Home slab.
- **Najdi doors and Samarra's bevelled stucco.** Good candidates for a second set of twelve (one per unit of a later band).
- **The astrolabe.** Matthew found it niche for the whole app; astronomy is now one piece (al-Ṣūfī), not the frame.

### What would be kitsch across the set
Sunsets, camels in silhouette, oil and skylines; Orientalist figures (Roberts's Bedouin, harem windows); any inscription copied from a wall or a page; flags, emblems and maps with borders; war damage as "authenticity"; pieces shown without saying where they are from, as if one Arab world. Each caption names its country and date for that reason.

### How the desk picks a piece
A `piece` field on every unit and every story in the course data, set by hand (time for Days and plans: al-Jazari's clock; the story about Musa the map maker: al-Idrisi's map; the trip to as-Salt: as-Salt). Home and a unit's screens show the unit's piece; a story its own; Grammar, Verbs, Extra practice and My work fixed pieces. Neighbouring units never share a country; the build refuses a unit or story with no piece.

## B2 units 16 and 18 to 22: three new pieces (15 Dec 2026)

Units: b2-16 Jerash arch (visitors: Hadrian's visit), b2-18 Mustansiriya, b2-19 Ibn al-Haytham, b2-20 al-Ahram, b2-21 Duke's Diwan, b2-22 Ibn Muqla (Arabic, not English). Drawn flat by hand (scratch tools/desk/scratch/ar-look-b2/draw.js), no single photograph copied.

- **The Mustansiriya Madrasa, Baghdad** (mus, Rights and the law). Opened 1233 by the Abbasid caliph al-Mustansir on the left bank of the Tigris; taught the Hanafi, Shafiʿi, Maliki and Hanbali schools, each in its own corner; four-iwan plan, tripartite carved brick front. [Wikipedia, Mustansiriya Madrasah](https://en.wikipedia.org/wiki/Mustansiriya_Madrasah). The founding year is given as 1227 in the lead; the caption gives only the opening, 1233.
- **After Ibn al-Haytham's camera obscura** (hay, Screens). Born c. 965 in Basra; light through a narrow round hole casts an image on the opposite plane, inverted; he used it to watch a partial solar eclipse. [Wikipedia, Ibn al-Haytham](https://en.wikipedia.org/wiki/Ibn_al-Haytham); [Book of Optics](https://en.wikipedia.org/wiki/Book_of_Optics). The Book of Optics dates (1011 to 1021, or 1028 to 1038 in a footnote) conflict, so the caption leaves them out.
- **The Duke's Diwan, Amman** (diw, Ours to decide; also the lease story of b2-18 and the decision notice of b2-22). Built 1924 by Abdul Rahman Madi on King Faisal Street; Amman's first post office, briefly the Finance Ministry, the Haifa Hotel for 50 years after 1948; rented in 2001 by Mamdouh Bisharat at double its price so it would not be knocked down. [Wikipedia, The Duke's Diwan](https://en.wikipedia.org/wiki/The_Duke%27s_Diwan); [Atlas Obscura](https://www.atlasobscura.com/places/the-dukes-diwan-amman-jordan). The front is drawn from memory of photographs (three floors, shops below, a balcony): check against a photograph before final use.
