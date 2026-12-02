/* Ṭalāqa: the Arabic script rules. Vowel marks (ḥarakāt), fading, the
 * answer checker, letter shapes and a learner transliteration.
 * Works in the browser (window.AR) and in node (module.exports). ES5. */
(function (root) {
  'use strict';

  var FATHA = 'َ', DAMMA = 'ُ', KASRA = 'ِ', SUKUN = 'ْ', SHADDA = 'ّ';
  var TAN_F = 'ً', TAN_D = 'ٌ', TAN_K = 'ٍ', DAGGER = 'ٰ', TATWEEL = 'ـ';
  var MARKS = /[ً-ٰٟ]/;          // every combining mark
  var MARKS_G = /[ً-ٰٟ]/g;
  var NONJOIN = 'اأإآٱدذرزوؤةء';                 // letters that never join to the next one
  var SUN = 'تثدذرزسشصضطظلن';

  function nfc(s) { return s.normalize ? s.normalize('NFKC') : s; }

  /* The text a learner might type or paste, made comparable: presentation
   * forms and the lam-alif ligature undone, Persian look-alikes mapped,
   * direction marks and punctuation dropped, spaces collapsed. Marks kept. */
  function normalize(s) {
    s = nfc(String(s || ''));
    s = s.replace(/ک/g, 'ك').replace(/[یے]/g, 'ي').replace(/ە/g, 'ه')
         .replace(/[​-‏‪-‮⁦-⁩﻿]/g, '')
         .replace(new RegExp(TATWEEL, 'g'), '')
         .replace(/[؟،؛«»"“”.!?,:;()\[\]\-–—…]/g, ' ')
         .replace(/\s+/g, ' ').trim();
    return s;
  }

  /* No vowel marks at all: how Arabic is written day to day. */
  function strip(s) { return normalize(s).replace(MARKS_G, ''); }

  /* Spelling slips that make a near miss, not a wrong answer: hamza seat,
   * tāʾ marbūṭa written as hāʾ, alif maqṣūra written as yāʾ. */
  function loose(s) {
    return strip(s).replace(/[أإآٱ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي')
      .replace(/ؤ/g, 'و').replace(/ئ/g, 'ي').replace(/ء/g, '');
  }

  function hasMarks(s) { return MARKS.test(String(s || '')); }

  /* How much of the vowelling to show.
   *   'full'  every mark, as stored
   *   'help'  only shadda (the doubling the eye cannot guess); an authored
   *           helping form wins when the word data has one (passives, look-alikes)
   *   'bare'  none, as in a newspaper */
  function fade(s, level, helpForm) {
    if (level === 'full') return String(s || '');
    if (level === 'help') {
      if (helpForm) return helpForm;
      return String(s || '').replace(/[ً-ِْ-ٰٟ]/g, '');
    }
    return String(s || '').replace(MARKS_G, '');
  }

  /* Typed answer against the accepted forms. Vowel marks never count: the
   * learner may type them or not. Returns 'good', 'near' or 'wrong'. */
  function check(input, accepted) {
    var a = [].concat(accepted || []).filter(Boolean);
    var t = strip(input);
    if (!t) return 'wrong';
    var i;
    for (i = 0; i < a.length; i++) if (strip(a[i]) === t) return 'good';
    var tl = loose(input);
    for (i = 0; i < a.length; i++) if (loose(a[i]) === tl) return 'near';
    return 'wrong';
  }

  /* What kind of slip a near miss was, for the note under the answer. */
  function slip(input, answer) {
    var t = strip(input), a = strip(answer);
    if (/[أإآ]/.test(a) && !/[أإآ]/.test(t)) return 'hamza';
    if (/ة/.test(a) && !/ة/.test(t)) return 'marbuta';
    if (/ى/.test(a) && !/ى/.test(t)) return 'maqsura';
    return 'spelling';
  }

  /* ---- letter shapes --------------------------------------------------------
   * The four positions, drawn with the joining stroke (tatweel) the way a
   * learner's book shows them. A non-joining letter has the same initial and
   * isolated shape, and the same medial and final shape. */
  function joins(ch) { return NONJOIN.indexOf(ch) === -1; }
  function forms(ch) {
    var T = TATWEEL;
    if (!joins(ch)) return { alone: ch, initial: ch, medial: T + ch, final: T + ch };
    return { alone: ch, initial: ch + T, medial: T + ch + T, final: T + ch };
  }

  /* ---- transliteration -------------------------------------------------------
   * The sound of fully vowelled Standard Arabic, in the desk's spelling:
   *   translit(s)   a word or a few words, every ending as written (yaktubu)
   *   sentence(s)   a line as it is said: wa apart, bi- li- sa- joined, l- after
   *                 a vowel, and before a pause no short ending (qahwa, min faḍlika)
   * Word-initial hamza is not written (anā, not ʾanā). The article shows as al-
   * or, before a sun letter, as the doubled letter (ash-shams). A dialect line
   * cannot be computed (its vowels are not all written): the phrases carry
   * theirs by hand in tools/ar/src/speak.json. */
  var CONS = {
    'ء': 'ʾ', 'أ': 'ʾ', 'إ': 'ʾ', 'ؤ': 'ʾ', 'ئ': 'ʾ', 'ب': 'b', 'ت': 't', 'ث': 'th', 'ج': 'j',
    'ح': 'ḥ', 'خ': 'kh', 'د': 'd', 'ذ': 'dh', 'ر': 'r', 'ز': 'z', 'س': 's', 'ش': 'sh', 'ص': 'ṣ',
    'ض': 'ḍ', 'ط': 'ṭ', 'ظ': 'ẓ', 'ع': 'ʿ', 'غ': 'gh', 'ف': 'f', 'ق': 'q', 'ك': 'k', 'ل': 'l',
    'م': 'm', 'ن': 'n', 'ه': 'h', 'و': 'w', 'ي': 'y', 'ة': 't', 'پ': 'p', 'چ': 'ch', 'ڤ': 'v', 'گ': 'g'
  };
  var VOW = {}; VOW[FATHA] = 'a'; VOW[KASRA] = 'i'; VOW[DAMMA] = 'u';
  VOW[TAN_F] = 'an'; VOW[TAN_K] = 'in'; VOW[TAN_D] = 'un'; VOW[DAGGER] = 'ā';

  function letters(w) {
    var L = [], i, c;
    w = nfc(w);
    for (i = 0; i < w.length; i++) {
      c = w.charAt(i);
      if (MARKS.test(c)) { if (L.length) L[L.length - 1].m += c; }
      else if (c !== TATWEEL) L.push({ c: c, m: '' });
    }
    return L;
  }
  function has(x, mark) { return !!x && x.m.indexOf(mark) !== -1; }
  function bareOf(L) { return L.map(function (x) { return x.c; }).join(''); }
  function vowelOf(x) { var v = '', j; for (j = 0; j < x.m.length; j++) if (VOW[x.m.charAt(j)]) v = VOW[x.m.charAt(j)]; return v; }
  /* words whose first letter only looks like a joined particle */
  var OWN_W = new RegExp('^و َ(قَف|قَع|قُود|قُوف|قِح|جَد(?!ِيد|َّ|ّ)|جَب(?!َل|ِ)|جَع(?!َل)|حِيد|دَاع|دَع|رَاء|رَق(?!ْم)|زِير|زَن|سَط|سَائِل|سِيل|سِخ|صَف(?!ْر|َّ|ّ|َح|ِّ)|صَل(?!َا.|َّ|ّ)|صِي|ضَع|طَن|ظِيف|ظَائِف|عَد(?!َد|ّ|َّ)|عَر(?!َب|ِ|َف|َض)|فَاة|فَى|فَد|كَالَة|كِيل|لَد(?!َى|َيْه|َيَّ|َيْك|َيْنَا)|لِي[ّ]|ثِيق|ثَائِق|ثِق(?!َة)|بَاء|رِث|ا$)'.replace(' ', ''));
  var OWN_B = /^(بنت|بنات|بن$|بطاق|بطال|بسم$|بطيخ|بطّيخ|بداي|بدء|بدون|بريطان|بريد|بيئ|بئر|بضع|بضاع|بيتز|بيانو|بلوز|بيجام|بلاد|بناء|بنى|بناي|بيع|بيض|بيت|بير|برك|بركة|بكين|بنص|بنط|بترول|بنزين|بغال|بحار|بقال|بشر|بطون|بطر|بعثة|بكر$|بنيت|بنك|برم|برن|بستان|بسكوي|بلي|بذر|بذل|بل$|بم$|بلاست|بريء)/;
  var OWN_L = /^(لسان|لص$|لصوص|لحي|لحى|لحاف|ليبي|لتر|لقاح|لقاء|لباس|لماذا|لم$|لمن$|لي$|لين|لكي|لأن|لأج|لئل|لجان|لعب$|ليست|ليرة|ليمون|ليب|لثة|لحم|ليل)/;
  var OWN_S = /^سَ(أَلْ(تُ|تَ|تِ|تُمْ?|تُمَا|تُنَّ|نَا?|نَاهُ?|تُهُ|تُهَا|تُهُمْ|تُكَ|تُكِ|تَنِي)|أَل(َ|َتْ|َتِ|َتَا|َا|ُوا|َنِي|َهُ|َهَا|َكَ|َتْنِي|َتْهُ)|نَة.*|نَتَا.*|نَتَي.*|نَتَ(هُ|كَ|نَا|هَا)|نَت[ُِ].*|نَو[َِ].*|يَلَان.*)$/;

  /* One word into its parts: wa or fa, then sa / bi / li / ka, then the article. */
  function parts(w) {
    var L = letters(w), P = { wa: '', pre: '', art: false, L: L }, b = bareOf(L).replace(/[أإآ]/g, 'ا');
    var alef = function (x) { return x && (x.c === 'ا' || x.c === 'ٱ') && !has(x, KASRA) && !has(x, DAMMA); };
    var isArt = function (k) { return !isAllah(k) && L.length > k + 2 && alef(L[k]) && L[k + 1].c === 'ل' && !has(L[k + 1], SHADDA) && (!vowelOf(L[k + 1]) || L[k + 2].c === 'ا' && has(L[k + 1], KASRA)); };
    var isAllah = function (k) { return /^(ا?لل?ه)(م)?$/.test(b.slice(k)) && /^(اللهم?|لله)$/.test(b.slice(k)) && L.slice(k).some(function (x) { return has(x, SHADDA) || has(x, DAGGER); }); };
    var k = 0, x = L[0], n = L[1];
    var strong = function (at) { return isArt(at) || (L[at] && (L[at].c === 'ا' || L[at].c === 'ٱ') && L.length > at + 2 && (has(L[at], KASRA) || has(L[at], DAMMA) || !L[at].m && has(L[at + 1], SUKUN))); };
    // wa, fa
    if (L.length > 2 && x.c === 'و' && has(x, FATHA) && !has(x, SHADDA) && (isArt(1) || isAllah(1) || strong(1) || !has(n, SUKUN) && !has(n, SHADDA) && n.c !== 'ا' && (!OWN_W.test(nfc(w)) || has(L[2], SHADDA) && L[2].c !== 'ي'))) { P.wa = 'wa'; k = 1; }
    else if (L.length > 2 && x.c === 'ف' && has(x, FATHA) && (isArt(1) || isAllah(1) || /^فَ(أَنَا|أَنْت|هُوَ|هِيَ|نَحْنُ|هُمْ|ه[ٰ]ذ|إِنَّ|إِذَا|لَا$|مَا$|لَمْ$|لَنْ$|قَدْ$|كَيْفَ|فِي|لَيْسَ|سَأَ|سَيَ|سَوْفَ)/.test(nfc(w)) || /^ف(ل[اينت]|س[اينت])/.test(b) && L.length > 4 && /^ل/.test(b.slice(1)) && has(L[1], SUKUN))) { P.wa = 'fa'; k = 1; }
    x = L[k]; n = L[k + 1];
    var rest = b.slice(k), vrest = nfc(w).slice(nfc(w).indexOf(rest.charAt(0)));
    if (!isAllah(k) && L.length - k > 1) {
      if (x.c === 'ل' && has(x, KASRA) && n.c === 'ل' && (!vowelOf(n) || has(n, KASRA) && L[k + 2] && L[k + 2].c === 'ا') && L.length - k > 2 && !has(n, SHADDA)) { P.pre = 'li-'; P.art = true; k += 2; }
      else if ((x.c === 'ب' || x.c === 'ك' || x.c === 'ل') && (has(x, KASRA) || x.c === 'ك' && has(x, FATHA)) && !has(x, SHADDA)) {
        var own = x.c === 'ب' ? OWN_B : x.c === 'ل' ? OWN_L : null;
        if (/^بِ(نَا|كُمْ|هِمْ|هَا|هِمَا|هِنَّ)$/.test(vrest)) { /* binā, bihim */ }
        else if (isArt(k + 1) || isAllah(k + 1) || (x.c !== 'ك' && L.length - k > 2 && !has(n, SHADDA) && !has(n, SUKUN) && (x.c !== 'ب' ? !own.test(rest) || rest === 'ليوم' : !own.test(rest) || /^بدون/.test(rest) && false) && !(n.c === 'ي' && !n.m) && !(n.c === 'ا' && L[k + 1].m === '' && x.c === 'ك'))) {
          P.pre = x.c === 'ب' ? 'bi-' : x.c === 'ل' ? 'li-' : 'ka-'; k += 1;
        }
      } else if (x.c === 'س' && has(x, FATHA) && L.length - k > 3 && 'أيتنآ'.indexOf(n.c) !== -1 && !has(n, SHADDA) && !has(n, SUKUN) && !OWN_S.test(vrest)) { P.pre = 'sa-'; k += 1; }
    }
    if (!P.art && isArt(k)) { P.art = true; k += 2; }
    P.L = L.slice(k).map(function (y) { return { c: y.c, m: y.m }; });
    P.allah = !P.art && isAllah(k);
    return P;
  }

  /* The letters of one word (no particle, no article) as sounds. */
  function body(L, after) {
    var out = '', i, k, x, ch, m, vow, dbl, prev, next, atStart, b = bareOf(L).replace(/[أإآ]/g, 'ا');
    if (b === 'ال') return 'al';
    if (b === 'بسم' && vowelOf(L[0]) === 'i') return 'bismi';
    if (/^اول(ا)?ئك$/.test(b)) return 'ulāʾik' + (vowelOf(L[L.length - 1]) || '');
    for (i = 0; i < L.length; i++) {
      x = L[i]; ch = x.c; m = x.m; prev = L[i - 1]; next = L[i + 1];
      vow = vowelOf(x); dbl = has(x, SHADDA); atStart = out === '';
      if (m.indexOf(DAGGER) !== -1 && 'اىٱ'.indexOf(ch) === -1) vow = 'ā';
      if (ch === 'ا' || ch === 'ٱ') {
        if (atStart && i === 0) { out += L.length === 1 && !vow ? 'ā' : (vow || (has(x, SUKUN) ? '' : 'i')); continue; }          // a joining alif: ism, ibn
        if (vow && vow !== 'an' && vow !== 'ā' && vow !== 'a') { out += vow; continue; }
        if (has(prev, KASRA) && next && next.c === 'ئ') continue;                       // مِائَة is miʾa
        if (i === L.length - 1 && prev && prev.c === 'و' && !vowelOf(prev) && L.length > 2 && prev.m.indexOf(SHADDA) === -1) continue;   // katabū, taʿālaw
        if (/an$/.test(out) && has(prev, TAN_F)) continue;                             // the alif that only carries -an
        if (/ā$/.test(out)) continue;
        if (/a$/.test(out)) out = out.slice(0, -1) + 'ā'; else out += 'ā';
        if (vow === 'an') out = out.slice(0, -1) + 'an';
        continue;
      }
      if (ch === 'آ') { out += (atStart ? '' : 'ʾ') + 'ā'; continue; }
      if (ch === 'ى') {
        if (vow === 'an') { out = out.replace(/a$/, '') + 'an'; continue; }
        if (/an$/.test(out) && has(prev, TAN_F)) continue;
        if (/ā$/.test(out)) continue;
        out = out.replace(/a$/, '') + 'ā'; continue;
      }
      if ((ch === 'ي' || ch === 'و') && !vow && !dbl) {
        var sv = prev ? vowelOf(prev) : '';
        if (ch === 'ي' && sv === 'i' && /i$/.test(out)) { out = out.slice(0, -1) + 'ī'; continue; }
        if (ch === 'و' && sv === 'u' && /u$/.test(out)) { out = out.slice(0, -1) + 'ū'; continue; }
        if (/[aāiu]$/.test(out) && (sv || /ā$/.test(out))) { out += CONS[ch]; continue; }    // ay, aw, shāy
        if (i === 1 && !out && CONS[prev.c] === 'ʾ') { out += ch === 'ي' ? 'ī' : 'ū'; continue; }   // إيه
        if (has(x, SUKUN) || !out || (i === L.length - 1 && has(prev, SUKUN))) { out += CONS[ch]; continue; }
        out += ch === 'ي' ? 'ī' : 'ū'; continue;                                        // an unmarked long vowel
      }
      if (ch === 'ة') {
        if (vow) { out += 't' + vow; }
        else if (after === 'construct') out += (/[aā]$/.test(out) ? '' : 'a') + 't';
        else if (!/[aā]$/.test(out)) out += 'a';
        continue;
      }
      var cons = CONS[ch];
      if (cons === undefined) { out += ch; continue; }
      if (atStart && i === 0 && cons === 'ʾ') { cons = ''; if (!vow && L.length > 1 && !has(x, SUKUN)) vow = next && 'وي'.indexOf(next.c) !== -1 && !next.m ? '' : ch === 'إ' ? 'i' : ch === 'أ' ? 'a' : ''; }
      out += (dbl ? cons + cons : cons) + vow;
    }
    return out;
  }
  function sunOf(x) { return x && SUN.indexOf(x.c) !== -1 ? CONS[x.c] : ''; }

  /* A short ending that is not said before a pause. Kept: -an, the pronoun
   * endings (faḍlika, baytuhu), anta, huwa, -ūna, -īna, -āni, -ayni, and the
   * last vowel of little words. */
  var KEEP = /^(anta|anti|huwa|hiya|laka|laki|lahu|bika|biki|bihi|lima|bima|hunna|antunna|dhālika|tilka|ulāʾika|mundhu|naḥnu|amsi|qabla|baʿda|ayna|kayfa|anna|inna|lākinna|kaʾanna|laʿalla|ʿashara|thumma|thammata|maʿa|li|bi|ka|wa|fa|sa|sawfa)$/;
  function pausal(s, P) {
    var last = P.L[P.L.length - 1], v = last ? vowelOf(last) : '';
    if (!last || KEEP.test(s) || s.length < 3) return s;
    if (last.c === 'ا' && has(P.L[P.L.length - 2], TAN_F)) return s;
    if (last.c === 'ة') return v ? s.replace(/t(a|i|u|an|in|un)$/, '') : s;
    if (!v) return nisba(s);
    if (v === 'an' || v === 'ā') return s;
    if (!P.art && /^[aiu]$/.test(v) && /^[كه]$/.test(last.c) && (last.c === 'ه' || v !== 'u') && !has(last, SHADDA) && P.L.length > 2) return s;   // a pronoun ending
    if ((/(ū|ī)na$|ayni$/.test(s) || /āni$/.test(s) && (!P.art || /tāni$/.test(s))) && P.L.length > 4 && last.c === 'ن') return s;
    if (/(tunna|unna|inna|hunna)$/.test(s)) return s;
    // the past: katabtu, katabta, katabti. The vowel says who it is (bint, ukht and waqt are nouns; bayt, zayt too)
    if (last.c === 'ت' && /^[aiu]$/.test(v) && has(P.L[P.L.length - 2], SUKUN) && !P.art && (P.L.length > 3 && vowelOf(P.L[P.L.length - 3]) || P.L.length === 3 && (/^[ui]$/.test(vowelOf(P.L[0])) && !/^(بنت|[أا]خت)$/.test(bareOf(P.L)) || bareOf(P.L) === 'لست'))) return s;
    if (/yya$/.test(s) && !/iyya$/.test(s)) return s;                                    // ʿalayya
    if (v === 'a' && !P.art && /^(.|sh|th|dh|kh|gh)(ā(.|sh|th|dh|kh|gh)(a(.|sh|th|dh|kh|gh))?|a(.|sh|th|dh|kh|gh)\2?[aiu](.|sh|th|dh|kh|gh)|a(.)\10a(.|sh|th|dh|kh|gh))a$/.test(s)) return s;         // a past verb: qāla, ḥadatha
    s = s.replace(/baʿdu$/, 'baʿdU').replace(/(in|un|i|u|a)$/, '').replace('U', 'u');
    return nisba(s);
  }
  function nisba(s) { return s.replace(/([aiuāīū].*)iyy?$/, '$1ī'); }              // pausal: ʿarabī

  var VEND = /[aiuāīūēōeo]$/;
  /* All the words of a line. opt.pause: endings as said; else as written. */
  function line(s, opt) {
    var toks = nfc(String(s || '')).replace(/[​-‏‪-‮⁦-⁩﻿]/g, '').replace(/،/g, ',').replace(/؛/g, ';').replace(/؟/g, '?')
      .replace(/\s+([,;?!.:…])/g, '$1').split(/\s+/).filter(Boolean);
    var out = '', prevV = false, first = true;
    toks.forEach(function (tok, ti) {
      var mm = /^([«"“(\[]*)([\s\S]*?)([»"”)\],;?!.:…]*)$/.exec(tok), lead = mm[1], core = mm[2], tail = mm[3];
      if (!/[ء-ي]/.test(core)) { out += (first ? '' : ' ') + tok; first = false; prevV = false; return; }
      // a piece glued by a slash or a hyphen is read by itself
      if (/[\/\-–]/.test(core)) { out += (first ? '' : ' ') + lead + core.split(/([\/\-–])/).map(function (c) { return /[ء-ي]/.test(c) ? line(c, opt) : c; }).join('') + tail; first = false; prevV = false; return; }
      var P = parts(core), end = !!tail && /[,;?!.:…]/.test(tail) || ti === toks.length - 1;
      var nextCore = toks[ti + 1] ? letters(toks[ti + 1].replace(/^[«"“(\[]+/, '')) : null;
      var tied = false, lastL = P.L[P.L.length - 1];
      if (lastL && lastL.c === 'ة' && !vowelOf(lastL) && !end && nextCore && !P.art) {
        var nb = bareOf(nextCore);
        tied = /^ال/.test(nb) || !/(ة|أخرى|أولى)$/.test(nb) || /^(أجرة|قيادة)$/.test(nb);                    // ghurfat nawm, kurat al-qadam; but ḥadīqa ʿāmma
      }
      var wa = P.wa ? P.wa + ' ' : '', pre = P.pre, w, vb = P.pre ? true : P.wa ? true : prevV;
      if (P.allah) {
        var av = vowelOf(lastL); av = (opt.pause && end) ? '' : av;
        var mAll = lastL.c === 'م' ? 'umma' : av;
        w = /^ل/.test(bareOf(P.L)) && P.L[0].c === 'ل' ? 'lillāh' + mAll : (P.wa ? 'llāh' : P.pre ? 'llāh' : vb ? 'llāh' : 'allāh') + mAll;
        if (P.pre) { w = P.pre.replace('-', '') + w; pre = ''; }
        if (P.wa && P.wa === 'wa' && !P.pre && w.indexOf('lillāh') !== 0) { w = 'wa' + w; wa = ''; }
      } else {
        var sp = P.L[0] && P.L[0].c === 'ا' && !P.art;                                     // a joining alif that is not the article
        w = body(P.L, tied ? 'construct' : '');
        if (opt.pause && end) w = pausal(w, P);
        else if (!opt.pause || !vowelOf(lastL || { m: '' })) w = nisba(w);
        var pre2 = '';
        if (P.art) {
          var sun = sunOf(P.L[0]);
          if (sun && (has(P.L[0], SHADDA))) { w = w.slice(sun.length); pre2 = (vb ? '' : 'a') + sun + '-'; }
          else pre2 = vb ? 'l-' : 'al-';
        } else if (sp && P.L.length > 1) {
          if (/^ا(ل)$/.test(P.L[0].c + (P.L[1] || {}).c) && has(P.L[1], SHADDA) && !has(P.L[0], KASRA)) w = w.replace(/^i/, vb ? '' : 'a');      // alladhī
          else if (vb) w = w.replace(/^[aiu]/, '');
        }
        w = pre2 + w;
      }
      out += (first ? '' : ' ') + lead + wa + pre + w + tail;
      first = false; prevV = !end && VEND.test(w);
    });
    return out;
  }
  /* Everyday dialect words named in the notes: said by hand, never computed. */
  var HAND = {};
  ('هاي hāy|مِرْسي mersi|يِسْلَمو yislamu|تِكْرَم tikram|وَلَو walaw|سوري sori|يَلَّا باي yalla bāy|الشَّرَف لِي ish-sharaf li|وَأَنَا أَسْعَد wa ana asʿad|إيه ē|أَمْريكانِيّة amērkāniyye|ساكْنِة sākne|ساكْنَة sakna|مْعَلّْمِة mʿallme|مِتْجَوِّز mitgawwiz|إنْكْليزي inglīzi|الأوتيل il-ōtēl|ما فْهِمْت ma fhimt|بَدّي baddi|عايْزَة ʿayza|تَرابيزَة tarabēza|صَحْتين ṣaḥtēn|هَسّا hassa|ضَيْعَة ḍēʿa|قَرْيِة ʾarye|صَرْلي ṣarli|بَقالي baʾāli|هَيْدا hayda|بَنَدورة banadōra|عِيش ʿēsh|ساقْع sāʾiʿ|هالجُمْعَة hal-jumʿa|مِسْتَعْجْلِة mistaʿjle|مِسْتَعْجِلَة mistaʿgila|مِسْتَنّي mistanni|لا تْعَتِّل هَمّ la tʿattil hamm|وَحَشْتِني waḥashtini|وَحَشْتيني waḥashtīni|أُسْطى usṭa|البَلَد il-balad|أوضَة ōḍa|غُرْفِة ghurfe|مَصاري maṣāri|فُلوس filūs|بِالْهَنَا bil-hana|تِسْلَم إيدَك tislam īdak|سَلَامْتَك salāmtak|حَمْدِلله عَلَى السَّلَامَة ḥamdilla ʿala s-salāma|سَلِّمِيلي sallimīli').split('|').forEach(function (x) { var m = /^(.*[\u0600-\u06FF]) (.*)$/.exec(x); HAND[nfc(m[1])] = m[2]; });
  function translit(s) {
    var n = normalize(s);
    if (HAND[n]) return HAND[n];
    return / /.test(n) ? line(s, { pause: true }).replace(/[.,;:?!«»"“”()\[\]…]/g, '').replace(/\s+/g, ' ').trim() : line(n, {});
  }
  function sentence(s) { return line(s, { pause: true }); }

  /* Letters that should carry a vowel mark but do not, in a text meant to be
   * fully vowelled. Exempt: long-vowel letters (ا ى آ, and و ي after their own
   * short vowel or unmarked), the last letter of each word (pausal), the
   * article's alif and lām, and an alif after tanwīn. Returns the offenders. */
  function unvowelled(s) {
    var bad = [];
    nfc(String(s || '')).replace(/[؟،؛«»"“”.!?,:;()]/g, ' ').split(/\s+/).forEach(function (w) {
      var L = [], i, c;
      for (i = 0; i < w.length; i++) {
        c = w.charAt(i);
        if (MARKS.test(c)) { if (L.length) L[L.length - 1].m += c; }
        else if (c !== TATWEEL) L.push({ c: c, m: '' });
      }
      if (L.length < 2) return;
      var art = (L[0].c === 'ا' || L[0].c === 'ٱ') && L[1].c === 'ل' && !L[0].m ? 2 : 0;
      // a one-letter prefix (و ف ب ل ك) before the article: وَالْ بِالْ لِلْ
      if (!art && L.length > 3 && L[0].c === 'ل' && L[0].m && L[1].c === 'ل') art = 2;   // لِلْ: li + the
      if (!art && L.length > 3 && 'وفبك'.indexOf(L[0].c) !== -1 && L[0].m && L[1].c === 'ا' && L[2].c === 'ل') art = 3;
      for (i = 0; i < L.length - 1; i++) {
        var x = L[i], prev = L[i - 1];
        if (x.m) continue;
        if (i < art) continue;
        if ('اىآٱ'.indexOf(x.c) !== -1) continue;
        if ((x.c === 'و' || x.c === 'ي') && prev && /[\u064E-\u0650]/.test(prev.m)) continue;
        bad.push(w);
        return;
      }
    });
    return bad;
  }

  var AR = {
    unvowelled: unvowelled,
    normalize: normalize, strip: strip, loose: loose, hasMarks: hasMarks, fade: fade,
    check: check, slip: slip, joins: joins, forms: forms, translit: translit, sentence: sentence,
    SUN: SUN, NONJOIN: NONJOIN, MARKS: { FATHA: FATHA, DAMMA: DAMMA, KASRA: KASRA, SUKUN: SUKUN, SHADDA: SHADDA }
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = AR;
  else root.AR = AR;
})(this);
