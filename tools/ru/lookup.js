#!/usr/bin/env node
/* node tools/ru/lookup.js город быть красивый       forms and stress from the phone app's data, OpenRussian and Wiktionary, side by side
 * node tools/ru/lookup.js --form города́            which words a form belongs to, and every stress the sources give it
 * node tools/ru/lookup.js --attest "по одному"      counts and examples in Wiktionary's examples (and Tatoeba, if tools/ru/vendor/tatoeba.txt is there)
 * Order of trust (docs/russian/PLAN.md, Checking): 1 the phone app's data, 2 OpenRussian, 3 Wiktionary. Where they disagree on a stress, follow Wiktionary's table and notes. */
'use strict';
const fs = require('fs'), readline = require('readline');
const F = require('./lib-forms'), RU = F.RU;
const a = process.argv.slice(2);
const mk = s => RU.fromApostrophe(String(s || '')).normalize('NFC');

function phoneEntries(w) {
  const out = [], b = F.strip(w);
  require(F.ROOT + 'russkiy/data/words.js').filter(x => F.strip(x.ru) === b).forEach(x => out.push('words: ' + x.ru + ' (' + x.pos + (x.g ? ' ' + x.g : '') + ') ' + x.en + ', band ' + x.b));
  const N = require(F.ROOT + 'russkiy/data/nouns.js'); if (N[b]) out.push('noun ' + N[b].g + (N[b].an ? ' animate' : '') + '\n      sg ' + N[b].sg.join(', ') + '\n      pl ' + N[b].pl.join(', '));
  require(F.ROOT + 'russkiy/data/verbs.js').filter(v => F.strip(v.inf) === b).forEach(v => out.push('verb ' + v.inf + ' (' + v.asp + (v.pair ? ', pair ' + v.pair : '') + ') ' + v.en + '\n      pres ' + (v.pres || []).join(', ') + (v.fut ? '\n      fut ' + v.fut.join(', ') : '') + '\n      past ' + ['m', 'f', 'n', 'pl'].map(k => (v.past || {})[k]).join(', ') + '; imp ' + [(v.imp || {}).sg, (v.imp || {}).pl].join(', ')));
  return out;
}
function openEntries(w) {
  const b = F.strip(w), out = [];
  ['nouns', 'adjectives', 'verbs', 'others'].forEach(f => F.csv(F.V + f + '.csv').filter(r => F.strip(r.bare) === b).forEach(r => {
    const cols = Object.keys(r).filter(c => r[c] && !/^(bare|accented|translations_de|animate|indeclinable|sg_only|pl_only)$/.test(c));
    out.push(f + ': ' + mk(r.accented) + '\n      ' + cols.map(c => c + ' ' + mk(r[c]).replace(/\*/g, '*')).join('; ').replace(/translations_en /, ''));
  }));
  return out;
}
function wiktEntries(ws) {
  const want = new Set(ws.map(F.strip)), res = {}; ws.forEach(w => { res[F.strip(w)] = []; });
  const src = F.V + 'kaikki-russian.jsonl'; if (!fs.existsSync(src)) return Promise.resolve(res);
  const rl = readline.createInterface({ input: fs.createReadStream(src, { encoding: 'utf8' }), crlfDelay: Infinity });
  return new Promise(ok => {
    rl.on('line', l => {
      const m = /^\{.*?"word": "([^"]+)"/.exec(l.slice(0, 4000)) || /"word": "([^"]+)"/.exec(l); if (!m || !want.has(m[1].toLowerCase())) return;
      let d; try { d = JSON.parse(l); } catch (e) { return; }
      const seen = new Set(), fs2 = [];
      (d.forms || []).forEach(f => { if (!f.form || (f.tags || []).some(t => F.META[t]) || !/[Ѐ-ӿ]/.test(f.form)) return; const k = f.form + '|' + (f.tags || []).join(' '); if (!seen.has(k)) { seen.add(k); fs2.push(f.form + ' (' + (f.tags || []).join(' ') + ')'); } });
      const cls = (d.forms || []).filter(f => (f.tags || []).includes('class')).map(f => f.form).join(' ');
      res[m[1].toLowerCase()].push(d.pos + ': ' + ((d.head_templates || [])[0] || {}).expansion + (cls ? '\n      stress/class ' + cls : '') + '\n      ' + (d.senses || []).slice(0, 2).map(s => (s.glosses || [])[0]).filter(Boolean).join('; ') + '\n      forms ' + fs2.slice(0, 40).join(', ') + (fs2.length > 40 ? ' ... (' + (fs2.length - 40) + ' more)' : ''));
    });
    rl.on('close', () => ok(res));
  });
}
async function attest(qs) {
  const src = F.V + 'kaikki-russian.jsonl', tat = F.V + 'tatoeba.txt';
  const rx = qs.map(q => new RegExp('(^|[^\\p{L}])' + F.strip(q).replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/\s+/g, '\\s+') + '(?=$|[^\\p{L}])', 'iu'));
  const n = qs.map(() => ({ w: 0, t: 0, ex: [] }));
  if (fs.existsSync(src)) await new Promise(ok => { const rl = readline.createInterface({ input: fs.createReadStream(src, { encoding: 'utf8' }) }); rl.on('line', l => { if (l.indexOf('"text"') < 0) return; let d; try { d = JSON.parse(l); } catch (e) { return; } (d.senses || []).forEach(s => (s.examples || []).forEach(e => { const t = F.strip(e.text || ''); rx.forEach((r, i) => { if (r.test(t)) { n[i].w++; if (n[i].ex.length < 4) n[i].ex.push(String(e.text)); } }); })); }); rl.on('close', ok); });
  if (fs.existsSync(tat)) fs.readFileSync(tat, 'utf8').split('\n').forEach(l => { const t = F.strip(l); rx.forEach((r, i) => { if (r.test(t)) { n[i].t++; if (n[i].ex.length < 6 && l.length < 200) n[i].ex.push(l); } }); });
  qs.forEach((q, i) => { console.log('"' + q + '": Wiktionary examples ' + n[i].w + (fs.existsSync(tat) ? ', Tatoeba ' + n[i].t : ', Tatoeba not in vendor'));  n[i].ex.forEach(e => console.log('   ' + e)); });
}
(async () => {
  if (!a.length) { console.log('usage: node tools/ru/lookup.js слово ...  |  --form форма ...  |  --attest "фраза" ...'); return; }
  if (a[0] === '--attest') return attest(a.slice(1));
  const idx = await F.load();
  const forms = a[0] === '--form', ws = (forms ? a.slice(1) : a).map(w => w.normalize('NFC'));
  if (forms) {
    ws.forEach(w => {
      const c = F.candidates(idx, w); console.log(F.strip(w) + ': ' + (c.size ? '' : 'no form like this in the data'));
      c.forEach((srcs, f) => console.log('   ' + f + '   (' + srcs.join(', ') + ')'));
      if (c.size > 1) console.log('   LOOK: more than one stress is on record; check the word in its sentence');
    });
    return;
  }
  const wk = await wiktEntries(ws);
  ws.forEach(w => {
    console.log('== ' + w);
    const P = phoneEntries(w), O = openEntries(w), W = wk[F.strip(w)] || [];
    console.log('  phone app' + (P.length ? '' : ': not there')); P.forEach(x => console.log('    ' + x));
    console.log('  OpenRussian' + (O.length ? '' : ': not there')); O.forEach(x => console.log('    ' + x));
    console.log('  Wiktionary' + (W.length ? '' : ': not there')); W.forEach(x => console.log('    ' + x));
    const c = F.candidates(idx, w), pos = new Set([...c.keys()].map(F.at));
    if (pos.size > 1) { console.log('  DISAGREE or homograph, this form is written as:'); c.forEach((s, f) => console.log('    ' + f + '  (' + s.join(', ') + ')')); }
    else if (c.size === 1) console.log('  stress of this form: ' + [...c.keys()][0] + '  (' + [...c.values()][0].join(', ') + ')');
  });
})();
