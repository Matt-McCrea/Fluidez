#!/usr/bin/env node
/* Tests for Couramment (francais/): the answer checker, FR.form on hand-written
 * cases, and the data tables.   node tools/test-francais.js */
'use strict';
const path = require('path');
const ROOT = path.join(__dirname, '..');
const FR = require(path.join(ROOT, 'francais/js/fr-text.js'));
const V = require(path.join(ROOT, 'francais/data/verbs.js'));
const W = require(path.join(ROOT, 'francais/data/words.js'));
FR.setVerbs(V);

let fails = 0, passes = 0;
function eq(got, want, what) {
  if (got === want) { passes++; return; }
  fails++; console.log(`FAIL ${what}: got ${JSON.stringify(got)}, want ${JSON.stringify(want)}`);
}
function ok(cond, what) { if (cond) passes++; else { fails++; console.log('FAIL ' + what); } }

// ---- fold, bare, check ------------------------------------------------------
eq(FR.fold('  École  Normale! '), 'école normale', 'fold');
eq(FR.fold('cœur'), 'coeur', 'fold oe ligature');
eq(FR.fold('Œuf'), 'oeuf', 'fold capital oe ligature');
eq(FR.fold('l’arbre'), "l'arbre", 'fold curly apostrophe');
eq(FR.fold("l' arbre"), "l'arbre", 'fold space after elision');
eq(FR.fold('Bonjour !'), 'bonjour', 'fold punctuation');
eq(FR.fold('donne-le-moi'), 'donne-le-moi', 'fold keeps hyphens');
eq(FR.bare('français'), 'francais', 'bare cedilla');
eq(FR.bare('où'), 'ou', 'bare grave');
[['ecole', ['école'], 'near'], ['École.', ['école'], 'good'], ['ECOLE.', ['école'], 'near'], ['mange', ['mangé'], 'wrong'], ['mangé', ['mangé'], 'good'],
 ['a', ['à'], 'wrong'], ['à', ['à'], 'good'], ['ou', ['où'], 'wrong'], ['où', ['où'], 'good'], ['coeur', ['cœur'], 'good'], ["l’arbre", ["l'arbre"], 'good'],
 ['cafe', ['café'], 'near'], ['francais', ['français'], 'near'], ['eleve', ['élève'], 'near'], ['etait', ['était'], 'near'], ['ete', ['été'], 'near'],
 ['sur', ['sûr'], 'wrong'], ['des', ['dès'], 'wrong'], ['la', ['là'], 'wrong'], ['crée', ['créé'], 'wrong'], ['cree', ['créé'], 'near'], ['age', ['âge'], 'near'],
 ['alle', ['allé'], 'near'], ['xyz', ['école'], 'wrong'], ['', ['école'], 'wrong'], ['maison', ['la maison', 'maison'], 'good'], ['la maison', ['la maison', 'maison'], 'good'],
 ['  VAS  ', ['vas'], 'good'], ['vas', ['va'], 'wrong']]
  .forEach(([i, a, w]) => eq(FR.check(i, a), w, `check ${i} ${a}`));
eq(FR.check('ecole', ['école'], { others: ['ecole'] }), 'wrong', 'check with extra trap');
eq(FR.check('etre', ['être'], { verb: 'être' }), 'near', 'check with verb option, not a form');
eq(FR.check('est', ['être'], { verb: 'être' }), 'wrong', 'check with verb option');

// ---- FR.form ---------------------------------------------------------------------
const F = (v, t, p, o) => FR.form(v, t, p, o);
[
  ['être', 'pres', 'je', {}, 'suis'], ['avoir', 'pres', 'tu', {}, 'as'], ['aller', 'pres', 'il', {}, 'va'], ['faire', 'pres', 'nous', {}, 'faisons'],
  ['dire', 'pres', 'vous', {}, 'dites'], ['faire', 'pres', 'ils', {}, 'font'], ['être', 'pres', 'ils', {}, 'sont'], ['aller', 'pres', 'elle', {}, 'va'],
  ['aller', 'pres', 'on', {}, 'va'], ['faire', 'pres', 'elles', {}, 'font'], ['pouvoir', 'pres', 'je', {}, 'peux'], ['vouloir', 'pres', 'nous', {}, 'voulons'],
  ['savoir', 'pres', 'vous', {}, 'savez'], ['prendre', 'pres', 'ils', {}, 'prennent'], ['venir', 'pres', 'il', {}, 'vient'], ['mettre', 'pres', 'tu', {}, 'mets'],
  ['devoir', 'pres', 'je', {}, 'dois'], ['finir', 'pres', 'nous', {}, 'finissons'], ['manger', 'pres', 'nous', {}, 'mangeons'], ['commencer', 'pres', 'nous', {}, 'commençons'],
  ['appeler', 'pres', 'il', {}, 'appelle'], ['appeler', 'pres', 'nous', {}, 'appelons'], ['espérer', 'pres', 'tu', {}, 'espères'], ['nettoyer', 'pres', 'il', {}, 'nettoie'],
  ['envoyer', 'pres', 'ils', {}, 'envoient'], ['boire', 'pres', 'vous', {}, 'buvez'], ['voir', 'pres', 'ils', {}, 'voient'], ['ouvrir', 'pres', 'je', {}, 'ouvre'],
  ['acheter', 'pres', 'je', {}, 'achète'], ['jeter', 'pres', 'tu', {}, 'jettes'], ['lire', 'pres', 'il', {}, 'lit'], ['parler', 'pres', 'ils', {}, 'parlent'],
  ['manger', 'imp', 'je', {}, 'mangeais'], ['commencer', 'imp', 'il', {}, 'commençait'], ['finir', 'imp', 'nous', {}, 'finissions'], ['être', 'imp', 'je', {}, 'étais'],
  ['faire', 'imp', 'nous', {}, 'faisions'], ['avoir', 'imp', 'vous', {}, 'aviez'],
  ['appeler', 'fut', 'je', {}, 'appellerai'], ['être', 'fut', 'je', {}, 'serai'], ['aller', 'fut', 'nous', {}, 'irons'], ['avoir', 'fut', 'tu', {}, 'auras'],
  ['faire', 'fut', 'il', {}, 'fera'], ['voir', 'fut', 'ils', {}, 'verront'], ['pouvoir', 'fut', 'je', {}, 'pourrai'], ['venir', 'fut', 'vous', {}, 'viendrez'],
  ['finir', 'cond', 'je', {}, 'finirais'], ['être', 'cond', 'tu', {}, 'serais'], ['aller', 'cond', 'il', {}, 'irait'], ['avoir', 'cond', 'nous', {}, 'aurions'],
  ['vouloir', 'cond', 'je', {}, 'voudrais'], ['faire', 'cond', 'vous', {}, 'feriez'],
  ['faire', 'subj', 'je', {}, 'fasse'], ['aller', 'subj', 'nous', {}, 'allions'], ['être', 'subj', 'il', {}, 'soit'], ['avoir', 'subj', 'tu', {}, 'aies'],
  ['pouvoir', 'subj', 'je', {}, 'puisse'], ['savoir', 'subj', 'je', {}, 'sache'], ['vouloir', 'subj', 'il', {}, 'veuille'], ['prendre', 'subj', 'nous', {}, 'prenions'],
  ['venir', 'subj', 'ils', {}, 'viennent'], ['parler', 'subj', 'je', {}, 'parle'],
  ['être', 'imper', 'tu', {}, 'sois'], ['aller', 'imper', 'nous', {}, 'allons'], ['venir', 'imper', 'vous', {}, 'venez'], ['aller', 'imper', 'tu', {}, 'va'],
  ['avoir', 'imper', 'tu', {}, 'aie'], ['faire', 'imper', 'vous', {}, 'faites'], ['manger', 'imper', 'tu', {}, 'mange'], ['finir', 'imper', 'tu', {}, 'finis'],
  ['finir', 'pc', 'je', {}, 'fini'], ['prendre', 'pc', 'je', {}, 'pris'], ['mettre', 'pc', 'il', {}, 'mis'], ['être', 'pc', 'je', {}, 'été'], ['avoir', 'pc', 'je', {}, 'eu'],
  ['faire', 'pc', 'je', {}, 'fait'], ['dire', 'pc', 'je', {}, 'dit'], ['voir', 'pc', 'je', {}, 'vu'], ['ouvrir', 'pc', 'je', {}, 'ouvert'], ['écrire', 'pc', 'je', {}, 'écrit'],
  ['pouvoir', 'pc', 'je', {}, 'pu'], ['boire', 'pc', 'je', {}, 'bu'], ['naître', 'pc', 'il', {}, 'né'],
  ['aller', 'pc', 'elles', { agree: 'fp' }, 'allées'], ['aller', 'pc', 'elle', { agree: 'f' }, 'allée'], ['aller', 'pc', 'ils', { agree: 'mp' }, 'allés'],
  ['prendre', 'pc', 'elles', { agree: 'fp' }, 'prises'], ['mettre', 'pc', 'elle', { agree: 'f' }, 'mise'], ['voir', 'pc', 'ils', { agree: 'mp' }, 'vus'],
  ['mettre', 'pc', 'ils', { agree: 'mp' }, 'mis'], ['mourir', 'pc', 'elle', { agree: 'f' }, 'morte'], ['aller', 'pqp', 'elles', { agree: 'fp' }, 'allées'],
  ['venir', 'ae', 'je', {}, 'suis'], ['finir', 'ae', 'je', {}, 'ai'], ['monter', 'ae', 'je', { aux: 'a' }, 'ai'], ['monter', 'ae', 'je', {}, 'suis'],
  ['sortir', 'ae', 'il', { aux: 'a' }, 'a'], ['sortir', 'ae', 'il', {}, 'est'], ['aller', 'ae', 'nous', {}, 'sommes'], ['aller', 'ae', 'je', { tt: 'imp' }, 'étais'],
  ['finir', 'ae', 'tu', { tt: 'imp' }, 'avais'], ['se lever', 'ae', 'nous', {}, 'sommes'], ['se lever', 'ae', 'ils', { tt: 'imp' }, 'étaient'], ['venir', 'ae', 'elle', {}, 'est'],
  ['descendre', 'ae', 'vous', { aux: 'a' }, 'avez'], ['passer', 'ae', 'ils', {}, 'sont'], ['rentrer', 'ae', 'elles', { aux: 'a' }, 'ont'],
  ['partir', 'fp', 'je', {}, 'vais'], ['manger', 'fp', 'tu', {}, 'vas'], ['faire', 'fp', 'nous', {}, 'allons'], ['venir', 'fp', 'ils', {}, 'vont'], ['finir', 'fp', 'elles', {}, 'vont'],
  ['se lever', 'pres', 'je', {}, 'lève'], ['se lever', 'pc', 'je', {}, 'levé'],
  ['falloir', 'pres', 'il', {}, 'faut'], ['falloir', 'fut', 'il', {}, 'faudra'], ['pleuvoir', 'pres', 'il', {}, 'pleut'],
  ['aller', 'imper', 'il', {}, null], ['pouvoir', 'imper', 'tu', {}, null], ['falloir', 'pres', 'je', {}, null], ['nonexistent', 'pres', 'je', {}, null], ['aller', 'pres', 'moi', {}, null]
].forEach(c => eq(F(c[0], c[1], c[2], c[3]), c[4], `form ${c[0]} ${c[1]} ${c[2]} ${JSON.stringify(c[3])}`));
eq(FR.verb('aller').aux, 'e', 'verb lookup');
eq(FR.verb('monter').aux, 'ae', 'verb lookup ae');
eq(FR.verb('nonexistent'), null, 'verb lookup miss');
eq(FR.verb('parler', V).v, 'parler', 'verb lookup with table');

// ---- data: verbs -----------------------------------------------------------------
const seenV = {};
const DEF = { falloir: 1, pleuvoir: 1 }, NOIMPER = { pouvoir: 1, falloir: 1, pleuvoir: 1 };
V.forEach((v, i) => {
  const w = 'verb ' + v.v;
  ok(!seenV[v.v], w + ' duplicate'); seenV[v.v] = 1;
  ok(v.en && !/[–—]|\s-\s|-/.test(v.en), w + ' gloss with dash or empty: ' + v.en);
  ok(['a', 'e', 'ae'].includes(v.aux), w + ' aux');
  ok(['A1', 'A2', 'B1', 'B2'].includes(v.b), w + ' band');
  ok(v.r === i + 1, w + ' rank');
  ok(v.f && v.f.inf === v.v, w + ' inf');
  if (v.pron) ok(v.aux === 'e' && /^(se |s')/.test(v.v), w + ' pronominal: se/s\' and être');
  const want = [];
  ['pres', 'imp', 'fut', 'cond', 'subj'].forEach(t => ['je', 'tu', 'il', 'nous', 'vous', 'ils'].forEach(p => {
    if (DEF[v.v] && p !== 'il') return;
    want.push([t + '.' + p, v.f[t] && v.f[t][p]]);
  }));
  if (!NOIMPER[v.v]) ['tu', 'nous', 'vous'].forEach(p => want.push(['imper.' + p, v.f.imper && v.f.imper[p]]));
  want.push(['pp', v.f.pp]);
  want.forEach(([k, x]) => ok(typeof x === 'string' && x.length > 0 && x !== '-' && !/\s/.test(x), `${w} form ${k}: ${JSON.stringify(x)}`));
  // futur and conditionnel share a stem; imparfait follows nous
  if (!DEF[v.v]) {
    ok(v.f.cond.je === v.f.fut.je + 's' || v.f.cond.je === v.f.fut.je.slice(0, -2) + 'ais', `${w} cond vs fut`);
    if (v.v !== 'être') ok(v.f.imp.nous === v.f.pres.nous.replace(/geons$/, 'gions').replace(/çons$/, 'cions').replace(/([^i])ons$/, '$1ions').replace(/ions$/, m => v.f.imp.nous.endsWith('iions') ? 'iions' : m), `${w} imp nous ${v.f.imp.nous} vs pres nous ${v.f.pres.nous}`);
  }
});
['être', 'avoir', 'aller', 'faire', 'dire', 'pouvoir', 'vouloir', 'savoir', 'voir', 'venir', 'prendre', 'mettre', 'devoir', 'falloir', 'parler', 'finir', 'manger', 'commencer', 'appeler',
  'se lever', 'se souvenir', 's\'appeler', 'rester', 'arriver', 'partir', 'entrer', 'sortir', 'monter', 'descendre', 'naître', 'mourir', 'tomber', 'retourner', 'devenir', 'revenir', 'rentrer', 'passer']
  .forEach(x => ok(seenV[x], 'verb required: ' + x));
// the être verbs
['aller', 'venir', 'arriver', 'partir', 'entrer', 'naître', 'mourir', 'rester', 'tomber', 'devenir', 'revenir'].forEach(x => eq(FR.verb(x).aux, 'e', 'aux ' + x));
['monter', 'descendre', 'sortir', 'rentrer', 'passer', 'retourner'].forEach(x => eq(FR.verb(x).aux, 'ae', 'aux ' + x));
['parler', 'finir', 'manger', 'faire', 'avoir', 'être', 'prendre'].forEach(x => eq(FR.verb(x).aux, 'a', 'aux ' + x));
ok(V.length >= 390 && V.length <= 410, 'about 400 verbs (300 to B1, 100 B2), got ' + V.length);
ok(V.filter(v => v.b === 'B2').length === 100 && V.slice(0, 300).every(v => v.b !== 'B2'), '100 B2 verbs, all after the first 300');
ok(V.filter(v => v.b === 'A1').length === 90 && V.filter(v => v.b === 'A2').length === 110, 'verb bands 90 / 110');

// ---- data: words ----------------------------------------------------------------------
const THEMES = ['base', 'faire', 'decrire', 'nombres', 'couleurs', 'famille', 'gens', 'corps', 'nourriture', 'maison', 'ville', 'voyage', 'meteo', 'temps', 'travail', 'ecole', 'loisirs', 'vetements', 'sentiments', 'nature', 'langue', 'societe'];
const RUDE = ['putain', 'merde', 'connard', 'salope', 'pute', 'bite', 'couille', 'chier', 'enculé', 'bordel', 'nègre', 'pédé', 'sexe', 'viol', 'meurtre', 'cadavre', 'tuer'];
const seenW = {};
W.forEach((w, i) => {
  const t = 'word ' + w.fr;
  ok(!seenW[w.fr], t + ' duplicate fr'); seenW[w.fr] = 1;
  ok(w.en && !/[–—]|\s-\s|-/.test(w.en), t + ' gloss with dash or empty: ' + w.en);
  ok(THEMES.includes(w.th), t + ' theme ' + w.th);
  ok(['n', 'v', 'adj', 'adv', 'prep', 'pron', 'num', 'x'].includes(w.pos), t + ' pos ' + w.pos);
  ok(['A1', 'A2', 'B1', 'B2'].includes(w.b), t + ' band');
  ok(w.r === i + 1, t + ' rank');
  ok(!RUDE.includes(w.fr), t + ' is on the rude list');
  if (w.pos === 'n') { ok(['m', 'f', 'mf'].includes(w.g), t + ' noun needs g'); ok(typeof w.pl === 'string' && w.pl || w.pl === undefined, t + ' pl'); }
  if (w.pos === 'adj') ['fem', 'mpl', 'fpl'].forEach(k => ok(typeof w[k] === 'string' && w[k], t + ' adjective needs ' + k));
});
ok(W.length >= 2700 && W.length <= 2900, 'about 2800 words, got ' + W.length);
ok(W.filter(w => w.pos === 'n').length > 1000, 'plenty of nouns');
const bandAt = (r) => W[r - 1].b;
eq(bandAt(700), 'A1', 'band 700'); eq(bandAt(701), 'A2', 'band 701'); eq(bandAt(1501), 'B1', 'band 1501'); eq(bandAt(2501), 'B2', 'band 2501');
const wd = (x) => W.find(w => w.fr === x);
eq(wd('maison').g, 'f', 'maison f'); eq(wd('homme').g, 'm', 'homme m'); eq(wd('cheval').pl, 'chevaux', 'cheval pl'); eq(wd('grand').fem, 'grande', 'grand fem');
eq(wd('heureux').fpl, 'heureuses', 'heureux fpl'); eq(wd('beau').mpl, 'beaux', 'beau mpl'); eq(wd('enfant').g, 'mf', 'enfant mf');

// ---- data: gap banks (re-run the build gate on every built item) --------------------
const LIB = require(path.join(ROOT, 'tools/fr/gaps-lib.js'));
['vb', 'genre', 'pron', 'neg', 'prep', 'ques', 'comp'].forEach(k => {
  const items = require(path.join(ROOT, 'francais/data/gaps-' + k + '.js'));
  const seenQ = {};
  items.forEach((it, i) => {
    const g = LIB.gate(it);
    ok(!g && it.k === k, `gaps-${k} #${i} ${it.q}: ${g || 'wrong kind ' + it.k}`);
    ok(!seenQ[it.q], `gaps-${k} duplicate q ${it.q}`); seenQ[it.q] = 1;
  });
  ok(items.length > 0, `gaps-${k} is empty`);
});
// ---- data: phrases -------------------------------------------------------------------
{
  const P = require(path.join(ROOT, 'francais/data/phrases.js'));
  const seenP = {};
  ok(P.length > 0, 'phrases is empty');
  P.forEach(p => {
    const t = 'phrase ' + p.fr;
    ok(p.fr && p.en && p.th, t + ' needs fr, en, th');
    ok(['A1', 'A2', 'B1', 'B2'].includes(p.b) && [1, 2, 3].includes(p.t), t + ' band or tier');
    ok(!/[–—]|\s-\s/.test(JSON.stringify(p)), t + ' has a dash');
    ok(p.fr.replace(/[.,;:!?]/g, '').trim().split(/\s+/).length <= 8, t + ' over 8 words');
    ok(!seenP[p.fr], t + ' duplicate'); seenP[p.fr] = 1;
  });
}

// ---- panel round 1 (fr-nl): things that must not come back -----------------------
{
  const VB = require(path.join(ROOT, 'francais/data/gaps-vb.js'));
  VB.filter(g => g.t === 'subj' && (g.p === 'nous' || g.p === 'vous')).forEach(g => ok(!/ils stem/.test(g.w || ''), 'nous/vous subjunctive note names the ils stem: ' + g.w));
  VB.forEach(g => ok(!/^(Souvent|Toujours):/.test(g.w || ''), 'souvent/toujours named as imperfect marker: ' + g.q));
  const NG = require(path.join(ROOT, 'francais/data/gaps-neg.js'));
  NG.filter(g => (g.o || []).some(o => /^(.* )?pas qu/.test(o))).forEach(g => ok(/only\)/.test(g.q), 'ne ... que item with "pas que" option needs (only): ' + g.q));
  global.window = { FR: {} }; global.Desk = { lite: o => o }; delete require.cache[require.resolve(path.join(ROOT, 'desk/fr/lang.js'))];
  require(path.join(ROOT, 'desk/fr/lang.js')); const C = Desk.lang.conj, V = require(path.join(ROOT, 'francais/data/verbs.js'));
  const T = v => { const o = {}; C.tenses(V.find(x => x.v === v)).forEach(x => o[x.id] = x.rows); return o; };
  const lev = T('se lever'); eq(lev.pres[0][1], 'me lève', 'reflexive present'); eq(lev.pc[0][1], 'me suis levé(e)', 'reflexive perfect'); eq(lev.imper[0][1], 'lève-toi', 'reflexive command');
  eq(T("s'habiller").pres[0][1], 'm’habille', 'reflexive elision');
  const al = T('aller'); eq(al.subj[0][0], 'que j’', 'j’ before a vowel (subjunctive)'); eq(al.pc[4][1], 'êtes allé(e)(s)', 'vous allé(e)(s)'); eq(T('aimer').pres[0][0], 'j’', 'j’aime');
  for (let n = 1; n <= 12; n++) { const d = JSON.parse(require('fs').readFileSync(path.join(ROOT, 'tools/desk/src/fr/ch' + String(n).padStart(2, '0') + '.json'), 'utf8'));
    d.test.filter(t => t.kind === 'order').forEach(t => ok(t.chips && !/[.!?]$/.test(t.chips[t.chips.length - 1]) && t.chips[t.chips.length - 1] !== '?', 'order chips of ' + t.x)); }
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
  const L = deskLang('fr', 'francais'); await L.ready();
  const T = inf => { const o = {}; L.conj.tables(inf).forEach(t => { o[t.id] = t.rows; }); return o; };
  const right = (x, g) => L.grade(g, { x }).ok;
  const PP = ['je', 'tu', 'il', 'nous', 'vous', 'ils'], RP = ['me', 'te', 'se', 'nous', 'vous', 'se'];
  const pr = (v, i, w) => v.pron ? (i === 3 || i === 4 ? RP[i] + ' ' + w : /^[aeiouyéèêâîôûœh]/i.test(w) ? RP[i][0] + "'" + w : RP[i] + ' ' + w) : w;
  V.forEach(v => {
    const t = T(v.v), rows = v.def ? ['il'] : PP;
    ['pres', 'imp', 'fut', 'cond', 'subj'].forEach(ten => {
      eq((t[ten] || []).length, rows.length, v.v + ' ' + ten + ' rows');
      rows.forEach((p, k) => { const w = pr(v, PP.indexOf(p), FR.form(v, ten, p)); ok(t[ten] && right(t[ten][k][1], w), `desk table ${v.v} ${ten} ${p}: ${w} is refused (${t[ten] && t[ten][k][1]})`); });
    });
    eq((t.pc || []).length, rows.length, v.v + ' perfect rows');
    rows.forEach((p, k) => {
      const i = PP.indexOf(p), cell = t.pc[k][1];
      (v.aux === 'ae' ? ['e', 'a'] : [v.pron ? 'e' : v.aux]).forEach(au => {
        const h = pr(v, i, FR.form(au === 'e' ? 'être' : 'avoir', 'pres', p));
        (au === 'e' && v.v !== 'se rappeler' ? (i < 3 ? [null, 'f'] : i === 4 ? [null, 'f', 'mp', 'fp'] : ['mp', 'fp']) : [null]).forEach(a => { const g = h + ' ' + FR.agreeing(v.f.pp, a); ok(right(cell, g), `desk perfect ${v.v} ${p}: ${g} is refused (${cell})`); });
      });
    });
    if (v.f.imper) ['tu', 'nous', 'vous'].forEach((p, k) => { const g = v.f.imper[p] + (v.pron ? '-' + ['toi', 'nous', 'vous'][k] : ''); ok(right(t.imper[k][1], g), `desk command ${v.v} ${g}`); });
  });
  ok(right(T('payer').pres[0][1], 'paye') && !right(T('payer').pres[0][1], 'payes') && T('payer').imp[5][1] === 'payaient', 'paie or paye');
  ok(right(T("s'asseoir").pres[0][1], "m'assois") && right(T("s'asseoir").pc[4][1], 'vous êtes assises') && !right(T("s'asseoir").pc[0][1], 'me suis assiss'), 's’asseoir');
  ok(!right(T('aller').pc[0][1], 'suis allés') && !right(T('aller').pc[3][1], 'sommes allée'), 'a wrong agreement stays wrong');
  ok(!T('falloir').nonfinite.some(r => /participle \(-ing/.test(r[0])) && T('pleuvoir').pres[0][0] === 'il', 'impersonal verbs');
  for (const x of courseLines('fr', 'francais', ['vb', 'genre', 'pron', 'neg', 'prep', 'ques', 'comp'])) { const r = await L.proof(x); ok(!r.length, 'false alarm: ' + x + ' => ' + r.map(z => z.msg).join(' ')); }
  for (const x of ['Tu parle bien.', 'Tu ne parle pas.', 'Tu me donne le livre.', 'Je le veut.', 'Il a la problème.']) ok((await L.proof(x)).length, 'the writing check misses: ' + x);
  courseShape('fr');
  // phone notes: the reason is true
  const VB = require(path.join(ROOT, 'francais/data/gaps-vb.js'));
  VB.forEach(g => {
    const v = FR.verb(g.v), w = g.w, inf = g.v.replace(/^(se |s')/, '');
    if (g.t === 'pc' || g.t === 'pqp') { const e = LIB.helperOf(g, v) === 'e'; ok(e ? !/avoir/.test(w) && /être/.test(w) : !/être/.test(w), `helper named wrongly: ${g.q} ${w}`); }
    if (/irregular in the present/.test(w)) ok(!LIB.reRegular(v) && !(/er$/.test(inf) && inf !== 'aller') && w.includes(g.v), `regular verb called irregular: ${g.q} ${w}`);
    if (g.t === 'imp' && /irregular/.test(w)) ok(g.v === 'être', `imperfect called irregular: ${g.q} ${w}`);
    if (g.t === 'subj' && /irregular/.test(w)) ok(['être', 'avoir', 'aller', 'faire', 'pouvoir', 'savoir', 'vouloir', 'valoir'].includes(g.v), `subjunctive called irregular: ${g.q} ${w}`);
    if (g.t === 'subj' && /After "/.test(w)) ok(/^After "(pour|avant|bien|afin|sans) que"|^After "(il|elle|on|je|j'|tu|nous|vous|ils|elles|le|la|les|mon|ma|mes|ton|ta|tes) ?[^"]* que"/.test(w), `subjunctive trigger cut: ${w}`);
    if (g.t === 'imper' && /irregular/.test(w)) ok(['être', 'avoir', 'savoir', 'vouloir', 'aller'].includes(g.v), `command called irregular: ${g.q} ${w}`);
  });
  // conversations: French spacing before ! ? : ;
  require(path.join(ROOT, 'francais/data/conversations.js')).forEach(c => c.lines.forEach(l => ok(!/\S[!?;:]/.test(l.fr), 'no space before the mark: ' + l.fr)));
  W.forEach(w => ok(!/\)$/.test(w.en) || /\(/.test(w.en), 'gloss with a stray bracket: ' + w.fr + ' ' + w.en));
  W.forEach(w => ok(!/, *$| or maths|\b(ie|of some place)\b/.test(w.en), 'raw dictionary gloss: ' + w.fr + ' = ' + w.en));
  console.log(`${passes} passed, ${fails} failed`);
  process.exit(fails ? 1 : 0);
})();
