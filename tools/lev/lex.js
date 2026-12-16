#!/usr/bin/env node
/* The lexicon (docs/levantine/PLAN.md, Checking item 2). Built from the Wiktionary South Levantine extract and the Shami counts, checked by its gate.
 *   node tools/lev/lex.js build            writes src/lexicon.json
 *   node tools/lev/lex.js msa              applies src/msa-fix.json to src/lexicon.json (also part of build)
 *   node tools/lev/lex.js check            the gate: numbers, and errors (exit 1)
 *   node tools/lev/lex.js find <text>      by script, Latin (any common spelling) or English
 *   node tools/lev/lex.js wikt <word>      Wiktionary's own entries for a word, with the verb table
 * An entry: { id, x (marked script), tr, en, pos, g, pl, plTr, f, fTr, q, msa, alts, band, rank, n (Shami count), src, gated, learned, ok }
 *   verbs also: form, cls (Wiktionary's table template), pr (b- present of huwwe, marked), prTr.
 * gated: Wiktionary has the word, its consonants are the entry's, and the reader (read.js) accepts the entry's tr for the entry's marks.
 * ok: the native reader's sign-off for words Wiktionary lacks (a note); null for all until there is one. Entries added by hand go in src/lexicon-add.json. */
'use strict';
const fs = require('fs'), path = require('path');
const R = require('./read.js'), W = require('./wikt.js');
const SRC = path.join(__dirname, 'src'), LEX = path.join(SRC, 'lexicon.json'), ADD = path.join(SRC, 'lexicon-add.json');
const VFIX = (() => { try { return JSON.parse(fs.readFileSync(path.join(__dirname, 'src', 'verb-fix.json'), 'utf8')).inputs || {}; } catch (e) { return {}; } })();
const PFIX = (() => { try { return JSON.parse(fs.readFileSync(path.join(__dirname, 'src', 'verb-fix.json'), 'utf8')).presFix || {}; } catch (e) { return {}; } })();
const SHAMI = path.join(__dirname, 'vendor', 'shami-counts.json');
const BANDS = [['A1', 470], ['A2', 700], ['B1', 850], ['B2', 700]];
const fold = s => W.bare(s).replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/[ؤئ]/g, 'ء').replace(/[گڨ]/g, 'ق');
/* Wiktionary's Latin: several variants in one field, html, accents and a few letters outside the scheme */
const cleanTr = t => String(t || '').replace(/<[^>]*>/g, '').normalize('NFC').replace(/[áéíóú]/g, c => ({ á: 'a', é: 'e', í: 'i', ó: 'o', ú: 'u' })[c]).replace(/ḷ/g, 'l').replace(/ḅ/g, 'b').replace(/ṃ/g, 'm').replace(/ṇ/g, 'n').replace(/š/g, 'sh').replace(/ḡ|ġ/g, 'gh').replace(/ḵ/g, 'kh').split(/\s*[,\/]\s*/).map(s => s.trim()).filter(Boolean);
const loadLex = () => JSON.parse(fs.readFileSync(LEX, 'utf8'));

/* the Standard Arabic cognate, from the etymology line ("Inherited from Arabic قَهْوَة (qahwa)") */
function msaOf(etym) {
  const m = /(?:Inherited|Borrowed|Learned borrowing|Semi-learned borrowing)? ?(?:from|of) Arabic ([ء-يً-ْٰٱ]+)/.exec(etym || '');
  return m ? m[1] : null;
}
/* the Shami count of a folded word; tweets mostly write a final ة as ه, so both spellings are added */
function cnt(sh, bare) {
  const one = w => { const c = sh[w]; return c ? c[0] + c[1] : 0; };
  return /ة$/.test(bare) ? one(bare) + one(bare.replace(/ة$/, 'ه')) : one(bare);
}
function build() {
  const sh = JSON.parse(fs.readFileSync(SHAMI, 'utf8')).counts;
  const all = W.entries(), byBare = new Map(), out = [];
  for (const e of all) {
    if (e.alt) continue;
    const head = e.head || e.word; let trAll = cleanTr(e.tr); if (!trAll.length) continue;
    if (!/[ظض]/.test(W.bare(head))) trAll = trAll.map(t => t.replace(/ẓ/g, 'z'));   /* ẓ for a ز: Ammani z */
    const hb = W.bare(head).replace(/[؟?!،]/g, '');
    let x = null, tr = trAll[0];                                         // the first Latin variant the letters can carry
    for (const t of trAll) { const m = R.markFrom(hb, t); if (m) { x = m; tr = t; break; } }
    const o = { x: x || hb, tr, en: e.en.join('; '), pos: e.pos };
    if (trAll.length > 1) o.trAlt = trAll.filter(t => t !== tr);
    if (!x) o.unread = true;
    if (e.g) o.g = e.g;
    if (e.pl) { o.pl = e.pl; o.plTr = e.plTr; }
    if (e.f) { o.f = e.f; o.fTr = e.fTr; }
    if (/ق/.test(o.x)) o.q = /q/.test(tr) ? 'q' : /g/.test(tr.replace(/gh|ḡ/g, '')) ? 'g' : 'ʔ';
    if (/[ثذظ]/.test(o.x)) o.learned = true;
    const msa = msaOf(e.etym); if (msa) o.msa = msa;
    if (e.pos === 'verb' && e.form) { o.form = e.form; if (e.tpl && e.tpl.length) o.cls = e.tpl.join('+'); if (e.presTr) { const pr = R.markFrom(W.bare(e.pres || '').replace(/[؟?!،]/g, ''), e.presTr); o.pr = pr || e.pres; o.prTr = e.presTr; const vf = VFIX[W.bare(hb)]; if (vf && vf.pres) { o.prTr = vf.pres; o.pr = R.markFrom(W.bare(e.pres || ''), vf.pres) || o.pr; } }   /* src/verb-fix.json: a corrected present */ }
    o.src = 'wikt'; o.bare = fold(head);
    o.n = cnt(sh, o.bare);
    out.push(o);
  }
  for (const e of all) if (e.alt) {                                                    // spelling variants go on the main entry
    const m = /alternative (?:spelling|form) of ([ء-ي]+)/.exec(e.en[0] || '');
    const target = m && out.find(o => o.bare === fold(m[1]) && o.pos === e.pos);
    if (target) (target.alts = target.alts || []).push(e.head || e.word);
  }
  if (fs.existsSync(ADD)) JSON.parse(fs.readFileSync(ADD, 'utf8')).forEach(a => { a.src = a.src || 'hand'; a.bare = fold(a.x); a.n = cnt(sh, a.bare); out.push(a); });
  /* rank by count (ties keep Wiktionary's order), then the bands by the plan's counts; entries not in the counts keep rank 0 and no band */
  const ranked = out.map((o, i) => [o, i]).filter(([o]) => o.n > 0).sort((a, b) => b[0].n - a[0].n || a[1] - b[1]);
  let r = 0; const edges = []; let tot = 0; BANDS.forEach(([b, k]) => { tot += k; edges.push([b, tot]); });
  ranked.forEach(([o]) => { r++; o.rank = r; const b = edges.find(([, t]) => r <= t); if (b) o.band = b[0]; });
  out.forEach(o => { delete o.bare; if (!o.rank) o.rank = 0; });
  out.sort((a, b) => (a.rank || 1e9) - (b.rank || 1e9));
  out.forEach((o, i) => { o.id = 'w' + (i + 1); });
  /* gate fields */
  /* Wiktionary writes ẓ for a ز it hears emphatic (maẓbūṭ, ẓabaṭ): Ammani says z, and the reader only reads ẓ for ظ and ض */
  out.forEach(o => { if (o.src === 'wikt' && !/[ظض]/.test(W.bare(o.x))) ['tr', 'prTr', 'plTr', 'fTr'].forEach(k => { if (o[k]) o[k] = o[k].replace(/ẓ/g, 'z'); }); if (o.trAlt && !/[ظض]/.test(W.bare(o.x))) o.trAlt = o.trAlt.map(t => t.replace(/ẓ/g, 'z')); });
  /* src/verb-fix.json presFix: a present the extract has in a spelling the reader cannot read, by bare headword|tr */
  out.forEach(o => { const pf = o.pos === 'verb' && PFIX[W.bare(o.x) + '|' + o.tr]; if (pf) { o.prTr = pf.prTr; o.pr = pf.pr; } });
  out.forEach(o => { o.gated = !o.unread && o.src === 'wikt' && R.matches(o.x, o.tr); if (o.src !== 'wikt') o.ok = o.ok || null; delete o.unread; });
  msaFix(out);
  fs.writeFileSync(LEX, JSON.stringify(out));
  console.log('lexicon: ' + out.length + ' entries written to src/lexicon.json');
}

/* src/msa-fix.json: the Standard word for the same sense where the cognate is not what Standard says (biddi is urīdu, not a cognate); returns how many changed */
const MSAFIX = path.join(SRC, 'msa-fix.json');
function msaFix(L) {
  const fx = fs.existsSync(MSAFIX) ? JSON.parse(fs.readFileSync(MSAFIX, 'utf8')).fix || {} : {}; let n = 0;
  L.forEach(o => { const v = fx[o.x + '|' + o.tr + '|' + o.pos] || fx[o.x + '|' + o.tr]; const m = v && (typeof v === 'string' ? v : v.msa); if (m && o.msa !== m) { o.msa = m; n++; } });
  return n;
}
function msaOnly() { const L = loadLex(), n = msaFix(L); fs.writeFileSync(LEX, JSON.stringify(L)); console.log('msa-fix: ' + n + ' entries changed in src/lexicon.json'); }

/* the gate */
function check() {
  const L = loadLex(), errs = [], warn = [], pos = {}, bands = {}; let gated = 0, withN = 0, verbs = 0, prOk = 0;
  const SCHEME = /^[a-zāīūēōʔʕḥṣḍṭẓ\s\-?!,.'()‿…]*$/;
  const byX = new Map();
  for (const o of L) {
    pos[o.pos] = (pos[o.pos] || 0) + 1; if (o.band) bands[o.band] = (bands[o.band] || 0) + 1;
    if (o.gated) gated++; else if (o.src === 'wikt') warn.push('not gated ' + o.x + ' ' + o.tr + ' (the reader does not accept the Wiktionary romanization for the marks)');
    if (o.n) withN++;
    if (!o.x || !o.tr) errs.push('entry without x or tr: ' + o.id);
    else {
      if (!SCHEME.test(R.normTr(o.tr).replace(/sh|kh|gh/g, 'x')) && !SCHEME.test(o.tr.toLowerCase())) errs.push('tr outside the scheme: ' + o.tr + ' (' + o.x + ')');
      if (/[ثذظ]/.test(o.x) && !o.learned) errs.push('learned flag missing: ' + o.x);
      if (/ق/.test(o.x) && !/^[ʔgq]$/.test(o.q || '')) errs.push('ق without q: ' + o.x);
      if (/q/.test(o.tr) && o.q !== 'q') errs.push('q in tr but not q: ' + o.x);
      const k = o.x + '|' + o.pos; (byX.get(o.x) || byX.set(o.x, new Set()).get(o.x)).add(o.tr);
    }
    if (o.pos === 'verb' && o.prTr) { verbs++; if (o.pr && R.matches(o.pr, o.prTr)) prOk++; else warn.push('verb present not read: ' + o.x + ' ' + o.prTr); }
    if (o.src !== 'wikt' && !o.ok) warn.push('hand entry not signed by the native reader: ' + o.x);
  }
  for (const [x, s] of byX) if (s.size > 1) warn.push('same x, different tr (the clip is keyed by x): ' + x + ' = ' + Array.from(s).join(' / '));
  const hom = warn.filter(w => /^same x/.test(w)).length;
  console.log('words in the lexicon ' + L.length + '; gated ' + gated + ' (' + (100 * gated / L.length).toFixed(1) + '%); with a Shami count ' + withN + '; verbs with present ' + verbs + ' (read ' + prOk + ')');
  console.log('by pos ' + Object.entries(pos).sort((a, b) => b[1] - a[1]).map(([k, v]) => k + ' ' + v).join(', '));
  console.log('by band ' + Object.entries(bands).map(([k, v]) => k + ' ' + v).join(', '));
  console.log('not gated ' + warn.filter(w => /^not gated/.test(w)).length + ', homographs with different tr ' + hom + ', other warnings ' + (warn.length - hom - warn.filter(w => /^not gated/.test(w)).length));
  if (process.argv.includes('--warn')) console.log(warn.join('\n'));
  errs.slice(0, 40).forEach(e => console.log('ERROR ' + e));
  console.log(errs.length ? errs.length + ' errors' : 'no errors');
  process.exit(errs.length ? 1 : 0);
}

const norm = s => R.fold(s);
function find(q) {
  const L = loadLex(), lq = q.toLowerCase(), b = W.bare(q), fq = norm(q);
  const hit = L.filter(o => W.bare(o.x) === b || o.x === q || (o.tr && norm(o.tr) === fq) || (o.en || '').toLowerCase().split(/[;,]\s*/).some(g => g === lq || g === 'to ' + lq) || (o.pl && W.bare(o.pl) === b)).slice(0, 25);
  hit.forEach(o => console.log([o.id, o.x, o.tr, o.pos, o.g || '', o.pl ? 'pl ' + o.pl + ' ' + o.plTr : '', o.prTr ? 'pres ' + o.prTr : '', o.en, o.msa ? 'msa ' + o.msa : '', o.band || '', o.rank ? '#' + o.rank : ''].filter(Boolean).join('  ')));
  if (!hit.length) console.log('not in the lexicon: ' + q);
}
function wikt(q) {
  const m = W.byWord().get(W.bare(q)) || [];
  if (!m.length) return console.log('Wiktionary has no entry for ' + q);
  m.forEach(e => { console.log(JSON.stringify(Object.assign({}, e, { table: undefined, etym: e.etym.slice(0, 120) }))); if (e.table) for (const t of Object.keys(e.table)) console.log(t + ': ' + Object.keys(e.table[t]).map(p => p + ' ' + e.table[t][p].map(x => x.tr).join('/')).join(', ')); });
}
const [cmd, ...rest] = process.argv.slice(2);
if (require.main === module) {
  if (cmd === 'build') build(); else if (cmd === 'msa') msaOnly(); else if (cmd === 'check') check(); else if (cmd === 'find' && rest[0]) find(rest.join(' ')); else if (cmd === 'wikt' && rest[0]) wikt(rest.join(' '));
  else { console.error('usage: node tools/lev/lex.js build | msa | check [--warn] | find <text> | wikt <word>'); process.exit(2); }
}
module.exports = { build, loadLex, msaOf, msaFix, fold };
