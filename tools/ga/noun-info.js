// Headwords of a lesson: "coinneal (f)" becomes x "coinneal" with info "feminine · genitive coinnle · plural coinnle" (BuNaMo). Used by tools/desk/build.js for ga.
const lex = require('./lex');
let ix = null;
function forms(l, g) {   // a noun's forms, by lemma and gender; null when BuNaMo has none or several that differ
  if (!ix) { ix = new Map(); for (const [w, as] of lex.load().map) as.forEach(a => { if (a.p !== 'n') return; const k = a.l; if (!ix.has(k)) ix.set(k, []); ix.get(k).push([w, a]); }); }
  const f = ix.get(l); if (!f) return null;
  const gs = new Set(f.filter(([, a]) => a.n === 's' && a.c === 'n').map(([, a]) => a.g)); if (g && !gs.has(g)) return null; if (gs.size > 1) return null;
  const pick = (n, c) => [...new Set(f.filter(([, a]) => a.n === n && a.c === c).map(([w]) => w))];
  return { g: [...gs][0], gen: pick('s', 'g'), pl: pick('p', 'n') };
}
function word(w, band) {
  const m = /^(.*?)\s*\((m|f)(?:,? ?(pl))?(?:,? (gen|pl)\. ([^)]+))?\)\s*$/.exec(w.x); if (!m) return w;
  const o = Object.assign({}, w, { x: m[1] }), bits = [m[2] === 'm' ? 'masculine' : 'feminine'];
  if (m[3]) bits.push('plural');
  else if (!/\s/.test(m[1])) {
    const f = forms(m[1], m[2]), gen = m[4] === 'gen' ? m[5] : f && f.gen.length === 1 && f.gen[0], pl = m[4] === 'pl' ? m[5] : f && f.pl.length === 1 && f.pl[0];
    if (gen && band !== 'A1' && band !== 'A2') bits.push('genitive ' + gen);
    if (pl) bits.push('plural ' + pl);
  } else if (m[4]) bits.push((m[4] === 'gen' ? 'genitive ' : 'plural ') + m[5]);
  o.info = bits.join(', '); return o;
}
module.exports = { word, forms };
