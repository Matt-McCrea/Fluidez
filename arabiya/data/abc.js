/* Ṭalāqa: the letters games' own words (docs/alphabet-games.md). Written by hand,
 * every one fully vowelled. Each word: [Arabic, English, kind, how it is said].
 * The last is given only where the text rules (AR.translit) would get it wrong:
 * foreign words keep an o or an ē that the script cannot show. Kinds: sign, food,
 * place, thing, people, fun: words an English speaker can work out from the
 * letters, so "Signs" asks what they are; null is for reading only. TWINS: two
 * real words that differ by one easily mixed up letter; LONG: by one long vowel;
 * DOUBLE: by one doubled letter; ART: words with the article. */
(function (root) {
  var W = [
    // the first lessons, few letters
    ['بَابَا', 'dad (papa)', 'people'], ['بَاب', 'door', null], ['نَبَات', 'plant', null], ['بَنَات', 'girls', null],
    ['تُوت', 'mulberries', null], ['تَاج', 'crown', null],
    // signs
    ['بَنْك', 'bank', 'sign'], ['مِتْرُو', 'metro', 'sign', 'mitrō'], ['تَاكْسِي', 'taxi', 'sign'], ['بَاص', 'bus', 'sign'], ['سِينَمَا', 'cinema', 'sign'], ['سُوبَرْمَارْكِت', 'supermarket', 'sign'],
    ['كَرَاج', 'garage', 'sign'], ['صَالُون', 'salon', 'sign'], ['كَافِتِيرِيَا', 'cafeteria', 'sign'], ['سُوق', 'market (souk)', 'sign'], ['مَسْجِد', 'mosque', 'sign'], ['حَمَّام', 'bathroom (hammam)', 'sign'],
    ['رَادَار', 'radar', 'thing'], ['بَنْزِين', 'petrol (benzine)', 'sign'], ['فِيزَا', 'visa', 'sign', 'vīzā'], ['دُكَّان', 'shop', null],
    // food and drink
    ['بِيتْزَا', 'pizza', 'food'], ['كَاكَاو', 'cocoa', 'food'], ['شُوكُولَاتَة', 'chocolate', 'food'], ['كِيك', 'cake', 'food'], ['سَلَطَة', 'salad', 'food'], ['سُكَّر', 'sugar', 'food'], ['لَيْمُون', 'lemon', 'food'],
    ['طَمَاطِم', 'tomatoes', 'food'], ['بَطَاطَا', 'potatoes', 'food'], ['قَهْوَة', 'coffee', 'food'], ['شَاي', 'tea (chai)', 'food'], ['زَعْفَرَان', 'saffron', 'food'], ['كَمُّون', 'cumin', 'food'], ['أَرُزّ', 'rice', 'food'],
    ['طَحِينَة', 'tahini', 'food'], ['فَلَافِل', 'falafel', 'food'], ['حُمُّص', 'hummus', 'food'], ['كَبَاب', 'kebab', 'food'], ['شَاوِرْمَا', 'shawarma', 'food'], ['تَبُّولَة', 'tabbouleh', 'food'], ['كُسْكُس', 'couscous', 'food'],
    ['كُولَا', 'cola', 'food', 'kōlā'], ['بَسْكَوِيت', 'biscuits', 'food'], ['فَانِيلَا', 'vanilla', 'food', 'vānīlā'], ['كِيوِي', 'kiwi', 'food'], ['أَفُوكَادُو', 'avocado', 'food', 'avokādō'], ['سُمَّاق', 'sumac', 'food'],
    ['زَنْجَبِيل', 'ginger', 'food'], ['كَرَاوِيَة', 'caraway', 'food'], ['بَاسْتَا', 'pasta', 'food'], ['سُوشِي', 'sushi', 'food'], ['مَايُونِيز', 'mayonnaise', 'food'], ['زَيْتُون', 'olives', null],
    // things
    ['تِلِفُون', 'telephone', 'thing', 'tilifōn'], ['تِلِفِزْيُون', 'television', 'thing', 'tilivizyōn'], ['رَادْيُو', 'radio', 'thing', 'rādyō'], ['كُمْبِيُوتَر', 'computer', 'thing'], ['إِنْتَرْنِت', 'internet', 'thing'],
    ['فِيدْيُو', 'video', 'thing', 'vīdyō'], ['فِيلْم', 'film', 'fun'], ['كَامِيرَا', 'camera', 'thing'], ['فَاكْس', 'fax', 'thing'], ['إِيمِيل', 'email', 'thing'], ['رُوبُوت', 'robot', 'thing', 'rōbōt'],
    ['بَطَّارِيَّة', 'battery', 'thing'], ['لَمْبَة', 'lamp', 'thing'], ['تِلِسْكُوب', 'telescope', 'thing', 'tiliskōb'], ['مِيكْرُوفُون', 'microphone', 'thing', 'mīkrōfōn'], ['أَسْبِرِين', 'aspirin', 'thing'],
    ['فِيتَامِين', 'vitamin', 'thing', 'vītāmīn'], ['فَيْرُوس', 'virus', 'thing'], ['أُكْسِجِين', 'oxygen', 'thing'], ['غَاز', 'gas', 'thing'], ['دِيزِل', 'diesel', 'thing'], ['مِتْر', 'metre', 'thing'], ['كِيلُو', 'kilo', 'thing', 'kīlō'],
    ['لِتْر', 'litre', 'thing'], ['طُنّ', 'ton', 'thing'], ['دُولَار', 'dollar', 'thing', 'dōlār'], ['يُورُو', 'euro', 'thing', 'yūrō'], ['دِينَار', 'dinar', 'thing'], ['دِرْهَم', 'dirham', 'thing'], ['رِيَال', 'riyal', 'thing'],
    ['قُطْن', 'cotton', 'thing'], ['جَمَل', 'camel', 'thing'], ['غَزَال', 'gazelle', 'thing'], ['زَرَافَة', 'giraffe', 'thing'], ['قِطّ', 'cat', 'thing'], ['بَرْلَمَان', 'parliament', 'thing'], ['كِيمِيَاء', 'chemistry', 'thing'],
    ['فِيزِيَاء', 'physics', 'thing'], ['جُغْرَافِيَا', 'geography', 'thing'], ['فَلْسَفَة', 'philosophy', 'thing'], ['تِكْنُولُوجِيَا', 'technology', 'thing'], ['الْجَبْر', 'algebra', 'thing'], ['شِيك', 'cheque', 'thing'],
    ['صُودَا', 'soda', 'food', 'ṣōdā'], ['بِلَاسْتِيك', 'plastic', 'thing'], ['سِيرَامِيك', 'ceramic', 'thing'], ['سِيجَارَة', 'cigarette', 'thing'], ['شَال', 'shawl', 'thing'], ['مِلْيُون', 'million', 'thing'], ['صَابُون', 'soap', 'thing'],
    ['حِجَاب', 'hijab', 'thing'], ['قُرْآن', 'Quran', 'thing'], ['إِسْلَام', 'Islam', 'thing'], ['رَمَضَان', 'Ramadan', 'thing'], ['حَلَال', 'halal', 'sign'], ['حَجّ', 'the hajj', 'thing'],
    // fun
    ['تِنِس', 'tennis', 'fun'], ['غِيتَار', 'guitar', 'fun'], ['بِيَانُو', 'piano', 'fun', 'biyānō'], ['أُوبِرَا', 'opera', 'fun', 'ōbirā'], ['مُوسِيقَى', 'music', 'fun'], ['جَاز', 'jazz', 'fun'], ['فُلْكُلُور', 'folklore', 'fun'],
    ['جُودُو', 'judo', 'fun', 'jūdō'], ['غُولْف', 'golf', 'fun'], ['هُوكِي', 'hockey', 'fun', 'hōkī'], ['يُوغَا', 'yoga', 'fun', 'yōgā'], ['كَرْنَفَال', 'carnival', 'fun'], ['سِيرْك', 'circus', 'fun'], ['أَلْبُوم', 'album', 'fun'], ['عُود', 'oud (lute)', 'fun'],
    // people
    ['دُكْتُور', 'doctor', 'people'], ['سُلْطَان', 'sultan', 'people'], ['شَيْخ', 'sheikh', 'people'], ['أَمِير', 'emir, prince', 'people'], ['خَلِيفَة', 'caliph', 'people'], ['إِمَام', 'imam', 'people'], ['مُسْلِم', 'Muslim', 'people'],
    ['وَزِير', 'minister (vizier)', 'people'], ['كَابْتِن', 'captain', 'people'], ['مَامَا', 'mum (mama)', 'people'],
    // places
    ['لَنْدَن', 'London', 'place'], ['بَارِيس', 'Paris', 'place'], ['رُومَا', 'Rome', 'place'], ['بَرْلِين', 'Berlin', 'place'], ['مَدْرِيد', 'Madrid', 'place'], ['مُوسْكُو', 'Moscow', 'place', 'mōskō'], ['نِيُويُورْك', 'New York', 'place'],
    ['دُبَيّ', 'Dubai', 'place'], ['بَيْرُوت', 'Beirut', 'place'], ['دِمَشْق', 'Damascus', 'place'], ['بَغْدَاد', 'Baghdad', 'place'], ['عَمَّان', 'Amman', 'place'], ['الرِّيَاض', 'Riyadh', 'place'], ['مَكَّة', 'Mecca', 'place'], ['تُونِس', 'Tunis, Tunisia', 'place'],
    ['طَرَابُلُس', 'Tripoli', 'place'], ['الْخُرْطُوم', 'Khartoum', 'place'], ['الدَّوْحَة', 'Doha', 'place'], ['مَسْقَط', 'Muscat', 'place'], ['صَنْعَاء', 'Sanaa', 'place'], ['حَلَب', 'Aleppo', 'place'], ['غَزَّة', 'Gaza', 'place'], ['الرِّبَاط', 'Rabat', 'place'],
    ['مَرَّاكُش', 'Marrakesh', 'place'], ['لُبْنَان', 'Lebanon', 'place'], ['سُورِيَا', 'Syria', 'place'], ['الْعِرَاق', 'Iraq', 'place'], ['إِيرَان', 'Iran', 'place'], ['تُرْكِيَا', 'Turkey', 'place'], ['الْيَمَن', 'Yemen', 'place'], ['عُمَان', 'Oman', 'place'],
    ['قَطَر', 'Qatar', 'place'], ['الْكُوَيْت', 'Kuwait', 'place'], ['الْبَحْرَيْن', 'Bahrain', 'place'], ['السُّودَان', 'Sudan', 'place'], ['لِيبِيَا', 'Libya', 'place'], ['فِلَسْطِين', 'Palestine', 'place'], ['الْيَابَان', 'Japan', 'place'], ['الصِّين', 'China', 'place'],
    ['الْهِنْد', 'India', 'place'], ['أَمْرِيكَا', 'America', 'place'], ['كَنَدَا', 'Canada', 'place'], ['فَرَنْسَا', 'France', 'place'], ['إِسْبَانِيَا', 'Spain', 'place'], ['إِيطَالِيَا', 'Italy', 'place'], ['أَلْمَانِيَا', 'Germany', 'place'],
    ['بِرِيطَانِيَا', 'Britain', 'place'], ['رُوسِيَا', 'Russia', 'place'], ['الْبَرَازِيل', 'Brazil', 'place'], ['الْمِكْسِيك', 'Mexico', 'place'], ['أُسْتُرَالِيَا', 'Australia', 'place'], ['آسِيَا', 'Asia', 'place'], ['بَاكِسْتَان', 'Pakistan', 'place'],
    ['كِينْيَا', 'Kenya', 'place'], ['كُوبَا', 'Cuba', 'place'], ['كُورِيَا', 'Korea', 'place'], ['بُولَنْدَا', 'Poland', 'place'], ['هُولَنْدَا', 'Holland', 'place'], ['السُّوَيْد', 'Sweden', 'place'], ['سُوِيسْرَا', 'Switzerland', 'place'], ['بَلْجِيكَا', 'Belgium', 'place'],
    ['الْبُرْتُغَال', 'Portugal', 'place'], ['النِّيل', 'the Nile', 'place'], ['طُوكِيُو', 'Tokyo', 'place', 'ṭōkyō'], ['جِنِيف', 'Geneva', 'place'], ['أَثِينَا', 'Athens', 'place'], ['إِسْطَنْبُول', 'Istanbul', 'place'], ['صَحْرَاء', 'desert (Sahara)', 'place']
  ].map(function (x) { var w = { ar: x[0], en: x[1], cat: x[2] }; if (x[3]) w.tr = x[3]; return w; });

  function two(p) { return [{ ar: p[0], en: p[1] }, { ar: p[2], en: p[3] }]; }
  var T = [
    ['كَلْب', 'dog', 'قَلْب', 'heart'], ['تِين', 'figs', 'طِين', 'mud'], ['سَيْف', 'sword', 'صَيْف', 'summer'], ['جَمَل', 'camel', 'حَمَل', 'lamb'], ['خَال', 'uncle (mother\'s brother)', 'حَال', 'state, condition'],
    ['سُوق', 'market', 'شَوْق', 'longing'], ['صَيْف', 'summer', 'ضَيْف', 'guest'], ['عَرَب', 'Arabs', 'غَرْب', 'west'], ['نَبَات', 'plant', 'بَنَات', 'girls'],
    ['ثَوْر', 'bull', 'نُور', 'light'], ['نَوْم', 'sleep', 'يَوْم', 'day'], ['كَبِير', 'big', 'كَثِير', 'many, much'], ['خَبَر', 'a piece of news', 'حِبْر', 'ink'], ['خَلّ', 'vinegar', 'حَلّ', 'solution'],
    ['حَرْب', 'war', 'حِزْب', 'political party'], ['شَعْر', 'hair', 'سِعْر', 'price'], ['تَمْر', 'dates', 'ثَمَر', 'fruit'],
    ['زَهْر', 'flowers', 'ظَهْر', 'back'], ['بَيْن', 'between', 'تِين', 'figs'], ['أَلَم', 'pain', 'عَلَم', 'flag'], ['قَمَر', 'moon', 'ثَمَر', 'fruit'], ['جَار', 'neighbour', 'حَارّ', 'hot']
  ].map(two);
  var LONG = [['مَطَر', 'rain', 'مَطَار', 'airport'], ['جَمَل', 'camel', 'جَمَال', 'beauty'], ['وَلَد', 'boy', 'وَالِد', 'father'], ['سَفَر', 'travel', 'سَفِير', 'ambassador'], ['كَتَبَ', 'he wrote', 'كَاتِب', 'writer'], ['قَدَم', 'foot', 'قَدِيم', 'old'],
    ['كُتُب', 'books', 'كِتَاب', 'book'], ['بَلَد', 'country', 'بِلَاد', 'lands'], ['عَلَم', 'flag', 'عَالَم', 'world'], ['مَلِك', 'king', 'مَالِك', 'owner'], ['عَمَل', 'work', 'عَامِل', 'worker'], ['طَلَب', 'request', 'طَالِب', 'student']
  ].map(two);
  var DOUBLE = [['دَرَسَ', 'he studied', 'دَرَّسَ', 'he taught'], ['عَلِمَ', 'he knew', 'عَلَّمَ', 'he taught'], ['كَسَرَ', 'he broke', 'كَسَّرَ', 'he smashed'], ['حَمَام', 'pigeons', 'حَمَّام', 'bathroom'], ['ذَكَرَ', 'he mentioned', 'ذَكَّرَ', 'he reminded'],
    ['نَزَلَ', 'he went down', 'نَزَّلَ', 'he brought down'], ['حَضَرَ', 'he attended', 'حَضَّرَ', 'he prepared'], ['فَرِحَ', 'he was happy', 'فَرَّحَ', 'he made happy']].map(two);
  var ART = [['الشَّمْس', 'the sun'], ['الرَّجُل', 'the man'], ['النُّور', 'the light'], ['السُّوق', 'the market'], ['الدَّرْس', 'the lesson'], ['التِّين', 'the figs'], ['الزَّيْت', 'the oil'], ['الصَّدِيق', 'the friend'], ['الطَّبِيب', 'the doctor'], ['الثَّلْج', 'the snow'],
    ['الذَّهَب', 'the gold'], ['الضَّيْف', 'the guest'], ['الظُّهْر', 'noon'], ['النَّار', 'the fire'], ['السَّيَّارَة', 'the car'], ['الْقَمَر', 'the moon'], ['الْبَيْت', 'the house'], ['الْكِتَاب', 'the book'], ['الْوَلَد', 'the boy'], ['الْجَبَل', 'the mountain'],
    ['الْحَلِيب', 'the milk'], ['الْخُبْز', 'the bread'], ['الْعَيْن', 'the eye'], ['الْغُرْفَة', 'the room'], ['الْفِيل', 'the elephant'], ['الْمَدِينَة', 'the city'], ['الْهَوَاء', 'the air'], ['الْيَوْم', 'the day, today'], ['الْأَب', 'the father']
  ].map(function (x) { return { ar: x[0], en: x[1] }; });

  // syllables: each consonant with the three short and the three long vowels
  var SY = [];
  'بتثجحخدذرزسشصضطظعغفقكلمنهوي'.split('').forEach(function (c) {
    [['َ', 'a'], ['ِ', 'i'], ['ُ', 'u']].forEach(function (v) { SY.push({ t: c + v[0], c: c, v: v[1] }); });
    [['َا', 'ā', 'ا'], ['ِي', 'ī', 'ي'], ['ُو', 'ū', 'و']].forEach(function (v) { if (c !== 'و' && c !== 'ي') SY.push({ t: c + v[0], c: c, v: v[1], l: v[2] }); });
  });

  var AS = { alif: 'long, as in father', ba: 'as in bat', ta: 'as in top', tha: 'as in think', nun: 'as in no', ya: 'as in yes, or ee', jim: 'as in jam', ha: 'a strong, breathy h', kha: 'as in loch', dal: 'as in day', dhal: 'as in this',
    ra: 'rolled, as in Spanish', zay: 'as in zoo', waw: 'as in well, or oo', sin: 'as in sun', shin: 'as in ship', sad: 'a heavy s', dad: 'a heavy d', tta: 'a heavy t', zza: 'a heavy dh', ayn: 'squeezed in the throat', ghayn: 'like a French r',
    fa: 'as in fun', qaf: 'a k far back', kaf: 'as in kit', lam: 'as in leaf', mim: 'as in mum', hha: 'as in hat', marbuta: 'only at the end', maqsura: 'only at the end, long', hamza: 'the catch in uh-oh' };
  var LOOK = { alif: ['lam', 'maqsura'], ba: ['ta', 'nun', 'ya', 'tha'], ta: ['ba', 'tha', 'nun'], tha: ['ta', 'ba', 'nun'], nun: ['ba', 'ta', 'ya'], ya: ['maqsura', 'ba', 'nun'], jim: ['ha', 'kha'], ha: ['jim', 'kha', 'hha'], kha: ['ha', 'jim'],
    dal: ['dhal', 'ra'], dhal: ['dal', 'zay'], ra: ['zay', 'dal', 'waw'], zay: ['ra', 'dhal'], sin: ['shin', 'sad'], shin: ['sin', 'sad'], sad: ['dad', 'sin', 'tta'], dad: ['sad', 'zza', 'dal'], tta: ['zza', 'sad', 'ta'], zza: ['tta', 'dad'],
    ayn: ['ghayn', 'hamza'], ghayn: ['ayn', 'kha'], fa: ['qaf', 'waw'], qaf: ['fa', 'kaf'], kaf: ['lam', 'qaf'], lam: ['kaf', 'alif'], mim: ['hha', 'qaf'], hha: ['marbuta', 'ha', 'mim'], marbuta: ['hha', 'ta'], maqsura: ['ya', 'alif'], hamza: ['ayn', 'alif'], waw: ['ra', 'fa'] };
  var SETS = [['ba', 'ta', 'tha'], ['ba', 'nun', 'ya'], ['nun', 'ta', 'tha', 'ya'], ['jim', 'ha', 'kha'], ['dal', 'dhal'], ['ra', 'zay'], ['dal', 'ra', 'waw'], ['sin', 'shin'], ['sad', 'dad'], ['tta', 'zza'], ['sad', 'dad', 'tta', 'zza'], ['sin', 'sad', 'shin', 'dad'],
    ['ayn', 'ghayn'], ['fa', 'qaf'], ['fa', 'qaf', 'waw'], ['kaf', 'lam'], ['hha', 'marbuta'], ['ya', 'maqsura'], ['ha', 'hha'], ['alif', 'lam', 'kaf'], ['ayn', 'hamza'], ['mim', 'hha', 'qaf']];
  var CLASH = { alif: ['maqsura', 'marbuta'], maqsura: ['alif'], marbuta: ['alif', 'ta'], ta: ['marbuta'] };
  var STROKE = { alif: 'One line, from the top down.', lam: 'From the top down, then hook to the left.', kaf: 'The outside line first, then the little mark inside.', tta: 'The loop first, then the tall line.', zza: 'The loop, the tall line, then the dot.', mim: 'Round the little head, then the tail down.',
    hha: 'The ring first, then round the outside, then the foot. By hand it is often just the ring.', dal: 'From the top, bend, and back along the line.', ra: 'From the line, curve down to the left.', waw: 'Round the head, then curve down to the left.', hamza: 'A small hook, then a short line under it.' };
  var DOTTED = ['ba', 'ta', 'tha', 'nun', 'ya', 'jim', 'kha', 'dhal', 'zay', 'shin', 'dad', 'ghayn', 'fa', 'qaf', 'marbuta'];
  /* What the chart calls a letter: names where two letters have one label. */
  var SHORT = { alif: 'alif ā', maqsura: 'maqṣūra', ayn: 'ʿayn', hamza: 'hamza', marbuta: 'marbūṭa' };

  /* THE PATH. Steps in teaching order: a few letters, or a mark with its own practice.
   * Nothing is asked before its step (or a lesson of the course) showed it. */
  var STEPS = [
    { l: ['alif', 'ba', 'ta', 'tha'] }, { r: ['fatha'] }, { l: ['nun', 'ya'] }, { r: ['join'] }, { r: ['kasra'] }, { r: ['longa'] }, { r: ['damma'] }, { r: ['sukun'] }, { r: ['longi'] },
    { l: ['jim', 'ha', 'kha'] }, { l: ['dal', 'dhal', 'ra', 'zay'] }, { l: ['waw'], r: ['longu'] }, { l: ['sin', 'shin'] }, { l: ['sad', 'dad'] }, { l: ['tta', 'zza'] }, { l: ['ayn', 'ghayn'] },
    { l: ['fa', 'qaf'] }, { l: ['kaf', 'lam'], r: ['la'] }, { r: ['shadda'] }, { l: ['mim', 'hha'] }, { l: ['marbuta', 'maqsura'] }, { l: ['hamza'], r: ['seats'] }, { r: ['article'] }, { r: ['sun'] }, { r: ['tanwin'] }
  ];
  /* Rules and marks: n = lesson of the course that teaches it as well; ex = [Arabic, said, English]. */
  var RULES = {
    join: { t: 'Letters join up', n: 2, say: ['Arabic is read from the right, and letters hold hands. A letter keeps its head and its dots and loses its tail when another follows.', '*ا* joins only the letter before it, so a gap comes after it: *بابا*.'], ex: [['ب بـ ـبـ ـب', 'alone, at the start, in the middle, at the end'], ['باب', 'b, ā, b'], ['بابا', 'b, ā, b, ā']] },
    fatha: { t: 'fatḥa, the short a', n: 1, say: ['Short vowels are small marks. A stroke above the letter is a short a. It is called fatḥa.'], ex: [['بَ', 'ba'], ['تَ', 'ta']] },
    kasra: { t: 'kasra, the short i', n: 1, say: ['The same stroke below the letter is a short i. It is called kasra.'], ex: [['بِ', 'bi'], ['تِ', 'ti']] },
    damma: { t: 'ḍamma, the short u', n: 1, say: ['A little hook above the letter, like a tiny *و*, is a short u. It is called ḍamma.'], ex: [['بُ', 'bu'], ['تُ', 'tu']] },
    longa: { t: 'Long ā', n: 1, say: ['Alif after a fatḥa makes the a long: ā, held twice as long.', 'The last letter of a word often has no mark: then no vowel follows it.'], ex: [['بَا', 'bā'], ['بَاب', 'bāb', 'door']] },
    sukun: { t: 'sukūn, no vowel', n: 2, say: ['A small circle above a letter means that no vowel follows. It is called sukūn.'], ex: [['بْ', 'b'], ['بِنْت', 'bint', 'girl']] },
    longi: { t: 'Long ī', n: 2, say: ['*ي* after a kasra makes the i long: ī.'], ex: [['تِي', 'tī'], ['تِين', 'tīn', 'figs']] },
    longu: { t: 'Long ū', n: 4, say: ['*و* after a ḍamma makes the u long: ū.'], ex: [['نُو', 'nū'], ['نُور', 'nūr', 'light']] },
    la: { t: 'lām and alif', n: 7, say: ['When *ل* is followed by *ا* the two make one shape: *لا*.'], ex: [['لَا', 'lā', 'no']] },
    shadda: { t: 'shadda, a double letter', n: 7, say: ['A mark like a tiny w above a letter doubles it: hold the sound. It is called shadda. Its vowel sits with it.'], ex: [['كَسَرَ', 'kasara', 'he broke'], ['كَسَّرَ', 'kassara', 'he smashed']] },
    seats: { t: 'hamza and its seats', n: 9, say: ['Hamza, the catch in the throat, often rides on another letter: *أ* with a or u, *إ* with i, and also *ؤ* and *ئ*.', '*آ* is a hamza and a long ā.'], ex: [['أَب', 'ab', 'father'], ['آسِيَا', 'āsiyā', 'Asia']] },
    article: { t: 'ال, the', n: 10, say: ['*ال* in front of a word means the. It is said al-.'], ex: [['بَيْت', 'bayt', 'a house'], ['الْبَيْت', 'al-bayt', 'the house']] },
    sun: { t: 'Sun letters', n: 10, say: ['Before *ت ث د ذ ر ز س ش ص ض ط ظ ل ن* the l of *ال* is not said: it melts into the letter, which doubles. These are the sun letters.', 'Before the others, the moon letters, the l is said. The *ل* is always written.'], ex: [['الشَّمْس', 'ash-shams', 'the sun'], ['الْقَمَر', 'al-qamar', 'the moon']] },
    tanwin: { t: 'tanwīn, the n endings', n: 11, say: ['A vowel mark written twice adds an n: *ـً* an, *ـٍ* in, *ـٌ* un.'], ex: [['بٌ', 'bun'], ['كِتَابٌ', 'kitābun', 'a book']] }
  };
  /* Words the letter games leave out: too rare for a beginner. */
  var OUT = {};
  ['تصحر', 'جذع'].forEach(function (w) { OUT[w] = 1; });
  var out = { words: W, steps: STEPS, rules: RULES, short: SHORT, out: OUT, twins: T, long: LONG, dbl: DOUBLE, art: ART, syll: SY, as: AS, look: LOOK, sets: SETS, clash: CLASH, stroke: STROKE, dotted: DOTTED };
  if (typeof module !== 'undefined' && module.exports) module.exports = out;
  else root.AR_ABC = out;
})(this);
