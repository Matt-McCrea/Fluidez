#!/usr/bin/env node
/* ============================================================================
 * build-desk-irr.js: tools/desk/src/nl/page-extras.json for the Dutch desk.
 *   node tools/nl/build-desk-irr.js && node tools/desk/build.js nl
 * For each tense page the "Irregular verbs" tabs of the "Fill it in yourself" drill, built from the
 * same conjugation tables the Verbs page shows (desk/nl/lang.js conj.tenses over nederlands/data/verbs.js),
 * so a form is never typed twice. The verbs are strong, mixed or irregular ones, picked from
 * nederlands/data/irregular.js (window.NL_IRREG) and a short list per page. tenses = the table ids the page covers.
 * tools/desk/build-grammar.js applies the file to the pages it names.
 * ========================================================================== */
'use strict';
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..', '..');
global.window = global; global.Desk = { lite: o => o };
require(path.join(ROOT, 'desk/nl/lang.js'));
const T = global.Desk.lang.conj.tenses;
const V = require(path.join(ROOT, 'nederlands/data/verbs.js'));
const byV = {}; V.forEach(v => { byV[v.v] = v; });
const PAGES = {
  ott: { tenses: ['ott'], verbs: 'hebben zijn zullen kunnen komen willen mogen weten gaan doen aankomen terugkomen binnenkomen' },
  toek: { tenses: ['toek', 'vtoek'], verbs: 'zijn hebben gaan komen doen zien geven nemen staan weten opstaan' },
  cond: { tenses: ['cond', 'condp'], verbs: 'zijn hebben kunnen moeten willen gaan komen doen weten zien' },
  imp: { tenses: ['imp'], verbs: 'zijn komen gaan doen geven nemen zien aankomen terugkomen binnenkomen' },
  pqp: { tenses: ['vvt'], verbs: 'zijn hebben gaan komen blijven worden zien nemen geven doen vinden schrijven lopen' },
  passive: { tenses: ['pas', 'paso', 'pasp', 'zpas', 'zpaso', 'zpasp'], tabs: ['pas', 'paso', 'pasp'], verbs: 'zien nemen geven doen vinden schrijven lezen kopen brengen sluiten' }
};
const tab = (v, ids) => {
  const tables = T(v).filter(t => ids.includes(t.id) && t.rows.length).map(t => ({ t: 'table', head: [t.name, ''], rows: t.rows.map(r => [r[0], r[1]]) }));
  return tables.length ? { label: v.v + ' (' + v.en + ')', blocks: tables } : null;
};
const out = {}; let bad = 0;
Object.keys(PAGES).forEach(id => {
  const P = PAGES[id], tabs = [];
  P.verbs.split(' ').forEach(w => {
    const v = byV[w]; if (!v) { console.error('no verb ' + w); bad++; return; }
    const t = tab(v, P.tabs || P.tenses); if (t) tabs.push(t); else console.error(id + ': ' + w + ' has no rows');
  });
  out[id] = { tenses: P.tenses, irr: tabs };
});
fs.writeFileSync(path.join(ROOT, 'tools/desk/src/nl/page-extras.json'), JSON.stringify(out, null, 1) + '\n');
console.log(Object.keys(out).map(k => k + ' ' + out[k].irr.length + ' tabs').join(', '));
process.exit(bad ? 1 : 0);
