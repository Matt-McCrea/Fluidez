/* COPY of tools/lev/say.js made by tools/lev/sync-desk.js. Edit the original and run it again. */
/* The voice spelling (docs/levantine/PLAN.md, Checking item 5): turns a line's tr into the Arabic spelling the neural voices are sent, never the display spelling.
 *   say(tr, opts)   -> Arabic with full vowel marks; opts.profile names a set of choices below, opts.fix overrides single words
 *   node tools/lev/say.js <tr ...>   prints the spelling
 * What the plan settles and what it leaves to the listening panel:
 *   settled by measurement  ق gives q with every Jordanian voice, so ʔ is spelled with a hamza letter (أ at the start of a syllable, ء after a long vowel and at the end),
 *                           never ق; the learned q is ق; ث ذ ظ are never used (t d ḍ are spelled ت د ض, s z ẓ as س ز ظ), the voice reads what the letters say
 *   open until the panel    short vowels at the end of a word (a letter, as here by default, or the mark alone: profile marksOnly), g (گ is the profile's first try: starts voiced at once in Sana, to be confirmed by ear), the feminine -e (ة, ه with kasra or ي), ē and ō (a letter
 *                           with fatha or the long letter alone), v and p, and every misreading, which go in src/say-fix.json word by word
 * Profiles are those choices, so the panel can try each without touching the rules. say-fix.json: { "words": { "<tr word>": "<Arabic>" }, "profiles": {} }
 * Same code in node and in the desk build (window.LevSay). */
(function (root) {
'use strict';
const FATHA = 'َ', KASRA = 'ِ', DAMMA = 'ُ', SUKUN = 'ْ', SHADDA = 'ّ';
const PROFILES = {
  default: { g: 'گ', e: 'ة', a: 'ة', ee: 'ي', oo: 'و', v: 'ف', p: 'ب', finalLetters: true },
  gAsJim: { g: 'ج', e: 'ة', a: 'ة', ee: 'ي', oo: 'و', v: 'ف', p: 'ب', finalLetters: true },
  eAsHa: { g: 'گ', e: 'ِه', a: 'َه', ee: 'ي', oo: 'و', v: 'ف', p: 'ب', finalLetters: true },
  eAsYa: { g: 'گ', e: 'ِي', a: 'ة', ee: 'ي', oo: 'و', v: 'ف', p: 'ب', finalLetters: true },
  marksOnly: { g: 'گ', e: 'ة', a: 'ة', ee: 'ي', oo: 'و', v: 'ف', p: 'ب', finalLetters: false },
};
const CONS = { b: 'ب', t: 'ت', s: 'س', j: 'ج', ḥ: 'ح', d: 'د', r: 'ر', z: 'ز', ṣ: 'ص', ḍ: 'ض', ṭ: 'ط', ẓ: 'ظ', ʕ: 'ع', f: 'ف', q: 'ق', k: 'ك', l: 'ل', m: 'م', n: 'ن', h: 'ه', w: 'و', y: 'ي',
  sh: 'ش', kh: 'خ', gh: 'غ', 'č': 'تْش' };   // č (Irbid and rural k) is said as t + sh, the affricate the voices can make; no Arabic letter does it (چ is not in their alphabet); profile c overrides
const VOW = 'aiueoāīūēō', isV = c => VOW.includes(c);
const SHORT = { a: FATHA, i: KASRA, e: KASRA, u: DAMMA, o: DAMMA };
/* a word of tr (hyphens joined) -> [{ c: consonant (sh kh gh digraphs, a doubled one is two), v: the vowel after it }] ; a vowel at the start has c 'ʔ' */
function parse(w) {
  const out = []; let i = 0;
  if (isV(w[0])) out.push({ c: 'ʔ', v: w[i++] });
  while (i < w.length) {
    let c = w[i]; if (/^(sh|kh|gh)/.test(w.slice(i))) c = w.slice(i, i + 2);
    i += c.length; let v = ''; if (i < w.length && isV(w[i])) v = w[i++];
    out.push({ c, v });
  }
  return out;
}
/* the vowel after a consonant, as marks and letters */
function vowel(v, P, last, fem) {
  if (!v) return '';
  if (v === 'ā') return FATHA + 'ا';
  if (v === 'ī') return KASRA + 'ي';
  if (v === 'ū') return DAMMA + 'و';
  if (v === 'ē') return FATHA + P.ee + SUKUN;
  if (v === 'ō') return FATHA + P.oo + SUKUN;
  if (last && (v === 'e' || (v === 'a' && fem))) return P[v] === 'ة' ? 'ة' : P[v];
  if (last && P.finalLetters) return { a: FATHA + 'ا', i: KASRA + 'ي', e: FATHA + 'ة', u: DAMMA + 'و', o: DAMMA + 'و' }[v];
  return SHORT[v];
}
function word(w, P, fem) {
  const seg = parse(w), n = seg.length; let s = '';
  for (let k = 0; k < n; k++) {
    if (seg[k].skip) continue;
    const { c } = seg[k]; let v = seg[k].v, gem = false;
    if (c !== 'ʔ' && seg[k + 1] && seg[k + 1].c === c && !v) { gem = true; seg[k + 1].skip = true; v = seg[k + 1].v; }
    const last = (gem ? k + 1 : k) === n - 1, nextC = seg.slice(k + 1).find(x => !x.skip);
    if (c === 'ʔ') {                                           // the glottal stop: a hamza letter, never ق
      if (k === 0 && v === 'ā') { s += 'آ'; continue; }
      const seat = k === 0 ? (/[iе]/.test(v) ? 'إ' : 'أ') : 'أ';
      s += (v || !last ? seat : 'ء') + vowel(v, P, last, fem) + (!v && !last ? SUKUN : ''); continue;
    }
    const L = c === 'č' ? (P.c || CONS['č']) : c === 'g' ? P.g : c === 'v' ? P.v : c === 'p' ? P.p : CONS[c] || c;
    let after = vowel(v, P, last, fem);
    if (!v && nextC) after = SUKUN;
    s += L + (gem ? SHADDA : '') + after;
  }
  return s;
}
/* tr -> spelling. opts: profile, over (single choices), fix (src/say-fix.json), x (the marked script of the same line, so that a final -a is known to be ة) */
function say(tr, opts) {
  opts = opts || {}; const P = Object.assign({}, PROFILES[opts.profile || 'default'] || PROFILES.default, opts.over || {});
  const fixw = (opts.fix || {}).words || {}, xw = opts.x ? String(opts.x).split(/\s+/) : [];
  return String(tr).normalize('NFC').toLowerCase().replace(/[šḡḵ]/g, m => ({ š: 'sh', ḡ: 'gh', ḵ: 'kh' })[m]).replace(/ʾ/g, 'ʔ').replace(/[.,!?؟،;:]/g, ' ').split(/\s+/).filter(Boolean).map((w, i, all) => {
    const bare = w.replace(/-/g, ''); if (fixw[bare]) return fixw[bare];
    const fem = xw.length === all.length ? /ة$/.test(xw[i]) : /[^aiueoāīūēōʔ]a$/.test(bare) && false;
    return word(bare, P, fem);
  }).join(' ');
}
const API = { say, PROFILES, parse };
if (typeof module !== 'undefined' && module.exports) {
  module.exports = API;
  if (require.main === module) { const a = process.argv.slice(2); if (!a.length) { console.error('usage: node tools/lev/say.js <tr>   (a profile: --profile=eAsHa)'); process.exit(2); } const pf = a.find(x => /^--profile=/.test(x)); console.log(say(a.filter(x => !/^--/.test(x)).join(' '), { profile: pf && pf.split('=')[1] })); }
} else root.LevSay = API;
})(typeof window !== 'undefined' ? window : this);
