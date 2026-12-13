// Every writing and "in your own words" model, and every accepted scene answer, passes its own checks (regex, contains, words, sentences). node tools/desk/check-models.js <lang...>
const fs = require('fs'), vm = require('vm'), R = require('path').resolve(__dirname, '../..') + '/';
const WC = '[0-9A-Za-z_\\u00C0-\\u024F\\u0400-\\u04FF\\u0600-\\u06FF]', WB = '(?:(?<=' + WC + ')(?!' + WC + ')|(?<!' + WC + ')(?=' + WC + '))';
const rx = c => new RegExp(String(c.pattern).replace(/\\\\|\\b/g, m => m === '\\b' ? WB : m), c.flags || 'i');
// the same folding as the page (desk/core/core.js D.check): marks and case off, whole words; Arabic also without hamza (desk/ar/lang.js)
const RU = require(R + 'russkiy/js/ru-text.js'), AR = require(R + 'arabiya/js/ar-text.js');
const FOLD = { ru: s => RU.strip(s), ar: s => { s = AR.strip(s).toLowerCase(); return /[\u0600-\u06FF]/.test(s) ? AR.loose(s) : s; } };
const PUN = /[.,;:!?¿¡…«»"“”()؟،]/g;
// a model must also pass typed as people type it: no marks, small letters, е for ё, no hamza
const TYPED = { ru: m => RU.fade(m, 'bare').toLowerCase().replace(/ё/g, 'е'), ar: m => AR.fade(m, 'bare').replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه') };
let n = 0, bad = 0;
(process.argv.slice(2).length ? process.argv.slice(2) : ['es', 'fr', 'nl', 'ru', 'ar', 'ga']).forEach(lang => {
  const dir = R + 'desk/' + lang + '/data/ch/';
  fs.readdirSync(dir).forEach(f => {
    let ch; vm.runInNewContext(fs.readFileSync(dir + f, 'utf8'), { Desk: { chapter(x) { ch = x; } } });
    const F = FOLD[lang], flat = s => ' ' + F(s.replace(PUN, ' ')).replace(PUN, ' ').replace(/\s+/g, ' ').trim() + ' ';
    const has = (x, t) => F ? flat(t).indexOf(' ' + F(x).trim() + ' ') >= 0 : t.includes(x.toLowerCase());
    const one = (id, model, checks) => { one1(id, model, checks); if (TYPED[lang]) one1(id + ' (as typed)', TYPED[lang](String(model)), checks); };
    const one1 = (id, model, checks) => (checks || []).forEach(c => {
      const t = String(model).toLowerCase(), words = t.split(/\s+/).filter(Boolean).length; let ok = true;
      if (c.type === 'regex') { try { ok = rx(c).test(model); } catch (e) { ok = false; } }
      else if (c.type === 'minWords') ok = words >= c.n; else if (c.type === 'maxWords') ok = words <= c.n;
      else if (c.type === 'contains' && c.any) ok = c.any.some(x => has(x, t)); else if (c.type === 'containsAll' && c.all) ok = c.all.every(x => has(x, t));
      else if (c.type === 'minSentences') ok = String(model).split(/[.!?؟…]+(?:\s|$)/).filter(x => x.trim()).length >= c.n; else if (c.type === 'question') ok = /[?؟]/.test(model); else return;
      n++; if (!ok) { bad++; console.log(lang, id, c.type, c.pattern || c.n || JSON.stringify(c.any || c.all), '|', c.label); }
    });
    (ch.writing || []).forEach(w => one(w.id, w.model, (w.checks || []).concat(w.minWords ? [{ type: 'minWords', n: w.minWords, label: 'its own minimum' }] : [], w.maxWords ? [{ type: 'maxWords', n: w.maxWords, label: 'its own maximum' }] : [])));
    (ch.lessons || []).forEach(l => (l.sets || []).forEach(s => { if (s.kind === 'personal') s.items.forEach((i, k) => one(l.id + '/' + k, i.model, i.checks)); }));
    /* every accepted answer of a scene turn passes the turn's own require checks (types the page leaves to the language adapter, as proof, none, say, are not tested here) */
    (ch.scenes || []).forEach(sc => (sc.turns || []).forEach((t, k) => (t.accept || []).forEach((x, j) => one((sc.id || ch.id + '-sc') + '/turn' + (k + 1) + '/accept' + (j + 1), x, t.require))));
  });
});
console.log(n + ' checks, ' + bad + ' failed'); process.exit(bad ? 1 : 0);
