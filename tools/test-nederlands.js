#!/usr/bin/env node
/* Tests for Vlot (nederlands/): the answer checker, NL.form on hand-written
 * cases, and the data tables.   node tools/test-nederlands.js */
'use strict';
const path = require('path');
const ROOT = path.join(__dirname, '..');
const NL = require(path.join(ROOT, 'nederlands/js/nl-text.js'));
const V = require(path.join(ROOT, 'nederlands/data/verbs.js'));
const W = require(path.join(ROOT, 'nederlands/data/words.js'));
NL.setVerbs(V);

let fails = 0, passes = 0;
function eq(got, want, what) {
  if (got === want) { passes++; return; }
  fails++; console.log(`FAIL ${what}: got ${JSON.stringify(got)}, want ${JSON.stringify(want)}`);
}
function ok(cond, what) { if (cond) passes++; else { fails++; console.log('FAIL ' + what); } }

// ---- fold, check ------------------------------------------------------------
eq(NL.fold('  Één  Huis! '), 'één huis', 'fold');
eq(NL.fold('ĳs'), 'ijs', 'fold ij ligature');
eq(NL.fold("’t huis"), "'t huis", 'fold curly apostrophe');
eq(NL.bare('ideeën'), 'ideeen', 'bare');
[['een', ['één'], 'near'], ['ideeen', ['ideeën'], 'near'], ['cafe', ['café'], 'near'], ['één', ['één'], 'good'],
 ['Ideeën.', ['ideeën'], 'good'], ['word', ['wordt'], 'wrong'], ['gebeurt', ['gebeurd'], 'wrong'], ['wordt', ['wordt'], 'good'],
 ['  WERKT  ', ['werkt'], 'good'], ['ĳs', ['ijs'], 'good'], ["auto’s", ["auto's"], 'good'], ['', ['werkt'], 'wrong'],
 ['werk', ['werkt'], 'wrong'], ['huis!', ['huis', 'het huis'], 'good'], ['het huis', ['huis', 'het huis'], 'good'],
 ['heeft', ['heeft', 'hebt'], 'good'], ['hebt', ['heeft', 'hebt'], 'good']]
  .forEach(([i, a, w]) => eq(NL.check(i, a), w, `check ${i} ${a}`));

// ---- NL.form ------------------------------------------------------------------
const F = (v, t, p, o) => NL.form(v, t, p, o);
[
  ['werken', 'ott', 'ik', {}, 'werk'], ['werken', 'ott', 'jij', {}, 'werkt'], ['werken', 'ott', 'jij', { inv: 1 }, 'werk'],
  ['werken', 'ott', 'hij', {}, 'werkt'], ['werken', 'ott', 'wij', {}, 'werken'], ['werken', 'ott', 'zij', {}, 'werken'],
  ['werken', 'ovt', 'ik', {}, 'werkte'], ['werken', 'ovt', 'zij', {}, 'werkten'], ['maken', 'ovt', 'hij', {}, 'maakte'],
  ['werken', 'vtt', 'ik', {}, 'gewerkt'], ['verhuizen', 'vtt', 'ik', {}, 'verhuisd'], ['fietsen', 'vtt', 'wij', {}, 'gefietst'],
  ['antwoorden', 'vtt', 'hij', {}, 'geantwoord'], ['antwoorden', 'ott', 'hij', {}, 'antwoordt'], ['antwoorden', 'ovt', 'ik', {}, 'antwoordde'],
  ['gaan', 'vtt', 'ik', {}, 'gegaan'], ['gaan', 'hz', 'ik', { tt: 'ott' }, 'ben'], ['gaan', 'hz', 'hij', {}, 'is'], ['gaan', 'hz', 'wij', { tt: 'ovt' }, 'waren'],
  ['werken', 'hz', 'ik', {}, 'heb'], ['werken', 'hz', 'hij', { tt: 'ovt' }, 'had'], ['lopen', 'hz', 'ik', { aux: 'h' }, 'heb'], ['lopen', 'hz', 'ik', { aux: 'z' }, 'ben'],
  ['zijn', 'ott', 'wij', {}, 'zijn'], ['zijn', 'ott', 'u', {}, 'bent'], ['zijn', 'ott', 'jij', {}, 'bent'], ['zijn', 'ott', 'jij', { inv: 1 }, 'ben'], ['zijn', 'ott', 'hij', {}, 'is'],
  ['zijn', 'ovt', 'ik', {}, 'was'], ['zijn', 'imp', 'jij', {}, 'wees'], ['hebben', 'imp', 'jij', {}, 'heb'], ['hebben', 'ott', 'hij', {}, 'heeft'], ['hebben', 'ott', 'jij', {}, 'hebt'],
  ['kunnen', 'ott', 'jij', { inv: 1 }, 'kun'], ['kunnen', 'ott', 'ik', {}, 'kan'], ['kunnen', 'ott', 'jij', {}, 'kunt'], ['kunnen', 'ovt', 'ik', {}, 'kon'],
  ['zullen', 'cond', 'ik', {}, 'zou'], ['zullen', 'cond', 'wij', {}, 'zouden'], ['zullen', 'toek', 'ik', {}, 'zal'], ['zullen', 'toek', 'jij', {}, 'zult'], ['zullen', 'toek', 'wij', {}, 'zullen'],
  ['komen', 'imp', 'jij', {}, 'kom'], ['komen', 'ovt', 'ik', {}, 'kwam'], ['komen', 'vtt', 'ik', {}, 'gekomen'],
  ['opbellen', 'ott', 'hij', {}, 'belt'], ['opbellen', 'ott', 'hij', { sub: 1 }, 'opbelt'], ['opbellen', 'ott', 'ik', {}, 'bel'], ['opbellen', 'ovt', 'ik', {}, 'belde'],
  ['opbellen', 'ovt', 'ik', { sub: 1 }, 'opbelde'], ['opbellen', 'vtt', 'ik', {}, 'opgebeld'], ['opbellen', 'imp', 'jij', {}, 'bel'], ['opbellen', 'ott', 'jij', { inv: 1 }, 'bel'],
  ['opstaan', 'ott', 'hij', {}, 'staat'], ['opstaan', 'ott', 'hij', { sub: 1 }, 'opstaat'], ['opstaan', 'vtt', 'ik', {}, 'opgestaan'], ['opstaan', 'hz', 'ik', {}, 'heb'].slice(0, 4).concat('ben'),
  ['aankomen', 'ovt', 'hij', {}, 'kwam'], ['aankomen', 'hz', 'hij', {}, 'is'], ['meenemen', 'ott', 'ik', {}, 'neem'], ['meenemen', 'vtt', 'ik', {}, 'meegenomen'],
  ['opruimen', 'ovt', 'ik', {}, 'ruimde'], ['worden', 'ott', 'hij', {}, 'wordt'], ['worden', 'ott', 'ik', {}, 'word'], ['worden', 'hz', 'ik', {}, 'ben'],
  ['willen', 'ott', 'jij', {}, 'wilt'], ['willen', 'ott', 'jij', { inv: 1 }, 'wil'], ['mogen', 'ott', 'jij', {}, 'mag'], ['weten', 'ott', 'hij', {}, 'weet'], ['weten', 'ovt', 'wij', {}, 'wisten'],
  ['doen', 'ott', 'hij', {}, 'doet'], ['zien', 'ovt', 'ik', {}, 'zag'], ['leven', 'ovt', 'hij', {}, 'leefde'], ['lezen', 'ott', 'ik', {}, 'lees']
].forEach(c => eq(F(c[0], c[1], c[2], c[3]), c[4], `form ${c[0]} ${c[1]} ${c[2]} ${JSON.stringify(c[3])}`));
eq(NL.verb('gaan').aux, 'z', 'verb lookup');
eq(NL.verb('nonexistent'), null, 'verb lookup miss');
eq(NL.verb('werken', V).v, 'werken', 'verb lookup with table');

// ---- data: verbs -----------------------------------------------------------------
const seenV = {};
V.forEach(v => {
  const w = 'verb ' + v.v;
  ok(!seenV[v.v], w + ' duplicate'); seenV[v.v] = 1;
  ok(v.en && !/[–—]|\s-\s|-/.test(v.en), w + ' gloss with dash or empty: ' + v.en);
  ok(['h', 'z', 'hz'].includes(v.aux), w + ' aux');
  ok(['A1', 'A2', 'B1', 'B2'].includes(v.b), w + ' band');
  ok(v.f && v.f.inf === v.v, w + ' inf');
  const want = [];
  ['ik', 'jij', 'jinv', 'u', 'hij', 'wij', 'jullie', 'zij'].forEach(p => want.push(['ott.' + p, v.f.ott && v.f.ott[p]]));
  want.push(['ovt.sg', v.f.ovt && v.f.ovt.sg], ['ovt.pl', v.f.ovt && v.f.ovt.pl], ['imp', v.f.imp]);
  if (v.v !== 'zullen') want.push(['vd', v.f.vd]);
  want.forEach(([k, x]) => ok(typeof x === 'string' && x.length > 0 && x !== '-' && !/\s/.test(x), `${w} form ${k}: ${JSON.stringify(x)}`));
  if (v.sep) ok(v.f.ott.ik.startsWith(v.sep) && v.v.startsWith(v.sep), w + ' separable forms start with ' + v.sep);
});
['zijn', 'hebben', 'worden', 'zullen', 'kunnen', 'moeten', 'mogen', 'willen', 'gaan', 'komen', 'doen', 'zien', 'weten', 'krijgen', 'geven', 'staan', 'zitten', 'liggen',
  'opbellen', 'opstaan', 'meenemen', 'aankomen', 'uitgaan', 'terugkomen', 'ophalen', 'afmaken', 'aanbieden', 'schoonmaken']
  .forEach(x => ok(seenV[x], 'verb required: ' + x));
ok(V.length >= 340 && V.length <= 360, 'about 350 verbs, got ' + V.length);

// ---- data: words ----------------------------------------------------------------------
const THEMES = ['basis', 'doen', 'beschrijven', 'getallen', 'kleur', 'familie', 'mensen', 'lichaam', 'eten', 'huis', 'stad', 'reizen', 'weer', 'tijd', 'werk', 'school', 'vrijetijd', 'kleding', 'gevoel', 'natuur', 'taal', 'samenleving'];
const seenW = {};
W.forEach((w, i) => {
  const t = 'word ' + w.nl;
  ok(!seenW[w.nl], t + ' duplicate nl'); seenW[w.nl] = 1;
  ok(w.en && !/[–—]|\s-\s|-/.test(w.en), t + ' gloss with dash or empty: ' + w.en);
  ok(THEMES.includes(w.th), t + ' theme ' + w.th);
  ok(['n', 'v', 'adj', 'adv', 'prep', 'pron', 'num', 'x'].includes(w.pos), t + ' pos ' + w.pos);
  ok(['A1', 'A2', 'B1', 'B2'].includes(w.b), t + ' band');
  ok(w.r === i + 1, t + ' rank');
  if (w.pos === 'n') ok(['de', 'het', 'dh'].includes(w.g), t + ' noun needs g');
  if (w.pos === 'adj') ok(typeof w.ae === 'string' && w.ae, t + ' adjective needs ae');
});
ok(W.length >= 2400, 'about 2500 words, got ' + W.length);
const bandAt = (r) => W[r - 1].b;
eq(bandAt(700), 'A1', 'band 700'); eq(bandAt(701), 'A2', 'band 701'); eq(bandAt(1501), 'B1', 'band 1501'); eq(bandAt(2501), 'B2', 'band 2501');

// ---- data: gap banks (re-run the build gate on every built item) --------------------
const GATE = require(path.join(ROOT, 'tools/nl/gaps-lib.js')).gate;
['ww', 'dehet', 'volg', 'geen', 'mv', 'er', 'verg'].forEach(k => {
  const items = require(path.join(ROOT, 'nederlands/data/gaps-' + k + '.js'));
  const seenQ = {};
  items.forEach((it, i) => {
    const g = GATE(it);
    ok(!g && it.k === k, `gaps-${k} #${i} ${it.q}: ${g || 'wrong kind ' + it.k}`);
    ok(!seenQ[it.q], `gaps-${k} duplicate q ${it.q}`); seenQ[it.q] = 1;
  });
  ok(items.length > 0, `gaps-${k} is empty`);
});

// ---- panel round 1 (fr-nl): things that must not come back -----------------------
{
  const WW = require(path.join(ROOT, 'nederlands/data/gaps-ww.js'));
  // u never accepts the inverted jij form (Ga u, not Gaat u)
  WW.filter(g => /^(Ga|Spreek|Kom|Werk|Betaal|Voel|Neem) u\b/.test(g.a || '') || (/ u\b/.test(g.q) && (g.x || []).some(x => x === 'ga' || x === 'spreek' || x === 'kom' || x === 'werk'))).forEach(g => ok(false, 'ww accepts inverted jij for u: ' + g.q));
  WW.forEach(g => { ok(!/^(Meestal|Altijd|Vaak|Nooit|Elke dag): present/i.test(g.w || ''), 'frequency word named as tense marker: ' + g.q);
    if (/'t kofschip/.test(g.w || '') && /\b(reis|verhuis|geloof|beloof|leef|hoef|overleef)\b ends in/.test(g.w)) ok(false, 'kofschip looks at the stem: ' + g.w); });
  const MV = require(path.join(ROOT, 'nederlands/data/gaps-mv.js'));
  MV.filter(g => g.t === 'dimpl').forEach(g => ok(/, little\)/.test(g.q), 'plural diminutive needs ", little" in the bracket: ' + g.q));
  const VG = require(path.join(ROOT, 'nederlands/data/gaps-verg.js'));
  const meest = VG.find(g => /Zij eet het ___ \(veel/.test(g.q)); ok(meest && meest.x.includes('meeste'), 'meeste accepted');
  // the desk verb tables
  global.window = { NL }; global.Desk = { lite: o => o }; delete require.cache[require.resolve(path.join(ROOT, 'desk/nl/lang.js'))];
  require(path.join(ROOT, 'desk/nl/lang.js')); const C = Desk.lang.conj, T = v => { const t = C.tenses(V.find(x => x.v === v)), o = {}; t.forEach(x => o[x.id] = x.rows.map(r => r[1])); return o; };
  const ob = T('opbellen'); ok(ob.ott[0] === 'bel op' && ob.ott[1] === 'belt op' && ob.ovt[0] === 'belde op' && ob.imp[0] === 'bel op!' && ob.imp[1] === 'belt u op!', 'separable verbs split in a main clause: ' + JSON.stringify([ob.ott[0], ob.imp]));
  const ga = T('gaan'); eq(ga.imp[1], 'gaat u!', 'u command of gaan'); eq(ga.imp[2], 'laten we gaan!', 'lets'); eq(ga.vtt[2], 'bent gegaan', 'u bent gegaan');
  eq(T('mogen').imp.length, 0, 'no command for mogen');
  // order items give lower-case chips with no full stop
  for (let n = 1; n <= 12; n++) { const d = JSON.parse(require('fs').readFileSync(path.join(ROOT, 'tools/desk/src/nl/ch' + String(n).padStart(2, '0') + '.json'), 'utf8'));
    d.test.filter(t => t.kind === 'order').forEach(t => ok(t.chips && !/[.!?]$/.test(t.chips[t.chips.length - 1]) && t.chips.join(' ').split(' ').length === t.x.replace(/ [?!]$/, '').split(' ').length, 'order chips of ' + t.x)); }
}

// ---- panel round 2 (fr-nl): the desk adapter as the browser runs it ------------------
const deskLang = (code, app) => {
  const vm = require('vm'), fsx = require('fs'), ctx = {}; ctx.window = ctx; vm.createContext(ctx);
  const run = f => vm.runInContext(fsx.readFileSync(path.join(ROOT, f), 'utf8'), ctx);
  ctx.Desk = { script: f => { run(f.replace('../../', '')); return Promise.resolve(); } };
  run(app + '/js/' + code + '-text.js'); run('desk/core/lite.js'); run('desk/' + code + '/lang.js');
  return ctx.Desk.lang;
};
// every sentence of the course, the phrases and the finished gaps: none may be flagged by the writing check
const courseLines = (code, app, banks) => {
  const out = new Set();
  for (let n = 1; n <= 12; n++) (function w(o, k) {
    if (typeof o === 'string') { if (/^(x|ans|model|accept|alts)$/.test(k) && !/___/.test(o)) out.add(o); }
    else if (Array.isArray(o)) o.forEach(z => w(z, k)); else if (o) Object.keys(o).forEach(q => w(o[q], q));
  })(JSON.parse(require('fs').readFileSync(path.join(ROOT, 'tools/desk/src/' + code + '/ch' + String(n).padStart(2, '0') + '.json'), 'utf8')), '');
  require(path.join(ROOT, app + '/data/phrases.js')).forEach(p => out.add(p[code]));
  banks.forEach(k => require(path.join(ROOT, app + '/data/gaps-' + k + '.js')).forEach(g => out.add(g.q.replace(/\s*\([^)]*\)/g, '').replace('___', g.a))));
  return Array.from(out);
};
// word-order items: the same sentence takes the same orders everywhere, dictation alts are never another sentence, a one-word gap has no whole-sentence answer
const courseShape = code => {
  const key = s => s.toLowerCase().replace(/[.,?!]/g, '').split(/\s+/).filter(Boolean).sort().join(' '), by = {};
  for (let n = 1; n <= 12; n++) {
    const d = JSON.parse(require('fs').readFileSync(path.join(ROOT, 'tools/desk/src/' + code + '/ch' + String(n).padStart(2, '0') + '.json'), 'utf8'));
    (function w(o) {
      if (!o || typeof o !== 'object') return; if (Array.isArray(o)) return o.forEach(w);
      if (o.chips) { const k = o.en.split(' (')[0] + '|' + o.x, al = (o.alts || []).filter(a => key(a) === key(o.x)).sort().join('|'); if (by[k] !== undefined) eq(al, by[k], code + ' orders of ' + o.x); by[k] = al; }
      if (typeof o.q === 'string' && /___/.test(o.q)) (o.alts || []).forEach(a => ok(a.split(' ').length <= String(o.x || o.a).split(' ').length + 1, code + ' gap takes a whole sentence: ' + a));
      Object.keys(o).forEach(k => w(o[k]));
    })(d);
    d.dictation[0].lines.forEach(l => (l.alts || []).forEach(a => ok(code === 'fr' && a.split(' ').length === l.x.split(' ').length, code + ' dictation alternative is another sentence: ' + a)));
  }
};

(async () => {
  const L = deskLang('nl', 'nederlands'); await L.ready();
  const T = inf => { const o = {}; L.conj.tables(inf).forEach(t => { o[t.id] = t.rows; }); return o; };
  const right = (x, g) => L.grade(g, { x }).ok;
  const P = ['ik', 'jij', 'u', 'hij', 'wij', 'jullie', 'zij'], THING = /^(gebeuren|lukken|schelen|blijken|kosten|duren|klinken|betekenen)$/, RF = /^(gedragen|herinneren)$/;
  const RP = { ik: 'me', jij: 'je', u: 'zich', hij: 'zich', wij: 'ons', jullie: 'je', zij: 'zich' };
  V.forEach(v => {
    const t = T(v.v), ps = THING.test(v.v) ? ['hij', 'zij'] : P, tail = p => (RF.test(v.v) ? ' ' + RP[p] : '') + (v.sep ? ' ' + v.sep : '');
    ['ott', 'ovt'].forEach(ten => { eq((t[ten] || []).length, ps.length, v.v + ' ' + ten); ps.forEach((p, k) => { const g = NL.form(v, ten, p) + tail(p); ok(right(t[ten][k][1], g), `desk table ${v.v} ${ten} ${p}: ${g} is refused (${t[ten][k][1]})`); }); });
    if (v.f.vd === '-') { ok(!t.vtt, v.v + ' has no perfect'); ok(!t.nonfinite.some(r => /participle/.test(r[0])), v.v + ' has no participle'); }
    else ps.forEach((p, k) => (v.aux === 'hz' ? ['h', 'z'] : [v.aux]).forEach(au => { const g = NL.form(v, 'hz', p, { aux: au }) + (RF.test(v.v) ? ' ' + RP[p] : '') + ' ' + v.f.vd; ok(right(t.vtt[k][1], g), `desk perfect ${v.v} ${p}: ${g} is refused (${t.vtt[k][1]})`); }));
    ok(!/ -|^-/.test(JSON.stringify(t).replace(/"(-ing|[^"]*\(-ing\))"/g, '')), v.v + ' shows a bare dash');
  });
  [['hebben', 'ott', 2, 'hebt'], ['kunnen', 'ott', 1, 'kan'], ['willen', 'ott', 1, 'wil'], ['zullen', 'ott', 1, 'zal'], ['willen', 'ovt', 0, 'wou'], ['rijden', 'ott', 0, 'rij'], ['houden', 'ott', 0, 'hou'], ['ophouden', 'ott', 0, 'hou op'], ['lopen', 'vtt', 0, 'ben gelopen'], ['lopen', 'vtt', 2, 'hebt gelopen']].forEach(a => ok(right(T(a[0])[a[1]][a[2]][1], a[3]), a.join(' ') + ' is a natural form'));
  ok(!right(T('hebben').ott[3][1], 'hebt') && !right(T('lopen').vtt[0][1], 'bent gelopen') && !right(T('gedragen').ott[0][1], 'gedraag'), 'wrong forms stay wrong');
  eq(T('gedragen').imp[0][1], 'gedraag je!', 'reflexive command'); eq(T('gedragen').nonfinite[0][1], 'zich gedragen', 'reflexive infinitive');
  L.conj.list().forEach(e => ok(!/^to (can|must|may|shall)/.test(e.en), 'English head: ' + e.en));
  ['gebeuren', 'kosten', 'heten', 'hoeven', 'lijken'].forEach(v => ok(!T(v).imp, v + ' has no command'));
  for (const x of courseLines('nl', 'nederlands', ['ww', 'dehet', 'volg', 'geen', 'mv', 'er', 'verg'])) { const r = await L.proof(x); ok(!r.length, 'false alarm: ' + x + ' => ' + r.map(z => z.msg).join(' ')); }
  for (const x of ['De huis is groot.', 'Het man slaapt.', 'Dit is onze kind.', 'Ik lees deze boek.', 'Ik loopt.']) ok((await L.proof(x)).length, 'the writing check misses: ' + x);
  courseShape('nl');
  // phone notes: a regular past is never called irregular, every note is one line of text
  const WWx = require(path.join(ROOT, 'nederlands/data/gaps-ww.js'));
  WWx.filter(g => g.t === 'ovt').forEach(g => { const v = NL.verb(g.v), st = NL.splitSep(v, v.f.ott.ik); ok(!(/irregular/.test(g.w) && /^(te|ten|de|den)$/.test(NL.splitSep(v, g.a.toLowerCase()).replace(st, ''))), 'regular past called irregular: ' + g.q + ' ' + g.w); });
  WWx.filter(g => g.t === 'ott').forEach(g => ok(!/takes the stem/.test(g.w) || !/^(zijn|kunnen|mogen|willen|zullen)$/.test(g.v), 'modal called the stem: ' + g.w));
  ['ww', 'dehet', 'volg', 'geen', 'mv', 'er', 'verg'].forEach(k => require(path.join(ROOT, 'nederlands/data/gaps-' + k + '.js')).forEach(g => ok(typeof g.w === 'string' && (g.wn === undefined || typeof g.wn === 'string'), k + ' note is not one line: ' + g.q)));
  W.forEach(w => ok(!/, (person|mammal|fish|omnibus)$|^act of|^set of|device$/.test(w.en) || /toestel|apparaat/.test(w.nl), 'raw dictionary gloss: ' + w.nl + ' = ' + w.en));
  const lk = require('fs').readFileSync(path.join(ROOT, 'tools/desk/src/nl/lookup.txt'), 'utf8'); ok(/\nbos = Bos \| a surname/.test(lk), 'Mevrouw Bos: the surname first');
  console.log(`${passes} passed, ${fails} failed`);
  process.exit(fails ? 1 : 0);
})();
