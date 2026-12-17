#!/usr/bin/env node
/* Áptaista cards (the little pages): tools/el/src/cards.json into ellinika/data/cards.js.
 * A table written as {verb, tense} is filled from verbs.js, so a card can never disagree
 * with the drills. Greek (el fields, *marked* text in English, table cells) is gated for a
 * missing tonos. Every tense card ends with irregular-verb tabs: written as irr {verbs, tense}
 * they are as given; a tense card without irr gets its irregular verbs from irregular.js.
 * Without tools/el/src/cards.json (it comes later) an empty cards.js is written.
 *   node tools/el/build-cards.js */
'use strict';
const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..', '..');
const EL = require(path.join(ROOT, 'ellinika/js/el-text.js'));
const V = require(path.join(ROOT, 'ellinika/data/verbs.js'));
let IRR = {};
try { IRR = require(path.join(ROOT, 'ellinika/data/irregular.js')); } catch (e) { /* none yet */ }
const SRC = path.join(__dirname, 'src', 'cards.json');
const C = fs.existsSync(SRC) ? JSON.parse(fs.readFileSync(SRC, 'utf8')) : {};
const PRON = [['I', 'εγώ'], ['you', 'εσύ'], ['he, she, it', 'αυτός, αυτή, αυτό'], ['we', 'εμείς'], ['you (polite, plural)', 'εσείς'], ['they', 'αυτοί']];
/* how each tense of a card is read from a verb: a dotted path into the verb (mp.aor), or a function.
 * perf: έχω's present for each person, then the verb's inf (έχω γράψει). */
const PATH = { subj: 'dep', futC: 'pres', futS: 'dep' };
function formsOf(v, tense) {
  if (tense === 'perf') { const h = V.find(x => x.v === 'έχω'); return v.inf && h ? h.pres.map(f => f + ' ' + v.inf) : null; }
  const path = (PATH[tense] || tense).split('.');
  let f = v; for (const k of path) f = f && f[k];
  return Array.isArray(f) ? f : null;
}
const IRR_KEY = { pres: 'pres', impf: 'impf', aor: 'aor', dep: 'dep', subj: 'dep', futC: 'pres', futS: 'dep', perf: 'dep', 'mp.aor': 'aor', 'mp.pres': 'pres' };
let errs = 0;
const bad = (k, m) => { errs++; console.log('card ' + k + ': ' + m); };
const GK = '[Ͱ-Ͽἀ-῿]';
function gr(k, s) {
  const raw = String(s);
  s = EL.normalize ? EL.normalize(raw) : raw;
  // endings and stems written with a hyphen (*-ουμε*, *-τερος*) carry no accent
  const frag = new RegExp('(^|\\s)[-\u2011]' + GK + '+|' + GK + '+[-\u2011](?=\\s|$)', 'g');
  const u = EL.unstressed(raw.replace(frag, ' ').replace(/[A-Za-z][A-Za-z ,.!?()']*/g, ' ')); if (u.length) bad(k, 'no tonos on ' + u.join(' ') + ' in: ' + raw.slice(0, 90));
  return raw.normalize('NFC').replace(/\u2011/g, '-');
}
function en(k, s) { return String(s).replace(/\*([^*]+)\*/g, (m, x) => '*' + gr(k, x) + '*'); }
/* rows [English, Greek pronoun, form] for the persons asked for (all six when none) */
function rowsOf(v, tense, persons, prefix) {
  if (tense === 'impC' || tense === 'impS') {
    const f = tense === 'impC' ? v.impC : v.impS;
    return f && f.every(Boolean) ? [['to one person', 'εσύ', f[0]], ['polite, plural', 'εσείς', f[1]]] : null;
  }
  let f = formsOf(v, tense);
  if (!f || f.length !== 6) return null;
  if (prefix && tense !== 'perf') f = f.map(x => x && prefix + ' ' + x);
  const idx = persons || [0, 1, 2, 3, 4, 5];
  return idx.every(i => f[i]) ? idx.map(i => [PRON[i][0], PRON[i][1], f[i]]) : null;
}
Object.keys(C).forEach(k => {
  const c = C[k]; c.topic = k;
  c.name.el = gr(k, c.name.el);
  c.when = (c.when || []).map(w => ({ en: en(k, w.en) }));
  if (c.how) c.how = { en: en(k, c.how.en) };
  if (c.tip) c.tip = { en: en(k, c.tip.en) };
  c.ex = (c.ex || []).map(x => ({ el: gr(k, x.el), en: x.en }));
  const t = c.table;
  if (t && t.verb) {
    const v = V.find(x => EL.strip(x.v) === EL.strip(t.verb));
    const rows = v && rowsOf(v, t.tense, t.persons, t.prefix);
    if (!rows) { bad(k, 'no ' + t.tense + ' for ' + t.verb); return; }
    c.table = { head: ['', '', ''], rows };
  } else if (t && t.rows) {
    t.rows = t.rows.map(r => r.map(x => /[Ͱ-Ͽἀ-῿]/.test(x) ? gr(k, x) : x));
  }
  let irr = c.irr;
  if (!irr && c.kind === 'tense' && t0(c)) {
    const ten = t0(c), list = (IRR[IRR_KEY[ten]] || []).filter(l => { const v = V.find(x => x.v === l); return v && rowsOf(v, ten); });
    if (list.length) irr = { tense: ten, verbs: list.slice(0, 8) };
  }
  if (irr) {   // tabs of full tables at the card's foot, one per irregular verb, from verbs.js
    c.irr = irr.verbs.map(lemma => {
      const v = V.find(x => x.v === lemma);
      if (!v) { bad(k, 'no verb ' + lemma); return null; }
      const rows = rowsOf(v, irr.tense, irr.persons, irr.prefix);
      if (!rows) { console.log('warning, card ' + k + ': no ' + irr.tense + ' for ' + lemma + ', left out'); return null; }
      return { v: v.v, en: v.en, head: ['', '', ''], rows };
    }).filter(Boolean);
    if (!c.irr.length) bad(k, 'no irregular tab left');
  }
  if (/[–—]|\s-\s/.test(JSON.stringify(c))) bad(k, 'dash');
});
function t0(c) { return c.tense || (c.table && c.table.tense) || null; }
if (errs) { console.log(errs + ' errors, not written'); process.exit(1); }
fs.writeFileSync(path.join(ROOT, 'ellinika', 'data', 'cards.js'), '/* Áptaista cards: generated by tools/el/build-cards.js from tools/el/src/cards.json. Do not edit. */\n' +
  '(function (root) {\n  var C = ' + JSON.stringify(C) + ';\n  if (typeof module !== "undefined" && module.exports) module.exports = C;\n  else root.EL_CARDS = C;\n})(this);\n');
console.log(Object.keys(C).length + ' cards' + (fs.existsSync(SRC) ? '' : ' (no tools/el/src/cards.json yet)'));
