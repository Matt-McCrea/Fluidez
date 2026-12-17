#!/usr/bin/env node
/* Áptaista: the text rules (ellinika/js/el-text.js) and the script data gates
 * (data/letters.js, data/abc.js, data/speak.js, tools/el/src/phrases-speak.txt),
 * then a run of the letter games (js/el-abc.js on shared/abc.js) for learners at
 * every step of the path.
 *   node tools/test-ellinika.js */
'use strict';
const path = require('path');
const fs = require('fs');
const vm = require('vm');
const ROOT = path.join(__dirname, '..');
const EL = require(path.join(ROOT, 'ellinika/js/el-text.js'));
let pass = 0, fail = 0;
function eq(a, b, what) { if (a === b) pass++; else { fail++; console.log('FAIL ' + what + ': got ' + JSON.stringify(a) + ', want ' + JSON.stringify(b)); } }
function ok(c, what) { if (c) pass++; else { fail++; console.log('FAIL ' + what); } }
const DASH = /[–—]|\s-\s|\s-$|^-\s/;
const TIME = /\b\d+\s*(minutes?|mins?|hours?|seconds?|secs?)\b|\b(a|one|two|three|five|ten|few)\s+(minutes?|hours?|seconds)\b/i;

// ---- normalising and comparing ----------------------------------------------------------------
eq(EL.normalize('καάι'), 'καάι', 'normalize composes a decomposed tonos');
eq(EL.normalize('ά'), 'ά', 'normalize folds the polytonic oxia');
eq(EL.normalize('Τι κάνεις;'), 'Τι κάνεις', 'normalize drops the Greek question mark');
eq(EL.normalize('καλοσ'), 'καλος', 'normalize: a final σ is ς');
eq(EL.normalize('φίλοσ μου'), 'φίλος μου', 'normalize: a final σ before a space');
eq(EL.normalize("σ' αγαπώ"), "σ' αγαπώ", 'normalize: σ before an apostrophe stays');
eq(EL.normalize('µια'), 'μια', 'normalize: the micro sign is μ');
eq(EL.normalize('  Γεια   σου! '), 'Γεια σου', 'normalize: punctuation and spaces');
eq(EL.normalise, EL.normalize, 'normalise is normalize');
eq(EL.strip('Καλημέρα'), 'καλημερα', 'strip');
eq(EL.strip('ΤΣΑΪ'), 'τσαι', 'strip capitals and dots');
eq(EL.strip('Μαΐου'), 'μαιου', 'strip ΐ');
eq(EL.key('Καλημέρα!'), 'καλημέρα', 'key keeps the tonos');
eq(EL.fade('καλημέρα', 'bare'), 'καλημέρα', 'fade is a pass-through');
ok(EL.hasMarks('μάτι') && !EL.hasMarks('ματι'), 'hasMarks');
eq(EL.stressOf('καλημέρα'), 5, 'stressOf');
eq(EL.stressOf('μια'), -1, 'stressOf, none');

// ---- the answer checker ------------------------------------------------------------------------
[['καλημέρα', 'καλημέρα', 'good'], ['Καλημέρα.', 'καλημέρα', 'good'], ['καλημερα', 'καλημέρα', 'near'], ['καλήμερα', 'καλημέρα', 'near'],
 ['κάλημέρα', 'καλημέρα', 'near'], ['φίλοσ', 'φίλος', 'good'], ['ποτε', 'ποτέ', 'near'], ['πότε', 'ποτέ', 'wrong'], ['ποτέ', 'πότε', 'wrong'],
 ['που', 'πού', 'wrong'], ['πού', 'που', 'wrong'], ['πως', 'πώς', 'wrong'], ['η', 'ή', 'wrong'], ['ή', 'η', 'wrong'], ['γέρος', 'γερός', 'wrong'],
 ['αλλά', 'άλλα', 'wrong'], ['μονό', 'μόνο', 'wrong'], ['καλημερα', 'ΚΑΛΗΜΕΡΑ', 'good'], ['καλημέρα', 'ΚΑΛΗΜΕΡΑ', 'good'], ['κοροιδεύω', 'κοροϊδεύω', 'near'],
 ['κοροϊδευω', 'κοροϊδεύω', 'near'], ['λύρα', 'λίρα', 'wrong'], ['καλιμέρα', 'καλημέρα', 'wrong'], ['', 'καλημέρα', 'wrong'], ['μπάνιο', 'μπάνιο', 'good'],
 ['Που είναι το μετρό;', 'Πού είναι το μετρό;', 'wrong'], ['Πού ειναι το μετρό', 'Πού είναι το μετρό;', 'near'], ['πού είναι το μετρό', 'Πού είναι το μετρό;', 'good'],
 ['καλά', ['καλά', 'πολύ καλά'], 'good'], ['γειά', 'γεια', 'near'], ['ευχαριστω', 'ευχαριστώ', 'near']
].forEach(([t, a, want]) => eq(EL.check(t, a), want, 'check ' + t + ' / ' + a));
eq(EL.check('νομός', 'νόμος'), 'wrong', 'check: a listed pair');
eq(EL.check('καλος', 'καλός', ['κάλος']), 'near', 'check: no tonos is not another word');
eq(EL.check('μίλα', 'μιλά'), 'near', 'check: an unknown other spelling is near');
eq(EL.check('μίλα', 'μιλά', ['μίλα']), 'wrong', 'check: known words count as other words');
eq(EL.check('μίλα', 'μιλά', w => w === 'μίλα'), 'wrong', 'check: known as a function');
[['καλημερα', 'καλημέρα', 'tonos'], ['καλήμερα', 'καλημέρα', 'tonos-place'], ['κοροιδεύω', 'κοροϊδεύω', 'diaeresis'], ['πότε', 'ποτέ', 'other-word'],
 ['λύρα', 'λίρα', 'homophone'], ['καλιμέρα', 'καλημέρα', 'sound'], ['καλησπέρα', 'καλημέρα', 'spelling'], ['οι', 'η', 'homophone'], ['πολλοί', 'πολύ', 'homophone']
].forEach(([t, a, want]) => eq(EL.slip(t, a), want, 'slip ' + t + ' / ' + a));
eq(EL.note('καλημερα', 'καλημέρα'), 'The accent goes on καλημέρα.', 'note: tonos');
eq(EL.note('ενα παλιο τετραδιο', 'ένα παλιό τετράδιο'), 'The accent goes on ένα, παλιό and τετράδιο.', 'note: every missing accent is named');
eq(EL.note('ε', 'έ'), 'The accent goes on έ.', 'note: a letter is not shown twice');
eq(EL.note('Πού ειναι το μετρό', 'Πού είναι το μετρό;'), 'The accent goes on είναι.', 'note: the word with the slip');
eq(EL.note('πότε', 'ποτέ'), 'Careful: with the accent there this is πότε, \u201Cwhen?\u201D. Here it is written: ποτέ.', 'note: other word');
eq(EL.note('η', 'ή'), 'Careful: without the accent this is η, \u201Cthe (feminine)\u201D. Here the accent goes on: ή.', 'note: other word, no nested brackets');
eq(EL.note('λύρα', 'λίρα'), 'Same sound, but λύρα is another word, \u201Clyre\u201D. Here it is spelt λίρα.', 'note: homophone');
eq(EL.note('καλιμέρα', 'καλημέρα'), 'Right sound, but it is spelt καλημέρα.', 'note: sound');
eq(EL.note('καλημέρα', 'καλημέρα'), '', 'note: nothing to say');
eq(EL.note('κοροιδεύω', 'κοροϊδεύω'), 'It needs the two dots: κοροϊδεύω.', 'note: dots');
ok(EL.PAIRS.every(p => EL.strip(p[0]) === EL.strip(p[2]) && p[0] !== p[2]), 'tonos pairs differ by the tonos alone');
ok(EL.HOMOPHONES.every(p => EL.translit(p[0]) === EL.translit(p[2]) && EL.strip(p[0]) !== EL.strip(p[2])), 'homophones sound the same and are spelt otherwise');

// ---- the sound line: every worked example of research-script.md 2.4, and the 2.6 list ---------------
[['γεια σου', 'ya sou'], ['ευχαριστώ', 'efkharistó'], ['παρακαλώ', 'parakaló'], ['συγγνώμη', 'sighnómi'], ['μπύρα', 'bíra'], ['έντεκα', 'éndeka'],
 ['αυτοκίνητο', 'aftokínito'], ['Αύγουστος', 'Ávghoustos'], ['κοροϊδεύω', 'koroïdhévo'], ['τζατζίκι', 'dzadzíki'], ['γκρι', 'gri'], ['Αγγλία', 'Anglía'],
 ['χέρι', 'héri'], ['γυναίκα', 'yinéka'], ['καλημέρα', 'kaliméra'], ['καληνύχτα', 'kaliníkhta'], ['όχι', 'óhi'], ['ναι', 'ne'], ['γιατί', 'yatí'], ['ποιος', 'pyos'],
 ['μια', 'mya'], ['μία', 'mía'], ['δύο', 'dhío'], ['δυο', 'dhyo'], ['καρδιά', 'kardhyá'], ['Ευρώπη', 'Evrópi'], ['αυγό', 'avghó'], ['κόσμος', 'kózmos'],
 ['λογαριασμός', 'logharyazmós'], ['θάλασσα', 'thálasa'], ['Ελλάδα', 'Eládha'], ['τσάι', 'tsái'], ['ρολόι', 'rolói'], ['Μαΐου', 'Maíou'], ['προϋπόθεση', 'proïpóthesi'],
 ['έλεγχος', 'élenkhos'], ['φεγγάρι', 'fengári'], ['ντομάτα', 'domáta'], ['πέντε', 'pénde'], ['πάρκινγκ', 'párking'], ['χιόνι', 'hyóni'], ['δεξιά', 'dheksyá'],
 ['σβήνω', 'zvíno'], ['ψωμί', 'psomí'], ['ξέρω', 'kséro'], ['γάλα', 'ghála'], ['έχει', 'éhi'], ['χαίρω', 'héro'], ['το όνομά μου', 'to ónomá mou'], ['κύριος', 'kírios'],
 ['αύριο', 'ávrio'], ['πιάτο', 'pyáto'], ['Θεσσαλονίκη', 'Thesaloníki'], ['εννιά', 'enyá'],
 // 2.6: the words the rules would get wrong, and three the rules get right
 ['τριάντα', 'triánda'], ['στάδιο', 'stádhio'], ['αεροδρόμιο', 'aerodhrómio'], ['ενέργεια', 'enéryia'], ['βίντεο', 'vídeo'], ['ίντερνετ', 'ínternet'],
 ['Καλιφόρνια', 'Kalifórnia'], ['γυμναστήριο', 'yimnastírio'], ['κτίριο', 'ktírio'], ['μυστήριο', 'mistírio'], ['βιολογία', 'violoyía'], ['Εύβοια', 'Évia'],
 ['ευφυής', 'efiís'], ['συγγραφέας', 'singhraféas'], ['πιάνο', 'pyáno'], ['ραδιόφωνο', 'radhyófono'], ['Βιέννη', 'Vyéni'],
 // 2.5: edge cases
 ['ιατρός', 'iatrós'], ['τουαλέτα', 'toualéta'], ['ουίσκι', 'ouíski'], ['κέικ', 'kéik'], ['Κάιρο', 'Káiro'], ['αϋπνία', 'aïpnía'], ['υιοθεσία', 'iothesía'],
 ['βοήθεια', 'voíthya'], ['ελιά', 'elyá'], ['παιδιά', 'pedhyá'], ['χωριό', 'khoryó'], ['Γιάννης', 'Yánis'], ['υγειά', 'iyá'], ['σορτς', 'sorts'], ['κάμπινγκ', 'kámbing'],
 ['ομπρέλα', 'ombréla'], ['σάντουιτς', 'sándouits'], ['Ισλανδία', 'Izlandhía'], ['Ισπανία', 'Ispanía'], ['αρχιτέκτονας', 'arhitéktonas'], ['γεύση', 'yéfsi']
].forEach(([gr, tr]) => eq(EL.translit(gr), tr, 'translit ' + gr));
// lines: capitals copied, ; to ?, · to ;, apostrophes, digits and abbreviations left alone
[['Γεια σου, Νίκο! Καλησπέρα.', 'Ya sou, Níko! Kalispéra.'], ['Τι κάνεις;', 'Ti kánis?'], ["σ' αγαπώ", "s' aghapó"], ['απ\' το σπίτι', "ap' to spíti"],
 ['Είναι αργά· πάμε.', 'Íne arghá; páme.'], ['κ.λπ.', 'κ.λπ.'], ['το 3ος όροφος', 'to 3ος órofos'], ['π.χ. ένα', 'π.χ. éna'], ['Στην υγειά μας!', 'Stin iyá mas!'],
 ['Άννα', 'Ána'], ['Ώρα', 'Óra'], ['Με συγχωρείτε.', 'Me sinkhoríte.'], ['Ευθεία και δεξιά.', 'Efthía ke dheksyá.']
].forEach(([gr, tr]) => eq(EL.translit(gr), tr, 'translit line ' + gr));
eq(EL.translit('άλλα'), 'ála', 'translit: polytonic oxia');
eq(EL.translit('ΑΘΗΝΑ'), 'athina', 'translit: capitals unknown, no stress');
EL.know(['Αθήνα', 'τσάι', 'έξοδος', 'Μαΐου']);
eq(EL.translit('ΑΘΗΝΑ'), 'athína', 'translit: capitals of a known word');
eq(EL.translit('ΤΣΑΪ'), 'tsái', 'translit: the dots of capitals map back to the tonos');
eq(EL.translit('ΜΑΪΟΥ'), 'maíou', 'translit: ΜΑΪΟΥ');
eq(EL.translit('ΠΟΤΕ'), 'pote', 'translit: capitals of a tonos pair show no stress');
eq(EL.translit('ΕΞΟΔΟΣ'), 'éksodhos', 'translit: a sign');
eq(EL.translit('πιάτο', { noGlide: true }), 'piáto', 'translit: noGlide');
ok(EL.special('συγγνώμη') && !EL.special('καλημέρα'), 'special');
[['τσάι', 'ΤΣΑΪ'], ['ρολόι', 'ΡΟΛΟΪ'], ['Μαΐου', 'ΜΑΪΟΥ'], ['έξοδος', 'ΕΞΟΔΟΣ'], ['είναι', 'ΕΙΝΑΙ'], ['Κάιρο', 'ΚΑΪΡΟ'], ['κοροϊδεύω', 'ΚΟΡΟΪΔΕΥΩ'], ['Πού είναι;', 'ΠΟΥ ΕΙΝΑΙ;']
].forEach(([gr, c]) => eq(EL.caps(gr), c, 'caps ' + gr));

// ---- syllables, the accent gate, rules and lessons ------------------------------------------------------
[['μια', 1], ['μία', 2], ['γεια', 1], ['ποιος', 1], ['είναι', 2], ['τσάι', 2], ['ρολόι', 3], ['καλημέρα', 4], ['και', 1], ['δυο', 1], ['πιο', 1], ['ευρώ', 2], ['κέικ', 2]
].forEach(([w, n]) => eq(EL.syllables(w), n, 'syllables ' + w));
eq(JSON.stringify(EL.accentFaults('το όνομά μου')), '[]', 'accent: two before μου');
eq(JSON.stringify(EL.accentFaults('ή πού πώς μια γεια ποιος')), '[]', 'accent: one-syllable words');
eq(JSON.stringify(EL.accentFaults("σ' αγαπώ, απ' το σπίτι")), '[]', 'accent: elision');
eq(EL.accentFaults('το όνομά').map(x => x.why).join(), 'two', 'accent: two not before μου');
eq(EL.accentFaults('καλημερα').map(x => x.why).join(), 'none', 'accent: none');
eq(JSON.stringify(EL.accentFaults('διάβασέ το')), '[]', 'accent: second accent before any weak pronoun (διάβασέ το)');
eq(JSON.stringify(EL.accentFaults('δώσε μού το')), '[]', 'accent: accent on the first of two weak pronouns (δώσε μού το)');
eq(JSON.stringify(EL.accentFaults('δώσε μου το')), '[]', 'accent: δώσε μου το passes too');
const af = s => EL.accentFaults(s).map(x => x.why + (x.warn ? '?' : '')).join();
eq(af('τα χέρια μου'), '', 'accent: synizesis χέρια μου');
eq(af('τα γάντια μου'), '', 'accent: synizesis γάντια μου');
eq(af('το καινούργιο μου'), '', 'accent: synizesis καινούργιο μου');
eq(af('τα ποτήρια μου'), '', 'accent: synizesis ποτήρια μου');
eq(af('η οικογένεια μου.'), 'enclitic', 'accent: οικογένεια μου. needs a second accent');
eq(af('η οικογένειά μου.'), '', 'accent: οικογένειά μου');
eq(af('το όνομα μου.'), 'enclitic', 'accent: όνομα μου. needs one');
eq(af('το όνομά μου.'), '', 'accent: όνομά μου');
eq(af('διάβασε το.'), 'enclitic', 'accent: διάβασε το. needs one');
eq(af('διάβασέ το.'), '', 'accent: διάβασέ το.');
eq(af('Ο γείτονας μου είπε'), 'enclitic?', 'accent: pronoun before a verb is a warning');
eq(af('Ο γείτονας μου λέει.'), 'enclitic?', 'accent: pronoun before a verb (λέει) is a warning');
eq(af('το όνομα μου Μαρία'), 'enclitic', 'accent: pronoun before a non-verb is an error');
eq(af('το όνομα μου 1990'), '', 'accent: digit after the pronoun never triggers it');
eq(af('το 1990 μου'), '', 'accent: digits before never trigger it');
eq(af('Έχασα το ___!'), '', 'accent: το before a blank is an article');
eq(af('Ο θείος μου είναι εδώ.'), '', 'accent: θείος is stressed on the penult');
eq(af('σκιά'), '', 'accent: σκιά with its tonos is not mono');
eq(af('αύριο μου.'), 'enclitic', 'accent: αύριο counts three (translit override)');
eq(EL.accentFaults('το βιβλίο μού').map(x => x.why).join(), 'mono', 'accent: μού with no weak pronoun after it is a fault');
eq(EL.accentFaults('μιά').map(x => x.why).join(), 'mono', 'accent: one syllable');
eq(EL.accentFaults('η οικογένεια μου').map(x => x.why).join(), 'enclitic', 'accent: second accent missing before μου');
eq(EL.accentFaults('Η οικογένειά μου μένει εδώ.').length, 0, 'accent: οικογένειά μου');
eq(EL.accentFaults('Αγαπώ την οικογένεια της.').map(x => x.why).join(), 'enclitic', 'accent: clitic ending the phrase');
eq(EL.accentFaults('διάβασε το βιβλίο').length, 0, 'accent: το is an article before a word');
eq(EL.accentFaults('Αγαπώ την οικογένεια της Ελένης').length, 0, 'accent: της before a word may be the article');
eq(EL.accentFaults('δώσε μου το, δώσε μού το, διάβασέ το, το όνομά μου').length, 0, 'accent: the accepted double-accent forms');
eq(EL.accentFaults('τριών ποιος μια γεια πιο δυο').length, 0, 'accent: τριών may carry it, synizesis words do not');
eq(EL.accentFaults('μιά').map(x => x.why).join() + EL.accentFaults('ποιός').map(x => x.why).join(), 'monomono', 'accent: synizesis words take no tonos');
eq(EL.accentFaults('σκιά γριά').length, 0, 'accent: σκιά, γριά');
eq(EL.accentFaults('ΑΘΉΝΑ').map(x => x.why).join(), 'caps', 'accent: capitals');
eq(EL.accentFaults('ΑΘΗΝΑ ΤΣΑΪ').length, 0, 'accent: capitals without');
eq(EL.unstressed('η καλημερα και η νυχτα').join(), 'καλημερα,νυχτα', 'unstressed');
eq(EL.letters('γάλα').join(), 'g,a,l', 'letters');
[['μάτι', 1], ['κόμμα', 1], ['όχι', 2], ['ή', 2], ['κόσμος', 3], ['ψωμί', 4], ['μια', 5], ['πού', 5], ['ευρώ', 6], ['ρολόι', 6], ['κέικ', 6], ['μπύρα', 7], ['συγγνώμη', 7],
 ['το όνομά μου', 8], ['μίνι μάρκετ', 2], ['Νέα Υόρκη', 2]
].forEach(([w, n]) => eq(EL.lesson(w), n, 'lesson ' + w));
eq(EL.rules('συγγνώμη').sort().join(), 'isound,loan,ng,osound,tonos', 'rules συγγνώμη');
eq(EL.rules('κόσμος').sort().join(), 'final,sz,tonos', 'rules κόσμος');
eq(EL.rules('γιατί').sort().join(), 'glide,gsoft,tonos', 'rules γιατί');

// ---- the research doc: every table row with a sound line --------------------------------------------------
const DOC = fs.readFileSync(path.join(ROOT, 'docs/greek/research-script.md'), 'utf8').split('\n');
const SAID = {}, SIGN_LESSON = {};
let sec = '';
DOC.forEach(l => {
  const m = /^#{2,3} (\d(\.\d)?)/.exec(l); if (m) sec = m[1];
  const c = l.split('|').map(s => s.trim());
  if (c.length < 4) return;
  if ((sec === '1.3' || sec === '3') && /[α-ωά-ώΑ-Ω]/.test(c[1]) && /^[A-Za-záéíóúïÁÉÍÓÚ ,]+$/.test(c[2])) {
    const gs = c[1].split(', '), ts = c[2].split(', ');
    if (gs.length === ts.length) gs.forEach((g, i) => { SAID[g] = ts[i]; });
    if (sec === '3') SIGN_LESSON[c[1]] = +c[4];
  }
  if (sec === '8' && /[α-ω]/i.test(c[1]) && /[α-ωά-ώ]/.test(c[1]) && /^[A-Za-záéíóúïÁÉÍÓÚ ,.?!']+$/.test(c[2])) SAID[c[1]] = c[2];
  if (sec === '8' && c.length >= 6 && /[α-ωά-ώ]/.test(c[2]) && /^[A-Za-záéíóúïÁÉÍÓÚ ,.?!']+$/.test(c[3])) SAID[c[2]] = c[3];
});
ok(Object.keys(SAID).length > 350, 'the research doc read: ' + Object.keys(SAID).length + ' sound lines');
ok(Object.keys(SIGN_LESSON).length === 236, 'the research doc read: ' + Object.keys(SIGN_LESSON).length + ' sign words');
Object.keys(SAID).forEach(g => {
  if (/^[Α-ΩΪΫ ]+$/.test(g)) return;                    // signs in capitals: checked through the data below
  eq(EL.translit(g), SAID[g], 'research doc sound line of ' + g);
});

// ---- data/letters.js ----------------------------------------------------------------------------------
const LT = require(path.join(ROOT, 'ellinika/data/letters.js'));
const LET = LT.EL_LETTERS, LES = LT.EL_LESSONS, EXAM = LT.EL_EXAM;
eq(LET.length, 24, 'twenty-four letters');
eq(new Set(LET.map(l => l.id)).size, 24, 'letter ids are all different');
eq(LET.map(l => l.ch).sort().join(''), EL.ALPHABET.split('').sort().join(''), 'the letters are the alphabet');
LET.forEach(l => {
  eq(l.up, l.ch.toUpperCase(), 'capital of ' + l.ch);
  eq(EL.idOf(l.ch), l.id, 'EL.idOf ' + l.ch);
  eq(EL.LETTER_LESSON[l.id], l.lesson, 'the lesson of ' + l.ch);
  eq(EL.translit(l.nm), l.name, 'the name of ' + l.ch + ' as said');
  ok(EL.accentFaults(l.nm).length === 0, 'the name ' + l.nm + ' keeps its accent');
  ok(!!l.snd && !!l.say && !DASH.test(l.say + l.tr), 'letter ' + l.id + ': sound and plain English');
  ok(LES[l.lesson - 1].letters.indexOf(l.id) !== -1, 'letter ' + l.id + ' is in its lesson');
});
eq(LES.length, 8, 'eight lessons');
const ruleIds = Object.keys(EL.RULE_LESSON);
const greekBits = t => (String(t).match(/\*([^*]+)\*/g) || []).map(s => s.slice(1, -1));
LES.forEach((L, i) => {
  eq(L.n, i + 1, 'lesson number');
  ok(L.words.length >= 10, 'lesson ' + L.n + ': ' + L.words.length + ' words');
  L.rules.forEach(r => eq(EL.RULE_LESSON[r], L.n, 'lesson ' + L.n + ' teaches the rule ' + r));
  L.words.forEach(w => {
    ok(EL.lesson(w.el) <= L.n, 'lesson ' + L.n + ': ' + w.el + ' needs lesson ' + EL.lesson(w.el) + ' (' + EL.rules(w.el) + ')');
    ok(EL.accentFaults(w.el).length === 0, 'lesson ' + L.n + ': accent of ' + w.el);
    if (SAID[w.el]) eq(EL.translit(w.el), SAID[w.el], 'lesson ' + L.n + ' word ' + w.el + ' as in the research doc');
    ok(!!w.en && !DASH.test(w.en), 'lesson ' + L.n + ': English of ' + w.el);
    ok(!w.caps || L.n === 8, 'capitals only in lesson 8');
  });
  const text = [L.en, L.card.tip].concat(L.card.how);
  text.forEach(t => {
    ok(!DASH.test(t) && !TIME.test(t), 'lesson ' + L.n + ': plain English, no dash or time: ' + t);
    greekBits(t).forEach(g => { if (!EL.isAllCaps(g.replace(/[^Ͱ-Ͽ]/g, '')) || g.length < 2) ok(EL.accentFaults(g).length === 0, 'lesson ' + L.n + ': accent in the card: ' + g); });
    // the card teaches with words already readable
    greekBits(t).forEach(g => ok(L.n === 8 || EL.lesson(g) <= L.n || /^[α-ωά-ώ ]$/.test(g), 'lesson ' + L.n + ': the card shows ' + g + ' (lesson ' + EL.lesson(g) + ')'));
  });
});
ok(LES.slice(0, 4).reduce((a, L) => a.concat(L.letters), []).length === 24, 'every letter is met by lesson 4');
eq(EXAM.length, 30, 'the letters test has thirty items');
['sound', 'read', 'sign'].forEach(k => eq(EXAM.filter(x => x.kind === k).length, 10, 'ten ' + k + ' items in the test'));
const ABCD = require(path.join(ROOT, 'ellinika/data/abc.js'));
EXAM.forEach(x => {
  eq(x.wrong.length, 3, 'test item ' + x.el + ': three wrong');
  ok(x.wrong.indexOf(x.answer) === -1 && new Set(x.wrong).size === 3, 'test item ' + x.el + ': one right answer');
  if (x.kind === 'sound') eq(LET.filter(l => l.ch === x.el)[0].snd, x.answer, 'test item ' + x.el + ': its sound');
  if (x.kind === 'read') eq(EL.translit(x.el), x.answer, 'test item ' + x.el + ': as said');
  if (x.kind === 'sign') ok(ABCD.words.some(w => w.el === x.el && w.en === x.answer && w.cat), 'test item ' + x.el + ': a sign word of section 3 with its meaning');
});
['ff', 'g', 'dh', 'th', 'ks'].forEach(id => ok(EXAM.some(x => x.kind === 'sound' && (id === 'ff' ? LET.filter(l => l.fam === 'ff').every(l => EXAM.some(y => y.el === l.ch)) : x.el === LET.filter(l => l.id === id)[0].ch)), 'the test asks ' + id));
['ai', 'eioi', 'glide', 'avev', 'split', 'mb', 'ng', 'caps', 'tsdz'].forEach(r => ok(EXAM.some(x => x.kind === 'read' && (r === 'caps' ? x.caps : EL.rules(x.el).indexOf(r) !== -1)), 'the test reads a word with ' + r));
ok(EXAM.some(x => x.kind === 'read' && /^[aeio]f/i.test(x.answer)) && EXAM.some(x => x.kind === 'read' && /^[aeio]v/i.test(x.answer)), 'the test reads αυ ευ both ways');
ok(EXAM.some(x => /^μπ/.test(x.el)) && EXAM.some(x => /.μπ/.test(x.el)), 'the test reads μπ at the start and in the middle');

// ---- data/abc.js ----------------------------------------------------------------------------------------
const D = ABCD;
const IDS = LET.map(l => l.id);
const signs = D.words.filter(w => w.cat);
eq(signs.length, 236, 'every sign word of section 3');
EL.know(D.words.map(w => w.el));
D.words.forEach(w => {
  ok(EL.accentFaults(w.el).length === 0, 'abc word ' + w.el + ': its accent');
  ok(!!w.en && !DASH.test(w.en), 'abc word ' + w.el + ': English');
  if (SAID[w.el]) eq(EL.translit(w.el), SAID[w.el], 'abc word ' + w.el + ' as in the research doc');
  EL.rules(w.el).forEach(r => ok(r === 'loan' || !!D.rules[r], 'abc word ' + w.el + ': its rule ' + r + ' has a card'));
});
signs.forEach(w => eq(EL.lesson(w.el), SIGN_LESSON[w.el], 'the sign ' + w.el + ' is readable after its lesson'));
let lastLesson = 0;
signs.forEach(w => { ok(EL.lesson(w.el) >= lastLesson, 'signs in lesson order at ' + w.el); lastLesson = EL.lesson(w.el); });
ok(['sign', 'food', 'place', 'thing', 'people', 'fun'].every(k => signs.some(w => w.cat === k)), 'every kind of sign word');
eq(new Set(signs.map(w => w.en)).size, signs.length, 'sign meanings are all different');
// the path: every letter once, every rule with a card and in a step
const stepL = [].concat(...D.steps.map(s => s.l || [])), stepR = [].concat(...D.steps.map(s => s.r || []));
eq(stepL.slice().sort().join(), IDS.slice().sort().join(), 'the path meets every letter once');
eq(stepR.slice().sort().join(), Object.keys(D.rules).sort().join(), 'the path meets every rule once');
eq(Object.keys(D.rules).sort().join(), ruleIds.sort().join(), 'the rules are EL.RULE_LESSON');
// a sign word is readable at the step where its letters and rules are all met
const stepOf = {};
D.steps.forEach((s, i) => { (s.l || []).forEach(id => { stepOf[id] = i; }); (s.r || []).forEach(r => { stepOf[r] = i; }); });
D.words.forEach(w => { const need = EL.letters(w.el).concat(EL.rules(w.el).filter(r => r !== 'loan')); ok(need.every(x => stepOf[x] != null), 'abc word ' + w.el + ' can be met on the path'); });
Object.keys(D.rules).forEach(r => {
  const R = D.rules[r];
  eq(R.n, EL.RULE_LESSON[r], 'rule ' + r + ': its lesson');
  ok(!!R.t && R.say.length > 0 && R.say.every(s => !DASH.test(s) && !TIME.test(s)), 'rule ' + r + ': plain English');
  R.say.forEach(s => greekBits(s).forEach(g => ok(EL.isAllCaps(g) || EL.accentFaults(g).length === 0, 'rule ' + r + ': accent in ' + g)));
  (R.ex || []).forEach(e => {
    eq(EL.translit(e[0]).toLowerCase(), e[1].toLowerCase(), 'rule ' + r + ': example ' + e[0]);
    const lw = EL.isAllCaps(e[0].replace(/[^Ͱ-Ͽ]/g, '')) ? null : e[0];
    if (lw) ok(stepOf[r] >= Math.max(...EL.letters(lw).map(id => stepOf[id]).concat(EL.rules(lw).filter(x => x !== 'loan').map(x => stepOf[x]))), 'rule ' + r + ': example ' + e[0] + ' readable at its step');
  });
});
D.twins.forEach(p => {
  ok(EL.translit(p[0].el) !== EL.translit(p[1].el) && p[0].el !== p[1].el, 'twins ' + p[0].el + ' ' + p[1].el + ' sound different');
  p.forEach(w => ok(EL.accentFaults(w.el).length === 0, 'twin ' + w.el + ': accent'));
});
D.homophones.forEach(p => eq(EL.translit(p[0].el), EL.translit(p[1].el), 'homophones ' + p[0].el + ' ' + p[1].el));
IDS.forEach(id => {
  ok(!!D.as[id] && !DASH.test(D.as[id]), 'as of ' + id);
  ok((D.look[id] || []).length > 0 && D.look[id].every(x => IDS.indexOf(x) !== -1 && x !== id), 'look-alikes of ' + id);
  ok(!!D.stroke[id] && !DASH.test(D.stroke[id]), 'stroke hint of ' + id);
  ['small', 'caps'].forEach(k => {
    const S = D[k][id];
    ok(Array.isArray(S) && S.length > 0 && S.every(s => s.length > 0 && s.every(p => p.length === 2 && p[0] >= 0 && p[0] <= 1 && p[1] >= 0 && p[1] <= 1)), k + ' strokes of ' + id);
  });
  ok((D.ex[id] || []).length >= 2, 'examples of ' + id);
  const L = LET.filter(l => l.id === id)[0];
  (D.ex[id] || []).forEach(e => {
    ok(EL.letters(e[0]).indexOf(id) !== -1, 'example ' + e[0] + ' has ' + L.ch);
    ok(EL.lesson(e[0]) <= L.lesson, 'example ' + e[0] + ' of ' + L.ch + ' readable at lesson ' + L.lesson);
    ok(EL.accentFaults(e[0]).length === 0, 'example ' + e[0] + ': accent');
  });
});
Object.keys(D.hand).forEach(id => ok(IDS.indexOf(id) !== -1 && !DASH.test(D.hand[id]), 'hand note ' + id));
D.sets.forEach(s => ok(s.length >= 2 && s.every(id => IDS.indexOf(id) !== -1), 'set ' + s));
Object.keys(D.clash).forEach(a => D.clash[a].forEach(b => ok((D.clash[b] || []).indexOf(a) !== -1, 'clash ' + a + ' ' + b + ' both ways')));
Object.keys(D.clash).forEach(a => D.clash[a].forEach(b => eq(LET.filter(l => l.id === a)[0].snd, LET.filter(l => l.id === b)[0].snd, 'clash ' + a + ' ' + b + ' sound the same')));
const keys = [].concat(...D.keyboard.rows);
ok(IDS.every(id => keys.indexOf(LET.filter(l => l.id === id)[0].ch) !== -1) && keys.indexOf('ς') !== -1 && keys.indexOf(D.keyboard.tonos) !== -1, 'the keyboard has every letter, ς and the accent key');
eq(D.keyboard.rows.map(r => r.length).join(), D.keyboard.codes.map(r => r.length).join(), 'the keyboard: a code for every key');
eq(D.keyboard.rows[0][1] + D.keyboard.codes[0][1], 'ςKeyW', 'ς is on W');
eq(D.keyboard.rows[1][9] + D.keyboard.codes[1][9], '΄Semicolon', 'the accent key is right of L');
D.syll.forEach(s => ok(EL.syllables(s.t) === 1 && EL.lesson(s.t) <= 5, 'syllable ' + s.t));

// ---- the speak packs --------------------------------------------------------------------------------------
const SP = require(path.join(ROOT, 'ellinika/data/speak.js'));
const SPJ = JSON.parse(fs.readFileSync(path.join(ROOT, 'tools/el/src/speak.json'), 'utf8'));
const PH = {};
fs.readFileSync(path.join(ROOT, 'tools/el/src/phrases-speak.txt'), 'utf8').split('\n').forEach(l => {
  if (!l.trim() || l[0] === '#') return;
  const f = l.split('|').map(s => s.trim());
  ok(f.length >= 5 && f.length <= 7, 'phrase line has its fields: ' + l);
  ok(!PH[f[0]], 'phrase id once: ' + f[0]);
  PH[f[0]] = { band: f[1], theme: f[2], en: f[3], el: f[4], note: f[5] || '', also: (f[6] || '').split(';').map(s => s.trim()).filter(Boolean) };
});
eq(SP.length, 10, 'ten speak packs');
eq(JSON.stringify(SP.map(k => ({ n: k.n, en: k.en, el: k.el, ids: k.ids, cast: k.cast, dialogue: k.dialogue.map(d => [d.who, d.id]) }))), JSON.stringify(SPJ.packs), 'speak.js is speak.json');
SP.forEach((k, i) => {
  eq(k.n, i + 1, 'pack number');
  ok(k.ids.length >= 7 && k.ids.length <= 8, 'pack ' + k.n + ': 7 or 8 phrases');
  ok(k.dialogue.length >= 4 && k.dialogue.length <= 6, 'pack ' + k.n + ': a dialogue of 4 to 6 lines');
  ok(!!k.en && !DASH.test(k.en) && EL.accentFaults(k.el).length === 0, 'pack ' + k.n + ': titles');
  k.dialogue.forEach(d => ok(!!k.cast[d.who], 'pack ' + k.n + ': the speaker ' + d.who + ' is named'));
  k.ids.concat(k.dialogue.map(d => d.id)).forEach(id => ok(!!PH[id], 'pack ' + k.n + ': ' + id + ' is a phrase'));
});
ok(SP.reduce((n, k) => n + k.ids.length, 0) === 73, 'seventy-three pack phrases');
Object.keys(PH).forEach(id => {
  const p = PH[id];
  eq(p.band, 'A1', id + ': band');
  ok(EL.accentFaults(p.el).length === 0, id + ': accent in ' + p.el + ' ' + JSON.stringify(EL.accentFaults(p.el)));
  p.also.forEach(a => ok(EL.accentFaults(a).length === 0, id + ': accent in ' + a));
  ok(!DASH.test(p.en + ' ' + p.note), id + ': plain English');
  ok(SP.some(k => k.ids.indexOf(id) !== -1 || k.dialogue.some(d => d.id === id)), id + ': used by a pack');
  if (SAID[p.el]) eq(EL.translit(p.el), SAID[p.el], id + ': as said in the research doc');
});
ok(Object.keys(PH).filter(id => SAID[PH[id].el]).length >= 80, 'the phrases are checked against the research doc: ' + Object.keys(PH).filter(id => SAID[PH[id].el]).length);

// ---- the font -----------------------------------------------------------------------------------------------
const font = path.join(ROOT, 'ellinika/fonts/hand.woff2');
ok(fs.existsSync(font) && fs.readFileSync(font).slice(0, 4).toString() === 'wOF2' && fs.statSync(font).size < 20000, 'the handwriting font is a small woff2');
ok(/SIL Open Font License/.test(fs.readFileSync(path.join(ROOT, 'ellinika/fonts/LICENSE.txt'), 'utf8')), 'the font licence');

// ---- the letter games: el-abc.js on shared/abc.js, played at every step of the path ------------------------
(function games() {
  const store = {};
  const ctx = { console, Date, Math, JSON, setTimeout, clearTimeout, navigator: { onLine: true },
    localStorage: { getItem: k => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); }, removeItem: k => { delete store[k]; } },
    document: { createElement: () => ({ appendChild() {}, setAttribute() {}, classList: { add() {} } }), createTextNode: () => ({}), addEventListener() {} } };
  ctx.window = ctx;
  ctx.UI = { gr: () => ({}), rich: p => p };
  ctx.course = { passed: {}, exam: false };
  ctx.ELGrammata = { lessonDone: n => !!ctx.course.passed[n], unlocked: () => ctx.course.exam, openAll: () => { ctx.course.exam = true; } };
  vm.createContext(ctx);
  ['ellinika/js/el-text.js', 'ellinika/data/letters.js', 'ellinika/data/abc.js', 'shared/abc.js', 'ellinika/js/el-abc.js'].forEach(f => {
    vm.runInContext(fs.readFileSync(path.join(ROOT, f), 'utf8'), ctx, { filename: f });
    if (/el-text/.test(f)) { ctx.EL.has = t => !/\s/.test(t); ctx.EL.play = () => true; }
  });
  const api = ctx.ELAbc, T = ctx.EL, cfg = api.cfg;
  ok(!!api && api.letters.length === 24, 'games: the letters');
  eq(cfg.alphabet.join(), 'a,v,g,dh,e,z,ii,th,i,k,l,m,n,ks,o,p,r,s,t,y,f,kh,ps,oo', 'games: alphabet order');
  const W = api.words();
  ok(W.length >= 260 && W.filter(w => w.sign).length === 236, 'games: ' + W.length + ' words');
  // keys: what is typed and what it stands for
  const E = api.el;
  eq(E.keyChar({ key: 'ά', code: '' }), '΄α', 'keys: ά typed on a phone is the accent key and α');
  eq(E.keyChar({ key: 'ς', code: '' }), 'ς', 'keys: ς');
  eq(E.keyChar({ key: 'Σ', code: '' }), 'σ', 'keys: Σ');
  eq(E.keyChar({ key: 'a', code: 'KeyA' }), 'α', 'keys: an English keyboard, A is α');
  eq(E.keyChar({ key: 'a', code: '' }), null, 'keys: Latin typed in the box is not Greek');
  eq(E.keyChar({ key: ';', code: 'Semicolon' }), '΄', 'keys: the ; key is the accent key');
  eq(E.keyChar({ key: 'Dead', code: 'Semicolon' }) + E.keyChar({ key: 'έ', code: 'KeyE' }), '΄ε', 'keys: a Greek keyboard, dead key then έ');
  eq(E.keyChar({ key: ';', code: 'KeyQ' }), ';', 'keys: Q is the question mark');
  ok(E.sameKey('ς', 'σ') && E.sameKey('ά', 'α') && !E.sameKey('΄', 'α') && E.sameKey('΄', '΄') && !E.sameKey('η', 'ι'), 'keys: sameKey');
  eq(E.keyOf('σ') + E.keyOf('ς') + E.keyOf('ά'), 'σςα', 'keys: keyOf');
  eq(E.keyUnits('καλημέρα').map(u => u.t).join(''), 'καλημ΄έρα', 'keys: the accent key before its vowel');
  eq(E.units('Αθήνα').map(u => u.t).join(','), 'α,θ,ή,ν,α', 'tiles: one a letter, with its accent');
  eq(E.idsOf('μίνι μάρκετ').join(), 'm,i,n,i,m,a,r,k,e,t', 'idsOf skips the space');
  eq(E.merged('τσάι'), 'tsé', 'merged reading of τσάι');
  eq(E.merged('κοροϊδεύω'), 'koridhévo', 'merged reading of κοροϊδεύω');
  ok(E.moved(W.filter(w => w.b === 'καλημέρα')[0]).indexOf('καλήμερα') !== -1, 'moved accents');
  ok(E.misread(W.filter(w => w.b === 'νερό')[0]).indexOf('veró') !== -1, 'misread: ν read as v');
  // a learner walks the path: at each step every game deals only what has been met
  const rng = (s => () => { s = (s * 16807) % 2147483647; return s / 2147483647; })(7);
  const STEPS = api.steps, games = cfg.games.map(g => g.key);
  let asked = 0;
  const kinds = {};
  for (let st = 0; st < STEPS.length; st++) {
    const S = STEPS[st];
    api.introduce(S.l || [], S.r || [], st);
    (S.l || []).forEach(id => api.credit([id], 'sounds'));
    games.concat(['learn']).forEach(g => {
      const c = api.makeCtx({ rng, game: g, fresh: g === 'learn' ? (S.l || []) : [], rules: g === 'learn' ? (S.r || []) : [] });
      const used = {};
      for (let q = 0; q < 12; q++) {
        let it;
        try { it = api.deal(c, g, used); } catch (e) { ok(false, 'games: step ' + st + ' ' + g + ' throws ' + e.stack); break; }
        if (!it) break;
        asked++;
        const w = 'games step ' + st + ' ' + g + '/' + it.gameKey + ' ' + it.kind + ' ' + it.key;
        kinds[it.gameKey + ':' + (it.rule || it.kind)] = 1; kinds[it.game + ':' + (it.rule || it.kind)] = 1;
        const text = [it.ask, it.note, it.show && it.show.sub, it.show && it.show.t].filter(Boolean).join(' ');
        ok(!DASH.test(text) && !/undefined|null|NaN/.test(text), w + ': text ' + text);
        (it.ids || []).forEach(id => ok(api.isMet(id), w + ': asks the unmet letter ' + id));
        (it.rules || []).concat(it.rule ? [it.rule] : []).forEach(r => ok(api.ruleMet(r), w + ': uses the rule ' + r + ' before its card'));
        const shown = [it.show && it.show.t, it.W && it.W.w].concat((it.options || []).map(o => o.t), (it.tiles || []), (Array.isArray(it.target) ? it.target : []).map(u => u.t), (it.cells || []).map(c2 => c2.t), (it.cards || []).map(c2 => c2.c.t)).filter(Boolean).join(' ');
        (shown.match(/[α-ωά-ώϊϋΐΰΑ-ΩΆ-Ώ]/g) || []).forEach(ch => { const id = T.idOf(ch); ok(!!id && api.isMet(id), w + ': shows the unmet letter ' + ch + ' in ' + shown); });
        if (it.W) {
          ok(!!it.W.en && it.W.tr === T.translit(it.W.w), w + ': word ' + it.W.w);
          if (it.gameKey === 'spell') ok(!it.W.hand, w + ': spells a word no rule says');
        }
        if (it.kind === 'choose') {
          const vs = it.options.map(o => o.v);
          ok(vs.length >= 2 && new Set(vs).size === vs.length && vs.filter(v => v === it.answer).length === 1, w + ': options ' + vs + ' answer ' + it.answer);
          ok(new Set(it.options.map(o => o.t + '|' + (o.sub || ''))).size === vs.length, w + ': options look different');
        } else if (it.kind === 'keys') {
          it.target.forEach(u => ok(keys.indexOf(cfg.keyOf(u.t)) !== -1, w + ': a key for ' + u.t));
          if (it.W) eq(it.target.map(u => u.t).join('').replace(/΄/g, ''), it.W.b, w + ': the keys type the word');
        } else if (it.kind === 'tiles' && it.W && !it.order) eq(it.target.map(u => u.t).join(''), it.W.b.replace(/[ ']/g, ''), w + ': tiles make the word');
        else if (it.kind === 'write') ok(!!it.face && !!it.face.ch && (cfg.strokes(it.L, it.face) || []).length > 0, w + ': strokes to draw');
        it.ids.forEach(id => api.credit([id], it.game));
      }
    });
  }
  ok(asked > 1500, 'games: ' + asked + ' questions dealt along the path');
  ['tonos', 'double', 'isound', 'khsoft', 'final', 'gsoft', 'th2', 'sz', 'osound', 'ai', 'eioi', 'ou', 'glide', 'avev', 'split', 'mb', 'ng', 'tsdz', 'caps', 'punct', 'enclitic'].forEach(r =>
    ok(kinds['spellings:' + r], 'games: sounds and spellings asks about ' + r));
  games.forEach(g => ok(Object.keys(kinds).some(k => k.indexOf(g + ':') === 0), 'games: ' + g + ' dealt questions'));
  cfg.games.forEach(g => { ok(!!g.en && EL.accentFaults(g.native).length === 0 && !DASH.test(g.line), 'games: card of ' + g.key); });
  ok(EL.accentFaults(cfg.name.native + ' ' + cfg.tabs.play + ' ' + cfg.tabs.chart + ' ' + cfg.mix.native).length === 0, 'games: names keep their accents');
  eq(cfg.signFace({ w: 'ταξί', cat: 'sign' }), 'ΤΑΞΙ', 'games: signs in capitals once capitals are taught');
})();

console.log(pass + ' passed, ' + fail + ' failed');
process.exit(fail ? 1 : 0);
