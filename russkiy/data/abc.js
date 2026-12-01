/* Svobodno: the letters games' own words (docs/alphabet-games.md). Written by hand.
 * Stress is an apostrophe after the vowel here, the combining acute after load.
 * Each word: [Russian, English, kind, how it is said]. The last is given only
 * where the text rules (RU.translit) would get a loanword wrong: радио keeps
 * its o, интернет and компьютер keep a hard e. Kinds: sign, food, place, thing,
 * people, fun. They are the words an English speaker can work out from the
 * letters, so "Signs" asks what they are. TWINS: two real words that differ by
 * one easily mixed up letter. SYLL: syllables with clips. */
(function (root) {
  function S(s) { return String(s).replace(/([аеиоуыэюяАЕИОУЫЭЮЯ])'/g, '$1́'); }
  var W = [
    // lesson 1 letters: а к м о т е
    ["кака'о", 'cocoa', 'food', 'kakáo'], ["тома'т", 'tomato', 'food'], ["а'том", 'atom', 'thing'], ["ата'ка", 'attack', 'thing'],
    ["ко'ма", 'coma', 'thing'], ["маке'т", 'model, mock-up', null], ["като'к", 'ice rink', null],
    // lesson 2: в н р с у х
    ["метро'", 'metro', 'sign'], ["рестора'н", 'restaurant', 'sign'], ["теа'тр", 'theatre', 'sign'], ["ка'сса", 'cash desk', 'sign'],
    ["са'хар", 'sugar', 'food'], ["орке'стр", 'orchestra', 'fun'], ["ва'куум", 'vacuum', 'thing'], ['тост', 'toast', 'food'], ['тест', 'test', 'thing'],
    ['текст', 'text', 'thing'], ['крем', 'cream (for skin)', 'thing'], ['ром', 'rum', 'food'], ["мото'р", 'motor', 'thing'], ["сена'т", 'senate', 'thing'],
    ['Марс', 'Mars', 'place'], ["Ве'на", 'Vienna', 'place'], ["Мона'ко", 'Monaco', 'place'], ["Отта'ва", 'Ottawa', 'place'], ["Ома'н", 'Oman', 'place'],
    ["Вене'ра", 'Venus', 'place'], ["Сату'рн", 'Saturn', 'place'], ['курс', 'course', 'thing'], ['тур', 'tour', 'fun'], ['стресс', 'stress', 'thing'],
    ["Ерева'н", 'Yerevan', 'place'], ["моме'нт", 'moment', 'thing'], ["хара'ктер", 'character', 'thing'], ["матра'с", 'mattress', 'thing'], ["но'та", 'musical note', 'fun'],
    ["Москва'", 'Moscow', 'place'], ["се'рвер", 'server', 'thing'], ["то'нна", 'tonne', 'thing'], ['нерв', 'nerve', 'thing'],
    // lesson 3: б г д з и й л п ф
    ['банк', 'bank', 'sign'], ["банкома'т", 'cash machine', 'sign'], ['бар', 'bar', 'sign'], ['парк', 'park', 'sign'], ["па'ркинг", 'car park', 'sign'],
    ["такси'", 'taxi', 'sign'], ["авто'бус", 'bus', 'sign'], ["трамва'й", 'tram', 'sign'], ["тролле'йбус", 'trolleybus', 'sign'], ["апте'ка", 'pharmacy', 'sign'],
    ["телефо'н", 'telephone', 'thing'], ["телеви'зор", 'television', 'thing'], ["ра'дио", 'radio', 'thing', 'rádio'], ["интерне'т", 'internet', 'thing', 'internét'],
    ["ви'за", 'visa', 'thing'], ["па'спорт", 'passport', 'thing'], ["кафе'", 'café', 'sign'], ['суп', 'soup', 'food'], ["сала'т", 'salad', 'food'],
    ["лимо'н", 'lemon', 'food'], ["бана'н", 'banana', 'food'], ["ко'фе", 'coffee', 'food'], ["лимона'д", 'lemonade', 'food'], ["во'дка", 'vodka', 'food'],
    ["ви'ски", 'whisky', 'food'], ["ко'ла", 'cola', 'food'], ["вино'", 'wine', 'food'], ["омле'т", 'omelette', 'food'], ["бу'ргер", 'burger', 'food'],
    ["йо'гурт", 'yoghurt', 'food'], ['спорт', 'sport', 'fun'], ["футбо'л", 'football', 'fun'], ["хокке'й", 'hockey', 'fun'], ["те'ннис", 'tennis', 'fun'],
    ["баскетбо'л", 'basketball', 'fun'], ["волейбо'л", 'volleyball', 'fun'], ["йо'га", 'yoga', 'fun'], ["стадио'н", 'stadium', 'sign'], ['старт', 'start', 'sign'],
    ['стоп', 'stop', 'sign'], ["до'ктор", 'doctor', 'people'], ["студе'нт", 'student', 'people'], ["профе'ссор", 'professor', 'people'], ["президе'нт", 'president', 'people'],
    ["мини'стр", 'minister', 'people'], ["дире'ктор", 'director', 'people'], ["пило'т", 'pilot', 'people'], ["тури'ст", 'tourist', 'people'], ["кино'", 'cinema', 'sign'],
    ["бале'т", 'ballet', 'fun'], ["о'пера", 'opera', 'fun'], ['клуб', 'club', 'sign'], ["музе'й", 'museum', 'sign'], ["университе'т", 'university', 'sign'],
    ["институ'т", 'institute', 'sign'], ['класс', 'class', 'thing'], ["систе'ма", 'system', 'thing'], ["пробле'ма", 'problem', 'thing'], ['план', 'plan', 'thing'],
    ["прое'кт", 'project', 'thing', 'praékt'], ['факт', 'fact', 'thing'], ["фо'то", 'photo', 'thing', 'fóto'], ["ви'део", 'video', 'thing', 'vídio'], ["при'нтер", 'printer', 'thing', 'prínter'],
    ["монито'р", 'monitor', 'thing'], ['файл', 'file', 'thing'], ['сайт', 'website', 'thing'], ['блог', 'blog', 'thing'], ["туале'т", 'toilet', 'sign'],
    ['лифт', 'lift', 'sign'], ["бути'к", 'boutique', 'sign'], ["хо'стел", 'hostel', 'sign', 'khóstel'], ["о'фис", 'office', 'sign'], ["суперма'ркет", 'supermarket', 'sign'],
    ["ма'ркет", 'market', 'sign'], ["би'знес", 'business', 'thing', 'bíznes'], ["Аме'рика", 'America', 'place'], ["Кана'да", 'Canada', 'place'], ["Ло'ндон", 'London', 'place'],
    ["Берли'н", 'Berlin', 'place'], ['Рим', 'Rome', 'place'], ["Мадри'д", 'Madrid', 'place'], ["Ду'блин", 'Dublin', 'place'], ["То'кио", 'Tokyo', 'place', 'Tókio'],
    ["Пеки'н", 'Beijing (Peking)', 'place'], ["Аргенти'на", 'Argentina', 'place'], ["Украи'на", 'Ukraine', 'place'], ["А'фрика", 'Africa', 'place'], ["Байка'л", 'Lake Baikal', 'place'],
    ["гита'ра", 'guitar', 'fun'], ["пиани'но", 'piano', 'fun'], ["лабири'нт", 'labyrinth', 'fun'], ["крокоди'л", 'crocodile', 'thing'], ["жира'ф", 'giraffe', 'thing'], ["тигр", 'tiger', 'thing'],
    ["па'нда", 'panda', 'thing'],
    // lesson 4: ж ц ч ш щ
    ['центр', 'centre', 'sign'], ["пи'цца", 'pizza', 'food', 'pítsa'], ['цирк', 'circus', 'sign'], ["конце'рт", 'concert', 'fun'], ["гара'ж", 'garage', 'sign'], ["бага'ж", 'baggage', 'sign'],
    ['чек', 'cheque, receipt', 'thing'], ["чемпио'н", 'champion', 'people'], ["шокола'д", 'chocolate', 'food'], ["шо'у", 'show', 'fun'], ['чай', 'tea (chai)', 'food'], ['борщ', 'borscht', 'food'],
    ['чат', 'chat', 'thing'], ['пляж', 'beach (plage)', 'sign'], ["журна'л", 'magazine, journal', 'thing'], ['шанс', 'chance', 'thing'], ["фи'ниш", 'finish', 'sign'], ['матч', 'match (in sport)', 'fun'],
    ["масса'ж", 'massage', 'sign'], ["га'мбургер", 'hamburger', 'food'], ["маши'на", 'car, machine', 'thing'], ["Чика'го", 'Chicago', 'place'], ["Пари'ж", 'Paris', 'place'], ["поли'ция", 'police', 'sign'], ["ке'тчуп", 'ketchup', 'food'],
    // lesson 5: ы э ю я ё
    ["аэропо'рт", 'airport', 'sign'], ["эспре'ссо", 'espresso', 'food'], ["сэ'ндвич", 'sandwich', 'food'], ["эскала'тор", 'escalator', 'sign'], ["экспре'сс", 'express', 'sign'], ["меню'", 'menu', 'sign'],
    ["му'зыка", 'music', 'fun'], ["Росси'я", 'Russia', 'place'], ["Ита'лия", 'Italy', 'place'], ["А'нглия", 'England', 'place'], ["И'ндия", 'India', 'place'], ["Япо'ния", 'Japan', 'place'], ["Испа'ния", 'Spain', 'place'],
    ["А'зия", 'Asia', 'place'], ["Австра'лия", 'Australia', 'place'], ["Брази'лия", 'Brazil', 'place'], ["Афи'ны", 'Athens', 'place'], ["поэ'т", 'poet', 'people'], ['актёр', 'actor', 'people'], ['джаз', 'jazz', 'fun'],
    ["сувени'ры", 'souvenirs', 'sign'], ["ю'мор", 'humour', 'fun'], ["Юпи'тер", 'Jupiter', 'place'], ["бюро'", 'bureau, office', 'sign'], ["парашю'т", 'parachute', 'thing', 'parashút'], ["сюрпри'з", 'surprise', 'fun'], ["чи'псы", 'crisps', 'food'], ["шофёр", 'driver (chauffeur)', 'people'],
    // lesson 6: ь ъ
    ['фильм', 'film', 'fun'], ["оте'ль", 'hotel', 'sign'], ["автомоби'ль", 'car (automobile)', 'thing'], ["контро'ль", 'control', 'sign'], ["па'льма", 'palm tree', 'thing'], ["альбо'м", 'album', 'thing'], ['гольф', 'golf', 'fun'],
    ["ию'ль", 'July', 'thing'], ["апре'ль", 'April', 'thing'], ['рубль', 'rouble', 'thing'], ['Кремль', 'the Kremlin', 'place'], ["компью'тер", 'computer', 'thing', 'kampyúter'], ["меда'ль", 'medal', 'thing'], ["календа'рь", 'calendar', 'thing'],
    ["шампу'нь", 'shampoo', 'thing'], ["бульва'р", 'boulevard', 'sign'], ["бульдо'г", 'bulldog', 'thing'], ["моде'ль", 'model', 'people'], ["Сиби'рь", 'Siberia', 'place'], ["объе'кт", 'object', 'thing']
  ];
  W = W.map(function (x) { var w = { ru: S(x[0]), en: x[1], cat: x[2] }; if (x[3]) w.tr = x[3]; return w; });

  var T = [
    ['шар', 'ball', 'жар', 'heat'], ["ми'шка", 'teddy bear', "мы'шка", 'little mouse'], ["у'гол", 'corner', "у'голь", 'coal'], ['мат', 'checkmate', 'мать', 'mother'],
    ['брат', 'brother', 'брать', 'to take'], ['ел', 'was eating', 'ель', 'fir tree'], ["то'чка", 'dot', "до'чка", 'daughter'], ["коза'", 'goat', "коса'", 'plait'], ['лук', 'onion', 'люк', 'hatch'],
    ['рад', 'glad', 'ряд', 'row'], ['нос', 'nose', 'нёс', 'was carrying'], ['быть', 'to be', 'бить', 'to hit'], ['мой', 'my (one thing)', "мои'", 'my (several)'], ['плач', 'crying', 'плащ', 'raincoat'],
    ["бо'чка", 'barrel', "по'чка", 'kidney'], ['том', 'volume (book)', 'дом', 'house'], ["гора'", 'mountain', "кора'", 'bark of a tree'], ['шить', 'to sew', 'жить', 'to live'], ['вес', 'weight', 'весь', 'whole'],
    ['цел', 'unharmed', 'цель', 'aim'], ['бой', 'battle', 'вой', 'howl'], ['бес', 'demon', 'вес', 'weight'], ['был', 'was', 'выл', 'was howling'], ["ба'ня", 'bathhouse', "Ва'ня", 'Vanya (a name)'], ['нить', 'thread', 'пить', 'to drink'],
    ["па'па", 'dad', "ла'па", 'paw'], ['дом', 'house', 'лом', 'scrap'], ["ча'ша", 'bowl', "ча'ща", 'thicket'], ["прошу'", 'I ask', "прощу'", 'I will forgive'], ['сел', 'sat down', 'съел', 'ate up'],
    ['год', 'year', 'код', 'code'], ['стал', 'became', 'сталь', 'steel'], ['вол', 'ox', 'вёл', 'was leading'], ['сон', 'dream', 'сом', 'catfish'],
    ['цех', 'workshop', 'чех', 'Czech man'], ['рот', 'mouth', 'пот', 'sweat']
  ].map(function (p) { return [{ ru: S(p[0]), en: p[1] }, { ru: S(p[2]), en: p[3] }]; });

  // syllables: the twelve consonants that can be hard or soft, then the ones that take fewer vowels
  var SY = [];
  'бвдзлмнпрстф'.split('').forEach(function (c) { 'аяоёуюыи'.split('').forEach(function (v) { SY.push({ t: c + v, c: c, v: v }); }); });
  'кгх'.split('').forEach(function (c) { 'аоуи'.split('').forEach(function (v) { SY.push({ t: c + v, c: c, v: v }); }); });

  /* Letters: a short English example for the sound, and the letters easily mixed up with it (ids of letters.js). */
  var AS = { a: 'as in father', k: 'as in skin', m: 'as in mum', o: 'as in more', t: 'as in stop', e: 'as in yes', v: 'as in van', n: 'as in no', r: 'rolled, as in Spanish', s: 'as in sun', u: 'oo, as in food',
    kh: 'as in loch', b: 'as in bat', g: 'as in go', d: 'as in day', z: 'as in zoo', i: 'ee, as in see', y: 'as in boy', l: 'as in full', p: 'as in spin', f: 'as in fun', zh: 's in pleasure', ts: 'as in cats', ch: 'as in chair',
    sh: 'as in shop', shch: 'a long soft sh', yy: 'ee, tongue pulled back', ee: 'as in met', yu: 'as in you', ya: 'as in yard', yo: 'as in yonder', soft: 'softens the letter before it', hard: 'a little wall, no sound' };
  var LOOK = { a: ['ya', 'o'], k: ['zh', 'kh'], m: ['i', 't'], o: ['s', 'yu', 'f'], t: ['g', 'p', 'm'], e: ['yo', 's', 'ee'], v: ['b', 'z', 'soft'], n: ['i', 'p', 'y'], r: ['f', 'ya', 'v'], s: ['ee', 'o', 'e'], u: ['ch', 'kh'],
    kh: ['zh', 'k', 'u'], b: ['v', 'soft', 'd'], g: ['t', 'p'], d: ['l', 'b'], z: ['ee', 'v', 's'], i: ['y', 'n', 'p'], y: ['i', 'n'], l: ['p', 'd'], p: ['n', 'l', 'i'], f: ['r', 'o'], zh: ['kh', 'k'], ts: ['shch', 'sh', 'ch'],
    ch: ['u', 'ts'], sh: ['shch', 'ts', 'i'], shch: ['sh', 'ts'], yy: ['soft', 'hard', 'i'], ee: ['s', 'z', 'e'], yu: ['o', 'u'], ya: ['a', 'r'], yo: ['e', 'o'], soft: ['hard', 'yy', 'b'], hard: ['soft', 'yy'] };
  var SETS = [['sh', 'shch', 'ts'], ['i', 'y', 'n', 'p'], ['soft', 'hard', 'yy'], ['v', 'b', 'soft'], ['s', 'ee', 'z'], ['zh', 'kh', 'k'], ['g', 't', 'p'], ['l', 'd', 'p'], ['o', 'yu', 'f'], ['e', 'yo'], ['ch', 'u', 'ts'], ['r', 'ya', 'f'], ['a', 'ya', 'o'], ['m', 'i', 't']];
  /* Never offered against each other: the same sound as far as a learner can hear or read. */
  var CLASH = { y: ['yy'], yy: ['y'], e: ['ee'], ee: ['e'] };
  var STROKE = { y: 'The little cap comes last.', yo: 'The two dots come last.', ts: 'Finish with the little tail.', shch: 'Finish with the little tail.', yy: 'Two pieces: the rounded one first, then the line.', i: 'Down, up, down, like a backwards N.', zh: 'One line down the middle, arms on both sides.' };
  var HAND = { t: 'By hand and in italics the small one looks like an English m.', d: 'By hand and in italics the small one looks like an English g.', i: 'By hand and in italics it looks like an English u.', p: 'By hand and in italics it looks like an English n.', g: 'By hand and in italics it looks like a backwards s.', v: 'By hand it has a tall loop, like an English b in joined writing.' };
  var out = { words: W, twins: T, syll: SY, as: AS, look: LOOK, sets: SETS, clash: CLASH, stroke: STROKE, hand: HAND };
  if (typeof module !== 'undefined' && module.exports) module.exports = out;
  else root.RU_ABC = out;
})(this);
