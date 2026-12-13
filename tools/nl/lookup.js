#!/usr/bin/env node
/* node tools/nl/lookup.js opbellen stad groot        one command for the look-ups in docs/dutch/PLAN.md, Checking:
 *   the verb table the desk prints (present to passive) and the auxiliary, the phone app's word entry (gender, plural, diminutive, -e form),
 *   Wiktionary's entry from tools/nl/vendor/index.json, the NT2Lex frequency per level, the rank in nl_50k.txt
 * node tools/nl/lookup.js --attest "rekening houden met" ["..."]    counts in Wiktionary's entries and examples and in nederlands/data/phrases.js */
'use strict';
const fs = require('fs'), vm = require('vm'), path = require('path'), readline = require('readline');
const ROOT = path.resolve(__dirname, '../..') + '/', V = ROOT + 'tools/nl/vendor/';
const a = process.argv.slice(2);
const W = {}; W.window = W; W.Desk = { lite: o => Object.assign({ fold: String }, o) }; vm.createContext(W);
['nederlands/data/verbs.js', 'desk/nl/lang.js'].forEach(f => vm.runInContext(fs.readFileSync(ROOT + f, 'utf8'), W));
const words = require(ROOT + 'nederlands/data/words.js'), phrases = require(ROOT + 'nederlands/data/phrases.js');
const lc = s => String(s).toLowerCase().normalize('NFC');
if (!a.length) { console.log('usage: node tools/nl/lookup.js woord ...  |  --attest "frase" ...'); process.exit(0); }
if (a[0] === '--attest') {
  const qs = a.slice(1).map(lc), n = qs.map(() => ({ ph: 0, e: 0, x: 0, ex: [] }));
  phrases.forEach(p => { const t = lc([p.nl].concat(p.alt || []).join(' | ')); qs.forEach((q, i) => { if (t.indexOf(q) >= 0) n[i].ph++; }); });
  const rl = readline.createInterface({ input: fs.createReadStream(V + 'kaikki-dutch.jsonl', { encoding: 'utf8' }) });
  rl.on('line', l => { const t = lc(l); qs.forEach((q, i) => { if (t.indexOf(q) < 0) return; let d; try { d = JSON.parse(l); } catch (e) { return; } if (lc(d.word || '') === q) n[i].e++; (d.senses || []).forEach(s => (s.examples || []).forEach(e => { if (lc(e.text || '').indexOf(q) >= 0) { n[i].x++; if (n[i].ex.length < 4) n[i].ex.push(e.text); } })); }); });
  rl.on('close', () => qs.forEach((q, i) => { console.log('"' + q + '": phrase list ' + n[i].ph + ', Wiktionary entries ' + n[i].e + ', Wiktionary examples ' + n[i].x); n[i].ex.forEach(e => console.log('   ' + e)); }));
} else {
  const I = require(V + 'index.json'), lines = fs.readFileSync(V + 'nt2lex.tsv', 'utf8').split('\n'), rank = fs.readFileSync(V + 'nl_50k.txt', 'utf8').split('\n');
  const LV = ['A1', 'A2', 'B1', 'B2', 'C1'], COL = [3, 8, 13, 18, 23];
  a.forEach(w => {
    console.log('== ' + w);
    const vs = (W.NL_VERBS || []).filter(v => v.v === w || v.v === w.replace(/\s+/g, ''));
    vs.forEach(v => {
      console.log('  verb: ' + v.v + ' = ' + (v.en || '') + ', auxiliary ' + ({ h: 'hebben', z: 'zijn', hz: 'hebben or zijn' }[v.aux] || v.aux || '?') + (v.sep ? ', separable' : '') + (v.refl ? ', reflexive' : ''));
      try { W.Desk.lang.conj.tenses(v).forEach(t => console.log('    ' + t.id + ': ' + t.rows.map(r => r[1]).join(' | '))); } catch (e) { console.log('    (table: ' + e.message + ')'); }
    });
    const ws = words.filter(x => x.nl === w || lc(x.nl).replace(/^(de|het|een) /, '') === lc(w));
    ws.forEach(x => console.log('  phone word: ' + x.nl + ' (' + x.pos + (x.g ? ', ' + x.g : '') + ') ' + x.en + (x.pl ? '; plural ' + x.pl : '') + (x.dim ? '; diminutive ' + x.dim : '') + (x.ae ? '; -e form ' + x.ae : '') + ', band ' + x.b + ', rank ' + x.r));
    if (!vs.length && !ws.length) console.log('  phone app: not there');
    const E = I[w] || I[lc(w)] || [];
    if (!E.length) console.log('  Wiktionary: not there (the index is lower case lemmas; try the infinitive or the singular)');
    E.forEach(e => console.log('  Wiktionary: ' + e.pos + ' ' + (e.hx || '') + ' ' + JSON.stringify(e.cf || e.fm || []).slice(0, 500) + (e.gl ? '\n      ' + e.gl[0].slice(0, 140) : '')));
    const lx = lines.filter(l => l.split('\t')[0] === w);
    if (!lx.length) console.log('  NT2Lex: not there');
    lx.forEach(l => { const c = l.split('\t'); console.log('  NT2Lex ' + c[1] + ': ' + LV.map((v, i) => v + ' ' + (c[COL[i] + 1] || '-')).join(', ') + '   (F per level; A1 to C1)'); });
    const r = rank.findIndex(l => l.split(' ')[0] === w); console.log('  rank in nl_50k: ' + (r < 0 ? 'not in the list' : (r + 1)));
  });
}
