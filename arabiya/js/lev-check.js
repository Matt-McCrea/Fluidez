/* ============================================================================
 * LEV CHECK: typed answers of the Ammani track, by the Levantine desk's rules (docs/levantine/PLAN.md, Typed answers;
 * the same code as desk/lev/lang.js grade). Marks never count. Arabic script is folded before comparing (ʔ g q letters, the
 * interdentals, ة and ه, ـو and ـوا, ع and على, the future word, بي before the person); Latin letters are always accepted,
 * in any common way of writing them: the answer is read by the reader (js/lev-read.js, window.LevRead) against the marked
 * script of every accepted answer, and folded against their Latin. A ق typed as g is right, with a note.
 *   LevCheck.grade(given, { x, alts: [script], tr: [Latin] }) -> { ok, note }
 *   LevCheck.latin(s): is it typed in Latin letters?
 * ========================================================================== */
window.LevCheck = (function () {
  'use strict';
  var AR = window.AR, R = window.LevRead, SCRIPT = /[ؠ-ي]/;
  var PUNCT = /[.,;:!?¿¡"“”„«»()…؟،؛]/g;
  var QNOTE = 'Right. Many men in Amman say g here; ʔ is right for everyone.';
  function isScript(s) { return SCRIPT.test(s); }
  function latinOnly(s) { s = String(s || ''); return /[a-z0-9]/i.test(s.normalize('NFD')) && !SCRIPT.test(s); }
  function clean(s) { return String(s == null ? '' : s).replace(PUNCT, ' ').replace(/[ \s]+/g, ' ').trim(); }
  function foldScript(s) {
    s = clean(AR.strip(String(s))).replace(/ـ/g, '');
    s = s.replace(/(^|\s)على(?=\s*ال)/g, '$1ع').replace(/(^|\s)(?:راح|رح)(?=\s|$)/g, '$1ح');
    s = s.replace(/[قگڨءأإآٱ]/g, 'ا').replace(/ث/g, 'ت').replace(/ذ/g, 'د').replace(/ظ/g, 'ض').replace(/ؤ/g, 'و').replace(/ئ/g, 'ي').replace(/ى/g, 'ي').replace(/ة/g, 'ه');
    s = s.replace(/وا(?=\s|$)/g, 'و').replace(/(^|\s)(بي)(?=[^\s]{3})/g, '$1ب');
    s = s.replace(/و(?=\s|$)/g, 'ه').replace(/ا+/g, 'ا');
    return s.replace(/\s+/g, ' ').trim();
  }
  function spaceless(s) { return foldScript(s).replace(/\s+/g, ''); }
  function foldLatin(s) { return clean(String(s).normalize('NFC')).split(' ').map(function (w) { return R.fold(w); }).filter(Boolean).join(' '); }
  function readsAs(x, given) { try { return R.matches(clean(x), clean(given), { loose: true }); } catch (e) { return false; } }
  function gSaid(given, trs, x) {
    var g = latinOnly(given) ? R.normTr(given).replace(/gh/g, '') : '', t = trs.map(function (y) { return R.normTr(y).replace(/gh/g, ''); }).join(' ');
    return !!(g && /g/.test(g) && !/g/.test(t) && /ʔ|q/.test(t + ' ' + (x || '')) || !g && /[گڨ]/.test(given) && /ق/.test(x || ''));
  }
  function grade(given, it) {
    var g = String(given == null ? '' : given).trim(), acc = [it.x].concat(it.alts || []).filter(Boolean), trs = [].concat(it.tr || []).filter(Boolean), i, a;
    if (!g || !R || !AR) return { ok: false, note: '' };
    if (latinOnly(g)) {
      if (it.script) return { ok: false, note: 'Type it in Arabic letters.' };
      var fg0 = foldLatin(g);
      for (i = 0; i < acc.length; i++) { a = acc[i]; if (isScript(a) ? readsAs(a, g) : foldLatin(a) === fg0) return { ok: true, note: gSaid(g, trs, it.x) ? QNOTE : '' }; }
      for (i = 0; i < trs.length; i++) if (foldLatin(trs[i]) === fg0) return { ok: true, note: gSaid(g, trs, it.x) ? QNOTE : '' };
      return { ok: false, note: '' };
    }
    var fg = foldScript(g), sg = spaceless(g);
    for (i = 0; i < acc.length; i++) {
      a = acc[i]; if (!isScript(a)) continue;
      if (clean(AR.strip(a)) === clean(AR.strip(g)) || foldScript(a) === fg || spaceless(a) === sg) return { ok: true, note: gSaid(g, trs, it.x) ? QNOTE : '' };
    }
    return { ok: false, note: '' };
  }
  return { grade: grade, latin: latinOnly, fold: foldScript, foldLatin: foldLatin };
})();
