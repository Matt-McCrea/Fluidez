#!/usr/bin/env node
/* node tools/ar/forms-check.js tools/desk/src/ar/ch13.json [more files]
 * The Arabic writer's form check (docs/arabic/PLAN.md, code before the A2 writers start, item 5). Reads every Arabic string of a chapter file, tokens with marks, against
 * the forms of arabiya/data/verbs.js and words.js.
 *   MARKS  a marked word whose letters are a form of a verb or word in the data, but whose vowels differ inside the word (the last vowel is left out: it changes
 *          with the pause and the case). Say which form the data has.
 *   MOOD   a verb of verbs.js after لَمْ (jussive), لَنْ, أَنْ, لِكَيْ, حَتَّى (subjunctive) written in another mood, judged by its letters and its last vowel.
 * Skipped: keys en, tr, optionsEn and every line with dial. Exit 1 if anything is flagged. Run beside the gate (which checks that marks are there, not which). */
'use strict';
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '../..') + '/', AR = require(ROOT + 'arabiya/js/ar-text.js');
const V = require(ROOT + 'arabiya/data/verbs.js'), W = require(ROOT + 'arabiya/data/words.js');
const files = process.argv.slice(2); if (!files.length) { console.error('usage: node tools/ar/forms-check.js file.json ...'); process.exit(2); }
const MARK = /[ً-ْٰ]/g, ARB = /[ؠ-ٰٟٱ]+/g, HAMZA = /[أإآٱ]/g;
const norm = s => String(s).normalize('NFC').replace(/ـ/g, '').replace(/ًا|اً/g, 'ً').replace(/^([وفبلك]?[ً-ْ]*)ا[ً-ْ]*ل[ً-ْ]*(?=[ء-ي])/, '$1ال');
const bare = s => AR.loose(s);
/* a form without its last vowel mark: what stays when the case or mood or a pause changes it */
const inner = s => norm(s).replace(/[ً-ِْ]+$/, '').replace(/ّ$/, 'ّ');
const last = s => { const m = /([ً-ْ]+)$/.exec(norm(s)); return m ? m[1].replace(/ّ/g, '') : ''; };
const forms = new Map(), words = new Map(), verbs = new Map();   // bare -> Set of marked forms ; bare -> [{ v, tense, form }]
const addTo = (m, f, x) => { const b = bare(f); if (b.length < 2) return; (m.get(b) || m.set(b, new Set()).get(b)).add(x); };
V.forEach(v => Object.keys(v).forEach(k => { const o = v[k]; if (o && typeof o === 'object' && !Array.isArray(o)) Object.keys(o).forEach(t => { const x = o[t]; if (typeof x === 'string' && /[ؠ-ي]/.test(x)) { addTo(forms, x, norm(x)); const b = bare(x); (verbs.get(b) || verbs.set(b, []).get(b)).push({ v: v.v, tense: k, form: norm(x) }); } else if (x && typeof x === 'object') Object.keys(x).forEach(p => { const y = x[p]; if (typeof y === 'string' && /[ؠ-ي]/.test(y)) { addTo(forms, y, norm(y)); const b = bare(y); (verbs.get(b) || verbs.set(b, []).get(b)).push({ v: v.v, tense: t, form: norm(y) }); } }); }); }));
V.forEach(v => { ['v', 'ap', 'ms'].forEach(k => { if (v[k]) addTo(forms, v[k], norm(v[k])); }); });
W.forEach(w => { [w.ar, w.h, w.pl].filter(Boolean).forEach(x => String(x).split(/[\s\/]+/).forEach(t => { t = t.replace(/[^ؠ-ٰٟٱ]/g, ''); if (t.length > 1) addTo(words, t, norm(t)); })); });
/* verbs.js keys madi, mudari, mansub, majzum are the tenses and moods; the person keys sit one level down */
const strings = (o, p, out) => { if (typeof o === 'string') out.push([p, o]); else if (Array.isArray(o)) o.forEach((x, i) => strings(x, p + '[' + i + ']', out)); else if (o && typeof o === 'object') { if (o.dial) return out; Object.keys(o).forEach(k => { if (!/^(en|tr|optionsEn|pattern|flags)$/.test(k)) strings(o[k], p + '.' + k, out); }); } return out; };
let flagged = 0;
files.forEach(file => {
  const data = JSON.parse(fs.readFileSync(file, 'utf8')), seen = new Set(), out = [];
  strings(data, '', []).forEach(([where, s]) => {
    const toks = norm(s.replace(/<[^>]+>/g, ' ')).split(/[\s.,;:!?،؛؟()«»"…\/]+/).map(t => (t.match(ARB) || []).join('')).filter(Boolean);
    toks.forEach((t, i) => {
      if (!MARK.test(t)) { MARK.lastIndex = 0; return; } MARK.lastIndex = 0;
      const b = bare(t), key = t + '|' + (toks[i - 1] || '');
      /* marks inside the word */
      const known = [].concat([...(forms.get(b) || [])], [...(words.get(b) || [])]);
      if (known.length && !known.some(f => f === t || inner(f) === inner(t)) && !seen.has('m' + t)) { seen.add('m' + t); out.push('MARKS ' + t + ': the data has ' + [...new Set(known)].slice(0, 4).join(' ') + '  (' + where + ')'); }
      /* mood after the particle */
      const p = i ? bare(toks[i - 1]) : '', jus = p === 'لم', sub = /^(لن|ان|لكي|حتي|كي|ل)$/.test(p) && p !== 'ل';
      if ((jus || sub) && verbs.has(b) && !seen.has(key)) {
        const hits = verbs.get(b).filter(h => /^(mudari|mansub|majzum)$/.test(h.tense)); if (!hits.length) return;
        const want = jus ? 'majzum' : 'mansub', ok = hits.some(h => h.tense === want && inner(h.form) === inner(t) && (!last(t) || last(h.form) === last(t) || (jus && /^[\u0650\u064F]$/.test(last(t)) && last(h.form) === '\u0652')));
        if (!ok) { seen.add(key); out.push('MOOD ' + toks[i - 1] + ' ' + t + ': after ' + toks[i - 1] + ' the data has ' + [...new Set(hits.filter(h => h.tense === want).map(h => h.form))].slice(0, 3).join(' ') + '  (' + where + ')'); }
      }
    });
  });
  flagged += out.length; console.log(file + ': ' + out.length + ' flagged'); out.forEach(o => console.log('  ' + o));
});
process.exit(flagged ? 1 : 0);
