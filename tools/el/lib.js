// Shared helpers for the Áptaista (Greek) data builders. Node only.
'use strict';
const fs = require('fs');
const path = require('path');
const readline = require('readline');

const V = path.join(__dirname, 'vendor');
const ROOT = path.join(__dirname, '..', '..');

// stream a JSON-lines file, one object per line
const lines = (file, fn) => new Promise((res) => {
  const rl = readline.createInterface({ input: fs.createReadStream(file), crlfDelay: Infinity });
  rl.on('line', (l) => { let o; try { o = JSON.parse(l); } catch (e) { return; } fn(o); });
  rl.on('close', res);
});

const key = (w, p) => w + '|' + p;

// Greek letters, stress and syllables
const VOWELS = 'αεηιουωάέήίόύώϊϋΐΰ';
const TONOS = /[άέήίόύώΐΰ]/g;
const STRIP = { 'ά': 'α', 'έ': 'ε', 'ή': 'η', 'ί': 'ι', 'ό': 'ο', 'ύ': 'υ', 'ώ': 'ω', 'ΐ': 'ϊ', 'ΰ': 'ϋ', 'Ά': 'Α', 'Έ': 'Ε', 'Ή': 'Η', 'Ί': 'Ι', 'Ό': 'Ο', 'Ύ': 'Υ', 'Ώ': 'Ω' };
const ADD = { 'α': 'ά', 'ε': 'έ', 'η': 'ή', 'ι': 'ί', 'ο': 'ό', 'υ': 'ύ', 'ω': 'ώ', 'ϊ': 'ΐ', 'ϋ': 'ΰ' };
const unstress = (w) => String(w).replace(/[άέήίόύώΐΰΆΈΉΊΌΎΏ]/g, (c) => STRIP[c]);
const tonosCount = (w) => (String(w).match(TONOS) || []).length;
// vowel groups (nuclei): diphthongs αι ει οι ου αυ ευ ηυ count once, a diaeresis breaks them
function nuclei(w) {
  w = String(w).toLowerCase();
  const out = []; // [start, end)
  for (let i = 0; i < w.length; i++) {
    if (!VOWELS.includes(w[i])) continue;
    const a = unstress(w[i]), b = w[i + 1] ? unstress(w[i + 1]) : '';
    const bRaw = w[i + 1] || '';
    if (b && 'ιυ'.includes(b) && !'ϊϋΐΰ'.includes(bRaw) && /[αεοηυ]/.test(a) && !(a === 'υ' && b === 'υ') && !(a === 'η' && b === 'ι')) {
      // a tonos on the first vowel: άι, όι, έι are the diphthongs [aj, oj, ej] (κορόιδευα, τσάι, ρολόι), but ά + υ is two vowels (άυλος)
      if (/[άέόή]/.test(w[i]) && b === 'ι') { out.push([i, i + 2]); i++; continue; }
      if (/[άέόή]/.test(w[i]) && b === 'υ' && a !== 'ο') { out.push([i, i + 1]); continue; }
      if (a === 'υ' && b === 'ι') { out.push([i, i + 2]); i++; continue; }
      out.push([i, i + 2]); i++; continue;
    }
    out.push([i, i + 1]);
  }
  return out;
}
// syllable count, counting a glide ι before a vowel (γιος, πιο, ποιος, δυο) as no syllable when unstressed
function syllables(w) {
  const n = nuclei(w), s = String(w).toLowerCase();
  let c = n.length;
  for (let k = 0; k + 1 < n.length; k++) {
    const [a, b] = n[k];
    if (n[k + 1][0] !== b) continue;
    if (b - a === 1 && 'ιυ'.includes(s[a])) c--; // unstressed ι/υ right before another vowel: glide (παιδιά, μυαλό)
    else if (b - a === 2 && /^[οε]ι$/.test(s.slice(a, b))) c--; // οι, ει before a vowel: ποιος, τέτοιος
  }
  return c;
}
const isGreekWord = (w) => /^[α-ωάέήίόύώϊϋΐΰς]+$/i.test(w);

// syllable units: nuclei, with an unstressed ι, υ, οι, ει glide joined to the vowel after it (άδειασα = ά-δεια-σα)
function units(w) {
  const n = nuclei(w), s = String(w).toLowerCase(), out = [];
  for (let k = 0; k < n.length; k++) {
    const [a, b] = n[k];
    const nxt = n[k + 1];
    const glide = nxt && nxt[0] === b && ((b - a === 1 && 'ιυ'.includes(s[a])) || (b - a === 2 && /^[οε]ι$/.test(s.slice(a, b))));
    if (glide) { out.push([a, nxt[1], nxt[0]]); k++; } else out.push([a, b, a]);
  }
  return out; // [start, end, start of the vowel that takes the tonos]
}
// put the tonos on syllable n counted from the end (1 = last), on a bare form
function stressAt(w, fromEnd) {
  w = unstress(w);
  const n = units(w); const k = n.length - fromEnd; if (k < 0) return null;
  const [, b, v] = n[k];
  const pos = b - v === 2 && !/^(αι|ει|οι|ου|αυ|ευ)$/.test('') && /^(αι|ει|οι|ου|αυ|ευ|ηυ)$/.test(w.slice(v, b)) ? v + 1 : v; // a diphthong takes the tonos on its second letter
  return w.slice(0, pos) + (ADD[w[pos]] || w[pos]) + w.slice(pos + 1);
}
// which syllable from the end carries the tonos (1 = last), 0 when none
function stressFromEnd(w) {
  const n = units(w), s = String(w);
  for (let k = n.length - 1; k >= 0; k--) { const t = s.slice(n[k][0], n[k][1]); if (/[άέήίόύώΐΰ]/.test(t)) return n.length - k; }
  return 0;
}

// clean one source form string: drop parentheses notes, arrows, trailing junk
function cleanForm(f) {
  if (!f) return '';
  f = String(f);
  for (let i = 0; i < 4 && /\(/.test(f); i++) f = f.replace(/\([^()]*\)/g, '');
  f = f.replace(/[()]/g, '').replace(/→/g, '').replace(/[¹²³⁴⁵⁶⁷⁸⁹⁰*]/g, '').replace(/\s+/g, ' ').trim();
  return f;
}
// a source cell string can hold several forms: "βοηθάς - βοηθείς", "γραφτώ, γραφώ"
function splitForms(f) {
  return cleanForm(String(f).replace(/[\[\]]/g, '')).split(/,\s*/).flatMap((x) => x.split(/\s+[-–\/]\s+/)).map((x) => x.trim()).filter((x) => x && !/[{}]/.test(x));
}
const JUNK = (f) => !f || f === '-' || f === '/' || f === '—' || f === '–' || f.length > 40 || /Formed using|Derivations|^[‑-]/.test(f) || /['’]/.test(f) || !/^[α-ωάέήίόύώϊϋΐΰς ]+$/i.test(f) || f.split(' ').some((t) => tonosCount(t) > 1 || /ς./.test(t));

// load the slim English kaikki cache written by extract.js
function loadEn() { return JSON.parse(fs.readFileSync(path.join(V, 'cache-en.json'), 'utf8')); }
function loadJSON(p, d) { try { return JSON.parse(fs.readFileSync(p, 'utf8')); } catch (e) { if (d !== undefined) return d; throw e; } }

function writeData(file, global, value, header) {
  const body = '/* ' + header + ' Do not edit. */\n(function (root) {\n  var D = ' + JSON.stringify(value) + ';\n' +
    '  if (typeof module !== "undefined" && module.exports) module.exports = D;\n  else root.' + global + ' = D;\n})(this);\n';
  fs.writeFileSync(file, body);
}

module.exports = { V, ROOT, lines, key, unstress, tonosCount, nuclei, units, syllables, isGreekWord, stressAt, stressFromEnd, cleanForm, splitForms, JUNK, loadEn, loadJSON, writeData, ADD };
