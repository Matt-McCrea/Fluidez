# Svobodno desk: research for the themes (stage 1, 5 Dec 2026)

Touchstones chosen by Matthew: **RU1** the Kremlin as palette and tiled motif (never a picture), **RU6** folk embroidery, **RU7** wooden architecture (Kizhi, carved window frames).
Source images, with link and licence per file: `scratchpad/themes/ru/sources/` and its `sources.md`. Trial traces: `scratchpad/themes/ru/work/trace/`. Scripts used: `scratchpad/themes/ru/scripts/`.

The three touchstones share one thing: **red and white on a natural ground.** That means painted brick with white stone at the Kremlin, red cotton on bleached linen in the North, and pale carved frames on silvered logs. A desk can move between them by page without looking like three themes.

---

## RU1 The Kremlin: brick, white stone, green tents, gold

### Real works and places
- **The walls and towers**, 1485 to 1495 (towers to 1516), built for Ivan III by Italian masters: Antonio Gilardi, Marco Ruffo, Pietro Antonio Solari and Aloisio da Milano. The wall is 2,235 m around, 5 to 19 m high and 3.5 to 6.5 m thick, with 20 towers and 1,045 merlons, each 2 to 2.5 m tall and 65 to 75 cm thick ([Moscow Kremlin Wall](https://en.wikipedia.org/wiki/Moscow_Kremlin_Wall); [Kremlin Museums, towers](https://kremlin-architectural-ensemble.kreml.ru/en-Us/architecture)).
- **Spasskaya Tower**: Solari, 1491. Bazhen Ogurtsov and Christopher Galloway added the tiered hipped top in 1624 to 1625 ([Spasskaya Tower](https://en.wikipedia.org/wiki/Spasskaya_Tower)).
- **Terem Palace**, 1635 to 1636, by Trefil Sharutin, Bazhen Ogurtsov and Larion Ushakov. It is brick, with **white-stone window frames (наличники) carrying triangular pediments and hanging weights (гирьки)**, and cornices of coloured tile. Fyodor Solntsev led the 1836 to 1837 restoration, so his famous plates partly show his own scheme ([ru.wikipedia, Теремной дворец](https://ru.wikipedia.org/wiki/Теремной_дворец)). The Golden Grille dates from c. 1670.
- **The whitewash.** The walls were limewashed white from about 1680 and kept white through the 18th and 19th centuries. The last whitewash was in the early 1880s, and Stalin had the walls made red again in 1947. Today much of the outer face is **plaster painted red, with the brick courses drawn on by hand in pale lines**, repainted from time to time ([gw2ru](https://www.gw2ru.com/lifestyle/3300-secret-kremlins-walls)). "Белокаменная Москва" (white-stone Moscow) is the older name: Dmitry Donskoy's walls of 1367 were limestone.
- **17th-century Moscow tile** is the Kremlin idiom outside the walls. One example is St Gregory of Neocaesarea in Polyanka, consecrated 1679, with tiles by Stepan Ivanov (called Polubes) and Ivan Maksimov. Suslov's plate III-15 shows its main cornice beside Yaroslavl tiles.
- **Museums:** Moscow Kremlin Museums ([kreml.ru](https://www.kreml.ru)). The State Historical Museum on Red Square is itself a red-brick, white-trimmed building of the 1870s and 1880s, and it holds the Bilibin postcards used below.

### What makes it beautiful
The wall is one material repeated at great length, red with small white accents, and its rhythm comes from the merlons. The Terem window is the opposite: a small, dense frame of carved foliage set into a plain wall. The pleasure lies in that contrast between long plain runs and one rich frame. **That is exactly the rule for a desk: plain paper, one rich frame.**

### Motif structure
- **Swallowtail merlon (зубец «ласточкин хвост»)**, measured roughly from a 2025 photograph of the wall near the Tsarskaya Tower:
  - Each merlon is a pier about 2.5 to 2.8 times as tall as it is wide.
  - The gaps (embrasures) are about half a merlon wide.
  - The top is two horns with a **curved hollow** between them, not a sharp V, and the tips flare slightly outward.
  - The horns wear **white copings**, and each embrasure floor has a white sill.
  - A single narrow vertical slit sits in the middle of each merlon.
  - This can be drawn exactly in SVG: a rectangle, a concave arc cut from the top and two short outward flares. Repeat it at a 1 : 0.5 rhythm.
- **Painted brick.** The painted coursing seems to alternate courses of long and short faces (stretchers and headers). The joints are pale peach, not white. As a tile it is a 2-course repeat, and a 28 × 16 px cell (as in the draft Matthew liked) reads well.
- **Tower tents.** These are hipped roofs in dark glazed tile, nearly black-green in sun, with white-stone bands and a gilded vane on top. Use them as colour only. The ruby stars of 1935 to 1937 are Soviet and are excluded.
- **Terem window frame (Solntsev, Drevnosti VI, ill. 004 and 006):**
  - two half-columns on bases;
  - a double ogee arch, with a carved hanging weight at the centre;
  - a band of scrolling foliage filling the spandrels;
  - a cornice and a triangular pediment above.
  - The silhouette alone, traced, is a beautiful faint shape (see the tracer section).
- **Tile cornice (Suslov III-15)** is a frieze of square tiles, each a symmetrical palmette or "eye" in a lobed frame on a dark or green ground. They are bordered above and below by narrow bands of small repeated tiles: rosettes, chevrons and drops.

### Palette (sampled with `palette.py` and `satpal.py`, k-means on crops)
| Name | Hex | Sampled from |
|---|---|---|
| Kremlin brick, mid | `#be7154` | Commons "Brick texture of the Kremlin Wall" (2026), centre crop |
| Kremlin brick, shade | `#a86045` | same |
| Painted joint | `#eaba9c` | same |
| Brick in sun | `#d1987e` | "Section of the Kremlin Wall" (2025) |
| Tent tile, dark glaze | `#1b2525` | Tsarskaya Tower tent, 2025 |
| Tent tile, lit | `#5a6358` / `#909c8c` | Borovitskaya spire |
| Gilded vane (proposed) | `#c9a44a` | not sampled: gold reads as ochre in photographs |
| Terem rose (Solntsev) | `#de7e89`, `#bd5e69`, pale `#f1a6a9` | Drevnosti VI ill. 004 |
| Terem gold-olive | `#c5af76`, `#af9849` | ill. 004 and 006 |
| Terem green | `#545f31` | ill. 006 |
| Tile celadon | `#aeb57e` | Suslov III-15, St Gregory cornice |
| Tile dark ground | `#363c2f` | same |
| Tile terracotta | `#d3885a`, `#9c6743` | same |
| Tile cobalt-teal | `#31646f` | Suslov III-15, Yaroslavl tiles |
| Tile ochre | `#e1b375` | same |

The chromolithograph colours sit on yellowed paper, so their light values read warm and slightly dull. The rose of the Terem plates is Solntsev's 1830s taste. Used sparingly it is lovely, but it is not "the Kremlin colour".

### Frames and borders
- the battlement edge, on the rail top or a header underside;
- a painted-brick rail;
- a white-stone name plate;
- a Terem-arch top on one special card;
- a narrow tile band of 6 to 8 px.

---

## RU6 Folk embroidery: red on linen

### Real works and collections
- **V. V. Stasov, *Russkii narodnyi ornament*, vol. 1: Embroidery, fabrics, lace** (St Petersburg, 1872, Society for the Encouragement of Artists). It has 80 plates and 215 drawings, mostly towel ends from the provinces. In the plates below, "plate" means the printed plate number, and "n" is the Internet Archive page number ([scan](https://archive.org/details/russkiinarodnyio01stas)).
  - Pl. XXXII, no. 112: Tula, two great trees and a bird, chain stitch (n94).
  - Pl. XXXIII, no. 114: Gdov district, the "Samerka" tree with birds (n98).
  - Pl. XXXVI, no. 120: Tver, Krasny Kholm, a row of birds (n104).
  - Pl. XLVI, no. 147: Nizhny Novgorod, birds with faces in a flower garland (n128).
  - Pl. XLVII, no. 148: Tver, village Slinkova, a cockerel and flowering trees (n134).
- **Natalia Shabelsky collection** (Moscow, 1841 to 1905), now split between the Cleveland Museum of Art (CC0 images), the MFA Boston and the Russian Museum of Ethnography. CMA 1931.72 is a Tambov red counted panel. 1931.132 is a Nizhny Novgorod chain-stitch towel end with paired bird-women among roses. 1931.104 is Vologda tape lace. 1934.193 is lacis with panthers and birds ([clevelandart.org](https://clevelandart.org/art/1931.132)).
- **Russian Museum of Ethnography**, St Petersburg: the greatest holding, including Olonets towels such as РЭМ 12647-2 from the Pudozh district ([catalogue](https://catalog.ethnomuseum.ru/entity/OBJECT/665185)). Its images are "all rights reserved", so look but never trace.
- **Kizhi museum: Zaonezhye embroidery** (Заонежская вышивка). This is the embroidery of the same lake shore as the churches, gathered on 1970s expeditions and shown in Moscow as "Заонежская вышивка: коллекции и судьбы". It ties RU6 to RU7.
- **State Historical Museum, Moscow**: a large embroidery holding. Its online catalogue refused automated access.

### Words and techniques (Stasov's own terms)
- **полотенце** is the towel. **кайма** is its decorated end. **подзор** is the narrow border band above or below the main pattern.
- **двустороннее (шитьё)** is double running stitch, the same on both faces; it is also called роспись in the North. **набор** is counted satin stitch. **по вырези** is cutwork and drawn work.
- **в тамбур** is chain stitch. Stasov calls it newer, and says chain-stitch copies of old patterns are "often distorted and coarse". The flowing line drawings in plates XXXII, XLVI and XLVII are chain stitch.
- **красной бумагой** means "in red cotton". Most old work is one red on white linen. The oldest iconography is in red alone (Russian Museum, towel end, Onega district, 1820s, [virtual.rusmuseumvrm.ru](https://virtual.rusmuseumvrm.ru/rossi_wing/collection/russkoe_narodnoe_iskusstvo_xviixxi_vekov/konec_polotenca/index.php)).
- **Cross stitch is late.** In Stasov's 1872 plates the counted work is double running and satin stitch, not cross stitch. Cross stitch spread later in the 19th century, together with printed pattern sheets. "Red cross-stitch" therefore reads as late or southern, and see the caution below.

### How a towel end is built
1. A long plain linen field.
2. A narrow подзор: a running row of small motifs, such as rosettes, little trees or birds.
3. The main кайма: a mirror-symmetric scene, usually a **central tree** flanked by **two birds** (peahens, cockerels or bird-women), or a female figure between horsemen.
4. A second подзор.
5. Lace or fringe, often scalloped.

Counted work sits on the weave grid. Each stitch passes over 2 to 4 threads, so every diagonal is a 45° stair and every curve is stepped. **The grid is the style.** Chain-stitch work is the opposite: one continuous line with even weight and round ends, like a pen drawing, which makes it ideal for tracing.

Birds and horses are always drawn in profile, and human figures face front.

### Palette (sampled)
| Name | Hex | Sampled from |
|---|---|---|
| Madder red, deep | `#671a17` | CMA 1931.72, Tambov |
| Red cotton | `#912e28` | same |
| Red, faded | `#b25749` | same |
| Stasov plate red | `#982827` (chain stitch `#8d1e22`) | Stasov pl. XXXVI and XLVI |
| Aged linen | `#b9aa93` (photo of the old cloth; for a UI use a fresh linen such as `#f6f1e7`) | CMA 1931.72 |
| Bird-woman towel: madder | `#7c161a` | CMA 1931.132 |
| ... bottle green | `#20322d` | same |
| ... warm tan | `#b18767` | same |
| Vologda lace on dark mount | `#b7a489` lace, `#1e1918` ground | CMA 1931.104 |

### Materials and textures
Linen in plain weave, slightly irregular. Counted stitches show the grid. Lace has a scalloped edge.

---

## RU7 Wooden architecture: Kizhi and carved window frames

### Real works and places
- **Kizhi Pogost**, on an island in Lake Onega, Karelia (in Olonets province before 1917). UNESCO, 1990 ([Kizhi Pogost](https://en.wikipedia.org/wiki/Kizhi_Pogost)).
  - **Church of the Transfiguration**: altar laid 1714, 22 domes, about 37 m tall. It is pine, with spruce on the flat roofs and **aspen ploughshare shingles (лемех) on the domes**. About 60,000 shingles; no nails except in roof and shingles.
  - **Church of the Intercession**: 9 domes, present form 1764.
  - **Bell tower**: 1862, reconstructed 1874 and 1900.
  - **Fence**: a 300 m log fence on a boulder base.
  - Restoration 1999 to 2014.
- **The Oshevnev house** (built 1876) was the first building moved to the island, in 1951, and so began the open-air museum ([Kizhi museum](https://site.kizhi.karelia.ru/journey/html/zao/oshevnevo_en.html)). Kizhi museum: [kizhi.karelia.ru](https://kizhi.karelia.ru/index_en.html).
- **V. V. Suslov, *Pamiatniki drevniago russkago zodchestva*** (1895), drawn "from nature":
  - Plate I-20: a Vologda izba with window frames from Arkhangelsk villages and cornices from Olonets and Suma.
  - Plate I-21: wooden ornament of izbas in **Arkhangelsk and Olonets** provinces. It shows the window, gable, balconies and gutter brackets, and labels the roof parts: охлупень (ridge log), курица (hook-shaped rafter), причелина (bargeboard), водотечник (gutter), огниво (bracket).
  - Also *Putevye zametki o Severe Rossii* (1888), with wood engravings of northern churches. One of them is the Trinity church at Nenoksa (1727), whose tent roofs and onion domes are the Kizhi family.
- **Ivan Bilibin's photographs** from his northern trips, published as the "Северное зодчество" postcards (Community of St Eugenia, c. 1904; State Historical Museum). They include Kizhi itself and the 1642 church at Belaya Sluda.

### What makes it beautiful
- The whole building is one material, in one colour that weathers. Fresh aspen is honey-gold and turns **silver-grey**.
- The domes are a fish-scale of curved shingle tongues.
- The log walls draw long horizontal lines with round notched corners.
- Ornament is concentrated where weather strikes: the bargeboards, the gable "towel" and the window frames.

### How a nalichnik (наличник) is built
- **Top board (очелье, or a кокошник or pediment, сандрик).** It is the richest part. In Suslov's northern frames it is a projecting cornice with a row of small turned balusters or knobs, a dentil band of notched triangles, and a zigzag frieze.
- **Sides.** Plain uprights with short notched "ears" at the top corners. Petrine baroque frames add pendant "earrings" (серьги).
- **Sill board (подоконная доска).** Below it hangs a scalloped or notched valance.
- **Carving types.** In "blind" relief (глухая) the background is cut away; it is the older, central Russian practice. In sawn openwork (пропильная, ажурная), lace-like boards are cut through with a fret saw. This spread in the **second half of the 19th century** across the North and the Volga ([ru.wikipedia, Наличник](https://ru.wikipedia.org/wiki/Наличник)). Names of the parts vary by region.
- **In Suslov's northern drawings the frames are bare wood**, with notched and dentil carving that is almost geometric. The painted white-and-blue lacework frames of Volga towns are later and more urban. Both are true, but for this desk **the northern bare-wood frame is the calmer source.**

### Palette (sampled)
| Name | Hex | Sampled from |
|---|---|---|
| Aspen shingle, silvered | `#b4b3b0` | Kizhi Transfiguration, 2021 photo, domes |
| Shingle in sky light | `#8c98a1` | same |
| Log wall, old pine | `#4a3f34` (light), `#1a1611` (shadow) | same, walls |
| Weathered grey-brown | `#7c705f` | same |
| Northern summer sky | `#305ea8` | same (keep only as a dark-theme hint) |
| Suslov sepia ink | `#735847` | Suslov I-21 |
| Suslov paper | `#f7eae0` | same |
| Bilibin postcard | paper `#baac94`, ink `#3a3630` | Kizhi postcard |

### Materials and frames
- materials: wood grain, log coursing, shingle scales;
- the window frame as a box shape, with a cornice on top, notched edges and a scalloped valance;
- the bargeboard (причелина) as a diagonal band with drilled holes and stepped notches.

---

## What would be kitsch or false

- **Never a picture of the Kremlin**, St Basil's, onion-dome clip art or a church skyline. Matthew has already rejected this.
  - Church buildings, crosses, icons and church inscriptions are religious. Keep them out, including the inscription panel at the top of Solntsev ill. 003.
  - A Kizhi skyline is a picture too. If it is ever used, it should be a tiny band and never the main art.
- **State and Soviet symbols:** the double-headed eagle, ruby stars, the hammer and sickle, red banners, the "Kremlin" font look.
- **Political colour codes today:**
  - Never use **orange-and-black stripes** (the St George ribbon) or a Z.
  - Avoid a white-blue-red tricolour stack.
  - Avoid any red-and-green field with a vertical white-and-red ornament strip, because **that is the Belarusian flag.** Note this one when building a rail.
- **"Rushnyk" is the Ukrainian word.** The embroidered towel, and red-and-black cross-stitch vyshyvanka, are central Ukrainian (and Belarusian) national symbols. Since 2014 and 2022, a Russian desk that borrows them would read as appropriation to many Ukrainians.
  - Call it полотенце.
  - Draw from **northern and central Russian** sources: Olonets, Arkhangelsk, Vologda, Tver, Novgorod, Nizhny Novgorod, as in Stasov and Shabelsky.
  - Prefer one red on white over red-and-black geometric cross stitch.
- **"Solar signs", "обереги" and the kolovrat.** The hooked rhombus and hooked cross are genuine old textile motifs; CMA 1931.75 has one. Today they are bound up with neo-pagan and far-right imagery, and pseudo-mystical captions ("this sign protects the home") are modern invention. Leave hooked forms out entirely.
- **Souvenir Russia:** matryoshkas, balalaikas, bears, samovars, ushankas, Khokhloma and Gzhel used as wallpaper, Fabergé gilt, "Slavic runes".
- **Faux-Cyrillic Latin** (Я for R, И for N) is the clearest marker of kitsch. A Russian reader finds it silly. Display faces of the faux-Slavonic sort, such as Ruslan Display, belong to restaurant signs.
- **Wrong red.** The Kremlin is a muted, painted brick red, `#be7154` in light and `#a86045` in shade, not a flag red. Embroidery red is madder, dark and warm, not pinkish.
- **Mixing everything at once** (brick, towel, shingles and Terem roses on one screen) is the "too much" failure again. Use one touchstone per page, plus at most one small echo of another.
- **Text on pattern.** Never put text on brick, on counted borders or on log texture.
- **What a Russian would find false:**
  - Kremlin walls drawn in bright scarlet with white mortar.
  - A cross-stitch "Russian" border copied from a Ukrainian pattern.
  - Kizhi with gold domes (they are silver wood).
  - Painted "Khokhloma" on a lesson page.
  - Fake Old Church Slavonic lettering for ordinary words.
  - Stress marks missing or floating off their vowels in a display face.

---

## Type

All faces below are on Google Fonts under the **SIL Open Font License 1.1**, so they are free to bundle. PT Serif was first issued under the ParaType Free Font License, which permits embedding.

The U+0301 test (combining acute, for stress marks) used the Google Fonts `text=` subsetter, comparing the size of the subset for «а» with that for «а» + U+0301. When the acute adds nothing, the glyph is missing. Script: `scripts/acute.sh`; nothing was opened or parsed.

Sizes are woff2 per weight, Cyrillic + Latin subsets.

| Face | Designer | Fits | U+0301 | Size (cyr + lat) |
|---|---|---|---|---|
| **PT Serif** 400, 700 | ParaType | Reading face today. Made for Russian, proven with stress marks in the desk | yes | 9.1 + 13.1 KB per weight (+ ext 19 KB) |
| **Forum** | Denis Masharov | Inscriptional Roman capitals: white stone, the Kremlin. Headings only | yes | 9.9 + 13.4 KB |
| **Old Standard TT** 400, 700 | Alexey Kryukov | Revival of the late 19th-century Russian book face, Stasov's and Suslov's era. Nostalgic and scholarly | yes | 8.2 + 13.6 KB per weight |
| **Prata** | Cyreal | Didone display, 19th-century elegance | yes | 7.4 + 11.6 KB (no latin-ext) |
| **Cormorant Garamond** 500, 600 | Christian Thalmann | Fine display serif, calm and luxurious | yes | 20.6 + 36.9 KB per weight |
| **Alice** | Ksenya Erulevich, Cyreal | Storybook 19th century, warm (risk: whimsical) | yes | 10.6 + 17.7 KB |
| **Kurale** | Eduardo Tunni | Old-style serif with a hand-made warmth: embroidery or wood | yes | 8.7 + 13.5 KB |
| **Yeseva One** | Jovanny Lemonad | Heavy, high-contrast display: festive, use sparingly | yes | 6.5 + 10.7 KB |
| **Literata** | TypeTogether | Book text, warm (alternative reading face) | yes | 20.6 + 38.3 KB per weight |
| **Ysabeau** | Christian Thalmann | Humanist sans with Garamond bones: rail and labels | yes | 22.6 + 43.6 KB per weight |
| **Golos Text** | Korolkova, Kuzmin | Clean Russian interface sans (the state-services face) | yes | not measured |
| Oranienbaum, Ledger, Tenor Sans | Cyreal, Masharov | Elegant, but **no U+0301**: never for stressed Russian | **no** | n/a |
| Ruslan Display | Snarsky, Masharov, Rabdu | Faux-Slavonic: **kitsch**, and no U+0301 | **no** | avoid |

Pairings that fit:
- **Kremlin:** Forum for headings, PT Serif for text.
- **Embroidery:** Old Standard TT for headings and text, or Kurale for headings.
- **Wood:** Ysabeau for the rail and labels, PT Serif or Literata for text.

The subsetter only proves the glyph exists, not that it **sits** well. Stage 2 must look at «вы́учить, моря́, Ёлка, По́мню» at heading size in every face used. The desk's own note says the current interface face has no stress mark that stands over its letter, so Russian always uses the reading face.

---

## Source images worth tracing (all downloaded; licences in `sources.md`)

| # | Image | Licence | Why it suits |
|---|---|---|---|
| 1 | Stasov pl. XLVI, Nizhny Novgorod chain-stitch garland and birds | PD (1872) | One-colour continuous line: traces perfectly into a faint margin drawing (RU6) |
| 2 | Stasov pl. XLVII, Tver cockerel and flowering stem | PD | Same line quality; the stem alone makes a tall margin vine |
| 3 | Stasov pl. XXXII, Tula trees with a bird | PD | Large symmetrical tree: a quiet full-height background for Home or Reading |
| 4 | Stasov pl. XXXIII, Gdov "Samerka" tree with birds and counted border | PD | Counted border for exact SVG bands; tree for tracing |
| 5 | Stasov pl. XXXVI, Tver birds on stands | PD | Counted bird row: a header band, built as exact grid SVG rather than traced |
| 6 | Suslov I-21, Olonets and Arkhangelsk izba ornament | PD (1895) | Kizhi's own province: the window frame, gable and bargeboards for box shapes and borders (RU7) |
| 7 | Suslov I-20, Vologda izba and window frames | PD | Three more measured window frames and cornices: geometry to construct |
| 8 | Suslov III-15, Moscow and Yaroslavl tiles | PD | The Kremlin-era tile palette and the frieze structure for a thin tile band (RU1) |
| 9 | Solntsev, Terem Palace window, ill. 006 | PD (1849 to 1853) | The finest Kremlin frame: its silhouette traces into a beautiful faint shape |
| 10 | Solntsev, Terem Palace window, ill. 004 | PD | Arcade, cornice and painted foliage: palette and a second frame |
| 11 | Solntsev, Terem Palace door, ill. 003 | PD | Foliage scroll pilasters for a vertical band (avoid the inscription panel) |
| 12 | Bilibin postcard, Kizhi pogost | PD (Russia 1996; published before 1931) | Truthful palette and dome form; reference, not for tracing |
| 13 | Bilibin postcard, Belaya Sluda church detail, 1642 | PD | Log coursing and plank roofs: texture reference |
| 14 | Suslov 1888, Nenoksa Trinity church, 1727 | PD | Shingle and tent detail (a church: details only) |
| 15 | CMA 1931.132, Nizhny Novgorod towel end | CC0 | Real stitched colour beyond red; the scalloped edge |
| 16 | CMA 1931.72, Tambov red counted panel | CC0 | True madder reds on linen; a counted meander (check that no hooked forms are copied) |
| 17 | CMA 1931.104, Vologda tape lace | CC0 | Scalloped lace edge for panel bottoms; white on dark for the night theme |
| 18 | CMA 1934.193, lacis with panthers and birds | CC0 | Net-ground grid: a delicate pattern idea for dark mode |

---

## Tracer trials

The tracer was run with the scratch venv, isolated. The SVGs are in `work/trace/`.

1. **Stasov pl. XLVI** (`st46`): cropped to the drawing, and the green channel autocontrasted so the red line goes black (`scripts/crop.py ... --red`).
   - `--t 0.5 --max 700 --turd 10` gave 163 shapes, **51 KB**. These are clean, closed, even lines, as drawn. **Best result.**
   - `--max 900` gives 59 KB with no visible gain.
   - `--t 0.35` is identical, so the threshold is not critical on this plate.
2. **Stasov pl. XXXII** (`st32`): same preparation.
   - `--t 0.5 --max 700 --turd 12` gave 119 KB. The drawing is good, but the dotted grape clusters multiply shapes.
   - Crop to one tree, or use `--max 500` and `--turd 20`, to get under 60 KB.
3. **Suslov I-21 window** (`su21`): sepia on foxed paper. **Poor.**
   - Threshold (`--t 0.45`) fills the glass and the log shading (78 KB).
   - `--edges` needs a high threshold. 0.5 to 0.7 gives nothing; `--edges --t 0.88 --max 700` gives broken lines (84 KB); `--t 0.85 --max 450 --turd 16` gives 24 KB of fragments.
   - **Draw the nalichnik by hand in exact SVG from this plate instead.** Its carving is geometric: dentils, notches, a knob row and a scalloped valance.
4. **Solntsev Terem window, ill. 006** (`terem`): a colour chromolithograph on white.
   - `--t 0.9 --max 700 --turd 20` gave a **solid silhouette of the whole frame, 17 KB**. It is very fine as a tone-on-tone watermark: double ogee arch, central weight, pediment.
   - `--t 0.75 --max 600 --turd 16` gave the silhouette with the carved foliage as negative space, **59 KB**. It is richer and still within budget.
   - `--edges` (0.8 to 0.93) is busy and broken. Do not use it.
5. **Bilibin Kizhi postcard** (extra trial): photographs trace badly. The domes merge into blobs (28 to 139 KB). Do not use.

Rule of thumb: **one-colour line plates, threshold 0.5, max 700; colour plates as silhouettes, threshold 0.75 to 0.9; never photographs.** Fade the result in CSS to 4 to 10% contrast, tone on tone.

---

## Proposed working tokens (contrast checked with `scripts/contrast.py`)

| Role | Light | Dark |
|---|---|---|
| Paper (linen) | `#f6f1e7` | `#1d1a18` (old log) |
| Ink | `#2b2320` (13.7:1 on paper) | `#ece4d6` (13.7:1) |
| Brick (rail, accents) | `#9a4a35` text-safe (5.5:1); decorative `#be7154`, `#a86045` | `#d98a7a` (6.5:1 on `#1d1a18`) |
| White stone | `#ece6d8` on brick `#7a3b2b` (6.8:1) | n/a |
| Madder (embroidery line) | `#8d1e22` (8.0:1) | `#e8a39a` on `#241c1a` (8.1:1) |
| Tent green (good, links) | `#1e3a33` (10.9:1) | `#8fb3a3` (to check) |
| Silver aspen | `#5a6358` text-safe (5.6:1) | `#b4b3b0` on `#2a2724` (7.1:1) |
| Gold (tiny accents only) | n/a | `#c9a44a` (7.3:1 on `#1d1a18`) |

**Caution.** Wrong answers must be clearly red and right answers clearly green. If madder or brick is the ornament colour everywhere, a red "Not quite." loses its signal. Keep ornament red out of the feedback zone, and give "bad" its own clearer red, distinct from the brick.

---

## Ten design ideas (each mixes touchstones in small parts)

1. **Brick rail with battlements.** A painted-brick rail (`#be7154` with `#eaba9c` joints, 2-course repeat) topped by five exact swallowtail merlons with white copings. Nav labels sit on white-stone plates, and the paper stays linen.
2. **Towel-end headers.** Each page header ends in a narrow counted подзор in madder on linen, built on a true stitch grid from Stasov pl. XXXIII. The plain page below is the towel field.
3. **Nalichnik lesson frame.** The lesson card gets a northern window-frame top board (dentil band and knob row, after Suslov I-20 and I-21) and a scalloped sill valance underneath, in exact SVG, with text on plain paper inside the "window".
4. **Terem watermark on Grammar.** The traced silhouette of the Terem window (ill. 006, 17 KB) stands large in the right margin, white stone on white stone at about 5%.
5. **Chain-stitch margin on Reading.** The Nizhny Novgorod garland and bird-women (Stasov XLVI, 51 KB) as one madder line at about 6%, climbing the outer margin like a towel's edge.
6. **Kizhi at night.** The dark theme uses old-log brown (`#1d1a18`), silver-aspen text accents and a fine horizontal log-coursing texture on the rail only.
7. **Lemekh divider on Verbs.** Section rules made of a short run of ploughshare-shingle scales: silver on dark, pale brick on light.
8. **Tile seam on unit cards.** Each card carries a 6 px strip of the St Gregory tile frieze (celadon, terracotta, dark ground). The card is otherwise plain, and its corner is notched like a carved board.
9. **Feedback in the culture's colours, kept apart.** "Not quite." in a clear red, the wrong form struck through and the right one underlined in tent green `#1e3a33`. No ornament within the feedback box.
10. **Vologda lace edge for Extra practice and My work.** Panels end in an exact scalloped lace edge (after CMA 1931.104), white lace on linen in light and linen on log-brown in dark. Forum capitals for the page names, Old Standard TT on the embroidery pages.

---

## Round five: more traditions, one piece per part, unit and story (5 Dec 2026)

Matthew asked for "a little something on each page" from a wider range of crafts, to sit beside the towel and the album. Sources downloaded this round: `scratchpad/themes/r5/ru/sources/` and its `sources.md`. Colour plates cut from them: `r5/ru/plates/`. Palettes below were sampled with `satpal.py` (k-means on saturated pixels), so the paper is left out. Old prints sample warm and faded; the UI values are deepened where noted.

**The licence situation, in short.** Bilibin, the lubok, Stasov, Suslov, Solntsev and the 1825 Onegin cover are public domain. The Cleveland Shabelsky textiles are CC0. Living crafts (Khokhloma, Zhostovo, Gorodets, Dymkovo, Rostov enamel, birch bark) have **no PD or CC0 image** on Commons, the Met, Cleveland or the Internet Archive: only CC BY-SA photographs. Bobrinsky's albums (1910 to 1914), the obvious plate source for painted distaffs, are not online under any title tried. So those crafts are used as colour only, or not at all, until a PD scan turns up.

| Tradition | Real work and link | Licence | Palette (sampled) | What would be kitsch or false |
|---|---|---|---|---|
| **Bilibin** book ornament | *Maria Morevna*, 1903, page 3: bird frieze above and below, flower columns at the sides ([Commons](https://commons.wikimedia.org/wiki/File:Maria_Morevna_(Bilibin)_old_orph._-_03.png)); *Sister Alyonushka*, 1901, headpiece with interlace and firs ([Commons](https://commons.wikimedia.org/wiki/File:Ivan_Bilibin_-_illustration-for-the-russian-fairy-story-sister-alyonushka-and-brother-ivanushka-19011.jpg)); *Finist*, 1900, medallion side bands ([Commons](https://commons.wikimedia.org/wiki/File:Ivan_Bilibin_-_illustration-for-the-russian-fairy-story-feather-of-finist-falcon-19001.jpg)) | PD (published 1900 to 1903; Bilibin died 1942) | frieze: olive `#775b42`, rust `#b27349`, ochre `#c08353`; Finist sky `#8593ae` (deepened to indigo `#2a3f6e` for text and rules) | His scenes, not his borders: onion-dome skylines and kremlins, the Golden Cockerel's double-headed eagles, the 1904 headpiece with church crosses. Faux-Slavonic lettering copied from his titles. |
| **Lubok** | "The Owl", copper engraving coloured by hand, 1800 ([Commons](https://commons.wikimedia.org/wiki/File:The_owl_copper_engraving_1800.jpg)); "Birds of Paradise", Golyshev press, 1879 ([Commons](https://commons.wikimedia.org/wiki/File:Birds_of_Paradise_Russian_copperplate.jpg)) | PD (anonymous, 1800 and 1879; faithful scans) | owl: vermilion `#c64c1f` / `#d24d1b`, brick `#9b3c1c`, umber `#6b3620`, green `#425e45`; birds: ink `#31150d`, flesh `#dcbf9b` | Prettifying it: lubok is crude, funny, often satirical, and the colour is slapped on off-register. Sirin and Alkonost with haloes are religious. The "Mice bury the cat" type is political satire; skip. |
| **Gzhel** | Kvasnik (ring flask), Gzhel, 19th c., Tver Museum of Everyday Life ([Commons](https://commons.wikimedia.org/wiki/File:Kvasnik_-_19c_-_Tver_Museum_of_Everyday_Life.jpg)) | CC0 (photo) | majolica, sampled through the case glass: copper green `#a9b370` / `#bec880`, yellow `#b0a059`, manganese brown `#6d542d` | **The blue-and-white cobalt style is a 20th-century revival** (from the 1940s, at the Gzhel works). Old Gzhel was polychrome majolica: green, yellow, manganese. Cobalt Gzhel on everything is the souvenir shop. The photo is through glass and soft. |
| **Mezen** painting | Painted barrels in the Mezen manner, Vologda museum ([Commons](https://commons.wikimedia.org/wiki/File:Vologda_PTO_museum_74.jpg)); the real thing is the 19th-century Palashchelye distaffs (Russian Museum, rights reserved) | PD by the photographer; objects probably modern | bare wood `#ecce90`, red `#c33117`, black-brown `#6a421f` | Filling the bare-wood ground with colour, or adding green and blue: Mezen is two colours, red and black, on wood. Its friezes (lozenge with a dot, crosses, strokes) are exact geometry and can be constructed. |
| **Khokhloma** | Turned and painted wood from the Semyonov and Koverninsky districts, Nizhny Novgorod; e.g. Commons [board](https://commons.wikimedia.org/wiki/File:Хохломская_роспись_на_доске.jpg) | **CC BY-SA only; no motif used** | gold `#c9a44a`, black lacquer `#1d1816`, cinnabar `#b3261e` (chosen, not sampled) | Gold-and-red "grass" on black stamped on everything, spoons and matryoshkas. Used here only as colour and material: a turned rod, a black spine, gold tooling. |
| **Zhostovo** | Painted iron trays since 1825 (Vishnyakov workshop); e.g. Commons [tray](https://commons.wikimedia.org/wiki/File:Жостовский_поднос.jpg) | CC BY-SA only; not used | black ground, bright bouquet, gold rim | The black-tray bouquet as wallpaper. A dark ground with flowers would also read as option 1 again. |
| **Vologda lace** | Lace towel end, 18th to 19th c., Shabelsky, CMA 1931.104 ([Cleveland](https://clevelandart.org/art/1931.104)) | CC0 | lace `#b7a489` on dark `#1e1918` | Doilies; machine lace. |
| **Pushkin-era book ornament** | Cover of *Evgeny Onegin*, chapter I, St Petersburg 1825 ([Commons](https://commons.wikimedia.org/wiki/File:Evgeny_Onegin_cover_1825.png)): an X chain outside, an arcade of small fans inside, square corner blocks | PD (PD-RusEmpire) | one ink on grey paper (`#454342`) | Pastiche "Pushkin" with quill and silhouette portrait; faux-old spelling (ять) in modern words. The photo is too grey to trace, so the frame is **redrawn exactly**. |
| **Gorodets, Dymkovo, Rostov enamel, birch bark** | Commons: Gorodets [distaff](https://commons.wikimedia.org/wiki/File:Distaff,_Gorodets_01.jpg), Dymkovo figures (Shakko) | CC BY-SA only; not used | n/a | Neon modern Gorodets sets; glossy factory Dymkovo; Rostov enamel is mostly saints' icons (religious). |
| **Palekh** | Ivan Golikov, *Bitva*, 1927 ([Commons](https://commons.wikimedia.org/wiki/File:Golikov_Ivan_Bitva_1927.jpg)) | PD tag on Commons | gold on black lacquer | Palekh lacquer dates from 1923, by former icon painters, and much of it is Soviet in subject. Style only (gold hairlines on black), never a scene. |
| **Kizhi, nalichniki** | See RU7 above (Suslov 1895). The course is set in Tomsk, famous for its carved window frames, so the nalichnik is the right piece for the old house in the story. | PD source; constructed | as RU7 | A church skyline (religious and a picture); painted Volga-town lace frames as the only kind. |

**Also used, from round one's sources (CC0 or PD):** CMA 1931.132 (Nizhny Novgorod towel end with bird-women among roses), CMA 1934.193 (darned net with panthers and birds), Suslov III-15 (the St Gregory tile cornice; sampled celadon `#afb87e`, dark ground `#393f30`, terracotta `#aa5a36`, ochre `#e0b569`) and Solntsev ill. 006 (the Terem window in colour). CMA 1931.72 was left out: its centre motif is a whirling four-petal rosette close to the hooked forms warned about above.

**Tracer, this round.** Bilibin's bird frieze from the 1044 px *Morevna* scan: crop one pair, upscale 4x, blur 3, `--t 0.5 --max 1300 --turd 60` gives 12 clean shapes, 12 KB (without the blur the birds come out speckled). The flower column: upscale 3x, blur 1, `--t 0.42 --max 1260 --turd 30`, 48 KB. The lubok birds trace to 600 KB of hatching: use lubok only as colour plates.

**How the desk can pick pieces** (round-five gallery, `r5/ru/pieces5.js`): each part has a band or frame (Home the towel end, Lessons the counted lattice, Grammar the Onegin border, Reading Bilibin's birds, Verbs a carved cornice, Extra practice a Mezen frieze, My work a lace edge); each unit a colour plate, tipped in beside its lessons with two lines about it; each story a pen drawing in its corner. The map is data placed by hand, like the course order.
