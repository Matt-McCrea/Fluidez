// Latin for Arabic in lesson prose and tables, from the units' own aligned lines (reader-checked)
const T = require('./translit.js'), M = require('./maps.js'), Rd = require('../read.js'), L = require('./lib.js');
const cl = M.cl, rev = new Map();
M.lines.forEach((v, k) => { const a = k.split(' '), b = v.tr.split(' '); if (a.length !== b.length) return; a.forEach((w, i) => { if (!Rd.matches(w, b[i])) return; let m = rev.get(w); if (!m) rev.set(w, m = {}); m[b[i]] = (m[b[i]] || 0) + 1; }); });
const FALL = {}, NAME = { 'ا': 'alif', 'ب': 'bā', 'ت': 'tā', 'ث': 'thā', 'ج': 'jīm', 'ح': 'ḥā', 'خ': 'khā', 'د': 'dāl', 'ذ': 'dhāl', 'ر': 'rā', 'ز': 'zāy', 'س': 'sīn', 'ش': 'shīn', 'ص': 'ṣād', 'ض': 'ḍād', 'ط': 'ṭā', 'ظ': 'ẓā', 'ع': 'ʕēn', 'غ': 'ghēn', 'ف': 'fā', 'ق': 'qāf', 'ك': 'kāf', 'ل': 'lām', 'م': 'mīm', 'ن': 'nūn', 'ه': 'hā', 'و': 'wāw', 'ي': 'yā', 'ة': 'tā marbūṭa', 'ء': 'hamza', 'أ': 'hamza', 'إ': 'hamza', 'ؤ': 'hamza', 'ئ': 'hamza', 'ى': 'alif maqṣūra' };
const top = m => Object.keys(m).sort((a, b) => m[b] - m[a])[0];
const AW = /[ء-ْٰٱ-ۓـ]+/g;
function latin(x) {
  const s = String(x).replace(/<[^>]+>/g, ''); const ws = s.match(AW) || []; if (!ws.length) return null;
  const b1 = s.replace(/[\s.,]/g, ''); if (b1.length === 1 && NAME[b1]) return NAME[b1];
  const whole = M.lines.get(cl(s)); let lat = null;
  if (whole) { const t = whole.tr.split(' '); if (t.length === ws.length) lat = t; }
  if (!lat) { lat = ws.map(w => { const l0 = NAME[w]; if (l0) return l0; const m = rev.get(w); if (m) return top(m); const l1 = NAME[w.replace(/[ـًٌٍَُِّْ]/g, '')]; if (l1 && w.replace(/[ًٌٍَُِّْ]/g, '').length <= 2) return l1; const t = T.translit(w); if (t) FALL[w] = t; return t; }); if (lat.some(t => !t)) return null; }
  let i = 0; const out = s.replace(/\.\.\./g, '…').replace(AW, () => '\u0001' + (i++) + '\u0002').replace(/،/g, ',').replace(/؟/g, '?').replace(/؛/g, ';').replace(/[«»]/g, '').replace(/\u0001(\d+)\u0002/g, (m, n) => lat[+n]).replace(/…/g, '...').trim();
  if (!Rd.matches(cl(s), cl(out)) && !lat.every((t, k) => NAME[ws[k].replace(/[ـًٌٍَُِّْ]/g, '')] === t || Rd.matches(ws[k].replace(/ـ/g, ''), t.replace(/^-|-$/g, '')))) return null; return out;
}
const AR = /[ء-ي]/;
/* html: after every Arabic run that has no (Latin) behind it, put (Latin); null if any run has none */
const BAD = [];
/* html: after every Arabic run the lesson left without (Latin), put (Latin); null if a run has none.
 * A bold run is covered when a bracket of Latin follows it, or when it starts a chain A / B (latA / latB). */
function inChain(parts, k) {   // bolds joined by / or , with one bracket after the last, one Latin part each
  let a = k; while (a >= 2 && /^\s*[\/،,]\s*$/.test(parts[a - 1]) && /^<b>/.test(parts[a - 2])) a -= 2;
  let b = k; while (/^\s*[\/،,]\s*$/.test(parts[b + 1] || 'x') && /^<b>/.test(parts[b + 2] || '')) b += 2;
  if (a === b) return false;
  const br = parts.slice(b + 1).join('').match(/^\s*\(([^()<]*)\)/); if (!br || AR.test(br[1])) return false;
  const ts = br[1].split(/\s*[\/,]\s*/), xs = []; for (let q = a; q <= b; q += 2) xs.push(parts[q].slice(3, -4));
  return ts.length === xs.length && xs.every((x, q) => !L.pairOk(x, ts[q]));
}
function latinHtml(html) {
  let bad = false;
  /* a chain A / B whose bracket gives the Latin of A only: each word gets its own Latin, the short bracket goes */
  html = html.replace(/(<b>[^<]*<\/b>(?:\s*[\/،,]\s*<b>[^<]*<\/b>)+)\s*\(([^()<]*)\)/g, (m, chain, br) => { const first = chain.match(/<b>([^<]*)<\/b>/)[1]; return !AR.test(br) && !/[\/,]/.test(br) && !L.pairOk(first, br) ? chain : m; });
  const parts = html.split(/(<b>[^<]*<\/b>)/);
  const out = parts.map((part, k) => {
    if (/^<b>/.test(part)) {
      const inner = part.slice(3, -4); if (!AR.test(inner)) return part;
      const rest = parts.slice(k + 1).join('');
      const br = rest.match(/^\s*\(([^()<]*)\)/); if (br && !AR.test(br[1]) && !L.pairOk(inner, br[1])) return part;
      if (inChain(parts, k)) return part;
      const t = latin(inner.replace(/[.!:]$/, '')); if (!t) { bad = true; BAD.push(inner); return part; }
      return part + ' (' + t + ')';
    }
    return part.replace(/(^|>)([^<]*)/g, (m, a, txt) => a + txt.replace(/([ء-ْٰٱ-ۓـ]+(?:[ ،]+[ء-ْٰٱ-ۓـ]+)*[؟]?)(?!\s*\()/g, run => { const t = latin(run); if (!t) { bad = true; BAD.push(run); return run; } return run + ' (' + t + ')'; }));
  });
  return bad ? null : out.join('');
}
function fixBlock(b) {
  b = L.clone(b);
  if (b.t === 'p' || b.t === 'note') { const h = latinHtml(b.html); if (h == null) return null; b.html = h; }
  else if (b.t === 'list') { const it = b.items.map(latinHtml); if (it.some(x => x == null)) return null; b.items = it; }
  else if (b.t === 'table') {
    if (!L.blockFaults(b).length) return b;
    const rows = b.rows.map(r => r.map(L.strip)), n = (b.head || rows[0]).length;
    const arCols = [...Array(n).keys()].filter(c => rows.some(r => AR.test(r[c] || '')) && !rows.some(r => r[c + 1] != null && !AR.test(r[c + 1]) && /[āīūʕʔḥ]/.test(r[c + 1])));
    if (!arCols.length) return null;
    const good = []; const nr = b.rows.map((r, k) => { let ok = true; const o = []; r.forEach((c, i) => { o.push(c); if (arCols.includes(i)) { const t = AR.test(L.strip(c)) ? latin(L.strip(c).replace(/\s*\/\s*/g, ' / ')) : ''; if (t == null) ok = false; o.push(t || ''); } }); if (ok) good.push(k); return o; });
    if (good.length < Math.max(2, b.rows.length / 2)) return null;
    b.rows = good.map(k => nr[k]);
    const head = b.head ? [] : null; if (head) b.head.forEach((c, i) => { head.push(c); if (arCols.includes(i)) head.push('Latin'); });
    if (head) b.head = head; if (b.targetCols) b.targetCols = b.targetCols.map(c => c + arCols.filter(a => a < c).length);
  }
  else if (b.t === 'ex') { b.items = b.items.filter(i => !L.blockFaults({ t: 'ex', items: [i] }).length); if (!b.items.length) return null; }
  return L.blockFaults(b).length ? null : b;
}
module.exports = { BAD, FALL, NAME, latin, latinHtml, fixBlock };
if (require.main === module) {
  let ok = 0, n = 0; const fails = [];
  Object.keys(L.LES).forEach(lid => { const bs = L.LES[lid].blocks; bs.forEach(b => { if (b.t === 'h' || b.t === 'tabs') return; n++; const f = fixBlock(b); if (f) ok++; else fails.push(lid + ' ' + b.t + ': ' + JSON.stringify(b).slice(0, 160)); }); });
  console.log(ok + ' of ' + n + ' lesson blocks pass after Latin'); fails.slice(0, 40).forEach(f => console.log('  ' + f));
}
