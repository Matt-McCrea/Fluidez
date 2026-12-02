#!/usr/bin/env node
/* ============================================================================
 * build-gaps.js: the GAP banks for Juegos' grammar tiles (Ser o estar,
 * Pretérito o imperfecto, Pronombres, Subjuntivo o indicativo, Por o para).
 *
 *   node tools/es/build-gaps.js              build every tile
 *   node tools/es/build-gaps.js serestar     some tiles
 *   node tools/es/build-gaps.js --check      exit 1 if a data file is stale (tools/validate-content.js)
 *
 * Sources, merged and de-duplicated:
 *   1. data/contrasts (CONTRAST_ITEMS) of the contrasts listed in TILES below,
 *      the gap cut out of `es`, the band taken from the item's legal day on the
 *      640-day course (COURSE_BANDS), the tag from the contrast, and the why
 *      from the item (the boilerplate "The English says ..." is replaced by the
 *      rule of its side, RULES below).
 *   2. authored files tools/es/src/gaps/<tile>*.json (serestar.json,
 *      serestar-2.json, ...): arrays of { q, a, o, e, w, b, t, x?, v?, tn? }
 *      where q has one ___, a is the answer, o the 2 to 4 options, e the
 *      English, w one plain English line on why, b the band, t a tag from
 *      data/grammar-cards.js (GRAMMAR_TILES[tile].tags). Optional v (infinitive)
 *      and tn (engine tense key) make the build check the answer against the
 *      engine: ENGINE.conjugate(verb, tense) must contain it.
 *   tools/es/src/gaps/drop.json (array of q) drops items.
 *
 * Gate (all must hold, else the item is rejected and printed): one ___; the
 * answer is in the options; options distinct; 2 to 4 options; q at most 14
 * words; no dashes in q, e, w or options; band valid; English present; a one
 * line why; tag known; and an ENGINE CHECK where the options are verb forms
 * (the answer must be a real form of some verb, and in the tense its tag says;
 * with v and tn, the exact form).
 *
 * Output: data/gaps-<tile>.js pushing into window.ES_GAPS (items carry k: tile).
 * genero (El o la) is not built here: gameitems.js generates it at run time
 * from data/word-rank.js.
 * ========================================================================== */
'use strict';
const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..', '..');
global.window = global;
['data/verbs.js', 'js/engine.js', 'data/course.js', 'data/contrasts/index.js', 'data/contrasts/items.js', 'data/grammar-cards.js']
  .forEach(f => { try { (0, eval)(fs.readFileSync(path.join(ROOT, f), 'utf8')); } catch (e) { if (!/grammar-cards/.test(f)) throw e; } });
const E = window.ENGINE;
const BANDS = ['A1', 'A2', 'B1', 'B2', 'C1'];
const BAND_START = window.COURSE_BANDS || { A1: 0, A2: 146, B1: 267, B2: 425, C1: 540 };
const bandOfDay = d => { let b = 'A1'; BANDS.forEach(k => { if (d >= BAND_START[k]) b = k; }); return b; };
const TILES = {
  serestar: { contrasts: { 'ser-estar-adj': 'adj', 'ser-estar-participle': 'participio', 'ser-estar-place': 'lugar', 'ser-event-estar-location': 'lugar', 'hay-esta': 'hay', 'tener-estar-states': 'tener' } },
  pasados: { contrasts: { 'pret-imp': null, 'imperfecto-tres-usos': null, 'perfecto-preterito': 'perf', 'pret-perfecto-latam': 'perf', 'pluperfect-preterite': 'perf' } },
  pronombres: { contrasts: { 'lo-le': 'lole', 'le-se-lo': 'selo', 'se-three-ways': 'reflexivo', 'ir-irse': 'reflexivo', 'body-article-possessive': 'cuerpo' } },
  subj: { contrasts: { 'aunque-ind-subj': 'tiempo', 'cuando-ind-subj': 'tiempo', 'mientras-ind-subj': 'tiempo', 'decir-que-ind-subj': 'deseo', 'inf-vs-que-subj': 'deseo', 'permitir-inf-que': 'deseo', 'que-tal-si-vs-te-propongo-que': 'deseo', 'relative-ind-subj': 'relativa', 'si-clause-no-future': 'si', 'si-past-present-unreal': 'si', 'subj-present-past': 'pasado', 'no-recuerdo-que-vs-haber': 'pasado' } },
  porpara: { contrasts: { 'por-para': 'general', 'por-inf-para-inf': 'porinf', 'para-inf-que': 'paraque', 'para-porque': 'porque' } }
};
/* pasados: the tag follows the tense of the ANSWER (the engine says which): a preterite is puntual,
 * an imperfect is habito, anything else (perfect, pluperfect, a present of politeness) is perf. */
function pasadosTag(a) {
  if (!/\s/.test(a)) {
    const k = a.toLowerCase();
    if (FORMS.preterito && FORMS.preterito.has(k) && !(FORMS.imperfecto && FORMS.imperfecto.has(k))) return 'puntual';
    if (FORMS.imperfecto && FORMS.imperfecto.has(k) && !(FORMS.preterito && FORMS.preterito.has(k))) return 'habito';
  }
  return 'perf';
}
/* the rule of each side, one plain line, used where the item's own why is the "The English says" boilerplate */
const RULES = {
  'g:hay-vs-esta': 'Hay says something exists or is around; está says where a thing you already know is.',
  'g:estar-location-states': 'Estar is for where something is and for how it is right now.',
  'g:ser-identity': 'Ser is for who or what something is and for lasting qualities.',
  'g:ser-estar-adjectives': 'Ser says what something is like; estar says how it is right now.',
  'g:passive-ser': 'Ser plus a participle tells the action that was done.',
  'g:estar-participle': 'Estar plus a participle tells the state that results.',
  'p:event-ser-en': 'An event takes ser with its place; a thing takes estar.',
  'p:tener-hambre': 'Spanish uses tener for hunger, thirst, cold, fear and age, not estar.',
  'p:imperfecto-citativo': 'The imperfect can report what someone said or was going to say.',
  'p:imperfecto-sorpresa': 'The imperfect can show surprise about something happening now.',
  'p:imperfecto-cortesia-venia': 'The imperfect is a polite way to ask for something now.',
  'g:preterite-ser-ir-hacer': 'The preterite tells what happened once, a finished event.',
  'g:preterite-irregular-strong': 'The preterite tells what happened once, a finished event.',
  'g:perfecto-experience': 'The perfect says you have done it, with no date; a dated past is the preterite.',
  'g:pluperfect': 'The pluperfect is the past before another past.',
  'g:imperfect-habitual': 'The imperfect tells what used to happen or what it was like.',
  'p:lavarse-las-manos': 'With body parts Spanish uses me, te, se and the article, not mi or tu.',
  'g:possessives': 'With body parts and clothes Spanish uses the article, not mi or tu.',
  'g:se-meaning-change': 'Adding se changes the meaning: ir is to go, irse is to leave.',
  'g:reflexive-routine': 'When you do it to yourself the verb takes me, te, se, nos.',
  'g:double-pronouns': 'With two pronouns the indirect one comes first, and le becomes se before lo or la.',
  'g:indirect-objects': 'Le is for the person who receives or benefits; lo and la are the person or thing itself.',
  'g:direct-objects': 'Lo and la are the person or thing itself; le is for who receives it.',
  'g:se-impersonal': 'Se with a third person verb says what people in general do.',
  'g:aunque-indicative': 'Aunque with a fact takes the indicative; with something uncertain it takes the subjunctive.',
  'g:cuando-indicative': 'Cuando about a habit or the past takes the indicative.',
  'g:subj-cuando-future': 'Cuando about a time still to come takes the subjunctive.',
  'g:reported-past-basic': 'Reporting what someone says or said takes the indicative.',
  'g:reported-requests': 'Reporting a request or an order takes the subjunctive.',
  'g:subj-wanting': 'Wanting, hoping or asking someone else to do something takes the subjunctive.',
  'g:verb-infinitive': 'With the same subject use the infinitive: quiero ir.',
  'p:mientras-subj': 'Mientras meaning as long as takes the subjunctive; meaning while it takes the indicative.',
  'p:no-recuerdo-que-subj': 'With a different subject use que plus the subjunctive.',
  'p:same-subject-haber': 'With the same subject use haber plus the participle.',
  'g:subj-influence': 'Verbs that try to influence someone take que plus the subjunctive.',
  'p:permitir-inf': 'Permitir takes an infinitive after le, or que plus the subjunctive.',
  'p:que-tal-si': 'The question qué tal si takes the indicative.',
  'p:te-propongo-que': 'Proponer que takes the subjunctive.',
  'g:relative-que': 'A thing you know exists takes the indicative after que.',
  'g:subj-relative': 'A thing that may not exist, or you do not know, takes the subjunctive.',
  'g:si-present': 'Si about the real present or future takes the present, never the future.',
  'g:future-promises': 'After si the verb stays in the present; the future goes in the other half.',
  'g:si-hypothetical': 'An imagined si takes the past subjunctive, and the other half the conditional.',
  'g:si-past-unreal': 'An unreal past takes si plus hubiera and the participle.',
  'g:subj-past-triggers': 'When the main verb is past, the subjunctive goes to the past too.',
  'g:para-que': 'Para que plus the subjunctive gives the purpose when the subject changes.',
  'g:por-para-1': 'Por gives the reason, the exchange or the way through; para gives the goal, the receiver or the deadline.',
  'p:para-inf-purpose': 'Para plus an infinitive says in order to.',
  'c:porque': 'Porque gives a reason and takes a verb; para gives a purpose.',
  'g:causal-advanced': 'Por plus an infinitive gives the cause; para plus an infinitive gives the purpose.',
  'p:para-inf': 'Para gives the goal, the receiver or the deadline.'
};
/* ser, estar, hay, tener: the reason follows the verb of the ANSWER, not the side the contrast item was filed under */
const formsOf = inf => { const v = E.verbByInf(inf), o = new Set(); E.TENSES.forEach(t => { try { (E.conjugate(v, t.key) || []).forEach(f => o.add(String(f).toLowerCase())); } catch (e) { /* none */ } }); return o; };
const SER = formsOf('ser'), ESTAR = formsOf('estar');
const BY_ANSWER = {
  lugar: { ser: 'An event takes ser with its place; a person or a thing takes estar.', estar: 'A person or a thing is in a place: estar. An event takes ser.' },
  adj: { ser: 'Ser says what someone or something is like in general.', estar: 'Estar says how someone or something is right now.' },
  participio: { ser: 'Ser plus a participle tells the action that was done.', estar: 'Estar plus a participle tells the state that results.' },
  hay: { hay: 'Hay says that something exists or is around.', estar: 'Está says where a thing you already know is.' }
};
function ruleOfAnswer(a, tag) {
  const R = BY_ANSWER[tag], ws = String(a).toLowerCase().split(/\s+/);
  if (!R) return '';
  const k = ws.indexOf('hay') !== -1 ? 'hay' : ws.some(x => ESTAR.has(x)) ? 'estar' : ws.some(x => SER.has(x)) ? 'ser' : '';
  if (k === 'ser' && tag === 'adj' && /^(soy|es|somos|son)$/.test(ws[0]) === false) return R.ser || '';
  return R[k] || '';
}
const dash = s => /[–—]|\s-\s/.test(s);
const words = s => String(s).replace(/___/g, 'x').trim().split(/\s+/).filter(Boolean).length;
const norm = s => String(s).toLowerCase().replace(/[.,;:!?¿¡"“”()]/g, '').trim();
const cleanDash = s => String(s || '').replace(/\s*[–—]\s*/g, ', ').replace(/\s+-\s+/g, ', ');
const BOTH_RE = /\b(both|ambas|ambos) (of them |options |forms |versions |ways )?(work|works|are fine|are correct|are right|are possible|are acceptable|fit|fits|sound|sounds|are good)\b|\beither (option|form|word|choice|answer) (works|is fine|is right|is correct)\b|\b(also|too) works\b/i;

/* ---- the engine: every form of every verb, by tense ------------------------------------ */
const FORMS = {};                       // tense key -> Set of lower-case forms
const ALL = new Set();
(window.VERBS || []).forEach(v => {
  if (v.inf) ALL.add(String(v.inf).toLowerCase());
  E.TENSES.forEach(t => {
    let f; try { f = E.conjugate(v, t.key); } catch (e) { f = null; }
    (f || []).forEach(x => { if (typeof x === 'string') { const s = x.toLowerCase(); (FORMS[t.key] = FORMS[t.key] || new Set()).add(s); ALL.add(s); } });
  });
  try { const p = E.participle(v); if (p) { const b = String(p).toLowerCase(); ALL.add(b); if (/o$/.test(b)) { ALL.add(b.slice(0, -1) + 'a'); ALL.add(b + 's'); ALL.add(b.slice(0, -1) + 'as'); } } } catch (e) { /* none */ }
});
ALL.add('hay');                          // haber's impersonal present is not in the engine's person table
(FORMS.presente = FORMS.presente || new Set()).add('hay');
const IMPF_TAGS = ['habito', 'descripcion', 'edadhora'];
const single = s => !/\s/.test(String(s).trim());
const inSet = (s, set) => !!set && set.has(norm(s));

/* ---- the gate ------------------------------------------------------------------------- */
function tagsOf(tile) {
  const t = window.GRAMMAR_TILES && window.GRAMMAR_TILES[tile];
  return t ? Object.keys(t.tags) : null;
}
function gate(tile, r, extra) {
  if (typeof r.q !== 'string' || (r.q.match(/___/g) || []).length !== 1) return 'q needs exactly one ___';
  if (/_{4,}/.test(r.q)) return 'gap longer than three underscores';
  if (words(r.q) > 14) return 'q over 14 words';
  if (!r.a || !Array.isArray(r.o)) return 'needs a and o';
  if (r.o.length < 2 || r.o.length > 4) return 'needs 2 to 4 options';
  if (r.o.indexOf(r.a) === -1) return 'answer not in options';
  if (new Set(r.o.map(norm)).size !== r.o.length) return 'options not distinct';
  if (r.o.some(o => !String(o).trim() || /___/.test(o))) return 'bad option';
  if (BANDS.indexOf(r.b) === -1) return 'band ' + r.b;
  if (!r.e || !String(r.e).trim()) return 'no English';
  if (!r.w || !String(r.w).trim()) return 'no why';
  if (/\n/.test(r.w) || r.w.length > 190) return 'why must be one short line';
  if ([r.q, r.e, r.w].concat(r.o, r.x || []).some(dash)) return 'dash in learner text';
  if (!r.t || !/^[a-z0-9]+$/.test(r.t)) return 'no tag';
  return engineCheck(tile, r, extra);
}
/* Where the options are verb forms, the engine decides. */
function engineCheck(tile, r, extra) {
  extra = extra || {};
  if (extra.v && extra.tn) {
    const v = E.verbByInf(extra.v);
    if (!v) return 'engine: no verb ' + extra.v;
    const f = (E.conjugate(v, extra.tn) || []).map(x => String(x).toLowerCase());
    if (f.indexOf(norm(r.a)) === -1 && f.indexOf(norm(r.a).replace(/^(me|te|se|nos|os)\s+/, '')) === -1)
      return `engine: ${extra.v} ${extra.tn} has no "${r.a}"`;
  }
  if (tile === 'serestar' || tile === 'pasados' || tile === 'subj') {
    const verbish = r.o.filter(o => single(o) && inSet(o, ALL));
    if (verbish.length && single(r.a) && !inSet(r.a, ALL)) return `engine: "${r.a}" is not a verb form but ${verbish[0]} is`;
  }
  if (tile === 'pasados' && single(r.a) && inSet(r.a, ALL)) {
    if (IMPF_TAGS.indexOf(r.t) !== -1 && !inSet(r.a, FORMS.imperfecto)) return `engine: "${r.a}" is not an imperfect form`;
    if (r.t === 'puntual' && !inSet(r.a, FORMS.preterito)) return `engine: "${r.a}" is not a preterite form`;
  }
  return null;
}

/* ---- the contrast items -------------------------------------------------------------- */
function fromContrasts(tile, rejected) {
  const out = [];
  const xs = TILES[tile].contrasts;
  (window.CONTRAST_ITEMS || []).forEach(it => {
    const k = String(it.x || '').replace(/^x:/, '');
    if (!(k in xs)) return;
    if (it.d == null) return;                                      // never served on the course
    if (!it.gap || !it.options || it.answer == null) return;
    const q = it.es.slice(0, it.gap[0]) + '___' + it.es.slice(it.gap[1]);
    const a = it.options[it.answer];
    let w = String(it.why || '').trim();
    if (BOTH_RE.test(w)) { rejected.push(`${it.id}: both options right`); return; }
    w = w.replace(/^Almost\.\s*/i, '');
    if (/^The English says/i.test(w)) w = (tile === 'serestar' && ruleOfAnswer(a, xs[k])) || RULES[it.side] || '';
    if (!w) { rejected.push(`${it.id}: boilerplate why and no rule for side ${it.side}`); return; }
    let t = xs[k];
    if (t === null) t = pasadosTag(a);
    out.push({ k: tile, q: cleanDash(q), a: cleanDash(a), o: it.options.map(cleanDash), e: cleanDash(it.en), w: cleanDash(w), b: bandOfDay(it.d), t, _src: it.id });
  });
  return out;
}
/* ---- the authored files ----------------------------------------------------------------- */
function authoredFiles(tile) {
  const dir = path.join(__dirname, 'src', 'gaps');
  if (!fs.existsSync(dir)) return [];
  const re = new RegExp('^' + tile + '([-_.0-9].*)?\\.json$');
  return fs.readdirSync(dir).filter(f => re.test(f)).sort().map(f => path.join(dir, f));
}
function fromAuthored(tile, rejected) {
  const out = [];
  authoredFiles(tile).forEach(file => {
    const f = path.basename(file);
    let arr;
    try { arr = JSON.parse(fs.readFileSync(file, 'utf8')); } catch (e) { rejected.push(`${f}: bad JSON ${e.message}`); return; }
    arr.forEach((it, i) => {
      const r = { k: tile, q: it.q, a: it.a, o: it.o, e: it.e, w: it.w, b: it.b, t: it.t };
      if (it.x && it.x.length) r.x = it.x;
      r._src = `${f}#${i}`; r._v = it.v; r._tn = it.tn;
      out.push(r);
    });
  });
  return out;
}
function dropSet() {
  const f = path.join(__dirname, 'src', 'gaps', 'drop.json');
  return fs.existsSync(f) ? new Set(JSON.parse(fs.readFileSync(f, 'utf8')).map(d => typeof d === 'string' ? d : d.q)) : new Set();
}

/* src/gaps/patch.json: { q: { s, x, e, w, both } } for single rows of any tile */
const PATCH = (() => { const f = path.join(__dirname, 'src', 'gaps', 'patch.json'); return fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')) : {}; })();
/* Both choices make a right sentence and only the English decides: it has to be on the screen from the start. */
function bothRight(tile, r) {
  if (tile !== 'subj') return false;
  const o = r.o.join('/'), past = x => inSet(x, FORMS.impsubj), comp = x => /^(?:hubier|hubiés|habrí)\p{L}+ \p{L}+$/u.test(norm(x));
  if (/(?<!\p{L})(?:dice|dicen|digo|dijo|dijeron) que (?:\p{L}+ ){0,3}___/iu.test(r.q) && r.o.length === 2) return true;      // a fact or an order
  if (r.o.some(x => /^que /.test(x))) return true;                                                                                // prefiero quedarme, prefiero que se quede
  if (/(?:^|[^\p{L}])(?:busc|quier|quer|necesit)\p{L}+ (?:a |un |una |el |la )?.*(?<!\p{L})que ___/iu.test(r.q) && !/no importa|cualquier|no conozco|quiera/i.test(r.q) && r.o.some(x => inSet(x, FORMS.presubj)) && r.o.some(x => inSet(x, FORMS.presente)) && !/(?:quier|quer|necesit)\p{L}+ que /iu.test(r.q)) return true;   // one I know of, or any
  if (/^¿(?:hay|conoces) .*(?<!\p{L})que ___/iu.test(r.q)) return true;
  if (/(?<!\p{L})si /i.test(r.q) && r.o.length === 2 && r.o.some(comp) && r.o.some(x => past(x) || inSet(x, FORMS.condicional))) return true;   // si fuera, si hubiera sido
  return false;
}
const LANDS = { Finding: 'Encontrar', Calling: 'Llamar', Greeting: 'Saludar', Seeing: 'Ver', Reading: 'Leer', Buying: 'Comprar', Eating: 'Comer', Loving: 'Querer', Knowing: 'Conocer', Waiting: 'Esperar' };
function reason(tile, r) {
  const m = /^(\w+)(?: someone| for them)? lands straight on/.exec(r.w); if (m && LANDS[m[1]]) return LANDS[m[1]] + ' takes lo, la, los or las.';
  if (tile === 'porpara' && /infinitive/i.test(r.w) && r.o.every(x => /^(?:por|para|porque)$/i.test(x)) && !/___ (?:(?:no|lo|la|me|te|se) )?\p{L}*(?:[aeií]r)(?:me|te|se|nos|lo|la|le|los|las)*(?!\p{L})/u.test(r.q))
    return /^para$/i.test(r.a) ? (/___ qué/.test(r.q) ? 'Para qué asks what for.' : 'Para gives the goal.') : /^porque$/i.test(r.a) ? 'Porque gives a reason and takes a verb.' : 'Por gives the cause.';
  return r.w;
}
/* the desk writes British English, and so does the phone */
const GB = [[/\b([Mm])om(s|my)?\b/g, (m, a, b) => a + 'um' + (b || '')], [/\b([Nn])eighbor/g, '$1eighbour'], [/\b([Ff])avor(?=s?\b|ite)/g, '$1avour'], [/\b([Cc])olor(?=s?\b|ed|ful)/g, '$1olour'], [/\b([Cc])ancel(ed|ing)\b/g, '$1ancell$2'], [/\b([Tt])ravel(ed|ing|er)\b/g, '$1ravell$2'], [/\b([Gg])ray\b/g, '$1rey'], [/\b([Cc])enter\b/g, '$1entre'], [/\b([Tt])heater\b/g, '$1heatre'], [/\bsoccer\b/g, 'football'], [/\bSoccer\b/g, 'Football'], [/\b([Hh])umor\b/g, '$1umour'], [/\b([Jj])ewelry\b/g, '$1ewellery'], [/\b([Pp])ajamas\b/g, '$1yjamas']];
const british = s => GB.reduce((x, r) => x.replace(r[0], r[1]), s);

function buildTile(tile) {
  const rejected = [], byQ = new Map(), out = [], drop = dropSet();
  fromContrasts(tile, rejected).concat(fromAuthored(tile, rejected)).forEach(r => {
    const src = r._src, v = r._v, tn = r._tn;
    delete r._src; delete r._v; delete r._tn;
    if (drop.has(r.q)) return;
    if (r.w) r.w = r.w.charAt(0).toUpperCase() + r.w.slice(1);
    const p = PATCH[r.q] || {}; if (p.e) r.e = p.e; r.w = p.w || reason(tile, r); r.e = british(r.e);
    if (p.s || bothRight(tile, r)) r.s = 1;
    if (p.q) r.q = p.q;
    if (p.x || p.both) r.x = (r.x || []).concat(p.x || [], p.both ? r.o.filter(x => x !== r.a) : []);
    const g = gate(tile, r, { v, tn });
    if (g) { rejected.push(`${src} ${r.q}: ${g}`); return; }
    const key = norm(r.q), same = byQ.get(key) || [];
    if (same.some(x => x.a === r.a)) return;                       // a plain duplicate
    if (same.length) { same.forEach(x => { x.s = 1; }); r.s = 1; }  // same gap, other answer: the English must show
    same.push(r); byQ.set(key, same);
    out.push(r);
  });
  out.sort((a, b) => BANDS.indexOf(a.b) - BANDS.indexOf(b.b));
  return { out, rejected };
}
function render(tile, out) {
  const head = `/* GENERATED by tools/es/build-gaps.js from data/contrasts and tools/es/src/gaps/${tile}*.json. Do not edit.\n * ${out.length} items. Shape: { k, q (one ___), a, o (2 to 4), e, w, b, t, x?, s? } (s: 1 means the same gap has another answer elsewhere, so the English shows). */\n`;
  const body = '(function (w) {\nvar B = w.ES_GAPS = w.ES_GAPS || [];\nvar items = [\n' + out.map(x => JSON.stringify(x)).join(',\n') +
    '\n];\nfor (var i = 0; i < items.length; i++) B.push(items[i]);\nif (typeof module !== "undefined" && module.exports) module.exports = items;\n})(typeof window !== "undefined" ? window : globalThis);\n';
  return head + body;
}
const fileOf = tile => path.join(ROOT, 'data', 'gaps-' + tile + '.js');
function write(tile, out) { fs.writeFileSync(fileOf(tile), render(tile, out)); }

if (require.main === module) {
  const args = process.argv.slice(2).filter(a => !a.startsWith('--'));
  const check = process.argv.indexOf('--check') !== -1;          // exit 1 when a data file is not what the build would write now
  let stale = 0;
  (args.length ? args : Object.keys(TILES)).forEach(tile => {
    if (!TILES[tile]) { console.log('unknown tile ' + tile); return; }
    const { out, rejected } = buildTile(tile);
    if (check) {
      const same = fs.existsSync(fileOf(tile)) && fs.readFileSync(fileOf(tile), 'utf8') === render(tile, out);
      if (!same) { stale++; console.log(`data/gaps-${tile}.js is stale`); }
      return;
    }
    write(tile, out);
    const tally = k => { const m = {}; out.forEach(x => { m[x[k]] = (m[x[k]] || 0) + 1; }); return JSON.stringify(m); };
    const known = tagsOf(tile) || [];
    const unl = Object.keys(JSON.parse(tally('t'))).filter(t => known.indexOf(t) === -1);
    if (unl.length) console.log('  ! tags without a label in GRAMMAR_TILES.' + tile + ': ' + unl.join(', '));
    console.log(`${tile}: ${out.length} kept, ${rejected.length} rejected  ${tally('b')}  ${tally('t')}`);
    rejected.forEach(r => console.log('  x ' + r));
  });
  if (stale) process.exit(1);
}
module.exports = { buildTile, gate, TILES, british };
