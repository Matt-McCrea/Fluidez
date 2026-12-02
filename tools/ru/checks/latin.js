/* Panel round 2 (learner-ru 5): where Latin counts every word takes it alike, by its sound or letter by letter, and the Russian is
 * shown; other words, endings and genders are not right; where Russian letters are wanted the note says so. Replies of a
 * conversation and the writing lists take it too. Every line of units 1 to 4 has its sound. */
const path = require('path');
const GOOD = `Приве́т!|privet, Privet!, privyet
Здра́вствуйте!|zdravstvuyte, zdrastvuyti, zdravstvuite, zdrastvujte
Хорошо́, спаси́бо.|khorosho spasibo, horosho spasibo, kharasho spasiba, xorosho, spasibo
Как дела́?|kak dela, kak dila
Меня́ зову́т Э́мма.|menya zovut Emma, minya zavut Emma, menja zovut Emma
Как вас зову́т?|kak vas zovut, kak vas zavut
О́чень прия́тно.|ochen priyatno, ochin' priyatna, ochen prijatno
До свида́ния!|do svidaniya, da svidaniya, do svidania, do svidanya
Что э́то?|chto eto, shto eta, shto eto
Кто э́то?|kto eto, kto eta
Э́то не мой дом.|eto ne moy dom, eta ni moy dom, eto ne moi dom
Я ирла́ндка.|ya irlandka, ja irlandka, ya irlantka, ia irlandka
Нет, я не ру́сская.|net ya ne russkaya, nyet, ya ne ruskaya
Его́ зову́т Лев.|ego zovut Lev, yevo zovut Lef, yivo zavut Lev
моя́ ма́ма|moya mama, maya mama
моё окно́|moyo okno, mayo akno
хлеб|khleb, khlep, hleb
друг|drug, druk
у́лица|ulitsa, ulica, oulitsa
чай|chay, chai
борщ|borshch, borsch
жена́|zhena, zhyna
пожа́луйста|pozhaluysta, pazhalusta, pozhaluista
сего́дня|segodnya, sivodnya
до́брое у́тро|dobroe utro, dobroye utro, dobraye utra
тётя|tyotya, tiotia
семья́|semya, simya, sem'ya
Где вы живёте?|gde vy zhivyote, gde vi zhivyote, gde vy zhyvyoti
Я живу́ в То́мске.|ya zhivu v Tomske, ja zhivu f Tomske
кни́га на столе́|kniga na stole, kniga na stalye
Мы здесь, а они́ там.|my zdes a oni tam, mi zdes' a ani tam
конфе́ты|konfety, kanfety
хоро́ший|khoroshiy, kharoshyy, kharoshy, horoshi, khoroshij
Э́то хоро́ший дом.|eto khoroshiy dom, eta kharoshy dom
хоро́шее|khoroshee, kharosheye, kharoshyye
хоро́шие|khoroshie, khoroshiye, kharoshyye
но́вые|novye, novyye, novie
больши́е|bolshie, bolshiye
большо́е|bolshoe, bolshoye, balshoye
ру́сские|russkie, russkiye
си́ний|siniy, siny, sini
си́нее|sinee, sineye
ру́сский|russky, russkiy, ruskiy, russki
ма́ленький|malenky, malenkiy, malinkiy
лёгкий|lyogky, lyogkiy, lyokhky
но́вый|novy, novyy, noviy
два́дцать|dvatsat, dvadtsat, dvacat, dvadcat, dvatsat'
три́дцать|tritsat, tridtsat, trittsat
оди́ннадцать|odinatsat, odinnadtsat, adinnatsat
пятна́дцать|pyatnatsat, pyatnadtsat
яи́чница|yaishnitsa, yaichnitsa, yiishnitsa
коне́чно|konechno, kaneshna`;
const BAD = `нос|sok, nas, noz nos
кот|kto, kat, tot
мой|moya, moyo
моя́|moy, moyo
моё|moya
Я живу́|ya zhivyosh, ty zhivu, ya
Он живёт|on zhivu, ona zhivyot
кни́гу|kniga, knigi
кни́га|knigu, knigoy
Э́то дом.|eto ne dom, dom, eto tom my
ты|vy
вы|ty, my
ма́ма|mam, papa, mamo
студе́нтка|student, studentki
ру́сский|russkaya
окно́|okna
До свида́ния!|do svidanie, privet
Где но́мер 7?|gde nomer 5
спаси́бо|pozhaluysta, spasi
хоро́ший|khoroshee, kharosheye, khoroshaya
Э́то хоро́ший дом.|eto khoroshee dom, eto khoroshaya dom
си́ний|sinee, sinyaya
ма́ленький|malenkee, malenkoye, malenkaya
но́вый|novoye, novaya, novee
два́дцать|dvenadtsat, tridtsat, dva
хоро́шее|khoroshiy, khoroshy, khoroshaya, khoroshie
хоро́шие|khoroshiy, khoroshaya
си́нее|siniy, sinyaya, sinie
но́вые|novyy, novy, novoye
больши́е|bolshoy
большо́е|bolshoy, bolshie
ру́сские|russkiy, russkaya`;
module.exports = ({ RU, eq, ROOT }) => {
  const R = ROOT || path.resolve(__dirname, '../../..'), M = require(R + '/tools/desk/lite-run.js').make('ru'), D = M.W.Desk, G = M.lang.grade, bad = []; let n = 0;
  const run = (T, ok) => T.split('\n').forEach(l => { const [x, g] = l.split('|'); (/,.*,/.test(x) ? [g] : g.split(', ')).forEach(z => { n++; const r = G(z.trim(), { x, tr: RU.translit(x) }); if (r.ok !== ok) bad.push(z + (ok ? ' refused for ' : ' taken for ') + x + ' ' + r.note); else if (ok && !/In Russian letters/.test(r.note)) bad.push(z + ': the Russian is not shown'); else if (!ok && !r.note) bad.push(z + ' has no reason'); }); });
  run(GOOD.replace('spasiba, xorosho, spasibo', 'spasiba, xorosho spasibo').replace('nyet, ya ne', 'nyet ya ne'), true); run(BAD, false);
  const m = { 'ё': 'yo', 'ж': 'zh', 'й': 'y', 'ц': 'ts', 'ч': 'ch', 'ш': 'sh', 'щ': 'sch', 'ъ': '', 'ы': 'y', 'ь': '', 'ю': 'yu', 'я': 'ya' }; 'абвгдезиклмнопрстуфхэ'.split('').forEach((c, i) => { m[c] = 'abvgdeziklmnoprstufhe'[i]; });
  const lit = x => RU.fade ? x.normalize('NFD').replace(/й/gi, 'й').replace(/ё/gi, 'ё').replace(/́/g, '').toLowerCase().split('').map(c => m[c] == null ? c : m[c]).join('') : '';
  const pl = s => s.normalize('NFD').replace(/[̀-ͯʹ]/g, '');
  M.chapters.forEach(c => { const add = it => { if (!it.x || !it.tr) return; [pl([].concat(it.tr)[0]), lit(it.x), lit(it.x).replace(/(^|[^sc])h/g, '$1kh')].forEach(g => { if (/z[k]h/.test(g)) return; n++; if (!G(g, it).ok) bad.push(c.id + ': ' + g + ' refused for ' + it.x); }); };
    c.lessons.forEach(L => L.sets.forEach(s => { if (s.kind === 'type') s.items.forEach(add); })); (c.translate || []).concat(c.dictation || []).forEach(t => t.lines.forEach(add)); });
  eq(bad.slice(0, 8).join('; '), '', 'Latin in Russian, ' + n + ' answers'); eq(n > 1000, true, 'enough Latin answers tried');
  eq(/Russian letters/.test(G('kot', { x: 'кот', tr: undefined }).note), true, 'the letters lessons want Russian letters'); eq(G('privet', { x: 'Приве́т!' }).ok, true, 'a reply of a conversation takes Latin');
  M.at(M.chapters[0]); D.loaded = () => [M.chapters[0]]; eq(M.lang.fold('menya zovut'), 'меня зовут', 'Latin words are the Russian words of the unit');
  const none = []; M.chapters.slice(0, 4).forEach(c => { const say = x => { if (/[а-яё]{2}/i.test(x) && !M.lang.sound(x)) none.push(c.id + ' ' + x); };
    c.lessons.forEach(L => (L.words || []).forEach(w => say(w.x))); (c.story || []).concat(c.texts || [], c.hear || []).forEach(t => { t.paras.forEach(p => p.forEach(z => { if (!z.tr) none.push(z.x); })); (t.gloss || []).forEach(g => say(g.x)); });
    (c.talk || []).forEach(t => (t.prompts || []).forEach(p => (p.hints || []).forEach(say))); (c.scenes || []).forEach(s => s.turns.forEach(t => { if (!t.tr) none.push(t.npc); t.accept.forEach(say); })); (c.writing || []).forEach(w => say(w.model)); });
  eq(none.slice(0, 8).join('; '), '', 'every Russian line of units 1 to 4 has its sound');
};
