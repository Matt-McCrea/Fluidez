#!/usr/bin/env node
/* ============================================================================
 * build-desk-pages.js: tools/desk/src/ru/grammar-part-verbs.json, the verb pages of the Russian desk that come with the
 * new conjugation tables (conditional, active and passive participles, verbal adverbs, prefixed verbs of motion).
 *   node tools/ru/build-desk-pages.js && node tools/desk/build.js ru
 * Every form in a table or an "Irregular verbs" tab is read from russkiy/data/verbs.js through desk/ru/lang.js conj.tenses,
 * the same tables the Verbs page shows, so a form is never typed twice. The words around them are written here.
 * A page's tenses are the table ids it covers, so the drill "Fill it in yourself" at its foot uses the page's irregular verbs.
 * ========================================================================== */
'use strict';
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..', '..');
global.window = global; global.Desk = { lite: o => o };
window.RU = require(path.join(ROOT, 'russkiy/js/ru-text.js'));
const V = require(path.join(ROOT, 'russkiy/data/verbs.js')); window.RU_VERBS = V;
require(path.join(ROOT, 'desk/ru/lang.js'));
const T = global.Desk.lang.conj.tenses, strip = s => window.RU.strip(s);
const byBare = {}; V.forEach(v => { byBare[strip(v.inf)] = v; });
let bad = 0;
const tab = (w, ids) => {
  const v = byBare[w]; if (!v) { console.error('no verb ' + w); bad++; return null; }
  const tables = T(v).filter(t => ids.includes(t.id)).map(t => ({ t: 'table', head: [t.name, ''], rows: t.rows.filter(r => r[1]).map(r => [r[0], r[1]]) })).filter(t => t.rows.length);
  if (!tables.length) { console.error(ids + ': ' + w + ' has no rows'); bad++; return null; }
  return { label: v.inf + ' (' + v.en + ')', blocks: tables };
};
const tabs = (words, ids) => words.split(' ').map(w => tab(w, ids)).filter(Boolean);
const form = (w, f) => { const v = byBare[w]; if (!v) { console.error('no verb ' + w); bad++; return '?'; } return f(v) || (console.error(w + ': missing form'), bad++, '?'); };
const ex = (x, en) => ({ x, en });

/* ---- conditional ---- */
const cond = {
  id: 'cond', title: 'The conditional: бы', te: 'Усло́вное наклоне́ние', level: 'B1', tenses: ['cond'],
  short: 'What would happen, or would have happened: Я бы пошёл. Past tense plus бы.',
  see: ['aspect', 'imp', 'kotoryy'],
  keywords: ['conditional', 'would', 'would have', 'бы', 'если бы', 'subjunctive', 'чтобы', 'polite request', 'wish', 'could you', 'if only', 'условное наклонение'],
  lessons: [],
  blocks: [
    { t: 'h', text: 'When to use it' },
    { t: 'list', items: [
      'for what would happen, or would have happened, if things were different: <i>Я бы пошёл, но у меня́ нет вре́мени.</i>',
      'after <i>е́сли бы</i> for something that is not true or did not happen: <i>Е́сли бы у меня́ бы́ло вре́мя, я бы пришёл.</i>',
      'for polite requests: <i>Вы не могли́ бы помо́чь?</i> and for wishes: <i>Я бы хоте́л ко́фе.</i>',
      'after <i>что́бы</i> for a wish or a purpose with a different subject: <i>Я хочу́, что́бы ты пришёл.</i>'] },
    { t: 'h', text: 'How it is formed' },
    { t: 'p', html: 'The past tense plus the particle <i>бы</i>. The verb agrees with the speaker in gender and number, as in the past; <i>бы</i> never changes. Both aspects work: the imperfective is the process, the perfective the finished act. <i>Бы</i> stands after the verb, or after the word the sentence is about: <i>Я бы пошёл. Я бы сам пошёл.</i>' },
    { t: 'table', head: ['', 'a man', 'a woman', 'more than one'], rows: ['чита́ть', 'прочита́ть', 'пойти́', 'быть'].map(w => { const v = byBare[strip(w)] || (console.error('no verb ' + w), bad++, { past: {} }); return [w, v.past.m + ' бы', v.past.f + ' бы', v.past.pl + ' бы']; }) },
    { t: 'h', text: 'Examples' },
    { t: 'ex', items: [
      ex('Я бы пошёл в кино́, но я о́чень уста́л.', 'I would go to the cinema, but I am very tired.'),
      ex('Е́сли бы я зна́ла, я бы тебе́ позвони́ла.', 'If I had known, I would have phoned you. (a woman speaking)'),
      ex('Что бы ты сде́лал на моём ме́сте?', 'What would you have done in my place?'),
      ex('Мы бы хоте́ли заказа́ть сто́лик.', 'We would like to book a table.')] },
    { t: 'note', html: 'There is no separate form for the future or the past: <i>Я бы пошёл</i> can mean "I would go" or "I would have gone". The context, or <i>вчера́</i> and <i>за́втра</i>, says which.' }
  ]
};
cond.blocks.splice(cond.blocks.length - 1, 0, { t: 'h', text: 'Irregular verbs' }, { t: 'tabs', tabs: tabs('идти мочь нести вести везти лечь есть расти умереть прийти', ['cond']) });

/* ---- active participles ---- */
const pact = {
  id: 'participles-active', title: 'Active participles: читающий, читавший', te: 'Действи́тельные прича́стия', level: 'B2', tenses: ['pact'],
  short: 'A verb used like an adjective for the one who does the action: студе́нт, чита́ющий кни́гу (a student reading a book).',
  see: ['kotoryy', 'aspect', 'participles-passive', 'verbal-adverbs'],
  keywords: ['participle', 'active participle', 'present active', 'past active', 'ющий', 'вший', 'who reads', 'who read', 'причастие', 'действительное причастие', 'relative clause', 'written Russian'],
  lessons: [],
  blocks: [
    { t: 'h', text: 'What they are' },
    { t: 'p', html: 'An active participle describes a noun by what it does or did, in one word instead of a clause with <i>кото́рый</i>. It is the style of newspapers, textbooks and stories more than of speech. It agrees with its noun in gender, number and case, like an adjective, and the phrase is set off with commas when it follows the noun.' },
    { t: 'h', text: 'How they are formed' },
    { t: 'table', head: ['', 'Formed from', 'Ending', 'Example'], rows: [
      ['present active (imperfective only)', 'они: ду́мают, говоря́т', '-ющий, -ящий', form('читать', v => v.ptc.ap) + ', ' + form('говорить', v => v.ptc.ap)],
      ['past active (both aspects)', 'the past in -л', '-вший', form('читать', v => v.ptc.aa) + ', ' + form('прочитать', v => v.ptc.aa)],
      ['past active after a consonant', 'the past without -л: принёс', '-ший', form('нести', v => v.ptc.aa) + ', ' + form('мочь', v => v.ptc.aa)]] },
    { t: 'list', items: [
      'The present participle takes the stem of the <i>они́</i> form, so it keeps the verb\'s changes: <i>пи́шут</i> gives <i>пи́шущий</i>, <i>иду́т</i> gives <i>иду́щий</i>. The ending is <i>-ящий</i> for the verbs whose <i>они́</i> form ends in <i>-ят</i> or <i>-ат</i>.',
      'Perfective verbs have no present participle. They have a past one: <i>прочита́вший, написа́вший</i>.',
      '<i>-ся</i> stays at the end and never drops: <i>занима́ющийся, верну́вшийся</i>.',
      'The stress of the present participle usually matches the <i>они́</i> form. Check the Verbs page for the exceptions.'] },
    { t: 'h', text: 'Examples' },
    { t: 'ex', items: [
      ex('Я ви́дел студе́нта, чита́ющего кни́гу.', 'I saw a student reading a book.'),
      ex('Де́вушка, написа́вшая письмо́, ушла́.', 'The girl who wrote the letter left.'),
      ex('Лю́ди, живу́щие в це́нтре, не лю́бят шум.', 'People who live in the centre do not like noise.'),
      ex('Челове́к, воше́дший в ко́мнату, молча́л.', 'The man who had come into the room was silent.')] },
    { t: 'note', html: 'In speech people say <i>де́вушка, кото́рая написа́ла письмо́</i>. Use the participle when you read or write; you must understand it for the news and for books.' }
  ]
};
pact.blocks.splice(pact.blocks.length - 1, 0, { t: 'h', text: 'Irregular verbs' }, { t: 'tabs', tabs: tabs('идти мочь нести вести расти писать пить жить хотеть бежать умереть быть', ['pact']) });

/* ---- passive participles ---- */
const ppass = {
  id: 'participles-passive', title: 'Passive participles: читаемый, прочитанный', te: 'Страда́тельные прича́стия', level: 'B2', tenses: ['ppass'],
  short: 'A verb used like an adjective for what the action is done to: кни́га, прочи́танная мной (a book read by me); письмо́ напи́сано (the letter is written).',
  see: ['participles-active', 'verbal-adverbs', 'aspect', 'kotoryy'],
  keywords: ['participle', 'passive participle', 'past passive', 'present passive', 'short form', 'нный', 'тый', 'емый', 'письмо написано', 'закрыто', 'открыто', 'страдательное причастие', 'passive', 'was written', 'is closed'],
  lessons: [],
  blocks: [
    { t: 'h', text: 'What they are' },
    { t: 'p', html: 'A passive participle describes what the action is done to. The doer, if named, is in the instrumental: <i>письмо́, напи́санное мое́й ма́мой</i>. Only verbs that take a direct object (<i>что?</i>) have one. Two kinds matter: the past passive of perfective verbs, very common, and the present passive of imperfective verbs, bookish and rare, apart from words such as <i>люби́мый</i> (favourite).' },
    { t: 'h', text: 'How they are formed' },
    { t: 'table', head: ['Verb ends in', 'Past passive', 'Example'], rows: [
      ['-ать, -ять, -еть', '-нный', form('прочитать', v => v.ptc.ps) + ', ' + form('сказать', v => v.ptc.ps)],
      ['-ить, -ти (the consonant may change)', '-енный, -ённый', form('купить', v => v.ptc.ps) + ', ' + form('решить', v => v.ptc.ps) + ', ' + form('принести', v => v.ptc.ps)],
      ['-ыть, -уть, -оть, and some in -ять, -ать', '-тый', form('открыть', v => v.ptc.ps) + ', ' + form('взять', v => v.ptc.ps)]] },
    { t: 'list', items: [
      'The present passive is the <i>мы</i> form of an imperfective verb plus <i>-ый</i>: <i>чита́ем</i> gives <i>'+ form('читать', v => v.ptc.pp) + '</i>.',
      'The long form agrees with its noun like an adjective: <i>прочи́танная кни́га</i>.',
      'The short form is used as the predicate and has no case: <i>Кни́га прочи́тана. Письмо́ напи́сано. Магази́н закры́т. Дом постро́ен.</i> Take the long form, cut <i>-нный</i> to <i>-н</i> (<i>-ённый</i> to <i>-ён</i>, <i>-тый</i> to <i>-т</i>), and add <i>-а, -о, -ы</i> for the other genders and the plural. The stress of verbs such as <i>взять</i> and <i>дать</i> moves, so look at the table.',
      'Verbs in <i>-ся</i> and intransitive verbs have no passive participle.'] },
    { t: 'h', text: 'Examples' },
    { t: 'ex', items: [
      ex('Э́то письмо́, напи́санное мое́й ма́мой.', 'This is a letter written by my mother.'),
      ex('Магази́н закры́т до утра́.', 'The shop is closed until the morning.'),
      ex('Все биле́ты уже́ про́даны.', 'All the tickets are already sold.'),
      ex('Э́то моя́ люби́мая пе́сня.', 'This is my favourite song.')] }
  ]
};
ppass.blocks.push({ t: 'h', text: 'Irregular verbs' }, { t: 'tabs', tabs: tabs('взять дать принять понять начать продать открыть купить решить принести сказать написать увидеть', ['ppass']) });

/* ---- verbal adverbs ---- */
const adv = {
  id: 'verbal-adverbs', title: 'Verbal adverbs: читая, прочитав', te: 'Деепри́частия', level: 'B2', tenses: ['adv'],
  short: 'One more action by the same person, in one word: Чита́я, она́ пила́ чай (reading, she drank tea).',
  see: ['participles-active', 'participles-passive', 'aspect', 'imp'],
  keywords: ['verbal adverb', 'gerund', 'adverbial participle', 'деепричастие', 'reading', 'having read', 'while', 'after', 'чтая', 'прочитав', 'ая', 'яя', 'вшись', 'written Russian'],
  lessons: [],
  blocks: [
    { t: 'h', text: 'What they are' },
    { t: 'p', html: 'A verbal adverb is a second action done by the same person as the main verb. It does not change: no gender, no case. A comma separates it from the rest. The imperfective one says "while doing", the perfective one "after doing" or "having done". It is written Russian, but common in it.' },
    { t: 'h', text: 'How they are formed' },
    { t: 'table', head: ['', 'Formed from', 'Ending', 'Example'], rows: [
      ['imperfective: while doing', 'они: чита́ют, говоря́т', '-я (-а after ж, ч, ш, щ)', form('читать', v => v.adv.i) + ', ' + form('говорить', v => v.adv.i) + ', ' + form('писать', v => v.adv.i)],
      ['perfective: after doing', 'the past in -л', '-в (-вшись with -ся)', form('прочитать', v => v.adv.p) + ', ' + form('сказать', v => v.adv.p)],
      ['perfective after a consonant', 'the future: придёт', '-я', form('прийти', v => v.adv.p) + ', ' + form('принести', v => v.adv.p)]] },
    { t: 'list', items: [
      'Verbs in <i>-авать</i> keep the <i>-ава-</i>: <i>дава́ть</i> gives <i>'+ form('давать', v => v.adv.i) + '</i>, <i>встава́ть</i> gives <i>'+ form('вставать', v => v.adv.i) + '</i>.',
      'Some verbs have none, or hardly any: <i>мочь, бежа́ть, хоте́ть</i>. Say it with <i>когда́</i> or <i>и</i> instead.',
      '<i>-ся</i> stays at the end: <i>занима́ясь</i>. With the perfective it is <i>-вшись</i>: <i>верну́вшись</i>.',
      'The doer must be the subject of the main verb: <i>Входя́ в ко́мнату, он сня́л шля́пу.</i> (He came in and he took off his hat.)'] },
    { t: 'h', text: 'Examples' },
    { t: 'ex', items: [
      ex('Чита́я кни́гу, она́ пила́ чай.', 'Reading the book, she drank tea.'),
      ex('Прочита́в письмо́, он улыбну́лся.', 'Having read the letter, he smiled.'),
      ex('Не зна́я, что де́лать, я позвони́л дру́гу.', 'Not knowing what to do, I phoned a friend.'),
      ex('Верну́вшись домо́й, мы поу́жинали.', 'Having come home, we had supper.')] }
  ]
};
adv.blocks.push({ t: 'h', text: 'Irregular verbs' }, { t: 'tabs', tabs: tabs('идти есть быть дать вставать писать нести вести везти жить лечь', ['adv']) });

/* ---- prefixed verbs of motion ---- */
const STEM = { 'идти': 'идти́ and ходи́ть', 'ехать': 'е́хать and е́здить', 'нести': 'нести́ and носи́ть', 'вести': 'вести́ and води́ть', 'везти': 'везти́ and вози́ть', 'бежать': 'бежа́ть and бе́гать', 'лететь': 'лете́ть and лета́ть', 'плыть': 'плыть and пла́вать' };
const PRE = [['при', 'arriving, bringing'], ['у', 'leaving, taking away'], ['в', 'going in'], ['вы', 'going out'], ['по', 'setting off'], ['пере', 'across, moving over'], ['про', 'past, through'], ['под', 'up to, approaching'], ['от', 'away from'], ['до', 'as far as, reaching'], ['за', 'dropping in, behind'], ['об', 'round, avoiding'], ['с', 'down, off'], ['раз', 'apart, in different directions']];
const mblocks = [
  { t: 'h', text: 'Prefixes give the direction' },
  { t: 'p', html: 'A prefix on a verb of motion says where the movement goes, and it ends the pairing "one way" and "around". The verb becomes a pair of aspects instead: the form with <i>-ходить, -езжать, -носить, -водить, -возить, -бегать, -летать, -плывать</i> is imperfective, the form with <i>-йти, -ехать, -нести, -вести, -везти, -бежать, -лететь, -плыть</i> is perfective. <i>Прихожу́</i> means I am arriving or I usually arrive; <i>приду́</i> means I will arrive.' },
  { t: 'list', items: PRE.map(p => '<i>' + p[0] + '-</i> ' + p[1]).concat([
    'Only <i>по-</i> is different. <i>Пойти́</i> and <i>пое́хать</i> are the perfective of <i>идти́</i> and <i>е́хать</i>: set off, go. They have no prefixed imperfective.',
    'Spelling: <i>в, об, под, от, с, раз</i> take an <i>о</i> before <i>-йти</i> (<i>войти́, обойти́, подойти́, отойти́, сойти́, разойти́сь</i>) and a hard sign before <i>-ехать</i> (<i>въе́хать, подъе́хать</i>). <i>Раз-</i> is <i>рас-</i> before an unvoiced sound: <i>расходи́ться</i>.',
    'Many prefixed verbs have a second, figurative meaning: <i>перейти́</i> to cross or to change over, <i>подойти́</i> to approach or to suit, <i>проводи́ть</i> to spend time, <i>заходи́ть</i> to drop in.']) }
];
const rowsOf = st => { const out = []; PRE.forEach(([p, mean]) => { const vs = V.filter(v => v.stem === st && v.pre === p), i = vs.find(v => v.asp === 'i'), q = vs.find(v => v.asp === 'p'); if (q) out.push(['<i>' + p + '-</i> ' + mean, i ? i.inf : '', q.inf]); }); return out; };
Object.keys(STEM).forEach(st => { const rows = rowsOf(st); if (rows.length) mblocks.push({ t: 'h', text: STEM[st] }, { t: 'table', head: ['', 'Imperfective', 'Perfective'], rows }); });
mblocks.push({ t: 'h', text: 'Examples' }, { t: 'ex', items: [
  ex('Я ка́ждый день прихожу́ на рабо́ту в во́семь.', 'I come to work at eight every day.'),
  ex('За́втра он придёт ра́но.', 'Tomorrow he will come early.'),
  ex('Мы вышли из до́ма и перешли́ че́рез у́лицу.', 'We went out of the house and crossed the street.'),
  ex('Са́ша принёс мне кни́гу и ушёл.', 'Sasha brought me a book and left.'),
  ex('По́езд отхо́дит в де́сять.', 'The train leaves at ten.')] });
const motion = { id: 'motion-prefixes', title: 'Prefixed verbs of motion', te: 'Приставочные глаголы движения', level: 'B1', short: 'приходи́ть and прийти́, уезжа́ть and уе́хать: a prefix gives the direction, and the pair becomes imperfective and perfective.',
  see: ['verbs-of-motion', 'aspect', 'sya'], keywords: ['prefix', 'prefixed verbs of motion', 'приходить', 'прийти', 'уходить', 'уйти', 'входить', 'выходить', 'приехать', 'уехать', 'принести', 'отнести', 'перейти', 'при', 'вы', 'пере', 'под', 'от', 'до', 'за', 'об', 'раз', 'verbs of motion with prefixes', 'приставки'], lessons: [], blocks: mblocks };

const out = { groups: [{ title: 'Verb tenses', pages: [cond] }, { title: 'Verbs', pages: [pact, ppass, adv, motion] }] };
fs.writeFileSync(path.join(ROOT, 'tools/desk/src/ru/grammar-part-verbs.json'), JSON.stringify(out, null, 1) + '\n');
console.log(['cond', 'participles-active', 'participles-passive', 'verbal-adverbs', 'motion-prefixes'].join(', '), 'written; problems: ' + bad);
process.exit(bad ? 1 : 0);
