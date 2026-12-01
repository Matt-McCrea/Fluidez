/* ============================================================================
 * GA CHECK: the logic behind the progress panel and the weekly check (ported from
 * Fluidez js/tensecheck.js). No DOM here: ga-arcade.js draws, this decides.
 *
 *   PROGRESS  how much the shared SRS says you know.
 *   CHECK     once a week: three tapped sentences per UNIT (a verb tense or a
 *             grammar topic), easiest first, no clock and no score, to the end or as far
 *             as the learner likes; then it offers the next card to read.
 *   UNITS     the ladder: briathra tenses and the grammar topics of the banks.
 *
 * Storage: liofa.check = { at, res: { unit: status }, snooze }. Answers go to the
 * SRS as ordinary taps.
 * ========================================================================== */
window.GACheck = (function () {
  var KEY = 'liofa.check';
  var DAY = 86400000;
  var BANDS = window.GACore.BANDS;
  var STATUS_LABEL = { dominado: 'got it', casi: 'nearly', aprender: 'to learn', sin: 'not tried' };

  /* unit id -> { k: bank kind, t: topic filter or null for the whole kind, card: GA_CARDS key,
   * label: {ga, en} }. The order here is the order of the ladder inside a band. */
  var UNITS = [
    { id: 'lait',    k: 'briathra', t: 'lait',      card: 'lait',    label: { ga: 'Láithreach', en: 'Present' } },
    { id: 'caite',   k: 'briathra', t: 'caite',     card: 'caite',   label: { ga: 'Caite', en: 'Past' } },
    { id: 'fhaist',  k: 'briathra', t: 'fhaist',    card: 'fhaist',  label: { ga: 'Fáistineach', en: 'Future' } },
    { id: 'coinn',   k: 'briathra', t: 'coinn',     card: 'coinn',   label: { ga: 'Coinníollach', en: 'Conditional' } },
    { id: 'gnath',   k: 'briathra', t: 'gnath',     card: 'gnath',   label: { ga: 'Gnáthchaite', en: 'Past habitual' } },
    { id: 'gnathlait', k: 'briathra', t: 'gnathlait', card: 'gnathlait', label: { ga: 'Gnáthláithreach', en: 'Habitual present' } },
    { id: 'ord',     k: 'briathra', t: 'ord',       card: 'ord',     label: { ga: 'Ordaitheach', en: 'Imperative' } },
    { id: 'ag',      k: 'briathra', t: 'ag',        card: 'ag',      label: { ga: 'Ag + ainm briathartha', en: 'ag + verbal noun' } },
    { id: 'tais:ta', k: 'tais', t: 'ta',  card: 'tais-ta', label: { ga: 'An briathar bí', en: 'The verb bí' } },
    { id: 'tais:is', k: 'tais', t: 'is',  card: 'tais-is', label: { ga: 'An chopail', en: 'The copula' } },
    { id: 'tais:ba', k: 'tais', t: 'ba',  card: 'tais-ba', label: { ga: 'Ba', en: 'Ba (copula, past)' } },
    { id: 'tais:ea', k: 'tais', t: 'ea',  card: 'tais-ea', label: { ga: 'Is ea / ní hea', en: 'Is ea / ní hea' } },
    { id: 'tais:mo', k: 'tais', t: 'mo',  card: 'tais-mo', label: { ga: 'I mo + ainmfhocal', en: 'i mo + noun' } },
    { id: 'forainm', k: 'forainm', t: null, card: 'forainm', label: { ga: 'Forainmneacha', en: 'Prepositional pronouns' } },
    { id: 'seimhiu:poss', k: 'seimhiu', t: 'poss', card: 'len-poss', label: { ga: 'Aidiachtaí sealbhacha', en: 'Possessives' } },
    { id: 'seimhiu:art',  k: 'seimhiu', t: 'art',  card: 'len-art',  label: { ga: 'An t-alt', en: 'The article' } },
    { id: 'seimhiu:prep', k: 'seimhiu', t: 'prep', card: 'len-prep', label: { ga: 'Réamhfhocail', en: 'Prepositions' } },
    { id: 'seimhiu:verb', k: 'seimhiu', t: 'verb', card: 'len-verb',     label: { ga: 'Míreanna briathartha', en: 'Verb particles' } },
    { id: 'seimhiu:num',  k: 'seimhiu', t: 'num',  card: 'len-num', label: { ga: 'Uimhreacha', en: 'Numbers' } },
    { id: 'seimhiu:adj',  k: 'seimhiu', t: 'adj',  card: 'len-adj', label: { ga: 'Aidiachtaí', en: 'Adjectives' } },
    { id: 'seimhiu:h',    k: 'seimhiu', t: 'h',    card: 'len-h',  label: { ga: 'Réimír h', en: 'h-prefix' } },
    { id: 'freagair:bi',   k: 'freagair', t: 'bi',   card: 'freagair-bi', label: { ga: 'Freagair: bí', en: 'Answering: bí' } },
    { id: 'freagair:verb', k: 'freagair', t: 'verb', card: 'freagair-verb', label: { ga: 'Freagair: briathra', en: 'Answering: verbs' } },
    { id: 'freagair:cop',  k: 'freagair', t: 'cop',  card: 'freagair-cop', label: { ga: 'Freagair: an chopail', en: 'Answering: the copula' } },
    { id: 'ceist:qw',   k: 'ceist', t: 'qw',   card: 'ceist-qw',     label: { ga: 'Focail cheisteacha', en: 'Question words' } },
    { id: 'ceist:clog', k: 'ceist', t: 'clog', card: 'clog',      label: { ga: 'An t-am', en: 'The time' } },
    { id: 'ceist:la',   k: 'ceist', t: 'la',   card: 'ceist-la', label: { ga: 'Laethanta', en: 'Days' } },
    { id: 'ceist:cen',  k: 'ceist', t: 'cen',  card: 'ceist-cen',     label: { ga: 'Cén + ainmfhocal', en: 'cén + noun' } },
    { id: 'ceist:fad',  k: 'ceist', t: 'fad',  card: 'fad',       label: { ga: 'Cá fhad, cén aois', en: 'How long, how old' } },
    { id: 'ceist:data', k: 'ceist', t: 'data', card: 'ceist-data', label: { ga: 'Dátaí', en: 'Dates' } },
    { id: 'ceist:cbri', k: 'ceist', t: 'cbri', card: 'ceist-cbri',     label: { ga: 'Ceist + briathar', en: 'Question word + verb' } },
    // the thirteen games to B2: one unit each on the ladder; their topics (sub) are for the sheet's chips and the cards
    { id: 'rel', k: 'rel', t: null, card: 'rel', need: 40, label: { ga: 'A nó ar', en: 'Who, which, where (relatives)' } },
    { id: 'goi', k: 'goi', t: null, card: 'goi', need: 40, label: { ga: 'Go, gur, nach, nár', en: 'That (reported speech)' } },
    { id: 'ma', k: 'ma', t: null, card: 'ma', need: 40, label: { ga: 'Má, dá, mura', en: 'If, if not, when' } },
    { id: 'gin', k: 'gin', t: null, card: 'ginideach', need: 40, label: { ga: 'An Ginideach', en: 'Of (the genitive)' } },
    { id: 'aid', k: 'aid', t: null, card: 'aid', need: 40, label: { ga: 'Aidiachtaí', en: 'Adjectives, more and most' } },
    { id: 'uimh', k: 'uimh', t: null, card: 'uimhreacha', need: 40, label: { ga: 'Uimhreacha', en: 'Counting things and people' } },
    { id: 'adh', k: 'adh', t: null, card: 'adh', need: 40, label: { ga: 'Á dhéanamh', en: 'Doing it' } },
    { id: 'va', k: 'va', t: null, card: 'va', need: 40, label: { ga: 'Déanta agam', en: 'Done (verbal adjective)' } },
    { id: 'saor', k: 'saor', t: null, card: 'saor', need: 40, label: { ga: 'Saorbhriathar', en: 'It is done (autonomous)' } },
    { id: 'cop', k: 'cop', t: null, card: 'cop', need: 40, label: { ga: 'An Chopail', en: 'The copula: the whole table' } },
    { id: 'reamh', k: 'reamh', t: null, card: 'reamh', need: 40, label: { ga: 'Réamhfhocail', en: 'Which preposition' } },
    { id: 'treo', k: 'treo', t: null, card: 'treo', need: 40, label: { ga: 'Treonna', en: 'Directions' } },
    { id: 'ceart', k: 'ceart', t: null, card: 'ceart', need: 40, label: { ga: 'Ceartaigh', en: 'Find the mistake and fix it' } },
    { id: 'rel:dir', k: 'rel', t: 'dir', card: 'rel-dir', sub: true, label: { ga: 'Díreach', en: 'who, which: a' } },
    { id: 'rel:neg', k: 'rel', t: 'neg', card: 'rel-neg', sub: true, label: { ga: 'Diúltach', en: 'who not: nach, nár' } },
    { id: 'rel:ind', k: 'rel', t: 'ind', card: 'rel-ind', sub: true, label: { ga: 'Indíreach', en: 'with whom, whose: a, ar' } },
    { id: 'rel:ait', k: 'rel', t: 'ait', card: 'rel-ait', sub: true, label: { ga: 'Áit, fáth, caoi', en: 'the place, reason, way' } },
    { id: 'rel:fr', k: 'rel', t: 'fr', card: 'rel-fr', sub: true, label: { ga: 'Lena, ina, dá', en: 'with whom, in which' } },
    { id: 'rel:uile', k: 'rel', t: 'uile', card: 'rel-uile', sub: true, label: { ga: 'An té, gach a', en: 'whoever, all that' } },
    { id: 'goi:lait', k: 'goi', t: 'lait', card: 'goi-lait', sub: true, label: { ga: 'Láithreach', en: 'present: go, nach' } },
    { id: 'goi:caite', k: 'goi', t: 'caite', card: 'goi-caite', sub: true, label: { ga: 'Caite', en: 'past: gur, nár' } },
    { id: 'goi:fhaist', k: 'goi', t: 'fhaist', card: 'goi-fhaist', sub: true, label: { ga: 'Fáistineach', en: 'future' } },
    { id: 'goi:coinn', k: 'goi', t: 'coinn', card: 'goi-coinn', sub: true, label: { ga: 'Coinníollach', en: 'said that ... would' } },
    { id: 'goi:cop', k: 'goi', t: 'cop', card: 'goi-cop', sub: true, label: { ga: 'An chopail', en: 'gur, gurb, gurbh' } },
    { id: 'goi:saor', k: 'goi', t: 'saor', card: 'goi-saor', sub: true, label: { ga: 'An saorbhriathar', en: 'it was said that ...' } },
    { id: 'ma:ma', k: 'ma', t: 'ma', card: 'ma-ma', sub: true, label: { ga: 'Má', en: 'if (real)' } },
    { id: 'ma:da', k: 'ma', t: 'da', card: 'ma-da', sub: true, label: { ga: 'Dá', en: 'if (unreal)' } },
    { id: 'ma:mura', k: 'ma', t: 'mura', card: 'ma-mura', sub: true, label: { ga: 'Mura', en: 'if not, unless' } },
    { id: 'ma:cuid', k: 'ma', t: 'cuid', card: 'ma-cuid', sub: true, label: { ga: 'An dara leath', en: 'the other half' } },
    { id: 'ma:cen', k: 'ma', t: 'cen', card: 'ma-cen', sub: true, label: { ga: 'Cé acu', en: 'which word' } },
    { id: 'ma:am', k: 'ma', t: 'am', card: 'ma-am', sub: true, label: { ga: 'Nuair, sula', en: 'when, before' } },
    { id: 'gin:m', k: 'gin', t: 'm', card: 'gin-m', sub: true, label: { ga: 'Firinscneach', en: 'of the (masculine)' } },
    { id: 'gin:f', k: 'gin', t: 'f', card: 'gin-f', sub: true, label: { ga: 'Baininscneach', en: 'of the (feminine)' } },
    { id: 'gin:vn', k: 'gin', t: 'vn', card: 'gin-vn', sub: true, label: { ga: 'Ag + ainm briathartha', en: 'after ag + verbal noun' } },
    { id: 'gin:prep', k: 'gin', t: 'prep', card: 'gin-prep', sub: true, label: { ga: 'Réamhfhocail chomhshuite', en: 'after compound prepositions' } },
    { id: 'gin:qty', k: 'gin', t: 'qty', card: 'gin-qty', sub: true, label: { ga: 'Cainníocht', en: 'after a quantity' } },
    { id: 'gin:pl', k: 'gin', t: 'pl', card: 'gin-pl', sub: true, label: { ga: 'Iolra', en: 'of the (plural)' } },
    { id: 'gin:slabhra', k: 'gin', t: 'slabhra', card: 'gin-slabhra', sub: true, label: { ga: 'An focal deireanach', en: 'chains: only the last' } },
    { id: 'gin:gan', k: 'gin', t: 'gan', card: 'gin-gan', sub: true, label: { ga: 'Gan ghinideach', en: 'when it stays as it is' } },
    { id: 'gin:len', k: 'gin', t: 'len', card: 'gin-len', sub: true, label: { ga: 'An dara focal', en: 'gloine bhainne' } },
    { id: 'aid:inscne', k: 'aid', t: 'inscne', card: 'aid-inscne', sub: true, label: { ga: 'Inscne', en: 'a big house, a big street' } },
    { id: 'aid:iolra', k: 'aid', t: 'iolra', card: 'aid-iolra', sub: true, label: { ga: 'Iolra', en: 'plural' } },
    { id: 'aid:gin', k: 'aid', t: 'gin', card: 'aid-gin', sub: true, label: { ga: 'Ginideach', en: 'of the big man' } },
    { id: 'aid:nios', k: 'aid', t: 'nios', card: 'aid-nios', sub: true, label: { ga: 'Níos', en: 'more' } },
    { id: 'aid:is', k: 'aid', t: 'is', card: 'aid-is', sub: true, label: { ga: 'Is', en: 'most' } },
    { id: 'aid:ba', k: 'aid', t: 'ba', card: 'aid-ba', sub: true, label: { ga: 'Ab, ba, ní ba', en: 'most and more, in the past' } },
    { id: 'aid:da', k: 'aid', t: 'da', card: 'aid-da', sub: true, label: { ga: 'Dá fheabhas', en: 'however good' } },
    { id: 'uimh:rud', k: 'uimh', t: 'rud', card: 'uimh-rud', sub: true, label: { ga: 'Rudaí', en: 'counting things' } },
    { id: 'uimh:bliain', k: 'uimh', t: 'bliain', card: 'uimh-bliain', sub: true, label: { ga: 'Bliain, uair, ceann', en: 'years, times, of them' } },
    { id: 'uimh:daoine', k: 'uimh', t: 'daoine', card: 'uimh-daoine', sub: true, label: { ga: 'Daoine', en: 'counting people' } },
    { id: 'uimh:aid', k: 'uimh', t: 'aid', card: 'uimh-aid', sub: true, label: { ga: 'Le haidiacht', en: 'with an adjective' } },
    { id: 'uimh:ord', k: 'uimh', t: 'ord', card: 'uimh-ord', sub: true, label: { ga: 'Orduimhreacha', en: 'first, second' } },
    { id: 'uimh:data', k: 'uimh', t: 'data', card: 'uimh-data', sub: true, label: { ga: 'Dátaí', en: 'dates' } },
    { id: 'uimh:mor', k: 'uimh', t: 'mor', card: 'uimh-mor', sub: true, label: { ga: 'Móruimhreacha', en: 'tens and hundreds' } },
    { id: 'adh:e', k: 'adh', t: 'e', card: 'adh-e', sub: true, label: { ga: 'á', en: 'doing it: him, her, them' } },
    { id: 'adh:mise', k: 'adh', t: 'mise', card: 'adh-mise', sub: true, label: { ga: 'do mo, dár', en: 'me, you, us' } },
    { id: 'adh:deantar', k: 'adh', t: 'deantar', card: 'adh-deantar', sub: true, label: { ga: 'á dhéanamh', en: 'being done' } },
    { id: 'va:ta', k: 'va', t: 'ta', card: 'va-ta', sub: true, label: { ga: 'Tá ... déanta', en: 'have done' } },
    { id: 'va:bhi', k: 'va', t: 'bhi', card: 'va-bhi', sub: true, label: { ga: 'Bhí, beidh, bheadh', en: 'had, will have, would have' } },
    { id: 'va:agam', k: 'va', t: 'agam', card: 'va-agam', sub: true, label: { ga: 'agam, aige', en: 'who has done it' } },
    { id: 'va:eis', k: 'va', t: 'eis', card: 'va-eis', sub: true, label: { ga: 'Tar éis', en: 'have just done' } },
    { id: 'va:le', k: 'va', t: 'le', card: 'va-le', sub: true, label: { ga: 'Le déanamh', en: 'still to do' } },
    { id: 'saor:caite', k: 'saor', t: 'caite', card: 'saor-caite', sub: true, label: { ga: 'Caite', en: 'past' } },
    { id: 'saor:lait', k: 'saor', t: 'lait', card: 'saor-lait', sub: true, label: { ga: 'Láithreach', en: 'present' } },
    { id: 'saor:fhaist', k: 'saor', t: 'fhaist', card: 'saor-fhaist', sub: true, label: { ga: 'Fáistineach', en: 'future' } },
    { id: 'saor:coinn', k: 'saor', t: 'coinn', card: 'saor-coinn', sub: true, label: { ga: 'Coinníollach', en: 'conditional' } },
    { id: 'saor:gnath', k: 'saor', t: 'gnath', card: 'saor-gnath', sub: true, label: { ga: 'Gnáthchaite', en: 'past habitual' } },
    { id: 'cop:lait', k: 'cop', t: 'lait', card: 'cop-lait', sub: true, label: { ga: 'Is, ní, an, nach', en: 'present' } },
    { id: 'cop:caite', k: 'cop', t: 'caite', card: 'cop-caite', sub: true, label: { ga: 'Ba, níor, ar, nár', en: 'past and would' } },
    { id: 'cop:gur', k: 'cop', t: 'gur', card: 'cop-gur', sub: true, label: { ga: 'Gur, gurb, gurbh', en: 'that it is, that it was' } },
    { id: 'cop:coib', k: 'cop', t: 'coib', card: 'cop-coib', sub: true, label: { ga: 'Is, ba, ab, ar, arbh', en: 'in relatives' } },
    { id: 'cop:reamh', k: 'cop', t: 'reamh', card: 'cop-reamh', sub: true, label: { ga: 'Dar, lenar, inar', en: 'with prepositions' } },
    { id: 'cop:cuinse', k: 'cop', t: 'cuinse', card: 'cop-cuinse', sub: true, label: { ga: 'Más, mura, dá mba', en: 'if' } },
    { id: 'reamh:bri', k: 'reamh', t: 'bri', card: 'reamh-bri', sub: true, label: { ga: 'Briathar + réamhfhocal', en: 'verb + preposition' } },
    { id: 'reamh:nath', k: 'reamh', t: 'nath', card: 'reamh-nath', sub: true, label: { ga: 'Ar, ag, le', en: 'feelings and states' } },
    { id: 'reamh:eolas', k: 'reamh', t: 'eolas', card: 'reamh-eolas', sub: true, label: { ga: 'Suim i, eolas ar', en: 'nouns and adjectives' } },
    { id: 'reamh:am', k: 'reamh', t: 'am', card: 'reamh-am', sub: true, label: { ga: 'Cén fad', en: 'time: for, ago, in' } },
    { id: 'treo:suas', k: 'treo', t: 'suas', card: 'treo-suas', sub: true, label: { ga: 'Suas, thuas, aníos', en: 'up and down' } },
    { id: 'treo:isteach', k: 'treo', t: 'isteach', card: 'treo-isteach', sub: true, label: { ga: 'Isteach, istigh', en: 'in and out' } },
    { id: 'treo:anonn', k: 'treo', t: 'anonn', card: 'treo-anonn', sub: true, label: { ga: 'Anonn, thall, anall', en: 'over, back and home' } },
    { id: 'treo:gaoth', k: 'treo', t: 'gaoth', card: 'treo-gaoth', sub: true, label: { ga: 'Soir, thoir, anoir', en: 'compass and wind' } },
    { id: 'treo:go', k: 'treo', t: 'go', card: 'treo-go', sub: true, label: { ga: 'Go, go dtí an, sa', en: 'to and in a place' } },
    { id: 'ceart:litir', k: 'ceart', t: 'litir', card: 'ceart-litir', sub: true, label: { ga: 'An chéad litir', en: 'first letters' } },
    { id: 'ceart:foirm', k: 'ceart', t: 'foirm', card: 'ceart-foirm', sub: true, label: { ga: 'Foirmeacha', en: 'forms' } },
    { id: 'ceart:ista', k: 'ceart', t: 'ista', card: 'ceart-ista', sub: true, label: { ga: 'Is agus tá', en: 'is and tá' } },
    { id: 'ceart:clasal', k: 'ceart', t: 'clasal', card: 'ceart-clasal', sub: true, label: { ga: 'Clásail', en: 'clauses' } },
    { id: 'ceart:vn', k: 'ceart', t: 'vn', card: 'ceart-vn', sub: true, label: { ga: 'Briathra', en: 'verbs' } },
    { id: 'ceart:reamh', k: 'ceart', t: 'reamh', card: 'ceart-reamh', sub: true, label: { ga: 'Réamhfhocail', en: 'prepositions' } },
    { id: 'ceart:am', k: 'ceart', t: 'am', card: 'ceart-am', sub: true, label: { ga: 'Am', en: 'time' } },
    { id: 'ceart:uimh', k: 'ceart', t: 'uimh', card: 'ceart-uimh', sub: true, label: { ga: 'Uimhreacha', en: 'numbers' } },
    { id: 'ceart:gin', k: 'ceart', t: 'gin', card: 'ceart-gin', sub: true, label: { ga: 'Ginideach agus alt', en: 'genitive and article' } },
    { id: 'ceart:nath', k: 'ceart', t: 'nath', card: 'ceart-nath', sub: true, label: { ga: 'Nathanna', en: 'whole phrases' } }
  ];
  function unitById(id) { return UNITS.filter(function (u) { return u.id === id; })[0] || null; }
  function ladderUnits() { return UNITS.filter(function (u) { return !u.sub; }); }
  // a card key for any (kind, topic) pair, for the "read the card" link on a practice round
  function cardFor(kind, t) {
    for (var i = 0; i < UNITS.length; i++) if (UNITS[i].k === kind && (UNITS[i].t === t || t == null)) return UNITS[i].card;
    return null;
  }

  function now() { return Date.now(); }
  function load() { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } }
  function save(o) { try { localStorage.setItem(KEY, JSON.stringify(o)); } catch (e) {} }
  function GI() { return window.GAItems; }
  function bandIx(b) { var i = BANDS.indexOf(b); return i < 0 ? 0 : i; }
  function playerIx() { return bandIx(window.Profile ? window.Profile.current() : 'A1'); }

  function unitRows(u) {
    return GI().bank(u.k).filter(function (g) { return u.t == null || g.t === u.t; });
  }
  function unitBand(u) {
    var rows = unitRows(u), best = null;
    rows.forEach(function (g) { var i = bandIx(g.b); if (best === null || i < best) best = i; });
    return best === null ? 0 : best;
  }

  /* The ladder for this learner: units with at least three sentences, easiest band
   * first (stable inside a band), and none above the learner's band.
   * opts.all keeps every band. */
  function ladder(opts) {
    var cap = playerIx();
    var out = ladderUnits().filter(function (u) { return unitRows(u).length >= 3; })
      .map(function (u, i) { return { u: u, b: unitBand(u), i: i }; })
      .filter(function (x) { return (opts && opts.all) || x.b <= cap; });
    out.sort(function (a, b) { return a.b - b.b || a.i - b.i; });
    return out.map(function (x) { return x.u; });
  }

  // ---- progress ---------------------------------------------------------------
  function statuses() {
    var r = load().res || {}, out = {};
    UNITS.forEach(function (u) { out[u.id] = r[u.id] || 'sin'; });
    return out;
  }
  function lastCheckAt() { return load().at || 0; }
  function progress() {
    return { words: GI().coverage(null), phrases: GI().phraseCoverage(), verbs: GI().verbsKnown(), units: statuses() };
  }

  var GAME_KEYS = ['imir', 'briathra', 'focail', 'frasai', 'seimhiu', 'forainm', 'tais', 'freagair', 'ceist'].concat(window.GAItems.GAME_KINDS);
  function playedRounds() {
    var GS = window.GameScore, n = 0;
    if (!GS || !GS.stats) return 0;
    GAME_KEYS.forEach(function (k) {
      [k, k + ':t', k + ':c'].forEach(function (key) { try { n += (GS.stats(key).plays || 0); } catch (e) {} });
    });
    return n;
  }
  /* How many questions have been answered in the games: the check waits for fifty. */
  var ENOUGH = 50;
  function answered() {
    var GS = window.GameScore, n = 0;
    if (!GS || !GS.stats) return 0;
    GAME_KEYS.forEach(function (k) {
      [k, k + ':t', k + ':c'].forEach(function (key) { try { n += (GS.stats(key).seen || 0); } catch (e) {} });
    });
    return n;
  }
  /* Fifty answers in the games, and 7+ days since the last check (or never checked); "Later"
   * holds it back a day. `at` lets a test pass the clock. */
  function due(at) {
    var t = at == null ? now() : at, s = load();
    if (!ladder().length) return false;
    if (s.snooze && t < s.snooze) return false;
    if (answered() < ENOUGH) return false;
    return !s.at || t - s.at >= 7 * DAY;
  }
  function snooze(at) { var s = load(); s.snooze = (at == null ? now() : at) + DAY; save(s); }

  // ---- grading a unit ------------------------------------------------------------
  function statusOf(right, n) {
    var miss = n - right;
    return miss <= 0 ? 'dominado' : miss === 1 ? 'casi' : 'aprender';
  }
  function recentQs() {
    try { var r = JSON.parse(localStorage.getItem('liofa.recent')); return Array.isArray(r) ? r : []; } catch (e) { return []; }
  }
  /* Three items for a unit: at or below its usual band first, none dealt lately,
   * different verbs for briathra. Short of that it widens rather than testing with fewer. */
  function pickItems(u, rng, n) {
    rng = rng || Math.random; n = n || 3;
    var all = unitRows(u);
    if (!all.length) return [];
    var recent = recentQs(), ub = Math.max(unitBand(u), playerIx());
    function shuffle(a) { return window.GACore.shuffle(a, rng); }
    var tiers = [
      all.filter(function (x) { return bandIx(x.b) <= ub && recent.indexOf(x.q) === -1; }),
      all.filter(function (x) { return recent.indexOf(x.q) === -1; }),
      all
    ];
    var out = [], seen = {};
    function key(x) { return x.v || x.q; }
    tiers.forEach(function (tier) {
      shuffle(tier).forEach(function (x) {
        if (out.length >= n || seen[key(x)] || out.indexOf(x) !== -1) return;
        seen[key(x)] = 1; out.push(x);
      });
    });
    tiers.forEach(function (tier) {
      shuffle(tier).forEach(function (x) { if (out.length < n && out.indexOf(x) === -1) out.push(x); });
    });
    return out;
  }
  function gradeSrs(g, right) {
    var S = window.SRS, id = GI().gapId(g);
    if (!S) return;
    try { S.enrol(id); if (right) S.grade(id, true); } catch (e) {}
  }

  /* ---- the session ------------------------------------------------------------------
   * s.item() is the current bank row, s.answer(choice) grades it, s.next() moves
   * on; when a unit's items are done its status is recorded, and the run ends at
   * the end of the ladder, or where the learner stops it. */
  function session(rng, opts) {
    opts = opts || {};
    // the learner's own level by default; opts.all is the optional run through everything
    var lad = opts.ladder || ladder(opts.all ? { all: true } : null);
    var s = { res: {}, score: {}, done: false, stopped: false, allRun: !!opts.all }, ti = -1, items = [], ii = 0, right = 0, answered = null;

    function startUnit() {
      while (++ti < lad.length) {
        items = pickItems(lad[ti], rng, 3);
        if (items.length) { ii = 0; right = 0; return true; }
      }
      return false;
    }
    function finish() {
      s.done = true; s.at = opts.at == null ? now() : opts.at;
      var st = load();
      // units this run did not reach keep what an earlier check found
      var old = st.res || {};
      st.at = s.at; st.res = {};
      UNITS.forEach(function (u) { var v = s.res[u.id] || old[u.id]; if (v) st.res[u.id] = v; });
      s.all = st.res;
      st.snooze = 0;
      save(st);
      s.suggested = suggestBand(st.res);          // over every band, so untried units above hold it back
      s.nextUnit = nextUnit(st.res, ladder({ all: true }));   // may point past the learner's band
    }
    s.unit = function () { return lad[ti] || null; };
    s.index = function () { return ii; };
    s.count = function () { return items.length; };
    s.step = function () { return ti; };
    s.steps = function () { return lad.length; };
    s.item = function () { return s.done ? null : items[ii] || null; };
    s.answer = function (choice) {
      var g = items[ii];
      if (!g || answered !== null) return null;
      var ok = String(choice) === g.a || (g.x || []).indexOf(String(choice)) !== -1;
      answered = ok;
      if (ok) right++;
      gradeSrs(g, ok);
      return { right: ok, answer: g.a, why: g.w || null, whyGa: g.wg || null, peek: g.e || null };
    };
    s.next = function () {
      if (s.done || answered === null) return s.done;
      answered = null; ii++;
      if (ii < items.length) return false;
      closeUnit();
      if (!startUnit()) { finish(); return true; }
      return false;
    };
    function closeUnit() {
      var u = lad[ti], n = ii;
      if (!u || !n) return;
      s.res[u.id] = statusOf(right, n); s.score[u.id] = right + '/' + n;
    }
    /* The learner ends the check when they like: what was answered counts, a unit with at least two answers too. */
    s.stop = function () {
      if (s.done) return;
      if (answered !== null) { answered = null; ii++; }
      if (ii >= 2) closeUnit();
      s.stopped = true; s.stopAt = lad[ti] ? lad[ti].id : null;
      finish();
    };
    if (!startUnit()) finish();
    return s;
  }

  /* ---- moving up on its own ----------------------------------------------------
   * A learner moves up a band once every unit with sentences at their band has
   * NEED right answers on those sentences (rounds and checks alike: the SRS keeps reps and lapses per
   * item, and a unit's items are graded under GAItems.gapId(row)) and the last
   * check did not find one of them weak. "Stay" holds them for a week. */
  var NEED = 100;
  function srsStore() {
    var k = window.SRS && window.SRS.KEY;
    try { return (k && JSON.parse(localStorage.getItem(k))) || {}; } catch (e) { return {}; }
  }
  /* Right answers in a unit, counting only its rows at band index bi (all rows
   * when bi is null). Units spread over every band, so a level is measured on
   * its own sentences, not on a unit's easiest ones. */
  function rowsAt(u, bi) {
    return unitRows(u).filter(function (g) { return bi == null || bandIx(g.b) === bi; });
  }
  function correctIn(u, bi) {
    var s = srsStore(), n = 0;
    rowsAt(u, bi).forEach(function (g) {
      var c = s[GI().gapId(g)];
      if (c) n += Math.max(0, (c.reps || 0) - (c.lapses || 0));
    });
    return n;
  }
  /* The units a band is measured on: those with three or more rows at it. */
  function newUnitsOf(band) {
    var i = BANDS.indexOf(band);
    return i < 0 ? [] : ladderUnits().filter(function (u) { return rowsAt(u, i).length >= 3; });
  }
  /* What a unit needs at a band: NEED (40 for a whole new game, so thirteen of them do not triple
   * the road to the next level), or three right per row when it has few. */
  function needFor(u, bi) { return Math.min(u.need || NEED, 3 * rowsAt(u, bi).length); }
  /* The band to move up to now, or null. `at` lets a test pass the clock. */
  function moveUp(at) {
    var t = at == null ? now() : at;
    var cur = window.Profile ? window.Profile.current() : 'A1', i = BANDS.indexOf(cur);
    if (i < 0 || i >= BANDS.length - 1 || !GI()) return null;
    var st = load();
    if (st.hold && st.hold.band === cur && t < st.hold.until) return null;
    var res = st.res || {}, us = newUnitsOf(cur);
    if (!us.length) return null;                       // nothing to measure: never move up on it
    var ok = us.every(function (u) { return correctIn(u, i) >= needFor(u, i) && res[u.id] !== 'aprender'; });
    return ok ? BANDS[i + 1] : null;
  }
  function hold(band, at) {
    var st = load(); st.hold = { band: band, until: (at == null ? now() : at) + 7 * DAY }; save(st);
  }

  /* The highest band whose units (cumulative, those on the ladder) are all dominado or casi. */
  function suggestBand(res, lad) {
    lad = lad || ladder({ all: true });
    var best = 'A1';
    for (var i = 0; i < BANDS.length; i++) {
      var ok = lad.every(function (u) {
        return unitBand(u) > i || res[u.id] === 'dominado' || res[u.id] === 'casi';
      });
      if (!ok) break;
      best = BANDS[i];
    }
    return best;
  }
  /* The first unit to learn: por aprender, else (after a stop) not tried. */
  function nextUnit(res, lad) {
    lad = lad || ladder();
    var i;
    for (i = 0; i < lad.length; i++) if (res[lad[i].id] === 'aprender') return lad[i];
    for (i = 0; i < lad.length; i++) if (!res[lad[i].id] || res[lad[i].id] === 'sin') return lad[i];
    return null;
  }

  return {
    KEY: KEY, UNITS: UNITS, ladderUnits: ladderUnits, BANDS: BANDS, STATUS_LABEL: STATUS_LABEL, GAME_KEYS: GAME_KEYS,
    unitById: unitById, cardFor: cardFor, ladder: ladder, unitBand: unitBand,
    progress: progress, statuses: statuses, lastCheckAt: lastCheckAt, playedRounds: playedRounds, answered: answered, ENOUGH: ENOUGH,
    due: due, snooze: snooze, statusOf: statusOf, pickItems: pickItems, session: session,
    suggestBand: suggestBand, nextUnit: nextUnit,
    NEED: NEED, correctIn: correctIn, newUnitsOf: newUnitsOf, moveUp: moveUp, hold: hold, needFor: needFor
  };
})();
