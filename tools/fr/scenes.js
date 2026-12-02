// French and Dutch conversations: tools/desk/src/<fr|nl>/scenes.txt says, turn by turn, what a reply must contain, more model replies,
// and replies that must pass (y) and must not (n). Same idea as tools/es-scenes (Spanish).
// node tools/fr/scenes.js fr|nl   writes it into tools/desk/src/<lang>/chNN.json (free, require, accept, intent). Then build the desk.
// tools/test-frnl-scenes.js runs every reply through the page's own accepted().
// Format:  # a1-01   @ 3 (turn)
//   intent New English line        need LABEL | alternative / alternative        not LABEL | alternative / alternative
//   yes (no non, nee at the start)  no (no oui, ja)  affirm (no negative)  question  vous tu (French)  u je (Dutch)
//   + a further model reply   drop <exact old model>   y a right reply   n a wrong one
// Alternatives: words; (a|b); (word)? may be missing; ouv* any ending; ".." anything within the sentence; "r:" a plain regular expression.
// Accents and capitals do not matter. The last check of every turn is the proofreader of the language (desk/<lang>/lang.js, check 'proof').
'use strict';
const fs = require('fs'), path = require('path'), SRC = path.resolve(__dirname, '../desk/src') + '/';
const CLASS = { a: '[aàâä]', e: '[eéèêë]', i: '[iîï]', o: '[oôö]', u: '[uùûü]', c: '[cç]' };
function rx1(alt) {
  if (/^r:/.test(alt)) return alt.slice(2).replace(/'/g, "['’]");
  alt = alt.replace(/\s*\.\.\s*/g, '\u0001'); let o = '';
  for (let i = 0; i < alt.length; i++) {
    const c = alt[i], lc = c.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
    if (c === '\u0001') { o += '(?:[^.?!]*[^\\p{L}\\d.?!])'; continue; }
    if (c === ' ') { o += '[^\\p{L}\\d]+'; continue; }
    if (c === "'" || c === '’') { o += '[^\\p{L}\\d]{0,2}'; continue; }
    if (c === '*') { o += '\\p{L}*'; continue; }
    if (c === '?' && !o.endsWith(')')) { o = o.replace(/(\[[^\]]+\]|\p{L})$/u, '(?:$1)?'); continue; }
    if (c === '?') { let d = 0, k = o.length - 1; for (; k >= 0; k--) { if (o[k] === ')') d++; else if (o[k] === '(' && !--d) break; } const g = o.slice(k); o = o.slice(0, k) + '(?:' + g + (alt[i + 1] === ' ' ? '[^\\p{L}\\d]+' : '') + ')?'; if (alt[i + 1] === ' ') i++; continue; }
    if (c === '(') { o += '(?:'; continue; } if (c === ')' || c === '|') { o += c; continue; }
    if (lc === 'œ') { o += '(?:œ|oe)'; continue; }
    o += CLASS[lc] || (/[.+^$[\]{}\\]/.test(c) ? '\\' + c : lc);
  }
  return o;
}
const split = s => s.split(' / ').map(x => x.trim()).filter(Boolean);
const body = alts => '(?<![\\p{L}\\d])(?:' + split(alts).map(rx1).join('|') + ')(?![\\p{L}\\d])';
const need = (label, alts) => ({ type: 'regex', pattern: body(alts), flags: 'iu', label });
const not = (label, alts) => ({ type: 'regex', pattern: '^(?![\\s\\S]*' + body(alts) + ')', flags: 'iu', label });
const W = { fr: {
  yes: ['say yes, not no', "r:^[^\\p{L}]*non"], no: ['say no, not yes', 'r:^[^\\p{L}]*oui'], affirm: ['say it without ne … pas', "ne / r:n' / pas / jamais / rien / aucun*"],
  vous: ['say vous, not tu', "tu / te / r:t' / toi / ton / ta / tes / salut / coucou"], tu: ['say tu, not vous', 'vous / votre / vos'] }, nl: {
  yes: ['say yes, not no', 'r:^[^\\p{L}]*nee'], no: ['say no, not yes', 'r:^[^\\p{L}]*ja'], affirm: ['say it without niet or geen', 'niet / geen / nooit / niets / niemand'],
  u: ['say u, not je', 'je / jij / jou / jouw / alsjeblieft / doei / hoi'], je: ['say je, not u', 'u / uw / alstublieft'] } };
function parse(lang) {
  const file = SRC + lang + '/scenes.txt', units = {}; let un = null, t = null;
  fs.readFileSync(file, 'utf8').split('\n').forEach((raw, i) => {
    const line = raw.trim(), at = lang + '/scenes.txt:' + (i + 1) + ': '; if (!line || line.startsWith('//')) return;
    const m = /^(#|@|intent|need|not|question|yes|no|affirm|vous|tu|u|je|\+|drop|y|n)(?:\s+(.*))?$/.exec(line); if (!m) throw new Error(at + line);
    const k = m[1], v = m[2] || '';
    if (k === '#') { if (units[v]) throw new Error(at + 'twice'); un = units[v] = {}; return; }
    if (k === '@') { if (un[v]) throw new Error(at + 'twice'); t = un[v] = { req: [], plus: [], drop: [], y: [], n: [], at }; return; }
    if (k === 'need' || k === 'not') { const q = v.indexOf(' | '); if (q < 0) throw new Error(at + 'no label'); const r = (k === 'need' ? need : not)(v.slice(0, q).trim(), v.slice(q + 3)); try { new RegExp(r.pattern, r.flags); } catch (e) { throw new Error(at + e.message); } t.req.push(r); }
    else if (k === 'question') t.req.push({ type: 'question', label: 'ask a question' });
    else if (W[lang][k]) t.req.push(not(W[lang][k][0], W[lang][k][1]));
    else if (k === '+') t.plus.push(v); else if (k === 'intent') t.intent = v; else t[k].push(v);
  });
  Object.keys(units).forEach(u => Object.keys(units[u]).forEach(n => units[u][n].req.push({ type: 'proof', label: 'the right forms' })));
  return units;
}
/* the turns of a chapter with the checks put in */
function put(ch, src) {
  ch.scenes.forEach(sc => sc.turns.forEach((t, i) => { const o = src[ch.id] && src[ch.id][i + 1]; if (!o) return;
    t.free = true; t.require = o.req; if (o.intent) t.intent = o.intent; t.accept = t.accept.filter(a => !o.drop.includes(a)); o.plus.forEach(p => { if (!t.accept.includes(p)) t.accept.push(p); }); }));
  return ch;
}
module.exports = { parse, put, SRC };
if (require.main === module) { const lang = process.argv[2], src = parse(lang); let n = 0;
  fs.readdirSync(SRC + lang).filter(f => /^ch\d+\.json$/.test(f)).forEach(f => { const p = SRC + lang + '/' + f, ch = JSON.parse(fs.readFileSync(p, 'utf8')); put(ch, src); n += ch.scenes[0].turns.filter(t => t.free).length; fs.writeFileSync(p, JSON.stringify(ch, null, 1) + '\n'); });
  console.log(lang + ': ' + n + ' turns'); }
