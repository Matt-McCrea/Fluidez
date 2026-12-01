// Spanish conversations: tools/es-scenes/<part>.txt says, turn by turn, what a reply must contain, more model replies, and replies that
// must pass (y) and must not (n). apply.js puts it into data/scenes/*.js; tools/test-es-scenes.js runs every reply through the real page code.
// Format:
//   # sc-u32-c
//   @ t1
//   intent New English line for "Your turn" (only when the old one must change)
//   need LABEL | alternative / alternative       all need lines must be met; LABEL is shown to the learner ("ask him for help")
//   not LABEL | alternative / alternative        none may appear
//   question                                     a question mark
//   usted                                        no tú forms
//   tu                                           no usted address (only where the brief says tú)
//   + a further model reply                      drop <exact old model>   removes one
//   y a learner's reply that is right            n one that is not
// Alternatives: words; (a|b) either; (word)? or (a|b)? may be missing; ayud* any ending; ".." anything within the same sentence.
// Accents, capitals and n for ñ do not matter, except when the alternative starts with "=" (=trabajé).
'use strict';
const fs = require('fs'), path = require('path'), DIR = __dirname;
const CLASS = { a: '[aá]', e: '[eé]', i: '[ií]', o: '[oó]', u: '[uúü]', n: '[nñ]' };
function rx1(alt) {
  alt = alt.trim(); let exact = false; if (alt[0] === '=') { exact = true; alt = alt.slice(1); }
  alt = alt.replace(/\s*\.\.\s*/g, '\u0001');
  let o = '';
  for (let i = 0; i < alt.length; i++) {
    const c = alt[i], lc = c.normalize('NFD').replace(/[̀́̈̃]/g, '').toLowerCase();
    if (c === '\u0001') { o += '(?:[^.?!]*[^\\p{L}\\d.?!])'; continue; }
    if (c === ' ') { while (alt[i + 1] === ' ') i++; o += '[^\\p{L}\\d]+'; continue; }
    if (c === '*') { o += '\\p{L}*'; continue; }
    if ('()|?'.includes(c)) {
      if (c === '(') { o += '(?:'; continue; }
      if (c === '?') { // optional group or word, with the space after it
        if (o.endsWith(')')) { let d = 0, k = o.length - 1; for (; k >= 0; k--) { if (o[k] === ')' && o[k - 1] !== '\\') d++; else if (o[k] === '(' && o[k - 1] !== '\\') { d--; if (!d) break; } } o = o.slice(0, k) + '(?:' + o.slice(k) + (alt[i + 1] === ' ' ? '[^\\p{L}\\d]+' : '') + ')?'; }
        else { const m = /(?:\[[^\]]+\]|\p{L})+$/u.exec(o); o = o.slice(0, m.index) + '(?:' + m[0] + (alt[i + 1] === ' ' ? '[^\\p{L}\\d]+' : '') + ')?'; }
        if (alt[i + 1] === ' ') i++; continue;
      }
      o += c; continue;
    }
    if (/[.+^$[\]{}\\]/.test(c)) { o += '\\' + c; continue; }
    if (exact) o += c; else o += CLASS[lc] || (lc === c.toLowerCase() ? c : lc);
  }
  return o;
}
const split = s => { const out = []; let d = 0, cur = ''; for (let i = 0; i < s.length; i++) { const c = s[i]; if (c === '(') d++; if (c === ')') d--; if (c === '/' && !d && s[i - 1] === ' ' && s[i + 1] === ' ') { out.push(cur); cur = ''; } else cur += c; } out.push(cur); return out.map(x => x.trim()).filter(Boolean); };
function body(alts) { return '(?<![\\p{L}\\d])(?:' + split(alts).map(rx1).join('|') + ')(?![\\p{L}\\d])'; }
function need(label, alts) { return { type: 'regex', pattern: body(alts), flags: 'iu', label: label }; }
function not(label, alts) { return { type: 'regex', pattern: '^(?![\\s\\S]*' + body(alts) + ')', flags: 'iu', label: label }; }
// Address with tú, by words that can be nothing else: no disculpas, formas, Tomás, siéntese, atrás, triste.
const TU = '(?<![\\p{L}\\d])(?:te|ti|contigo|t[uú]|tus|tuy[oa]s?|eres|estás|tienes|puedes|quieres|vas|sabes|vienes|haces|dices|ves|crees|piensas|necesitas|trabajas|vives|hablas|conoces|sigues|prefieres|llegas|sales|pones|traes|das|dejas|llamas|comes|lees|entiendes|recuerdas|esperas|buscas|pagas|vendes|cierras|abres|pides|sientes|duermes|vuelves|empiezas|juegas|escribes|oyes|debes|valoras|pierdes|has|hayas|puedas|quieras|tengas|vengas|hagas|digas|seas|estés|sepas|vayas|creas|eras|ibas|estabas|tenías|querías|podías|sabías|habías|decías|hacías|pudieras|quisieras|fueras|tuvieras|hubieras|hicieras|podrías|querrías|tendrías|dirías|harías|darías|irías|serías|estarías|vendrías|habrías|(?!viste|existe|insiste|resiste|persiste|consiste|asiste|desiste|triste|chiste|contraste|gaste|baste|desgaste|aste)\\p{L}+[ai]ste|\\p{L}+[aei]rás|podrás|tendrás|querrás|vendrás|dirás|harás|sabrás|habrás|saldrás|pondrás|dime|dame|dile|ven|haz|hazme|hazlo|ten|ponte|vete|siéntate|cuéntame|ayúdame|déjame|perdóname|perdona|escúchame|créeme|mírame|espérame|tranquilízate|quédate|acuérdate|imagínate|fíjate|no te preocupes)(?![\\p{L}\\d])';
function parse(file) {
  const scenes = {}; let sc = null, t = null;
  fs.readFileSync(file, 'utf8').split('\n').forEach((raw, i) => {
    const line = raw.trim(), at = path.basename(file) + ':' + (i + 1) + ': '; if (!line || line.startsWith('//')) return;
    const m = /^(#|@|intent|need|not|question|usted|tu|\+|drop|y|n)(?:\s+(.*))?$/.exec(line); if (!m) throw new Error(at + line);
    const k = m[1], v = m[2] || '';
    if (k === '#') { if (scenes[v]) throw new Error(at + v + ' twice'); sc = scenes[v] = {}; t = null; return; }
    if (k === '@') { if (sc[v]) throw new Error(at + v + ' twice'); t = sc[v] = { req: [], plus: [], drop: [], y: [], n: [], at: at }; return; }
    if (!t) throw new Error(at + 'no turn');
    if (k === 'need' || k === 'not') { const q = v.indexOf(' | '); if (q < 0) throw new Error(at + 'no label'); try { const r = (k === 'need' ? need : not)(v.slice(0, q).trim(), v.slice(q + 3)); new RegExp(r.pattern, r.flags); t.req.push(r); } catch (e) { throw new Error(at + e.message); } }
    else if (k === 'question') t.req.push({ type: 'question', label: 'ask a question' });
    else if (k === 'usted') t.req.push({ type: 'regex', pattern: '^(?![\\s\\S]*' + TU + ')', flags: 'iu', label: 'use usted, not tú' });
    else if (k === 'tu') t.req.push(not('use tú, not usted', 'usted'));
    else if (k === '+') t.plus.push(v); else if (k === 'intent') t.intent = v; else t[k].push(v);
  });
  return scenes;
}
const files = () => fs.readdirSync(DIR).filter(f => /\.txt$/.test(f)).sort().map(f => path.join(DIR, f));
module.exports = { parse, files, body };
