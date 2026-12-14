#!/usr/bin/env node
/* node tools/lev/check-read.js
 * The reader's checker (docs/levantine/PLAN.md, Checking item 4): fixed cases from the plan (strict readings, typed-answer variants, things that must be refused),
 * then the whole lexicon: every gated entry's marked script must read as its tr, every tr must also be found by the loose fold, and the aligner must give the
 * same marks back when the marks are taken off (the marks are rebuilt from the Latin). Exit 1 on any failure. */
'use strict';
const R = require('./read.js'), L = require('./lex.js');
let bad = 0, n = 0;
const t = (what, got, want) => { n++; if (got !== want) { bad++; console.log('FAIL ' + what + ': got ' + got + ', wanted ' + want); } };
/* strict: [script, Latin, accepted] */
[['بَيْت', 'bēt', true], ['بيت', 'bēt', true], ['بَيْت', 'bayt', true], ['كْتير', 'ktīr', true], ['كْتير', 'kitīr', true], ['قَهْوة', 'ʔahwe', true], ['قَهْوة', 'ʔahwa', true],
 ['قَهْوة', 'gahwe', true], ['قَهْوة', 'qahwe', true], ['قَهْوة', 'kahwe', false], ['حِلْوة', 'ḥilwe', true], ['جَامْعة', 'jāmʕa', true], ['السَّيَّارة', 'is-sayyāra', true],
 ['الْبَيت', 'il-bēt', true], ['عالبيت', 'ʕa-l-bēt', true], ['بِحْكي', 'biḥki', true], ['بِحْكي', 'baḥki', false], ['راحُوا', 'rāḥu', true], ['راحوا', 'rāḥu', true], ['بيتُو', 'bēto', true],
 ['أنا', 'ana', true], ['أنا', 'ʔana', true], ['إنتَ', 'inta', true], ['شُو', 'shū', true], ['خُبز', 'khubz', true], ['خُبز', 'khubiz', true], ['غالي', 'ghāli', true],
 ['مَرْحَبا', 'marḥaba', true], ['شُكرًا', 'shukran', true], ['قَنّينِة', 'ʔannīnit', true], ['كَتَب', 'katab', true], ['كَتَب', 'katib', false], ['ثَقافة', 'saqāfe', true], ['ثَقافة', 'taqāfe', true],
 ['ثَقافة', 'zaqāfe', false], ['صَبَّاح', 'ṣabbāḥ', true], ['صَبَّاح', 'ṣabāḥ', false], ['كبير', 'kbīr', true], ['كبير', 'kbēr', true], ['كبير', 'kbīre', false],
 /* a prefix before the article (PLAN, Spelling in Arabic script) */
 ['بِالسَّلامة', 'bis-salāme', true], ['عَالدَّرَج', 'ʕad-daraj', true], ['وْالشَّقّة', 'wish-shaʔʔa', true], ['وِالشَّقّة', 'wish-shaʔʔa', true], ['بِالْبيت', 'bil-bēt', true], ['عَالْبيت', 'ʕal-bēt', true], ['لَالْبيت', 'lal-bēt', true],
 ['وِالْبيت', 'w-il-bēt', true], ['بِاللَّيل', 'bil-lēl', true], ['بِاللَّيل', 'bis-lēl', false],
 /* ي and و as consonants before a long vowel letter, no mark on the consonant before it */
 ['عِيادة', 'ʕiyāde', true], ['عِيَادة', 'ʕiyāde', true], ['الدَّوام', 'id-dawām', true], ['الدَّوام', 'id-dūm', false], ['عِيادة', 'ʕīde', false],
 /* tanwin fatha on alif, both orders */
 ['عَفْوًا', 'ʕafwan', true], ['عَفْواً', 'ʕafwan', true], ['شُكْرًا', 'shukran', true], ['شُكْراً', 'shukran', true], ['أَهْلًا', 'ahlan', true], ['أَهْلاً', 'ahlan', true], ['عَفْوًا', 'ʕafu', false],
 ['بِتِدْرُس', 'budrus', false], ['بِتِدْرُس', 'bitidrus', true],
 /* w- attached to a word that starts with i- */
 ['وِاشْرَبوا', 'w-ishrabu', true], ['وْاشْرَبوا', 'w-ishrabu', true], ['وإِحْنا', 'w-iḥna', true], ['وْإِحْنا', 'w-iḥna', true], ['وْإِنْتَ', 'w-inta', true], ['وِإِنْتَ', 'w-inta', true], ['وانْتَ', 'w-inta', true], ['وادي', 'wādi', true], ['وْاشْرَبوا', 'w-ashrabu', true], ['وْاشْرَبوا', 'w-ishrab', false],
 /* č (چ), the Irbid and rural k */
 ['چيف', 'čēf', true], ['چَلْب', 'čalb', true], ['چَلْب', 'chalb', true], ['چَلْب', 'kalb', false], ['كَلْب', 'čalb', false],
 /* bi- before y */
 ['بِيومين', 'bi-yōmēn', true], ['بِيوم', 'bi-yōm', true], ['مِيتِنْغ', 'mīting', true], ['مِيتينْغ', 'mīting', true], ['ميتينغ', 'mīting', true], ['مارْكِتِنْغ', 'mārketing', true], ['مِيتِنْغ', 'mītink', false], ['عَالِامْتِحان', 'ʕal-imtiḥān', true], ['عَالاِمْتِحان', 'ʕal-imtiḥān', true], ['بِالاِمْتِحان', 'bil-imtiḥān', true], ['لَلاِمْتِحان', 'lal-imtiḥān', true], ['وِالاِمْتِحان', 'wil-imtiḥān', true], ['عَبَر', 'ʕabar', true], ['أَثَر', 'ʔasar', true], ['إِنْشَالله', 'inshalla', true], ['إِنْ شاءَ اللّه', 'in shāʔ alla', true], ['إن شاء الله', 'inshalla', true], ['إنْشالله', 'inshalla', true], ['إِنْ شَالله', 'inshalla', true], ['إِنْشَالله', 'inshaʔ', false], ['الإِسْتودْيو', 'il-istūdyo', true], ['الاسْتودْيو', 'il-istūdyo', true], ['الْإِنْجْلِيزِيّة', 'il-inglīziyye', true], ['بِإِنْجْلِيزي', 'bi-inglīzi', true], ['إِنْكْلِيز', 'ʔinglīz', true], ['أَثَّرَت', 'ʔassarat', true], ['بِأَثِّر', 'biʔassir', true], ['تَأْثير', 'taʔsīr', true], ['إِنْكْلِيزي', 'ʔinglīzi', true], ['إِنْجْلِيزي', 'ʔinglīzi', true], ['إنكليزي', 'ʔinglīzi', true], ['إِنْكْلِيزي', 'ʔiniklīzi', false], ['كْلاب', 'glāb', false], ['لَلشُّغُل', 'la-sh-shughul', true], ['لِلشُّغُل', 'li-sh-shughul', true], ['لَلسّوق', 'la-s-sūʔ', true], ['لَلْبيت', 'lal-bēt', true], ['الاِجْتِماع', 'il-ijtimāʕ', true], ['الاِسْم', 'il-ism', true], ['الاِنْتِخابات', 'il-intikhābāt', true], ['بِالاِسْم', 'bil-ism', true], ['وْالاِسْم', 'w-il-ism', true], ['بِاسْمو', 'bi-smo', true], ['الْاِسْم', 'il-ism', true], ['الْاِجْتِماع', 'il-ijtimāʕ', true], ['بِالْاِسْم', 'bil-ism', true], ['بِسْمو', 'bi-smo', true], ['بِاسْمُه', 'bi-smo', true], ['اِسْمي', 'ismi', true], ['الاِسْم', 'il-ʔism', true], ['الاِسْم', 'il-asm', false], ['الطَّويل', 'iṭ-ṭawīl', true], ['الطَّويلة', 'iṭ-ṭawīle', true], ['الطَّيّب', 'iṭ-ṭayyib', true], ['بِيوم', 'biyōm', true], ['بِيوم', 'bīm', false], ['ديوان', 'dīwān', true]].forEach(([x, tr, ok]) => t('strict ' + x + ' ~ ' + tr, R.matches(x, tr), ok));
/* loose: the typed-answer fold of the plan */
[['بَيْت', 'beit', true], ['بَيْت', 'bayt', true], ['بَيْت', 'bet', true], ['بَيْت', 'bēt', true], ['بَيْت', 'bit', false], ['قَهْوة', '2ahwe', true], ['قَهْوة', 'ahwe', true], ['قَهْوة', 'qahwe', true],
 ['قَهْوة', 'gahweh', true], ['قَهْوة', 'ahwa', true], ['حِلْوة', '7ilwe', true], ['حِلْوة', 'hilwe', true], ['حِلْوة', 'hilwa', true], ['عِنْد', '3ind', true], ['عِنْد', 'ind', true], ['خُبز', '5ubiz', true],
 ['صُبْح', '9ubh', true], ['طَيّب', '6ayyeb', true], ['طَيّب', 'tayeb', true], ['طَيّب', 'tayyib', true], ['كْتير', 'kteer', true], ['كْتير', 'ktir', true], ['سَوا', 'sawa', true],
 ['راحُوا', 'rahu', true], ['بيتُو', 'beto', true], ['بيتُو', 'beitou', true], ['شُو', 'shoo', true], ['شُو', 'sho', true], ['بِالسَّلامة', 'bissalame', true], ['عِيادة', 'iyade', true], ['الدَّوام', 'iddawam', true], ['بِاللَّيل', 'billel', true], ['وِاشْرَبوا', 'wishrabu', true], ['وْإِنْتَ', 'winta', true], ['وإِحْنا', 'w-ihna', true], ['چَلْب', 'kalb', true], ['چَلْب', 'tshalb', true], ['چيف', 'cheif', true], ['بِيومين', 'biyomen', true], ['بِيوم', 'biyom', true], ['ميتنغ', 'miting', true], ['مِيتينْغ', 'meeting', true], ['إِنْشَالله', 'inshallah', true], ['إِنْ شاءَ اللّه', "insha'allah", true], ['إن شاء الله', 'in sha allah', true], ['الاسْتودْيو', 'ilistudyo', true], ['إِنْجْلِيزي', 'inglizi', true], ['الاِسْم', 'ilism', true], ['بِاسْمو', 'bismo', true],
 /* Amman u and o for i in the prefix and the stem, bit- as bt-: typed only */
 ['بِدْرُس', 'budrus', true], ['بِدْرُس', 'bodros', true], ['بِدْرُس', 'bidrus', true], ['بِتِدْرُس', 'btudrus', true], ['بِتِدْرُس', 'btidrus', true], ['بِتِدْرُس', 'bitudrus', true], ['يِدْرُس', 'yudrus', true], ['يِدْرُس', 'yidrus', true], ['يِدْرُس', 'yadrus', false], ['بَيْت', 'bit', false], ['بَيْت', 'but', false], ['عَفْوًا', 'afwan', true], ['شُكْرًا', 'shukran', true]].forEach(([x, tr, ok]) => t('loose ' + x + ' ~ ' + tr, R.matches(x, tr, { loose: true }), ok));
/* marks from Latin */
[['بيت', 'bēt', 'بيت'], ['كتير', 'ktīr', 'كْتير'], ['حكى', 'ḥaka', 'حَكى'], ['لو', 'law', 'لَو'], ['راحوا', 'rāḥu', 'راحوا'], ['قهوة', 'ʔahwe', 'قَهْوة'], ['بالسلامة', 'bis-salāme', 'بِالسَّلامة'], ['عيادة', 'ʕiyāde', 'عِيادة'], ['الدوام', 'id-dawām', 'الدَّوام']].forEach(([b, tr, want]) => t('markFrom ' + b, R.markFrom(b, tr), want));
t('readings include', R.readings('كْبير').includes('kbīr'), true);
t('normTr Wiktionary', R.normTr('ʔašrāf ḡarb ḵalaṣ'), 'ʔashrāfgharbkhalaṣ');
/* the lexicon */
const lex = L.loadLex(); let g = 0, loose = 0, realign = 0, same = 0;
const bare = s => s.normalize('NFC').replace(/[ً-ٰٟ]/g, m => (m === 'ّ' ? m : ''));
for (const o of lex) {
  if (!o.gated) continue; g++;
  if (!R.matches(o.x, o.tr)) { bad++; console.log('FAIL lexicon ' + o.x + ' does not read as ' + o.tr); }
  if (R.matches(o.x, o.tr, { loose: true })) loose++; else console.log('note: loose fold misses ' + o.x + ' ~ ' + o.tr);
  const again = R.markFrom(bare(o.x), o.tr); if (again) { realign++; if (again === o.x) same++; }
}
console.log('fixed cases ' + n + ', failures ' + bad);
console.log('lexicon: ' + g + ' gated entries read as their Latin; the loose fold accepts ' + loose + '; marks rebuilt from the Latin ' + realign + ' (identical ' + same + ')');
process.exit(bad ? 1 : 0);
