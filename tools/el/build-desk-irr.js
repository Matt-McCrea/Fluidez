#!/usr/bin/env node
/* ============================================================================
 * build-desk-irr.js: tools/desk/src/el/page-extras.json for the Greek desk.
 *   node tools/el/build-desk-irr.js && node tools/desk/build-grammar.js el
 * For each tense page of the grammar book: tenses (the conjugation table ids of desk/el/lang.js it covers, so
 * "Conjugate any verb" and the "Fill it in yourself" drill use them) and its "Irregular verbs" tabs, built from
 * the same tables the Verbs page shows (desk/el/lang.js conj.tenses over ellinika/data/verbs.js), so a form is
 * never typed twice. The verbs come from ellinika/data/irregular.js (EL_IRREGULAR, commonest first) where it has
 * a list for the tense, else from a short list per page. A deponent (έρχομαι, θυμάμαι) keeps its forms in the
 * active slots, so a medio-passive table falls back to the active one of the same tense.
 * A few pages show a particle and a form (να, ας, θα + imperfect): their tables are made here from the same data.
 * ========================================================================== */
'use strict';
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..', '..');
global.window = global; global.Desk = { lite: o => o };
require(path.join(ROOT, 'desk/el/lang.js'));
const T = global.Desk.lang.conj.tenses;
const V = require(path.join(ROOT, 'ellinika/data/verbs.js'));
const I = require(path.join(ROOT, 'ellinika/data/irregular.js'));
const byV = {}; V.forEach(v => { byV[v.v] = v; });
const P6 = ['εγώ', 'εσύ', 'αυτός, αυτή, αυτό', 'εμείς', 'εσείς', 'αυτοί, αυτές, αυτά'];
const FALL = { 'mp-pres': 'pres', 'mp-impf': 'impf', 'mp-aor': 'aor', 'mp-subj': 'futs', 'mp-imp': 'imp' };
const RARE = ['προέρχομαι', 'συνέρχομαι', 'παρέχω', 'ξαναπαίρνω', 'υπάρχω', 'δρω', 'σκάω', 'υπακούω'];
const top = (list, n, skip) => list.filter(w => !(skip || []).includes(w)).slice(0, n).join(' ');
/* a table of particle + form: ας + dependent, να + dependent, θα + imperfect */
const made = {
  na: v => v.dep && v.dep.some(Boolean) ? { t: 'table', head: ['να + simple form', ''], rows: P6.map((p, i) => [p, v.dep[i] ? 'να ' + v.dep[i] : '']).filter(r => r[1]) } : null,
  as: v => v.dep && v.dep.some(Boolean) ? { t: 'table', head: ['ας + simple form', ''], rows: P6.map((p, i) => [p, v.dep[i] ? 'ας ' + v.dep[i] : '']).filter(r => r[1]) } : null,
  tha: v => v.impf && v.impf.some(Boolean) ? { t: 'table', head: ['θα + imperfect', ''], rows: P6.map((p, i) => [p, v.impf[i] ? 'θα ' + v.impf[i] : '']).filter(r => r[1]) } : null,
  nonfin: v => { const rows = [['gerund', v.ger], ['participle', v.ppp]].filter(r => r[1]); return rows.length ? { t: 'table', head: ['Gerund and participle', ''], rows } : null; }
};
const PAGES = {
  'eimai-echo': { tenses: ['pres', 'impf'], tabs: ['pres', 'impf', 'futs'], verbs: 'είμαι έχω ξέρω υπάρχω' },
  present: { tenses: ['pres'], verbs: top(I.pres, 12, RARE) },
  'present-mai': { tenses: ['mp-pres', 'pres'], tabs: ['mp-pres'], verbs: 'θυμάμαι κοιμάμαι φοβάμαι λυπάμαι κάθομαι έρχομαι γίνομαι αναρωτιέμαι αρνούμαι' },
  aorist: { tenses: ['aor'], verbs: top(I.aor, 12, ['είμαι', 'έχω', 'ξέρω', 'υπάρχω']) },
  'irregular-aorists': { tenses: ['aor'], tabs: ['aor', 'futs'], verbs: 'βλέπω λέω έρχομαι πηγαίνω βρίσκω τρώω πίνω παίρνω βγαίνω μπαίνω ανεβαίνω κατεβαίνω μαθαίνω καταλαβαίνω βάζω στέλνω φέρνω μένω δίνω πέφτω' },
  imperfect: { tenses: ['impf', 'mp-impf'], tabs: ['impf'], verbs: top(I.impf, 12, RARE) },
  future: { tenses: ['futs', 'futc'], tabs: ['futs'], verbs: top(I.dep, 14, RARE) },
  'na-subjunctive': { tenses: ['subj'], make: 'na', verbs: top(I.dep, 14, RARE) },
  imperative: { tenses: ['imp'], verbs: top(I.imp, 12, RARE) + ' τρώω παίρνω κάθομαι' },
  'passive-aorist': { tenses: ['mp-aor', 'mp-subj'], tabs: ['mp-aor', 'mp-subj'], verbs: 'έρχομαι κάθομαι γίνομαι χαίρομαι φαίνομαι βρίσκομαι θυμάμαι κοιμάμαι βρίσκω δίνω στέλνω χάνω πλένω παίρνω' },
  passive: { tenses: ['mp-pres', 'mp-impf', 'mp-aor', 'mp-subj'], tabs: ['mp-aor'], verbs: 'λέω βλέπω βρίσκω παίρνω δίνω στέλνω τρώω πίνω πλένω χάνω αφήνω ντύνω' },
  'perfect-tenses': { tenses: ['perf', 'plup'], tabs: ['perf'], verbs: 'λέω βλέπω έρχομαι πάω βρίσκω τρώω πίνω παίρνω βγαίνω μπαίνω μαθαίνω φεύγω' },
  would: { tenses: ['impf'], make: 'tha', verbs: 'είμαι έχω θέλω μπορώ λέω τρώω ακούω πάω ζω ξέρω' },
  'as-let': { tenses: ['subj'], make: 'as', verbs: top(I.dep, 14, RARE) },
  'gerund-participles': { tenses: ['other'], make: 'nonfin', verbs: 'είμαι λέω τρώω ακούω πάω βλέπω δίνω παίρνω στέλνω βάζω χάνω πλένω ντύνω κάθομαι' }
};
const tab = (v, P) => {
  let tables;
  if (P.make) { const t = made[P.make](v); tables = t ? [t] : []; }
  else {
    const all = T(v), get = id => all.find(t => t.id === id && t.rows.some(r => r[1]));
    tables = (P.tabs || P.tenses).map(id => get(id) || (FALL[id] && !v.mp && get(FALL[id]))).filter(Boolean)
      .filter((t, i, a) => a.indexOf(t) === i)
      .map(t => ({ t: 'table', head: [t.name, ''], rows: t.rows.filter(r => r[1]).map(r => [r[0], r[1]]) }));
  }
  return tables.length ? { label: v.v + ' (' + v.en + ')', blocks: tables } : null;
};
const out = {}; let bad = 0;
Object.keys(PAGES).forEach(id => {
  const P = PAGES[id], tabs = [], seen = {};
  P.verbs.split(' ').forEach(w => {
    if (!w || seen[w]) return; seen[w] = 1;
    const v = byV[w]; if (!v) { console.error(id + ': no verb ' + w); bad++; return; }
    const t = tab(v, P); if (t) tabs.push(t); else console.error(id + ': ' + w + ' has no rows');
  });
  out[id] = { tenses: P.tenses, irr: tabs };
});
fs.writeFileSync(path.join(ROOT, 'tools/desk/src/el/page-extras.json'), JSON.stringify(out, null, 1) + '\n');
console.log(Object.keys(out).map(k => k + ' ' + out[k].irr.length).join(', '));
process.exit(bad ? 1 : 0);
