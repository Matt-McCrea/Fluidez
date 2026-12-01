#!/usr/bin/env node
/* Irish B1 and B2 lessons: practice between the explanations. The sources keep whole sets (the gate counts them); tools/desk/src/ga/inline.json says which
 * items of which set come after which block. Written by `node tools/ga/inline.js make`, then read and corrected by hand ("no": lessons left as they are).
 * apply(chapter) splits the sets: the pieces come first, each with `after` = the number of blocks shown before it; the rest of the set stays in Practice.
 * Keys for saved answers: k ('a0' a piece, 'r1' what is left of set 1, 2 an untouched set).
 * `node tools/ga/inline.js check` tests the file; `show b1-02-l1 ...` prints where the items go. */
'use strict';
const fs = require('fs'), path = require('path'), SRC = path.join(__dirname, '../desk/src/ga/'), FILE = SRC + 'inline.json';
const GA = require('../../gaeilge/js/ga-text.js');
function load() { return fs.existsSync(FILE) ? JSON.parse(fs.readFileSync(FILE, 'utf8')) : {}; }
const key = it => [it.q, it.x, it.en, it.options && it.options[it.answer]].filter(Boolean).join('|');
function apply(ch, data) {
  data = data || load();
  (ch.lessons || []).forEach(l => {
    const p = data[l.id]; if (!p) return; const used = {}, pieces = [];
    p.forEach((x, n) => {
      const s = l.sets[x.set]; if (!s) throw new Error('inline.json ' + l.id + ': no set ' + x.set);
      const items = x.items.map(k => { const i = s.items.findIndex(it => key(it) === k); if (i < 0) throw new Error('inline.json ' + l.id + ': no item ' + k); (used[x.set] = used[x.set] || {})[i] = 1; return s.items[i]; });
      const q = Object.assign({}, s, { title: x.title || s.title, after: x.after, k: 'a' + n, items }); if (q.help) { q.help = q.help.replace(/\s*The last (two|one|three)\b.*$/, ''); if (!q.help) delete q.help; }
      pieces.push(q);
    });
    const rest = l.sets.map((s, i) => used[i] ? Object.assign({}, s, { k: 'r' + i, items: s.items.filter((_, k) => !used[i][k]) }) : Object.assign({}, s, { k: i })).filter(s => s.items.length);
    l.sets = pieces.concat(rest);
  });
  return ch;
}
/* ---- making the plan ---- */
const plain = h => String(h || '').replace(/<[^>]+>/g, ' ');
const toks = s => (GA.fold(plain(s)).match(/[\p{L}\p{M}'-]+/gu) || []).map(w => GA.demutate(w));
const words = b => b.t === 'h' ? b.text : b.t === 'table' ? (b.rows || []).map(r => r.join(' ')).join(' ') + ' ' + (b.head || []).join(' ') : b.t === 'ex' ? b.items.map(i => i.x + ' ' + i.en).join(' ') : b.t === 'list' ? b.items.join(' ') : b.html || '';
function sections(l) {
  const out = []; l.blocks.forEach((b, i) => { if (b.t === 'note') return; if (b.t === 'h' || !out.length) out.push({ title: b.t === 'h' ? b.text : '', start: i, txt: '' }); out[out.length - 1].txt += ' ' + words(b); out[out.length - 1].end = i + 1; });
  return out;
}
function place(l) {
  const S = sections(l).map(s => Object.assign(s, { set: new Set(toks(s.txt)) })), N = S.length;
  const w = t => { const d = S.filter(s => s.set.has(t)).length; return d ? Math.log((N + 1) / d) : 0; };
  const near = t => { if (t.length < 5) return []; const p = t.slice(0, Math.max(4, t.length - 3)); return S.map(s => [...s.set].some(x => x.indexOf(p) === 0) ? 1 : 0); };
  const score = list => { const r = S.map(() => 0); list.forEach(([t, m]) => { const k = w(t); if (k) S.forEach((s, i) => { if (s.set.has(t)) r[i] += k * m; }); else { const n = near(t), d = n.reduce((a, b) => a + b, 0); if (d) n.forEach((v, i) => { if (v) r[i] += 0.6 * Math.log((N + 1) / d) * m; }); } }); return r; };
  const need = (kind, it) => {
    const L = []; const add = (s, m) => toks(s).forEach(t => L.push([t, m]));
    if (kind === 'choose') { const right = it.options[it.answer], o = it.options.filter(x => x !== right).map(x => new Set(toks(x))); toks(right).forEach(t => L.push([t, o.every(s => s.has(t)) ? 1 : 2])); add(it.x, 1); add(it.q, 0.7); add(it.why, 0.7); }
    else { add(it.x, 3); const m = /\(([^)]*)\)/.exec(it.q || ''); if (m) add(m[1], 2); add(String(it.q || '').replace(/\([^)]*\)/g, ''), 0.8); add(it.why, 0.7); add(it.en, 0.3); }
    const r = score(L), max = Math.max(...r); if (max < 2) return 99;
    let k = 0; r.forEach((v, i) => { if (v >= 0.55 * max) k = i; }); return k;
  };
  return { S, need };
}
function make(l) {
  const { S, need } = place(l); if (S.length < 3) return null;
  const pool = []; l.sets.forEach((s, si) => { if (s.kind === 'choose' || s.kind === 'gap' && !/Back again/.test(s.title)) s.items.forEach((it, i) => { if (!(it.q || '').match(/\((?:[a-z ,']+)\)$/) || s.kind !== 'gap' || !/last two/.test(s.help || '') || i < s.items.length - 2) pool.push({ si, i, it, kind: s.kind, n: need(s.kind, it) }); }); });
  const left = l.sets.map(s => s.items.length), plan = [], used = new Set();
  for (let k = 0; k < S.length - 1 && plan.length < 3; k++) {
    const by = {}; pool.forEach(p => { if (p.n <= k && !used.has(p)) (by[p.si] = by[p.si] || []).push(p); });
    let best = null;
    Object.keys(by).forEach(si => { let a = by[si].slice(); const rest = left[si] - a.length; if (rest === 1 || rest === 2) a = a.slice(0, a.length - (3 - rest)); if (a.length >= 3 && (!best || a.length > best.length)) best = a; });
    if (!best) continue; best = best.slice(0, 8);
    best.forEach(p => used.add(p)); left[best[0].si] -= best.length;
    plan.push({ after: S[k].end, set: best[0].si, title: best.every(p => p.n === k) && S[k].title ? S[k].title : l.sets[best[0].si].title, items: best.map(p => key(p.it)), _: best.map(p => p.n) });
  }
  return plan.length ? { plan, S } : null;
}
function check() {
  const data = load(); let n = 0, bad = 0; const ok = (c, m) => { n++; if (!c) { bad++; console.log('FAIL ' + m); } };
  fs.readdirSync(SRC).filter(f => /^ch\d+\.json$/.test(f)).forEach(f => {
    const a = JSON.parse(fs.readFileSync(SRC + f, 'utf8')), b = apply(JSON.parse(JSON.stringify(a)), data);
    a.lessons.forEach((l, i) => { const m = b.lessons[i], flat = x => x.sets.map(s => s.items.map(it => s.kind + key(it) + (it.prompt || '') + (it.bad || ''))).reduce((p, q) => p.concat(q), []).sort().join('#');
      ok(flat(l) === flat(m), l.id + ' lost or doubled an item');
      ok(new Set(m.sets.map(s => s.k)).size === m.sets.length || !data[l.id], l.id + ' keys');
      m.sets.forEach(s => { if (s.after == null) { if (data[l.id] && s.kind !== 'personal') ok(s.items.length >= 3, l.id + ' leaves a set of ' + s.items.length + ': ' + s.title); return; }
        ok(s.items.length >= 3 && s.after > 0 && s.after < l.blocks.length && /^(h|note)$/.test(l.blocks[s.after].t), l.id + ' piece after ' + s.after); }); });
  });
  console.log(bad ? bad + ' FAILED' : 'inline practice: ' + n + ' checks passed'); process.exitCode = bad ? 1 : 0;
}
module.exports = { apply, key, sections };
if (require.main === module && process.argv[2] === 'check') check();
else if (require.main === module) {
  const a = process.argv.slice(2), all = fs.readdirSync(SRC).filter(f => /^ch\d+\.json$/.test(f)).sort().map(f => JSON.parse(fs.readFileSync(SRC + f, 'utf8'))).filter(c => c.band === 'B1' || c.band === 'B2');
  const out = {}; let n = 0, no = 0; const old = load();
  all.forEach(c => c.lessons.forEach(l => {
    const r = make(l); if (!r) { no++; if (a[0] === 'show' && a.includes(l.id)) console.log(l.id, 'none'); return; } n++;
    out[l.id] = r.plan.map(p => { const q = Object.assign({}, p); delete q._; return q; });
    if (a[0] === 'show' && (a.length === 1 || a.includes(l.id))) { console.log('== ' + l.id + ' ' + l.title + ' | ' + r.S.map((s, i) => i + ':' + s.title).join(' / ')); r.plan.forEach(p => console.log('  after ' + p.title + ' [' + p.set + ' ' + l.sets[p.set].title + '] ' + p.items.map((k, i) => p._[i] + ' ' + k.split('|').slice(-1)[0].slice(0, 40)).join(' ; '))); }
  }));
  if (a[0] === 'make') { const keep = old.no || []; keep.forEach(id => delete out[id]); Object.assign(out, old.hand || {}); fs.writeFileSync(FILE, JSON.stringify(Object.assign({ no: keep, hand: old.hand || {} }, out), null, 1) + '\n'); }
  console.log(n + ' lessons with practice between the explanations, ' + no + ' without');
}
