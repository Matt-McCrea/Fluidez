# Greek script research: letters, sound line, signs and first phrases

For the Greek games app (working folder to be decided), built like Svobodno (russkiy/) and Ṭalāqa (arabiya/): a letters course and free letter games (docs/alphabet-games.md), and a Speak strand of phrase packs that does not wait for the letters (docs/russian-plan.md, "Speaking first").

**Language:** Standard Modern Greek as spoken in Athens, monotonic spelling (one accent mark, the tonos, and the diaeresis). For English speakers who have never read Greek.

**How this was checked (16 Dec 2026):**
- Every Greek word in this file was checked against the full form list of the Greek Hunspell dictionary (el_GR, 828,806 forms, from github.com/wooorm/dictionaries) and the OpenSubtitles Greek frequency list (hermitdave/FrequencyWords). Every word passed, except ΕΛΞΑΤΕ ("pull", a frozen formal form found only on doors), kept on purpose.
- Words where the sound is not obvious from the spelling (a gliding i or a full i; ντ said nt) were checked against the IPA in el.wiktionary.org ({{ΔΦΑ}}) and en.wiktionary.org. The results are in section 2.6.
- Every sound line (the Latin line under the Greek) in this file was made by a small reference implementation of the rules in section 2. It was then read by hand. The script is described in 2.7 so the app's `GR.translit` can copy it.
- The Windows keyboard was read from the Microsoft KLC file (kbdlayout.info/kbdhe). Font coverage was checked glyph by glyph with fontTools.

---

## 1. The letter course

### 1.1 The plan

Eight lessons, then a 30-item exit test, as in Svobodno's Буквы. The 24 letters are all met by lesson 4. Lessons 5 to 7 teach the letter pairs, which are rules over letters already known. Lesson 8 teaches capitals, signs and punctuation.

| Lesson | Letters | Sound rules it introduces |
|---|---|---|
| 1 | Α α, Ε ε, Ι ι, Κ κ, Μ μ, Ο ο, Τ τ | The tonos marks the stressed vowel. Every word of two or more syllables carries it; one-syllable words do not. Double letters are said once. Five short, pure vowels. |
| 2 | Η η, Ν ν, Ρ ρ, Υ υ, Χ χ, Β β | The false friends. The i sound has three spellings so far (ι η υ). χ is kh before a, o and u and an h before e and i. ή ("or") keeps its tonos. |
| 3 | Γ γ, Δ δ, Θ θ, Λ λ, Π π, Σ σ ς | New shapes. Final ς. γ is gh before a, o and u and y before e and i. δ against θ: two kinds of th. σ says z before a voiced consonant (κόσμος). |
| 4 | Ζ ζ, Ξ ξ, Φ φ, Ψ ψ, Ω ω | New shapes. The o sound has two spellings (ο ω), and neither is long. ψ and ξ are said in full, even at the start of a word. The whole alphabet is now known. |
| 5 | αι, ει, οι, υι, ου | Two letters, one vowel. The i sound has five spellings (ι η υ ει οι) and e has two (ε αι). The tonos goes on the second letter of a pair. A gliding i: μια, γεια, πιάτο. πού and πώς keep their tonos. |
| 6 | αυ, ευ, (ηυ); ϊ ϋ ΐ ΰ | αυ and ευ say av and ev, or af and ef, by what follows. The diaeresis and a tonos on the first letter both break a pair (κοροϊδεύω, Μαΐου, ρολόι). |
| 7 | μπ, ντ, γκ, γγ, τσ, τζ, (γχ) | b, d and g are written with two letters. At the start of a word they say b, d, g; between vowels they say mb, nd, ng. γγ says ng (except in συγγνώμη). τσ says ts, τζ says dz. |
| 8 | none new | Capitals and signs: all-capital words drop the tonos and keep the diaeresis (ΤΣΑΪ). A capital first letter has its tonos at its left (Άννα). ; is the question mark and · is the semicolon. Two accents before μου, σου (το όνομά μου). Handwriting. |

**Why this order:**
- **Lesson 1 is all win.** Seven letters that look and sound as an English reader expects. Lesson 1 already gives real words (μάτι, κότα, μετά, κακάο) and the habit of stress marks. The only snag is small μ, which looks like a u with a tail.
- **The false friends come in lesson 2.** At that point the learner knows few letters, so "this one is not the English letter" becomes a habit before more shapes come in. Η, Ρ, Ν, Υ, Χ and Β all look Latin and all say something else. Ε, met in lesson 1, is a mild case: it is always the short e of "met", never the ee of "be".
- **The new shapes come in two batches.** Lesson 3 has the six that build the most words (γ δ θ λ π σ), so καλημέρα and Αθήνα come at once. Lesson 4 has the five that remain (ζ ξ φ ψ ω), with ξ and ζ taught side by side because they are confused.
- **The letter pairs come after all the letters.** They are spelling rules over known letters. αυ and ευ come after the vowel pairs because their rule depends on voiced and voiceless consonants, which needs every consonant known.
- **μπ ντ γκ come last of the sound rules.** English speakers already have b, d and g. What they must learn is that Greek writes them with two letters.
- **Capitals come last.** Signs in capitals drop the stress, so the learner needs the stress habit before meeting them.

**Suggested path steps for data/abc.js** (as in Svobodno's STEPS: a few letters or one rule each). Letter ids: a e i k m o t, ii (η), n, r, y (υ), kh, v, g, dh, th, l, p, s, z, ks, f, ps, oo (ω).

```js
var STEPS = [
  { l: ['a', 'o', 'e', 'i'] }, { l: ['k', 'm', 't'] }, { r: ['tonos'] }, { r: ['double'] },
  { l: ['n', 'r'] }, { l: ['ii', 'y'], r: ['isound'] }, { l: ['kh', 'v'], r: ['khsoft'] },
  { l: ['p', 'l', 's'], r: ['final'] }, { l: ['g', 'dh', 'th'], r: ['gsoft', 'th2'] }, { r: ['sz'] },
  { l: ['z', 'ks'] }, { l: ['f', 'ps', 'oo'], r: ['osound'] },
  { r: ['ai', 'eioi'] }, { r: ['ou'] }, { r: ['glide'] }, { r: ['avev'] }, { r: ['split'] },
  { r: ['mb'] }, { r: ['ng'] }, { r: ['tsdz'] }, { r: ['caps', 'punct'] }, { r: ['enclitic'] }
];
```

### 1.2 The letters

Name: the Greek letter name, as said. Sound: the app's sound line (section 2).

| Lesson | Letter | Name | Sound | For an English speaker |
|---|---|---|---|---|
| 1 | Α α | άλφα (álfa) | a | a as in father, but short. |
| 1 | Ε ε | έψιλον (épsilon) | e | e as in met. Never the ee of "be". |
| 1 | Ι ι | γιώτα (yóta) | i | ee as in see, but short. |
| 1 | Κ κ | κάπα (kápa) | k | k as in skin, with no puff of air. Before e and i it moves forward, as in key. |
| 1 | Μ μ | μι (mi) | m | m. The small one has a tail at the left and is not a u. |
| 1 | Ο ο | όμικρον (ómikron) | o | o as in lot, rounder: never "oh". |
| 1 | Τ τ | ταυ (taf) | t | t as in stop, with no puff of air. Tongue on the back of the teeth. |
| 2 | Η η | ήτα (íta) | i | Looks like H or n, says ee. |
| 2 | Ν ν | νι (ni) | n | Looks like v, says n. |
| 2 | Ρ ρ | ρο (ro) | r | Looks like P or p, says a tapped r: one flick of the tongue tip, as in Scottish "very". |
| 2 | Υ υ | ύψιλον (ípsilon) | i | Looks like Y or u, says ee. |
| 2 | Χ χ | χι (hi) | kh, h | Looks like X. Says ch as in loch before a, o and u, and an h as in huge before e and i. |
| 2 | Β β | βήτα (víta) | v | Looks like B, says v. |
| 3 | Γ γ | γάμα (gháma) | gh, y | A g that never closes, like a soft gargle, before a, o and u; y as in yes before e and i. |
| 3 | Δ δ | δέλτα (dhélta) | dh | th as in this. Never d. |
| 3 | Θ θ | θήτα (thíta) | th | th as in thin. |
| 3 | Λ λ | λάμδα (lámdha) | l | A clear l as in leaf, even at the end of a syllable. |
| 3 | Π π | πι (pi) | p | p as in spin, with no puff of air. |
| 3 | Σ σ ς | σίγμα (sígma) | s, z | s as in sun. ς is the same letter at the end of a word. z before β γ δ ζ λ μ ν ρ. |
| 4 | Ζ ζ | ζήτα (zíta) | z | z as in zoo. |
| 4 | Ξ ξ | ξι (ksi) | ks | ks as in box, even at the start of a word. |
| 4 | Φ φ | φι (fi) | f | f. |
| 4 | Ψ ψ | ψι (psi) | ps | ps as in lapse, even at the start of a word: ψωμί is psomí. |
| 4 | Ω ω | ωμέγα (oméga) | o | Exactly the same o as ο. Not long. |

The letter names are checked in the dictionary list (γάμα is the standard spelling; γάμμα is an older one also seen).

### 1.3 The lessons, with their words

Each list uses only the letters and rules met by the end of that lesson. The lessons were computed by the reference script (section 2.7) and then checked by hand. "Said" is the sound line.

**Lesson 1: Α Ε Ι Κ Μ Ο Τ.**
Rules: *the tonos*: the vowel with the mark is said louder and longer. Every Greek word of two or more syllables carries one, in print and by hand (only capitals drop it, lesson 8). One-syllable words carry none. *Double letters* (κόμμα) are said once. *Vowels* are short and full, stressed or not.

| Greek | Said | English |
|---|---|---|
| το, τα | to, ta | the (neuter, one and several) |
| με | me | with; me |
| τι | ti | what |
| κι | ki | and (before a vowel) |
| κάτι | káti | something |
| μάτι | máti | eye |
| κότα | kóta | hen |
| τότε | tóte | then |
| μετά | metá | after |
| ακόμα | akóma | still, yet |
| ότι | óti | that (as in "I said that") |
| καμία | kamía | none, no (feminine) |
| κόμμα | kóma | comma; political party |
| κακάο | kakáo | cocoa |

**Lesson 2: Η Ν Ρ Υ Χ Β.**
Rules: *the false friends*. *The i sound*: ι, η and υ all say the same short ee. Greek has no long vowels. *χ has two sounds*: kh before a, o and u, a soft h before e and i (χέρι héri, όχι óhi). *ή* ("or") keeps a tonos though it is one syllable, to tell it from η ("the").

| Greek | Said | English |
|---|---|---|
| όχι | óhi | no |
| νερό | neró | water |
| μέρα | méra | day |
| νύχτα | níkhta | night |
| χέρι | héri | hand |
| μετρό | metró | metro, underground |
| τρένο | tréno | train |
| ταβέρνα | tavérna | taverna |
| μηχανή | mikhaní | machine; motorbike |
| Κρήτη | Kríti | Crete |
| Αμερική | Amerikí | America |
| βιτρίνα | vitrína | shop window |
| καρότο | karóto | carrot |
| κρέμα | kréma | cream (for skin) |
| ή, η | í, i | or; the (feminine) |

**Lesson 3: Γ Δ Θ Λ Π Σ ς.**
Rules: *final ς*: σ at the end of a word is written ς, the same letter and sound. *γ before e and i* says y (γέρος yéros), otherwise gh (γάλα ghála). *Two kinds of th*: δ is the th of "this", θ the th of "thin". *σ before a voiced consonant* (β γ δ ζ λ μ ν ρ) says z: κόσμος kózmos.

| Greek | Said | English |
|---|---|---|
| καλημέρα | kaliméra | good morning |
| καλησπέρα | kalispéra | good evening |
| καληνύχτα | kaliníkhta | good night |
| γάλα | ghála | milk |
| δέκα | dhéka | ten |
| Αθήνα | Athína | Athens |
| Λονδίνο | Londhíno | London |
| θέατρο | théatro | theatre |
| σαλάτα | saláta | salad |
| σοκολάτα | sokoláta | chocolate |
| Ελλάδα | Eládha | Greece |
| θάλασσα | thálasa | sea |
| κόσμος | kózmos | world; people |
| γέρος | yéros | old man |
| Ιταλία | Italía | Italy |

**Lesson 4: Ζ Ξ Φ Ψ Ω.**
Rules: *the o sound*: ο and ω are the same short o. *ψ and ξ* are said in full, even at the start of a word. The chart is now complete.

| Greek | Said | English |
|---|---|---|
| ταξί | taksí | taxi |
| ψωμί | psomí | bread |
| ξέρω | kséro | I know |
| φίλος | fílos | friend |
| έξι | éksi | six |
| εφτά | eftá | seven |
| οχτώ | okhtó | eight |
| ζάχαρη | zákhari | sugar |
| ώρα | óra | hour; time |
| παρακαλώ | parakaló | please; you're welcome |
| τηλέφωνο | tiléfono | telephone |
| φωτογραφία | fotoghrafía | photograph |
| ψάρι | psári | fish |
| Ρώμη | Rómi | Rome |
| τώρα | tóra | now |

**Lesson 5: αι ει οι υι ου.**
Rules: *two letters, one vowel*: αι says e; ει, οι and υι say i; ου says ou (the oo of food). The i sound now has five spellings (ι η υ ει οι) and e has two (ε αι). They are the same sounds; only spelling tells the words apart. *The tonos on a pair* goes on its second letter (είναι, μουσείο), and the whole vowel is stressed. *The gliding i*: an unstressed i sound after a consonant and before another vowel glides into a y, and the word loses a syllable: μια mya, δυο dhyo, πιάτο pyáto, ποιος pyos. After γ the y swallows the i: γεια ya, γιατί yatí. That is why μια, δυο, γεια, πιο and ποιος carry no tonos: they have one syllable. *πού* ("where?") and *πώς* ("how?") keep a tonos to tell them from που ("that, which") and πως ("that").

| Greek | Said | English |
|---|---|---|
| ναι | ne | yes |
| γεια | ya | hi, bye |
| είναι | íne | is, are |
| παιδί | pedhí | child |
| γυναίκα | yinéka | woman |
| μουσείο | mousío | museum |
| κουζίνα | kouzína | kitchen |
| σούπα | soúpa | soup |
| σουβλάκι | souvláki | souvlaki |
| τουαλέτα | toualéta | toilet |
| γιατί | yatí | why; because |
| μια | mya | one, a (feminine) |
| πιάτο | pyáto | plate |
| οικογένεια | ikoyénya | family |
| μουσική | mousikí | music |

**Lesson 6: αυ ευ (ηυ), the diaeresis, and a split pair.**
Rules: *αυ, ευ, ηυ* say av, ev, iv before a vowel or a voiced consonant (β γ δ ζ λ μ ν ρ), and af, ef, if before a voiceless one (θ κ ξ π σ τ φ χ ψ) or at the end of a word: Ευρώπη Evrópi, ευχαριστώ efkharistó. *The diaeresis* (¨ on ι or υ: ϊ ϋ, with the tonos ΐ ΰ) says "this is its own vowel, not part of a pair": κοροϊδεύω koroïdhévo (ko ro i dhé vo), Μαΐου Maíou, προϋπόθεση proïpóthesi. *A tonos on the first letter* breaks the pair in the same way: ρολόι rolói, Κάιρο Káiro, κέικ kéik, while ναι is one sound.

| Greek | Said | English |
|---|---|---|
| ευχαριστώ | efkharistó | thank you |
| αυτοκίνητο | aftokínito | car |
| αύριο | ávrio | tomorrow |
| Αύγουστος | Ávghoustos | August |
| αυγό | avghó | egg |
| Ευρώπη | Evrópi | Europe |
| ευρώ | evró | euro |
| αυτό | aftó | this, it |
| ευθεία | efthía | straight on |
| κοροϊδεύω | koroïdhévo | I tease, I make fun of |
| Μαΐου | Maíou | of May (in dates) |
| ρολόι | rolói | clock, watch |
| Κάιρο | Káiro | Cairo |
| κέικ | kéik | cake |
| τρόλεϊ | tróleï | trolleybus |

**Lesson 7: μπ ντ γκ γγ τσ τζ (γχ).**
Rules: *b, d, g* are written μπ, ντ, γκ. At the start of a word, after a consonant and at the end of a word they say b, d, g: μπύρα bíra, ντομάτα domáta, γκρι gri. Between vowels they say mb, nd, ng: έντεκα éndeka, πέντε pénde. Many Athenians drop the nasal in fast speech (édeka), and both are right. *γγ* says ng (Αγγλία Anglía, φεγγάρι fengári), and γχ says nkh (έλεγχος élenkhos). One common word breaks the rule: συγγνώμη is sighnómi. *τσ* says ts, *τζ* says dz: τζατζίκι dzadzíki.

| Greek | Said | English |
|---|---|---|
| μπύρα | bíra | beer |
| μπαρ | bar | bar |
| μπανάνα | banána | banana |
| ντομάτα | domáta | tomato |
| ντους | dous | shower |
| έντεκα | éndeka | eleven |
| πέντε | pénde | five |
| εντάξει | endáksi | OK |
| γκρι | gri | grey |
| Αγγλία | Anglía | England |
| αγγλικά | angliká | English (the language) |
| τσάι | tsái | tea |
| τζατζίκι | dzadzíki | tzatziki |
| πίτσα | pítsa | pizza |
| συγγνώμη | sighnómi | sorry, excuse me |

**Lesson 8: capitals, signs and punctuation.**
Rules:
- *All capitals* drop the tonos: ΑΘΗΝΑ, ΕΞΟΔΟΣ. They keep the diaeresis (ΜΑΪΟΥ), and they add one where a dropped tonos was splitting a pair: τσάι becomes ΤΣΑΪ, ρολόι becomes ΡΟΛΟΪ.
- *A capital first letter* carries its tonos to the upper left: Άννα, Έλα!, Ώρα.
- *Punctuation*: ; is the Greek question mark (Τι κάνεις;) and · (άνω τελεία, a raised dot) is the semicolon. The English ? is never used.
- *Two accents*: when μου, σου, του, μας, σας, τους follow a word stressed three syllables from the end, that word takes a second tonos on its last syllable: το όνομά μου, το τηλέφωνό σου.
- *Handwriting*: lower case by hand is close to print, but see section 6 for β, ζ, ξ, θ, ρ, μ, ν.

| Sign | Said | English |
|---|---|---|
| ΕΞΟΔΟΣ | éksodhos | exit |
| ΕΙΣΟΔΟΣ | ísodhos | entrance |
| ΤΑΞΙ | taksí | taxi |
| ΜΕΤΡΟ | metró | metro |
| ΤΟΥΑΛΕΤΕΣ | toualétes | toilets |
| ΑΝΟΙΧΤΟ | anikhtó | open |
| ΚΛΕΙΣΤΟ | klistó | closed |
| ΣΤΑΣΗ | stási | (bus) stop |
| ΤΑΜΕΙΟ | tamío | cash desk, ticket office |
| ΠΡΟΣΟΧΗ | prosohí | caution |
| ΑΦΙΞΕΙΣ | afíksis | arrivals |
| ΑΝΑΧΩΡΗΣΕΙΣ | anakhorísis | departures |
| ΩΘΗΣΑΤΕ | othísate | push (on doors) |
| ΕΛΞΑΤΕ | élksate | pull (on doors) |
| ΦΑΡΜΑΚΕΙΟ | farmakío | pharmacy |

**Exit test (30 items, as Svobodno's):** 10 letter to sound items, one per false friend plus γ δ θ ξ; 10 word reading items, at least one per lesson 5 to 8 rule (a pair, a glide, αυ/ευ both ways, a diaeresis, μπ at the start and in the middle, γγ, a word in capitals); 10 sign meaning items from section 3.

---

## 2. The sound line: a phonetic Latin spelling for speaking

### 2.1 Why not ELOT 743

ELOT 743 (and the UN system based on it) is the official romanisation for passports and road signs. It spells the Greek letters, not the sounds, and it does not mark stress. An English reader of ELOT says church for χ (efcharisto), a hard d for δ (Delfoi), a hard g for γ (Agios), and has no idea where the stress falls. The app's line is for saying words aloud, so it writes sounds, as Svobodno's does (хорошо as kharashó).

ELOT is still what road signs show (Athina, Thessaloniki, Chania, Agios Nikolaos). The Signs game may show the ELOT form as "what the road sign says" next to the Greek, but never as the sound line.

### 2.2 The choices, for English speakers

| Sound | Written | Why |
|---|---|---|
| stress | acute on the vowel: kaliméra | It sits where the Greek tonos sits, so the eye links the two. English readers know á é í ó from Spanish and French names. |
| δ | dh | English th has two sounds and one spelling. dh (as in the Russian and Arabic apps' ð) keeps δ apart from θ, and stops English readers saying d. |
| θ | th | The th of thin, the English default for th. |
| γ before a, o, u and consonants | gh | Marks a sound English lacks. A plain g would be said hard, as in go. |
| γ before e and i | y | It is the y of yes. γεια = ya, γυναίκα = yinéka. |
| χ before a, o, u and consonants | kh | The ch of loch. kh is the spelling English readers know from Khan and Kharkiv, and the one Svobodno uses for х. ch would be read as in church, x as in box. |
| χ before e and i | h | Here Greek χ is the h of huge, which English speakers already make. Writing kh would make them overdo it (χέρι héri, όχι óhi). The split mirrors gh/y for γ. |
| ξ | ks | x at the start of a word would be read z (xylophone). |
| ου | ou | As asked. It keeps the Greek spelling visible, and "soup" and "you" give the sound. |
| υ, η, ει, οι | i | They are the same sound as ι. y is kept for the y sound. |
| αι | e | Same sound as ε. |
| μπ ντ γκ inside a word | mb nd ng | Always correct and always understood. The plain b d g of fast speech is accepted in audio and in typing. |
| τζ | dz | It is d plus z. tz (as in "tzatziki" on English menus) leads to ts. |

This gives **efkharistó** for ευχαριστώ.

### 2.3 The mapping

**Vowels and vowel pairs**

| Greek | Sound line | Stressed |
|---|---|---|
| α | a | á |
| ε, αι | e | é (έ, αί) |
| ι, η, υ, ει, οι, υι | i | í (ί, ή, ύ, εί, οί, υί) |
| ο, ω | o | ó (ό, ώ) |
| ου | ou | oú (ού) |
| αυ | av / af | áv / áf (αύ) |
| ευ | ev / ef | év / éf (εύ) |
| ηυ | iv / if | ív / íf (ηύ) |
| ϊ, ϋ | ï | (with tonos: ΐ, ΰ = í) |

**Consonants**

| Greek | Sound line | Condition |
|---|---|---|
| β | v | |
| γ | gh | before a, o, ou, ω, a consonant |
| γ | y | before ε, αι, ι, η, υ, ει, οι, υι (an e or i sound) |
| δ | dh | |
| ζ | z | |
| θ | th | |
| κ | k | |
| λ | l | |
| μ | m | |
| ν | n | |
| ξ | ks | |
| π | p | |
| ρ | r | |
| σ, ς | s | |
| σ | z | before β γ δ ζ λ μ ν ρ, μπ ντ γκ in the same word |
| τ | t | |
| φ | f | |
| χ | kh | before a, o, ou, ω, a consonant, or at the end |
| χ | h | before an e or i sound, as for γ |
| ψ | ps | |
| μπ, ντ, γκ | b, d, g | at the start of a word, after a consonant, at the end of a word |
| μπ, ντ, γκ | mb, nd, ng | between vowels |
| γγ | ng | (συγγνώμη: gh; συγγραφέας: ngh; from the lexicon) |
| γχ | nkh / nh | nh before an e or i sound |
| γξ | nks | |
| τσ | ts | |
| τζ | dz | |
| ββ κκ λλ μμ νν ππ ρρ σσ ττ | one letter | γγ is not a double, it is ng |

**Rules, applied in this order**

1. Lower-case the word (Σ at the end becomes ς) and NFC-normalise it. Look it up in the override lexicon (2.6). A hit wins.
2. Cut the word into units, longest first: the vowel pairs αι ει οι υι ου (plain, or with the tonos on the second letter), αυ ευ ηυ, the consonant pairs μπ ντ γκ γγ γχ γξ τσ τζ, then single letters. A pair is not formed if its first letter has the tonos (ά ι) or its second has the diaeresis (α ϊ).
3. **Glide.** An unstressed i unit (ι η υ ει οι) after a consonant and before a vowel becomes y. After γ (already y) it vanishes: γιατί yatí, γεια ya. After χ it gives hy: χιόνι hyóni. After λ and ν it gives ly and ny, which are the soft Greek λ and ν: ελιά elyá, εννιά enyá. At the start of a word it stays i: ιατρός iatrós.
4. **γ and χ.** They are y and h before a unit that says e or i (ε αι ι η υ ει οι υι, ϊ ϋ), otherwise gh and kh.
5. **αυ ευ ηυ.** These are v before a vowel or β γ δ ζ λ μ ν ρ (and μπ ντ γκ), f before θ κ ξ π σ τ φ χ ψ and at the end of the word. Before β or φ the next letter melts in: Εύβοια Évia.
6. **μπ ντ γκ.** b d g at the start, after a consonant or at the end; mb nd ng between vowels.
7. **σ before a voiced consonant** is z.
8. **Doubles** are said once.
9. **Stress.** Put an acute on the vowel of the unit that carries the tonos; for αύ, εύ, ηύ it goes on the first letter of the sound (áv, év). Where Greek writes two accents (το όνομά μου), write both.
10. **Case and punctuation.** Copy a capital first letter. In the sound line, ; becomes ? and · becomes ;. Apostrophes stay (σ' αγαπώ s' aghapó).

### 2.4 Worked examples

| Greek | Sound line | What it shows |
|---|---|---|
| γεια σου | ya sou | γ + gliding ει = y; ου |
| ευχαριστώ | efkharistó | ευ before χ = ef; χ before a = kh |
| παρακαλώ | parakaló | plain letters; ω = o |
| συγγνώμη | sighnómi | lexicon: γγ here is gh |
| μπύρα | bíra | μπ at the start = b; υ = i |
| έντεκα | éndeka | ντ between vowels = nd |
| αυτοκίνητο | aftokínito | αυ before τ = af; η = i |
| Αύγουστος | Ávghoustos | αυ before γ = av; γ before ου = gh |
| κοροϊδεύω | koroïdhévo | ϊ breaks οι; ευ before a vowel = ev |
| τζατζίκι | dzadzíki | τζ = dz |
| γκρι | gri | γκ at the start = g |
| Αγγλία | Anglía | γγ = ng |
| χέρι | héri | χ before e = h |
| γυναίκα | yinéka | γ before υ = y; αι = e |
| καλημέρα | kaliméra | η = i |
| καληνύχτα | kaliníkhta | χ before a consonant = kh |
| όχι | óhi | χ before i = h |
| ναι | ne | αι = e |
| γιατί | yatí | γι before a vowel = y |
| ποιος | pyos | gliding οι; one syllable, no tonos |
| μια | mya | gliding ι; compare μία mía, two syllables |
| δύο | dhío | stressed ύ does not glide (δυο, also correct, is dhyo) |
| καρδιά | kardhyá | glide after δ |
| Ευρώπη | Evrópi | ευ before ρ = ev |
| αυγό | avghó | αυ before γ = av |
| κόσμος | kózmos | σ before μ = z |
| λογαριασμός | logharyazmós | glide after ρ; σμ = zm |
| θάλασσα | thálasa | σσ said once |
| Ελλάδα | Eládha | λλ once; δ = dh |
| τσάι | tsái | ά breaks αι; τσ = ts |
| ρολόι | rolói | ό breaks οι |
| Μαΐου | Maíou | ΐ breaks αι |
| προϋπόθεση | proïpóthesi | ϋ breaks ου |
| έλεγχος | élenkhos | γχ = nkh |
| φεγγάρι | fengári | γγ = ng |
| ντομάτα | domáta | ντ at the start = d |
| πέντε | pénde | ντ between vowels = nd |
| πάρκινγκ | párking | γκ after ν and at the end = g |
| χιόνι | hyóni | χ + glide = hy |
| δεξιά | dheksyá | ξ = ks; glide |
| σβήνω | zvíno | σ before β = z |
| ψωμί | psomí | ψ in full |
| ξέρω | kséro | ξ in full at the start |
| γάλα | ghála | γ before a = gh |
| έχει | éhi | χ before ει = h |
| χαίρω | héro | χ before αι (an e sound) = h |
| το όνομά μου | to ónomá mou | two accents before μου |
| κύριος | kírios | lexicon: hiatus, no glide |
| αύριο | ávrio | lexicon: hiatus |
| πιάτο | pyáto | glide after π |
| Θεσσαλονίκη | Thesaloníki | σσ once |
| εννιά | enyá | νν once, then glide: the soft ν |

### 2.5 Edge cases a rule engine must handle

1. **Glide or full i is a word's own business.** Popular words glide (μια, δυο, πιάτο, καρδιά, παιδιά, ελιά, χωριό, βοήθεια voíthya). Learned and foreign words often do not (αύριο, τριάντα, κύριος, στάδιο, αεροδρόμιο, γυμναστήριο, ενέργεια, βίντεο). Some that look learned do glide: πιάνο pyáno, ραδιόφωνο radhyófono and Βιέννη Vyéni were checked in Wiktionary. The engine glides by default and reads an override list (2.6). Build the list by comparing the engine's output with the el.wiktionary {{ΔΦΑ}} line, as Vlot does with Wiktionary data.
2. **A pair is not a pair** when the tonos is on its first letter (τσάι, ρολόι, κέικ, άυλος) or the diaeresis on its second (κοροϊδεύω, αϋπνία).
3. **Capitals carry no stress.** ΑΘΗΝΑ must be looked up by its bare lower-case key (αθηνα → Αθήνα). Where the key is ambiguous (ΠΟΤΕ: πότε or ποτέ; ΑΛΛΑ: άλλα or αλλά), show no stress. In capitals, a diaeresis that only replaces a tonos (ΤΣΑΪ, ΡΟΛΟΪ, ΚΑΪΡΟ) must map back to τσάι, ρολόι, Κάιρο, not to a stressless ï.
4. **Two accents on one word** before an enclitic (το όνομά μου, το τηλέφωνό σου). The first is the main stress.
5. **One-syllable words with a tonos**: only ή, πού, πώς (and rare emphatic forms). Words made one syllable by a glide carry none (μια, δυο, πια, πιο, γεια, ποιος).
6. **γγ is ng, except** συγγνώμη (siɣnómi in speech; Wiktionary gives siŋɣnómi as careful and siɣnómi as more common) and learned συγγ- words before a consonant, which say ngh (συγγραφέας singhraféas).
7. **μπ ντ γκ in loanwords** can keep English values: ίντερνετ is ínternet (Wiktionary gives both ínternet and í(n)dernet), βίντεο is vídeo. Override them. In native words accept mb/b, nd/d, ng/g everywhere in typed answers.
8. **αυ ευ before β or φ** let the next letter melt (Εύβοια Évia, ευφυής efiís). Before μπ ντ γκ they are v.
9. **Across word boundaries** speech voices and joins (τον πατέρα is tom batéra, δεν καταλαβαίνω often dheng gatalavéno, τις μέρες often tiz méres). The sound line is written word by word and ignores this. Audio may show it, so never mark it wrong.
10. **Final σ before a voiced word** (see 9) is not changed.
11. **Word-initial ι + vowel** is not a glide (ιατρός iatrós, Ιούνιος).
12. **ου before a vowel** is written ou and said like w (τουαλέτα toualéta, ουίσκι ouíski).
13. **Elision**: σ' αγαπώ, απ' το, θα 'ρθω keep the apostrophe, and the clipped word has no stress of its own.
14. **Unicode**: accept ά as U+03AC, as α + U+0301, and as the polytonic oxia U+1F71 (NFC folds it to U+03AC). The Greek question mark U+037E becomes ';' under NFC, and the ano teleia U+0387 becomes U+00B7. Lower-casing a final Σ must give ς: JavaScript's toLowerCase does this by context, but a character-by-character map does not. Typed answers should ignore the tonos and the diaeresis, as Svobodno ignores stress.
15. **Abbreviations and numerals** (κ.λπ., π.χ., 3ος) are not words. The engine must leave digits and dotted abbreviations alone.
16. **ηυ** is rare (old and learned spellings) but follows αυ/ευ. **υι** is rare (υιοθεσία) and says i.

### 2.6 Override list (checked)

| Word | Sound line | Source |
|---|---|---|
| συγγνώμη | sighnómi | el.wiktionary: siŋˈɣnomi, more often siˈɣnomi |
| αύριο | ávrio | el.wiktionary ˈa.vɾi.o |
| τριάντα | triánda | en.wiktionary tɾiˈan.da |
| κύριος | kírios | el.wiktionary ˈci.ɾi.os |
| στάδιο | stádhio | el.wiktionary ˈsta.ði.o |
| αεροδρόμιο | aerodhrómio | el.wiktionary a.e.ɾoˈðɾo.mi.o |
| ενέργεια | enéryia | el.wiktionary eˈneɾ.ʝi.a |
| βίντεο | vídeo | el.wiktionary ˈvi.de.o |
| ίντερνετ | ínternet | el.wiktionary ˈin.teɾ.net |
| Καλιφόρνια | Kalifórnia | en.wiktionary kaliˈfoɾnia |
| γυμναστήριο, κτίριο, μυστήριο | yimnastírio, ktírio, mistírio | learned -ήριο/-ιο nouns: hiatus |
| βιολογία | violoyía | learned compound |
| Εύβοια, ευφυής | Évia, efiís | merging and hiatus |
| συγγραφέας | singhraféas | learned συγγ- |

Checked and **not** overrides (the default glide is right): πιάνο ˈpça.no, ραδιόφωνο ɾaˈðʝo.fo.no, Βιέννη ˈvje.ni.

### 2.7 The reference script

The sound lines in this file came from a short script built on the rules of 2.3 (about 120 lines: unit cutting, then one pass with a look at the previous and next unit). The lesson of each word is computed the same way: the highest lesson of its letters; lesson 5 if it has a vowel pair or a glide; 6 for αυ/ευ, a diaeresis or a tonos-split pair; 7 for μπ ντ γκ γγ γχ τσ τζ. The app's `GR.translit` and `GR.lesson` (in a `js/gr-text.js`, as ru-text.js) should do the same, and a test should check every word in data against its expected line.

---

## 3. Sign words

Words an English speaker can work out once the letters are read: loans, internationalisms, places, food and shop words, and brand-free signs. Every spelling and stress was checked against the el_GR dictionary list. "Readable after" is the lesson after which every letter and rule in the word has been taught (computed, then checked).

Left out on purpose: words a learner cannot work out from the sound, however common on signs: φαρμακείο, ξενοδοχείο, εστιατόριο, λεωφορείο, περίπτερο, εισιτήρια. They belong to the lesson 8 sign list and to the word games, with their meaning taught.

Counts by lesson: after 1: 3; after 2: 18; after 3: 80; after 4: 33; after 5: 46; after 6: 9; after 7: 47. Total 236. Lesson 1 has few, so the Read game's first rounds use the lesson 1 words of 1.3 as well.

| Greek | Said | English | Readable after |
|---|---|---|---|
| κακάο | kakáo | cocoa | 1 |
| κόμμα | kóma | comma; political party | 1 |
| τομάτα | tomáta | tomato (also spelt ντομάτα) | 1 |
| Αμερική | Amerikí | America | 2 |
| βέτο | véto | veto | 2 |
| βιτρίνα | vitrína | shop window | 2 |
| βότκα | vótka | vodka | 2 |
| κάμερα | kámera | camera | 2 |
| καράτε | karáte | karate | 2 |
| καρότο | karóto | carrot | 2 |
| Κίνα | Kína | China | 2 |
| κρέμα | kréma | cream (for skin) | 2 |
| Κρήτη | Kríti | Crete | 2 |
| Κροατία | Kroatía | Croatia | 2 |
| μετρό | metró | metro, underground | 2 |
| μηχανή | mikhaní | machine; motorbike | 2 |
| μίνι μάρκετ | míni márket | minimarket, corner shop | 2 |
| Νέα Υόρκη | Néa Iórki | New York | 2 |
| ταβέρνα | tavérna | taverna | 2 |
| τραμ | tram | tram | 2 |
| τρένο | tréno | train | 2 |
| αεροπλάνο | aeropláno | aeroplane | 3 |
| Αθήνα | Athína | Athens | 3 |
| αθλητής | athlitís | athlete | 3 |
| ακαδημία | akadhimía | academy | 3 |
| Ακρόπολη | Akrópoli | Acropolis | 3 |
| Αλβανία | Alvanía | Albania | 3 |
| ανάλυση | análisi | analysis | 3 |
| αρχιτέκτονας | arhitéktonas | architect | 3 |
| ασανσέρ | asansér | lift, elevator | 3 |
| Ασία | Asía | Asia | 3 |
| Βερολίνο | Verolíno | Berlin | 3 |
| Γερμανία | Yermanía | Germany | 3 |
| γορίλας | ghorílas | gorilla | 3 |
| γύρος | yíros | gyros | 3 |
| Δανία | Dhanía | Denmark | 3 |
| δημοκρατία | dhimokratía | democracy | 3 |
| δράμα | dhráma | drama | 3 |
| ελικόπτερο | elikóptero | helicopter | 3 |
| Ελλάδα | Eládha | Greece | 3 |
| εσπρέσο | espréso | espresso | 3 |
| θέατρο | théatro | theatre | 3 |
| θέμα | théma | theme, topic | 3 |
| Θεσσαλονίκη | Thesaloníki | Thessaloniki | 3 |
| ιδέα | idhéa | idea | 3 |
| Ινδία | Indhía | India | 3 |
| ιπποπόταμος | ipopótamos | hippopotamus | 3 |
| Ιρλανδία | Irlandhía | Ireland | 3 |
| Ισλανδία | Izlandhía | Iceland | 3 |
| Ισπανία | Ispanía | Spain | 3 |
| ιστορία | istoría | history; story | 3 |
| Ιταλία | Italía | Italy | 3 |
| καμήλα | kamíla | camel | 3 |
| Καναδάς | Kanadhás | Canada | 3 |
| καραμέλα | karaméla | sweet, caramel | 3 |
| κιθάρα | kithára | guitar | 3 |
| κλινική | klinikí | clinic | 3 |
| κρίση | krísi | crisis | 3 |
| Κύπρος | Kípros | Cyprus | 3 |
| λεμόνι | lemóni | lemon | 3 |
| λεμονάδα | lemonádha | lemonade | 3 |
| Λισαβόνα | Lisavóna | Lisbon | 3 |
| Λονδίνο | Londhíno | London | 3 |
| Μαδρίτη | Madhríti | Madrid | 3 |
| μαθηματικά | mathimatiká | mathematics | 3 |
| μέθοδος | méthodhos | method | 3 |
| Μόσχα | Móskha | Moscow | 3 |
| μοτοσικλέτα | motosikléta | motorcycle | 3 |
| Μύκονος | Míkonos | Mykonos | 3 |
| Νορβηγία | Norviyía | Norway | 3 |
| όπερα | ópera | opera | 3 |
| Ολλανδία | Olandhía | Holland, the Netherlands | 3 |
| ομελέτα | omeléta | omelette | 3 |
| ορχήστρα | orhístra | orchestra | 3 |
| πάνθηρας | pánthiras | panther | 3 |
| Παρίσι | Parísi | Paris | 3 |
| πατάτα | patáta | potato | 3 |
| πίτα | píta | pitta, pie | 3 |
| πιλότος | pilótos | pilot | 3 |
| πιπέρι | pipéri | pepper | 3 |
| πλανήτης | planítis | planet | 3 |
| πολιτική | politikí | politics | 3 |
| Πορτογαλία | Portoghalía | Portugal | 3 |
| πρόβλημα | próvlima | problem | 3 |
| πρόγραμμα | próghrama | programme, timetable | 3 |
| Ρόδος | Ródhos | Rhodes | 3 |
| σαλάτα | saláta | salad | 3 |
| σαλόνι | salóni | living room | 3 |
| Σερβία | Servía | Serbia | 3 |
| σινεμά | sinemá | cinema | 3 |
| σκι | ski | skiing | 3 |
| σοκολάτα | sokoláta | chocolate | 3 |
| σορτς | sorts | shorts | 3 |
| Σπάρτη | Spárti | Sparta | 3 |
| σύστημα | sístima | system | 3 |
| ταραμοσαλάτα | taramosaláta | taramasalata | 3 |
| τένις | ténis | tennis | 3 |
| τεχνολογία | tekhnoloyía | technology | 3 |
| τηλεόραση | tileórasi | television | 3 |
| τίγρη | tíghri | tiger | 3 |
| τοστ | tost | toasted sandwich | 3 |
| Αφρική | Afrikí | Africa | 4 |
| βίζα | víza | visa | 4 |
| Βραζιλία | Vrazilía | Brazil | 4 |
| γαλαξίας | ghalaksías | galaxy | 4 |
| γεωγραφία | yeoghrafía | geography | 4 |
| δελφίνι | dhelfíni | dolphin | 4 |
| έξοδος | éksodhos | exit | 4 |
| ζέβρα | zévra | zebra | 4 |
| Ιαπωνία | Iaponía | Japan | 4 |
| καφές | kafés | coffee | 4 |
| κινηματογράφος | kinimatoghráfos | cinema | 4 |
| κωμωδία | komodhía | comedy | 4 |
| μασάζ | masáz | massage | 4 |
| Μεξικό | Meksikó | Mexico | 4 |
| μικρόφωνο | mikrófono | microphone | 4 |
| Παρθενώνας | Parthenónas | Parthenon | 4 |
| Πολωνία | Polonía | Poland | 4 |
| Ρώμη | Rómi | Rome | 4 |
| Ρωσία | Rosía | Russia | 4 |
| σεφ | sef | chef | 4 |
| Σκωτία | Skotía | Scotland | 4 |
| ταξί | taksí | taxi | 4 |
| τηλέφωνο | tiléfono | telephone | 4 |
| τραγωδία | traghodhía | tragedy | 4 |
| φέτα | féta | feta (cheese) | 4 |
| φιλέτο | filéto | fillet | 4 |
| φιλοσοφία | filosofía | philosophy | 4 |
| Φινλανδία | Finlandhía | Finland | 4 |
| φραπέ | frapé | frappé, iced coffee | 4 |
| φυσική | fisikí | physics | 4 |
| φωτογράφος | fotoghráfos | photographer | 4 |
| φωτογραφία | fotoghrafía | photograph | 4 |
| ψυχολογία | psikholoyía | psychology | 4 |
| αεροδρόμιο | aerodhrómio | airport | 5 |
| Αίγυπτος | Éyiptos | Egypt | 5 |
| βανίλια | vanílya | vanilla | 5 |
| Βιέννη | Vyéni | Vienna | 5 |
| βιολογία | violoyía | biology | 5 |
| Βουλγαρία | Voulgharía | Bulgaria | 5 |
| γιαούρτι | yaoúrti | yoghurt | 5 |
| γυμναστήριο | yimnastírio | gym | 5 |
| Δουβλίνο | Dhouvlíno | Dublin | 5 |
| ενέργεια | enéryia | energy | 5 |
| Καλιφόρνια | Kalifórnia | California | 5 |
| καφετέρια | kafetérya | café, coffee bar | 5 |
| κουζίνα | kouzína | kitchen | 5 |
| κροκόδειλος | krokódhilos | crocodile | 5 |
| μαγιονέζα | mayonéza | mayonnaise | 5 |
| μακαρόνια | makarónya | macaroni, pasta | 5 |
| μακιγιάζ | makiyáz | make-up | 5 |
| μαραθώνιος | marathónyos | marathon (the race) | 5 |
| μενού | menoú | menu | 5 |
| μουσακάς | mousakás | moussaka | 5 |
| μουσείο | mousío | museum | 5 |
| μουσική | mousikí | music | 5 |
| μουστάρδα | moustárdha | mustard | 5 |
| οικονομία | ikonomía | economy | 5 |
| ούζο | oúzo | ouzo | 5 |
| ουίσκι | ouíski | whisky | 5 |
| Ουκρανία | Oukranía | Ukraine | 5 |
| πιάνο | pyáno | piano | 5 |
| πούλμαν | poúlman | coach | 5 |
| πουλόβερ | poulóver | pullover, jumper | 5 |
| ραδιόφωνο | radhyófono | radio | 5 |
| ρεσεψιόν | resepsyón | reception desk | 5 |
| Ρουμανία | Roumanía | Romania | 5 |
| σάουνα | sáouna | sauna | 5 |
| σανδάλια | sandhálya | sandals | 5 |
| σκούτερ | skoúter | scooter | 5 |
| σούπα | soúpa | soup | 5 |
| σουβλάκι | souvláki | souvlaki | 5 |
| Σουηδία | Souidhía | Sweden | 5 |
| σουπερμάρκετ | soupermárket | supermarket | 5 |
| στάδιο | stádhio | stadium | 5 |
| τούνελ | toúnel | tunnel | 5 |
| τουαλέτα | toualéta | toilet | 5 |
| τουρίστας | tourístas | tourist | 5 |
| χαλούμι | khaloúmi | halloumi | 5 |
| χημεία | himía | chemistry | 5 |
| Αυστραλία | Afstralía | Australia | 6 |
| Αυστρία | Afstría | Austria | 6 |
| βόλεϊ | vóleï | volleyball | 6 |
| δεινόσαυρος | dhinósavros | dinosaur | 6 |
| ευρώ | evró | euro | 6 |
| Ευρώπη | Evrópi | Europe | 6 |
| κέικ | kéik | cake | 6 |
| Ταϊλάνδη | Taïlándhi | Thailand | 6 |
| τρόλεϊ | tróleï | trolleybus | 6 |
| Αγγλία | Anglía | England | 7 |
| Αργεντινή | Aryendiní | Argentina | 7 |
| βαλίτσα | valítsa | suitcase | 7 |
| βίντεο | vídeo | video | 7 |
| γκαλερί | galerí | art gallery | 7 |
| γκαράζ | garáz | garage | 7 |
| γκολ | gol | goal | 7 |
| γκολφ | golf | golf | 7 |
| ελέφαντας | eléfandas | elephant | 7 |
| ίντερνετ | ínternet | internet | 7 |
| κάμπινγκ | kámbing | campsite | 7 |
| καγκουρό | kangouró | kangaroo | 7 |
| καπουτσίνο | kapoutsíno | cappuccino | 7 |
| κέτσαπ | kétsap | ketchup | 7 |
| λάμπα | lámba | lamp, light bulb | 7 |
| μπάνιο | bányo | bathroom; a swim | 7 |
| μπάσκετ | básket | basketball | 7 |
| μπακλαβάς | baklavás | baklava | 7 |
| μπαλέτο | baléto | ballet | 7 |
| μπαλκόνι | balkóni | balcony | 7 |
| μπανάνα | banána | banana | 7 |
| μπαρ | bar | bar | 7 |
| μπαταρία | bataría | battery | 7 |
| μπικίνι | bikíni | bikini | 7 |
| μπισκότο | biskóto | biscuit | 7 |
| μπότες | bótes | boots | 7 |
| μπουτίκ | boutík | boutique | 7 |
| μπύρα | bíra | beer | 7 |
| ντομάτα | domáta | tomato | 7 |
| ντους | dous | shower | 7 |
| Ολυμπία | Olimbía | Olympia | 7 |
| ομπρέλα | ombréla | umbrella | 7 |
| πάρκινγκ | párking | car park | 7 |
| πίτσα | pítsa | pizza | 7 |
| πιγκουίνος | pingouínos | penguin | 7 |
| πιτζάμες | pidzámes | pyjamas | 7 |
| πιτσαρία | pitsaría | pizzeria | 7 |
| ρετσίνα | retsína | retsina | 7 |
| σάντουιτς | sándouits | sandwich | 7 |
| σαμπουάν | sambouán | shampoo | 7 |
| Σαντορίνη | Sandoríni | Santorini | 7 |
| σπαγγέτι | spangéti | spaghetti | 7 |
| τζατζίκι | dzadzíki | tzatziki | 7 |
| τζιν | dzin | gin; jeans | 7 |
| τζιπ | dzip | jeep | 7 |
| τσάι | tsái | tea | 7 |
| χάμπουργκερ | khámbourger | hamburger | 7 |

---

## 4. Look-alikes

### 4.1 Letters (for SETS and LOOK)

| Set | Why they are confused |
|---|---|
| ν υ | ν is pointed at the bottom, υ is round. ν looks like an English v. |
| ν γ | Both are v shaped by hand; γ goes below the line. |
| ρ p (Latin) | Greek ρ is r. |
| η n (Latin), η ν | η has a tail below the line on its right leg. |
| ε ξ ζ | ε has two bowls; ξ has the same plus a cap on top and a tail below; ζ has no bowls, one stroke and a tail. |
| ζ ς | Both end in a tail below the line; ς has no top stroke and only comes at the end of a word. |
| σ ς | The same letter: σ inside a word, ς at the end. |
| ο σ ω | σ is an ο with a flag on the right; ω is two ο side by side, open at the top. |
| φ ψ | Both have a long stem through a body: φ through a ring, ψ through a cup. |
| χ x (Latin), χ κ | χ is kh or h, crossing below the line. |
| μ u (Latin) | μ has a tail at the left that goes below the line. |
| β B, β ϐ | β says v; its stem goes below the line. |
| θ 0 (zero), θ ο | θ is tall, with a bar. |
| Υ Y, Η H, Ρ P, Χ X, Β B, Ν N | Capitals that are Latin in shape only. |
| Λ Δ Α | Capitals: Λ has no bar, Δ has a floor, Α has a bar. |
| Γ Π Τ | Capitals: Γ has one leg, Π two, Τ is centred. |
| Ε Σ Ξ | Capitals: three bars with a spine, a zigzag, three bars with no spine. |
| ι ϊ ί ΐ | Plain, split from the vowel before, stressed, both. |

**Never offered against each other** (same sound, as CLASH in Svobodno): ι η υ ει οι as sounds (they are told apart only by spelling, in word rounds); ο ω; ε αι.

**Sounds the Spell game must not mark wrong as letters**: the i, e and o spellings. Spell asks for the spelling only with the word's meaning shown.

### 4.2 Pairs of words that differ by one mark or one letter (TWINS)

**By the tonos alone** (stress changes the word):

| Word | English | Word | English |
|---|---|---|---|
| πότε | when? | ποτέ | never |
| πού | where? | που | that, which |
| πώς | how? | πως | that (as in "he said that") |
| ή | or | η | the (feminine) |
| γέρος | old man | γερός | sturdy, strong |
| νόμος | law | νομός | prefecture |
| θόλος | dome | θολός | cloudy, murky |
| άλλα | other things | αλλά | but |
| μόνο | only | μονό | single; odd (number) |
| κάλος | corn (on the foot) | καλός | good |
| όρος | term, condition | ορός | serum; drip |
| ώμος | shoulder | ωμός | raw |
| πάρα | very (πάρα πολύ) | παρά | but; to (the hour) |

**Same sound, different spelling** (the i, e, o spellings; for reading and Spell with meaning):

| Word | English | Word | English |
|---|---|---|---|
| λίρα | pound (money) | λύρα | lyre |
| κλείνω | I close | κλίνω | I lean; I decline (grammar) |
| τείχος | city wall | τοίχος | wall (of a room) |
| αυτή | she, this one (f.) | αυτοί | they (m.) |
| πολύ | very, much | πολλοί | many (m.) |
| η | the (f. one) | οι | the (m. or f. several) |
| χέρι | hand | χαίρει | he or she is glad |
| φύλο | sex, gender | φύλλο | leaf; sheet |
| κόμμα | comma; party | κώμα | coma |

**By one letter of a different sound:**

| Word | English | Word | English |
|---|---|---|---|
| χώρος | space, room | χορός | dance |
| ένα | one | Εύα | Eva (a name) |

**Reading items for the diaeresis and split pairs** (Read, not Twins): κοροϊδεύω, Μαΐου, προϋπόθεση, αϋπνία, λαϊκός (popular, folk), αϊτός (eagle), καΐκι (caique, a fishing boat), τσάι, ρολόι, Κάιρο, κέικ, τρόλεϊ, βόλεϊ, κομπολόι.

**Pair traps for reading rounds**: ου against υ (σούπα against σύστημα), αυ against αι (αυτό against αίμα), ευ against ει (Ευρώπη against είναι), οι against ου (οικογένεια against ουίσκι).

---

## 5. The Greek keyboard

The standard Greek layout puts the Greek letters on the QWERTY keys of the same sound where it can. It is the same on Windows (KBDHE, "Greek"), macOS ("Greek") and on the phones' Greek keyboards, for the letters.

```
Row 1:  ;:  ς   ε   ρ   τ   υ   θ   ι   ο   π   [   ]
 (key)  Q   W   E   R   T   Y   U   I   O   P   [   ]

Row 2:  α   σ   δ   φ   γ   η   ξ   κ   λ   ΄¨   '
 (key)  A   S   D   F   G   H   J   K   L   ;    '

Row 3:  ζ   χ   ψ   ω   β   ν   μ   ,   .   /
 (key)  Z   X   C   V   B   N   M   ,   .   /
```

Shift gives the capitals. The number row is as on a US keyboard.

From the Windows KLC file (kbdlayout.info/kbdhe):
- **Q** types ; (the Greek question mark) and Shift+Q types :. There is no letter on Q, and no Greek letter for English q or w.
- **W** types ς (final sigma). Shift+W is a dead key for the diaeresis with the tonos (΅), giving ΐ and ΰ.
- **The ; key** (right of L) is the dead key for the tonos (΄): press it, then a vowel, to get ά έ ή ί ό ύ ώ (and Ά Έ Ή Ί Ό Ύ Ώ with Shift on the vowel). Shift+; is the dead key for the diaeresis (¨): then ι or υ gives ϊ ϋ.
- AltGr+E types €.
- The ano teleia (·) has no key on the standard layout. The app need never ask for it.

**Phones**: iPhone and Android (Gboard) Greek keyboards have the same letter positions, with ; and ς on the top row. The accent key's place and the long-press options differ by phone and version, so the drawn keyboard should show the tonos key as on Windows and say "on a phone, use the accent key or hold the vowel". Per the phone-typing ruling, the Keyboard game types into a plain box with the phone's own keyboard, and the drawn keyboard only shows where keys are. Check the phone layouts on a device before drawing them.

**For the Keyboard game**: draw the three letter rows above, with the ;/΄ key marked as the accent key. The "find the letter" round should include ς (on W) and the accent key. Typed answers are NFC-normalised, and are accepted with or without the tonos.

---

## 6. Handwriting

### 6.1 The font

**Playpen Sans** by TypeTogether, with Greek by Kostas Bartsokas.
- URL: https://fonts.google.com/specimen/Playpen+Sans. Source: https://github.com/TypeTogether/Playpen-Sans (Google Fonts copy: https://github.com/google/fonts/tree/main/ofl/playpensans).
- Licence: SIL Open Font License 1.1 ("Copyright 2023 The Playpen Sans Project Authors"). The copyright line names **no Reserved Font Name**, so a subset may keep its name. Svobodno renamed Marck Script only because that name is reserved.
- It is a handwriting family made for teaching reading and writing, with careful, natural school-style letters. It is variable (weight 100 to 800).
- Coverage checked with fontTools: all 24 letters in both cases, ς, every vowel with the tonos, ϊ ϋ ΐ ΰ Ϊ Ϋ, ; and ·, and the spacing tonos and dialytika.
- Subset tried: instance at weight 400, then keep U+0020, ;, ¨, ·, U+0384 to U+03CE (the Greek block without Coptic). The result was a 9.8 KB woff2. Commands:
  `python -m fontTools.varLib.instancer PlaypenSans[wght].ttf wght=400 -o pp400.ttf`
  `pyftsubset pp400.ttf --unicodes="U+0020,U+003B,U+00A8,U+00B7,U+0384-0386,U+0388-038A,U+038C,U+038E-03A1,U+03A3-03CE" --flavor=woff2 --output-file=hand.woff2`
  Put it in the app's fonts/ as hand.woff2 with OFL.txt beside it, and precache it.

Second choice: **Mynerve** by Carolina Short (OFL 1.1, Greek and Latin; https://fonts.google.com/specimen/Mynerve). It looks more like a quick adult hand, which is truer to life but less clear for a beginner. It covers the same characters, and its subset is 12.3 KB.

Greeks write lower case print-style letters, often joined loosely. There is no separate cursive alphabet as in Russian, so one handwriting font is enough and no "italic shapes" lesson is needed.

### 6.2 Stroke notes for the letters English speakers get wrong

These are for the Write game's numbered strokes and hints. They follow the usual Greek school forms. Check them against a Greek first-year copybook (Α΄ Δημοτικού, "Γλώσσα" writing pages) before drawing the stroke data.

| Letter | How Greek children write it | The usual English-speaker mistake |
|---|---|---|
| β | One stroke from below: start at the bottom of the tail, well below the line, go straight up to the top of a tall letter, round the top bowl, back in to the stem at the middle, round the lower bowl, and finish at the stem on the line. | Drawing a capital B shape that sits on the line, or starting at the top. The tail below the line is what makes it β. |
| ζ | One stroke: a short stroke at the top (left to right), then a long diagonal down to the left, along the line to the right, then down below the line in a small hook. No bowls. | Writing a z (no tail) or adding the bowls of ξ. |
| ξ | One stroke: a short cap at the top, then two small bowls bulging to the left, like an ε, then down below the line with a hook. | Leaving out the cap or the tail, so that it reads as ε, or making it ζ. |
| θ | A tall oval (as tall as a capital), started at the top and drawn anticlockwise, then the bar across the middle, left to right. Many adults write it in one stroke, starting at the bar. | Writing it the height of an ο, or as a zero with a slash. |
| ρ | One stroke from below: start at the bottom of the tail, go up to the top of the bowl, and round clockwise to close the bowl. | Writing an English p: stem from the top down, then the bowl. Show the tail starting at the bottom. |
| μ | Start at the top of the left leg, go straight down well below the line, come back up the same line, then draw a u shape and finish with a short stroke down at the right, sometimes with a flick. | Writing u, or a u with a short tail at the right. The long tail is on the left. |
| ν | Start at the top left with a small hook, down to a sharp point on the line, then straight up to the right. Pointed at the bottom. | Rounding it into υ, which is round at the bottom (υ is "u shaped", ν is "v shaped"). |
| also η | Like an n whose right leg runs below the line. | Stopping the right leg on the line, so it reads n. |
| also ε | One stroke: a small c on top and a bigger c below, like a backwards 3, started at the top. | Writing the Latin e. |
| also σ ς | σ: a circle with a short flag to the right at the top. ς: a c with a tail below the line. | Using σ at the end of a word. |

---

## 7. Sounds an English speaker gets wrong

| Sound | The problem | The tip |
|---|---|---|
| γ (gh) | English has no gh. Learners say g. | Say g, but don't let the back of the tongue touch the roof of the mouth: let air rasp through. Before e and i it is simply y (γεια ya). |
| χ (kh, h) | Learners say k, or a weak h before a, o and u. | Before a, o, u it is the ch of loch, or Bach: a rasp at the back. Before e and i it is the h of huge, with the middle of the tongue near the roof. |
| δ and θ | Learners say d for δ (it looks like no th), and mix the two. | δ is the voiced th of "this, then"; θ is the voiceless th of "thin". Hold a hand to the throat: δ buzzes, θ does not. |
| ρ | The English r is never right. | A single quick tap of the tongue tip behind the top teeth, as in Scottish r or the tt of American "better". Rolled when doubled or for emphasis is fine. |
| π τ κ | English puts a puff of air after p, t and k at the start of a word. Greek never does, so English "pa" sounds like "pha". | Say them as in "spin, stop, skin". Hold a paper to the lips: it should not move. τ is said with the tongue on the back of the teeth. |
| no long vowels | Learners make η and ω long, as in "ee" and "oh". | Every vowel is short. η ι υ ει οι are all one short i. ω and ο are the same short o. The stressed vowel is a little louder and a little longer; that is all. |
| no reduced vowels | English turns unstressed vowels into a schwa ("uh"). Learners say καλημέρα as "kuh-li-meh-ruh". | Every vowel keeps its full sound wherever it is: ka li mé ra. The a at the end is a full a. |
| stress | English speakers move stress to where English would put it (Athena with stress on the e, as in English). | Follow the tonos. Αθήνα is athína, ο Παρθενώνας is parthenónas. Stress can change the word (πότε, ποτέ). |
| ε | Learners say ee for ε (as English e in "be"). | Always the e of "met". |
| ο | Learners say "oh" with a glide. | A pure, short o, rounder than in "lot", with no glide to u. |
| ου, ει, οι, αι, ευ | Learners read the letters the English way: ou as in "out", ei as in "eight", oi as in "oil", ai as in "aisle", eu as in "Europe" (you). | ou is oo, ei and oi are i, ai is e, ευ is ev or ef. |
| λ | English uses a dark l at the end of a syllable (full). | Greek λ is always the clear l of "leaf". Before a gliding i it goes soft, like the lli of "million" (ελιά elyá). |
| ν before a glide | | Soft, like the ny of "canyon" (εννιά enyá). |
| ψ ξ at the start | English drops the p of "psychology" and says z for x. | ψωμί is psomí and ξέρω is kséro: both letters said. |
| σ | Learners say sh, or z between vowels as in "rose". | σ is always s, except before a voiced consonant (κόσμος kózmos). |
| ζ | | Always z, never dz or ts. |
| τζ τσ | | dz and ts, one sound each. |

---

## 8. Phrase packs (Speak strand)

Ten packs of 7 or 8 phrases, 73 phrases in all. Each pack has a dialogue of 4 to 6 lines that uses them, as Svobodno's RU_SPEAK `{n, title:{en,el}, phrases:[ids], dialogue:[{who, id}]}`. The sound lines come from section 2. They are the main line until the letters exit test is passed (the script fade of docs/russian-plan.md).

**Register.** Greek has a familiar "you" (εσύ, the verb in -εις: τι κάνεις;) and a polite or plural one (εσείς, the verb in -ετε: τι κάνετε;). Use εσύ with friends, family, children and people your own age in casual places; Greeks move to it quickly. Use εσείς with strangers, older people, officials, and staff in shops and restaurants, at least at first, and always when talking to more than one person. "Either" in the table means the phrase is the same in both. γεια σου / γεια σας and the "and you?" pair are the first place a learner meets this, in packs 1, 4 and 5.

**Numbers.** Packs 7 and 8 teach the spoken forms εφτά, οχτώ, εννιά. News, signs and formal speech also use επτά, οκτώ, εννέα: show these as "also seen". δύο is said dhío; δυο (dhyo) is the quick spoken form, equally right. ένα is the counting form; before a noun it changes with gender (ένας, μία/μια, ένα), which pack 9 meets in έναν καφέ and μια μπύρα.

### Pack 1: Hello and goodbye

| Greek | Said | English | Register |
|---|---|---|---|
| Γεια σου. | Ya sou. | Hi. Bye. | εσύ |
| Γεια σας. | Ya sas. | Hello. Goodbye. | εσείς |
| Καλημέρα. | Kaliméra. | Good morning. | either |
| Καλησπέρα. | Kalispéra. | Good evening. | either |
| Καληνύχτα. | Kaliníkhta. | Good night. | either |
| Χαίρετε. | Hérete. | Hello. Goodbye. | εσείς |
| Τα λέμε. | Ta léme. | See you. | casual, friends |
| Αντίο. | Andío. | Goodbye. | either |

Dialogue:

| Who | Greek | Said | English |
|---|---|---|---|
| Eleni | Γεια σου, Νίκο! Καλησπέρα. | Ya sou, Níko! Kalispéra. | Hi, Nikos! Good evening. |
| Nikos | Γεια σου, Ελένη! | Ya sou, Eléni! | Hi, Eleni! |
| Eleni | Καληνύχτα, Νίκο. Τα λέμε! | Kaliníkhta, Níko. Ta léme! | Good night, Nikos. See you! |
| Nikos | Καληνύχτα. Αντίο! | Kaliníkhta. Andío! | Good night. Bye! |

### Pack 2: Please, thank you, sorry

| Greek | Said | English | Register |
|---|---|---|---|
| Παρακαλώ. | Parakaló. | Please. You're welcome. | either |
| Ευχαριστώ. | Efkharistó. | Thank you. | either |
| Ευχαριστώ πολύ. | Efkharistó polí. | Thank you very much. | either |
| Τίποτα. | Típota. | Not at all. | either |
| Συγγνώμη. | Sighnómi. | Sorry. Excuse me. | either |
| Με συγχωρείτε. | Me sinkhoríte. | Excuse me. I beg your pardon. | εσείς |
| Δεν πειράζει. | Dhen pirázi. | It doesn't matter. Never mind. | either |

Dialogue:

| Who | Greek | Said | English |
|---|---|---|---|
| Anna | Με συγχωρείτε. | Me sinkhoríte. | Excuse me. |
| Man | Παρακαλώ. | Parakaló. | Go ahead. |
| Anna | Ευχαριστώ πολύ. | Efkharistó polí. | Thank you very much. |
| Man | Τίποτα. | Típota. | Not at all. |
| Anna | Συγγνώμη! | Sighnómi! | Sorry! |
| Man | Δεν πειράζει. | Dhen pirázi. | Never mind. |

### Pack 3: Yes and no

| Greek | Said | English | Register |
|---|---|---|---|
| Ναι. | Ne. | Yes. | either |
| Όχι. | Óhi. | No. | either |
| Εντάξει. | Endáksi. | OK. All right. | either |
| Βέβαια. | Vévea. | Of course. | either |
| Ίσως. | Ísos. | Maybe. | either |
| Δεν ξέρω. | Dhen kséro. | I don't know. | either |
| Όχι, ευχαριστώ. | Óhi, efkharistó. | No, thank you. | either |

Dialogue:

| Who | Greek | Said | English |
|---|---|---|---|
| Nikos | Καφέ; | Kafé? | Coffee? |
| Anna | Όχι, ευχαριστώ. | Óhi, efkharistó. | No, thank you. |
| Nikos | Νερό; | Neró? | Water? |
| Anna | Ναι, βέβαια. | Ne, vévea. | Yes, of course. |
| Nikos | Εντάξει. Και ο Γιάννης; | Endáksi. Ke o Yánis? | All right. And Yannis? |
| Anna | Δεν ξέρω. Ίσως. | Dhen kséro. Ísos. | I don't know. Maybe. |

### Pack 4: Who are you

| Greek | Said | English | Register |
|---|---|---|---|
| Με λένε Άννα. | Me léne Ána. | My name is Anna. | either |
| Πώς σε λένε; | Pós se léne? | What's your name? | εσύ |
| Πώς σας λένε; | Pós sas léne? | What's your name? | εσείς |
| Χαίρω πολύ. | Héro polí. | Pleased to meet you. | either |
| Κι εγώ. | Ki eghó. | Me too. | either |
| Από πού είστε; | Apó poú íste? | Where are you from? | εσείς |
| Είμαι από την Αγγλία. | Íme apó tin Anglía. | I'm from England. | either |

Dialogue:

| Who | Greek | Said | English |
|---|---|---|---|
| Anna | Γεια σας. Με λένε Άννα. Πώς σας λένε; | Ya sas. Me léne Ána. Pós sas léne? | Hello. My name is Anna. What's your name? |
| Man | Με λένε Γιώργο. Χαίρω πολύ. | Me léne Yórgho. Héro polí. | My name is Yorgos. Pleased to meet you. |
| Anna | Κι εγώ. | Ki eghó. | Me too. |
| Man | Από πού είστε; | Apó poú íste? | Where are you from? |
| Anna | Είμαι από την Αγγλία. | Íme apó tin Anglía. | I'm from England. |

### Pack 5: How are you

| Greek | Said | English | Register |
|---|---|---|---|
| Τι κάνεις; | Ti kánis? | How are you? | εσύ |
| Τι κάνετε; | Ti kánete? | How are you? | εσείς |
| Καλά, ευχαριστώ. | Kalá, efkharistó. | Fine, thanks. | either |
| Πολύ καλά. | Polí kalá. | Very well. | either |
| Εσύ; | Esí? | And you? | εσύ |
| Εσείς; | Esís? | And you? | εσείς |
| Έτσι κι έτσι. | Étsi ki étsi. | So so. | either |

Dialogue:

| Who | Greek | Said | English |
|---|---|---|---|
| Anna | Γεια σου, Νίκο! Τι κάνεις; | Ya sou, Níko! Ti kánis? | Hi, Nikos! How are you? |
| Nikos | Καλά, ευχαριστώ. Εσύ; | Kalá, efkharistó. Esí? | Fine, thanks. And you? |
| Anna | Έτσι κι έτσι. | Étsi ki étsi. | So so. |
| Anna | Καλημέρα, κυρία Ελένη. Τι κάνετε; | Kaliméra, kiría Eléni. Ti kánete? | Good morning, Mrs Eleni. How are you? |
| Mrs Eleni | Πολύ καλά. Εσείς; | Polí kalá. Esís? | Very well. And you? |
| Anna | Καλά, ευχαριστώ. | Kalá, efkharistó. | Fine, thank you. |

### Pack 6: I don't understand

| Greek | Said | English | Register |
|---|---|---|---|
| Δεν καταλαβαίνω. | Dhen katalavéno. | I don't understand. | either |
| Μιλάτε αγγλικά; | Miláte angliká? | Do you speak English? | εσείς |
| Μιλάω λίγα ελληνικά. | Miláo lígha eliniká. | I speak a little Greek. | either |
| Πιο αργά, παρακαλώ. | Pyo arghá, parakaló. | More slowly, please. | either |
| Μπορείτε να το πείτε ξανά; | Boríte na to píte ksaná? | Can you say it again? | εσείς |
| Τι σημαίνει αυτό; | Ti siméni aftó? | What does this mean? | either |
| Πώς λέγεται αυτό στα ελληνικά; | Pós léyete aftó sta eliniká? | What is this called in Greek? | either |

Dialogue:

| Who | Greek | Said | English |
|---|---|---|---|
| Anna | Συγγνώμη, μιλάτε αγγλικά; | Sighnómi, miláte angliká? | Excuse me, do you speak English? |
| Man | Όχι. Μιλάτε ελληνικά; | Óhi. Miláte eliniká? | No. Do you speak Greek? |
| Anna | Μιλάω λίγα ελληνικά. Πώς λέγεται αυτό στα ελληνικά; | Miláo lígha eliniká. Pós léyete aftó sta eliniká? | I speak a little Greek. What is this called in Greek? |
| Man | Κομπολόι. | Kombolói. | Worry beads (komboloi). |
| Anna | Δεν καταλαβαίνω. Μπορείτε να το πείτε ξανά; Πιο αργά, παρακαλώ. | Dhen katalavéno. Boríte na to píte ksaná? Pyo arghá, parakaló. | I don't understand. Can you say it again? More slowly, please. |
| Man | Κομπολόι. | Kombolói. | Komboloi. (slowly) |

### Pack 7: One to five

| Greek | Said | English | Register |
|---|---|---|---|
| ένα | éna | one | either |
| δύο | dhío | two | either |
| τρία | tría | three | either |
| τέσσερα | tésera | four | either |
| πέντε | pénde | five | either |
| Πόσο κάνει; | Póso káni? | How much is it? | either |
| Ένα λεπτό. | Éna leptó. | Just a moment. | either |

Dialogue:

| Who | Greek | Said | English |
|---|---|---|---|
| Anna | Πόσο κάνει; | Póso káni? | How much is it? |
| Kiosk seller | Τρία ευρώ. | Tría evró. | Three euros. |
| Anna | Εντάξει. Πέντε. | Endáksi. Pénde. | All right. Five. (hands over a five) |
| Kiosk seller | Ένα λεπτό. Ένα, δύο. Ευχαριστώ! | Éna leptó. Éna, dhío. Efkharistó! | Just a moment. One, two. Thank you! |
| Anna | Ευχαριστώ. | Efkharistó. | Thank you. |

### Pack 8: Six to ten

| Greek | Said | English | Register |
|---|---|---|---|
| έξι | éksi | six | either |
| εφτά | eftá | seven | either |
| οχτώ | okhtó | eight | either |
| εννιά | enyá | nine | either |
| δέκα | dhéka | ten | either |
| Πόσα; | Pósa? | How many? | either |
| Τι ώρα είναι; | Ti óra íne? | What time is it? | either |

Dialogue:

| Who | Greek | Said | English |
|---|---|---|---|
| Anna | Κουλούρια, παρακαλώ. | Kouloúrya, parakaló. | Sesame rings, please. |
| Baker | Πόσα; | Pósa? | How many? |
| Anna | Έξι. Όχι, οχτώ. | Éksi. Óhi, okhtó. | Six. No, eight. |
| Baker | Οχτώ. Εντάξει. | Okhtó. Endáksi. | Eight. All right. |
| Anna | Τι ώρα είναι; | Ti óra íne? | What time is it? |
| Baker | Είναι δέκα. | Íne dhéka. | It's ten. |

### Pack 9: At the café

| Greek | Said | English | Register |
|---|---|---|---|
| Θα ήθελα έναν καφέ. | Tha íthela énan kafé. | I'd like a coffee. | either |
| Ένα νερό, παρακαλώ. | Éna neró, parakaló. | A water, please. | either |
| Μια μπύρα. | Mya bíra. | A beer. | either |
| Ένα τσάι. | Éna tsái. | A tea. | either |
| Κάτι άλλο; | Káti álo? | Anything else? | either |
| Τον λογαριασμό, παρακαλώ. | Ton logharyazmó, parakaló. | The bill, please. | either |
| Ορίστε. | Oríste. | Here you are. | either |
| Στην υγειά μας! | Stin iyá mas! | Cheers! | either |

Dialogue:

| Who | Greek | Said | English |
|---|---|---|---|
| Waiter | Παρακαλώ; | Parakaló? | What can I get you? |
| Anna | Θα ήθελα έναν καφέ. Και μια μπύρα. | Tha íthela énan kafé. Ke mya bíra. | I'd like a coffee. And a beer. |
| Waiter | Κάτι άλλο; | Káti álo? | Anything else? |
| Anna | Ένα νερό, παρακαλώ. | Éna neró, parakaló. | A water, please. |
| Waiter | Ορίστε. | Oríste. | Here you are. |
| Anna | Ευχαριστώ. Τον λογαριασμό, παρακαλώ. | Efkharistó. Ton logharyazmó, parakaló. | Thank you. The bill, please. |

### Pack 10: Finding the way

| Greek | Said | English | Register |
|---|---|---|---|
| Πού είναι η τουαλέτα; | Poú íne i toualéta? | Where is the toilet? | either |
| Πού είναι το μετρό; | Poú íne to metró? | Where is the metro? | either |
| Ευθεία. | Efthía. | Straight on. | either |
| Δεξιά. | Dheksyá. | On the right. Right. | either |
| Αριστερά. | Aristerá. | On the left. Left. | either |
| Είναι μακριά; | Íne makryá? | Is it far? | either |
| Είναι κοντά. | Íne kondá. | It's near. | either |
| Ευχαριστώ για τη βοήθεια. | Efkharistó ya ti voíthya. | Thanks for the help. | either |

Dialogue:

| Who | Greek | Said | English |
|---|---|---|---|
| Anna | Συγγνώμη, πού είναι το μετρό; | Sighnómi, poú íne to metró? | Excuse me, where is the metro? |
| Woman | Ευθεία και δεξιά. | Efthía ke dheksyá. | Straight on and to the right. |
| Anna | Είναι μακριά; | Íne makryá? | Is it far? |
| Woman | Όχι, είναι κοντά. | Óhi, íne kondá. | No, it's near. |
| Anna | Ευχαριστώ για τη βοήθεια. | Efkharistó ya ti voíthya. | Thanks for the help. |
| Woman | Παρακαλώ. | Parakaló. | You're welcome. |

Notes on the dialogues:
- Pack 5 has two short scenes: Anna with her friend Nikos (εσύ), then with her neighbour Mrs Eleni (εσείς). κυρία + first name is the usual polite way to address an older woman.
- Pack 6: κομπολόι (worry beads) is chosen because it cannot be guessed and is everywhere in Greece. It is also a split pair (όι), from lesson 6.
- Pack 9: Παρακαλώ; with a question mark is the waiter's "What can I get you?". Ορίστε is "here you are" when handing something over (also "pardon?" and "yes?" on the phone).
- Pack 8: κουλούρια are the sesame bread rings sold on Athens streets.
- Names used: Άννα, Νίκος (vocative Νίκο), Ελένη, Γιάννης, Γιώργος (με λένε Γιώργο, accusative). Their sound lines are Ána, Níkos (Níko), Eléni, Yánis, Yórghos (Yórgho).
