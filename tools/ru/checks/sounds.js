/* The sound lines of Svobodno (panel round 2): certain pairs, read by a linguist: г said v and g, letters
 * not said, чн and щн, зж сш жж, е of loans, ь and ъ, unstressed vowels, small words said with the next one. */
const path = require('path');
const PAIRS = [
  ['сего́дняшний', 'sivódnishniy'], ['сего́дняшняя', 'sivódnishniya'], ['сего́дня', 'sivódnya'], ['ничто́', 'nishtó'], ['ничего́', 'nichivó'],
  ['что́бы', 'shtóby'], ['не́что', 'néchta'], ['уничто́жить', 'unichtózhytʹ'], ['чу́вствую', 'chústvuyu'], ['чу́вствовать', 'chústvavatʹ'],
  ['чу́вства', 'chústva'], ['почу́вствовать', 'pachústvavatʹ'], ['самочу́вствие', 'samachústviye'], ['со́лнце', 'sóntse'], ['со́лнца', 'sóntsa'],
  ['со́лнцем', 'sóntsym'], ['со́лнечный', 'sólnichnyy'], ['со́лнечно', 'sólnichna'], ['се́рдце', 'sértse'], ['се́рдца', 'sértsa'],
  ['сердца́', 'sirtsá'], ['серде́чный', 'sirdéchnyy'], ['здра́вствуй', 'zdrástvuy'], ['здра́вствуйте', 'zdrástvuyti'], ['батальо́н', 'batalyón'],
  ['бульо́н', 'bulyón'], ['почтальо́н', 'pachtalyón'], ['павильо́н', 'pavilyón'], ['помо́щник', 'pamóshnik'], ['помо́щница', 'pamóshnitsa'],
  ['ску́чный', 'skúshnyy'], ['ску́чно', 'skúshna'], ['скучне́е', 'skushnéye'], ['наро́чно', 'naróshna'], ['яи́чница', 'yiíshnitsa'],
  ['коне́чно', 'kanéshna'], ['коне́чный', 'kanéchnyy'], ['ве́чный', 'véchnyy'], ['вку́сный', 'fkúsnyy'], ['уда́чный', 'udáchnyy'],
  ['е́зжу', 'yézhzhu'], ['приезжа́ть', 'priyizhzhátʹ'], ['уезжа́ть', 'uyizhzhátʹ'], ['по́зже', 'pózhzhy'], ['безжа́лостный', 'bizhzhálasnyy'],
  ['сжечь', 'zhzhechʹ'], ['визжа́ть', 'vizhzhátʹ'], ['дро́жжи', 'drózhzhy'], ['сшить', 'shshytʹ'], ['вы́сший', 'výshshyy'],
  ['сумасше́дший', 'sumashshétshyy'], ['происше́ствие', 'praishshéstviye'], ['масшта́б', 'mashtáp'], ['бесшу́мный', 'bishshúmnyy'], ['мно́го', 'mnóga'],
  ['немно́го', 'nimnóga'], ['стро́го', 'stróga'], ['до́рого', 'dóraga'], ['дорого́го', 'daragóva'], ['до́брого', 'dóbrava'],
  ['си́него', 'síniva'], ['моего́', 'mayivó'], ['тебя́', 'tibyá'], ['всего́', 'fsivó'], ['итого́', 'itavó'],
  ['одного́', 'adnavó'], ['самого́', 'samavó'], ['друго́го', 'drugóva'], ['хоро́шего', 'kharóshyva'], ['како́го', 'kakóva'],
  ['чего́-то', 'chivó-ta'], ['кого́-нибудь', 'kavó-nibutʹ'], ['лёгкий', 'lyókhkiy'], ['мя́гкий', 'myákhkiy'], ['легко́', 'likhkó'],
  ['че́стный', 'chésnyy'], ['гру́стный', 'grúsnyy'], ['изве́стный', 'izvésnyy'], ['ра́достный', 'rádasnyy'], ['счастли́вый', 'shchislívyy'],
  ['зави́стливый', 'zavíslivyy'], ['по́здний', 'pózniy'], ['по́здно', 'pózna'], ['пра́здник', 'práznik'], ['звёздный', 'zvyóznyy'],
  ['бе́здна', 'bézdna'], ['костля́вый', 'kastlyávyy'], ['голла́ндский', 'gallánskiy'], ['ирла́ндский', 'irlánskiy'], ['тури́стский', 'turísskiy'],
  ['ландша́фт', 'lansháft'], ['мужчи́на', 'mushchína'], ['же́нщина', 'zhénshchina'], ['счёт', 'shchot'], ['счита́ть', 'shchitátʹ'],
  ['расчёт', 'rashchót'], ['зака́зчик', 'zakáshchik'], ['лётчик', 'lyótchik'], ['о́тчество', 'ótchistva'], ['жёстче', 'zhóshchi'],
  ['щётка', 'shchótka'], ['ещё', 'yishchó'], ['ого́нь', 'agónʹ'], ['вопро́с', 'vaprós'], ['соба́ка', 'sabáka'],
  ['хорошо́', 'kharashó'], ['молоко́', 'malakó'], ['го́род', 'górat'], ['города́', 'garadá'], ['за́втра', 'záftra'],
  ['зима́', 'zimá'], ['весна́', 'visná'], ['река́', 'riká'], ['язы́к', 'yizýk'], ['де́вять', 'dévitʹ'],
  ['пятьдеся́т', 'pidisyát'], ['шестьдеся́т', 'shyzdisyát'], ['шестьсо́т', 'shyssót'], ['шестна́дцать', 'shysnáttsatʹ'], ['два́дцать', 'dváttsatʹ'],
  ['три́дцать', 'tríttsatʹ'], ['оди́ннадцать', 'adínnattsatʹ'], ['учи́ться', 'uchítsa'], ['у́чится', 'úchitsa'], ['занима́ются', 'zanimáyutsa'],
  ['вокза́л', 'vagzál'], ['футбо́л', 'fudból'], ['сде́лать', 'zdélatʹ'], ['отдыха́ть', 'addykhátʹ'], ['про́сьба', 'prózʹba'],
  ['та́кже', 'tágzhy'], ['рюкза́к', 'ryugzák'], ['экза́мен', 'igzámin'], ['авто́бус', 'aftóbus'], ['вто́рник', 'ftórnik'],
  ['второ́й', 'ftaróy'], ['всё', 'fsyo'], ['все', 'fse'], ['вчера́', 'fchirá'], ['заво́д', 'zavót'],
  ['хлеб', 'khlep'], ['друг', 'druk'], ['нож', 'nosh'], ['муж', 'mush'], ['гриб', 'grip'],
  ['снег', 'snek'], ['дождь', 'doshtʹ'], ['любо́вь', 'lyubófʹ'], ['кровь', 'krofʹ'], ['морко́вь', 'markófʹ'],
  ['тетра́дь', 'titrátʹ'], ['пло́щадь', 'plóshchitʹ'], ['ло́шадь', 'lóshatʹ'], ['часы́', 'chisý'], ['ча́сто', 'chásta'],
  ['ме́сяц', 'mésits'], ['па́мять', 'pámitʹ'], ['тётя', 'tyótya'], ['семья́', 'simyá'], ['друзья́', 'druzyá'],
  ['пьют', 'pyut'], ['шьёт', 'shyot'], ['бельё', 'bilyó'], ['пла́тье', 'plátye'], ['воскресе́нье', 'vaskrisénye'],
  ['чьи', 'chyi'], ['воробьи́', 'varabyí'], ['статьи́', 'statyí'], ['объе́кт', 'abyékt'], ['подъём', 'padyóm'],
  ['съесть', 'syestʹ'], ['отъе́зд', 'atyést'], ['объявле́ние', 'abyivléniye'], ['въезд', 'vyest'], ['эта́ж', 'itásh'],
  ['э́то', 'éta'], ['поэ́т', 'paét'], ['аэропо́рт', 'aerapórt'], ['ра́дио', 'rádio'], ['ви́део', 'vídio'],
  ['кака́о', 'kakáo'], ['кафе́', 'kafé'], ['интерне́т', 'internét'], ['бутербро́д', 'buterbrót'], ['компью́тер', 'kampyúter'],
  ['ме́неджер', 'ménedzher'], ['сви́тер', 'svíter'], ['ателье́', 'atelyé'], ['интервью́', 'intervyú'], ['детекти́в', 'detektíf'],
  ['бог', 'bokh'], ['пожа́луйста', 'pazhálsta'], ['сейча́с', 'sichás'], ['вообще́', 'vaapshché'], ['челове́к', 'chilavék'],
  ['жена́', 'zhyná'], ['шесто́й', 'shystóy'], ['цена́', 'tsyná'], ['це́нтр', 'tséntr'], ['цирк', 'tsyrk'],
  ['шёл', 'shol'], ['жёлтый', 'zhóltyy'], ['чёрный', 'chórnyy'], ['жить', 'zhytʹ'], ['маши́на', 'mashýna'],
  ['у́лица', 'úlitsa'], ['о́зеро', 'ózira'], ['по́ле', 'póli'], ['мо́ре', 'móri'], ['Росси́я', 'Rassíya'],
  ['Москва́', 'Maskvá'], ['Петербу́рг', 'Pitirbúrk'], ['в Москве́', 'v Maskvé'], ['в А́нглии', 'v Ánglii'], ['в саду́', 'f sadú'],
  ['в теа́тре', 'f tiátri'], ['в кафе́', 'f kafé'], ['к до́му', 'g dómu'], ['к врачу́', 'k vrachú'], ['с бра́том', 'z brátam'],
  ['с сестро́й', 's sistróy'], ['с зимы́', 'z zimý'], ['со мной', 'sa mnoy'], ['из до́ма', 'iz dóma'], ['из О́мска', 'iz Ómska'],
  ['из Петербу́рга', 'is Pitirbúrga'], ['из-за дождя́', 'iz-za dazhdyá'], ['из-под стола́', 'is-pat stalá'], ['без са́хара', 'bis sákhara'], ['без молока́', 'biz malaká'],
  ['без де́нег', 'biz dénik'], ['под окно́м', 'pad aknóm'], ['под столо́м', 'pat stalóm'], ['над столо́м', 'nat stalóm'], ['над водо́й', 'nad vadóy'],
  ['от Бо́ри', 'ad Bóri'], ['от ма́мы', 'at mámy'], ['об э́том', 'ab étam'], ['о пого́де', 'a pagódi'], ['по го́роду', 'pa góradu'],
  ['по-ру́сски', 'pa-rússki'], ['по-мо́ему', 'pa-móyimu'], ['про меня́', 'pra minyá'], ['до за́втра', 'da záftra'], ['не зна́ю', 'ni znáyu'],
  ['не хочу́', 'ni khachú'], ['не́ было', 'né byla'], ['не́ за что', 'né za shta'], ['у него́ нет', 'u nivó net'], ['что́-то', 'shtó-ta'],
  ['кто́-нибудь', 'któ-nibutʹ'], ['како́й-то', 'kakóy-ta'], ['потому́ что', 'patamú shto']
];
module.exports = ({ RU, eq, ROOT }) => {
  PAIRS.forEach(([a, b]) => eq(RU.translit(a), b, 'sound of ' + a));
  // what no Russian word sounds like: two of these in a row, a silent letter kept, Cyrillic left over
  const W = require(path.join(ROOT, 'russkiy/data/words.js')), P = require(path.join(ROOT, 'russkiy/data/phrases.js'));
  W.concat(P).forEach(x => { const s = RU.translit(x.ru); eq(/zzh|ssh|shch[nN]ik|lnts|rdts|vstv(?=u|a)|[а-яё]/i.test(s) && !/nrávstv|stvav/.test(s), false, x.ru + ' sounds ' + s); });
  console.log('  sounds.js: ' + PAIRS.length + ' sound pairs');
};
