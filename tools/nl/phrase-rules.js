'use strict';
/* Other ways of saying a phrase that follow a rule, Dutch of the Netherlands (tools/nl/build-phrases.js):
 * je and jij, me and mij, we and wij, ze and zij; je and u where the English names neither; alsjeblieft and alstublieft;
 * kun/kan je, hebt/heeft u; even and hoor left out; numbers in digits; a time word first or after the verb.
 * alts(phrase) -> [strings]. */
const path = require('path'), V = require(path.join(__dirname, '../../nederlands/data/verbs.js')), W = require(path.join(__dirname, '../../nederlands/data/words.js'));
const F = {}; V.forEach(v => { const o = (v.f || {}).ott || {}; Object.entries(o).forEach(([p, w]) => { (F[w] = F[w] || []).push({ v, p }); }); if (v.f && v.f.imp) (F[v.f.imp] = F[v.f.imp] || []).push({ v, p: 'imp' }); });
const N = {}, SG = {}; W.forEach(w => { if (w.pos === 'n') { N[w.nl] = 1; if (w.pl) N[w.pl] = 1; if (w.pl && w.pl !== w.nl) SG[w.nl] = 1; } });
const up = s => s.charAt(0).toUpperCase() + s.slice(1), B = '(?<![\\p{L}])', E = '(?![\\p{L}])', rx = (s, f) => new RegExp(B + s + E, f || 'gu');
const NUM = { twee: 2, drie: 3, vier: 4, vijf: 5, zes: 6, zeven: 7, acht: 8, negen: 9, tien: 10, elf: 11, twaalf: 12, twintig: 20, dertig: 30, veertig: 40, vijftig: 50, honderd: 100 };
const TIME = '(?:morgen|vandaag|gisteren|vanavond|vanmiddag|vanochtend|overmorgen|straks|nu|meestal|soms|altijd|volgende week|vorige week|dit weekend|elke dag|zaterdag|zondag|maandag|dinsdag|woensdag|donderdag|vrijdag|\'s ochtends|\'s avonds|\'s morgens)';
function lemma(w) { const r = F[w]; if (!r) return null; const v = r[0].v; return r.every(x => x.v === v) ? v : null; }
/* je to u: the verb before je (jinv) becomes the u form; je after the verb or at the start; jouw, je + noun to uw */
function jeToU(s) {
  if (rx('(jullie|elkaar)', 'u').test(s)) return null; let ok = true;
  /* a command with je after it (Maak je geen zorgen, Doe je jas aan): je is your or the verb's own, never the u form */
  { const m0 = /^(\p{L}+) je(?!\p{L})/u.exec(s); if (m0 && !/\?$/.test(s) && F[m0[1].toLowerCase()]) return null; }
  if (/(^|[^\p{L}])(je|jij) je(?!\p{L})/u.test(s)) return null;
  { const w0 = (/^(\p{L}+)/u.exec(s) || [])[1]; if (w0 && !/^(Je|Jij|Dank|Leuk|Fijn|Gefeliciteerd|Op|Wat|Ik|Bedankt)$/.test(w0) && /!$/.test(s)) return null; }
  s = s.replace(/(^|(?:^|[^\p{L}])(?:wat|waar|hoe|wanneer|waarom|welke|wie|hoeveel|hoelang|laat|voor \p{L}+) )(\p{L}+) (je|jij)(?!\p{L})/giu, (a, pre, vb, j, off, str) => { const v = lemma(vb.toLowerCase()), nx = str.slice(off + a.length + 1).split(/[\s,.?!]/)[0]; if (!v || /^(was|is|zijn|waren|wordt|word)$/i.test(vb) || (v.f.ott || {}).jinv !== vb.toLowerCase() || (v.f.ott || {}).hij === vb.toLowerCase() && pre !== '' && j === 'je' && nx && !F[nx.toLowerCase()] && !/^(dat|het|dit|een|de|me|mij|ons|morgen|vandaag|nu|nog|ook|niet|al|er|daar|hier|iets|wat|even|graag|zin|tijd|thuis|getrouwd|jarig)$/i.test(nx) && N[nx.toLowerCase()]) return a; const f = (v.f.ott || {}).u; if (!f) { ok = false; return a; } return pre + (/^\p{Lu}/u.test(vb) ? up(f) : f) + ' u'; });
  s = s.replace(/^(Je|Jij) (\p{L}+)/u, (a, j, vb) => { const v = lemma(vb.toLowerCase()); if (!v || (v.f.ott || {}).jij !== vb.toLowerCase()) { ok = false; return a; } return 'U ' + ((v.f.ott || {}).u || vb); });
  s = s.replace(/(?<![\p{L}])(je|jouw) (\p{L}+(?:'s)?)/gu, (a, j, nx) => (N[nx.toLowerCase()] || /'s$/.test(nx)) && !F[nx.toLowerCase()] || j === 'jouw' ? 'uw ' + nx : a);
  s = s.replace(rx('(jouw|je)(?= \\p{L})'), (a, j, off, str) => { const nx = str.slice(off + a.length + 1).split(/[\s,.?!]/)[0]; return N[nx] || j === 'jouw' ? 'uw' : a; });
  s = s.replace(/(?<![\p{L}])(voor|van|met|aan|op|in|bij|naar|om|over|uit) je (\p{L}+)/giu, (a, pr, w) => N[w.toLowerCase()] || /(heid|ing|schap|teit)$/.test(w) ? pr + ' uw ' + w : a);   /* voor je gastvrijheid: your */
  s = s.replace(rx('(je|jou)'), 'u').replace(rx('alsjeblieft'), 'alstublieft').replace(/(?<!\p{L})([Dd])ank (je|jij)(?!\p{L})/gu, '$1ank u').replace(rx('[Dd]ankjewel'), 'dank u wel');
  if (rx('(je|jij|jou|jouw)', 'iu').test(s)) return null;
  let bad = false; s.replace(/(\p{L}+) u(?!\p{L})/gu, (a, w) => { const v = lemma(w.toLowerCase()); if (/^(dank|voor|met|aan|van|op|bij|naar|zie|kan|mag|wil|help)$/i.test(w) && !F[w.toLowerCase()] || /^(dank|voor|met|aan|van|op|bij|naar|leuk|fijn|aangenaam)$/i.test(w)) return a; if (!F[w.toLowerCase()] || !v || (v.f.ott || {}).u !== w.toLowerCase()) bad = true; return a; }); if (/^U (\p{L}+)/u.test(s)) { const w = /^U (\p{L}+)/u.exec(s)[1], v = lemma(w); if (F[w] && (!v || (v.f.ott || {}).u !== w)) bad = true; }
  if (/^(\p{L}+) uw /u.test(s) && F[/^(\p{L}+)/u.exec(s)[1].toLowerCase()]) bad = true;
  return ok && !bad ? s : null;
}
function uToJe(s) {
  let ok = true; if (rx('(zich|uzelf)', 'u').test(s)) return null;
  /* a polite command (Zegt u het maar) is said without je: never Zeg je het maar */
  { const m0 = /^(\p{L}+) u(?!\p{L})/u.exec(s); if (m0 && !/\?$/.test(s) && F[m0[1].toLowerCase()]) return null; }
  s = s.replace(rx('(\\p{L}+) u'), (a, vb) => { const v = lemma(vb.toLowerCase()); if (!v) { if (F[vb.toLowerCase()]) ok = false; return a; } const o = v.f.ott || {}; if (o.u !== vb.toLowerCase() && !(vb.toLowerCase() === 'hebt' && v.v === 'hebben')) { if (F[vb.toLowerCase()]) ok = false; return a; } const f = o.jinv; if (!f) { ok = false; return a; } return (/^\p{Lu}/u.test(vb) ? up(f) : f) + ' je'; });
  s = s.replace(/^U (\p{L}+)/u, (a, vb) => { const v = lemma(vb.toLowerCase()); if (!v) { ok = false; return a; } return 'Je ' + ((v.f.ott || {}).jij || vb); });
  s = s.replace(rx('uw'), 'je').replace(rx('u'), 'je').replace(rx('alstublieft'), 'alsjeblieft');
  return ok && !rx('(u|uw)', 'u').test(s) ? s : null;
}
function alts(p) {
  const s0 = p.nl, out = new Set(), add = x => { if (x && x !== s0) out.add(x.replace(/\s+/g, ' ').replace(/ ([,.?!])/g, '$1')); };
  const reg = /\((polite|informal|formal|to anyone)/.test(p.en), list = [s0].concat(p.alt || []);
  list.forEach(s => {
    /* je and jij after a verb, me and mij, we and wij, ze and zij */
    if (rx('je', 'u').test(s) && /\?$/.test(s)) { const t = s.replace(rx('(\\p{L}+) je(?= (?:\\p{L}+[^\\p{L}]*$|\\p{L}+ \\p{L}+[^\\p{L}]*$|[^\\p{L}]*$))'), (a, vb, off, str) => { const nx = str.slice(off + a.length + 1).split(/[\s,.?!]/)[0]; return F[vb.toLowerCase()] && (off === 0 || !N[nx] && !/'s$/.test(nx)) ? vb + ' jij' : a; }); add(t); }
    if (/^Jij /.test(s) && s.split(' ').length > 3) add(s.replace(/^Jij /, 'Je '));
    [['mij', 'me'], ['me', 'mij'], ['wij', 'we'], ['we', 'wij'], ['zij', 'ze'], ['jou', 'je']].forEach(([a, b]) => { if (rx(a, 'u').test(s) && !rx('(volgens|voor|met|van|aan|bij|naar|op|tegen) ' + a, 'iu').test(s) && !(a === 'me' && rx('(voel|schaam|verveel|verheug)', 'u').test(s)) && !(a === 'jou' && rx('(van jou|voor jou|aan jou)', 'u').test(s))) add(s.replace(rx(a), b).replace(rx(up(a)), up(b))); });
    if (rx('alstublieft', 'u').test(s) && !/\(polite/.test(p.en)) add(s.replace(rx('alstublieft'), 'alsjeblieft'));
    if (/, alstublieft\.$/.test(s) && /(winkel|hulp)/.test(p.th)) add(s.replace(/, alstublieft\.$/, ', graag.'));
    if (/, graag\.$/.test(s)) add(s.replace(/, graag\.$/, ', alstublieft.'));
    [['Kun je', 'Kan je'], ['kun je', 'kan je'], ['Heeft u', 'Hebt u'], ['heeft u', 'hebt u'], ['hou ', 'houd '], ['houd ', 'hou ']].forEach(([a, b]) => { if (s.indexOf(a) >= 0) add(s.replace(a, b)); });
    if (rx('(even|hoor)', 'u').test(s) && s.split(' ').length > 3 && !/even \p{L}+ als/u.test(s)) add(s.replace(/ (even|hoor)(?=[\s,.?!])/g, ''));
    if (rx('(twee|drie|vier|vijf|zes|zeven|acht|negen|tien|elf|twaalf|twintig|dertig|veertig|vijftig|honderd) (jaar|uur|euro|minuten|dagen|weken|graden|kinderen|keer)', 'u').test(s)) add(s.replace(rx('(twee|drie|vier|vijf|zes|zeven|acht|negen|tien|elf|twaalf|twintig|dertig|veertig|vijftig|honderd) (jaar|uur|euro|minuten|dagen|weken|graden|kinderen|keer)'), (a, n, u) => NUM[n] + ' ' + u));
    /* a time word first: Morgen werk ik. / Ik werk morgen. */
    let m = new RegExp('^(' + TIME.slice(3, -1).replace(/\|/g, '|') + ') (\\p{L}+) (ik|je|jij|we|wij|hij|ze|zij|u)( .*)?([.!])$', 'iu').exec(s);
    if (m && F[m[2].toLowerCase()] && !/^ (me|mij|je|zich|ons|het|hem|haar|u)(?!\p{L})/u.test(m[4] || '')) add(up(m[3]) + ' ' + m[2].toLowerCase() + ' ' + m[1].toLowerCase().replace(/^'s/, "'s") + (m[4] || '') + m[5]);
    m = new RegExp('^(Ik|Je|Jij|We|Wij|Hij|Ze|Zij|U) (\\p{L}+) (' + TIME.slice(3, -1) + ')( .*)?([.!])$', 'u').exec(s);
    if (m && F[m[2]] && !/^ (me|mij|je|zich|ons|het|hem|haar|u)(?!\p{L})/u.test(m[4] || '')) add(up(m[3]) + ' ' + m[2] + ' ' + m[1].toLowerCase().replace(/^u$/, 'u') + (m[4] || '') + m[5]);
  });
  if (!reg) list.concat([...out]).forEach(s => { if (rx('(je|jij|jou|jouw|alsjeblieft)', 'iu').test(s)) add(jeToU(s)); else if (rx('(u|uw)', 'u').test(s) && !/^U ook/.test(s)) add(uToJe(s)); });
  return [...out].filter(x => x !== s0 && !bad(x));
}
/* forms the rules once made and must never make again (panel r4): volgens me, u before a noun (uw), u without zich, je in a polite command */
function bad(x) {
  if (/(?<!\p{L})[Vv]olgens me(?!\p{L})|^Met me /u.test(x) || /(?<!\p{L})u geen zorgen/u.test(x) || /^Zeg je het maar/u.test(x)) return true;
  /* not a question, and u before one thing with no word for whose: Geeft u jas maar */
  return !/\?$/.test(x) && (x.match(/(?<!\p{L})u (\p{L}+)/gu) || []).some(m => { const w = m.slice(2).toLowerCase(); return SG[w] && !F[w]; });
}
module.exports = { alts, bad };
