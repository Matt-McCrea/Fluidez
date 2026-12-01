/* Svobodno: the Russian text rules. Stress marks (the acute, U+0301, written
 * after the stressed vowel), fading, the answer checker and a phonetic learner
 * transliteration that says what the word sounds like (хорошо́ → kharashó).
 * Works in the browser (window.RU) and in node (module.exports). ES5. */
(function (root) {
  'use strict';

  var ACUTE = '́', GRAVE = '̀';
  var VOWELS = 'аеёиоуыэюя';
  var VOICED = { 'б': 'п', 'в': 'ф', 'г': 'к', 'д': 'т', 'ж': 'ш', 'з': 'с' };
  var VOICELESS = { 'п': 'б', 'ф': 'в', 'к': 'г', 'т': 'д', 'ш': 'ж', 'с': 'з' };
  var DEVOICERS = 'пфктшсхцчщ';           // voiceless: a voiced consonant before one loses its voice
  var VOICERS = 'бгджз';                   // voiced (not в): a voiceless one before one gains voice

  function nfc(s) { return s.normalize ? s.normalize('NFC') : s; }
  function isVowel(c) { return VOWELS.indexOf(c) !== -1; }

  /* OpenRussian writes stress as an apostrophe after the vowel (сказа'ть). */
  function fromApostrophe(s) { return String(s || '').replace(/([аеёиоуыэюяАЕЁИОУЫЭЮЯ])'/g, '$1' + ACUTE); }

  /* What a learner might type or paste, made comparable: Latin look-alikes
   * mapped back, punctuation dropped, spaces collapsed. Stress marks kept. */
  function normalize(s) {
    s = nfc(String(s || '')).replace(/­|[​-‏﻿]/g, '');
    // a decomposed й or ё (и + breve, е + diaeresis) composes under NFC; Latin twins typed by mistake
    s = s.replace(/[aA]/g, function (c) { return c === 'a' ? 'а' : 'А'; })
         .replace(/[eE]/g, function (c) { return c === 'e' ? 'е' : 'Е'; })
         .replace(/[oO]/g, function (c) { return c === 'o' ? 'о' : 'О'; })
         .replace(/[cC]/g, function (c) { return c === 'c' ? 'с' : 'С'; })
         .replace(/p/g, 'р').replace(/x/g, 'х').replace(/y/g, 'у');
    s = s.replace(/[«»"“”„.!?,:;()\[\]\-–—…]/g, ' ').replace(/\s+/g, ' ').trim();
    return s;
  }

  /* No stress marks, lower case, ё written as е (as most Russians write it). */
  function strip(s) {
    return normalize(s).replace(new RegExp('[' + ACUTE + GRAVE + ']', 'g'), '').toLowerCase().replace(/ё/g, 'е');
  }

  /* Spelling slips that make a near miss: й for и, щ for ш, э for е, a soft
   * or hard sign left out or swapped. */
  function loose(s) {
    return strip(s).replace(/й/g, 'и').replace(/щ/g, 'ш').replace(/э/g, 'е').replace(/[ьъ]/g, '');
  }

  function hasMarks(s) { return String(s || '').indexOf(ACUTE) !== -1; }

  /* How much help to show. 'full': stress marks as stored. 'help' and 'bare':
   * none, as in a book for adults (ё stays: it marks its own stress). */
  function fade(s, level) {
    if (level === 'full') return String(s || '');
    return String(s || '').replace(new RegExp('[' + ACUTE + GRAVE + ']', 'g'), '');
  }

  /* Typed answer against the accepted forms. Stress marks and ё never count.
   * Returns 'good', 'near' or 'wrong'. */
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
    if (/[ьъ]/.test(a) && a.replace(/[ьъ]/g, '') === t.replace(/[ьъ]/g, '')) return 'sign';
    if (/й/.test(a) !== /й/.test(t)) return 'kratkoe';
    if (/щ/.test(a) !== /щ/.test(t)) return 'shch';
    if (/э/.test(a) !== /э/.test(t)) return 'e';
    return 'spelling';
  }

  /* ---- the stressed vowel of a word ----------------------------------------
   * The vowel before an acute, or ё, or the only vowel. -1 when unknown. */
  function vowelsOf(w) { var v = [], i; for (i = 0; i < w.length; i++) if (isVowel(w.charAt(i))) v.push(i); return v; }
  function stressOf(w) {
    var i = w.indexOf(ACUTE);
    if (i > 0) return i - 1;
    i = w.indexOf('ё');
    if (i !== -1) return i;
    var v = vowelsOf(w);
    return v.length === 1 ? v[0] : -1;
  }

  /* Polysyllabic words with no stress shown: the gate for learner text. */
  function unstressed(s) {
    var bad = [];
    // -то, -нибудь, -либо are said without stress and need no mark: что́-нибудь
    nfc(String(s || '')).replace(/([а-яё\u0301])-(нибудь|либо|то)(?![а-яё])/gi, '$1').replace(/[«»"“”„.!?,:;()\[\]–—…]/g, ' ').split(/[\s\-]+/).forEach(function (w) {
      var lw = w.toLowerCase();
      if (vowelsOf(lw).length < 2) return;
      if (lw.indexOf(ACUTE) === -1 && lw.indexOf(GRAVE) === -1 && lw.indexOf('ё') === -1) bad.push(w);
    });
    return bad;
  }

  /* ---- transliteration -----------------------------------------------------
   * A spelling for saying the word, not for scholars: unstressed о is a,
   * unstressed е and я after a consonant are i, a final or pre-voiceless
   * voiced consonant loses its voice, -ться is tsa, -ого is -ova. The stressed
   * vowel carries an acute in words of more than one syllable. */
  var WORDS = {
    'что': 'shto', 'чтоб': 'shtop', 'чтобы': 'shtóby', 'ничто': 'nishtó', 'конечно': 'kanéshna',
    'сегодня': 'sivódnya', 'его': 'yivó', 'ничего': 'nichivó', 'здравствуй': 'zdrástvuy', 'бог': 'bokh',
    'здравствуйте': 'zdrástvuyti', 'пятьдесят': 'pidisyát', 'шестьдесят': 'shyzdisyát', 'шестьсот': 'shyssót', 'пожалуйста': 'pazhálsta',
    'счастье': 'shchástye', 'солнце': 'sóntse', 'сердце': 'sértse', 'сейчас': 'sichás', 'лестница': 'lésnitsa', 'праздник': 'práznik',
    'радио': 'rádio', 'видео': 'vídio', 'аудио': 'áudio', 'какао': 'kakáo'
  };
  /* Spelling to sound by stem, whatever the ending (written on bare letters, ё as е):
   * letters not said, чн and щн said shn, г said v, and the unstressed е of loans said e. */
  var STEMS = [
    [/^(за|не)?(здра)вств/, '$1$2ств'], [/чувств/, 'чуств'], [/^(под)?солнц/, '$1сонц'], [/^(пред)?сердц/, '$1серц'],
    [/^сегодняшн/, 'севодняшн'], [/^(не)?скучн/, '$1скушн'], [/^(по|за)скучн/, '$1скушн'], [/^(не)?нарочн/, '$1нарошн'], [/^яичниц/, 'яишниц'],
    [/^(два|дво|тро)ечни/, '$1ешни'], [/^прачечн/, 'прачешн'], [/^скворечник/, 'скворешник'], [/^пустячн/, 'пустяшн'], [/(ини|ити)чн(а|ы|е|у|ой)$/, '$1шн$2'],
    [/^помощн/, 'помошн'], [/^(все)нощн/, '$1ношн'], [/ндск/, 'нск'], [/стск/, 'сск'], [/ндш/, 'нш'],
    [/компьютер/, 'компьютэр'], [/^интернет/, 'интэрнэт'], [/^интерв/, 'интэрв'], [/^бутерброд/, 'бутэрброд'], [/^менеджер/, 'мэнэджэр'],
    [/^свитер/, 'свитэр'], [/^ателье/, 'атэлье'], [/^детектив/, 'дэтэктив'], [/^интенсивн/, 'интэнсивн'], [/^альтернатив/, 'альтэрнатив'],
    [/^тенденци/, 'тэндэнци'], [/^тостер/, 'тостэр'], [/^принтер/, 'принтэр'], [/^сканер/, 'сканэр'], [/^бизнес/, 'бизнэс'], [/^фитнес/, 'фитнэс'], [/^хостел/, 'хостэл'], [/^тест/, 'тэст']
  ];
  var C = { 'б': 'b', 'в': 'v', 'г': 'g', 'д': 'd', 'ж': 'zh', 'з': 'z', 'й': 'y', 'к': 'k', 'л': 'l', 'м': 'm',
    'н': 'n', 'п': 'p', 'р': 'r', 'с': 's', 'т': 't', 'ф': 'f', 'х': 'kh', 'ц': 'ts', 'ч': 'ch', 'ш': 'sh', 'щ': 'shch' };
  var ACC = { 'a': 'á', 'e': 'é', 'i': 'í', 'o': 'ó', 'u': 'ú', 'y': 'ý' };
  function accent(v) { return v.replace(/[aeiouy](?!.*[aeiouy])/, function (c) { return ACC[c]; }); }

  /* The stem rewritten in sound letters, the marks kept in place. */
  function restem(lw, bare) {
    var b = bare.replace(/ё/g, 'е');
    STEMS.forEach(function (p) {
      var m = p[0].exec(b); if (!m) return;
      var to = m[0].replace(p[0], p[1]);
      // the same stretch in the marked word: letter by letter, leaving marks where they stand
      var i = 0, k = 0, start = -1, end = -1;
      for (i = 0; i < lw.length; i++) {
        var c = lw.charAt(i);
        if (c === ACUTE || c === GRAVE) continue;
        if (k === m.index) start = i;
        k++;
        if (k === m.index + m[0].length) { end = i + 1; break; }
      }
      if (end < 0) return;
      if (lw.charAt(end) === ACUTE || lw.charAt(end) === GRAVE) end++;
      var old = lw.slice(start, end), letters = [], x;
      for (i = 0; i < old.length; i++) { x = old.charAt(i); if (x === ACUTE || x === GRAVE) letters[letters.length - 1] += x; else letters.push(x); }
      // marks belong to vowels: give them back to the vowels in order
      var marks = letters.filter(function (l) { return isVowel(l.charAt(0)); }), n = 0, out = '';
      for (i = 0; i < to.length; i++) { x = to.charAt(i); if (isVowel(x)) { var mk = marks[n++] || ''; out += (mk.charAt(0) === 'ё' ? 'ё' : x) + mk.slice(1); } else out += x; }
      lw = lw.slice(0, start) + out + lw.slice(end);
      b = b.slice(0, m.index) + to + b.slice(m.index + m[0].length);
    });
    return lw;
  }
  /* Adverbs in -го whose г is g (the -ого of adjectives and pronouns is v). */
  var GO_G = { 'много': 1, 'немного': 1, 'намного': 1, 'премного': 1, 'дорого': 1, 'недорого': 1, 'задорого': 1, 'строго': 1, 'нестрого': 1, 'убого': 1, 'полого': 1, 'лого': 1, 'лего': 1 };
  /* opt.next: the first letter of the word that follows (a preposition is said
   * together with it); opt.clitic: the word has no stress of its own. */
  function translitWord(raw, opt) {
    opt = opt || {};
    var lw = nfc(raw).toLowerCase();
    var bare = lw.replace(new RegExp('[' + ACUTE + GRAVE + ']', 'g'), '');
    var cap = function (t) { return raw.charAt(0) !== raw.charAt(0).toLowerCase() ? t.charAt(0).toUpperCase() + t.slice(1) : t; };
    if (WORDS[bare.replace(/ё/g, 'е')] && !opt.clitic) {
      var sp = WORDS[bare.replace(/ё/g, 'е')];
      if (lw !== bare && !/[áéíóúý]/.test(sp)) sp = accent(sp);          // что́-то: the stress is shown
      return cap(sp);
    }
    lw = restem(lw, bare);
    // сч and зч are said щ: счёт shchot, мужчина mushchína; жёстче zhóshchi
    lw = lw.replace(/[сз][тд]ч|[сзж]ч/g, 'щ').replace(/[сз]щ/g, 'щ');
    var st = opt.clitic ? -1 : stressOf(lw);
    // work on the bare letters, remembering which one is stressed
    var L = [], i, c;
    for (i = 0; i < lw.length; i++) {
      c = lw.charAt(i);
      if (c === ACUTE || c === GRAVE) continue;
      L.push({ c: c, s: i === st });
    }
    var w = L.map(function (x) { return x.c; }).join('');
    // sounds not said: здн, стн, стл (поздно, честный, грустный, радостный); гк, гч, гт are said хк, хч, хт
    for (i = L.length - 2; i >= 1; i--) {
      if (L[i].c === 'т' && L[i - 1].c === 'с' && (L[i + 1].c === 'н' || L[i + 1].c === 'л') && !/костл|стлать|стлан|костн|хрустн|хлестн/.test(bare)) L.splice(i, 1);
      else if (L[i].c === 'д' && L[i - 1].c === 'з' && L[i + 1].c === 'н' && !/бездн/.test(bare)) L.splice(i, 1);
    }
    for (i = 0; i < L.length - 1; i++) {
      // сш, зш are one long sh, зж, сж one long zh: вы́сший výshshyy, по́зже pózhzhy
      if ((L[i].c === 'с' || L[i].c === 'з') && (L[i + 1].c === 'ш' || L[i + 1].c === 'ж')) {
        if (L[i + 2] && 'бвгдзклмнпрстфхцч'.indexOf(L[i + 2].c) !== -1) L.splice(i, 1); else L[i].c = L[i + 1].c;        // масшта́б mashtáp
      }
      if (L[i].c === 'г' && (L[i + 1].c === 'к' || L[i + 1].c === 'ч') && i > 0) L[i].c = 'х';
    }
    w = L.map(function (x) { return x.c; }).join('');
    var polysyll = vowelsOf(w).length > 1 || !!opt.clitic, known = st !== -1 || !!opt.clitic;
    // -ться / -тся
    if (/ть?ся$/.test(w)) { L.splice(L.length - (/ться$/.test(w) ? 4 : 3), 4, { c: 'ц', s: false }, { c: 'а', s: false }); }
    // -ого / -его (adjective and pronoun endings): г is said v
    w = L.map(function (x) { return x.c; }).join('');
    if (/[оеё]го$/.test(w) && L.length > 3 && !GO_G[w]) L[L.length - 2].c = 'в';
    // voice assimilation, right to left, then final devoicing
    for (i = L.length - 1; i >= 0; i--) {
      c = L[i].c;
      var next = null, j = i + 1;
      while (j < L.length && (L[j].c === 'ь' || L[j].c === 'ъ')) j++;
      next = j < L.length ? L[j].c : (opt.next || null);
      if (VOICED[c] && (next === null || DEVOICERS.indexOf(next) !== -1)) L[i].c = VOICED[c];
      else if (VOICELESS[c] && next && VOICERS.indexOf(next) !== -1) L[i].c = VOICELESS[c];
    }
    var out = '', prev = null, k;
    for (k = 0; k < L.length; k++) {
      var x = L[k], ch = x.c, last = k === L.length - 1;
      var afterCons = prev && !isVowel(prev) && prev !== 'ь' && prev !== 'ъ';
      var hard = prev === 'ж' || prev === 'ш' || prev === 'ц';
      var hush = prev === 'ч' || prev === 'щ';
      var red = known && polysyll && !x.s;          // reduced: unstressed in a word whose stress is known
      if (opt.clitic) red = true;
      var v = null;
      switch (ch) {
        case 'а': v = red && hush && !last ? 'i' : 'a'; break;      // часы́ chisý, but да́ча dácha
        case 'о': v = (prev === 'ь' ? 'y' : '') + (red ? 'a' : 'o'); break;                // бульо́н bulyón
        case 'у': v = 'u'; break;
        case 'ы': v = 'y'; break;
        case 'э': v = red && k === 0 ? 'i' : 'e'; break;       // unstressed first э: эта́ж itásh
        case 'и': v = hard ? 'y' : (prev === 'ь' ? 'yi' : 'i'); break;
        case 'е': v = afterCons ? (hard ? (red ? 'y' : 'e') : (red ? 'i' : 'e')) : (red ? (last ? 'ye' : 'yi') : 'ye'); break;
        case 'ё': v = afterCons ? (hard || hush ? 'o' : 'yo') : 'yo'; break;
        case 'ю': v = 'yu'; break;
        case 'я': v = afterCons ? (red && !last ? 'i' : 'ya') : (red && !last ? 'yi' : 'ya'); break;
      }
      if (v !== null) {
        out += x.s && (polysyll || lw.indexOf(ACUTE) !== -1) ? accent(v) : v;      // a mark written on a one-vowel word (Не́ за что) is kept
      } else if (ch === 'ь') {
        out += (k + 1 < L.length && isVowel(L[k + 1].c)) ? '' : 'ʹ';
      } else if (ch === 'ъ') {
        out += '';
      } else out += C[ch] != null ? C[ch] : ch;
      prev = ch;
    }
    // ё after a consonant reads as "yo" for the eye; after ь and a vowel the y is already the letter's own
    out = out.replace(/ʹ$/, 'ʹ');
    return cap(out);
  }

  /* Little words said as part of the next one: their vowel is reduced, and
   * their last consonant follows the first sound of the next word (в Москве
   * f Maskvé, but в Англии v Ánglii; из дома iz dóma; под окном pad aknóm). */
  var CLITIC = { 'в': 1, 'во': 1, 'к': 1, 'ко': 1, 'с': 1, 'со': 1, 'из': 1, 'без': 1, 'под': 1, 'над': 1, 'от': 1, 'об': 1, 'обо': 1, 'до': 1, 'по': 1, 'о': 1, 'не': 1, 'про': 1 };
  var VOWEL_CLITIC = { 'про': 1, 'во': 1, 'ко': 1, 'со': 1, 'до': 1, 'по': 1, 'о': 1, 'не': 1, 'обо': 1 };
  /* Endings joined by a hyphen, said without stress (что́-то shtó-ta). */
  var HYPHEN_TAIL = { 'то': 1, 'нибудь': 1, 'либо': 1 };
  function cap1(p, t) { return p.charAt(0) !== p.charAt(0).toLowerCase() ? t.charAt(0).toUpperCase() + t.slice(1) : t; }
  function firstLetter(tok) { var m = /[а-яё]/i.exec(tok || ''); return m && m.index === 0 ? m[0].toLowerCase() : null; }
  function translit(s) {
    var parts = nfc(String(s || '')).split(/(\s+|[«»"“”„.!?,:;()\[\]–—…\-])/);
    return parts.map(function (p, i) {
      if (!/[а-яё]/i.test(p)) return p;
      var lw = p.toLowerCase(), bare = lw.replace(new RegExp('[' + ACUTE + GRAVE + ']', 'g'), '');
      var sep = parts[i + 1], nxt = parts[i + 2], prv = parts[i - 1], nl = firstLetter(nxt);
      var space = sep && /^\s+$/.test(sep), hyph = sep === '-';
      if (prv === '-' && HYPHEN_TAIL[bare] && /[а-яё]/i.test(parts[i - 2] || '')) return translitWord(p, { clitic: true });
      if (CLITIC[bare] && lw === bare && nl && (space || (hyph && (bare === 'по' || bare === 'из')))) return translitWord(p, { clitic: true, next: nl });
      // до and the like before a number or a dot (с 9 до 17, как дойти́ до...?), and the unstressed было of не́ было
      if (VOWEL_CLITIC[bare] && lw === bare && sep != null && sep !== '' && i < parts.length - 1) return translitWord(p, { clitic: true });
      if (bare === 'было' && lw === bare) return cap1(p, 'byla');
      // не́ за что: the что is not stressed
      if (bare === 'что' && /^за$/.test((parts[i - 2] || '').toLowerCase()) && /^не[́]$/i.test(parts[i - 4] || '')) return cap1(p, 'shta');
      return translitWord(p);
    }).join('');
  }

  /* The thirty-three letters, in alphabet order. */
  var ALPHABET = 'абвгдеёжзийклмнопрстуфхцчшщъыьэюя';

  var RU = {
    ACUTE: ACUTE, ALPHABET: ALPHABET,
    normalize: normalize, strip: strip, loose: loose, hasMarks: hasMarks, fade: fade,
    check: check, slip: slip, translit: translit, stressOf: stressOf, unstressed: unstressed,
    special: function (b) { b = String(b).replace(/ё/g, 'е'); return !!WORDS[b] || STEMS.some(function (p) { return p[0].test(b); }); },
    fromApostrophe: fromApostrophe
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = RU;
  else root.RU = RU;
})(this);
