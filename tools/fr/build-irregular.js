#!/usr/bin/env node
/* ============================================================================
 * build-irregular.js: francais/data/irregular.js (window.FR_IRREG) for Couramment's
 * "Which verbs" option in Verbes.   node tools/fr/build-irregular.js [--print]
 *
 * irregularIn(verb, tense) compares the verb's real forms (francais/data/verbs.js)
 * with what the regular rule gives. The three regular models are -er (parler, with
 * its spelling changes: manger, commencer, acheter, appeler, préférer, payer),
 * -ir like finir, -re like vendre. Per tense (the sheet's tense units):
 *   pres, imper  every form against the verb's model; a verb outside the three
 *                models (any -oir, -ire, -aire, prendre, mettre, aller, venir...) is irregular
 *   imp          against the nous stem of the present (only être breaks it)
 *   fut, cond    against the infinitive (the -er spelling changes count as regular);
 *                irregular stems (aller, avoir, venir, voir, envoyer...) are irregular
 *   subj         je, tu, il, ils against the ils stem, nous and vous against the nous
 *                stem (faire, savoir, pouvoir, aller, vouloir, valoir, avoir, être break it);
 *                verbs with two stems (venir, prendre, boire, devoir) count as irregular too
 *   pc, pqp      the past participle against the model (-é, -i, -u): eu, été, fait, pris,
 *                ouvert, venu... are irregular, so is every verb outside the models
 *   ae, fp       never: choosing avoir or être is not an irregularity; the going-to
 *                tense uses aller, which is irregular in the present, and is
 *                judged as the present of the verb that stands in the blank.
 * Pronominal verbs are judged without the pronoun; être as an auxiliary is not an
 * irregularity.
 * Judgement calls: OVERRIDE below (verb -> tense -> true/false).
 * ========================================================================== */
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = path.join(__dirname, '..', '..');
const OVERRIDE = {
  // defective verbs have only il forms, so the rules cannot see them: imparfait and subjunctive follow the regular pattern
  falloir: { imp: false },
  pleuvoir: { imp: false, subj: false }
};
const PERS = ['je', 'tu', 'il', 'nous', 'vous', 'ils'];
const TENSES = ['pres', 'imp', 'pc', 'ae', 'fp', 'fut', 'cond', 'imper', 'pqp', 'subj'];

const DOUBLE = /^(r?appeler|épeler|jeter|rejeter|projeter|surjeter|renouveler|ensorceler|étiqueter|feuilleter|cacheter|interpeller|hoqueter|décacheter|déjeter)$/;
const YER = /[^aeiouy]?(ay|oy|uy)er$/;
function stemPlus(stem, ending) {
  if (/^[aouâô]/.test(ending)) { if (/g$/.test(stem)) return stem + 'e' + ending; if (/c$/.test(stem)) return stem.slice(0, -1) + 'ç' + ending; }
  return stem + ending;
}
function erForms(inf) {
  const stem = inf.slice(0, -2);
  let mute = stem, fut = stem;
  if (DOUBLE.test(inf)) { mute = stem + stem.slice(-1); fut = mute; }
  else if (YER.test(inf)) { mute = stem.slice(0, -1) + 'i'; fut = mute; }
  else if (/e[^aeiouyéèê]$/.test(stem)) { mute = stem.slice(0, -2) + 'è' + stem.slice(-1); fut = mute; }
  else if (/é([^aeiouy]|[^aeiouy][lr])$/.test(stem)) { mute = stem.replace(/é([^é]*)$/, 'è$1'); }
  const m = x => mute + x;
  const pres = { je: m('e'), tu: m('es'), il: m('e'), nous: stemPlus(stem, 'ons'), vous: stem + 'ez', ils: m('ent') };
  return { pres, imper: { tu: pres.je, nous: pres.nous, vous: pres.vous }, pp: stem + 'é', futStem: fut + 'er' };
}
function irForms(inf) {
  const st = inf.slice(0, -1), s = st + 'ss';
  const pres = { je: st + 's', tu: st + 's', il: st + 't', nous: s + 'ons', vous: s + 'ez', ils: s + 'ent' };
  return { pres, imper: { tu: pres.tu, nous: pres.nous, vous: pres.vous }, pp: st, futStem: inf };
}
function reForms(inf) {
  const st = inf.slice(0, -2);
  const pres = { je: st + 's', tu: st + 's', il: st, nous: st + 'ons', vous: st + 'ez', ils: st + 'ent' };
  return { pres, imper: { tu: pres.tu, nous: pres.nous, vous: pres.vous }, pp: st + 'u', futStem: st + 'r' };
}
// the regular model a verb belongs to, or null (then it is irregular where the model is the test)
function model(inf, f) {
  if (/er$/.test(inf)) return erForms(inf);
  if (/ir$/.test(inf) && f.pres.nous && /issons$/.test(f.pres.nous) && !/^(haïr|fleurir|maudire)$/.test(inf)) return irForms(inf);
  if (/(end|ond|erd|ord)re$/.test(inf) && !/prendre$/.test(inf)) return reForms(inf);
  return null;
}
// the stem before -ions / -iez: mangeons -> mang (mangions), commençons -> commenc (commencions)
function ionStem(s) { return s.replace(/ge$/, 'g').replace(/ç$/, 'c'); }
function same(rule, real, persons) { return persons.every(p => rule[p] === real[p]); }

function load() {
  const w = {}; w.window = w;
  const ctx = vm.createContext(w);
  vm.runInContext(fs.readFileSync(path.join(ROOT, 'francais/data/verbs.js'), 'utf8'), ctx);
  vm.runInContext(fs.readFileSync(path.join(ROOT, 'francais/data/gaps-vb.js'), 'utf8'), ctx);
  return { verbs: w.FR_VERBS, bank: w.FR_BANK.filter(g => g.k === 'vb') };
}

function irregularIn(verb, tense) {
  const ov = OVERRIDE[verb.v] && OVERRIDE[verb.v][tense];
  if (ov !== undefined) return ov;
  const f = verb.f, inf = verb.v.replace(/^(se |s')/, '');
  if (tense === 'ae') return false;
  if (tense === 'fp') return irregularIn(verb, 'pres');
  if (verb.def) return true;           // falloir, pleuvoir: only the il forms, a pattern of their own
  const mod = model(inf, f);
  switch (tense) {
    case 'pres': return !mod || !same(mod.pres, f.pres, PERS);
    case 'imper': return !mod || !same(mod.imper, f.imper, ['tu', 'nous', 'vous']);
    case 'pc': case 'pqp': {         // the participle's ending: -er é, -ir i (dormi, parti too), -dre u
      const pp = /er$/.test(inf) ? inf.slice(0, -2) + 'é' : /ir$/.test(inf) ? inf.slice(0, -1) : /(end|ond|erd|ord)re$/.test(inf) && !/prendre$/.test(inf) ? inf.slice(0, -2) + 'u' : null;
      return pp !== f.pp;
    }
    case 'imp': {
      const s = f.pres.nous.replace(/ons$/, '');
      if (!/ons$/.test(f.pres.nous)) return true;
      const i = ionStem(s);
      return !same({ je: stemPlus(s, 'ais'), tu: stemPlus(s, 'ais'), il: stemPlus(s, 'ait'), nous: i + 'ions', vous: i + 'iez', ils: stemPlus(s, 'aient') }, f.imp, PERS);
    }
    case 'fut': case 'cond': {
      const b = mod ? mod.futStem : inf.replace(/e$/, '');
      const E = tense === 'fut' ? ['ai', 'as', 'a', 'ons', 'ez', 'ont'] : ['ais', 'ais', 'ait', 'ions', 'iez', 'aient'];
      const rule = {}; PERS.forEach((p, i) => { rule[p] = b + E[i]; });
      return !same(rule, f[tense], PERS);
    }
    case 'subj': {
      const ils = f.pres.ils.replace(/ent$/, ''), nous = f.pres.nous.replace(/ons$/, '');
      if (!/ent$/.test(f.pres.ils) || !/ons$/.test(f.pres.nous)) return true;
      if (!mod && ils !== nous) return true;      // two stems (que je vienne, que nous venions): taught with the irregular ones
      const i = ionStem(nous);
      return !same({ je: ils + 'e', tu: ils + 'es', il: ils + 'e', nous: i + 'ions', vous: i + 'iez', ils: ils + 'ent' }, f.subj, PERS);
    }
  }
  return false;
}

if (require.main === module) {
  const { verbs, bank } = load();
  const byV = {}; verbs.forEach(v => { byV[v.v] = v; });
  const out = {}, rows = {};
  TENSES.forEach(t => { out[t] = []; rows[t] = bank.filter(g => g.t === t); });
  verbs.sort((a, b) => a.r - b.r);
  // fp rows: which verb is in the blank
  verbs.forEach(v => { TENSES.forEach(t => { if (irregularIn(v, t)) out[t].push(v.v); }); });
  const lines = [];
  TENSES.forEach(t => {
    const inBank = new Set(rows[t].map(g => g.v));
    const list = out[t].filter(v => inBank.has(v));
    const n = rows[t].filter(g => list.indexOf(g.v) !== -1).length;
    const reg = [...inBank].filter(v => list.indexOf(v) === -1);
    lines.push(`${t}: ${list.length} irregular verbs with sentences, ${n} of ${rows[t].length} sentences\n   irregular: ${list.join(' ')}\n   regular:   ${reg.join(' ')}`);
  });
  if (process.argv.includes('--print')) console.log(lines.join('\n'));
  else console.log(lines.map(l => l.split('\n')[0]).join('\n'));
  const keep = {};
  TENSES.forEach(t => { keep[t] = out[t]; });
  const header = `/* ============================================================================
 * IRREGULAR: GENERATED by tools/fr/build-irregular.js. Do not edit.
 * { tense: [verbs irregular in that tense, commonest first] }. The rule is documented
 * in the generator (irregularIn); ae (avoir ou être) has none.
 * ========================================================================== */
`;
  fs.writeFileSync(path.join(ROOT, 'francais/data/irregular.js'), header + '(function (w) {\nw.FR_IRREG = ' + JSON.stringify(keep) + ';\n})(window);\n');
}
module.exports = { irregularIn };
