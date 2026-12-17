// Every writing and "in your own words" model, and every accepted scene answer, passes its own checks (regex, contains, words, sentences). node tools/desk/check-models.js <lang...>
const fs = require('fs'), vm = require('vm'), R = require('path').resolve(__dirname, '../..') + '/';
const WC = '[0-9A-Za-z_\\u00C0-\\u024F\\u0370-\\u03FF\\u1F00-\\u1FFF\\u0400-\\u04FF\\u0600-\\u06FF]', WB = '(?:(?<=' + WC + ')(?!' + WC + ')|(?<!' + WC + ')(?=' + WC + '))';
const rx = c => new RegExp(String(c.pattern).replace(/\\\\|\\b/g, m => m === '\\b' ? WB : m), c.flags || 'i');
// the same folding as the page (desk/core/core.js D.check): marks and case off, whole words; Arabic also without hamza (desk/ar/lang.js)
const RU = require(R + 'russkiy/js/ru-text.js'), AR = require(R + 'arabiya/js/ar-text.js'), EL = require(R + 'ellinika/js/el-text.js');
const FOLD = { el: s => EL.strip(s), ru: s => RU.strip(s), ar: s => { s = AR.strip(s).toLowerCase(); return /[\u0600-\u06FF]/.test(s) ? AR.loose(s) : s; } };
const PUN = /[.,;:!?¿¡…«»"“”()؟،]/g;
// a model must also pass typed as people type it: no marks, small letters, е for ё, no hamza
const TYPED = { el: m => String(m).normalize('NFD').replace(/[\u0300-\u036f]/g, '').normalize('NFC').toLowerCase().replace(/σ(?![\p{L}])/gu, 'ς'),   /* marks and case off, but ; and the other punctuation stay: the checks read them */
  ru: m => RU.fade(m, 'bare').toLowerCase().replace(/ё/g, 'е'), ar: m => AR.fade(m, 'bare').replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه') };
let n = 0, bad = 0;
/* Levantine (docs/levantine/PLAN.md, Checking item 8): each model is tried as written in script and as typed in Latin (modelTr, acceptTr), through the desk's own adapter and the reader's loose matching */
const LEV = (() => {
  const W = {}; W.window = W; W.console = console; W.Promise = Promise; W.setTimeout = setTimeout; W.document = { addEventListener() {}, createElement: () => ({}) };
  const ctx = vm.createContext(W), load = f => vm.runInContext(fs.readFileSync(R + f, 'utf8'), ctx, { filename: f });
  const words = t => String(t || '').trim().split(/\s+/).filter(Boolean);
  W.Desk = { script: () => Promise.resolve(), currentChapter: () => null, dot: String, search: { load: () => Promise.resolve() }, chapter() {}, get: (k, d) => d,
    check: (c, text) => {
      const k = words(text).length;
      if (c.type === 'minWords') return { pass: k >= c.n }; if (c.type === 'maxWords') return { pass: k <= c.n };
      if (c.type === 'minSentences') return { pass: String(text).split(/[.!?؟…]+(?:\s|$)/).filter(x => x.trim()).length >= c.n };
      return { pass: true };
    } };
  ['arabiya/js/ar-text.js', 'desk/lev/lib/read.js', 'desk/lev/lib/conj.js', 'desk/core/lite.js', 'desk/core/hand.js', 'desk/lev/lang.js'].forEach(load);
  return W.Desk;
})();
(process.argv.slice(2).length ? process.argv.slice(2) : ['es', 'fr', 'nl', 'ru', 'ar', 'ga', 'el']).forEach(lang => {
  const dir = R + 'desk/' + lang + '/data/ch/';
  fs.readdirSync(dir).forEach(f => {
    let ch; vm.runInNewContext(fs.readFileSync(dir + f, 'utf8'), { Desk: { chapter(x) { ch = x; } } });
    const F = FOLD[lang], flat = s => ' ' + F(s.replace(PUN, ' ')).replace(PUN, ' ').replace(/\s+/g, ' ').trim() + ' ';
    const has = (x, t) => F ? flat(t).indexOf(' ' + F(x).trim() + ' ') >= 0 : t.includes(x.toLowerCase());
    const one = (id, model, checks, latin) => {
      if (lang === 'lev') {   /* script as written, then the Latin line as a learner types it */
        const t1 = (what, text) => (checks || []).forEach(c => { const r = LEV.check(c, text); n++; if (!r.pass) { bad++; console.log(lang, id + what, c.type, c.pattern || c.n || JSON.stringify(c.any || c.all), '|', c.label); } });
        t1('', String(model)); if (latin) t1(' (as typed in Latin)', String(latin)); else if (checks && checks.length) { n++; bad++; console.log(lang, id, 'no Latin line to test (modelTr or acceptTr)'); } return;
      }
      one1(id, model, checks); if (TYPED[lang]) one1(id + ' (as typed)', TYPED[lang](String(model)), checks);
    };
    const one1 = (id, model, checks) => (checks || []).forEach(c => {
      const t = String(model).toLowerCase(), words = t.split(/\s+/).filter(Boolean).length; let ok = true;
      if (c.type === 'regex') { try { ok = rx(c).test(model); } catch (e) { ok = false; } }
      else if (c.type === 'minWords') ok = words >= c.n; else if (c.type === 'maxWords') ok = words <= c.n;
      else if (c.type === 'contains' && c.any) ok = c.any.some(x => has(x, t)); else if (c.type === 'containsAll' && c.all) ok = c.all.every(x => has(x, t));
      else if (c.type === 'minSentences') ok = String(model).split(/[.!?؟…]+(?:\s|$)/).filter(x => x.trim()).length >= c.n; else if (c.type === 'question') ok = (lang === 'el' ? /[?;\u037e؟]/ : /[?؟]/).test(model); else if (c.type === 'none' && lang === 'el') { try { ok = !rx(c).test(model); } catch (e) { ok = true; } } else return;
      n++; if (!ok) { bad++; console.log(lang, id, c.type, c.pattern || c.n || JSON.stringify(c.any || c.all), '|', c.label); }
    });
    (ch.writing || []).forEach(w => one(w.id, w.model, (w.checks || []).concat(w.minWords ? [{ type: 'minWords', n: w.minWords, label: 'its own minimum' }] : [], w.maxWords ? [{ type: 'maxWords', n: w.maxWords, label: 'its own maximum' }] : []), w.modelTr));
    (ch.lessons || []).forEach(l => (l.sets || []).forEach(s => { if (s.kind === 'personal') s.items.forEach((i, k) => one(l.id + '/' + k, i.model, i.checks, i.modelTr)); }));
    /* every accepted answer of a scene turn passes the turn's own require checks (types the page leaves to the language adapter, as proof, none, say, are not tested here) */
    (ch.scenes || []).forEach(sc => (sc.turns || []).forEach((t, k) => (t.accept || []).forEach((x, j) => one((sc.id || ch.id + '-sc') + '/turn' + (k + 1) + '/accept' + (j + 1), x, t.require, (t.acceptTr || [])[j]))));
  });
});
console.log(n + ' checks, ' + bad + ' failed'); process.exit(bad ? 1 : 0);
