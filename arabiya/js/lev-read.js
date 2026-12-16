/* COPY of tools/lev/read.js made by tools/lev/build-phone.js. Edit the original and run it again. */
/* The reader (docs/levantine/PLAN.md, Checking item 4): marked Arabic script <-> the Latin scheme of the Levantine course.
 *   readings(x)          the Latin readings the letters and marks allow (capped), as a list
 *   pattern(x, opts)     a RegExp that a Latin line must match to be a reading of x
 *   matches(x, tr, opts) true if tr is a reading of x. opts.loose = the typed-answer fold (any common way of writing the Latin)
 *   markFrom(bare, tr)   bare script (Wiktionary's, with no marks) + its Latin -> the course's marked script, or null
 *   normTr(tr)           Wiktionary and everyday romanization -> the scheme (sh, kh, gh, ʔ, ʕ, no hyphens or spaces)
 *   fold(tr)             the loose fold of a Latin answer
 * Same code in node and in the desk (window.LevRead). Alternatives per letter are listed in CONS; what a mark allows is in vowel().
 * Marks are read leniently: a bare consonant allows any short vowel, because Latin answers and unmarked text both pass through here; the gate's own
 * mark rule (levCheck) is what insists on marks. */
(function (root) {
'use strict';
const MARKS = /[ً-ٰٟـ]/g;
const SUN = 'تثدذرزسشصضطظلن';
const CONS = {
  'ب': ['b', 'p'], 'ت': ['t'], 'ث': ['t', 's'], 'ج': ['j'], 'ح': ['ḥ'], 'خ': ['kh'], 'د': ['d'], 'ذ': ['d', 'z'], 'ر': ['r'], 'ز': ['z'], 'س': ['s'], 'ش': ['sh'],
  'ص': ['ṣ'], 'ض': ['ḍ'], 'ط': ['ṭ'], 'ظ': ['ẓ', 'ḍ', 'z'], 'ع': ['ʕ'], 'غ': ['gh'], 'ف': ['f', 'v'], 'ق': ['ʔ', 'g', 'q'], 'ك': ['k'], 'ل': ['l'], 'م': ['m'],
  'ن': ['n'], 'ه': ['h'], 'و': ['w'], 'ي': ['y'], 'ء': ['ʔ'], 'أ': ['ʔ'], 'إ': ['ʔ'], 'ؤ': ['ʔ'], 'ئ': ['ʔ'], 'پ': ['p'], 'چ': ['ch'], 'ڤ': ['v'], 'گ': ['g'], 'ڨ': ['g'],
};
const HAMZA = 'ءأإؤئآ', LONGL = 'اويى';
const SHORT = { a: ['a'], i: ['i', 'e'], u: ['u', 'o'], s: [''] };

/* Latin in -> the scheme: Wiktionary's š ḡ ḵ ṯ ḏ ǧ, ʾ ʿ, hyphens, spaces and punctuation */
function normTr(tr) {
  return String(tr).normalize('NFC').toLowerCase()
    .replace(/[ʾʼ’‘`]/g, 'ʔ').replace(/[ʿʻ]/g, 'ʕ').replace(/š/g, 'sh').replace(/ḡ|ġ/g, 'gh').replace(/ḵ|ẖ/g, 'kh').replace(/ṯ/g, 's').replace(/ḏ/g, 'z').replace(/ǧ/g, 'j').replace(/č/g, 'ch')
    .replace(/[\s\-‐–—'.,;:!?¿¡()\[\]"«»*~/_]+/g, '');
}
/* the typed-answer fold: dots, lines, digits, ʔ ʕ q g left out, ē ō and their spellings, doubles (made single by the pattern, see pattern) */
function fold(tr, dig, keepH) {
  let s = String(tr).normalize('NFC').toLowerCase().replace(/[ʾʼ’‘`ʿʻ]/g, 'ʔ');
  if (!keepH) s = s.split(/\s+/).map(w => w.replace(/([ae])h$/, '$1')).join(' ');   // a final h after -e or -a is typed for ة (ahweh); keepH: it is the ḥ of raḥ, sabāḥ
  s = normTr(s).replace(/[ʔʕq23']/g, '').replace(/7/g, 'h').replace(/5/g, 'kh').replace(/9/g, 's').replace(/6/g, 't').replace(/8/g, 'gh').replace(/g(?!h)/g, '')
    .replace(/[āâ]/g, 'a').replace(/[īî]/g, 'i').replace(/[ūû]/g, 'u').replace(/[ēê]/g, 'e').replace(/[ōô]/g, 'o')
    .replace(/ḥ/g, 'h').replace(/ṣ/g, 's').replace(/ḍ/g, 'd').replace(/ṭ/g, 't').replace(/ẓ/g, 'z');
  if (dig) s = s.replace(/ei|ai|ay|ey/g, 'e').replace(/ou|aw|ow/g, 'o');
  return s;
}

/* tokens of one script word: { ch, sh, v } with v = 'a' 'i' 'u' 's' (sukūn) or '' (no mark) */
function tokens(word) {
  const out = []; const s = word.normalize('NFC').replace(/ـ/g, '');
  for (const c of s) {
    if (c === 'ّ') { if (out.length) out[out.length - 1].sh = true; }
    else if (c === 'َ') { if (out.length) out[out.length - 1].v = 'a'; }
    else if (c === 'ِ') { if (out.length) out[out.length - 1].v = 'i'; }
    else if (c === 'ُ') { if (out.length) out[out.length - 1].v = 'u'; }
    else if (c === 'ْ') { if (out.length) out[out.length - 1].v = 's'; }
    else if (c === 'ٰ') { if (out.length) out[out.length - 1].dag = true; }
    else if (/[ً-ٍ]/.test(c)) { if (out.length) out[out.length - 1].tan = true; }   // tanwīn: only the fatḥa on or before a final alif (ʕafwan) is read; the token before it is marked
    else if (/[ء-يٱپچڤگڨ]/.test(c)) out.push({ ch: c === 'ٱ' ? 'ا' : c, sh: false, v: '', dag: false });
  }
  return out;
}
/* إنكليزي, إنجليزي said ʔinglīzi: the index of its ك or ج (after the article or one prefix letter), else -1 */
const loanIdx = T => { const m = /^((?:[وفبلك]?ال)|[بلكوف]?)[اإأ]ن[كج]لي?ز/.exec(T.map(t => t.ch).join('')); return m ? m[1].length + 2 : -1; };
const isLong = t => t && LONGL.includes(t.ch);
/* the lām of the article at index k: after its alif, which is the first letter or follows one prefix letter (b- l- k- f- w- ʕa- ha-) or w- and one of b- l- f- k- */
const artL = (T, k) => T[k] && T[k].ch === 'ل' && k > 0 && T[k - 1].ch === 'ا' && (k === 1 || (k === 2 && 'وفبكلعه'.includes(T[0].ch)) || (k === 3 && T[0].ch === 'و' && 'بلفك'.includes(T[1].ch)));
/* ي or و with no mark before an alif that is not the last letter is a consonant (y, w): عيادة ʕiyāde, الدوام id-dawām */
/* w- written on a word that starts with an alif or a hamza letter that is not the article: وِاشْرَبوا w-ishrabu, وْإِنْتَ w-inta */
const wInit = (T, k) => T[0] && T[0].ch === 'و' && T[1] && 'اأإ'.includes(T[1].ch) && !(T[2] && T[2].ch === 'ل' && T[1].ch === 'ا') && (k === 0 || k === 1) && T.length > 2;
/* la- + the article before a vowel-initial word: لَلاِمْتِحان lal-imtiḥān */
const lamLam = (T, k) => k === 2 && T[0].ch === 'ل' && T[1].ch === 'ل';
const consLong = (T, k) => { const t = T[k]; return !!t && (t.ch === 'ي' || t.ch === 'و') && !t.v && !t.sh && !!T[k + 1] && T[k + 1].ch === 'ا' && !T[k + 1].v && k > 0 && k + 1 < T.length - 1 ||
  /* bi- , li- or ki- (kasra) before ي and و: بِيوم bi-yōm */
  !!t && k === 1 && t.ch === 'ي' && !t.v && !t.sh && T[0].v === 'i' && 'بلك'.includes(T[0].ch) && !!T[2] && T[2].ch === 'و' && !T[2].v && T.length > 3; };

/* the pieces of a word: a list of arrays of alternatives */
function pieces(word, loose) {
  /* English -ing in loans, ميتنغ ميتينغ mīting, ماركتنغ: the غ is g, and the vowel before ng may or may not be written */
  { const m = /^(.{2,}?)(ي?[ً-ْٰ]*ن[ً-ْٰ]*[غگ][ً-ْٰ]*)$/.exec(word.replace(/ـ/g, '')); if (m && m[1].replace(/[ً-ْٰ]/g, '').length >= 2 && /ن/.test(m[2]) && !/^(?:[اإأ]?لن|بن)[غگ]/.test(m[2])) return pieces(m[1], loose).concat([['ing', 'īng', 'eng', 'ng', 'ig']]); }
  if (/^[اإأ]نش(?:اءا|اء|اا|ا)ل{1,2}ه$/.test(word.replace(/[ً-ٰٟـ]/g, ''))) return [['in', 'inn', 'ʔin'], ['sha', 'shā', 'shāʔ', 'shaʔ', 'shāʔa'], ['lla', 'alla', 'ʔalla', 'allah', 'llah', 'lāh', 'lah', 'la', 'lla h']];
  const T = tokens(word), n = T.length, P = [];
  const loanK = loanIdx(T), loanG = loanK >= 0;   // إنكليزي, إنجليزي: ʔinglīzi, the ك or ج is said g in this loan
  for (let k = 0; k < n; k++) {
    const t = T[k], p = T[k - 1], nx = T[k + 1], last = k === n - 1, ch = t.ch;
    const dbl = a => t.sh ? a.map(x => x + x) : a;
    const vowelAfter = (cons) => {   /* the consonant strings followed by what its mark allows */
      let v = t.v, alts;
      if (ch === 'ي' || ch === 'و') { /* handled by caller */ }
      const cl = consLong(T, k + 1);
      if (v === 'a') { alts = (nx && (nx.ch === 'ا' || (!cl && (nx.ch === 'ي' || nx.ch === 'و') && (nx.v === 's' || nx.v === '') && !nx.sh && !(nx.ch === 'ي' && last)))) ? [''] : ['a']; }
      else if (v === 'i') alts = (!cl && nx && nx.ch === 'ي' && (nx.v === 's' || nx.v === '') && !nx.sh) ? [''] : (loose ? SHORT.i.concat(['u', 'o'], ch === 'ب' && nx && nx.ch === 'ت' && nx.v === 'i' && !nx.sh ? [''] : []) : SHORT.i);   // typed: Amman says u or o for i (budrus, bodros, btudrus), and bit- as bt-
      else if (v === 'u') alts = (!cl && nx && nx.ch === 'و' && (nx.v === 's' || nx.v === '') && !nx.sh) ? [''] : SHORT.u;
      else if (v === 's') {
        const cl = (k === 0 && n > 1 && !isLong(nx)) || (k === n - 2 && nx && !isLong(nx) && nx.ch !== 'ة');
        alts = cl ? ['', 'i', 'u', 'e', 'o'] : [''];
      } else {
        if (!nx || nx.ch === 'ا' || nx.ch === 'ى' || nx.ch === 'ة') alts = [''];
        else alts = ['', 'a', 'i', 'u', 'e', 'o'];
      }
      const res = []; for (const c of dbl(cons)) for (const a of alts) res.push(c + a); return res;
    };
    if (ch === 'ا') {
      if (k === 0 || wInit(T, 0) && k === 1 || (artL(T, k - 1) || lamLam(T, k)) && !(nx && nx.ch === 'ل')) {   // k - 1 the lām of the article: الاِسْم il-ism
        const art = nx && nx.ch === 'ل';
        const V = t.v ? (t.v === 'a' ? ['a'] : t.v === 'i' ? SHORT.i : t.v === 'u' ? SHORT.u : ['']) : (art ? ['i', 'a', 'e'] : ['a', 'i', 'u', 'e', 'o']);
        P.push(V.concat(V.map(x => 'ʔ' + x), k === 1 && !t.v ? ['ā', 'ē'] : []));   // k 1: w-ishrabu, or wādi
      } else if (last && p && p.ch === 'و' && !p.tan && !t.tan && !(T[k - 2] && T[k - 2].v === 'a')) P.push(['']);
      else if (last) P.push(['ā', 'ē', 'a', 'e', 'an']);
      else if (nx && nx.ch === 'ل' && (k === 1 || (k === 2 && 'وفبكلعه'.includes(T[0].ch)))) P.push(['ā', 'ē', '', 'a', 'i', 'e']);   // ʕa-l-bēt, bil-bēt
      else if (k === 1 && 'بلكوف'.includes(T[0].ch) && nx && nx.v === 's' && !t.v) P.push(['', 'ā', 'ē']);   // bi-smo: the alif of ism is not said after a prefix
      else P.push(['ā', 'ē']);
    } else if (ch === 'آ') {
      P.push(vowelAfter(['ā', 'ʔā']).map(x => x).filter(Boolean)); P[P.length - 1] = ['ā', 'ʔā', 'ʔa'];
    } else if (HAMZA.includes(ch)) {
      const c = k === 0 || wInit(T, 0) && k === 1 || (artL(T, k - 1) || lamLam(T, k)) || k === 1 && T.length > 3 && 'بلكوف'.includes(T[0].ch) && T[0].v ? ['', 'ʔ'] : ['ʔ'];   // also after the article and after bi- li- ki-: il-inglīzi, bi-inglīzi
      let a = vowelAfter(c);
      if ((k === 0 || wInit(T, 0) && k === 1 || (artL(T, k - 1) || lamLam(T, k)) || k === 1 && T.length > 3 && 'بلكوف'.includes(T[0].ch) && T[0].v) && !t.v && !isLong(nx)) a = a.filter(x => /[aiueo]$/.test(x));
      P.push(a);
    } else if ((artL(T, k) || k === 1 && ch === 'ل' && T[0].ch === 'ل') && nx && nx.sh && SUN.includes(nx.ch)) {   // k 1 after la-/li-: لَلشُّغُل la-sh-shughul
      P.push(['', ...vowelAfter(['l'])]);
    } else if (ch === 'و' && k === 0 && wInit(T, 0)) P.push(uniq(['w', 'ū', 'u', 'o'].concat(vowelAfter(['w']))));
    else if (ch === 'ة') P.push(['e', 'a', 't', 'eh', 'ah']);
    else if (ch === 'ى') P.push(['ā', 'a', 'ē', 'e']);
    else if (consLong(T, k)) P.push([ch === 'ي' ? 'y' : 'w']);
    else if (ch === 'ي') {
      if (t.v === 'a' || t.v === 'i' || t.v === 'u') P.push(vowelAfter(['y']));
      else if (t.sh) P.push(vowelAfter(['y']));
      else if (t.v === 's') P.push(p && p.v === 'a' ? ['ē', 'ay', 'y'] : ['y', 'ī']);
      else if (k === 0) P.push(['y', 'yi', 'ya', 'yu']);
      else if (p && p.v === 'a') P.push(['ē', 'ay', 'y', 'ī']);
      else P.push(last ? ['ī', 'ē', 'i', 'e', 'y'] : ['ī', 'ē', 'y']);
    } else if (ch === 'و') {
      if (t.v === 'a' || t.v === 'i' || t.v === 'u') P.push(vowelAfter(['w']));
      else if (t.sh) P.push(vowelAfter(['w']));
      else if (t.v === 's') P.push(p && p.v === 'a' ? ['ō', 'aw', 'w'] : ['w', 'ū']);
      else if (p && p.v === 'a') P.push(['ō', 'aw', 'w', 'ū', 'u', 'o']);
      else if (k === 0) P.push(['w', 'wa', 'wi', 'wu', 'we', 'wo', 'ū', 'u', 'o']);
      else if (last) P.push(['u', 'o', 'ū', 'ō', 'w']);
      else if (k === n - 2 && nx.ch === 'ا' && !nx.v && (t.tan || nx.tan)) P.push(['w']);
      else if (k === n - 2 && nx.ch === 'ا' && !nx.v) P.push(['u', 'ū', 'o', 'w']);
      else P.push(['ū', 'ō', 'w']);
    } else if (ch === 'ه' && last && !t.v && !t.sh) P.push(['h', 'o', 'u', 'e', 'i', 'a', '']);
    else if (ch === 'ل' && artL(T, k) && nx && nx.ch === 'ا') P.push(['l'].concat(vowelAfter(['l'])));   // ʕa-l-imtiḥān: the lām of the article takes no vowel before the alif
    else if (loanG && k === loanK) P.push(vowelAfter(['g'].concat(CONS[ch])));
    else if (CONS[ch]) P.push(vowelAfter(loose && ch === 'چ' ? CONS[ch].concat(['tsh', 'ts', 'tch', 'c', 'k']) : GIMEL && ch === 'ج' ? ['g', 'j'] : CONS[ch]));   // č (Irbid and rural k): typed ch, tsh, ts, c or k
  }
  return P;
}

/* إن شاء الله, إنْشالله: one word, in+sha+lla (inshalla, in shāʔ alla) */
const INSH = /[اإأ][ً-ْٰ]*ن[ً-ْٰ]*\s+ش[ً-ْٰ]*ا[ً-ْٰ]*ء?[ً-ْٰ]*\s*(?:ا[ً-ْٰ]*)?ل[ً-ْٰ]*ل[ً-ْٰ]*ه[ً-ْٰ]*/g;
function words(x) { return String(x).normalize('NFC').replace(INSH, m => m.replace(/\s+/g, '')).split(/[^ء-يّ-ًْ-ِٰٱپچڤگڨـ]+/).filter(Boolean); }
const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const uniq = a => Array.from(new Set(a));

function allPieces(x, loose) { let P = []; words(x).forEach(w => { P = P.concat(pieces(w, loose)); }); return P; }

/* opts.egy: an Egyptian line (dial egypt, egy): ج is g as well as j. Nowhere else. */
let GIMEL = false;
function pattern(x, opts) {
  const loose = opts && opts.loose; GIMEL = !!(opts && opts.egy); let P; try { P = allPieces(x, loose); } finally { GIMEL = false; }
  const src = P.map(alts => {
    if (loose) alts = alts.map(a => fold(a).replace(/(.)\1+/g, '$1'));
    const forms = uniq(alts).map(a => loose ? a.split('').map(c => esc(c) + '+').join('') : esc(a));
    return '(?:' + forms.join('|') + ')';
  }).join('');
  return new RegExp('^' + src + '$');
}
function matches(x, tr, opts) {
  const loose = opts && opts.loose;
  const re = pattern(x, opts);
  return loose ? (re.test(fold(tr)) || re.test(fold(tr, true)) || re.test(fold(tr, false, true)) || re.test(fold(tr, true, true))) : re.test(normTr(tr));
}
function readings(x, cap) {
  cap = cap || 200; let acc = [''];
  for (const alts of allPieces(x)) {
    const nx = []; const u = uniq(alts);
    for (const a of acc) for (const b of u) { nx.push(a + b); if (nx.length > cap * 20) break; }
    acc = uniq(nx).slice(0, cap * 20);
  }
  return acc.slice(0, cap);
}

/* Wiktionary's bare script + its Latin -> the course's marked script. One word at a time, then verified with matches(). */
const MK = { a: 'َ', i: 'ِ', e: 'ِ', u: 'ُ', o: 'ُ' };
function markWord(bare, s) {
  const T = tokens(bare).map(t => ({ ch: t.ch, sh: t.sh })), n = T.length;
  const done = (i, j) => {
    if (i === n) return j === s.length ? '' : null;
    const t = T[i], ch = t.ch, nx = T[i + 1], last = i === n - 1, rest = (j2, mark, letter) => { const r = done(i + 1, j2); return r === null ? null : letter + mark + r; };
    const shd = t.sh ? 'ّ' : '';
    if (ch === 'ا') {
      if (i === 0) {
        const m = /^(ʔ?)([aiueo])/.exec(s.slice(j)); if (m) { const r = done(1, j + m[0].length); if (r !== null) return 'ا' + r; }
        return null;
      }
      if (last && T[i - 1].ch === 'و') { const r = done(i + 1, j); if (r !== null) return '\uE000' + 'ا' + r; }
      if (/^[āē]/.test(s.slice(j))) { const r = done(i + 1, j + 1); if (r !== null) return '\uE000' + 'ا' + r; }
      if (last && /^an/.test(s.slice(j))) { const r = done(i + 1, j + 2); if (r !== null) return '\uE000' + 'ا' + r; }
      if (last && /^[ae]/.test(s.slice(j))) { const r = done(i + 1, j + 1); if (r !== null) return '\uE000' + 'ا' + r; }
      if (nx && nx.ch === 'ل') { const r = done(i + 1, j); if (r !== null) return '\uE000' + 'ا' + r; }
      return null;
    }
    if (artL(T, i) && nx && SUN.includes(nx.ch)) {
      for (const c of CONS[nx.ch]) if (s.startsWith(c + c, j)) { const r = done(i + 1, j); if (r !== null) return 'ل' + r; }
    }
    if (ch === 'ة') {
      for (const c of ['e', 'a', 't']) if (s.startsWith(c, j)) { const r = done(i + 1, j + 1); if (r !== null) return 'ة' + r; }
      return null;
    }
    if (ch === 'ى') { for (const c of ['ā', 'a']) if (last && s.startsWith(c, j)) { const r = done(i + 1, j + 1); if (r !== null) return '\uE000' + 'ى' + r; } return null; }
    if ((ch === 'و' || ch === 'ي') && !t.sh) {
      const longs = ch === 'و' ? 'ūō' : 'īē';
      if (longs.includes(s[j] || '#') && i > 0) { const r = done(i + 1, j + 1); if (r !== null) return '\uE000' + ch + r; }
      const fin = ch === 'و' ? 'uo' : 'ie';
      if (i > 0 && (last || (i === n - 2 && nx.ch === 'ا' && ch === 'و')) && fin.includes(s[j] || '#')) { const r = done(i + 1, j + 1); if (r !== null) return '\uE000' + ch + r; }
    }
    if (ch === 'ه' && last && 'ouiea'.includes(s[j] || '#')) { const r = done(i + 1, j + 1); if (r !== null) return '\uE000' + ch + r; }
    if (ch === 'ه' && last && j === s.length && i > 0) { const r = done(i + 1, j); if (r !== null) return '\uE000' + ch + r; }
    if (ch === 'و' && i === 0 && /^[uoūō]/.test(s.slice(j))) { const r = done(1, j + 1); if (r !== null) return '\uE000' + ch + r; }
    const cs0 = CONS[ch] ? (HAMZA.includes(ch) && i === 0 ? ['ʔ', ''] : CONS[ch]) : (ch === 'آ' ? [] : null), cs = cs0 && i === loanIdx(T)  ? ['g'].concat(cs0) : cs0;
    if (ch === 'آ') { for (const c of ['ʔā', 'ā']) if (s.startsWith(c, j)) { const r = done(i + 1, j + c.length); if (r !== null) return ch + r; } return null; }
    if (!cs) return null;
    for (const c of cs) {
      if (!s.startsWith(c, j) || (c === '' && !/^[aiueo]/.test(s.slice(j)))) continue;
      const j1 = j + c.length;
      const opts = [];
      if (c && s.startsWith(c, j1)) opts.push([j1 + c.length, true]);
      if (!t.sh) opts.push([j1, false]); else if (!(c && s.startsWith(c, j1))) continue;
      for (const [j2, d] of opts) {
        if (t.sh && !d) continue;
        const sh = (d || t.sh) ? 'ّ' : '';
        const v = s[j2];
        if (v && 'aiueo'.includes(v)) { const r = done(i + 1, j2 + 1); if (r !== null) return ch + MK[v] + sh + r; }
        const nextLong = nx && isLong(nx) && v && 'āīūēō'.includes(v);
        const mk = (last || (nx && nx.ch === 'ة') || nextLong) ? '' : 'ْ';
        const r = done(i + 1, j2); if (r !== null) return ch + sh + mk + r;
      }
    }
    return null;
  };
  return done(0, 0);
}
function markFrom(bare, tr) {
  const bw = words(bare), tw = String(tr).normalize('NFC').toLowerCase().split(/\s+/).filter(Boolean);
  if (bw.length !== tw.length) {
    if (bw.length !== 1 && tw.length !== bw.length) return null;
  }
  const out = [];
  for (let i = 0; i < bw.length; i++) {
    const m = markWord(bw[i], normTr(tw[i])); if (m === null) return null; out.push(m.replace(/\u0652\uE000/g, '').replace(/\uE000/g, '').normalize('NFC'));
  }
  const x = out.join(' ');
  return matches(x, tr) ? x : null;
}

const API = { normTr, fold, tokens, pieces, pattern, matches, readings, markFrom, words };
if (typeof module !== 'undefined' && module.exports) module.exports = API; else root.LevRead = API;
})(typeof window !== 'undefined' ? window : this);
