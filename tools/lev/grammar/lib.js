// helpers for the lev grammar pages: lesson sections, and the check that every Arabic string carries a Latin reading the reader accepts
const fs = require('fs'), Rd = require('../read.js'), M = require('./maps.js');
const AR = /[ء-ي]/, cl = s => String(s == null ? '' : s).replace(/[.,;:!?؟،؛…"«»()“”]/g, ' ').replace(/\s+/g, ' ').trim();
const strip = s => String(s).replace(/<br>/g, ' ').replace(/<[^>]+>/g, '');
const MARKR = /[ً-ٰٟ]/, LETTER = /[ء-يٱ-ۓ]/;
function levMarks(x) {   // gate.js levMarks, returns the first unmarked word or ''
  let bad = '';
  String(x).split(/[^ء-ْٰٱ-ۓـ]+/).filter(Boolean).forEach(w => { if (bad) return;
    const cs = [...w.replace(/ـ/g, '')];
    for (let i = 0; i < cs.length; i++) {
      const c = cs[i]; if (!LETTER.test(c) || 'اوىيةآٱ'.includes(c) && !MARKR.test(cs[i + 1] || '') || (c === 'ة')) continue;
      let j = i + 1; if (MARKR.test(cs[j] || '')) continue;
      const nx = cs[j], nn = cs[j + 1];
      if (j >= cs.length) continue; if (nx === 'ة') continue;
      if ('اويى'.includes(nx) && !MARKR.test(nn || '')) continue;
      let k2 = j + 1, sh = false; while (MARKR.test(cs[k2] || '')) { if (cs[k2] === 'ّ') sh = true; k2++; }
      { const tail = cs.slice(i).filter(ch => LETTER.test(ch)).join(''), pre1 = cs.slice(0, i).filter(ch => LETTER.test(ch)).join(''); if (c === 'ل' && ((tail === 'لله' && /ا$/.test(pre1)) || (tail === 'له' && /الل?$/.test(pre1 + 'ل') && /ا$/.test(pre1.slice(0, -1))))) continue; }
      if (c === 'ل' && sh && i > 0 && cs.slice(0, i).filter(ch => LETTER.test(ch)).join('') === 'ل') continue;
      if (c === 'ل' && sh && 'اإأٱ'.includes(cs[i - 1] || '#')) { const pre = cs.slice(0, i - 1).filter(ch => LETTER.test(ch)).join(''); if (pre === '' || (pre.length === 1 && 'وفبكلعه'.includes(pre)) || (pre.length === 2 && pre[0] === 'و' && 'بلفك'.includes(pre[1]))) continue; }
      if (i === 0 && cs.length === 2 && 'ويبلفك'.includes(c)) continue;
      bad = w; return;
    }
  });
  return bad;
}
/* one Arabic string with its Latin: same number of parts (split on / and ، against / and ,), each read by the reader */
function pairOk(x, t) {
  const xs = strip(x).split(/\s*[\/،]\s*/).map(cl).filter(Boolean), ts = strip(t).split(/\s*[\/,]\s*/).map(cl).filter(Boolean);
  if (xs.length !== ts.length) { if (Rd.matches(cl(strip(x)), cl(strip(t)))) return ''; const t1 = strip(t).split(/\s*[,:]\s*/)[0]; if (xs.length === 1 && Rd.matches(cl(xs[0]), cl(t1)) && !levMarks(xs[0])) return ''; return 'parts differ: ' + strip(x) + ' / ' + strip(t); }
  for (let i = 0; i < xs.length; i++) { const xx = xs[i].replace(/\.\.\./g, ' ').trim(), tt = ts[i].replace(/\.\.\./g, ' ').trim(); if (/^[\d\s]+$/.test(xx)) continue; if (xx.split(/\s+/).every(q => q.replace(/[ـً-ْ]/g, '').length === 1)) continue; if (!Rd.matches(cl(xx), cl(tt))) return 'does not read: ' + xx + ' / ' + tt; const m = levMarks(xx); if (m) return 'unmarked: ' + m; }
  return '';
}
/* inline: every run of Arabic must be followed by (Latin) */
function htmlFaults(html) {
  const out = []; let s = strip(html);
  const re = /([ء-ي][ء-ْٰٱ-ۓـ\s\/،؟!.,:…«»]*?)\s*\(([^()]*)\)/g; let m, rest = s;
  while ((m = re.exec(s))) { const x = m[1].trim(), t = m[2]; if (!AR.test(x)) continue; if (AR.test(t)) { out.push('Arabic in brackets: ' + t); continue; } const f = pairOk(x, t); if (f) out.push(f); rest = rest.replace(m[0], ' '); }
  if (AR.test(rest)) out.push('Arabic with no Latin: ' + (rest.match(/[ء-ي][^a-zA-Z]*/) || [''])[0].trim().slice(0, 40));
  return out;
}
function tableFaults(b) {
  const out = [];
  (b.rows || []).forEach(r => {
    const cells = r.map(strip), ai = cells.map((c, i) => AR.test(c) ? i : -1).filter(i => i >= 0); if (!ai.length) return;
    const li = cells.map((c, i) => !AR.test(c) && /[a-zāīūēōʔʕḥṣḍṭẓ]/i.test(c) ? i : -1).filter(i => i >= 0);
    // alternating: each Arabic cell followed by a Latin cell
    if (ai.every(i => li.includes(i + 1))) { ai.forEach(i => { const f = pairOk(cells[i], cells[i + 1]); if (f) out.push(f); }); return; }
    // one Latin cell with as many comma parts as there are Arabic cells
    const lat = li.find(i => i > ai[ai.length - 1] && cells[i].split(/\s*,\s*/).length === ai.length);
    if (lat != null) { const ts = cells[lat].split(/\s*,\s*/); ai.forEach((i, k) => { const f = pairOk(cells[i], ts[k]); if (f) out.push(f); }); return; }
    out.push('Arabic with no Latin cell: ' + cells.join(' | ').slice(0, 80));
  });
  return out;
}
function blockFaults(b) {
  if (b.t === 'ex') return [].concat(...b.items.map(i => !AR.test(i.x) ? [] : !i.tr ? ['ex without tr: ' + i.x] : (() => { const f = []; if (!Rd.matches(cl(i.x), cl(i.tr))) f.push('ex does not read: ' + i.x + ' / ' + i.tr); const m = levMarks(i.x); if (m) f.push('ex unmarked: ' + m); return f; })()));
  if (b.t === 'table') return tableFaults(b);
  if (b.t === 'tabs') return [].concat(...b.tabs.map(t => [].concat(...(t.blocks || []).map(blockFaults))));
  if (b.t === 'list') return [].concat(...b.items.map(htmlFaults));
  if (b.t === 'p' || b.t === 'note' || b.t === 'model') return htmlFaults(b.html);
  if (b.t === 'h') return AR.test(b.text) ? ['Arabic in a heading: ' + b.text] : [];
  return [];
}
/* ---- lesson sections ---- */
const LES = {}; M.units.forEach(j => j.lessons.forEach(l => { LES[l.id] = l; }));
const clone = o => JSON.parse(JSON.stringify(o));
function section(lid, head) {
  const l = LES[lid]; if (!l) throw new Error('no lesson ' + lid);
  const bs = l.blocks, i = bs.findIndex(b => b.t === 'h' && b.text === head); if (i < 0) throw new Error('no heading "' + head + '" in ' + lid + ': ' + bs.filter(b => b.t === 'h').map(b => b.text).join(' | '));
  const out = []; for (let k = i + 1; k < bs.length && bs[k].t !== 'h'; k++) out.push(clone(bs[k])); return out;
}
module.exports = { section, blockFaults, htmlFaults, LES, clone, strip, cl, AR, levMarks, pairOk };
