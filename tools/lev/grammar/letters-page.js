// the letters page: tables of letters and their sounds from the four letter lessons, with short prose of its own
const L = require('./lib.js');
const sec = (l, h) => L.section(l, h);
const tables = (l, h) => sec(l, h).filter(b => b.t === 'table');
const blocks = [].concat(
  [{ t: 'h', text: 'Right to left' },
   { t: 'p', html: 'Arabic is read from right to left, and most letters join the next letter in the word. Five letters never join the letter after them: <b>ا د ر ز و</b> (ā, d, r, z, w). That leaves a small gap inside a word: <b>دينار</b> (dīnār) is one word.' },
   { t: 'h', text: 'The alphabet in order' },
   { t: 'p', html: 'Dictionary order. Read down each pair of columns.' }],
  tables('a1-04-3', 'The alphabet in order'),
  [{ t: 'h', text: 'The shapes of a letter' },
   { t: 'p', html: 'A letter has one shape at the start of a word, one in the middle and one at the end. The four letter lessons show them all, a few letters at a time.' }],
  tables('a1-01-3', 'Fourteen letters'), tables('a1-02-3', 'Eight letters'), tables('a1-03-3', 'Six more letters'),
  [{ t: 'h', text: 'Vowel marks' }], tables('a1-01-3', 'Vowel marks'),
  [{ t: 'p', html: 'Most Arabic you see in Amman, on phones and on signs, leaves the marks out; the course writes them so you can read every word. The Latin tells you which sound a mark or a long letter has: <b>بيت</b> (bēt), <b>مين</b> (mīn).' },
   { t: 'h', text: 'The ending -e or -a' },
   { t: 'p', html: 'The letter tā marbūṭa is ه with the two dots of ت. At the end of a word it is said <i>-e</i>, or <i>-a</i> after ḥ, ʕ, kh, gh, ʔ, h, ṣ, ḍ, ṭ, ẓ, and after r when no i is near. Before an ending or a second noun it is said <i>-t</i>: <b>قَهْوِة إيمّا</b> (ʔahwit Ēmma), Emma\'s coffee.' }],
  tables('a1-04-3', 'ة at the end of a word'),
  [{ t: 'h', text: 'Hamza, shadda and the short a' },
   { t: 'list', items: [
     'Hamza is ʔ. At the start of a word it sits on alif: <b>أ</b> for a, <b>إ</b> for i, as in <b>أَنا</b> (ana) and <b>إِنْتي</b> (inti). It is rare elsewhere in Ammani words; it is on hospital signs: <b>طَوارِئ</b> (ṭawāriʔ), emergency.',
     'In Amman many ʔ sounds are written with qāf: <b>قَهْوة</b> (ʔahwe), <b>قَدّيش</b> (ʔaddēsh). <b>لَأ</b> (laʔ) and <b>سَأَل</b> (saʔal) have a hamza.',
     'Shadda doubles a letter: <b>سُكَّر</b> (sukkar), <b>حُمُّص</b> (ḥummuṣ), <b>مَيّ</b> (mayy). Hold it twice as long.',
     'Alif maqṣūra, a yā with no dots, is said a at the end of some words: <b>عَلى</b> (ʕala), on.'] }]
);
module.exports = { blocks, lessons: ['a1-01-3', 'a1-02-3', 'a1-03-3', 'a1-04-3'] };
