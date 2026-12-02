/* Panel round 2 (learner-ar): plain Latin is right wherever Latin counts: no macrons, dots or apostrophes, with or without the
 * last vowels, al- before a sun letter, ou oo o for u, ai for ay. Other words, persons and genders are not. Dialect cells and
 * every line of units 1 to 4 have their sound. */
const fs = require('fs'), path = require('path');
const GOOD = `أَمَامَ الْمَدْرَسَةِ|amam al-madrasa, amam l-madrasa, amama al madrasa, amam almadrasah
خَلْفَ الْبَيْتِ|khalf al-bayt, khalfa l-bayt, khalf al bait, 5alf albayt, khalfa l-bayti
بَيْنَ الْبَابِ وَالطَّاوِلَةِ|bayn al-bab wa al-tawila, bayna l-babi wa t-tawila, bain al bab wa at-tawilah
أَنَا مِنَ الْمَدِينَةِ|ana min al-madina, ana mina l-madina, ana min el madina
صَبَاحُ الْخَيْرِ يَا سَامِي.|sabah al-khayr ya sami, sabah al khair ya Sami, sabahu l-khayri ya sami, saba7 al-5ayr ya sami
مَسَاءُ النُّورِ. أَنَا نُورَا.|masa an-nur, ana Nora; masa al-nour ana Nora; masa'u n-nur ana nura; masaa an nour. ana Noura
كَيْفَ حَالُكَ؟|kayfa haluka, kaif haluk, kayfa halok
نُور|nur, nour, noor, nor
زَيْت|zayt, zait, zeit
شُكْرًا|shukran, shokran, shoukran, shukra
عَفْوًا|afwan, 'afwan, 3afwan
تَشَرَّفْنَا|tasharrafna, tasharafna
الشَّمْسُ|ash-shams, al-shams, ash-shamsu, alshams, esh-shams
السَّطْحُ|as-sath, al-sath
الطَّاوِلَةُ|at-tawila, al-tawila, al-taawila, at-tawilah, al-tawilatu
بِخَيْرٍ|bi-khayr, bikhair, bi kheir, bi-khayrin
نَعَمْ|naam, na3am, na'am
هٰذَا مِفْتَاحٌ|hadha miftah, hatha miftah, hadha miftahun, haadha miftaah
مِنْ فَضْلِكِ|min fadliki, min fadlik
جَدِيدَةٌ|jadida, jadeeda, jadidah, jadidatun
أَيْنَ|ayn, ayna, ain
تَحْتَ|taht, tahta, ta7t
خَلْفَ|khalf, khalfa
كُرْسِيٌّ|kursi, kursiyy, koursi, kursiyyun
هُوَ جَارٌ جَدِيدٌ|huwa jar jadid, howa jar jadeed, huwa jarun jadid
هِيَ مُهَنْدِسَةٌ|hiya muhandisa, heya mohandisa, hiya muhandisah
أَنَا مِنْ بِرِيطَانِيَا|ana min Britain, ana min biritaniya, ana min Britanya
مِنْ لِيدْز|min Leeds, min lidz
دِينَا وَهُدَى وَسَلْمَى فِي عَمَّانَ|Dina wa Huda wa Salma fi Amman; dina wa hoda wa salma fi 3amman
عِنْدِي طِفْلَانِ|indi tiflan, 3indi tiflani, 'indi tiflaan
لَيْسَ هُنَاكَ سَرِيرٌ فِي الْغُرْفَةِ|lays hunak sarir fi al-ghurfa, laysa hunaka sarirun fi l-ghurfa, laysa hunak sareer fil ghurfa
أُرِيدُ الْقَهْوَةَ الْبَارِدَةَ|uridu al-qahwa al-barida, urid al-qahwa al-barida, uridu l-qahwata l-barida
أُرِيدُ الْقَهْوَةَ|uridu al-qahwa, uridu l-qahwata
خَمْسَةَ عَشَرَ دِينَارًا|khamsa ashara dinaran, khamsata ashara dinaran
دَفَعَ خَمْسَةَ دَنَانِيرَ|dafaa khamsa dananir
رَكِبْنَا الْحَافِلَةَ إِلَى السَّلْطِ أَمْسِ|rakibna l-hafila ila s-Salti amsi
مَا اسْمُكَ؟|ma ismuka, ma smuka, ma ismuk
مَا اسْمُكِ؟|ma ismuki, ma smuki
يَعْرِفُ الْجِيرَانُ اسْمَهُ|yarifu l-jiranu ismahu
ثُمَّ انْتَقَلَ|thumma intaqala, thumma ntaqala
اُكْتُبِي اسْمَكِ|uktubi ismaki
هٰذَا الَّذِي|hadha alladhi
عِنْدِي سَيَّارَةٌ|indi sayyara, indi sayyaratun
سَيَّارَةُ أَحْمَدَ|sayyarat ahmad, sayyaratu ahmad
غُرْفَةُ|ghurfat
يَوْمُ الْجُمُعَةِ|yom al-jum3a, yawm al-jumua
يَوْم|yom
بَيْت|bet
رَأْس|raas, ras
لَوْ سَمَحْتَ|law samaht, law samahta
لَوْ سَمَحْتِ|law samaht, law samahti`;
const BAD = `أَنْتَ|anti, ana, anta anti
أَنْتِ|anta, ant
هُوَ|hiya, hu
هِيَ|huwa
جَدِيدَةٌ|jadid, jadidun
جَدِيدٌ|jadida
مِنْ فَضْلِكِ|min fadlika, fadlik, min
كَيْفَ حَالُكَ؟|kayfa haluki, kayfa halukum, kayfa
الْبَيْتُ|bayt, baytun, al-bab
بَيْتٌ|al-bayt, bint
هٰذَا|hadhihi, hada
هٰذِهِ|hadha
كِتَابِي|kitab, kitabuka, kitabi kitabi
كِتَابُكَ|kitabuki, kitabi, kitabuhu
كَتَبْتُ|katabta, katabti, katabat
كَتَبْتِ|katabta, katabtu
يَكْتُبُ|taktub, aktubu, naktub
أَكْتُبُ|yaktubu, uktub
تَحْتَ|bayt, fawq
قَلْب|kalb
حَمَّام|hamal
خَلْفَ الْبَيْتِ|khalf bayt, al-bayt khalf, khalf al-bab
لَيْسَ|laysat, laysu
فِي|fa, ala
مَا اسْمُكَ؟|ma ismuki, ma smuki
مَا اسْمُكِ؟|ma ismuka
اُكْتُبِي اسْمَكِ|uktubi ismuka
عِنْدِي سَيَّارَةٌ|indi sayyarat
طَاوِلَةٌ|tawilat
مُهَنْدِسَةٌ|muhandisat
الْمَدْرَسَةُ|al-madrasat
لَوْ سَمَحْتَ|law samahti
لَوْ سَمَحْتِ|law samahta
بِنْت|bayt`;
module.exports = ({ AR, eq, ROOT }) => {
  const R = ROOT || path.resolve(__dirname, '../../..'), M = require(R + '/tools/desk/lite-run.js').make('ar'), G = M.lang.grade;
  const split = s => s.split(s.includes(';') ? ';' : ',').map(z => z.trim()).filter(Boolean);
  let n = 0; const bad = [];
  GOOD.split('\n').forEach(l => { const [x, g] = l.split('|'); split(g).forEach(z => { n++; const r = G(z, { x, tr: AR.sentence(x) }); if (!r.ok) bad.push(z + ' refused for ' + x + ': ' + r.note); if (r.ok && r.near && !r.note.includes(':')) bad.push(z + ': the full spelling is not shown'); }); });
  BAD.split('\n').forEach(l => { const [x, g] = l.split('|'); split(g).forEach(z => { n++; const r = G(z, { x, tr: AR.sentence(x) }); if (r.ok) bad.push(z + ' taken for ' + x); else if (!r.note || /letters\. The letters/.test(r.note)) bad.push(z + ' has no reason'); }); });
  /* every typed line of the course, as people type it */
  const pl = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[ʿʾ]/g, '');
  const WAY = [pl, s => pl(s).toLowerCase().replace(/-/g, ' '), s => pl(s).replace(/(^| |-)(?:[ai]?)(sh|th|dh|[tdrzsnl])-(?=\2)/gi, '$1al-').replace(/ l-/g, ' al-'), s => pl(s.replace(/ū/g, 'ou')), s => pl(s).replace(/ay(?![aiuy])/g, 'ai'), s => pl(s.replace(/ī/g, 'ee').replace(/ā/g, 'aa'))];
  M.chapters.forEach(c => { const add = it => { if (!it.x || !it.tr) return; WAY.forEach(w => { n++; const g = w([].concat(it.tr)[0]); if (!G(g, it).ok) bad.push(c.id + ': ' + g + ' refused for ' + it.x); }); };
    c.lessons.forEach(L => L.sets.forEach(s => { if (s.kind === 'type') s.items.forEach(add); })); (c.translate || []).concat(c.dictation || []).forEach(t => t.lines.forEach(add)); });
  eq(bad.slice(0, 8).join('; '), '', 'plain Latin in Arabic, ' + n + ' answers'); eq(n > 1000, true, 'enough Latin answers tried');
  /* sounds of units 1 to 4, and of every dialect cell */
  const S = {}; new Function('window', fs.readFileSync(R + '/desk/ar/sounds.js', 'utf8'))(S); M.W.AR_DESK_SOUNDS = S.AR_DESK_SOUNDS; const none = [];
  require(R + '/tools/ar/desk-sounds.js').cells().forEach(([d, x]) => { if (!S.AR_DESK_SOUNDS[AR.normalize(x)]) none.push('dialect ' + x + ' (node tools/ar/desk-sounds.js)'); });
  M.chapters.slice(0, 4).forEach(c => {
    const say = x => { if (/[ؠ-ي]{2}/.test(x) && !M.lang.sound(x)) none.push(c.id + ' ' + x); };
    c.lessons.forEach(L => { (L.words || []).forEach(w => w.x.split(' / ').forEach(say)); });
    (c.story || []).concat(c.texts || [], c.hear || []).forEach(t => { t.paras.forEach(p => p.forEach(z => { if (!z.tr) none.push(c.id + ' no tr ' + z.x); })); (t.gloss || []).forEach(g => say(g.x)); });
    (c.talk || []).forEach(t => (t.prompts || []).forEach(p => (p.hints || []).forEach(h => say(String(h).replace(/[.…]/g, '')))));
    (c.scenes || []).forEach(s => s.turns.forEach(t => { if (!t.tr) none.push(c.id + ' no tr ' + t.npc); t.accept.filter(a => /[ؠ-ي]/.test(a)).forEach(say); })); (c.writing || []).forEach(w => say(w.model));
  });
  eq(none.slice(0, 8).join('; '), '', 'every Arabic line of units 1 to 4 and every dialect cell has its sound');
};
