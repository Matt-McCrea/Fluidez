/* Áptaista: the letter games' own data (docs/alphabet-games.md), written by hand
 * from docs/greek/research-script.md sections 1 and 3 to 6. Greek is written as
 * printed, with its tonos. EL.translit gives every sound line, using its own list
 * of words the rules would get wrong (EL.WORDS).
 *   words: [Greek, English, kind]: the sign words of section 3, all of them, words an
 *     English speaker can work out once the letters are read. Kinds: sign, food,
 *     place, thing, people, fun. They come in the order of the lesson after which
 *     they can be read (EL.lesson); reading items for the two dots follow (kind null).
 *   steps, rules: the path, a few letters or one sound rule at a time, and the rules'
 *     cards. rules[r].n is the lesson of the letters course that teaches it too.
 *   twins: word pairs told apart by the tonos or by one letter. homophones: pairs of the
 *     same sound and another spelling, told apart by meaning only.
 *   syll: syllables for Listen. as: a short sound example per letter. look, sets:
 *     look-alikes. clash: letters with the same sound, never offered against each
 *     other. stroke: how to write each letter, one line. hand: handwriting notes.
 *   small, caps: numbered strokes for Write, as in Svobodno (each stroke a list of
 *     points on a box of 1 by 1 round the letter's ink, y downwards, in order).
 *   keyboard: the standard Greek layout. ex: example words per letter. */
(function (root) {
  var W = [
    // lesson 1: α ε ι κ μ ο τ
    ['κακάο', 'cocoa', 'food'], ['κόμμα', 'comma; political party', 'thing'], ['τομάτα', 'tomato (another spelling)', 'food'],
    // lesson 2: η ν ρ υ χ β
    ['Αμερική', 'America', 'place'], ['βέτο', 'veto', 'thing'], ['βιτρίνα', 'shop window', 'sign'], ['βότκα', 'vodka', 'food'],
    ['κάμερα', 'camera', 'thing'], ['καράτε', 'karate', 'fun'], ['καρότο', 'carrot', 'food'], ['Κίνα', 'China', 'place'],
    ['κρέμα', 'cream (for skin)', 'thing'], ['Κρήτη', 'Crete', 'place'], ['Κροατία', 'Croatia', 'place'], ['μετρό', 'metro, underground', 'sign'],
    ['μηχανή', 'machine; motorbike', 'thing'], ['μίνι μάρκετ', 'minimarket, corner shop', 'sign'], ['Νέα Υόρκη', 'New York', 'place'], ['ταβέρνα', 'taverna', 'sign'],
    ['τραμ', 'tram', 'sign'], ['τρένο', 'train', 'sign'],
    // lesson 3: γ δ θ λ π σ
    ['αεροπλάνο', 'aeroplane', 'thing'], ['Αθήνα', 'Athens', 'place'], ['αθλητής', 'athlete', 'people'], ['ακαδημία', 'academy', 'sign'],
    ['Ακρόπολη', 'Acropolis', 'place'], ['Αλβανία', 'Albania', 'place'], ['ανάλυση', 'analysis', 'thing'], ['αρχιτέκτονας', 'architect', 'people'],
    ['ασανσέρ', 'lift, elevator', 'sign'], ['Ασία', 'Asia', 'place'], ['Βερολίνο', 'Berlin', 'place'], ['Γερμανία', 'Germany', 'place'],
    ['γορίλας', 'gorilla', 'thing'], ['γύρος', 'gyros', 'food'], ['Δανία', 'Denmark', 'place'], ['δημοκρατία', 'democracy', 'thing'],
    ['δράμα', 'drama', 'fun'], ['ελικόπτερο', 'helicopter', 'thing'], ['Ελλάδα', 'Greece', 'place'], ['εσπρέσο', 'espresso', 'food'],
    ['θέατρο', 'theatre', 'thing'], ['θέμα', 'theme, topic', 'thing'], ['Θεσσαλονίκη', 'Thessaloniki', 'place'], ['ιδέα', 'idea', 'thing'],
    ['Ινδία', 'India', 'place'], ['ιπποπόταμος', 'hippopotamus', 'thing'], ['Ιρλανδία', 'Ireland', 'place'], ['Ισλανδία', 'Iceland', 'place'],
    ['Ισπανία', 'Spain', 'place'], ['ιστορία', 'history; story', 'thing'], ['Ιταλία', 'Italy', 'place'], ['καμήλα', 'camel', 'thing'],
    ['Καναδάς', 'Canada', 'place'], ['καραμέλα', 'sweet, caramel', 'food'], ['κιθάρα', 'guitar', 'fun'], ['κλινική', 'clinic', 'sign'],
    ['κρίση', 'crisis', 'thing'], ['Κύπρος', 'Cyprus', 'place'], ['λεμόνι', 'lemon', 'food'], ['λεμονάδα', 'lemonade', 'food'],
    ['Λισαβόνα', 'Lisbon', 'place'], ['Λονδίνο', 'London', 'place'], ['Μαδρίτη', 'Madrid', 'place'], ['μαθηματικά', 'mathematics', 'thing'],
    ['μέθοδος', 'method', 'thing'], ['Μόσχα', 'Moscow', 'place'], ['μοτοσικλέτα', 'motorcycle', 'thing'], ['Μύκονος', 'Mykonos', 'place'],
    ['Νορβηγία', 'Norway', 'place'], ['όπερα', 'opera', 'fun'], ['Ολλανδία', 'Holland, the Netherlands', 'place'], ['ομελέτα', 'omelette', 'food'],
    ['ορχήστρα', 'orchestra', 'fun'], ['πάνθηρας', 'panther', 'thing'], ['Παρίσι', 'Paris', 'place'], ['πατάτα', 'potato', 'food'],
    ['πίτα', 'pitta, pie', 'food'], ['πιλότος', 'pilot', 'people'], ['πιπέρι', 'pepper', 'food'], ['πλανήτης', 'planet', 'thing'],
    ['πολιτική', 'politics', 'thing'], ['Πορτογαλία', 'Portugal', 'place'], ['πρόβλημα', 'problem', 'thing'], ['πρόγραμμα', 'programme, timetable', 'thing'],
    ['Ρόδος', 'Rhodes', 'place'], ['σαλάτα', 'salad', 'food'], ['σαλόνι', 'living room', 'thing'], ['Σερβία', 'Serbia', 'place'],
    ['σινεμά', 'cinema', 'sign'], ['σκι', 'skiing', 'fun'], ['σοκολάτα', 'chocolate', 'food'], ['σορτς', 'shorts', 'thing'],
    ['Σπάρτη', 'Sparta', 'place'], ['σύστημα', 'system', 'thing'], ['ταραμοσαλάτα', 'taramasalata', 'food'], ['τένις', 'tennis', 'fun'],
    ['τεχνολογία', 'technology', 'thing'], ['τηλεόραση', 'television', 'thing'], ['τίγρη', 'tiger', 'thing'], ['τοστ', 'toasted sandwich', 'food'],
    // lesson 4: ζ ξ φ ψ ω
    ['Αφρική', 'Africa', 'place'], ['βίζα', 'visa', 'thing'], ['Βραζιλία', 'Brazil', 'place'], ['γαλαξίας', 'galaxy', 'thing'],
    ['γεωγραφία', 'geography', 'thing'], ['δελφίνι', 'dolphin', 'thing'], ['έξοδος', 'exit', 'sign'], ['ζέβρα', 'zebra', 'thing'],
    ['Ιαπωνία', 'Japan', 'place'], ['καφές', 'coffee', 'food'], ['κινηματογράφος', 'cinema (the formal word)', 'sign'], ['κωμωδία', 'comedy', 'fun'],
    ['μασάζ', 'massage', 'sign'], ['Μεξικό', 'Mexico', 'place'], ['μικρόφωνο', 'microphone', 'thing'], ['Παρθενώνας', 'Parthenon', 'place'],
    ['Πολωνία', 'Poland', 'place'], ['Ρώμη', 'Rome', 'place'], ['Ρωσία', 'Russia', 'place'], ['σεφ', 'chef', 'people'],
    ['Σκωτία', 'Scotland', 'place'], ['ταξί', 'taxi', 'sign'], ['τηλέφωνο', 'telephone', 'thing'], ['τραγωδία', 'tragedy', 'fun'],
    ['φέτα', 'feta (cheese)', 'food'], ['φιλέτο', 'fillet', 'food'], ['φιλοσοφία', 'philosophy', 'thing'], ['Φινλανδία', 'Finland', 'place'],
    ['φραπέ', 'frappé, iced coffee', 'food'], ['φυσική', 'physics', 'thing'], ['φωτογράφος', 'photographer', 'people'], ['φωτογραφία', 'photograph', 'thing'],
    ['ψυχολογία', 'psychology', 'thing'],
    // lesson 5: the vowel pairs and the glide
    ['αεροδρόμιο', 'airport', 'sign'], ['Αίγυπτος', 'Egypt', 'place'], ['βανίλια', 'vanilla', 'food'], ['Βιέννη', 'Vienna', 'place'],
    ['βιολογία', 'biology', 'thing'], ['Βουλγαρία', 'Bulgaria', 'place'], ['γιαούρτι', 'yoghurt', 'food'], ['γυμναστήριο', 'gym', 'sign'],
    ['Δουβλίνο', 'Dublin', 'place'], ['ενέργεια', 'energy', 'thing'], ['Καλιφόρνια', 'California', 'place'], ['καφετέρια', 'café, coffee bar', 'sign'],
    ['κουζίνα', 'kitchen', 'thing'], ['κροκόδειλος', 'crocodile', 'thing'], ['μαγιονέζα', 'mayonnaise', 'food'], ['μακαρόνια', 'macaroni, pasta', 'food'],
    ['μακιγιάζ', 'make-up', 'thing'], ['μαραθώνιος', 'marathon (the race)', 'fun'], ['μενού', 'menu', 'sign'], ['μουσακάς', 'moussaka', 'food'],
    ['μουσείο', 'museum', 'sign'], ['μουσική', 'music', 'fun'], ['μουστάρδα', 'mustard', 'food'], ['οικονομία', 'economy', 'thing'],
    ['ούζο', 'ouzo', 'food'], ['ουίσκι', 'whisky', 'food'], ['Ουκρανία', 'Ukraine', 'place'], ['πιάνο', 'piano', 'fun'],
    ['πούλμαν', 'coach', 'sign'], ['πουλόβερ', 'pullover, jumper', 'thing'], ['ραδιόφωνο', 'radio', 'thing'], ['ρεσεψιόν', 'reception desk', 'sign'],
    ['Ρουμανία', 'Romania', 'place'], ['σάουνα', 'sauna', 'sign'], ['σανδάλια', 'sandals', 'thing'], ['σκούτερ', 'scooter', 'thing'],
    ['σούπα', 'soup', 'food'], ['σουβλάκι', 'souvlaki', 'food'], ['Σουηδία', 'Sweden', 'place'], ['σουπερμάρκετ', 'supermarket', 'sign'],
    ['στάδιο', 'stadium', 'sign'], ['τούνελ', 'tunnel', 'thing'], ['τουαλέτα', 'toilet', 'sign'], ['τουρίστας', 'tourist', 'people'],
    ['χαλούμι', 'halloumi', 'food'], ['χημεία', 'chemistry', 'thing'],
    // lesson 6: αυ ευ, the diaeresis
    ['Αυστραλία', 'Australia', 'place'], ['Αυστρία', 'Austria', 'place'], ['βόλεϊ', 'volleyball', 'fun'], ['δεινόσαυρος', 'dinosaur', 'thing'],
    ['ευρώ', 'euro', 'sign'], ['Ευρώπη', 'Europe', 'place'], ['κέικ', 'cake', 'food'], ['Ταϊλάνδη', 'Thailand', 'place'],
    ['τρόλεϊ', 'trolleybus', 'sign'],
    // lesson 7: μπ ντ γκ γγ τσ τζ
    ['Αγγλία', 'England', 'place'], ['Αργεντινή', 'Argentina', 'place'], ['βαλίτσα', 'suitcase', 'thing'], ['βίντεο', 'video', 'thing'],
    ['γκαλερί', 'art gallery', 'sign'], ['γκαράζ', 'garage', 'sign'], ['γκολ', 'goal', 'fun'], ['γκολφ', 'golf', 'fun'],
    ['ελέφαντας', 'elephant', 'thing'], ['ίντερνετ', 'internet', 'thing'], ['κάμπινγκ', 'campsite', 'sign'], ['καγκουρό', 'kangaroo', 'thing'],
    ['καπουτσίνο', 'cappuccino', 'food'], ['κέτσαπ', 'ketchup', 'food'], ['λάμπα', 'lamp, light bulb', 'thing'], ['μπάνιο', 'bathroom; a swim', 'sign'],
    ['μπάσκετ', 'basketball', 'fun'], ['μπακλαβάς', 'baklava', 'food'], ['μπαλέτο', 'ballet', 'fun'], ['μπαλκόνι', 'balcony', 'thing'],
    ['μπανάνα', 'banana', 'food'], ['μπαρ', 'bar', 'sign'], ['μπαταρία', 'battery', 'thing'], ['μπικίνι', 'bikini', 'thing'],
    ['μπισκότο', 'biscuit', 'food'], ['μπότες', 'boots', 'thing'], ['μπουτίκ', 'boutique', 'sign'], ['μπύρα', 'beer', 'food'],
    ['ντομάτα', 'tomato', 'food'], ['ντους', 'shower', 'sign'], ['Ολυμπία', 'Olympia', 'place'], ['ομπρέλα', 'umbrella', 'thing'],
    ['πάρκινγκ', 'car park', 'sign'], ['πίτσα', 'pizza', 'food'], ['πιγκουίνος', 'penguin', 'thing'], ['πιτζάμες', 'pyjamas', 'thing'],
    ['πιτσαρία', 'pizzeria', 'sign'], ['ρετσίνα', 'retsina', 'food'], ['σάντουιτς', 'sandwich', 'food'], ['σαμπουάν', 'shampoo', 'thing'],
    ['Σαντορίνη', 'Santorini', 'place'], ['σπαγγέτι', 'spaghetti', 'food'], ['τζατζίκι', 'tzatziki', 'food'], ['τζιν', 'gin; jeans', 'food'],
    ['τζιπ', 'jeep', 'thing'], ['τσάι', 'tea', 'food'], ['χάμπουργκερ', 'hamburger', 'food'],
    // reading items for the two dots and a split pair (section 4.2)
    ['κοροϊδεύω', 'I tease, I make fun of', null], ['Μαΐου', 'of May (in dates)', null], ['προϋπόθεση', 'condition, prerequisite', null], ['αϋπνία', 'sleeplessness', null],
    ['λαϊκός', 'popular, folk', null], ['αϊτός', 'eagle', null], ['καΐκι', 'caique, a fishing boat', null], ['ρολόι', 'clock, watch', null],
    ['Κάιρο', 'Cairo', null], ['κομπολόι', 'worry beads', null]
  ];
  W = W.map(function (x) { var w = { el: x[0], en: x[1], cat: x[2] }; return w; });

  /* Twins, for Look-alikes: two real words told apart by the tonos alone, or by one letter. */
  var T = [
    ['πότε', 'when?', 'ποτέ', 'never'], ['πού', 'where?', 'που', 'that, which'], ['πώς', 'how?', 'πως', 'that (he said that)'], ['ή', 'or', 'η', 'the (feminine)'],
    ['γέρος', 'old man', 'γερός', 'sturdy, strong'], ['νόμος', 'law', 'νομός', 'prefecture'], ['θόλος', 'dome', 'θολός', 'cloudy, murky'], ['άλλα', 'other things', 'αλλά', 'but'],
    ['μόνο', 'only', 'μονό', 'single; odd (number)'], ['κάλος', 'corn (on the foot)', 'καλός', 'good'], ['όρος', 'term, condition', 'ορός', 'serum; drip'],
    ['ώμος', 'shoulder', 'ωμός', 'raw'], ['πάρα', 'very (πάρα πολύ)', 'παρά', 'but; to (the hour)'],
    ['χώρος', 'space, room', 'χορός', 'dance'], ['ένα', 'one', 'Εύα', 'Eva, a name']
  ].map(function (p) { return [{ el: p[0], en: p[1] }, { el: p[2], en: p[3] }]; });
  /* Homophones, for Sounds and spellings: the same sound, another spelling and meaning. They are
   * told apart by their meaning only, so they are never heard against each other. */
  var HOMO = [
    ['λίρα', 'pound (money)', 'λύρα', 'lyre'], ['κλείνω', 'I close', 'κλίνω', 'I lean'], ['τείχος', 'city wall', 'τοίχος', 'wall (of a room)'],
    ['αυτή', 'she, this one', 'αυτοί', 'they'], ['πολύ', 'very, much', 'πολλοί', 'many'], ['η', 'the (one, feminine)', 'οι', 'the (several)'],
    ['χέρι', 'hand', 'χαίρει', 'he or she is glad'], ['φύλο', 'sex, gender', 'φύλλο', 'leaf; sheet'], ['κόμμα', 'comma; party', 'κώμα', 'coma']
  ].map(function (p) { return [{ el: p[0], en: p[1] }, { el: p[2], en: p[3] }]; });

  /* Syllables for Listen: each consonant with α ε ι ο ου. */
  var SY = [];
  'βγδζθκλμνξπρστφχψ'.split('').forEach(function (c) { ['α', 'ε', 'ι', 'ο', 'ου'].forEach(function (v) { SY.push({ t: c + v, c: c, v: v }); }); });

  /* Letters: a short English example for the sound, and the letters easily mixed up with it (ids of letters.js). */
  var AS = { a: 'as in father, short', e: 'as in met', i: 'ee, as in see, short', k: 'as in skin', m: 'as in mum', o: 'as in lot', t: 'as in stop',
    ii: 'ee, the same as ι', n: 'as in no', r: 'a tapped r', y: 'ee, the same as ι', kh: 'as in loch; h before e and i', v: 'as in van',
    g: 'a soft gargle; y before e and i', dh: 'th as in this', th: 'th as in thin', l: 'as in leaf', p: 'as in spin', s: 'as in sun; z before β γ δ λ μ ν ρ',
    z: 'as in zoo', ks: 'as in box', f: 'as in fun', ps: 'as in lapse', oo: 'o, the same as ο' };
  var LOOK = { a: ['l', 'dh'], e: ['ks', 'z', 's'], i: ['t', 'l'], k: ['kh'], m: ['y', 'n'], o: ['s', 'th', 'oo'], t: ['g', 'p', 'i'],
    ii: ['n', 'm'], n: ['y', 'g', 'ii'], r: ['f', 'o'], y: ['n', 'm', 'g'], kh: ['k', 'l'], v: ['th', 'z'],
    g: ['n', 'y', 'p'], dh: ['l', 'a', 's'], th: ['o', 'v'], l: ['dh', 'a', 'kh'], p: ['g', 't', 'n'], s: ['o', 'z', 'oo'],
    z: ['ks', 's', 'e'], ks: ['e', 'z'], f: ['ps', 'r'], ps: ['f', 'y'], oo: ['o', 's'] };
  var SETS = [['n', 'y'], ['n', 'g'], ['ii', 'n'], ['e', 'ks', 'z'], ['z', 's'], ['o', 's', 'oo'], ['f', 'ps'], ['kh', 'k'], ['m', 'y'], ['th', 'o'],
    ['l', 'dh', 'a'], ['g', 'p', 't'], ['e', 's', 'ks'], ['v', 'th']];
  /* Never offered against each other: the same sound (ι η υ say i, ο ω say o). */
  var CLASH = { i: ['ii', 'y'], ii: ['i', 'y'], y: ['i', 'ii'], o: ['oo'], oo: ['o'] };
  var STROKE = { a: 'The round part first, then the stroke down on the right.', v: 'One stroke from below the line: up the stem, round the top bowl, round the lower one.',
    g: 'The left arm down to the point, then the right arm, and on below the line.', dh: 'The hook at the top first, then round the bowl.', e: 'One stroke from the top: a small c, then a bigger one under it.',
    z: 'One stroke: a short bar at the top, down to the left, along, then a hook below the line.', ii: 'The short stem, then over the top and down below the line.',
    th: 'A tall oval from the top, round to the left, then the bar across.', i: 'One stroke down, with a little flick at the end.', k: 'The stem, then the arm, then the leg.',
    l: 'The long stroke from top left down to the right, then the short leg.', m: 'The long left leg down below the line, then the u shape, then a short stroke down.',
    n: 'From a small hook at the top left down to a point, then up to the right.', ks: 'The cap, then two small bowls to the left, then down below the line with a hook.',
    o: 'Once round, from the top.', p: 'The bar, then the two legs.', r: 'One stroke from below the line: up, then round the bowl to close it.',
    s: 'The flag at the top right first, then round the circle.', t: 'The bar, then the stem down with a little flick.', y: 'One stroke: down, round the bottom, up.',
    kh: 'Two lines that cross, the first from top left.', f: 'The ring, then the long stem through it.', ps: 'The cup, then the long stem through it.',
    oo: 'One stroke: two round parts side by side, open at the top.' };
  var HAND = { v: 'By hand it starts below the line and goes up: the tail below the line is what makes it β, not B.', z: 'By hand: no bowls, one stroke and a tail below the line. Not an English z.',
    ks: 'By hand: a cap on top, two small bowls, and a tail below the line. Without the cap or the tail it reads as ε.', th: 'By hand it is as tall as a capital, not the height of ο.',
    r: 'By hand it starts at the bottom of the tail, below the line: not an English p.', m: 'By hand the long tail is on the left, below the line. It is never a u.',
    n: 'By hand it is pointed at the bottom; υ is round there.', y: 'By hand it is round at the bottom; ν is pointed.', ii: 'By hand its right leg runs below the line; an n stops on the line.',
    e: 'By hand: a small c on a bigger c, like a backwards 3. Not an English e.', s: 'σ inside a word; at the end of a word it is ς, a c with a tail below the line.' };
  /* What the chart calls a letter with two sounds. */
  var SHORT = { kh: 'kh, h', g: 'gh, y', s: 's, z' };
  /* What a letter's card and page say below its sound line (letters.js say, less what the sound line
   * already says): '' when the sound line says it all. */
  var SAY = { a: '', e: 'Never the ee of be.', i: '', k: 'No puff of air after it. Before e and i it moves forward, as in key.',
    m: 'The small one has a tail at the left: it is not a u.', o: 'Rounder than in English, and never oh.',
    t: 'No puff of air after it. The tongue touches the back of the teeth.', ii: 'Looks like H or n, but says ee.',
    r: 'Looks like P or p. One flick of the tongue tip, as in Scottish very.', y: 'Looks like Y or u, but says ee.',
    dh: 'Never d.', th: '', l: 'A clear l, even at the end of a syllable.', p: 'No puff of air after it.',
    s: 'At the end of a word it is written ς: the same letter.', z: 'Never dz or ts.', ks: 'Even at the start of a word.', f: '',
    ps: 'Even at the start of a word: ψωμί is psomí.', oo: 'Not long.' };
  /* Example words per letter, readable as early as the letter is. */
  var EX = { a: [['μάτι', 'eye'], ['κακάο', 'cocoa']], e: [['μετά', 'after'], ['τότε', 'then']], i: [['κάτι', 'something'], ['τι', 'what']],
    k: [['κότα', 'hen'], ['κακάο', 'cocoa']], m: [['μάτι', 'eye'], ['ακόμα', 'still, yet']], o: [['κότα', 'hen'], ['τότε', 'then']], t: [['τότε', 'then'], ['μετά', 'after']],
    ii: [['Κρήτη', 'Crete'], ['μηχανή', 'machine']], n: [['νερό', 'water'], ['τρένο', 'train']], r: [['μέρα', 'day'], ['νερό', 'water']], y: [['νύχτα', 'night'], ['μύτη', 'nose']],
    kh: [['όχι', 'no'], ['χέρι', 'hand'], ['νύχτα', 'night']], v: [['ταβέρνα', 'taverna'], ['βιτρίνα', 'shop window']],
    g: [['γάλα', 'milk'], ['γέρος', 'old man']], dh: [['δέκα', 'ten'], ['Ελλάδα', 'Greece']], th: [['θέατρο', 'theatre'], ['θάλασσα', 'sea']],
    l: [['γάλα', 'milk'], ['καλημέρα', 'good morning']], p: [['πατάτα', 'potato'], ['καλησπέρα', 'good evening']], s: [['σαλάτα', 'salad'], ['κόσμος', 'world; people']],
    z: [['ζάχαρη', 'sugar'], ['βίζα', 'visa']], ks: [['ταξί', 'taxi'], ['έξι', 'six']], f: [['φίλος', 'friend'], ['εφτά', 'seven']],
    ps: [['ψωμί', 'bread'], ['ψάρι', 'fish']], oo: [['ώρα', 'hour; time'], ['τώρα', 'now']] };

  /* THE PATH (research-script.md 1.1). Steps in teaching order: a few letters, or a sound rule.
   * The first step mixes vowels and consonants, so that its cards can show real words made of its own letters (κότα, κακάο). */
  var STEPS = [
    { l: ['a', 'o', 'k', 't'] }, { l: ['e', 'i', 'm'] }, { r: ['tonos'] }, { r: ['double'] },
    { l: ['n', 'r'] }, { l: ['ii', 'y'], r: ['isound'] }, { l: ['kh', 'v'], r: ['khsoft'] },
    { l: ['p', 'l', 's'], r: ['final'] }, { l: ['g', 'dh', 'th'], r: ['gsoft', 'th2'] }, { r: ['sz'] },
    { l: ['z', 'ks'] }, { l: ['f', 'ps', 'oo'], r: ['osound'] }, { r: ['hand'] },
    { r: ['ai', 'eioi'] }, { r: ['ou'] }, { r: ['glide'] }, { r: ['avev'] }, { r: ['split'] },
    { r: ['mb'] }, { r: ['ng'] }, { r: ['tsdz'] }, { r: ['caps', 'punct'] }, { r: ['enclitic'] }
  ];
  /* Rules: n = the lesson of the course that teaches it as well; ex = [Greek, said, English]. */
  var RULES = {
    tonos: { t: 'The accent', n: 1, say: ['A word of two syllables or more leans on one vowel: it is said a little louder and longer. Greek marks it with an accent, the tonos: *μάτι*.', 'Every such word carries it, in print and by hand. Words of one syllable carry none: *το*, *με*.'], ex: [['μάτι', 'máti', 'eye'], ['μετά', 'metá', 'after']] },
    double: { t: 'Double letters', n: 1, say: ['Two of the same letter are said as one: *κόμμα* is kóma.'], ex: [['κόμμα', 'kóma', 'comma']] },
    isound: { t: 'Three letters for ee', n: 2, say: ['*ι*, *η* and *υ* all say the same short ee. Only the spelling tells words apart.', 'Greek has no long vowels: *η* is never long.'], ex: [['Κρήτη', 'Kríti', 'Crete'], ['μύτη', 'míti', 'nose']] },
    khsoft: { t: 'Two sounds of χ', n: 2, say: ['Before a, o and u, and before a consonant, *χ* is the ch of loch: *νύχτα* níkhta.', 'Before e and i it is a soft h, as in huge: *χέρι* héri, *όχι* óhi.'], ex: [['χέρι', 'héri', 'hand'], ['νύχτα', 'níkhta', 'night']] },
    final: { t: 'σ at the end: ς', n: 3, say: ['At the end of a word *σ* is written *ς*. It is the same letter and the same sound.'], ex: [['καλός', 'kalós', 'good'], ['τέλος', 'télos', 'end']] },
    gsoft: { t: 'Two sounds of γ', n: 3, say: ['Before e and i, *γ* is the y of yes: *γέρος* yéros.', 'Before a, o and u, and before a consonant, it is a g that never closes, a soft gargle, written gh: *γάλα* ghála.'], ex: [['γέρος', 'yéros', 'old man'], ['γάλα', 'ghála', 'milk']] },
    th2: { t: 'Two kinds of th', n: 3, say: ['*δ* is the th of this, written dh. It is never d.', '*θ* is the th of thin. Hold a hand to your throat: *δ* buzzes, *θ* does not.'], ex: [['δέκα', 'dhéka', 'ten'], ['θέατρο', 'théatro', 'theatre']] },
    sz: { t: 'σ said z', n: 3, say: ['Before *β γ δ λ μ ν ρ*, *σ* says z: *κόσμος* kózmos. Before *ζ*, when you meet it, too.', 'Everywhere else it is s, even between vowels.'], ex: [['κόσμος', 'kózmos', 'world; people'], ['Ισλανδία', 'Izlandhía', 'Iceland']] },
    osound: { t: 'Two letters for o', n: 4, say: ['*ο* and *ω* say the same short o. *ω* is not long.'], ex: [['ώρα', 'óra', 'hour; time'], ['τώρα', 'tóra', 'now']] },
    hand: { t: 'Handwriting', n: 8, say: ['By hand, small Greek letters look much like print.', 'Watch the tails below the line: *β* starts below it, *ρ* too, *μ* has its tail on the left, and *ζ* and *ξ* end in a hook. *ν* is pointed at the bottom, *υ* is round.'], hand: 'βζξθρμνυη' },
    ai: { t: 'αι says e', n: 5, say: ['*αι* is one vowel: e, the same as *ε*. *ναι*, yes, is ne.', 'The accent goes on its second letter: *παιδί*, but *Αίγυπτος*.'], ex: [['ναι', 'ne', 'yes'], ['παιδί', 'pedhí', 'child']] },
    eioi: { t: 'ει and οι say i', n: 5, say: ['*ει* and *οι* are one vowel each: i. So i has five spellings: *ι η υ ει οι*.', 'The accent goes on the second letter: *είναι* íne.'], ex: [['είναι', 'íne', 'is, are'], ['οικονομία', 'ikonomía', 'economy']] },
    ou: { t: 'ου says ou', n: 5, say: ['*ου* is one vowel, the oo of food, written ou: *σούπα* soúpa.', '*πού*, where?, keeps its accent to tell it from *που*, that.'], ex: [['σούπα', 'soúpa', 'soup'], ['πού', 'poú', 'where?']] },
    glide: { t: 'The gliding i', n: 5, say: ['An i with no accent, after a consonant and before a vowel, glides into a y: *πιάτο* pyáto. The word loses a syllable: *μια* is mya.', 'After *γ* only the y is left: *γεια* ya, *γιατί* yatí. Such words of one syllable carry no accent.'], ex: [['μια', 'mya', 'one, a'], ['πιάτο', 'pyáto', 'plate'], ['γεια', 'ya', 'hi, bye']] },
    avev: { t: 'αυ and ευ', n: 6, say: ['Before a vowel or *β γ δ ζ λ μ ν ρ*, *αυ* and *ευ* say av and ev: *Ευρώπη* Evrópi.', 'Before *θ κ ξ π σ τ φ χ ψ*, and at the end of a word, they say af and ef: *αυτό* aftó.'], ex: [['αυτό', 'aftó', 'this, it'], ['Ευρώπη', 'Evrópi', 'Europe']] },
    split: { t: 'The two dots', n: 6, say: ['Two dots on *ϊ* or *ϋ* keep it apart from the vowel before: *κοροϊδεύω* is ko ro i dhé vo.', 'An accent on the first of two vowels does the same: *ρολόι* rolói, *κέικ* kéik.'], ex: [['κοροϊδεύω', 'koroïdhévo', 'I tease'], ['ρολόι', 'rolói', 'clock, watch']] },
    mb: { t: 'μπ ντ γκ: b, d, g', n: 7, say: ['Greek writes b as *μπ*, d as *ντ*, g as *γκ*. At the start of a word, after a consonant and at the end they say b, d, g: *μπύρα* bíra.', 'Between vowels they say mb, nd, ng: *πέντε* pénde. A plain d there is fine too.'], ex: [['μπύρα', 'bíra', 'beer'], ['πέντε', 'pénde', 'five']] },
    ng: { t: 'γγ and γχ', n: 7, say: ['*γγ* says ng: *Αγγλία* Anglía. *γχ* says nkh: *έλεγχος* élenkhos.', 'One common word breaks the rule: *συγγνώμη*, sorry, is sighnómi.'], ex: [['Αγγλία', 'Anglía', 'England'], ['έλεγχος', 'élenkhos', 'check, control']] },
    tsdz: { t: 'τσ and τζ', n: 7, say: ['*τσ* is one sound, ts: *πίτσα* pítsa. *τζ* is dz: *τζατζίκι* dzadzíki.'], ex: [['πίτσα', 'pítsa', 'pizza'], ['τζατζίκι', 'dzadzíki', 'tzatziki']] },
    caps: { t: 'Capitals', n: 8, say: ['Words in capitals drop the accent: *ΑΘΗΝΑ*, *ΕΞΟΔΟΣ*. Read them as the words you know.', 'The two dots stay, and come in where a dropped accent kept a pair apart: *τσάι* is *ΤΣΑΪ*. A capital first letter has its accent at its upper left: *Άννα*.'], ex: [['ΕΞΟΔΟΣ', 'éksodhos', 'exit'], ['ΤΣΑΪ', 'tsái', 'tea']] },
    punct: { t: 'The Greek question mark', n: 8, say: ['*;* is the Greek question mark: *Τι κάνεις;* How are you?', 'The raised dot *·* is the semicolon.'], ex: [['Τι κάνεις;', 'Ti kánis?', 'How are you?']] },
    enclitic: { t: 'Two accents', n: 8, say: ['Before *μου*, *σου*, *του*, *μας*, *σας* and *τους*, a word stressed three syllables from the end takes a second accent on its last syllable: *το όνομά μου*, my name.', 'The first accent is still the main stress.'], ex: [['το όνομά μου', 'to ónomá mou', 'my name']] }
  };
  /* Words the letter games leave out. */
  var OUT = {};

  /* Strokes, numbered in order: small letters and capitals. Snapped to the letter's own ink when drawn. */
  var SMALL = {
    a: [[[.8,.18],[.45,0],[.08,.3],[.08,.75],[.45,1],[.8,.75]],[[.92,0],[.84,.6],[.98,1]]],
    v: [[[.15,1],[.15,.2],[.35,0],[.7,.05],[.75,.25],[.5,.42],[.25,.44],[.55,.46],[.85,.6],[.75,.78],[.4,.8],[.15,.72]]],
    g: [[[.02,.05],[.25,.05],[.5,.6],[.5,1]],[[.98,0],[.5,.6]]],
    dh: [[[.85,.05],[.5,0],[.3,.15],[.55,.38],[.9,.62],[.75,.95],[.4,1],[.1,.8],[.2,.5],[.55,.38]]],
    e: [[[.9,.12],[.6,0],[.2,.1],[.25,.4],[.55,.5],[.2,.55],[.05,.8],[.45,1],[.9,.88]]],
    z: [[[.2,0],[.85,0],[.3,.35],[.05,.65],[.3,.8],[.75,.82],[.7,1],[.5,1]]],
    ii: [[[.1,.05],[.1,.72]],[[.1,.25],[.4,.02],[.8,.1],[.85,.4],[.85,1]]],
    th: [[[.5,0],[.08,.25],[.08,.75],[.5,1],[.92,.75],[.92,.25],[.5,0]],[[.1,.5],[.9,.5]]],
    i: [[[.4,0],[.4,.85],[.7,1]]],
    k: [[[.12,0],[.12,1]],[[.85,0],[.15,.6]],[[.4,.4],[.9,1]]],
    l: [[[.1,0],[.3,.05],[.95,1]],[[.55,.4],[.05,1]]],
    m: [[[.12,0],[.12,1]],[[.12,.55],[.3,.75],[.6,.75],[.85,.5],[.85,0]],[[.85,.4],[.85,.72],[.98,.78]]],
    n: [[[0,.1],[.15,.02],[.45,1],[.75,.4],[.95,0]]],
    ks: [[[.15,.02],[.8,.02],[.3,.12],[.3,.3],[.7,.35],[.2,.42],[.1,.62],[.4,.76],[.75,.8],[.7,1],[.5,.98]]],
    o: [[[.5,0],[.06,.5],[.5,1],[.94,.5],[.5,0]]],
    p: [[[0,.05],[1,.05]],[[.3,.05],[.25,1]],[[.75,.05],[.75,.9],[.9,1]]],
    r: [[[.15,1],[.15,.4],[.3,.1],[.55,0],[.85,.15],[.9,.45],[.65,.72],[.35,.72],[.15,.55]]],
    s: [[[.95,.02],[.5,.02],[.1,.3],[.08,.7],[.45,1],[.85,.8],[.85,.3],[.5,.05]]],
    t: [[[0,.05],[1,.05]],[[.5,.05],[.45,.85],[.7,1]]],
    y: [[[.05,.05],[.1,.6],[.5,1],[.9,.6],[.95,.05]]],
    f: [[[.45,.25],[.08,.4],[.1,.68],[.5,.78],[.9,.65],[.9,.38],[.55,.25]],[[.5,0],[.5,1]]],
    kh: [[[0,0],[1,1]],[[1,0],[0,1]]],
    ps: [[[.02,.05],[.1,.5],[.5,.72],[.9,.5],[.98,.05]],[[.5,0],[.5,1]]],
    oo: [[[.25,.05],[.05,.5],[.25,1],[.5,.7],[.75,1],[.95,.5],[.75,.05]]]
  };
  var CAPS = {
    a: [[[.5,0],[0,1]],[[.5,0],[1,1]],[[.2,.64],[.8,.64]]],
    v: [[[.1,0],[.1,1]],[[.1,0],[.65,.03],[.82,.25],[.6,.47],[.1,.47]],[[.1,.47],[.8,.54],[.92,.75],[.7,1],[.1,1]]],
    g: [[[.1,0],[.1,1]],[[.1,0],[1,0]]],
    dh: [[[.5,0],[0,1]],[[.5,0],[1,1]],[[0,1],[1,1]]],
    e: [[[.1,0],[.1,1]],[[.1,0],[.95,0]],[[.1,.48],[.85,.48]],[[.1,1],[.95,1]]],
    z: [[[.05,0],[.95,0],[.05,1],[.95,1]]],
    ii: [[[.07,0],[.07,1]],[[.93,0],[.93,1]],[[.07,.47],[.93,.47]]],
    th: [[[.5,0],[.05,.5],[.5,1],[.95,.5],[.5,0]],[[.25,.5],[.75,.5]]],
    i: [[[.5,0],[.5,1]]],
    k: [[[.08,0],[.08,1]],[[.92,0],[.1,.55]],[[.4,.35],[.95,1]]],
    l: [[[.5,0],[0,1]],[[.5,0],[1,1]]],
    m: [[[.06,1],[.1,0],[.5,.75],[.9,0],[.94,1]]],
    n: [[[.08,1],[.08,0],[.92,1],[.92,0]]],
    ks: [[[.08,0],[.92,0]],[[.2,.48],[.8,.48]],[[.05,1],[.95,1]]],
    o: [[[.5,0],[.06,.5],[.5,1],[.94,.5],[.5,0]]],
    p: [[[.1,0],[.1,1]],[[.1,0],[.9,0],[.9,1]]],
    r: [[[.08,0],[.08,1]],[[.08,0],[.6,0],[.92,.25],[.6,.5],[.08,.5]]],
    s: [[[.95,0],[.05,0],[.5,.5],[.05,1],[.95,1]]],
    t: [[[0,0],[1,0]],[[.5,0],[.5,1]]],
    y: [[[.02,0],[.5,.5]],[[.98,0],[.5,.5],[.5,1]]],
    f: [[[.5,0],[.5,1]],[[.5,.18],[.1,.25],[.02,.5],[.1,.75],[.5,.82],[.9,.75],[.98,.5],[.9,.25],[.5,.18]]],
    kh: [[[0,0],[1,1]],[[1,0],[0,1]]],
    ps: [[[.5,0],[.5,1]],[[.02,.1],[.1,.55],[.5,.7],[.9,.55],[.98,.1]]],
    oo: [[[.1,1],[.35,1],[.15,.6],[.2,.2],[.5,0],[.8,.2],[.85,.6],[.65,1],[.9,1]]]
  };

  /* The standard Greek keyboard (research-script.md section 5): the same on Windows, macOS and phones
   * for the letters. Q types ; (the Greek question mark), W types ς. The key right of L (; on a US
   * keyboard) is the dead key for the tonos: press it, then the vowel. Shift on it gives the diaeresis. */
  var KEYBOARD = {
    rows: [[';', 'ς', 'ε', 'ρ', 'τ', 'υ', 'θ', 'ι', 'ο', 'π'], ['α', 'σ', 'δ', 'φ', 'γ', 'η', 'ξ', 'κ', 'λ', '΄'], ['ζ', 'χ', 'ψ', 'ω', 'β', 'ν', 'μ']],
    codes: [['KeyQ', 'KeyW', 'KeyE', 'KeyR', 'KeyT', 'KeyY', 'KeyU', 'KeyI', 'KeyO', 'KeyP'], ['KeyA', 'KeyS', 'KeyD', 'KeyF', 'KeyG', 'KeyH', 'KeyJ', 'KeyK', 'KeyL', 'Semicolon'],
      ['KeyZ', 'KeyX', 'KeyC', 'KeyV', 'KeyB', 'KeyN', 'KeyM']],
    tonos: '΄', diaeresis: '¨', deadCode: 'Semicolon', question: 'KeyQ', finalSigma: 'KeyW'
  };

  var out = { words: W, steps: STEPS, rules: RULES, short: SHORT, out: OUT, twins: T, homophones: HOMO, syll: SY, as: AS, look: LOOK, sets: SETS, clash: CLASH, stroke: STROKE, hand: HAND,
    small: SMALL, caps: CAPS, keyboard: KEYBOARD, ex: EX, say: SAY };
  if (typeof module !== 'undefined' && module.exports) module.exports = out;
  else root.EL_ABC = out;
})(this);
