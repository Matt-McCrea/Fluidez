/* Áptaista stage 0, Γράμματα: the twenty-four letters, the eight script lessons
 * and the letters test. Written by hand for an English speaker who has never
 * read Greek, from docs/greek/research-script.md section 1. Greek is written as
 * printed, with its tonos (monotonic spelling); EL.translit gives the sound line.
 * Every lesson word uses only letters and sound rules taught by then
 * (EL.lesson(word) <= the lesson; tools/test-ellinika.js checks it).
 *
 * Letter: id, ch (small), up (capital), fin (the end of word form, σ only), nm (its
 * Greek name, for the sound clip), name (the name as said), tr (its sound line,
 * as on the letter card), snd (the one sound the Sounds game asks), lesson, fam
 * (the letters it is mixed up with, for wrong options), say (for an English speaker).
 *
 * Lesson: n, title, en, letters (ids new here), rules (sound rule ids of
 * data/abc.js taught here), kinds (the kinds of question in its round: as in
 * Svobodno's Буквы, plus 'rule', a sound rule question, and 'caps', a word in
 * capitals), card { how, tip } (*...* marks Greek), words [{ el, en, caps }]
 * (caps: shown in capitals, as on a sign).
 *
 * EL_EXAM: the letters test, thirty items, each { kind, el, answer, wrong }:
 * kind 'sound' (a letter: which sound), 'read' (a word: how is it said; caps:
 * shown in capitals), 'sign' (a sign in capitals: what is it). */
(function (root) {
  var L = [
    // lesson 1: they look and sound much as in English
    { id: 'a', ch: 'α', up: 'Α', nm: 'άλφα', name: 'álfa', tr: 'a', snd: 'a', lesson: 1, fam: 'vow', say: 'a as in father, but short.' },
    { id: 'e', ch: 'ε', up: 'Ε', nm: 'έψιλον', name: 'épsilon', tr: 'e', snd: 'e', lesson: 1, fam: 'vow', say: 'e as in met. Never the ee of be.' },
    { id: 'i', ch: 'ι', up: 'Ι', nm: 'γιώτα', name: 'yóta', tr: 'i', snd: 'i', lesson: 1, fam: 'vow', say: 'ee as in see, but short.' },
    { id: 'k', ch: 'κ', up: 'Κ', nm: 'κάπα', name: 'kápa', tr: 'k', snd: 'k', lesson: 1, say: 'k as in skin, with no puff of air. Before e and i it moves forward, as in key.' },
    { id: 'm', ch: 'μ', up: 'Μ', nm: 'μι', name: 'mi', tr: 'm', snd: 'm', lesson: 1, say: 'm. The small one has a tail at the left and is not a u.' },
    { id: 'o', ch: 'ο', up: 'Ο', nm: 'όμικρον', name: 'ómikron', tr: 'o', snd: 'o', lesson: 1, fam: 'vow', say: 'o as in lot, rounder: never oh.' },
    { id: 't', ch: 'τ', up: 'Τ', nm: 'ταυ', name: 'taf', tr: 't', snd: 't', lesson: 1, say: 't as in stop, with no puff of air. The tongue touches the back of the teeth.' },
    // lesson 2: false friends, they look like English letters and are not
    { id: 'ii', ch: 'η', up: 'Η', nm: 'ήτα', name: 'íta', tr: 'i', snd: 'i', lesson: 2, fam: 'ff', say: 'Looks like H or n, says ee: the same short ee as ι.' },
    { id: 'n', ch: 'ν', up: 'Ν', nm: 'νι', name: 'ni', tr: 'n', snd: 'n', lesson: 2, fam: 'ff', say: 'Looks like v, says n.' },
    { id: 'r', ch: 'ρ', up: 'Ρ', nm: 'ρο', name: 'ro', tr: 'r', snd: 'r', lesson: 2, fam: 'ff', say: 'Looks like P or p, says a tapped r: one flick of the tongue tip, as in Scottish very.' },
    { id: 'y', ch: 'υ', up: 'Υ', nm: 'ύψιλον', name: 'ípsilon', tr: 'i', snd: 'i', lesson: 2, fam: 'ff', say: 'Looks like Y or u, says ee: the same short ee as ι.' },
    { id: 'kh', ch: 'χ', up: 'Χ', nm: 'χι', name: 'hi', tr: 'kh, h', snd: 'kh', lesson: 2, fam: 'ff', say: 'Looks like X. Says ch as in loch before a, o and u, and an h as in huge before e and i.' },
    { id: 'v', ch: 'β', up: 'Β', nm: 'βήτα', name: 'víta', tr: 'v', snd: 'v', lesson: 2, fam: 'ff', say: 'Looks like B, says v.' },
    // lesson 3: new shapes
    { id: 'g', ch: 'γ', up: 'Γ', nm: 'γάμα', name: 'gháma', tr: 'gh, y', snd: 'gh', lesson: 3, fam: 'new', say: 'A g that never closes, like a soft gargle, before a, o and u; y as in yes before e and i.' },
    { id: 'dh', ch: 'δ', up: 'Δ', nm: 'δέλτα', name: 'dhélta', tr: 'dh', snd: 'dh', lesson: 3, fam: 'th', say: 'th as in this. Never d.' },
    { id: 'th', ch: 'θ', up: 'Θ', nm: 'θήτα', name: 'thíta', tr: 'th', snd: 'th', lesson: 3, fam: 'th', say: 'th as in thin.' },
    { id: 'l', ch: 'λ', up: 'Λ', nm: 'λάμδα', name: 'lámdha', tr: 'l', snd: 'l', lesson: 3, fam: 'new', say: 'A clear l as in leaf, even at the end of a syllable.' },
    { id: 'p', ch: 'π', up: 'Π', nm: 'πι', name: 'pi', tr: 'p', snd: 'p', lesson: 3, fam: 'new', say: 'p as in spin, with no puff of air.' },
    { id: 's', ch: 'σ', up: 'Σ', fin: 'ς', nm: 'σίγμα', name: 'síghma', tr: 's, z', snd: 's', lesson: 3, fam: 'new', say: 's as in sun. At the end of a word it is written ς, the same letter. z before β γ δ λ μ ν ρ.' },
    // lesson 4: the last five
    { id: 'z', ch: 'ζ', up: 'Ζ', nm: 'ζήτα', name: 'zíta', tr: 'z', snd: 'z', lesson: 4, fam: 'zx', say: 'z as in zoo. Never dz or ts.' },
    { id: 'ks', ch: 'ξ', up: 'Ξ', nm: 'ξι', name: 'ksi', tr: 'ks', snd: 'ks', lesson: 4, fam: 'zx', say: 'ks as in box, even at the start of a word.' },
    { id: 'f', ch: 'φ', up: 'Φ', nm: 'φι', name: 'fi', tr: 'f', snd: 'f', lesson: 4, fam: 'fps', say: 'f.' },
    { id: 'ps', ch: 'ψ', up: 'Ψ', nm: 'ψι', name: 'psi', tr: 'ps', snd: 'ps', lesson: 4, fam: 'fps', say: 'ps as in lapse, even at the start of a word: ψωμί is psomí.' },
    { id: 'oo', ch: 'ω', up: 'Ω', nm: 'ωμέγα', name: 'omégha', tr: 'o', snd: 'o', lesson: 4, fam: 'vow', say: 'Exactly the same o as ο. Not long.' }
  ];

  function W(el, en, caps) { var w = { el: el, en: en }; if (caps) w.caps = true; return w; }

  var LESSONS = [
    { n: 1, title: 'Α Ε Ι Κ Μ Ο Τ', en: 'Seven letters you can already read, and the accent', letters: ['a', 'e', 'i', 'k', 'm', 'o', 't'], rules: ['tonos', 'double'],
      kinds: ['sound', 'hear', 'shape', 'read', 'build'],
      card: { how: [
        'These seven look and sound much as in English: *α ε ι κ μ ο τ*. Small *μ* has a tail at the left: it is m, not u.',
        'Every word of two syllables or more carries an accent, the tonos, on the vowel you lean on: *μάτι* máti, eye. Say that vowel a little louder and longer. Words of one syllable carry none: *το*, *με*.',
        'Every vowel is short and full, with the accent or without: *ε* is the e of met, *ο* the o of lot, *ι* a short ee.',
        'A double letter is said once: *κόμμα* kóma.'],
        tip: 'Read each word aloud, leaning on the vowel with the accent.' },
      words: [W('το', 'the (one thing)'), W('τα', 'the (several things)'), W('με', 'with; me'), W('τι', 'what'), W('κι', 'and (before a vowel)'), W('κάτι', 'something'),
        W('μάτι', 'eye'), W('κότα', 'hen'), W('τότε', 'then'), W('μετά', 'after'), W('ακόμα', 'still, yet'), W('ότι', 'that (I said that)'), W('καμία', 'none, no'),
        W('κόμμα', 'comma; political party'), W('κακάο', 'cocoa')] },
    { n: 2, title: 'Η Ν Ρ Υ Χ Β', en: 'False friends: they look English and are not', letters: ['ii', 'n', 'r', 'y', 'kh', 'v'], rules: ['isound', 'khsoft'],
      kinds: ['sound', 'hear', 'shape', 'read', 'build'],
      card: { how: [
        '*η* looks like n and says ee. *ν* looks like v and says n. *ρ* looks like p and says r. *υ* looks like u and says ee. *β* looks like b and says v.',
        'So *ι*, *η* and *υ* all say the same short ee. Greek has no long vowels.',
        '*χ* looks like x. Before a, o and u it is the ch of loch: *νύχτα* níkhta. Before e and i it is a soft h: *χέρι* héri, *όχι* óhi.',
        '*ή* means or. It keeps its accent, though it has one syllable, to tell it from *η*, the.'],
        tip: 'Read *νερό* slowly: n, e, r, o. It is neró, water.' },
      words: [W('όχι', 'no'), W('νερό', 'water'), W('μέρα', 'day'), W('νύχτα', 'night'), W('χέρι', 'hand'), W('μετρό', 'metro, underground'), W('τρένο', 'train'),
        W('ταβέρνα', 'taverna'), W('μηχανή', 'machine; motorbike'), W('Κρήτη', 'Crete'), W('Αμερική', 'America'), W('βιτρίνα', 'shop window'), W('καρότο', 'carrot'),
        W('κρέμα', 'cream (for skin)'), W('ή', 'or'), W('η', 'the (feminine)')] },
    { n: 3, title: 'Γ Δ Θ Λ Π Σ', en: 'New shapes', letters: ['g', 'dh', 'th', 'l', 'p', 's'], rules: ['final', 'gsoft', 'th2', 'sz'],
      kinds: ['sound', 'hear', 'shape', 'read', 'build'],
      card: { how: [
        '*δ* is the th of this and *θ* the th of thin. *δ* is never d.',
        '*γ* is y before e and i: *γέρος* yéros. Before a, o and u it is a g that never closes, a soft gargle: *γάλα* ghála.',
        '*σ* is s. At the end of a word it is written *ς*, the same letter: *κόσμος*. Before *β γ δ λ μ ν ρ* it says z: *κόσμος* is kózmos.',
        '*λ* is a clear l, as in leaf. *π* is p, with no puff of air.'],
        tip: 'You can now read *καλημέρα*, good morning, and *Αθήνα*, Athens.' },
      words: [W('καλημέρα', 'good morning'), W('καλησπέρα', 'good evening'), W('καληνύχτα', 'good night'), W('γάλα', 'milk'), W('δέκα', 'ten'), W('Αθήνα', 'Athens'),
        W('Λονδίνο', 'London'), W('θέατρο', 'theatre'), W('σαλάτα', 'salad'), W('σοκολάτα', 'chocolate'), W('Ελλάδα', 'Greece'), W('θάλασσα', 'sea'),
        W('κόσμος', 'world; people'), W('γέρος', 'old man'), W('Ιταλία', 'Italy')] },
    { n: 4, title: 'Ζ Ξ Φ Ψ Ω', en: 'The last five letters', letters: ['z', 'ks', 'f', 'ps', 'oo'], rules: ['osound'],
      kinds: ['sound', 'hear', 'shape', 'read', 'build'],
      card: { how: [
        '*ζ* is z and *φ* is f.',
        '*ξ* is ks and *ψ* is ps, both said in full, even at the start of a word: *ξέρω* kséro, *ψωμί* psomí.',
        '*ω* says exactly the same short o as *ο*. Neither is long.',
        'That is the whole alphabet: twenty-four letters.'],
        tip: '*ξ* and *ζ* are easy to mix up: *ξ* has a cap on top and two small bowls, *ζ* has no bowls.' },
      words: [W('ταξί', 'taxi'), W('ψωμί', 'bread'), W('ξέρω', 'I know'), W('φίλος', 'friend'), W('έξι', 'six'), W('εφτά', 'seven'), W('οχτώ', 'eight'),
        W('ζάχαρη', 'sugar'), W('ώρα', 'hour; time'), W('παρακαλώ', 'please; you\'re welcome'), W('τηλέφωνο', 'telephone'), W('φωτογραφία', 'photograph'),
        W('ψάρι', 'fish'), W('Ρώμη', 'Rome'), W('τώρα', 'now')] },
    { n: 5, title: 'αι ει οι υι ου', en: 'Two letters, one vowel', letters: [], rules: ['ai', 'eioi', 'ou', 'glide'],
      kinds: ['read', 'build', 'hear', 'rule'],
      card: { how: [
        '*αι* says e: *ναι* ne, yes. *ει*, *οι* and *υι* say i: *είναι* íne. *ου* says ou, the oo of food: *σούπα* soúpa.',
        'So the i sound has five spellings, *ι η υ ει οι*, and e has two, *ε αι*. Only the spelling tells the words apart.',
        'The accent on a pair goes on its second letter: *είναι*, *μουσείο*.',
        'An i with no accent, after a consonant and before a vowel, glides into a y and loses its syllable: *μια* mya, *πιάτο* pyáto. After *γ* only the y is left: *γεια* ya, *γιατί* yatí.',
        '*πού*, where?, and *πώς*, how?, keep their accent to tell them from *που*, that, and *πως*, that.'],
        tip: '*μια*, *γεια* and *ποιος* have one syllable, so they carry no accent.' },
      words: [W('ναι', 'yes'), W('γεια', 'hi, bye'), W('είναι', 'is, are'), W('παιδί', 'child'), W('γυναίκα', 'woman'), W('μουσείο', 'museum'), W('κουζίνα', 'kitchen'),
        W('σούπα', 'soup'), W('σουβλάκι', 'souvlaki'), W('τουαλέτα', 'toilet'), W('γιατί', 'why; because'), W('μια', 'one, a (feminine)'), W('πιάτο', 'plate'),
        W('οικογένεια', 'family'), W('μουσική', 'music')] },
    { n: 6, title: 'αυ ευ ϊ', en: 'αυ and ευ, and the two dots', letters: [], rules: ['avev', 'split'],
      kinds: ['read', 'build', 'hear', 'rule'],
      card: { how: [
        '*αυ* and *ευ* say av and ev before a vowel or *β γ δ ζ λ μ ν ρ*: *Ευρώπη* Evrópi, *αυγό* avghó.',
        'Before *θ κ ξ π σ τ φ χ ψ*, and at the end of a word, they say af and ef: *αυτό* aftó, *ευχαριστώ* efkharistó.',
        'Two dots on *ϊ* or *ϋ* say: this is its own vowel, not part of a pair. *κοροϊδεύω* is ko ro i dhé vo.',
        'An accent on the first letter does the same: *ρολόι* rolói, *κέικ* kéik. *ναι* has no accent, so it is one sound: ne.'],
        tip: 'Say *ευχαριστώ*, thank you, out loud: ef kha ri stó.' },
      words: [W('ευχαριστώ', 'thank you'), W('αυτοκίνητο', 'car'), W('αύριο', 'tomorrow'), W('Αύγουστος', 'August'), W('αυγό', 'egg'), W('Ευρώπη', 'Europe'),
        W('ευρώ', 'euro'), W('αυτό', 'this, it'), W('ευθεία', 'straight on'), W('κοροϊδεύω', 'I tease, I make fun of'), W('Μαΐου', 'of May (in dates)'),
        W('ρολόι', 'clock, watch'), W('Κάιρο', 'Cairo'), W('κέικ', 'cake'), W('τρόλεϊ', 'trolleybus')] },
    { n: 7, title: 'μπ ντ γκ τσ τζ', en: 'b, d and g, written with two letters', letters: [], rules: ['mb', 'ng', 'tsdz'],
      kinds: ['read', 'build', 'hear', 'rule'],
      card: { how: [
        'Greek writes b as *μπ*, d as *ντ* and g as *γκ*. At the start of a word they say b, d and g: *μπύρα* bíra, *ντομάτα* domáta, *γκρι* gri.',
        'Between vowels they say mb, nd and ng: *πέντε* pénde. Many Athenians say a plain d here too, and both are right.',
        '*γγ* says ng: *Αγγλία* Anglía. One common word breaks the rule: *συγγνώμη*, sorry, is sighnómi.',
        '*τσ* says ts and *τζ* says dz: *πίτσα* pítsa, *τζατζίκι* dzadzíki.'],
        tip: 'A menu is now readable: *μπύρα*, *πίτσα*, *τζατζίκι*.' },
      words: [W('μπύρα', 'beer'), W('μπαρ', 'bar'), W('μπανάνα', 'banana'), W('ντομάτα', 'tomato'), W('ντους', 'shower'), W('έντεκα', 'eleven'), W('πέντε', 'five'),
        W('εντάξει', 'OK'), W('γκρι', 'grey'), W('Αγγλία', 'England'), W('αγγλικά', 'English (the language)'), W('τσάι', 'tea'), W('τζατζίκι', 'tzatziki'),
        W('πίτσα', 'pizza'), W('συγγνώμη', 'sorry, excuse me')] },
    { n: 8, title: 'Κεφαλαία', en: 'Capitals, signs and punctuation', letters: [], rules: ['caps', 'punct', 'enclitic', 'hand'],
      kinds: ['read', 'caps', 'sign', 'build'],
      card: { how: [
        'Words in capitals drop the accent: *ΑΘΗΝΑ*, *ΕΞΟΔΟΣ*. They keep the two dots, and add them where a dropped accent was keeping a pair apart: *τσάι* is *ΤΣΑΪ*.',
        'A capital first letter carries its accent at its upper left: *Άννα*, *Ώρα*.',
        '*;* is the Greek question mark: *Τι κάνεις;* is How are you? A raised dot, *·*, is the semicolon.',
        'Before *μου*, *σου* and the like, a word stressed three syllables from the end takes a second accent: *το όνομά μου*, my name.',
        'By hand, small letters look much like print. Watch *β*, *ζ*, *ξ*, *ρ* and *μ*: their tails go below the line.',
        'After this lesson comes the letters test. Pass it and the word and grammar games open.'],
        tip: 'A sign in capitals is the same word you know, without its accent: read it, then say it with the stress you know.' },
      words: [W('έξοδος', 'exit', true), W('είσοδος', 'entrance', true), W('ταξί', 'taxi', true), W('μετρό', 'metro', true), W('τουαλέτες', 'toilets', true),
        W('ανοιχτό', 'open', true), W('κλειστό', 'closed', true), W('στάση', 'stop (for a bus)', true), W('ταμείο', 'cash desk, ticket office', true),
        W('προσοχή', 'caution', true), W('αφίξεις', 'arrivals', true), W('αναχωρήσεις', 'departures', true), W('ωθήσατε', 'push (on doors)', true),
        W('έλξατε', 'pull (on doors)', true), W('φαρμακείο', 'pharmacy', true)] }
  ];

  /* The letters test (research-script.md section 1.3): ten letters, one for each false friend
   * and γ δ θ ξ; ten words, at least one for each rule of lessons 5 to 8; ten signs. */
  function X(kind, el, answer, wrong, caps) { var x = { kind: kind, el: el, answer: answer, wrong: wrong }; if (caps) x.caps = true; return x; }
  var EXAM = [
    X('sound', 'η', 'i', ['n', 'h', 'e']), X('sound', 'ν', 'n', ['v', 'u', 'i']), X('sound', 'ρ', 'r', ['p', 'f', 'l']), X('sound', 'υ', 'i', ['u', 'y', 'v']),
    X('sound', 'χ', 'kh', ['ks', 'k', 'ch']), X('sound', 'β', 'v', ['b', 'p', 'th']), X('sound', 'γ', 'gh', ['g', 'n', 'v']), X('sound', 'δ', 'dh', ['d', 'th', 'l']),
    X('sound', 'θ', 'th', ['dh', 'o', 'f']), X('sound', 'ξ', 'ks', ['z', 'ps', 'e']),
    X('read', 'είναι', 'íne', ['éina', 'ína', 'éne']), X('read', 'πιάτο', 'pyáto', ['píato', 'páto', 'pitáo']), X('read', 'αυτό', 'aftó', ['avtó', 'autó', 'etó']),
    X('read', 'Ευρώπη', 'Evrópi', ['Efrópi', 'Yurópi', 'Evropí']), X('read', 'κοροϊδεύω', 'koroïdhévo', ['koridhévo', 'koroïdhéfo', 'koroïdévo']),
    X('read', 'μπύρα', 'bíra', ['mpíra', 'víra', 'píra']), X('read', 'λάμπα', 'lámba', ['lápa', 'lámpa', 'láma']), X('read', 'Αγγλία', 'Anglía', ['Aglía', 'Aghlía', 'Angía']),
    X('read', 'τζατζίκι', 'dzadzíki', ['tsatsíki', 'zazíki', 'dzadzikí']), X('read', 'έξοδος', 'éksodhos', ['exódos', 'eksodhós', 'ézodhos'], true),
    X('sign', 'ταβέρνα', 'taverna', ['theatre', 'museum', 'pharmacy']), X('sign', 'μετρό', 'metro, underground', ['taxi', 'train', 'tram']), X('sign', 'θέατρο', 'theatre', ['cinema', 'museum', 'taverna']),
    X('sign', 'μουσείο', 'museum', ['music', 'theatre', 'kitchen']), X('sign', 'σουπερμάρκετ', 'supermarket', ['car park', 'cash machine', 'pizzeria']),
    X('sign', 'πάρκινγκ', 'car park', ['bar', 'supermarket', 'garage']), X('sign', 'τουαλέτα', 'toilet', ['shower', 'kitchen', 'reception desk']),
    X('sign', 'αεροδρόμιο', 'airport', ['aeroplane', 'stadium', 'metro']), X('sign', 'πιτσαρία', 'pizzeria', ['taverna', 'bar', 'pizza']),
    X('sign', 'καφετέρια', 'café, coffee bar', ['kitchen', 'taverna', 'pizzeria'])
  ];

  var out = { EL_LETTERS: L, EL_LESSONS: LESSONS, EL_EXAM: EXAM };
  if (typeof module !== 'undefined' && module.exports) module.exports = out;
  else { root.EL_LETTERS = L; root.EL_LESSONS = LESSONS; root.EL_EXAM = EXAM; }
})(this);
