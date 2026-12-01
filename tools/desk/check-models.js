// Every writing and "in your own words" model passes its own checks (regex, contains, words, sentences). node tools/desk/check-models.js <lang...>
const fs = require('fs'), vm = require('vm'), R = require('path').resolve(__dirname, '../..') + '/';
const WC = '[0-9A-Za-z_\\u00C0-\\u024F\\u0400-\\u04FF\\u0600-\\u06FF]', WB = '(?:(?<=' + WC + ')(?!' + WC + ')|(?<!' + WC + ')(?=' + WC + '))';
const rx = c => new RegExp(String(c.pattern).replace(/\\\\|\\b/g, m => m === '\\b' ? WB : m), c.flags || 'i');
let n = 0, bad = 0;
(process.argv.slice(2).length ? process.argv.slice(2) : ['es', 'fr', 'nl', 'ru', 'ar', 'ga']).forEach(lang => {
  const dir = R + 'desk/' + lang + '/data/ch/';
  fs.readdirSync(dir).forEach(f => {
    let ch; vm.runInNewContext(fs.readFileSync(dir + f, 'utf8'), { Desk: { chapter(x) { ch = x; } } });
    const one = (id, model, checks) => (checks || []).forEach(c => {
      const t = String(model).toLowerCase(), words = t.split(/\s+/).filter(Boolean).length; let ok = true;
      if (c.type === 'regex') { try { ok = rx(c).test(model); } catch (e) { ok = false; } }
      else if (c.type === 'minWords') ok = words >= c.n; else if (c.type === 'maxWords') ok = words <= c.n;
      else if (c.type === 'contains' && c.any) ok = c.any.some(x => t.includes(x.toLowerCase())); else if (c.type === 'containsAll' && c.all) ok = c.all.every(x => t.includes(x.toLowerCase()));
      else if (c.type === 'minSentences') ok = (model.match(/[.!?؟…]+/g) || []).length >= c.n; else if (c.type === 'question') ok = /[?؟]/.test(model); else return;
      n++; if (!ok) { bad++; console.log(lang, id, c.type, c.pattern || c.n || JSON.stringify(c.any || c.all), '|', c.label); }
    });
    (ch.writing || []).forEach(w => one(w.id, w.model, w.checks));
    (ch.lessons || []).forEach(l => (l.sets || []).forEach(s => { if (s.kind === 'personal') s.items.forEach((i, k) => one(l.id + '/' + k, i.model, i.checks)); }));
  });
});
console.log(n + ' checks, ' + bad + ' failed'); process.exit(bad ? 1 : 0);
