/* DESK Levantine adapter (Ṭalāqa, urban Arabic of Amman). docs/levantine/PLAN.md: Desk code and the adapter, Typed answers, Transliteration and how it fades.
 * Typed answers: Arabic script with variants (marks never count; ʔ g q letters, interdentals, ة ه, ـو ـوا, ع على, the future word), or Latin letters
 * in any common way, always accepted: the answer is compared with the line through the reader (window.LevRead, lib/read.js), so no Latin answer lists are needed.
 * Verb tables come from the data of the look-up and, where a verb has none, from the conjugator (window.LevConj, lib/conj.js). */
(function () {
  'use strict';
  var AR = window.AR, R = window.LevRead, C = window.LevConj, SCRIPT = /[ؠ-ي]/;
  var PUNCT = /[.,;:!?¿¡"“”„«»()…؟،؛…]/g;
  function isScript(s) { return SCRIPT.test(s); }
  function latinOnly(s) { s = String(s || ''); return /[a-z0-9]/i.test(s.normalize('NFD')) && !SCRIPT.test(s); }
  function clean(s) { return String(s == null ? '' : s).replace(PUNCT, ' ').replace(/[ \s]+/g, ' ').trim(); }

  /* ---- Arabic script: marks never count; the variants of everyday spelling are folded before comparing ---- */
  function foldScript(s) {
    s = clean(AR.strip(String(s))).replace(/ـ/g, '');
    s = s.replace(/(^|\s)على(?=\s*ال)/g, '$1ع').replace(/(^|\s)(?:راح|رح)(?=\s|$)/g, '$1ح');
    s = s.replace(/[قگڨءأإآٱ]/g, 'ا').replace(/ث/g, 'ت').replace(/ذ/g, 'د').replace(/ظ/g, 'ض').replace(/ؤ/g, 'و').replace(/ئ/g, 'ي').replace(/ى/g, 'ي').replace(/ة/g, 'ه');
    s = s.replace(/وا(?=\s|$)/g, 'و').replace(/(^|\s)(بي)(?=[^\s]{3})/g, '$1ب');
    s = s.replace(/و(?=\s|$)/g, 'ه').replace(/ا+/g, 'ا');
    return s.replace(/\s+/g, ' ').trim();
  }
  function spaceless(s) { return foldScript(s).replace(/\s+/g, ''); }
  /* ---- Latin: the loose fold of the reader, word by word ---- */
  function foldLatin(s) { return clean(String(s).normalize('NFC')).split(' ').map(function (w) { return R.fold(w); }).filter(Boolean).join(' '); }
  function fold(s) { s = String(s == null ? '' : s); return isScript(s) ? foldScript(s) : foldLatin(s).toLowerCase(); }

  var QNOTE = 'Right. Many men in Amman say g here; ʔ is right for everyone.';
  function band() { var c = Desk.currentChapter && Desk.currentChapter(); return c && c.band || 'A1'; }
  /* a Latin answer is read by the reader against the marked script of every accepted answer, and by its fold against the line's tr */
  function readsAs(x, given) { try { return R.matches(clean(x), clean(given), { loose: true }); } catch (e) { return false; } }
  function trOf(it) { return [].concat(it.tr || []).filter(Boolean); }
  function latinHit(given, it) {
    var acc = [it.x].concat(it.alts || []).filter(Boolean), i, a;
    for (i = 0; i < acc.length; i++) { a = acc[i]; if (isScript(a) ? (AR.hasMarks(a) || !/[ً-ْ]/.test(a)) && readsAs(a, given) : foldLatin(a) === foldLatin(given)) return a; }
    var t = trOf(it), g = foldLatin(given);
    for (i = 0; i < t.length; i++) if (foldLatin(t[i]) === g) return it.x;
    return null;
  }
  function allowed(it) { return !it.script && !(it.dict && /^(B1|B2|C1)$/.test(band())); }
  function gSaid(given, it) {
    var g = latinOnly(given) ? R.normTr(given).replace(/gh/g, '') : '', t = trOf(it).map(function (x) { return R.normTr(x).replace(/gh/g, ''); }).join(' ');
    if (g && /g/.test(g) && !/g/.test(t) && /ʔ|q/.test(t + ' ' + (it.x || '')) || !g && /[گڨ]/.test(given) && /ق/.test(it.x || '')) return true;
    return false;
  }
  function grade(given, it) {
    var g = String(given == null ? '' : given).trim(), acc = [it.x].concat(it.alts || []).filter(Boolean);
    if (!g) return { ok: false, near: false, note: '' };
    if (latinOnly(g)) {
      if (!allowed(it)) return { ok: false, near: false, note: it.dict ? 'Type what you hear in Arabic letters.' : 'Type it in Arabic letters. The letters are under the box.' };
      if (latinHit(g, it)) return { ok: true, near: false, note: gSaid(g, it) ? QNOTE : '' };
      return { ok: false, near: false, note: '' };
    }
    var fg = foldScript(g), sg = spaceless(g), i, a;
    for (i = 0; i < acc.length; i++) {
      a = acc[i]; if (!isScript(a)) continue;
      if (clean(AR.strip(a)) === clean(AR.strip(g)) || foldScript(a) === fg || spaceless(a) === sg) return { ok: true, near: false, note: gSaid(g, it) ? QNOTE : '' };
    }
    for (i = 0; i < acc.length; i++) if (!isScript(acc[i]) && foldLatin(acc[i]) === foldLatin(g)) return { ok: true, near: false, note: '' };
    return { ok: false, near: false, note: '' };
  }

  /* ---- a needle (a word or phrase of the data, in either script) in what was written: with w-, b-, la-, ʕa-, il- in front ---- */
  var PRE_S = /^(?:[وف]?(?:بال|لل|وال|فال|عال|هال|ال|[بلعهك])?)/;
  function holds(text, needle) {
    var nd = String(needle).trim(); if (!nd) return false;
    if (isScript(text) || isScript(nd)) {
      var tk = clean(String(text)).split(' ').filter(Boolean), nk = foldScript(nd).split(' ').filter(Boolean), t = tk.map(foldScript), i, k;
      if (isScript(nd) && isScript(text)) {
        for (i = 0; i + nk.length <= t.length; i++) { var ok = true; for (k = 0; k < nk.length && ok; k++) { var w = t[i + k]; ok = w === nk[k] || (k === 0 && w.length > nk[k].length && (w.replace(PRE_S, '') === nk[k] || w.replace(/^[وف]/, '') === nk[k])); } if (ok) return true; }
        return false;
      }
    }
    if (latinOnly(text) && isScript(nd)) {
      var ws = clean(text).split(' ').filter(Boolean), n = clean(nd).split(' ').length, i2, j, pre, cand;
      var PRE = ['', 'w', 'wi', 'wa', 'b', 'bi', 'ba', 'bu', 'bil', 'la', 'li', 'lal', 'ʕa', 'ʕal', 'il', 'l', 'ʕala', 'fi', 'f', 'ha', 'hal'], P1 = ['w', 'wi', 'wa', 'f', 'fi'], P2 = ['b', 'bi', 'ba', 'bu', 'bil', 'la', 'li', 'lal', 'ʕa', 'ʕal', 'il', 'l', 'ha', 'hal'];
      P1.forEach(function (p1) { P2.forEach(function (p2) { PRE.push(p1 + p2); }); });   /* w- and then b-, la-, il-: وبدرس wbadrus */
      for (i2 = 0; i2 + n <= ws.length; i2++) for (j = 0; j < PRE.length; j++) {
        cand = ws.slice(i2, i2 + n); pre = PRE[j]; var first = R.normTr(cand[0]);
        if (pre && first.indexOf(R.normTr(pre)) !== 0) continue; cand[0] = pre ? first.slice(R.normTr(pre).length) : cand[0]; cand[0] = cand[0].replace(/^(sh|[tdrzsnlṣḍṭẓ])\1/, '$1'); if (!cand[0]) continue;   /* the article before a sun letter is said as its doubling: bish-shahr, ʕad-daraj */
        if (readsAs(nd, cand.join(' '))) return true;
      }
      return false;
    }
    if (latinOnly(nd)) { var a = foldLatin(' ' + text + ' '), b = foldLatin(nd); return !!b && (' ' + a + ' ').indexOf(' ' + b + ' ') >= 0 || a.replace(/ /g, '').indexOf(b.replace(/ /g, '')) >= 0; }
    return false;
  }

  /* ---- verbs: the tables of a verb (data of the look-up, else the conjugator) ---- */
  var P = [['ana', 'I'], ['inta', 'you (to a man)'], ['inti', 'you (to a woman)'], ['huwwe', 'he'], ['hiyye', 'she'], ['iḥna', 'we'], ['intu', 'you all'], ['humme', 'they']];
  function forms(v) {
    var f = v.f || {};
    if (f.past && f.pres) return f;
    if (C && v.past && v.pres) { try { return C.conj({ past: v.past, pres: v.pres, form: v.form || 'I' }); } catch (e) { /* none */ } }
    return f;
  }
  function rows(o, ps) { return o ? (ps || P).filter(function (p) { return o[p[0]]; }).map(function (p) { return [p[1], o[p[0]]]; }) : []; }
  var TENSES = function (v) {
    var f = forms(v), fut = {}; if (f.subj) Object.keys(f.subj).forEach(function (k) { fut[k] = 'raḥ ' + f.subj[k]; });
    var ap = f.ap ? [['participle, man', f.ap.m], ['participle, woman', f.ap.f], ['participle, they', f.ap.pl]].filter(function (r) { return r[1]; }) : [];
    return [{ id: 'past', name: 'Past', te: 'الماضي', rows: rows(f.past) }, { id: 'pres', name: 'The b- present (I do, I am doing)', te: 'بِ', rows: rows(f.pres) },
      { id: 'subj', name: 'Bare present, after biddi, lāzim, mumkin', te: 'بدون بِ', rows: rows(f.subj) }, { id: 'fut', name: 'Future with raḥ', te: 'رَح', rows: rows(fut) },
      { id: 'imp', name: 'Command', te: 'الأمر', rows: rows(f.imp, [['inta', 'to a man'], ['inti', 'to a woman'], ['intu', 'to two or more']]) },
      { id: 'part', name: 'Active participle (am doing, has done)', te: 'اسم الفاعل', rows: ap }];
  };

  Desk.lang = Desk.lite({
    conj: { tenses: TENSES },
    /* Latin forms of every word and verb are in the index too, so a sound typed in Latin finds its word */
    extra: function (idx, add) {
      idx.list.forEach(function (e) {
        var w = e.word, v = e.verb;
        if (w) { ['tr', 'plTr', 'fTr'].forEach(function (k) { if (w[k]) add(w[k], { e: e, path: [k] }); }); }
        if (v) { if (v.tr) add(v.tr, { e: e }); if (v.prTr) add(v.prTr, { e: e, path: ['pres'] }); }
      });
    },
    code: 'lev', name: 'Arabic (Amman)', bcp: 'ar-JO', dir: 'rtl', app: 'arabiya', appName: 'Ṭalāqa', glob: 'AR', dataGlob: 'LEV', dataBase: 'data/', audioFile: 'audio.js', audioBase: 'https://matt-mccrea.github.io/fluidez-audio-lev/', audioSuffix: '|lev', text: AR,
    accents: 'ʔ ʕ ḥ ṣ ḍ ṭ ẓ ā ē ī ō ū ء أ إ ا ب ت ث ج ح خ د ذ ر ز س ش ص ض ط ظ ع غ ف ق ك ل م ن ه ة و ؤ ي ئ ى ؟ ،'.split(' '), nearNote: 'Right, but look at the spelling',
    bare: function (s) { s = String(s); return isScript(s) ? AR.loose(s) : foldLatin(s).replace(/ /g, ''); },
    prefixes: function (k) {
      var out = []; [/^(?:و|ف)/, /^(?:وال|فال|بال|كال|عال|لال|هال)/, /^ال/, /^لل/, /^(?:ب|ل|ع|ه)/].forEach(function (r) { if (r.test(k) && k.replace(r, '').length > 1) out.push(k.replace(r, '')); });
      [/(?:ني|لي|لك|له|ها|نا|كم|هم|ي|ك|ه)$/].forEach(function (r) { var b = k.replace(r, ''); if (b !== k && b.length > 1) { out.push(b); out.push(b + 'ه'); } });
      return out.filter(function (x, i, a) { return a.indexOf(x) === i; });
    },
    path: function (p) { var t = { tr: 'its sound', plTr: 'its plural, said', fTr: 'its feminine, said', pl: 'plural', f: 'feminine', pres: 'the b- present' }; return t[p[0]] || ''; },
    info: function (h) {
      var w = h.e.word, v = h.e.verb;
      if (w) return [w.tr, w.pl ? 'plural ' + w.pl + (w.plTr ? ' (' + w.plTr + ')' : '') : '', w.f ? 'feminine ' + w.f + (w.fTr ? ' (' + w.fTr + ')' : '') : '', w.msa && w.msa !== w.lev && band() !== 'A1' ? 'Standard: ' + w.msa : ''].filter(Boolean).join('. ');
      return v ? [v.tr ? v.tr : '', 'verb, form ' + (v.form || 'I'), v.prTr ? 'present ' + v.prTr : ''].filter(Boolean).join(', ') : '';
    },
    table: function () { return null; }
  });
  var lang = Desk.lang;
  lang.fold = fold;
  lang.grade = grade;
  lang.latin = { only: latinOnly, match: function (given, it) { return latinHit(given, it); }, best: function (given, acc) { var h = latinHit(given, { x: (acc || [])[0], alts: (acc || []).slice(1) }); return h && isScript(h) ? h : (acc || []).filter(isScript)[0] || h; }, typed: foldLatin };
  lang.holds = holds;

  /* ---- what a writing check or a scene turn asks for: a word or phrase in either script, with w-, b-, la-, ʕa-, il- in front ---- */
  function hasAny(any, text) { return (any || []).some(function (x) { return x === '؟' ? /[?؟]/.test(text) : holds(text, x); }); }
  Desk.check = (function (check) { return function (c, text) {
    if (c.type === 'say') return { pass: hasAny(c.any, text), detail: '' };
    if (c.type === 'none') return { pass: !hasAny(c.any, text), detail: '' };
    if (c.type === 'contains' && c.any) return { pass: hasAny(c.any, text), detail: '' };
    if (c.type === 'containsAll' && c.all) return { pass: c.all.every(function (w) { return holds(text, w); }), detail: '' };
    return check(c, text);
  }; })(Desk.check);
  /* a question is one with its mark, or with a question word (shū, wēn, lēsh, kīf, ʔaddēsh, mīn, ēmta, hal) */
  lang.check = function (c, text) {
    if (c.type !== 'question') return { pass: true, detail: '' };
    return { pass: /[?؟]/.test(text) || ['شو', 'وين', 'ليش', 'كيف', 'اديش', 'مين', 'ايمتى', 'امتى', 'كم', 'شوو', 'هل'].some(function (w) { return holds(text, w); }) || /\b(shu|shū|wen|wēn|lesh|lēsh|kif|kīf|addesh|ʔaddēsh|min|mīn|emta|ēmta|kam|hal)\b/i.test(foldLatinWords(text)), detail: '' };
  };
  function foldLatinWords(t) { return String(t).normalize('NFC').toLowerCase(); }

  /* ---- Latin letters under the lines: by band and by part (PLAN: Fading, by band and part) ---- */
  lang.latinMode = function (c, part, el) {
    var b = (c && c.band) || 'A1';
    if (el && el.closest && el.closest('.fb')) return 'show';
    if (part === 'test' || el && el.closest && el.closest('.set,.board')) return b === 'A1' ? 'show' : 'off';
    if (part === 'lesson' || !part) {
      if (el && el.closest && el.closest('.words2')) return b === 'B2' ? 'off' : 'show';
      return b === 'A1' || b === 'A2' ? 'show' : b === 'B1' ? 'tap' : 'off';
    }
    return b === 'A1' ? 'show' : 'tap';
  };
  /* the sound line of a line the data does not give a tr for: the lexicon word by word, never computed from the marks */
  var SND = null;
  function sndIndex() {
    if (SND || !window.LEV_WORDS) return SND;
    SND = Object.create(null); window.LEV_WORDS.forEach(function (w) { var k = AR.loose(w.lev); if (k && w.tr && !SND[k]) SND[k] = w.tr; }); return SND;
  }
  lang.sound = function (x) {
    var S = sndIndex(); if (!S) return '';
    var ws = clean(String(x).replace(/_{2,}/g, ' ')).split(' ').filter(Boolean), out = [];
    for (var i = 0; i < ws.length; i++) { var k = AR.loose(ws[i]); if (!S[k]) return ''; out.push(S[k]); }
    return out.join(' ');
  };
  lang.letters = /^a1-0[1-4]-3$/;
  lang.keySounds = { 'ء': 'ʔ', 'أ': 'ʔa', 'إ': 'ʔi', 'ا': 'ā', 'ب': 'b', 'ت': 't', 'ث': 's', 'ج': 'j', 'ح': 'ḥ', 'خ': 'kh', 'د': 'd', 'ذ': 'z', 'ر': 'r', 'ز': 'z', 'س': 's', 'ش': 'sh', 'ص': 'ṣ', 'ض': 'ḍ', 'ط': 'ṭ', 'ظ': 'ẓ', 'ع': 'ʕ', 'غ': 'gh', 'ف': 'f', 'ق': 'ʔ, g', 'ك': 'k', 'ل': 'l', 'م': 'm', 'ن': 'n', 'ه': 'h', 'ة': 'e, a', 'و': 'w, ū, ō', 'ؤ': 'ʔ', 'ي': 'y, ī, ē', 'ئ': 'ʔ', 'ى': 'ā' };
  lang.typeNote = 'Type in Arabic or Latin letters. Vowel marks, dots and lines are never needed; 2, 3, 7 and 5 are fine.';
  lang.typeNoteScript = 'Type in Arabic letters. Vowel marks are never needed.';
  lang.typeNoteFor = function (b, part) { return /^(B1|B2|C1)$/.test(b || '') && part === 'listen' ? lang.typeNoteScript : lang.typeNote; };

  /* vowel marks in what is read, by band: the MSA desk's rule, unchanged (docs/arabic/PLAN.md) */
  lang.fadeLabel = 'Show vowel marks';
  lang.fade = function (c, it, part) {
    if (!/^(story|texts|hear)$/.test(part) || !c || !AR) return null;
    if (c.band === 'B2' || c.band === 'C1') return function (w) { return AR.fade(w, 'bare'); };
    if (c.band !== 'B1') return null;
    var keep = {}; (c.keepMarks || []).concat(((it && it.keep) || []).map(function (w) { return AR.loose(w); })).forEach(function (k) { keep[k] = 1; });
    function kept(w) {
      var l = AR.loose(w).replace(/^([وف]?)لل/, '$1لال'), Pp = ['', 'و', 'ف'], Q = ['', 'ب', 'ل', 'ع', 'ه', 'س'], S = ['', 'ه', 'ها', 'هم', 'ك', 'كم', 'ني', 'نا', 'ي'], i, j, k, d, base, rest;
      for (i = 0; i < Pp.length; i++) for (j = 0; j < Q.length; j++) for (d = 0; d < 2; d++) {
        if (l.indexOf(Pp[i] + Q[j] + (d ? 'ال' : '')) !== 0) continue; base = l.slice((Pp[i] + Q[j] + (d ? 'ال' : '')).length);
        for (k = 0; k < S.length; k++) { if (S[k] && (base.length - S[k].length < 2 || base.slice(-S[k].length) !== S[k])) continue; rest = S[k] ? base.slice(0, -S[k].length) : base; if (rest.length > 1 && keep[rest]) return true; }
      }
      return false;
    }
    return function (w) { return kept(w) ? w : AR.fade(w, 'help'); };
  };
})();
