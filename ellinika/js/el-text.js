/* Áptaista: the Greek text rules. Monotonic spelling: one accent mark, the
 * tonos, on the stressed vowel of every word of two syllables or more, and the
 * diaeresis (ϊ ϋ ΐ ΰ). Unlike Russian, Greek writes its stress, so nothing fades:
 * every learner line carries its tonos, always (docs/greek/STATUS.md).
 * Here: normalising, comparing, the answer checker with its near misses, the
 * phonetic sound line of docs/greek/research-script.md section 2 (ευχαριστώ
 * efkharistó, χέρι héri, γεια ya), syllables, and the lesson and sound rules a
 * word needs (for the letters course and the letter games).
 * Same public API as russkiy/js/ru-text.js, plus a few Greek extras.
 * Works in the browser (window.EL) and in node (module.exports). ES5. */
(function (root) {
  'use strict';

  var TONOS = '́', DIA = '̈';
  var ALPHABET = 'αβγδεζηθικλμνξοπρστυφχψω';
  var VOW = 'αεηιουω';
  var GREEK = 'Ͱ-Ͽἀ-῿̀-ͯ';
  var RUN = new RegExp('[' + GREEK + ']+', 'g');

  function nfc(s) { return s.normalize ? s.normalize('NFC') : s; }
  function nfd(s) { return s.normalize ? s.normalize('NFD') : s; }

  /* ---- the letters ---------------------------------------------------------------- */
  var ID = { 'α': 'a', 'β': 'v', 'γ': 'g', 'δ': 'dh', 'ε': 'e', 'ζ': 'z', 'η': 'ii', 'θ': 'th', 'ι': 'i', 'κ': 'k', 'λ': 'l', 'μ': 'm',
    'ν': 'n', 'ξ': 'ks', 'ο': 'o', 'π': 'p', 'ρ': 'r', 'σ': 's', 'ς': 's', 'τ': 't', 'υ': 'y', 'φ': 'f', 'χ': 'kh', 'ψ': 'ps', 'ω': 'oo' };
  /* The lesson of the letters course that teaches each letter. */
  var LETTER_LESSON = { a: 1, e: 1, i: 1, k: 1, m: 1, o: 1, t: 1, ii: 2, n: 2, r: 2, y: 2, kh: 2, v: 2, g: 3, dh: 3, th: 3, l: 3, p: 3, s: 3, z: 4, ks: 4, f: 4, ps: 4, oo: 4 };
  /* The lesson that teaches each sound rule (ids as in data/abc.js). */
  var RULE_LESSON = { tonos: 1, double: 1, isound: 2, khsoft: 2, final: 3, gsoft: 3, th2: 3, sz: 3, osound: 4, ai: 5, eioi: 5, ou: 5, glide: 5,
    avev: 6, split: 6, mb: 7, ng: 7, tsdz: 7, caps: 8, punct: 8, enclitic: 8, hand: 8 };

  /* One character: its bare lower-case letter, and whether it carries the tonos or the diaeresis. */
  var INFO = {};
  function info(c) {
    if (INFO[c]) return INFO[c];
    var d = nfd(c), m = d.slice(1);
    return (INFO[c] = { b: d.charAt(0), t: /[́́]/.test(m), d: m.indexOf(DIA) !== -1 });
  }
  function idOf(c) { return ID[info(c.toLowerCase()).b] || null; }

  /* ---- normalising and comparing -------------------------------------------------------- */
  /* Final σ: written ς at the end of a word (not before an apostrophe: σ' αγαπώ). */
  var FINAL = new RegExp('σ(?![' + GREEK + '\'’])', 'g');
  function finalSigma(s) { return s.replace(FINAL, 'ς'); }

  /* What a learner might type or paste, made comparable: NFC (which also folds the polytonic
   * oxia, the Greek question mark U+037E and the ano teleia U+0387), the micro sign as μ,
   * curly apostrophes straight, punctuation dropped, spaces collapsed, a final σ as ς.
   * Marks and case are kept. Latin letters are not mapped: once the letters are known,
   * answers are typed in Greek (docs/greek/STATUS.md). */
  function normalize(s) {
    s = nfc(String(s || '')).replace(/­|[​-‏﻿]/g, '').replace(/µ/g, 'μ').replace(/[’‘ʼ]/g, '\'');
    s = s.replace(/[«»"“”„.!?,:;·()\[\]\-–—…]/g, ' ').replace(/\s+/g, ' ').trim();
    return finalSigma(s);
  }
  /* Lower case, marks kept: the form an answer must match exactly. */
  function key(s) { return finalSigma(normalize(s).toLowerCase()); }
  /* No tonos, no diaeresis, lower case, final ς: the bare letters. */
  function strip(s) {
    return finalSigma(nfc(nfd(normalize(s)).replace(/[́́̈̈́]/g, '')).toLowerCase());
  }
  /* The near-miss key. Greek's only near miss is the accent (tonos or diaeresis): a vowel
   * spelt another way (ι for η, ο for ω) is a real spelling mistake, so loose is strip. */
  function loose(s) { return strip(s); }
  function hasMarks(s) { return /[́́]/.test(nfd(String(s || ''))); }

  /* Kept for the code shared with Svobodno. Greek always writes its tonos, so nothing fades:
   * every level shows the text as written. */
  function fade(s) { return String(s || ''); }
  /* Kept for shared code: Russian data marks stress with an apostrophe; Greek data is written
   * with the real tonos, and an apostrophe is elision (σ' αγαπώ), so this only composes. */
  function fromApostrophe(s) { return nfc(String(s || '')); }

  /* ---- the word lists the checker knows ---------------------------------------------------
   * Words told apart by the tonos alone (research-script.md 4.2): typing the other one is
   * wrong, not near. Homophones: the same sound, another spelling and meaning. */
  var PAIRS = [['πότε', 'when?', 'ποτέ', 'never'], ['πού', 'where?', 'που', 'that, which'], ['πώς', 'how?', 'πως', 'that (he said that)'],
    ['ή', 'or', 'η', 'the (feminine)'], ['γέρος', 'old man', 'γερός', 'sturdy, strong'], ['νόμος', 'law', 'νομός', 'prefecture'],
    ['θόλος', 'dome', 'θολός', 'cloudy, murky'], ['άλλα', 'other things', 'αλλά', 'but'], ['μόνο', 'only', 'μονό', 'single; odd (number)'],
    ['κάλος', 'corn (on the foot)', 'καλός', 'good'], ['όρος', 'term, condition', 'ορός', 'serum; drip'], ['ώμος', 'shoulder', 'ωμός', 'raw'],
    ['πάρα', 'very (πάρα πολύ)', 'παρά', 'but; to (the hour)']];
  var HOMOPHONES = [['λίρα', 'pound (money)', 'λύρα', 'lyre'], ['κλείνω', 'I close', 'κλίνω', 'I lean'], ['τείχος', 'city wall', 'τοίχος', 'wall (of a room)'],
    ['αυτή', 'she, this one', 'αυτοί', 'they'], ['πολύ', 'very, much', 'πολλοί', 'many'], ['η', 'the (one, feminine)', 'οι', 'the (several)'],
    ['χέρι', 'hand', 'χαίρει', 'he or she is glad'], ['φύλο', 'sex, gender', 'φύλλο', 'leaf; sheet'], ['κόμμα', 'comma; party', 'κώμα', 'coma']];
  var GLOSS = {}, HOMO = {};
  PAIRS.forEach(function (p) { GLOSS[p[0]] = p[1]; GLOSS[p[2]] = p[3]; });
  HOMOPHONES.forEach(function (p) { HOMO[p[0]] = { w: p[2], en: p[3], self: p[1] }; HOMO[p[2]] = { w: p[0], en: p[1], self: p[3] }; });

  function words(s) { return s ? s.split(' ') : []; }
  function isAllCaps(s) { var n = nfc(String(s)); return n.length > 1 && n === n.toUpperCase() && n !== n.toLowerCase(); }
  function knownHas(known, w) {
    if (!known) return false;
    if (typeof known === 'function') return !!known(w);
    if (Array.isArray(known)) { for (var i = 0; i < known.length; i++) if (key(known[i]) === w) return true; return false; }
    return !!known[w];
  }
  /* The typed text differs from the answer by an accent that makes another real word. */
  function otherWord(t, a, known) {
    var tw = words(t), aw = words(a);
    for (var i = 0; i < tw.length; i++) if (tw[i] !== aw[i] && (GLOSS[tw[i]] || knownHas(known, tw[i]))) return { typed: tw[i], answer: aw[i] };
    return null;
  }

  /* Typed answer against the accepted forms. Returns 'good', 'near' or 'wrong'.
   * Good: the same letters and marks (case and punctuation aside; a final σ for ς is fine;
   * an answer in capitals, which carry no tonos, is matched without marks).
   * Near: right but for a missing, extra or misplaced tonos or diaeresis, unless what was
   * typed is another word (πότε for ποτέ, που for πού): that is wrong. known: more words to
   * count as "another word" (an array, an object keyed by lower-case word, or a function). */
  function check(input, accepted, known) {
    var a = [].concat(accepted || []).filter(Boolean);
    var t = key(input), ts = strip(input), i;
    if (!ts) return 'wrong';
    for (i = 0; i < a.length; i++) {
      if (key(a[i]) === t) return 'good';
      if (isAllCaps(normalize(a[i]).replace(/ /g, '')) && strip(a[i]) === ts) return 'good';
    }
    for (i = 0; i < a.length; i++) if (strip(a[i]) === ts && !otherWord(t, key(a[i]), known)) return 'near';
    return 'wrong';
  }

  /* What kind of slip it was: 'tonos' (left out), 'tonos-place' (on the wrong vowel, or one
   * too many), 'diaeresis', 'other-word' (an accent that makes another word), 'homophone'
   * (a listed word of the same sound), 'sound' (the same sound spelt another way), 'spelling'. */
  function slip(input, answer, known) {
    var t = key(input), a = key(answer);
    if (strip(t) === strip(a)) {
      if (otherWord(t, a, known)) return 'other-word';
      var td = nfd(t).replace(/[^̈]/g, '').length, ad = nfd(a).replace(/[^̈]/g, '').length;
      if (td !== ad) return 'diaeresis';
      var tt = nfd(t).replace(/[^́]/g, '').length, at = nfd(a).replace(/[^́]/g, '').length;
      return tt < at ? 'tonos' : 'tonos-place';
    }
    var tw = words(t), aw = words(a);
    if (tw.length === aw.length) for (var i = 0; i < tw.length; i++) if (tw[i] !== aw[i] && HOMO[aw[i]] && HOMO[aw[i]].w === tw[i]) return 'homophone';
    if (soundKey(t) === soundKey(a)) return 'sound';
    return 'spelling';
  }
  function soundKey(s) { return translit(s).toLowerCase().replace(/[^a-zï áéíóú]/g, ''); }

  /* The note under a near or wrong answer, in plain English. '' when there is nothing to say.
   * Every word whose accent is missing or misplaced is named, as it is written; a letter is never shown twice.
   * shown: the word to show for the answer where it is part of a longer word (a gap inside μηχαν_ shows μηχανή). */
  function andList(l) { return l.length > 1 ? l.slice(0, -1).join(', ') + ' and ' + l[l.length - 1] : l[0] || ''; }
  function note(input, answer, known, shown) {
    if (check(input, answer, known) === 'good') return '';
    var t = key(input), a = key(answer), k = slip(input, answer, known), tw = words(t), aw = words(a), i;
    function diff() { for (i = 0; i < aw.length; i++) if (tw[i] !== aw[i]) return i; return 0; }
    if (k === 'tonos' || k === 'tonos-place') {
      var A = words(normalize(answer)), on = [], none = [];
      for (i = 0; i < aw.length; i++) if (tw[i] !== aw[i]) { var w = A[i] || aw[i]; (hasMarks(w) ? on : none).push(w); }
      var out = [];
      if (on.length) out.push('the accent goes on ' + andList(on));
      if (none.length) out.push(andList(none) + (none.length > 1 ? ' have' : ' has') + ' no accent');
      if (!out.length) return '';
      out = out.join('; '); return out.charAt(0).toUpperCase() + out.slice(1) + '.';
    }
    if (k === 'diaeresis') return 'It needs the two dots: ' + words(normalize(answer))[diff()] + '.';
    if (k === 'other-word') {
      var o = otherWord(t, a, known), less = nfd(o.typed).replace(/[^́]/g, '').length < nfd(o.answer).replace(/[^́]/g, '').length;
      var aw2 = words(normalize(answer))[aw.indexOf(o.answer)] || o.answer;
      return 'Careful: ' + (less ? 'without the accent' : 'with the accent there') + ' this is ' + o.typed + (GLOSS[o.typed] ? ', “' + GLOSS[o.typed] + '”' : '') + '. Here ' + (less ? 'the accent goes on: ' : 'it is written: ') + (shown || aw2) + '.';
    }
    if (k === 'homophone') { var j = diff(), h = HOMO[aw[j]]; return 'Same sound, but ' + tw[j] + ' is another word, “' + h.en + '”. Here it is spelt ' + aw[j] + '.'; }
    if (k === 'sound') return 'Right sound, but it is spelt ' + normalize(answer) + '.';
    return '';
  }

  /* ---- cutting a word into sound units ---------------------------------------------------
   * Longest first: the vowel pairs αι ει οι υι ου αυ ευ ηυ (plain, or with the tonos on the
   * second letter), the consonant pairs μπ ντ γκ γγ γχ γξ τσ τζ, then single letters. A pair
   * is not formed when its first letter has the tonos (τσάι) or its second the diaeresis
   * (κοροϊδεύω). Unit: { k: 'v' vowel, 'c' consonant, 'x' other, p: the bare letters,
   * g: as written, s: stressed, d: diaeresis }. */
  var VPAIR = /^(αι|ει|οι|υι|ου|αυ|ευ|ηυ)$/;
  var CPAIR = { 'μπ': 1, 'ντ': 1, 'γκ': 1, 'γγ': 1, 'γχ': 1, 'γξ': 1, 'τσ': 1, 'τζ': 1 };
  var VOICED = { 'β': 1, 'γ': 1, 'δ': 1, 'ζ': 1, 'λ': 1, 'μ': 1, 'ν': 1, 'ρ': 1, 'μπ': 1, 'ντ': 1, 'γκ': 1, 'γγ': 1 };
  var DOUBLE = { 'β': 1, 'κ': 1, 'λ': 1, 'μ': 1, 'ν': 1, 'π': 1, 'ρ': 1, 'σ': 1, 'τ': 1 };
  function cut(lw) {
    var ch = [], i, U = [];
    for (i = 0; i < lw.length; i++) {
      var c = lw.charAt(i);
      if (/[̀-ͯ]/.test(c)) {                  // a loose mark NFC could not compose: give it to the letter before
        if (ch.length) { if (/[́́]/.test(c)) ch[ch.length - 1].t = true; if (c === DIA) ch[ch.length - 1].d = true; ch[ch.length - 1].g += c; }
        continue;
      }
      var f = info(c);
      ch.push({ b: f.b, t: f.t, d: f.d, g: c });
    }
    for (i = 0; i < ch.length; i++) {
      var a = ch[i], n = ch[i + 1], ab = a.b === 'ς' ? 'σ' : a.b, nb = n ? (n.b === 'ς' ? 'σ' : n.b) : '';
      if (n && VOW.indexOf(a.b) !== -1 && !a.t && !n.d && VPAIR.test(a.b + n.b)) { U.push({ k: 'v', p: a.b + n.b, g: a.g + n.g, s: n.t }); i++; continue; }
      if (n && CPAIR[ab + nb]) { U.push({ k: 'c', p: ab + nb, g: a.g + n.g, fin: n.b === 'ς' }); i++; continue; }
      if (VOW.indexOf(a.b) !== -1) U.push({ k: 'v', p: a.b, g: a.g, s: a.t, d: a.d });
      else if (ID[a.b]) U.push({ k: 'c', p: ab, g: a.g, fin: a.b === 'ς' });
      else U.push({ k: 'x', p: a.g, g: a.g });
    }
    return U;
  }
  /* Units that say e or i: γ and χ before them are y and h. */
  var EI = /^(ε|αι|ι|η|υ|ει|οι|υι|ευ|ηυ)$/;
  function eiSound(u) { return !!u && u.k === 'v' && EI.test(u.p); }
  /* The gliding i: an unstressed ι η υ ει οι after a consonant and before a vowel says y. */
  function isGlide(U, j) {
    var u = U[j], pv = U[j - 1], nx = U[j + 1];
    return u.k === 'v' && /^(ι|η|υ|ει|οι)$/.test(u.p) && !u.s && !u.d && !!pv && pv.k === 'c' && !!nx && nx.k === 'v';
  }
  function avev(u) { return /^(αυ|ευ|ηυ)$/.test(u.p); }

  var C = { 'β': 'v', 'δ': 'dh', 'ζ': 'z', 'θ': 'th', 'κ': 'k', 'λ': 'l', 'μ': 'm', 'ν': 'n', 'ξ': 'ks', 'π': 'p', 'ρ': 'r', 'τ': 't', 'φ': 'f', 'ψ': 'ps' };
  var ACC = { 'a': 'á', 'e': 'é', 'i': 'í', 'o': 'ó', 'u': 'ú', 'ï': 'í' };
  function accent(v) { return v.replace(/[aeiouï](?!.*[aeiouï])/, function (c) { return ACC[c]; }); }
  function vsound(u) {
    switch (u.p) {
      case 'α': return 'a';
      case 'ε': case 'αι': return 'e';
      case 'ι': case 'η': case 'υ': return u.d && !u.s ? 'ï' : 'i';
      case 'ο': case 'ω': return 'o';
      case 'ου': return 'ou';
      default: return 'i';                                  // ει οι υι
    }
  }

  /* The units in sound letters. opt.noGlide: as if no i glided (for wrong options in games). */
  function render(U, lw, opt) {
    opt = opt || {};
    var out = '', skip = {}, j;
    for (j = 0; j < U.length; j++) {
      if (skip[j]) continue;
      var u = U[j], pv = U[j - 1], nx = U[j + 1], s;
      if (u.k === 'x') { out += u.g; continue; }
      if (u.k === 'v') {
        if (avev(u)) {
          var f = !nx || nx.k === 'x' ? true : nx.k === 'v' ? false : !VOICED[nx.p];
          s = { 'αυ': 'a', 'ευ': 'e', 'ηυ': 'i' }[u.p];
          out += (u.s ? accent(s) : s) + (f ? 'f' : 'v');
          if (nx && nx.p === (f ? 'φ' : 'β')) skip[j + 1] = 1;      // Εύβοια Évia: the next letter melts in
          continue;
        }
        if (!opt.noGlide && isGlide(U, j)) { out += pv.p === 'γ' ? '' : 'y'; continue; }
        s = vsound(u);
        out += u.s ? accent(s) : s;
        continue;
      }
      // a double consonant is said once
      if (DOUBLE[u.p] && nx && nx.k === 'c' && nx.p === u.p) continue;
      var soft = eiSound(nx), edge = j === 0 || !nx || nx.k === 'x' || (pv && pv.k !== 'v');
      switch (u.p) {
        case 'γ': s = soft ? 'y' : 'gh'; break;
        case 'χ': s = soft ? 'h' : 'kh'; break;
        case 'σ': s = nx && nx.k === 'c' && VOICED[nx.p] ? 'z' : 's'; break;
        case 'μπ': s = edge ? 'b' : 'mb'; break;
        case 'ντ': s = edge ? 'd' : 'nd'; break;
        case 'γκ': s = edge ? 'g' : 'ng'; break;
        case 'γγ': s = j === 2 && /^συγγ/.test(lw) && nx && nx.k === 'c' ? 'ngh' : 'ng'; break;     // συγγραφέας singhraféas
        case 'γχ': s = soft ? 'nh' : 'nkh'; break;
        case 'γξ': s = 'nks'; break;
        case 'τσ': s = 'ts'; break;
        case 'τζ': s = 'dz'; break;
        default: s = C[u.p] || u.p;
      }
      out += s;
    }
    return out;
  }

  /* Words the rules would get wrong, checked in Wiktionary (research-script.md 2.6): a full i
   * where the rules glide, ντ said nt in a loan, γγ said gh. Keyed by the word as written. */
  var WORDS = {
    'συγγνώμη': 'sighnómi', 'αύριο': 'ávrio', 'τριάντα': 'triánda', 'κύριος': 'kírios', 'κύριε': 'kírie', 'στάδιο': 'stádhio',
    'αεροδρόμιο': 'aerodhrómio', 'ενέργεια': 'enéryia', 'βίντεο': 'vídeo', 'ίντερνετ': 'ínternet', 'καλιφόρνια': 'kalifórnia',
    'γυμναστήριο': 'yimnastírio', 'κτίριο': 'ktírio', 'μυστήριο': 'mistírio', 'βιολογία': 'violoyía', 'εύβοια': 'évia', 'ευφυής': 'efiís',
    'συγγραφέας': 'singhraféas'
  };
  /* Capitals carry no tonos: ΑΘΗΝΑ is found by its bare key. Words told apart only by the
   * tonos give no stress (ΠΟΤΕ). The app adds its own words with EL.know(list). */
  var KNOWN = {};
  function know(list) {
    [].concat(list || []).forEach(function (w) {
      var lw = nfc(String(w || '')).toLowerCase(), k = strip(lw);
      if (!k || /\s/.test(k)) return;
      if (KNOWN[k] === undefined || KNOWN[k] === lw) KNOWN[k] = lw;
      else KNOWN[k] = null;
    });
  }
  know(Object.keys(WORDS));
  PAIRS.forEach(function (p) { know([p[0], p[2]]); });

  /* One word in sound letters. */
  function translitWord(raw, opt) {
    var nf = nfc(raw), lw = nf.toLowerCase(), caps = isAllCaps(nf);
    if (caps && KNOWN[strip(lw)]) lw = KNOWN[strip(lw)];
    var out = WORDS[lw] != null && !(opt && opt.noGlide) ? WORDS[lw] : render(cut(lw), lw, opt);
    if (!caps && nf.charAt(0) !== lw.charAt(0)) out = out.charAt(0).toUpperCase() + out.slice(1);
    return out;
  }
  /* A line in sound letters, word by word (research-script.md 2.3). The stressed vowel takes an
   * acute wherever Greek writes a tonos (both, in το όνομά μου). ; becomes ? and · becomes ;.
   * Apostrophes stay (σ' αγαπώ s' aghapó). Digits, 3ος and dotted abbreviations (κ.λπ.) are left alone. */
  function translit(s, opt) {
    s = nfc(String(s || ''));
    var out = s.replace(RUN, function (w, at, all) {
      var before = all.charAt(at - 1), after = all.charAt(at + w.length);
      if (/\d/.test(before)) return w;
      if (after === '.' && (before === '.' || new RegExp('^[' + GREEK + ']').test(all.charAt(at + w.length + 1)))) return w;
      return translitWord(w, opt);
    });
    return out.replace(/[;·]/g, function (c) { return c === ';' ? '?' : ';'; });
  }

  /* ---- syllables, stress and the accent gate ----------------------------------------------- */
  function syllables(w) {
    var lw = nfc(String(w || '')).toLowerCase(), U = cut(lw), n = 0;
    for (var j = 0; j < U.length; j++) if (U[j].k === 'v' && !isGlide(U, j)) n++;
    return n;
  }
  /* The index of the (first) letter that carries the tonos, in the NFC lower-case word; -1 if none. */
  function stressOf(w) {
    var lw = nfc(String(w || '')).toLowerCase();
    for (var i = 0; i < lw.length; i++) if (info(lw.charAt(i)).t) return i;
    return -1;
  }
  /* One-syllable words that keep a tonos to tell them from another word. */
  var MONO = { 'ή': 1, 'πού': 1, 'πώς': 1 };
  /* One-syllable words whose vowels are written as two groups (synizesis): they never take a tonos (μια, not μιά).
   * Any other word of one syllable but two vowel groups (τριών, σκιά, βιο-) may carry it. Built from ellinika/data. */
  var SYNIZ = {}; ('μια μιας γεια πια πιο δυο γιος γιο γιου γιε γιοι γιους γιων ποιος ποια ποιο ποιον ποιοι ποιες ποιους ποιων ποιας ποιου').split(' ').forEach(function (w) { SYNIZ[w] = 1; });
  function vowelGroups(w) { var U = cut(nfc(String(w || '')).toLowerCase()), n = 0; for (var j = 0; j < U.length; j++) if (U[j].k === 'v') n++; return n; }
  /* Syllables from the stressed vowel to the end of the word, as pronounced (1 = last, 2 = second from last, 3 = antepenult);
   * 0 if no tonos. Unstressed ι/υ between a consonant and a vowel glide (χέρια = χέ-ρια); a word the translit lists as
   * not gliding (αύριο, κύριος) counts every vowel; an unstressed ει/οι before a vowel keeps two (οικογένεια: γέ-νει-α, as
   * Greek writes οικογένειά μου). */
  function stressFromEnd(w) {
    var lw = nfc(String(w || '')).toLowerCase(), U = cut(lw), j, n = 0, at = -1, plain = WORDS[lw] != null;
    for (j = 0; j < U.length; j++) if (U[j].k === 'v' && U[j].s) { at = j; break; }
    if (at < 0) return 0;
    for (j = at; j < U.length; j++) if (U[j].k === 'v') {
      n++;
      if (j > at && !plain && /^(ι|η|υ)$/.test(U[j].p) && isGlide(U, j)) n--;   /* ει, οι: -εια stays two, as Greek writes οικογένειά μου */
    }
    return n;
  }
  /* Verb forms, to tell Ο γείτονας μου είπε (the pronoun belongs to the verb after it) from η οικογένεια μου. */
  var VSET = null, VSETN = -1;
  function isVerbForm(w) {
    var g = typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : {}), V = g.EL_VERBS, lw = nfc(String(w || '')).toLowerCase();
    if (V && V.length) {
      if (!VSET || VSETN !== V.length) {
        VSET = {}; VSETN = V.length;
        (function walk(o) { if (typeof o === 'string') o.split(/\s+/).forEach(function (x) { VSET[nfc(x).toLowerCase()] = 1; }); else if (o && typeof o === 'object') Object.keys(o).forEach(function (k) { walk(o[k]); }); })(V);
      }
      if (VSET[lw]) return true;
    }
    return /(ω|εις|ει|ουμε|ετε|ουν|ουνε|άμε|ατε|σα|σες|σε|ψα|ψε|ξα|ξε|σαμε|σατε|σαν|κα|κε|καν|ομαι|εσαι|εται|όμαστε|εστε|ονται)$/.test(lw) || /^[έή].*[εα]$/.test(lw) || /^(είπε|είδε|είπα|είδα|ήρθε|ήρθα|έδωσε|έδωσα|έφερε|έφερα|έχει|έχω|είναι|ξέρω|θέλω|μπορώ|πρέπει|αρέσει|λείπει)$/.test(lw);
  }
  /* Words after which a word stressed three syllables from the end takes a second tonos. */
  var ENCLITIC = { 'μου': 1, 'σου': 1, 'του': 1, 'της': 1, 'μας': 1, 'σας': 1, 'τους': 1 };
  /* Every weak pronoun: a word stressed on the third syllable from the end (or an imperative, διάβασέ το) takes a second
   * tonos before any one of them. */
  var WEAK = { 'με': 1, 'σε': 1, 'τον': 1, 'την': 1, 'τη': 1, 'το': 1, 'μας': 1, 'σας': 1, 'τους': 1, 'τις': 1, 'τα': 1, 'μου': 1, 'σου': 1, 'του': 1, 'της': 1 };
  /* After a word stressed on its second syllable from the end and before another weak pronoun, the first weak pronoun
   * may take a tonos itself (δώσε μού το, φέρε μού τα); δώσε μου το, without it, is common in print and passes too. */
  var WEAK2 = { 'τον': 1, 'την': 1, 'τη': 1, 'το': 1, 'τους': 1, 'τις': 1, 'τα': 1 };
  /* Accent faults in learner text: [{ w, why }], why one of
   * 'none' (two syllables or more and no tonos), 'mono' (a one-syllable word with a tonos it
   * should not have), 'two' (two accents not before a weak pronoun: μου, σου, το, τον...), 'caps' (a tonos in a word
   * written all in capitals). */
  function accentFaults(s) {
    var bad = [], list = [];
    nfc(String(s || '')).replace(RUN, function (w, at, all) {
      var before = all.charAt(at - 1), after = all.charAt(at + w.length), rest = all.slice(at + w.length);
      if (/\d/.test(before) || (after === '.' && before === '.')) return w;
      var nm = /^[ \t]+([\p{L}]+)/u.exec(rest), nx = nm ? nm[1].toLowerCase() : '', tail = nm ? rest.slice(nm[0].length) : '', clit = false, warn = false;
      if (nm && !/^\d/.test(nx)) {
        var amb = /^(του|της|τους|το|τα|τον|την|τις)$/.test(nx);
        if (/^(μου|σου|μας|σας)$/.test(nx) || (amb && !/^[ \t]*[\p{L}\p{M}\d_]/u.test(tail))) {
          var nn = /^[ \t]+([\p{L}\p{M}]+)/u.exec(tail), nd = /^[ \t]+\d/.test(tail);
          if (!nd) { clit = true; if (nn && isVerbForm(nn[1])) warn = true; }
        }
      }
      list.push({ w: w, clit: clit, warn: warn, elided: after === '\'' || after === '’' || before === '\'' || before === '’', oti: /^ό$/i.test(w) && /^,\s?τι/i.test(all.slice(at + 1, at + 5)) });
      return w;
    });
    list.forEach(function (x, i) {
      var w = x.w, lw = w.toLowerCase(), n = nfd(lw).replace(/[^́]/g, '').length, syl = syllables(w);
      if (isAllCaps(w)) { if (n) bad.push({ w: w, why: 'caps' }); return; }
      if (n === 0 && syl >= 2) bad.push({ w: w, why: 'none' });
      else if (n === 1 && syl < 2 && !MONO[lw] && (SYNIZ[strip(lw)] || vowelGroups(w) < 2) && !x.elided && !x.oti && !(ENCLITIC[strip(lw)] && i > 0 && list[i + 1] && WEAK2[list[i + 1].w.toLowerCase()])) bad.push({ w: w, why: 'mono' });
      else if (n === 1 && stressFromEnd(w) >= 3 && x.clit) { var f = { w: w, why: 'enclitic' }; if (x.warn) f.warn = true; bad.push(f); }
      else if (n === 2 && !(list[i + 1] && WEAK[list[i + 1].w.toLowerCase()])) bad.push({ w: w, why: 'two' });
      else if (n > 2) bad.push({ w: w, why: 'two' });
    });
    return bad;
  }
  /* Polysyllabic words with no tonos (the same question Svobodno's gate asks). */
  function unstressed(s) { return accentFaults(s).filter(function (x) { return x.why === 'none'; }).map(function (x) { return x.w; }); }

  /* A word or line in capitals, as on a sign: the tonos dropped, the diaeresis kept, and added
   * where the dropped tonos was keeping a pair apart (τσάι ΤΣΑΪ, ρολόι ΡΟΛΟΪ, Μαΐου ΜΑΪΟΥ). */
  function caps(s) {
    var lw = nfc(String(s || '')).toLowerCase(), out = '';
    for (var i = 0; i < lw.length; i++) {
      var f = info(lw.charAt(i)), p = i ? info(lw.charAt(i - 1)) : null, c = f.b;
      if (!ID[c] && VOW.indexOf(c) === -1) { out += lw.charAt(i); continue; }
      var split = f.d || (p && p.t && /[ιυ]/.test(c) && VPAIR.test(p.b + c));
      out += split ? nfc(c + DIA) : c;
    }
    return out.toUpperCase();
  }

  /* ---- what a word needs: letters, sound rules, lesson ------------------------------------- */
  /* The letter ids of a word or line (each once), in order of first use. */
  function letters(s) {
    var out = [], lw = nfc(String(s || '')).toLowerCase();
    for (var i = 0; i < lw.length; i++) { var id = ID[info(lw.charAt(i)).b]; if (id && out.indexOf(id) === -1) out.push(id); }
    return out;
  }
  /* The sound rules (data/abc.js ids) a word needs before its sound follows from its spelling.
   * 'loan' for words the rules get wrong (the override list). */
  function rules(s) {
    var r = {}, list = nfc(String(s || '')).match(RUN) || [];
    list.forEach(function (w, wi) {
      var lw = w.toLowerCase(), U = cut(lw), n = nfd(lw).replace(/[^́]/g, '').length;
      if (WORDS[lw]) r.loan = 1;
      if (n || syllables(lw) > 1) r.tonos = 1;
      if (n > 1) r.enclitic = 1;
      if (isAllCaps(w)) r.caps = 1;
      U.forEach(function (u, j) {
        var nx = U[j + 1];
        if (u.k === 'c') {
          if (DOUBLE[u.p] && nx && nx.p === u.p) r.double = 1;
          if (u.fin) r.final = 1;
          if (u.p === 'χ' && eiSound(nx)) r.khsoft = 1;
          if (u.p === 'γ' && eiSound(nx)) r.gsoft = 1;
          if (u.p === 'δ' || u.p === 'θ') r.th2 = 1;
          if (u.p === 'σ' && nx && nx.k === 'c' && VOICED[nx.p]) r.sz = 1;
          if (/^(μπ|ντ|γκ)$/.test(u.p)) r.mb = 1;
          if (/^(γγ|γχ|γξ)$/.test(u.p)) r.ng = 1;
          if (/^(τσ|τζ)$/.test(u.p) && !u.fin) r.tsdz = 1;            // a final τς reads as t and s: σορτς
          if (u.p === 'ξ' || u.p === 'ψ') r.kps = 1;
          return;
        }
        if (u.k !== 'v') return;
        if (u.p === 'η' || u.p === 'υ') r.isound = 1;
        if (u.p === 'ω') r.osound = 1;
        if (u.p === 'αι') r.ai = 1;
        if (/^(ει|οι|υι)$/.test(u.p)) r.eioi = 1;
        if (u.p === 'ου') r.ou = 1;
        if (avev(u)) r.avev = 1;
        if (u.d) r.split = 1;
        // a tonos on the first letter breaks a pair: τσάι, ρολόι, κέικ
        if (u.s && u.p.length === 1 && /[αεου]/.test(u.p) && nx && nx.k === 'v' && nx.p.length === 1 && VPAIR.test(u.p + nx.p)) r.split = 1;
        if (isGlide(U, j)) r.glide = 1;
      });
    });
    delete r.kps;
    return Object.keys(r);
  }
  /* The lesson of the letters course after which a word or line can be read: the latest of
   * its letters and its sound rules (research-script.md 2.7). */
  function lesson(s) {
    var n = 1;
    letters(s).forEach(function (id) { n = Math.max(n, LETTER_LESSON[id] || 1); });
    rules(s).forEach(function (r) { if (RULE_LESSON[r]) n = Math.max(n, RULE_LESSON[r]); });
    return n;
  }

  var EL = {
    TONOS: TONOS, ACUTE: TONOS, DIAERESIS: DIA, ALPHABET: ALPHABET, PAIRS: PAIRS, HOMOPHONES: HOMOPHONES, WORDS: WORDS,
    LETTER_LESSON: LETTER_LESSON, RULE_LESSON: RULE_LESSON,
    normalize: normalize, normalise: normalize, key: key, strip: strip, loose: loose, hasMarks: hasMarks, fade: fade,
    check: check, slip: slip, note: note, translit: translit, stressOf: stressOf, unstressed: unstressed, accentFaults: accentFaults,
    syllables: syllables, letters: letters, rules: rules, lesson: lesson, idOf: idOf, know: know, finalSigma: finalSigma, isAllCaps: isAllCaps, caps: caps,
    special: function (b) { return WORDS[nfc(String(b || '')).toLowerCase()] != null; },
    fromApostrophe: fromApostrophe
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = EL;
  else root.EL = EL;
})(this);
