// Conversations of the Irish, Russian and Arabic desks: tools/lang-scenes/<lang>-<part>.txt says, turn by turn, what a reply must contain,
// more model replies, and replies that must pass (y) and must not (n). apply.js puts it into tools/desk/src/<lang>/chNN.json;
// tools/test-lang-scenes.js runs every reply through the real page code. (Spanish has its own: tools/es-scenes.)
// Format:
//   def NAME | alternative / alternative         a list used below as $NAME
//   # a1-01-sc1
//   @ 1                                          the turn, from 1
//   intent New English line for "Your turn"      (only when the old one must change)
//   need LABEL | alternative / alternative       all need lines must be met; LABEL is shown to the learner ("say who you are")
//   not LABEL | alternative / alternative        none may appear
//   question                                     a question mark
//   + a further model reply                      drop <exact old model>   removes one
//   y a learner's reply that is right            n one that is not; {a|b|} in either: every way is tried
// Alternatives: words; (a|b) either; (word)? may be missing; tion* any ending; ".." anything within the same sentence.
// Irish: long marks do not matter and every word may have séimhiú, urú, h, t- or n-, except when the alternative starts with "=".
// Russian: stress marks and ё do not matter. Arabic: written with its vowels, so that Latin letters can be matched; the script of the
// learner is compared without marks; wa, fa, bi, li, al before the first word are allowed (desk/ar/lang.js, type "say"); no ".." there.
'use strict';
const fs = require('fs'), path = require('path'), DIR = __dirname;
const GA = { a: '[aá]', e: '[eé]', i: '[ií]', o: '[oó]', u: '[uú]' }, MUT = { b: '(?:mb|bh|b)', c: '(?:gc|ch|c)', d: '(?:nd|dh|d)', f: '(?:bhf|fh|f)', g: '(?:ng|gh|g)', m: '(?:mh|m)', p: '(?:bp|ph|p)', s: '(?:ts|sh|s)', t: '(?:dt|th|t)' };
const split = s => { const out = []; let d = 0, cur = ''; for (let i = 0; i < s.length; i++) { const c = s[i]; if (c === '(') d++; if (c === ')') d--; if (c === '/' && !d && s[i - 1] === ' ' && s[i + 1] === ' ') { out.push(cur); cur = ''; } else cur += c; } out.push(cur); return out.map(x => x.trim()).filter(Boolean); };
function rx1(alt, lang) {
  alt = alt.trim(); let exact = false; if (alt[0] === '=') { exact = true; alt = alt.slice(1); }
  alt = alt.replace(/\s*\.\.\s*/g, '\u0001').replace(/[’ʼ]/g, "'").normalize('NFC');
  let o = '', start = true;
  for (let i = 0; i < alt.length; i++) {
    const c = alt[i], lc = c.normalize('NFD').replace(/[̀́]/g, '').toLowerCase(), low = c.toLowerCase();
    if (c === '\u0001') { o += '[^\\p{L}\\p{M}\\d.?!](?:[^.?!]*[^\\p{L}\\p{M}\\d.?!])?'; start = true; continue; }
    if (c === ' ') { while (alt[i + 1] === ' ') i++; o += '[^\\p{L}\\p{M}\\d]+'; start = true; continue; }
    if (c === '*') { o += '[\\p{L}\\p{M}]*'; continue; }
    if ('()|?'.includes(c)) {
      if (c === '(') { o += '(?:'; continue; }
      if (c === '?') {
        if (!o.endsWith(')')) throw new Error('"?" only after a bracket: ' + alt);
        let d = 0, k = o.length - 1; for (; k >= 0; k--) { if (o[k] === ')' && o[k - 1] !== '\\') d++; else if (o[k] === '(' && o[k - 1] !== '\\') { d--; if (!d) break; } }
        o = o.slice(0, k) + '(?:' + o.slice(k) + (alt[i + 1] === ' ' ? '[^\\p{L}\\p{M}\\d]+' : '') + ')?'; if (alt[i + 1] === ' ') i++; start = true; continue;
      }
      o += c; if (c === '|') start = true; continue;
    }
    if (c === "'") { o += "['’]"; start = true; continue; }
    if (c === '-') { o += '[- ]?'; start = true; continue; }
    if (/[.+^$[\]{}\\]/.test(c)) { o += '\\' + c; start = true; continue; }
    if (lang === 'ru') { o += /[её]/i.test(low) ? '[её]́?' : low === 'э' ? '[эе]\u0301?' : /[аиоуыюя]/.test(low) ? low + '́?' : low; start = false; continue; }
    if (exact) { o += low; start = false; continue; }
    const rest = alt.slice(i).toLowerCase();
    if (start && MUT[lc] && rest[1] !== 'h' && !/^(gc|bp|dt|bhf|mb|nd|ng|ts)/.test(rest)) o += MUT[lc];
    else if (start && GA[lc]) o += '(?:h|n-?|t-?)?' + GA[lc];
    else o += GA[lc] || low;
    start = false;
  }
  return o;
}
function body(alts, lang) { return '(?<![\\p{L}\\p{M}\\d])(?:' + split(alts).map(a => rx1(a, lang)).join('|') + ')(?![\\p{L}\\p{M}\\d])'; }
/* Arabic: every way of (a|b) and (a)? written out */
function ways(alt) {
  const m = /\(([^()]*)\)(\?)?/.exec(alt); if (!m) return [alt.replace(/\s+/g, ' ').trim()];
  return [].concat(...m[1].split('|').concat(m[2] ? [''] : []).map(w => ways(alt.slice(0, m.index) + w + alt.slice(m.index + m[0].length))));
}
function need(label, alts, lang) { return lang === 'ar' ? { label, type: 'say', any: [].concat(...split(alts).map(ways)) } : { label, type: 'regex', pattern: body(alts, lang), flags: 'iu' }; }
function not(label, alts, lang) { return lang === 'ar' ? { label, type: 'none', any: [].concat(...split(alts).map(ways)) } : lang === 'ru' ? { label, type: 'none', pattern: body(alts, lang), flags: 'iu' } : { label, type: 'regex', pattern: '^(?![\\s\\S]*' + body(alts, lang) + ')', flags: 'iu' }; }
function spread(s) { const m = /\{([^{}]*)\}/.exec(s); if (!m) return [s.replace(/\s+/g, ' ').replace(/ ([.,?!])/g, '$1').trim()]; return [].concat(...m[1].split('|').map(w => spread(s.slice(0, m.index) + w + s.slice(m.index + m[0].length)))); }
const langOf = file => path.basename(file).slice(0, 2);
function parse(file) {
  const scenes = {}, defs = {}, lang = langOf(file); let sc = null, t = null;
  fs.readFileSync(file, 'utf8').split('\n').forEach((raw, i) => {
    const line = raw.trim().normalize('NFC'), at = path.basename(file) + ':' + (i + 1) + ': '; if (!line || line.startsWith('//')) return;
    const m = /^(def|#|@|intent|need|not|question|\+|drop|y|n)(?:\s+(.*))?$/.exec(line); if (!m) throw new Error(at + line);
    const k = m[1]; let v = m[2] || '';
    if (/^(def|need|not)$/.test(k)) v = v.replace(/\$([A-Za-z0-9]+)/g, (x, n) => { if (!defs[n]) throw new Error(at + 'no def ' + n); return defs[n]; });
    if (k === 'def') { const q = v.indexOf(' | '); defs[v.slice(0, q).trim()] = v.slice(q + 3).trim(); return; }
    if (k === '#') { if (scenes[v]) throw new Error(at + v + ' twice'); sc = scenes[v] = {}; t = null; return; }
    if (k === '@') { if (sc[v]) throw new Error(at + v + ' twice'); t = sc[v] = { req: [], plus: [], drop: [], y: [], n: [], at: at }; return; }
    if (!t) throw new Error(at + 'no turn');
    if (k === 'need' || k === 'not') { const q = v.indexOf(' | '); if (q < 0) throw new Error(at + 'no label'); try { const r = (k === 'need' ? need : not)(v.slice(0, q).trim(), v.slice(q + 3), lang); if (r.pattern) new RegExp(r.pattern, r.flags); t.req.push(r); } catch (e) { throw new Error(at + e.message); } }
    else if (k === 'question') t.req.push({ type: 'question', label: 'ask a question, with its question mark' });
    else if (k === 'intent') t.intent = v; else if (k === '+') t.plus.push(v); else if (k === 'drop') t.drop.push(v);
    else t[k].push(...spread(v));
  });
  return scenes;
}
const files = () => fs.readdirSync(DIR).filter(f => /^(ga|ru|ar)-.*\.txt$/.test(f)).sort().map(f => path.join(DIR, f));
/* the turn as it stands in the source, with what the text says */
function turn(t0, o, lang) {
  const t = Object.assign({}, t0); if (o.intent) t.intent = o.intent;
  t.accept = t0.accept.filter(x => !o.drop.includes(x)); o.plus.forEach(x => { if (!t.accept.includes(x)) t.accept.push(x); });
  t.require = o.req; t.free = true; return t;
}
module.exports = { parse, files, body, langOf, turn };
