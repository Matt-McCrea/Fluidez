/* node tools/desk/lev-sample.js <dir>   writes a two-lesson sample unit of the Levantine desk (meta.json, ch01.json) into <dir>, for tools/test-desk-lev.js and for
 * trying build, gate --text --sample and the desk before the real units exist. Not course content: a few lines to prove the machinery.
 * Every line has its marks and its tr; read.js and the gate check them. */
'use strict';
const fs = require('fs'), path = require('path');
const S = (x, tr, en, o) => Object.assign({ x, tr, en }, o || {});
const W = (x, tr, en) => ({ x, tr, en });
function sample() {
  const hello = S('مَرْحَبا! شُو اسْمَك؟', 'marḥaba! shū ismak?', 'Hello! What is your name?', { s: 'Ṭāriq' });
  const mine = S('اِسْمي إيمّا.', 'ismi ēmma.', 'My name is Emma.', { s: 'Emma' });
  const from = S('أَنا مِن عَمّان.', 'ana min ʕammān.', 'I am from Amman.', { s: 'Ṭāriq' });
  const how = S('كِيفَك؟', 'kīfak?', 'How are you?', { s: 'Emma' });
  const fine = S('مْنيح، شُكْرًا.', 'mnīḥ, shukran.', 'Fine, thank you.', { s: 'Ṭāriq' });
  const home = S('وِين بَيْتَك؟', 'wēn bētak?', 'Where is your house?', { s: 'Emma' });
  const house = S('بَيْتي في جَبَل عَمّان.', 'bēti fi jabal ʕammān.', 'My house is in Jabal Amman.', { s: 'Ṭāriq' });
  const bye = S('مَعْ السَّلامة.', 'maʕ is-salāme.', 'Goodbye.', { s: 'Emma' });
  const words = [W('مَرْحَبا', 'marḥaba', 'hello'), W('شُكْرًا', 'shukran', 'thank you'), W('اِسْمي', 'ismi', 'my name'), W('أَنا', 'ana', 'I'), W('مِن', 'min', 'from'), W('كِيفَك', 'kīfak', 'how are you (to a man)'), W('مْنيح', 'mnīḥ', 'fine, well')];
  const words2 = [W('وِين', 'wēn', 'where'), W('بَيْت', 'bēt', 'house'), W('جَبَل', 'jabal', 'hill, mountain'), W('مَعْ السَّلامة', 'maʕ is-salāme', 'goodbye')];
  const q = (q, options, answer, optionsTr) => Object.assign({ q, options, answer }, optionsTr ? { optionsTr } : {});
  const lesson = (n, title, w, lines, sets) => ({ id: 'a1-01-' + n, title, canDo: 'Greet someone and say who you are.', intro: 'Say hello, ask a name and give yours. In Amman people answer a greeting with a greeting.', words: w,
    blocks: [{ t: 'h', text: 'What you say' }, { t: 'p', html: 'In Amman <b>مَرْحَبا</b> marḥaba is the plain hello. The letter ق is said ʔ, like the catch in uh-oh.' },
      { t: 'table', head: ['Say', 'Sounds like', 'Means'], rows: w.slice(0, 3).map(x => [x.x, x.tr, x.en]) }, { t: 'ex', items: lines.map(l => ({ x: l.x, tr: l.tr, en: l.en })) }, { t: 'note', html: 'Do not say <i>how are you</i> to a woman with -ak: it is -ik.' }],
    rules: ['A greeting gets a greeting back.', 'The ending -ak is to a man, -ik to a woman.'], sets });
  const l1 = lesson(1, 'Hello, I am Emma', words, [hello, mine, from], [
    { kind: 'choose', title: 'What does it say?', items: [Object.assign(q('What does شُكْرًا mean?', ['hello', 'thank you', 'goodbye'], 1), { x: 'شُكْرًا', tr: 'shukran' }), Object.assign(q('Which line asks a name?', ['كِيفَك؟', 'شُو اسْمَك؟', 'مِن عَمّان'], 1, ['kīfak?', 'shū ismak?', 'min ʕammān']), { x: 'شُو اسْمَك؟', tr: 'shū ismak?' }), q('Which line says where you are from?', ['أَنا مِن عَمّان', 'مَرْحَبا', 'اِسْمي إيمّا'], 0, ['ana min ʕammān', 'marḥaba', 'ismi ēmma']), Object.assign(q('What does اِسْمي mean?', ['my name', 'your name', 'where'], 0), { x: 'اِسْمي', tr: 'ismi' })].map(i => Object.assign(i, i.x ? {} : {})) },
    { kind: 'type', title: 'Write it', items: [Object.assign(S('مَرْحَبا', 'marḥaba', 'hello'), {}), S('شُكْرًا', 'shukran', 'thank you'), S('أَنا مِن عَمّان', 'ana min ʕammān', 'I am from Amman')] },
    { kind: 'gap', title: 'Fill the gap', items: [{ q: 'أَنا ___ عَمّان.', x: 'مِن', en: 'I am from Amman.', tr: 'min' }] },
    { kind: 'personal', title: 'About you', items: [{ prompt: 'Say your name.', model: 'اِسْمي إيمّا.', checks: [{ label: 'a name', type: 'contains', any: ['اِسْمي', 'ismi'] }] }] }]);
  const l2 = lesson(2, 'Where is your house', words2, [home, house, bye], [
    { kind: 'choose', title: 'What does it say?', items: [Object.assign(q('What does وِين mean?', ['where', 'who', 'when'], 0), { x: 'وِين', tr: 'wēn' }), Object.assign(q('Which line asks where?', ['وِين بَيْتَك؟', 'مَرْحَبا', 'شُكْرًا'], 0, ['wēn bētak?', 'marḥaba', 'shukran']), { x: 'وِين بَيْتَك؟', tr: 'wēn bētak?' }), Object.assign(q('What does مَعْ السَّلامة mean?', ['hello', 'goodbye', 'thanks'], 1), { x: 'مَعْ السَّلامة', tr: 'maʕ is-salāme' })] },
    { kind: 'order', title: 'Put in order', items: [Object.assign(S('وِين بَيْتَك؟', 'wēn bētak?', 'Where is your house?'), {})] },
    { kind: 'type', title: 'Write it', items: [S('بَيْتي في جَبَل عَمّان', 'bēti fi jabal ʕammān', 'My house is in Jabal Amman'), S('مَعْ السَّلامة', 'maʕ is-salāme', 'goodbye')] },
    { kind: 'personal', title: 'About you', items: [{ prompt: 'Say where your house is.', model: 'بَيْتي في عَمّان.', checks: [{ label: 'a house', type: 'contains', any: ['بَيْتي', 'bēti'] }] }] }]);
  const text = (id, title, ls) => ({ id, title, band: 'A1', paras: [ls], gloss: [W('مَرْحَبا', 'marḥaba', 'hello')], questions: [Object.assign(q('Who asks the name?', ['Ṭāriq', 'Emma'], 0), {})] });
  const chapter = {
    id: 'a1-01', band: 'A1', n: 1, title: 'Hello, I am Emma', goal: 'Greet people and say who you are.', canDo: ['Greet someone and answer a greeting'], lessons: [l1, l2],
    story: [text('a1-01-s', 'A name on the stairs', [hello, mine, from])], texts: [text('a1-01-t1', 'A short chat', [how, fine, bye])],
    hear: [Object.assign(text('a1-01-h1', 'Where is your house', [home, house]), { kind: 'conversation', speakersNote: 'Emma asks Ṭāriq where he lives.' })],
    dictation: [{ id: 'a1-01-d', title: 'On the stairs', lines: [hello, from, S('مَعْ السَّلامة يا إيمّا.', 'maʕ is-salāme yā ēmma.', 'Goodbye, Emma.', { s: 'Ṭāriq' })] }],
    translate: [{ id: 'a1-01-tr', title: 'Two people meet', intro: 'Ṭāriq speaks first, then Emma.', lines: [{ en: 'Hello! What is your name?', x: 'مَرْحَبا! شُو اسْمَك؟', tr: 'marḥaba! shū ismak?' }, { en: 'My name is Emma.', x: 'اِسْمي إيمّا.', tr: 'ismi ēmma.' }] }],
    back: [{ id: 'a1-01-b', title: 'Meeting', sents: [hello, mine] }],
    scenes: [{ id: 'a1-01-sc', title: 'Meeting a neighbour', brief: 'You are Emma. Ṭāriq greets you on the stairs.', speaker: 'Ṭāriq', turns: [{ npc: 'مَرْحَبا! شُو اسْمَك؟', npcEn: 'Hello! What is your name?', tr: 'marḥaba! shū ismak?', intent: 'Say hello and give your name', accept: ['مَرْحَبا، اِسْمي إيمّا.', 'marḥaba, ismi ēmma'], require: [{ label: 'say hello', type: 'say', any: ['مَرْحَبا'] }, { label: 'give your name', type: 'say', any: ['اِسْمي', 'إيمّا'] }], free: true }] }],
    talk: [{ id: 'a1-01-k1', title: 'Meeting someone', brief: 'Greet and say who you are.', prompts: [{ x: 'شُو اسْمَك؟', tr: 'shū ismak?', en: 'What is your name?', hints: ['اِسْمي ...'], model: [S('اِسْمي إيمّا.', 'ismi ēmma.', 'My name is Emma.')] }] }],
    writing: [{ id: 'a1-01-w1', title: 'Who I am', prompt: 'Say hello and give your name.', minWords: 3, maxWords: 40, plan: ['A greeting', 'Your name'], checks: [{ label: 'a greeting', type: 'contains', any: ['مَرْحَبا', 'marḥaba'] }], model: 'مَرْحَبا! اِسْمي إيمّا.' }],
    test: [Object.assign(q('Which line is hello?', ['مَرْحَبا', 'شُكْرًا'], 0, ['marḥaba', 'shukran']), { kind: 'choose', lesson: 'a1-01-1', x: 'مَرْحَبا', tr: 'marḥaba', why: 'marḥaba is hello.' })]
  };
  const meta = { name: 'Ṭalāqa', lang: 'lev', speakers: { Emma: 'f', 'Ṭāriq': 'm' }, speakerQ: { Emma: 'ʔ', 'Ṭāriq': 'mix' } };
  return { chapter, meta };
}
module.exports = { sample };
if (require.main === module) {
  const dir = path.resolve(process.argv[2] || path.join(__dirname, 'scratch/lev-desk/sample')), { chapter, meta } = sample();
  fs.mkdirSync(dir, { recursive: true }); fs.writeFileSync(path.join(dir, 'ch01.json'), JSON.stringify(chapter, null, 1)); fs.writeFileSync(path.join(dir, 'meta.json'), JSON.stringify(meta, null, 1));
  console.log('sample unit written to ' + dir);
}
