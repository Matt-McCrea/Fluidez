#!/usr/bin/env node
/* ============================================================================
 * build-irregular.js: nederlands/data/irregular.js (window.NL_IRREG) for Vlot's
 * "Which verbs" option in Werkwoorden.   node tools/nl/build-irregular.js [--print]
 *
 * irregularIn(verb, tense) compares the verb's real forms (nederlands/data/verbs.js)
 * with what the regular (weak) rule gives. The rule:
 *   stem   the infinitive without -en; one consonant after a single vowel in the last
 *          syllable doubles the vowel (maken, maak; lopen, loop; nemen, neem), a double
 *          consonant is written single (kennen, ken; hebben, heb), -v becomes -f and
 *          -z becomes -s at the end (leef, lees); zien and doen keep their vowels (zie, doe).
 *          In an unstressed ending (-el-, -er-, -en-, -em-: wandelen, luisteren, ordenen)
 *          both spellings count as regular.
 *   ott    ik = stem; jij, u, hij = stem + t (no second t); wij, zij = the infinitive.
 *          komen (kom, not koom), mogen, kunnen, zullen, willen (wil, not wilt), weten (weet),
 *          hebben, zijn, are irregular. gaan, staan, doen, zien are not: ga, sta, doe, zie are the stem.
 *   ovt, vtt, cond   past tense and participle against stem + te/de ('t kofschip on the
 *          infinitive's stem), the participle with or without ge-; every strong and mixed
 *          verb (liep, gelopen; bracht, gebracht) is irregular. cond (zou, kon) follows ovt.
 *   imp    the stem (zijn: wees is irregular).
 *   toek   zullen or gaan with an infinitive: judged as the present of the verb in the blank.
 *   hz     choosing hebben or zijn is never an irregularity.
 * Separable verbs are judged without their particle.
 * Judgement calls: OVERRIDE below (verb -> tense -> true/false).
 * ========================================================================== */
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = path.join(__dirname, '..', '..');
const OVERRIDE = {
  eindigen: { vtt: false }          // geëindigd: the ge- and the diaeresis hide a regular participle
};
const TENSES = ['ott', 'ovt', 'vtt', 'cond', 'imp', 'toek', 'hz'];

function raw(inf) {                         // the infinitive's stem, before any spelling change
  if (/aan$/.test(inf)) return inf.slice(0, -2);
  if (/[aeou]{1,2}ien$/.test(inf)) return inf.slice(0, -3) + 'i';        // gooien, groeien, draaien: gooi
  if (/[aeiou]en$/.test(inf)) return inf.slice(0, -1);                    // zien, doen: zie, doe
  if (/en$/.test(inf)) return inf.slice(0, -2);
  return inf;
}
function stems(inf) {                       // [strict stem, ...also accepted]
  const s = raw(inf);
  let out = [s];
  if (/(^|[^aeiou])[aeou][^aeiouwjx]en$/.test(inf)) {
    const dbl = s.replace(/([aeou])([^aeiou])$/, '$1$1$2');
    out = /(el|er|em|en)en$/.test(inf) ? [dbl, s] : [dbl];
  } else if (/([^aeiou])\1$/.test(s)) out = [s.slice(0, -1)];
  return out.map(x => x.replace(/v$/, 'f').replace(/z$/, 's'));
}
// stem + t: a stem ending in one vowel lengthens it (ga, gaat; sta, staat)
const tform = st => /t$/.test(st) ? st : /(^|[^aeiou])[aeou]$/.test(st) ? st + st.slice(-1) + 't' : st + 't';
function weakEnding(inf) {                  // te or de, by the infinitive's own stem ('t kofschip)
  return /(t|k|f|s|ch|p|x)$/.test(raw(inf).replace(/([^aeiou])\1$/, '$1')) ? 'te' : 'de';
}

function irregularIn(verb, tense) {
  const ov = OVERRIDE[verb.v] && OVERRIDE[verb.v][tense];
  if (ov !== undefined) return ov;
  if (tense === 'hz') return false;
  if (tense === 'cond') return irregularIn(verb, 'ovt');
  if (tense === 'toek') return irregularIn(verb, 'ott');
  const sep = verb.sep || '';
  const cut = x => (sep && x.indexOf(sep) === 0 ? x.slice(sep.length) : x);
  const f = verb.f, inf = cut(f.inf), o = f.ott;
  const ik = cut(o.ik);
  const ok = stems(inf);
  switch (tense) {
    case 'ott':
      return !(ok.indexOf(ik) !== -1 && cut(o.jij) === tform(ik) && cut(o.hij) === tform(ik) && cut(o.u) === tform(ik) &&
        cut(o.jinv) === ik && cut(o.wij) === inf && cut(o.zij) === inf);
    case 'imp': return ok.indexOf(cut(f.imp)) === -1;
    case 'ovt': case 'vtt': {
      if (ok.indexOf(ik) === -1) return true;
      const e = weakEnding(inf);
      if (tense === 'ovt') return !(cut(f.ovt.sg) === ik + e && cut(f.ovt.pl) === ik + e + 'n');
      const x = ik + (e === 'te' ? (/t$/.test(ik) ? '' : 't') : (/d$/.test(ik) ? '' : 'd'));
      const vd = f.vd;
      return !(vd === sep + x || vd === sep + 'ge' + x);
    }
  }
  return false;
}

function load() {
  const w = {}; w.window = w;
  const ctx = vm.createContext(w);
  vm.runInContext(fs.readFileSync(path.join(ROOT, 'nederlands/data/verbs.js'), 'utf8'), ctx);
  vm.runInContext(fs.readFileSync(path.join(ROOT, 'nederlands/data/gaps-ww.js'), 'utf8'), ctx);
  return { verbs: w.NL_VERBS, bank: w.NL_BANK.filter(g => g.k === 'ww') };
}

if (require.main === module) {
  const { verbs, bank } = load();
  verbs.sort((a, b) => a.r - b.r);
  const out = {}, lines = [];
  TENSES.forEach(t => {
    out[t] = verbs.filter(v => irregularIn(v, t)).map(v => v.v);
    const rows = bank.filter(g => g.t === t), inBank = new Set(rows.map(g => g.v));
    const list = out[t].filter(v => inBank.has(v));
    const n = rows.filter(g => list.indexOf(g.v) !== -1).length;
    const reg = [...inBank].filter(v => list.indexOf(v) === -1);
    lines.push(`${t}: ${list.length} irregular verbs with sentences, ${n} of ${rows.length} sentences\n   irregular: ${list.join(' ')}\n   regular:   ${reg.join(' ')}`);
  });
  console.log(process.argv.includes('--print') ? lines.join('\n') : lines.map(l => l.split('\n')[0]).join('\n'));
  const header = `/* ============================================================================
 * IRREGULAR: GENERATED by tools/nl/build-irregular.js. Do not edit.
 * { tense: [verbs irregular in that tense, commonest first] }. The rule is documented
 * in the generator (irregularIn); hz (hebben of zijn) has none.
 * ========================================================================== */
`;
  fs.writeFileSync(path.join(ROOT, 'nederlands/data/irregular.js'), header + '(function (w) {\nw.NL_IRREG = ' + JSON.stringify(out) + ';\n})(window);\n');
}
module.exports = { irregularIn };
