/* topic-cards.js: one card for EACH topic of a grammar tile (a chip's "?"), merged into cards.json by
 * build-cards.js. A card belongs to one topic only; the cards of a whole game stay in cards.json.
 * [key, game, English name, Irish name, when (English lines), how (English), table (first row is the head),
 * examples (Irish = English), tip]. *word* marks Irish inside English. */
'use strict';
const L = [];
const C = (key, topic, en, ga, when, how, table, ex, tip) => L.push([key, topic, en, ga, when, how, table, ex, tip]);

// ---- Tá nó Is ----
C('tais-ta', 'tais', 'Tá: how and where', 'An briathar bí',
  ['How someone or something is, an adjective: *tá mé tuirseach*.', 'Where it is: *tá siad i nGaillimh*. What you have, or feel: *tá madra aici*, *tá ocras orm*.', 'What is going on, with *ag*: *tá sé ag éirí dorcha*. The weather: *tá sé fuar*.'],
  'Choose *tá* when what follows is an adjective, a place, a preposition or *ag* and a verbal noun. *Níl* is not, *an bhfuil* asks, *bhí* is the past, *beidh* the future.',
  [['', 'tá'], ['now', 'tá sé fuar'], ['not', 'níl sé fuar'], ['question', 'an bhfuil sé fuar?'], ['past', 'bhí sé fuar'], ['future', 'beidh sé fuar']],
  ['Tá an bainne sa chuisneoir. = The milk is in the fridge.', 'Tá áthas orainn. = We are happy.'], 'A noun on its own never follows *tá*: not *tá mé múinteoir*.');
C('tais-is', 'tais', 'Is: what and who', 'An chopail san aimsir láithreach',
  ['What something is, a noun: *is múinteoir mé*, *is oíche fhuar í*.', 'Who it is: *is mise Máire*, *is í Áine mo chara*.', 'Where you are from, whose it is, and set phrases: *is as Corcaigh mé*, *is liomsa é*, *is maith liom*, *is féidir liom*.'],
  'What kind of thing: *is* + noun + pronoun. Which one, a name or *an*: *is é*, *is í* or *is iad* first. *Ní* is not, *an* asks.',
  [['', 'is'], ['a kind', 'is dochtúir í'], ['which one', 'is í Síle an dochtúir'], ['not', 'ní dochtúir í'], ['question', 'an dochtúir í?']],
  ['Is teanga dheas í an Ghaeilge. = Irish is a nice language.', 'Is é seo an seomra ranga. = This is the classroom.'], 'If both sides are nouns, it is *is*.');
C('tais-ba', 'tais', 'Ba or bhí: was', 'Ba nó bhí',
  ['*Ba* is the past of *is*: what someone was: *ba mhúinteoir í*.', '*Ba* is also would, in set phrases: *ba mhaith liom* (I would like), *ba bhreá liom*, *ba cheart duit* (you should).', '*Bhí* is the past of *tá*: how or where it was: *bhí sí tinn*, *bhí an aimsir go hálainn*.'],
  '*Ba* puts séimhiú on the next word. Before a vowel or *fh* it is *b\'*: *b\'fhearr liom*. Not: *níor*; question: *ar*.',
  [['', 'is', 'tá'], ['now', 'is maith liom', 'tá sé tinn'], ['past, would', 'ba mhaith liom', 'bhí sé tinn'], ['not', 'níor mhaith liom', 'ní raibh sé tinn']],
  ['Ba mhaith liom cupán tae. = I would like a cup of tea.', 'Bhí an aimsir go hálainn anuraidh. = The weather was lovely last year.'], '*Ba* never has a fada.');
C('tais-ea', 'tais', 'Is ea, ní hea', 'Is ea agus ní hea',
  ['A question with *an* and a noun: *an múinteoir thú?*', 'The answer is *is ea* (yes) or *ní hea* (no), whatever the noun.'],
  'Put the noun straight after *an*, with no change: *an dochtúir í?* With *é*, *í*, *iad* repeat the pronoun instead: *an é seo do chóta? is é.*',
  [['question', 'yes', 'no'], ['an ceoltóir thú?', 'is ea', 'ní hea'], ['an múinteoir í?', 'is ea', 'ní hea'], ['an í seo do mháthair?', 'is í', 'ní hí']],
  ['An Albanach í? Is ea, is as Glaschú í. = Is she Scottish? Yes, she is from Glasgow.'], '*Is ea* is written *sea* in everyday Irish.');
C('tais-mo', 'tais', 'I mo: being something, a state', 'I mo, i do, ina',
  ['A job with *tá*: *tá mé i mo mhúinteoir* (literally in my teacher).', 'Positions and states: *i mo shuí* (sitting), *ina chodladh* (asleep), *inár gcónaí* (living).'],
  'The little word agrees with the person, and changes the noun as *mo*, *do*, *a*, *ár* do: séimhiú after *i mo*, *i do*, *ina* (his); none after *ina* (her); urú after *inár*, *in bhur*, *ina* (their).',
  [['', 'living'], ['mé', 'i mo chónaí'], ['tú', 'i do chónaí'], ['sé', 'ina chónaí'], ['sí', 'ina cónaí'], ['muid', 'inár gcónaí'], ['sibh', 'in bhur gcónaí'], ['siad', 'ina gcónaí']],
  ['Tá sé ina chónaí i gCorcaigh. = He lives in Cork.', 'Tá mé i mo mhúinteoir. = I am a teacher.'], null);

// ---- Séimhiú agus urú ----
C('len-poss', 'seimhiu', 'My, your, his, her, our, their', 'Aidiachtaí sealbhacha',
  ['*Mo*, *do* and *a* (his) take séimhiú: *mo chara*, *do chat*, *a theach*.', '*A* (her) changes nothing, but puts h on a vowel: *a cara*, *a hathair*.', '*Ár*, *bhur* and *a* (their) take urú: *ár gcara*, *bhur dteach*, *a n-athair*.'],
  'Three words are spelt *a*. The first letter of the noun tells you whose it is. *Mo* and *do* are *m\'* and *d\'* before a vowel or *fh*.',
  [['', 'cara', 'athair'], ['my', 'mo chara', 'm\'athair'], ['your', 'do chara', 'd\'athair'], ['his', 'a chara', 'a athair'], ['her', 'a cara', 'a hathair'], ['our', 'ár gcara', 'ár n-athair'], ['their', 'a gcara', 'a n-athair']],
  ['Tá mo dheartháir ina chónaí i gCorcaigh. = My brother lives in Cork.', 'Tá a dteach i nDoire. = Their house is in Derry.'], null);
C('len-art', 'seimhiu', 'After an and na', 'An t-alt',
  ['*An* and a feminine noun: séimhiú (*an bhean*), but not on d or t (*an deoch*), and *ts* for s (*an tsráid*).', '*An* and a masculine noun: no change (*an fear*), but *t-* on a vowel (*an t-uisce*).', 'A preposition and *an*: urú (*ar an mbord*), none on d, t or a vowel. *Sa*, *den*, *don*: séimhiú, not on d, t, s (*sa bhuidéal*, *sa teach*). *Na* puts h on a vowel: *na húlla*.'],
  'Know the gender, then look at what stands before *an*. Séimhiú after a preposition and *an* (*ar an bhord*) is standard too.',
  [['', 'masculine', 'feminine'], ['consonant', 'an cat', 'an chathair'], ['d, t', 'an doras', 'an tír'], ['s', 'an seomra', 'an tsráid'], ['vowel', 'an t-úll', 'an oifig'], ['ar an', 'ar an gcat', 'ar an gcathair']],
  ['Tá an bhean sa chistin. = The woman is in the kitchen.', 'Chuir sí an t-úll ar an mbord. = She put the apple on the table.'], null);
C('len-prep', 'seimhiu', 'After a preposition', 'Réamhfhocail',
  ['Séimhiú after *ar*, *de*, *do*, *faoi*, *mar*, *ó*, *roimh*, *thar*, *trí*, *um*: *ó Phádraig*, *mar fhreastalaí*.', 'Urú after *i*: *i gCorcaigh*, *i bhfoirm mhaith*.', 'No change after *ag*, *as*, *chuig*, *le*, *go*: *le Pól*. But *le* and *go* put h on a vowel: *le hÁine*, *go hAlbain*.'],
  '*I* before a vowel is *in*: *in Éirinn*. Some set phrases with *ar* and *thar* take no séimhiú: *ar siúl*, *thar lear*, *ar ball*.',
  [['no change', 'séimhiú', 'urú'], ['ag Pól', 'ó Phól', 'i bPáras'], ['le Cáit', 'do Cháit', 'i gCiarraí'], ['chuig Máire', 'ar Mháire', 'i Maigh Eo']],
  ['Bhí siad ag caint faoi Pheadar. = They were talking about Peadar.', 'Tá cónaí orm i gCorcaigh. = I live in Cork.'], null);
C('len-num', 'seimhiu', 'After a number', 'Uimhreacha',
  ['*Aon* to *sé* (1 to 6) take séimhiú: *dhá theach*, *ceithre chupán*. After *aon* not on d, t, s: *aon teach*.', '*Seacht* to *deich* (7 to 10) take urú: *seacht gcupán*, *ocht n-úll*. *Euro* and *cent* never change: *ocht euro*.'],
  'The noun stays singular.',
  [['', 'cupán', 'bord', 'úll'], ['2', 'dhá chupán', 'dhá bhord', 'dhá úll'], ['5', 'cúig chupán', 'cúig bhord', 'cúig úll'], ['7', 'seacht gcupán', 'seacht mbord', 'seacht n-úll'], ['10', 'deich gcupán', 'deich mbord', 'deich n-úll']],
  ['Tá ceithre chupán sa chófra. = There are four cups in the press.', 'Tá seacht n-úll sa mhála. = There are seven apples in the bag.'], null);
C('len-adj', 'seimhiu', 'Adjective after a noun', 'Aidiacht i ndiaidh ainmfhocail',
  ['After a feminine noun the adjective takes séimhiú: *bean chairdiúil*, *léine ghlan*.', 'After a masculine noun it does not change: *lá breá*, *ceacht furasta*.'],
  'Only when the adjective stands right after its noun. After *tá* it never changes: *tá an bhean cairdiúil*. A vowel, l, n or r shows no séimhiú: *bean ard*.',
  [['masculine', 'feminine'], ['fear mór', 'bean mhór'], ['lá fada', 'oíche fhada'], ['teach beag', 'scoil bheag']],
  ['Is bean chairdiúil í. = She is a friendly woman.', 'Is ceacht furasta é. = It is an easy lesson.'], null);
C('len-h', 'seimhiu', 'h before a vowel', 'Réimír h',
  ['After *a* (her): *a hathair*. After *na*: *na húlla*, *na hoifige*.', 'After *le*, *go*, *ná*, *chomh* and *Dé*: *le hÁine*, *go hálainn*, *ná hól*, *chomh hard*, *Dé hAoine*.', 'After an ordinal: *an dara háit*.'],
  'The h goes straight on, with no hyphen. It marks a word that ends in a vowel and puts no séimhiú or urú on the next.',
  [['', 'with h'], ['a (her)', 'a hiníon'], ['go', 'go hálainn'], ['le', 'le hÉamonn'], ['na', 'na hárasáin'], ['Dé', 'Dé hAoine']],
  ['Bhí an oíche go hálainn. = The night was lovely.', 'Tá a hathair tinn. = Her father is sick.'], null);
C('len-verb', 'seimhiu', 'After ní, an, go, nach, má, dá', 'Míreanna briathartha',
  ['Séimhiú after *ní*, *níor*, *ar*, *gur*, *nár*, *má* and the direct *a*: *ní thuigim*, *má thagann*, *a cheannaigh*.', 'Urú after *an*, *go*, *nach*, *cá*, *dá*, *mura*, *sula*: *an dtuigeann tú?*, *dá mbeadh*.'],
  'After *an* a vowel takes no urú (*an ólann tú?*), but after the others it takes *n-* (*go n-ólann*). No *d\'* after a particle: *níor ól*, but *a d\'ól*.',
  [['', 'cuir', 'ól'], ['ní', 'ní chuirim', 'ní ólaim'], ['an', 'an gcuireann tú?', 'an ólann tú?'], ['go', 'go gcuireann', 'go n-ólann'], ['níor', 'níor chuir', 'níor ól'], ['dá', 'dá gcuirfeadh', 'dá n-ólfadh']],
  ['Ní thuigim an cheist. = I don\'t understand the question.', 'An dtuigeann tú mé? = Do you understand me?'], null);

// ---- Freagair ----
C('freagair-bi', 'freagair', 'Answering with bí', 'Freagair: an briathar bí',
  ['The question has a form of *bí*: *an bhfuil...?*, *an raibh...?*, *an mbeidh...?*, *an mbíonn...?*'],
  'Give the same tense back, without the question form: *an bhfuil?* becomes *tá* or *níl*, *an raibh?* becomes *bhí* or *ní raibh*. Asked about *sibh*, answer for us: *bhíomar*.',
  [['question', 'yes', 'no'], ['an bhfuil tú...?', 'tá', 'níl'], ['an raibh sé...?', 'bhí', 'ní raibh'], ['an mbeidh tú...?', 'beidh', 'ní bheidh'], ['an mbíonn sí...?', 'bíonn', 'ní bhíonn'], ['an mbeadh sé...?', 'bheadh', 'ní bheadh']],
  ['An bhfuil tú tuirseach? Tá. = Are you tired? Yes.', 'An mbeidh siad ag teacht? Ní bheidh. = Will they be coming? No.'], null);
C('freagair-verb', 'freagair', 'Answering with the verb', 'Freagair: na briathra eile',
  ['The question has any other verb: *an ólann tú?*, *ar cheannaigh sé?*, *an ndéarfaidh sí?*'],
  'Repeat the verb in the same tense, for the person who answers. *Tú* becomes I (*ólaim*), *sibh* becomes we (*cheannaíomar*). No: *ní* and séimhiú, or *níor* in the past.',
  [['question', 'yes', 'no'], ['an ólann tú...?', 'ólaim', 'ní ólaim'], ['ar ól tú...?', 'd\'ól', 'níor ól'], ['an ólfaidh tú...?', 'ólfaidh', 'ní ólfaidh'], ['an bhfaca tú...?', 'chonaic', 'ní fhaca'], ['an ndeachaigh sí...?', 'chuaigh', 'ní dheachaigh']],
  ['Ar chaith sí an lá ag léamh? Chaith. = Did she spend the day reading? Yes.', 'An bhfeiceann tú an teach sin? Ní fheicim. = Do you see that house? No.'], null);
C('freagair-cop', 'freagair', 'Answering with is', 'Freagair: an chopail',
  ['The question has the copula: *an maith leat?*, *ar mhaith leat?*, *an múinteoir thú?*'],
  'With a word like *maith*, *féidir*, *gá*, *cuimhin*, repeat it: *is maith*, *ní féidir*. In the past or with would: *ba mhaith*, *níor mhaith*. With a noun: *is ea*, *ní hea*. With *é*, *í*, *iad*: *is é*, *ní hé*.',
  [['question', 'yes', 'no'], ['an maith leat...?', 'is maith', 'ní maith'], ['ar mhaith leat...?', 'ba mhaith', 'níor mhaith'], ['an féidir leat...?', 'is féidir', 'ní féidir'], ['an múinteoir thú?', 'is ea', 'ní hea'], ['an é Pól é?', 'is é', 'ní hé']],
  ['An maith leat caife? Is maith. = Do you like coffee? Yes.', 'Ar mhaith leat suí síos? Níor mhaith. = Would you like to sit down? No.'], null);

// ---- Ceisteanna ----
C('ceist-qw', 'ceist', 'Question words', 'Focail cheisteacha',
  ['*Cé* who, *cad* what, *cá* where, *cathain* when, *conas* how, *cén fáth* why, *cé mhéad* how many, *cé leis* whose, *cá fhad* how long.'],
  'The question word comes first. Who and whose are about people; *cad* is about things.',
  [['English', 'Irish'], ['who?', 'cé?'], ['what?', 'cad?'], ['where?', 'cá?'], ['when?', 'cathain?'], ['how?', 'conas?'], ['why?', 'cén fáth?'], ['how many?', 'cé mhéad?']],
  ['Cathain a thagann an bus? = When does the bus come?', 'Cé mhéad atá air? = How much is it?'], '*Céard* and *cad é* are also said for *cad*; *cén uair* for *cathain*.');
C('ceist-cen', 'ceist', 'Cén and a noun: which', 'Cén + ainmfhocal',
  ['Which, or what, with a noun: *cén bhliain?*, *cén t-ainm?*'],
  '*Cén* is *cé* and *an*, so the noun changes as after *an*: feminine, séimhiú (*cén cheist*), *ts* for s (*cén tsráid*); masculine, no change (*cén fear*), *t-* on a vowel (*cén t-am*).',
  [['', 'masculine', 'feminine'], ['consonant', 'cén cluiche?', 'cén chathair?'], ['s', 'cén siopa?', 'cén tseachtain?'], ['vowel', 'cén t-úll?', 'cén áit?']],
  ['Cén fhuinneog a d\'oscail tú? = Which window did you open?', 'Cén t-am é? = What time is it?'], null);
C('ceist-cbri', 'ceist', 'Question word and verb', 'Ceist agus briathar',
  ['The verb after a question word, in any tense: *cad a rinne tú?*, *cá ndeachaigh tú?*, *cén fáth a bhfuil tú anseo?*'],
  'After *cé*, *cad*, *cathain*, *conas*, *cé mhéad*: direct *a* and séimhiú. After *cén fáth*, *cén chaoi*, *cén áit*: indirect *a* and urú, *ar* and séimhiú in the past. *Cá* and urú; *cár* and séimhiú in the past. *Bí*, *feic*, *déan*, *faigh*, *téigh*, *abair* use the dependent form instead of *ar* and *cár*.',
  [['', 'present', 'past'], ['cad', 'cad a cheannaíonn tú?', 'cad a cheannaigh tú?'], ['cén fáth', 'cén fáth a gceannaíonn tú?', 'cén fáth ar cheannaigh tú?'], ['cá', 'cá gceannaíonn tú?', 'cár cheannaigh tú?'], ['cá, téigh', 'cá dtéann tú?', 'cá ndeachaigh tú?']],
  ['Cár fhág tú na heochracha? = Where did you leave the keys?', 'Cén fáth ar dhún tú an fhuinneog? = Why did you close the window?'], 'In speech many use the direct *a* after *cén chaoi* and *cén áit* too.');
C('ceist-la', 'ceist', 'Days', 'Laethanta',
  ['On a day: *Dé Luain*, *Dé hAoine*, with no word for on. Thursday is only *Déardaoin*.', 'The name of the day takes *an*: *inniu an Luan*, *an Aoine seo*.', 'Every week: *ar an Luan*, or *gach Luan*.'],
  '*Dé* takes the genitive: *Luan*, *Dé Luain*. After *ar an*: urú where it can be, *ar an gCéadaoin*.',
  [['the day', 'on it'], ['an Luan', 'Dé Luain'], ['an Mháirt', 'Dé Máirt'], ['an Chéadaoin', 'Dé Céadaoin'], ['an Déardaoin', 'Déardaoin'], ['an Aoine', 'Dé hAoine'], ['an Satharn', 'Dé Sathairn'], ['an Domhnach', 'Dé Domhnaigh']],
  ['Feicfidh mé thú Dé Sathairn. = I\'ll see you on Saturday.', 'Ní bhím ag obair ar an Máirt. = I don\'t work on Tuesdays.'], null);
C('ceist-data', 'ceist', 'Dates and months', 'Dátaí',
  ['The date: ordinal + *lá de* + month: *an cúigiú lá de Mhárta*. On the date: *ar an gcúigiú lá*.', 'In a month: *i mí* and the genitive: *i mí na Nollag*.'],
  '*Ar an* puts urú on the ordinal: *ceathrú*, *ar an gceathrú*; c becomes gc. None on d, t, s, n or a vowel: *ar an dara*, *ar an ochtú*. *De* puts séimhiú on the month, and is *d\'* before a vowel or *fh*: *d\'Aibreán*, *d\'Fheabhra*.',
  [['', 'an', 'ar an'], ['1st', 'an chéad lá', 'ar an gcéad lá'], ['2nd', 'an dara lá', 'ar an dara lá'], ['4th', 'an ceathrú lá', 'ar an gceathrú lá'], ['5th', 'an cúigiú lá', 'ar an gcúigiú lá'], ['8th', 'an t-ochtú lá', 'ar an ochtú lá']],
  ['Rugadh í ar an ochtú lá de Bhealtaine. = She was born on the eighth of May.', 'Beidh mé ar saoire i mí Lúnasa. = I will be on holiday in August.'], 'After *ar an* séimhiú is standard too: *ar an chúigiú lá*.');

// ---- A nó ar ----
C('rel-dir', 'rel', 'Who, which: a', 'An coibhneas díreach',
  ['The person or thing is the subject or the object of the verb after it: *an fear a tháinig*, *an leabhar a léigh mé*.', 'After *is* with a word brought to the front: *is inné a tháinig sé*. After *cé*, *cad*, *nuair*.'],
  '*A* and séimhiú: *a cheannaigh*. In the past *d\'* stays before a vowel or f: *a d\'ól*, *a d\'fhág*. *Tá* becomes *atá*. *Deir*, *dúirt* and *fuair* take no séimhiú, and the past autonomous takes none.',
  [['', 'plain', 'who, which'], ['present', 'ceannaíonn sé', 'a cheannaíonn'], ['tá', 'tá sé', 'atá'], ['past', 'cheannaigh sé', 'a cheannaigh'], ['past, vowel', 'd\'ól sé', 'a d\'ól'], ['future', 'ceannóidh sé', 'a cheannóidh'], ['was done', 'tógadh é', 'a tógadh']],
  ['Is maith liom an cóta a cheannaigh tú. = I like the coat that you bought.', 'Cé atá ag an doras? = Who is at the door?'], 'Irish never leaves the *a* out, as English can: the book I read is *an leabhar a léigh mé*.');
C('rel-neg', 'rel', 'Who not: nach, nár', 'An coibhneas diúltach',
  ['Who or which does not: *daoine nach n-itheann feoil*. Direct and indirect are the same.'],
  '*Nach* and urú in every tense but the past: *nach dtagann*, *nach mbeidh*. In the past *nár* and séimhiú: *nár tháinig*. Six verbs keep *nach* in the past: *nach raibh*, *nach bhfaca*, *nach ndearna*, *nach bhfuair*, *nach ndeachaigh*, *nach ndúirt*.',
  [['', 'yes', 'not'], ['present', 'a itheann', 'nach n-itheann'], ['tá', 'atá', 'nach bhfuil'], ['past', 'a dhún', 'nár dhún'], ['bhí', 'a bhí', 'nach raibh'], ['rinne', 'a rinne', 'nach ndearna'], ['future', 'a osclóidh', 'nach n-osclóidh']],
  ['Tá daoine ann nach n-itheann feoil. = There are people who don\'t eat meat.', 'Cé hiad na daoine nár tháinig fós? = Who are the people who haven\'t come yet?'], null);
C('rel-ait', 'rel', 'The place, the reason, the way', 'An áit, an fáth, an chaoi',
  ['In which, for which: after *áit*, *fáth*, *cúis*, *caoi*, *slí*, *bealach*: *an áit a raibh mé*, *an fáth ar imigh sé*, *an chaoi a n-oibríonn sé*.', 'Their questions too: *cén áit*, *cén fáth*, *cén chaoi*.'],
  'Indirect *a* and urú, with the dependent form: *a bhfuil*, *a raibh*. In the past *ar* and séimhiú: *ar chuir*. After *an áit* and *an chaoi*, *ina* and *inar* are right too.',
  [['', 'after áit, fáth, caoi'], ['tá', 'a bhfuil'], ['bhí', 'a raibh'], ['present', 'a gceannaíonn'], ['past', 'ar cheannaigh'], ['past (téigh)', 'a ndeachaigh'], ['not', 'nach, nár']],
  ['Ní thuigim an chaoi a n-oibríonn an meaisín seo. = I don\'t understand how this machine works.', 'Sin an áit ar thit sí. = That\'s where she fell.'], 'In speech the direct *a* is common after *an chaoi* and *an áit* (*an áit a bhí mé*). With *an lá*, *an t-am* both are standard, and *an uair* and *nuair* take the direct.');
C('rel-uile', 'rel', 'Whoever, all that', 'An té, cibé, gach a',
  ['The one who, whoever: *an té a bhrisfidh an dlí*, *cibé duine a tháinig*. Whatever: *cibé rud a iarrfaidh sí*.', 'All that: *gach a bhfuil agam*, *gach ar ól siad*, *sin a bhfuil ann*.'],
  '*An té*, *cibé duine* and *cibé rud* are followed like any noun: direct *a* if it is the subject or object. *A* meaning all that is always indirect: *a* and urú, *ar* in the past.',
  [['', 'form'], ['whoever will break', 'an té a bhrisfidh'], ['whatever she asks', 'cibé rud a iarrfaidh sí'], ['all that I have', 'gach a bhfuil agam'], ['all that they drank', 'gach ar ól siad']],
  ['Is leatsa gach a bhfuil agam. = All that I have is yours.', 'An té a bhrisfidh an dlí, íocfaidh sé as. = Whoever breaks the law will pay for it.'], '*Cibé áit* is a place, so it is indirect: *cibé áit a rachaidh tú*.');

// ---- Go, gur, nach, nár ----
C('goi-lait', 'goi', 'That, in the present', 'Go agus nach san aimsir láithreach',
  ['After *ceapaim*, *sílim*, *deir sé*, *tá a fhios agam*, *is trua*: *ceapaim go bhfuil an ceart agat*.'],
  '*Go* and urú, *nach* and urú (that not). *Tá* becomes *go bhfuil*, *nach bhfuil*. A vowel takes *n-*: *go n-oibríonn*.',
  [['', 'that', 'that not'], ['tá', 'go bhfuil', 'nach bhfuil'], ['cónaíonn', 'go gcónaíonn', 'nach gcónaíonn'], ['ólann', 'go n-ólann', 'nach n-ólann'], ['bíonn', 'go mbíonn', 'nach mbíonn']],
  ['Sílim go n-oibríonn sé in ospidéal. = I think he works in a hospital.', 'Tá brón orm nach bhfuil an t-airgead agam. = I\'m sorry I don\'t have the money.'], 'Irish never leaves "that" out.');
C('goi-caite', 'goi', 'That, in the past', 'Gur agus nár san aimsir chaite',
  ['Something that happened, told after a verb of saying or thinking: *chuala mé gur dhíol siad an teach*.'],
  '*Gur* and séimhiú, *nár* and séimhiú (that not), with no *d\'*: *gur ól*, *nár fhág*. Six verbs take *go* and *nach* with their dependent form.',
  [['', 'that', 'that not'], ['dhíol', 'gur dhíol', 'nár dhíol'], ['d\'ól', 'gur ól', 'nár ól'], ['bhí', 'go raibh', 'nach raibh'], ['chonaic', 'go bhfaca', 'nach bhfaca'], ['rinne', 'go ndearna', 'nach ndearna'], ['fuair', 'go bhfuair', 'nach bhfuair'], ['chuaigh', 'go ndeachaigh', 'nach ndeachaigh'], ['dúirt', 'go ndúirt', 'nach ndúirt']],
  ['Chuala mé go bhfuair tú post nua. = I heard that you got a new job.', 'Is trua nár tháinig tú linn. = It\'s a pity you didn\'t come with us.'], null);
C('goi-fhaist', 'goi', 'That, in the future', 'Go agus nach san aimsir fháistineach',
  ['Something still to come, told now: *deir siad go dtiocfaidh sneachta*, *tá súil agam go mbeidh sé ann*.'],
  '*Go* and urú, *nach* and urú, with the future. *Gheobhaidh* becomes *go bhfaighidh*; *rachaidh* shows no urú.',
  [['', 'that', 'that not'], ['beidh', 'go mbeidh', 'nach mbeidh'], ['tiocfaidh', 'go dtiocfaidh', 'nach dtiocfaidh'], ['gheobhaidh', 'go bhfaighidh', 'nach bhfaighidh'], ['déarfaidh', 'go ndéarfaidh', 'nach ndéarfaidh']],
  ['Tá súil agam go mbeidh an aimsir go maith. = I hope the weather will be good.', 'Is dócha nach mbeidh mé ann. = I probably won\'t be there.'], null);
C('goi-coinn', 'goi', 'Said that ... would', 'Go agus nach sa mhodh coinníollach',
  ['A future told in the past: *tiocfaidh mé* becomes *dúirt sé go dtiocfadh sé*. English does the same: will, would.'],
  '*Go* and urú, *nach* and urú, with the conditional, and no *d\'*: *go n-ólfadh*, *go bhfanfadh*. *Gheobhadh* becomes *go bhfaigheadh*.',
  [['said', 'told later'], ['tiocfaidh mé', 'dúirt sé go dtiocfadh sé'], ['beidh mé ann', 'dúirt sí go mbeadh sí ann'], ['ní dhéanfaidh mé é', 'dúirt sé nach ndéanfadh sé é'], ['gheobhaidh mé é', 'dúirt mé go bhfaighinn é']],
  ['Dúirt sé go dtiocfadh sé ag a hocht. = He said he would come at eight.', 'Bhí a fhios agam nach ndéanfadh sé dearmad. = I knew he wouldn\'t forget.'], null);
C('goi-saor', 'goi', 'That it was done', 'Go agus gur leis an saorbhriathar',
  ['A report with nobody named: *deirtear gur cailleadh na mílte*, *dúradh liom nach nglactar le hairgead tirim*.'],
  'Past: *gur* and *nár* with no séimhiú on the autonomous (*gur gortaíodh*). Other tenses: *go* and *nach* with urú (*go n-osclófar*). The six verbs keep *go*: *go ndearnadh*, *go bhfacthas*.',
  [['', 'that', 'that not'], ['gortaíodh', 'gur gortaíodh', 'nár gortaíodh'], ['rinneadh', 'go ndearnadh', 'nach ndearnadh'], ['osclófar', 'go n-osclófar', 'nach n-osclófar'], ['glactar', 'go nglactar', 'nach nglactar']],
  ['Fógraíodh go n-osclófar an bóthar Dé Luain. = It was announced that the road will open on Monday.', 'Tuairiscíodh gur gortaíodh beirt. = It was reported that two people were injured.'], null);

// ---- Má, dá, mura ----
C('ma-ma', 'ma', 'If, real: má', 'Má',
  ['A condition that may well be so: *má bhíonn am agam, glaofaidh mé ort*. Present, even about tomorrow, or past.'],
  '*Má* and séimhiú: *má thagann*. Never the future. *Tá*, *deir*, *fuair* take no séimhiú: *má tá*. In the past the verb is as in a statement: *má chonaic tú*, *má d\'ól sé*.',
  [['', 'if'], ['present', 'má thagann sé'], ['tá', 'má tá, má bhíonn'], ['past', 'má chuir sé'], ['past, vowel', 'má d\'ól sé'], ['past (feic)', 'má chonaic sé']],
  ['Má bhíonn an aimsir go maith, rachaimid ag siúl. = If the weather is good, we\'ll go walking.', 'Má rinne tú botún, abair é. = If you made a mistake, say so.'], null);
C('ma-da', 'ma', 'If, unreal: dá', 'Dá',
  ['A condition that is not so, or not likely: *dá mbeadh an t-am agam, dhéanfainn é* (if I had the time).'],
  '*Dá*, urú and the conditional: *dá gcaillfeá*, *dá n-úsáidfimis*. The other half is conditional too, with séimhiú.',
  [['', 'if ... would'], ['bí, mé', 'dá mbeinn'], ['bí, sé', 'dá mbeadh sé'], ['téigh, tú', 'dá rachfá'], ['ceannaigh, mé', 'dá gceannóinn'], ['ól, siad', 'dá n-ólfaidís']],
  ['Dá mbeadh an t-am agam, dhéanfainn é. = If I had the time, I would do it.', 'Cad a dhéanfá dá gcaillfeá do phost? = What would you do if you lost your job?'], '*Má* is for what may happen, *dá* for what you only imagine.');
C('ma-mura', 'ma', 'If not, unless: mura', 'Mura, murar',
  ['If not: *mura bhfuil tú réidh, fanfaidh mé*. With would: *mura mbeadh an léarscáil againn*.'],
  '*Mura* and urú, with the dependent form: *mura bhfuil*, *mura raibh*. In the past *murar* and séimhiú: *murar tháinig*; the six verbs keep *mura*: *mura bhfaca*.',
  [['', 'if not'], ['tá', 'mura bhfuil'], ['present', 'mura dtagann'], ['past', 'murar tháinig'], ['past (feic)', 'mura bhfaca'], ['would', 'mura dtiocfadh']],
  ['Mura n-osclaíonn an doras, brúigh é. = If the door doesn\'t open, push it.', 'Mura bhfaca tú an nuacht, ní chreidfidh tú an scéal. = If you didn\'t see the news, you won\'t believe the story.'], 'You may also meet the future (*mura dtiocfaidh*) and the subjunctive (*mura dtaga*).');
C('ma-cuid', 'ma', 'The other half', 'An dara leath',
  ['What follows from the condition: *má thagann tú, beidh fáilte romhat*; *dá dtiocfá, bheadh fáilte romhat*.'],
  'With *má* (or *mura* and the present): future, or a command. With *dá* (or *mura* and the conditional): conditional, with séimhiú or *d\'*.',
  [['if', 'then'], ['má bhíonn am agam', 'glaofaidh mé ort'], ['má fheiceann tú é', 'abair leis'], ['dá mbeadh am agam', 'ghlaofainn ort'], ['mura mbeadh sé ann', 'd\'imeoinn abhaile']],
  ['Dá bhfaighinn an post, bhogfainn go Baile Átha Cliath. = If I got the job, I would move to Dublin.', 'Má imríonn siad mar sin arís, caillfidh siad. = If they play like that again, they\'ll lose.'], null);
C('ma-cen', 'ma', 'Which word: má, dá or mura', 'Cé acu: má, dá, mura',
  ['Look at the verb after the gap. Séimhiú and the present or past: *má*. Urú and the conditional: *dá*. Urú and "not" in the English: *mura*.'],
  '*Murar* and *sular* are the past of *mura* and *sula*, with séimhiú after them.',
  [['verb', 'word'], ['bhíonn, thagann', 'má'], ['mbeadh, dtiocfadh', 'dá'], ['bhfuil, dtagann (not)', 'mura'], ['tháinig, chuir (not)', 'murar']],
  ['Má bhíonn sé tirim, siúlfaimid. = If it\'s dry, we\'ll walk.', 'Dá mbeadh rogha agam, d\'fhanfainn. = If I had a choice, I would stay.', 'Mura bhfuil tú réidh, fanfaidh mé. = If you aren\'t ready, I\'ll wait.'], null);
C('ma-am', 'ma', 'When and before: nuair, sula', 'Nuair a, sula',
  ['*Nuair a* when, *sula* before. About the future *nuair a* takes the future: *nuair a thiocfaidh sé* (when he comes).'],
  '*Nuair a* is direct: *a* and séimhiú, *nuair a bhí*, *nuair a d\'ól*. *Sula* and urú: *sula dtéann*; in the past *sular* and séimhiú: *sular fhág*; the six verbs *sula raibh*, *sula bhfaca*.',
  [['', 'when', 'before'], ['future', 'nuair a thiocfaidh', 'sula dtiocfaidh'], ['present', 'nuair a thagann', 'sula dtagann'], ['past', 'nuair a tháinig', 'sular tháinig'], ['past (bí)', 'nuair a bhí', 'sula raibh']],
  ['Nuair a thiocfaidh Seán abhaile, íosfaimid. = When Seán comes home, we\'ll eat.', 'Bhí siad imithe sular tháinig an garda. = They were gone before the guard came.'], null);

// ---- An Ginideach ----
C('gin-m', 'gin', 'Of the: masculine nouns', 'An ginideach: firinscneach',
  ['*Doras an tí*, *hata an fhir*, *captaen an bháid*: the second noun is masculine and has *an*.'],
  '*An* stays and puts séimhiú on the noun: *an fhir*. Not on d or t (*an dorais*); s becomes *ts* (*an tseomra*); a vowel takes nothing, so *an t-arán* loses its t: *blas an aráin*. The end usually turns slender (*bád*, *báid*), *-ach* becomes *-aigh*, agent nouns in *-óir*, *-eoir*, *-úir* add *-a* (*dochtúra*), and nouns in a vowel or *-ín* do not change.',
  [['', 'the', 'of the'], ['slender', 'an bád', 'an bháid'], ['-ach', 'an t-earrach', 'an earraigh'], ['agent noun', 'an buachaill', 'an bhuachalla'], ['one syllable, -a', 'an rang', 'an ranga'], ['vowel', 'an cóta', 'an chóta'], ['s', 'an seomra', 'an tseomra'], ['own form', 'an teach', 'an tí']],
  ['Tá eochair an chairr agam. = I have the key of the car.', 'Tá fuinneog an tseomra oscailte. = The window of the room is open.'], 'Only one article, on the last noun: *doras an tí*, never *an doras an tí*.');
C('gin-f', 'gin', 'Of the: feminine nouns', 'An ginideach: baininscneach',
  ['*Doras na scoile*, *hata na mná*, *eochair na hoifige*: the second noun is feminine.'],
  '*An* becomes *na*, with no séimhiú; a vowel takes h: *na hoifige*. The end usually adds *-e* (*scoil*, *scoile*; *sráid*, *sráide*); *-each* and *-ach* become *-í* and *-aí* (*báisteach*, *báistí*); nouns in *-acht* and many in *-áint*, *-int* add or end in *-a* (*Gaeltachta*); some add *-ach* (*cathair*, *cathrach*); a vowel ending does not change.',
  [['', 'the', 'of the'], ['-e', 'an tsráid', 'na sráide'], ['-ach to -aí', 'an ghealach', 'na gealaí'], ['-a', 'an Ghaeltacht', 'na Gaeltachta'], ['-ach', 'an chathair', 'na cathrach'], ['vowel', 'an oíche', 'na hoíche'], ['own form', 'an bhean', 'na mná']],
  ['Cé a dhún doras na cistine? = Who closed the door of the kitchen?', 'Tá eochair na hoifige caillte. = The key of the office is lost.'], null);
C('gin-vn', 'gin', 'After ag and a verbal noun', 'An ginideach: ag + ainm briathartha',
  ['The object of *ag déanamh*, *ag ól*, *ag glanadh* is genitive: *ag ól uisce*, *ag ithe an dinnéir*, *ag glanadh na sráide*.'],
  'With *an* or *na*, as in of the: *an* and séimhiú for a masculine noun, *na* for a feminine one. With no article only the end of the noun changes, with no séimhiú: *ag ithe feola*, *ag tógáil droichid*.',
  [['', 'after ag + verbal noun'], ['an dinnéar', 'ag ithe an dinnéir'], ['an obair', 'ag déanamh na hoibre'], ['feoil', 'ag ithe feola'], ['airgead', 'ag caitheamh airgid']],
  ['Tá sé ag léamh an pháipéir. = He is reading the paper.', 'Tá mo dheartháir ag lorg oibre. = My brother is looking for work.'], 'A noun with an adjective and no article stays as it is: *ag imirt peil Mheiriceánach*. See the card on when it stays.');
C('gin-prep', 'gin', 'After compound prepositions', 'An ginideach: réamhfhocail chomhshuite',
  ['Prepositions of two words, or old nouns: *tar éis*, *i rith*, *ar feadh*, *os comhair*, *in aghaidh*, *ar son*, *i ndiaidh*, *de bharr*, *de réir*, *i measc*, *le haghaidh*, and *timpeall*, *trasna*, *cois*, *chun*.'],
  'The noun after them is genitive: *tar éis an lóin*, *i rith na bliana*, *ar feadh tamaill*. Form it as in of the.',
  [['preposition', 'example'], ['tar éis (after)', 'tar éis na scoile'], ['i rith (during)', 'i rith an lae'], ['ar feadh (for)', 'ar feadh seachtaine'], ['os comhair (in front of)', 'os comhair an tséipéil'], ['trasna (across)', 'trasna an bhóthair'], ['ar son (for the sake of)', 'ar son na clainne']],
  ['Tá an madra i ndiaidh an chait. = The dog is after the cat.', 'D\'fhan sí i Londain ar feadh míosa. = She stayed in London for a month.'], 'They end in a noun (*éis*, *rith*, *comhair*), so what follows is "of": in the run of the year.');
C('gin-qty', 'gin', 'After a quantity or a noun', 'An ginideach: cainníocht',
  ['How much of it: *go leor ama*, *a lán oibre*, *píosa aráin*, *buidéal fíona*, *tuilleadh eolais*, *an iomarca siúcra*.', 'What kind: *múinteoir ceoil*, *club peile*, *ticéad traenach*.'],
  'The second noun has no article and goes in the genitive: only its end changes. (After a feminine noun it may also take séimhiú: see the card on the second noun.)',
  [['noun', 'of it'], ['am', 'go leor ama'], ['airgead', 'a lán airgid'], ['obair', 'tuilleadh oibre'], ['arán', 'píosa aráin'], ['feoil', 'punt feola'], ['ceol', 'múinteoir ceoil']],
  ['Níl go leor airgid agam. = I don\'t have enough money.', 'Is múinteoir ceoil í Síle. = Síle is a music teacher.'], '*Cúpla*, *gach*, *cé mhéad* and numbers take the plain singular instead: *cúpla lá*.');
C('gin-pl', 'gin', 'Of the: plural', 'An ginideach iolra',
  ['Of several: *bróga na bpáistí*, *hataí na bhfear*, *glór na n-éan*. *Na* and urú, for both genders.'],
  'A strong plural (ending in *-í*, *-anna*, *-acha*, *-ta*, *-te*, *-the*) keeps its plural form: *na páistí*, *na bpáistí*. A weak plural (it only turned slender, or added *-a*) goes back to the form of the singular: *na fir*, *na bhfear*; *na bróga*, *na mbróg*.',
  [['', 'plural', 'of the'], ['strong', 'na páistí', 'na bpáistí'], ['strong', 'na tithe', 'na dtithe'], ['weak', 'na fir', 'na bhfear'], ['weak', 'na héin', 'na n-éan'], ['weak', 'na bróga', 'na mbróg'], ['own form', 'na mná', 'na mban']],
  ['Bhí bróga na bpáistí fliuch. = The children\'s shoes were wet.', 'Tá leithreas na mban ar dheis. = The women\'s toilet is on the right.'], 'l, m, n, r and s show no urú: *na múinteoirí*, *na saoránach*.');
C('gin-slabhra', 'gin', 'Chains: only the last noun', 'Slabhra: an focal deireanach',
  ['Two nouns or more in a row: the hat of the man of the house: *hata fhear an tí*.'],
  'Only the last noun is genitive (*an tí*). The one before it keeps its plain form (*fear*, not *fir*). If the group is definite (it ends in *an*, *na*, a name or *mo*), that noun takes séimhiú: *hata fhear an tí*, *doras theach Mháire*.',
  [['two nouns', 'three nouns'], ['fear an tí', 'hata fhear an tí'], ['teach Mháire', 'doras theach Mháire'], ['bainisteoir na hoifige', 'ainm bhainisteoir na hoifige'], ['polasaí an rialtais', 'ag plé pholasaí an rialtais']],
  ['Bhris siad fuinneog theach an tsagairt. = They broke the window of the priest\'s house.', 'Tá carr chara Sheáin lasmuigh. = Seán\'s friend\'s car is outside.'], 'The same after *ag* + verbal noun and compound prepositions: *os comhair dhoras na cúirte*.');
C('gin-gan', 'gin', 'When it stays as it is', 'Gan ghinideach',
  ['A noun that belongs to *a* + verbal noun: *chun an obair a dhéanamh*, *tar éis an litir a scríobh*.', 'A noun with no article and a word that describes it: *ag imirt peil Mheiriceánach*, *ag ól cupán tae*, *go leor báisteach throm*, *cois abhainn chiúin*.', 'A noun in a phrase that leans on its preposition: *ag baint taitneamh as*, *ag cur deireadh le*.'],
  'In all three the noun keeps its plain form where you would expect a genitive. With an article it is genitive again: *ag ól an chupáin tae*.',
  [['genitive', 'stays as it is'], ['ag déanamh na hoibre', 'chun an obair a dhéanamh'], ['ag imirt peile', 'ag imirt peil Mheiriceánach'], ['cois abhann', 'cois abhainn chiúin'], ['ag lorg poist', 'ag lorg post páirtaimseartha']],
  ['Tá mé ag réiteach cupán tae. = I\'m making a cup of tea.', 'Tháinig mé chun an obair a dhéanamh. = I came to do the work.'], 'Many good speakers also say *ag baint taitnimh as*.');
C('gin-len', 'gin', 'The second noun: gloine bhainne', 'An dara hainmfhocal',
  ['Two nouns with no article, the first one feminine and singular: *gloine bhainne*, *páirc pheile*, *uirlis cheoil*.'],
  'The second noun is genitive and takes séimhiú. Not in these cases: d, t, s after d, n, t, l, s (*scoil samhraidh*, *bean tí*); f (*oíche filíochta*); a genitive plural (*scoil buachaillí*); a person or animal (*lámh cailín*); after *oifig*, *comhairle*, *roinn*, *scéim*, *foireann* and their kind (*comhairle contae*); after a vague quantity (*easpa bia*). After a masculine noun there is never séimhiú: *buidéal bainne*.',
  [['séimhiú', 'none'], ['gloine bhainne', 'buidéal bainne'], ['páirc pheile', 'scoil samhraidh'], ['léine chadáis', 'oíche filíochta'], ['obair bhaile', 'oifig ticéad']],
  ['D\'ól mé gloine bhainne. = I drank a glass of milk.', 'Seinneann sé uirlis cheoil. = He plays a musical instrument.'], null);

// ---- Aidiachtaí ----
C('aid-inscne', 'aid', 'A big house, a big street', 'Inscne',
  ['An adjective right after a singular noun: *teach mór*, *sráid mhór*.'],
  'Séimhiú after a feminine noun, none after a masculine one. Vowels, l, n and r show nothing: *bean ard*. After *tá* the adjective never changes: *tá an tsráid mór*.',
  [['masculine', 'feminine'], ['teach mór', 'sráid mhór'], ['lá fuar', 'oíche fhuar'], ['béile blasta', 'ceist dheacair'], ['fear ard', 'bean ard']],
  ['Is cathair mhór í Baile Átha Cliath. = Dublin is a big city.', 'Is leabhar maith é seo. = This is a good book.'], null);
C('aid-iolra', 'aid', 'Plural adjectives', 'Aidiacht san uimhir iolra',
  ['After a plural noun: *daoine móra*, *cailíní ciúine*, *fir mhóra*.'],
  'Broad: add *-a* (*mór*, *móra*). Slender: add *-e* (*ciúin*, *ciúine*); *-úil* becomes *-úla*. A vowel ending does not change (*blasta*; but *te*, *teo* and *breá*, *breátha*). Séimhiú only if the plural noun ends in a slender consonant: *fir mhóra*, *éin bheaga*.',
  [['noun', 'with mór', 'with ciúin'], ['daoine', 'daoine móra', 'daoine ciúine'], ['fuinneoga', 'fuinneoga móra', 'fuinneoga ciúine'], ['fir', 'fir mhóra', 'fir chiúine'], ['éin', 'éin mhóra', 'éin chiúine']],
  ['Tá súile gorma aici. = She has blue eyes.', 'Bhí fir mhóra ag an doras. = There were big men at the door.'], null);
C('aid-gin', 'aid', 'Of the big man, of the young woman', 'Aidiacht sa ghinideach',
  ['An adjective after a noun that is genitive: *doras an tí bhig*, *cóta na mná óige*.'],
  'Masculine: slender and séimhiú (*mór*, *an fhir mhóir*; *-ach* becomes *-aigh*). Feminine: the *-e* form and no séimhiú (*na mná móire*; *-ach* becomes *-aí*). Plural: the base form after a weak plural (*na bhfear mór*), the plural after a strong one (*na ndaoine saibhre*). A vowel ending stays, with séimhiú for a masculine noun: *an chairr nua*, *an tsamhraidh the*.',
  [['', 'noun', 'of the'], ['masculine', 'fear mór', 'an fhir mhóir'], ['feminine', 'bean mhór', 'na mná móire'], ['weak plural', 'fir mhóra', 'na bhfear mór'], ['strong plural', 'daoine móra', 'na ndaoine móra']],
  ['Tá doras an tí bhig briste. = The door of the small house is broken.', 'Tá cóta na mná óige caillte. = The young woman\'s coat is lost.'], null);
C('aid-nios', 'aid', 'More: níos', 'Breischéim: níos',
  ['Bigger, more expensive: *níos mó*, *níos daoire*. Than is *ná*: *níos airde ná mise*.'],
  '*Níos* and the graded form, which is like the feminine genitive: *ard*, *airde*; *-úil*, *-úla*; *-ach*, *-aí*; a vowel ending stays (*casta*). Some have their own: *maith*, *fearr*; *olc*, *measa*; *mór*, *mó*; *beag*, *lú*.',
  [['', 'more'], ['ard', 'níos airde'], ['suimiúil', 'níos suimiúla'], ['tábhachtach', 'níos tábhachtaí'], ['maith', 'níos fearr'], ['olc', 'níos measa'], ['mór', 'níos mó'], ['beag', 'níos lú'], ['furasta', 'níos fusa']],
  ['Tá Seán níos airde ná a athair. = Seán is taller than his father.', 'Tá an leabhar níos fearr ná an scannán. = The book is better than the film.'], 'Never *níos mó álainn*: *níos áille*.');
C('aid-is', 'aid', 'Most: is', 'Sárchéim: is',
  ['The biggest, the most expensive: noun + *is* + the graded form: *an teach is mó*, *an duine is óige*.'],
  'It is a relative: the house that is bigger than all. The same form as after *níos*: *airde*, *fearr*, *tábhachtaí*. In the past *is* becomes *ba* or *ab*.',
  [['', 'the most'], ['ard', 'an buachaill is airde'], ['saibhir', 'an duine is saibhre'], ['álainn', 'an áit is áille'], ['maith', 'an bhialann is fearr'], ['fada', 'an lá is faide'], ['te', 'an seomra is teo']],
  ['Sin an bhialann is fearr sa bhaile. = That\'s the best restaurant in town.', 'Is í an tsláinte an rud is tábhachtaí. = Health is the most important thing.'], null);
C('aid-ba', 'aid', 'Most and more, in the past', 'Ab, ba, ní ba',
  ['The best, about the past or with would: *ba é Pól an buachaill ab fhearr*. Better, about the past: *ní b\'fhearr* (or *níos fearr*).'],
  'Most: *is* becomes *ba* and séimhiú (*ba mhó*), *ab* before a vowel or *fh* (*ab airde*, *ab fhearr*). More: *níos* can become *ní ba* and séimhiú (*ní ba mhó*), *ní b\'* before a vowel or *fh*. *Is fearr liom* becomes *b\'fhearr liom*.',
  [['', 'now', 'past, would'], ['the most', 'is mó', 'ba mhó'], ['the best', 'is fearr', 'ab fhearr'], ['the tallest', 'is airde', 'ab airde'], ['better', 'níos fearr', 'ní b\'fhearr'], ['I prefer', 'is fearr liom', 'b\'fhearr liom']],
  ['Ba é an lá ba mheasa de mo shaol é. = It was the worst day of my life.', 'B\'fhearr liom fanacht sa bhaile. = I would prefer to stay at home.'], null);
C('aid-da', 'aid', 'However good: dá', 'Dá fheabhas',
  ['However big, however good: *dá mhéad*, *dá fheabhas*.'],
  '*Dá* and séimhiú on the noun made from the adjective: *mór*, *méad*; *maith*, *feabhas*; *olc*, *olcas*; *fada*, *fad*; *fuar*, *fuaire*. Most are the same as the graded form.',
  [['', 'however'], ['mór', 'dá mhéad'], ['maith', 'dá fheabhas'], ['olc', 'dá olcas'], ['fada', 'dá fhad'], ['fuar', 'dá fhuaire'], ['saibhir', 'dá shaibhre']],
  ['Dá fhad an oíche, tagann an lá. = However long the night, the day comes.', 'Dá olcas an aimsir, tagann siad. = However bad the weather, they come.'], 'This *dá* is not the *dá* that means if.');

// ---- Uimhreacha ----
C('uimh-rud', 'uimh', 'Counting things', 'Rudaí a chomhaireamh',
  ['A number and a thing: *trí chat*, *ocht gcat*, *dhá theach déag*.'],
  'The noun stays singular. 2 to 6 (and 12 to 16): séimhiú. 7 to 10 (and 17 to 19): urú. One: *cat amháin*; eleven: *aon chat déag* (*aon* leaves d, t, s). *Déag* is *dhéag* after a noun that ends in a vowel: *dhá sheomra dhéag*.',
  [['', 'cat', 'seomra'], ['1', 'cat amháin', 'seomra amháin'], ['2', 'dhá chat', 'dhá sheomra'], ['7', 'seacht gcat', 'seacht seomra'], ['12', 'dhá chat déag', 'dhá sheomra dhéag'], ['18', 'ocht gcat déag', 'ocht seomra dhéag']],
  ['Cheannaigh mé ceithre chupán inné. = I bought four cups yesterday.', 'Tá seacht dteach ar an tsráid seo. = There are seven houses on this street.'], null);
C('uimh-bliain', 'uimh', 'Years, times, and "of them"', 'Bliain, uair, ceann',
  ['*Bliain*, *seachtain*, *uair* (a time) and *ceann* (one of them) have their own form after 3 to 10.'],
  '3 to 6: *bliana*, *seachtaine*, *cinn* with no séimhiú, *huaire* with h. 7 to 10: urú, *mbliana*, *n-uaire*, *gcinn*. 2 is séimhiú: *dhá bhliain*. 20, 30: plain, *fiche bliain*. *Déag* stays plain after these forms.',
  [['', 'bliain', 'seachtain', 'uair', 'ceann'], ['2', 'dhá bhliain', 'dhá sheachtain', 'dhá uair', 'dhá cheann'], ['3', 'trí bliana', 'trí seachtaine', 'trí huaire', 'trí cinn'], ['7', 'seacht mbliana', 'seacht seachtaine', 'seacht n-uaire', 'seacht gcinn'], ['20', 'fiche bliain', 'fiche seachtain', 'fiche uair', 'fiche ceann']],
  ['Bhí mé ann ar feadh trí bliana. = I was there for three years.', 'Chonaic mé an scannán sin ocht n-uaire. = I saw that film eight times.'], 'Hours by the clock are counted as any noun: *trí uair an chloig*, *ocht n-uair an chloig*.');
C('uimh-aid', 'uimh', 'A number, a noun and an adjective', 'Uimhir agus aidiacht',
  ['*Dhá ghúna dhearga* (two red dresses), *ocht n-oileán bheaga*.'],
  'From 2 to 19 the noun is singular but the adjective is plural, with séimhiú, for both genders. The noun takes its own séimhiú or urú from the number.',
  [['', 'cat dubh', 'fuinneog mhór'], ['1', 'cat dubh amháin', 'fuinneog mhór amháin'], ['2', 'dhá chat dhubha', 'dhá fhuinneog mhóra'], ['7', 'seacht gcat dhubha', 'seacht bhfuinneog mhóra']],
  ['Tá dhá fhuinneog mhóra sa seomra. = There are two big windows in the room.', 'Tá trí chat dhubha ag mo chomharsa. = My neighbour has three black cats.'], null);
C('uimh-data', 'uimh', 'Dates: ordinal and lá', 'Dátaí le horduimhir',
  ['On the fourth of March: *ar an gceathrú lá de Mhárta*. On the eleventh: *ar an aonú lá déag*.'],
  'After *ar an* the ordinal takes urú: *ceathrú*, *gceathrú*; *fichiú*, *bhfichiú*. None on d, t, s, n or a vowel: *ar an dara lá*, *ar an ochtú lá*. *Lá* does not change, and *déag* stays plain after it.',
  [['', 'on it'], ['1', 'ar an gcéad lá'], ['3', 'ar an tríú lá'], ['5', 'ar an gcúigiú lá'], ['11', 'ar an aonú lá déag'], ['15', 'ar an gcúigiú lá déag'], ['20', 'ar an bhfichiú lá']],
  ['Beidh an bhainis ar an gceathrú lá de Lúnasa. = The wedding will be on the fourth of August.', 'Bíonn an fhéile ann ar an gcúigiú lá déag d\'Iúil. = The festival is on the fifteenth of July.'], 'Séimhiú is standard too: *ar an cheathrú lá*.');
C('uimh-mor', 'uimh', 'Twenty and up', 'Móruimhreacha',
  ['*Fiche*, *tríocha*, *daichead*, *caoga*, *seasca*, *seachtó*, *ochtó*, *nócha*, *céad*, *míle*.'],
  'The noun stays singular and unchanged: *fiche ceist*, *céad duine*, *míle teach*.',
  [['', 'Irish'], ['20', 'fiche ceist'], ['30', 'tríocha ceist'], ['40', 'daichead ceist'], ['50', 'caoga ceist'], ['100', 'céad ceist'], ['1000', 'míle ceist']],
  ['Bhí daichead duine ag an gcóisir. = There were forty people at the party.', 'Siúlann sé fiche ciliméadar gach seachtain. = He walks twenty kilometres every week.'], null);

// ---- Á dhéanamh ----
C('adh-e', 'adh', 'Doing it: him, her, them', 'Á dhéanamh',
  ['The object of *ag* + verbal noun is he, she, it or they: I am doing it is *tá mé á dhéanamh*.'],
  '*Ag* and *a* become *á* before the verbal noun. Him or a masculine it: séimhiú. Her or a feminine it: no change, h on a vowel. Them: urú.',
  [['', 'déanamh', 'ól'], ['him, it (m)', 'á dhéanamh', 'á ól'], ['her, it (f)', 'á déanamh', 'á hól'], ['them', 'á ndéanamh', 'á n-ól']],
  ['Tá an leabhar go maith. Tá mé á léamh. = The book is good. I\'m reading it.', 'Tá an obair le déanamh. Cé atá á déanamh? = The work is to be done. Who is doing it?'], '*Ag déanamh é* is never right.');
C('adh-mise', 'adh', 'Me, you, us', 'Do mo, do do, dár',
  ['The object is me, you or us: they are praising me is *tá siad do mo mholadh*.'],
  '*Do mo* and *do do* take séimhiú (*do m\'*, *do d\'* before a vowel or *fh*). *Dár* (us) and *do bhur* (you, plural) take urú.',
  [['', 'moladh', 'cloisteáil'], ['me', 'do mo mholadh', 'do mo chloisteáil'], ['you', 'do do mholadh', 'do do chloisteáil'], ['us', 'dár moladh', 'dár gcloisteáil'], ['you (plural)', 'do bhur moladh', 'do bhur gcloisteáil']],
  ['Cé atá do mo lorg? = Who is looking for me?', 'Níl siad dár gcloisteáil. = They don\'t hear us.'], null);
C('adh-deantar', 'adh', 'Being done', 'Á dhéanamh: rud atá ar siúl',
  ['Something is being done, and nobody is named: *tá an teach á thógáil*. Who does it can follow with *ag*: *á thógáil ag Pól*.'],
  '*Á* agrees with the thing itself. Masculine: séimhiú (*an dinnéar á ithe*, *an teach á thógáil*). Feminine: no change, h on a vowel (*an obair á déanamh*). Plural: urú (*na fuinneoga á nglanadh*).',
  [['thing', 'being ...'], ['an teach (m)', 'á thógáil'], ['an obair (f)', 'á déanamh'], ['an fhéile (f)', 'á heagrú'], ['na bróga', 'á nglanadh']],
  ['Tá na fuinneoga á nglanadh. = The windows are being cleaned.', 'Tá an Ghaeilge á múineadh i ngach scoil. = Irish is being taught in every school.'], null);

// ---- Déanta agam ----
C('va-ta', 'va', 'Is done, have done', 'Tá ... déanta',
  ['A thing is finished: *tá an doras dúnta*. I have done it: *tá an obair déanta agam*.'],
  'Verbal adjective: *-ta*, *-te* (*dúnta*, *briste*), *-tha*, *-the* after b, c, g, m, p, r (*curtha*, *íoctha*), *-fa* for verbs in *-bh* (*scríofa*), *-igh* becomes *-ithe* (*ceannaithe*). It never changes for gender or number.',
  [['', 'done'], ['dún', 'dúnta'], ['bris', 'briste'], ['cuir', 'curtha'], ['scríobh', 'scríofa'], ['ceannaigh', 'ceannaithe'], ['déan', 'déanta'], ['ith', 'ite'], ['abair', 'ráite'], ['tar', 'tagtha']],
  ['Tá an litir scríofa agam. = I have written the letter.', 'Tá an bus imithe. = The bus is gone.'], 'Do not mix it with the verbal noun: *déanamh* is doing, *déanta* is done.');
C('va-bhi', 'va', 'Had, will have, would have done', 'Bhí, beidh, bheadh ... déanta',
  ['*Bhí an obair déanta agam* (I had done it), *beidh sé déanta agam* (I will have), *bheadh sé déanta agam* (I would have).'],
  'Change the tense of *bí*; the verbal adjective stays.',
  [['', 'Irish'], ['have', 'tá sé ite agam'], ['had', 'bhí sé ite agam'], ['will have', 'beidh sé ite agam'], ['would have', 'bheadh sé ite agam'], ['hadn\'t', 'ní raibh sé ite agam']],
  ['Bhí an traein imithe nuair a tháinig sí. = The train had gone when she came.', 'Beidh an cúrsa críochnaithe agam i mí an Mheithimh. = I\'ll have finished the course in June.'], null);
C('va-agam', 'va', 'Who has done it: agam, aige', 'Déanta agam, déanta aige',
  ['The person who has done it comes with *ag*: *tá an scannán feicthe acu* (they have seen the film).'],
  '*Ag* and the person in one word, after the verbal adjective. With a name: *ag Pól*.',
  [['', 'by'], ['mé', 'agam'], ['tú', 'agat'], ['sé', 'aige'], ['sí', 'aici'], ['muid', 'againn'], ['sibh', 'agaibh'], ['siad', 'acu']],
  ['An bhfuil do dhinnéar ite agat? = Have you eaten your dinner?', 'Tá an chistin glanta ag Pól. = Pól has cleaned the kitchen.'], null);
C('va-eis', 'va', 'Have just done: tar éis', 'Tar éis rud a dhéanamh',
  ['Have just: *tá mé tar éis an litir a scríobh*. With *bhí* it is had just.'],
  '*Tar éis*, the object, then *a* and the verbal noun with séimhiú. The object is not genitive, because it belongs to the verbal noun. With no object: *tá mé tar éis ithe*.',
  [['', 'just'], ['scríobh', 'tar éis litir a scríobh'], ['ceannaigh', 'tar éis carr a cheannach'], ['ith', 'tar éis an dinnéar a ithe'], ['fág', 'tar éis an teach a fhágáil']],
  ['Tá siad tar éis carr nua a cheannach. = They have just bought a new car.', 'Tá sí tar éis an litir a scríobh. = She has just written the letter.'], null);
C('va-le', 'va', 'Still to do: le', 'Le déanamh',
  ['Still to be done: *tá a lán oibre le déanamh agam*.'],
  '*Le* and the verbal noun, with no séimhiú; h on a vowel: *le hithe*. Who has to do it comes with *ag*.',
  [['', 'to be done'], ['déan', 'le déanamh'], ['ceannaigh', 'le ceannach'], ['ith', 'le hithe'], ['íoc', 'le híoc']],
  ['Tá a lán oibre le déanamh agam inniu. = I have a lot of work to do today.', 'Tá an bille le híoc fós. = The bill is still to be paid.'], null);

// ---- Saorbhriathar ----
C('saor-caite', 'saor', 'It was done: past', 'An saorbhriathar san aimsir chaite',
  ['Nobody is named: *tógadh an teach in 1990*, *rugadh mé i gCorcaigh*.'],
  '*-adh*, *-eadh*, and *-aíodh*, *-íodh* for longer verbs, with no séimhiú and no *d\'*, even after *níor*: *níor tógadh*. Own forms: *rinneadh*, *dúradh*, *fuarthas*, *chonacthas*, *chualathas*, *thángthas*, *chuathas*, *bhíothas*.',
  [['', 'was ... ed', 'not'], ['tóg', 'tógadh', 'níor tógadh'], ['bris', 'briseadh', 'níor briseadh'], ['ceannaigh', 'ceannaíodh', 'níor ceannaíodh'], ['déan', 'rinneadh', 'ní dhearnadh'], ['feic', 'chonacthas', 'ní fhacthas'], ['faigh', 'fuarthas', 'ní bhfuarthas']],
  ['Goideadh mo rothar aréir. = My bike was stolen last night.', 'Níor íocadh as an mbéile fós. = The meal hasn\'t been paid for yet.'], 'A pronoun after it is an object: *rugadh é*, never *rugadh sé*.');
C('saor-lait', 'saor', 'It is done: present', 'An saorbhriathar san aimsir láithreach',
  ['What is done, what people do: *labhraítear Gaeilge anseo*.'],
  '*-tar*, *-tear*, and *-aítear*, *-ítear* for longer verbs. *Ní* puts séimhiú on it, *an*, *go*, *nach* urú. *Táthar* is from *tá*, *bítear* from *bíonn*.',
  [['', 'is ... ed'], ['dún', 'dúntar'], ['bris', 'bristear'], ['ceannaigh', 'ceannaítear'], ['labhair', 'labhraítear'], ['déan', 'déantar'], ['abair', 'deirtear'], ['feic', 'feictear']],
  ['Labhraítear Gaeilge sa cheantar seo. = Irish is spoken in this area.', 'Deirtear gur fear maith é. = It is said that he is a good man.'], null);
C('saor-fhaist', 'saor', 'It will be done: future', 'An saorbhriathar san aimsir fháistineach',
  ['What will be done: *osclófar an siopa amárach*.'],
  '*-far*, *-fear*, and *-ófar*, *-eofar* for longer verbs. Own forms: *déarfar*, *gheofar*, *tabharfar*, *tiocfar*, *rachfar*, *beifear*.',
  [['', 'will be ... ed'], ['dún', 'dúnfar'], ['bris', 'brisfear'], ['ceannaigh', 'ceannófar'], ['oscail', 'osclófar'], ['déan', 'déanfar'], ['abair', 'déarfar'], ['faigh', 'gheofar']],
  ['Pósfar iad i mí an Mheithimh. = They will be married in June.', 'Déarfar leat cathain a bheidh sé réidh. = You will be told when it is ready.'], null);
C('saor-coinn', 'saor', 'It would be done: conditional', 'An saorbhriathar sa mhodh coinníollach',
  ['What would be done: *dhéanfaí é*; after *dá*: *dá ndíolfaí an teach*.'],
  'Séimhiú (or *d\'*) at the front and *-faí*, *-fí* at the end; *-ófaí*, *-eofaí* for longer verbs. After *dá* and *go*: urú.',
  [['', 'would be ... ed', 'after dá'], ['díol', 'dhíolfaí', 'dá ndíolfaí'], ['bris', 'bhrisfí', 'dá mbrisfí'], ['ceannaigh', 'cheannófaí', 'dá gceannófaí'], ['oscail', 'd\'osclófaí', 'dá n-osclófaí'], ['déan', 'dhéanfaí', 'dá ndéanfaí']],
  ['Dá ndíolfaí an teach, bheimis saibhir. = If the house were sold, we would be rich.', 'Dúirt siad go dtabharfaí an t-airgead ar ais. = They said the money would be given back.'], null);
C('saor-gnath', 'saor', 'It used to be done: past habitual', 'An saorbhriathar san aimsir ghnáthchaite',
  ['What used to be done: *thugtaí bia do na bochta*.'],
  'Séimhiú (or *d\'*) and *-taí*, *-tí*; *-aítí*, *-ítí* for longer verbs.',
  [['', 'used to be ... ed'], ['dún', 'dhúntaí'], ['bris', 'bhristí'], ['ceannaigh', 'cheannaítí'], ['can', 'chantaí'], ['tabhair', 'thugtaí'], ['abair', 'deirtí'], ['feic', 'd\'fheictí']],
  ['Chantaí an t-amhrán sin ag bainiseacha. = That song used to be sung at weddings.', 'Ní fheictí mórán strainséirí san áit seo. = Not many strangers used to be seen in this place.'], '*Deirtí* takes no séimhiú.');

// ---- An Chopail ----
C('cop-lait', 'cop', 'Is, ní, an, nach: present', 'An chopail: an aimsir láithreach',
  ['What or who it is, whose it is, and set phrases: *is liomsa é*, *is fiú é*, *is cuma liom*.'],
  '*Is* says yes, *ní* no, *an* asks, *nach* asks isn\'t it. None of them changes the next word, but *ní* puts h on *é*, *í*, *iad*, *ea*: *ní hé*, and on *ionann*, *ionadh*, *iontas*.',
  [['', 'noun', 'pronoun'], ['yes', 'is múinteoir í', 'is í Áine'], ['not', 'ní múinteoir í', 'ní hí Áine'], ['question', 'an múinteoir í?', 'an í Áine?'], ['not?', 'nach múinteoir í?', 'nach í Áine?']],
  ['An leatsa an carr seo? = Is this car yours?', 'Ní féidir liom teacht anocht. = I can\'t come tonight.'], null);
C('cop-caite', 'cop', 'Ba, níor, ar, nár: past and would', 'An chopail: an aimsir chaite',
  ['Was, or would be: *ba mhúinteoir í*, *ba mhaith liom*, *níorbh fhéidir*.'],
  'All four put séimhiú on the next word. Before a vowel or *fh*: *b\'*, *níorbh*, *arbh*, *nárbh*. *Ba* stays whole before *é*, *í*, *iad* and prepositions: *ba é*, *ba as Albain í*.',
  [['', 'consonant', 'vowel, fh'], ['yes', 'ba mhaith liom', 'b\'fhearr liom'], ['not', 'níor mhaith liom', 'níorbh fhearr liom'], ['question', 'ar mhaith leat?', 'arbh fhearr leat?'], ['not?', 'nár mhaith leat?', 'nárbh fhearr leat?']],
  ['B\'fhearr liom fanacht sa bhaile. = I would prefer to stay at home.', 'Níorbh fhéidir liom codladh. = I couldn\'t sleep.'], null);
C('cop-gur', 'cop', 'That it is, that it was', 'An chopail i gclaoninsint',
  ['*Is* after *ceapaim*, *deir*, *tá a fhios agam*: *is fíor é* becomes *creidim gur fíor é*.'],
  'Present: *gur* (that it is), *nach* (that it is not), with no mutation; *gurb* before *é*, *í*, *iad* and adjectives in a vowel, but *gur* before a noun or preposition in a vowel: *gur altra í*, *gur as Ciarraí é*. Past and would: *gur* and *nár* with séimhiú, *gurbh* and *nárbh* before a vowel or *fh*.',
  [['', 'that', 'that not'], ['is fíor é', 'gur fíor é', 'nach fíor é'], ['is é Pól é', 'gurb é Pól é', 'nach é Pól é'], ['ba bhreá léi', 'gur bhreá léi', 'nár bhreá léi'], ['b\'fhiú é', 'gurbh fhiú é', 'nárbh fhiú é']],
  ['Creidim gur fíor é. = I believe it is true.', 'Dúirt sí gur bhreá léi an ceol. = She said she loved the music.'], null);
C('cop-reamh', 'cop', 'With a preposition: darb, lenar, inar', 'An chopail le réamhfhocal',
  ['Whose name is, with which it can: *fear darb ainm Cian*, *duine lenar féidir labhairt*. Where from and who was: *cárb as tú?*, *cérbh é?*'],
  'Preposition and copula in one word. Present: *dar*, *lenar*, *inar*, with *b* before a vowel (*darb*). Past: séimhiú, with *bh* before a vowel or *fh* (*darbh*, *lenarbh*, *inarbh*).',
  [['', 'present', 'past'], ['de, do', 'dar, darb', 'dar, darbh'], ['le', 'lenar, lenarb', 'lenar, lenarbh'], ['i', 'inar, inarb', 'inar, inarbh'], ['cá', 'cár, cárb', 'cár, cárbh'], ['cé', 'cé', 'cér, cérbh']],
  ['Tá mac acu darb ainm Cian. = They have a son called Cian.', 'Cérbh é an fear a bhí leat aréir? = Who was the man who was with you last night?'], null);
C('cop-cuinse', 'cop', 'If it is, if it were', 'An chopail: más, mura, dá mba',
  ['*Más maith leat* (if you like), *mura maith leat*, *dá mba mhaith leat* (if you would like), *murar mhaith leat*, *ós rud é* (since it is a thing).'],
  '*Má* and *is* make *más*; *ó* and *is* make *ós*: no mutation. *Mura*, or *murab* before a vowel. Unreal: *dá mba* and séimhiú, *dá mb\'* before a vowel or *fh*; *murar*, *murarbh*.',
  [['', 'consonant', 'vowel, fh'], ['if it is', 'más maith leat', 'más é'], ['if it is not', 'mura maith leat', 'murab é'], ['if it were', 'dá mba mhaith leat', 'dá mb\'fhéidir'], ['if it were not', 'murar mhaith leat', 'murarbh fhéidir']],
  ['Más féidir leat, tar go luath. = If you can, come early.', 'Dá mba mhúinteoir mé, bheadh saoire fhada agam. = If I were a teacher, I would have long holidays.'], null);

// ---- Réamhfhocail ----
C('reamh-bri', 'reamh', 'Verb and preposition', 'Briathar agus réamhfhocal',
  ['Many verbs need their own preposition, often not the English one: *éist le* (listen to), *iarr ar* (ask), *íoc as* (pay for).'],
  'Learn the verb with its preposition. The preposition joins the pronoun: *éist liom*, *d\'iarr mé air*.',
  [['with', 'verbs'], ['le', 'éist, buail, fan, labhair, cabhraigh, éirigh, taitin, glac, aontaigh'], ['ar', 'féach, glaoigh, iarr, teip, smaoinigh, cuimhnigh, brath'], ['do', 'tabhair, inis, lig, diúltaigh, tagair'], ['as', 'íoc, éirigh (give up), bain taitneamh'], ['ó', 'teastaigh, goid, ceannaigh'], ['de', 'fiafraigh, bain'], ['chuig', 'scríobh, seol, cuir'], ['faoi', 'gáire, magadh']],
  ['Bhuail mé léi ar an mbus. = I met her on the bus.', 'D\'íoc mé as an mbéile. = I paid for the meal.'], '*Abair le* a person, but *inis do*.');
C('reamh-nath', 'reamh', 'Feelings and states: on you, at you, with you', 'Mothúcháin: ar, ag, le',
  ['On you: hunger, thirst, colds, fear, joy, sorrow: *tá ocras orm*, *tá eagla uirthi*.', 'At you: what you have, know, love: *tá carr agam*, *tá a fhios aige*, *tá grá aige di*.', 'With you: what you like, think, mind, with *is*: *is maith liom*, *is cuma leis*.'],
  'A second preposition says about what: *eagla roimh*, *fearg le*, *náire faoi*, *éad le*, *dúil i*.',
  [['', 'person', 'about'], ['eagla (fear)', 'ar', 'roimh'], ['fearg (anger)', 'ar', 'le'], ['náire (shame)', 'ar', 'faoi'], ['grá (love)', 'ag', 'do'], ['meas (respect)', 'ag', 'ar'], ['cuma (no matter)', 'le', '']],
  ['Tá eagla uirthi roimh an madra. = She is afraid of the dog.', 'Is cuma leis. = He doesn\'t care.'], null);
C('reamh-eolas', 'reamh', 'Nouns and adjectives with a preposition', 'Suim i, eolas ar, cosúil le',
  ['*Suim i* (interest in), *eolas ar* (knowledge of), *aithne ar* (knowing a person), *cosúil le* (like), *tuirseach de* (tired of), *buíoch de* (grateful to).'],
  'Each noun or adjective has its own preposition: learn them as a pair.',
  [['with', 'words'], ['ar', 'eolas, aithne, leigheas, locht, taithí, cáil, éileamh'], ['i', 'suim, spéis'], ['le', 'pósta, cosúil, in aice, cineálta, míshásta, gá'], ['de', 'tuirseach, buíoch'], ['ó', 'i bhfad']],
  ['Níl aon eolas agam air. = I know nothing about it.', 'Tá mé buíoch díobh. = I am grateful to them.'], 'You know a person with *aithne ar*, a thing with *eolas ar*, a fact with *a fhios ag*.');

// ---- Treonna ----
C('treo-suas', 'treo', 'Up and down', 'Suas, thuas, aníos; síos, thíos, anuas',
  ['Going up: *suas*; up there: *thuas*; coming up to me: *aníos*. Going down: *síos*; down there: *thíos*; coming down to me, or falling: *anuas*.'],
  'Ask three things: going there, being there, or coming towards the speaker? Going begins with s, being with th, coming with an.',
  [['', 'going', 'there', 'coming'], ['up', 'suas', 'thuas', 'aníos'], ['down', 'síos', 'thíos', 'anuas']],
  ['Chuaigh sí suas an staighre. = She went up the stairs.', 'Tar anuas anseo chugam! = Come down here to me!'], '*Anuas* is also down from a height, whoever is looking: *thit sé anuas den chrann*.');
C('treo-isteach', 'treo', 'In and out', 'Isteach, istigh; amach, amuigh',
  ['Moving in: *isteach*; being in: *istigh*. Moving out: *amach*; being out: *amuigh*.'],
  'A verb of movement (*téigh*, *tar*, *cuir*, *rith*) takes *isteach*, *amach*. *Tá* and *fan* take *istigh*, *amuigh*.',
  [['', 'moving', 'there'], ['in', 'isteach', 'istigh'], ['out', 'amach', 'amuigh']],
  ['Tar isteach, tá fáilte romhat. = Come in, you\'re welcome.', 'Tá na páistí amuigh ag imirt. = The children are out playing.'], null);
C('treo-anonn', 'treo', 'Over, back and home', 'Anonn, thall, anall; abhaile, sa bhaile',
  ['Over to the other side: *anonn*; over there: *thall*; over to here: *anall*.', 'Going home: *abhaile*; at home: *sa bhaile*.'],
  'Going, being, coming, as with up and down.',
  [['', 'going', 'there', 'coming'], ['over', 'anonn', 'thall', 'anall'], ['home', 'abhaile', 'sa bhaile', 'ón mbaile']],
  ['Chuaigh siad anonn go Sasana. = They went over to England.', 'D\'fhan mé sa bhaile aréir. = I stayed at home last night.'], null);
C('treo-gaoth', 'treo', 'Compass and wind', 'Soir, thoir, anoir',
  ['Going east *soir*, in the east *thoir*, from the east *anoir*. West: *siar*, *thiar*, *aniar*.', 'North: *ó thuaidh*, *thuaidh*, *aduaidh*. South: *ó dheas*, *theas*, *aneas*.'],
  'A wind is named by where it comes from: *gaoth aniar* is a west wind.',
  [['', 'going', 'there', 'from'], ['west', 'siar', 'thiar', 'aniar'], ['east', 'soir', 'thoir', 'anoir'], ['north', 'ó thuaidh', 'thuaidh', 'aduaidh'], ['south', 'ó dheas', 'theas', 'aneas']],
  ['Tiomáin siar go Gaillimh. = Drive west to Galway.', 'Tá gaoth fhuar aduaidh ann inniu. = There is a cold north wind today.'], null);
C('treo-go', 'treo', 'To and in a place', 'Go, go dtí an, i, sa',
  ['To a place with no article: *go Gaillimh*, *go hAlbain*. To a place with *an*: *go dtí an Spáinn*, *go dtí an siopa*.', 'In a place with no article: *i nGaillimh*, *in Albain*. In the: *sa Spáinn*, *san oifig*.'],
  '*Go* puts h on a vowel. *I* takes urú and is *in* before a vowel. *Sa* takes séimhiú, not on d, t, s, and is *san* before a vowel or f. After *go dtí an* the noun is as after *an*: *an Fhrainc*, *an t-aerfort*.',
  [['', 'to', 'in'], ['Corcaigh', 'go Corcaigh', 'i gCorcaigh'], ['Albain', 'go hAlbain', 'in Albain'], ['an Fhrainc', 'go dtí an Fhrainc', 'sa Fhrainc'], ['an oifig', 'go dtí an oifig', 'san oifig'], ['an siopa', 'go dtí an siopa', 'sa siopa']],
  ['Beidh mé ag dul go hAlbain sa samhradh. = I\'m going to Scotland in the summer.', 'Tá sé ag obair sa Ghearmáin. = He works in Germany.'], 'Countries with the article: *an Fhrainc*, *an Spáinn*, *an Ghearmáin*, *an Iodáil*. Without: *Éire*, *Albain*, *Sasana*, *Meiriceá*.');

// ---- Ceartaigh ----
C('ceart-litir', 'ceart', 'Mistakes in the first letter', 'An chéad litir',
  ['A séimhiú or urú is missing, or is there when it should not be.'],
  'Look at the word before. Séimhiú: *mo*, *do*, *ó*, *de*, *faoi*, *níor*, *dhá*, *don*, *ba*, direct *a*. Urú: *i*, *ár*, *ar an*, *an* and *go* with a verb, *dá*, *mura*, *ocht*, *na* (genitive plural). Nothing: *le*, *ag*, *is é*, a past autonomous.',
  [['wrong', 'right'], ['mo cara', 'mo chara'], ['i Corcaigh', 'i gCorcaigh'], ['le Phól', 'le Pól'], ['an uisce', 'an t-uisce'], ['go Albain', 'go hAlbain'], ['dá fanfadh', 'dá bhfanfadh']],
  ['Tá mo chara ina cónaí i nGaillimh. = My friend lives in Galway.'], null);
C('ceart-foirm', 'ceart', 'Mistakes in a form', 'Foirmeacha',
  ['The wrong form of a verb, noun or adjective: a past where the sentence says tomorrow, a plain noun where the genitive is needed.'],
  'After *ní*, *an*, *go*: *fhaca*, *ndeachaigh*, *dhearna*, *bhfuair*; other verbs take *níor*, *ar*, *gur*. After a number the noun is singular. After *ag* + verbal noun, a compound preposition or of the: genitive. Adjectives agree.',
  [['wrong', 'right'], ['ní chonaic', 'ní fhaca'], ['ní dhún', 'níor dhún'], ['trí báid', 'trí bhád'], ['ag déanamh obair', 'ag déanamh oibre'], ['súile gorm', 'súile gorma'], ['na páistí (of the)', 'na bpáistí']],
  ['Tá doras na cistine oscailte. = The kitchen door is open.'], null);
C('ceart-ista', 'ceart', 'Is where it should be tá, and back', 'Is agus tá',
  ['*Tá* between two nouns, *níl* for *ní*, a missing *é* or *í*, a missing *ann*.'],
  'Noun and noun: *is*. Before a name or *an* put *é*, *í*, *iad*: *is í Máire an t-ollamh*. *Tá* with a job needs *i mo*, *ina*. Something exists: *tá ... ann*. *Ba* has no fada.',
  [['wrong', 'right'], ['tá mé múinteoir', 'is múinteoir mé'], ['níl dalta mé', 'ní dalta mé'], ['is Máire an t-ollamh', 'is í Máire an t-ollamh'], ['tá drochaimsir inniu', 'tá drochaimsir ann inniu']],
  ['Is í Máire an t-ollamh. = Máire is the professor.'], null);
C('ceart-clasal', 'ceart', 'Mistakes in clauses', 'Clásail',
  ['A missing *go*, *cé* or *cad* inside a statement, direct for indirect, the wrong tense after *má*, *nuair*.'],
  'After *ceapaim*, *is dóigh liom*: *go*, *gur*. Who and what inside a statement are *a*. Who has, whose: *a bhfuil*, *a raibh*. *Má* never takes the future; *nuair* about the future does. *Áfach* never comes first.',
  [['wrong', 'right'], ['ceapaim tá sé', 'ceapaim go bhfuil sé'], ['an fear cé a bhí', 'an fear a bhí'], ['daoine atá deacrachtaí acu', 'daoine a bhfuil deacrachtaí acu'], ['má bheidh', 'má bhíonn'], ['nuair a thagann (later)', 'nuair a thiocfaidh']],
  ['Labhair sí le daoine a bhfuil deacrachtaí acu. = She spoke with people who have difficulties.'], null);
C('ceart-vn', 'ceart', 'Verbal nouns and the autonomous', 'Ainm briathartha agus saorbhriathar',
  ['*Ag* where it does not belong, a pronoun after *ag déanamh*, a subject with the autonomous.'],
  'Doing it: *á dhéanamh*. To get a thing: *rud a fháil*. Still to do: *le déanamh*. A position: *i mo shuí*. The autonomous has no subject (*rugadh é*), no by, and no séimhiú in the past.',
  [['wrong', 'right'], ['ag déanamh é', 'á dhéanamh'], ['is maith liom ag léamh', 'is maith liom léamh'], ['leabhar faigh', 'leabhar a fháil'], ['ag suí (seated)', 'i mo shuí'], ['rugadh sé', 'rugadh é']],
  ['Ba mhaith liom leabhar a fháil. = I would like to get a book.'], null);
C('ceart-reamh', 'ceart', 'The wrong preposition', 'Réamhfhocail míchearta',
  ['An English preposition in Irish dress, or none where Irish needs one.'],
  'Check the verb or noun: *teip ar*, *éirigh le*, *íoc as*, *cuairt ar*, *suim i*, *aithne ar* a person, *eolas ar* a place. An illness is *orm*. *Dé Máirt* needs no on.',
  [['wrong', 'right'], ['theip mé', 'theip orm'], ['suim ar', 'suim i'], ['cuairt chuig', 'cuairt ar'], ['slaghdán agam', 'slaghdán orm'], ['ar Dé Máirt', 'Dé Máirt']],
  ['Theip orm sa scrúdú. = I failed the exam.'], null);
C('ceart-am', 'ceart', 'Time expressions', 'Am',
  ['For, in and last: the wrong word for a stretch of time.'],
  'Still going on: *tá* and *le ... anuas*. Over: *ar feadh*. To come: *go ceann* and the genitive. Last year: *anuraidh*.',
  [['wrong', 'right'], ['tá mé anseo ar feadh bliana anuas', 'tá mé anseo le bliain anuas'], ['bhí mé ann i gceann bliana', 'bhí mé ann ar feadh bliana'], ['le seachtain eile', 'go ceann seachtaine']],
  ['Tá post agam anseo le trí bliana anuas. = I have had a job here for the past three years.'], null);
C('ceart-uimh', 'ceart', 'Mistakes in numbers', 'Uimhreacha míchearta',
  ['A plural after a number, *cúpla*, *gach* or *cé mhéad*; a number for things used for people.'],
  'After a number, *cúpla*, *gach*, *cé mhéad* and *míle* the noun is singular. People: *beirt*, *triúr*, *ceathrar*. Only is *ní ... ach*.',
  [['wrong', 'right'], ['dhá bhusanna', 'dhá bhus'], ['cúpla rudaí', 'cúpla rud'], ['gach daoine', 'gach duine'], ['ceithre daoine', 'ceathrar'], ['dhá chairde', 'beirt chairde']],
  ['Tá cúpla rud le déanamh agam. = I have a few things to do.'], null);
C('ceart-gin', 'ceart', 'Mistakes with of, the article and níos', 'Ginideach, alt agus céimeanna',
  ['Two articles, *de* or *ag* for of, a place without its article, *níos mó* with an adjective.'],
  'Of is the genitive, with one article: *bean an tí*. *An Spáinn* has the article, *Meiriceá* has none. *Cuid*, *go leor*, *ar feadh*, *timpeall* take the genitive. More and most: *níos*, *is* and the graded form.',
  [['wrong', 'right'], ['an bhean an tí', 'bean an tí'], ['riarthóir den Roinn', 'riarthóir na Roinne'], ['go Spáinn', 'go dtí an Spáinn'], ['níos mó álainn', 'níos áille'], ['go leor obair', 'go leor oibre']],
  ['Chuamar go dtí an Spáinn. = We went to Spain.'], null);
C('ceart-nath', 'ceart', 'English phrases, word for word', 'Nathanna',
  ['An English phrase put into Irish one word at a time.'],
  'Irish has a phrase of its own: learn it whole.',
  [['English', 'Irish'], ['it\'s up to you', 'fútsa atá sé'], ['get married', 'pós'], ['get worse', 'téigh in olcas'], ['look up a word', 'cuardaigh focal'], ['give up', 'éirigh as'], ['it looks as if', 'tá an chuma ar an scéal go'], ['it\'s not the case', 'ní hamhlaidh atá']],
  ['Phós siad anuraidh. = They got married last year.'], null);

module.exports = L.reduce((o, r) => {
  if (o[r[0]]) throw new Error('card twice: ' + r[0]);
  const t = r[6], ex = r[7].map(x => { const i = x.indexOf(' = '); return { ga: x.slice(0, i), en: x.slice(i + 3) }; });
  o[r[0]] = { kind: 'grammar', topic: r[1], name: { ga: r[3], en: r[2] }, when: r[4].map(en => ({ en })), how: { en: r[5] }, table: { head: t[0], rows: t.slice(1) }, ex };
  if (r[8]) o[r[0]].tip = { en: r[8] };
  return o;
}, {});
