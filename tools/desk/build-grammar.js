/* node tools/desk/build-grammar.js <lang> [--lenient]
 * Writes desk/<lang>/data/grammar.js = window.DESK_GRAMMAR = {groups:[{title, pages:[...]}]}.
 * es: merges tools/desk/src/es/grammar-*.json ({groups:[{title,pages}]}), validates ids, see links, lesson ids, block types.
 * lev: authored pages only (grammar.json and grammar-part-*.json; no phone cards); grammar-links.json {pageId:{keywords,lessons,level,see}} is merged into them.
 * fr nl ru ar ga: one page per card of the phone app (<app>/data/cards.js), plus tools/desk/src/<lang>/grammar-links.json
 *   {cardId:{keywords:[],lessons:[],level,group,see:[]}} when present.
 *   Authored pages in tools/desk/src/<lang>/grammar.json replace the card pages they name in replaces:[cardIds]; {t:'card',id,part} pulls card tables.
 * A page may carry aliases:[old ids] (links to them open it), tenses:[conjugation table ids] and links blocks {t:'links',items:[page ids]}.
 * Errors stop the write unless --lenient. */
'use strict';
const fs = require('fs'), vm = require('vm'), path = require('path'), R = path.resolve(__dirname, '../..') + '/';
const lang = process.argv[2], lenient = process.argv.includes('--lenient');
const APP = { fr: ['francais', 'FR'], nl: ['nederlands', 'NL'], ru: ['russkiy', 'RU'], ar: ['arabiya', 'AR'], ga: ['gaeilge', 'GA'], el: ['ellinika', 'EL'], lev: [null, null] };
if (!lang || !(lang === 'es' || APP[lang])) { console.error('usage: node tools/desk/build-grammar.js <es|fr|nl|ru|ar|lev|ga|el> [--lenient]'); process.exit(2); }
const src = R + 'tools/desk/src/' + lang + '/', outFile = R + 'desk/' + lang + '/data/grammar.js';
const errs = [], warns = [];
const BLOCKS = new Set(['h', 'p', 'table', 'ex', 'note', 'tabs', 'model', 'list', 'links']);
const FIRST = 'Verb tenses';
const readJson = f => JSON.parse(fs.readFileSync(f, 'utf8'));

/* lesson ids of the course */
const lessonIds = new Set();
try { const cs = { window: {} }; vm.runInNewContext(fs.readFileSync(R + 'desk/' + lang + '/data/course.js', 'utf8'), cs); cs.window.DESK_COURSE.chapters.forEach(c => (c.lessons || []).forEach(l => lessonIds.add(l.id))); } catch (e) { warns.push('no course data: lesson ids not checked'); }

let groups = [];
if (lang === 'es') {
  const files = fs.readdirSync(src).filter(f => /^grammar.*\.json$/.test(f) && f !== 'grammar-links.json').sort((a, b) => a.localeCompare(b, 'en', { numeric: true }));
  if (!files.length) { console.error('no tools/desk/src/es/grammar-*.json yet'); process.exit(1); }
  files.forEach(f => {
    let j; try { j = readJson(src + f); } catch (e) { errs.push(f + ': invalid JSON: ' + e.message); return; }
    (j.groups || []).forEach(g => {
      let t = groups.find(x => x.title === g.title); if (!t) groups.push(t = { title: g.title, pages: [] });
      (g.pages || []).forEach(p => { p._file = f; t.pages.push(p); });
    });
  });
} else {
  const [app, G] = APP[lang], c = {}; c.window = c; if (app) vm.runInNewContext(fs.readFileSync(R + app + '/data/cards.js', 'utf8'), c);
  const cards = app ? c[G + '_CARDS'] : {}; if (!cards) { console.error('no ' + G + '_CARDS'); process.exit(1); }
  let links = {}; try { links = readJson(src + 'grammar-links.json'); } catch (e) { /* none yet */ }
  const MAP = {
    fr: { 'Verbs': ['groupes', 'accord', 'pronominaux', 'subjonctif'], 'Nouns, articles and adjectives': ['genre', 'partitif', 'adj'], 'Pronouns': ['pronoms', 'y-en'], 'Sentences': ['negation', 'questions', 'comparer', 'prepositions'], 'Numbers': ['nombres'] },
    nl: { 'Verbs': ['kofschip', 'scheid', 'modaal', 'wederkerend'], 'Nouns, adjectives and pronouns': ['dehet', 'adj', 'mv', 'dim', 'pron', 'ref', 'getallen'], 'Sentences': ['volgorde', 'bijzin', 'te', 'geen', 'er', 'verg'] },
    ru: { 'Verbs': ['vid', 'dvizhenie', 'sya', 'nravitsya'], 'Nouns, adjectives and pronouns': ['padezhi', 'genpl', 'chisla', 'prilag', 'poss', 'pronouns', 'kotoryy'], 'Sentences': ['net', 'time'], 'Sounds and spelling': ['stress'] },
    ar: { 'Verbs': ['persons', 'forms', 'weak', 'subject'], 'Sounds and script': ['harakat', 'article'], 'Words': ['root', 'plural', 'gender', 'mutabaqa', 'things', 'damair', 'numbers'], 'Sentences': ['nominal', 'idafa'], 'About the language': ['dialects'] },
    ga: { 'Verbs': ['dep', 'copail'], 'Sounds and spelling': ['seimhiu', 'uru', 'prefix'], 'Sentences': ['freagair', 'ceist'], 'Nouns and prepositions': ['forainm', 'ginideach'], 'Numbers, time and dates': ['uimhreacha', 'clog', 'laethanta', 'fad'] },
    el: { 'Verbs': ['opsi', 'aresei'], 'Nouns and articles': ['arthro', 'genos', 'aitiatiki', 'geniki', 'klitiki', 'plural'], 'Pronouns': ['dynates', 'adynames', 'dyo', 'ktitika'], 'Adjectives and adverbs': ['epitheta', 'sygkrisi'], 'Prepositions': [], 'Numbers and time': ['arithmoi', 'ora'], 'Sentences and linking': ['den-min'], 'Sounds and spelling': ['tonos', 'erotiseis'], 'Writing and register': ['esy-eseis'] },
    lev: {}
  }[lang];
  const esc = s => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const md = s => esc(s).replace(/\*([^*]+)\*/g, '<i>$1</i>');
  const cell = s => esc(s).replace(/\[([^\]]*)\]/g, '<b>$1</b>').replace(/\n/g, '<br>');
  const plain = s => String(s == null ? '' : s).replace(/\*/g, '').replace(/\[|\]/g, '');
  const tbl = t => ({ t: 'table', head: (t.head || []).map(cell), rows: (t.rows || []).map(r => r.map(cell)) });
  const first = s => { s = plain(s).trim(); const m = s.match(/^.{20,170}?[.!?](\s|$)/); return m ? m[0].trim() : s.slice(0, 170); };
  const tenses = { title: FIRST, pages: [] }, byTitle = {};
  Object.keys(cards).forEach(id => {
    const k = cards[id], l = links[id] || {}, blocks = [];
    if ((k.when || []).length) { blocks.push({ t: 'h', text: 'When to use it' }); blocks.push({ t: 'list', items: k.when.map(w => md(w.en)) }); }
    if (k.how && k.how.en) { blocks.push({ t: 'h', text: 'How it is formed' }); blocks.push({ t: 'p', html: md(k.how.en) }); }
    if (k.tables && k.tables.length) k.tables.forEach(t => { if (t.title && t.title.en) blocks.push({ t: 'h', text: t.title.en }); blocks.push(tbl(t)); });
    else if (k.table) blocks.push(tbl(k.table));
    if ((k.ex || []).length) { blocks.push({ t: 'h', text: 'Examples' }); blocks.push({ t: 'ex', items: k.ex.map(e => ({ x: e[lang], en: e.en })).filter(e => e.x) }); }
    if (k.irr && k.irr.length) { blocks.push({ t: 'h', text: 'Irregular verbs' }); blocks.push({ t: 'tabs', tabs: k.irr.map(v => ({ label: plain(v.v) + (v.en ? ' (' + plain(v.en) + ')' : ''), blocks: [tbl(v)] })) }); }
    if (k.tip && k.tip.en) blocks.push({ t: 'note', html: md(k.tip.en) });
    const kw = [...new Set([].concat(l.keywords || [], plain(k.name.en).toLowerCase().split(/[:,]\s*/), [plain(k.name[lang]).toLowerCase(), plain(k.name.en).toLowerCase()]).filter(Boolean))];
    const page = { id, title: l.title || plain(k.name.en), te: plain(k.name[lang]), short: first((k.when && k.when[0] && k.when[0].en) || (k.how && k.how.en) || ''), level: l.level || 'A1', keywords: kw, blocks, lessons: l.lessons || [], see: l.see || [] };
    if (k.kind === 'tense') { page.tense = id; tenses.pages.push(page); return; }
    let g = l.group || Object.keys(MAP).find(n => MAP[n].includes(id)); if (!g) { g = 'More grammar'; warns.push(id + ' has no group'); }
    (byTitle[g] = byTitle[g] || { title: g, pages: [] }).pages.push(page);
  });
  groups = [tenses].concat(Object.keys(MAP).filter(n => byTitle[n]).map(n => byTitle[n]), Object.keys(byTitle).filter(n => !MAP[n]).map(n => byTitle[n]));
  /* authored pages: tools/desk/src/<lang>/grammar.json {groups:[{title,pages}]}, the same page shape as Spanish plus replaces:[cardIds].
   * A replaced card loses its own page: its id becomes an alias, its keywords and lessons are added to the new page.
   * {t:'card',id,part:'irr'|'table'} inside blocks pulls the irregular verb tabs or the table from a phone card, so forms are never typed twice. */
  let own = { groups: [] }; if (fs.existsSync(src + 'grammar.json')) try { own = readJson(src + 'grammar.json'); } catch (e) { errs.push('grammar.json: invalid JSON: ' + e.message); }
  fs.readdirSync(src).filter(f => /^grammar-part.*\.json$/.test(f)).sort().forEach(f => { try { (readJson(src + f).groups || []).forEach(g => { const t = own.groups.find(x => x.title === g.title); if (t) t.pages.push(...g.pages); else own.groups.push(g); }); } catch (e) { errs.push(f + ': invalid JSON: ' + e.message); } });
  const pull = bs => [].concat(...(bs || []).map(b => {
    if (b.t === 'tabs') return [Object.assign({}, b, { tabs: (b.tabs || []).map(t => Object.assign({}, t, { blocks: pull(t.blocks) })) })];
    if (b.t !== 'card') return [b];
    const k = cards[b.id]; if (!k) { errs.push('card block: no card ' + b.id); return []; }
    if (b.part === 'irr' && k.irr && k.irr.length) return [{ t: 'tabs', tabs: k.irr.map(v => ({ label: plain(v.v) + (v.en ? ' (' + plain(v.en) + ')' : ''), blocks: [tbl(v)] })) }];
    if (b.part === 'table' && k.tables && k.tables.length) return [].concat(...k.tables.map(t => (t.title && t.title.en ? [{ t: 'h', text: t.title.en }] : []).concat([tbl(t)])));
    if (b.part === 'table' && k.table) return [tbl(k.table)];
    errs.push('card block: ' + b.id + ' has no ' + b.part); return [];
  }));
  const gone = {};
  (own.groups || []).forEach(g => (g.pages || []).forEach(p => {
    let at = null; p.aliases = [...(p.aliases || [])];
    (p.replaces || []).forEach(c => {
      if (!cards[c]) { errs.push(p.id + ': replaces unknown card ' + c); return; }
      if (gone[c]) { errs.push(c + ': replaced by ' + gone[c] + ' and ' + p.id); return; } gone[c] = p.id;
      groups.forEach(x => { const i = x.pages.findIndex(q => q.id === c && q !== p); if (i < 0) return; const q = x.pages[i]; if (!at || (x.title === g.title && at.g.title !== g.title)) at = { g: x, i }; x.pages.splice(i, 1);
        p.keywords = [...new Set([].concat(p.keywords || [], q.keywords))]; p.lessons = [...new Set([].concat(p.lessons || [], q.lessons))]; });
      if (c !== p.id && !p.aliases.includes(c)) p.aliases.push(c);
    });
    delete p.replaces; p.blocks = pull(p.blocks);
    let t = groups.find(x => x.title === g.title); if (!t) groups.push(t = { title: g.title, pages: [] });
    t.pages.splice(at && at.g === t ? at.i : t.pages.length, 0, p);
  }));
  /* lev, el: the links of authored pages (lessons that teach them, see, more search words, level) are kept in grammar-links.json, apart from the text (el: card ids there were used by the card pages above) */
  if (lang === 'lev' || lang === 'el') Object.keys(links).forEach(id => {
    if (lang === 'el' && cards[id]) return;
    const p = [].concat(...groups.map(g => g.pages)).find(q => q.id === id), l = links[id]; if (!p) { errs.push('grammar-links.json: no page ' + id); return; }
    ['lessons', 'see', 'keywords'].forEach(k => { if (l[k]) p[k] = [...new Set([].concat(p[k] || [], l[k]))]; }); if (l.level) p.level = l.level;
  });
  /* src/<lang>/page-extras.json {pageId:{tenses:[table ids], irr:[tabs]}}: the table ids a page covers and its "Irregular verbs" tabs, written from the conjugation tables
   * by the language's own generator (nl: tools/nl/build-desk-irr.js), so the drill of the page has irregular verbs and forms are never typed twice. */
  if (fs.existsSync(src + 'page-extras.json')) {
    const X = readJson(src + 'page-extras.json');
    Object.keys(X).forEach(id => {
      const p = [].concat(...groups.map(g => g.pages)).find(q => q.id === id); if (!p) { errs.push('page-extras.json: no page ' + id); return; }
      if (X[id].tenses) p.tenses = X[id].tenses;
      if (X[id].irr && X[id].irr.length) {
        const i = p.blocks.findIndex(b => b.t === 'h' && /^Irregular verbs/i.test(b.text || ''));
        if (i >= 0) p.blocks.splice(i, p.blocks[i + 1] && p.blocks[i + 1].t === 'tabs' ? 2 : 1);
        const at = p.blocks.length && p.blocks[p.blocks.length - 1].t === 'note' ? p.blocks.length - 1 : p.blocks.length;
        p.blocks.splice(at, 0, { t: 'h', text: 'Irregular verbs' }, { t: 'tabs', tabs: X[id].irr });
      }
    });
  }
  /* el: the groups in MAP order, and the pages of each group in the order of grammar.json's order:[page ids] */
  if (lang === 'el') {
    const gi = t => { const i = Object.keys(MAP).indexOf(t); return i < 0 ? 1e6 : i; }, ord = own.order || [], pi = id => { const i = ord.indexOf(id); return i < 0 ? 1e6 : i; };
    groups = groups.map((g, k) => ({ g, k })).sort((a, b) => gi(a.g.title) - gi(b.g.title) || a.k - b.k).map(x => x.g);
    groups.forEach(g => { g.pages = g.pages.map((p, k) => ({ p, k })).sort((a, b) => pi(a.p.id) - pi(b.p.id) || a.k - b.k).map(x => x.p); });
  }
  groups = groups.filter(g => g.pages.length);
}
/* tenses first */
groups.sort((a, b) => (b.title === FIRST) - (a.title === FIRST));

/* ---- validation ---- */
const ids = new Set(), alias = {}, DASH = /—|–| - /;
const all = groups.reduce((a, g) => a.concat(g.pages), []);
all.forEach(p => { if (p.id) { if (ids.has(p.id)) errs.push('duplicate id ' + p.id); ids.add(p.id); } });
/* aliases: older ids that now open a merged page; see links to them are pointed at the page itself */
all.forEach(p => (p.aliases || []).forEach(a => {
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(a)) errs.push(p.id + ': alias ' + a + ' is not kebab case');
  if (ids.has(a)) errs.push(p.id + ': alias ' + a + ' is also a page id'); else if (alias[a] && alias[a] !== p.id) errs.push(a + ': alias of ' + alias[a] + ' and ' + p.id); else alias[a] = p.id;
}));
function checkBlock(p, b, where) {
  if (!b || !BLOCKS.has(b.t)) { errs.push(p.id + ': ' + where + ' unknown block type ' + (b && b.t)); return; }
  if (b.t === 'tabs') (b.tabs || []).forEach(t => (t.blocks || []).forEach(bb => checkBlock(p, bb, where + '/tabs')));
  if (b.t === 'table' && !(Array.isArray(b.rows) && b.rows.every(Array.isArray))) errs.push(p.id + ': ' + where + ' table without rows');
  if (b.t === 'ex' && !(b.items || []).every(i => i.x && i.en)) errs.push(p.id + ': ex item without x and en');
  if (b.t === 'links') { if (!Array.isArray(b.items)) errs.push(p.id + ': links without items'); else b.items.forEach(s => { if (!ids.has(s) && !alias[s]) errs.push(p.id + ': link to missing page ' + s); }); }
  if (b.t === 'list' && !Array.isArray(b.items)) errs.push(p.id + ': list without items');
}
/* search words a learner types: src/<lang>/search-keywords.json {pages:{pageId:[words]}, pairs:{pageId:['por/para']}}; a pair stands for "por y para", "por or para", "para vs por" and so on */
const JOIN = { es: ['y', 'o', 'u', 'e'], fr: ['et', 'ou'], nl: ['en', 'of'], ru: ['и', 'или'], ar: ['و', 'أو'], lev: ['و', 'willa', 'aw'], ga: ['agus', 'nó'], el: ['και', 'ή'] }[lang].concat(['and', 'or', 'vs', 'versus', '']);
if (fs.existsSync(src + 'search-keywords.json')) {
  const SK = readJson(src + 'search-keywords.json'), put = (id, list) => { const p = all.find(x => x.id === (alias[id] || id)); if (!p) { errs.push('search-keywords.json: no page ' + id); return; } p.keywords = [...new Set([].concat(p.keywords || [], list))]; };
  Object.keys(SK.pages || {}).forEach(id => put(id, SK.pages[id]));
  Object.keys(SK.pairs || {}).forEach(id => SK.pairs[id].forEach(x => { const [a, b] = x.split('/'); put(id, [].concat(...JOIN.map(j => [a + ' ' + (j ? j + ' ' : '') + b, b + ' ' + (j ? j + ' ' : '') + a]), ['difference between ' + a + ' and ' + b, 'difference between ' + b + ' and ' + a])); }));
}
all.forEach(p => {
  ['id', 'title', 'short'].forEach(f => { if (!p[f]) errs.push((p.id || '?') + ': missing ' + f); });
  if (p.id && !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(p.id)) errs.push(p.id + ': id is not kebab case');
  if (!/^(A1|A2|B1|B2|C1)$/.test(p.level || '')) errs.push(p.id + ': bad level ' + p.level);
  if (!Array.isArray(p.blocks) || !p.blocks.length) errs.push(p.id + ': no blocks');
  (p.blocks || []).forEach((b, i) => checkBlock(p, b, 'block ' + i));
  if (p.see) p.see = [...new Set(p.see.map(s => alias[s] || s))].filter(s => s !== p.id);
  (p.see || []).forEach(s => { if (!ids.has(s)) errs.push(p.id + ': see link to missing page ' + s); });
  /* el: a lesson of a unit not written yet waits in lessonsLater and joins the page when the unit is built */
  if (lang === 'el' && lessonIds.size) { const later = (p.lessons || []).filter(l => !lessonIds.has(l) && /^(a1|a2|b1|b2)-\d\d-l[1-3]$/.test(l)); if (later.length) { p.lessons = p.lessons.filter(l => !later.includes(l)); p.lessonsLater = [].concat(p.lessonsLater || [], later); } }
  if (p.lessonsLater) { p.lessons = [...new Set([].concat(p.lessons || [], p.lessonsLater.filter(l => lessonIds.has(l))))]; delete p.lessonsLater; }
  if (lessonIds.size) p.lessons = (p.lessons || []).filter(l => { if (lessonIds.has(l)) return true; errs.push(p.id + ': unknown lesson id ' + l); return false; });
  if (!Array.isArray(p.keywords)) p.keywords = [];
  if (DASH.test(JSON.stringify([p.title, p.short, p.blocks]).replace(/<[^>]*>/g, ''))) warns.push(p.id + ': has a dash in learner text');
  delete p._file;
});
if (errs.length) { console.error(errs.length + ' error(s):\n  ' + errs.slice(0, 80).join('\n  ')); if (!lenient) { console.error('nothing written (use --lenient to write anyway)'); process.exit(1); } }
if (warns.length) console.warn(warns.length + ' warning(s):\n  ' + warns.slice(0, 40).join('\n  '));
fs.mkdirSync(path.dirname(outFile), { recursive: true });
fs.writeFileSync(outFile, '/* GENERATED by tools/desk/build-grammar.js. Do not edit. */\nwindow.DESK_GRAMMAR=' + JSON.stringify({ groups }) + ';\n');
console.log(lang + ': ' + groups.length + ' groups, ' + all.length + ' pages -> desk/' + lang + '/data/grammar.js');
