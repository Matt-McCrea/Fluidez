// fallback Latin for a fully marked Arabic word the units never align: rules, then the reader checks it
const M = require('./maps.js'), Rd = require('../read.js');
const LAT = new Set(); M.words.forEach((v, k) => LAT.add(k));
const C = { 'ب': 'b', 'ت': 't', 'ث': 't', 'ج': 'j', 'ح': 'ḥ', 'خ': 'kh', 'د': 'd', 'ذ': 'd', 'ر': 'r', 'ز': 'z', 'س': 's', 'ش': 'sh', 'ص': 'ṣ', 'ض': 'ḍ', 'ط': 'ṭ', 'ظ': 'ḍ', 'ع': 'ʕ', 'غ': 'gh', 'ف': 'f', 'ق': 'ʔ', 'ك': 'k', 'ل': 'l', 'م': 'm', 'ن': 'n', 'ه': 'h', 'و': 'w', 'ي': 'y', 'ء': 'ʔ', 'أ': 'ʔ', 'إ': 'ʔ', 'ؤ': 'ʔ', 'ئ': 'ʔ', 'چ': 'č', 'ڤ': 'v', 'گ': 'g' };
const V = { 'َ': 'a', 'ِ': 'i', 'ُ': 'u' }, TAN = { 'ً': 'an', 'ٍ': 'in', 'ٌ': 'un' };
const BACK = /(ḥ|ʕ|kh|gh|ṣ|ḍ|ṭ|ẓ|ʔ|r)$/;
const SUN = 'تثدذرزسشصضطظلن';
function base(w) {
  const std = /[ًٌٍ]|[َُِ]$/.test(w);   // case endings: Standard
  let s = w.replace(/ـ/g, '-'), out = '', cs = [...s], i = 0, SKIPSH = -1;
  if (/^[لب][َِ]لْ/.test(s)) { out = s[0] === 'ل' ? 'lal-' : 'bil-'; cs = cs.slice(4); }
  if (/^وْ/.test(s)) { out = 'w-'; cs = cs.slice(2); }
  // prefixes
  const pre = [['وْ', 'w-'], ['وِ', 'w'], ['وَ', 'wa'], ['بِ', 'bi'], ['لَ', 'la'], ['عَ', 'ʕa'], ['فَ', 'fa']];
  const amb = [];
  for (; i < cs.length; i++) {
    const c = cs[i], n = cs[i + 1] || '', n2 = cs[i + 2] || '';
    if (c === '-') { out += '-'; continue; }
    if (c === 'ا' || c === 'ٱ') {
      const prev = out.slice(-1);
      if (i === 0 || /[-\s]$/.test(out) || /^(w|bi|la|ʕa|fa|wa)$/.test(out)) {      // word start: vowel, or the article
        if (n === 'ل' && (cs[i + 2] === 'ْ' || SUN.includes(cs[i + 2] || '') && /^[َُِْ]?ّ/.test((cs[i + 3] || '') + (cs[i + 4] || '')))) {
          const art = std ? 'al' : 'il';
          if (/^(bi|la|ʕa|fa)$/.test(out)) out = out.slice(0, -1) + (out === 'ʕa' || out === 'la' || out === 'fa' ? 'a' : 'i') + 'l-';
          else out += (out === 'w' ? '-' : '') + art + '-';
          if (cs[i + 2] === 'ْ') { i += 2; continue; }
          // sun letter: il + C becomes iC-C, and the doubled letter is written once more
          const sc = C[cs[i + 2]]; out = out.replace(/l-$/, sc + '-'); i += 1; cs.splice(i + 1 + 1, 0); SKIPSH = i + 1; continue;
        }
        if (V[n]) { out += V[n]; i++; continue; } if (n === 'ْ') { i++; continue; }
        out += 'i'; continue;
      }
      if (prev === 'a' || !/[aiu]$/.test(out)) { out = out.replace(/a$/, '') + 'ā'; continue; }
      out += 'ā'; continue;
    }
    if (c === 'آ') { out += (out && !/[-\s]$/.test(out) ? 'ʔ' : '') + 'ā'; continue; }
    if (c === 'ى') { out = out.replace(/a$/, '') + 'a'; continue; }
    if (c === 'ة' && /[ًٌٍَُِ]/.test(n)) { out += 't' + (V[n] || TAN[n]); i++; continue; }
    if (c === 'ة') { if (/i$/.test(out)) { out += 't'; continue; } out += BACK.test(out) ? 'a' : 'e'; continue; }
    if (c === 'و' && n === 'ا' && i + 2 === cs.length && i > 0) { out = out.replace(/[iu]$/, '') + 'u'; i++; continue; }
    if ((c === 'ي' || c === 'و') && !V[n] && n !== 'ّ' && n !== 'ْ' && i > 0 && !/[-\s]$/.test(out)) {
      // long vowel or diphthong
      if (/a$/.test(out)) { out += c === 'ي' ? 'y' : 'w'; continue; }
      out = out.replace(/[iu]$/, ''); amb.push(out.length); out += c === 'ي' ? 'ī' : 'ū'; continue;
    }
    if (C[c] !== undefined) {
      if (c === 'أ' && i === 0) { if (V[n]) { out += V[n]; i++; } continue; }
      if (c === 'إ' && i === 0) { out += 'i'; if (V[n]) i++; continue; }
      let k = C[c]; if (std && c === 'ق') k = 'q'; if (std && c === 'ث') k = 'th'; if (std && c === 'ذ') k = 'dh';
      out += k;
      let j = i + 1;
      const ms = []; while (j < cs.length && /[ًٌٍَُِّْٰ]/.test(cs[j])) ms.push(cs[j++]);
      if (ms.includes('ّ') && SKIPSH !== i) out += k;
      ms.forEach(m => { if (V[m]) out += V[m]; else if (TAN[m]) out += TAN[m]; else if (m === 'ٰ') out += 'ā'; });
      i = j - 1; continue;
    }
    if (/[ًٌٍَُِّْٰ]/.test(c)) continue;
    out += c;
  }
  out = out.replace(/uh$/, 'o').replace(/^w-([aiuāīū])/, 'w-ʔ$1');
  return { out, amb };
}
const OVER = { 'ـوه': '-ū', 'ـه': '-o', 'زي': 'zayy', 'فيدْيوهات': 'fīdyōhāt', 'بِإيمّا': 'bi-Ēmma', 'رولا': 'Rula', 'خود': 'Khūd', 'الَّذي': 'alladhī', 'الَّتي': 'allatī', 'ماذا': 'mādhā', 'لِماذا': 'limādhā', 'لَدى': 'ladā', 'فَقَطْ': 'faqaṭ', 'لينْك': 'link', 'كَبّيت': 'kabbēt', 'اسْتَنّيتِك': 'istannētik', 'تْعَشّينا': 'tʕashshēna' };
function translit(w) {
  if (OVER[w]) return OVER[w];
  let { out, amb } = base(w); if (!out) return null;
  const std = /[ًٌٍ]|[َُِ]$/.test(w);
  if (!std && (out.match(/[aiuāīūēō]/g) || []).length > 1) out = out.replace(/ī$/, 'i').replace(/ā$/, 'a').replace(/ū$/, 'u');
  // ī or ē, ū or ō: take the one the units spell somewhere
  let vs = [out];
  amb.forEach(p => { vs = [].concat(...vs.map(v => { const ch = v[p]; return [v, v.slice(0, p) + (ch === 'ī' ? 'ē' : 'ō') + v.slice(p + 1)]; })); });
  const known = vs.find(v => LAT.has(v.toLowerCase().replace(/^(w-|bi|il-)/, '')) || LAT.has(v.toLowerCase()));
  const t = known || out;
  return Rd.matches(w.replace(/ـ/g, ''), t.replace(/-$/, '').replace(/^-/, '')) ? t : null;
}
module.exports = { translit };
if (require.main === module) process.argv.slice(2).forEach(w => console.log(w, translit(w), base(w).out));
