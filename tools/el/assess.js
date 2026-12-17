// Assess Greek morphology coverage in the two Wiktionary extracts.
// Run: nice -n 15 node --max-old-space-size=3500 tools/el/assess.js [--samples] > report.txt
// Needs tools/el/vendor/ from tools/el/vendor-get.sh. Streams line by line, one process.
const fs = require('fs');
const path = require('path');
const readline = require('readline');
const V = path.join(__dirname, 'vendor');
const NV = 600, NN = 1500;

const lines = (file, fn) => new Promise((res) => {
  const rl = readline.createInterface({ input: fs.createReadStream(file), crlfDelay: Infinity });
  rl.on('line', (l) => { let o; try { o = JSON.parse(l); } catch (e) { return; } fn(o); });
  rl.on('close', res);
});
const key = (w, p) => w + '|' + p;
const POSS = new Set(['verb', 'noun', 'adj']);
const bad = (f) => !f || f === '-' || f === '/' || f.length > 60 || /Formed using|Derivations/.test(f);
const VOW = /[αεηιουωάέήίόύώϊϋΐΰ]/g;
const hasTonos = (w) => /[άέήίόύώΐΰ]/.test(w);
const needsStress = (form) => form.split(/\s+/).some((t) => { t = t.replace(/[^α-ωά-ώΐΰϊϋ]/gi, ''); return (t.match(VOW) || []).length >= 2 && !hasTonos(t.toLowerCase()); });

(async () => {
  // 1. English Wiktionary: lemma entries with forms, form-of links.
  const en = new Map(); // key -> {w,pos,forms:[[form,tags]],tags,formOf,altOf}
  const tagInv = new Map(), fn = new Set(); // fn: words that are also function words (article, pronoun, adverb...)
  await lines(path.join(V, 'kaikki-greek.jsonl'), (o) => {
    if (o.lang_code !== 'el') return;
    if (!POSS.has(o.pos)) { if (['article', 'pron', 'det', 'particle', 'prep', 'conj', 'adv', 'intj', 'num'].includes(o.pos)) fn.add(o.word); return; }
    let formOf = null, altOf = null;
    for (const s of o.senses || []) {
      if (s.form_of && s.form_of[0]) formOf = formOf || s.form_of[0].word;
      if (s.alt_of && s.alt_of[0]) altOf = altOf || s.alt_of[0].word;
    }
    const forms = [];
    for (const f of o.forms || []) {
      if (!f.tags || f.tags.includes('romanization') || f.tags.includes('inflection-template') || f.tags.includes('table-tags')) continue;
      forms.push([f.form, f.tags]);
      for (const t of f.tags) tagInv.set(t, (tagInv.get(t) || 0) + 1);
    }
    const k = key(o.word, o.pos);
    const e = { w: o.word, pos: o.pos, forms, tags: (o.senses || []).flatMap((s) => s.tags || []), formOf, altOf, hasTable: forms.some((f) => f[1].includes('conjugation') || true) };
    const prev = en.get(k);
    if (!prev || (prev.forms.length < forms.length)) en.set(k, e);
  });
  // form index from tables (fallback lemmatiser)
  const formIdx = new Map();
  for (const [k, e] of en) {
    if (e.formOf || e.forms.length < 2) continue;
    for (const [f] of e.forms) { if (bad(f)) continue; const a = formIdx.get(f); if (!a) formIdx.set(f, k); else if (a !== k) formIdx.set(f, '*'); }
  }

  // 2. Frequency list, lemmatised.
  const freq = fs.readFileSync(path.join(V, 'el_50k.txt'), 'utf8').split('\n').map((l) => l.split(' ')).filter((p) => p[1]).map((p) => [p[0], +p[1]]);
  const resolve = (k) => { // follow form_of and alt_of to a lemma key; in a cycle keep the richest entry
    const seen = [k];
    for (let d = 0; d < 4; d++) {
      const e = en.get(seen[seen.length - 1]); const t = e && (e.formOf || e.altOf); if (!t) break;
      let nk = null; for (const p of ['verb', 'noun', 'adj']) if (en.has(key(t, p))) { nk = key(t, p); break; }
      if (!nk || seen.includes(nk)) break; seen.push(nk);
    }
    return seen.reduce((best, c) => (en.get(c).forms.length > en.get(best).forms.length ? c : best), seen[seen.length - 1]);
  };
  const agg = new Map(), contrib = new Map();
  let mapped = 0, total = 0;
  for (const [w, c] of freq) {
    total += c;
    let k = null;
    const cands = ['verb', 'noun', 'adj'].map((p) => en.get(key(w, p))).filter(Boolean);
    const rank = (e) => (!e.formOf && !e.altOf && e.forms.length >= 10 ? 0 : (e.formOf || e.altOf) ? 1 : 2);
    cands.sort((a, b) => rank(a) - rank(b) || b.forms.length - a.forms.length);
    if (cands.length && !(fn.has(w) && (rank(cands[0]) > 0 || cands[0].pos !== 'verb' && cands[0].forms.length < 10)) && w.length > 1) k = resolve(key(cands[0].w, cands[0].pos));
    if (!k && !fn.has(w) && w.length > 1) { const g = formIdx.get(w); if (g && g !== '*') k = resolve(g); }
    if (!k) continue;
    mapped += c;
    agg.set(k, (agg.get(k) || 0) + c); if (!contrib.has(k)) contrib.set(k, []); contrib.get(k).push(w);
  }
  const altRev = new Map(); for (const [k, e] of en) { if (e.altOf) { const t = key(e.altOf, e.pos); if (!altRev.has(t)) altRev.set(t, []); altRev.get(t).push(e.w); } if (e.altOf) { const t2 = key(e.w, e.pos); if (!altRev.has(t2)) altRev.set(t2, []); altRev.get(t2).push(e.altOf); } }
  const ranked = [...agg].sort((a, b) => b[1] - a[1]);
  const verbs = ranked.filter(([k]) => k.endsWith('|verb')).slice(0, NV).map(([k, c]) => ({ k, c }));
  const nadj = ranked.filter(([k]) => !k.endsWith('|verb')).slice(0, NN).map(([k, c]) => ({ k, c }));
  console.log(`frequency tokens mapped to a noun/verb/adj lemma: ${(100 * mapped / total).toFixed(1)}% of ${freq.length} listed words`);
  console.log(`selected ${verbs.length} verbs, ${nadj.filter((x) => x.k.endsWith('|noun')).length} nouns, ${nadj.filter((x) => x.k.endsWith('|adj')).length} adjectives`);
  console.log('top contributors:', ranked.slice(0, 12).map(([k]) => k + '<-' + contrib.get(k).slice(0, 5).join(',')).join(' ; '));
  console.log('first verbs:', verbs.slice(0, 30).map((x) => x.k.split('|')[0]).join(' '));
  console.log('first nouns/adjs:', nadj.slice(0, 40).map((x) => x.k).join(' '));

  // 3. Cell definitions.
  const has = (t, ...ts) => ts.every((x) => t.includes(x));
  const persons = (forms, pred) => {
    const s = new Set();
    for (const [f, t] of forms) if (!bad(f) && pred(t)) { const p = ['first-person', 'second-person', 'third-person'].find((x) => t.includes(x)); const n = t.includes('plural') ? 'pl' : t.includes('singular') ? 'sg' : null; if (p && n) s.add(p + n); }
    return s.size;
  };
  const count = (forms, pred) => forms.filter(([f, t]) => !bad(f) && pred(t)).length;
  const enVerbCells = {
    present: (fm) => persons(fm, (t) => has(t, 'active', 'present', 'indicative') && !t.includes('rare')) >= 6,
    imperfect: (fm) => persons(fm, (t) => has(t, 'active', 'imperfect', 'indicative')) >= 6,
    aorist: (fm) => persons(fm, (t) => has(t, 'active', 'past', 'perfective', 'indicative')) >= 6,
    futureContinuous: (fm) => count(fm, (t) => has(t, 'active', 'future', 'imperfective')) >= 1,
    futureSimple: (fm) => count(fm, (t) => has(t, 'active', 'future', 'perfective') && !t.includes('imperfective')) >= 1,
    subjAorist: (fm) => persons(fm, (t) => has(t, 'active', 'dependent', 'perfective')) >= 6,
    imperativeCont: (fm) => count(fm, (t) => has(t, 'active', 'imperative', 'imperfective')) >= 2,
    imperativeSimple: (fm) => count(fm, (t) => has(t, 'active', 'imperative', 'perfective') && !t.includes('imperfective')) >= 2,
    perfectInfinitive: (fm) => count(fm, (t) => has(t, 'active', 'infinitive-aorist')) >= 1,
    passivePresent: (fm) => persons(fm, (t) => has(t, 'passive', 'present', 'indicative')) >= 6,
    passiveAorist: (fm) => persons(fm, (t) => has(t, 'passive', 'past', 'perfective', 'indicative')) >= 6,
    pastParticiple: (fm) => count(fm, (t) => has(t, 'participle', 'passive', 'past')) >= 1,
    gerund: (fm) => count(fm, (t) => has(t, 'participle', 'active', 'present')) >= 1,
  };
  const activeCells = new Set(['present', 'imperfect', 'aorist', 'futureContinuous', 'futureSimple', 'subjAorist', 'imperativeCont', 'imperativeSimple', 'perfectInfinitive', 'gerund']);
  // deponent: no active present but a passive present; accept passive forms for the active cells.
  const deponentSwap = (fm) => fm.map(([f, t]) => [f, t.includes('passive') ? t.concat('active') : t]);

  const report = { enVerbs: {}, elVerbs: {}, nouns: {}, adjs: {} };
  const faults = { en: { dashPlaceholder: 0, longJunk: 0, noStress: [], rareOrOld: 0, multiVariantCells: 0, ktv: [] }, el: {} };
  const sampleNeeded = process.argv.includes('--samples');

  // English verbs
  const cellTot = {}; let full = 0, coreFull = 0, tabled = 0, noTable = [], deponent = 0;
  const kv = []; // for el lookup
  for (const { k } of verbs) {
    let e = en.get(k); kv.push(k);
    if (e.forms.length < 10) { noTable.push(e.w); continue; }
    tabled++;
    let fm = e.forms;
    if (!fm.some(([, t]) => t.includes('active') && t.includes('present'))) { fm = deponentSwap(fm); deponent++; }
    let ok = true, core = true;
    for (const c in enVerbCells) { const r = enVerbCells[c](fm); if (!r && activeCells.has(c)) core = false; cellTot[c] = (cellTot[c] || 0) + (r ? 1 : 0); if (!r && !(c.startsWith('passive') && false)) ok = false; }
    if (ok) full++; if (core) coreFull++;
    for (const [f, t] of e.forms) { if (f === '-') faults.en.dashPlaceholder++; if (t.some((x) => ['Katharevousa', 'archaic', 'dated', 'literary', 'obsolete'].includes(x)) && faults.en.ktv.length < 15) faults.en.ktv.push(e.w + ': ' + f + ' [' + t.join(' ') + ']'); if (t.some((x) => ['rare', 'archaic', 'dated', 'Katharevousa', 'literary', 'obsolete', 'uncommon'].includes(x))) faults.en.rareOrOld++; if (!bad(f) && needsStress(f) && !f.startsWith('-') && faults.en.noStress.length < 12 && !/^(θα|να|ας) /.test(f)) faults.en.noStress.push(e.w + ': ' + f); }
  }
  report.enVerbs = { selected: verbs.length, withTable: tabled, fullTable: full, activeCoreFull: coreFull, deponentSwapped: deponent, cells: cellTot, noTableExamples: noTable.slice(0, 40), noTableCount: noTable.length };

  // English nouns
  const nounSel = nadj.filter((x) => x.k.endsWith('|noun')), adjSel = nadj.filter((x) => x.k.endsWith('|adj'));
  const nstat = { n: nounSel.length, withForms: 0, gender: 0, core6: 0, full8: 0, tantumOk: 0, missing: [] };
  const caseSets = (e) => { const s = new Set(); for (const [f, t] of e.forms) { if (bad(f)) continue; const ca = ['nominative', 'genitive', 'accusative', 'vocative'].find((x) => t.includes(x)); if (!ca) continue; if (t.includes('plural')) s.add(ca + 'pl'); else if (t.includes('singular')) s.add(ca + 'sg'); else s.add(ca + '?'); } return s; };
  for (const { k } of nounSel) {
    const e = en.get(k); if (e.forms.length < 3) { if (nstat.missing.length < 40) nstat.missing.push(e.w); continue; } nstat.withForms++;
    const cs = caseSets(e);
    if (e.forms.some(([, t]) => ['masculine', 'feminine', 'neuter'].some((g) => t.includes(g))) || e.tags.some((x) => ['masculine', 'feminine', 'neuter'].includes(x))) nstat.gender++;
    const core = ['nominative', 'genitive', 'accusative'].every((c) => cs.has(c + 'sg') && cs.has(c + 'pl'));
    const all = core && cs.has('vocativesg') && cs.has('vocativepl');
    if (core) nstat.core6++; if (all) nstat.full8++;
    const sgOnly = ['nominative', 'genitive', 'accusative'].every((c) => cs.has(c + 'sg')), plOnly = ['nominative', 'genitive', 'accusative'].every((c) => cs.has(c + 'pl'));
    if (core || sgOnly || plOnly) nstat.tantumOk++;
    for (const [f] of e.forms) if (!bad(f) && needsStress(f) && faults.en.noStress.length < 24) faults.en.noStress.push(e.w + ': ' + f);
  }
  report.nouns.en = nstat;
  const astat = { n: adjSel.length, withForms: 0, threeGenders: 0, comparative: 0, indeclinable: 0, missing: [] };
  for (const { k } of adjSel) {
    const e = en.get(k); if (e.forms.length < 3) { if (e.tags.includes('indeclinable') || e.forms.some(([, t]) => t.includes('indeclinable'))) astat.indeclinable++; if (astat.missing.length < 40) astat.missing.push(e.w); continue; } astat.withForms++;
    let g3 = true;
    for (const g of ['masculine', 'feminine', 'neuter']) { const cs = new Set(); for (const [f, t] of e.forms) if (!bad(f) && t.includes(g) && !t.includes('comparative') && !t.includes('superlative')) { const ca = ['nominative', 'genitive', 'accusative'].find((x) => t.includes(x)); if (ca) cs.add(ca); } if (cs.size < 3) g3 = false; }
    if (g3) astat.threeGenders++;
    if (e.forms.some(([, t]) => t.includes('comparative'))) astat.comparative++;
  }
  report.adjs.en = astat;
  report.tags = [...tagInv].sort((a, b) => b[1] - a[1]).map(([t, n]) => t + ':' + n).join(' ');
  report.faults = faults;

  const samples = {};
  const wantS = ['γράφω', 'αγαπάω', 'έρχομαι', 'άνθρωπος', 'μεγάλος'];
  const dump = (e) => { const m = new Map(); for (const [f, t] of e.forms) { const kk = t.join(' '); if (!m.has(kk)) m.set(kk, []); m.get(kk).push(f); } return [...m].map(([t, f]) => '  ' + t + ' : ' + f.join(', ')).join('\n'); };
  for (const w of wantS) for (const p of ['verb', 'noun', 'adj']) { const e = en.get(key(w, p)); if (e) samples[w] = 'EN ' + w + ' (' + p + ', ' + e.forms.length + ' forms)\n' + dump(e); }
  // free the English side before loading Greek-edition
  const needEl = new Set(); for (const { k } of [...verbs, ...nadj]) { const e = en.get(k); needEl.add(key(e.w, e.pos)); if (e.altOf) needEl.add(key(e.altOf, e.pos)); }
  // for alt lemmas (αγαπάω with αγαπώ), also look up the head form listed in kaikki
  const altOfMap = new Map(); for (const k of needEl) { const e = en.get(k); }
  const headForms = new Map(); // lemma -> canonical alt like αγαπώ
  for (const { k } of verbs) { const e = en.get(k); const can = e.forms.find(([, t]) => t.includes('canonical')); if (can) headForms.set(k, can[0]); }
  for (const [k, h] of headForms) needEl.add(key(h, 'verb'));
  const altSnap = new Map(); for (const { k } of [...verbs, ...nadj]) { const a = altRev.get(k) || []; altSnap.set(k, a); for (const w of a) needEl.add(key(w, en.get(k).pos)); }
  const enSnap = { verbs: verbs.map((x) => x.k), nouns: nounSel.map((x) => x.k), adjs: adjSel.map((x) => x.k) };
  const names = new Map(); for (const k of [...enSnap.verbs, ...enSnap.nouns, ...enSnap.adjs]) names.set(k, en.get(k).w);
  en.clear(); formIdx.clear();

  // 4. Greek Wiktionary
  const el = new Map();
  await lines(path.join(V, 'elwikt-greek.jsonl'), (o) => {
    const k = key(o.word, o.pos); if (!needEl.has(k)) return;
    const forms = (o.forms || []).filter((f) => f.tags && !f.tags.includes('inflection-template')).map((f) => [f.form, f.tags]);
    const p = el.get(k); if (!p || p.forms.length < forms.length) el.set(k, { w: o.word, pos: o.pos, forms, tags: o.tags || [], senses: o.senses || [] });
  });
  const elFind = (k, w, pos) => { const cands = [key(w, pos), key(headForms.get(k) || '', pos), ...(altSnap.get(k) || []).map((x) => key(x, pos))]; let best = null; for (const c of cands) { const e = el.get(c); if (e && (!best || e.forms.length > best.forms.length)) best = e; } return best; };
  const elCells = { present: 0, imperfect: 0, aorist: 0, futureCont: 0, futureSimple: 0, subjunctive: 0, imperative: 0, imperativeTwoAspects: 0, perfect: 0, infinitive: 0, passiveHeader: 0, passiveAoristHeader: 0, pastParticiple: 0, gerund: 0 };
  let elWith = 0, elFull = 0;
  const pn = (fm, tag, extra) => { const s = new Set(); for (const [f, t] of fm) if (!bad(f) && t.includes(tag) && (!extra || extra(t))) { const p = ['first-person', 'second-person', 'third-person'].find((x) => t.includes(x)); const n = t.includes('plural') ? 'pl' : 'sg'; if (p) s.add(p + n); } return s.size; };
  const elMiss = [];
  for (const k of enSnap.verbs) {
    const e = elFind(k, names.get(k), 'verb'); if (!e || e.forms.length < 10) { if (elMiss.length < 40) elMiss.push(names.get(k)); continue; } elWith++;
    const fm = e.forms; let ok = true;
    const chk = (name, v) => { if (v) elCells[name]++; else ok = false; };
    chk('present', pn(fm, 'present') >= 6); chk('imperfect', pn(fm, 'imperfect', (t) => !t.includes('future')) >= 6); chk('aorist', pn(fm, 'aorist') >= 6);
    chk('futureCont', pn(fm, 'future', (t) => t.includes('imperfect') && !t.includes('perfect') ? true : t.includes('imperfect')) >= 6);
    chk('futureSimple', pn(fm, 'future', (t) => !t.includes('imperfect') && !t.includes('perfect')) >= 6);
    chk('subjunctive', pn(fm, 'subjunctive') >= 6);
    const imp = fm.filter(([f, t]) => !bad(f) && t.includes('imperative')); chk('imperative', imp.length >= 2); if (imp.some(([f, t]) => t.includes('singular') && f.includes(','))) { }
    const impSg = imp.filter(([f, t]) => t.includes('singular')).length; if (imp.length >= 2) elCells.imperativeTwoAspects += 0;
    chk('perfect', pn(fm, 'perfect', (t) => !t.includes('pluperfect') && !t.includes('future')) >= 6);
    chk('infinitive', fm.some(([f, t]) => !bad(f) && t.includes('infinitive')));
    chk('passiveHeader', fm.some(([f, t]) => !bad(f) && t.includes('passive') && t.length === 1));
    chk('passiveAoristHeader', fm.some(([f, t]) => !bad(f) && t.includes('passive') && t.includes('aorist')));
    chk('pastParticiple', fm.some(([f, t]) => !bad(f) && t.includes('passive') && t.includes('participle')));
    chk('gerund', fm.some(([f, t]) => !bad(f) && t.includes('participle') && !t.includes('passive')));
    if (ok) elFull++;
  }
  report.elVerbs = { selected: enSnap.verbs.length, withTable: elWith, fullTable: elFull, cells: elCells, missingExamples: elMiss };
  // nouns/adjs in Greek edition
  const elN = { n: enSnap.nouns.length, withForms: 0, core6: 0, full8: 0, gender: 0 }, elA = { n: enSnap.adjs.length, withForms: 0, threeGenders: 0, comparative: 0 };
  for (const k of enSnap.nouns) {
    const e = elFind(k, names.get(k), 'noun'); if (!e || e.forms.length < 3) continue; elN.withForms++;
    const s = new Set(); for (const [f, t] of e.forms) if (!bad(f)) { const c = ['nominative', 'genitive', 'accusative', 'vocative'].find((x) => t.includes(x)); if (c) s.add(c + (t.includes('plural') ? 'pl' : 'sg')); }
    const core = ['nominative', 'genitive', 'accusative'].every((c) => s.has(c + 'sg') && s.has(c + 'pl')); if (core) elN.core6++; if (core && s.has('vocativesg') && s.has('vocativepl')) elN.full8++;
    if (e.forms.some(([, t]) => ['masculine', 'feminine', 'neuter'].some((g) => t.includes(g))) || (e.tags || []).some((x) => ['masculine', 'feminine', 'neuter'].includes(x))) elN.gender++;
  }
  for (const k of enSnap.adjs) {
    const e = elFind(k, names.get(k), 'adj'); if (!e || e.forms.length < 3) continue; elA.withForms++;
    const g = ['masculine', 'feminine', 'neuter'].every((x) => e.forms.some(([f, t]) => !bad(f) && t.includes(x)));
    if (g) elA.threeGenders++; if (e.forms.some(([, t]) => t.includes('comparative'))) elA.comparative++;
  }
  report.nouns.el = elN; report.adjs.el = elA;
  for (const w of wantS) for (const p of ['verb', 'noun', 'adj']) { const e = el.get(key(w, p)) || (w === 'αγαπάω' ? el.get(key('αγαπώ', p)) : null); if (e && !samples['EL' + w]) samples['EL' + w] = 'EL-WIKT ' + e.w + ' (' + p + ', ' + e.forms.length + ' forms)\n' + dump(e).split('\n').slice(0, 45).join('\n'); }
  console.log(JSON.stringify(report, null, 1));
  if (sampleNeeded) for (const s of Object.values(samples)) console.log('\n' + s);
})();
