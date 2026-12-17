// Step 1 of the Greek data build: one streaming pass over English kaikki (and, with --el, Greek kaikki)
// into slim caches in tools/el/vendor/ (gitignored), so that the builders never re-read the big files.
//   nice -n 15 node --max-old-space-size=3000 tools/el/extract.js        -> vendor/cache-en.json, vendor/freq-lemmas.json
//   nice -n 15 node --max-old-space-size=3000 tools/el/extract.js --el   -> vendor/cache-el.json (lemmas named in ellinika/data)
'use strict';
const fs = require('fs');
const path = require('path');
const { V, lines, key, cleanForm, JUNK } = require('./lib.js');

const KEEP = new Set(['verb', 'noun', 'adj', 'adv', 'num', 'pron', 'det', 'article', 'prep', 'conj', 'particle', 'intj']);
const FN = new Set(['article', 'pron', 'det', 'particle', 'prep', 'conj', 'adv', 'intj', 'num']);

async function english() {
  const en = new Map();
  await lines(path.join(V, 'kaikki-greek.jsonl'), (o) => {
    if (o.lang_code !== 'el' || !KEEP.has(o.pos)) return;
    let formOf = null, altOf = null;
    const gl = [], stags = new Set();
    for (const s of o.senses || []) {
      if (s.form_of && s.form_of[0]) formOf = formOf || s.form_of[0].word;
      if (s.alt_of && s.alt_of[0]) altOf = altOf || s.alt_of[0].word;
      for (const t of s.tags || []) stags.add(t);
      if (s.glosses && s.glosses.length && gl.length < 6) gl.push({ g: s.glosses[s.glosses.length - 1], t: s.tags || [] });
    }
    const forms = [];
    let tmpl = '', canon = '';
    for (const f of o.forms || []) {
      const t = f.tags || [];
      if (t.includes('romanization') || t.includes('table-tags')) continue;
      if (t.includes('inflection-template')) { tmpl = f.form; continue; }
      if (t.includes('canonical')) { canon = f.form; continue; }
      forms.push([f.form, t.join(' ')]);
    }
    let g = '';
    for (const h of o.head_templates || []) if (h.name === 'el-noun' && h.args && h.args['1']) g = h.args['1'];
    const e = { w: o.word, pos: o.pos, forms, gl, st: [...stags], formOf, altOf, tmpl, canon, g, head: (o.head_templates || []).map((h) => h.expansion).filter(Boolean).slice(-1)[0] || '' };
    const k = key(o.word, o.pos), p = en.get(k);
    if (!p) en.set(k, e);
    else if (p.forms.length < forms.length) { e.gl = e.gl.length ? e.gl.concat(p.gl).slice(0, 8) : p.gl; e.alts = (p.alts || []).concat([p]); en.set(k, e); }
    else { p.gl = p.gl.concat(e.gl).slice(0, 8); if (!p.formOf) p.formOf = e.formOf; }
  });
  const fn = new Set();
  for (const [, e] of en) if (FN.has(e.pos)) fn.add(e.w);
  // lemmatise the frequency list (method of assess.js)
  const bad = (f) => JUNK(cleanForm(f));
  const formIdx = new Map();
  for (const [k, e] of en) {
    if (e.formOf || e.forms.length < 2 || !['verb', 'noun', 'adj'].includes(e.pos)) continue;
    for (const [f] of e.forms) { const c = cleanForm(f); if (bad(c)) continue; const a = formIdx.get(c); if (!a) formIdx.set(c, k); else if (a !== k) formIdx.set(c, '*'); }
  }
  const resolve = (k) => {
    const seen = [k];
    for (let d = 0; d < 4; d++) {
      const e = en.get(seen[seen.length - 1]); const t = e && (e.formOf || e.altOf); if (!t) break;
      let nk = null; for (const p of ['verb', 'noun', 'adj']) if (en.has(key(t, p))) { nk = key(t, p); break; }
      if (!nk || seen.includes(nk)) break; seen.push(nk);
    }
    return seen.reduce((best, c) => (en.get(c).forms.length > en.get(best).forms.length ? c : best), seen[seen.length - 1]);
  };
  const freq = fs.readFileSync(path.join(V, 'el_50k.txt'), 'utf8').split('\n').map((l) => l.trim().split(' ')).filter((p) => p[1]).map((p) => [p[0], +p[1]]);
  const agg = new Map(), contrib = new Map();
  for (const [w, c] of freq) {
    if (w.length < 2) continue;
    let k = null;
    const cands = ['verb', 'noun', 'adj'].map((p) => en.get(key(w, p))).filter(Boolean);
    const rank = (e) => (!e.formOf && !e.altOf && e.forms.length >= 10 ? 0 : (e.formOf || e.altOf) ? 1 : 2);
    cands.sort((a, b) => rank(a) - rank(b) || b.forms.length - a.forms.length);
    if (cands.length && !(fn.has(w) && (rank(cands[0]) > 0 || cands[0].pos !== 'verb' && cands[0].forms.length < 10))) k = resolve(key(cands[0].w, cands[0].pos));
    if (!k && !fn.has(w)) { const g = formIdx.get(w); if (g && g !== '*') k = resolve(g); }
    if (!k && fn.has(w)) k = 'FN|' + w; // function words are ranked too (words.js takes them from the hand file)
    if (!k) continue;
    agg.set(k, (agg.get(k) || 0) + c);
    if (!contrib.has(k)) contrib.set(k, []); if (contrib.get(k).length < 6) contrib.get(k).push(w);
  }
  const ranked = [...agg].sort((a, b) => b[1] - a[1]).map(([k, c]) => [k, c, contrib.get(k)]);
  fs.writeFileSync(path.join(V, 'freq-lemmas.json'), JSON.stringify(ranked));
  fs.writeFileSync(path.join(V, 'cache-en.json'), JSON.stringify([...en.values()]));
  console.log('cache-en: ' + en.size + ' entries; freq-lemmas: ' + ranked.length);
}

async function greek() {
  const need = new Set();
  const D = path.join(__dirname, '..', '..', 'ellinika', 'data');
  for (const f of ['verbs.js', 'nouns.js', 'words.js']) {
    const p = path.join(D, f); if (!fs.existsSync(p)) continue;
    const s = fs.readFileSync(p, 'utf8');
    for (const m of s.matchAll(/"([α-ωάέήίόύώϊϋΐΰς]+)"/g)) need.add(m[1]);
  }
  const el = [];
  await lines(path.join(V, 'elwikt-greek.jsonl'), (o) => {
    if (!need.has(o.word)) return;
    const forms = (o.forms || []).filter((f) => f.tags && !f.tags.includes('inflection-template')).map((f) => [f.form, f.tags.join(' ')]);
    el.push({ w: o.word, pos: o.pos, forms, gl: (o.senses || []).slice(0, 3).map((s) => (s.glosses || []).join('; ')) });
  });
  fs.writeFileSync(path.join(V, 'cache-el.json'), JSON.stringify(el));
  console.log('cache-el: ' + el.length + ' entries for ' + need.size + ' words');
}

(process.argv.includes('--el') ? greek() : english()).catch((e) => { console.error(e); process.exit(1); });
