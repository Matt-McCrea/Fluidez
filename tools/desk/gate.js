'use strict';
// node tools/desk/gate.js <lang>: validates chapter data against docs/desktop/SPEC.md
const fs = require('fs'), vm = require('vm');
const { R } = require('./lib-out');
const testFaults = require('./test-items').faults;
const lang = process.argv[2];
if (!lang) { console.error('usage: node tools/desk/gate.js <es|fr|nl|ru|ar|lev|ga|el> [--text] [--sample]'); process.exit(1); }
const AUTHORED = lang !== 'es';
const errs = [], warns = [];
let curCh = '', curBand = '', curN = 0;
const E = m => errs.push((curCh ? '[' + curCh + '] ' : '') + m), W = m => warns.push((curCh ? '[' + curCh + '] ' : '') + m);

// ---- load
let chapters = [], course = null, source = '';
const srcDir = process.env.DESK_SRC ? require('path').resolve(process.env.DESK_SRC) + '/' : R + 'tools/desk/src/' + lang + '/';   /* DESK_SRC: chapters somewhere else (a sample) */
const hasSrc = fs.existsSync(srcDir) && fs.readdirSync(srcDir).some(f => /^ch\d+\.json$/.test(f));
if (hasSrc) {
  source = srcDir;
  fs.readdirSync(srcDir).filter(f => /^ch\d+\.json$/.test(f)).sort().forEach(f => {
    try { chapters.push(JSON.parse(fs.readFileSync(srcDir + f, 'utf8'))); } catch (e) { E(f + ' is not valid JSON: ' + e.message); }
  });
  // the bridge unit (bridge.json, build.js): a short optional unit, lessons and a test only
  if (fs.existsSync(srcDir + 'bridge.json')) { try { chapters.unshift(Object.assign(JSON.parse(fs.readFileSync(srcDir + 'bridge.json', 'utf8')), { bridge: true, optional: true })); } catch (e) { E('bridge.json is not valid JSON: ' + e.message); } }
  // reading shelves: library-*.json, each a list of chapters with library:true (checked lightly below)
  fs.readdirSync(srcDir).filter(f => /^library-.*\.json$/.test(f)).sort().forEach(f => {
    try { const a = JSON.parse(fs.readFileSync(srcDir + f, 'utf8')); (Array.isArray(a) ? a : [a]).forEach(c => chapters.push(c)); } catch (e) { E(f + ' is not valid JSON: ' + e.message); }
  });
} else {
  const dd = (process.env.DESK_OUT ? require('path').resolve(process.env.DESK_OUT) + '/' : R) + 'desk/' + lang + '/data/'; source = dd;
  if (!fs.existsSync(dd + 'course.js')) { console.error('no data for ' + lang + ' (looked in ' + srcDir + ' and ' + dd + ')'); process.exit(1); }
  const sb = { window: {} }; sb.window = sb; vm.createContext(sb);
  vm.runInContext(fs.readFileSync(dd + 'course.js', 'utf8'), sb); course = sb.DESK_COURSE;
  fs.readdirSync(dd + 'ch').filter(f => /\.js$/.test(f)).sort().forEach(f => {
    const c = { Desk: { chapter(x) { chapters.push(x); } } }; c.window = c; vm.createContext(c);
    try { vm.runInContext(fs.readFileSync(dd + 'ch/' + f, 'utf8'), c); } catch (e) { E(f + ': ' + e.message); }
  });
}

const wc = s => String(s || '').split(/\s+/).filter(Boolean).length;
const str = s => typeof s === 'string' && s.trim().length > 0;
const DASH = /[—–―‒]|&mdash;|&ndash;|(^|\s)-(\s|$)/;
const TAGS = { i: 1, b: 1, em: 1, strong: 1, br: 1, u: 1, span: 1 };
function plain(h) { return String(h || '').replace(/<[^>]+>/g, ' '); }
function html(h, where) {
  String(h || '').replace(/<\/?([a-z0-9]+)([^>]*)>/gi, (m, t, a) => {
    if (!TAGS[t.toLowerCase()]) E(where + ': disallowed tag <' + t + '>');
    else if (t.toLowerCase() === 'span' && a && !/^\s*class="ok"\s*$/.test(a)) E(where + ': span with attributes');
    return '';
  });
}
function dashScan(o, key, where) {
  if (typeof o === 'string') { if (key !== 'pattern' && key !== 'flags' && DASH.test(o)) E('dash in ' + where + ': ' + o.slice(0, 60)); return; }
  if (Array.isArray(o)) { o.forEach((v, i) => dashScan(v, key, where)); return; }
  if (o && typeof o === 'object') Object.keys(o).forEach(k => dashScan(o[k], k, where + '.' + k));
}
// Russian and Arabic: a Latin reading (tr) on a sentence belongs to A1 only (docs/russian/PLAN.md, docs/arabic/PLAN.md); A2 and up read the script
const trAllowed = () => lang === 'el' && curBand === 'A1' && curN >= 1 && curN <= 4;   /* Greek: tr only in A1 units 1 to 4 */
function noTr(s, where) { if (s && lang === 'el' && s.tr != null && !trAllowed()) E(where + ': no tr on a sentence after a1-04: ' + String(s.x).slice(0, 40)); if (s && (lang === 'ar' || lang === 'ru') && curBand && curBand !== 'A1' && s.tr != null) E(where + ': no tr on a sentence from A2: ' + String(s.x).slice(0, 40)); }
function sent(s, where, needEn, needTr) {
  if (!s || !str(s.x)) { E(where + ': sentence has no x'); return; }
  if (needEn && !str(s.en)) E(where + ': sentence has no en: ' + s.x.slice(0, 40));
  if (needTr && !str(s.tr)) E(where + ': sentence has no tr: ' + s.x.slice(0, 40));
}
// exam texts and gaps; English behind a question
function textExtras(t, where) {
  const n = (t.paras || []).length, w = where + ' ' + t.id;
  if (t.exam != null && typeof t.exam !== 'boolean') E(w + ': exam must be true or false');
  if (t.exam === true && n < 6) E(w + ': an exam text needs at least 6 paragraphs (has ' + n + ')');
  if (t.gaps != null) {
    if (!Array.isArray(t.gaps)) { E(w + ': gaps must be an array'); return; }
    const seen = {};
    t.gaps.forEach((g, i) => {
      if (!g || !str(g.id)) { E(w + ' gap ' + i + ': no id'); return; }
      if (seen[g.id]) E(w + ': duplicate gap id ' + g.id); seen[g.id] = 1;
      if (!Number.isInteger(g.para) || g.para < 1 || g.para > n) { E(w + ' gap ' + g.id + ': para out of range'); return; }
      const len = Array.isArray(t.paras[g.para - 1]) ? t.paras[g.para - 1].length : 0;
      if (!Number.isInteger(g.at) || g.at < 0 || g.at > len) E(w + ' gap ' + g.id + ': at must be 0 to ' + len);
    });
  }
}
function qEn(q, w) {
  if (q.en != null && !str(q.en)) E(w + ': empty en');
  if (q.optionsEn != null) {
    if (!str(q.en)) E(w + ': optionsEn needs en');
    if (!Array.isArray(q.options) || !Array.isArray(q.optionsEn) || q.optionsEn.length !== q.options.length || !q.optionsEn.every(str)) E(w + ': optionsEn must be the same length as options');
  }
}
function textObj(t, where, ids) {
  if (!str(t.id)) E(where + ': text has no id'); else { if (ids[t.id]) E(where + ': duplicate id ' + t.id); ids[t.id] = 1; }
  if (!str(t.title)) E(where + ': no title');
  if (!Array.isArray(t.paras) || !t.paras.length) E(where + ' ' + t.id + ': no paras');
  (t.paras || []).forEach(p => { if (!Array.isArray(p)) E(where + ' ' + t.id + ': para is not an array'); else p.forEach(s => { sent(s, where + ' ' + t.id, AUTHORED, AUTHORED && ((lang === 'ar' || lang === 'ru') && curBand === 'A1' || trAllowed() || lang === 'lev' && !(s && (s.fusha || s.dial)))); noTr(s, where + ' ' + t.id); }); });
  if (!Array.isArray(t.gloss)) E(where + ' ' + t.id + ': gloss missing'); else t.gloss.forEach(g => { if (!str(g.x) || !str(g.en)) E(where + ' ' + t.id + ': bad gloss'); });
  if (!Array.isArray(t.questions)) E(where + ' ' + t.id + ': questions missing');
  textExtras(t, where);
  (t.questions || []).forEach((q, i) => {
    qEn(q, where + ' ' + t.id + ' q' + i);
    if (!str(q.q)) E(where + ' ' + t.id + ' q' + i + ': no q');
    if (q.options) { if (!Array.isArray(q.options) || q.options.length < 2) E(where + ' ' + t.id + ' q' + i + ': options'); else if (!Number.isInteger(q.answer) || q.answer < 0 || q.answer >= q.options.length) E(where + ' ' + t.id + ' q' + i + ': answer out of range'); }
    else if (!Array.isArray(q.accept) || !q.accept.length) E(where + ' ' + t.id + ' q' + i + ': needs options+answer or accept');
  });
  return (t.paras || []).reduce((n, p) => n + p.reduce((m, s) => m + wc(s.x), 0), 0);
}
function check(c, where) {
  if (!c || !str(c.label) || !str(c.type)) E(where + ': check needs label and type');
}
const KINDS = { choose: 1, type: 1, gap: 1, order: 1, match: 1, personal: 1, fix: 1 };
const HEARKIND = { dialect: lang === 'ar' || lang === 'lev' ? 1 : 0, news: 1, report: 1, talk: 1, interview: 1, conversation: 1, discussion: 1, message: 1, messages: 1, paper: 1 };
const line = s => String(s || '').normalize('NFC').replace(/\s+/g, ' ').trim();
function item(kind, it, where, lessonIds) {
  ['q', 'x', 'en', 'bad', 'prompt', 'model', 'why'].concat(kind === 'choose' ? ['options'] : []).forEach(k => [].concat(it[k] == null ? [] : it[k]).forEach(v => { if (typeof v === 'string' && /<\/?[a-z][^>]*>/i.test(v)) E(where + ': raw markup in ' + k + ' (plain text only): ' + v.slice(0, 50)); }));
  switch (kind) {
    case 'choose': if (!str(it.q)) E(where + ': choose has no q'); if (!Array.isArray(it.options) || it.options.length < 2) E(where + ': choose needs options'); else if (!Number.isInteger(it.answer) || it.answer < 0 || it.answer >= it.options.length) E(where + ': answer out of range'); else if (new Set(it.options).size !== it.options.length) E(where + ': duplicate options'); break;
    case 'type': if (!str(it.en) || !str(it.x)) E(where + ': type needs en and x'); if (it.alts && !Array.isArray(it.alts)) E(where + ': alts not an array'); break;
    case 'gap': if (!str(it.q) || !/___/.test(it.q)) E(where + ': gap q must contain ___'); if (!str(it.x)) E(where + ': gap has no x'); if (/^(es|fr|nl)$/.test(lang) && !str(it.en)) E(where + ': gap has no English: ' + it.q); break;
    case 'order': if (!str(it.en) || !str(it.x)) E(where + ': order needs en and x'); if (it.chips && !Array.isArray(it.chips)) E(where + ': chips'); break;
    case 'match': if (!str(it.x) || !str(it.en)) E(where + ': match pair needs x and en'); break;
    case 'personal': if (!str(it.prompt) || !str(it.model)) E(where + ': personal needs prompt and model'); if (!Array.isArray(it.checks) || !it.checks.length) E(where + ': personal needs checks'); else it.checks.forEach(c => check(c, where)); break;
    case 'fix':
      if (!str(it.bad) || !str(it.x)) { E(where + ': fix needs bad and x'); break; }
      if (it.alts && !Array.isArray(it.alts)) E(where + ': alts not an array');
      if ([it.x].concat(Array.isArray(it.alts) ? it.alts : []).some(x => line(x) === line(it.bad))) E(where + ': fix bad is the same as the answer: ' + it.bad.slice(0, 40));
      if (it.en != null && !str(it.en)) E(where + ': empty en'); if (it.why != null && !str(it.why)) E(where + ': empty why'); break;
    default: E(where + ': unknown kind ' + kind);
  }
}
function blockWords(b) {
  switch (b.t) {
    case 'h': return wc(b.text); case 'p': case 'note': return wc(plain(b.html)); case 'model': return wc(b.title) + wc(plain(b.html));
    case 'list': return b.items.reduce((n, h) => n + wc(plain(h)), 0);
    case 'table': return b.head.concat(...b.rows).reduce((n, c) => n + wc(plain(c)), 0);
    case 'ex': return b.items.reduce((n, i) => n + wc(i.x) + wc(i.en), 0);
    case 'tabs': return b.tabs.reduce((n, t) => n + t.blocks.reduce((m, x) => m + blockWords(x), 0), 0);
  } return 0;
}
function hasBlock(bl, t) { return bl.some(b => b.t === t || (b.t === 'tabs' && b.tabs.some(x => hasBlock(x.blocks, t)))); }
function checkBlock(b, where) {
  if (!b || typeof b !== 'object') { E(where + ': bad block'); return; }
  switch (b.t) {
    case 'h': if (!str(b.text)) E(where + ': h text'); break;
    case 'p': case 'note': if (!str(b.html)) E(where + ': empty ' + b.t); html(b.html, where); break;
    case 'model': if (!str(b.html)) E(where + ': model html'); html(b.html, where); break;
    case 'list': if (!Array.isArray(b.items) || !b.items.length) E(where + ': empty list'); else b.items.forEach(h => html(h, where)); break;
    case 'table':
      if (!Array.isArray(b.head) || !Array.isArray(b.rows) || !b.rows.length) { E(where + ': table needs head and rows'); break; }
      b.rows.forEach((r, i) => { if (!Array.isArray(r) || r.length !== b.head.length) E(where + ': table row ' + i + ' has ' + (r && r.length) + ' cells, head has ' + b.head.length); else r.forEach(h => html(h, where)); });
      b.head.forEach(h => html(h, where)); break;
    case 'ex': if (!Array.isArray(b.items) || !b.items.length) E(where + ': empty ex'); else b.items.forEach(i => { if (!str(i.x) || !str(i.en)) E(where + ': ex item needs x and en'); }); break;
    case 'tabs': if (!Array.isArray(b.tabs) || !b.tabs.length) E(where + ': empty tabs'); else b.tabs.forEach(t => { if (!str(t.label) || !Array.isArray(t.blocks)) E(where + ': tab shape'); else t.blocks.forEach(x => checkBlock(x, where)); }); break;
    default: E(where + ': unknown block type ' + b.t);
  }
}
const AR_LET = /[ء-يٱ-ۓ]/g, AR_HARAKA = /[ً-ْٰ]/;
function arCheck(s, where, out) {
  (String(s).match(/[ء-ْٰٱ-ۓ]+/g) || []).forEach(w => { const letters = (w.match(AR_LET) || []).length; if (letters >= 3 && !AR_HARAKA.test(w)) out.push(where + ': unvowelled ' + w); });
}
/* ---- Greek (docs/greek/PLAN.md, Script, tonos and typing): one tonos on every word of two syllables or more (EL.accentFaults knows the enclitic double accents), none on one-syllable words but the listed ones, no Latin letter inside a Greek word, ς at the end of a word and nowhere else ---- */
const EL = lang === 'el' ? require('../../ellinika/js/el-text.js') : null;
const EL_WHY = { none: 'no tonos on ', mono: 'tonos on a one-syllable word: ', two: 'two accents on ', caps: 'tonos in capitals: ', enclitic: 'second accent missing before the weak pronoun: ' };
function elCheck(s, where, out) {
  s = String(s == null ? '' : s).normalize('NFC');
  EL.accentFaults(s).forEach(f => out.push((f.warn ? 'W ' : '') + where + ': ' + (EL_WHY[f.why] || f.why + ' ') + f.w));
  (s.match(/[\p{L}\p{M}]+/gu) || []).forEach(w => { if (/\p{Script=Greek}/u.test(w) && /\p{Script=Latin}/u.test(w)) out.push(where + ': Latin letter inside the Greek word ' + w); });
  (s.match(/[\p{L}\p{M}]*σ(?![\p{L}\p{M}'’])/gu) || []).forEach(w => { if (/\p{Script=Greek}/u.test(w)) out.push(where + ': final σ, write ς: ' + w); });
  (s.match(/[\p{L}\p{M}]*ς(?=[\p{L}\p{M}])[\p{L}\p{M}]*/gu) || []).forEach(w => out.push(where + ': ς inside a word, write σ: ' + w));
}
const RU_V = /[аеёиоуыэюяАЕЁИОУЫЭЮЯ]/g;
function ruCheck(s, where, out) {
  (String(s).replace(/(не́) (был[оаи]?)(?![Ѐ-ӿ])/gi, '$1').match(/[Ѐ-ӿ́]+/g) || []).forEach(w => { const v = (w.match(RU_V) || []).length; if (v >= 2 && !/́/.test(w) && !/ё/i.test(w)) out.push(where + ': no stress on ' + w); });
}
/* ---- Levantine (docs/levantine/PLAN.md, The gate's language rules) ---- */
const LEVREAD = lang === 'lev' ? require('../lev/read.js') : null;
const LEVLEX = lang === 'lev' ? (() => { const L = JSON.parse(fs.readFileSync(R + 'tools/lev/src/lexicon.json', 'utf8')), strip = w => String(w).replace(/[ً-ٰٟـ]/g, ''), learned = new Set(), qtr = new Set(), verbCores = []; L.forEach(e => { [e.x, e.f, e.pl].forEach(f => { if (f && /[ثذظ]/.test(f)) strip(f).split(/\s+/).forEach(w => learned.add(w)); });   /* the feminine and plural of a learned word are learned too */
    if (e.x && e.pos === 'verb' && /[ثذظ]/.test(e.x)) { const core = strip(e.x).replace(/[اويىءأإؤئآة\s]/g, ''); if (core.length >= 2) verbCores.push(core); }   /* a learned verb: its conjugated forms, participles and verbal nouns */
    if (e.x && /[ثذظ]/.test(e.x) && /^(adj|noun)$/.test(e.pos) && !/\s/.test(strip(e.x)) && !/ة$/.test(strip(e.x))) { const b = strip(e.x); learned.add(b + 'ة'); if (e.pos === 'adj') learned.add(b + 'ين'); }   /* ẓarīf, ẓarīfe, ẓarīfīn */ if (/q/.test(e.tr || '')) String(e.tr).split(/\s+/).forEach(w => /q/.test(w) && qtr.add(LEVREAD.normTr(w))); }); const sub = (c, t) => { let i = 0; for (const ch of t) if (ch === c[i]) i++; return i === c.length; };
  const gcores = []; L.forEach(e => String(e.tr || '').split(/\s+/).forEach(w => { const n = LEVREAD.normTr(w), m = /(^|[^g])g(?!h)/.exec(n.replace(/gh/g, '#h')); if (m && !/q/.test(n)) { const i = n.replace(/gh/g, '#h').indexOf('g', m.index); gcores.push(n.slice(Math.max(0, i - 2), i + 3)); } }));   /* loans said with g: ʔinglīz, gitār */
  return { learned, qtr, strip, gcores, verbForm: t => /[ثذظ]/.test(t) && verbCores.some(c => t.length <= c.length + 6 && c.split('').some(ch => 'ثذظ'.includes(ch) && t.includes(ch)) && sub(c, t.replace(/[اويىءأإؤئآة]/g, ''))) }; })() : null;
const LEV_META = (() => { try { return JSON.parse(fs.readFileSync(srcDir + 'meta.json', 'utf8')); } catch (e) { return {}; } })();
const LEV_Q = Object.assign({}, LEV_META.speakerQ || {});
if (lang === 'lev') fs.readdirSync(srcDir).filter(f => /^outline.*\.json$/.test(f)).forEach(f => { try { (JSON.parse(fs.readFileSync(srcDir + f, 'utf8')).cast || []).forEach(p => { if (p.name && p.q && !LEV_Q[p.name]) LEV_Q[p.name] = p.q; }); } catch (e) { /* the outline is checked elsewhere */ } });
const STD = new Set('سوف لن لم ليس ليست ليسوا الذي التي الذين هذا هذه ماذا لماذا أين اين'.split(' ').map(w => w.replace(/[ً-ٰٟ]/g, '')));
const FIXED = new Set('أهلا اهلا وسهلا شكرا عفوا'.split(' '));          /* fixed phrases that keep their tanwin in Ammani */
const MARKR = /[ً-ٰٟ]/, LETTER = /[ء-يٱ-ۓ]/;
/* a marked line: every consonant has its mark or sukun, except before a long vowel letter, at the end of a word, and the lam of al- before a sun letter */
function levMarks(x, where, out) {
  String(x).split(/[^ء-ْٰٱ-ۓـ]+/).filter(Boolean).forEach(w => {
    const cs = [...w.replace(/ـ/g, '')];
    for (let i = 0; i < cs.length; i++) {
      const c = cs[i]; if (!LETTER.test(c) || 'اوىيةآٱ'.includes(c) && !MARKR.test(cs[i + 1] || '') || (c === 'ة')) continue;
      let j = i + 1; if (MARKR.test(cs[j] || '')) continue;
      const nx = cs[j], nn = cs[j + 1];
      if (j >= cs.length) continue;                                                                       /* the last letter may stay bare */
      if (nx === 'ة') continue;
      if ('اويى'.includes(nx) && !MARKR.test(nn || '')) continue;                                         /* a long vowel letter follows */
      let k2 = j + 1, sh = false; while (MARKR.test(cs[k2] || '')) { if (cs[k2] === 'ّ') sh = true; k2++; }
      { const tail = cs.slice(i).filter(ch => LETTER.test(ch)).join(''), pre1 = cs.slice(0, i).filter(ch => LETTER.test(ch)).join(''); if (c === 'ل' && ((tail === 'لله' && /ا$/.test(pre1)) || (tail === 'له' && /الل?$/.test(pre1 + 'ل') && /ا$/.test(pre1.slice(0, -1))))) continue; }   /* الله, إنشالله: the name need not be marked */
      if (c === 'ل' && sh && i > 0 && cs.slice(0, i).filter(ch => LETTER.test(ch)).join('') === 'ل') continue;   /* la- or li- with the article before a sun letter: لَلشُّغُل */
      if (c === 'ل' && sh && 'اإأٱ'.includes(cs[i - 1] || '#')) { const pre = cs.slice(0, i - 1).filter(ch => LETTER.test(ch)).join(''); if (pre === '' || (pre.length === 1 && 'وفبكلعه'.includes(pre)) || (pre.length === 2 && pre[0] === 'و' && 'بلفك'.includes(pre[1]))) continue; }   /* al- before a sun letter, alone or after b- l- k- f- w- ʕa- ha- (bis-, wish-) */
      if (i === 0 && cs.length === 2 && 'ويبلفك'.includes(c)) continue;                                   /* و, ب, ل, ف, ك, ي as a one letter word */
      out.push(where + ': unmarked ' + c + ' in ' + w); return;
    }
  });
}
/* a dialect voice on the tapes (PLAN, Checking): dial: 'irbid' | 'nablus' | 'syria' | 'egypt' (from A2), 'bedu' | 'karak' (from B1) on a line with x and tr, and amm: { x, tr } its Ammani equivalent. Recognition only, from A2. */
const DIALV = /^(irbid|nablus|syria|egypt|bedu|karak)$/;   /* bedu and karak: from B1 */
function levLine(s, where, out, err) {
  const x = String(s.x == null ? s.npc || '' : s.x); if (!x || !/[ء-ي]/.test(x)) return;
  if (s.dial && DIALV.test(s.dial)) {                                                                  /* exempt from the Ammani-only rules, still read by the reader */
    levMarks(x, where, out);
    if (!str(s.tr)) out.push(where + ': no tr on ' + x.slice(0, 40));
    else if (!LEVREAD.matches(x.replace(/[.,;:!?؟،؛…"«»()]/g, ' ').replace(/\s+/g, ' ').trim(), s.tr.replace(/[.,;:!?؟،؛…"«»()]/g, ' ').replace(/\s+/g, ' ').trim(), { egy: s.dial === 'egypt' })) out.push(where + ': tr does not read as the letters (' + s.dial + '): ' + x.slice(0, 40) + ' / ' + s.tr.slice(0, 40));
    if (!s.amm || !str(s.amm.x) || !str(s.amm.tr)) out.push(where + ': a ' + s.dial + ' line needs amm: { x, tr }, the same in Ammani: ' + x.slice(0, 40));
    else levLine({ x: s.amm.x, tr: s.amm.tr, s: s.s || s.speaker }, where + ' amm', out, err);
    return;
  }
  if (s.dial === 'egy' && str(s.x) && str(s.tr)) {                                                    /* the Egyptian hear lines: x and tr, read with ج as g, plus lev and en */
    levMarks(x, where, out);
    if (!LEVREAD.matches(x.replace(/[.,;:!?؟،؛…"«»()]/g, ' ').replace(/\s+/g, ' ').trim(), s.tr.replace(/[.,;:!?؟،؛…"«»()]/g, ' ').replace(/\s+/g, ' ').trim(), { egy: true })) out.push(where + ': tr does not read as the letters (egy): ' + x.slice(0, 40) + ' / ' + s.tr.slice(0, 40));
  }
  if (s.dial) return;
  if (s.fusha) { arCheck(x, where, out); return; }
  const e = m => out.push(where + ': ' + m);
  levMarks(x, where, out);
  if (!str(s.tr)) e('no tr on ' + x.slice(0, 40));
  else if (!LEVREAD.matches(x.replace(/[.,;:!?؟،؛…"«»()]/g, ' ').replace(/\s+/g, ' ').trim(), s.tr.replace(/[.,;:!?؟،؛…"«»()]/g, ' ').replace(/\s+/g, ' ').trim())) e('tr does not read as the letters: ' + x.slice(0, 40) + ' / ' + s.tr.slice(0, 40));
  if (str(s.tr)) {
    const spk = s.s || s.speaker, q = spk ? LEV_Q[spk] : null, gs = s.tr.toLowerCase().split(/[\s\-]+/).some(w => { const n = LEVREAD.normTr(w); return /(^|[^g])g(?!h)/.test(n.replace(/gh/g, '')) && !LEVLEX.gcores.some(c => c.length > 3 && n.includes(c)) && !/ing$/.test(n); });   /* English -ing: mīting */   /* a loan with g in the lexicon is not a speaker's g */
    if (gs && spk && q && q === 'ʔ') e('g in tr, but ' + spk + ' says ʔ: ' + s.tr.slice(0, 40));
    if (gs && !spk) { /* no speaker: a model for the learner, who says ʔ */ e('g in tr of a line with no speaker (the learner says ʔ): ' + s.tr.slice(0, 40)); }
    s.tr.split(/[\s\-]+/).forEach(w => { const n = LEVREAD.normTr(w); if (/q/.test(n) && !LEVLEX.qtr.has(n)) e('q in tr outside the learned words: ' + w); });
  }
  const bare = LEVLEX.strip(x), toks = bare.split(/[^ء-يٱ-ۓ]+/).filter(Boolean);
  toks.forEach(t => { if (STD.has(t)) e('Standard Arabic in a dialect line: ' + t); if (/[ثذظ]/.test(t) && !LEVLEX.learned.has(t) && !LEVLEX.learned.has(t.replace(/^[وفبلك]/, '')) && !LEVLEX.learned.has(t.replace(/^ال/, '')) && !LEVLEX.verbForm(t) && !LEVLEX.verbForm(t.replace(/^(?:ال|[وفبلك]ال|[وفبلك])/, ''))) e(t + ': ث ذ ظ outside the lexicon'); });
  if (/[ًٌٍ]/.test(x) && x.split(/\s+/).some(w => /[ًٌٍ]/.test(w) && !FIXED.has(LEVLEX.strip(w).replace(/[^ء-ي]/g, '')))) e('tanwin outside the fixed phrases: ' + x.slice(0, 40));
  if (/[0-9٠-٩]/.test(x)) e('digits in a spoken line (numbers in words): ' + x.slice(0, 40));
}
function levChapter(ch) {
  const out = [], seen = {}, items = [];
  const add = (o, w) => { if (o) items.push([o, w]); };
  eachSent(ch, (s, w) => add(s, w));
  (ch.scenes || []).forEach(sc => (sc.turns || []).forEach(t => add({ x: t.npc, tr: t.tr, s: sc.speaker, fusha: t.fusha, dial: t.dial, amm: t.amm, lev: t.lev, en: t.npcEn }, 'scene ' + sc.id)));
  (ch.translate || []).forEach(t => (t.lines || []).forEach(l => add(l, 'translate ' + t.id)));
  ch.lessons.forEach(l => { (l.words || []).forEach(x => add(x, 'lesson ' + l.id + ' word')); (function walk(bs) { (bs || []).forEach(b => { if (b.t === 'ex') b.items.forEach(i => add(i, 'lesson ' + l.id + ' example')); if (b.t === 'tabs') b.tabs.forEach(t => walk(t.blocks)); }); })(l.blocks); (l.sets || []).forEach(st => { if (st.kind === 'type' || st.kind === 'order') st.items.forEach(i => add(i, 'lesson ' + l.id + ' ' + st.kind)); }); });
  (ch.test || []).forEach((t, i) => { if (t.kind === 'type') add(t, 'test ' + i); (t.options || []).forEach((o, k) => { if (/[ء-ي]/.test(o)) { if (!Array.isArray(t.optionsTr) || !str(t.optionsTr[k])) out.push('test ' + i + ': an Arabic option needs optionsTr (' + o.slice(0, 20) + ')'); else add({ x: o, tr: t.optionsTr[k], fusha: t.fusha }, 'test ' + i + ' option'); } }); });
  /* a letters lesson types in Arabic letters only: every type and gap item says script: true (PLAN, Typed answers: script only) */
  ch.lessons.forEach(l => { if (/^Letters\b/.test(l.title || '')) (l.sets || []).forEach(st => { if (st.kind === 'type' || st.kind === 'gap') st.items.forEach((i, k) => { if (!i.script) out.push('lesson ' + l.id + ' ' + st.kind + ' ' + (k + 1) + ': a letters lesson item must say script: true'); }); }); });
  items.forEach(([s, w]) => { if (s && /^(bedu|karak)$/.test(s.dial) && /^(A1|A2)$/.test(ch.band)) out.push(w + ': dial: ' + s.dial + ' is recognition from B1'); });
  items.forEach(([s, w]) => { if (/^scene /.test(w) && s && s.dial === 'egy') out.push(w + ': dial egy belongs in a dialect hear piece; a scene turn uses dial: egypt with amm'); });
  items.forEach(([s, w]) => { if (s && s.dial && DIALV.test(s.dial) && ch.band === 'A1') out.push(w + ': a dialect voice (dial: ' + s.dial + ') is recognition from A2, not in A1'); });
  items.forEach(([s, w]) => {
    levLine(s, w, out, E);
    if (s && str(s.x) && str(s.tr) && !s.fusha && !s.dial) { const k = line(s.x); if (seen[k] && seen[k] !== s.tr) out.push(w + ': the same line with two readings (' + seen[k] + ' / ' + s.tr + ')'); seen[k] = s.tr; }
  });
  /* Egyptian: recognition, in hear pieces of kind dialect from B1, each line with lev and en */
  ['story', 'texts', 'hear'].forEach(k => (ch[k] || []).forEach(t => t.paras.forEach(p => p.forEach(s => { if (s && s.dial && !DIALV.test(s.dial)) { if (s.dial !== 'egy') out.push(k + ' ' + t.id + ': dial must be egy'); if (k !== 'hear' || t.kind !== 'dialect' || !/^(B1|B2)$/.test(ch.band)) out.push(k + ' ' + t.id + ': Egyptian lines belong in a dialect hear piece from B1'); if (!str(s.lev) || !str(s.en)) out.push(k + ' ' + t.id + ': an Egyptian line needs lev and en'); } }))));
  [...new Set(out)].slice(0, 25).forEach(m => E(m)); if (out.length > 25) E('... and ' + (out.length - 25) + ' more Levantine problems');
}
function eachSent(ch, fn) {
  ['story', 'texts', 'hear'].forEach(k => (ch[k] || []).forEach(t => t.paras.forEach(p => p.forEach(s => fn(s, k + ' ' + t.id)))));
  (ch.dictation || []).forEach(d => d.lines.forEach(s => fn(s, 'dictation ' + d.id)));
  (ch.back || []).forEach(d => d.sents.forEach(s => fn(s, 'back ' + d.id)));
  (ch.talk || []).forEach(t => t.prompts.forEach(p => { if (p.role !== 'ask') fn(p, 'talk ' + t.id); (p.model || []).concat(p.model2 || []).forEach(s => fn(s, 'talk ' + t.id)); }));
}

// sizes of an authored chapter by level: [least, most]. listen is how many listening pieces (chapter field hear), hear their words, hearQ their questions,
// speak how many speaking pieces (field talk), talkP their prompts; the dictation is dict
const SZ = {
  A1: { lessons: [3, 4], words: [8, 14], block: [90, 480], sets: [3, 5], items: [6, 10], story: [120, 260], texts: [1, 2], text: [60, 160], dict: [8, 12], dictLen: 9, back: [40, 90], scene: [5, 5], writing: [2, 2], test: [18, 22], listen: [1, 1], hear: [60, 160], hearQ: [5, 10], speak: [1, 1], talkP: [5, 8] },
  A2: { lessons: [3, 4], words: [8, 16], block: [110, 620], sets: [3, 5], items: [6, 12], story: [220, 420], texts: [2, 2], text: [110, 260], dict: [8, 12], dictLen: 12, back: [50, 120], scene: [5, 7], writing: [2, 2], test: [18, 22], listen: [1, 1], hear: [80, 240], hearQ: [5, 10], speak: [1, 1], talkP: [5, 8] },
  B1: { lessons: [3, 4], words: [8, 18], block: [120, 780], sets: [3, 5], items: [6, 12], story: [350, 650], texts: [2, 2], text: [200, 420], dict: [8, 12], dictLen: 14, back: [60, 140], scene: [5, 8], writing: [2, 3], test: [20, 24], listen: [1, 1], hear: [150, 380], hearQ: [5, 10], speak: [1, 1], talkP: [5, 8] },
  B2: { lessons: [3, 4], words: [8, 20], block: [120, 950], sets: [3, 5], items: [6, 12], story: [450, 850], texts: [2, 3], text: [280, 750], dict: [8, 12], dictLen: 16, back: [70, 160], scene: [5, 8], writing: [2, 3], test: [20, 24], listen: [1, 2], hear: [220, 560], hearQ: [5, 14], speak: [1, 1], talkP: [5, 8] }
};
/* the Levantine course copies SZ for A1 to B1 and has its own B2 row (docs/levantine/PLAN.md, Every unit) */
if (lang === 'lev') SZ.B2 = Object.assign({}, SZ.B2, { story: [400, 750], texts: [2, 2], text: [200, 500], listen: [2, 2], hear: [220, 560], hearQ: [5, 12], writing: [2, 2], test: [20, 24] });
/* the Greek course (docs/greek/PLAN.md, Every unit): lessons of up to 16 words in A1 and 18 in B2, five or six scene turns in A1, two B2 hear pieces and two texts */
const EL_NEW = { A1: [42, 48], A2: [40, 44], B1: [52, 54], B2: [48, 52] };   /* new active words a unit */
if (lang === 'el') {
  SZ.A1 = Object.assign({}, SZ.A1, { words: [8, 16], scene: [5, 6] });
  SZ.B2 = Object.assign({}, SZ.B2, { words: [8, 18], texts: [2, 2], listen: [2, 2] });
}
const seenCh = {}, seenLesson = {}, seenGlobal = {};
const SAMPLE = process.argv.includes('--sample');   /* a sample unit has the shape, not the sizes: counts and lengths are warnings */
const minmax = (n, lo, hi, what, hard) => { if (n < lo || n > hi) (hard && !SAMPLE ? E : W)(what + ' is ' + n + ', want ' + lo + ' to ' + hi); };
const markIds = (arr, what) => { const s = {}; (arr || []).forEach(x => { if (s[x.id]) E('duplicate ' + what + ' id ' + x.id); s[x.id] = 1; if (seenGlobal[what + x.id]) E('duplicate ' + what + ' id across chapters ' + x.id); seenGlobal[what + x.id] = 1; }); };

// a listening piece is not also shown as a text, every line of it and every spoken question has a recording, and a model answer is recorded whole or not at all
const clipsOf = {};
function clips(id) {
  if (!clipsOf[id]) { clipsOf[id] = {}; const f = R + 'desk/' + lang + '/data/audio/' + id + '.js'; if (fs.existsSync(f)) vm.runInNewContext(fs.readFileSync(f, 'utf8'), { Desk: { audio: m => { clipsOf[id] = m; } } }); }
  return clipsOf[id];
}
const fnv = x => { let h = 0x811c9dc5; for (const b of Buffer.from(x, 'utf8')) h = Math.imul(h ^ b, 0x01000193) >>> 0; return h.toString(16).padStart(8, '0'); };
/* the bands whose listening and speaking must be recorded; Spanish B2 and C1 have no listening yet (to do) */
/* --text: units written before their audio is made; the recording checks wait for the audio stage */
const TEXT_ONLY = process.argv.includes('--text');
const HEARD = lang === 'es' ? /^(A1|A2|B1)$/ : /^(A1|A2|B1|B2)$/;
function heardOnly(ch) {
  if (!AUTHORED && HEARD.test(ch.band) && (!(ch.hear || []).length || !(ch.talk || []).length)) E('needs a listening and a speaking page');
  if (!HEARD.test(ch.band) || TEXT_ONLY) return;
  const m = clips(ch.id), has = x => !!m[fnv(x)], shown = new Set();
  (ch.story || []).concat(ch.texts || []).forEach(t => t.paras.forEach(p => p.forEach(s => { if (wc(s.x) > 5) shown.add(line(s.x)); })));
  (ch.hear || []).forEach(t => { const ls = [].concat(...t.paras); ls.forEach(s => { if (!has(s.x)) E('hear ' + t.id + ': no recording: ' + s.x.slice(0, 50)); }); if (ls.filter(s => shown.has(line(s.x))).length > 1) E('hear ' + t.id + ' is also shown as a text'); });
  (ch.talk || []).forEach(t => t.prompts.forEach((p, i) => {
    if (p.x && !has(p.x)) E('talk ' + t.id + ' prompt ' + (i + 1) + ': no recording: ' + p.x.slice(0, 50));
    ['model', 'model2'].forEach(k => { const a = p[k] || [], n = a.filter(s => has(s.x)).length; if (n && n < a.length) E('talk ' + t.id + ' prompt ' + (i + 1) + ': ' + k + ' is recorded in part'); });
  }));
}
chapters.filter(ch => !ch.library).forEach(ch => {
  curCh = ch.id; curBand = ch.band; curN = ch.n;
  if (!/^(a1|a2|b1|b2|c1)-\d\d$/.test(ch.id || '')) E('bad chapter id ' + ch.id);
  if (seenCh[ch.id]) E('duplicate chapter id'); seenCh[ch.id] = 1;
  if (!ch.id || ch.band !== ch.id.split('-')[0].toUpperCase()) E('band does not match id');
  if (!Number.isInteger(ch.n) || ch.id.split('-')[1] !== String(ch.n).padStart(2, '0')) E('n does not match id');
  if (!str(ch.title) || !str(ch.goal)) E('title and goal needed');
  if (!Array.isArray(ch.canDo) || !ch.canDo.length) E('canDo needed');
  const soft = ch.optional && !AUTHORED;   // optional deep chapters: quantities are warnings
  dashScan(ch, '', 'chapter');
  ['lessons', 'story', 'texts', 'dictation', 'translate', 'back', 'scenes', 'writing', 'test'].forEach(k => { if (!Array.isArray(ch[k])) E(k + ' must be an array'); });
  ['hear', 'talk'].forEach(k => { if (ch[k] != null && !Array.isArray(ch[k])) { E(k + ' must be an array'); ch[k] = []; } });   // optional parts
  if (!Array.isArray(ch.lessons) || !Array.isArray(ch.test)) return;
  const lids = {};
  ch.lessons.forEach(l => {
    const w = 'lesson ' + l.id;
    if (!str(l.id)) E('lesson without id'); else { if (seenLesson[l.id]) E('duplicate lesson id ' + l.id); seenLesson[l.id] = 1; lids[l.id] = 1; }
    if (!str(l.title) || !str(l.intro)) E(w + ': title and intro needed');
    if (typeof l.canDo !== 'string') E(w + ': canDo must be a string');
    if (!Array.isArray(l.words) || !l.words.length) E(w + ': words needed'); else l.words.forEach(x => { if (!str(x.x) || !str(x.en)) E(w + ': word needs x and en'); });
    if (!Array.isArray(l.blocks) || !l.blocks.length) E(w + ': blocks needed'); else l.blocks.forEach(b => checkBlock(b, w));
    if (!Array.isArray(l.rules) || l.rules.length < 2 || l.rules.length > 5) E(w + ': rules must be 2 to 5 lines (' + (l.rules && l.rules.length) + ')');
    (l.rules || []).forEach(r => { if (!str(r) || r.length > 200) E(w + ': rule too long or empty'); });
    if (!Array.isArray(l.sets) || !l.sets.length) E(w + ': sets needed');
    (l.sets || []).forEach((s, si) => {
      const sw = w + ' set ' + si;
      if (!KINDS[s.kind]) E(sw + ': unknown kind ' + s.kind);
      if (!str(s.title)) E(sw + ': title');
      if (!Array.isArray(s.items) || !s.items.length) { E(sw + ': items needed'); return; }
      if (s.kind === 'match') minmax(s.items.length, 4, 8, sw + ' match pairs', true);
      s.items.forEach((it, ii) => item(s.kind, it, sw + ' item ' + ii));
    });
    if (AUTHORED) {
      const iw = wc(l.intro); minmax(iw, 6, 60, w + ' intro words', true);
      const Z = SZ[ch.band] || SZ.A1; minmax(l.words.length, Z.words[0], Z.words[1], w + ' words', true);
      const bw = (l.blocks || []).reduce((n, b) => n + blockWords(b), 0); minmax(bw, Z.block[0], Z.block[1], w + ' block words', true);
      if (!hasBlock(l.blocks, 'table')) E(w + ': needs a table'); if (!hasBlock(l.blocks, 'ex')) E(w + ': needs an ex block');
      minmax(l.sets.filter(s => s.kind !== 'personal').length, Z.sets[0], Z.sets[1], w + ' sets', true);
      l.sets.forEach((s, si) => { if (s.kind !== 'match' && s.kind !== 'personal') minmax(s.items.length, Z.items[0], Z.items[1], w + ' set ' + si + ' items', true); });
      if (!l.sets.some(s => s.kind === 'type')) E(w + ': needs a type set');
      if (/^(fr|nl|ru|ar|lev|el)$/.test(lang)) { if (!l.sets.some(s => s.kind === 'personal')) E(w + ': needs an About you item'); if (l.sets.reduce((n, s) => n + (s.kind === 'choose' ? s.items.filter(i => i.x).length : 0), 0) < 3) E(w + ': needs three questions on what a line means'); }
      if (!l.sets.some(s => s.kind === 'gap' || s.kind === 'order')) E(w + ': needs a gap or order set');
    }
  });
  const tids = {};
  const sw = {}; (ch.story || []).forEach(t => { sw[t.id] = textObj(t, 'story', tids); });
  const xw = {}; (ch.texts || []).forEach(t => { xw[t.id] = textObj(t, 'text', tids); });
  const hw = {}; (ch.hear || []).forEach(t => {
    const ww = 'hear ' + t.id; hw[t.id] = textObj(t, 'hear', tids);
    if (t.kind != null && !HEARKIND[t.kind]) E(ww + ': kind must be ' + (lang === 'ar' || lang === 'lev' ? 'dialect, ' : '') + 'news, report, talk, interview, conversation, discussion, message, messages or paper'); if (t.once != null && typeof t.once !== 'boolean') E(ww + ': once must be true or false'); if (t.twice != null && typeof t.twice !== 'boolean') E(ww + ': twice must be true or false'); if (t.once && t.twice) E(ww + ': once and twice together');
    if (t.speakersNote != null && !str(t.speakersNote)) E(ww + ': empty speakersNote'); if (!(t.questions || []).length) E(ww + ': needs questions');
    (t.questions || []).forEach((q, i) => { if (Array.isArray(q.options) && new Set(q.options).size !== q.options.length) E(ww + ' q' + i + ': duplicate options'); if (Array.isArray(q.accept) && !q.accept.every(str)) E(ww + ' q' + i + ': empty accept'); });
  });
  (ch.talk || []).forEach(t => {
    const ww = 'talk ' + t.id;
    if (!str(t.id) || !str(t.title) || !str(t.brief) || !Array.isArray(t.prompts) || !t.prompts.length) { E(ww + ': needs id, title, brief and prompts'); t.prompts = []; return; }
    t.prompts.forEach((p, i) => {
      const pw = ww + ' prompt ' + (i + 1);
      if (p.role != null && p.role !== 'ask' && p.role !== 'answer') E(pw + ': role must be ask or answer');
      if (!str(p.en)) E(pw + ': needs en' + (p.role === 'ask' ? ' (what to ask, in English)' : '')); if (p.role !== 'ask' && !str(p.x)) E(pw + ': needs x');
      if (p.hints != null && (!Array.isArray(p.hints) || !p.hints.every(str))) E(pw + ': hints must be a list of short phrases');
      if (!Array.isArray(p.model) || !p.model.length) E(pw + ': needs model'); else p.model.forEach(s => sent(s, pw + ' model', AUTHORED, false));
      if (p.model2 != null && (!Array.isArray(p.model2) || !p.model2.length)) E(pw + ': model2 must be a list of sentences'); else (p.model2 || []).forEach(s => sent(s, pw + ' model2', AUTHORED, false));
      ['model', 'model2'].forEach(k => { if (p[k] != null && !Array.isArray(p[k])) p[k] = []; });
    });
  });
  markIds(ch.hear, 'hear'); markIds(ch.talk, 'talk');
  heardOnly(ch);
  markIds(ch.story, 'story'); markIds(ch.texts, 'text'); markIds(ch.dictation, 'dictation'); markIds(ch.translate, 'translate'); markIds(ch.back, 'back'); markIds(ch.scenes, 'scene'); markIds(ch.writing, 'writing');
  (ch.dictation || []).forEach(d => { if (!str(d.id) || !str(d.title) || !Array.isArray(d.lines)) E('dictation shape'); else { d.lines.forEach(s => sent(s, 'dictation ' + d.id, AUTHORED, false));
    minmax(d.lines.length, AUTHORED ? 8 : 10, AUTHORED ? 12 : 14, 'dictation sentences', !soft);
    d.lines.forEach(s => { const n = wc(s.x); if (n < 3 || n > (AUTHORED ? (SZ[ch.band] || SZ.A1).dictLen : 12)) E('dictation sentence length ' + n + ': ' + s.x.slice(0, 40)); }); } });
  (ch.translate || []).forEach(t => { if (!str(t.id) || !str(t.title) || !Array.isArray(t.lines)) E('translate shape'); else { minmax(t.lines.length, 5, AUTHORED ? 7 : 8, 'translate lines', true); t.lines.forEach(l => { if (!str(l.en) || !str(l.x)) E('translate line needs en and x'); if (l.alts && !Array.isArray(l.alts)) E('translate alts'); }); } });
  (ch.back || []).forEach(b => { if (!str(b.id) || !str(b.title) || !Array.isArray(b.sents)) E('back shape'); else { b.sents.forEach(s => sent(s, 'back ' + b.id, AUTHORED, false)); const n = b.sents.reduce((m, s) => m + wc(s.x), 0); minmax(n, AUTHORED ? (SZ[ch.band] || SZ.A1).back[0] : 50, AUTHORED ? (SZ[ch.band] || SZ.A1).back[1] : 120, 'back words', true); } });
  (ch.scenes || []).forEach(s => {
    if (!str(s.id) || !str(s.title) || !str(s.brief) || !Array.isArray(s.turns) || !s.turns.length) { E('scene shape ' + s.id); return; }
    s.turns.forEach((t, i) => { if (!str(t.npc) || !str(t.npcEn) || !str(t.intent) || !Array.isArray(t.accept) || !t.accept.length) E('scene ' + s.id + ' turn ' + i + ': needs npc, npcEn, intent, accept'); (t.require || []).forEach(c => check(c, 'scene ' + s.id)); });
    if (AUTHORED) minmax(s.turns.length, (SZ[ch.band] || SZ.A1).scene[0], (SZ[ch.band] || SZ.A1).scene[1], 'scene turns', true);
  });
  (ch.writing || []).forEach(w => {
    const ww = 'writing ' + w.id;
    if (!str(w.id) || !str(w.prompt) || !str(w.model)) E(ww + ': id, prompt and model needed');
    if (!Number.isInteger(w.minWords)) E(ww + ': minWords'); if (w.maxWords != null && w.maxWords < w.minWords) E(ww + ': maxWords below minWords');
    if (!Array.isArray(w.checks)) E(ww + ': checks'); else w.checks.forEach(c => check(c, ww));
    if (w.plan && !Array.isArray(w.plan)) E(ww + ': plan');
  });
  if (!AUTHORED && (ch.band === 'B2' || ch.band === 'C1') && !ch.optional && !(ch.writing || []).some(w => w.essay || w.minWords >= 120)) W('no essay task at ' + ch.band);
  // test
  (ch.test || []).forEach((it, i) => {
    const tw = 'test ' + i;
    if (!str(it.kind) || !KINDS[it.kind]) E(tw + ': kind'); else item(it.kind, it, tw);
    if (!lids[it.lesson]) E(tw + ': lesson id "' + it.lesson + '" is not in this chapter');
  });
  // no sentence twice in one test, and none that a lesson of the unit asks word for word (Irish and Arabic: still to be rewritten, so a warning)
  testFaults(ch).forEach(f => ((lang === 'ga' || lang === 'ar' || lang === 'lev') && f[0] === 'repeat' ? W : E)('test ' + f[1] + ' ' + f[2]));
  ch.lessons.filter(l => /^nw-/.test(l.id)).forEach(l => { if (ch.test.filter(t => t.lesson === l.id).length < 4) E('fewer than 4 test questions on ' + l.id); if (new Set(l.sets.map(s => s.kind)).size < 6) E(l.id + ' needs choose, match, type, order, gap and personal'); });
  if (AUTHORED && ch.bridge) {   /* a bridge unit: three to five lessons and a short test, nothing else; every Arabic word of its lessons vowelled */
    minmax(ch.lessons.length, 3, 5, 'bridge lessons', true); minmax(ch.test.length, 8, 16, 'bridge test items', true);
    ['story', 'texts', 'hear', 'dictation', 'translate', 'back', 'scenes', 'talk', 'writing'].forEach(k => { if ((ch[k] || []).length) E('a bridge unit has lessons and a test only, not ' + k); });
    if (lang === 'ar') { const bad = []; ch.lessons.forEach(l => { l.words.forEach(x => arCheck(x.x, 'lesson ' + l.id + ' word', bad)); (l.blocks || []).forEach(b => (b.t === 'ex' ? b.items : []).forEach(i => arCheck(i.x, 'lesson ' + l.id + ' example', bad))); }); bad.slice(0, 15).forEach(b => E('vowels: ' + b)); }
  } else if (AUTHORED) {
    const Z = SZ[ch.band] || SZ.A1, R2 = (n, r, what) => minmax(n, r[0], r[1], what, true);
    R2(ch.lessons.length, Z.lessons, 'lessons'); R2(ch.story.length, [1, 1], 'story instalments'); R2(ch.texts.length, Z.texts, 'texts');
    R2(ch.dictation.length, [1, 1], 'dictations'); R2(ch.translate.length, [1, 1], 'translate paragraphs'); R2(ch.back.length, [1, 1], 'back');
    R2(ch.scenes.length, [1, 1], 'scenes'); R2(ch.writing.length, Z.writing, 'writing tasks'); R2(ch.test.length, Z.test, 'test items');
    ch.story.forEach(t => R2(sw[t.id], Z.story, 'story words')); ch.texts.forEach(t => R2(xw[t.id], t.exam === true ? [Z.text[0], 750] : Z.text, 'text words'));
    R2((ch.hear || []).filter(t => t.kind !== 'dialect').length, Z.listen, 'listening pieces (hear, besides a dialect piece)'); R2((ch.talk || []).length, Z.speak, 'speaking pieces (talk)');
    (ch.hear || []).forEach(t => { R2(hw[t.id], t.kind === 'dialect' ? [40, 200] : Z.hear, t.kind === 'dialect' ? 'dialect piece words' : 'hear words'); R2((t.questions || []).length, t.kind === 'paper' ? [Z.hearQ[0], 14] : Z.hearQ, 'hear questions'); });   /* a checkpoint's listening paper may hold up to 14 (Arabic plan: A2 10, B1 12, B2 14) */
    (ch.talk || []).forEach(t => R2(t.prompts.length, Z.talkP, 'talk prompts'));
    if (lang === 'ar' || lang === 'ru') {
      const bad = []; eachSent(ch, (s, w) => { if (!s.dial) (lang === 'ar' ? arCheck : ruCheck)(s.x, w, bad); });
      ch.lessons.forEach(l => l.words.forEach(x => (lang === 'ar' ? arCheck : ruCheck)(x.x, 'lesson ' + l.id + ' word', bad)));
      bad.slice(0, 15).forEach(b => E((lang === 'ar' ? 'vowels: ' : 'stress: ') + b)); if (bad.length > 15) E('... and ' + (bad.length - 15) + ' more ' + (lang === 'ar' ? 'vowel' : 'stress') + ' problems');
    }
    if (lang === 'el' && EL_NEW[ch.band]) { const nw = ch.lessons.reduce((n, l) => n + l.words.length, 0); minmax(nw, EL_NEW[ch.band][0], EL_NEW[ch.band][1], 'new words in the unit', true); }
    if (lang === 'el') {
      const bad = []; eachSent(ch, (s, w) => elCheck(s && s.x, w, bad));
      ch.lessons.forEach(l => { l.words.forEach(x => elCheck(x.x, 'lesson ' + l.id + ' word', bad)); (l.blocks || []).forEach(b => (b.t === 'ex' ? b.items : []).forEach(i => elCheck(i.x, 'lesson ' + l.id + ' example', bad))); });
      const ub = [...new Set(bad)], eb = ub.filter(b => !/^W /.test(b)); ub.filter(b => /^W /.test(b)).slice(0, 15).forEach(b => W('greek: ' + b.slice(2))); eb.slice(0, 15).forEach(b => E('greek: ' + b)); if (eb.length > 15) E('... and ' + (eb.length - 15) + ' more Greek problems');
    }
    if (lang === 'lev') levChapter(ch);
  } else {
    minmax(ch.test.length, 16, 24 + 5 * ch.lessons.filter(l => /^nw-/.test(l.id)).length, 'test items', !soft); minmax(ch.texts.length, 2, 6, 'texts', true);
    minmax(ch.translate.length, 1, 2, 'translate paragraphs', !soft); minmax(ch.back.length, 1, 2, 'back excerpts', !soft); minmax(ch.writing.length, /^(B2|C1)$/.test(ch.band) ? 1 : 3, 6, 'writing tasks', !soft);
    if (!soft) { minmax(ch.story.length, 1, 12, 'story instalments', true); minmax(ch.dictation.length, 1, 1, 'dictations', true); }
    minmax(ch.lessons.length, 1, 11, 'lessons', true);
  }
  const size = Buffer.byteLength(JSON.stringify(ch)); if (size > 400 * 1024) E('chapter data is ' + Math.round(size / 1024) + 'KB, over 400KB');
});
// library chapters: only the shape of their texts, unique ids, valid answers and the band's text length
const libIds = {};
chapters.filter(ch => ch.library && AUTHORED).forEach(ch => {
  curCh = ch.id; curBand = ch.band; curN = ch.n; const Z = SZ[ch.band];
  if (!str(ch.id) || !Z) { E('library chapter needs an id and a band A1 to B2'); return; }
  if (libIds[ch.id] || seenCh[ch.id]) E('duplicate chapter id'); libIds[ch.id] = 1;
  if (!str(ch.title)) E('library chapter needs a title');
  if (!Array.isArray(ch.texts) || !ch.texts.length) { E('library chapter needs texts'); return; }
  ch.texts.forEach(t => {
    const w = 'library text ' + t.id;
    if (!str(t.id)) E('library text without id'); else { if (libIds['t:' + t.id] || seenGlobal['text' + t.id]) E('duplicate id ' + t.id); libIds['t:' + t.id] = 1; }
    if (!Array.isArray(t.paras) || !t.paras.length) { E(w + ': no paras'); return; }
    t.paras.forEach(p => { if (!Array.isArray(p)) E(w + ': para is not an array'); else p.forEach(s => { sent(s, w, true, false); noTr(s, w); if (lang === 'lev' && s) { const lo = []; levLine(s, w, lo); lo.slice(0, 3).forEach(m => E(m)); } if (lang === 'el') { const bad = []; elCheck(s && s.x, w, bad); bad.slice(0, 3).forEach(b => /^W /.test(b) ? W('greek: ' + b.slice(2)) : E('greek: ' + b)); } if (lang === 'ar' || lang === 'ru') { const bad = []; (lang === 'ar' ? arCheck : ruCheck)(s && s.x, w, bad); bad.slice(0, 3).forEach(b => E((lang === 'ar' ? 'vowels: ' : 'stress: ') + b)); } }); });
    textExtras(t, 'library');
    (t.questions || []).forEach((q, i) => {
      qEn(q, w + ' q' + i);
      if (q.options) { if (!Array.isArray(q.options) || q.options.length < 2 || !Number.isInteger(q.answer) || q.answer < 0 || q.answer >= q.options.length) E(w + ' q' + i + ': options or answer out of range'); }
      else if (!Array.isArray(q.accept) || !q.accept.length) E(w + ' q' + i + ': needs options+answer or accept');
    });
    const n = t.paras.reduce((m, p) => m + (Array.isArray(p) ? p.reduce((k, s) => k + wc(s && s.x), 0) : 0), 0);
    const top = t.exam === true ? 750 : Z.text[1]; if (n < Z.text[0] || n > top) E(w + ': ' + n + ' words, want ' + Z.text[0] + ' to ' + top);
  });
});
curCh = '';
// course.js agrees with chapter data
if (course) {
  if (course.lang !== lang) E('course.lang is ' + course.lang);
  if (!str(course.v)) E('course.v missing'); if (!Array.isArray(course.audio)) E('course.audio must be an array');
  if (!Array.isArray(course.chapters) || course.chapters.length !== chapters.length) E('course.js lists ' + (course.chapters && course.chapters.length) + ' chapters, data has ' + chapters.length);
  else course.chapters.forEach((cc, i) => {
    const ch = chapters.find(c => c.id === cc.id); if (!ch) { E('course.js chapter ' + cc.id + ' has no data'); return; }
    const want = { story: ch.story.length, texts: ch.texts.length, dictation: ch.dictation.length, translate: ch.translate.length, back: ch.back.length, scenes: ch.scenes.length, writing: ch.writing.length, test: ch.test.length };
    ['hear', 'talk'].forEach(k => { const n = (ch[k] || []).length; if (((cc.counts || {})[k] || 0) !== n) E('course.js counts.' + k + ' for ' + cc.id + ' is ' + ((cc.counts || {})[k] || 0) + ', data has ' + n); if (n && !(cc.steps || []).some(s => s[0] === k)) E('course.js steps for ' + cc.id + ' have no ' + k); });
    Object.keys(want).forEach(k => { if (!cc.counts || cc.counts[k] !== want[k]) E('course.js counts.' + k + ' for ' + cc.id + ' is ' + (cc.counts && cc.counts[k]) + ', data has ' + want[k]); });
    if (JSON.stringify(cc.lessons.map(l => l.id)) !== JSON.stringify(ch.lessons.map(l => l.id))) E('course.js lessons differ for ' + cc.id);
  });
  course.chapters.forEach(c => { if (!Array.isArray(c.storyIndex) || !Array.isArray(c.textIndex)) E('course chapter ' + c.id + ' has no index'); });
}
// each band has its planned number of units (docs/<language>/PLAN.md); a band that is started and short, or has too many, is noticed. A warning, as for A1.
const UNITS = { fr: { A2: 16, B1: 18, B2: 22 }, nl: { A2: 16, B1: 18, B2: 22 }, ru: { A2: 18, B1: 18, B2: 22 }, ar: { A2: 16, B1: 18, B2: 22 }, lev: { A2: 16, B1: 18, B2: 14 }, el: { A2: 18, B1: 18, B2: 22 } }[lang];
if (UNITS) { const have = {}; chapters.filter(c => !c.library).forEach(c => { have[c.band] = (have[c.band] || 0) + 1; }); const order = ['A2', 'B1', 'B2'];
  order.forEach((b, i) => { const later = order.slice(i + 1).some(x => have[x]); if ((have[b] || later) && (have[b] || 0) !== UNITS[b]) W(b + ' has ' + (have[b] || 0) + ' units, the plan says ' + UNITS[b]); }); }
if (AUTHORED) { const want = 12; const a1 = chapters.filter(c => c.band === 'A1' && !c.library && !c.bridge).length; if (chapters.length && a1 !== want) W('A1 has ' + a1 + ' chapters, spec says ' + want); }

console.log('gate ' + lang + ': ' + chapters.length + ' chapters from ' + source.replace(R, ''));
warns.slice(0, 40).forEach(w => console.log('  warn: ' + w)); if (warns.length > 40) console.log('  ... ' + (warns.length - 40) + ' more warnings');
errs.slice(0, 60).forEach(e => console.log('  ERROR: ' + e)); if (errs.length > 60) console.log('  ... ' + (errs.length - 60) + ' more errors');
console.log(errs.length ? 'FAIL: ' + errs.length + ' errors, ' + warns.length + ' warnings' : 'PASS (' + warns.length + ' warnings)');
process.exit(errs.length ? 1 : 0);
