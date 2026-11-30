#!/usr/bin/env node
/* build-irregular.js: which verbs are irregular in which tense, for the Verbs tile's
 * "Which verbs" row. Writes russkiy/data/irregular.js ({tense: [verb, ...]}, commonest first)
 * and prints a list per tense to check by eye.   node tools/ru/build-irregular.js
 *
 * irregularIn(verb, tense), the rule. Stress marks and е/ё never count, a pure stress shift is not an
 * irregularity, and a reflexive verb is judged without its -ся/-сь.
 *   pres (imperfective) and fut (perfective): the six forms must be what the infinitive predicts.
 *     First conjugation: stem (infinitive minus -ть) + ю ешь ет ем ете ют (читать, уметь, гулять, -нуть,
 *       -овать/-евать with у: рисую, -ыва-/-ива- keep their stem).
 *     Second conjugation: stem (infinitive minus the vowel and -ть) + ю ишь ит им ите ят, with у/ат after
 *       ж ч ш щ (говорить, смотреть, держать, слышать).
 *     Anything else is irregular: a consonant change (любить -> люблю, ходить -> хожу), a changed stem
 *       (писать, жить, брать, ждать, мыть, and the -авать verbs давать, вставать, продавать, which drop -ва-), the mixed verbs (хотеть, бежать, есть, дать), and every verb
 *       whose infinitive ends in -ти, -чь or -сть.
 *     An imperfective verb in fut is "буду + infinitive", regular, except быть itself.
 *   past: infinitive minus -ть + л ла ло ли. -ти, -чь, -сть verbs (шёл, мог, нёс) and verbs that lose
 *     the л (умер, исчез) are irregular.
 *   imp: the 3rd person plural without its ending, plus й after a vowel and и or ь after a consonant
 *     (either counts), plus -те in the plural. Anything else (пей, дай, ляг, ешь) is irregular.
 * OVERRIDES: judgement calls, none needed so far. */
'use strict';
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..', '..', 'russkiy');
global.window = global;
const V = require(path.join(ROOT, 'data/verbs.js'));
global.RU_BANK = [];
require(path.join(ROOT, 'data/gaps-glagoly.js'));

const OVERRIDES = { pres: { in: [], out: [] }, past: { in: [], out: [] }, fut: { in: [], out: [] }, imp: { in: [], out: [] } };

const norm = s => String(s || '').normalize('NFD').replace(/\u0301/g, '').replace(/\u0308/g, '').toLowerCase().normalize('NFC');
const HUSH = /[жчшщ]$/;
function stripRefl(s) { return s.replace(/(ся|сь)$/, ''); }

function presRegular(inf, forms) {
  const refl = /ся$/.test(inf);
  inf = stripRefl(inf);
  const f = forms.map(x => stripRefl(norm(x)).replace(/^(.*?)(ся|сь)?$/, '$1'));
  if (f.some(x => !x)) return false;
  const want = [];
  // first conjugation
  if (/нуть$/.test(inf)) { const s = inf.slice(0, -3); want.push(['у', 'ешь', 'ет', 'ем', 'ете', 'ут'].map(e => s + e)); }
  else if (/[ое]вать$/.test(inf) && !/^(.*)(ыва|ива)ть$/.test(inf)) { const s = inf.slice(0, -5) + 'у'; want.push(['ю', 'ешь', 'ет', 'ем', 'ете', 'ют'].map(e => s + e)); }
  if (/(ать|ять|еть|уть|оть)$/.test(inf)) { const s = inf.slice(0, -2); want.push(['ю', 'ешь', 'ет', 'ем', 'ете', 'ют'].map(e => s + e)); }
  // second conjugation
  if (/(ить|еть|ать|ять)$/.test(inf)) {
    const st = inf.slice(0, -3);
    const h = HUSH.test(st);
    want.push([h ? 'у' : 'ю', 'ишь', 'ит', 'им', 'ите', h ? 'ат' : 'ят'].map(e => st + e));
  }
  return want.some(w => w.every((x, i) => x === f[i]));
}
function pastRegular(inf, p) {
  inf = stripRefl(inf);
  if (!/ть$/.test(inf) || /(сть|чь)$/.test(inf)) return false;
  const clean = x => stripRefl(norm(x));
  const base = inf.slice(0, -2);
  return clean(p.m) === base + 'л' && clean(p.f) === base + 'ла' && clean(p.n) === base + 'ло' && clean(p.pl) === base + 'ли';
}
function impRegular(v) {
  const forms = v.asp === 'p' ? v.fut : v.pres;
  if (!forms || !forms[5]) return null;
  const refl = /ся$/.test(v.inf);
  const third = stripRefl(norm(forms[5]));
  const stem = third.replace(/(ют|ут|ят|ат)$/, '');
  const sg = norm(v.imp.sg), pl = norm(v.imp.pl);
  const vowel = /[аеиоуыэюя]$/.test(stem);
  const ends = vowel ? ['й'] : ['и', 'ь'];
  const okSg = ends.some(e => sg === stem + e + (refl ? (e === 'и' ? 'сь' : 'ся') : ''));
  const plsuf = refl ? 'тесь' : 'те';
  const okPl = ends.some(e => pl === stem + e + plsuf);
  return okSg && okPl;
}
function irregularIn(v, tense) {
  const ov = OVERRIDES[tense];
  if (ov.in.indexOf(v.inf) !== -1) return true;
  if (ov.out.indexOf(v.inf) !== -1) return false;
  const inf = norm(v.inf);
  switch (tense) {
    case 'pres': return v.pres ? !presRegular(inf, v.pres) : false;
    case 'fut':
      if (v.asp === 'p') return !presRegular(inf, v.fut);
      return inf === 'быть';
    case 'past': return !pastRegular(inf, v.past);
    case 'imp': { const r = impRegular(v); return r == null ? false : !r; }
  }
  return false;
}

if (require.main === module) {
  const bank = global.RU_BANK.filter(r => r.k === 'glagoly');
  const byInf = {}; V.forEach(v => byInf[v.inf] = v);
  const out = {}, report = [];
  ['pres', 'past', 'fut', 'imp'].forEach(t => {
    const rows = bank.filter(r => r.t === t), verbs = {};
    rows.forEach(r => { verbs[r.v] = (verbs[r.v] || 0) + 1; });
    const irr = Object.keys(verbs).filter(inf => irregularIn(byInf[inf], t)).sort((a, b) => byInf[a].rank - byInf[b].rank);
    out[t] = irr;
    const sent = irr.reduce((n, x) => n + verbs[x], 0);
    report.push(t + ': ' + irr.length + ' of ' + Object.keys(verbs).length + ' verbs, ' + sent + ' of ' + rows.length + ' sentences');
    console.log('\n' + report[report.length - 1] + '\n  ' + irr.map(x => norm(x) + ' (' + verbs[x] + ')').join(', '));
    const reg = Object.keys(verbs).filter(x => irr.indexOf(x) === -1).sort((a, b) => byInf[a].rank - byInf[b].rank);
    if (process.argv.includes('--regular')) console.log('  REGULAR: ' + reg.map(norm).join(', '));
  });
  const js = '/* Svobodno irregular verbs per tense: generated by tools/ru/build-irregular.js (the rule is documented there).\n * "Irregular and changing", commonest first. Do not edit. */\n(function (root) {\n  var I = ' + JSON.stringify(out) + ';\n  if (typeof module !== "undefined" && module.exports) module.exports = I;\n  else root.RU_IRREGULAR = I;\n})(this);\n';
  fs.writeFileSync(path.join(ROOT, 'data/irregular.js'), js);
}
module.exports = { irregularIn };
