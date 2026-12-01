#!/usr/bin/env node
/* Svobodno: the text rules (russkiy/js/ru-text.js) and the data gates.
 *   node tools/test-russkiy.js */
'use strict';
const path = require('path');
const fs = require('fs');
const ROOT = path.join(__dirname, '..');
const RU = require(path.join(ROOT, 'russkiy/js/ru-text.js'));
let pass = 0, fail = 0;
function eq(a, b, what) { if (a === b) pass++; else { fail++; console.log('FAIL ' + what + ': got ' + JSON.stringify(a) + ', want ' + JSON.stringify(b)); } }
function ok(c, what) { if (c) pass++; else { fail++; console.log('FAIL ' + what); } }
const A = s => RU.fromApostrophe(s);

// transliteration: what the word sounds like
[["хорошо'", 'kharashó'], ["молоко'", 'malakó'], ["язы'к", 'yizýk'], ["вре'мя", 'vrémya'], ["телефо'н", 'tilifón'],
 ["кра'сного", 'krásnava'], ['хлеб', 'khlep'], ["вто'рник", 'ftórnik'], ["сде'лать", 'zdélatʹ'], ["вокза'л", 'vagzál'],
 ["учи'ться", 'uchítsa'], ['жизнь', 'zhyznʹ'], ["часы'", 'chisý'], ["семья'", 'simyá'], ['ещё', 'yishchó'], ['счёт', 'shchot'],
 ["пожа'луйста", 'pazhálsta'], ["Пожа'луйста", 'Pazhálsta'], ['что', 'shto'], ["До свида'ния", 'Da svidániya'],
 ["я не понима'ю", 'ya ni panimáyu'], ["большо'е", 'balʹshóye'], ['чёрный', 'chórnyy'], ['моё', 'mayó'], ["Москва'", 'Maskvá']
].forEach(([ru, tr]) => eq(RU.translit(A(ru)), tr, 'translit ' + ru));

// transliteration, panel round 1: words and phrases whose reading is certain
[["мно'го", 'mnóga'], ["немно'го", 'nimnóga'], ["до'рого", 'dóraga'], ["недо'рого", 'nidóraga'], ["стро'го", 'stróga'],
 ["но'вого", 'nóvava'], ["э'того", 'étava'], ["како'го", 'kakóva'], ["больши'х", 'balʹshýkh'], ["его'", 'yivó'], ["ничего'", 'nichivó'],
 ['в Ло\'ндоне', 'v Lóndani'], ["в Москве'", 'v Maskvé'], ["в Росси'и", 'v Rassíi'], ["в аэропо'рт", 'v aerapórt'], ['в день', 'v denʹ'],
 ["в гости'ницу", 'v gastínitsu'], ["в но'мер", 'v nómir'], ["в о'тпуск", 'v ótpusk'], ["из А'нглии", 'iz Ánglii'], ["из до'ма", 'iz dóma'],
 ["из О'мска", 'iz Ómska'], ["из шко'лы", 'is shkóly'], ["в саду'", 'f sadú'], ["в кино'", 'f kinó'], ["в парк", 'f park'], ["в шко'лу", 'f shkólu'],
 ["в го'роде", 'v góradi'], ["с дне'м", 'z dném'], ["к до'му", 'g dómu'], ["с бра'том", 'z brátam'],
 ["под окно'м", 'pad aknóm'], ["над столо'м", 'nat stalóm'], ["от бра'та", 'ad bráta'], ["от ма'мы", 'at mámy'], ["без са'хара", 'bis sákhara'],
 ["без апети'та", 'biz apitíta'], ["об э'том", 'ab étam'], ["о Москве'", 'a Maskvé'], ["со мной", 'sa mnoy'], ["во вто'рник", 'va ftórnik'],
 ["до свида'ния", 'da svidániya'], ["по-ру'сски", 'pa-rússki'], ["по-англи'йски", 'pa-anglíyski'], ["что'-то", 'shtó-ta'], ["что'-нибудь", 'shtó-nibutʹ'],
 ["когда'-нибудь", 'kagdá-nibutʹ'], ["кто'-то", 'któ-ta'], ["Не' за что", 'Né za shta'], ["коне'чно", 'kanéshna'], ["здра'вствуйте", 'zdrástvuyti'],
 ["ле'стница", 'lésnitsa'], ["се'рдце", 'sértse'], ["со'лнце", 'sóntse'], ["мя'гкий", 'myákhkiy'], ["лёгкий", 'lyókhkiy'], ["легко'", 'likhkó'],
 ["по'здно", 'pózna'], ["че'стный", 'chésnyy'], ["изве'стный", 'izvésnyy'], ["гру'стный", 'grúsnyy'], ["ра'достный", 'rádasnyy'], ["ча'стный", 'chásnyy'],
 ["эта'ж", 'itásh'], ["эконо'мика", 'ikanómika'], ["э'то", 'éta'], ["поэ'т", 'paét'], ["аэропо'рт", 'aerapórt'],
 ["ма'ма", 'máma'], ["спаси'бо", 'spasíba'], ["здесь", 'zdesʹ'], ["хлеб", 'khlep'], ["год", 'got'], ["друг", 'druk']
].forEach(([ru, tr]) => eq(RU.translit(A(ru)), tr, 'translit ' + ru));
// -го adverbs keep the g, -ого of adjectives is v; no preposition before a vowel loses its voice
ok(!/mnóva|dórava|stróva/.test(RU.translit(A("мно'го до'рого стро'го"))), 'adverbs in -го keep g');

// checking typed answers: stress and ё never count; small slips are near misses
eq(RU.check('хорошо', [A("хорошо'")]), 'good', 'stress ignored');
eq(RU.check('Хорошо!', [A("хорошо'")]), 'good', 'case and punctuation ignored');
eq(RU.check('еще', ['ещё']), 'good', 'е for ё');
eq(RU.check('ещe', ['ещё']), 'good', 'Latin e typed by mistake');
eq(RU.check('мат', ['мать']), 'near', 'soft sign left out');
eq(RU.check('шесть', ['щесть']), 'near', 'ш for щ');
eq(RU.check('мои', ['мой']), 'near', 'и for й');
eq(RU.check('дом', ['кот']), 'wrong', 'wrong word');
eq(RU.check('', ['кот']), 'wrong', 'empty');
eq(RU.slip('мат', 'мать'), 'sign', 'slip: sign');
eq(RU.fade(A("молоко'"), 'bare'), 'молоко', 'fade bare drops stress');
eq(RU.fade(A("молоко'"), 'full'), A("молоко'"), 'fade full keeps it');
eq(RU.unstressed(A("Как дела', хорошо?")).join(), 'хорошо', 'unstressed finds the bare word');
eq(RU.unstressed('ёж и кот').length, 0, 'monosyllables and ё need no mark');

// letters: all 33, each lesson word only uses letters taught by then, every word stressed
const { RU_LETTERS: L, RU_LESSONS: LS } = require(path.join(ROOT, 'russkiy/data/letters.js'));
eq(new Set(L.map(l => l.ch)).size, 33, 'thirty-three letters');
ok(RU.ALPHABET.split('').every(c => L.some(l => l.ch === c)), 'every letter in a lesson');
LS.forEach(s => {
  const known = new Set(L.filter(l => l.lesson <= s.n).map(l => l.ch));
  s.words.forEach(w => {
    ok([...RU.strip(w.ru)].every(c => c === ' ' || known.has(c)), 'lesson ' + s.n + ' ' + w.ru + ' uses only letters taught');
    eq(RU.unstressed(w.ru).length, 0, 'lesson ' + s.n + ' ' + w.ru + ' stressed');
  });
});

// data files that exist: no dashes in learner prose, stress everywhere
function load(f) { const p = path.join(ROOT, 'russkiy/data', f); return fs.existsSync(p) ? require(p) : null; }
const P = load('phrases.js');
if (P) P.forEach(p => {
  eq(RU.unstressed(p.ru).length, 0, 'phrase ' + p.id + ' stressed');
  ok(!/[–—]|\s-\s/.test(p.en + (p.n || '') + p.tr), 'phrase ' + p.id + ' no dash');
});
const SP = load('speak.js');
if (SP && P) SP.forEach(k => k.ids.concat(k.dialogue.map(d => d.id)).forEach(id => ok(P.some(p => p.id === id), 'pack ' + k.n + ' ' + id)));
const V = load('verbs.js');
if (V) V.forEach(v => {
  const forms = [v.inf].concat(v.pres || v.fut).concat([v.past.m, v.past.f, v.past.n, v.past.pl]).filter(Boolean);
  ok(forms.every(f => !RU.unstressed(f).length), 'verb ' + v.inf + ' stressed');
  if (v.pair) ok(V.some(o => RU.strip(o.inf) === v.pair), 'verb ' + v.inf + ' partner ' + v.pair + ' present');
});
const W = load('words.js');
if (W) W.forEach(w => { ok(!RU.unstressed(w.ru).length, 'word ' + w.ru + ' stressed'); ok(!/[–—]/.test(w.en), 'word ' + w.ru + ' no dash'); });

// panel round 1: mistakes that must not come back
if (W) {
  const has = (ru, en) => W.some(w => RU.strip(w.ru) === RU.strip(ru) && (!en || en.test(w.en)));
  ['поло́к', 'во́лна', 'пахну́ть', 'по́лчаса', 'сведе́ние'].forEach(x => ok(!W.some(w => w.ru === x.normalize('NFC') || w.ru.normalize('NFC') === x.normalize('NFC')), 'word stressed wrongly: ' + x));
  ok(!W.some(w => /^подру/.test(RU.strip(w.ru)) && /girlfriend/.test(w.en)), 'подруга is a friend, not a girlfriend');
  ok(!W.some(w => /\b(mom|apartment|ton)\b/.test(w.en)), 'British English in word glosses');
}
{
  const bankOf = k => { const ctx = {}; ctx.window = ctx; require('vm').createContext(ctx); require('vm').runInContext(fs.readFileSync(path.join(ROOT, 'russkiy/data/gaps-' + k + '.js'), 'utf8'), ctx); return ctx.RU_BANK || []; };
  ['glagoly', 'vid'].forEach(k => bankOf(k).forEach(x => ok(/ · (present|past|future|order)$/.test(x.c), k + ' cue names the tense: ' + x.c)));
  bankOf('prilag').forEach(x => ok(!/Где ___ (биле́т|чай)\?/.test(x.q) || !/^(чёрный|дешёвый)$/.test(x.a), 'a dropped pair is back: ' + x.q + ' ' + x.a));
  bankOf('chisla').forEach(x => ok(!/брат|сестр|ребён/.test(x.v) || +x.p < 10, 'kin under ten: ' + x.q));
  bankOf('prilag').forEach(x => ok(!/favourite/.test(x.c) || x.t === 'poss', 'no bare favourite: ' + x.q));
}
['ch12'].forEach(c => { const t = fs.readFileSync(path.join(ROOT, 'tools/desk/src/ru', c + '.json'), 'utf8'); ok(!/помогу́т|помогу́т/.test(t), 'помо́гут is stressed on the first syllable'); });
{
  const lt = fs.readFileSync(path.join(ROOT, 'russkiy/data/letters.js'), 'utf8') + fs.readFileSync(path.join(ROOT, 'russkiy/data/abc.js'), 'utf8') + fs.readFileSync(path.join(ROOT, 'tools/desk/src/ru/ch03.json'), 'utf8');
  ok(!/In italics it looks like g|in italics looks like g|and in italics the small one looks like an English g|д<\/b> like g\./.test(lt), 'д looks like g by hand, not in italics');
}

fs.readdirSync(path.join(__dirname, 'ru', 'checks')).filter(f => f.endsWith('.js')).sort().forEach(f => require(path.join(__dirname, 'ru', 'checks', f))({ RU, eq, ROOT }));
console.log(pass + ' passed' + (fail ? ', ' + fail + ' FAILED' : ''));
process.exit(fail ? 1 : 0);
